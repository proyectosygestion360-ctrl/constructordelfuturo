// Deja el club vacío, solo con la cuenta de administración. Sin MODO=borrar solo cuenta lo que hay, no toca nada.
// Se queda lo de la cuenta de administración: su acceso, su ficha, su página web, sus vídeos y los ajustes del club.
// El registro es público: aquí solo se escriben números.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');

const P = process.env.PROJECT, CUBO = process.env.CUBO || `${P}.firebasestorage.app`;
initializeApp({ projectId: P, storageBucket: CUBO });
const db = getFirestore(), auth = getAuth(), cubo = getStorage().bucket();
const di = (t, v) => console.log(`» ${t}: ${v}`);

const cuentas = [];
for (let pag; ;) { const r = await auth.listUsers(1000, pag); cuentas.push(...r.users); pag = r.pageToken; if (!pag) break; }
const jefes = (await db.collection('usuarios').where('rol', '==', 'admin').get()).docs.map((d) => d.id);
const conRol = cuentas.filter((u) => u.customClaims?.rol === 'admin').map((u) => u.uid);
const JEFE = jefes.length === 1 && conRol.length === 1 && jefes[0] === conRol[0] ? jefes[0] : null;
di('Cuentas', `${cuentas.length} en total, ${cuentas.filter((u) => u.emailVerified).length} con el correo confirmado; administración: ${jefes.length} en la base y ${conRol.length} en el acceso${JEFE ? ' (es la misma)' : ' (NO cuadra)'}`);

const DE = ['autor', 'uid', 'de', 'propietario'];
const cols = await db.listCollections();
for (const c of cols) {
  const s = await c.get();
  const suyos = s.docs.filter((d) => d.id === JEFE || DE.some((k) => d.data()[k] === JEFE)).length;
  const cuenta = (k) => Object.entries(s.docs.reduce((n, d) => { const v = d.data()[k]; if (typeof v === 'string' && v.length < 20) n[v] = (n[v] || 0) + 1; return n; }, {})).map(([v, n]) => `${v} ${n}`).join(', ');
  di(c.id, `${s.size} (${suyos} de administración)${['trabajos', 'contratos', 'solicitudes', 'usuarios', 'pildoras'].includes(c.id) ? ` · ${cuenta('estado')}` : ''}`);
}
// ¿Es de prueba? Se mira sin escribir ningún dato: si el correo es de una de las cuentas o si lo dice el texto.
const correos = new Set(cuentas.map((u) => u.email));
for (const d of (await db.collection('solicitudes').get()).docs) {
  const c = (await d.ref.collection('privado').doc('contacto').get()).data() || {}, t = JSON.stringify([d.data(), c]).toLowerCase();
  di('Petición de cliente', `correo de una cuenta del club: ${correos.has(c.email) ? 'sí' : 'no'} · pone prueba o test: ${/prueba|test|asdf/.test(t) ? 'sí' : 'no'} · días: ${Math.round((Date.now() - d.createTime.toMillis()) / 864e5)} · empresas que la han cogido: ${(d.data().tomadaPor || []).length}`);
}
for (const u of cuentas) if (u.uid !== JEFE) di('Otra cuenta', `creada hace ${Math.round((Date.now() - Date.parse(u.metadata.creationTime)) / 36e5)} h · última entrada hace ${Math.round((Date.now() - Date.parse(u.metadata.lastSignInTime)) / 36e5)} h`);
const [arch] = await cubo.getFiles();
const carpetas = arch.reduce((n, f) => { const [a, b] = f.name.split('/'); const k = b === JEFE ? `${a} de administración` : a; n[k] = (n[k] || 0) + 1; return n; }, {});
di('Archivos', Object.entries(carpetas).map(([k, n]) => `${k} ${n}`).join(', ') || 'ninguno');
if (process.env.MODO !== 'borrar') di('Fin', 'Solo se ha contado. No se ha borrado nada.');
