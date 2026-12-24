// Lo que se mide del club. Nada de cookies ni de seguir a nadie por la web: de quien solo mira se cuentan números sueltos por día,
// sin guardar quién es. De los socios se sabe lo que ya está en su cuenta: cuándo entró por última vez y cuántas veces ha vuelto.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { createHash, randomBytes } from 'node:crypto';
import { db, auth, conCorreo, ahora, admin, texto } from './base.js';
import { avisarEntrada } from './alta.js';
import { WEB_URL, enviar, plantilla, esc, vaciarCola } from './correo.js';

/** De dónde llega la gente. Lo que no esté aquí es «otra». */
const SITIOS = ['grupo', 'whatsapp', 'google', 'instagram', 'facebook', 'linkedin', 'correo', 'directo'];
export const sitio = (v) => (SITIOS.includes(v) ? v : 'otra');
const hoyEs = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });

/** Suma uno a las visitas del día o a quien abre el formulario de alta. No guarda quién ha sido. */
export const apuntar = onCall({ maxInstances: 3 }, async (req) => {
  const que = { visita: 'visitas', empezar: 'empiezan' }[req.data?.que], de = sitio(req.data?.de);
  if (!que) throw new HttpsError('invalid-argument', 'No sé qué apuntar.');
  if (/bot|crawl|spider|headless|lighthouse|preview/i.test(req.rawRequest?.headers?.['user-agent'] || '') && process.env.FUNCTIONS_EMULATOR !== 'true') return { ok: true };
  await db.doc(`metricas/${hoyEs()}`).set({ dia: hoyEs(), [que]: FieldValue.increment(1), [que === 'visitas' ? 'de' : 'deAlta']: { [de]: FieldValue.increment(1) } }, { merge: true });
  return { ok: true };
});

/** Al abrir la plataforma: la última vez que ha entrado y cuántas veces ha vuelto. Volver es entrar otra vez pasada media hora. */
export const alEntrar = (u, token) => {
  const antes = u.ultima?.toMillis?.() || 0, x = {};
  if (Date.now() - antes > 30 * 6e4) Object.assign(x, { ultima: ahora(), veces: FieldValue.increment(1) });
  if (token.email_verified && !u.correoOk) x.correoOk = true;
  return x;
};

// ── A quien se quedó a medias, un empujón ───────────────────────────────
const claveDe = (llave) => createHash('sha256').update(llave).digest('hex');
const carta = (email, parrafos, boton, url) => enviar({
  a: email, deAlex: true, urgente: true, asunto: 'Te falta un paso para entrar en el club',
  html: plantilla({ deAlex: true, titulo: 'Te falta <b>un paso</b>', parrafos: ['Hola, soy Alex Castells.', ...parrafos], boton: { texto: boton, url: `${WEB_URL.value()}/#${url}` },
    pie: 'Te escribo solo porque empezaste el alta. Si has cambiado de idea, no hagas nada: no te escribo más.' }),
});

