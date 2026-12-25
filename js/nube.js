// Conexión con la base de datos real (Firebase, servidores en Madrid).
//
// Si hay configuración (js/firebase-config.js), la plataforma trabaja con datos
// reales: cuentas, socios, trabajos, comunidad, mensajes y solicitudes.
// Si no la hay, sigue en modo demo con datos de ejemplo en el navegador.
//
// Las pantallas no cambian: este archivo rellena el mismo `state` que usa la demo.
import { celebra, olvida } from './puntos.js';
import { state, modo } from './store.js';
import { conLoMio } from './peticiones.js';
import { deDonde } from './medidas.js';

export const nube = {
  activa: false,     // hay base de datos real
  listo: false,      // ya sabemos si hay sesión
  user: null,        // cuenta de Firebase (correo, verificado)
  google: false,     // se puede entrar con Google (está encendido y este navegador lo permite)
  porGoogle: false,  // el correo de confirmación lo ha mandado Google, no el club
  correoMal: '',     // por qué no salió el correo de confirmación, si no salió
  perfil: null,      // usuarios/{uid}: rol, plan, estado, decálogo
  rol: '',
  plan: 'gratis',
  admin: { solicitudes: [], todas: [], usuarios: [], charlas: [], dudas: [], altas: [], auditoria: [], contactos: {}, peticiones: [], revisiones: {}, solo: {}, respuestas: [], puntos: {}, metricas: [], correos: null },
  puntos: null,      // lo que ha sumado ayudando: { saldo, total, turnoHasta }
  ranking: null,     // los trofeos de cada socio, para el ranking
  pildoras: [],      // los vídeos de Alex, en su orden
  peticiones: [],    // lo que he mandado y pasa por el asistente de Alex
  pagina: null,      // su página web, si la ha preparado: { slug, activa, frase, fondo, color }
  solicitudes: { plan: 'gratis', lista: [], bloqueadas: 0, cargando: false, fallo: false },
};

let fb, auth, db, fns, st, REGION, cuentas = '', clave = '', emulado = false, preguntado = false;
let pintar = () => {};
let subs = [];
let raw = { equipo: [], socios: {}, valoraciones: [], trabajos: {}, ofertas: {}, foro: {}, likes: new Set(), comentarios: [], conv: {}, mensajes: {}, eventos: { todos: {}, mios: {}, invitado: {} }, contratos: [] };
let timer = 0;

const iso = (t) => (t?.toDate ? t.toDate().toISOString() : typeof t === 'string' ? t : new Date().toISOString());
const hue = (id) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
// Lo que llega mientras se arrastra el dedo se pinta al soltar (como mucho 2 segundos después): repintar a medias corta el gesto.
let dedo = false, movida = 0, espera = 0;
if (typeof addEventListener === 'function') {
  addEventListener('touchstart', () => { dedo = true; }, { passive: true, capture: true });
  for (const t of ['touchend', 'touchcancel']) addEventListener(t, (e) => { dedo = e.touches.length > 0; }, { passive: true, capture: true });
  addEventListener('scroll', () => { movida = Date.now(); }, { passive: true });
}
const repinta = () => {
  if ((dedo || Date.now() - movida < 160) && Date.now() - espera < 2000) { timer = setTimeout(repinta, 80); return; }
  espera = 0; dedo = false; volcar(); pintar();
};
const refrescar = () => { clearTimeout(timer); espera ||= Date.now(); timer = setTimeout(repinta, 40); };

/* ---------- arranque ---------- */

export async function arrancar(render) {
  pintar = render;
  let cfg;
  try { ({ FIREBASE: cfg, REGION } = await import('./firebase-config.js')); } catch (e) { if (/clubdelconstructor/.test(location.hostname)) throw e; return false; }
  if (!cfg?.apiKey) return false;
  fb = await import('./vendor/firebase.js');
  // Pruebas en local (localhost con ?emu): base de datos de mentira, nunca la real.
  const emu = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('emu');
  if (emu) cfg = { ...cfg, projectId: 'demo-club', storageBucket: 'demo-club.appspot.com', authDomain: 'demo-club.firebaseapp.com' };
  cuentas = `${emu ? 'http://127.0.0.1:9099/' : 'https://'}identitytoolkit.googleapis.com/v1/accounts:update?key=${cfg.apiKey}`;
  const app = fb.initializeApp(cfg);
  auth = fb.getAuth(app);
  db = fb.getFirestore(app);
  fns = fb.getFunctions(app, REGION || 'europe-southwest1');
  st = fb.getStorage(app);
  if (emu) {
    fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    fb.connectFirestoreEmulator(db, '127.0.0.1', 8080);
    fb.connectFunctionsEmulator(fns, '127.0.0.1', 5001);
    fb.connectStorageEmulator(st, '127.0.0.1', 9199);
  }
  clave = cfg.apiKey; emulado = emu;
  nube.activa = true;
  modo.real = true;
  vaciar();
  fb.onAuthStateChanged(auth, (u) => sesion(u));
  return true;
}

/** ¿Está encendido entrar con Google? Se pregunta a Google, así el botón sale solo en cuanto se activa.
    Los navegadores de dentro de Instagram, Facebook y parecidos no lo permiten: ahí no se enseña. */
