// Las cartas de Alex a quien acaba de entrar. La bienvenida sale al darse de alta (alta.js) y estas cuatro, en las dos semanas siguientes.
// Cada una pide una sola cosa, y si esa persona ya la ha hecho no se le manda. Cualquiera las corta con un toque, y Alex las apaga desde su panel.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { randomBytes } from 'node:crypto';
import { db, admin, sesion, conCorreo, ahora, texto, limitar } from './base.js';
import { WEB_URL, enviar, plantilla, esc } from './correo.js';

/** `dia`: cuántos días después del alta. `hecho`: ya no hace falta mandarla. */
const CARTAS = [
  { id: 'presentate', dia: 1, cuando: 'Al día siguiente', si: 'Solo si aún no se ha presentado', asunto: '¿Te presentas? Son dos frases', titulo: 'Que te <b>conozcan</b>',
    parrafos: ['Hola, {nombre}. Soy Alex.', 'En el club nos pasamos trabajo entre nosotros, y nadie le pasa una obra a quien no conoce.', 'Escribe dos frases en la comunidad: <b>quién eres, qué haces y por dónde trabajas</b>. Los demás te contestan ahí mismo.'],
    boton: ['Presentarme', 'comunidad'], hecho: (x) => x.posts.some((p) => p.categoria === 'presentaciones') },
  { id: 'fotos', dia: 3, cuando: 'A los 3 días', si: 'Solo si su ficha no tiene fotos de obras', asunto: 'Tu ficha está sin fotos', titulo: 'Enseña <b>lo que haces</b>',
    parrafos: ['Hola, {nombre}.', 'He visto que tu ficha todavía no tiene fotos de tus obras. Es lo primero que se mira antes de darte un trabajo.', 'Con <b>tres fotos del móvil</b> basta: el antes, el durante y el después.'],
    boton: ['Subir mis fotos', 'mi-ficha'], hecho: (x) => (x.ficha.fotos || []).length > 0 },
  { id: 'trabajo', dia: 7, cuando: 'A la semana', si: 'Solo si aún no ha pasado ni pedido ningún trabajo', asunto: '¿Te sobra trabajo, o te falta?', titulo: '¿Te sobra trabajo, <b>o te falta</b>?',
    parrafos: ['Hola, {nombre}.', '<b>Si te sobra uno</b>, mándamelo. Hablamos cuánto te llevas por pasarlo y yo busco quién lo haga.', '<b>Si te falta</b>, mira los que hay abiertos en la comunidad y di cuál quieres. El contrato se firma en la plataforma, así que los dos vais tranquilos.'],
    boton: ['Ver los trabajos', 'trabajos'], hecho: (x) => x.trabaja },
  { id: 'que-tal', dia: 14, cuando: 'A las 2 semanas', si: 'A todos', asunto: '¿Cómo te va en el club?', titulo: '¿Cómo <b>te va</b>?',
    parrafos: ['Hola, {nombre}.', 'Llevas dos semanas dentro y quiero saber si te está sirviendo.', '¿Qué echas en falta? <b>Contesta a este correo</b> con lo que sea, bueno o malo. Me llega a mí.'],
    boton: ['Entrar en el club', 'panel'], hecho: () => false },
];
const MARGEN = 3; // si un día no se pudo mandar, se intenta los tres siguientes; después ya no viene a cuento

const pintar = (c, nombre, baja) => plantilla({ deAlex: true, titulo: c.titulo, parrafos: c.parrafos.map((p) => p.replace('{nombre}', esc(nombre))), boton: { texto: c.boton[0], url: `${WEB_URL.value()}/#${c.boton[1]}` },
  pie: `Te escribo porque acabas de entrar en el club. <a href="${esc(baja)}" style="color:#1D1D1F">No quiero más cartas de estas</a>.` });
/** El día en Mallorca, para contar por días y no por horas. */
const dia = (ms) => Math.round(Date.parse(`${new Date(ms).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' })}T12:00:00Z`) / 864e5);

