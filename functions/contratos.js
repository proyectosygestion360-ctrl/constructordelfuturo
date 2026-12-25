// Contratos del club: entre dos socios (al pasarse una obra) y entre una empresa y su cliente.
//
// Parte A es siempre quien lo prepara (quien pasa o encarga la obra, o la empresa del cliente) y B, quien lo recibe.
// Camino: propuesto → (cambios → propuesto) → aceptado (firma B) → firmado (firma A) → terminado.
// Al firmar B, el texto queda cerrado con su huella. Si A lo toca después, la firma de B se anula y hay que volver a firmar.
// El cliente no tiene cuenta: entra con un enlace secreto que solo le llega a su correo.
import { suma } from './puntos.js';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions';
import { Timestamp } from 'firebase-admin/firestore';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { db, conCorreo, ahora, verificada, staff, texto, opcional, deLista, auditar, correosDe } from './base.js';
import { WEB_URL, enviar, plantilla, esc } from './correo.js';
import { textoContrato, huella, nif, repartir } from './contrato-texto.js';
import { pdfContrato, nombrePdf } from './contrato-pdf.js';

/** Se borran solos: a los 12 meses si no se firman, y a los 6 años si se firman (lo que pide el Código de Comercio). */
const dentroDe = (dias) => Timestamp.fromMillis(Date.now() + dias * 864e5);
const SIN_FIRMAR = 365, FIRMADO = 6 * 365 + 2;
const resumen = (v) => createHash('sha256').update(v).digest('hex');
const sinPermiso = () => new HttpsError('permission-denied', 'Este contrato no es tuyo.');
const pruebas = (ref) => ref.collection('privado').doc('pruebas');
/** El contrato en PDF para adjuntar. Si no se pudiera hacer, el correo sale igual y se puede descargar desde la web. */
const enPdf = async (c) => {
  try { return [{ nombre: nombrePdf(c), datos: await pdfContrato(c) }]; } catch (err) { logger.error('No se pudo hacer el PDF', err); return []; }
};
const enlaceSocio = (id) => `${WEB_URL.value()}/#contrato-${id}`;

