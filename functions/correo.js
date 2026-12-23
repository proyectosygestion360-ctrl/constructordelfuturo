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
export function plantilla({ titulo, parrafos = [], boton, lista, nota, pie }) {
  return marco({ web: WEB_URL.value(), titulo, parrafos, boton, lista, nota, pie });
}

/** Lo que ve la persona cuando el correo que espera no ha podido salir. */
export const NO_SALE = 'No hemos podido mandarte el correo. Espera un minuto y vuelve a pulsar.';

/** Envía un correo y dice si ha salido. Si falla, lo apunta en el registro y no rompe la operación. `adjuntos`: [{ nombre, datos: Buffer }]. */
export async function enviar({ a, asunto, html, responderA, adjuntos = [] }) {
  const to = (Array.isArray(a) ? a : [a]).filter(Boolean);
  if (!to.length) return false;
  if (process.env.FUNCTIONS_EMULATOR === 'true') {
    logger.info('Correo (modo prueba, no se envía)', { to, asunto, adjuntos: adjuntos.map((x) => `${x.nombre} (${x.datos.length} bytes)`) });
    return true;
  }
  const manda = () => fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY.value()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: REMITENTE.value(), to, subject: asunto, html, reply_to: responderA || RESPONDER_A.value() || undefined,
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

export { esc };
