// Las altas de socios. Dos caminos y un mismo final: la persona rellena su ficha en la web,
// o se la prepara el asistente y ella la confirma desde su correo. Entra sola: el asistente la mira y se lo cuenta a Alex.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { createHash, randomBytes } from 'node:crypto';
import { db, auth, conCorreo, ahora, verificada, texto, opcional, correo, deLista, orden, admins, limitar } from './base.js';
import { WEB_URL, enviar, plantilla, esc, NO_SALE, sinCupo } from './correo.js';
import { GREMIOS, ZONAS, leerZonas, DECALOGO, DECALOGO_VERSION } from './club.js';
import { pdfDecalogo, PDF_DECALOGO } from './decalogo-pdf.js';
import { marcarCharla } from './charlas.js';
import { mirarAlta } from './aprobaciones.js';

/** Comprueba la ficha que llega de la web y la deja como se guarda. */
function leerFicha(d) {
  const gremios = Array.isArray(d.gremios) ? [...new Set(d.gremios)].slice(0, GREMIOS.length) : [];
  if (!gremios.length || gremios.some((g) => !GREMIOS.includes(g))) throw new HttpsError('invalid-argument', 'Elige al menos un oficio.');
  return {
    nombre: texto(d.nombre, 'nombre de empresa', { min: 2, max: 80 }),
    tipo: deLista(d.tipo, ['empresa', 'autonomo'], 'tipo'),
    gremios,
    sistemas: Array.isArray(d.sistemas) ? d.sistemas.slice(0, 7).map(String) : [],
    zona: deLista(d.zona, ZONAS, 'municipio'), zonas: leerZonas(d),
    tamano: opcional(d.tamano, 10),
    anos: Math.max(0, Math.min(99, parseInt(d.anos, 10) || 0)),
    web: opcional(d.web, 120),
    sobre: opcional(d.sobre, 1500),
    servicios: Array.isArray(d.servicios) ? d.servicios.slice(0, 8).map((s) => opcional(s, 80)).filter(Boolean) : [],
    disponible: true, estadoAgenda: 'Disponible', logo: '', fotos: [],
  };
}
function comprobarFirma(d) {
  if (d.decalogo !== DECALOGO_VERSION) throw new HttpsError('failed-precondition', 'Firma la versión vigente del decálogo.');
  if (d.aceptaCondiciones !== true || d.aceptaPrivacidad !== true) {
    throw new HttpsError('failed-precondition', 'Tienes que aceptar las condiciones y la política de privacidad.');
  }
  return texto(d.firma, 'nombre de quien firma', { min: 3, max: 80 });
}
function comprobarRol(prev) {
  if (prev.rol === 'socio' || prev.rol === 'moderador') throw new HttpsError('already-exists', 'Ya eres socio del club.');
  if (prev.rol === 'pausado') throw new HttpsError('permission-denied', 'Tu cuenta está en pausa. Escríbenos para hablarlo.');
}

/** El decálogo llega siempre a quien lo firma: las 10 normas en el correo y el PDF firmado, adjunto. */
async function mandarDecalogo(email, firmado, { asunto, titulo, parrafos }) {
  // Si el PDF fallara, el correo sale igual: las normas van escritas dentro.
  const pdf = await pdfDecalogo(firmado).catch((e) => { logger.error('Decálogo en PDF', e); return null; });
  return enviar({
    a: email, asunto, deAlex: true, adjuntos: pdf ? [{ nombre: PDF_DECALOGO, datos: pdf }] : [],
    html: plantilla({ titulo, parrafos, deAlex: true, boton: { texto: 'Entrar en la plataforma', url: `${WEB_URL.value()}/#panel` }, lista: DECALOGO, nota: 'Guarda este correo. También puedes descargar tu decálogo cuando quieras en la plataforma, en «Mis datos».' }),
  });
}

/** Alex se entera de quién entra sin que le lleguen cuarenta correos: como mucho uno cada dos horas, con todos los que han entrado entre medias.
    Sin `ficha`, manda los que estén apuntados si ya toca (lo llama el reloj, para que no se quede nadie sin contar). */