function numero(v, campo, min, max) {
  const n = Math.round(Number(v) * 100) / 100;
  if (!Number.isFinite(n) || n < min || n > max) throw new HttpsError('invalid-argument', `Revisa «${campo}»: tiene que estar entre ${min.toLocaleString('es-ES')} y ${max.toLocaleString('es-ES')}.`);
  return n;
}
function persona(d) {
  const n = nif(d?.nif);
  if (!n) throw new HttpsError('invalid-argument', 'Ese NIF no es correcto. Revisa los números y la letra.');
  return { nombre: texto(d.nombre, 'nombre o razón social', { min: 2, max: 120 }), nif: n, domicilio: texto(d.domicilio, 'domicilio', { min: 8, max: 200 }), firmante: texto(d.firmante, 'quién firma', { min: 5, max: 80 }) };
}
function dia(v, campo) {
  const s = texto(v, campo, { max: 10 });
  const f = new Date(`${s}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(+f) || f.toISOString().slice(0, 10) !== s) throw new HttpsError('invalid-argument', `Revisa «${campo}».`);
  if (+f < Date.now() - 2 * 864e5 || +f > Date.now() + 3 * 366 * 864e5) throw new HttpsError('invalid-argument', `La fecha de «${campo}» no puede ser pasada ni quedar a más de 3 años.`);
  return s;
}
function condiciones(modelo, d = {}) {
  const t = {
    objeto: texto(d.objeto, 'qué se va a hacer', { min: 15, max: 4000 }),
    lugar: texto(d.lugar, 'dónde es la obra', { min: 4, max: 200 }),
    inicio: dia(d.inicio, 'cuándo empieza'),
    importe: numero(d.importe, 'precio', 1, 20000000),
    extra: opcional(d.extra, 2000),
  };
  if (modelo === 'cesion') return { ...t, comision: numero(d.comision, 'comisión', 0, 30), cuando: deLista(d.cuando, ['cobro', 'final', 'inicio'], 'cuándo se paga la comisión') };
  const pagos = (Array.isArray(d.pagos) ? d.pagos : []).slice(0, 8).map((p) => ({ concepto: texto(p?.concepto, 'cuándo se paga', { min: 3, max: 80 }), pct: numero(p?.pct, 'porcentaje del pago', 1, 100) }));
  if (!pagos.length || Math.abs(pagos.reduce((n, p) => n + p.pct, 0) - 100) > 0.001) throw new HttpsError('invalid-argument', 'Los pagos tienen que sumar el 100 %.');
  return { ...t, plazo: texto(d.plazo, 'cuánto dura', { min: 3, max: 60 }), materiales: deLista(d.materiales, ['incluidos', 'aparte'], 'materiales'), garantia: Math.round(numero(d.garantia, 'meses de garantía', 1, 120)), pagos };
}

/** Busca la obra de la que sale el contrato y comprueba que quien lo prepara es quien toca. */
async function obraDe(origen, id, uid) {
  if (origen === 'trabajo') {
    const ref = db.doc(`trabajos/${id}`);
    const d = (await ref.get()).data();
    if (!d || d.autor !== uid) throw new HttpsError('permission-denied', 'El contrato lo prepara quien publicó la obra.');
    if (d.estado !== 'asignado') throw new HttpsError('failed-precondition', 'El club aún no ha elegido quién la hace.');
    const b = (await db.doc(`socios/${d.asignadoA}`).get()).data();
    const [email] = await correosDe([d.asignadoA]);
    return { ref, cid: `t_${id}`, modelo: d.modalidad === 'comision' ? 'cesion' : 'subcontrata', b: { uid: d.asignadoA, nombre: b?.nombre || 'Socio del club', email: email || '' }, titulo: d.titulo, trato: d.porcentajeClub == null ? null : { club: d.porcentajeClub, comision: d.porcentaje } };
  }
  const ref = db.doc(`solicitudes/${id}`);
  const d = (await ref.get()).data();
  if (!d || !(d.tomadaPor || []).includes(uid)) throw new HttpsError('permission-denied', 'Este cliente no es tuyo.');
  const c = (await ref.collection('privado').doc('contacto').get()).data();
  return { ref, cid: `c_${id}_${uid}`, modelo: 'cliente', b: { uid: null, nombre: c.nombre, email: c.email }, titulo: `Obra en ${d.obra.zona}` };
}

/** Quien lo prepara escribe las condiciones y se lo manda a la otra parte. Sirve también para corregirlo. */
export const proponerContrato = onCall(conCorreo, async (req) => {
  const s = verificada(req);
  const origen = deLista(req.data?.origen, ['trabajo', 'cliente'], 'origen');
  const o = await obraDe(origen, texto(req.data?.id, 'obra', { max: 64 }), s.uid);
  const a = { uid: s.uid, email: s.token.email, ...persona(req.data?.yo) };
  // Los porcentajes los pone Alex al elegir quién hace la obra: en el contrato no se tocan.
  const terminos = { ...condiciones(o.modelo, { ...req.data?.terminos, ...(o.trato && o.modelo === 'cesion' ? { comision: o.trato.comision } : {}) }), ...(o.trato?.club ? { club: o.trato.club } : {}) };
  const cuerpo = textoContrato({ modelo: o.modelo, a, b: o.b, terminos });
  const ref = db.doc(`contratos/${o.cid}`);
  const llave = o.b.uid ? null : randomBytes(32).toString('base64url');
  const version = await db.runTransaction(async (tx) => {
    const viejo = (await tx.get(ref)).data();
    if (viejo && ['firmado', 'terminado'].includes(viejo.estado)) throw new HttpsError('failed-precondition', 'Este contrato ya está firmado por los dos. No se puede cambiar.');
    const v = (viejo?.version || 0) + 1;
    tx.set(ref, {
      origen, ref: o.ref.id, modelo: o.modelo, titulo: o.titulo, uids: [s.uid, o.b.uid].filter(Boolean), a, b: o.b, terminos,
      texto: cuerpo, huella: huella(cuerpo), version: v, estado: 'propuesto', firmas: {}, comentario: '',
      pagos: repartir(terminos.importe, terminos.pagos || []).map((p) => ({ ...p, pagado: null })), creado: viejo?.creado || ahora(), actualizado: ahora(), caduca: dentroDe(SIN_FIRMAR),
    });
    tx.set(pruebas(ref), { llave: llave ? resumen(llave) : null, caduca: dentroDe(SIN_FIRMAR) });
    tx.update(o.ref, { contrato: { id: o.cid, estado: 'propuesto' } });
    tx.set(db.doc(`usuarios/${s.uid}`), { fiscal: { nombre: a.nombre, nif: a.nif, domicilio: a.domicilio, firmante: a.firmante } }, { merge: true });
    return v;
  });
  const enlace = llave ? `${WEB_URL.value()}/contrato/#${o.cid}.${llave}` : enlaceSocio(o.cid);
  await enviar({ urgente: true,
    a: o.b.email,
    adjuntos: await enPdf({ modelo: o.modelo, titulo: o.titulo, a, b: o.b, texto: cuerpo, firmas: {} }),
    asunto: version > 1 ? `${a.nombre} ha corregido el contrato` : `${a.nombre} te manda el contrato de la obra`,
    html: plantilla({
      titulo: version > 1 ? 'El contrato, corregido' : 'Tu contrato está listo',
      parrafos: [`<b>${esc(a.nombre)}</b> ha escrito lo que habéis hablado: qué se hace, cuánto cuesta, cuándo se paga y cuándo se termina.`,
        'Léelo con calma. Lo tienes también en PDF en este correo. Si está bien, lo firmas desde el botón. Si algo no cuadra, pide el cambio y te lo corrigen.'],
      boton: { texto: 'Leer el contrato', url: enlace },
      ...(llave ? { nota: 'Este enlace es solo tuyo: sirve para firmar en tu nombre. No se lo pases a nadie.' } : {}),
    }),
  });
  await auditar(s.uid, 'contrato-propuesto', { id: o.cid, version });
  return { ok: true, id: o.cid, ...(llave && process.env.FUNCTIONS_EMULATOR === 'true' ? { llave } : {}) };
});

