// Crea las cuentas de administración (correos de ADMIN_EMAILS) la primera vez y
// manda a cada correo un enlace para que su dueño ponga la contraseña.
// La contraseña nunca pasa por aquí ni queda en ningún registro.
// Se ejecuta en cada despliegue, pero cada correo se atiende una sola vez.
import { createRequire } from 'node:module';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { marco } from '../functions/marco-correo.js';
import { unicoAdmin } from '../functions/club.js';

const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const PROYECTO = process.env.PROJECT;
// Acepta los correos separados por comas, punto y coma, espacios o saltos de línea, con o sin comillas.
const trozos = (process.env.ADMIN_EMAILS || '').toLowerCase().split(/[\s,;]+/).map((t) => t.replace(/^[<"'(\[]+|[>"')\].]+$/g, '').replace(/^mailto:/, '')).filter(Boolean);
const validos = [...new Set(trozos.filter((t) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(t)))];
const correos = [unicoAdmin(validos)].filter(Boolean); // El administrador es uno solo.
// Explica qué le pasa a cada trozo que no es un correo, sin escribir el trozo (el registro puede ser público).
for (const t of trozos.filter((x) => !validos.includes(x))) {
  const por = !t.includes('@') ? 'no tiene @' : t.split('@').length > 2 ? 'tiene más de una @' : !t.split('@')[1].includes('.') ? 'le falta el final tras la @ (por ejemplo .com)' : 'el final tras el último punto no es válido';
  console.log(`::warning title=Administración::Un trozo de ADMIN_EMAILS de ${t.length} letras no es un correo: ${por}. Se ignora.`);
}
if (!PROYECTO || !correos.length) { console.log('Sin correos de administración: nada que hacer.'); process.exit(0); }

initializeApp({ projectId: PROYECTO });
const auth = getAuth();
const db = getFirestore();
const marca = db.doc('sistema/admins-iniciales');

// Mismo remitente y misma web que el resto de correos (los deja escritos el despliegue en functions/.env).
const cfg = Object.fromEntries((() => { try { return readFileSync(new URL('../functions/.env', import.meta.url), 'utf8'); } catch { return ''; } })()
  .split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const WEB = process.env.WEB_URL || cfg.WEB_URL || 'https://elclubdelconstructor.org';
const REMITENTE = process.env.REMITENTE || cfg.REMITENTE || 'El Club del Constructor <hola@elclubdelconstructor.org>';
const html = (enlace) => marco({
  web: WEB,
  titulo: 'Tu cuenta de <b>administración</b> está lista',
  parrafos: [
    'Con este correo entras como administrador del club: decides lo que se publica, cambias planes, publicas solicitudes de clientes y gestionas socios.',
    'Pulsa el botón y elige tu contraseña. Después entra en la web con este correo y esa contraseña.',
  ],
  boton: { texto: 'Poner mi contraseña', url: enlace },
  nota: 'El enlace caduca en una hora. Si caduca, en la web pulsa «Entrar» y luego «¿Olvidaste la contraseña?».',
});

async function porResend(email, enlace) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: REMITENTE,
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
// Comprueba que de verdad hay uno solo (sin escribir correos: el registro es público).
const conRol = await db.collection('usuarios').where('rol', '==', 'admin').get();
// Los socios necesitan saber qué cuenta es la de Alex para poder escribirle.
if (conRol.size === 1) await db.doc('club/equipo').set({ alex: conRol.docs[0].id }, { merge: true });
console.log(conRol.size === 1 ? '::notice title=Administrador único::Hay 1 cuenta con el rol de administrador.' : `::warning title=Administrador único::Hay ${conRol.size} cuentas con el rol de administrador.`);
console.log(`::notice title=Administración::${n ? `Cuenta de administración lista; enviado el enlace para poner la contraseña (${n}).` : 'Cuentas de administración ya preparadas.'}`);