export async function avisarEntrada(ficha) {
  const ref = db.doc('limites/altas_aviso'), yo = ficha ? [`${ficha.nombre} (${ficha.zona})`] : [];
  const l = await db.runTransaction(async (tx) => {
    const x = (await tx.get(ref)).data() || {}, van = [...(x.van || []), ...yo].slice(-60);
    if (!van.length) return null;
    const toca = Date.now() - (x.t?.toMillis?.() || 0) > 2 * 36e5;
    tx.set(ref, toca ? { t: ahora(), van: [] } : { t: x.t, van });
    return toca ? van : null;
  });
  if (!l) return;
  await enviar({
    a: admins(), asunto: l.length === 1 ? `Socio nuevo: ${l[0]}` : `Han entrado ${l.length} socios nuevos`,
    html: plantilla({ titulo: l.length === 1 ? 'Ha entrado un socio nuevo' : `Han entrado <b>${l.length} socios</b>`, parrafos: [l.map((x) => `<b>${esc(x)}</b>`).join('<br>'), 'Ya están dentro y han firmado las 10 normas. No tienes que hacer nada. Si alguno no te encaja, lo quitas desde tu panel.'],
      boton: { texto: 'Ver quién ha entrado', url: `${WEB_URL.value()}/#altas` }, pie: 'Te escribe tu asistente. Si entran más seguidos, te los cuento juntos.' }),
  });
}

/** Guarda el alta, pone el rol y avisa a la persona y al equipo. */
async function guardarAlta(uid, email, { ficha, firma, firmadoEn, comunicaciones, textoVersion, asistente = false }) {
  const ref = db.doc(`usuarios/${uid}`);
  const prev = (await ref.get()).data() || {};
  comprobarRol(prev);
  const rol = prev.rol === 'admin' ? 'admin' : 'socio';
  const plan = prev.plan || 'gratis';
  const mira = rol === 'admin' ? { entra: true } : await mirarAlta(uid, ficha);
  const estado = mira.entra ? 'activo' : 'pendiente';
  const cuando = firmadoEn || Timestamp.now();
  await db.batch()
    .set(ref, {
      email: email.toLowerCase(), rol, plan, estado, alta: ahora(), porAsistente: asistente, ...(mira.entra ? {} : { espera: true }),
      ...(prev.creado ? {} : { creado: ahora(), avisos: { solicitudes: true, comunidad: true, reuniones: true } }),
      decalogo: { version: DECALOGO_VERSION, firmadoPor: firma, firmadoEn: cuando, ...(asistente ? { confirmadoEn: ahora() } : {}) },
      consentimientos: { condiciones: cuando, privacidad: cuando, comunicaciones: comunicaciones === true, textoVersion: textoVersion || DECALOGO_VERSION },
    }, { merge: true })
    .set(db.doc(`socios/${uid}`), { ...ficha, plan, orden: orden(plan), valoracion: { suma: 0, n: 0 }, estado, verificado: false, creado: ahora(), actualizado: ahora() })
    .commit();
  // El porqué solo lo lee Alex.
  if (!mira.entra) await db.doc(`revisiones/alta_${uid}`).set({ consejo: 'mirar', resumen: '', motivo: mira.motivo, tipo: 'alta', autor: uid, cuando: ahora() });
  await auth.setCustomUserClaims(uid, { rol, plan });

  await Promise.all([
    mandarDecalogo(email, { empresa: ficha.nombre, firma, en: cuando }, {
      asunto: 'Bienvenido al Club del Constructor: tu decálogo firmado',
      titulo: `Bienvenido, <b>${esc(ficha.nombre)}</b>`,
      parrafos: [
        'Soy Alex Castells. Gracias por entrar en el club.',
        `${estado === 'activo' ? 'Ya estás dentro y tu ficha ya sale en el directorio.' : 'Ya puedes entrar en la plataforma. Tengo que echar un vistazo a tu ficha antes de que salga en el directorio; te aviso por correo.'} Lo primero, <b>preséntate a los demás</b>. Con dos frases basta.`,
        `Estas son las <b>10 normas</b> que has firmado. Las tienes también en PDF, con tu nombre y la fecha.`,
      ],
    }),
    rol === 'admin' ? null : mira.entra ? avisarEntrada(ficha) : enviar({
      urgente: true, a: admins(),
      asunto: `Mira esta alta: ${ficha.nombre}`,
      html: plantilla({
        titulo: 'Esta alta te la dejo a ti',
        parrafos: [`<b>${esc(ficha.nombre)}</b> (${esc(ficha.zona)}) ha firmado las 10 normas.`, `No la he dejado pasar sola. ${esc(mira.motivo)}`],
        boton: { texto: 'Decidir', url: `${WEB_URL.value()}/#altas` }, pie: 'Te escribe tu asistente.',
      }),
    }),
  ]);
}

/** Quien se apuntó antes de que las altas fueran automáticas y seguía esperando: entra igual que los demás. */
export async function pasarEsperando(uids) {
  for (const uid of uids) {
    const ref = db.doc(`socios/${uid}`), f = (await ref.get()).data();
    if (f?.estado !== 'pendiente') continue;
    const m = await mirarAlta(uid, f);
    const lote = db.batch().update(db.doc(`usuarios/${uid}`), m.entra ? { estado: 'activo' } : { espera: true });
    if (m.entra) lote.update(ref, { estado: 'activo', actualizado: ahora() });
    else lote.set(db.doc(`revisiones/alta_${uid}`), { consejo: 'mirar', resumen: '', motivo: m.motivo, tipo: 'alta', autor: uid, cuando: ahora() });
    await lote.commit();
  }
}

