// Pruebas de las reglas de seguridad contra el emulador de Firebase.
// Se ejecutan con: cd tests && npm test
import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collectionGroup, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, addDoc, getDocs, query, where, serverTimestamp, Timestamp } from 'firebase/firestore';

let env;
const horas = (h) => Timestamp.fromMillis(Date.now() - h * 36e5);

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-club',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'usuarios/ana'), { email: 'ana@x.es', rol: 'socio', plan: 'gratis', estado: 'activo', avisos: {} });
    await setDoc(doc(db, 'socios/ana'), { nombre: 'Ana Obras', estado: 'activo', plan: 'gratis', gremios: ['pintura'], fotos: [], sobre: '' });
    await setDoc(doc(db, 'socios/pepe'), { nombre: 'Pepe', estado: 'pendiente', plan: 'gratis', gremios: ['pintura'], fotos: [], sobre: '' });
    await setDoc(doc(db, 'solicitudes/reciente'), { estado: 'publicada', publicadaEn: horas(2), tomadaPor: ['vip1'], obra: {} });
    await setDoc(doc(db, 'solicitudes/reciente/privado/contacto'), { email: 'cliente@x.es' });
    await setDoc(doc(db, 'solicitudes/antigua'), { estado: 'publicada', publicadaEn: horas(50), tomadaPor: [], obra: {} });
    await setDoc(doc(db, 'solicitudes/nueva'), { estado: 'nueva', publicadaEn: null, tomadaPor: [], obra: {} });
    await setDoc(doc(db, 'trabajos/t1'), { autor: 'ana', estado: 'abierto', titulo: 'Pintar piso', detalle: '' });
    await setDoc(doc(db, 'contratos/k1'), { uids: ['ana', 'luis'], estado: 'propuesto', firmas: {} });
    await setDoc(doc(db, 'contratos/k1/privado/pruebas'), { llave: 'x' });
    for (const [u, rol] of [['luis', 'socio'], ['jefe', 'admin'], ['ayuda', 'moderador']]) await setDoc(doc(db, `usuarios/${u}`), { rol });
    await setDoc(doc(db, 'conversaciones/ana_luis'), { miembros: ['ana', 'luis'] }); // de antes: solo se lee
    await setDoc(doc(db, 'conversaciones/c_ana_luis'), { miembros: ['ana', 'luis', 'jefe'], socios: ['ana', 'luis'], abierta: true });
    await setDoc(doc(db, 'conversaciones/c_ana_pepe'), { miembros: ['ana', 'pepe', 'jefe'], socios: ['ana', 'pepe'], abierta: false });
  });
});

const persona = (uid, rol = 'socio', plan = 'gratis', verificado = true) =>
  env.authenticatedContext(uid, { email: `${uid}@x.es`, email_verified: verificado, rol, plan }).firestore();
const anonimo = () => env.unauthenticatedContext().firestore();

test('la web pública solo ve fichas aprobadas', async () => {
  await assertSucceeds(getDoc(doc(anonimo(), 'socios/ana')));
  await assertFails(getDoc(doc(anonimo(), 'socios/pepe')));
  await assertSucceeds(getDocs(query(collection(anonimo(), 'socios'), where('estado', '==', 'activo'))));
  await assertFails(getDocs(collection(anonimo(), 'socios')));
});

test('nadie puede darse rol ni plan desde el navegador', async () => {
  const ana = persona('ana');
  await assertFails(updateDoc(doc(ana, 'usuarios/ana'), { plan: 'vip' }));
  await assertFails(updateDoc(doc(ana, 'usuarios/ana'), { rol: 'admin' }));
  await assertSucceeds(updateDoc(doc(ana, 'usuarios/ana'), { avisos: { solicitudes: false } }));
  await assertFails(getDoc(doc(ana, 'usuarios/luis')));
});

