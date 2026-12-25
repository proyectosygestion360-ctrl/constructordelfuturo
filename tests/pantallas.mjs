// Repaso de todas las pantallas, menús y ventanas, en móvil, tableta y ordenador, como visitante, socio y administrador.
// Mide lo que se ve mal: textos fuera de su tarjeta, cortados, pisados o estrujados, botones tapados o pequeños, letra que no se lee.
// (El 25-12-2026 dos piezas con el mismo nombre dejaron el menú «Más» del móvil estrecho y negro, y ninguna prueba lo miraba.)
// Con los emuladores y la web en marcha, mejor después de tests/recorrido.mjs: node tests/pantallas.mjs [carpeta] [quien,quien] [ancho,ancho] [pantalla,pantalla]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080'; process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
const rq = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = rq('firebase-admin/app'), { getFirestore, Timestamp } = rq('firebase-admin/firestore'), { getAuth } = rq('firebase-admin/auth');
initializeApp({ projectId: 'demo-club' });
const D = getFirestore(), A = getAuth(), W = process.env.WEB || 'http://localhost:8765/?emu', OUT = process.argv[2] || '', T = Timestamp.now();
const pide = (i, l) => { const x = (process.argv[i] || '').split(',').filter(Boolean); return x.length ? l.filter((v) => x.includes(String(v))) : l; };
if (OUT) mkdirSync(OUT, { recursive: true });
const TAM = [[360, 740], [390, 844], [820, 1180], [1100, 700], [1440, 900], [1920, 1080]].filter(([w]) => pide(4, [360, 390, 820, 1100, 1440, 1920]).includes(w));
const SOLO = (process.argv[5] || '').split(',').filter(Boolean);