/** Alta como socio desde la web: ficha, firma del decálogo y consentimientos. */
export const completarAlta = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  const d = req.data || {};
  const firma = comprobarFirma(d);
  await guardarAlta(a.uid, a.token.email, { ficha: leerFicha(d), firma, comunicaciones: d.comunicaciones, textoVersion: opcional(d.textoVersion, 20) });
  return { ok: true, refrescar: true };
});

// ── El decálogo de quien ya está dentro ─────────────────────────────────
/** Firma quien tiene ficha pero aún no ha firmado (la que prepara el club, o una versión nueva de las normas). */
export const firmarDecalogo = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  const firma = comprobarFirma(req.data || {});
  const ref = db.doc(`usuarios/${a.uid}`), refFicha = db.doc(`socios/${a.uid}`);
  const en = Timestamp.now();
  const empresa = await db.runTransaction(async (tx) => {
    const [u, f] = [await tx.get(ref), await tx.get(refFicha)];
    if (!f.exists) throw new HttpsError('failed-precondition', 'Primero crea la ficha de tu empresa.');
    if (u.data()?.decalogo?.version === DECALOGO_VERSION) throw new HttpsError('already-exists', 'Ya habías firmado el decálogo.');
    tx.set(ref, { decalogo: { version: DECALOGO_VERSION, firmadoPor: firma, firmadoEn: en }, consentimientos: { condiciones: en, privacidad: en } }, { merge: true });
    tx.update(refFicha, { sinFirma: FieldValue.delete(), actualizado: ahora() });
    return f.data().nombre;
  });
  await mandarDecalogo(a.token.email, { empresa, firma, en }, {
    asunto: 'Tu decálogo firmado · El Club del Constructor',
    titulo: 'Tu decálogo, <b>firmado</b>',
    parrafos: [`<b>${esc(firma)}</b> ha firmado por <b>${esc(empresa)}</b>. Estas son las 10 normas. Las tienes también en PDF.`],
  });
  return { ok: true };
});

/** Descarga su decálogo firmado. */
export const miDecalogo = onCall(async (req) => {
  const a = verificada(req);
  const [u, f] = await Promise.all([db.doc(`usuarios/${a.uid}`).get(), db.doc(`socios/${a.uid}`).get()]);
  const d = u.data()?.decalogo;
  if (!d?.firmadoEn) throw new HttpsError('failed-precondition', 'Todavía no has firmado el decálogo.');
  return { nombre: PDF_DECALOGO, pdf: (await pdfDecalogo({ empresa: f.data()?.nombre || '', firma: d.firmadoPor, en: d.firmadoEn })).toString('base64') };
});

// ── El alta que prepara el asistente ────────────────────────────────────
// Hasta que la persona no abre el enlace de su correo no hay cuenta ni firma que valga: así nadie da de alta a otro.
const DIAS = 7;
const clave = (llave) => createHash('sha256').update(llave).digest('hex');
const mandarYaTienes = (email) => enviar({
  urgente: true, a: email, asunto: 'Ya tienes cuenta en El Club del Constructor',
  html: plantilla({ titulo: 'Ya tienes cuenta', parrafos: ['Nos han pedido un alta con este correo, y ya tiene cuenta en el club. Entra con tu contraseña. Si no te acuerdas, pulsa «¿Olvidaste la contraseña?».', 'Si no has sido tú, ignora este correo: no ha cambiado nada.'], boton: { texto: 'Entrar', url: `${WEB_URL.value()}/#entrar` } }),
});