test('su ficha la cambia por el asistente: desde el navegador solo dice si está libre y quita fotos suyas', async () => {
  await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'socios/ana'), { fotos: ['a', 'b'], disponible: true }));
  const ana = persona('ana');
  await assertSucceeds(updateDoc(doc(ana, 'socios/ana'), { disponible: false }));
  await assertSucceeds(updateDoc(doc(ana, 'socios/ana'), { fotos: ['b'] }));
  await assertFails(updateDoc(doc(ana, 'socios/ana'), { fotos: ['b', 'nueva'] }));
  await assertFails(updateDoc(doc(ana, 'socios/ana'), { sobre: 'Pintamos bien.' }));
  await assertFails(updateDoc(doc(ana, 'socios/ana'), { plan: 'vip' }));
  await assertFails(updateDoc(doc(ana, 'socios/ana'), { estado: 'activo', orden: 99 }));
  await assertFails(updateDoc(doc(ana, 'socios/pepe'), { disponible: false }));
  await assertFails(updateDoc(doc(persona('m', 'moderador'), 'socios/ana'), { sobre: 'x' }));
});

test('solicitudes: Gratis no ve, Premium espera 48 h, VIP ve al momento', async () => {
  await assertFails(getDoc(doc(persona('ana', 'socio', 'gratis'), 'solicitudes/antigua')));
  await assertFails(getDoc(doc(persona('p', 'socio', 'premium'), 'solicitudes/reciente')));
  await assertSucceeds(getDoc(doc(persona('p', 'socio', 'premium'), 'solicitudes/antigua')));
  await assertSucceeds(getDoc(doc(persona('v', 'socio', 'vip'), 'solicitudes/reciente')));
  await assertFails(getDoc(doc(persona('v', 'socio', 'vip'), 'solicitudes/nueva')));
  await assertSucceeds(getDoc(doc(persona('m', 'moderador'), 'solicitudes/nueva')));
  await assertFails(getDoc(doc(anonimo(), 'solicitudes/antigua')));
});

test('el contacto del cliente solo lo ve quien tomó la solicitud', async () => {
  await assertSucceeds(getDoc(doc(persona('vip1', 'socio', 'vip'), 'solicitudes/reciente/privado/contacto')));
  await assertFails(getDoc(doc(persona('v2', 'socio', 'vip'), 'solicitudes/reciente/privado/contacto')));
});

test('nadie crea ni toma solicitudes desde el navegador', async () => {
  await assertFails(setDoc(doc(anonimo(), 'solicitudes/x'), { estado: 'nueva' }));
  await assertFails(updateDoc(doc(persona('v', 'socio', 'vip'), 'solicitudes/reciente'), { tomadaPor: ['vip1', 'v'] }));
});

test('correo sin confirmar no entra en la comunidad', async () => {
  const sin = persona('nuevo', 'socio', 'gratis', false);
  await assertFails(getDocs(collection(sin, 'foro')));
  await assertSucceeds(getDocs(collection(persona('ana'), 'foro')));
});

test('nadie publica, ofrece ni pide trabajos saltándose a Alex, tampoco quien ayuda', async () => {
  const post = (autor, categoria = 'dudas') => ({ autor, categoria, texto: 'Hola', fotos: [], likes: 0, comentarios: 0, creado: serverTimestamp() });
  await assertFails(addDoc(collection(persona('ana'), 'foro'), post('ana')));
  await assertFails(addDoc(collection(persona('m', 'moderador'), 'foro'), post('m', 'avisos')));
  await assertFails(addDoc(collection(persona('ana'), 'foro/p1/comentarios'), { autor: 'ana', post: 'p1', texto: 'Bien', creado: serverTimestamp() }));
  await assertFails(addDoc(collection(persona('ana'), 'trabajos'), { autor: 'ana', estado: 'abierto', titulo: 'Pintar piso', detalle: 'x', creado: serverTimestamp() }));
  await assertFails(updateDoc(doc(persona('ana'), 'trabajos/t1'), { titulo: 'Pintar piso grande' }));
  for (const p of [persona('ana'), persona('ayuda', 'moderador')]) await assertFails(deleteDoc(doc(p, 'trabajos/t1'))); // ni su autor: solo Alex
  await assertFails(updateDoc(doc(persona('ana'), 'trabajos/t1'), { estado: 'cerrado', asignadoA: 'ana' }));
  await assertFails(setDoc(doc(persona('luis'), 'trabajos/t1/ofertas/luis'), { de: 'luis', autorTrabajo: 'ana', trabajo: 't1', mensaje: 'Lo hago', cuando: '', creado: serverTimestamp() }));
  await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), 'trabajos/t1/ofertas/luis'), { de: 'luis', autorTrabajo: 'ana', trabajo: 't1', mensaje: 'Lo hago' }));
  await assertFails(getDoc(doc(persona('otro'), 'trabajos/t1/ofertas/luis')));
  await assertSucceeds(getDocs(query(collectionGroup(persona('ana'), 'ofertas'), where('autorTrabajo', '==', 'ana'))));
  await assertSucceeds(getDocs(query(collectionGroup(persona('luis'), 'ofertas'), where('de', '==', 'luis'))));
  await assertFails(getDocs(collectionGroup(persona('luis'), 'ofertas')));
});

