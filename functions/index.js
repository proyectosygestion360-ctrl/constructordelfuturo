// Servidor del Club del Constructor (Cloud Functions, Madrid).
//
// Aquí viven las reglas del club que no se pueden dejar en manos del navegador:
// altas con firma del decálogo, roles y planes, solicitudes de clientes
// (el club elige una sola empresa, y nadie los ve antes que nadie), valoraciones solo después de
// una obra cerrada, y los derechos de protección de datos (descargar y borrar).
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated, onDocumentDeleted } from 'firebase-functions/v2/firestore';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { createHash } from 'node:crypto';
import { db, auth, admins, conCorreo, ahora, sesion, verificada, staff, admin, texto, opcional, correo, deLista, orden, auditar, correosDe, correosStaff, limitar } from './base.js';
import { WEB_URL, enviar, plantilla, esc, NO_SALE, sinCupo } from './correo.js';
import { GREMIOS, ZONAS, PLANES, DE_PAGO } from './club.js';
import { marcarCharla } from './charlas.js';
import { anularContrato, anularSiEstaAMedias, contratoDeTrabajo, contratosDe } from './contratos.js';
import { empresaDe, paginasDe } from './paginas.js';
import { pasarEsperando } from './alta.js';
import { sitio, alEntrar, socioHoy } from './medidas.js';
import { HACER, pedir, socioActivo } from './aprobaciones.js';
import { suma, restar, planCon, fueraDelRanking } from './puntos.js';

export { proponerContrato, verContrato, responderContrato, firmarContrato, avanzarContrato, descargarContrato } from './contratos.js';
export { hablar, contestarDuda, mandarDuda, filtrarCliente } from './asistente.js';
export { preguntarClub } from './consejero.js';
export { completarAlta, pedirAlta, verAlta, confirmarAlta, firmarDecalogo, miDecalogo } from './alta.js';
export { guardarPagina } from './paginas.js';
export { prepararPildora, pildoraBorrada } from './pildoras.js';
export { delegarTrabajo, negociarTrabajo } from './trabajos.js';
export { mandarCartas, cartas } from './cartas.js';
export { proponer, revisarPeticion, decidirPeticion, retirarPeticion } from './aprobaciones.js';
export { cambiarConversacion, avisarMensaje } from './conversaciones.js';
export { apuntar, recordar, repartirCorreos } from './medidas.js';
export { contestarPublicacion, contestarComentario, sacarRespuestas, respuestaForo } from './foro.js';

// ── Sesión y altas ──────────────────────────────────────────────────────

/** Se llama al entrar. Crea la cuenta privada si no existe y da rol de admin a los correos de administración. */
export const miSesion = onCall(async (req) => {
  const a = sesion(req);
  const ref = db.doc(`usuarios/${a.uid}`);
  const snap = await ref.get();
  const email = (a.token.email || '').toLowerCase();
  if (!snap.exists) {
    await ref.set({ email, rol: null, plan: null, estado: 'sin-alta', creado: ahora(), origen: sitio(req.data?.de), avisos: { solicitudes: true, comunidad: true, reuniones: true } });
  }
  const entra = alEntrar(snap.data() || {}, a.token);
  if (Object.keys(entra).length) await ref.update(entra);
  let data = (await ref.get()).data();
  if (a.token.email_verified && admins().includes(email) && data.rol !== 'admin') {
    await ref.update({ rol: 'admin', plan: data.plan || 'vip', estado: data.estado === 'sin-alta' ? 'activo' : data.estado });
    await auth.setCustomUserClaims(a.uid, { rol: 'admin', plan: data.plan || 'vip' });
    await auditar('sistema', 'admin-inicial', { uid: a.uid, email });
    data = (await ref.get()).data();
    return { ...limpiar(data), refrescar: true };
  }
  const espera = data.rol === 'admin' ? (await db.collection('usuarios').where('estado', '==', 'pendiente').get()).docs : data.estado === 'pendiente' ? [await ref.get()] : [];
  const sinMirar = espera.filter((d) => !d.data().espera && d.data().decalogo).map((d) => d.id).slice(0, 20);
  if (sinMirar.length) { await pasarEsperando(sinMirar); data = (await ref.get()).data(); }
  await socioHoy(a.uid, data);
  // Si el equipo cambió su plan o su rol, la sesión se pone al día al momento.
  const cambio = (data.rol || '') !== (a.token.rol || '') || (data.rol && (data.plan || 'gratis') !== (a.token.plan || 'gratis'));
  return { ...limpiar(data), refrescar: !!cambio };
});

function limpiar(d) {
  const out = {};
  for (const [k, v] of Object.entries(d)) out[k] = v instanceof Timestamp ? v.toDate().toISOString() : v;
  return out;
}

/** Envía el correo de confirmación con la marca del club. */
export const enviarVerificacion = onCall(conCorreo, async (req) => {
  const a = sesion(req);
  if (a.token.email_verified) return { yaVerificado: true };
  // El enlace lleva a nuestra propia web, que confirma con ese código. Así no depende de los dominios que Google tenga autorizados.
  const codigo = new URL(await auth.generateEmailVerificationLink(a.token.email)).searchParams.get('oobCode');
  if (!codigo) throw new HttpsError('unavailable', NO_SALE);
  const sale = await enviar({
    urgente: true, a: a.token.email,
    asunto: 'Confirma tu correo · El Club del Constructor',
    html: plantilla({
      titulo: 'Confirma tu <b>correo</b>',
      parrafos: ['Un clic y seguimos con tu alta en el club.', 'Si no has pedido entrar en El Club del Constructor, ignora este correo.'],
      boton: { texto: 'Confirmar mi correo', url: `${WEB_URL.value()}/#correo-${codigo}` },
    }),
  });
  // Si hoy ya no caben más correos nuestros, la web se lo pide a Google, que tiene su propio buzón: nadie se queda fuera.
  if (!sale) { if (await sinCupo()) return { porGoogle: true }; throw new HttpsError('unavailable', NO_SALE); }
  return { enviado: true };
});

