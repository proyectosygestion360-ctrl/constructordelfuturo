// La página web de cada empresa: elclubdelconstructor.org/empresa/su-nombre. Es opcional y la enciende su dueña.
// Aquí solo se guarda lo propio de la página (dirección, frase y aspecto). Fotos, servicios y opiniones salen de su ficha.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { db, conCorreo, ahora, auditar, deLista, opcional, texto, verificada } from './base.js';
import { HACER, pedir } from './aprobaciones.js';

export const FONDOS = ['claro', 'oscuro'];
export const COLORES = ['ambar', 'azul', 'arena', 'grafito'];
const RESERVADAS = ['admin', 'club', 'el-club-del-constructor', 'elclubdelconstructor', 'index', 'empresa', 'api', 'www', 'alta', 'entrar', 'reformas', 'contrato', 'basis'];
/** Convierte un nombre en una dirección: «Reformas García, S.L.» → «reformas-garcia». */
export const aDireccion = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[,\s]+s\.?\s?l\.?(\s?u\.?)?\s*$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');

export const paginasDe = (uid) => db.collection('paginas').where('uid', '==', uid).get();

/** Quién hay detrás de una página encendida. Solo si su ficha sigue aprobada. */
export async function empresaDe(slug) {
  const dir = typeof slug === 'string' && /^[a-z0-9-]{3,40}$/.test(slug) ? slug : '';
  const p = dir ? (await db.doc(`paginas/${dir}`).get()).data() : null;
  const s = p?.activa ? (await db.doc(`socios/${p.uid}`).get()).data() : null;
  if (s?.estado !== 'activo') throw new HttpsError('not-found', 'Esta empresa ya no recibe peticiones por aquí. Pídelo en la web del club.');
  return { uid: p.uid, nombre: s.nombre };
}

/** Crea o cambia la página. Guardarla apagada es cosa suya; lo que se ve en internet pasa antes por Alex. */
export const guardarPagina = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  const d = req.data || {};
  const slug = texto(d.direccion, 'dirección', { min: 3, max: 40 });
  if (aDireccion(slug) !== slug) throw new HttpsError('invalid-argument', 'La dirección solo puede llevar letras, números y guiones.');
  if (RESERVADAS.includes(slug)) throw new HttpsError('already-exists', 'Esa dirección no se puede usar. Prueba con otra.');
  const datos = {
    activa: d.activa === true, frase: opcional(d.frase, 90),
    fondo: deLista(d.fondo, FONDOS, 'fondo'), color: deLista(d.color, COLORES, 'color'),
  };
  if (a.token.rol === 'admin' || !datos.activa) return { ok: true, ...(await escribir(a.uid, slug, datos)) };
  const mia = (await paginasDe(a.uid)).docs[0];
  if ((await db.doc(`socios/${a.uid}`).get()).data()?.estado !== 'activo') throw new HttpsError('failed-precondition', 'Podrás publicarla en cuanto tu alta esté lista. Mientras, déjala guardada.');
  // Si aún no se ve, se guarda apagada: así la dirección ya es suya mientras Alex la mira.
  if (!mia?.data().activa) await escribir(a.uid, slug, { ...datos, activa: false });
  const ocupada = (await db.doc(`paginas/${slug}`).get()).data();
  if (ocupada && ocupada.uid !== a.uid) throw new HttpsError('already-exists', 'Esa dirección ya la tiene otra empresa. Prueba con otra.');
  return { ...(await pedir(a, 'web', { slug, ...datos }, { titulo: `elclubdelconstructor.org/empresa/${slug}`, texto: datos.frase, puntos: [mia?.data().activa ? 'Cambia la página que ya tiene publicada' : 'La publica por primera vez'] }, 'web')), slug, activa: mia?.data().activa === true };
});
HACER.web = (uid, { slug, ...datos }) => escribir(uid, slug, datos);

/** Una por empresa; la dirección es única. */
async function escribir(uid, slug, d) {
  const datos = { uid, ...d, actualizado: ahora() };
  const ref = db.doc(`paginas/${slug}`), refFicha = db.doc(`socios/${uid}`);
  const antes = await db.runTransaction(async (tx) => {
    const [ficha, ocupada, mias] = [await tx.get(refFicha), await tx.get(ref), await tx.get(db.collection('paginas').where('uid', '==', uid))];
    if (!ficha.exists) throw new HttpsError('failed-precondition', 'Primero crea la ficha de tu empresa.');
    if (datos.activa && ficha.data().estado !== 'activo') throw new HttpsError('failed-precondition', 'Podrás publicarla en cuanto tu alta esté lista. Mientras, déjala guardada.');
    if (ocupada.exists && ocupada.data().uid !== uid) throw new HttpsError('already-exists', 'Esa dirección ya la tiene otra empresa. Prueba con otra.');
    mias.docs.filter((x) => x.id !== slug).forEach((x) => tx.delete(x.ref));
    tx.set(ref, datos);
    // La ficha enlaza a la página solo si está encendida.
    tx.update(refFicha, { pagina: datos.activa ? slug : '' });
    return mias.docs[0]?.data()?.activa === true;
  });
  if (antes !== datos.activa) await auditar(uid, datos.activa ? 'pagina-encendida' : 'pagina-apagada', { slug });
  return { id: slug, slug, activa: datos.activa };
}