test('lo que se manda a Alex lo ve quien lo mandó y él; el consejo del asistente, solo él', async () => {
  await env.withSecurityRulesDisabled(async (c) => {
    await setDoc(doc(c.firestore(), 'aprobaciones/a1'), { autor: 'ana', estado: 'pendiente', tipo: 'publicacion' });
    await setDoc(doc(c.firestore(), 'revisiones/a1'), { autor: 'ana', consejo: 'mirar' });
  });
  await assertSucceeds(getDocs(query(collection(persona('ana'), 'aprobaciones'), where('autor', '==', 'ana'))));
  for (const db of [persona('luis'), persona('m', 'moderador'), anonimo()]) await assertFails(getDoc(doc(db, 'aprobaciones/a1')));
  await assertFails(getDocs(collection(persona('ana'), 'aprobaciones')));
  await assertSucceeds(getDocs(query(collection(persona('jefe', 'admin'), 'aprobaciones'), where('estado', 'in', ['pendiente', 'haciendo']))));
  for (const db of [persona('ana'), persona('m', 'moderador')]) await assertFails(getDoc(doc(db, 'revisiones/a1')));
  await assertSucceeds(getDoc(doc(persona('jefe', 'admin'), 'revisiones/a1')));
  for (const db of [persona('ana'), persona('jefe', 'admin')]) await assertFails(updateDoc(doc(db, 'aprobaciones/a1'), { estado: 'aprobada' }));
  await assertFails(setDoc(doc(persona('ana'), 'club/asistente'), { solo: { publicacion: true } }));
  await assertSucceeds(setDoc(doc(persona('jefe', 'admin'), 'club/asistente'), { solo: { publicacion: true } }));
});

test('me gusta y comentarios en bloque', async () => {
  const ana = persona('ana');
  await assertSucceeds(setDoc(doc(ana, 'foro/p1/likes/ana'), { uid: 'ana', post: 'p1' }));
  await assertFails(setDoc(doc(ana, 'foro/p1/likes/luis'), { uid: 'luis', post: 'p1' }));
  await assertSucceeds(getDocs(query(collectionGroup(ana, 'likes'), where('uid', '==', 'ana'))));
  await assertFails(getDocs(collectionGroup(ana, 'likes')));
  await assertSucceeds(getDocs(collectionGroup(ana, 'comentarios')));
  await assertFails(getDocs(collectionGroup(anonimo(), 'comentarios')));
  await assertSucceeds(getDocs(collectionGroup(anonimo(), 'valoraciones')));
});

test('las valoraciones no se escriben desde el navegador', async () => {
  await assertFails(setDoc(doc(persona('luis'), 'socios/ana/valoraciones/x'), { estrellas: 5 }));
});

