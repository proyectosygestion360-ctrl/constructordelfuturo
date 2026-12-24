// Pasar un trabajo: lo manda un socio, y Alex decide quién lo hace.
//
//   1. El socio cuenta el trabajo y qué porcentaje pide. Le llega a Alex, no se publica.
//   2. Alex mira ese porcentaje, pone lo que se lleva el club por poner en contacto y elige a quién se lo da.
//      Si no lo tiene claro, primero pregunta a los socios quién lo quiere, y elige después.
//   3. El trabajo pasa a esa empresa, se abre la conversación de los tres y las dos partes saben los porcentajes.
//
// Los dos porcentajes van sobre lo que vale el trabajo, sin IVA, y los paga quien lo hace. El del club es aparte del que pide el socio.
// Hoy elige siempre Alex. El día que lo haga su asistente, solo tiene que llamar a `entregar` con el mismo trato.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { db, admin, conCorreo, ahora, texto, auditar, correosDe } from './base.js';
import { WEB_URL, enviar, plantilla, esc } from './correo.js';
import { anularSiEstaAMedias } from './contratos.js';
import { alex, juntar, nombreDe } from './conversaciones.js';

export const TOPE = 30;
const pct = (v, quien) => {
  const n = Math.round(Number(v) * 100) / 100;
  if (v === '' || v === null || v === undefined || !Number.isFinite(n) || n < 0 || n > TOPE) throw new HttpsError('invalid-argument', `Pon el porcentaje ${quien}, de 0 a ${TOPE}. Si no se lleva nada, pon 0.`);
  return n;
};
/** Lo que decide Alex: el porcentaje del socio (solo si lo pasa con comisión), el del club y, si ya lo sabe, a quién se lo da. */
export const leerTrato = (d, modalidad) => ({
  porcentaje: modalidad === 'comision' ? pct(d?.porcentaje, 'de quien pasa el trabajo') : null,
  porcentajeClub: pct(d?.club, 'del club'),
  ...(d?.para ? { para: texto(d.para, 'socio', { max: 128 }).replace(/[^\w-]/g, '') } : {}),
});
/** «Ana se lleva el 10 % y el club, el 3 %.» */
export const enLetra = (t, autor) => {
  const n = (x) => `${String(x).replace('.', ',')} %`;
  const l = [t.porcentaje ? `${autor} se lleva el ${n(t.porcentaje)}` : '', t.porcentajeClub ? `${t.porcentaje ? 'y el club, el' : 'El club se lleva el'} ${n(t.porcentajeClub)}` : ''].filter(Boolean);
  return l.length ? `${l.join(' ')} de lo que vale el trabajo, sin IVA. Lo paga quien hace el trabajo.` : 'Nadie se lleva comisión por este trabajo.';
};

/** Antes de tocar nada: ¿esa empresa puede cogerlo? */
export async function puedeHacerlo(para, autor) {
  if (para === autor) throw new HttpsError('failed-precondition', 'Ese trabajo lo pasa esa misma empresa. Elige a otra.');
  if ((await db.doc(`socios/${para || '-'}`).get()).data()?.estado !== 'activo') throw new HttpsError('failed-precondition', 'Ese socio ya no está en el club. Elige a otro.');
}

