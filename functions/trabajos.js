// Pasar un trabajo: lo manda un socio, y Alex decide quién lo hace.
//
//   1. El socio cuenta el trabajo y qué porcentaje pide. Le llega a Alex, no se publica.
//   2. Alex lo negocia con ese socio: cuánto se lleva él y cuánto el club por poner en contacto. Se lo propone aquí y
//      el socio dice que sí o pide otra cosa. Si lo han hablado por teléfono, Alex lo dice y sigue.
//   3. Con eso cerrado, se lo da a una empresa o lo sube a la comunidad para ver quién lo quiere, y elige después.
//   4. El trabajo pasa a esa empresa, se abre la conversación de los tres y las dos partes saben los porcentajes.
//
// Los dos porcentajes van sobre lo que vale el trabajo, sin IVA, y los paga quien lo hace. El del club es aparte del que pide el socio.
// Hoy elige siempre Alex. El día que lo haga su asistente, solo tiene que llamar a `entregar` con el mismo trato.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { db, admin, admins, verificada, conCorreo, ahora, texto, opcional, deLista, auditar, correosDe } from './base.js';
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

const pc = (x) => `${String(x).replace('.', ',')} %`;
const partes = (t, suyo) => [t.porcentaje === null ? '' : `${pc(t.porcentaje)} para ${suyo}`, t.porcentajeClub == null ? '' : `${pc(t.porcentajeClub)} para el club`].filter(Boolean).join(' y ');
const mismos = (a, b) => !!a && a.porcentaje === b.porcentaje && a.porcentajeClub === b.porcentajeClub;

/** ¿Está hablado? Vale si el socio ha dicho que sí a esos números, si son los que pidió y el club no se lleva nada, o si Alex dice que ya lo han hablado. */
export function comoSeAcordo(peticion, trato, hablado) {
  if (peticion.pacto?.turno === 'hecho' && mismos(peticion.pacto, trato)) return 'plataforma';
  if ((peticion.datos.porcentaje ?? null) === trato.porcentaje && !trato.porcentajeClub) return 'igual';
  if (hablado === true) return 'hablado';
  throw new HttpsError('failed-precondition', `${peticion.autorNombre} aún no ha dicho que sí a estos porcentajes. Propónselo, o dime que ya lo habéis hablado.`);
}

/**
 * Negociar los porcentajes antes de dar el trabajo a nadie. Alex propone; el socio acepta o pide otra cosa. Cada paso queda
 * también escrito en su conversación. `turno`: a quién le toca contestar ('socio' o 'alex'), o 'hecho' si ya están de acuerdo.
 */
