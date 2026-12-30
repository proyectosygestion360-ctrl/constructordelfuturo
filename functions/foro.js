// El Asistente de Alex en la comunidad: contesta a quien escribe, para que nadie se quede hablando solo.
//
//   · Prepara la respuesta al momento, pero sale pasados unos minutos (nunca antes de dos). Mientras, Alex la ve y la puede quitar.
//   · Si Alex ha contestado antes, no sale: su palabra vale más.
//   · Sale como «Asistente de Alex» y con la marca «IA». La ley europea obliga a decir que contesta una máquina (artículo 50 del Reglamento de IA).
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { db, conCorreo, ahora, admin, texto, deLista } from './base.js';
import { preguntar } from './gemini.js';
import { quedaIA, tapar } from './asistente.js';
import { teContestan } from './aprobaciones.js';
import { contarLoDeAntes } from './puntos.js';
import { FORO, OFICIOS } from './saber.js';
import { sacarPildoras } from './pildoras.js';

export const ASISTENTE = 'asistente', MAX_POR_HILO = 3;
const MINUTO = 6e4;
const ESQUEMA = { type: 'OBJECT', required: ['contesta', 'respuesta'], propertyOrdering: ['contesta', 'respuesta'], properties: { contesta: { type: 'BOOLEAN' }, respuesta: { type: 'STRING' } } };
const QUE = { presentaciones: 'Se presenta al club', obras: 'Enseña una obra', dudas: 'Tiene una duda del oficio', agenda: 'Cuenta qué días tiene libres', compras: 'Propone comprar material juntos' };
const PRECIO = /\d[\d.,]*\s*(mil\s*)?(€|euros?\b|eur\b|%)|€\s*\d/i;
const encendido = async () => (await db.doc('club/asistente').get()).data()?.solo?.foro !== false;
const esAlex = async (uid) => (await db.doc(`usuarios/${uid || '-'}`).get()).data()?.rol === 'admin';
const hiloDe = async (post) => (await db.collection(`foro/${post}/comentarios`).orderBy('creado').get()).docs.map((d) => d.data());

