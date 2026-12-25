// Pruebas del servidor (funciones) contra los emuladores: alta, roles,
// solicitudes de clientes con ventaja VIP y una sola empresa por cliente, valoraciones.
import { test, before, after } from 'node:test';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { initializeApp as adminApp } from 'firebase-admin/app';
import { getAuth as adminAuth } from 'firebase-admin/auth';
import { getFirestore as adminDb, Timestamp } from 'firebase-admin/firestore';
import { unicoAdmin } from '../functions/club.js';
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
  const vivo = async (name, data) => { const r = await httpsCallable(fns, name).stream(data), trozos = []; for await (const x of r.stream) trozos.push(x.t); return { trozos, fin: await r.data }; };
  const refrescar = () => auth.currentUser.getIdToken(true);
  return { uid: u.uid, call, vivo, refrescar };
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
/** Lo que manda un socio espera a Alex. Aquí lo manda, comprueba que espera, y Alex lo aprueba. Devuelve lo que se creó. */
const conSi = async (p, nombre, datos) => {
  const r = await p.call(nombre, datos);
  assert.equal(r.pendiente, true, `${nombre} tiene que esperar a Alex`);
  await espera(async () => (await D.doc(`revisiones/${r.id}`).get()).exists, 'que el asistente lo lea');
  await admin.call('decidirPeticion', { ids: [r.id], decision: 'aprobar' });
  return { ...r, id: (await D.doc(`aprobaciones/${r.id}`).get()).data().hecho };
};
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

test('alta correcta: entra sola con plan Gratis y la firma guardada', async () => {
  for (const n of ['gratis', 'premium', 'vip1', 'vip2', 'vip3', 'vip4']) {
    const p = await como(`${n}@x.test`);
    await p.call('miSesion');
    const r = await p.call('completarAlta', ficha(`Empresa ${n}`));
    assert.equal(r.ok, true);
    await p.refrescar();
    socios[n] = p;
  }
  const u = (await D.doc(`usuarios/${socios.gratis.uid}`).get()).data();
  assert.equal(u.estado, 'activo');
  assert.equal((await D.doc(`socios/${socios.gratis.uid}`).get()).data().estado, 'activo', 'sale en el directorio sin que nadie la apruebe');
  assert.equal(u.plan, 'gratis');
  assert.equal(u.decalogo.version, '2026-12');
  assert.equal(u.decalogo.firmadoPor, 'Persona Firmante');
  await falla(socios.gratis.call('completarAlta', ficha('Otra vez')), 'already-exists');
});

test('un alta que huele mal se queda esperando a Alex, y la decide él', async () => {
  const [falsa, repe] = [await como('falsa@x.test'), await como('repe@x.test')];
  await falsa.call('completarAlta', ficha('asdf asdf'));
  await repe.call('completarAlta', ficha('EMPRESA  Grátis'));
  const est = async (p) => (await D.doc(`socios/${p.uid}`).get()).data().estado;
  assert.deepEqual([await est(falsa), await est(repe)], ['pendiente', 'pendiente']);
  assert.match((await D.doc(`revisiones/alta_${repe.uid}`).get()).data().motivo, /Ya hay un socio/);
  assert.equal((await falsa.call('miSesion')).estado, 'pendiente', 'no se cuela al volver a entrar');
  await admin.call('miSesion');
  assert.equal(await est(falsa), 'pendiente');
  await A.setCustomUserClaims(repe.uid, { rol: 'moderador', plan: 'gratis' }); await repe.refrescar();
  await falla(repe.call('decidirSocio', { uid: falsa.uid, decision: 'activo' }), 'permission-denied'); // ni quien ayuda
  await admin.call('decidirSocio', { uid: falsa.uid, decision: 'activo' });
  assert.equal(await est(falsa), 'activo');
  // Sin IA, entra: nadie se queda en la puerta por un fallo nuestro.
  const sinIA = await como('sin-ia@x.test');
  await sinIA.call('completarAlta', ficha('Reformas ia caída'));
  assert.equal(await est(sinIA), 'activo');
  // Quien esperaba desde antes de que fueran automáticas entra la próxima vez que se abre la plataforma.
  await Promise.all([D.doc(`socios/${sinIA.uid}`), D.doc(`usuarios/${sinIA.uid}`)].map((r) => r.update({ estado: 'pendiente' })));
  await admin.call('miSesion');
  assert.equal(await est(sinIA), 'activo');
});