export async function hayGoogle() {
  if (preguntado) return;
  preguntado = true;
  if (/Instagram|FBAN|FBAV|Line\/|TikTok|; wv\)/i.test(navigator.userAgent)) return;
  if (!emulado) {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${clave}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ providerId: 'google.com', continueUri: location.origin }) }).then((x) => x.json(), () => null);
    if (!r?.authUri) return;
  }
  nube.google = true;
  refrescar();
}

function vaciar() {
  state.companies = []; state.reviews = []; state.jobs = []; state.threads = []; state.posts = []; state.clientReqs = []; state.events = []; state.contratos = [];
  state.me = null;
}

async function sesion(u) {
  subs.forEach((f) => f()); subs = []; chats = new Set();
  raw = { equipo: [], socios: {}, valoraciones: [], trabajos: {}, ofertas: {}, foro: {}, likes: new Set(), comentarios: [], conv: {}, mensajes: {}, eventos: { todos: {}, mios: {}, invitado: {} }, contratos: [] };
  nube.user = u; nube.perfil = null; nube.rol = ''; nube.plan = 'gratis'; nube.pagina = null;
  nube.admin = { solicitudes: [], todas: [], usuarios: [], charlas: [], dudas: [], altas: [], auditoria: [], contactos: {}, peticiones: [], revisiones: {}, solo: {}, respuestas: [], puntos: {}, metricas: [], correos: null };
  nube.peticiones = []; nube.pildoras = []; nube.puntos = null; nube.ranking = null; olvida();
  nube.solicitudes = { plan: 'gratis', lista: [], bloqueadas: 0, cargando: false, fallo: false }; pedida++;
  nube.listo = false; nube.contratosListos = false;
  vaciar();
  pintar();
  if (u) {
    try {
      const r = await llamar('miSesion', { de: deDonde() });
      if (r.refrescar) await u.getIdToken(true);
      const tok = await u.getIdTokenResult();
      nube.perfil = r; nube.rol = tok.claims.rol || ''; nube.plan = tok.claims.plan || 'gratis';
    } catch (e) { console.warn('miSesion', e); }
    // Su propia ficha antes de pintar, para saber ya si es socio o le falta el alta.
    try {
      const f = await fb.getDoc(fb.doc(db, 'socios', u.uid));
      if (f.exists()) raw.socios[u.uid] = f.data();
    } catch (e) { console.warn('ficha', e); }
  }
  escuchar();
  volcar();
  cargarSolicitudes();
  despierto = 0; despertar();
  nube.listo = true;
  refrescar();
}

/* ---------- escuchar la base de datos ---------- */

function on(q, fn, alFallar) {
  subs.push(fb.onSnapshot(q, fn, (e) => { console.warn('lectura', e.code); alFallar?.(e); }));
}
let chats = new Set(); // conversaciones cuyos mensajes ya se escuchan