/** `tipo`: «cuenta» (creó la cuenta y no siguió) o «chat» (se la preparó el asistente y no abrió el correo). */
async function recordarA(tipo, id) {
  if (tipo === 'chat') {
    const ref = db.doc(`altas/${id}`), a = (await ref.get()).data();
    if (!a || a.estado !== 'esperando' || !a.email) return false;
    // El enlace no se guarda, así que se hace otro. El de antes deja de valer.
    const llave = randomBytes(32).toString('hex');
    await db.batch().set(db.doc(`altas/${claveDe(llave)}`), { ...a, recordado: ahora(), caduca: Timestamp.fromMillis(Date.now() + 7 * 864e5) }).delete(ref).commit();
    return carta(a.email, [`Tengo casi lista el alta de <b>${esc(a.ficha?.nombre)}</b>. Solo falta que elijas una contraseña.`, 'Pulsa el botón y ya estás dentro. Es gratis.'], 'Terminar mi alta', `confirmar-${llave}`);
  }
  const ref = db.doc(`usuarios/${id}`), u = (await ref.get()).data();
  if (!u?.email || u.rol || u.estado !== 'sin-alta') return false;
  await ref.update({ recordado: ahora() });
  const cuenta = await auth.getUser(id).catch(() => null);
  if (!cuenta) return false;
  if (cuenta.emailVerified) return carta(u.email, ['Ya tienes tu cuenta, pero te falta decirnos qué haces y por dónde trabajas.', 'Se tarda dos minutos y es gratis. En cuanto termines, ya estás dentro.'], 'Terminar mi alta', 'alta');
  const codigo = new URL(await auth.generateEmailVerificationLink(u.email)).searchParams.get('oobCode');
  return carta(u.email, ['Creaste tu cuenta, pero te falta confirmar este correo.', 'Pulsa el botón y sigues donde lo dejaste. Son dos minutos y es gratis.'], 'Confirmar y seguir', `correo-${codigo}`);
}
const hace = (t, horas) => !t || Date.now() - t.toMillis() > horas * 36e5;

/** Alex se lo recuerda a uno o a varios con un toque. A la misma persona, como mucho una vez al día. */
export const recordar = onCall(conCorreo, async (req) => {
  admin(req);
  if (process.env.FUNCTIONS_EMULATOR === 'true' && req.data?.accion === 'reloj') return { recordados: await recordarSolos(), ...(await vaciarCola(req.data.hora)) }; // solo en las pruebas
  const l = (Array.isArray(req.data?.a) ? req.data.a : []).slice(0, 60);
  let van = 0;
  for (const x of l) {
    const id = texto(x?.id, 'persona', { max: 128 }), tipo = x?.tipo === 'chat' ? 'chat' : 'cuenta';
    if (!/^[\w-]+$/.test(id)) continue;
    const d = (await db.doc(`${tipo === 'chat' ? 'altas' : 'usuarios'}/${id}`).get()).data();
    if (d && hace(d.recordado, 20) && await recordarA(tipo, id).catch((e) => { logger.error('Recordatorio', e.message); return false; })) van += 1;
  }
  return { van };
});

/** Una sola vez, al día siguiente, a quien empezó y no terminó. */
async function recordarSolos() {
  if ((await db.doc('club/asistente').get()).data()?.solo?.cartas === false) return 0;
  const [us, as] = await Promise.all([db.collection('usuarios').where('estado', '==', 'sin-alta').limit(200).get(), db.collection('altas').where('estado', '==', 'esperando').limit(200).get()]);
  const toca = (d, t) => !d.recordado && t && Date.now() - t.toMillis() > 14 * 36e5 && Date.now() - t.toMillis() < 6 * 864e5;
  const cuentas = us.docs.filter((d) => toca(d.data(), d.data().creado)), tienen = new Set(us.docs.map((d) => d.data().email));
  const chat = as.docs.filter((d) => toca(d.data(), d.data().creada) && !tienen.has(d.data().email));
  let van = 0;
  for (const [t, d] of [...cuentas.map((x) => ['cuenta', x]), ...chat.map((x) => ['chat', x])]) if (await recordarA(t, d.id).catch((e) => { logger.error('Recordatorio', e.message); return false; })) van += 1;
  logger.info('Recordatorios', { van });
  return van;
}

/** Cada media hora, de día: salen los correos que hacían cola. A las diez, además, el recordatorio a quien se quedó a medias. */
export const repartirCorreos = onSchedule({ schedule: '*/30 8-21 * * *', timeZone: 'Europe/Madrid', region: 'europe-west1', timeoutSeconds: 300, maxInstances: 1, ...conCorreo }, async () => {
  const [h, m] = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Madrid' }).split(':').map(Number);
  if (h === 10 && m >= 30) await recordarSolos();
  await avisarEntrada().catch((e) => logger.error('Aviso de altas', e.message));
  const r = await vaciarCola(h);
  if (r.van || r.quedan) logger.info('Cola de correos', r);
});