/** Carga el contrato y dice qué parte es quien llama. El cliente demuestra quién es con la llave de su correo. */
async function parte(req) {
  const id = texto(req.data?.id, 'contrato', { max: 200 });
  if (id.includes('/')) throw sinPermiso();
  const ref = db.doc(`contratos/${id}`);
  const llave = req.data?.llave;
  if (llave) {
    const [d, p] = await Promise.all([ref.get(), pruebas(ref).get()]);
    const buena = Buffer.from(p.data()?.llave || '', 'hex');
    const suya = Buffer.from(resumen(String(llave).slice(0, 100)), 'hex');
    if (!d.exists || buena.length !== suya.length || !timingSafeEqual(buena, suya)) throw new HttpsError('permission-denied', 'Este enlace ya no sirve. Usa el del último correo que te hemos mandado.');
    return { ref, c: d.data(), soy: 'b', quien: 'cliente' };
  }
  const s = verificada(req);
  const c = (await ref.get()).data();
  if (!c || !c.uids.includes(s.uid)) throw sinPermiso();
  return { ref, c, soy: c.a.uid === s.uid ? 'a' : 'b', quien: s.uid };
}
const iso = (t) => (t?.toDate ? t.toDate().toISOString() : t || null);
const paraVer = (c) => ({
  titulo: c.titulo, modelo: c.modelo, estado: c.estado, version: c.version, huella: c.huella, texto: c.texto, comentario: c.comentario,
  a: { nombre: c.a.nombre }, b: { nombre: c.b.nombre }, firmas: Object.fromEntries(Object.entries(c.firmas).map(([k, f]) => [k, { ...f, en: iso(f.en) }])),
  pagos: c.pagos.map((p) => ({ ...p, pagado: iso(p.pagado) })),
});

/** Lo que ve el cliente al abrir su enlace, sin cuenta. */
export const verContrato = onCall(async (req) => paraVer((await parte(req)).c));

/** El contrato en PDF, para descargar. Lo piden las dos partes (el cliente, con su enlace) y el equipo del club. */
export const descargarContrato = onCall(async (req) => {
  const c = !req.data?.llave && ['admin', 'moderador'].includes(req.auth?.token.rol)
    ? (staff(req), (await db.doc(`contratos/${texto(req.data?.id, 'contrato', { max: 200 }).replaceAll('/', '')}`).get()).data())
    : (await parte(req)).c;
  if (!c) throw new HttpsError('not-found', 'Ese contrato no existe.');
  return { nombre: nombrePdf(c), pdf: (await pdfContrato(c)).toString('base64') };
});

const prueba = (req) => ({ ip: req.rawRequest?.ip || '', navegador: String(req.rawRequest?.headers?.['user-agent'] || '').slice(0, 200), en: Timestamp.now() });
async function marcarObra(tx, c, id, estado) {
  tx.update(db.doc(`${c.origen === 'trabajo' ? 'trabajos' : 'solicitudes'}/${c.ref}`), { contrato: { id, estado } });
}
/** Comprueba dentro de la transacción que nadie lo ha cambiado mientras se leía. */
async function vigente(tx, ref, version, estados) {
  const c = (await tx.get(ref)).data();
  if (!estados.includes(c.estado)) throw new HttpsError('failed-precondition', 'Este contrato ya ha cambiado de estado. Vuelve a abrirlo.');
  if (c.version !== version) throw new HttpsError('aborted', 'Han corregido el contrato mientras lo leías. Ábrelo otra vez y léelo entero.');
  return c;
}