function escuchar() {
  const { collection, collectionGroup, query, where, orderBy, limit } = fb;
  const u = nube.user;
  const socio = u?.emailVerified && ['socio', 'moderador', 'admin'].includes(nube.rol);
  const staff = ['admin', 'moderador'].includes(nube.rol);

  // Directorio: la web pública ve los aprobados; los socios, todos.
  const qs = socio ? collection(db, 'socios') : query(collection(db, 'socios'), where('estado', '==', 'activo'));
  on(qs, (s) => {
    const mia = u && raw.socios[u.uid];
    raw.socios = Object.fromEntries(s.docs.map((d) => [d.id, d.data()]));
    if (mia && !raw.socios[u.uid]) raw.socios[u.uid] = mia;
    refrescar();
  });
  if (u && !socio) on(fb.doc(db, 'socios', u.uid), (d) => { if (d.exists()) raw.socios[u.uid] = d.data(); refrescar(); });
  on(collectionGroup(db, 'valoraciones'), (s) => {
    raw.valoraciones = s.docs.map((d) => ({ id: d.id, to: d.ref.parent.parent.id, ...d.data() })); refrescar();
  });
  if (!socio) return;
  on(query(collection(db, 'paginas'), where('uid', '==', u.uid)), (s) => { nube.pagina = s.docs[0] ? { slug: s.docs[0].id, ...s.docs[0].data() } : null; refrescar(); });

  // Quiénes son del equipo, para que sus mensajes salgan a nombre del club.
  on(fb.doc(db, 'club', 'equipo'), (d) => {
    raw.equipo = d.data()?.personas || [];
    raw.alex = d.data()?.alex || '';
    if (nube.rol === 'admin' && !(raw.equipo.includes(u.uid) && raw.alex === u.uid) && !d.metadata.fromCache) {
      fb.setDoc(d.ref, { personas: [...new Set([...raw.equipo, u.uid])], alex: u.uid }, { merge: true }).catch((e) => console.warn('equipo', e.code));
    }
    refrescar();
  });

  on(query(collection(db, 'trabajos'), orderBy('creado', 'desc'), limit(200)), (s) => {
    raw.trabajos = Object.fromEntries(s.docs.map((d) => [d.id, d.data()])); refrescar();
  });
  const ofertas = (s) => { s.docs.forEach((d) => { raw.ofertas[d.ref.path] = d.data(); }); refrescar(); };
  // Alex elige quién hace cada trabajo, así que ve a todos los que lo quieren.
  on(nube.rol === 'admin' ? collectionGroup(db, 'ofertas') : query(collectionGroup(db, 'ofertas'), where('autorTrabajo', '==', u.uid)), ofertas);
  if (nube.rol !== 'admin') on(query(collectionGroup(db, 'ofertas'), where('de', '==', u.uid)), ofertas);
  on(query(collection(db, 'foro'), orderBy('creado', 'desc'), limit(120)), (s) => {
    raw.foro = Object.fromEntries(s.docs.map((d) => [d.id, d.data()])); refrescar();
  });
  on(query(collectionGroup(db, 'likes'), where('uid', '==', u.uid)), (s) => {
    raw.likes = new Set(s.docs.map((d) => d.data().post)); refrescar();
  });
  on(query(collectionGroup(db, 'comentarios'), orderBy('creado', 'desc'), limit(600)), (s) => {
    raw.comentarios = s.docs.map((d) => ({ id: d.id, ...d.data() })).reverse(); refrescar();
  });
  // Mis puntos por ayudar. Los pone el servidor; aquí solo se enseñan y se celebran.
  if (nube.rol !== 'admin') on(fb.doc(db, 'puntos', u.uid), (d) => { if (d.metadata.fromCache && !d.exists()) return; nube.puntos = d.data() || { saldo: 0 }; celebra(nube.puntos); refrescar(); });
  on(fb.doc(db, 'ranking', 'club'), (d) => { nube.ranking = d.data() || { l: {} }; refrescar(); });
  // Los vídeos de Alex, en el orden que él ha puesto.
  on(query(collection(db, 'pildoras'), orderBy('orden', 'desc'), limit(100)), (s) => {
    nube.pildoras = s.docs.map((d) => { const x = d.data(); return { id: d.id, ...x, publicada: x.publicada ? iso(x.publicada) : '' }; }); refrescar();
  });
  // Calendario: lo abierto a todos (desde hace dos meses), lo mío y a lo que me invitan.
  const desde = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
  const eventos = (clave) => (s) => { raw.eventos[clave] = Object.fromEntries(s.docs.map((d) => [d.id, d.data()])); refrescar(); };
  on(query(collection(db, 'eventos'), where('para', 'in', ['todos', 'club']), where('fecha', '>=', desde), orderBy('fecha'), limit(300)), eventos('todos'));
  on(query(collection(db, 'eventos'), where('autor', '==', u.uid)), eventos('mios'));
  on(query(collection(db, 'eventos'), where('invitados', 'array-contains', u.uid)), eventos('invitado'));
  // Contratos: los míos. El equipo los ve todos.
  on(staff ? query(collection(db, 'contratos'), orderBy('actualizado', 'desc'), limit(200)) : query(collection(db, 'contratos'), where('uids', 'array-contains', u.uid)), (s) => {
    raw.contratos = s.docs.map((d) => ({ id: d.id, ...d.data() })); nube.contratosListos = true; refrescar();
  }, () => { nube.contratosListos = true; });
  // Lo que he mandado a Alex y cómo va.
  const pets = (s) => s.docs.map((d) => { const x = d.data(); return { id: d.id, ...x, creada: iso(x.creada), decidida: x.decidida ? iso(x.decidida) : '' }; });
  if (nube.rol !== 'admin') on(query(collection(db, 'aprobaciones'), where('autor', '==', u.uid)), (s) => { nube.peticiones = pets(s); refrescar(); });
  // Los mensajes de una conversación se escuchan cuando el servidor ya la tiene
  // (si es nueva y aún se está guardando, las reglas no la verían todavía).
  subs.push(fb.onSnapshot(query(collection(db, 'conversaciones'), where('miembros', 'array-contains', u.uid)), { includeMetadataChanges: true }, (s) => {
    s.docs.forEach((d) => {
      raw.conv[d.id] = d.data();
      if (chats.has(d.id) || d.metadata.hasPendingWrites) return;
      chats.add(d.id);
      on(query(collection(db, 'conversaciones', d.id, 'mensajes'), orderBy('creado', 'asc'), limit(500)), (m) => {
        raw.mensajes[d.id] = m.docs.map((x) => x.data()); refrescar();
      }, () => setTimeout(() => chats.delete(d.id), 0));
    });
    refrescar();
  }, (e) => console.warn('lectura', e.code)));
  if (staff) {
    on(query(collection(db, 'solicitudes'), orderBy('creada', 'desc'), limit(200)), (s) => {
      nube.admin.todas = s.docs.map((d) => ({ id: d.id, ...d.data(), creada: iso(d.data().creada) }));
      nube.admin.solicitudes = nube.admin.todas.filter((x) => x.estado === 'nueva'); refrescar();
    });
    // Lo del asistente es solo para Alex: lo que espera su visto bueno, lo último decidido, lo que él lleva solo y a quién ha atendido.
    if (nube.rol === 'admin') {
    const juntas = { a: [], b: [] };
    const pon = (k) => (s) => { juntas[k] = pets(s); nube.admin.peticiones = [...new Map([...juntas.b, ...juntas.a].map((p) => [p.id, p])).values()]; refrescar(); };
    on(query(collection(db, 'aprobaciones'), where('estado', 'in', ['pendiente', 'haciendo'])), pon('a'));
    on(query(collection(db, 'aprobaciones'), orderBy('decidida', 'desc'), limit(20)), pon('b'));
    on(query(collection(db, 'revisiones'), orderBy('cuando', 'desc'), limit(300)), (s) => { nube.admin.revisiones = Object.fromEntries(s.docs.map((d) => [d.id, d.data()])); refrescar(); });
    // Lo que su asistente va a contestar en la comunidad, y quién se ha ganado el turno ayudando.
    on(query(collection(db, 'respuestas'), where('estado', '==', 'esperando')), (s) => { nube.admin.respuestas = s.docs.map((d) => ({ id: d.id, ...d.data(), sale: iso(d.data().sale) })); refrescar(); });
    on(query(collection(db, 'puntos'), limit(500)), (s) => { nube.admin.puntos = Object.fromEntries(s.docs.map((d) => [d.id, d.data()])); refrescar(); });
    on(fb.doc(db, 'club', 'asistente'), (d) => { nube.admin.solo = d.data()?.solo || {}; refrescar(); });
    const lista = (n, campo, max) => on(query(collection(db, n), orderBy(campo, 'desc'), limit(max)), (s) => {
      nube.admin[n] = s.docs.map((d) => ({ id: d.id, ...d.data(), creada: iso(d.data().creada), actualizada: iso(d.data().actualizada || d.data().creada) })); refrescar();
    });
    on(query(collection(db, 'metricas'), orderBy('dia', 'desc'), limit(400)), (s) => { nube.admin.metricas = s.docs.map((d) => d.data()); refrescar(); });
    on(fb.doc(db, 'limites', 'correo'), (d) => { nube.admin.correos = d.data() || null; refrescar(); });
    lista('charlas', 'actualizada', 100); lista('dudas', 'creada', 60); lista('altas', 'creada', 150);
    }
    on(collection(db, 'usuarios'), (s) => {
      nube.admin.usuarios = s.docs.map((d) => { const x = d.data(); return { id: d.id, ...x, alta: x.alta ? iso(x.alta) : null, creado: x.creado ? iso(x.creado) : null }; });
      refrescar();
    });
    if (nube.rol === 'admin') {
      on(query(collection(db, 'auditoria'), orderBy('cuando', 'desc'), limit(60)), (s) => {
        nube.admin.auditoria = s.docs.map((d) => ({ ...d.data(), cuando: iso(d.data().cuando) })); refrescar();
      });
    }
  }
}