/** Correo para cambiar la contraseña, con la marca del club. Nunca dice si la cuenta existe. */
export const recuperarClave = onCall(conCorreo, async (req) => {
  const email = String(req.data?.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) throw new HttpsError('invalid-argument', 'Escribe un correo válido.');
  if (await sinCupo()) return { porGoogle: true };
  // Como mucho un correo por minuto a la misma dirección.
  const freno = db.doc(`limites/clave-${createHash('sha256').update(email).digest('hex').slice(0, 32)}`);
  const ultimo = (await freno.get()).data()?.t?.toMillis?.() || 0;
  if (Date.now() - ultimo < 60_000) return { ok: true };
  await freno.set({ t: FieldValue.serverTimestamp() });
  let link;
  try { link = await auth.generatePasswordResetLink(email); } catch { return { ok: true }; }
  link = /[?&]lang=/.test(link) ? link.replace(/([?&])lang=[^&]*/, '$1lang=es') : `${link}&lang=es`;
  await enviar({
    urgente: true, a: email,
    asunto: 'Cambia tu contraseña · El Club del Constructor',
    html: plantilla({
      titulo: 'Elige una <b>contraseña nueva</b>',
      parrafos: ['Pulsa el botón, escribe la contraseña que quieras y vuelve a la web para entrar con ella.'],
      boton: { texto: 'Cambiar mi contraseña', url: link },
      nota: 'El enlace caduca en una hora. Si no lo has pedido tú, ignora este correo: tu contraseña sigue siendo la misma.',
    }),
  });
  return { ok: true };
});

// ── Administración ──────────────────────────────────────────────────────

/** Alex deja entrar, rechaza o suspende a un socio. */
export const decidirSocio = onCall(conCorreo, async (req) => {
  const a = admin(req);
  const { uid, decision, motivo } = req.data || {};
  const estado = deLista(decision, ['activo', 'rechazado', 'suspendido'], 'decisión');
  const ref = db.doc(`socios/${texto(uid, 'socio', { max: 128 })}`);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Ese socio no existe.');
  // Un socio suspendido o rechazado deja de tener acceso a la plataforma; el equipo conserva su rol.
  const user = await auth.getUser(uid);
  const claims = user.customClaims || {};
  if (claims.rol === 'admin' && estado !== 'activo') throw new HttpsError('failed-precondition', 'Al administrador del club no se le puede quitar el acceso.');
  const rol = ['admin', 'moderador'].includes(claims.rol) ? claims.rol : estado === 'activo' ? 'socio' : 'pausado';
  await db.batch()
    .update(ref, { estado, actualizado: ahora() })
    .update(db.doc(`usuarios/${uid}`), { estado, rol, espera: FieldValue.delete() })
    .commit();
  await auth.setCustomUserClaims(uid, { ...claims, rol });
  await auditar(a.uid, `socio-${estado}`, { uid, motivo: opcional(motivo, 300) });
  const [email] = await correosDe([uid]);
  const nombre = esc(snap.data().nombre);
  const textos = {
    activo: ['Tu ficha ya se ve', [`${nombre} ya aparece en el directorio del club. Gracias por firmar el decálogo.`]],
    rechazado: ['No hemos podido aprobar tu alta', [`Hemos revisado el alta de ${nombre} y por ahora no podemos aprobarla.`, esc(opcional(motivo, 300))]],
    suspendido: ['Tu ficha está en pausa', [`Hemos pausado la ficha de ${nombre}. Escríbenos si quieres hablarlo.`, esc(opcional(motivo, 300))]],
  }[estado];
  await enviar({ a: email, asunto: `${textos[0]} · El Club del Constructor`, html: plantilla({ titulo: textos[0], parrafos: textos[1].filter(Boolean) }) });
  return { ok: true };
});

/** Cambiar el plan de un socio (mientras no haya cobro automático). */
export const cambiarPlan = onCall(async (req) => {
  const a = admin(req);
  const uid = texto(req.data?.uid, 'socio', { max: 128 });
  const plan = deLista(req.data?.plan, Object.keys(PLANES), 'plan');
  const user = await auth.getUser(uid);
  const socio = await db.doc(`socios/${uid}`).get();
  await auth.setCustomUserClaims(uid, { ...(user.customClaims || {}), plan });
  await db.doc(`usuarios/${uid}`).update({ plan });
  if (socio.exists) await socio.ref.update({ plan, orden: orden(plan, socio.data().valoracion) });
  await auditar(a.uid, 'cambiar-plan', { uid, plan });
  return { ok: true };
});

/** Cambiar el rol: socio o ayudante (moderador). El administrador es uno solo, el de ADMINS, y no se nombra ni se quita desde el panel. */
export const cambiarRol = onCall(async (req) => {
  const a = admin(req);
  const uid = texto(req.data?.uid, 'persona', { max: 128 });
  const rol = deLista(req.data?.rol, ['socio', 'moderador'], 'rol');
  const user = await auth.getUser(uid);
  if (user.customClaims?.rol === 'admin') throw new HttpsError('failed-precondition', 'El administrador del club no cambia de rol.');
  await auth.setCustomUserClaims(uid, { ...(user.customClaims || {}), rol });
  await db.doc(`usuarios/${uid}`).update({ rol });
  await auditar(a.uid, 'cambiar-rol', { uid, rol });
  return { ok: true };
});

/** Un socio pide subir de plan. Mientras no haya cobro automático, el equipo lo activa a mano. */
export const pedirPlan = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  if (!['socio', 'moderador', 'admin'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Solo para socios del club.');
  const plan = deLista(req.data?.plan, ['premium', 'vip', 'total'], 'plan'), nombrePlan = { premium: 'Premium', vip: 'VIP', total: 'Empresa' }[plan];
  const socio = (await db.doc(`socios/${a.uid}`).get()).data() || {};
  await db.doc(`usuarios/${a.uid}`).update({ planPedido: { plan, cuando: ahora() } });
  await auditar(a.uid, 'pedir-plan', { plan });
  await correosStaff().then((to) => enviar({
    a: to,
    asunto: `${socio.nombre || a.token.email} quiere el plan ${nombrePlan}`,
    html: plantilla({
      titulo: 'Petición de plan',
      parrafos: [`<b>${esc(socio.nombre || '')}</b> (${esc(a.token.email)}) pide el plan <b>${nombrePlan}</b>.`,
        'Cuando esté hecho el cobro, actívalo desde el panel de administración.'],
      boton: { texto: 'Abrir administración', url: `${WEB_URL.value()}/#admin` },
    }),
    responderA: a.token.email,
  }));
  return { ok: true };
});