/** La otra parte lo firma con sus datos, o pide un cambio. */
export const responderContrato = onCall(conCorreo, async (req) => {
  const { ref, c, soy, quien } = await parte(req);
  if (soy !== 'b') throw sinPermiso();
  const accion = deLista(req.data?.accion, ['firmar', 'cambios'], 'respuesta');
  const version = Number(req.data?.version);
  if (accion === 'cambios') {
    const comentario = texto(req.data?.comentario, 'qué hay que cambiar', { min: 5, max: 1500 });
    await db.runTransaction(async (tx) => {
      await vigente(tx, ref, version, ['propuesto']);
      tx.update(ref, { estado: 'cambios', comentario, actualizado: ahora() });
      await marcarObra(tx, c, ref.id, 'cambios');
    });
    await enviar({ urgente: true, a: c.a.email, asunto: `${c.b.nombre} pide un cambio en el contrato`, html: plantilla({ titulo: 'Te piden un cambio', parrafos: [`«${esc(comentario)}»`, 'Corrígelo y se lo mandas otra vez.'], boton: { texto: 'Corregir el contrato', url: enlaceSocio(ref.id) } }) });
    await auditar(quien, 'contrato-cambios', { id: ref.id });
    return { ok: true, estado: 'cambios' };
  }
  if (req.data?.acepto !== true) throw new HttpsError('failed-precondition', 'Marca que lo has leído y estás de acuerdo.');
  const yo = persona(req.data?.yo);
  const antes14 = c.modelo === 'cliente' && req.data?.antes14 === true;
  const r = await db.runTransaction(async (tx) => {
    const v = await vigente(tx, ref, version, ['propuesto']);
    if (yo.nif === v.a.nif) throw new HttpsError('invalid-argument', 'Ese NIF es el de la otra parte. Pon el tuyo.');
    const b = { ...v.b, ...yo };
    const cuerpo = textoContrato({ modelo: v.modelo, a: v.a, b, terminos: v.terminos, antes14 });
    const h = huella(cuerpo);
    tx.update(ref, { b, antes14, texto: cuerpo, huella: h, estado: 'aceptado', comentario: '', 'firmas.b': { nombre: yo.firmante, nif: yo.nif, en: Timestamp.now(), huella: h }, actualizado: ahora() });
    tx.set(pruebas(ref), { b: prueba(req) }, { merge: true });
    if (v.b.uid) tx.set(db.doc(`usuarios/${v.b.uid}`), { fiscal: yo }, { merge: true });
    await marcarObra(tx, v, ref.id, 'aceptado');
    return { nombre: b.nombre, huella: h };
  });
  await enviar({ urgente: true, a: c.a.email, asunto: `${r.nombre} ha firmado. Faltas tú`, html: plantilla({ titulo: 'Falta tu firma', parrafos: [`<b>${esc(r.nombre)}</b> ha firmado el contrato. Míralo una última vez y firma tú. Hasta entonces no está cerrado.`], boton: { texto: 'Firmar el contrato', url: enlaceSocio(ref.id) } }) });
  await auditar(quien, 'contrato-firma-b', { id: ref.id, huella: r.huella });
  return { ok: true, estado: 'aceptado' };
});

