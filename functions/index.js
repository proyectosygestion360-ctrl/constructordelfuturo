// Servidor del Club del Constructor (Cloud Functions, Madrid).
//
// Aquí viven las reglas del club que no se pueden dejar en manos del navegador:
// altas con firma del decálogo, roles y planes, solicitudes de clientes
// (el club elige una sola empresa, 48 h de ventaja para VIP), valoraciones solo después de
// una obra cerrada, y los derechos de protección de datos (descargar y borrar).
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated, onDocumentDeleted } from 'firebase-functions/v2/firestore';
import { setGlobalOptions } from 'firebase-functions/v2';
import { defineString } from 'firebase-functions/params';
import { createHash } from 'node:crypto';
import { RESEND_API_KEY, WEB_URL, enviar, plantilla, esc } from './correo.js';
import { GREMIOS, ZONAS, DECALOGO_VERSION, HORAS_VIP, PLANES } from './club.js';

initializeApp();
setGlobalOptions({ region: 'europe-southwest1', maxInstances: 10 });
const db = getFirestore();
const auth = getAuth();

/** Correos de administración, separados por comas. Quien entra con uno de ellos es admin. */
const ADMINS = defineString('ADMINS', { default: '' });
const admins = () => ADMINS.value().toLowerCase().split(/[\s,;]+/)
  .map((t) => t.replace(/^[<"'(\[]+|[>"')\].]+$/g, '').replace(/^mailto:/, ''))
  .filter((t) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(t));

const conCorreo = { secrets: [RESEND_API_KEY] };
const ahora = () => FieldValue.serverTimestamp();

// ── Comprobaciones comunes ──────────────────────────────────────────────

function sesion(req) {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Tienes que entrar con tu cuenta.');
  return req.auth;
}
function verificada(req) {
  const a = sesion(req);
  if (!a.token.email_verified) throw new HttpsError('failed-precondition', 'Confirma tu correo antes de seguir.');
  return a;
}
function staff(req) {
  const a = verificada(req);
  if (!['admin', 'moderador'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Solo para el equipo del club.');
  return a;
}
function admin(req) {
  const a = verificada(req);
  if (a.token.rol !== 'admin') throw new HttpsError('permission-denied', 'Solo para administradores.');
  return a;
}
function texto(v, campo, { min = 1, max = 500 } = {}) {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length < min || s.length > max) throw new HttpsError('invalid-argument', `Revisa el campo «${campo}».`);
  return s;
}
function opcional(v, max = 500) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}
function correo(v) {
  const s = texto(v, 'correo', { max: 160 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) throw new HttpsError('invalid-argument', 'El correo no parece válido.');
  return s;
}
function deLista(v, lista, campo) {
  if (!lista.includes(v)) throw new HttpsError('invalid-argument', `Elige un valor válido en «${campo}».`);
  return v;
}
const orden = (plan, val = { suma: 0, n: 0 }) => PLANES[plan].orden * 10 + (val.n ? val.suma / val.n : 0);

async function auditar(quien, accion, detalle) {
  await db.collection('auditoria').add({ quien, accion, detalle, cuando: ahora() });
}
async function correosDe(uids) {
  const res = await Promise.all(uids.map((u) => auth.getUser(u).then((x) => x.email).catch(() => null)));
  return res.filter(Boolean);
}
async function correosStaff() {
  const snap = await db.collection('usuarios').where('rol', 'in', ['admin', 'moderador']).get();
  return [...new Set([...snap.docs.map((d) => d.data().email), ...admins()])].filter(Boolean);
}

// ── Sesión y altas ──────────────────────────────────────────────────────

/** Se llama al entrar. Crea la cuenta privada si no existe y da rol de admin a los correos de administración. */
export const miSesion = onCall(async (req) => {
  const a = sesion(req);
  const ref = db.doc(`usuarios/${a.uid}`);
  const snap = await ref.get();
  const email = (a.token.email || '').toLowerCase();
  if (!snap.exists) {
    await ref.set({ email, rol: null, plan: null, estado: 'sin-alta', creado: ahora(), avisos: { solicitudes: true, comunidad: true, reuniones: true } });
  }
  let data = (await ref.get()).data();
  if (a.token.email_verified && admins().includes(email) && data.rol !== 'admin') {
    await ref.update({ rol: 'admin', plan: data.plan || 'vip', estado: data.estado === 'sin-alta' ? 'activo' : data.estado });
    await auth.setCustomUserClaims(a.uid, { rol: 'admin', plan: data.plan || 'vip' });
    await auditar('sistema', 'admin-inicial', { uid: a.uid, email });
    data = (await ref.get()).data();
    return { ...limpiar(data), refrescar: true };
  }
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
  const link = await auth.generateEmailVerificationLink(a.token.email, { url: `${WEB_URL.value()}/#alta` });
  await enviar({
    a: a.token.email,
    asunto: 'Confirma tu correo · El Club del Constructor',
    html: plantilla({
      titulo: 'Confirma tu <b>correo</b>',
      parrafos: ['Un clic y seguimos con tu alta en el club.', 'Si no has pedido entrar en El Club del Constructor, ignora este correo.'],
      boton: { texto: 'Confirmar mi correo', url: link },
    }),
  });
  return { enviado: true };
});

/** Correo para cambiar la contraseña, con la marca del club. Nunca dice si la cuenta existe. */
export const recuperarClave = onCall(conCorreo, async (req) => {
  const email = String(req.data?.email || '').trim().toLowerCase();
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) throw new HttpsError('invalid-argument', 'Escribe un correo válido.');
  // Como mucho un correo por minuto a la misma dirección.
  const freno = db.doc(`limites/clave-${createHash('sha256').update(email).digest('hex').slice(0, 32)}`);
  const ultimo = (await freno.get()).data()?.t?.toMillis?.() || 0;
  if (Date.now() - ultimo < 60_000) return { ok: true };
  await freno.set({ t: FieldValue.serverTimestamp() });
  let link;
  try { link = await auth.generatePasswordResetLink(email); } catch { return { ok: true }; }
  link = /[?&]lang=/.test(link) ? link.replace(/([?&])lang=[^&]*/, '$1lang=es') : `${link}&lang=es`;
  await enviar({
    a: email,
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

/** Alta como socio: ficha, firma del decálogo y consentimientos. */
export const completarAlta = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  const d = req.data || {};
  if (d.decalogo !== DECALOGO_VERSION) throw new HttpsError('failed-precondition', 'Firma la versión vigente del decálogo.');
  if (d.aceptaCondiciones !== true || d.aceptaPrivacidad !== true) {
    throw new HttpsError('failed-precondition', 'Tienes que aceptar las condiciones y la política de privacidad.');
  }
  const gremios = Array.isArray(d.gremios) ? [...new Set(d.gremios)].slice(0, 8) : [];
  if (!gremios.length || gremios.some((g) => !GREMIOS.includes(g))) throw new HttpsError('invalid-argument', 'Elige al menos un oficio.');
  const ficha = {
    nombre: texto(d.nombre, 'nombre de empresa', { min: 2, max: 80 }),
    tipo: deLista(d.tipo, ['empresa', 'autonomo'], 'tipo'),
    gremios,
    sistemas: Array.isArray(d.sistemas) ? d.sistemas.slice(0, 7).map(String) : [],
    zona: deLista(d.zona, ZONAS, 'municipio'),
    tamano: opcional(d.tamano, 10),
    anos: Math.max(0, Math.min(99, parseInt(d.anos, 10) || 0)),
    web: opcional(d.web, 120),
    sobre: opcional(d.sobre, 1500),
    servicios: Array.isArray(d.servicios) ? d.servicios.slice(0, 8).map((s) => opcional(s, 80)).filter(Boolean) : [],
    disponible: true,
    estadoAgenda: 'Disponible',
    logo: '',
    fotos: [],
  };
  const firma = texto(d.firma, 'nombre de quien firma', { min: 3, max: 80 });
  const ref = db.doc(`usuarios/${a.uid}`);
  const prev = (await ref.get()).data() || {};
  if (prev.rol === 'socio' || prev.rol === 'moderador') throw new HttpsError('already-exists', 'Ya eres socio del club.');
  if (prev.rol === 'pausado') throw new HttpsError('permission-denied', 'Tu cuenta está en pausa. Escríbenos para hablarlo.');
  const rol = prev.rol === 'admin' ? 'admin' : 'socio';
  const plan = prev.plan || 'gratis';
  const batch = db.batch();
  batch.set(ref, {
    email: a.token.email.toLowerCase(), rol, plan, estado: rol === 'admin' ? 'activo' : 'pendiente',
    decalogo: { version: DECALOGO_VERSION, firmadoPor: firma, firmadoEn: ahora() },
    consentimientos: {
      condiciones: ahora(), privacidad: ahora(), comunicaciones: d.comunicaciones === true,
      textoVersion: d.textoVersion || DECALOGO_VERSION,
    },
    alta: ahora(),
  }, { merge: true });
  batch.set(db.doc(`socios/${a.uid}`), {
    ...ficha, plan, orden: orden(plan), valoracion: { suma: 0, n: 0 },
    estado: rol === 'admin' ? 'activo' : 'pendiente', verificado: false, creado: ahora(), actualizado: ahora(),
  });
  await batch.commit();
  await auth.setCustomUserClaims(a.uid, { rol, plan });

  await Promise.all([
    enviar({
      a: a.token.email,
      asunto: 'Bienvenido al Club del Constructor',
      html: plantilla({
        titulo: `Bienvenido, ${esc(ficha.nombre)}`,
        parrafos: [
          'Has firmado el decálogo del club. Ya puedes entrar en la plataforma, completar tu ficha con fotos y hablar con otros socios.',
          'Revisamos cada alta a mano. En cuanto la aprobemos, tu ficha aparecerá en el directorio público.',
        ],
        boton: { texto: 'Entrar en la plataforma', url: `${WEB_URL.value()}/#panel` },
      }),
    }),
    correosStaff().then((to) => enviar({
      a: to,
      asunto: `Nueva alta pendiente: ${ficha.nombre}`,
      html: plantilla({
        titulo: 'Nueva alta pendiente',
        parrafos: [`<b>${esc(ficha.nombre)}</b> (${esc(ficha.zona)}) ha firmado el decálogo y espera aprobación.`],
        boton: { texto: 'Revisar altas', url: `${WEB_URL.value()}/#admin` },
      }),
    })),
  ]);
  return { ok: true, refrescar: true };
});

// ── Administración ──────────────────────────────────────────────────────

/** Aprobar, rechazar o suspender un socio. */
export const decidirSocio = onCall(conCorreo, async (req) => {
  const a = staff(req);
  const { uid, decision, motivo } = req.data || {};
  const estado = deLista(decision, ['activo', 'rechazado', 'suspendido'], 'decisión');
  const ref = db.doc(`socios/${texto(uid, 'socio', { max: 128 })}`);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Ese socio no existe.');
  // Un socio suspendido o rechazado deja de tener acceso a la plataforma; el equipo conserva su rol.
  const user = await auth.getUser(uid);
  const claims = user.customClaims || {};
  const rol = ['admin', 'moderador'].includes(claims.rol) ? claims.rol : estado === 'activo' ? 'socio' : 'pausado';
  await db.batch()
    .update(ref, { estado, verificado: estado === 'activo', actualizado: ahora() })
    .update(db.doc(`usuarios/${uid}`), { estado, rol })
    .commit();
  await auth.setCustomUserClaims(uid, { ...claims, rol });
  await auditar(a.uid, `socio-${estado}`, { uid, motivo: opcional(motivo, 300) });
  const [email] = await correosDe([uid]);
  const nombre = esc(snap.data().nombre);
  const textos = {
    activo: ['Tu ficha ya es pública', [`${nombre} ya aparece en el directorio del club. Gracias por firmar el decálogo.`]],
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

/** Cambiar el rol (socio, moderador, admin). */
export const cambiarRol = onCall(async (req) => {
  const a = admin(req);
  const uid = texto(req.data?.uid, 'persona', { max: 128 });
  const rol = deLista(req.data?.rol, ['socio', 'moderador', 'admin'], 'rol');
  if (uid === a.uid && rol !== 'admin') throw new HttpsError('failed-precondition', 'No puedes quitarte el rol de admin a ti mismo.');
  const user = await auth.getUser(uid);
  await auth.setCustomUserClaims(uid, { ...(user.customClaims || {}), rol });
  await db.doc(`usuarios/${uid}`).update({ rol });
  await auditar(a.uid, 'cambiar-rol', { uid, rol });
  return { ok: true };
});

/** Un socio pide subir de plan. Mientras no haya cobro automático, el equipo lo activa a mano. */
export const pedirPlan = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  if (!['socio', 'moderador', 'admin'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Solo para socios del club.');
  const plan = deLista(req.data?.plan, ['premium', 'vip'], 'plan');
  const socio = (await db.doc(`socios/${a.uid}`).get()).data() || {};
  await db.doc(`usuarios/${a.uid}`).update({ planPedido: { plan, cuando: ahora() } });
  await auditar(a.uid, 'pedir-plan', { plan });
  await correosStaff().then((to) => enviar({
    a: to,
    asunto: `${socio.nombre || a.token.email} quiere el plan ${plan === 'vip' ? 'VIP' : 'Premium'}`,
    html: plantilla({
      titulo: 'Petición de plan',
      parrafos: [`<b>${esc(socio.nombre || '')}</b> (${esc(a.token.email)}) pide el plan <b>${plan === 'vip' ? 'VIP' : 'Premium'}</b>.`,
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
  const ip = req.rawRequest?.ip || 'desconocida';
  const dia = new Date().toISOString().slice(0, 10);
  const clave = createHash('sha256').update(`${ip}|${dia}`).digest('hex').slice(0, 32);
  const limite = db.doc(`limites/${clave}`);
  await db.runTransaction(async (tx) => {
    const n = (await tx.get(limite)).data()?.n || 0;
    if (n >= 5) throw new HttpsError('resource-exhausted', 'Has enviado varias solicitudes hoy. Escríbenos si necesitas más.');
    tx.set(limite, { n: n + 1, caduca: Timestamp.fromMillis(Date.now() + 2 * 864e5) }, { merge: true });
  });

  const obra = {
    gremio: deLista(d.gremio, GREMIOS, 'tipo de obra'),
    zona: deLista(d.zona, ZONAS, 'municipio'),
    descripcion: texto(d.descripcion, 'descripción', { min: 15, max: 2000 }),
    presupuesto: opcional(d.presupuesto, 40),
    plazo: opcional(d.plazo, 40),
  };
  const contacto = {
    nombre: texto(d.nombre, 'nombre', { min: 2, max: 80 }),
    email: correo(d.email),
    telefono: opcional(d.telefono, 30),
    consentimiento: { privacidad: ahora(), texto: 'Acepto que el club dé mis datos a la empresa socia que elija para mi obra, y a otra si esa no me encaja.' },
  };
  const ref = db.collection('solicitudes').doc();
  // Se borran solas a los 24 meses (política de privacidad).
  const caduca = Timestamp.fromMillis(Date.now() + 730 * 864e5);
  await db.batch()
    .set(ref, { obra, origen: deDonde(d.origen), estado: 'nueva', tomadaPor: [], interesados: [], creada: ahora(), publicadaEn: null, caduca })
    .set(ref.collection('privado').doc('contacto'), { ...contacto, caduca })
    .commit();

  await Promise.all([
    enviar({
      a: contacto.email,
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
    }),
    correosStaff().then((to) => enviar({
      a: to,
      asunto: `Nueva solicitud de cliente en ${obra.zona}`,
      html: plantilla({ titulo: 'Nueva solicitud de cliente', parrafos: [esc(obra.descripcion)], boton: { texto: 'Elegir empresa', url: `${WEB_URL.value()}/#clientes` } }),
    })),
  ]);
  return { ok: true, id: ref.id };
});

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
  const vip = await db.collection('socios').where('estado', '==', 'activo').where('plan', '==', 'vip').where('gremios', 'array-contains', gremio).get();
  const avisados = vip.docs.map((d) => d.id);
  const prefs = await Promise.all(avisados.map((u) => db.doc(`usuarios/${u}`).get()));
  const quieren = avisados.filter((_, i) => prefs[i].data()?.avisos?.solicitudes !== false);
  const correos = await correosDe(quieren);
  await Promise.all(correos.map((to) => enviar({
    a: to,
    asunto: `Solicitud nueva en ${zona} · 48 h solo para VIP`,
    html: plantilla({
      titulo: 'Tienes 48 horas de ventaja',
      parrafos: [esc(descripcion.slice(0, 280)), 'Si te interesa, apúntate. El club elige una sola empresa entre las que se apunten.'],
      boton: { texto: 'Ver la solicitud', url: `${WEB_URL.value()}/#clientes` },
    }),
  })));
  return { ok: true, avisados: correos.length };
});

/**
 * Solicitudes que este socio puede ver según su plan.
 * VIP: todas las publicadas. Premium: las que llevan más de 48 h (y un aviso de las que vienen).
 * Gratis: solo cuántas hay. La empresa que elige el club recibe además el contacto.
 */
export const verSolicitudes = onCall(async (req) => {
  const a = verificada(req);
  if (!['socio', 'moderador', 'admin'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Solo para socios del club.');
  const plan = a.token.plan || 'gratis';
  const snap = await db.collection('solicitudes').where('estado', 'in', ['publicada', 'completa'])
    .orderBy('publicadaEn', 'desc').limit(60).get();
  const ahoraMs = Date.now();
  const lista = [];
  let bloqueadas = 0;
  for (const d of snap.docs) {
    const s = d.data();
    const horas = (ahoraMs - s.publicadaEn.toMillis()) / 36e5;
    const mia = s.tomadaPor.includes(a.uid); // la ha cogido, o el club se la ha pasado
    const visible = mia || plan === 'vip' || (plan === 'premium' && horas >= HORAS_VIP);
    if (s.estado === 'completa' && !mia) continue; // ya tiene empresa
    const base = { id: d.id, gremio: s.obra.gremio, zona: s.obra.zona, publicadaEn: s.publicadaEn.toDate().toISOString(),
      apuntado: (s.interesados || []).includes(a.uid) };
    if (!visible) {
      bloqueadas++;
      if (plan === 'premium') lista.push({ ...base, bloqueada: true, horasVip: Math.ceil(HORAS_VIP - horas) });
      continue;
    }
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
 * Un socio Premium o VIP dice que le interesa un cliente. No recibe sus datos:
 * el club mira quién se ha apuntado y elige una sola empresa (repartirSolicitud).
 */
export const interesaSolicitud = onCall(async (req) => {
  const a = verificada(req);
  const plan = a.token.plan;
  if (!['premium', 'vip'].includes(plan)) throw new HttpsError('permission-denied', 'Las solicitudes de clientes son para Premium y VIP.');
  const socio = await db.doc(`socios/${a.uid}`).get();
  if (socio.data()?.estado !== 'activo') throw new HttpsError('failed-precondition', 'Tu ficha tiene que estar aprobada.');
  const ref = db.doc(`solicitudes/${texto(req.data?.id, 'solicitud', { max: 64 })}`);
  await db.runTransaction(async (tx) => {
    const s = await tx.get(ref);
    if (!s.exists) throw new HttpsError('not-found', 'Esa solicitud no existe.');
    const d = s.data();
    if (d.estado !== 'publicada') throw new HttpsError('failed-precondition', 'Este cliente ya tiene empresa.');
    if ((d.interesados || []).includes(a.uid)) throw new HttpsError('already-exists', 'Ya te habías apuntado.');
    const horas = (Date.now() - d.publicadaEn.toMillis()) / 36e5;
    if (plan === 'premium' && horas < HORAS_VIP) {
      throw new HttpsError('failed-precondition', `Durante ${HORAS_VIP} horas es solo para VIP. Quedan ${Math.ceil(HORAS_VIP - horas)} h.`);
    }
    tx.update(ref, { interesados: FieldValue.arrayUnion(a.uid) });
  });
  await auditar(a.uid, 'interesa-solicitud', { id: ref.id });
  return { ok: true };
});

/** Al cliente se le dice siempre qué empresa le hemos elegido, y qué hacer si no va bien. */
const avisarCliente = (contacto, nombre, uid, cambio) => enviar({
  a: contacto.email,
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
    if (d.tomadaPor.includes(para)) throw new HttpsError('already-exists', 'Ese socio ya la tiene.');
    const contacto = (await tx.get(ref.collection('privado').doc('contacto'))).data();
    tx.update(ref, { tomadaPor: [para], estado: 'completa', asignadaEn: Timestamp.now(), asignadaPor: a.uid,
      ...(d.tomadaPor.length ? { anteriores: FieldValue.arrayUnion(...d.tomadaPor) } : {}),
      ...(d.publicadaEn ? {} : { publicadaEn: Timestamp.now(), revisadaPor: a.uid }) });
    return { contacto, obra: d.obra, antes: d.tomadaPor };
  });
  const nombre = socio.data().nombre;
  const [nuevos, viejos] = await Promise.all([correosDe([para]), correosDe(antes)]);
  await Promise.all([
    avisarCliente(contacto, nombre, para, antes.length > 0),
    ...nuevos.map((to) => enviar({
      a: to,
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

/** El autor de un trabajo elige a quién se lo pasa. */
export const asignarTrabajo = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  const ref = db.doc(`trabajos/${texto(req.data?.id, 'trabajo', { max: 64 })}`);
  const para = texto(req.data?.para, 'socio', { max: 128 });
  const s = await ref.get();
  if (!s.exists || s.data().autor !== a.uid) throw new HttpsError('permission-denied', 'Solo quien publicó el trabajo puede asignarlo.');
  if (s.data().estado !== 'abierto') throw new HttpsError('failed-precondition', 'Este trabajo ya está asignado.');
  if (!(await ref.collection('ofertas').doc(para).get()).exists) throw new HttpsError('failed-precondition', 'Ese socio no ha ofertado.');
  await ref.update({ estado: 'asignado', asignadoA: para, asignadoEn: ahora() });
  const [email] = await correosDe([para]);
  await enviar({ a: email, asunto: 'Te han pasado un trabajo', html: plantilla({ titulo: 'Te han elegido', parrafos: [esc(s.data().titulo)], boton: { texto: 'Ver el trabajo', url: `${WEB_URL.value()}/#trabajo-${ref.id}` } }) });
  return { ok: true };
});

/** Cerrar un trabajo terminado. A partir de aquí las dos partes pueden valorarse. */
export const cerrarTrabajo = onCall(async (req) => {
  const a = verificada(req);
  const ref = db.doc(`trabajos/${texto(req.data?.id, 'trabajo', { max: 64 })}`);
  const s = await ref.get();
  const d = s.data();
  if (!s.exists || ![d.autor, d.asignadoA].includes(a.uid)) throw new HttpsError('permission-denied', 'Solo las dos partes pueden cerrarlo.');
  if (d.estado !== 'asignado') throw new HttpsError('failed-precondition', 'Solo se cierra un trabajo asignado.');
  await ref.update({ estado: 'cerrado', cerradoEn: ahora() });
  return { ok: true };
});

/** Valorar con estrellas a la otra parte de un trabajo cerrado. Una vez por trabajo. */
export const valorar = onCall(async (req) => {
  const a = verificada(req);
  const id = texto(req.data?.trabajo, 'trabajo', { max: 64 });
  const estrellas = parseInt(req.data?.estrellas, 10);
  if (!(estrellas >= 1 && estrellas <= 5)) throw new HttpsError('invalid-argument', 'Elige de 1 a 5 estrellas.');
  const comentario = opcional(req.data?.texto, 800);
  const t = (await db.doc(`trabajos/${id}`).get()).data();
  if (!t || t.estado !== 'cerrado') throw new HttpsError('failed-precondition', 'Solo se valora una obra cerrada.');
  const para = a.uid === t.autor ? t.asignadoA : a.uid === t.asignadoA ? t.autor : null;
  if (!para) throw new HttpsError('permission-denied', 'Solo valoran las dos partes del trabajo.');

  const socioRef = db.doc(`socios/${para}`);
  const valRef = socioRef.collection('valoraciones').doc(`${id}_${a.uid}`);
  await db.runTransaction(async (tx) => {
    if ((await tx.get(valRef)).exists) throw new HttpsError('already-exists', 'Ya valoraste este trabajo.');
    const s = (await tx.get(socioRef)).data();
    const valoracion = { suma: (s.valoracion?.suma || 0) + estrellas, n: (s.valoracion?.n || 0) + 1 };
    tx.set(valRef, { de: a.uid, trabajo: id, estrellas, texto: comentario, creado: ahora() });
    tx.update(socioRef, { valoracion, orden: orden(s.plan || 'gratis', valoracion) });
  });
  return { ok: true };
});

// ── Calendario y reuniones ──────────────────────────────────────────────

const DURACIONES = [30, 60, 90, 120, 240, 480];
const MAX_INVITADOS = 40;
const EVENTOS_AL_DIA = 25;

function socioActivo(req) {
  const a = verificada(req);
  if (!['socio', 'moderador', 'admin'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Solo para socios del club.');
  return a;
}
/** 2027-01-14 → «jueves, 14 de enero» */
const diaLargo = (f) => new Date(`${f}T12:00:00Z`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' });
const cuando = (e) => `${diaLargo(e.fecha)}${e.dura >= 480 ? '' : `, a las ${e.hora}`}`;

async function quierenReuniones(uids) {
  const prefs = await Promise.all(uids.map((u) => db.doc(`usuarios/${u}`).get()));
  return correosDe(uids.filter((_, i) => prefs[i].exists && prefs[i].data().avisos?.reuniones !== false));
}

/**
 * Apuntar algo en el calendario. «para» dice quién lo ve:
 * todos los socios, los invitados, solo uno mismo, o una reunión oficial del club (equipo).
 */
export const crearEvento = onCall(conCorreo, async (req) => {
  const a = socioActivo(req);
  const d = req.data || {};
  const para = deLista(d.para, ['todos', 'invitados', 'yo', 'club'], 'quién lo ve');
  if (para === 'club' && !['admin', 'moderador'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Las reuniones del club las convoca el equipo.');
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
    invitados, van: [a.uid], noVan: [], cancelada: false, creado: ahora(),
  };
  const ref = await db.collection('eventos').add(e);
  if (invitados.length) {
    const quien = (await db.doc(`socios/${a.uid}`).get()).data()?.nombre || 'Un socio del club';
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
  return { ok: true, id: ref.id };
});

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
export const comentarioResta = onDocumentDeleted('foro/{id}/comentarios/{c}', contar('comentarios', -1));

// ── Protección de datos (RGPD / LOPDGDD) ────────────────────────────────

/** Descargar todos mis datos (derecho de acceso y portabilidad). */
export const exportarMisDatos = onCall(async (req) => {
  const a = sesion(req);
  const json = (snap) => snap.docs.map((d) => ({ id: d.id, ...limpiarProfundo(d.data()) }));
  const [usuario, socio, foro, trabajos, conv, agenda, invitaciones] = await Promise.all([
    db.doc(`usuarios/${a.uid}`).get(),
    db.doc(`socios/${a.uid}`).get(),
    db.collection('foro').where('autor', '==', a.uid).get(),
    db.collection('trabajos').where('autor', '==', a.uid).get(),
    db.collection('conversaciones').where('miembros', 'array-contains', a.uid).get(),
    db.collection('eventos').where('autor', '==', a.uid).get(),
    db.collection('eventos').where('invitados', 'array-contains', a.uid).get(),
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
    publicaciones: json(foro),
    trabajos: json(trabajos),
    calendario: json(agenda),
    invitaciones: json(invitaciones).map(({ id, titulo, fecha, hora, lugar, van }) => ({ id, titulo, fecha, hora, lugar, voy: van.includes(a.uid) })),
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