/** Lo que toca hoy, una carta por persona como mucho. */
async function repartir(hoy = Date.now()) {
  if ((await db.doc('club/asistente').get()).data()?.solo?.cartas === false) return [];
  const l = await db.collection('usuarios').where('alta', '>=', Timestamp.fromMillis(hoy - 20 * 864e5)).get(), mandadas = [];
  for (const d of l.docs) {
    const u = d.data(), van = dia(hoy) - dia(u.alta.toMillis());
    if (u.rol !== 'socio' && u.rol !== 'moderador') continue;
    if (u.estado !== 'activo' || !u.email || u.avisos?.cartas === false) continue;
    const c = CARTAS.find((x) => van >= x.dia && van <= x.dia + MARGEN && !u.cartas?.[x.id]);
    if (!c) continue;
    try {
      const [ficha, posts, suyos, pide] = await Promise.all([db.doc(`socios/${d.id}`).get(), db.collection('foro').where('autor', '==', d.id).limit(50).get(), db.collection('trabajos').where('autor', '==', d.id).limit(1).get(), db.collection('aprobaciones').where('autor', '==', d.id).limit(60).get()]);
      if (!ficha.exists) continue;
      const x = { ficha: ficha.data(), posts: posts.docs.map((p) => p.data()), trabaja: !suyos.empty || pide.docs.some((p) => ['trabajo', 'oferta'].includes(p.data().tipo)) };
      const hecho = c.hecho(x), llave = u.llaveCartas || randomBytes(18).toString('hex');
      // Se apunta antes de mandarla: mejor que falte una que mandarla dos veces.
      await d.ref.update({ [`cartas.${c.id}`]: hecho ? 'no-hace-falta' : ahora(), llaveCartas: llave });
      if (hecho) continue;
      if (await enviar({ a: u.email, deAlex: true, asunto: c.asunto, html: pintar(c, x.ficha.nombre, `${WEB_URL.value()}/#cartas-${d.id}.${llave}`) })) mandadas.push([d.id, c.id]);
    } catch (e) { logger.error('Carta de Alex', { carta: c.id, error: String(e.message).slice(0, 200) }); }
  }
  logger.info('Cartas de Alex', { mandadas: mandadas.length });
  return mandadas;
}

/** Cada mañana, a las diez y diez. El reloj de Google no está en Madrid, así que esta función vive en Bélgica; los datos siguen en Madrid. */
export const mandarCartas = onSchedule({ schedule: '10 10 * * *', timeZone: 'Europe/Madrid', region: 'europe-west1', timeoutSeconds: 540, maxInstances: 1, ...conCorreo }, async () => { await repartir(); });

/** Verlas (Alex) o dejar de recibirlas (cualquiera, desde el enlace del propio correo o desde su cuenta). */
export const cartas = onCall(conCorreo, async (req) => {
  const d = req.data || {};
  if (d.accion === 'baja') {
    await limitar(req, 'baja-cartas', 30, 'Demasiados intentos. Prueba mañana.');
    const [uid, llave] = texto(d.llave, 'enlace', { max: 200 }).split('.');
    const ref = db.doc(`usuarios/${String(uid).replace(/[^\w-]/g, '') || '-'}`), u = (await ref.get()).data();
    if (!u?.llaveCartas || u.llaveCartas !== llave) throw new HttpsError('not-found', 'Este enlace no es válido.');
    await ref.update({ 'avisos.cartas': false });
    return { ok: true };
  }
  if (process.env.FUNCTIONS_EMULATOR === 'true' && d.accion === 'repartir') { admin(req); return { mandadas: await repartir(Date.now() + Number(d.dias || 0) * 864e5) }; } // solo en las pruebas
  sesion(req); admin(req);
  return { cartas: CARTAS.map((c) => ({ id: c.id, cuando: c.cuando, si: c.si, asunto: c.asunto, html: pintar(c, 'Reformas Pérez', `${WEB_URL.value()}/#mis-datos`) })) };
});