/* ---------- datos con lo peor: nombres larguísimos, mucho texto y muchas cosas ---------- */
const LARGO = 'Construcciones, Reformas y Rehabilitaciones Integrales Hermanos Fernández-Castellanos de la Serra, S.L.';
const cuenta = async (id, rol, nombre, extra = {}) => {
  const email = `rp-${id}@c.test`, uid = `rp-${id}`;
  await A.getUser(uid).catch(() => A.createUser({ uid, email, password: 'clave-segura-123', emailVerified: true }));
  await A.setCustomUserClaims(uid, { rol, plan: 'gratis' });
  await D.doc(`usuarios/${uid}`).set({ email, rol, plan: 'gratis', estado: 'activo', alta: T, creado: T, avisos: { guia: true, guiaClub: true }, decalogo: { version: '2026-12', firmadoPor: 'Prueba' } });
  await D.doc(`socios/${uid}`).set({ nombre, tipo: 'empresa', gremios: ['reformas', 'fontaneria', 'electricidad'], zona: 'Santa Margalida', zonas: ['Santa Margalida', 'Palma', 'Inca'], sistemas: [], estado: 'activo', plan: 'gratis', fotos: [], servicios: ['Reformas integrales de baños y cocinas', 'Impermeabilización de cubiertas planas'], sobre: 'Llevamos veintisiete años rehabilitando casas de piedra en el Pla y en la Serra. '.repeat(4), disponible: true, telefono: '600 000 000', creado: T, ...extra });
  return email;
};
const hoy = (k) => new Date(Date.now() + k * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
async function siembra() {
  const [jefe, socio] = await Promise.all([cuenta('jefe', 'admin', 'Proyectos de Prueba'), cuenta('socio', 'socio', LARGO)]);
  await cuenta('otro', 'socio', 'Impermeabilizaciones y Revestimientos Continuos Llevant', { zona: 'Capdepera' });
  await Promise.all([
    D.doc('foro/rp1').set({ autor: 'rp-otro', categoria: 'dudas', texto: '¿Cómo quitáis la humedad de un marés antiguo sin comerse la piedra? '.repeat(6), fotos: [], creado: T, likes: 12, comentarios: 2 }),
    D.doc('foro/rp1/comentarios/a').set({ autor: 'rp-socio', post: 'rp1', texto: 'Con mortero de cal y dejando que respire. Nada de cemento ni pinturas plásticas, que hacen bolsa. '.repeat(3), creado: T }),
    D.doc('foro/rp1/comentarios/b').set({ autor: 'asistente', ia: true, post: 'rp1', texto: 'Mira primero de dónde viene el agua.', creado: T }),
    D.doc('foro/rp2').set({ autor: 'rp-socio', categoria: 'presentaciones', texto: 'Hola a todos.', fotos: [], creado: T, likes: 0, comentarios: 0 }),
    ...[['rp1', 'rp-otro', 'Alicatado completo de tres baños y cambio de platos de ducha en un edificio de cuatro plantas'], ['rp2', 'rp-socio', 'Tejado de teja árabe']].map(([id, autor, titulo]) => D.doc(`trabajos/${id}`).set({ autor, tipo: 'paso', titulo, detalle: 'Hay que picar, impermeabilizar y volver a alicatar. El material lo pone el cliente. '.repeat(5), gremio: 'reformas', zona: 'Santa Margalida', modalidad: 'comision', porcentaje: 10, importe: '10.000 €', fecha: 'Este mes', estado: 'abierto', fotos: [], creado: T })),
    ...[['rp1', 'Quedada en obra: cómo presupuestar una reforma integral sin pillarte los dedos', 1], ['rp2', 'Reunión del club', 0]].map(([id, titulo, k]) => D.doc(`eventos/${id}`).set({ autor: 'rp-jefe', titulo, detalle: 'Traed vuestras dudas. '.repeat(8), fecha: hoy(k), hora: '18:30', dura: 60, para: 'club', tipo: 'online', lugar: '', enlace: 'https://meet.google.com/abc-defg-hij', van: ['rp-socio'], creado: T })),
    ...[['rp1', { clase: 'serio', motivo: 'Sabe lo que quiere, tiene presupuesto y quiere empezar pronto.', falta: ['si tiene planos', 'cuándo puede enseñar la casa'], cuando: T, gremio: 'reformas' }], ['rp2', null]].map(([id, filtro]) => D.doc(`solicitudes/${id}`).set({ nombre: 'Maria Magdalena Fernández-Castellanos', telefono: '600 000 000', email: 'persona.con.un.correo.larguisimo@ejemplo-de-dominio.test', obra: { descripcion: 'Reforma completa de una casa de pueblo: baño, cocina, electricidad y suelos. '.repeat(4), gremio: 'reformas', zona: 'Santa Margalida', cuando: 'pronto', presupuesto: '30.000 €' }, origen: { fuente: 'instagram' }, estado: 'nueva', tomadaPor: [], creada: T, ...(filtro ? { filtro } : {}) })),
    ...[['rp1', 'trabajo', 'Reforma de una escalera comunitaria entera con cambio de barandillas'], ['rp2', 'web', 'Página web'], ['rp3', 'publicacion', '']].map(([id, tipo, titulo]) => D.doc(`aprobaciones/${id}`).set({ tipo, autor: 'rp-otro', autorNombre: 'Impermeabilizaciones y Revestimientos Continuos Llevant', datos: { titulo, detalle: 'Texto', gremio: 'reformas', zona: 'Palma', porcentaje: 10, texto: 'Texto' }, clave: id, estado: 'pendiente', creada: T, vista: { titulo, texto: 'Hay que rehacer los peldaños, cambiar las barandillas y pintar. '.repeat(5), puntos: ['Santa Margalida', 'Da el 10 %', 'Empieza en enero'], fotos: [] } })),
    ...['rp1', 'rp2', 'rp3'].map((id, k) => D.doc(`revisiones/${id}`).set({ consejo: ['aprobar', 'mirar', 'no'][k], resumen: 'Quiere pasar una obra de escalera en Palma.', motivo: 'Está claro lo que pide y no lleva datos personales a la vista.', tipo: 'trabajo', autor: 'rp-otro', cuando: T })),
    ...[['obra', 'Nombre Largo de la Persona'], ['alta', ''], ['duda', ''], [null, '']].map(([resultado, nombre], k) => D.doc(`charlas/rp${k}`).set({ creada: T, actualizada: T, n: 4, pagina: 'inicio', nombre, mensajes: [{ de: 'persona', t: '¿Cuánto cuesta cambiar una bañera por un plato de ducha en un piso antiguo de Palma?' }, { de: 'asistente', t: 'Depende de la fontanería. Cuéntame cómo es y lo miramos.' }], ...(resultado ? { resultado } : {}) })),
    D.doc('ranking/rp').set({ x: 1 }).then(() => D.doc('ranking/rp').delete()),
    ...[0, 1, 2, 3].map((k) => D.doc(`metricas/${hoy(-k)}`).set({ dia: hoy(-k), visitas: 40 + k * 9, empiezan: 8, quedan: 20, activos: 4, minutos: 60, horas: { '09': 12, 20: 18 }, de: { instagram: 20, whatsapp: 12, google: 6 }, deAlta: { whatsapp: 3 }, deQueda: { instagram: 5 }, entra: { inicio: 22, 'guia-precio-reforma-mallorca': 9 }, paginas: { inicio: 30, planes: 12, alta: 8 }, aparatos: { movil: 34, ordenador: 6 }, pasos: { escribe: 6, correo: 4, ficha: 3 }, dentro: { panel: 12, comunidad: 9 }, carga: { rapida: 20 }, obra: { abre: 4, datos: 2, enviada: 1 }, chat: { abre: 3, escribe: 2 } }, { merge: true })),
  ]);
  return { jefe, socio };
}

/* ---------- lo que se mide (dentro del navegador) ---------- */
function mide(tactil) {
  const fallos = [], W = innerWidth;
  const modal = document.querySelector('#modal-root.open .modal'), suelto = [...document.querySelectorAll('.pop:not([hidden]), #nav .nav.open .links, .cj.abierta')].find((x) => x.closest('.tb-pop, #nav, .cj') && x.checkVisibility());
  const raiz = modal || suelto || document.body;
  const css = new Map(), S = (e) => css.get(e) || (css.set(e, getComputedStyle(e)), css.get(e));
  const nombre = (e) => { const c = (x) => `${x.tagName.toLowerCase()}${[...x.classList].slice(0, 2).map((k) => '.' + k).join('')}`; const l = []; for (let x = e; x && x !== document.body && l.length < 3; x = x.parentElement) l.unshift(c(x)); return l.join(' > '); };
  const di = (que, e, extra = '') => { const r = e.getBoundingClientRect(); fallos.push({ que, donde: nombre(e), t: (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 44), extra, y: Math.round(r.top + scrollY) }); };
  const seVe = (e) => { if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return false; for (let x = e; x; x = x.parentElement) { const s = S(x); if (+s.opacity < .15) return false; if (s.clipPath.startsWith('inset(50%') || s.clip !== 'auto' && s.position === 'absolute' && x.offsetWidth < 3) return false; } return true; };
  const col = (c) => { const m = (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number); return m.length < 4 ? [...m, 1] : m; };
  const pinta = (s) => col(s.backgroundColor)[3] > .12 || s.backgroundImage !== 'none' || (s.boxShadow !== 'none' && parseFloat(s.borderRadius) > 6) || parseFloat(s.borderTopWidth) > 0 && col(s.borderTopColor)[3] > .1 && parseFloat(s.borderLeftWidth) > 0;
  const fijo = (e) => { for (let x = e; x; x = x.parentElement) if (S(x).position === 'fixed') return x; return null; };
  const pega = (e) => { for (let x = e; x; x = x.parentElement) if (S(x).position === 'sticky') return x; return null; };
  if (document.documentElement.scrollWidth > W + 1) fallos.push({ que: 'la página se mueve de lado', donde: 'html', t: '', extra: `${document.documentElement.scrollWidth} de ${W}`, y: 0 });
  if (/\bundefined\b|\bNaN\b|\[object/.test(raiz.innerText)) fallos.push({ que: 'sale código en pantalla', donde: 'body', t: raiz.innerText.match(/.{0,20}(undefined|NaN|\[object).{0,20}/)[0], extra: '', y: 0 });
  // Los textos, uno a uno.
  const textos = [], tw = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    if (!n.data.trim()) continue;
    const e = n.parentElement; if (e.closest('script, style, noscript, option, svg, [aria-hidden=true], .toast, .avatar, .seal, .ox-story, .ch-bt') || !seVe(e)) continue;
    const g = document.createRange(); g.selectNodeContents(n); const l = [...g.getClientRects()].filter((r) => r.width > 1 && r.height > 1); if (!l.length) continue;
    const r = { l: Math.min(...l.map((x) => x.left)), r: Math.max(...l.map((x) => x.right)), t: Math.min(...l.map((x) => x.top)), b: Math.max(...l.map((x) => x.bottom)) };
    // Lo que se ve de verdad: un texto recortado con «…» no pisa a lo que viene debajo.
    const v = { ...r }; for (let x = e; x && x !== document.body; x = x.parentElement) { const c = S(x); if (/hidden|clip|auto|scroll/.test(c.overflowX + c.overflowY)) { const b = x.getBoundingClientRect(); v.l = Math.max(v.l, b.left); v.r = Math.min(v.r, b.right); v.t = Math.max(v.t, b.top); v.b = Math.min(v.b, b.bottom); } if (c.position === 'fixed') break; }
    textos.push({ e, n, r, l: l.filter((x) => x.top < v.b - 3 && x.bottom > v.t + 3 && x.left < v.r - 3 && x.right > v.l + 3), v });
  }
  for (const { e, n, r, l } of textos) {
    const s = S(e), px = parseFloat(s.fontSize); let corta = null, mueve = false, tarjeta = null, puntos = false;
    for (let x = e; x && x !== raiz.parentElement; x = x.parentElement) {
      const c = S(x), b = x.getBoundingClientRect();
      if (c.textOverflow === 'ellipsis' || c.webkitLineClamp !== 'none') puntos = true;
      if (/auto|scroll/.test(c.overflowX + c.overflowY) && (x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 1)) mueve = true;
      if (!mueve && !puntos && !corta && /hidden|clip/.test(c.overflowX + c.overflowY) && x !== document.body && x !== document.documentElement && (r.r > b.right + 3 || r.l < b.left - 3 || r.b > b.bottom + px * .35 || r.t < b.top - px * .35)) corta = x;
      if (!tarjeta && pinta(c) && c.display !== 'inline') tarjeta = x;
      if (c.position === 'fixed') break;
    }
    if (corta && !e.closest('.reel, .marq, [data-corta]')) di('texto cortado', e, `por ${nombre(corta)}`);
    if (tarjeta && !mueve && !puntos && !corta) { const b = tarjeta.getBoundingClientRect(); if (r.r > b.right + 2 || r.l < b.left - 2 || r.b > b.bottom + 4 || r.t < b.top - 4) di('texto fuera de su tarjeta', e, `${nombre(tarjeta)} · ${Math.round(Math.max(r.r - b.right, b.left - r.l, r.b - b.bottom, b.top - r.t))} px`); }
    if (!mueve && !corta && !puntos && (r.r > W + 2 || r.l < -2)) di('texto fuera de la pantalla', e, `${Math.round(r.r)} de ${W}`);
    const filas = new Set(l.map((x) => Math.round(x.top / 4))).size, letras = n.data.trim().length;
    if (filas >= 4 && letras / filas < 9 && s.whiteSpace !== 'pre-wrap') di('texto estrujado', e, `${filas} líneas de ${Math.round(letras / filas)} letras`);
    if (px < 11.9 && !e.closest('sup')) di('letra pequeña', e, `${px} px`);
    // Contraste, solo sobre color liso (con foto o degradado detrás se mira a ojo).
    let f = e, foto = false, capas = []; while (f) { const c = S(f); if (c.backgroundImage !== 'none' || f.querySelector(':scope > :is(img, video, canvas)') && S(f).position !== 'static') { foto = true; break; } const k = col(c.backgroundColor); if (k[3] > 0) capas.push(k); if (k[3] > .97) break; if (c.position === 'fixed' || c.position === 'absolute') { if (!capas.length || capas.at(-1)[3] <= .97) { foto = true; break; } } f = f.parentElement; }
    if (!foto) {
      const mez = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1); let bg = [255, 255, 255, 1]; for (const k of capas.reverse()) bg = mez(k, bg);
      let op = 1; for (let x = e; x; x = x.parentElement) op *= +S(x).opacity; const t = col(s.color); t[3] *= op; const fg = mez(t, bg);
      const L = (c) => c.slice(0, 3).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((q, v, i) => q + v * [.2126, .7152, .0722][i], 0);
      const a = L(fg), z = L(bg), c = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), grande = px >= 24 || px >= 18.6 && +s.fontWeight >= 600;
      if (c < (grande ? 3 : 4.5) && !e.closest(':disabled, [aria-disabled=true]')) di('cuesta leerlo', e, `contraste ${c.toFixed(1)}`);
    }
  }
  // Un texto encima de otro.
  for (let i = 0; i < textos.length; i++) for (let j = i + 1; j < textos.length; j++) {
    const a = textos[i], b = textos[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const w = Math.min(a.v.r, b.v.r) - Math.max(a.v.l, b.v.l), h = Math.min(a.v.b, b.v.b) - Math.max(a.v.t, b.v.t); if (w < 4 || h < 5) continue;
    if (a.l.length > 1 || b.l.length > 1) { if (!a.l.some((x) => b.l.some((y) => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 4 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 5))) continue; }
    if (fijo(a.e) !== fijo(b.e) || pega(a.e) !== pega(b.e)) continue;
    di('un texto pisa a otro', a.e, `«${b.n.data.trim().slice(0, 30)}»`);
  }
  for (const v of raiz.querySelectorAll('svg')) { const c = v.parentElement; if (c.childElementCount !== 1 || c.textContent.trim() || !seVe(c)) continue; const r = c.getBoundingClientRect(); if (pinta(S(c)) && r.height > 24 && (r.width < r.height * .72 || r.width < v.getBoundingClientRect().width)) di('dibujo aplastado', c, `${Math.round(r.width)}×${Math.round(r.height)}`); }
  // El menú lateral cabe entero: si se desborda, frena la rueda del ratón.
  for (const e of document.querySelectorAll('.rail')) if (seVe(e) && e.scrollHeight > e.clientHeight + 1) di('menú lateral que no cabe', e, `${e.scrollHeight} de ${e.clientHeight}`);
  for (const i of raiz.querySelectorAll('img')) if (seVe(i) && i.complete && !i.naturalWidth && i.getBoundingClientRect().width > 2 && i.loading !== 'lazy') di('foto que no carga', i, i.getAttribute('src')?.slice(0, 60));
  // Los botones: que se puedan tocar.
  const y0 = scrollY, mandos = [...raiz.querySelectorAll('button, a[href], select, input:not([type=hidden]):not([type=file]), textarea, summary, [role=button]')].filter((e) => seVe(e) && !e.closest('[aria-hidden=true], .ox-story'));
  for (const e of mandos) {
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || S(e).pointerEvents === 'none') continue;
    const enTexto = /^inline/.test(S(e).display) && !e.matches('button') && e.parentElement.innerText?.trim().length > e.innerText?.trim().length + 3 || !!e.closest('h1, h2, h3, h4, td b') || e.matches('.basis-link, .basis');
    const campo = e.matches('input[type=checkbox], input[type=radio]') && (e.closest('label') || document.querySelector(`label[for="${e.id}"]`));
    if (r.right > W + 3 || r.left < -3) { let m = false; for (let x = e.parentElement; x; x = x.parentElement) if (/auto|scroll/.test(S(x).overflowX) && x.scrollWidth > x.clientWidth + 1) m = true; if (!m) di('botón fuera de la pantalla', e, `${Math.round(r.right)} de ${W}`); }
    for (let x = e.parentElement; x && x !== raiz.parentElement; x = x.parentElement) { const c = S(x), b = x.getBoundingClientRect(); if (c.position === 'fixed' || /auto|scroll/.test(c.overflowX)) break; if (S(e).position === 'absolute') break; if (parseFloat(c.borderRadius) > 5 && pinta(c)) { if (r.right > b.right + 2 || r.left < b.left - 2 || r.bottom > b.bottom + 3) di('botón fuera de su tarjeta', e, `de ${nombre(x)} · ${Math.round(Math.max(r.right - b.right, b.left - r.left, r.bottom - b.bottom))} px`); break; } }
    for (const h of e.children) { const b = h.getBoundingClientRect(); if (h.matches('.chip, i, svg') && seVe(h) && S(h).position !== 'absolute' && (b.right > r.right - 1 || b.left < r.left - 1) && pinta(S(e)) && b.width > 2) di('dibujo que se sale del botón', e, `${Math.round(b.right - r.right)} px`); }
    if (campo || enTexto || r.width > W * 1.5) continue; // un enlace dentro de una frase no es un botón
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; if (x < 0 || x > W || y < 0 || y > innerHeight) continue;
    const d = document.elementFromPoint(x, y); if (d && d !== e && !e.contains(d) && !d.contains(e) && !(d.closest('label') && d.closest('label').contains(e)) && !d.closest('.toast')) { di('botón tapado', e, `por ${nombre(d)}`); continue; }
    // Lo que se puede tocar de verdad, contando el margen invisible que lleve el botón.
    if (tactil) { const da = (dx, dy) => { const o = document.elementFromPoint(x + dx, y + dy); return o && (o === e || e.contains(o) || o.contains(e) && o.matches('label') || o.closest('.toast')); }; let alto = 0; for (let k = -22; k <= 22; k += 2) if (da(0, k)) alto += 2; if (alto < 32) di('botón pequeño para el dedo', e, `${Math.round(q.width)}×${alto}`); }
  }
  if (!modal) scrollTo({ top: y0, behavior: 'instant' });
  if (modal) {
    modal.scrollTo?.(0, 0); const b = modal.getBoundingClientRect(), x = modal.querySelector('.x');
    if (b.top < -1 || b.bottom > innerHeight + 1 || b.left < -1 || b.right > W + 1) di('la ventana no cabe', modal, `${Math.round(b.width)}×${Math.round(b.height)}`);
    if (!x || !seVe(x)) di('la ventana no se puede cerrar', modal);
    if (modal.scrollWidth > modal.clientWidth + 2 && !modal.querySelector('.v-grande')) di('la ventana se mueve de lado', modal, `${modal.scrollWidth} de ${modal.clientWidth}`);
  }
  return fallos;
}