// ── Solicitudes de clientes ─────────────────────────────────────────────

/** De qué página o anuncio llega un cliente. Lo escribe el enlace: se limpia y se recorta. */
const deDonde = (o) => Object.fromEntries(['pagina', 'fuente', 'medio', 'campana', 'anuncio']
  .map((k) => [k, String(o?.[k] ?? '').replace(/[^\p{L}\p{N} ._+|-]/gu, '').trim().slice(0, 60)]).filter(([, v]) => v));

/** Un cliente cuenta su obra desde la web. No necesita cuenta. */
export const nuevaSolicitud = onCall(conCorreo, async (req) => {
  const d = req.data || {};
  if (d.web) return { ok: true }; // Campo trampa: solo lo rellenan los robots.
  if (d.aceptaPrivacidad !== true) throw new HttpsError('failed-precondition', 'Acepta la política de privacidad para enviarla.');
  await limitar(req, 'solicitud', 5, 'Has enviado varias solicitudes hoy. Escríbenos si necesitas más.');

  const obra = {
    gremio: deLista(d.gremio, GREMIOS, 'tipo de obra'),
    zona: deLista(d.zona, ZONAS, 'municipio'),
    descripcion: texto(d.descripcion, 'descripción', { min: 15, max: 2000 }),
    presupuesto: opcional(d.presupuesto, 40),
    plazo: opcional(d.plazo, 40),
  };
  // Si viene de la página web de una empresa, el cliente ya la ha elegido: va directo a ella.
  const directa = d.empresa ? await empresaDe(d.empresa) : null;
  const contacto = {
    nombre: texto(d.nombre, 'nombre', { min: 2, max: 80 }),
    email: correo(d.email),
    telefono: opcional(d.telefono, 30),
    consentimiento: { privacidad: ahora(), texto: directa ? `Acepto que el club dé mis datos a ${directa.nombre} para que me contacte por mi obra.` : 'Acepto que el club dé mis datos a la empresa socia que elija para mi obra, y a otra si esa no me encaja.' },
  };
  const ref = db.collection('solicitudes').doc();
  // Se borran solas a los 24 meses (política de privacidad).
  const caduca = Timestamp.fromMillis(Date.now() + 730 * 864e5);
  await db.batch()
    .set(ref, { obra, origen: deDonde(d.origen), porChat: d.porChat === true, estado: 'nueva', tomadaPor: [], interesados: [], creada: ahora(), publicadaEn: null, caduca,
      ...(directa ? { directa: true, estado: 'completa', tomadaPor: [directa.uid], publicadaEn: Timestamp.now(), asignadaEn: Timestamp.now() } : {}) })
    .set(ref.collection('privado').doc('contacto'), { ...contacto, caduca })
    .commit();

  if (directa) {
    await avisarDirecta(directa, obra, contacto);
    return { ok: true, id: ref.id };
  }
  await marcarCharla(d.charla, { resultado: 'obra', quien: 'cliente', nombre: contacto.nombre, solicitud: ref.id });
  // Al equipo le avisa filtrarCliente (asistente.js), que mira antes si está listo para llamar.
  await enviar({
    urgente: true, a: contacto.email,
    asunto: 'Hemos recibido tu obra · El Club del Constructor',
    html: plantilla({
      titulo: `Gracias, ${esc(contacto.nombre)}`,
      parrafos: [
        'Ahora nos toca a nosotros: leemos lo que necesitas y elegimos <b>una empresa del club</b> para tu obra. Te escribiremos para decirte cuál es.',
        'Solo esa empresa tendrá tus datos. Ha firmado las 10 normas del club: precio claro, cumplir lo pactado y dar la cara al terminar.',
        'Si no quieres seguir adelante, responde a este correo y la retiramos.',
      ],
      pie: 'Recibes este correo porque has pedido presupuesto en El Club del Constructor.',
    }),
  });
  return { ok: true, id: ref.id };
});

/** El cliente ha escrito desde la web de esa empresa: se entera ella, y a él le queda copia de lo que ha pedido. */
const avisarDirecta = async (e, obra, contacto) => Promise.all([
  correosDe([e.uid]).then(([to]) => enviar({
    urgente: true, a: to, responderA: contacto.email,
    asunto: `Te piden presupuesto desde tu web, en ${obra.zona}`,
    html: plantilla({
      titulo: 'Un cliente te escribe <b>desde tu web</b>',
      parrafos: [`«${esc(obra.descripcion)}»`, `<b>${esc(contacto.nombre)}</b> · ${esc(contacto.telefono || contacto.email)}`, 'Llámale cuanto antes. Desde la plataforma le puedes preparar el contrato y firmarlo por internet.'],
      boton: { texto: 'Ver el cliente', url: `${WEB_URL.value()}/#clientes` },
    }),
  })),
  enviar({
    urgente: true, a: contacto.email,
    asunto: `${e.nombre} ha recibido tu obra`,
    html: plantilla({
      titulo: `Gracias, ${esc(contacto.nombre)}`,
      parrafos: [`<b>${esc(e.nombre)}</b> ya tiene lo que necesitas y te llamará o te escribirá. Nadie más tiene tus datos.`, `«${esc(obra.descripcion.slice(0, 400))}»`, 'Es una empresa de El Club del Constructor. Si algo no va bien, responde a este correo y lo hablamos nosotros con ella.'],
      pie: `Recibes este correo porque has pedido presupuesto en la web de ${esc(e.nombre)}.`,
    }),
  }),
]);

