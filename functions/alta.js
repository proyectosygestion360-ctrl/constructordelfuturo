// Las altas de socios. Dos caminos y un mismo final: la persona rellena su ficha en la web,
// o se la prepara el asistente y ella la confirma desde su correo. La aprobación la da siempre una persona del equipo.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { Timestamp } from 'firebase-admin/firestore';
import { createHash, randomBytes } from 'node:crypto';
import { db, auth, conCorreo, ahora, verificada, texto, opcional, correo, deLista, orden, correosStaff, limitar } from './base.js';
import { WEB_URL, enviar, plantilla, esc } from './correo.js';
import { GREMIOS, ZONAS, DECALOGO_VERSION } from './club.js';
import { marcarCharla } from './charlas.js';

/** Comprueba la ficha que llega de la web y la deja como se guarda. */
function leerFicha(d) {
  const gremios = Array.isArray(d.gremios) ? [...new Set(d.gremios)].slice(0, 8) : [];
  if (!gremios.length || gremios.some((g) => !GREMIOS.includes(g))) throw new HttpsError('invalid-argument', 'Elige al menos un oficio.');
  return {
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

/** Guarda el alta, pone el rol y avisa a la persona y al equipo. */
async function guardarAlta(uid, email, { ficha, firma, firmadoEn, comunicaciones, textoVersion, asistente = false }) {
  const ref = db.doc(`usuarios/${uid}`);
  const prev = (await ref.get()).data() || {};
  comprobarRol(prev);
  const rol = prev.rol === 'admin' ? 'admin' : 'socio';
  const plan = prev.plan || 'gratis';
  const estado = rol === 'admin' ? 'activo' : 'pendiente';
  const cuando = firmadoEn || ahora();
  await db.batch()
    .set(ref, {
      email: email.toLowerCase(), rol, plan, estado, alta: ahora(), porAsistente: asistente,
      ...(prev.creado ? {} : { creado: ahora(), avisos: { solicitudes: true, comunidad: true, reuniones: true } }),
      decalogo: { version: DECALOGO_VERSION, firmadoPor: firma, firmadoEn: cuando, ...(asistente ? { confirmadoEn: ahora() } : {}) },
      consentimientos: { condiciones: cuando, privacidad: cuando, comunicaciones: comunicaciones === true, textoVersion: textoVersion || DECALOGO_VERSION },
    }, { merge: true })
    .set(db.doc(`socios/${uid}`), { ...ficha, plan, orden: orden(plan), valoracion: { suma: 0, n: 0 }, estado, verificado: false, creado: ahora(), actualizado: ahora() })
    .commit();
  await auth.setCustomUserClaims(uid, { rol, plan });

  await Promise.all([
    enviar({
      a: email,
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
        parrafos: [`<b>${esc(ficha.nombre)}</b> (${esc(ficha.zona)}) ha firmado el decálogo y espera aprobación.${asistente ? ' Se la ha preparado el asistente de la web.' : ''}`],
        boton: { texto: 'Revisar altas', url: `${WEB_URL.value()}/#altas` },
      }),
    })),
  ]);
}

/** Alta como socio desde la web: ficha, firma del decálogo y consentimientos. */
export const completarAlta = onCall(conCorreo, async (req) => {
  const a = verificada(req);
  const d = req.data || {};
  const firma = comprobarFirma(d);
  await guardarAlta(a.uid, a.token.email, { ficha: leerFicha(d), firma, comunicaciones: d.comunicaciones, textoVersion: opcional(d.textoVersion, 20) });
  return { ok: true, refrescar: true };
});

// ── El alta que prepara el asistente ────────────────────────────────────
// Hasta que la persona no abre el enlace de su correo no hay cuenta ni firma que valga: así nadie da de alta a otro.
const DIAS = 7;
const clave = (llave) => createHash('sha256').update(llave).digest('hex');
const mandarYaTienes = (email) => enviar({
  a: email, asunto: 'Ya tienes cuenta en El Club del Constructor',
  html: plantilla({ titulo: 'Ya tienes cuenta', parrafos: ['Nos han pedido un alta con este correo, y ya tiene cuenta en el club. Entra con tu contraseña. Si no te acuerdas, pulsa «¿Olvidaste la contraseña?».', 'Si no has sido tú, ignora este correo: no ha cambiado nada.'], boton: { texto: 'Entrar', url: `${WEB_URL.value()}/#entrar` } }),
});

export const pedirAlta = onCall(conCorreo, async (req) => {
  const d = req.data || {};
  if (d.web) return { ok: true }; // Campo trampa: solo lo rellenan los robots.
  const firma = comprobarFirma(d);
  const ficha = leerFicha({ nombre: d.nombre, tipo: d.tipo, gremios: d.gremios, zona: d.zona });
  const email = correo(d.email);
  await limitar(req, 'alta', 5, 'Ya has pedido varias altas hoy. Mira tu correo o prueba mañana.');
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
  await marcarCharla(d.charla, { resultado: 'alta', quien: 'constructor', nombre: ficha.nombre });
  await enviar({
    a: email, asunto: 'Confirma tu alta · El Club del Constructor',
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
  await limitar(req, 'ver-alta', 60, 'Demasiados intentos. Prueba mañana.');
  const { a } = await altaDe(req.data?.llave);
  return { email: a.email, nombre: a.ficha.nombre, zona: a.ficha.zona, tipo: a.ficha.tipo, gremios: a.ficha.gremios, firma: a.firma, hecha: a.estado === 'hecha' };
});

/** Elige contraseña: se crea la cuenta con el correo ya confirmado y el alta queda pendiente de aprobar. */
export const confirmarAlta = onCall(conCorreo, async (req) => {
  await limitar(req, 'confirmar-alta', 20, 'Demasiados intentos. Prueba mañana.');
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
