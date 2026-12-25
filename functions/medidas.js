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
const SITIOS = ['grupo', 'whatsapp', 'google', 'instagram', 'facebook', 'linkedin', 'tiktok', 'youtube', 'ia', 'tarjeta', 'correo', 'directo'];
export const sitio = (v) => (SITIOS.includes(v) ? v : 'otra');
const hoyEs = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });

const NOMBRE = /^[a-z0-9][a-z0-9-]{0,39}$/, uno = (l) => (v) => l.includes(v);
/** Qué se puede sumar, en qué cajón y qué nombres valen. Nada más entra. */
const CAJONES = {
  pagina: ['paginas', (v) => NOMBRE.test(v)], dentro: ['dentro', (v) => NOMBRE.test(v)],
  alta: ['pasos', uno(['escribe', 'correo', 'ficha'])], obra: ['obra', uno(['abre', 'datos', 'enviada'])], chat: ['chat', uno(['abre', 'escribe'])],
  carga: ['carga', uno(['rapida', 'normal', 'lenta'])], fallo: ['fallos', (v) => /^[a-z0-9-]{1,40}\|[\w.-]{1,40}:\d{1,6}$/.test(v)],
};
const TOPE = 60; // nombres distintos por cajón y día: si alguien manda basura, cae en «otra»

/** Suma lo que ha pasado en una visita a los totales del día. No guarda quién ha sido, ni su conexión. */
export const apuntar = onCall({ maxInstances: 3 }, async (req) => {
  const d = req.data || {}, l = (Array.isArray(d.l) ? d.l : [d]).slice(0, 40), de = sitio(d.de), suma = {}, ref = db.doc(`metricas/${hoyEs()}`);
  if (/bot|crawl|spider|headless|lighthouse|preview/i.test(req.rawRequest?.headers?.['user-agent'] || '') && process.env.FUNCTIONS_EMULATOR !== 'true') return { ok: true };
  const mas = (k, n = 1) => { suma[k] = (suma[k] || 0) + n; }, en = (c, k, n = 1) => { (suma[c] ||= {})[k] = (suma[c][k] || 0) + n; };
  for (const x of l) {
    const cual = typeof x?.cual === 'string' ? x.cual : '';
    if (x?.que === 'visita') {
      mas('visitas'); en('de', de); en('horas', new Date().toLocaleTimeString('en-GB', { hour: '2-digit', timeZone: 'Europe/Madrid' }).slice(0, 2));
      if (NOMBRE.test(cual)) en('entra', cual);
      if (['movil', 'tableta', 'ordenador'].includes(d.aparato)) en('aparatos', d.aparato);
      if (NOMBRE.test(d.campana || '')) en('campanas', d.campana);
    } else if (x?.que === 'empezar') { mas('empiezan'); en('deAlta', de); }
    else if (x?.que === 'queda') { mas('quedan'); en('deQueda', de); }
    else if (x?.que === 'minuto') mas('minutos', Math.min(30, Math.max(1, Math.round(Number(x.n) || 1))));
    else if (CAJONES[x?.que]?.[1](cual)) en(CAJONES[x.que][0], cual);
  }
  if (!Object.keys(suma).length) throw new HttpsError('invalid-argument', 'No sé qué apuntar.');
  const hay = (await ref.get()).data() || {}, pon = { dia: hoyEs() };
  for (const [k, v] of Object.entries(suma)) {
    if (typeof v === 'number') { pon[k] = FieldValue.increment(v); continue; }
    const caja = {}, van = new Set(Object.keys(hay[k] || {}));
    for (const [c, n] of Object.entries(v)) { const x = van.has(c) || van.size < TOPE ? c : 'otra'; van.add(x); caja[x] = (caja[x] || 0) + n; }
    pon[k] = Object.fromEntries(Object.entries(caja).map(([c, n]) => [c, FieldValue.increment(n)]));
  }
  await ref.set(pon, { merge: true });
  return { ok: true };
});

/** Un socio que entra hoy por primera vez: suma uno a «socios que han entrado» del día. */
export const socioHoy = async (uid, u) => {
  if (!['socio', 'moderador'].includes(u.rol) || u.visto === hoyEs()) return;
  await db.batch().update(db.doc(`usuarios/${uid}`), { visto: hoyEs() }).set(db.doc(`metricas/${hoyEs()}`), { dia: hoyEs(), activos: FieldValue.increment(1) }, { merge: true }).commit().catch((e) => logger.warn('Socio hoy', e.message));
};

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