/** El equipo publica una solicitud revisada. VIP la recibe al momento. */
export const publicarSolicitud = onCall(conCorreo, async (req) => {
  const a = staff(req);
  const ref = db.doc(`solicitudes/${texto(req.data?.id, 'solicitud', { max: 64 })}`);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Esa solicitud no existe.');
  if (snap.data().estado !== 'nueva') throw new HttpsError('failed-precondition', 'Ya estaba publicada o cerrada.');
  await ref.update({ estado: 'publicada', publicadaEn: Timestamp.now(), revisadaPor: a.uid });
  await auditar(a.uid, 'publicar-solicitud', { id: ref.id });

  const { gremio, zona, descripcion } = snap.data().obra;
  // A la vez a todos los que reciben clientes: los de pago y quien se ha ganado uno con sus trofeos.
  const [oficio, ganados] = await Promise.all([
    db.collection('socios').where('estado', '==', 'activo').where('gremios', 'array-contains', gremio).get(),
    db.collection('puntos').where('pases', '>', 0).get()]);
  const conPase = new Set(ganados.docs.map((d) => d.id));
  const avisados = oficio.docs.filter((d) => DE_PAGO.includes(d.data().plan) || conPase.has(d.id)).map((d) => d.id);
  const prefs = await Promise.all(avisados.map((u) => db.doc(`usuarios/${u}`).get()));
  const quieren = avisados.filter((_, i) => prefs[i].data()?.avisos?.solicitudes !== false);
  const correos = await correosDe(quieren);
  await Promise.all(correos.map((to) => enviar({
    a: to,
    asunto: `Hay un cliente nuevo en ${zona}`,
    html: plantilla({
      titulo: 'Hay un cliente de tu oficio',
      parrafos: [esc(descripcion.slice(0, 280)), 'Si te interesa, apúntate. El club elige una sola empresa: por oficio, por zona y a quién le toca.'],
      boton: { texto: 'Ver el cliente', url: `${WEB_URL.value()}/#clientes` },
    }),
  })));
  return { ok: true, avisados: correos.length };
});

/**
 * Solicitudes que este socio puede ver según su plan.
 * Premium, VIP y Empresa: todas las publicadas, a la vez.
 * Gratis: solo cuántas hay, salvo que se haya ganado un cliente con sus trofeos: entonces, todas hasta que le toque. La empresa que elige el club recibe además el contacto.
 */
export const verSolicitudes = onCall(async (req) => {
  const a = verificada(req);
  if (!['socio', 'moderador', 'admin'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Solo para socios del club.');
  const plan = await planCon(a);
  const snap = await db.collection('solicitudes').where('estado', 'in', ['publicada', 'completa'])
    .orderBy('publicadaEn', 'desc').limit(60).get();
  const lista = [];
  let bloqueadas = 0;
  for (const d of snap.docs) {
    const s = d.data();
    const mia = s.tomadaPor.includes(a.uid); // la ha cogido, o el club se la ha pasado
    const visible = mia || DE_PAGO.includes(plan);
    if (s.estado === 'completa' && !mia) continue; // ya tiene empresa
    const base = { id: d.id, gremio: s.obra.gremio, zona: s.obra.zona, publicadaEn: s.publicadaEn.toDate().toISOString(),
      apuntado: (s.interesados || []).includes(a.uid), contrato: mia ? s.contrato || null : null, ...(mia && s.directa ? { directa: true } : {}) };
    if (!visible) { bloqueadas++; continue; }
    const item = { ...base, ...s.obra, mia };
    if (item.mia) {
      const c = (await d.ref.collection('privado').doc('contacto').get()).data();
      item.contacto = { nombre: c.nombre, email: c.email, telefono: c.telefono };
    }
    lista.push(item);
  }
  return { plan, lista, bloqueadas };
});

/**
 * Un socio Premium, VIP o con un cliente ganado por ayudar dice que le interesa un cliente. No recibe sus datos:
 * el club mira quién se ha apuntado y elige una sola empresa (repartirSolicitud).
 */
export const interesaSolicitud = onCall(async (req) => {
  const a = verificada(req);
  const plan = await planCon(a);
  if (plan === 'gratis') throw new HttpsError('permission-denied', 'Para apuntarte a clientes necesitas Premium, VIP o 100 trofeos.');
  const socio = await db.doc(`socios/${a.uid}`).get();
  if (socio.data()?.estado !== 'activo') throw new HttpsError('failed-precondition', 'Tu ficha tiene que estar aprobada.');
  const ref = db.doc(`solicitudes/${texto(req.data?.id, 'solicitud', { max: 64 })}`);
  await db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    if (!s.exists) throw new HttpsError('not-found', 'Esa solicitud no existe.');
    const d = s.data();
    if (d.estado !== 'publicada') throw new HttpsError('failed-precondition', 'Este cliente ya tiene empresa.');
    if ((d.interesados || []).includes(a.uid)) throw new HttpsError('already-exists', 'Ya te habías apuntado.');
    tx.update(ref, { interesados: FieldValue.arrayUnion(a.uid) });
  });
  await auditar(a.uid, 'interesa-solicitud', { id: ref.id });
  return { ok: true };
});

/** Al cliente se le dice siempre qué empresa le hemos elegido, y qué hacer si no va bien. */
const avisarCliente = (contacto, nombre, uid, cambio) => enviar({
  urgente: true, a: contacto.email,
  asunto: cambio ? `Te hemos buscado otra empresa: ${nombre}` : `Ya tenemos empresa para tu obra: ${nombre}`,
  html: plantilla({
    titulo: cambio ? 'Te hemos buscado otra empresa' : 'Ya tenemos empresa para tu obra',
    parrafos: [
      `Hemos elegido a <b>${esc(nombre)}</b>. Es la única que tiene tus datos y te llamará o te escribirá.`,
      'Ha firmado las 10 normas del club y hemos revisado su alta.',
      'Si algo no va bien o no te convence, responde a este correo. Hablamos nosotros con la empresa y, si hace falta, te buscamos otra.',
    ],
    boton: { texto: 'Ver su ficha', url: `${WEB_URL.value()}/#socio-${uid}` },
  }),
});

/**
 * El club elige UNA empresa para cada cliente, tenga el plan que tenga. Si no va bien, la cambia por otra:
 * la anterior deja de ver los datos y se le avisa.
 */