/** Lo que dice la IA no sale sin mirarlo: ni precios, ni datos tapados, ni parrafadas, ni hacerse pasar por Alex. */
export function revisada(r) {
  const t = String(r?.respuesta || '').replace(/[*_#`]/g, '').replace(/\s+/g, ' ').trim();
  if (!r?.contesta || t.length < 8 || t.length > 420 || PRECIO.test(t) || /\[(correo|teléfono|documento)\]|https?:|\bsoy alex\b/i.test(t)) return '';
  return t;
}

async function preparar(id, post, p, hilo, autor, a) {
  if (!(await encendido()) || !(await quedaIA())) return;
  const s = (await db.doc(`socios/${autor}`).get()).data() || {};
  const quien = `Escribe un socio${s.gremios?.length ? ` que hace ${s.gremios.slice(0, 3).map((g) => OFICIOS[g]).filter(Boolean).join(', ').toLowerCase()}` : ''}${s.zona ? ` y está en ${s.zona}` : ''}.`;
  const t = `${quien}\n${QUE[p.categoria] || 'Escribe en la comunidad'}${p.fotos?.length ? `, con ${p.fotos.length} ${p.fotos.length === 1 ? 'foto que tú no ves' : 'fotos que tú no ves'}` : ''}: «${tapar(p.texto)}»${hilo.length ? `\n\nLo que se ha contestado:\n${hilo.slice(-8).map((c) => `- ${c.autor === ASISTENTE ? 'Tú' : c.autor === p.autor ? 'Quien publicó' : 'Otro socio'}: «${tapar(c.texto).slice(0, 500)}»`).join('\n')}\n\nContesta solo a lo último.` : ''}`;
  const r = revisada(await preguntar('foro', { sistema: FORO, esquema: ESQUEMA, espera: 25000, mensajes: [{ de: 'persona', t }] }));
  if (!r) return;
  // Entre dos y cinco minutos. El reloj pasa cada minuto, así que nunca sale antes de dos.
  const sale = Timestamp.fromMillis(Date.now() + 2 * MINUTO + Math.random() * 3 * MINUTO);
  await db.doc(`respuestas/${id}`).create({ post, autor, a, texto: r, estado: 'esperando', sale, creada: ahora(), caduca: Timestamp.fromMillis(Date.now() + 90 * 864e5) }).catch(() => null);
}

/** Alguien publica: se prepara la respuesta. A lo de Alex y a los avisos no se contesta. */
export const contestarPublicacion = onDocumentCreated({ document: 'foro/{id}', timeoutSeconds: 90 }, async (e) => {
  const p = e.data?.data();
  if (!p || p.categoria === 'avisos' || await esAlex(p.autor)) return;
  await preparar(e.params.id, e.params.id, p, [], p.autor, '');
});

/** Alguien sigue la conversación. Solo donde el asistente ya ha hablado, sin Alex en el hilo y tres veces como mucho. */
export const contestarComentario = onDocumentCreated({ document: 'foro/{id}/comentarios/{c}', timeoutSeconds: 90 }, async (e) => {
  const c = e.data?.data(), post = e.params.id;
  if (!c || c.autor === ASISTENTE || await esAlex(c.autor)) return;
  const [p, hilo] = [(await db.doc(`foro/${post}`).get()).data(), await hiloDe(post)];
  const suyas = hilo.filter((x) => x.autor === ASISTENTE).length;
  if (!p || !suyas || suyas >= MAX_POR_HILO || (c.autor !== p.autor && !/\?/.test(c.texto))) return;
  for (const x of new Set(hilo.map((h) => h.autor))) if (x !== ASISTENTE && await esAlex(x)) return;
  await preparar(`${post}_${e.params.c}`, post, p, hilo, c.autor, e.params.c);
});

/** Sale una respuesta, si todavía hace falta. Devuelve en qué quedó. */
async function sacar(ref) {
  const r = await db.runTransaction(async (tx) => {
    const x = (await tx.get(ref)).data();
    if (x?.estado !== 'esperando') return null;
    tx.update(ref, { estado: 'saliendo' });
    return x;
  });
  if (!r) return '';
  const p = (await db.doc(`foro/${r.post}`).get()).data();
  let queda = p ? 'salio' : 'sin-publicacion';
  if (p) for (const c of await hiloDe(r.post)) if (c.autor !== ASISTENTE && await esAlex(c.autor)) { queda = 'contesto-alex'; break; }
  if (queda === 'salio') {
    await db.collection(`foro/${r.post}/comentarios`).add({ autor: ASISTENTE, ia: true, post: r.post, texto: r.texto, creado: ahora() });
    await teContestan(p.autor, ASISTENTE, { post: r.post, texto: r.texto }, 'El asistente de Alex').catch((e) => logger.warn('Aviso de respuesta', { error: String(e.message).slice(0, 200) }));
  }
  await ref.update({ estado: queda, decidida: ahora() });
  return queda;
}
async function pasar(hoy = Date.now()) {
  const l = (await db.collection('respuestas').where('estado', '==', 'esperando').limit(50).get()).docs.filter((d) => d.data().sale.toMillis() <= hoy);
  if (!l.length) return [];
  if (!(await encendido())) { await Promise.all(l.map((d) => d.ref.update({ estado: 'cancelada', decidida: ahora() }))); return []; }
  const van = [];
  for (const d of l) van.push([d.id, await sacar(d.ref).catch((e) => { logger.error('Respuesta en la comunidad', { error: String(e.message).slice(0, 200) }); return 'fallo'; })]);
  return van;
}
/** Cada minuto. Si no hay nada esperando, es una lectura por cosa. Los vídeos van primero y aparte: si algo falla, lo demás sale igual. */
export const sacarRespuestas = onSchedule({ schedule: '* * * * *', timeZone: 'Europe/Madrid', region: 'europe-west1', timeoutSeconds: 120, maxInstances: 1, ...conCorreo }, async () => {
  await sacarPildoras().catch((e) => logger.error('Vídeo programado sin salir', { error: String(e.message).slice(0, 200) }));
  await contarLoDeAntes(); await pasar();
});

/** Alex quita una respuesta que aún no ha salido, o la saca ya. */
export const respuestaForo = onCall(conCorreo, async (req) => {
  admin(req);
  const accion = deLista(req.data?.accion, ['cancelar', 'ya', 'reloj'], 'qué hago');
  if (accion === 'reloj') { // solo en las pruebas: aquí no hay reloj de verdad
    if (process.env.FUNCTIONS_EMULATOR !== 'true') throw new HttpsError('permission-denied', 'Solo en las pruebas.');
    return { antes: await contarLoDeAntes(), videos: await sacarPildoras(Date.now() + Number(req.data.minutos || 0) * MINUTO), van: await pasar(Date.now() + Number(req.data.minutos || 0) * MINUTO) };
  }
  const ref = db.doc(`respuestas/${texto(req.data?.id, 'respuesta', { max: 140 }).replace(/[^\w-]/g, '') || '-'}`);
  if (accion === 'ya') { const queda = await sacar(ref); if (!queda) throw new HttpsError('failed-precondition', 'Esa respuesta ya no está esperando.'); return { ok: true, queda }; }
  await db.runTransaction(async (tx) => {
    if ((await tx.get(ref)).data()?.estado !== 'esperando') throw new HttpsError('failed-precondition', 'Esa respuesta ya ha salido o ya no está.');
    tx.update(ref, { estado: 'cancelada', decidida: ahora() });
  });
  return { ok: true };
});