/* ---------- el paseo ---------- */
const VENTANAS = ['mas', 'abrir-pop', 'crear', 'menu', 'ev-ver', 'ev-nuevo', 'pil-ver', 'pil-subir', 'pil-ordenar', 'pil-editar', 'pil-borrar', 'borrar-trabajo', 'adm-repartir', 'adm-rechazar', 'pt-no', 'tr-abrir', 'tr-otra', 'firmar', 'client-form', 'take-client', 'pedir-hablar', 'finish', 'rate', 'zoom', 'ver-foto', 'ver-post', 'cartas-ver', 'md-ver', 'as-ver', 'as-charla', 'ver-alex', 'reu-ver', 'rep-ver', 'mi-decalogo', 'bf-open', 'ev-movil'];
const PESTANAS = '[data-act="md-tab"], [data-act="post-cat"], [data-act="job-kind"], [data-act="cal-mes"], [data-act="oficio"], [data-act="as-lado"]';
const PUBLICAS = ['inicio', 'planes', 'razones', 'alta', 'entrar', 'decalogo', 'aviso-legal', 'privacidad', 'cookies', 'condiciones'];
const PAGINAS = ['reformas/', 'reformas/integral/', 'reformas/banos/', 'constructores/', 'guias/precio-reforma-mallorca/', 'guias/', '404.html'];
const DENTRO = ['panel', 'calendario', 'reuniones', 'comunidad', 'ranking', 'socios', 'trabajos', 'obras', 'publicar', 'clientes', 'mensajes', 'mi-ficha', 'mi-web', 'planes', 'mis-datos', 'socio-rp-otro', 'trabajo-rp1', 'decalogo'];
const todo = new Map(); let miradas = 0;
const apunta = (l, donde, w) => l.forEach((f) => { const k = `${f.que} · ${f.donde}${f.extra && !/\d/.test(f.extra) ? ` · ${f.extra}` : ''}`; const x = todo.get(k) || todo.set(k, { ...f, en: new Map() }).get(k); (x.en.get(donde) || x.en.set(donde, new Set()).get(donde)).add(w); });
async function pasea(b, quien, email, [w, h]) {
  const tactil = w <= 820, c = await b.newContext({ viewport: { width: w, height: h }, ...(tactil ? { isMobile: true, hasTouch: true } : {}), reducedMotion: 'reduce', deviceScaleFactor: 1 }), p = await c.newPage(); p.setDefaultTimeout(9000);
  let aqui = ''; p.on('pageerror', (e) => apunta([{ que: 'ERROR', donde: e.message.slice(0, 120), t: '', extra: '' }], `${quien}/${aqui}`, w));
  const mira = async (donde, foto = true) => { aqui = donde; await p.waitForTimeout(260); miradas += 1; apunta(await p.evaluate(mide, tactil), `${quien}/${donde}`, w); if (OUT && foto) await p.screenshot({ path: `${OUT}/${quien}-${donde.replace(/\W+/g, '_')}-${w}.png`, fullPage: !/ › /.test(donde) }).catch(() => null); };
  const listo = async () => { await p.waitForSelector('.ox-load', { state: 'detached' }).catch(() => null); await p.evaluate(() => document.querySelectorAll('.rv, [data-rv], .reveal').forEach((x) => x.classList.add('in', 'on', 'is'))); };
  try {
    if (email) { await p.goto(`${W}#entrar`); await listo(); await p.fill('#en-email', email); await p.fill('#en-pass', 'clave-segura-123'); await p.click('form[data-form=entrar] [type=submit]'); await p.waitForSelector('body[data-shell=app]'); await p.waitForTimeout(900); }
    const rutas = (quien === 'web' ? PUBLICAS : quien === 'jefe' ? [...DENTRO, 'asistente', 'altas', 'medidas', 'registro', 'directorio'] : DENTRO).filter((r) => !SOLO.length || SOLO.includes(r));
    if (!email) { await p.goto(W); await listo(); }
    for (const r of rutas) {
      const va = async () => { if (await p.evaluate(() => document.querySelector('#modal-root.open'))) await p.keyboard.press('Escape'); await p.evaluate((x) => { location.hash = x; scrollTo(0, 0); }, r); await p.waitForTimeout(350); };
      await va(); await p.waitForTimeout(450); await mira(r);
      const quedan = await p.evaluate(() => ({ route: document.body.dataset.route, hash: location.hash }));
      for (const act of VENTANAS) {
        const n = act === 'abrir-pop' ? await p.locator('[data-act="abrir-pop"]').filter({ visible: true }).count() : 1;
        for (let i = 0; i < n; i++) {
          const l = p.locator(`[data-act="${act}"]`).filter({ visible: true }).nth(i); if (!(await l.count())) continue;
          if (['mas', 'menu', 'crear', 'abrir-pop'].includes(act) && r !== rutas[0] && !(act === 'abrir-pop' && await l.evaluate((x) => !x.closest('.tb, .topbar')))) continue; // la barra es la misma en todas
          aqui = `${r} › ${act}`;
          await l.scrollIntoViewIfNeeded().catch(() => null); await l.evaluate((x) => x.click()); await p.waitForTimeout(300); await mira(`${r} › ${act}${i || ''}`);
          await p.keyboard.press('Escape'); await p.waitForTimeout(120);
          if (await p.locator('#modal-root.open .x').count()) await p.locator('#modal-root.open .x').click().catch(() => null);
          if (await p.evaluate((h0) => location.hash !== h0, quedan.hash)) await va();
          await p.evaluate(() => { document.activeElement?.blur?.(); document.body.click(); });
        }
      }
      const nt = Math.min(8, await p.locator(PESTANAS).filter({ visible: true }).count());
      for (let i = 0; i < nt; i++) { const l = p.locator(PESTANAS).filter({ visible: true }).nth(i); if (!(await l.count())) break; const k = (await l.innerText().catch(() => '')).split('\n')[0].slice(0, 14) || i; await l.evaluate((x) => x.click()); await mira(`${r} › pestaña ${k}`, r === 'medidas'); }
      if (r === 'asistente') { // la conversación: preguntar, seguir, plegarla y empezar otra
        for (const t of ['¿Qué hago hoy?', 'Escríbeme un mensaje para el grupo']) { aqui = `${r} › ${t}`; await p.fill('#cj-t', t); await p.locator('.cj-f button').click(); await p.waitForFunction(() => document.querySelector('.cj:not(.pensando) .cj-ia:last-child .cj-a')); await mira(`${r} › ${t}`); }
        if (await p.locator('.cj-x').isVisible()) { await p.click('.cj-x'); await mira(`${r} › plegada`); await p.click('.cj-s'); }
        await p.click('.cj-n'); if (await p.locator('.cj-x').isVisible()) await p.click('.cj-x');
      }
    }
    if (quien === 'web') for (const u of PAGINAS.filter((x) => !SOLO.length || SOLO.includes(x))) { aqui = u; await p.goto(new URL(`/${u}${u.endsWith('.html') ? '' : '?emu'}`, W).href); await p.waitForTimeout(700); await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((k) => setTimeout(k, 25)); } scrollTo(0, 0); }); await mira(u); }
  } catch (e) { apunta([{ que: 'ERROR del paseo', donde: e.message.split('\n')[0].slice(0, 160), t: '', extra: '' }], `${quien}/${aqui}`, w); }
  await c.close(); console.log(`  ${quien} a ${w} px, mirado`);
}
const { jefe, socio } = await siembra(), b = await chromium.launch();
const cola = TAM.flatMap((t) => pide(3, ['jefe', 'socio', 'web']).map((q) => [q, { jefe, socio, web: '' }[q], t]));
await Promise.all(Array.from({ length: 4 }, async () => { while (cola.length) await pasea(b, ...cola.shift()); }));
// El aparato de quien administra no suma visitas, ni en las páginas sueltas ni con la sesión cerrada; el de otra persona, sí.
if (pide(3, ['jefe', 'socio', 'web']).includes('jefe')) {
  const c = await b.newContext(), p = await c.newPage(), B = new URL('/', W).href; let n = 0; p.setDefaultTimeout(15000);
  c.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/apuntar')) n += 1; });
  const mira = async (u) => { n = 0; await p.goto('about:blank'); await p.goto(`${B}${u}?emu&probar-medidas`); await p.waitForTimeout(4000); return n; };
  try {
    const antes = await mira('guias/');
    await p.goto(`${B}?emu#entrar`); await p.fill('#en-email', jefe); await p.fill('#en-pass', 'clave-segura-123'); await p.click('form[data-form=entrar] [type=submit]'); await p.waitForSelector('body[data-shell=app]'); await p.waitForFunction(() => localStorage.getItem('club-no-contar') === '1');
    await p.evaluate(async () => { for (const d of await indexedDB.databases()) indexedDB.deleteDatabase(d.name); });
    const luego = await mira('guias/') + await mira('');
    if (!antes || luego) apunta([{ que: 'VISITAS mal contadas', donde: `otra persona: ${antes}, quien administra: ${luego}`, t: '', extra: '' }], 'jefe/visitas', 1280);
  } catch (e) { apunta([{ que: 'ERROR del paseo', donde: e.message.split('\n')[0].slice(0, 160), t: '', extra: '' }], 'jefe/visitas', 1280); }
  await c.close();
}
await b.close();
const l = [...todo.values()].sort((a, z) => a.que.localeCompare(z.que) || z.en.size - a.en.size);
let antes = ''; for (const f of l) { if (f.que !== antes) console.log(`\n✗ ${antes = f.que}`); console.log(`  ${f.donde}${f.t ? ` «${f.t}»` : ''}${f.extra ? ` (${f.extra})` : ''}\n      ${[...f.en].slice(0, 5).map(([d, s]) => `${d} ${[...s].join('/')}`).join(' · ')}${f.en.size > 5 ? ` · y ${f.en.size - 5} más` : ''}`); }
console.log(l.length ? `\n✗ ${l.length} cosas por arreglar en ${miradas} vistas` : `\n✓ ${miradas} vistas y todo en su sitio`); process.exit(l.length ? 1 : 0);