/* ---------- pasar los datos al formato de las pantallas ---------- */

function volcar() {
  const me = nube.user?.uid;
  // Quien administra sin ficha entra igual: para los demás es «El Club del Constructor».
  const equipoYo = me && ['admin', 'moderador'].includes(nube.rol);
  state.equipo = [...new Set([...(raw.equipo || []), ...(equipoYo ? [me] : [])])].filter((id) => !raw.socios[id]);
  state.me = me && (raw.socios[me] || equipoYo) ? me : null;
  state.turnoHasta = nube.puntos?.turnoHasta?.toMillis?.() || 0;
  state.alex = nube.rol === 'admin' ? me : raw.alex || '';

  state.companies = Object.entries(raw.socios).map(([id, d]) => ({
    id, name: d.nombre || 'Socio', type: d.tipo || 'empresa', gremios: d.gremios || [], sistemas: d.sistemas || [],
    zona: d.zona || 'Palma', zonas: d.zonas || [], size: d.tamano || '', years: d.anos || 0, plan: d.plan || 'gratis', verified: !!d.verificado,
    available: d.disponible !== false, status: d.estadoAgenda || 'Disponible', hue: hue(id), joined: iso(d.creado),
    signed: iso(d.creado), signedBy: '', web: d.web || '', phone: d.telefono || '', email: '', about: d.sobre || '',
    services: d.servicios || [], logo: d.logo || null, cover: d.portada || null, gallery: d.fotos || [], estado: d.estado,
    page: d.pagina || '', unsigned: !!d.sinFirma,
  })).map(conLoMio);

  const trabajoTitulo = (id) => raw.trabajos[id]?.titulo || 'Trabajo del club';
  state.reviews = raw.valoraciones.map((v) => ({
    id: v.id, to: v.to, from: v.de, stars: v.estrellas, text: v.texto || '', job: trabajoTitulo(v.trabajo), date: iso(v.creado),
  }));

  state.jobs = Object.entries(raw.trabajos).map(([id, d]) => ({
    id, kind: d.tipo || 'paso', title: d.titulo, gremio: d.gremio, zona: d.zona, budget: d.importe || '', start: d.fecha || '',
    mode: d.modalidad, commission: d.porcentaje ?? null, club: d.porcentajeClub ?? null, by: d.autor, invited: d.invitado || '',
    status: d.estado === 'cerrado' ? 'terminado' : d.estado, date: iso(d.creado), desc: d.detalle || '',
    applicants: Object.values(raw.ofertas).filter((o) => o.trabajo === id).map((o) => ({ by: o.de, msg: o.mensaje, date: iso(o.creado) })),
    assignedTo: d.asignadoA || null,
    rated: raw.valoraciones.some((v) => v.trabajo === id && v.de === me),
  }));

  state.posts = Object.entries(raw.foro).map(([id, d]) => {
    const n = d.likes || 0;
    const mio = raw.likes.has(id);
    return {
      id, autor: d.autor, by: d.categoria === 'avisos' ? 'club' : d.autor, cat: d.categoria, date: iso(d.creado),
      likes: [...(mio ? [me] : []), ...Array(Math.max(0, n - (mio ? 1 : 0))).fill('·')],
      comments: raw.comentarios.filter((c) => c.post === id).map((c) => ({ id: c.id, by: c.autor, text: c.texto, date: iso(c.creado) })),
      text: d.texto, photos: d.fotos || [],
    };
  });

  state.events = Object.entries({ ...raw.eventos.todos, ...raw.eventos.invitado, ...raw.eventos.mios }).map(([id, d]) => ({
    id, by: d.autor, tipo: d.para === 'club' || d.club ? 'club' : 'socio', para: d.para === 'club' ? 'todos' : d.para, title: d.titulo, detalle: d.detalle || '',
    fecha: d.fecha, hora: d.hora, dura: d.dura || 60, lugar: d.lugar || '', enlace: d.enlace || '', date: d.creado ? iso(d.creado) : '',
    inv: d.invitados || [], van: d.van || [], noVan: d.noVan || [], cancelada: !!d.cancelada,
  }));

  const isoN = (t) => (t ? iso(t) : null);
  state.contratos = raw.contratos.map((c) => ({
    ...c, creado: iso(c.creado), actualizado: iso(c.actualizado), firmadoEn: isoN(c.firmadoEn),
    firmas: Object.fromEntries(Object.entries(c.firmas || {}).map(([k, f]) => [k, { ...f, en: iso(f.en) }])),
    pagos: (c.pagos || []).map((p) => ({ ...p, pagado: isoN(p.pagado) })),
  })).sort((a, b) => b.actualizado.localeCompare(a.actualizado));

  // Una conversación con Alex que se acaba de abrir y aún no tiene mensajes solo existe en pantalla.
  const abiertas = state.threads.filter((t) => !t.id.includes('_') && !raw.conv[[t.a, t.b].sort().join('_')]);
  const charla = ([id, d]) => {
    const [a, b] = d.socios || d.miembros, conAlex = [a, b].includes(state.alex);
    return { id, a, b, msgs: (raw.mensajes[id] || []).map((m) => ({ from: m.autor, text: m.texto, date: iso(m.creado) })), seen: d.leido?.[me] || 0,
      tres: !!d.socios, abierta: d.socios ? !!d.abierta : conAlex, sobre: d.sobre || '' };
  };
  // Lo que dos socios se escribieron antes de que Alex les diera paso se sigue leyendo encima de lo nuevo.
  const todas = Object.entries(raw.conv).map(charla), nuevas = todas.filter((t) => t.tres);
  state.threads = todas.filter((t) => t.tres || !nuevas.some((n) => n.a === t.a && n.b === t.b)).map((t) => {
    const antes = t.tres && raw.conv[`${t.a}_${t.b}`] ? charla([`${t.a}_${t.b}`, raw.conv[`${t.a}_${t.b}`]]) : null;
    return antes ? { ...t, msgs: [...antes.msgs, ...t.msgs], seen: t.seen ? t.seen + antes.msgs.length : 0, previos: antes.msgs.length } : t;
  }).concat(abiertas);

  state.clientReqs = nube.solicitudes.lista.map((r) => {
    const desc = r.descripcion || '';
    const first = desc.split(/[.\n]/)[0].trim();
    const horas = (Date.now() - new Date(r.publicadaEn).getTime()) / 36e5;
    return {
      id: r.id, title: r.bloqueada ? 'Solicitud reservada a VIP' : (first.length > 64 ? first.slice(0, 61).trimEnd() + '…' : first),
      gremio: r.gremio, zona: r.zona, budget: r.presupuesto || 'A valorar', when: r.plazo || 'Sin fecha cerrada', origin: r.directa ? 'Desde tu página web' : 'Web del club',
      date: r.publicadaEn, early: horas < 48, takers: r.mia ? [me] : [], wants: r.apuntado ? [me] : [],
      desc: r.bloqueada ? 'Los socios VIP la ven primero. Se abre para Premium cuando acaben sus 48 horas.' : desc,
      contact: r.contacto ? { name: r.contacto.nombre, email: r.contacto.email, phone: r.contacto.telefono || '', via: [r.contacto.telefono, r.contacto.email].filter(Boolean).join(' · ') } : null,
    };
  });
}