test('solo Alex quita o deja entrar y solo él cambia planes', async () => {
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
test('el administrador es uno solo: nadie más recibe ese rol ni se le puede quitar', async () => {
  assert.equal(unicoAdmin(['otra@x.test', 'proyectos.y.gestion@x.test']), 'proyectos.y.gestion@x.test');
  assert.equal(unicoAdmin(['a@x.test', 'b@x.test']), 'a@x.test'); assert.equal(unicoAdmin([]), '');
  await falla(admin.call('cambiarRol', { uid: socios.gratis.uid, rol: 'admin' }), 'invalid-argument');
  await falla(admin.call('cambiarRol', { uid: admin.uid, rol: 'socio' }), 'failed-precondition');
  const suFicha = D.doc(`socios/${admin.uid}`); await suFicha.set({ nombre: 'La empresa del club', estado: 'activo' });
  await falla(admin.call('decidirSocio', { uid: admin.uid, decision: 'suspendido', motivo: 'prueba' }), 'failed-precondition');
  await suFicha.delete();
  await admin.call('cambiarRol', { uid: socios.gratis.uid, rol: 'moderador' });
  assert.equal((await A.getUser(socios.gratis.uid)).customClaims.rol, 'moderador');
  await admin.call('cambiarRol', { uid: socios.gratis.uid, rol: 'socio' });
  assert.equal((await A.getUser(admin.uid)).customClaims.rol, 'admin');
});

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

test('los socios se apuntan sin ver los datos: Gratis no; Premium y VIP, a la vez', async () => {
  await falla(socios.vip1.call('interesaSolicitud', { id: solicitud }), 'failed-precondition'); // aún no publicada
  await admin.call('publicarSolicitud', { id: solicitud });
  await falla(socios.gratis.call('interesaSolicitud', { id: solicitud }), 'permission-denied');
  const r = await socios.vip1.call('interesaSolicitud', { id: solicitud });
  assert.equal(r.contacto, undefined, 'apuntarse no da los datos del cliente');
  await falla(socios.vip1.call('interesaSolicitud', { id: solicitud }), 'already-exists');
  const vista = await socios.premium.call('verSolicitudes');
  assert.ok(vista.lista[0].descripcion, 'Premium la ve entera desde el primer momento');
  assert.equal(vista.lista[0].contacto, undefined, 'pero sin los datos del cliente');
  const vip = (await socios.vip1.call('verSolicitudes')).lista[0];
  assert.deepEqual([vip.apuntado, vip.mia, vip.contacto], [true, false, undefined]);
  assert.equal((await socios.gratis.call('verSolicitudes')).lista.length, 0);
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

const yoA = { nombre: 'Empresa A SL', nif: 'B-12345674', domicilio: 'Calle Mayor 1, 07001 Palma', firmante: 'Marta García Pons' };
const yoB = { nombre: 'Empresa B', nif: '12345678z', domicilio: 'Calle Menor 2, 07300 Inca', firmante: 'Joan Ferrer Mas' };
const enDias = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const base = { objeto: 'Alicatar un baño de 5 m² entero.', lugar: 'Calle Sol 3, Palma', inicio: enDias(20), importe: 3000 };

/** Recorre el contrato de una obra entre socios, con sus trampas, hasta que lo firman los dos. */
async function contratoEntreSocios(trabajo, a, b) {
  const propone = (terminos, yo = yoA, quien = a) => quien.call('proponerContrato', { origen: 'trabajo', id: trabajo, yo, terminos });
  const bien = { ...base, comision: 8, cuando: 'final' };
  await falla(propone(bien, yoA, b), 'permission-denied'); // lo prepara quien pasa la obra
  await falla(propone(bien, { ...yoA, nif: 'B12345675' }), 'invalid-argument');
  await falla(propone({ ...bien, inicio: '2020-01-01' }), 'invalid-argument');
  await falla(propone({ ...bien, importe: 0 }), 'invalid-argument');
  const { id, llave } = await propone(bien);
  assert.equal(llave, undefined, 'entre socios no hay enlace secreto');
  const c = async () => (await D.doc(`contratos/${id}`).get()).data();
  assert.equal((await c()).modelo, 'cesion');
  await falla(socios.vip1.call('verContrato', { id }), 'permission-denied');
  await falla(socios.vip1.call('responderContrato', { id, accion: 'firmar', version: 1, acepto: true, yo: yoB }), 'permission-denied');
  await falla(a.call('firmarContrato', { id, version: 1, huella: (await c()).huella, acepto: true }), 'failed-precondition'); // antes firma B
  // Pide un cambio, se corrige, y la versión vieja ya no se puede firmar.
  await b.call('responderContrato', { id, accion: 'cambios', version: 1, comentario: 'La comisión era del 5 %.' });
  await propone({ ...bien, comision: 5 });
  await falla(b.call('responderContrato', { id, accion: 'firmar', version: 1, acepto: true, yo: yoB }), 'aborted');
  await falla(b.call('responderContrato', { id, accion: 'firmar', version: 2, yo: yoB }), 'failed-precondition');
  await falla(b.call('responderContrato', { id, accion: 'firmar', version: 2, acepto: true, yo: { ...yoB, nif: yoA.nif } }), 'invalid-argument');
  await b.call('responderContrato', { id, accion: 'firmar', version: 2, acepto: true, yo: yoB });
  let d = await c();
  assert.equal(d.b.nif, '12345678Z');
  assert.ok(JSON.stringify(d.texto).includes('el 10 % de lo que cobre'), 'la comisión es la que puso Alex, no la que escribe quien lo prepara');
  // Si se toca después de firmar, esa firma deja de valer.
  await propone({ ...bien, comision: 6 });
  assert.deepEqual([(await c()).estado, (await c()).firmas], ['propuesto', {}]);
  await b.call('responderContrato', { id, accion: 'firmar', version: 3, acepto: true, yo: yoB });
  d = await c();
  await falla(a.call('firmarContrato', { id, version: 3, huella: 'otra', acepto: true }), 'aborted');
  await falla(b.call('firmarContrato', { id, version: 3, huella: d.huella, acepto: true }), 'permission-denied');
  await a.call('firmarContrato', { id, version: 3, huella: d.huella, acepto: true });
  d = await c();
  assert.deepEqual([d.estado, d.firmas.a.huella === d.firmas.b.huella], ['firmado', true]);
  await falla(propone(bien), 'failed-precondition'); // firmado: ya no se cambia
  assert.deepEqual((await D.doc(`trabajos/${trabajo}`).get()).data().contrato, { id, estado: 'firmado' });
}

test('contrato con el cliente: solo entra con el enlace de su correo, firman los dos y se apuntan los pagos', async () => {
  const cliente = await como('cliente@x.test');
  const { id: sol } = await cliente.call('nuevaSolicitud', { gremio: 'reformas', zona: 'Palma', descripcion: 'Reforma entera del baño.', nombre: 'Laura Riera', email: 'laura@x.es', telefono: '600000002', aceptaPrivacidad: true });
  await admin.call('repartirSolicitud', { id: sol, para: socios.vip3.uid });
  const terminos = { ...base, plazo: '3 semanas', materiales: 'incluidos', garantia: 24, pagos: [{ concepto: 'Al empezar', pct: 40 }, { concepto: 'Al terminar', pct: 60 }] };
  const propone = (t, quien = socios.vip3) => quien.call('proponerContrato', { origen: 'cliente', id: sol, yo: yoA, terminos: t });
  await falla(propone(terminos, socios.vip2), 'permission-denied');
  await falla(propone({ ...terminos, pagos: [{ concepto: 'Al empezar', pct: 40 }] }), 'invalid-argument');
  const uno = await propone(terminos);
  const { id, llave } = await propone({ ...terminos, importe: 3100 });
  await falla(cliente.call('verContrato', { id }), 'permission-denied');
  await falla(cliente.call('verContrato', { id, llave: uno.llave }), 'permission-denied'); // el enlace anterior ya no sirve
  const v = await cliente.call('verContrato', { id, llave });
  assert.equal(v.estado, 'propuesto');
  assert.equal(JSON.stringify(v).includes(socios.vip3.uid), false, 'el cliente no ve datos internos');
  await cliente.call('responderContrato', { id, llave, accion: 'firmar', version: 2, acepto: true, antes14: true, yo: { ...yoB, nombre: 'Laura Riera', firmante: 'Laura Riera' } });
  const d = (await D.doc(`contratos/${id}`).get()).data();
  assert.ok(JSON.stringify(d.texto).includes('14 días'));
  await falla(cliente.call('firmarContrato', { id, llave, version: 2, huella: d.huella, acepto: true }), 'permission-denied');
  await falla(socios.vip3.call('avanzarContrato', { id, accion: 'pagado', i: 0 }), 'failed-precondition');
  const enPdf = async (quien, datos) => { const x = await quien.call('descargarContrato', datos); return { nombre: x.nombre, datos: Buffer.from(x.pdf, 'base64') }; };
  const borrador = await enPdf(cliente, { id, llave });
  assert.ok(borrador.nombre.startsWith('Contrato sin firmar'), borrador.nombre);
  await falla(cliente.call('descargarContrato', { id }), 'permission-denied');
  await falla(cliente.call('descargarContrato', { id, llave: uno.llave }), 'permission-denied');
  await falla(socios.vip2.call('descargarContrato', { id }), 'permission-denied');
  await socios.vip3.call('firmarContrato', { id, version: 2, huella: d.huella, acepto: true });
  for (const x of [await enPdf(cliente, { id, llave }), await enPdf(socios.vip3, { id }), await enPdf(admin, { id })]) {
    assert.equal(x.nombre, 'Contrato firmado - Obra en Palma.pdf');
    assert.equal(x.datos.subarray(0, 5).toString(), '%PDF-');
    assert.ok(x.datos.length > 15000 && x.datos.length < 300000, `pesa ${x.datos.length}`);
  }
  await falla(cliente.call('avanzarContrato', { id, llave, accion: 'pagado', i: 0 }), 'permission-denied');
  await socios.vip3.call('avanzarContrato', { id, accion: 'pagado', i: 0 });
  const f = (await D.doc(`contratos/${id}`).get()).data();
  assert.deepEqual([f.pagos[0].importe, !!f.pagos[0].pagado, f.pagos[1].importe, f.pagos[1].pagado], [1240, true, 1860, null]);
  await socios.vip3.call('avanzarContrato', { id, accion: 'terminado' });
  assert.equal((await socios.vip3.call('verSolicitudes')).lista.find((x) => x.id === sol).contrato.estado, 'terminado');
});

test('el PDF viaja adjunto en el correo', async () => {
  const antes = { fetch: globalThis.fetch, emu: process.env.FUNCTIONS_EMULATOR };
  delete process.env.FUNCTIONS_EMULATOR; process.env.RESEND_API_KEY = 're_prueba';
  let mandado;
  globalThis.fetch = async (_, o) => { mandado = JSON.parse(o.body); return { ok: true }; };
  try {
    const { enviar } = await import('../functions/correo.js');
    await enviar({ a: 'x@x.es', asunto: 'Contrato', html: '<p>hola</p>', adjuntos: [{ nombre: 'Contrato.pdf', datos: Buffer.from('%PDF-1') }] });
    assert.deepEqual(mandado.attachments, [{ filename: 'Contrato.pdf', content: Buffer.from('%PDF-1').toString('base64') }]);
    await enviar({ a: 'x@x.es', asunto: 'Sin nada', html: '<p>hola</p>' });
    assert.equal(mandado.attachments, undefined);
  } finally { globalThis.fetch = antes.fetch; if (antes.emu) process.env.FUNCTIONS_EMULATOR = antes.emu; }
});

test('si el club cambia de empresa, el contrato a medias y su enlace dejan de valer', async () => {
  const cliente = await como('cliente@x.test');
  const { id: sol } = await cliente.call('nuevaSolicitud', { gremio: 'reformas', zona: 'Inca', descripcion: 'Cambiar la cocina entera.', nombre: 'Pere Mas', email: 'pere@x.es', aceptaPrivacidad: true });
  await admin.call('repartirSolicitud', { id: sol, para: socios.vip3.uid });
  const { id, llave } = await socios.vip3.call('proponerContrato', { origen: 'cliente', id: sol, yo: yoA, terminos: { ...base, plazo: '1 mes', materiales: 'aparte', garantia: 12, pagos: [{ concepto: 'Al terminar', pct: 100 }] } });
  await admin.call('repartirSolicitud', { id: sol, para: socios.vip4.uid });
  assert.equal((await D.doc(`contratos/${id}`).get()).data().estado, 'anulado');
  await falla(cliente.call('verContrato', { id, llave }), 'permission-denied');
  await falla(socios.vip3.call('proponerContrato', { origen: 'cliente', id: sol, yo: yoA, terminos: base }), 'permission-denied');
});

test('valoraciones: solo tras obra cerrada, solo las dos partes, una vez', async () => {
  const ref = await D.collection('trabajos').add({ autor: socios.vip3.uid, estado: 'abierto', titulo: 'Alicatar baño', detalle: '', modalidad: 'comision' });
  await D.doc(`trabajos/${ref.id}/ofertas/${socios.vip4.uid}`).set({ de: socios.vip4.uid, autorTrabajo: socios.vip3.uid, mensaje: 'Lo hago', cuando: 'lunes' });
  await falla(socios.vip4.call('valorar', { trabajo: ref.id, estrellas: 5 }), 'failed-precondition');
  const trato = { porcentaje: 10, club: 3, para: socios.vip4.uid };
  for (const p of [socios.vip3, socios.vip4]) await falla(p.call('delegarTrabajo', { id: ref.id, trato }), 'permission-denied'); // elige Alex, no quien lo pasa
  await admin.call('delegarTrabajo', { id: ref.id, trato });
  assert.ok((await D.collection(`conversaciones/c_${[socios.vip3.uid, socios.vip4.uid].sort().join('_')}/mensajes`).get()).docs.some((d) => d.data().texto.includes('Alicatar baño')), 'le llega un mensaje');
  await falla(socios.vip4.call('cerrarTrabajo', { id: ref.id }), 'failed-precondition'); // sin contrato no se cierra
  await contratoEntreSocios(ref.id, socios.vip3, socios.vip4);
  await socios.vip4.call('cerrarTrabajo', { id: ref.id });
  await falla(socios.gratis.call('valorar', { trabajo: ref.id, estrellas: 1 }), 'permission-denied');
  await conSi(socios.vip3, 'valorar', { trabajo: ref.id, estrellas: 5, texto: 'Impecable' });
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
  await falla(admin.call('crearEvento', { ...base, fecha: '2020-01-01' }), 'invalid-argument');
  await falla(admin.call('crearEvento', { ...base, fecha: '2027-02-31' }), 'invalid-argument');
  await falla(admin.call('crearEvento', { ...base, enlace: 'javascript:alert(1)' }), 'invalid-argument');
  await falla(admin.call('crearEvento', { ...base, invitados: [] }), 'invalid-argument');
  await falla(admin.call('crearEvento', { ...base, lugar: '' }), 'invalid-argument');
  // Solo convoca el administrador: ni con invitados, ni abierta, ni del club.
  for (const para of ['invitados', 'todos', 'club']) for (const p of [gratis, premium, vip1]) await falla(p.call('crearEvento', { ...base, para, invitados: [admin.uid] }), 'permission-denied');
  assert.equal((await D.collection('aprobaciones').where('tipo', '==', 'reunion').get()).size, 0, 'ni le llega a Alex como petición');
  const { id } = await admin.call('crearEvento', base);
  await falla(vip1.call('responderEvento', { id, respuesta: 'si' }), 'not-found');
  await premium.call('responderEvento', { id, respuesta: 'si' });
  assert.deepEqual((await D.doc(`eventos/${id}`).get()).data().van.sort(), [admin.uid, premium.uid].sort());
  await premium.call('responderEvento', { id, respuesta: 'no' });
  const e = (await D.doc(`eventos/${id}`).get()).data();
  assert.deepEqual([e.van, e.noVan], [[admin.uid], [premium.uid]]);
  await falla(premium.call('anularEvento', { id }), 'permission-denied');
  await admin.call('anularEvento', { id });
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
  socios.suya = (await gratis.call('crearEvento', { ...base, para: 'yo', hora: '18:00' })).id;
});

// ── El asistente ──
const espera = async (f, que) => { for (let i = 0; i < 40; i++) { const v = await f(); if (v) return v; await new Promise((ok) => setTimeout(ok, 250)); } throw new Error(`No llega: ${que}`); };

test('el asistente resuelve dudas y prepara la obra sin guardar ni ver datos personales', async () => {
  const p = await como('curioso@x.test');
  const antes = (await D.collection('charlas').count().get()).data().count;
  const pr = await p.call('hablar', { mensaje: '¿Cuánto cuesta pedir presupuesto?', pagina: 'reformas', prueba: true });
  assert.ok(pr.respuesta && !pr.charla); assert.equal((await D.collection('charlas').count().get()).data().count, antes, 'la prueba del despliegue no se guarda');
  const a = await p.call('hablar', { mensaje: '¿Cuánto cuesta pedir presupuesto?', pagina: 'reformas' });
  assert.match(a.respuesta, /gratis/);
  assert.equal(a.lista, false);
  let r;
  for (const mensaje of ['Reforma de baño, soy Pep, 612 34 56 78, pep@x.es', 'Cambiar bañera por ducha', 'En Inca', 'Lo antes posible', '6.000 a 15.000 €']) r = await p.call('hablar', { charla: a.charla, mensaje });
  assert.equal(r.charla, a.charla);
  assert.equal(r.lista, true);
  assert.deepEqual([r.obra.gremio, r.obra.zona, r.obra.plazo], ['reformas', 'Inca', 'Lo antes posible']);
  const guardado = JSON.stringify((await D.doc(`charlas/${a.charla}`).get()).data());
  assert.ok(!/612|pep@x/.test(guardado), 'teléfono y correo se tapan');
  await p.call('hablar', { charla: a.charla, nombre: 'Pep Riera 612 34 56 78' });
  assert.match((await D.doc(`charlas/${a.charla}`).get()).data().nombre, /^Pep Riera(?!.*612)/, 'el nombre se guarda con la charla, y solo el nombre');
  await p.call('hablar', { charla: 'x'.repeat(32), nombre: 'Nadie' }); assert.equal((await D.doc(`charlas/${'x'.repeat(32)}`).get()).exists, false);
  assert.ok((await D.doc(`charlas/${a.charla}`).get()).data().caduca.toMillis() < Date.now() + 31 * 864e5);
});

test('el asistente nunca enseña un precio, se apaga sin romper nada y tiene tope', async () => {
  const p = await como('curioso@x.test');
  const x = await p.call('hablar', { mensaje: 'precio trampa' });
  assert.ok(!/4\.500/.test(x.respuesta), x.respuesta);
  assert.equal((await p.call('hablar', { mensaje: 'ia caída' })).apagado, true);
  assert.equal((await p.call('hablar', { mensaje: 'hola', web: 'robot' })).apagado, true);
  await falla(p.call('hablar', { mensaje: 'a'.repeat(800) }), 'invalid-argument');
  await D.doc(`charlas/${x.charla}`).update({ n: 24 });
  assert.equal((await p.call('hablar', { charla: x.charla, mensaje: 'otra más' })).lleno, true);
  // Una charla inventada no abre la de nadie: empieza otra.
  assert.notEqual((await p.call('hablar', { charla: '../socios/x', mensaje: 'hola' })).charla, '../socios/x');
});

test('Alex habla con su asistente: solo él, sin datos de contacto y sin inventar a nadie', async () => {
  const parte = 'ESPERA LA DECISIÓN DE ALEX (1):\n[P1] [S2] quiere pasar un trabajo\nCLIENTES SIN EMPRESA (1):\n[C1] Baño en Inca\nSOCIOS (1):\n[S2] pintura';
  const pide = (t, x = {}) => ({ charla: [{ de: 'persona', t }], parte, ...x });
  await falla((await como('curioso@x.test')).call('preguntarClub', pide('¿Qué hago hoy?')), 'permission-denied');
  const { uid } = await A.createUser({ email: 'jefe-pregunta@x.test', password: 'clave-de-prueba', emailVerified: true }); await A.setCustomUserClaims(uid, { rol: 'admin' });
  const jefe = await como('jefe-pregunta@x.test');
  const v = await jefe.vivo('preguntarClub', pide('¿Qué hago hoy?'));
  assert.ok(v.trozos.length > 2 && v.fin.respuesta.includes('[P1]'), 'contesta poco a poco y con marcas');
  assert.deepEqual([v.fin.ir, v.fin.mensaje], ['clientes', '']);
  const w = await jefe.call('preguntarClub', pide('¿Quién no ha vuelto?'));
  assert.ok(w.respuesta.includes('[S2]') && !w.respuesta.includes('S999'), 'un socio que no existe no sale');
  assert.ok((await jefe.call('preguntarClub', pide('Escríbeme un mensaje'))).mensaje.length > 20);
  assert.equal((await jefe.call('preguntarClub', pide('ia caída'))).apagado, true);
  await falla(jefe.call('preguntarClub', { charla: [{ de: 'ia', t: 'hola' }], parte }), 'invalid-argument');
});

test('una duda que no sabe va al equipo, solo con permiso', async () => {
  const p = await como('curioso@x.test');
  assert.equal((await p.call('hablar', { mensaje: '¿Trabajáis en Marte?' })).pasarDuda, true);
  await falla(p.call('mandarDuda', { email: 'c@x.es', duda: '¿Trabajáis en Marte?' }), 'failed-precondition');
  await falla(p.call('mandarDuda', { email: 'mal', duda: '¿Trabajáis en Marte?', aceptaPrivacidad: true }), 'invalid-argument');
  assert.equal((await p.call('mandarDuda', { email: 'c@x.es', duda: '¿Trabajáis en Marte?', aceptaPrivacidad: true })).ok, true);
});

test('la respuesta va llegando a trozos y empieza sabiendo lo que ya eligió', async () => {
  const p = await como('curioso@x.test');
  const s = await p.vivo('hablar', { mensaje: 'Cambiar bañera por ducha', pagina: 'banos', obra: { gremio: 'reformas', zona: 'Inca', plazo: 'Lo antes posible', que: '', presupuesto: 'inventado' } });
  assert.ok(s.trozos.length > 3 && s.trozos.at(-1).length > s.trozos[0].length, 'llega poco a poco');
  assert.deepEqual([s.fin.obra.gremio, s.fin.obra.zona, s.fin.obra.plazo, s.fin.obra.presupuesto, s.fin.quien], ['reformas', 'Inca', 'Lo antes posible', '', 'cliente']);
  const t = await p.vivo('hablar', { mensaje: 'precio trampa' });
  assert.ok(![...t.trozos, t.fin.respuesta].some((x) => /4|euros/.test(x)), 'un precio no asoma ni a medias');
  assert.equal((await p.call('hablar', { hola: true })).hola, true);
});

test('el asistente prepara el alta, se confirma desde el correo y entra sola', async () => {
  await Promise.all((await D.collection('limites').get()).docs.map((x) => x.ref.delete()));
  const p = await como('curioso@x.test');
  let r = await p.call('hablar', { mensaje: 'Quiero entrar en el club', pagina: 'inicio' });
  for (const mensaje of ['Se llama Pons Electricitat', 'Soy autónomo', 'Electricista', 'En Inca']) { assert.equal(r.altaLista, false); r = await p.call('hablar', { charla: r.charla, mensaje }); }
  assert.equal(r.altaLista, true);
  assert.deepEqual(r.alta, { nombre: 'Pons Electricitat', tipo: 'autonomo', gremio: 'electricidad', zona: 'Inca' });
  const email = 'pons-alta@x.test';
  const alta = { nombre: r.alta.nombre, tipo: 'autonomo', gremios: ['electricidad'], zona: 'Inca', firma: 'Biel Pons Mas', email, decalogo: '2026-12', aceptaCondiciones: true, aceptaPrivacidad: true, charla: r.charla };
  await falla(p.call('pedirAlta', { ...alta, aceptaPrivacidad: false }), 'failed-precondition');
  await falla(p.call('pedirAlta', { ...alta, decalogo: 'vieja' }), 'failed-precondition');
  await falla(p.call('pedirAlta', { ...alta, gremios: ['magia'] }), 'invalid-argument');
  await p.call('pedirAlta', alta);
  const una = (await D.collection('altas').where('email', '==', email).get()).docs;
  assert.equal(una.length, 1);
  assert.equal(await A.getUserByEmail(email).then(() => 1, () => 0), 0, 'sin abrir el correo no hay cuenta');
  assert.equal((await D.doc(`charlas/${r.charla}`).get()).data().resultado, 'alta');
  await p.call('pedirAlta', alta); // pedirla otra vez anula el enlace anterior
  const otra = (await D.collection('altas').where('email', '==', email).get()).docs;
  assert.ok(otra.length === 1 && otra[0].id !== una[0].id);
  assert.ok(otra[0].data().caduca.toMillis() < Date.now() + 8 * 864e5);

  // El enlace solo viaja en el correo: aquí se pone una llave conocida en su lugar.
  const llave = 'ab'.repeat(32);
  await D.doc(`altas/${createHash('sha256').update(llave).digest('hex')}`).set(otra[0].data());
  await falla(p.call('verAlta', { llave: 'cd'.repeat(32) }), 'not-found');
  await falla(p.call('verAlta', { llave: otra[0].id }), 'not-found');
  assert.equal((await p.call('verAlta', { llave })).firma, 'Biel Pons Mas');
  await falla(p.call('confirmarAlta', { llave, pass: 'corta' }), 'invalid-argument');
  const dos = await Promise.allSettled([p.call('confirmarAlta', { llave, pass: 'clave-de-prueba' }), p.call('confirmarAlta', { llave, pass: 'otra-clave-1' })]);
  assert.equal(dos.filter((x) => x.status === 'fulfilled').length, 1, 'solo vale una vez');
  const u = await A.getUserByEmail(email);
  assert.deepEqual([u.emailVerified, u.customClaims.rol, u.customClaims.plan], [true, 'socio', 'gratis']);
  const [us, so] = [(await D.doc(`usuarios/${u.uid}`).get()).data(), (await D.doc(`socios/${u.uid}`).get()).data()];
  assert.deepEqual([us.estado, us.porAsistente, us.decalogo.firmadoPor, us.consentimientos.comunicaciones, so.estado, so.nombre], ['activo', true, 'Biel Pons Mas', false, 'activo', 'Pons Electricitat']);

  // Con cuenta ya hecha, ni se dice en la web ni se toca nada.
  assert.deepEqual(await p.call('pedirAlta', { ...alta, nombre: 'Otro Nombre' }), { ok: true });
  assert.equal((await D.collection('altas').where('email', '==', email).where('estado', '==', 'esperando').get()).docs.filter((x) => x.data().ficha.nombre === 'Otro Nombre').length, 0);
});

test('Alex contesta las dudas desde su panel, y nadie más', async () => {
  const p = await como('curioso@x.test');
  await p.call('mandarDuda', { email: 'pregunta@x.es', duda: '¿Hacéis obras en Cabrera?', aceptaPrivacidad: true });
  const d = (await D.collection('dudas').where('email', '==', 'pregunta@x.es').get()).docs[0];
  assert.equal(d.data().estado, 'nueva');
  await falla(p.call('contestarDuda', { id: d.id, texto: 'Sí' }), 'permission-denied');
  const jefe = await como('equipo-dudas@x.test');
  await A.setCustomUserClaims(jefe.uid, { rol: 'moderador', plan: 'gratis' }); await jefe.refrescar();
  await falla(jefe.call('contestarDuda', { id: d.id, texto: 'Sí' }), 'permission-denied'); // el asistente es solo de Alex
  await falla(admin.call('contestarDuda', { id: d.id, texto: '' }), 'invalid-argument');
  assert.equal((await admin.call('contestarDuda', { id: d.id, texto: 'Sí, también allí.' })).ok, true);
  const y = (await d.ref.get()).data();
  assert.deepEqual([y.estado, y.respuesta, y.por], ['contestada', 'Sí, también allí.', admin.uid]);
  await falla(admin.call('contestarDuda', { id: d.id, texto: 'Otra vez' }), 'failed-precondition');
});

test('cada cliente llega ya filtrado: listo, le falta algo o solo mira', async () => {
  await Promise.all((await D.collection('limites').get()).docs.map((x) => x.ref.delete()));
  const p = await como('curioso@x.test');
  const pide = async (descripcion, plazo = 'Lo antes posible') => (await p.call('nuevaSolicitud', { gremio: 'reformas', zona: 'Inca', descripcion, plazo, nombre: 'Pau Mas', email: 'pau@x.es', aceptaPrivacidad: true })).id;
  const filtro = (id) => espera(async () => (await D.doc(`solicitudes/${id}`).get()).data().filtro, 'el filtro');
  const [a, b, c, d] = [await pide('Tengo goteras en el tejado de casa.'), await pide('Quiero hacer cosas en casa, ya diré.'), await pide('Cuánto vale una cocina nueva.', 'Solo quiero saber el precio'), await pide('Con la ia caída también llega.')];
  const [fa, fb, fc] = await Promise.all([a, b, c].map(filtro));
  assert.deepEqual([fa.clase, fa.gremio], ['listo', 'cubiertas'], 'corrige el oficio');
  assert.deepEqual([fb.clase, fb.falta.length, fc.clase], ['falta', 2, 'mira']);
  assert.equal((await D.doc(`solicitudes/${d}`).get()).data().filtro, undefined, 'sin IA, el cliente llega igual');
});

test('el decálogo: las mismas 10 normas en la web y en el servidor, PDF firmado y firma pendiente', async () => {
  const [web, srv, { pdfDecalogo }] = await Promise.all([import('../js/data.js'), import('../functions/club.js'), import('../functions/decalogo-pdf.js')]);
  assert.deepEqual(srv.DECALOGO, web.DECALOGO);
  assert.equal(srv.DECALOGO.length, 10);
  const pdf = await pdfDecalogo({ empresa: 'Obras 😀 «Ñandú», S.L.', firma: 'Miquel Àngel Güell', en: new Date() });
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.equal((pdf.toString('latin1').match(/\/Type \/Page\b/g) || []).length, 1, 'cabe en una página');
  // Quien se dio de alta lo descarga cuando quiera.
  const d = await socios.premium.call('miDecalogo');
  assert.match(d.nombre, /\.pdf$/);
  assert.equal(Buffer.from(d.pdf, 'base64').subarray(0, 5).toString(), '%PDF-');
  await falla(socios.premium.call('firmarDecalogo', { firma: 'Otra Vez Yo', decalogo: '2026-12', aceptaCondiciones: true, aceptaPrivacidad: true }), 'already-exists');
  // Una ficha que ha preparado el club: su dueño la firma con un toque.
  const f = await como('fundador@x.test');
  await f.call('miSesion');
  const firma = { firma: 'Fundador De Prueba', decalogo: '2026-12', aceptaCondiciones: true, aceptaPrivacidad: true };
  await falla(f.call('firmarDecalogo', firma), 'failed-precondition');
  await D.doc(`socios/${f.uid}`).set({ nombre: 'Fundadora', estado: 'activo', zona: 'Inca', gremios: ['reformas'], sinFirma: true });
  await falla(f.call('miDecalogo'), 'failed-precondition');
  await falla(f.call('firmarDecalogo', { ...firma, aceptaPrivacidad: false }), 'failed-precondition');
  await f.call('firmarDecalogo', firma);
  assert.equal((await D.doc(`socios/${f.uid}`).get()).data().sinFirma, undefined);
  assert.equal((await D.doc(`usuarios/${f.uid}`).get()).data().decalogo.firmadoPor, 'Fundador De Prueba');
  assert.ok((await f.call('miDecalogo')).pdf);
  await D.doc(`usuarios/${f.uid}`).update({ rol: 'socio' });
  socios.fundador = f;
});

test('página web propia: opcional, dirección única, y el cliente que escribe ahí va directo a esa empresa', async () => {
  const f = socios.fundador, otra = await como('otraweb@x.test');
  const base = { activa: true, direccion: 'fundadora', frase: 'Tu casa, *bien hecha*', fondo: 'oscuro', color: 'azul' };
  await falla(otra.call('guardarPagina', base), 'failed-precondition'); // sin ficha
  await otra.call('miSesion');
  await otra.call('completarAlta', ficha('Otra Web'));
  const web = await otra.call('guardarPagina', { ...base, direccion: 'otra-web' });
  assert.deepEqual([web.pendiente, web.activa, (await D.doc('paginas/otra-web').get()).data().activa], [true, false, false], 'la dirección ya es suya, pero no se ve hasta que Alex diga que sí');
  await otra.call('retirarPeticion', { id: web.id });
  await otra.call('guardarPagina', { ...base, activa: false, direccion: 'otra-web' }); // guardarla apagada es cosa suya
  for (const mala of ['Mi Web', 'año', 'ab', '-hola', 'a/b', '../x']) await falla(f.call('guardarPagina', { ...base, direccion: mala }), 'invalid-argument');
  await falla(f.call('guardarPagina', { ...base, direccion: 'admin' }), 'already-exists');
  await falla(f.call('guardarPagina', { ...base, color: 'rojo' }), 'invalid-argument');
  await conSi(f, 'guardarPagina', base);
  await falla(otra.call('guardarPagina', { ...base, activa: false }), 'already-exists');
  assert.equal((await D.doc(`socios/${f.uid}`).get()).data().pagina, 'fundadora');

  await Promise.all((await D.collection('limites').get()).docs.map((x) => x.ref.delete()));
  const obra = { empresa: 'fundadora', gremio: 'reformas', zona: 'Inca', descripcion: 'Quiero cambiar el baño entero de casa.', nombre: 'Neus Pol', telefono: '600111222', email: 'neus@x.es', aceptaPrivacidad: true };
  const { id } = await otra.call('nuevaSolicitud', obra);
  const s = (await D.doc(`solicitudes/${id}`).get()).data();
  assert.deepEqual([s.directa, s.estado, s.tomadaPor], [true, 'completa', [f.uid]]);
  assert.match((await D.doc(`solicitudes/${id}/privado/contacto`).get()).data().consentimiento.texto, /Fundadora/);
  await A.setCustomUserClaims(f.uid, { rol: 'socio', plan: 'gratis' });
  await f.refrescar();
  const mia = (await f.call('verSolicitudes')).lista.find((x) => x.id === id);
  assert.deepEqual([mia.contacto.telefono, mia.directa], ['600111222', true], 've al cliente aunque tenga el plan gratis');
  assert.ok(!(await socios.vip1.call('verSolicitudes')).lista.some((x) => x.id === id), 'nadie más lo ve');
  await falla(admin.call('repartirSolicitud', { id, para: socios.vip1.uid }), 'failed-precondition'); // solo dio permiso a esa empresa

  // Cambia de dirección: la vieja queda libre. Apagada, ya no recibe clientes.
  await conSi(f, 'guardarPagina', { ...base, direccion: 'fundadora-mallorca' });
  assert.equal((await D.doc('paginas/fundadora').get()).exists, false);
  await falla(otra.call('nuevaSolicitud', obra), 'not-found');
  await f.call('guardarPagina', { ...base, activa: false, direccion: 'fundadora-mallorca' });
  await falla(otra.call('nuevaSolicitud', { ...obra, empresa: 'fundadora-mallorca' }), 'not-found');
  assert.equal((await D.doc(`socios/${f.uid}`).get()).data().pagina, '');
  assert.equal((await f.call('exportarMisDatos')).paginaWeb[0].id, 'fundadora-mallorca');
  await f.call('borrarMiCuenta', { confirmo: 'BORRAR' });
  assert.equal((await D.doc('paginas/fundadora-mallorca').get()).exists, false);
});

test('todo lo que verán los demás pasa por Alex: publicar, comentar, trabajos y ficha', async () => {
  const { gratis, vip1, vip2 } = socios;
  const pide = (p, tipo, datos) => p.call('proponer', { tipo, datos });
  const rev = (id) => espera(async () => (await D.doc(`revisiones/${id}`).get()).data(), 'el consejo');
  const pet = async (id) => (await D.doc(`aprobaciones/${id}`).get()).data();

  await falla(pide(vip1, 'publicacion', { id: 'pa', categoria: 'avisos', texto: 'Aviso a nombre del club' }), 'permission-denied');
  await falla(pide(vip1, 'publicacion', { id: '../x', categoria: 'dudas', texto: 'Una duda cualquiera' }), 'invalid-argument');
  await D.doc('club/asistente').set({ solo: { publicacion: false, comentario: false, trabajo: true, oferta: true, asignacion: true, conversacion: true } }); // Alex ha preferido decidir él; los trabajos no se dejan solos ni queriendo
  const datos = { id: 'post1', categoria: 'obras', texto: 'Hemos acabado un baño en Inca.', fotos: ['https://malo.example/f.jpg', `http://127.0.0.1:9199/v0/b/x/o/${encodeURIComponent(`foro/${gratis.uid}/robada.jpg`)}?alt=media`] };
  const r = await pide(vip1, 'publicacion', datos);
  assert.deepEqual([r.pendiente, (await D.doc('foro/post1').get()).exists, (await pet(r.id)).datos.fotos], [true, false, []], 'no sale, y solo valen fotos suyas');
  await falla(pide(vip1, 'publicacion', datos), 'already-exists'); // dos veces no
  assert.equal((await rev(r.id)).consejo, 'aprobar');
  for (const p of [vip1, gratis]) await falla(p.call('decidirPeticion', { ids: [r.id], decision: 'aprobar' }), 'permission-denied');
  const dos = await Promise.allSettled([1, 2].map(() => admin.call('decidirPeticion', { ids: [r.id], decision: 'aprobar' })));
  assert.equal(dos.filter((x) => x.status === 'fulfilled').length, 1, 'dos toques seguidos no publican dos veces');
  assert.equal((await D.doc('foro/post1').get()).data().autor, vip1.uid);

  // El asistente avisa de lo que no ve claro, y Alex dice que no con un motivo.
  const tel = await pide(gratis, 'comentario', { post: 'post1', texto: 'Llámame al 600 111 222 y lo vemos' });
  const mal = await pide(gratis, 'comentario', { post: 'post1', texto: 'Este es un estafador' });
  const caida = await pide(gratis, 'comentario', { post: 'post1', texto: 'Con la ia caída también espera' });
  assert.match((await rev(tel.id)).motivo, /teléfono/);
  assert.deepEqual([(await rev(tel.id)).consejo, (await rev(mal.id)).consejo, (await rev(caida.id)).consejo], ['mirar', 'mirar', 'mirar']);
  await falla(admin.call('decidirPeticion', { ids: [mal.id], decision: 'rechazar', motivo: '' }), 'invalid-argument');
  await admin.call('decidirPeticion', { ids: [mal.id], decision: 'rechazar', motivo: 'Dilo con respeto.' });
  assert.deepEqual([(await pet(mal.id)).estado, (await pet(mal.id)).motivo], ['rechazada', 'Dilo con respeto.']);
  await falla(vip1.call('retirarPeticion', { id: tel.id }), 'not-found'); // la de otro, no
  await gratis.call('retirarPeticion', { id: tel.id });
  assert.equal(await pet(tel.id), undefined);
  assert.equal((await D.collection('foro/post1/comentarios').get()).size, 0);

  // Trabajos: se publican, se piden y se aprueban varios a la vez.
  const j = await pide(vip1, 'trabajo', { tipo: 'paso', titulo: 'Reforma de cocina', detalle: 'Cambiar muebles, encimera y alicatado.', gremio: 'reformas', zona: 'Inca', modalidad: 'comision', porcentaje: 99, importe: '9.000 €', fecha: 'Enero', invitado: vip2.uid });
  await falla(pide(vip1, 'trabajo', { tipo: 'paso', titulo: 'Corto', detalle: 'x', gremio: 'reformas', zona: 'Inca', modalidad: 'comision' }), 'invalid-argument');
  assert.deepEqual([j.solo, (await rev(j.id)).consejo], [false, 'aprobar'], 'un trabajo no sale solo aunque esté bien y encendido');
  assert.equal((await pet(j.id)).estado, 'pendiente');
  const trato = { porcentaje: 12, club: 3.5 };
  // Sin decir lo que se lleva cada uno no sale, y no se queda a medias.
  await falla(admin.call('decidirPeticion', { ids: [j.id], decision: 'aprobar' }), 'failed-precondition');
  await falla(admin.call('decidirPeticion', { ids: [j.id], decision: 'aprobar', trato: { porcentaje: 12, club: 40 } }), 'failed-precondition');
  assert.equal((await pet(j.id)).estado, 'pendiente');
  // Alex lo negocia con quien lo pasa: sin su sí (o sin decir que ya lo han hablado) no se le da a nadie ni se sube.
  await falla(admin.call('decidirPeticion', { ids: [j.id], decision: 'aprobar', trato }), 'failed-precondition');
  const di = (p, accion, d = {}) => p.call('negociarTrabajo', { id: j.id, accion, ...d }), pacto = async () => { const { turno, porcentaje, porcentajeClub, nota } = (await pet(j.id)).pacto; return [turno, porcentaje, porcentajeClub, nota]; };
  await falla(di(vip1, 'aceptar', { porcentaje: 0, club: 0 }), 'failed-precondition'); // aún no hay nada que aceptar
  await falla(di(vip1, 'proponer', { porcentaje: 30, club: 0 }), 'invalid-argument');
  await falla(di(admin, 'proponer', { porcentaje: 10, club: '' }), 'invalid-argument');
  await di(admin, 'proponer', { porcentaje: 10, club: 5 });
  await falla(di(admin, 'proponer', { porcentaje: 10, club: 5 }), 'failed-precondition'); // ya se lo ha propuesto
  await falla(di(vip2, 'aceptar', { porcentaje: 10, club: 5 }), 'not-found'); // no es suyo
  await falla(di(vip1, 'aceptar', { porcentaje: 10, club: 1 }), 'failed-precondition'); // no es lo que hay sobre la mesa
  await falla(di(vip1, 'pedir', { porcentaje: 10 }), 'invalid-argument'); // pedir lo mismo sin decir nada
  await di(vip1, 'pedir', { porcentaje: 12, nota: 'El cliente es mío de siempre.' });
  assert.deepEqual(await pacto(), ['alex', 12, 5, 'El cliente es mío de siempre.']);
  await di(admin, 'proponer', trato);
  await falla(admin.call('decidirPeticion', { ids: [j.id], decision: 'aprobar', trato }), 'failed-precondition');
  await di(vip1, 'aceptar', { porcentaje: 12, club: 3.5 });
  assert.deepEqual(await pacto(), ['hecho', 12, 3.5, '']);
  await falla(admin.call('decidirPeticion', { ids: [j.id], decision: 'aprobar', trato: { porcentaje: 12, club: 9 } }), 'failed-precondition'); // lo acordado, no otra cosa
  const conAlex = (await D.collection(`conversaciones/${[vip1.uid, admin.uid].sort().join('_')}/mensajes`).get()).docs.map((x) => x.data().texto).join(' ');
  assert.match(conAlex, /10 % para ti y 5 % para el club.*|El cliente es mío de siempre/, 'queda escrito en su conversación');
  const lote = await admin.call('decidirPeticion', { ids: [j.id, caida.id, 'no-existe'], decision: 'aprobar', trato });
  assert.deepEqual([lote.hechas, lote.fallos.length], [2, 1]);
  const job = (await pet(j.id)).hecho, t = (await D.doc(`trabajos/${job}`).get()).data();
  assert.deepEqual([t.autor, t.estado, t.porcentaje, t.porcentajeClub, t.invitado], [vip1.uid, 'abierto', 12, 3.5, vip2.uid], 'pregunta a los socios, con los porcentajes acordados');
  assert.equal(t.acuerdo, 'plataforma');
  const charla = (x, y) => D.doc(`conversaciones/c_${[x.uid, y.uid].sort().join('_')}`);
  assert.equal((await charla(vip1, vip2).get()).exists, false, 'proponerle un trabajo no abre conversación');
  await falla(pide(vip1, 'oferta', { trabajo: job, mensaje: 'Me lo quedo yo mismo' }), 'failed-precondition');
  const of = await pide(vip2, 'oferta', { trabajo: job, mensaje: 'Puedo empezar el lunes.' });
  await rev(of.id);
  assert.equal((await charla(vip1, vip2).get()).exists, false, 'mientras Alex no diga que sí, no hablan');
  await admin.call('decidirPeticion', { ids: [of.id], decision: 'aprobar' });
  const c = (await charla(vip1, vip2).get()).data(), dichos = (await charla(vip1, vip2).collection('mensajes').orderBy('creado').get()).docs.map((d) => [d.data().autor, d.data().texto]);
  assert.deepEqual([c.abierta, c.miembros.length, c.miembros.includes(admin.uid), c.sobre], [true, 3, true, 'Reforma de cocina'], 'se abre con Alex dentro');
  assert.deepEqual([dichos.length, dichos[0][0], dichos[1]], [2, 'club', [vip2.uid, 'Puedo empezar el lunes.']], 'y empieza con lo que dijo');

  // Hablar con otro socio: se pide, lo decide Alex, y él la cierra cuando quiera.
  await falla(pide(vip1, 'conversacion', { para: vip2.uid, mensaje: 'Otra vez para lo mismo' }), 'already-exists');
  await falla(pide(vip1, 'conversacion', { para: gratis.uid, mensaje: 'Hola' }), 'invalid-argument');
  await falla(pide(vip1, 'conversacion', { para: vip1.uid, mensaje: 'Hablar conmigo mismo' }), 'not-found');
  const h = await pide(vip1, 'conversacion', { para: gratis.uid, mensaje: 'Necesito un pintor en marzo, llámame al 600 111 222' });
  assert.match((await rev(h.id)).motivo, /hablar por fuera/);
  assert.deepEqual([(await pet(h.id)).estado, (await charla(vip1, gratis).get()).exists], ['pendiente', false]);
  await admin.call('decidirPeticion', { ids: [h.id], decision: 'aprobar' });
  const id = charla(vip1, gratis).id;
  for (const p of [vip1, gratis]) await falla(p.call('cambiarConversacion', { id, abierta: false }), 'permission-denied');
  await admin.call('cambiarConversacion', { id, abierta: false });
  assert.equal((await charla(vip1, gratis).get()).data().abierta, false);
  await admin.call('cambiarConversacion', { id, abierta: true });
  assert.equal((await charla(vip1, gratis).get()).data().abierta, true);
  await falla(admin.call('cambiarConversacion', { id: 'no-hay', abierta: true }), 'not-found');

  const of2 = await pide(gratis, 'oferta', { trabajo: job, mensaje: 'Yo también puedo hacerlo.' });
  await rev(of2.id);
  await D.doc(`trabajos/${job}`).update({ estado: 'asignado' });
  await falla(admin.call('decidirPeticion', { ids: [of2.id], decision: 'aprobar' }), 'failed-precondition');
  assert.deepEqual([(await pet(of2.id)).estado, /ya no está abierto/.test((await pet(of2.id)).fallo)], ['pendiente', true], 'si algo ha cambiado, vuelve a la bandeja y dice por qué');

  // Alex se lo da a uno: se entera quien lo pasa, quien lo hace y quien se queda sin él.
  await D.doc(`trabajos/${job}`).update({ estado: 'abierto' });
  const da = (para, mas = {}) => admin.call('delegarTrabajo', { id: job, trato: { porcentaje: 10, club: 3, para, ...mas } });
  await falla(da(''), 'invalid-argument'); await falla(da(vip2.uid, { club: '' }), 'invalid-argument');
  await falla(da(vip1.uid), 'failed-precondition'); await falla(da('no-existe'), 'failed-precondition');
  await da(vip2.uid);
  const tj = async () => (await D.doc(`trabajos/${job}`).get()).data();
  const x = await tj();
  assert.deepEqual([x.estado, x.asignadoA, x.porcentaje, x.porcentajeClub, x.asignadoPor], ['asignado', vip2.uid, 10, 3, admin.uid]);
  assert.deepEqual([(await pet(of2.id)).estado, (await pet(of2.id)).motivo], ['rechazada', 'Esta vez lo hace otro socio.']);
  const ultimo = async (p, q) => (await charla(p, q).collection('mensajes').orderBy('creado', 'desc').limit(1).get()).docs[0].data();
  assert.equal((await ultimo(vip1, vip2)).autor, 'club');
  assert.match((await ultimo(vip1, vip2)).texto, /se lleva el 10 % y el club, el 3 %/);
  // El contrato lleva los porcentajes de Alex aunque quien lo escribe mande otros.
  const fin = { objeto: 'Cambiar muebles, encimera y alicatado.', lugar: 'Calle Sol 3, Inca', inicio: new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10), importe: 9000, comision: 25, club: 0, cuando: 'final' };
  await vip1.call('proponerContrato', { origen: 'trabajo', id: job, yo: yoA, terminos: fin });
  const k = async () => (await D.doc(`contratos/t_${job}`).get()).data();
  assert.deepEqual([(await k()).terminos.comision, (await k()).terminos.club], [10, 3]);
  assert.match(JSON.stringify((await k()).texto), /Lo que se lleva el club.*el 3 % de lo que cobre.*270 €/);
  // Lo cambia por otro: el contrato a medias deja de valer. Firmado por los dos, ya no se toca.
  await da(gratis.uid, { club: 0 });
  assert.deepEqual([(await tj()).asignadoA, (await tj()).contrato, (await k()).estado], [gratis.uid, undefined, 'anulado']);
  await D.doc(`contratos/t_${job}`).set({ estado: 'firmado', uids: [] });
  await falla(da(vip2.uid), 'failed-precondition');
  await D.doc(`contratos/t_${job}`).delete();
  // Y nada más llegar, sin preguntar a nadie.
  const j2 = await pide(vip1, 'trabajo', { tipo: 'paso', titulo: 'Pintar un piso', detalle: 'Tres habitaciones y el salón.', gremio: 'pintura', zona: 'Palma', modalidad: 'socio', porcentaje: 9, club: 1, importe: '2.000 €' });
  await rev(j2.id);
  await falla(admin.call('decidirPeticion', { ids: [j2.id], decision: 'aprobar', trato: { club: 5, para: vip1.uid } }), 'failed-precondition');
  await admin.call('decidirPeticion', { ids: [j2.id], decision: 'aprobar', trato: { club: 5, para: vip2.uid, hablado: true } });
  const y = (await D.doc(`trabajos/${(await pet(j2.id)).hecho}`).get()).data();
  assert.deepEqual([y.estado, y.asignadoA, y.porcentaje, y.porcentajeClub, y.para], ['asignado', vip2.uid, null, 5, undefined]);
  await admin.call('borrarTrabajo', { id: (await pet(j2.id)).hecho });

  // Borrar un trabajo: solo Alex, y se lleva lo que colgaba de él.
  await D.doc(`contratos/t_${job}`).set({ estado: 'propuesto', uids: [vip1.uid, vip2.uid] });
  for (const p of [vip1, vip2]) await falla(p.call('borrarTrabajo', { id: job }), 'permission-denied');
  await admin.call('borrarTrabajo', { id: job });
  assert.deepEqual([(await D.doc(`trabajos/${job}`).get()).exists, (await D.collection(`trabajos/${job}/ofertas`).get()).size, (await D.doc(`contratos/t_${job}`).get()).data().estado, (await pet(of2.id)).estado], [false, 0, 'anulado', 'rechazada']);
  await D.doc(`contratos/t_${job}`).delete();
  await falla(admin.call('borrarTrabajo', { id: job }), 'not-found');

  // La ficha la lleva solo el asistente: lo normal sale, lo raro lo decide Alex.
  const campos = { nombre: 'Empresa vip1', tipo: 'empresa', gremios: ['reformas'], zona: 'Palma', sobre: 'Reformas de baños y cocinas.', plan: 'premium', estado: 'x' };
  const f1 = await pide(vip1, 'ficha', { campos, disponible: false });
  assert.equal(f1.pendiente, undefined, 'sale en la misma llamada');
  const s = await espera(async () => { const x = (await D.doc(`socios/${vip1.uid}`).get()).data(); return x.sobre && x; }, 'que salga sola');
  assert.deepEqual([s.sobre, s.disponible, s.plan, s.estado], ['Reformas de baños y cocinas.', false, 'vip', 'activo']);
  assert.equal((await espera(async () => { const x = await pet(f1.id); return x.estado === 'aprobada' && x; }, 'que conste')).por, 'asistente');
  const f2 = await pide(vip1, 'ficha', { campos: { ...campos, sobre: 'gana dinero desde casa' } });
  assert.equal((await rev(f2.id)).consejo, 'no');
  assert.equal((await D.doc(`socios/${vip1.uid}`).get()).data().sobre, 'Reformas de baños y cocinas.');
  assert.deepEqual(await pide(vip2, 'ficha', { campos: { ...campos, nombre: 'Empresa vip2', sobre: '' } }), { ok: true }, 'sin cambios no molesta a nadie');

  // Hasta dónde llega: su municipio va siempre, lo inventado no entra, y una web antigua que no lo manda no se lo borra.
  const lejos = await pide(vip1, 'ficha', { campos: { ...campos, zonas: ['Inca', 'Madrid'] } });
  await espera(async () => (await pet(lejos.id)).estado === 'aprobada', 'que salgan las zonas');
  assert.deepEqual((await D.doc(`socios/${vip1.uid}`).get()).data().zonas, ['Palma', 'Inca']);
  assert.deepEqual(await pide(vip1, 'ficha', { campos }), { ok: true });
  assert.deepEqual((await D.doc(`socios/${vip1.uid}`).get()).data().zonas, ['Palma', 'Inca']);

  // De serie, lo limpio de la comunidad sale solo y lo raro le sigue llegando.
  await D.doc('club/asistente').delete();
  const sola = await pide(vip2, 'publicacion', { id: 'post2', categoria: 'obras', texto: 'Hoy terminamos una terraza en Campos.', fotos: [] });
  await espera(async () => (await D.doc('foro/post2').get()).exists, 'que la publicación salga sola');
  assert.equal((await espera(async () => { const x = await pet(sola.id); return x.estado === 'aprobada' && x; }, 'que conste')).por, 'asistente');
  const [bien, raro] = [await pide(vip2, 'comentario', { post: 'post1', texto: 'Muy buen trabajo.' }), await pide(vip2, 'comentario', { post: 'post1', texto: 'Vaya estafador' })];
  await espera(async () => (await pet(bien.id)).estado === 'aprobada', 'que salga solo');
  await rev(raro.id);
  assert.equal((await pet(raro.id)).estado, 'pendiente');
  // Señalar a alguien con educación tampoco sale solo, diga lo que diga la IA.
  const acusa = await pide(vip2, 'comentario', { post: 'post1', texto: 'Cuidado con los de Llucmajor, no pagan a nadie.' });
  assert.match((await rev(acusa.id)).motivo, /no paga/);
  assert.equal((await pet(acusa.id)).estado, 'pendiente');

  // Una reunión que convoca Alex sale directa; un socio no puede.
  const fecha = new Date(Date.now() + 9 * 864e5).toISOString().slice(0, 10), ev = { para: 'todos', titulo: 'Café', fecha, hora: '10:00', dura: 60, lugar: 'Palma', invitados: [] };
  assert.equal((await admin.call('crearEvento', ev)).hecho, undefined);
  await falla(vip1.call('crearEvento', { ...ev, titulo: 'Otro café', hora: '10:30' }), 'permission-denied');
  const misDatos = await vip2.call('exportarMisDatos');
  assert.ok(misDatos.peticiones.some((x) => x.tipo === 'comentario' && x.asistente.consejo === 'mirar'), 'lo mandado y el consejo van en mis datos');
});

test('protección de datos: descargar y borrar mi cuenta', async () => {
  const datos = await socios.gratis.call('exportarMisDatos');
  assert.equal(datos.ficha.nombre, 'Empresa gratis');
  assert.equal(datos.usuario.decalogo.version, '2026-12');
  assert.ok(datos.calendario.some((e) => e.id === socios.suya));
  // Un contrato firmado se conserva; uno a medias, no.
  await D.doc('contratos/firmado').set({ uids: [socios.gratis.uid], estado: 'firmado' });
  await D.doc('contratos/medias').set({ uids: [socios.gratis.uid], estado: 'propuesto' });
  await falla(socios.gratis.call('borrarMiCuenta', {}), 'failed-precondition');
  await socios.gratis.call('borrarMiCuenta', { confirmo: 'BORRAR' });
  assert.equal((await D.doc(`socios/${socios.gratis.uid}`).get()).exists, false);
  assert.equal((await D.doc(`usuarios/${socios.gratis.uid}`).get()).exists, false);
  for (const c of ['aprobaciones', 'revisiones']) assert.equal((await D.collection(c).where('autor', '==', socios.gratis.uid).get()).size, 0);
  assert.equal((await D.doc(`eventos/${socios.suya}`).get()).exists, false);
  assert.ok(!(await D.doc(`eventos/${socios.club}`).get()).data().van.includes(socios.gratis.uid));
  assert.deepEqual([(await D.doc('contratos/firmado').get()).exists, (await D.doc('contratos/medias').get()).exists], [true, false]);
  await assert.rejects(A.getUser(socios.gratis.uid));
});

test('los botones fijos salen en el idioma del cliente', async () => {
  const { revisar } = await import('../functions/asistente.js');
  const v = revisar({ idioma: 'Inglés', respuesta: 'When?', opciones: ['Lo antes posible', 'Next summer'], obra: {} });
  assert.deepEqual(v.opciones, ['As soon as possible', 'Next summer']);
  assert.deepEqual(revisar({ idioma: 'español', respuesta: '¿Cuándo?', opciones: ['Lo antes posible'], obra: {} }).opciones, ['Lo antes posible']);
});

test('lo que sale solo sale en la misma llamada, sin esperar a otra cola', async () => {
  const { vip1, vip2 } = socios;
  await D.doc('club/asistente').set({ solo: {} });
  const r = await vip1.call('proponer', { tipo: 'publicacion', datos: { id: 'veloz', categoria: 'dudas', texto: '¿Qué cola usáis para porcelánico grande?' } });
  assert.deepEqual([r.pendiente, (await D.doc('foro/veloz').get()).exists], [undefined, true], 'ya está publicada cuando contesta');
  const c = await vip2.call('proponer', { tipo: 'comentario', datos: { post: 'veloz', texto: 'Una C2TE S1, sin dudarlo.' } });
  assert.equal((await D.doc(`foro/veloz/comentarios/${(await D.doc(`aprobaciones/${c.id}`).get()).data().hecho}`).get()).exists, true);
  assert.equal((await D.doc(`limites/contestan_${vip1.uid}`).get()).exists, true, 'y a quien publicó se le avisa por correo');
  const mal = await vip2.call('proponer', { tipo: 'comentario', datos: { post: 'veloz', texto: 'Llámame al 600 111 222' } });
  assert.deepEqual([mal.pendiente, mal.solo], [true, false], 'lo raro se queda para Alex');
  const ia = await vip2.call('proponer', { tipo: 'comentario', datos: { post: 'veloz', texto: 'Con la ia caída lo lee el segundo intento' } });
  assert.equal(ia.solo, true);
  await espera(async () => (await D.doc(`revisiones/${ia.id}`).get()).exists, 'el segundo intento');
  assert.deepEqual(await vip1.call('proponer', { tipo: 'hola' }), { ok: true });
});

test('las cartas de Alex: una cada vez, solo si hacen falta, y se paran con un toque', async () => {
  const n = await como('nuevo@x.test');
  await n.call('miSesion');
  await n.call('completarAlta', ficha('Reformas Nuevas'));
  const manda = async (dias) => (await admin.call('cartas', { accion: 'repartir', dias })).mandadas.filter((x) => JSON.stringify(x).includes(n.uid)).map((x) => x[1] ?? x);
  const u = async () => (await D.doc(`usuarios/${n.uid}`).get()).data();
  assert.deepEqual(await manda(0), [], 'el mismo día solo la bienvenida');
  assert.deepEqual([await manda(1), await manda(1)], [['presentate'], []], 'una vez y no dos');
  await D.doc(`socios/${n.uid}`).update({ fotos: ['https://x/1.jpg'] });
  assert.deepEqual([await manda(3), (await u()).cartas.fotos], [[], 'no-hace-falta'], 'si ya tiene fotos no se le piden');
  assert.deepEqual(await manda(7), ['trabajo']);
  await falla(n.call('cartas', { accion: 'ver' }), 'permission-denied');
  assert.equal((await admin.call('cartas', { accion: 'ver' })).cartas.length, 4);
  await falla(n.call('cartas', { accion: 'baja', llave: `${n.uid}.mala` }), 'not-found');
  await n.call('cartas', { accion: 'baja', llave: `${n.uid}.${(await u()).llaveCartas}` });
  assert.deepEqual([(await u()).avisos.cartas, await manda(14)], [false, []]);
});

test('si se acaban los correos del día nadie se queda fuera: lo urgente pasa y lo demás hace cola', async () => {
  const cupo = D.doc('limites/correo'), hoy = new Date().toISOString().slice(0, 10), cola = async () => (await D.collection('cola').get()).size;
  const lleva = (usados) => cupo.set({ dia: hoy, usados, tope: 100 }, { merge: true });
  try {
    await D.recursiveDelete(D.collection('cola'));
    await lleva(80);
    const n = await como('tope@x.test');
    await n.call('miSesion', { de: 'whatsapp' });
    await n.call('completarAlta', ficha('Obras con Cola'));
    const esperan = await cola();
    assert.ok(esperan > 0, 'la bienvenida hace cola');
    assert.ok((await D.collection('cola').get()).docs.some((d) => d.data().a[0] === 'tope@x.test' && d.data().adjuntos.length === 1), 'con su PDF dentro');
    assert.equal((await cupo.get()).data().esperan, esperan);
    const sin = await como('tope2@x.test', { verified: false });
    await sin.call('miSesion');
    assert.deepEqual(await sin.call('enviarVerificacion'), { enviado: true }, 'lo que alguien espera sale antes');
    assert.deepEqual([(await admin.call('recordar', { accion: 'reloj', hora: 12 })).van, await cola()], [0, esperan], 'de día no se gasta lo que hace falta para las altas');
    await lleva(100);
    const sin3 = await como('tope3@x.test', { verified: false });
    await sin3.call('miSesion');
    assert.deepEqual(await sin3.call('enviarVerificacion'), { porGoogle: true }, 'sin sitio, lo manda Google');
    assert.deepEqual(await sin3.call('recuperarClave', { email: 'tope@x.test' }), { porGoogle: true });
    await lleva(10);
    assert.deepEqual([(await admin.call('recordar', { accion: 'reloj', hora: 12 })).quedan, await cola()], [0, 0], 'al día siguiente sale todo');
  } finally { await cupo.delete(); await D.recursiveDelete(D.collection('cola')); }
});

test('lo que se mide: visitas sin nombre, cuántas veces vuelve cada socio y un empujón a quien se queda a medias', async () => {
  const dia = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }), met = D.doc(`metricas/${dia}`);
  await met.delete();
  const nadie = async (d) => (await fetch(`http://127.0.0.1:5001/${P}/europe-southwest1/apuntar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: d }) })).json();
  await nadie({ que: 'visita', de: 'grupo' }); await nadie({ que: 'visita', de: 'cosa-rara' }); await nadie({ que: 'empezar', de: 'grupo' });
  assert.ok((await nadie({ que: 'borrar' })).error);
  const sin = ({ horas, ...r }) => r, hoyMide = async () => sin((await met.get()).data());
  assert.equal(Object.values((await met.get()).data().horas).reduce((s, v) => s + v, 0), 2, 'cada visita, con su hora');
  assert.deepEqual(await hoyMide(), { dia, visitas: 2, empiezan: 1, de: { grupo: 1, otra: 1 }, deAlta: { grupo: 1 } });
  // Varias cosas en un solo envío; lo que no está en la lista no entra, ni un texto escrito por nadie.
  await met.delete();
  await nadie({ de: 'instagram', aparato: 'movil', campana: 'reforma-bano', l: [{ que: 'visita', cual: 'inicio' }, { que: 'pagina', cual: 'inicio' }, { que: 'pagina', cual: 'planes' }, { que: 'queda' }, { que: 'empezar' }, { que: 'alta', cual: 'escribe' }, { que: 'alta', cual: 'otra-cosa' },
    { que: 'pagina', cual: 'ana@correo.test' }, { que: 'dentro', cual: 'comunidad' }, { que: 'minuto', n: 9999 }, { que: 'fallo', cual: 'inicio|app.js:12' }, { que: 'fallo', cual: 'Mi clave es 1234' }, { que: 'carga', cual: 'lenta' }, { que: 'obra', cual: 'abre' }, { que: 'chat', cual: 'abre' }, null, 7] });
  assert.deepEqual(await hoyMide(), { dia, visitas: 1, empiezan: 1, quedan: 1, minutos: 30, de: { instagram: 1 }, deAlta: { instagram: 1 }, deQueda: { instagram: 1 }, entra: { inicio: 1 }, aparatos: { movil: 1 }, campanas: { 'reforma-bano': 1 },
    paginas: { inicio: 1, planes: 1 }, pasos: { escribe: 1 }, dentro: { comunidad: 1 }, fallos: { 'inicio|app.js:12': 1 }, carga: { lenta: 1 }, obra: { abre: 1 }, chat: { abre: 1 } });
  // Quien mande nombres inventados no llena la ficha del día.
  for (const p of [0, 1]) await nadie({ l: Array.from({ length: 40 }, (_, i) => ({ que: 'pagina', cual: `falsa-${p}-${i}` })) });
  const pags = (await hoyMide()).paginas;
  assert.ok(Object.keys(pags).length <= 61 && pags.otra > 0, String(Object.keys(pags).length));

  const m = await como('medias@x.test'), u = async () => (await D.doc(`usuarios/${m.uid}`).get()).data();
  await m.call('miSesion', { de: 'instagram' });
  assert.equal((await u()).origen, 'instagram');
  await m.call('miSesion', { de: 'google' });
  assert.deepEqual([(await u()).origen, (await u()).veces, (await u()).correoOk], ['instagram', 1, true], 'el origen no cambia y recargar no es volver');
  await D.doc(`usuarios/${m.uid}`).update({ ultima: Timestamp.fromMillis(Date.now() - 36e5) });
  await m.call('miSesion');
  assert.equal((await u()).veces, 2);

  const activos = async () => (await met.get()).data().activos || 0, soc = await como('activo@x.test');
  await soc.call('miSesion'); await soc.call('completarAlta', ficha('Activo Hoy')); await soc.refrescar();
  const habia = await activos(); await soc.call('miSesion'); await soc.call('miSesion');
  assert.equal(await activos(), habia + 1, 'cada socio cuenta una vez al día');
  await falla(m.call('recordar', { a: [{ tipo: 'cuenta', id: m.uid }] }), 'permission-denied');
  const toca = { a: [{ tipo: 'cuenta', id: m.uid }] };
  assert.deepEqual([(await admin.call('recordar', toca)).van, (await admin.call('recordar', toca)).van], [1, 0], 'como mucho uno al día');
  await D.doc(`usuarios/${m.uid}`).update({ creado: Timestamp.fromMillis(Date.now() - 20 * 36e5) });
  assert.equal((await admin.call('recordar', { accion: 'reloj', hora: 12 })).recordados, 0, 'a quien ya se lo recordó Alex no se le repite');

  const pide = await (await fetch(`http://127.0.0.1:5001/${P}/europe-southwest1/pedirAlta`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: ficha('Chat a Medias', { email: 'chatmedias@x.test' }) }) })).json();
  assert.ok(!pide.error, JSON.stringify(pide));
  const de = async () => (await D.collection('altas').where('email', '==', 'chatmedias@x.test').get()).docs, [antes] = await de();
  assert.equal((await admin.call('recordar', { a: [{ tipo: 'chat', id: antes.id }] })).van, 1);
  const [luego, ...mas] = await de();
  assert.ok(luego.id !== antes.id && !mas.length && luego.data().recordado, 'enlace nuevo y el de antes ya no vale');
});

test('puntos por ayudar: suman una vez, con tope al día, y con 100 se gana un cliente', async () => {
  const p = await como('ayuda-a@x.test'), q = await como('ayuda-b@x.test');
  for (const [s, n] of [[p, 'Ayuda Uno'], [q, 'Ayuda Dos']]) { await s.call('miSesion'); await s.call('completarAlta', ficha(n)); await s.refrescar(); }
  const saldo = async (s) => (await D.doc(`puntos/${s.uid}`).get()).data() || {};
  await p.call('proponer', { tipo: 'publicacion', datos: { id: 'puntosuno', categoria: 'presentaciones', texto: 'Hola, soy Uno, hago reformas en Palma.' } });
  await espera(async () => (await saldo(p)).saldo === 10, 'los 10 puntos de presentarse');
  const post = (await D.collection('foro').where('autor', '==', p.uid).get()).docs[0].id;
  await q.call('proponer', { tipo: 'comentario', datos: { post, texto: 'Bienvenido, yo también estoy por Palma.' } });
  await espera(async () => (await saldo(q)).saldo === 2, 'los 2 puntos de contestar');
  await q.call('proponer', { tipo: 'comentario', datos: { post, texto: 'Y si un día te hace falta un oficial, dímelo.' } });
  await p.call('proponer', { tipo: 'comentario', datos: { post, texto: 'Gracias, lo mismo te digo a ti.' } });
  await espera(async () => (await D.collection(`foro/${post}/comentarios`).get()).size >= 3, 'los tres comentarios');
  assert.equal((await saldo(q)).saldo, 2, 'dos veces en la misma publicación cuenta como una');
  assert.equal((await saldo(p)).saldo, 10, 'contestarse a uno mismo no suma');

  await falla(p.call('interesaSolicitud', { id: 'x' }), 'permission-denied');
  assert.equal((await p.call('verSolicitudes', {})).plan, 'gratis');
  await D.doc(`puntos/${q.uid}`).update({ saldo: 99 });
  const otra = (await D.collection('foro').add({ autor: p.uid, categoria: 'dudas', texto: 'Gracias de antemano: ¿qué mortero usáis?', fotos: [], creado: Timestamp.now(), likes: 0, comentarios: 0 })).id;
  await q.call('proponer', { tipo: 'comentario', datos: { post: otra, texto: 'Yo uso siempre el flexible para exterior.' } });
  await espera(async () => (await saldo(q)).turnos === 1, 'el cliente ganado');
  const s = await saldo(q);
  assert.deepEqual([s.saldo, s.pases], [1, 1]);
  assert.equal((await q.call('verSolicitudes', {})).plan, 'premium', 've los clientes como un Premium');
  // Se apunta, el club se lo da y con eso se acaba: para otro, otros 100 trofeos.
  const cliente = async (gana, apunta) => {
    const { id } = await p.call('nuevaSolicitud', { gremio: 'reformas', zona: 'Palma', descripcion: 'Baño: quitar bañera y poner plato de ducha.', nombre: 'Cliente Trofeo', email: 'trofeo@x.es', telefono: '600000009', aceptaPrivacidad: true });
    await admin.call('publicarSolicitud', { id });
    if (apunta) await gana.call('interesaSolicitud', { id });
    await admin.call('repartirSolicitud', { id, para: gana.uid });
    return id;
  };
  await cliente(q, false);
  assert.equal((await saldo(q)).pases, 1, 'si el club se lo pasa sin que se apunte, no se gasta');
  const suya = await cliente(q, true), ve = await q.call('verSolicitudes', {});
  assert.deepEqual([(await saldo(q)).pases, ve.plan], [0, 'gratis']);
  assert.equal(ve.lista.find((x) => x.id === suya).contacto.telefono, '600000009', 'el que le ha tocado lo sigue viendo');
  await falla(q.call('interesaSolicitud', { id: suya }), 'permission-denied');
  await D.doc(`puntos/${q.uid}`).update({ turnoHasta: Timestamp.fromMillis(Date.now() + 864e5) });
  assert.equal((await q.call('verSolicitudes', {})).plan, 'premium', 'quien se ganó 30 días antes los conserva');
  assert.equal((await q.call('exportarMisDatos', {})).puntos.saldo, 1);
  const suyo = (await D.collection(`foro/${otra}/comentarios`).where('autor', '==', q.uid).get()).docs[0];
  await suyo.ref.delete();
  await espera(async () => (await saldo(q)).saldo === 0, 'borrar la respuesta quita los puntos');
  // El ranking que ven todos lleva lo mismo que la cuenta de cada uno.
  const { l } = (await D.doc('ranking/club').get()).data(), yo = await saldo(q);
  assert.deepEqual([l[q.uid].t, l[q.uid].n, l[q.uid].k], [yo.total, yo.mes.n, yo.hoy.n]); assert.ok(l[p.uid].t >= 10);
});

test('el Asistente de Alex contesta en la comunidad a los minutos, si Alex no lo ha hecho ni lo ha quitado', async () => {
  const p = await como('foro-ia@x.test');
  await p.call('miSesion'); await p.call('completarAlta', ficha('Foro Ia')); await p.refrescar();
  const publica = async (texto, autor = p.uid, categoria = 'obras') => (await D.collection('foro').add({ autor, categoria, texto, fotos: [], creado: Timestamp.now(), likes: 0, comentarios: 0 })).id;
  const hilo = async (id) => (await D.collection(`foro/${id}/comentarios`).orderBy('creado').get()).docs.map((d) => d.data());
  const reloj = (minutos) => admin.call('respuestaForo', { accion: 'reloj', minutos });
  const lista = (id) => espera(async () => (await D.doc(`respuestas/${id}`).get()).exists, `la respuesta de ${id}`);

  const a = await publica('Acabo de terminar un baño antiguo en Sóller.');
  await lista(a);
  const r = (await D.doc(`respuestas/${a}`).get()).data(), falta = r.sale.toMillis() - Date.now();
  assert.ok(falta > 100e3 && falta < 5 * 60e3, 'sale entre 2 y 5 minutos después');
  await reloj(0);
  assert.equal((await hilo(a)).length, 0, 'antes de su hora no sale');
  await reloj(6);
  const [c] = await hilo(a);
  assert.deepEqual([c.autor, c.ia], ['asistente', true], 'firma como el asistente y marcada como IA');

  await D.collection(`foro/${a}/comentarios`).add({ autor: p.uid, post: a, texto: 'La bajante, estaba podrida.', creado: Timestamp.now() });
  await espera(async () => (await D.collection('respuestas').where('post', '==', a).get()).size === 2, 'sigue la conversación');
  await reloj(6);
  assert.equal((await hilo(a)).length, 3);
  await D.collection(`foro/${a}/comentarios`).add({ autor: p.uid, post: a, texto: 'Vale, gracias.', creado: Timestamp.now() });

  const b = await publica('Otro baño, este en Inca.'); await lista(b);
  await D.collection(`foro/${b}/comentarios`).add({ autor: admin.uid, post: b, texto: 'Muy buen trabajo.', creado: Timestamp.now() });
  await reloj(6);
  assert.deepEqual([(await hilo(b)).length, (await D.doc(`respuestas/${b}`).get()).data().estado], [1, 'contesto-alex'], 'si Alex contesta, el asistente se calla');

  const d = await publica('Y este en Manacor.'); await lista(d);
  await falla(p.call('respuestaForo', { id: d, accion: 'cancelar' }), 'permission-denied');
  await admin.call('respuestaForo', { id: d, accion: 'cancelar' });
  await falla(admin.call('respuestaForo', { id: d, accion: 'cancelar' }), 'failed-precondition');
  await reloj(6);
  assert.equal((await hilo(d)).length, 0, 'lo que Alex quita no sale');

  const e = await publica('Uno más en Petra.'); await lista(e);
  assert.equal((await admin.call('respuestaForo', { id: e, accion: 'ya' })).queda, 'salio');
  const [mal, suya, aviso] = [await publica('precio trampa'), await publica('Lo mío', admin.uid), await publica('Aviso', p.uid, 'avisos')];
  await D.doc('club/asistente').set({ solo: { foro: false } }, { merge: true });
  const off = await publica('Con el asistente apagado.');
  await new Promise((z) => setTimeout(z, 4000));
  for (const x of [mal, suya, aviso, off]) assert.equal((await D.doc(`respuestas/${x}`).get()).exists, false, 'ni con precios, ni a Alex, ni a los avisos, ni apagado');
  assert.equal((await D.collection('respuestas').where('post', '==', a).get()).size, 2, 'a un «gracias» no se contesta');
  await D.doc('club/asistente').set({ solo: { foro: true } }, { merge: true });
});