/** La firma de quien lo preparó cierra el contrato. Los dos reciben la copia entera por correo. */
export const firmarContrato = onCall(conCorreo, async (req) => {
  const { ref, soy, quien } = await parte(req);
  if (soy !== 'a') throw sinPermiso();
  if (req.data?.acepto !== true) throw new HttpsError('failed-precondition', 'Marca que lo has leído y estás de acuerdo.');
  const c = await db.runTransaction(async (tx) => {
    const v = await vigente(tx, ref, Number(req.data?.version), ['aceptado']);
    if (req.data?.huella !== v.huella || huella(v.texto) !== v.huella) throw new HttpsError('aborted', 'El texto ha cambiado. Ábrelo otra vez y léelo entero.');
    const firma = { nombre: v.a.firmante, nif: v.a.nif, en: Timestamp.now(), huella: v.huella };
    tx.update(ref, { estado: 'firmado', 'firmas.a': firma, firmadoEn: firma.en, actualizado: ahora(), caduca: dentroDe(FIRMADO) });
    tx.set(pruebas(ref), { a: prueba(req), caduca: dentroDe(FIRMADO) }, { merge: true });
    await marcarObra(tx, v, ref.id, 'firmado');
    return { ...v, firmas: { ...v.firmas, a: firma } };
  });
  const adjuntos = await enPdf(c);
  const copia = (otro, url) => plantilla({
    titulo: 'Contrato firmado',
    parrafos: [`Tu contrato con <b>${esc(otro)}</b> ya está firmado por los dos.`,
      adjuntos.length ? 'Lo tienes en <b>PDF</b> en este correo, con las dos firmas, el día y la hora. Guárdalo: es tu copia.' : 'Entra para descargarlo en PDF y guardar tu copia.',
      'Ya se puede empezar. Si hay que cambiar algo durante la obra, ponedlo por escrito antes de hacerlo.'],
    ...(url ? { boton: { texto: 'Ver el contrato', url } } : {}),
    nota: `Huella del texto: ${c.huella}`,
  });
  await Promise.all([[c.a, c.b, enlaceSocio(ref.id)], [c.b, c.a, c.b.uid ? enlaceSocio(ref.id) : '']]
    .map(([a, otro, url]) => enviar({ urgente: true, a: a.email, asunto: `Contrato firmado: ${c.titulo}`, html: copia(otro.nombre, url), responderA: otro.email, adjuntos })));
  await auditar(quien, 'contrato-firmado', { id: ref.id, huella: c.huella });
  // Un trabajo entre socios con el contrato firmado: puntos para quien lo pasó.
  if (ref.id.startsWith('t_')) { const t = (await db.doc(`trabajos/${ref.id.slice(2)}`).get()).data(); if (t?.autor) await suma(t.autor, 'acuerdo', ref.id.slice(2)); }
  return { ok: true, estado: 'firmado' };
});

/** Después de firmar: quien cobra apunta cada pago, y la empresa da por terminada la obra de un cliente. */
export const avanzarContrato = onCall(async (req) => {
  const { ref, c, soy, quien } = await parte(req);
  const accion = deLista(req.data?.accion, ['pagado', 'terminado'], 'acción');
  if (accion === 'pagado') {
    if (soy !== (c.modelo === 'subcontrata' ? 'b' : 'a')) throw new HttpsError('permission-denied', 'El pago lo apunta quien lo cobra.');
    const i = Number(req.data?.i);
    await db.runTransaction(async (tx) => {
      const v = (await tx.get(ref)).data();
      if (!['firmado', 'terminado'].includes(v.estado)) throw new HttpsError('failed-precondition', 'Primero tenéis que firmar los dos.');
      if (!v.pagos[i]) throw new HttpsError('invalid-argument', 'Ese pago no existe.');
      tx.update(ref, { pagos: v.pagos.map((p, k) => (k === i ? { ...p, pagado: p.pagado ? null : Timestamp.now() } : p)), actualizado: ahora() });
    });
    return { ok: true };
  }
  if (c.origen !== 'cliente' || soy !== 'a') throw new HttpsError('permission-denied', 'Las obras entre socios se cierran desde Trabajos.');
  await db.runTransaction(async (tx) => {
    const v = (await tx.get(ref)).data();
    if (v.estado !== 'firmado') throw new HttpsError('failed-precondition', 'Solo se termina una obra con el contrato firmado.');
    tx.update(ref, { estado: 'terminado', terminadoEn: ahora(), actualizado: ahora() });
    await marcarObra(tx, v, ref.id, 'terminado');
  });
  await auditar(quien, 'contrato-terminado', { id: ref.id });
  return { ok: true };
});

/** Para cerrar y valorar una obra que se pasa un socio, el contrato tiene que estar firmado. */
export async function contratoDeTrabajo(id, d) {
  if (d.tipo === 'personal') return null; // buscar gente para una cuadrilla no siempre lleva este contrato
  const ref = db.doc(`contratos/t_${id}`);
  const c = (await ref.get()).data();
  if (c?.estado !== 'firmado') throw new HttpsError('failed-precondition', 'Antes de cerrar la obra tenéis que firmar el contrato los dos.');
  return ref;
}

/** Si el club cambia la empresa de un cliente, el contrato a medias de la anterior deja de valer. El firmado no se toca. */
export async function anularContrato(solicitud, uids) {
  await Promise.all(uids.map((uid) => anularSiEstaAMedias(`c_${solicitud}_${uid}`)));
}
/** El contrato a medias deja de valer; el firmado por los dos no se toca. */
export async function anularSiEstaAMedias(id) {
  const ref = db.doc(`contratos/${id}`), c = (await ref.get()).data();
  if (!c || !['propuesto', 'cambios', 'aceptado'].includes(c.estado)) return;
  await ref.update({ estado: 'anulado', actualizado: ahora() });
  await pruebas(ref).set({ llave: null }, { merge: true });
}
export const contratosDe = (uid) => db.collection('contratos').where('uids', 'array-contains', uid).get();