/* ---------- acciones ---------- */

/** Al entrar y al ponerse a escribir: el servidor se despierta antes, y lo que mande sale en un momento. */
let despierto = 0;
export function despertar() {
  if (!nube.rol || !nube.user?.emailVerified || nube.rol === 'pausado' || Date.now() - despierto < 5 * 6e4) return;
  despierto = Date.now();
  llamar('proponer', { tipo: 'hola' }).catch(() => { despierto = 0; });
}

/** Llama al servidor. Con `alTrozo`, va recibiendo la respuesta mientras se escribe. */
export async function llamar(nombre, datos, alTrozo) {
  const f = fb.httpsCallable(fns, nombre);
  if (!alTrozo) return (await f(datos)).data;
  const r = await f.stream(datos);
  r.data.catch(() => {}); // el fallo ya sale al leer los trozos
  for await (const x of r.stream) alTrozo(x);
  return r.data;
}

/** Mensaje claro para el usuario a partir de un error de Firebase. */
export function explicar(e) {
  const m = {
    'auth/email-already-in-use': 'Ya hay una cuenta con ese correo. Entra con tu contraseña.',
    'auth/invalid-credential': 'El correo o la contraseña no coinciden.',
    'auth/wrong-password': 'El correo o la contraseña no coinciden.',
    'auth/user-not-found': 'No hay ninguna cuenta con ese correo.',
    'auth/weak-password': 'La contraseña necesita al menos 8 caracteres.',
    'auth/invalid-email': 'Revisa el correo: le falta algo.',
    'auth/too-many-requests': 'Demasiados intentos. Espera un minuto y vuelve a probar.',
    'auth/popup-blocked': 'Tu navegador ha bloqueado la ventana de Google. Permítela y vuelve a pulsar.',
    'auth/enlace': 'Puede que ya lo hayas usado o que haya caducado.',
    'auth/network-request-failed': 'Sin conexión. Revisa internet y vuelve a probar.',
  };
  return m[e?.code] || e?.message?.replace(/^FirebaseError: /, '').replace(/\s*\[\d{3}\]$/, '') || 'Algo no ha ido bien. Vuelve a probar.';
}