export const repartirSolicitud = onCall(conCorreo, async (req) => {
  const a = staff(req);
  const para = texto(req.data?.para, 'socio', { max: 128 });
  const ref = db.doc(`solicitudes/${texto(req.data?.id, 'solicitud', { max: 64 })}`);
  const socio = await db.doc(`socios/${para}`).get();
  if (socio.data()?.estado !== 'activo') throw new HttpsError('failed-precondition', 'Ese socio aún no está aprobado.');
  const { contacto, obra, antes } = await db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    if (!s.exists) throw new HttpsError('not-found', 'Esa solicitud no existe.');
    const d = s.data();
    if (!['nueva', 'publicada', 'completa'].includes(d.estado)) throw new HttpsError('failed-precondition', 'Esta solicitud está cerrada.');
    // Quien escribió desde la web de una empresa solo dio permiso para que le llame esa.
    if (d.directa) throw new HttpsError('failed-precondition', 'Este cliente escribió a esa empresa desde su web. Si quiere otra, tiene que pedirlo en la web del club.');
    if (d.tomadaPor.includes(para)) throw new HttpsError('already-exists', 'Ese socio ya la tiene.');
    const contacto = (await tx.get(ref.collection('privado').doc('contacto'))).data();
    // Se había apuntado con el cliente que se ganó con sus trofeos: ya lo ha recibido.
    const pt = db.doc(`puntos/${para}`), pases = (await tx.get(pt)).data()?.pases || 0;
    if (pases > 0 && (socio.data().plan || 'gratis') === 'gratis' && (d.interesados || []).includes(para)) tx.update(pt, { pases: pases - 1 });
    tx.update(ref, { tomadaPor: [para], estado: 'completa', asignadaEn: Timestamp.now(), asignadaPor: a.uid,
      ...(d.tomadaPor.length ? { anteriores: FieldValue.arrayUnion(...d.tomadaPor) } : {}),
      ...(d.publicadaEn ? {} : { publicadaEn: Timestamp.now(), revisadaPor: a.uid }) });
    return { contacto, obra: d.obra, antes: d.tomadaPor };
  });
  if (antes.length) {
    await anularContrato(ref.id, antes);
    await ref.update({ contrato: FieldValue.delete() });
  }
  const nombre = socio.data().nombre;
  const [nuevos, viejos] = await Promise.all([correosDe([para]), correosDe(antes)]);
  await Promise.all([
    avisarCliente(contacto, nombre, para, antes.length > 0),
    ...nuevos.map((to) => enviar({
      urgente: true, a: to,
      asunto: `Tienes un cliente en ${obra.zona}`,
      html: plantilla({
        titulo: 'El club te ha elegido para un cliente',
        parrafos: [esc(obra.descripcion.slice(0, 280)), 'Eres la única empresa que tiene sus datos. Entra para ver su teléfono y su correo, y llámale cuanto antes: ya sabe que eres tú.'],
        boton: { texto: 'Ver el cliente', url: `${WEB_URL.value()}/#clientes` },
      }),
    })),
    ...viejos.map((to) => enviar({
      a: to,
      asunto: `Un cliente en ${obra.zona} pasa a otra empresa`,
      html: plantilla({
        titulo: 'Este cliente pasa a otra empresa',
        parrafos: [esc(obra.descripcion.slice(0, 280)), 'El club se lo ha pasado a otro socio, así que ya no tienes que llamarle. Si quieres saber por qué, responde a este correo.'],
      }),
    })),
  ]);
  await auditar(a.uid, 'repartir-solicitud', { id: ref.id, para });
  return { ok: true, nombre, cambio: antes.length > 0 };
});

// ── Bolsa de trabajo y valoraciones ─────────────────────────────────────

/** Cerrar un trabajo terminado. A partir de aquí las dos partes pueden valorarse. */
export const cerrarTrabajo = onCall(async (req) => {
  const a = verificada(req);
  const ref = db.doc(`trabajos/${texto(req.data?.id, 'trabajo', { max: 64 })}`);
  const s = await ref.get();
  const d = s.data();
  if (!s.exists || ![d.autor, d.asignadoA].includes(a.uid)) throw new HttpsError('permission-denied', 'Solo las dos partes pueden cerrarlo.');
  if (d.estado !== 'asignado') throw new HttpsError('failed-precondition', 'Solo se cierra un trabajo asignado.');
  const contrato = await contratoDeTrabajo(ref.id, d);
  const lote = db.batch().update(ref, { estado: 'cerrado', cerradoEn: ahora(), ...(contrato ? { contrato: { id: contrato.id, estado: 'terminado' } } : {}) });
  if (contrato) lote.update(contrato, { estado: 'terminado', terminadoEn: ahora() });
  await lote.commit();
  return { ok: true };
});

/** Alex, y solo él, borra un trabajo esté como esté. Lo que ya firmaron los dos se guarda: es suyo y la ley obliga a conservarlo. */
export const borrarTrabajo = onCall(conCorreo, async (req) => {
  const a = admin(req);
  const id = texto(req.data?.id, 'trabajo', { max: 64 }).replace(/[^\w-]/g, '');
  const ref = db.doc(`trabajos/${id || '-'}`), t = (await ref.get()).data();
  if (!t) throw new HttpsError('not-found', 'Ese trabajo ya no está.');
  await anularSiEstaAMedias(`t_${id}`);
  await db.recursiveDelete(ref); // con lo que mandó cada interesado
  if (t.estado === 'abierto') await restar(t.autor, 'pasar', id);
  // Lo que esperaba su visto bueno sobre este trabajo ya no tiene sentido.
  const esperan = (await db.collection('aprobaciones').where('estado', '==', 'pendiente').get()).docs
    .filter((d) => ['oferta', 'valoracion'].includes(d.data().tipo) && [d.data().datos?.trabajo, d.data().datos?.id].includes(id));
  await Promise.all(esperan.map((d) => d.ref.update({ estado: 'rechazada', por: a.uid, motivo: 'Este trabajo ya no está en el club.', decidida: ahora(), caduca: Timestamp.fromMillis(Date.now() + 90 * 864e5) })));
  await auditar(a.uid, 'trabajo-borrado', { id, titulo: t.titulo, uid: t.autor });
  // El club explica por correo lo que retira (condiciones de uso). A quien lo hacía, también.
  const avisa = [t.autor, t.asignadoA].filter((u) => u && u !== a.uid);
  await Promise.all((await correosDe(avisa)).map((email) => enviar({ a: email, asunto: `El club ha quitado un trabajo: ${t.titulo}`, html: plantilla({
    titulo: 'Este trabajo ya no está en el club', parrafos: [`El club ha quitado <b>${esc(t.titulo)}</b>.`, 'Si quieres saber por qué, responde a este correo o escríbenos en Mensajes.'], boton: { texto: 'Ver los trabajos', url: `${WEB_URL.value()}/#trabajos` } }) })));
  return { ok: true };
});

