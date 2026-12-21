// Correos del club con Resend. Todos salen con la misma plantilla de marca.
import { defineSecret, defineString } from 'firebase-functions/params';
import { logger } from 'firebase-functions';

export const RESEND_API_KEY = defineSecret('RESEND_API_KEY');
export const REMITENTE = defineString('REMITENTE', { default: 'El Club del Constructor <onboarding@resend.dev>' });
export const WEB_URL = defineString('WEB_URL', { default: 'https://constructor-del-futuro.web.app' });
// Las respuestas a los correos del club llegan a este buzón (el remitente no tiene bandeja de entrada).
export const RESPONDER_A = defineString('RESPONDER_A', { default: '' });

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Plantilla de marca: negro, arena y el amarillo del logo, titular en serif. */
export function plantilla({ titulo, parrafos = [], boton, pie }) {
  const web = WEB_URL.value();
  const ps = parrafos.map((p) => `<p style="margin:0 0 16px;font:16px/1.6 Helvetica,Arial,sans-serif;color:#2E231A">${p}</p>`).join('');
  const cta = boton
    ? `<a href="${esc(boton.url)}" style="display:inline-block;margin:8px 0 4px;padding:15px 26px;border-radius:14px;background:#F3B111;color:#1A1205;font:600 15px Helvetica,Arial,sans-serif;text-decoration:none">${esc(boton.texto)}</a>`
    : '';
  return `<!doctype html><html lang="es"><body style="margin:0;background:#0B0C0E;padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">
<tr><td style="padding:0 8px 20px;font:20px Georgia,'Times New Roman',serif;color:#FBFBF9">El Club del Constructor</td></tr>
<tr><td style="background:#E4D8CC;border-radius:22px;padding:36px 32px">
<h1 style="margin:0 0 18px;font:400 30px/1.15 Georgia,'Times New Roman',serif;color:#0B0C0E">${titulo}</h1>
${ps}${cta}
</td></tr>
<tr><td style="padding:20px 8px;font:12px/1.6 Helvetica,Arial,sans-serif;color:rgba(255,255,255,.6)">
${pie || 'Recibes este correo porque tienes relación con El Club del Constructor.'}<br>
<a href="${esc(web)}/#privacidad" style="color:#E4D8CC">Privacidad</a> · <a href="${esc(web)}" style="color:#E4D8CC">${esc(web.replace(/^https?:\/\//, ''))}</a>
</td></tr></table></td></tr></table></body></html>`;
}

/** Envía un correo. Si falla, lo apunta en el registro y no rompe la operación. */
export async function enviar({ a, asunto, html, responderA }) {
  const to = (Array.isArray(a) ? a : [a]).filter(Boolean);
  if (!to.length) return false;
  if (process.env.FUNCTIONS_EMULATOR === 'true') {
    logger.info('Correo (modo prueba, no se envía)', { to, asunto });
    return true;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY.value()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: REMITENTE.value(), to, subject: asunto, html, reply_to: responderA || RESPONDER_A.value() || undefined }),
    });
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