/** Los clientes de este socio. Con mala cobertura la respuesta se puede perder: se pide otra vez sola, y si no hay manera se dice. */
let pedida = 0;
export async function cargarSolicitudes() {
  if (!nube.user?.emailVerified || !state.me || !['socio', 'moderador', 'admin'].includes(nube.rol)) return;
  const esta = ++pedida;
  Object.assign(nube.solicitudes, { cargando: true, fallo: false });
  for (const timeout of [6000, 12000, 30000]) {
    try {
      const { data } = await fb.httpsCallable(fns, 'verSolicitudes', { timeout })();
      if (esta !== pedida) return; // ya hay otra petición más nueva
      nube.solicitudes = { ...data, cargando: false, fallo: false };
      return refrescar();
    } catch (e) {
      if (esta !== pedida) return;
      console.warn('solicitudes', e);
      if (!/deadline-exceeded|unavailable|internal/.test(e?.code)) break;
    }
  }
  Object.assign(nube.solicitudes, { cargando: false, fallo: true });
  refrescar();
}

async function subir(ruta, dataUrl) {
  const blob = await (await fetch(dataUrl)).blob();
  const ref = fb.storageRef(st, ruta);
  await fb.uploadBytes(ref, blob, { contentType: blob.type || 'image/jpeg' });
  return fb.getDownloadURL(ref);
}

