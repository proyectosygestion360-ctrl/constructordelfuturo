// Prueba real del alta en la web ya publicada: crea una cuenta de usar y tirar, pide el correo de confirmación,
// mira que llegue, abre su enlace y comprueba que la cuenta queda confirmada. Lo mismo con el alta que prepara el asistente.
// Usa el buzón de pruebas de Resend (resend.dev): no se escribe a nadie. Al terminar, lo borra todo.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const P = process.env.PROJECT, K = (process.env.RESEND_API_KEY || '').trim(), WEB = process.env.WEB;
const clave = readFileSync(new URL('../js/firebase-config.js', import.meta.url), 'utf8').match(/"apiKey":\s*"([^"]+)"/)[1];
initializeApp({ projectId: P });
const auth = getAuth(), db = getFirestore();
const marca = Date.now().toString(36), uno = `delivered+cuenta-${marca}@resend.dev`, dos = `delivered+charla-${marca}@resend.dev`;
const post = async (u, d, cab = {}) => { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json', ...cab }, body: JSON.stringify(d), signal: AbortSignal.timeout(40000) }); return { s: r.status, d: await r.json().catch(() => ({})) }; };
const cuentas = (que, d) => post(`https://identitytoolkit.googleapis.com/v1/accounts:${que}?key=${clave}`, d);
const llamar = (f, data, token) => post(`https://europe-southwest1-${P}.cloudfunctions.net/${f}`, { data }, token ? { Authorization: `Bearer ${token}` } : {});
const resend = async (u) => (await fetch(`https://api.resend.com/${u}`, { headers: { Authorization: `Bearer ${K}` } })).json();
const debe = (c, t) => { if (!c) throw new Error(t); };

/** Espera a que el correo conste como entregado y devuelve el enlace de su botón. */
async function llega(a, trozo) {
  let visto = 'no sale';
  for (let i = 0; i < 15; i++) {
    await new Promise((ok) => setTimeout(ok, 2500));
    const x = ((await resend('emails?limit=20')).data || []).find((m) => [m.to].flat().includes(a));
    if (!x) continue;
    visto = x.last_event;
    if (visto !== 'delivered') continue;
    await new Promise((ok) => setTimeout(ok, 700));
    const enlace = ((await resend(`emails/${x.id}`)).html || '').replace(/&amp;/g, '&').match(new RegExp(`${WEB}/#${trozo}-([\\w-]+)`));
    debe(enlace, `el correo llega, pero sin su enlace a ${WEB}`);
    return enlace[1];
  }
  throw new Error(`el correo no llega (${visto})`);
}

let paso = 'crear la cuenta', uid, mal = '';
try {
  const c = await cuentas('signUp', { email: uno, password: `Prueba-${marca}`, returnSecureToken: true });
  debe(c.s === 200, c.d.error?.message); uid = c.d.localId;
  paso = 'pedir el correo de confirmación';
  const v = await llamar('enviarVerificacion', {}, c.d.idToken); debe(v.s === 200, v.d.error?.message);
  paso = 'recibir el correo de confirmación';
  const codigo = await llega(uno, 'correo');
  paso = 'abrir el enlace';
  const k = await cuentas('update', { oobCode: codigo }); debe(k.s === 200, k.d.error?.message);
  debe((await auth.getUser(uid)).emailVerified, 'la cuenta sigue sin confirmar');
  paso = 'pedir el alta desde el chat';
  const p = await llamar('pedirAlta', { nombre: 'Prueba del despliegue', tipo: 'empresa', gremios: ['reformas'], zona: 'Palma', firma: 'Prueba Del Despliegue', email: dos, decalogo: '2026-12', aceptaCondiciones: true, aceptaPrivacidad: true });
  debe(p.s === 200, p.d.error?.message);
  paso = 'recibir el correo del alta del chat';
  const llave = await llega(dos, 'confirmar');
  const a = await llamar('verAlta', { llave }); debe(a.s === 200, a.d.error?.message);
} catch (e) { mal = `${paso}: ${String(e.message).replace(/\S+@\S+/g, '[correo]').slice(0, 200)}`; }
if (uid) await auth.deleteUser(uid).catch(() => {});
await Promise.all((await db.collection('altas').where('email', '==', dos).get()).docs.map((x) => x.ref.delete())).catch(() => {});
console.log(mal ? `::error title=Alta de prueba::Falla al ${mal}` : '::notice title=Alta de prueba::Los dos correos salen, llegan y sus enlaces funcionan');
process.exit(mal ? 1 : 0);