/** Valorar con estrellas a la otra parte de un trabajo cerrado. Una vez por trabajo. */
export const valorar = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  const id = texto(req.data?.trabajo, 'trabajo', { max: 64 });
  const estrellas = parseInt(req.data?.estrellas, 10);
  if (!(estrellas >= 1 && estrellas <= 5)) throw new HttpsError('invalid-argument', 'Elige de 1 a 5 estrellas.');
  const comentario = opcional(req.data?.texto, 800);
  const t = (await db.doc(`trabajos/${id}`).get()).data();
  if (!t || t.estado !== 'cerrado') throw new HttpsError('failed-precondition', 'Solo se valora una obra cerrada.');
  const para = a.uid === t.autor ? t.asignadoA : a.uid === t.asignadoA ? t.autor : null;
  if (!para) throw new HttpsError('permission-denied', 'Solo valoran las dos partes del trabajo.');
  if ((await db.doc(`socios/${para}/valoraciones/${id}_${a.uid}`).get()).exists) throw new HttpsError('already-exists', 'Ya valoraste este trabajo.');
  const nombre = (await db.doc(`socios/${para}`).get()).data()?.nombre || 'Un socio';
  return pedir(a, 'valoracion', { id, para, estrellas, comentario }, { titulo: t.titulo, texto: comentario, puntos: [`Le pone ${estrellas} ${estrellas === 1 ? 'estrella' : 'estrellas'} a ${nombre}`] }, id);
});
HACER.valoracion = async (uid, { id, para, estrellas, comentario }) => {
  const socioRef = db.doc(`socios/${para}`);
  const valRef = socioRef.collection('valoraciones').doc(`${id}_${uid}`);
  await db.runTransaction(async (tx) => {
    if ((await tx.get(valRef)).exists) throw new HttpsError('already-exists', 'Ya valoraste este trabajo.');
    const s = (await tx.get(socioRef)).data();
    if (!s) throw new HttpsError('failed-precondition', 'Ese socio ya no está en el club.');
    const valoracion = { suma: (s.valoracion?.suma || 0) + estrellas, n: (s.valoracion?.n || 0) + 1 };
    tx.set(valRef, { de: uid, trabajo: id, estrellas, texto: comentario, creado: ahora() });
    tx.update(socioRef, { valoracion, orden: orden(s.plan || 'gratis', valoracion) });
  });
  if (estrellas === 5) await suma(para, 'estrellas', `${id}_${uid}`);
  return { id };
};

// ── Calendario y reuniones ──────────────────────────────────────────────

const DURACIONES = [30, 60, 90, 120, 240, 480];
const MAX_INVITADOS = 40;
const EVENTOS_AL_DIA = 25;

/** 2027-01-14 → «jueves, 14 de enero» */
const diaLargo = (f) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' });
const cuando = (e) => `${diaLargo(e.fecha)}${e.dura >= 480 ? '' : `, a las ${e.hora}`}`;

async function quierenReuniones(uids) {
  const prefs = await Promise.all(uids.map((u) => db.doc(`usuarios/${u}`).get()));
  return correosDe(uids.filter((_, i) => prefs[i].exists && prefs[i].data().avisos?.reuniones !== false));
}

/**
 * Apuntar algo en el calendario. «para» dice quién lo ve:
 * todos los socios, los invitados, solo uno mismo, o una reunión oficial del club.
 * Convocar a otros, solo el administrador; un socio apunta cosas para él.
 */
export const crearEvento = onCall(conCorreo, async (req) => {
  const a = socioActivo(req);
  const d = req.data || {};
  const para = deLista(d.para, ['todos', 'invitados', 'yo', 'club'], 'quién lo ve');
  if (para !== 'yo' && a.token.rol !== 'admin') throw new HttpsError('permission-denied', 'Las reuniones las convoca el club. Tú puedes apuntar cosas en tu agenda.');
  const fecha = texto(d.fecha, 'día', { max: 10 });
  const t = Date.parse(`${fecha}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== fecha) throw new HttpsError('invalid-argument', 'Revisa el día.');
  if (t < Date.now() - 36 * 36e5) throw new HttpsError('invalid-argument', 'Ese día ya ha pasado.');
  if (t > Date.now() + 730 * 864e5) throw new HttpsError('invalid-argument', 'Elige un día de los próximos dos años.');
  const hora = texto(d.hora, 'hora', { max: 5 });
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) throw new HttpsError('invalid-argument', 'Revisa la hora.');
  const enlace = opcional(d.enlace, 300);
  if (enlace && !/^https:\/\/[^\s<>"']+$/.test(enlace)) throw new HttpsError('invalid-argument', 'El enlace de la videollamada tiene que empezar por https://');

  let invitados = [];
  if (para === 'invitados') {
    const pedidos = [...new Set(Array.isArray(d.invitados) ? d.invitados.filter((x) => typeof x === 'string' && /^[\w-]{1,128}$/.test(x)) : [])].filter((x) => x !== a.uid);
    if (!pedidos.length) throw new HttpsError('invalid-argument', 'Elige al menos a un socio.');
    if (pedidos.length > MAX_INVITADOS) throw new HttpsError('invalid-argument', `Como mucho, ${MAX_INVITADOS} invitados.`);
    const fichas = await Promise.all(pedidos.map((x) => db.doc(`socios/${x}`).get()));
    invitados = fichas.filter((f) => f.exists && ['activo', 'pendiente'].includes(f.data().estado)).map((f) => f.id);
    if (!invitados.length) throw new HttpsError('invalid-argument', 'Esos socios ya no están en el club.');
  }
  const mios = await db.collection('eventos').where('autor', '==', a.uid).get();
  const hoy = mios.docs.filter((x) => (x.data().creado?.toMillis?.() || 0) > Date.now() - 864e5).length;
  if (hoy >= EVENTOS_AL_DIA) throw new HttpsError('resource-exhausted', 'Has apuntado muchas cosas hoy. Sigue mañana.');

  const e = {
    autor: a.uid, para, titulo: texto(d.titulo, 'qué es', { min: 3, max: 90 }), detalle: opcional(d.detalle, 800),
    fecha, hora, dura: deLista(Number(d.dura), DURACIONES, 'cuánto dura'), lugar: opcional(d.lugar, 120), enlace,
    invitados, ...(para === 'yo' ? {} : { club: true }),
  };
  if (!['yo'].includes(para) && !e.lugar && !e.enlace) throw new HttpsError('invalid-argument', 'Di dónde es, o pon el enlace de la videollamada.');
  // Lo que solo ve uno mismo se apunta y ya está. Una reunión con más gente pasa por Alex.
  if (para === 'yo') return { ok: true, ...(await HACER.reunion(a.uid, e)) };
  const nombres = (await Promise.all(invitados.map((x) => db.doc(`socios/${x}`).get()))).map((x) => x.data()?.nombre).filter(Boolean);
  return pedir(a, 'reunion', e, {
    titulo: e.titulo, texto: e.detalle,
    puntos: [`${cuando(e).replace(/^./, (x) => x.toUpperCase())}`, e.lugar && `En ${e.lugar}`, enlace && `Por videollamada: ${enlace}`, para === 'invitados' ? `Invita a ${nombres.slice(0, 6).join(', ')}${nombres.length > 6 ? ` y ${nombres.length - 6} más` : ''}` : para === 'club' ? 'Reunión oficial del club' : 'Abierta a todos los socios'],
  });
});
HACER.reunion = async (uid, d) => {
  if (Date.parse(`${d.fecha}T12:00:00Z`) < Date.now() - 36 * 36e5) throw new HttpsError('failed-precondition', 'El día de esta reunión ya ha pasado.');
  const { invitados } = d, e = { ...d, van: [uid], noVan: [], cancelada: false, creado: ahora() };
  const ref = await db.collection('eventos').add(e);
  if (invitados.length) {
    const quien = e.club ? 'El Club del Constructor' : (await db.doc(`socios/${uid}`).get()).data()?.nombre || 'Un socio del club';
    const correos = await quierenReuniones(invitados);
    await Promise.all(correos.map((to) => enviar({
      a: to,
      asunto: `${quien} te invita a una reunión`,
      html: plantilla({
        titulo: `${quien} te invita`,
        parrafos: [`<b>${esc(e.titulo)}</b>`, `${esc(cuando(e))}${e.lugar ? ` · ${esc(e.lugar)}` : e.enlace ? ' · Por videollamada' : ''}`, 'Dile si vas o no puedes desde tu calendario.'],
        boton: { texto: 'Contestar', url: `${WEB_URL.value()}/#reuniones` },
      }),
    })));
  }
  return { id: ref.id };
};