/** Alex le da el trabajo a una empresa, o se lo cambia por otra. Con el contrato firmado por los dos ya no se puede. */
export async function entregar(id, { para, porcentaje, porcentajeClub }, por) {
  const ref = db.doc(`trabajos/${id}`);
  const t = await db.runTransaction(async (tx) => {
    const x = (await tx.get(ref)).data();
    if (!x) throw new HttpsError('not-found', 'Ese trabajo ya no está.');
    if (!['abierto', 'asignado'].includes(x.estado)) throw new HttpsError('failed-precondition', 'Este trabajo ya está terminado.');
    if (x.estado === 'asignado' && (await tx.get(db.doc(`contratos/t_${id}`))).data()?.estado === 'firmado') throw new HttpsError('failed-precondition', 'Los dos ya han firmado el contrato. No se puede cambiar.');
    tx.update(ref, { estado: 'asignado', asignadoA: para, asignadoEn: ahora(), asignadoPor: por, porcentaje, porcentajeClub, contrato: FieldValue.delete() });
    return x;
  });
  const antes = t.estado === 'asignado' ? t.asignadoA : '', mismo = antes === para;
  if (antes) await anularSiEstaAMedias(`t_${id}`); // se había escrito para otra empresa o con otros porcentajes
  const [jefe, autor, nombre] = await Promise.all([alex(), nombreDe(t.autor), nombreDe(para)]);
  const trato = enLetra({ porcentaje, porcentajeClub }, autor), enlace = `${WEB_URL.value()}/#trabajo-${id}`;
  await juntar(t.autor, para, mismo ? `Alex ha cambiado los porcentajes de «${t.titulo}». ${trato}` : `Alex ha elegido a ${nombre} para «${t.titulo}». ${trato} Habladlo aquí y haced el contrato en «Mis obras».`, t.titulo, 'club');

  const datos = [t.zona, t.importe, t.fecha && `Empieza: ${t.fecha}`].filter(Boolean).map(esc).join(' · ');
  const cartas = [
    [para, mismo ? `Cambian los porcentajes: ${t.titulo}` : `Tienes un trabajo: ${t.titulo}`, mismo ? 'Cambian los porcentajes' : 'Alex te ha elegido para este trabajo', [`<b>${esc(t.titulo)}</b>${datos ? `<br>${datos}` : ''}`, `Te lo pasa <b>${esc(autor)}</b>. ${esc(trato)}`, 'Habla con él en la plataforma y cerrad los detalles. Si no puedes hacerlo, díselo a Alex cuanto antes.'], 'Ver el trabajo'],
    [t.autor, mismo ? `Cambian los porcentajes: ${t.titulo}` : `Ya hay quien haga tu trabajo: ${t.titulo}`, mismo ? 'Cambian los porcentajes' : `Lo hace ${esc(nombre)}`, [`Alex ha elegido a <b>${esc(nombre)}</b> para <b>${esc(t.titulo)}</b>.`, esc(trato), 'Ya podéis hablar en la plataforma. Lo siguiente es preparar el contrato.'], 'Ver el trabajo'],
    ...(antes && !mismo ? [[antes, `Este trabajo pasa a otra empresa: ${t.titulo}`, 'Este trabajo pasa a otra empresa', [`Alex le ha dado <b>${esc(t.titulo)}</b> a otro socio, así que ya no tienes que hacerlo.`, 'Si quieres saber por qué, contesta a este correo o escríbele en Mensajes.'], 'Ver los trabajos']] : []),
  ].filter(([u]) => u && u !== jefe);
  await Promise.all(cartas.map(async ([u, asunto, titulo, parrafos, boton]) => {
    const [a] = await correosDe([u]);
    if (a) await enviar({ a, asunto, html: plantilla({ titulo, parrafos, boton: { texto: boton, url: u === antes && !mismo ? `${WEB_URL.value()}/#trabajos` : enlace } }) });
  }));

  // Los demás que lo habían pedido y aún esperaban: ya no hace falta que Alex les conteste uno a uno.
  const esperan = (await db.collection('aprobaciones').where('estado', '==', 'pendiente').get()).docs.filter((d) => d.data().tipo === 'oferta' && d.data().datos?.trabajo === id);
  await Promise.all(esperan.map(async (d) => {
    const suyo = d.data().autor === para;
    await d.ref.update({ estado: suyo ? 'aprobada' : 'rechazada', por, decidida: ahora(), caduca: Timestamp.fromMillis(Date.now() + 90 * 864e5), ...(suyo ? { hecho: id } : { motivo: 'Esta vez lo hace otro socio.' }) });
    const [a] = suyo ? [] : await correosDe([d.data().autor]);
    if (a) await enviar({ a, asunto: `Esta vez lo hace otro socio: ${t.titulo}`, html: plantilla({ titulo: 'Esta vez lo hace otro socio', parrafos: [`Pediste <b>${esc(t.titulo)}</b> y Alex se lo ha dado a otra empresa.`, 'Gracias por ofrecerte. Mira los demás trabajos por si te encaja otro.'], boton: { texto: 'Ver los trabajos', url: `${WEB_URL.value()}/#trabajos` } }) });
  }));
  await auditar(por, 'trabajo-delegado', { id, para, titulo: t.titulo, porcentaje, porcentajeClub, ...(antes ? { antes } : {}) });
  return { id, nombre, cambio: !!antes };
}

/** Desde un trabajo que ya está en Trabajos: Alex elige quién lo hace, lo cambia por otro o corrige los porcentajes. */
export const delegarTrabajo = onCall(conCorreo, async (req) => {
  const a = admin(req);
  const id = texto(req.data?.id, 'trabajo', { max: 64 }).replace(/[^\w-]/g, '') || '-';
  const t = (await db.doc(`trabajos/${id}`).get()).data();
  if (!t) throw new HttpsError('not-found', 'Ese trabajo ya no está.');
  const trato = leerTrato(req.data?.trato, t.modalidad);
  if (!trato.para) throw new HttpsError('invalid-argument', 'Elige a quién se lo pasas.');
  await puedeHacerlo(trato.para, t.autor);
  return { ok: true, ...(await entregar(id, trato, a.uid)) };
});
