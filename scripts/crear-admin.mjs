// Crea las cuentas de administración (correos de ADMIN_EMAILS) la primera vez y
// manda a cada correo un enlace para que su dueño ponga la contraseña.
// La contraseña nunca pasa por aquí ni queda en ningún registro.
// Se ejecuta en cada despliegue, pero cada correo se atiende una sola vez.
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';

const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const PROYECTO = process.env.PROJECT;
// Acepta los correos separados por comas, punto y coma, espacios o saltos de línea, con o sin comillas.
const trozos = (process.env.ADMIN_EMAILS || '').toLowerCase().split(/[\s,;]+/).map((t) => t.replace(/^[<"'(\[]+|[>"')\].]+$/g, '').replace(/^mailto:/, '')).filter(Boolean);
const correos = [...new Set(trozos.filter((t) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(t)))];
// Explica qué le pasa a cada trozo que no es un correo, sin escribir el trozo (el registro puede ser público).
for (const t of trozos.filter((x) => !correos.includes(x))) {
  const por = !t.includes('@') ? 'no tiene @' : t.split('@').length > 2 ? 'tiene más de una @' : !t.split('@')[1].includes('.') ? 'le falta el final tras la @ (por ejemplo .com)' : 'el final tras el último punto no es válido';
  console.log(`::warning title=Administración::Un trozo de ADMIN_EMAILS de ${t.length} letras no es un correo: ${por}. Se ignora.`);
}
if (!PROYECTO || !correos.length) { console.log('Sin correos de administración: nada que hacer.'); process.exit(0); }

initializeApp({ projectId: PROYECTO });
const auth = getAuth();
const db = getFirestore();
const marca = db.doc('sistema/admins-iniciales');

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const html = (enlace) => `<!doctype html><html lang="es"><body style="margin:0;background:#0B0C0E;padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px" cellpadding="0" cellspacing="0">
<tr><td style="padding:0 8px 20px;font:20px Georgia,'Times New Roman',serif;color:#FBFBF9">El Club del Constructor</td></tr>
<tr><td style="background:#E4D8CC;border-radius:22px;padding:36px 32px">
<h1 style="margin:0 0 18px;font:400 30px/1.15 Georgia,'Times New Roman',serif;color:#0B0C0E">Tu cuenta de administración está lista</h1>
<p style="margin:0 0 16px;font:16px/1.6 Helvetica,Arial,sans-serif;color:#2E231A">Con este correo entras como administrador del club: apruebas altas, cambias planes, publicas solicitudes de clientes y gestionas socios.</p>
<p style="margin:0 0 16px;font:16px/1.6 Helvetica,Arial,sans-serif;color:#2E231A">Pulsa el botón y elige tu contraseña. Después entra en la web con este correo y esa contraseña.</p>
<a href="${esc(enlace)}" style="display:inline-block;margin:8px 0 4px;padding:15px 26px;border-radius:14px;background:#F3B111;color:#1A1205;font:600 15px Helvetica,Arial,sans-serif;text-decoration:none">Poner mi contraseña</a>
<p style="margin:18px 0 0;font:13px/1.6 Helvetica,Arial,sans-serif;color:#6A5F55">El enlace caduca en una hora. Si caduca, en la web pulsa «Entrar» y luego «He olvidado la contraseña».</p>
</td></tr></table></td></tr></table></body></html>`;

async function porResend(email, enlace) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'El Club del Constructor <club@proyectosygestion360.com>',
      to: [email], subject: 'Tu cuenta de administración del Club del Constructor', html: html(enlace),
    }),
  });
  return r.ok;
}

// Plan B: el correo de recuperación de Firebase (sale de su propio servidor de correo).
async function porFirebase(email) {
  const cfg = await import(new URL('../js/firebase-config.js', import.meta.url)).catch(() => null);
  const apiKey = cfg?.FIREBASE?.apiKey;
  if (!apiKey) return false;
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-Locale': 'es' },
    body: JSON.stringify({ requestType: 'PASSWORD_RESET', email }),
  });
  return r.ok;
}

const hechos = (await marca.get()).data()?.correos || [];
let n = 0;
for (const email of correos) {
  if (hechos.includes(email)) continue;
  let u = await auth.getUserByEmail(email).catch(() => null);
  if (!u) {
    u = await auth.createUser({ email, emailVerified: true, password: randomBytes(24).toString('base64url'), displayName: 'Administración' });
  } else if (!u.emailVerified) {
    // Alguien pudo registrarse con este correo sin ser su dueño: se le cambia la contraseña
    // por una al azar y se cierra su sesión. Solo quien lea el correo podrá poner la suya.
    await auth.updateUser(u.uid, { emailVerified: true, password: randomBytes(24).toString('base64url') });
    await auth.revokeRefreshTokens(u.uid);
  }
  const claims = u.customClaims || {};
  await auth.setCustomUserClaims(u.uid, { ...claims, rol: 'admin', plan: claims.plan || 'vip' });
  let enlace = await auth.generatePasswordResetLink(email);
  enlace = /[?&]lang=/.test(enlace) ? enlace.replace(/([?&])lang=[^&]*/, '$1lang=es') : `${enlace}&lang=es`;
  const ok = (await porResend(email, enlace).catch(() => false)) || (await porFirebase(email).catch(() => false));
  if (!ok) { console.log('::warning title=Administración::No se pudo enviar el correo para poner la contraseña. Usa «He olvidado la contraseña» en la web.'); continue; }
  await marca.set({ correos: FieldValue.arrayUnion(email) }, { merge: true });
  n++;
}
console.log(`::notice title=Administración::${n ? `Cuenta de administración lista; enviado el enlace para poner la contraseña (${n}).` : 'Cuentas de administración ya preparadas.'}`);