/** Voy, no puedo, o quitar la respuesta. */
export const responderEvento = onCall(async (req) => {
  const a = socioActivo(req);
  const ref = db.doc(`eventos/${texto(req.data?.id, 'reunión', { max: 64 })}`);
  const r = deLista(req.data?.respuesta, ['si', 'no', ''], 'respuesta');
  await db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    const e = s.data();
    if (!s.exists || (e.para === 'yo') || (e.para === 'invitados' && !e.invitados.includes(a.uid) && e.autor !== a.uid)) throw new HttpsError('not-found', 'Esa reunión no existe.');
    if (e.cancelada) throw new HttpsError('failed-precondition', 'Esa reunión se ha anulado.');
    if (e.autor === a.uid) throw new HttpsError('failed-precondition', 'La convocas tú: si no puedes, anúlala.');
    tx.update(ref, {
      van: [...e.van.filter((x) => x !== a.uid), ...(r === 'si' ? [a.uid] : [])],
      noVan: [...e.noVan.filter((x) => x !== a.uid), ...(r === 'no' ? [a.uid] : [])],
    });
  });
  return { ok: true };
});

/** Anular una reunión (avisa a quien iba) o borrar un apunte propio. */
export const anularEvento = onCall(conCorreo, async (req) => {
  const a = socioActivo(req);
  const ref = db.doc(`eventos/${texto(req.data?.id, 'reunión', { max: 64 })}`);
  const s = await ref.get();
  const e = s.data();
  const equipo = ['admin', 'moderador'].includes(a.token.rol) && e?.para !== 'yo';
  if (!s.exists || (e.autor !== a.uid && !equipo)) throw new HttpsError('permission-denied', 'Solo puede anularla quien la convocó.');
  if (e.para === 'yo') { await ref.delete(); return { ok: true }; }
  if (e.cancelada) return { ok: true };
  await ref.update({ cancelada: true });
  const avisar = [...new Set([...e.van, ...e.invitados])].filter((u) => u !== a.uid && !e.noVan.includes(u));
  const correos = Date.parse(`${e.fecha}T23:59:59Z`) > Date.now() ? await quierenReuniones(avisar) : [];
  await Promise.all(correos.map((to) => enviar({
    a: to,
    asunto: `Se anula la reunión: ${e.titulo}`,
    html: plantilla({ titulo: 'Reunión anulada', parrafos: [`<b>${esc(e.titulo)}</b>`, `Era ${esc(cuando(e))}. Ya no hace falta que vayas.`], boton: { texto: 'Ver mi calendario', url: `${WEB_URL.value()}/#calendario` } }),
  })));
  return { ok: true };
});

// ── Contadores de la comunidad ──────────────────────────────────────────

const contar = (campo, n) => (e) => db.doc(`foro/${e.params.id}`).update({ [campo]: FieldValue.increment(n) }).catch(() => null);
export const likeSuma = onDocumentCreated('foro/{id}/likes/{uid}', contar('likes', 1));
export const likeResta = onDocumentDeleted('foro/{id}/likes/{uid}', contar('likes', -1));
export const comentarioSuma = onDocumentCreated('foro/{id}/comentarios/{c}', contar('comentarios', 1));
export const comentarioResta = onDocumentDeleted('foro/{id}/comentarios/{c}', async (e) => {
  await contar('comentarios', -1)(e);
  const c = e.data?.data();
  if (c?.autor) await restar(c.autor, 'ayudar', e.params.id);
});

/** Al borrar una publicación se van también sus respuestas, sus «buen trabajo» y sus fotos. */
export const publicacionBorrada = onDocumentDeleted('foro/{id}', async (e) => {
  const id = e.params.id;
  await db.recursiveDelete(db.doc(`foro/${id}`));
  const autor = e.data?.data()?.autor;
  if (autor) await restar(autor, 'obra', id);
  if (autor) await getStorage().bucket().deleteFiles({ prefix: `foro/${autor}/${id}` }).catch(() => null);
});

// ── Protección de datos (RGPD / LOPDGDD) ────────────────────────────────

