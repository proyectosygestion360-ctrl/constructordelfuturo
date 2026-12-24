// Correos del club con Resend. Todos salen con la misma plantilla de marca.
import { defineSecret, defineString } from 'firebase-functions/params';
import { logger } from 'firebase-functions';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { marco, esc } from './marco-correo.js';

export const RESEND_API_KEY = defineSecret('RESEND_API_KEY');
export const REMITENTE = defineString('REMITENTE', { default: 'El Club del Constructor <onboarding@resend.dev>' });
export const WEB_URL = defineString('WEB_URL', { default: 'https://constructor-del-futuro.web.app' });
// Las respuestas a los correos del club llegan a este buzón (el remitente no tiene bandeja de entrada).
export const RESPONDER_A = defineString('RESPONDER_A', { default: '' });

/** Plantilla de marca: la misma tarjeta para todos los correos (ver marco-correo.js). */
export function plantilla({ titulo, parrafos = [], boton, lista, nota, pie, deAlex }) {
  return marco({ web: WEB_URL.value(), titulo, parrafos, boton, lista, nota, pie, deAlex });
}

/** El mismo buzón del club, pero quien escribe es Alex. */
const remite = (deAlex) => (deAlex ? REMITENTE.value().replace(/^[^<]*</, 'Alex Castells · El Club del Constructor <') : REMITENTE.value());

/** Lo que ve la persona cuando el correo que espera no ha podido salir. */
export const NO_SALE = 'No hemos podido mandarte el correo. Espera un minuto y vuelve a pulsar.';

// ── Que lleguen todos, aunque el plan de correos tenga un tope al día ────
// Con el plan gratis de Resend salen 100 al día. Los que alguien está esperando (entrar, cambiar la contraseña, un contrato)
// pasan siempre primero; los demás, cuando el día va lleno, hacen cola y salen solos en cuanto hay sitio. Con un plan de pago no hay cola.
const TOPE = 100, RESERVA = 55;
const hoyUtc = () => new Date().toISOString().slice(0, 10);
const refCupo = () => getFirestore().doc('limites/correo');
let sinTope = false; // con un plan de pago Resend no manda la cuenta del día
async function usadosHoy() {
  if (sinTope) return 0;
  let c; try { c = (await refCupo().get()).data(); } catch { return 0; } // si no se puede mirar, se manda
  return c?.dia === hoyUtc() ? c.usados || 0 : 0;
}
async function apuntarUso(res, lleno) {
  const v = res.headers.get('x-resend-daily-quota');
  if (!lleno && v === null) { if (res.ok) sinTope = true; return; }
  sinTope = false;
  try { await refCupo().set({ dia: hoyUtc(), usados: lleno ? TOPE : Number(v) || 0, tope: TOPE }, { merge: true }); } catch (e) { logger.warn('Cuenta de correos', e.message); }
}
/** ¿Se ha acabado el cupo de hoy? */
export const sinCupo = async () => (await usadosHoy()) >= TOPE;
async function encolar(l) {
  const db = getFirestore(), lote = db.batch();
  l.forEach((m) => lote.set(db.collection('cola').doc(), { ...m, creado: FieldValue.serverTimestamp() }));
  lote.set(refCupo(), { esperan: FieldValue.increment(l.length) }, { merge: true });
  await lote.commit();
  logger.info('Correos en cola', { cuantos: l.length });
  return true;
}
/** Manda lo que espera, lo más antiguo primero, sin gastar lo que hace falta para las altas. De noche se apura lo que quede del día. */
export async function vaciarCola(hora = Number(new Date().toLocaleString('es-ES', { hour: 'numeric', hour12: false, timeZone: 'Europe/Madrid' }))) {
  const db = getFirestore();
  let sitio = (hora >= 19 ? TOPE - 10 : RESERVA) - (await usadosHoy()), van = 0;
  const l = await db.collection('cola').orderBy('creado').limit(60).get();
  for (const d of l.docs) {
    const m = d.data();
    // Se quita antes de mandarlo: mejor que falte uno que mandarlo dos veces. Lo de hace más de cuatro días ya no viene a cuento.
    const viejo = Date.now() - m.creado.toMillis() > 4 * 864e5;
    if (!viejo && sitio < 1) break;
    await d.ref.delete();
    if (viejo) continue;
    const ok = await enviar({ a: m.a, asunto: m.asunto, html: m.html, responderA: m.responderA, deAlex: m.deAlex, urgente: true, adjuntos: (m.adjuntos || []).map((x) => ({ nombre: x.nombre, datos: Buffer.from(x.datos) })) });
    if (ok) { van += 1; sitio -= m.a.length; } else if (await sinCupo()) { await d.ref.set(m); break; }
    await new Promise((r) => setTimeout(r, 150));
  }
  const quedan = (await db.collection('cola').count().get()).data().count;
  await refCupo().set({ esperan: quedan }, { merge: true });
  return { van, quedan };
}

