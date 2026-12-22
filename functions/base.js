// Lo que comparten todas las funciones: base de datos, permisos y comprobaciones de los datos que llegan.
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { HttpsError } from 'firebase-functions/v2/https';
import { setGlobalOptions } from 'firebase-functions/v2';
import { defineString } from 'firebase-functions/params';
import { createHash } from 'node:crypto';
import { RESEND_API_KEY } from './correo.js';
import { PLANES, unicoAdmin } from './club.js';

initializeApp();
setGlobalOptions({ region: 'europe-southwest1', maxInstances: 10 });
export const db = getFirestore();
export const auth = getAuth();

/** Correos de administración, separados por comas. Quien entra con uno de ellos es admin. */
const ADMINS = defineString('ADMINS', { default: '' });
export const admins = () => [unicoAdmin(ADMINS.value().toLowerCase().split(/[\s,;]+/)
  .map((t) => t.replace(/^[<"'(\[]+|[>"')\].]+$/g, '').replace(/^mailto:/, ''))
  .filter((t) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(t)))].filter(Boolean);

export const conCorreo = { secrets: [RESEND_API_KEY] };
export const ahora = () => FieldValue.serverTimestamp();

// ── Comprobaciones comunes ──────────────────────────────────────────────

export function sesion(req) {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Tienes que entrar con tu cuenta.');
  return req.auth;
}
export function verificada(req) {
  const a = sesion(req);
  if (!a.token.email_verified) throw new HttpsError('failed-precondition', 'Confirma tu correo antes de seguir.');
  return a;
}
export function staff(req) {
  const a = verificada(req);
  if (!['admin', 'moderador'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Solo para el equipo del club.');
  return a;
}
export function admin(req) {
  const a = verificada(req);
  if (a.token.rol !== 'admin') throw new HttpsError('permission-denied', 'Solo para administradores.');
  return a;
}
export function texto(v, campo, { min = 1, max = 500 } = {}) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length < min || s.length > max) throw new HttpsError('invalid-argument', `Revisa el campo «${campo}».`);
  return s;
}
export function opcional(v, max = 500) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}
export function correo(v) {
  const s = texto(v, 'correo', { max: 160 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) throw new HttpsError('invalid-argument', 'El correo no parece válido.');
  return s;
}
export function deLista(v, lista, campo) {
  if (!lista.includes(v)) throw new HttpsError('invalid-argument', `Elige un valor válido en «${campo}».`);
  return v;
}
/** Tope diario por conexión para lo que se usa sin cuenta. Guarda un código, no la dirección. */
export async function limitar(req, que, max, aviso) {
  const clave = createHash('sha256').update(`${que}|${req.rawRequest?.ip || 'desconocida'}|${new Date().toISOString().slice(0, 10)}`).digest('hex').slice(0, 32);
  const ref = db.doc(`limites/${clave}`);
  await db.runTransaction(async (tx) => {
    const n = (await tx.get(ref)).data()?.n || 0;
    if (n >= max) throw new HttpsError('resource-exhausted', aviso);
    tx.set(ref, { n: n + 1, caduca: Timestamp.fromMillis(Date.now() + 2 * 864e5) }, { merge: true });
  });
}
export const orden = (plan, val = { suma: 0, n: 0 }) => PLANES[plan].orden * 10 + (val.n ? val.suma / val.n : 0);

export async function auditar(quien, accion, detalle) {
  await db.collection('auditoria').add({ quien, accion, detalle, cuando: ahora() });
}
export async function correosDe(uids) {
  const res = await Promise.all(uids.map((u) => auth.getUser(u).then((x) => x.email).catch(() => null)));
  return res.filter(Boolean);
}
export async function correosStaff() {
  const snap = await db.collection('usuarios').where('rol', 'in', ['admin', 'moderador']).get();
  return [...new Set([...snap.docs.map((d) => d.data().email), ...admins()])].filter(Boolean);
}