export const negociarTrabajo = onCall(conCorreo, async (req) => {
  const a = verificada(req), jefe = a.token.rol === 'admin', d = req.data || {};
  const accion = deLista(d.accion, jefe ? ['proponer'] : ['aceptar', 'pedir'], 'qué quieres hacer'), nota = opcional(d.nota, 600);
  const ref = db.doc(`aprobaciones/${texto(d.id, 'trabajo', { max: 64 }).replace(/[^\w-]/g, '') || '-'}`);
  const { p, pacto } = await db.runTransaction(async (tx) => {
    const p = (await tx.get(ref)).data(), v = p?.pacto;
    if (p?.tipo !== 'trabajo' || (!jefe && p.autor !== a.uid)) throw new HttpsError('not-found', 'Ese trabajo ya no está.');
    if (p.estado !== 'pendiente') throw new HttpsError('failed-precondition', 'Este trabajo ya está en marcha.');
    let pacto;
    if (accion === 'proponer') {
      const t = leerTrato(d, p.datos.modalidad), n = { porcentaje: t.porcentaje, porcentajeClub: t.porcentajeClub };
      if (v && v.turno !== 'alex' && mismos(v, n) && !nota) throw new HttpsError('failed-precondition', v.turno === 'hecho' ? 'Ya estáis de acuerdo en eso.' : 'Ya se lo has propuesto. Espera a que conteste.');
      pacto = { ...n, turno: v?.turno === 'alex' && mismos(v, n) && v.porcentajeClub !== null ? 'hecho' : 'socio' };
    } else {
      if (v?.turno !== 'socio') throw new HttpsError('failed-precondition', 'El club aún no te ha propuesto nada.');
      if (accion === 'aceptar') {
        // Lo que acepta es lo que está viendo: si Alex lo acaba de cambiar, lo tiene que volver a mirar.
        if (!mismos(v, { porcentaje: d.porcentaje ?? null, porcentajeClub: d.club })) throw new HttpsError('failed-precondition', 'El club acaba de cambiarlo. Míralo otra vez.');
        pacto = { porcentaje: v.porcentaje, porcentajeClub: v.porcentajeClub, turno: 'hecho' };
      } else {
        const pide = v.porcentaje === null ? null : pct(d.porcentaje, 'que pides');
        if (pide === v.porcentaje && nota.length < 5) throw new HttpsError('invalid-argument', 'Cambia el porcentaje o cuéntale al club qué no te encaja.');
        pacto = { porcentaje: pide, porcentajeClub: v.porcentajeClub, turno: 'alex' };
      }
    }
    pacto = { ...pacto, nota, por: jefe ? 'alex' : 'socio', en: Timestamp.now() };
    tx.update(ref, { pacto });
    return { p, pacto };
  });
  const jefeId = await alex(), t = p.datos.titulo, cierra = pacto.turno === 'hecho';
  const dice = jefe ? (cierra ? `De acuerdo con «${t}»: ${partes(pacto, 'ti')}. Buscamos quién lo hace.` : `Para «${t}» te proponemos: ${partes(pacto, 'ti')}. ¿Te parece bien? Contesta en Trabajos.`)
    : cierra ? `Me parece bien lo de «${t}»: ${partes(pacto, 'mí')}.` : `Sobre «${t}»: ${pacto.porcentaje === null ? 'no me encaja así.' : `pido el ${pc(pacto.porcentaje)}.`}`;
  await juntar(jefe ? jefeId : p.autor, jefe ? p.autor : jefeId, nota ? `${dice} ${nota}` : dice);
  const cita = nota ? [`«${esc(nota)}»`] : [], web = WEB_URL.value();
  if (jefe) {
    const [email] = await correosDe([p.autor]);
    await enviar({ a: email, asunto: cierra ? `Estamos de acuerdo: ${t}` : `Nuestra propuesta para tu trabajo: ${t}`, html: plantilla({
      titulo: cierra ? 'Estamos <b>de acuerdo</b>' : 'Te proponemos <b>esto</b>',
      parrafos: [`Para <b>${esc(t)}</b>: ${esc(partes(pacto, 'ti'))}. Va sobre lo que vale el trabajo, sin IVA, y lo paga quien lo hace.`, ...cita, cierra ? 'Ahora buscamos quién lo hace. Te avisamos en cuanto lo tengamos.' : 'Dinos si te parece bien o qué cambiarías. Hasta que no estemos de acuerdo no se lo pasamos a nadie.'],
      boton: { texto: cierra ? 'Verlo' : 'Contestar', url: `${web}/#trabajos` },
    }) });
  } else {
    await enviar({ a: admins(), asunto: `${p.autorNombre} ${cierra ? 'está de acuerdo' : 'te pide otra cosa'}: ${t}`, html: plantilla({
      titulo: cierra ? 'Ya estáis de acuerdo' : 'Te pide otra cosa',
      parrafos: [cierra ? `<b>${esc(p.autorNombre)}</b> acepta para <b>${esc(t)}</b>: ${esc(partes(pacto, 'su empresa'))}.` : `<b>${esc(p.autorNombre)}</b>, sobre <b>${esc(t)}</b>: ${pacto.porcentaje === null ? 'no le encaja así' : `pide el ${pc(pacto.porcentaje)}`}.`, ...cita, cierra ? 'Ya puedes elegir quién lo hace o subirlo a la comunidad.' : 'Contéstale desde tu panel.'],
      boton: { texto: cierra ? 'Elegir quién lo hace' : 'Contestar', url: `${web}/#asistente` }, pie: 'Te escribe tu asistente.',
    }) });
  }
  return { ok: true, turno: pacto.turno };
});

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
  await juntar(t.autor, para, mismo ? `El club ha cambiado los porcentajes de «${t.titulo}». ${trato}` : `El club ha elegido a ${nombre} para «${t.titulo}». ${trato} Habladlo aquí y haced el contrato en «Mis obras».`, t.titulo, 'club');

  const datos = [t.zona, t.importe, t.fecha && `Empieza: ${t.fecha}`].filter(Boolean).map(esc).join(' · ');
  const cartas = [
    [para, mismo ? `Cambian los porcentajes: ${t.titulo}` : `Tienes un trabajo: ${t.titulo}`, mismo ? 'Cambian los porcentajes' : 'El club te ha elegido para este trabajo', [`<b>${esc(t.titulo)}</b>${datos ? `<br>${datos}` : ''}`, `Te lo pasa <b>${esc(autor)}</b>. ${esc(trato)}`, 'Habla con él en la plataforma y cerrad los detalles. Si no puedes hacerlo, díselo al club cuanto antes.'], 'Ver el trabajo'],
    [t.autor, mismo ? `Cambian los porcentajes: ${t.titulo}` : `Ya hay quien haga tu trabajo: ${t.titulo}`, mismo ? 'Cambian los porcentajes' : `Lo hace ${esc(nombre)}`, [`El club ha elegido a <b>${esc(nombre)}</b> para <b>${esc(t.titulo)}</b>.`, esc(trato), 'Ya podéis hablar en la plataforma. Lo siguiente es preparar el contrato.'], 'Ver el trabajo'],
    ...(antes && !mismo ? [[antes, `Este trabajo pasa a otra empresa: ${t.titulo}`, 'Este trabajo pasa a otra empresa', [`El club le ha dado <b>${esc(t.titulo)}</b> a otro socio, así que ya no tienes que hacerlo.`, 'Si quieres saber por qué, contesta a este correo o escríbenos en Mensajes.'], 'Ver los trabajos']] : []),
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
    if (a) await enviar({ a, asunto: `Esta vez lo hace otro socio: ${t.titulo}`, html: plantilla({ titulo: 'Esta vez lo hace otro socio', parrafos: [`Pediste <b>${esc(t.titulo)}</b> y el club se lo ha dado a otra empresa.`, 'Gracias por ofrecerte. Mira los demás trabajos por si te encaja otro.'], boton: { texto: 'Ver los trabajos', url: `${WEB_URL.value()}/#trabajos` } }) });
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