/** Descargar todos mis datos (derecho de acceso y portabilidad). */
export const exportarMisDatos = onCall(async (req) => {
  const a = sesion(req);
  const json = (snap) => snap.docs.map((d) => ({ id: d.id, ...limpiarProfundo(d.data()) }));
  const [usuario, socio, foro, trabajos, conv, agenda, invitaciones, contratos, paginas, dudas, peticiones, revisiones, puntos, apuntes] = await Promise.all([
    db.doc(`usuarios/${a.uid}`).get(),
    db.doc(`socios/${a.uid}`).get(),
    db.collection('foro').where('autor', '==', a.uid).get(),
    db.collection('trabajos').where('autor', '==', a.uid).get(),
    db.collection('conversaciones').where('miembros', 'array-contains', a.uid).get(),
    db.collection('eventos').where('autor', '==', a.uid).get(),
    db.collection('eventos').where('invitados', 'array-contains', a.uid).get(),
    contratosDe(a.uid),
    paginasDe(a.uid),
    a.token.email_verified ? db.collection('dudas').where('email', '==', a.token.email).get() : { docs: [] },
    db.collection('aprobaciones').where('autor', '==', a.uid).get(),
    db.collection('revisiones').where('autor', '==', a.uid).get(),
    db.doc(`puntos/${a.uid}`).get(),
    db.collection(`puntos/${a.uid}/apuntes`).get(),
  ]);
  const mensajes = [];
  for (const c of conv.docs) {
    const m = await c.ref.collection('mensajes').where('autor', '==', a.uid).get();
    mensajes.push(...json(m).map((x) => ({ conversacion: c.id, ...x })));
  }
  return {
    generado: new Date().toISOString(),
    cuenta: { uid: a.uid, email: a.token.email },
    usuario: usuario.exists ? limpiarProfundo(usuario.data()) : null,
    ficha: socio.exists ? limpiarProfundo(socio.data()) : null,
    puntos: puntos.exists ? { ...limpiarProfundo(puntos.data()), apuntes: json(apuntes) } : null,
    publicaciones: json(foro),
    trabajos: json(trabajos),
    calendario: json(agenda),
    invitaciones: json(invitaciones).map(({ id, titulo, fecha, hora, lugar, van }) => ({ id, titulo, fecha, hora, lugar, voy: van.includes(a.uid) })),
    contratos: json(contratos),
    paginaWeb: json(paginas),
    dudas: json(dudas).map(({ duda, respuesta, creada }) => ({ duda, respuesta, creada })),
    // Lo que ha mandado a Alex y lo que su asistente opinó de ello.
    peticiones: json(peticiones).map(({ id, tipo, vista, estado, motivo, creada, decidida }) => ({ tipo, vista, estado, motivo, creada, decidida, asistente: json(revisiones).filter((r) => r.id === id).map(({ consejo, resumen, motivo: m }) => ({ consejo, resumen, motivo: m }))[0] || null })),
    mensajes,
  };
});

function limpiarProfundo(v) {
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(limpiarProfundo);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, limpiarProfundo(x)]));
  return v;
}

/** Borrar mi cuenta (derecho de supresión). Lo que otros necesitan ver queda anonimizado. */
export const borrarMiCuenta = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  if (req.data?.confirmo !== 'BORRAR') throw new HttpsError('failed-precondition', 'Escribe BORRAR para confirmar.');
  const uid = a.uid;
  const email = a.token.email;
  const anon = { autor: 'cuenta-borrada' };
  const posts = await db.collection('foro').where('autor', '==', uid).get();
  const comentarios = await db.collectionGroup('comentarios').where('autor', '==', uid).get();
  const trabajos = await db.collection('trabajos').where('autor', '==', uid).where('estado', '==', 'abierto').get();
  const writer = db.bulkWriter();
  posts.forEach((d) => writer.update(d.ref, { ...anon, fotos: [] }));
  comentarios.forEach((d) => writer.update(d.ref, anon));
  trabajos.forEach((d) => writer.delete(d.ref));
  const eventos = await db.collection('eventos').where('autor', '==', uid).get();
  eventos.forEach((d) => writer.delete(d.ref));
  const vistos = new Set(eventos.docs.map((d) => d.id));
  for (const campo of ['invitados', 'van', 'noVan']) {
    const s = await db.collection('eventos').where(campo, 'array-contains', uid).get();
    s.docs.filter((d) => !vistos.has(d.id)).forEach((d) => {
      vistos.add(d.id);
      writer.update(d.ref, { invitados: FieldValue.arrayRemove(uid), van: FieldValue.arrayRemove(uid), noVan: FieldValue.arrayRemove(uid) });
    });
  }
  // Los contratos a medias se borran. Los firmados se guardan: la otra parte los necesita y la ley obliga a conservarlos.
  const contratos = await contratosDe(uid);
  contratos.docs.filter((d) => !['firmado', 'terminado'].includes(d.data().estado)).forEach((d) => {
    writer.delete(d.ref.collection('privado').doc('pruebas'));
    writer.delete(d.ref);
  });
  // Lo que dejó por el asistente de la web: sus dudas y su petición de alta.
  for (const c of ['dudas', 'altas']) (await db.collection(c).where('email', '==', email).get()).forEach((d) => writer.delete(d.ref));
  await db.recursiveDelete(db.doc(`puntos/${uid}`));
  await fueraDelRanking(uid);
  for (const c of ['aprobaciones', 'revisiones', 'respuestas']) (await db.collection(c).where('autor', '==', uid).get()).forEach((d) => writer.delete(d.ref));
  (await paginasDe(uid)).forEach((d) => writer.delete(d.ref));
  writer.delete(db.doc(`socios/${uid}`));
  writer.delete(db.doc(`usuarios/${uid}`));
  await writer.close();
  await getStorage().bucket().deleteFiles({ prefix: `socios/${uid}/` }).catch(() => null);
  await getStorage().bucket().deleteFiles({ prefix: `foro/${uid}/` }).catch(() => null);
  await auditar('sistema', 'cuenta-borrada', { uid });
  await auth.deleteUser(uid);
  await enviar({ a: email, asunto: 'Hemos borrado tu cuenta', html: plantilla({ titulo: 'Cuenta borrada', parrafos: ['Hemos borrado tu cuenta y tu ficha del Club del Constructor. Gracias por haber formado parte.'] }) });
  return { ok: true };
});