/** Envía un correo y dice si ha salido (o si queda en cola para salir solo). Si falla, lo apunta en el registro y no rompe la operación.
    `adjuntos`: [{ nombre, datos: Buffer }]. `urgente`: alguien lo está esperando ahora, no hace cola. */
export async function enviar({ a, asunto, html, responderA, adjuntos = [], deAlex = false, urgente = false }) {
  const to = (Array.isArray(a) ? a : [a]).filter(Boolean);
  if (!to.length) return false;
  const usados = await usadosHoy();
  if (!urgente && usados + to.length > RESERVA) return encolar([{ a: to, asunto, html, responderA: responderA || '', deAlex, adjuntos: adjuntos.map((x) => ({ nombre: x.nombre, datos: x.datos })) }]).catch((e) => { logger.error('Cola de correos', e); return false; });
  if (usados >= TOPE) { logger.error('Hoy ya no caben más correos', { asunto: String(asunto).slice(0, 30) }); return false; }
  if (process.env.FUNCTIONS_EMULATOR === 'true') {
    logger.info('Correo (modo prueba, no se envía)', { to, asunto, adjuntos: adjuntos.map((x) => `${x.nombre} (${x.datos.length} bytes)`) });
    return true;
  }
  const manda = () => fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY.value()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: remite(deAlex), to, subject: asunto, html, reply_to: responderA || RESPONDER_A.value() || undefined,
      ...(adjuntos.length ? { attachments: adjuntos.map((x) => ({ filename: x.nombre, content: x.datos.toString('base64') })) } : {}) }),
  });
  try {
    let res = await manda(), texto = '';
    const lleno = async () => { if (res.status !== 429) return false; texto = await res.text(); return /quota/i.test(texto); };
    // Resend admite pocos envíos por segundo: si nos frena o falla un momento, se prueba otra vez.
    let tope = await lleno();
    for (let i = 1; i <= 2 && !tope && (res.status === 429 || res.status >= 500); i++) { await new Promise((ok) => setTimeout(ok, 1200 * i)); res = await manda(); tope = await lleno(); }
    await apuntarUso(res, tope);
    if (!res.ok) {
      logger.error('Resend respondió con error', { status: res.status, body: texto || await res.text() });
      return false;
    }
    return true;
  } catch (err) {
    logger.error('No se pudo enviar el correo', err);
    return false;
  }
}

/** El mismo correo a mucha gente, de una vez: Resend los admite en tandas de 100, y así nadie espera a los demás. Cada uno recibe el suyo. */
export async function enviarATodos(correos, { asunto, html }) {
  const l = [...new Set(correos.filter(Boolean))];
  if (l.length && (await usadosHoy()) + l.length > RESERVA) { await encolar(l.map((x) => ({ a: [x], asunto, html, responderA: '', deAlex: false, adjuntos: [] }))).catch((e) => logger.error('Cola de correos', e)); return l.length; }
  if (process.env.FUNCTIONS_EMULATOR === 'true') { if (l.length) logger.info('Correo a varios (modo prueba, no se envía)', { cuantos: l.length, asunto }); return l.length; }
  let van = 0;
  for (let i = 0; i < l.length; i += 100) {
    const tanda = l.slice(i, i + 100), manda = () => fetch('https://api.resend.com/emails/batch', {
      method: 'POST', headers: { Authorization: `Bearer ${RESEND_API_KEY.value()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(tanda.map((to) => ({ from: REMITENTE.value(), to: [to], subject: asunto, html, reply_to: RESPONDER_A.value() || undefined }))),
    });
    try {
      let res = await manda();
      for (let n = 1; n <= 2 && (res.status === 429 || res.status >= 500); n++) { await new Promise((ok) => setTimeout(ok, 1200 * n)); res = await manda(); }
      await apuntarUso(res, false);
      if (res.ok) van += tanda.length; else logger.error('Resend respondió con error', { status: res.status, body: await res.text() });
    } catch (err) { logger.error('No se pudo enviar la tanda', err); }
  }
  return van;
}

export { esc };