test('mensajes: con Alex siempre; entre dos socios, solo si él les da paso', async () => {
  const di = (uid, conv, rol, autor = uid) => addDoc(collection(persona(uid, rol), `conversaciones/${conv}/mensajes`), { autor, texto: 'hola', creado: serverTimestamp() });
  const abre = (uid, otro, extra = {}, id = [uid, otro].sort().join('_'), rol) => setDoc(doc(persona(uid, rol), `conversaciones/${id}`), { miembros: [uid, otro].sort(), ultimo: { texto: 'hola' }, ...extra });
  // La que Alex ha abierto: la leen y escriben los tres, nadie más.
  await assertSucceeds(di('luis', 'c_ana_luis'));
  await assertSucceeds(di('jefe', 'c_ana_luis', 'admin'));
  await assertFails(di('luis', 'c_ana_luis', 'socio', 'ana')); // con el nombre de otro, no
  await assertFails(di('intruso', 'c_ana_luis'));
  await assertFails(getDoc(doc(persona('intruso'), 'conversaciones/c_ana_luis')));
  // La que ha cerrado, y las de antes de esta norma: se leen, no se siguen.
  await assertSucceeds(getDoc(doc(persona('ana'), 'conversaciones/c_ana_pepe')));
  await assertFails(di('ana', 'c_ana_pepe'));
  await assertSucceeds(getDoc(doc(persona('ana'), 'conversaciones/ana_luis')));
  await assertFails(di('ana', 'ana_luis'));
  await assertFails(getDoc(doc(persona('jefe', 'admin'), 'conversaciones/ana_luis')));
  // Nadie se da paso a sí mismo.
  await assertFails(updateDoc(doc(persona('ana'), 'conversaciones/c_ana_pepe'), { abierta: true }));
  await assertFails(updateDoc(doc(persona('ana'), 'conversaciones/ana_luis'), { abierta: true }));
  await assertSucceeds(updateDoc(doc(persona('ana'), 'conversaciones/c_ana_pepe'), { leido: { ana: 1 } }));
  await assertSucceeds(updateDoc(doc(persona('ana'), 'conversaciones/c_ana_pepe'), { 'leido.ana': 2, 'leidoEn.ana': new Date() }));
  await assertFails(updateDoc(doc(persona('ana'), 'aprobaciones/x'), { pacto: { turno: 'hecho' } }));
  await assertFails(abre('luis', 'ayuda'));
  await assertFails(abre('luis', 'jefe', { abierta: true }));
  await assertFails(abre('luis', 'jefe', {}, 'otra'));
  // Con Alex, cualquiera; y Alex, con cualquiera.
  await assertSucceeds(abre('luis', 'jefe'));
  await assertSucceeds(di('luis', 'jefe_luis'));
  await assertSucceeds(abre('jefe', 'ana', {}, 'ana_jefe', 'admin'));
  await assertSucceeds(di('jefe', 'ana_jefe', 'admin'));
  await assertSucceeds(di('ana', 'ana_jefe'));
});

test('registro de administración: solo lo lee admin y nadie lo escribe', async () => {
  await assertFails(getDocs(collection(persona('m', 'moderador'), 'auditoria')));
  await assertSucceeds(getDocs(collection(persona('a', 'admin'), 'auditoria')));
  await assertFails(addDoc(collection(persona('a', 'admin'), 'auditoria'), { x: 1 }));
});

