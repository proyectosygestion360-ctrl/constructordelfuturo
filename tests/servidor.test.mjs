// Pruebas del servidor (funciones) contra los emuladores: alta, roles,
// solicitudes de clientes con ventaja VIP y una sola empresa por cliente, valoraciones.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp as adminApp } from 'firebase-admin/app';
import { getAuth as adminAuth } from 'firebase-admin/auth';
import { getFirestore as adminDb, Timestamp } from 'firebase-admin/firestore';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFunctions, connectFunctionsEmulator, httpsCallable } from 'firebase/functions';

const P = 'demo-club';
adminApp({ projectId: P });
const A = adminAuth();
const D = adminDb();
const apps = [];

async function como(email, { verified = true } = {}) {
  let u;
  try { u = await A.getUserByEmail(email); } catch { u = await A.createUser({ email, password: 'clave-de-prueba', emailVerified: verified }); }
  const app = initializeApp({ projectId: P, apiKey: 'demo' }, email + Math.random());
  apps.push(app);
  const auth = getAuth(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const fns = getFunctions(app, 'europe-southwest1');
  connectFunctionsEmulator(fns, '127.0.0.1', 5001);
  await signInWithEmailAndPassword(auth, email, 'clave-de-prueba');
  const call = async (name, data) => (await httpsCallable(fns, name)(data)).data;
  const refrescar = () => auth.currentUser.getIdToken(true);
  return { uid: u.uid, call, refrescar };
}
const ficha = (nombre, extra = {}) => ({
  nombre, tipo: 'empresa', gremios: ['reformas'], zona: 'Palma', decalogo: '2026-12', firma: 'Persona Firmante',
  aceptaCondiciones: true, aceptaPrivacidad: true, ...extra,
});
const falla = async (p, code) => {
  await assert.rejects(p, (e) => { assert.equal(e.code, `functions/${code}`, e.message); return true; });
};

let admin;
const socios = {};
before(async () => {
  admin = await como('admin@club.test');
  const s = await admin.call('miSesion');
  assert.equal(s.rol, 'admin');
  await admin.refrescar();
});
after(async () => { await Promise.all(apps.map((a) => deleteApp(a))); });

test('el alta exige correo confirmado, decálogo vigente y consentimientos', async () => {
  const sin = await como('sinconfirmar@x.test', { verified: false });
  await falla(sin.call('completarAlta', ficha('Sin Confirmar')), 'failed-precondition');
  const c = await como('alguien@x.test');
  await falla(c.call('completarAlta', ficha('Alguien', { decalogo: '2020-01' })), 'failed-precondition');
  await falla(c.call('completarAlta', ficha('Alguien', { aceptaPrivacidad: false })), 'failed-precondition');
  await falla(c.call('completarAlta', ficha('Alguien', { zona: 'Madrid' })), 'invalid-argument');
});

test('alta correcta: queda pendiente con plan Gratis y la firma guardada', async () => {
  for (const n of ['gratis', 'premium', 'vip1', 'vip2', 'vip3', 'vip4']) {
    const p = await como(`${n}@x.test`);
    await p.call('miSesion');
    const r = await p.call('completarAlta', ficha(`Empresa ${n}`));
    assert.equal(r.ok, true);
    await p.refrescar();
    socios[n] = p;
  }
  const u = (await D.doc(`usuarios/${socios.gratis.uid}`).get()).data();
  assert.equal(u.estado, 'pendiente');
  assert.equal(u.plan, 'gratis');
  assert.equal(u.decalogo.version, '2026-12');
  assert.equal(u.decalogo.firmadoPor, 'Persona Firmante');
  await falla(socios.gratis.call('completarAlta', ficha('Otra vez')), 'already-exists');
});

test('solo el equipo aprueba socios y solo admin cambia planes', async () => {
  await falla(socios.gratis.call('decidirSocio', { uid: socios.gratis.uid, decision: 'activo' }), 'permission-denied');
  await falla(socios.gratis.call('cambiarPlan', { uid: socios.gratis.uid, plan: 'vip' }), 'permission-denied');
  for (const n of Object.keys(socios)) await admin.call('decidirSocio', { uid: socios[n].uid, decision: 'activo' });
  await admin.call('cambiarPlan', { uid: socios.premium.uid, plan: 'premium' });
  for (const n of ['vip1', 'vip2', 'vip3', 'vip4']) await admin.call('cambiarPlan', { uid: socios[n].uid, plan: 'vip' });
  for (const p of Object.values(socios)) await p.refrescar();
  const s = (await D.doc(`socios/${socios.vip1.uid}`).get()).data();
  assert.equal(s.estado, 'activo');
  assert.equal(s.plan, 'vip');
  const log = await D.collection('auditoria').get();
  assert.ok(log.size >= 11);
});

let solicitud;
test('un cliente sin cuenta pide presupuesto; los datos se validan', async () => {
  const cliente = await como('cliente@x.test');
  await falla(cliente.call('nuevaSolicitud', { gremio: 'reformas', zona: 'Palma', descripcion: 'corto', nombre: 'Cli', email: 'c@x.es', aceptaPrivacidad: true }), 'invalid-argument');
  await falla(cliente.call('nuevaSolicitud', { gremio: 'reformas', zona: 'Palma', descripcion: 'Reforma de baño completa en piso de Palma', nombre: 'Cli', email: 'c@x.es' }), 'failed-precondition');
  const r = await cliente.call('nuevaSolicitud', { gremio: 'reformas', zona: 'Palma', descripcion: 'Reforma de baño completa en piso de Palma', nombre: 'Clienta Real', email: 'clienta@x.es', telefono: '600000000', aceptaPrivacidad: true });
  solicitud = r.id;
  const d = (await D.doc(`solicitudes/${solicitud}`).get()).data();
  assert.equal(d.estado, 'nueva');
  assert.equal(d.obra.descripcion.includes('baño'), true);
  assert.equal('email' in d, false, 'el contacto no va en el documento visible');
});

test('los socios se apuntan sin ver los datos: Gratis no, Premium espera 48 h, VIP sí', async () => {
  await falla(socios.vip1.call('interesaSolicitud', { id: solicitud }), 'failed-precondition'); // aún no publicada
  await admin.call('publicarSolicitud', { id: solicitud });
  await falla(socios.gratis.call('interesaSolicitud', { id: solicitud }), 'permission-denied');
  await falla(socios.premium.call('interesaSolicitud', { id: solicitud }), 'failed-precondition');
  const r = await socios.vip1.call('interesaSolicitud', { id: solicitud });
  assert.equal(r.contacto, undefined, 'apuntarse no da los datos del cliente');
  await falla(socios.vip1.call('interesaSolicitud', { id: solicitud }), 'already-exists');
  const vista = await socios.premium.call('verSolicitudes');
  assert.equal(vista.lista[0].bloqueada, true);
  assert.equal(vista.lista[0].descripcion, undefined, 'Premium no ve el detalle antes de 48 h');
  const vip = (await socios.vip1.call('verSolicitudes')).lista[0];
  assert.deepEqual([vip.apuntado, vip.mia, vip.contacto], [true, false, undefined]);
  assert.equal((await socios.gratis.call('verSolicitudes')).lista.length, 0);
  // Pasadas 48 h, Premium también se apunta.
  await D.doc(`solicitudes/${solicitud}`).update({ publicadaEn: Timestamp.fromMillis(Date.now() - 49 * 36e5) });
  await socios.premium.call('interesaSolicitud', { id: solicitud });
  const d = (await D.doc(`solicitudes/${solicitud}`).get()).data();
  assert.deepEqual([d.interesados.length, d.tomadaPor.length, d.estado], [2, 0, 'publicada']);
});

test('el club elige una sola empresa: solo ella ve los datos, y deja de verse para el resto', async () => {
  const r = await admin.call('repartirSolicitud', { id: solicitud, para: socios.vip1.uid });
  assert.equal(r.cambio, false);
  const l = (await socios.vip1.call('verSolicitudes')).lista;
  assert.equal(l[0].contacto.email, 'clienta@x.es');
  assert.equal((await socios.premium.call('verSolicitudes')).lista.length, 0);
  await falla(socios.vip2.call('interesaSolicitud', { id: solicitud }), 'failed-precondition');
});

test('sirve también para un socio gratis, y si no va bien se cambia por otra empresa', async () => {
  const cliente = await como('cliente@x.test');
  const { id } = await cliente.call('nuevaSolicitud', { gremio: 'reformas', zona: 'Palma', descripcion: 'Cocina: cambiar muebles y encimera.', nombre: 'Clienta Dos', email: 'dos@x.es', telefono: '600000001', aceptaPrivacidad: true,
    origen: { pagina: 'cocinas', fuente: 'meta', campana: '<b>enero</b>', raro: 'x', anuncio: 'a'.repeat(300) } });
  const o = (await D.doc(`solicitudes/${id}`).get()).data().origen;
  assert.deepEqual([o.pagina, o.fuente, o.campana, o.raro, o.anuncio.length], ['cocinas', 'meta', 'benerob', undefined, 60]);
  await falla(socios.gratis.call('repartirSolicitud', { id, para: socios.gratis.uid }), 'permission-denied');
  await falla(admin.call('repartirSolicitud', { id, para: 'nadie' }), 'failed-precondition');
  await admin.call('repartirSolicitud', { id, para: socios.gratis.uid });
  await falla(admin.call('repartirSolicitud', { id, para: socios.gratis.uid }), 'already-exists');
  const vista = await socios.gratis.call('verSolicitudes');
  assert.equal(vista.lista.length, 1, 'solo ve la que le han pasado');
  assert.equal(vista.lista[0].contacto.telefono, '600000001');
  const r = await admin.call('repartirSolicitud', { id, para: socios.vip2.uid });
  assert.equal(r.cambio, true);
  const d = (await D.doc(`solicitudes/${id}`).get()).data();
  assert.deepEqual([d.tomadaPor, d.anteriores, d.estado], [[socios.vip2.uid], [socios.gratis.uid], 'completa']);
  assert.equal((await socios.gratis.call('verSolicitudes')).lista.length, 0, 'la anterior deja de ver los datos');
});

test('valoraciones: solo tras obra cerrada, solo las dos partes, una vez', async () => {
  const ref = await D.collection('trabajos').add({ autor: socios.vip3.uid, estado: 'abierto', titulo: 'Alicatar baño', detalle: '', modalidad: 'comision' });
  await D.doc(`trabajos/${ref.id}/ofertas/${socios.vip4.uid}`).set({ de: socios.vip4.uid, autorTrabajo: socios.vip3.uid, mensaje: 'Lo hago', cuando: 'lunes' });
  await falla(socios.vip4.call('valorar', { trabajo: ref.id, estrellas: 5 }), 'failed-precondition');
  await falla(socios.vip4.call('asignarTrabajo', { id: ref.id, para: socios.vip4.uid }), 'permission-denied');
  await socios.vip3.call('asignarTrabajo', { id: ref.id, para: socios.vip4.uid });
  await socios.vip4.call('cerrarTrabajo', { id: ref.id });
  await falla(socios.gratis.call('valorar', { trabajo: ref.id, estrellas: 1 }), 'permission-denied');
  await socios.vip3.call('valorar', { trabajo: ref.id, estrellas: 5, texto: 'Impecable' });
  await falla(socios.vip3.call('valorar', { trabajo: ref.id, estrellas: 5 }), 'already-exists');
  const s = (await D.doc(`socios/${socios.vip4.uid}`).get()).data();
  assert.deepEqual(s.valoracion, { suma: 5, n: 1 });
});

test('suspender a un socio le quita el acceso y no puede darse de alta otra vez', async () => {
  const p = await como('suspendido@x.test');
  await p.call('miSesion');
  await p.call('completarAlta', ficha('Empresa Suspendida'));
  await admin.call('decidirSocio', { uid: p.uid, decision: 'suspendido', motivo: 'prueba' });
  assert.equal((await A.getUser(p.uid)).customClaims.rol, 'pausado');
  const s = await p.call('miSesion');
  assert.equal(s.refrescar, true);
  await p.refrescar();
  await falla(p.call('completarAlta', ficha('Otra vez')), 'permission-denied');
  await admin.call('decidirSocio', { uid: p.uid, decision: 'activo' });
  assert.equal((await A.getUser(p.uid)).customClaims.rol, 'socio');
});

test('recuperar contraseña: sin sesión, no revela si la cuenta existe y valida el correo', async () => {
  const app = initializeApp({ projectId: P, apiKey: 'demo' }, 'anon' + Math.random());
  apps.push(app);
  const fns = getFunctions(app, 'europe-southwest1');
  connectFunctionsEmulator(fns, '127.0.0.1', 5001);
  const call = async (data) => (await httpsCallable(fns, 'recuperarClave')(data)).data;
  assert.deepEqual(await call({ email: 'admin@club.test' }), { ok: true });
  assert.deepEqual(await call({ email: 'nadie@club.test' }), { ok: true });
  await falla(call({ email: 'esto no es un correo' }), 'invalid-argument');
});

test('calendario: convocar, invitar, contestar y anular', async () => {
  const { gratis, premium, vip1 } = socios;
  const f = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
  const base = { para: 'invitados', titulo: 'Ver una obra', fecha: f, hora: '10:30', dura: 60, lugar: 'Inca', enlace: '', invitados: [premium.uid] };
  await falla(gratis.call('crearEvento', { ...base, fecha: '2020-01-01' }), 'invalid-argument');
  await falla(gratis.call('crearEvento', { ...base, fecha: '2027-02-31' }), 'invalid-argument');
  await falla(gratis.call('crearEvento', { ...base, enlace: 'javascript:alert(1)' }), 'invalid-argument');
  await falla(gratis.call('crearEvento', { ...base, invitados: [] }), 'invalid-argument');
  await falla(gratis.call('crearEvento', { ...base, para: 'club' }), 'permission-denied');
  const { id } = await gratis.call('crearEvento', base);
  await falla(vip1.call('responderEvento', { id, respuesta: 'si' }), 'not-found');
  await premium.call('responderEvento', { id, respuesta: 'si' });
  assert.deepEqual((await D.doc(`eventos/${id}`).get()).data().van.sort(), [gratis.uid, premium.uid].sort());
  await premium.call('responderEvento', { id, respuesta: 'no' });
  const e = (await D.doc(`eventos/${id}`).get()).data();
  assert.deepEqual([e.van, e.noVan], [[gratis.uid], [premium.uid]]);
  await falla(premium.call('anularEvento', { id }), 'permission-denied');
  await gratis.call('anularEvento', { id });
  assert.equal((await D.doc(`eventos/${id}`).get()).data().cancelada, true);
  await falla(premium.call('responderEvento', { id, respuesta: 'si' }), 'failed-precondition');

  const privado = await gratis.call('crearEvento', { ...base, para: 'yo' });
  await falla(admin.call('anularEvento', { id: privado.id }), 'permission-denied');
  await gratis.call('anularEvento', { id: privado.id });
  assert.equal((await D.doc(`eventos/${privado.id}`).get()).exists, false);

  const club = await admin.call('crearEvento', { ...base, para: 'club', titulo: 'Desayuno de socios' });
  await gratis.call('responderEvento', { id: club.id, respuesta: 'si' });
  // Queda una de cada para comprobar después que borrar la cuenta las limpia.
  socios.club = club.id;
  socios.suya = (await gratis.call('crearEvento', { ...base, para: 'todos' })).id;
});

test('protección de datos: descargar y borrar mi cuenta', async () => {
  const datos = await socios.gratis.call('exportarMisDatos');
  assert.equal(datos.ficha.nombre, 'Empresa gratis');
  assert.equal(datos.usuario.decalogo.version, '2026-12');
  assert.ok(datos.calendario.some((e) => e.id === socios.suya));
  await falla(socios.gratis.call('borrarMiCuenta', {}), 'failed-precondition');
  await socios.gratis.call('borrarMiCuenta', { confirmo: 'BORRAR' });
  assert.equal((await D.doc(`socios/${socios.gratis.uid}`).get()).exists, false);
  assert.equal((await D.doc(`usuarios/${socios.gratis.uid}`).get()).exists, false);
  assert.equal((await D.doc(`eventos/${socios.suya}`).get()).exists, false);
  assert.ok(!(await D.doc(`eventos/${socios.club}`).get()).data().van.includes(socios.gratis.uid));
  await assert.rejects(A.getUser(socios.gratis.uid));
});