/** El plan B de los correos: Google manda el suyo, con su enlace. */
const googleManda = (d) => fetch(cuentas.replace(':update', ':sendOobCode'), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Firebase-Locale': 'es' }, body: JSON.stringify(d) }).then((r) => r.ok);

const ts = () => fb.serverTimestamp();
const uid = () => nube.user.uid;

/** Lo que verán los demás se manda al asistente; el servidor dice si ha salido ya o espera a Alex. */
const proponer = (tipo, datos) => llamar('proponer', { tipo, datos });

export const acc = {
  // Cuenta
  async registrar(email, pass) {
    if (pass.length < 8) throw { code: 'auth/weak-password' };
    await fb.createUserWithEmailAndPassword(auth, email, pass);
    await acc.reenviar().catch((e) => console.warn('correo', e)); // la cuenta ya está: la pantalla siguiente cuenta qué ha pasado
  },
  /** Con Google el correo ya viene confirmado: crea la cuenta o entra en la que haya. Si cierra la ventana, no pasa nada. */
  async google() {
    const con = new fb.GoogleAuthProvider();
    con.setCustomParameters({ prompt: 'select_account' });
    try { await fb.signInWithPopup(auth, con); } catch (e) { if (!/popup-closed|cancelled-popup|user-cancelled/.test(e?.code)) throw e; }
  },
  entrar: (email, pass) => fb.signInWithEmailAndPassword(auth, email, pass),
  salir: () => fb.signOut(auth),
  // Si hoy ya no caben más correos del club, lo manda Google desde su propio buzón. Nadie se queda sin entrar.
  async recuperar(email) {
    const r = await llamar('recuperarClave', { email });
    if (r?.porGoogle) await googleManda({ requestType: 'PASSWORD_RESET', email });
    return r;
  },
  async reenviar() {
    try {
      const r = await llamar('enviarVerificacion');
      nube.porGoogle = !!r?.porGoogle;
      if (r?.porGoogle && !(await googleManda({ requestType: 'VERIFY_EMAIL', idToken: await auth.currentUser.getIdToken() }))) throw { code: 'google' };
      nube.correoMal = '';
    } catch (e) { nube.correoMal = e?.code === 'functions/unavailable' ? explicar(e) : 'No hemos podido mandarte el correo. Espera un minuto y pulsa «Enviármelo otra vez».'; throw e; } finally { refrescar(); }
  },
  /** Confirma el correo con el código del enlace. Dice si además hay sesión abierta en este navegador. */
  async confirmarCorreo(oobCode) {
    const r = await fetch(cuentas, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ oobCode }) });
    const dentro = !!auth.currentUser && await acc.comprobar();
    if (!r.ok && !dentro) throw { code: r.status >= 500 ? 'auth/network-request-failed' : 'auth/enlace' };
    return dentro;
  },
  async comprobar() {
    await fb.reload(auth.currentUser);
    if (auth.currentUser.emailVerified) { await auth.currentUser.getIdToken(true); await sesion(auth.currentUser); }
    return auth.currentUser.emailVerified;
  },
  async alta(datos) {
    await llamar('completarAlta', datos);
    await auth.currentUser.getIdToken(true);
    await sesion(auth.currentUser);
  },

  // Las 10 normas
  async firmar(firma) { await llamar('firmarDecalogo', { firma, decalogo: '2026-12', aceptaCondiciones: true, aceptaPrivacidad: true }); if (nube.perfil) nube.perfil.decalogo = { version: '2026-12', firmadoPor: firma }; },
  decalogo: () => llamar('miDecalogo'),
  // Página web propia
  pagina: (d) => llamar('guardarPagina', d),

  // Ficha
  async ficha(c) {
    const cambios = {
      nombre: c.name, tipo: c.type, gremios: c.gremios, sistemas: c.sistemas, zona: c.zona, zonas: c.zonas || [], tamano: c.size, anos: Number(c.years) || 0,
      web: c.web || '', telefono: c.phone || '', sobre: c.about || '', servicios: c.services || [],
      estadoAgenda: c.status || 'Disponible',
    };
    return proponer('ficha', { campos: cambios, disponible: !!c.available });
  },
  async imagen(campo, dataUrl) {
    const url = await subir(`socios/${uid()}/${campo}-${Date.now().toString(36)}.jpg`, dataUrl);
    if (campo === 'galeria') return url; // varias a la vez: se mandan juntas con `fotos`
    return proponer('ficha', { [campo]: url });
  },
  fotos: (l) => proponer('ficha', { fotosMas: l }),
  async quitarFoto(url) {
    const actual = raw.socios[uid()]?.fotos || [];
    await fb.updateDoc(fb.doc(db, 'socios', uid()), { fotos: actual.filter((f) => f !== url), actualizado: ts() });
  },

  // Los vídeos de Alex. Si se corta la conexión, la subida sigue donde iba.
  async subirPildora({ archivo, titulo, texto }, alAvanzar) {
    const id = fb.doc(fb.collection(db, 'pildoras')).id;
    const tarea = fb.uploadBytesResumable(fb.storageRef(st, `pildoras/${id}/original`), archivo, { contentType: archivo.type || 'video/mp4' });
    tarea.on('state_changed', (s) => alAvanzar(Math.min(99, Math.round((s.bytesTransferred / s.totalBytes) * 100))));
    await tarea;
    const orden = Math.max(Date.now(), ...nube.pildoras.map((p) => p.orden + 1));
    await fb.setDoc(fb.doc(db, 'pildoras', id), { titulo, texto, orden, estado: 'preparando', autor: uid(), creado: ts() });
  },
  editarPildora: (id, d) => fb.updateDoc(fb.doc(db, 'pildoras', id), d),
  borrarPildora: (id) => fb.deleteDoc(fb.doc(db, 'pildoras', id)),
  async moverPildora(id, d) {
    const l = nube.pildoras, i = l.findIndex((p) => p.id === id), otra = l[i + d];
    if (!otra) return;
    await Promise.all([acc.editarPildora(id, { orden: otra.orden }), acc.editarPildora(otra.id, { orden: l[i].orden })]);
  },
  pildoraPrimero: (id) => acc.editarPildora(id, { orden: Math.max(Date.now(), nube.pildoras[0].orden + 1) }),

  // Comunidad
  async publicar(cat, texto, imagenes = []) {
    const ref = fb.doc(fb.collection(db, 'foro'));
    const fotos = await Promise.all(imagenes.slice(0, 6).map((f, i) => subir(`foro/${uid()}/${ref.id}-${i}.jpg`, f)));
    return proponer('publicacion', { id: ref.id, categoria: cat, texto, fotos });
  },
  async like(postId) {
    const ref = fb.doc(db, 'foro', postId, 'likes', uid());
    if (raw.likes.has(postId)) { raw.likes.delete(postId); await fb.deleteDoc(ref); }
    else { raw.likes.add(postId); await fb.setDoc(ref, { uid: uid(), post: postId }); }
  },
  borrarPost: (id) => fb.deleteDoc(fb.doc(db, 'foro', id)),
  comentar: (postId, texto) => proponer('comentario', { post: postId, texto }),

  // Bolsa de trabajo
  trabajo: (j, invitado) => proponer('trabajo', {
    tipo: j.kind || 'paso', titulo: j.title, detalle: j.desc, gremio: j.gremio, zona: j.zona, modalidad: j.mode,
    porcentaje: j.commission ?? null, club: j.club ?? null, fecha: j.start || '', importe: j.budget || '', invitado: invitado || '',
  }),
  ofertar: (trabajo, mensaje) => proponer('oferta', { trabajo, mensaje }),
  negociar: (id, accion, d = {}) => llamar('negociarTrabajo', { id, accion, ...d }),
  delegar: (id, trato) => llamar('delegarTrabajo', { id, trato }),
  cerrar: (id) => llamar('cerrarTrabajo', { id }),
  borrarTrabajo: (id) => llamar('borrarTrabajo', { id }),
  valorar: (trabajo, estrellas, texto) => llamar('valorar', { trabajo, estrellas, texto }),

  // Contratos
  async contrato(fn, datos) {
    const r = await llamar(fn, datos);
    if (datos.yo && nube.perfil) nube.perfil.fiscal = datos.yo;
    return r;
  },

  // Mensajes
  pedirHablar: (para, mensaje) => proponer('conversacion', { para, mensaje }),
  conversacion: (id, abierta) => llamar('cambiarConversacion', { id, abierta }),
  /** `con`: la otra persona, o el nombre de la conversación si es entre dos socios. */
  async mensaje(con, texto) {
    const id = con.startsWith('c_') ? con : [uid(), con].sort().join('_');
    const ref = fb.doc(db, 'conversaciones', id);
    if (!raw.conv[id]) {
      await fb.setDoc(ref, { miembros: [uid(), con].sort(), ultimo: { texto: texto.slice(0, 120), creado: ts() } }).catch(() => null);
    }
    await fb.addDoc(fb.collection(db, 'conversaciones', id, 'mensajes'), { autor: uid(), texto, creado: ts() });
    await fb.updateDoc(ref, { ultimo: { texto: texto.slice(0, 120), creado: ts() } }).catch(() => null);
  },
  visto: (id, n) => fb.updateDoc(fb.doc(db, 'conversaciones', id), { [`leido.${uid()}`]: n, [`leidoEn.${uid()}`]: ts() }).catch(() => null),

  // Calendario y reuniones
  evento: (d) => llamar('crearEvento', d),
  responder: (id, respuesta) => llamar('responderEvento', { id, respuesta }),
  anular: (id) => llamar('anularEvento', { id }),

  // Clientes
  solicitud: (d) => llamar('nuevaSolicitud', d),
  async interesa(id) { const r = await llamar('interesaSolicitud', { id }); await cargarSolicitudes(); return r; },

  comunidadVista: (t) => fb.updateDoc(fb.doc(db, 'usuarios', uid()), { 'avisos.comunidadVista': t }).catch((e) => console.warn('avisos', e.code)),
  guiaVista: (k) => fb.updateDoc(fb.doc(db, 'usuarios', uid()), { [`avisos.${k}`]: true }).catch((e) => console.warn('guia', e.code)),

  apunta: (que) => { if (!emulado || /probar-medidas/.test(location.search)) llamar('apuntar', { que, de: deDonde() }).catch(() => {}); },
  recordar: (a) => llamar('recordar', { a }),
  comprobado: (id, si) => fb.updateDoc(fb.doc(db, 'socios', id), { verificado: si }),
  cartas: () => llamar('cartas', { accion: 'ver' }),
  bajaCartas: (llave) => llamar('cartas', { accion: 'baja', llave }),
  quiereCartas: (si) => fb.updateDoc(fb.doc(db, 'usuarios', uid()), { 'avisos.cartas': si }),

  // El asistente de Alex
  decidirPeticion: (ids, decision, motivo, trato) => llamar('decidirPeticion', { ids, decision, motivo, trato }),
  retirar: (id) => llamar('retirarPeticion', { id }),
  solo: (k, si) => fb.setDoc(fb.doc(db, 'club', 'asistente'), { solo: { [k]: si } }, { merge: true }),

  // Administración
  decidir: (uid, decision, motivo) => llamar('decidirSocio', { uid, decision, motivo }),
  plan: (uid, plan) => llamar('cambiarPlan', { uid, plan }),
  rol: (uid, rol) => llamar('cambiarRol', { uid, rol }),
  publicarSolicitud: (id) => llamar('publicarSolicitud', { id }),
  contestarDuda: (id, texto) => llamar('contestarDuda', texto ? { id, texto } : { id, fuera: true }),
  repartir: (id, para) => llamar('repartirSolicitud', { id, para }),
  async contacto(id) {
    const d = await fb.getDoc(fb.doc(db, 'solicitudes', id, 'privado', 'contacto'));
    nube.admin.contactos[id] = d.data() || { nombre: 'Sin datos', email: '' };
    refrescar();
  },
  descartarSolicitud: (id) => fb.updateDoc(fb.doc(db, 'solicitudes', id), { estado: 'descartada', actualizada: ts() }),

  respuestaForo: (id, accion) => llamar('respuestaForo', { id, accion }),
  borrarComentario: (post, id) => fb.deleteDoc(fb.doc(db, 'foro', post, 'comentarios', id)),
  pedirPlan: (plan) => llamar('pedirPlan', { plan }),

  // Protección de datos
  exportar: () => llamar('exportarMisDatos'),
  async borrar() { await llamar('borrarMiCuenta', { confirmo: 'BORRAR' }); await fb.signOut(auth); },
};