export const pedirAlta = onCall(conCorreo, async (req) => {
  const d = req.data || {};
  if (d.web) return { ok: true }; // Campo trampa: solo lo rellenan los robots.
  const firma = comprobarFirma(d);
  const ficha = leerFicha({ nombre: d.nombre, tipo: d.tipo, gremios: d.gremios, zona: d.zona, zonas: d.zonas });
  const email = correo(d.email);
  // Holgado a propósito: un grupo entero puede apuntarse desde el mismo wifi. A una misma dirección, solo cuatro.
  await limitar(req, 'alta', 80, 'Ya has pedido varias altas hoy. Mira tu correo o prueba mañana.');
  await limitar({ rawRequest: { ip: email } }, 'alta-correo', 4, 'Ya te hemos mandado varios correos hoy. Mira en «Spam» o prueba mañana.');

  const uid = await auth.getUserByEmail(email).then((u) => u.uid, () => null);
  const cuenta = uid ? (await db.doc(`usuarios/${uid}`).get()).data() : null;
  // Nunca dice si la cuenta existe: eso solo lo sabe quien abre el correo.
  if (cuenta?.rol) { await mandarYaTienes(email); return { ok: true }; }

  const llave = randomBytes(32).toString('hex');
  const antes = await db.collection('altas').where('email', '==', email).get();
  const lote = db.batch();
  antes.docs.filter((x) => x.data().estado === 'esperando').forEach((x) => lote.delete(x.ref));
  lote.set(db.doc(`altas/${clave(llave)}`), {
    email, ficha, firma, firmadoEn: Timestamp.now(), estado: 'esperando', creada: ahora(), caduca: Timestamp.fromMillis(Date.now() + DIAS * 864e5),
  });
  await lote.commit();
  await marcarCharla(d.charla, { resultado: 'alta', quien: 'constructor', nombre: firma, empresa: ficha.nombre });
  const sale = await enviar({
    urgente: true, a: email, asunto: 'Confirma tu alta · El Club del Constructor',
    html: plantilla({
      titulo: 'Tu alta está <b>casi lista</b>',
      parrafos: [
        `<b>${esc(ficha.nombre)}</b>, en ${esc(ficha.zona)}. Firma las 10 normas: <b>${esc(firma)}</b>.`,
        'Pulsa el botón, elige una contraseña y ya estás dentro. Al hacerlo confirmas estos datos y tu firma.',
      ],
      boton: { texto: 'Confirmar mi alta', url: `${WEB_URL.value()}/#confirmar-${llave}` },
      nota: `El enlace vale ${DIAS} días. Si no has pedido entrar en el club, ignora este correo: no se crea ninguna cuenta.`,
    }),
  });
  if (!sale) throw new HttpsError('unavailable', (await sinCupo()) ? 'Hoy se ha apuntado mucha gente y este correo no puede salir. Apúntate desde «Únete gratis»: es igual de rápido.' : NO_SALE);
  return { ok: true };
});

async function altaDe(llave) {
  if (typeof llave !== 'string' || !/^[0-9a-f]{64}$/.test(llave)) throw new HttpsError('not-found', 'Este enlace no es válido.');
  const s = await db.doc(`altas/${clave(llave)}`).get();
  const a = s.data();
  if (!a || a.caduca.toMillis() < Date.now()) throw new HttpsError('not-found', 'Este enlace ya no vale. Pide el alta otra vez, son dos minutos.');
  return { ref: s.ref, a };
}

/** Lo que ve quien abre el enlace de su correo. */
export const verAlta = onCall(async (req) => {
  await limitar(req, 'ver-alta', 600, 'Demasiados intentos. Prueba mañana.');
  const { a } = await altaDe(req.data?.llave);
  return { email: a.email, nombre: a.ficha.nombre, zona: a.ficha.zona, zonas: a.ficha.zonas || [], tipo: a.ficha.tipo, gremios: a.ficha.gremios, firma: a.firma, hecha: a.estado === 'hecha' };
});

/** Elige contraseña: se crea la cuenta con el correo ya confirmado y queda dentro del club. */
export const confirmarAlta = onCall(conCorreo, async (req) => {
  await limitar(req, 'confirmar-alta', 200, 'Demasiados intentos. Prueba mañana.');
  const pass = req.data?.pass;
  if (typeof pass !== 'string' || pass.length < 8 || pass.length > 128) throw new HttpsError('invalid-argument', 'La contraseña necesita al menos 8 caracteres.');
  const { ref, a } = await altaDe(req.data?.llave);
  // Solo una vez, aunque se pulse dos veces seguidas.
  await db.runTransaction(async (tx) => {
    if ((await tx.get(ref)).data()?.estado !== 'esperando') throw new HttpsError('failed-precondition', 'Esta alta ya está confirmada. Entra con tu contraseña.');
    tx.update(ref, { estado: 'confirmando' });
  });
  try {
    // Si entretanto empezó una cuenta por su lado, se aprovecha: el correo es suyo, lo acaba de demostrar.
    const ya = await auth.getUserByEmail(a.email).catch(() => null);
    if (ya) {
      comprobarRol((await db.doc(`usuarios/${ya.uid}`).get()).data() || {});
      await auth.updateUser(ya.uid, { password: pass, emailVerified: true });
    }
    const uid = ya?.uid || (await auth.createUser({ email: a.email, password: pass, emailVerified: true })).uid;
    await guardarAlta(uid, a.email, { ficha: a.ficha, firma: a.firma, firmadoEn: a.firmadoEn, comunicaciones: false, asistente: true });
  } catch (e) {
    await ref.update({ estado: 'esperando' });
    throw e;
  }
  await ref.update({ estado: 'hecha' });
  return { ok: true, email: a.email };
});