test('calendario: lo privado no lo ve nadie más, ni el equipo', async () => {
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const e = (x) => ({ titulo: 'x', fecha: '2027-01-10', invitados: [], van: [], noVan: [], ...x });
    await setDoc(doc(db, 'eventos/abierta'), e({ autor: 'ana', para: 'todos' }));
    await setDoc(doc(db, 'eventos/invitacion'), e({ autor: 'ana', para: 'invitados', invitados: ['luis'] }));
    await setDoc(doc(db, 'eventos/privada'), e({ autor: 'ana', para: 'yo' }));
  });
  const luis = persona('luis'), otro = persona('otro'), ana = persona('ana'), jefe = persona('jefe', 'admin');
  await assertSucceeds(getDoc(doc(otro, 'eventos/abierta')));
  await assertSucceeds(getDoc(doc(luis, 'eventos/invitacion')));
  await assertFails(getDoc(doc(otro, 'eventos/invitacion')));
  await assertSucceeds(getDoc(doc(ana, 'eventos/privada')));
  await assertFails(getDoc(doc(luis, 'eventos/privada')));
  await assertFails(getDoc(doc(jefe, 'eventos/privada')));
  await assertFails(getDoc(doc(anonimo(), 'eventos/abierta')));
  // Las tres lecturas que hace la plataforma
  await assertSucceeds(getDocs(query(collection(otro, 'eventos'), where('para', 'in', ['todos', 'club']), where('fecha', '>=', '2026-12-01'))));
  await assertSucceeds(getDocs(query(collection(luis, 'eventos'), where('invitados', 'array-contains', 'luis'))));
  await assertSucceeds(getDocs(query(collection(ana, 'eventos'), where('autor', '==', 'ana'))));
  await assertFails(getDocs(collection(otro, 'eventos')));
  // Nada se escribe desde el navegador
  await assertFails(setDoc(doc(ana, 'eventos/nueva'), { autor: 'ana', para: 'todos' }));
  await assertFails(updateDoc(doc(luis, 'eventos/invitacion'), { van: ['luis'] }));
});

test('los contratos solo los leen las dos partes y el equipo, y nadie los escribe a mano', async () => {
  await assertSucceeds(getDoc(doc(persona('luis'), 'contratos/k1')));
  await assertSucceeds(getDocs(query(collection(persona('ana'), 'contratos'), where('uids', 'array-contains', 'ana'))));
  await assertSucceeds(getDoc(doc(persona('jefe', 'admin'), 'contratos/k1')));
  await assertFails(getDoc(doc(persona('pepe'), 'contratos/k1')));
  await assertFails(getDocs(collection(persona('ana'), 'contratos')));
  await assertFails(getDoc(doc(anonimo(), 'contratos/k1')));
  await assertFails(updateDoc(doc(persona('ana'), 'contratos/k1'), { estado: 'firmado' }));
  await assertFails(updateDoc(doc(persona('jefe', 'admin'), 'contratos/k1'), { estado: 'firmado' }));
  await assertFails(getDoc(doc(persona('ana'), 'contratos/k1/privado/pruebas')));
});

test('lo del asistente solo lo lee Alex y no lo escribe nadie desde el navegador', async () => {
  for (const c of ['charlas', 'dudas', 'altas']) {
    for (const db of [anonimo(), persona('ana'), persona('v', 'socio', 'vip')]) await assertFails(getDoc(doc(db, `${c}/x`)));
    for (const db of [anonimo(), persona('ana'), persona('jefa', 'admin')]) await assertFails(setDoc(doc(db, `${c}/x`), { mensajes: [] }));
    await assertFails(getDocs(collection(persona('m', 'moderador'), c)));
    await assertSucceeds(getDocs(collection(persona('jefa', 'admin'), c)));
  }
  await assertFails(updateDoc(doc(persona('vip1', 'socio', 'vip'), 'solicitudes/reciente'), { filtro: { clase: 'mira' } }));
});

test('página de empresa: pública solo si está encendida, y nadie la escribe a mano', async () => {
  await env.withSecurityRulesDisabled(async (c) => {
    await setDoc(doc(c.firestore(), 'paginas/encendida'), { uid: 'ana', activa: true });
    await setDoc(doc(c.firestore(), 'paginas/apagada'), { uid: 'ana', activa: false });
  });
  await assertSucceeds(getDoc(doc(anonimo(), 'paginas/encendida')));
  await assertFails(getDoc(doc(anonimo(), 'paginas/apagada')));
  await assertFails(getDoc(doc(persona('luis'), 'paginas/apagada')));
  await assertSucceeds(getDocs(query(collection(persona('ana'), 'paginas'), where('uid', '==', 'ana'))));
  await assertFails(getDocs(collection(anonimo(), 'paginas')));
  for (const db of [anonimo(), persona('ana'), persona('jefa', 'admin')]) await assertFails(setDoc(doc(db, 'paginas/encendida'), { uid: 'ana', activa: true }));
  await assertFails(updateDoc(doc(persona('ana'), 'socios/ana'), { pagina: 'otra' }));
  await assertFails(updateDoc(doc(persona('ana'), 'socios/ana'), { sinFirma: false }));
});

