// Correos del club con Resend. Todos salen con la misma plantilla de marca.
import { defineSecret, defineString } from 'firebase-functions/params';
import { logger } from 'firebase-functions';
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

/** Envía un correo y dice si ha salido. Si falla, lo apunta en el registro y no rompe la operación. `adjuntos`: [{ nombre, datos: Buffer }]. */
export async function enviar({ a, asunto, html, responderA, adjuntos = [], deAlex = false }) {
  const to = (Array.isArray(a) ? a : [a]).filter(Boolean);
  if (!to.length) return false;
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
    let res = await manda();
    // Resend admite pocos envíos por segundo: si nos frena o falla un momento, se prueba otra vez.
    for (let i = 1; i <= 2 && (res.status === 429 || res.status >= 500); i++) { await new Promise((ok) => setTimeout(ok, 1200 * i)); res = await manda(); }
    if (!res.ok) {
      logger.error('Resend respondió con error', { status: res.status, body: await res.text() });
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
      if (res.ok) van += tanda.length; else logger.error('Resend respondió con error', { status: res.status, body: await res.text() });
    } catch (err) { logger.error('No se pudo enviar la tanda', err); }
  }
  return van;
}

export { esc };