test('los vídeos de Alex los ven los socios y solo los lleva quien administra', async () => {
  const jefe = persona('jefe', 'admin'), ana = persona('ana'), v = { titulo: 'Cómo presupuesto', texto: '', orden: 1, estado: 'preparando', autor: 'jefe', creado: new Date() };
  await assertFails(setDoc(doc(ana, 'pildoras/v1'), { ...v, autor: 'ana' }));
  await assertFails(setDoc(doc(persona('ayuda', 'moderador'), 'pildoras/v1'), { ...v, autor: 'ayuda' }));
  await assertFails(setDoc(doc(jefe, 'pildoras/v1'), { ...v, estado: 'lista', video: 'https://otra.web/x.mp4' }));
  await assertSucceeds(setDoc(doc(jefe, 'pildoras/v1'), v));
  await assertSucceeds(getDoc(doc(ana, 'pildoras/v1')));
  await assertFails(getDoc(doc(anonimo(), 'pildoras/v1')));
  await assertFails(updateDoc(doc(ana, 'pildoras/v1'), { orden: 9 }));
  await assertFails(updateDoc(doc(jefe, 'pildoras/v1'), { video: 'https://otra.web/x.mp4' }));
  await assertSucceeds(updateDoc(doc(jefe, 'pildoras/v1'), { titulo: 'Otro título', orden: 9 }));
  await assertFails(deleteDoc(doc(ana, 'pildoras/v1')));
  await assertSucceeds(deleteDoc(doc(jefe, 'pildoras/v1')));
});

test('las medidas del club solo las lee Alex y no las escribe nadie desde la web', async () => {
  const jefe = persona('jefe', 'admin'), ana = persona('ana');
  for (const r of ['metricas/2026-12-24', 'limites/correo']) {
    await assertSucceeds(getDoc(doc(jefe, r)));
    for (const db of [anonimo(), ana, persona('ayuda', 'moderador')]) await assertFails(getDoc(doc(db, r)));
    for (const db of [anonimo(), ana, jefe]) await assertFails(setDoc(doc(db, r), { visitas: 9 }));
  }
  await assertFails(getDoc(doc(jefe, 'limites/otro')));
  await assertFails(getDocs(collection(jefe, 'cola')));
  await assertFails(updateDoc(doc(ana, 'socios/ana'), { verificado: true }));
});

test('puntos y respuestas del asistente: cada uno lee los suyos y nadie los escribe desde el navegador', async () => {
  await env.withSecurityRulesDisabled(async (c) => { const d = c.firestore(); await setDoc(doc(d, 'puntos/ana'), { saldo: 10 }); await setDoc(doc(d, 'ranking/club'), { l: {} }); await setDoc(doc(d, 'respuestas/r1'), { estado: 'esperando' }); });
  await assertSucceeds(getDoc(doc(persona('ana'), 'ranking/club'))); await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'ranking/club'))); await assertFails(setDoc(doc(persona('ana'), 'ranking/club'), { l: {} }));
  await assertSucceeds(getDoc(doc(persona('ana'), 'puntos/ana')));
  await assertFails(getDoc(doc(persona('otra'), 'puntos/ana')));
  await assertSucceeds(getDocs(collection(persona('jefa', 'admin'), 'puntos')));
  await assertSucceeds(getDocs(query(collection(persona('jefa', 'admin'), 'respuestas'), where('estado', '==', 'esperando'))));
  for (const p of [persona('ana'), persona('jefa', 'admin')]) await assertFails(setDoc(doc(p, 'puntos/ana'), { saldo: 100 }));
  for (const p of [anonimo(), persona('ana'), persona('m', 'moderador')]) await assertFails(getDoc(doc(p, 'respuestas/r1')));
  await assertFails(updateDoc(doc(persona('jefa', 'admin'), 'respuestas/r1'), { estado: 'cancelada' }));
});
