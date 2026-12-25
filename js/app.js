// Arranque, rutas y acciones.
import { PLANS } from './data.js';
import { state, save, adopt, reset, me, company, job, post, clientReq, level, MAX_TAKERS, threadWith, slug, uniqueId, modo } from './store.js';
import { nube, arrancar, acc, llamar, explicar, cargarSolicitudes, despertar } from './nube.js';
import { montarChat } from './chat.js';
import * as C from './cuenta.js';
import * as L from './legal.js';
import * as A from './admin.js';
import * as S from './secretaria.js';
import * as CO from './consejero.js';
import * as PU from './puntos.js';
import * as N from './novedades.js';
import * as P from './peticiones.js';
import * as TR from './trato.js';
import { toast, openModal, closeModal, readImage } from './ui.js';
import { startInicio, stopInicio, irA, pausaScroll } from './inicio.js?v=48';
import { seleccion, volar } from './escenas.js';
import { startPanel, stopPanel, startBarra, repintarBarra } from './panel.js';
import * as T from './tablero.js';
import { GREMIOS } from './data.js';
import * as V from './views.js';
import { leerCampos, alDia, llega } from './campos.js';
import * as Pil from './pildoras.js';
import * as M from './medidas.js';
import * as Cu from './contador.js';
import * as G from './agenda.js';
import { guia, abre as abrirGuia } from './guia.js';
import * as K from './contrato.js';
import * as W from './miweb.js';
import { leerPersona, euros, guardarPdf } from './contrato-papel.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');

const fresh = () => ({
  socios: { q: '', gremio: '', zona: '', sistema: '', tipo: '', sort: 'reco', avail: false },
  jobs: { q: '', kind: '', gremio: '', zona: '', mode: '', mios: false },
  posts: { cat: '' },
});
let filters = fresh();
let drafts = {};        // lo que se está escribiendo en un formulario, por id de campo
let invite = null;      // socio al que se le está pasando un trabajo
let after = null;       // a dónde ir después de darse de alta
let cartasVistas = [];   // las cartas de Alex, mientras las lee
let postFotos = [];     // fotos que se van a publicar en la comunidad (hasta 6)
let lastRoute = '';

// La web es pública. Todo lo demás es la plataforma y pide estar dado de alta.
const LEGAL = ['aviso-legal', 'privacidad', 'cookies', 'condiciones'];
const PUBLIC = ['confirmar', 'correo', 'cartas', 'inicio', 'decalogo', 'razones', 'planes', 'alta', 'entrar', ...LEGAL];
// Pantallas del equipo del club (administrador y moderador).
const EQUIPO = ['asistente', 'altas', 'medidas', 'registro', 'directorio'];
const SIMPLE = [...PUBLIC, ...EQUIPO, 'mis-datos', 'admin', 'panel', 'calendario', 'reuniones', 'comunidad', 'ranking', 'socios', 'trabajos', 'obras', 'publicar', 'clientes', 'mensajes', 'mi-ficha', 'mi-web'];
const R = () => modo.real;
const staff = () => ['admin', 'moderador'].includes(nube.rol);

function parse() {
  const h = decodeURIComponent(location.hash.replace(/^#/, ''));
  if (!h) return { name: 'inicio' };
  if (SIMPLE.includes(h)) return { name: h };
  const m = h.match(/^(socio|trabajo|chat|contrato|confirmar|correo|cartas)-(.+)$/);
  if (m) return { name: m[1], id: m[2] };
  return { name: 'inicio', anchor: h };
}

let verificando = false, repinta = false;
/** Cambia de pantalla sin dejar la anterior en el botón «atrás». */
const ir = (hash) => { History.prototype.replaceState.call(history, null, '', '#' + hash); render(); }; // el del navegador, sin pasar por el que envuelve Next.js
const go = (hash) => { if (location.hash === '#' + hash) render(); else location.hash = hash; };

function persist() {
  if (!save()) toast('No se ha podido guardar en este navegador. Prueba con fotos más pequeñas.');
}

/* ---------- pintar ---------- */
let arrancada = false; // hasta que carga la conexión no se sabe quién es: no se le manda a ninguna pantalla
function render() {
  const route = parse();
  if (!arrancada && !R()) return route.name === 'inicio' ? undefined : pintar(route, C.cargando(), 'acceso');
  if (R() && !nube.listo) return pintar(route, C.cargando(), PUBLIC.includes(route.name) && route.name !== 'entrar' ? 'web' : 'acceso');

  // Quién puede ver qué.
  if (R() && nube.rol === 'pausado' && !PUBLIC.includes(route.name) && route.name !== 'mis-datos') return pintar(route, C.pausada(), 'acceso');
  if (route.name === 'admin') { T.tb.modo = 'club'; return ir('panel'); }          // enlace antiguo, aún sale en correos
  if (!PUBLIC.includes(route.name) && !me() && !(route.name === 'mis-datos' && nube.user)) {
    after = location.hash.slice(1);
    if (!R()) { toast('Firma el decálogo para entrar en la plataforma. Es gratis.'); return go('alta'); }
    if (!nube.user) toast('Entra con tu cuenta para ver la plataforma.');
    return go(nube.user ? 'alta' : 'entrar');
  }
  if (EQUIPO.includes(route.name) && !staff()) return ir('panel');
  if (EQUIPO.includes(route.name)) T.tb.modo = 'club';
  // El asistente, las altas y el registro son solo de Alex.
  if (['registro', 'asistente', 'altas', 'medidas'].includes(route.name) && nube.rol !== 'admin') return ir('panel');
  if (me()?.club && ['mi-ficha', 'mi-web', 'publicar'].includes(route.name)) return ir('panel');
  if (route.name === 'mi-web' && !R()) return ir('mi-ficha');
  if (me()?.club && route.name === 'socio' && route.id === state.me) return ir('panel');
  // Al confirmar el correo, quien administra va directo a su panel. La ficha de empresa la añade luego si quiere.
  if (route.name === 'alta' && nube.user && !nube.user.emailVerified) verificando = true;
  if (route.name === 'alta' && me() && (!me().club || verificando)) { verificando = false; return ir('panel'); }
  if (route.name === 'entrar' && nube.user) { const to = after || (me() ? 'panel' : 'alta'); after = null; return ir(to); }
  const club = T.enClub();
  if (route.name === 'confirmar') {
    if (!R()) return ir('alta');
    if (C.conf.llave !== route.id) {
      Object.assign(C.conf, { llave: route.id, d: null, error: '' });
      llamar('verAlta', { llave: route.id }).then((d) => { C.conf.d = d; }, (e) => { C.conf.error = explicar(e); }).then(() => { if (parse().name === 'confirmar') render(); });
    }
  }

  if (route.name === 'correo') {
    if (!R()) return ir('alta');
    if (C.correo.codigo !== route.id) {
      Object.assign(C.correo, { codigo: route.id, hecho: false, error: '' });
      acc.confirmarCorreo(route.id).then((dentro) => {
        C.correo.hecho = true;
        if (dentro) { toast('Correo confirmado.'); ir('alta'); }
      }, (e) => { C.correo.error = explicar(e); }).then(() => { if (parse().name === 'correo') render(); });
    }
  }

  if (route.name === 'chat') {
    const t = threadWith(route.id);
    if (t && (t.seen || 0) < t.msgs.length) {
      if (R()) { if (t.id.includes('_')) acc.visto(t.id, t.msgs.length - (t.previos || 0)); }
      else { t.seen = t.msgs.length; save(); }
    }
  }
  if (R() && ['clientes', 'obras'].includes(route.name) && lastRoute !== route.name) cargarSolicitudes();

  const html = {
    inicio: () => V.landing(),
    decalogo: () => V.decalogo(),
    razones: () => V.razones(),
    planes: () => V.planes(),
    alta: () => (R() ? C.alta() : V.alta()),
    panel: () => T.panel(),
    calendario: () => G.calendario(),
    reuniones: () => G.reuniones(),
    ranking: () => PU.ranking(),
    comunidad: () => V.comunidad(filters.posts, postFotos, drafts['co-cat']),
    socios: () => (club ? A.socios() : V.socios(filters.socios)),
    directorio: () => V.socios(filters.socios),
    socio: () => V.socio(route.id),
    trabajos: () => V.trabajos(filters.jobs),
    trabajo: () => V.trabajo(route.id),
    publicar: () => V.publicar(invite),
    obras: () => K.obras(),
    contrato: () => K.ver(route.id),
    clientes: () => (club ? A.clientes() : V.clientes()),
    medidas: () => M.medidas(),
    altas: () => A.altas(),
    asistente: () => S.asistente(),
    confirmar: () => C.confirmar(),
    correo: () => C.confirmarCorreo(),
    cartas: () => C.sinCartas(route.id),
    registro: () => A.cambios(),
    mensajes: () => V.mensajes(null),
    chat: () => V.mensajes(route.id),
    'mi-ficha': () => V.miFicha(),
    'mi-web': () => W.miWeb(),
    entrar: () => C.entrar(),
    'mis-datos': () => C.misDatos(),
    ...Object.fromEntries(LEGAL.map((n) => [n, () => L.legal(n)])),
  }[route.name]();

  // Con sesión, todo menos la portada va dentro de la plataforma. Sin terminar el alta, solo el logo y «Salir».
  pintar(route, html, me() && route.name !== 'inicio' ? 'app' : R() && nube.user && route.name !== 'inicio' ? 'acceso' : 'web');
}

function abreMenu(nav, open, quieto = false) {
  const b = nav?.querySelector('.menu-b');
  if (!b) return;
  nav.classList.toggle('ya', quieto); // al repintar, sin repetir la animación
  nav.classList.toggle('open', open);
  b.setAttribute('aria-expanded', open);
  b.setAttribute('aria-label', open ? 'Cerrar el menú' : 'Abrir el menú');
  pausaScroll(open);
}

let dibujado = '', dibujadoNav = '', llegan = false;
/** Lo que llega de la base de datos: se vuelve a dibujar solo si cambia algo de lo que se ve. */
const alLlegar = () => { llegan = true; try { render(); } finally { llegan = false; } };
/** Pone la pantalla sin perder el campo en el que se estaba escribiendo. */
function pintar(route, html, shell) {
  const activo = document.activeElement;
  const foco = activo?.id && activo.closest('#view') ? { id: activo.id, a: activo.selectionStart, b: activo.selectionEnd } : null;
  const key = route.name + (route.id || '');
  const changed = key !== lastRoute;
  const y = window.scrollY;
  // Mientras prepara su página web no se repinta: se perdería lo escrito y la vista previa volvería a cargar.
  // Y si llegan datos que no cambian lo que se ve, tampoco se toca: volver a dibujar corta el dedo a medias al bajar.
  const nuevo = conTira(html, route), igual = llegan && !changed && nuevo === dibujado;
  if (igual && route.name === 'inicio') { const nav = V.nav(route, shell); if (nav !== dibujadoNav && !$('#nav .nav.open')) $('#nav').innerHTML = dibujadoNav = nav; return; }
  if (!igual && !(route.name === 'mi-web' && !changed && $('[data-mw]') && !repinta)) view.innerHTML = dibujado = nuevo;
  if (route.name !== 'asistente') S.ui.lado = '';
  CO.monta(); // la conversación con el asistente vuelve a su sitio, con lo que se estaba escribiendo
  repinta = false;
  document.documentElement.classList.remove('pre');
  view.dataset.route = route.name;
  document.body.dataset.route = route.name;
  document.body.dataset.shell = shell;
  const menuAbierto = !changed && shell !== 'app' && $('#nav .nav.open'); // llegan datos con el menú abierto: sigue abierto
  const popAbierto = !changed && [...document.querySelectorAll('#nav .tb-pop .pop')].findIndex((p) => !p.hidden); // llega algo con la campana abierta: sigue abierta
  if (route.name === 'comunidad') N.vistas();
  $('#nav').innerHTML = dibujadoNav = shell === 'app' ? T.armazon(route) : V.nav(route, shell);
  const pop = popAbierto !== false && popAbierto >= 0 && document.querySelectorAll('#nav .tb-pop .pop')[popAbierto];
  if (pop) { pop.hidden = false; pop.style.animation = 'none'; pop.parentElement.querySelector('[data-act="abrir-pop"]')?.setAttribute('aria-expanded', 'true'); }
  const recien = shell === 'app' ? N.reciente(route.name) : '';
  mide();
  if (recien) toast(recien, { href: /ha subido un vídeo\.$/.test(recien) ? '#panel' : '#comunidad', label: 'Verlo' });
  if (menuAbierto) abreMenu($('#nav .nav'), true, true);
  $('#tabbar').innerHTML = shell === 'app' ? T.tabbar(route) : '';
  if (shell === 'app') startBarra({ aviso: toast, abrir: (d, h) => openModal(G.nuevoModal(d, '', h), { mid: true }) });
  applyDrafts();
  syncJobForm();

  if (changed) {
    lastRoute = key;
    if (route.name !== 'publicar') invite = null;
  }
  if (route.anchor) requestAnimationFrame(() => document.getElementById(route.anchor)?.scrollIntoView({ behavior: 'instant' }));
  else if (changed || Math.abs(window.scrollY - y) > 1) window.scrollTo(0, changed ? 0 : y); // si no se ha movido, ni tocarlo: cortaría el dedo a medias
  if (route.name === 'chat') scrollChat();
  if (route.name === 'inicio') startInicio(); else stopInicio();
  if (route.name === 'panel') startPanel(); else stopPanel();
  guia(shell === 'app' ? route.name : '');
  // Una publicación abierta en su ventana también se pone al día (respuestas y «buen trabajo»).
  const abierta = $('#modal-root .post-m .post');
  if (abierta) {
    const p = post(abierta.id.slice(5));
    const en = document.activeElement?.id?.startsWith('cm-') && document.activeElement.id;
    if (p) { abierta.outerHTML = V.postCard(p); applyDrafts(); if (en) document.getElementById(en)?.focus({ preventScroll: true }); }
    else closeModal();
  }
  document.title = titleFor(route);
  if (foco && !changed) {
    const el = document.getElementById(foco.id);
    if (el) { el.focus({ preventScroll: true }); try { if (foco.a != null) el.setSelectionRange(foco.a, foco.b); } catch { /* sin cursor */ } }
  }
}

/** Debajo del título de cada pantalla, lo que esa persona ha mandado y aún espera a Alex. */
function conTira(html, route) {
  const t = R() && me() ? P.tira(route.name, route.id) : '';
  if (!t) return html;
  const corte = route.name === 'trabajo' ? '</a>' : '</header>', i = html.indexOf(corte);
  return i < 0 ? html : html.slice(0, i + corte.length) + t + html.slice(i + corte.length);
}

function titleFor(r) {
  const base = 'El Club del Constructor';
  const t = {
    decalogo: 'Decálogo', razones: '30 razones', planes: 'Planes', alta: 'Entrar al club', panel: 'Inicio', calendario: 'Calendario', reuniones: 'Reuniones', comunidad: 'Comunidad', ranking: 'Ranking', socios: 'Socios',
    trabajos: 'Trabajos', obras: 'Mis obras', contrato: 'Contrato', publicar: 'Subir un trabajo', clientes: 'Solicitudes de clientes', mensajes: 'Mensajes', chat: 'Mensajes', 'mi-ficha': 'Mi ficha', 'mi-web': 'Mi página web',
    entrar: 'Entrar', 'mis-datos': 'Mis datos', altas: 'Altas', asistente: 'Asistente', confirmar: 'Confirma tu alta', correo: 'Confirma tu correo', cartas: 'Las cartas de Alex', registro: 'Cambios', directorio: 'Socios', 'aviso-legal': 'Aviso legal', privacidad: 'Política de privacidad',
    cookies: 'Política de cookies', condiciones: 'Condiciones de uso',
  }[r.name];
  if (r.name === 'socio') return `${company(r.id)?.name || 'Socio'} · ${base}`;
  if (r.name === 'trabajo') return `${job(r.id)?.title || 'Trabajo'} · ${base}`;
  return t ? `${t} · ${base}` : `${base} · Empresas de construcción y reformas en Mallorca`;
}

function refreshResults(scope) {
  const el = $('#results');
  if (el) el.innerHTML = scope === 'socios' ? V.sociosResults(filters.socios) : scope === 'jobs' ? V.jobsResults(filters.jobs) : V.feed(filters.posts);
  const count = $('#count');
  if (count && scope === 'socios') count.innerHTML = V.sociosCount(filters.socios);
  if (scope === 'posts') applyDrafts();
}

/** Repinta una sola publicación, para no mover la pantalla ni perder lo que se escribe en otra. */
function refreshPost(id) {
  const el = document.getElementById('post-' + id);
  const p = post(id);
  if (el && p) { el.outerHTML = V.postCard(p); applyDrafts(); }
}

/** Pagos de un contrato: se repinta solo esa parte, para no perder lo escrito. */
function pintarPagos() {
  const box = $('#ct-pagos');
  if (box) box.innerHTML = K.pagosHtml(K.borrador.id, K.dinero($('[data-ctimporte]')?.value));
}
function sumarPagos() {
  const imp = K.dinero($('[data-ctimporte]')?.value);
  const suma = K.borrador.pagos.reduce((n, p) => n + K.dinero(p.pct), 0);
  K.borrador.pagos.forEach((p, i) => { const b = $(`[data-ctimp="${i}"]`); if (b) b.textContent = imp ? euros(Math.round(imp * K.dinero(p.pct)) / 100) : ''; });
  const s = $('#ct-suma');
  if (!s) return;
  const mal = Math.abs(suma - 100) > 0.001;
  s.className = mal ? 'mal' : '';
  s.textContent = mal ? `Suman ${String(suma).replace('.', ',')} %. Tienen que sumar 100.` : 'Suman el 100 %';
}

function scrollChat() {
  const m = $('#msgs');
  if (m) m.scrollTop = m.scrollHeight;
}

function syncJobForm() {
  const row = $('#pj-com-row');
  if (row) row.hidden = !$('#pj-mode-com')?.checked;
}

const pintarOrden = () => { const b = $('[data-pil-o]'); if (b) b.outerHTML = Pil.ordenarModal(); };

/* ---------- borradores de formularios ---------- */
const val = (el) => (/checkbox|radio/.test(el.type) ? el.checked : el.value);

function applyDrafts() {
  for (const [id, v] of Object.entries(drafts)) {
    const el = document.getElementById(id);
    if (!el || !el.closest('form')) continue;
    if (/checkbox|radio/.test(el.type)) el.checked = v;
    else el.value = v;
  }
  alDia();
}

function clearDrafts(form) {
  form.querySelectorAll('[id]').forEach((el) => delete drafts[el.id]);
}

/** En la hoja de elegir quién hace un trabajo: dice qué porcentaje falta y lleva a él. */
function faltaTrato([campo, t]) { fail('tr-err', t); campo.focus(); campo.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
/** Cambia de pregunta en el alta y la enseña desde arriba. El botón de atrás del móvil también vale. */
function irPregunta(n) {
  const form = document.querySelector('form[data-form="alta"].aq');
  C.preguntas.n = n;
  if (!form) return;
  C.verPregunta(form);
  window.scrollTo(0, 0);
  form.querySelector('[data-q]:not([hidden]) h2')?.focus({ preventScroll: true });
}
addEventListener('popstate', (e) => { if (document.querySelector('form[data-form="alta"].aq')) irPregunta(e.state?.pregunta || 1); });

function fail(id, text) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
}

/* ---------- sesión ---------- */
function requireMe(backTo) {
  if (me()) return true;
  after = backTo || location.hash.slice(1);
  toast('Firma el decálogo para entrar en la plataforma. Es gratis.');
  go('alta');
  return false;
}

/**
 * Ejecuta una operación con el servidor: bloquea el botón mientras tanto
 * y, si falla, explica el motivo en el formulario o en un aviso.
 */
/** La lista para elegir a quién dar un trabajo: los filtros se suman, y se puede buscar por el nombre. */
function filtraReparto(h) {
  const on = [...h.querySelectorAll('[data-ver][aria-pressed=true]')].map((b) => b.dataset.ver), q = A.sinTildes(h.querySelector('[data-rep-q]')?.value).trim(), l = [...h.querySelectorAll('li[data-es]')];
  // Al buscar por el nombre no se aplican los filtros: si Alex sabe a quién quiere, tiene que salir.
  l.forEach((x) => { x.hidden = q ? !x.dataset.q.includes(q) : !on.every((k) => x.dataset.es.split(' ').includes(k)); });
  const n = l.filter((x) => !x.hidden).length;
  h.querySelector('.rep-n').textContent = q && !n ? 'Nadie se llama así.' : A.cuantosSalen(n, l.length);
}

async function servidor(fn, { el, err } = {}) {
  const b = el?.tagName === 'FORM' ? el.querySelector('[type=submit]') : el;
  if (b?.disabled) return undefined;
  if (b) { b.disabled = true; b.classList.add('busy'); }
  try {
    return await fn();
  } catch (e) {
    console.warn(e);
    if (err && document.getElementById(err)) fail(err, explicar(e)); else toast(explicar(e));
    return undefined;
  } finally {
    if (b?.isConnected) { b.disabled = false; b.classList.remove('busy'); }
  }
}

function descargar(nombre, datos) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }));
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- acciones de botones ---------- */
/** Abre el formulario del cliente ya rellenado con lo que eligió en la portada. */
function abrirCliente(pre = {}, foto = null) {
  openModal(R() ? C.clienteForm() : V.clientModal(), { mid: true });
  const f = $('#modal-root form[data-form="client"]');
  if (!f) return;
  const set = (sel, v) => { const x = f.querySelector(sel); if (x && v) x.value = v; };
  set('#cf-gremio', pre.gremio);
  set('#cf-zona', pre.zona);
  set('#cf-budget', pre.budget);
  set('#cf-when', pre.cuando);
  if (foto) {
    const g = GREMIOS.find((x) => x.id === pre.gremio);
    f.insertAdjacentHTML('afterbegin', `<figure class="cf-foto"><img src="${foto.currentSrc || foto.src}" alt=""><figcaption>${g ? g.name : ''}</figcaption></figure>`);
    f.closest('.modal').style.animation = 'none';
    volar(foto, f.querySelector('.cf-foto'));
  }
  f.querySelector('#cf-what')?.focus({ preventScroll: true });
}

const actions = {
  'ver-clave'(el) {
    const i = document.getElementById(el.dataset.for);
    if (!i) return;
    const ver = i.type === 'password';
    i.type = ver ? 'text' : 'password';
    el.setAttribute('aria-label', ver ? 'Ocultar la contraseña' : 'Mostrar la contraseña');
  },

  async google(el) { await servidor(() => acc.google(), { el, err: el.dataset.err }); },

  async comprobar(el) {
    const ok = await servidor(() => acc.comprobar(), { el, err: 'vf-err' });
    if (ok === false) fail('vf-err', 'Todavía no nos consta. Abre el enlace del correo y vuelve a pulsar.');
  },

  async reenviar(el) {
    if (await servidor(() => acc.reenviar(), { el, err: 'vf-err' })) toast('Te lo hemos enviado otra vez.');
  },

  async recuperar(el) {
    const email = $('#en-email')?.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(email || '')) return fail('en-err', 'Escribe tu correo arriba y vuelve a pulsar.');
    await servidor(() => acc.recuperar(email), { el, err: 'en-err' });
    const ok = $('#en-ok');
    if (ok && $('#en-err')?.hidden) { ok.textContent = `Si hay una cuenta con ${email}, te llega un correo para cambiar la contraseña.`; ok.hidden = false; }
  },

  firmar() { openModal(W.firmaModal(), { mid: true }); },
  async 'mi-decalogo'(el) {
    const r = await servidor(() => acc.decalogo(), { el });
    if (r) { guardarPdf(r); toast('Descargado.'); }
  },
  async 'copiar-web'() {
    const url = W.enlace(nube.pagina?.slug || '');
    try { await navigator.clipboard.writeText(url); toast('Enlace copiado. Ponlo en tu Instagram o mándalo por WhatsApp.'); } catch { toast(url); }
  },

  async exportar(el) {
    const datos = await servidor(() => acc.exportar(), { el });
    if (datos) { descargar('mis-datos-club-del-constructor.json', datos); toast('Descargado.'); }
  },

  async 'adm-decidir'(el) {
    if (await servidor(() => acc.decidir(el.dataset.uid, el.dataset.d), { el })) toast(el.dataset.d === 'activo' ? 'Ya está dentro. Le hemos avisado por correo.' : 'Hecho.');
  },

  'adm-rechazar'(el) {
    openModal(A.rechazarModal(el.dataset.uid, el.dataset.nombre, el.dataset.d || 'rechazado'));
  },

  'adm-contacto'(el) {
    return servidor(() => acc.contacto(el.dataset.id), { el });
  },

  async 'adm-publicar'(el) {
    const r = await servidor(() => acc.publicarSolicitud(el.dataset.id), { el });
    if (r) toast(r.avisados ? `Publicada. Avisados ${r.avisados} socios VIP del oficio.` : 'Publicada. Ya la ven los socios según su plan.');
  },

  'adm-repartir'(el) { openModal(A.repartirModal(el.dataset.id)); },

  async 'adm-pasar'(el) {
    if (!confirm(`¿Eliges a ${el.querySelector('b').textContent}? Recibirá ahora mismo el teléfono del cliente.`)) return;
    const r = await servidor(() => acc.repartir(el.dataset.id, el.dataset.uid), { el });
    if (r) { closeModal(); toast(`Hecho. ${r.nombre} ya tiene el contacto y el cliente lo sabe.${r.cambio ? ' La empresa anterior ya no ve sus datos.' : ''}`); }
  },

  async 'adm-descartar'(el) {
    if (!confirm('¿Descartar esta solicitud? No la verá ningún socio.')) return;
    if (await servidor(async () => { await acc.descartarSolicitud(el.dataset.id); return true; }, { el })) toast('Descartada.');
  },

  async 'adm-activar-plan'(el) {
    if (await servidor(() => acc.plan(el.dataset.uid, el.dataset.plan), { el })) toast('Plan activado.');
  },

  async 'pedir-plan'(el) {
    if (await servidor(() => acc.pedirPlan(el.dataset.plan), { el })) {
      toast('Apuntado. Te avisamos en cuanto abra.');
    }
  },

  'close-modal': () => closeModal(),

  /* calendario y reuniones */
  'cal-mes'(el) {
    const [a, m] = (G.ui.mes || G.hoy().slice(0, 7)).split('-').map(Number);
    const d = new Date(a, m - 1 + Number(el.dataset.n), 1);
    G.ui.mes = G.iso(d).slice(0, 7);
    G.ui.dia = G.hoy().startsWith(G.ui.mes) ? G.hoy() : G.iso(d);
    render();
  },
  'cal-hoy'() { G.ui.mes = ''; G.ui.dia = ''; render(); },
  'cal-dia'(el) {
    G.ui.dia = el.dataset.dia;
    G.ui.mes = el.dataset.dia.slice(0, 7);
    render();
    view.querySelector('.cd.sel')?.focus({ preventScroll: true });
    if (innerWidth < 1000) view.querySelector('.ag-dia')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },
  'reu-ver'(el) { G.ui.ver = el.dataset.ver; render(); },
  'ev-nuevo'(el) { openModal(G.nuevoModal(el.dataset.dia, el.dataset.id), { mid: true }); },
  'ev-ver'(el) { const e = G.evento(el.dataset.id); if (e) openModal(G.verModal(e)); },
  async 'ev-ir'(el) {
    const e = G.evento(el.dataset.id);
    if (!e || !me()) return;
    const r = el.getAttribute('aria-pressed') === 'true' ? '' : el.dataset.r;
    if (R()) { if (!(await servidor(() => acc.responder(e.id, r), { el }))) return; }
    const otros = (l) => l.filter((x) => x !== state.me);
    e.van = [...otros(e.van), ...(r === 'si' ? [state.me] : [])];
    e.noVan = [...otros(e.noVan), ...(r === 'no' ? [state.me] : [])];
    persist();
    if ($('#modal-root .ev-m')) openModal(G.verModal(e));
    render();
    toast(r === 'si' ? 'Apuntado. Te lo hemos puesto en el calendario.' : r === 'no' ? 'Vale, le decimos que no puedes.' : 'Respuesta quitada.');
  },
  async 'ev-anular'(el) {
    const e = G.evento(el.dataset.id);
    if (!e) return;
    const otros = e.van.filter((x) => x !== state.me).length;
    if (!confirm(e.para === 'yo' ? '¿Borrar esto de tu calendario?' : `¿Anular la reunión?${otros ? ` Avisaremos a quien iba a ir.` : ''}`)) return;
    if (R()) { if (!(await servidor(() => acc.anular(e.id), { el }))) return; }
    else if (e.para === 'yo') state.events = state.events.filter((x) => x !== e);
    else e.cancelada = true;
    persist();
    closeModal();
    render();
    toast(e.para === 'yo' ? 'Borrado del calendario.' : 'Reunión anulada.');
  },
  'ev-movil'(el) {
    const e = G.evento(el.dataset.id);
    if (!e) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([G.ics(e)], { type: 'text/calendar;charset=utf-8' }));
    a.download = `${slug(e.title)}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Abre el archivo y se guarda en el calendario de tu móvil.');
  },
  crear() { openModal(T.crearModal()); },
  mas() { openModal(T.masModal(parse())); },
  'abrir-pop'(el) {
    const p = el.parentElement.querySelector('.pop');
    const abre = p.hidden;
    cerrarPops();
    p.hidden = !abre; el.setAttribute('aria-expanded', abre);
    if (abre) p.querySelector('a, button')?.focus({ preventScroll: true });
  },
  'cambiar-panel'() { T.tb.modo = T.tb.modo === 'club' ? 'empresa' : 'club'; closeModal(); go('panel'); },
  'barra-hoy'() { const v = G.barraUi.d; G.barraUi.d = 0; G.barraUi.m = null; repintarBarra(v ? -1 : 0); },
  'barra-sig'() { G.barraUi.d += 1; G.barraUi.m = null; repintarBarra(1); },
  'recargar-web'() { location.reload(); },
  'recargar-clientes'() { cargarSolicitudes(); render(); },
  'ver-guia'() { cerrarPops(); closeModal(); if (location.hash !== '#panel') go('panel'); setTimeout(abrirGuia, 450); },
  'rep-ver'(el) {
    el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true');
    filtraReparto(el.closest('.reparto'));
  },
  async 'md-recordar'(el) {
    const a = JSON.parse(el.dataset.a), r = await servidor(() => acc.recordar(a), { el });
    if (r) toast(r.van ? (r.van === 1 ? 'Hecho. Le he mandado un correo de tu parte.' : `Hecho. Les he mandado un correo a los ${r.van}.`) : 'Ya se lo recordamos hoy. Mañana se puede otra vez.');
  },
  'md-ver'(el) { M.ui.abierto = M.ui.abierto === el.dataset.ver ? '' : el.dataset.ver; render(); },
  'md-dias'(el) { M.ui.dias = Number(el.dataset.dias); render(); },
  'md-tab'(el) { M.ui.tab = el.dataset.tab; M.ui.abierto = ''; render(); window.scrollTo(0, 0); const n = $('.mt-g'), b = $('.mt-g [aria-pressed="true"]'); if (n && b) n.scrollLeft = b.offsetLeft - 20; },
  'as-charla'(el) { S.ui.abierta = S.ui.abierta === el.dataset.id ? '' : el.dataset.id; render(); },
  'as-lado'(el) { S.ui.lado = el.dataset.ver; render(); document.getElementById(el.id)?.focus({ preventScroll: true }); },
  'as-ver'(el) { S.ui.ver = el.dataset.ver; render(); },
  async 'pt-si'(el) {
    N.callar(); // lo acaba de aprobar: no hace falta decirle otra vez que ha salido
    if (await servidor(() => acc.decidirPeticion([el.dataset.id], 'aprobar'), { el })) toast(P.daPaso(el.dataset.id) ? 'Hecho. Ya pueden hablar, y tú estás dentro.' : 'Aprobado. Ya ha salido.');
  },
  async 'pt-todas'(el) {
    const r = await servidor(() => acc.decidirPeticion(el.dataset.ids.split(' '), 'aprobar'), { el });
    if (r) toast(r.fallos.length ? `Han salido ${r.hechas}. ${r.fallos.length === 1 ? 'Una no se ha podido' : `${r.fallos.length} no se han podido`}: mira por qué en su tarjeta.` : `Aprobadas las ${r.hechas}. Ya han salido.`);
  },
  'tr-abrir'(el) {
    openModal(TR.delegarModal(el.dataset));
    const h = $('.trato'); if (h) TR.pintar(h);
  },
  async 'tr-proponer'(el) {
    const h = el.closest('.trato'), t = TR.leer(h);
    if (t.mal) return faltaTrato(t.mal);
    const r = await servidor(() => acc.negociar(h.dataset.peticion, 'proponer', { porcentaje: t.porcentaje, club: t.club }), { el, err: 'tr-err' });
    if (!r) return;
    if (r.turno === 'hecho') { Object.assign(h.dataset, { turno: 'hecho', suyo: t.porcentaje ?? '', club: t.club }); TR.pintar(h); toast('De acuerdo. Ahora decide quién lo hace.'); }
    else { closeModal(); toast(`Se lo he mandado a ${h.dataset.autor}. Te aviso en cuanto conteste.`); }
  },
  async 'tr-si'(el) {
    const p = P.propuestas().find((x) => x.id === el.dataset.id);
    if (p && await servidor(() => acc.negociar(p.id, 'aceptar', { porcentaje: p.pacto.porcentaje, club: p.pacto.porcentajeClub }), { el })) toast('Estáis de acuerdo. El club busca quién lo hace y te avisa.');
  },
  'tr-otra'(el) { const p = P.propuestas().find((x) => x.id === el.dataset.id); if (p) openModal(TR.otraModal(p)); },
  'ver-trabajo'(el) { cerrarPops(); go(`trabajo-${el.dataset.id}`); },
  async 'cartas-ver'(el) {
    const r = await servidor(() => acc.cartas(), { el });
    if (!r) return;
    cartasVistas = r.cartas;
    openModal(S.cartasModal(cartasVistas, 0), { mid: true });
  },
  'cartas-una'(el) { const m = $('.cartas-m'); if (m) m.outerHTML = S.cartasModal(cartasVistas, Number(el.dataset.i)); },
  async 'cartas-baja'(el) {
    if (await servidor(() => acc.bajaCartas(el.dataset.llave), { el, err: 'ca-err' })) { el.closest('[data-cartas]').innerHTML = '<h1>Hecho</h1><p>Ya no te llegan más cartas de estas. Los avisos de tus trabajos y mensajes siguen igual.</p>'; }
  },
  async 'tr-dar'(el) {
    const h = el.closest('.trato'), t = TR.leer(h);
    if (t.mal) return faltaTrato(t.mal);
    const hablado = !TR.acordado(h);
    const quien = company(el.dataset.uid)?.name || 'este socio', { peticion, trabajo } = h.dataset;
    if (!confirm(`${quien} hará «${h.querySelector('.hint b').textContent}».\n${TR.enCorto(t, h.dataset.autor)}.\n\n${hablado ? `OJO: ${h.dataset.autor} aún no ha dicho que sí a estos porcentajes aquí. Sigue solo si ya lo habéis hablado.` : 'Les avisamos a los dos ahora mismo.'} ¿Lo mando?`)) return;
    N.callar();
    const trato = { porcentaje: t.porcentaje, club: t.club, para: el.dataset.uid, hablado };
    const r = await servidor(() => (peticion ? acc.decidirPeticion([peticion], 'aprobar', '', trato) : acc.delegar(trabajo, trato)), { el, err: 'tr-err' });
    if (r) { closeModal(); toast(`Hecho. Lo hace ${quien}. Ya podéis hablar los tres.`); }
  },
  async 'tr-preguntar'(el) {
    const h = el.closest('.trato'), t = TR.leer(h);
    if (t.mal) return faltaTrato(t.mal);
    const hablado = !TR.acordado(h);
    if (hablado && !confirm(`${h.dataset.autor} aún no ha dicho que sí a estos porcentajes aquí.\n${TR.enCorto(t, h.dataset.autor)}.\n\n¿Ya lo habéis hablado? Si es así, lo subo a la comunidad.`)) return;
    N.callar();
    if (await servidor(() => acc.decidirPeticion([h.dataset.peticion], 'aprobar', '', { porcentaje: t.porcentaje, club: t.club, hablado }), { el, err: 'tr-err' })) { closeModal(); toast('Subido a la comunidad. Cuando alguien lo quiera, te lo digo y eliges.', { href: '#comunidad', label: 'Verlo' }); }
  },
  'pt-no'(el) { const p = P.porDecidir().find((x) => x.id === el.dataset.id); if (p) openModal(P.noModal(p)); },
  'pt-razon'(el) { const t = document.getElementById('pt-motivo'); t.value = el.textContent; t.focus(); },
  'pt-vale'(el) { P.darPorVista(el.dataset.id); render(); },
  async 'pt-retirar'(el) {
    if (!confirm('¿Retirarlo? No llegará a salir.')) return;
    if (await servidor(() => acc.retirar(el.dataset.id), { el })) toast('Retirado.');
  },
  async 'as-fuera'(el) { if (await servidor(() => acc.contestarDuda(el.dataset.id), { el })) toast('Apuntada como contestada.'); },
  'adm-ver'(el) { A.filtro.obra = el.dataset.ver; render(); },
  async 'copiar-alta'() {
    closeModal();
    try { await navigator.clipboard.writeText(A.ENLACE_ALTA); toast('Enlace copiado. Pégalo en tu grupo de WhatsApp.'); }
    catch { toast(`Este es el enlace: ${A.ENLACE_ALTA.replace('https://', '')}`); }
  },
  'ver-alex'() { openModal('<video class="v-grande" src="video/alex.mp4?v=9" poster="video/alex.jpg?v=8" controls autoplay playsinline></video>', { mid: true }); },
  'avisar-pub'() { toast('Apuntado. Te avisamos en cuanto abra.'); },

  menu(el) {
    const nav = el.closest('.nav');
    abreMenu(nav, !nav.classList.contains('open'));
  },

  scroll(el) {
    const to = el.dataset.to;
    if (parse().name !== 'inicio') return go(to);
    closeMenu();
    irA(document.getElementById(to));
  },

  'demo-login'(el) {
    closeModal();
    if (R()) return go('entrar');
    state.me = 'nivelia';
    persist();
    toast('Estás dentro como Nivelia Reformas, una cuenta de ejemplo con plan VIP.');
    go(el.dataset.go || after || 'panel');
    after = null;
  },

  async logout() {
    if (R()) { CO.olvida(); await acc.salir(); after = null; return go('inicio'); }
    state.me = null;
    persist();
    go('inicio');
  },

  reset() {
    if (R()) return;
    reset();
    filters = fresh();
    drafts = {};
    postFotos = [];
    toast('Demo reiniciada.');
    go('inicio');
  },

  'clear-filters'(el) {
    filters[el.dataset.scope] = fresh()[el.dataset.scope];
    render();
  },

  'job-kind'(el) {
    filters.jobs.kind = el.dataset.kind;
    el.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
    refreshResults('jobs');
  },

  'ver-ranking'(el) { PU.verRanking(!!el.dataset.siempre); render(); },

  'post-cat'(el) {
    filters.posts.cat = el.dataset.cat;
    el.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
    refreshResults('posts');
  },

  /** En la demo se cambia de plan sin pagar, para enseñar qué abre cada uno. */
  'set-plan'(el) {
    const p = PLANS.find((x) => x.id === el.dataset.plan);
    if (!p || !me() || R()) return;
    me().plan = p.id;
    persist();
    toast(`Ahora ves la plataforma con el plan ${p.name}. Es una demo: no se cobra nada.`, p.level ? { href: '#clientes', label: 'Ver clientes' } : undefined);
    render();
  },

  like(el) {
    const p = post(el.dataset.id);
    if (!p) return;
    if (R()) return servidor(() => acc.like(p.id));
    const i = p.likes.indexOf(state.me);
    if (i < 0) p.likes.push(state.me); else p.likes.splice(i, 1);
    persist();
    refreshPost(p.id);
  },

  'drop-post-photo'(el) {
    postFotos.splice(Number(el.dataset.i), 1);
    render();
  },

  /** Abre un espacio de la comunidad listo para escribir en él. */
  escribir(el) {
    drafts['co-cat'] = el.dataset.cat;
    filters.posts.cat = el.dataset.cat === 'presentaciones' ? 'presentaciones' : filters.posts.cat;
    if (parse().name !== 'comunidad') { go('comunidad'); setTimeout(() => $('#co-text')?.focus(), 400); return; }
    render();
    $('.composer')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    $('#co-text')?.focus({ preventScroll: true });
  },

  /* los vídeos de Alex */
  'pil-ver'(el) { cerrarPops(); const h = Pil.verModal(el.dataset.id); if (!h) return; Pil.visto(el.dataset.id); if ($('#modal-root').classList.contains('open')) closeModal(); openModal(h, { mid: true }); if (parse().name === 'panel') render(); },
  'pil-subir'() { cerrarPops(); if (Pil.subida.activa) return toast('Espera a que termine el vídeo que estás subiendo.'); openModal(Pil.subirModal(), { mid: true }); },
  'pil-ordenar'() { openModal(Pil.ordenarModal(), { mid: true }); },
  'pil-editar'(el) { openModal(Pil.editarModal(el.dataset.id), { mid: true }); },
  'pil-borrar'(el) { openModal(Pil.borrarModal(el.dataset.id), { mid: true }); },
  'borrar-trabajo'(el) { const j = job(el.dataset.id); if (j) openModal(V.borrarTrabajoModal(j)); },
  async 'borrar-trabajo-si'(el) {
    if (!(await servidor(() => acc.borrarTrabajo(el.dataset.id), { el }))) return;
    closeModal();
    if (parse().name === 'trabajo') go('trabajos');
    toast('Trabajo borrado.');
  },
  async 'pil-borrar-si'(el) { if (await servidor(async () => { await acc.borrarPildora(el.dataset.id); return true; }, { el })) { closeModal(); toast('Vídeo borrado.'); } },
  async 'pil-mover'(el) { if (await servidor(async () => { await acc.moverPildora(el.dataset.id, Number(el.dataset.d)); return true; }, { el })) pintarOrden(); },
  async 'pil-primero'(el) { if (await servidor(async () => { await acc.pildoraPrimero(el.dataset.id); return true; }, { el })) pintarOrden(); },

  'ver-foto'(el) {
    const p = post(el.dataset.id);
    if (p) openModal(V.fotoModal(p, Number(el.dataset.i)), { wide: true });
  },

  'ver-post'(el) {
    const p = post(el.dataset.id);
    if (!p) return;
    openModal(`<div class="post-m">${V.postCard(p)}</div>`, { mid: true });
    if ('escribe' in el.dataset) setTimeout(() => $('.post-m .reply input')?.focus({ preventScroll: true }), 60);
  },

  async 'foro-ia'(el) {
    const r = await servidor(() => acc.respuestaForo(el.dataset.id, el.dataset.que), { el });
    if (r) toast(el.dataset.que === 'cancelar' ? 'Vale, no contesta.' : r.queda === 'salio' ? 'Ya está contestado.' : 'No ha hecho falta: ya habías contestado.');
  },
  async 'borrar-com'(el) {
    if (!confirm('¿Borras esta respuesta?')) return;
    if (await servidor(async () => { await acc.borrarComentario(el.dataset.post, el.dataset.id); return true; }, { el })) toast('Borrada.');
  },

  async 'borrar-post'(el) {
    const p = post(el.dataset.id);
    if (!p || !confirm('¿Borras esta publicación? También se borran las respuestas.')) return;
    if (R()) { if (!(await servidor(async () => { await acc.borrarPost(p.id); return true; }, { el }))) return; }
    else { state.posts = state.posts.filter((x) => x !== p); persist(); render(); }
    closeModal();
    toast('Borrada.');
  },

  'client-form'() {
    abrirCliente();
  },

  oficio(el) {
    abrirCliente({ gremio: el.dataset.gremio }, el.querySelector('img'));
  },

  'take-client'(el) {
    const r = clientReq(el.dataset.id);
    if (!r || level() < 1) return;
    openModal(V.takeModal(r));
  },

  message(el) {
    if (!requireMe('chat-' + el.dataset.id)) return;
    threadWith(el.dataset.id, true);
    persist();
    if (el.closest('#modal-root')) closeModal();
    go('chat-' + el.dataset.id);
  },

  'pedir-hablar'(el) {
    if (!requireMe('socio-' + el.dataset.id)) return;
    openModal(V.hablarModal(company(el.dataset.id)));
  },
  async 'conv-abre'(el) {
    const abre = !!el.dataset.abre;
    if (await servidor(() => acc.conversacion(el.dataset.id, abre), { el })) toast(abre ? 'Abierta. Ya pueden escribirse.' : 'Cerrada. Ya no pueden escribirse.');
  },

  invite(el) {
    if (!requireMe('socio-' + el.dataset.id)) return;
    invite = el.dataset.id;
    go('publicar');
  },

  async finish(el) {
    const j = job(el.dataset.job);
    if (!j) return;
    if (R()) {
      if (await servidor(() => acc.cerrar(j.id), { el })) openModal(V.rateModal(j));
      return;
    }
    j.status = 'terminado';
    persist();
    render();
    openModal(V.rateModal(j));
  },

  async 'ct-pdf'(el) {
    if (!R()) return window.print();
    const r = await servidor(() => acc.contrato('descargarContrato', { id: el.dataset.id }), { el });
    if (r) guardarPdf(r);
  },

  'ct-reparto'(el) { K.reparto(Number(el.dataset.i)); pintarPagos(); },
  'ct-anadir'() { if (K.borrador.pagos.length < 8) K.borrador.pagos.push({ concepto: '', pct: '' }); pintarPagos(); document.querySelector('#ct-pagos li:last-child input')?.focus(); },
  'ct-quitar'(el) { K.borrador.pagos.splice(Number(el.dataset.i), 1); pintarPagos(); },
  'ct-corregir'(el) { Object.assign(K.borrador, { id: el.dataset.id, editar: true, pagos: [] }); render(); window.scrollTo(0, 0); },
  'alta-atras'() { if (history.state?.pregunta === C.preguntas.n) history.back(); else irPregunta(Math.max(1, C.preguntas.n - 1)); },
  'ct-dejar'() { document.querySelectorAll('form[data-form="contrato"]').forEach(clearDrafts); Object.assign(K.borrador, { id: '', editar: false, pagos: [] }); render(); window.scrollTo(0, 0); },
  async 'ct-pagado'(el) { await servidor(() => acc.contrato('avanzarContrato', { id: el.dataset.id, accion: 'pagado', i: Number(el.dataset.i) }), { el }); },
  async 'ct-terminar'(el) {
    if (!confirm('¿Está terminada la obra? Ya no podrás deshacerlo.')) return;
    if (await servidor(() => acc.contrato('avanzarContrato', { id: el.dataset.id, accion: 'terminado' }), { el })) toast('Obra terminada. Enhorabuena.');
  },

  rate(el) {
    const j = job(el.dataset.job);
    if (j) openModal(V.rateModal(j));
  },

  zoom(el) {
    const c = company(el.dataset.id);
    if (c) openModal(V.zoomModal(c, Number(el.dataset.i)), { wide: true });
  },

  'del-photo'(el) {
    if (R()) return servidor(() => acc.quitarFoto(me().gallery[Number(el.dataset.i)]), { el });
    me().gallery.splice(Number(el.dataset.i), 1);
    persist();
    render();
  },
};

/* ---------- formularios ---------- */
const forms = {
  async 'pt-no'(form, d) {
    const motivo = d.get('motivo').trim();
    if (motivo.length < 5) return fail('pt-err', 'Escribe el motivo: le llega por correo.');
    if (await servidor(() => acc.decidirPeticion([form.dataset.id], 'rechazar', motivo), { el: form, err: 'pt-err' })) { closeModal(); toast('Hecho. Se lo hemos dicho de tu parte.'); }
  },

  'buscar-app'(form, fd) {
    filters.socios.q = String(fd.get('q') || '').trim();
    go('socios');
  },

  buscar() {
    abrirCliente(seleccion());
  },

  async 'adm-rechazar'(form, d) {
    const motivo = d.get('motivo').trim();
    if (motivo.length < 5) return fail('rz-err', 'Escribe el motivo: le llega por correo.');
    if (await servidor(() => acc.decidir(form.dataset.uid, form.dataset.d, motivo), { el: form, err: 'rz-err' })) {
      closeModal();
      toast('Hecho. Le hemos avisado por correo.');
    }
  },

  async registro(form, d) {
    const email = d.get('email').trim();
    const pass = d.get('pass');
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail('rg-err', 'Revisa el correo: le falta algo.');
    if (pass.length < 8) return fail('rg-err', 'La contraseña necesita al menos 8 caracteres.');
    await servidor(() => acc.registrar(email, pass), { el: form, err: 'rg-err' });
  },

  async 'tr-otra'(form, d) {
    const p = P.propuestas().find((x) => x.id === form.dataset.id), v = d.get('pct'), nota = (d.get('nota') || '').trim(), pct = v === null ? null : Number(v.replace(',', '.'));
    if (!p) return closeModal();
    if (pct !== null && !(v.trim() && pct >= 0 && pct <= 30)) return fail('to-err', 'Pon un porcentaje de 0 a 30.');
    if ((pct === null || pct === p.pacto.porcentaje) && nota.length < 5) return fail('to-err', 'Cambia el porcentaje o cuéntale al club qué no te encaja.');
    if (await servidor(() => acc.negociar(p.id, 'pedir', { porcentaje: pct, nota }), { el: form.querySelector('[type=submit]'), err: 'to-err' })) { closeModal(); toast('Enviado. El club te contesta aquí y por correo.'); }
  },
  async confirmar(form, d) {
    const pass = d.get('pass');
    if (pass.length < 8) return fail('cf-err', 'La contraseña necesita al menos 8 caracteres.');
    const ok = await servidor(async () => {
      const r = await llamar('confirmarAlta', { llave: C.conf.llave, pass });
      C.conf.d = { ...C.conf.d, hecha: true };
      await acc.entrar(r.email, pass);
      return true;
    }, { el: form, err: 'cf-err' });
    if (!ok) return;
    toast('Ya estás dentro del club.', { href: '#mi-ficha', label: 'Completar mi ficha' });
    after = null; go('panel');
  },

  async contestar(form, d) {
    const id = form.dataset.id, texto = d.get('texto').trim();
    if (texto.length < 2) return fail(`du-err-${id}`, 'Escribe la respuesta.');
    if (await servidor(() => acc.contestarDuda(id, texto), { el: form, err: `du-err-${id}` })) { clearDrafts(form); toast('Enviada. Le llega a su correo.'); }
  },

  async entrar(form, d) {
    const email = d.get('email').trim();
    if (!/^\S+@\S+\.\S+$/.test(email) || !d.get('pass')) return fail('en-err', 'Escribe tu correo y tu contraseña.');
    try { if (d.get('recordar')) localStorage.setItem('club-correo', email); else localStorage.removeItem('club-correo'); } catch { /* sin almacenamiento */ }
    await servidor(() => acc.entrar(email, d.get('pass')), { el: form, err: 'en-err' });
  },

  async evento(form, d) {
    const x = {
      para: d.get('para'), title: d.get('title').trim(), fecha: d.get('fecha'), hora: d.get('hora'), dura: Number(d.get('dura')) || 60,
      inv: d.get('para') === 'invitados' ? d.getAll('inv') : [], lugar: d.get('lugar').trim(), enlace: d.get('enlace').trim(), detalle: d.get('detalle').trim(),
    };
    if (x.title.length < 3) return fail('ev-err', 'Escribe qué es, por ejemplo «Café de socios».');
    if (!x.fecha || !x.hora) return fail('ev-err', 'Elige el día y la hora.');
    if (x.fecha < G.hoy()) return fail('ev-err', 'Ese día ya ha pasado.');
    if (x.para === 'invitados' && !x.inv.length) return fail('ev-err', 'Marca al menos a un socio.');
    if (x.enlace && !/^https:\/\/\S+$/.test(x.enlace)) return fail('ev-err', 'El enlace de la videollamada tiene que empezar por https://');
    if (x.para !== 'yo' && !x.lugar && !x.enlace) return fail('ev-err', 'Di dónde es, o pon el enlace de la videollamada.');
    let r;
    if (R()) {
      const { title: titulo, inv: invitados, ...resto } = x;
      r = await servidor(() => acc.evento({ ...resto, titulo, invitados }), { el: form, err: 'ev-err' });
      if (!r) return;
    } else {
      const club = x.para === 'club';
      state.events.push({ ...x, para: club ? 'todos' : x.para, tipo: club ? 'club' : 'socio', id: 'e' + Date.now().toString(36), by: state.me, van: [state.me], noVan: [], cancelada: false });
      persist();
    }
    clearDrafts(form);
    closeModal();
    G.ui.dia = x.fecha;
    G.ui.mes = x.fecha.slice(0, 7);
    G.ui.ver = 'proximas';
    if (r?.pendiente) { toast(P.enviado(r), ['calendario', 'reuniones'].includes(parse().name) ? undefined : { href: '#reuniones', label: 'Ver' }); return render(); }
    toast(x.para === 'yo' ? 'Guardado en tu calendario.' : x.para === 'invitados' ? `Reunión convocada.${R() ? ` ${x.inv.length === 1 ? 'Le hemos avisado' : 'Les hemos avisado'} por correo.` : ''}` : 'Reunión convocada. Ya la ven todos los socios.',
      ['calendario', 'reuniones'].includes(parse().name) ? undefined : { href: '#calendario', label: 'Ver' });
    render();
  },

  async borrar(form, d) {
    if (d.get('txt').trim() !== 'BORRAR') return fail('bo-err', 'Escribe BORRAR, en mayúsculas, para confirmar.');
    if (await servidor(async () => { await acc.borrar(); return true; }, { el: form, err: 'bo-err' })) {
      toast('Tu cuenta se ha borrado. Gracias por haber sido parte del club.');
      go('inicio');
    }
  },

  async pildora(form, d) {
    const titulo = d.get('titulo').trim(), texto = d.get('texto').trim(), id = form.dataset.id, archivo = d.get('archivo');
    const mal = id ? '' : await Pil.revisar(archivo);
    if (mal) return fail('pil-err', mal);
    if (titulo.length < 3) return fail('pil-err', 'Ponle un título, para que sepan de qué va.');
    clearDrafts(form);
    if (id) {
      if (await servidor(async () => { await acc.editarPildora(id, { titulo, texto }); return true; }, { el: form, err: 'pil-err' })) { closeModal(); toast('Guardado.'); }
      return;
    }
    // La ventana se cierra y la subida sigue: se ve cómo va en el inicio.
    Object.assign(Pil.subida, { titulo, pct: 0, activa: true });
    closeModal();
    if (parse().name === 'panel') render(); else go('panel');
    const ok = await servidor(async () => { await acc.subirPildora({ archivo, titulo, texto }, Pil.avance); return true; });
    Pil.subida.activa = false;
    render();
    if (ok) toast('Subido. Lo preparamos y sale solo en unos minutos.');
  },

  async alta(form, d) {
    const f = leerCampos(form);
    if (R()) {
      const name = d.get('name').trim();
      const signer = d.get('signer').trim();
      // Una pregunta por pantalla: «Siguiente» mira solo la que se ve; al final, todas.
      const n = C.preguntas.n, ultima = n === C.preguntas.total;
      for (let i = ultima ? 1 : n; i <= n; i++) {
        const falta = C.faltaEn(i, d);
        if (falta) { if (i !== n) irPregunta(i); return fail('al-err', falta); }
      }
      if (!ultima) { irPregunta(n + 1); History.prototype.pushState.call(history, { pregunta: n + 1 }, ''); return; }
      const ok = await servidor(async () => {
        await acc.alta({
          nombre: name, tipo: d.get('type'), ...f, firma: signer,
          decalogo: C.DECALOGO_VERSION, aceptaCondiciones: true, aceptaPrivacidad: true, comunicaciones: !!d.get('com'),
          textoVersion: C.DECALOGO_VERSION,
        });
        return true;
      }, { el: form, err: 'al-err' });
      if (!ok) return;
      clearDrafts(form);
      C.preguntas.n = 1;
      toast('Decálogo firmado. Ya estás dentro del club.', { href: '#mi-ficha', label: 'Completar mi ficha' });
      go(after && after !== 'alta' ? after : 'panel');
      after = null;
      return;
    }
    const name = d.get('name').trim();
    const email = d.get('email').trim();
    const signer = d.get('signer').trim();
    if (name.length < 2) return fail('al-err', 'Escribe el nombre de tu empresa.');
    if (!f.gremios.length) return fail('al-err', 'Marca al menos un trabajo de los que haces.');
    if (!d.get('zona')) return fail('al-err', 'Elige tu municipio.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail('al-err', 'Revisa el correo: le falta algo.');
    if (signer.length < 5) return fail('al-err', 'Escribe el nombre y los apellidos de quien firma el decálogo.');
    if (!d.get('ok')) return fail('al-err', 'Para entrar hay que firmar el decálogo: marca la casilla.');
    const id = uniqueId(slug(name), state.companies);
    const now = new Date().toISOString();
    state.companies.push({
      id, name, type: d.get('type'), ...f, sistemas: ['tradicional'],
      size: d.get('type') === 'autonomo' ? '1' : '2-5', years: 1, plan: 'gratis', verified: false, available: true, status: 'Disponible',
      hue: 120 + Math.floor(Math.random() * 90), joined: now, signed: now, signedBy: signer, web: '', phone: '', email, about: '', services: [],
      logo: null, cover: null, gallery: [],
    });
    state.me = id;
    persist();
    clearDrafts(form);
    toast('Decálogo firmado. Ya estás dentro del club.', { href: '#mi-ficha', label: 'Completar mi ficha' });
    go(after || 'panel');
    after = null;
  },

  async firmar(form, d) {
    const firma = d.get('firma').trim();
    if (firma.length < 5) return fail('fi-err', 'Escribe tu nombre y tus apellidos.');
    if (!d.get('ok')) return fail('fi-err', 'Marca la casilla para firmar.');
    if (!(await servidor(async () => { await acc.firmar(firma); return true; }, { el: form, err: 'fi-err' }))) return;
    clearDrafts(form);
    closeModal();
    toast('Firmado. Te hemos mandado una copia a tu correo.');
    render();
  },

  async miweb(form, d) {
    const activa = !!d.get('activa'), direccion = W.direccion(d.get('direccion')), antes = nube.pagina?.activa;
    if (direccion.length < 3) return fail('mw-err', 'La dirección necesita al menos 3 letras.');
    const datos = { activa, direccion, frase: d.get('frase').trim(), fondo: d.get('fondo'), color: d.get('color') };
    const r = await servidor(() => acc.pagina(datos), { el: form, err: 'mw-err' });
    if (!r) return;
    nube.pagina = { slug: r.slug, activa: r.activa, frase: datos.frase, fondo: datos.fondo, color: datos.color, enviada: !!r.pendiente };
    clearDrafts(form);
    repinta = true;
    render();
    if (r.pendiente) return toast(P.enviado(r));
    toast(activa ? (antes ? 'Cambios publicados.' : 'Ya está publicada.') : antes ? 'Página apagada. Nadie la ve.' : 'Guardada. Cuando quieras, publícala.', activa ? { href: `/empresa/${r.slug}`, label: 'Abrir mi página' } : undefined);
  },

  async ficha(form, d) {
    const u = me();
    const name = d.get('name').trim();
    const { gremios, zona, zonas } = leerCampos(form);
    if (name.length < 2) return fail('mf-err', 'El nombre no puede quedar vacío.');
    if (!gremios.length) return fail('mf-err', 'Marca al menos un oficio.');
    const cambios = {
      name, about: d.get('about').trim(), gremios, sistemas: d.getAll('sistemas'),
      services: d.get('services').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 8),
      zona, zonas,
      size: d.get('size'), years: Math.max(0, Math.min(80, Number(d.get('years')) || 0)),
      web: d.get('web').trim().replace(/^https?:\/\//, ''), phone: d.get('phone').trim(),
      status: d.get('status').trim(), available: !!d.get('available'),
    };
    const r = R() ? await servidor(() => acc.ficha({ ...u, ...cambios }), { el: form, err: 'mf-err' }) : {};
    if (!r) return;
    Object.assign(u, cambios);
    persist();
    clearDrafts(form);
    toast(P.enviado(r, 'Ficha guardada.'), { href: '#socio-' + u.id, label: 'Ver mi ficha' });
    render();
  },

  async job(form, d) {
    const title = d.get('title').trim();
    const desc = d.get('desc').trim();
    if (title.length < 6) return fail('pj-err', 'Ponle un título que se entienda, por ejemplo «Reforma de baño en piso».');
    if (!d.get('gremio') || !d.get('zona')) return fail('pj-err', 'Elige el oficio y el municipio.');
    if (!d.get('start').trim() || !d.get('budget').trim()) return fail('pj-err', 'Indica cuándo empieza y un presupuesto aproximado.');
    if (desc.length < 20) return fail('pj-err', 'Cuenta el trabajo con un poco más de detalle.');
    const mode = d.get('mode');
    const tanto = (k) => { const v = String(d.get(k) || '').trim().replace(',', '.'); return v === '' ? NaN : Number(v); };
    const commission = mode === 'comision' ? tanto('commission') : null, club = d.has('club') ? tanto('club') : null;
    if (commission !== null && !(commission >= 0 && commission <= 30)) return fail('pj-err', 'Pon qué porcentaje pides, de 0 a 30. Si no pides nada, pon 0.');
    if (club !== null && !(club >= 0 && club <= 30)) return fail('pj-err', 'Pon qué se lleva el club, de 0 a 30.');
    if (R()) {
      const datos = { kind: d.get('kind'), title, gremio: d.get('gremio'), zona: d.get('zona'), budget: d.get('budget').trim(), start: d.get('start').trim(), mode, commission, club, desc };
      const invitado = invite && company(invite);
      const r = await servidor(() => acc.trabajo(datos, invitado?.id), { el: form, err: 'pj-err' });
      if (!r) return;
      invite = null;
      clearDrafts(form);
      toast(P.enviado(r, invitado ? `Enviado a ${invitado.name} y publicado para todos.` : 'Trabajo publicado. Ya lo ven los demás socios.', 'elige'));
      return go(r.pendiente ? 'trabajos' : 'trabajo-' + r.id);
    }
    const id = uniqueId(slug(title), state.jobs);
    const j = {
      id, kind: d.get('kind'), title, gremio: d.get('gremio'), zona: d.get('zona'),
      budget: d.get('budget').trim(), start: d.get('start').trim(), mode,
      commission,
      by: state.me, status: 'abierto', date: new Date().toISOString(), desc, applicants: [], assignedTo: null, rated: false,
    };
    state.jobs.push(j);
    if (invite && company(invite)) {
      threadWith(invite, true).msgs.push({ from: state.me, text: `Te propongo este trabajo: «${title}» (${j.budget}, ${j.zona}). Está en Trabajos con todos los detalles.`, date: new Date().toISOString() });
    }
    const invited = invite;
    invite = null;
    persist();
    clearDrafts(form);
    toast(invited ? `Enviado a ${company(invited).name} y publicado para todos.` : 'Trabajo publicado. Ya lo ven los demás socios.');
    go('trabajo-' + id);
    demoApplicants(id, invited);
  },

  async apply(form, d) {
    if (!requireMe()) return;
    const j = job(form.dataset.job);
    const msg = d.get('msg').trim();
    if (!j) return;
    if (msg.length < 10) return $('#ap-msg').focus();
    if (R()) {
      const r = await servidor(() => acc.ofertar(j.id, msg), { el: form });
      if (!r) return;
      clearDrafts(form);
      return toast(P.enviado(r, 'Conversación abierta.', true));
    }
    j.applicants.push({ by: state.me, msg, date: new Date().toISOString() });
    persist();
    clearDrafts(form);
    toast('Solicitud enviada.');
    render();
  },

  async contrato(form, d) {
    const t = (k) => String(d.get(k) || '').trim();
    const ces = form.dataset.modelo === 'cesion';
    const terminos = {
      objeto: t('objeto'), lugar: t('lugar'), inicio: t('inicio'), importe: K.dinero(t('importe')), extra: t('extra'),
      ...(ces ? { comision: K.dinero(t('comision')), cuando: t('cuando') }
        : { plazo: t('plazo'), materiales: t('materiales'), garantia: Number(t('garantia')), pagos: K.borrador.pagos.map((p) => ({ concepto: p.concepto.trim(), pct: K.dinero(p.pct) })) }),
    };
    const r = await servidor(() => acc.contrato('proponerContrato', { origen: form.dataset.origen, id: form.dataset.id, yo: leerPersona(d), terminos }), { el: form, err: 'ct-err' });
    if (!r) return document.getElementById('ct-err')?.scrollIntoView({ block: 'center' });
    clearDrafts(form);
    Object.assign(K.borrador, { id: '', editar: false, pagos: [] });
    toast('Contrato enviado. Te avisamos cuando conteste.');
    render();
    window.scrollTo(0, 0);
  },
  async 'ct-firmar-b'(form, d) {
    const r = await servidor(() => acc.contrato('responderContrato', { id: form.dataset.id, version: Number(form.dataset.version), accion: 'firmar', acepto: d.get('acepto') === 'on', yo: leerPersona(d) }), { el: form, err: 'ct-err' });
    if (r) { clearDrafts(form); toast('Firmado. Ahora firma la otra parte.'); }
  },
  async 'ct-firmar-a'(form, d) {
    const r = await servidor(() => acc.contrato('firmarContrato', { id: form.dataset.id, version: Number(form.dataset.version), huella: form.dataset.huella, acepto: d.get('acepto') === 'on' }), { el: form, err: 'ct-err' });
    if (r) { clearDrafts(form); toast('Contrato cerrado. Os hemos mandado una copia a los dos.'); }
  },
  async 'ct-cambios'(form, d) {
    const r = await servidor(() => acc.contrato('responderContrato', { id: form.dataset.id, version: Number(form.dataset.version), accion: 'cambios', comentario: String(d.get('comentario') || '').trim() }), { el: form, err: 'ct-err2' });
    if (r) { clearDrafts(form); toast('Se lo hemos dicho. Te llegará corregido.'); }
  },

  async hablar(form, d) {
    const mensaje = d.get('mensaje').trim();
    if (mensaje.length < 10) return fail('ha-err', 'Cuéntalo en una frase, para que el club sepa de qué va.');
    const r = await servidor(() => acc.pedirHablar(form.dataset.id, mensaje), { el: form, err: 'ha-err' });
    if (!r) return;
    clearDrafts(form); closeModal();
    toast(P.enviado(r, 'Conversación abierta.', true));
  },

  async msg(form, d) {
    const text = d.get('text').trim();
    if (!text) return;
    if (R()) {
      const input = $('#m-text');
      if (input) input.value = '';
      clearDrafts(form);
      if (!(await servidor(async () => { await acc.mensaje(form.dataset.id, text); return true; }))) { if (input) input.value = text; }
      return $('#m-text')?.focus();
    }
    threadWith(form.dataset.id, true).msgs.push({ from: state.me, text, date: new Date().toISOString() });
    persist();
    clearDrafts(form);
    $('#thread').innerHTML = V.chatBody(form.dataset.id);
    scrollChat();
    $('#m-text')?.focus();
  },

  async rate(form, d) {
    const j = job(form.dataset.job);
    const text = d.get('text').trim();
    if (!j) return;
    if (text.length < 8) return fail('rt-err', 'Escribe una frase para que sirva a otros socios.');
    if (R()) {
      const r = await servidor(() => acc.valorar(j.id, Number(d.get('stars')) || 5, text), { el: form, err: 'rt-err' });
      if (!r) return;
      clearDrafts(form);
      closeModal();
      if (r.pendiente) return toast(P.enviado(r));
      return toast('Valoración publicada. Gracias por cuidar el club.', { href: '#socio-' + (j.by === state.me ? j.assignedTo : j.by), label: 'Verla' });
    }
    state.reviews.push({ id: 'r' + Date.now().toString(36), to: j.by === state.me ? j.assignedTo : j.by, from: state.me, stars: Number(d.get('stars')) || 5, text, job: j.title, date: new Date().toISOString() });
    j.status = 'terminado';
    j.rated = true;
    persist();
    clearDrafts(form);
    closeModal();
    toast('Valoración publicada. Gracias por cuidar el club.', { href: '#socio-' + (j.by === state.me ? j.assignedTo : j.by), label: 'Verla' });
    render();
  },

  async post(form, d) {
    const text = d.get('text').trim();
    if (text.length < 10) return fail('co-err', 'Cuéntalo con un poco más de detalle para que los socios puedan responder.');
    if (R()) {
      const r = await servidor(() => acc.publicar(d.get('cat') || 'obras', text, postFotos), { el: form, err: 'co-err' });
      if (!r) return;
      postFotos = [];
      filters.posts.cat = '';
      clearDrafts(form);
      closeModal();
      toast(P.enviado(r, 'Publicado en la comunidad.'));
      return render();
    }
    const p = { id: 'p' + Date.now().toString(36), by: state.me, cat: d.get('cat') || 'obras', date: new Date().toISOString(), likes: [], comments: [], text, photos: postFotos };
    state.posts.push(p);
    if (!save()) {
      state.posts.pop();
      return fail('co-err', 'La foto no cabe en este navegador. Prueba con una más pequeña.');
    }
    postFotos = [];
    filters.posts.cat = '';
    clearDrafts(form);
    toast('Publicado en la comunidad.');
    render();
    demoReply(p.id);
  },

  async comment(form, d) {
    const p = post(form.dataset.id);
    const text = d.get('text').trim();
    if (!p || !text) return;
    if (R()) {
      const r = await servidor(() => acc.comentar(p.id, text), { el: form });
      if (!r) return;
      clearDrafts(form);
      form.reset();
      return r.pendiente ? toast(P.enviado(r)) : undefined;
    }
    p.comments.push({ by: state.me, text, date: new Date().toISOString() });
    persist();
    clearDrafts(form);
    refreshPost(p.id);
  },

  /** Lo que rellena un cliente en la portada entra como solicitud en la plataforma. */
  async client(form, d) {
    const what = d.get('what').trim();
    if (what.length < 15) return fail('cf-err', 'Cuéntanos un poco más de la obra: qué es y de qué tamaño.');
    if (!d.get('gremio') || !d.get('zona')) return fail('cf-err', 'Elige el tipo de obra y el municipio.');
    if (R()) {
      const email = d.get('email').trim();
      if (d.get('name').trim().length < 2) return fail('cf-err', 'Déjanos tu nombre.');
      if (!/^\S+@\S+\.\S+$/.test(email)) return fail('cf-err', 'Revisa el correo: ahí te enviamos la confirmación.');
      if (!d.get('ok')) return fail('cf-err', 'Marca la casilla para que podamos compartir tu obra con las empresas.');
      const ok = await servidor(() => acc.solicitud({
        descripcion: what, gremio: d.get('gremio'), zona: d.get('zona'), presupuesto: d.get('budget'), plazo: d.get('when').trim(),
        nombre: d.get('name').trim(), email, telefono: d.get('phone').trim(), aceptaPrivacidad: true, web: d.get('web'),
      }), { el: form, err: 'cf-err' });
      if (!ok) return;
      clearDrafts(form);
      return openModal(C.clienteHecho());
    }
    if (d.get('name').trim().length < 2 || d.get('contact').trim().length < 6) return fail('cf-err', 'Déjanos tu nombre y un teléfono o correo para presentarte a las empresas.');
    const first = what.split(/[.\n]/)[0].trim();
    const r = {
      id: 'c' + Date.now().toString(36), title: first.length > 64 ? first.slice(0, 61).trimEnd() + '…' : first, gremio: d.get('gremio'), zona: d.get('zona'),
      budget: d.get('budget'), when: d.get('when').trim() || 'Sin fecha cerrada', origin: 'Web del club', date: new Date().toISOString(), takers: [], desc: what,
      contact: { name: d.get('name').trim(), via: d.get('contact').trim() },
    };
    state.clientReqs.push(r);
    persist();
    clearDrafts(form);
    openModal(V.clientDone(r));
    if (parse().name === 'clientes') render();
  },

  async take(form) {
    const r = clientReq(form.dataset.id);
    if (R()) {
      if (!r) return closeModal();
      if (!(await servidor(() => acc.interesa(r.id), { el: form }))) return;
      closeModal();
      return toast('Apuntado. Si el club te elige, te llega un correo con el teléfono del cliente.');
    }
    if (!r || r.wants?.includes(state.me) || r.takers.length >= MAX_TAKERS) return closeModal();
    (r.wants ||= []).push(state.me);
    persist();
    closeModal();
    toast('Apuntado. Si el club te elige, te llega el teléfono del cliente.');
    render();
  },
};

/** En la demo no hay más gente conectada: simulamos que dos socios del oficio se apuntan. */
function demoApplicants(jobId, invitedId) {
  const j = job(jobId);
  if (!j) return;
  const texts = [
    'Nos encaja por zona y por fechas. Podemos ir a verlo esta semana y pasarte un planning.',
    'Tenemos hueco justo para entonces. Te enseño dos trabajos parecidos que hemos terminado este año.',
  ];
  const pool = state.companies.filter((c) => c.id !== state.me && c.id !== 'rapidex');
  const pick = [
    ...(invitedId ? [company(invitedId)] : []),
    ...pool.filter((c) => c.gremios.includes(j.gremio) && llega(c, j.zona)),
    ...pool.filter((c) => c.gremios.includes(j.gremio)),
    ...pool.filter((c) => c.zona === j.zona),
    ...pool,
  ].filter((c, i, a) => c && a.indexOf(c) === i).slice(0, 2);
  pick.forEach((c, i) => {
    setTimeout(() => {
      const jj = job(jobId);
      if (!jj || jj.status !== 'abierto' || jj.applicants.some((a) => a.by === c.id)) return;
      jj.applicants.push({ by: c.id, msg: texts[i], date: new Date().toISOString() });
      persist();
      toast(`${c.name} se ha apuntado a tu trabajo (solicitud de ejemplo).`, { href: '#trabajo-' + jobId, label: 'Ver' });
      if (['trabajo', 'panel'].includes(parse().name)) render();
    }, 3500 + i * 4500);
  });
}

/** Igual en la comunidad: un socio responde a lo que publiques, para que se vea el foro vivo. */
function demoReply(postId) {
  setTimeout(() => {
    const p = post(postId);
    const c = company(state.me === 'tubex' ? 'brava' : 'tubex');
    if (!p || !c || p.comments.some((m) => m.by === c.id)) return;
    p.comments.push({ by: c.id, text: 'Buena aportación. Si te hace falta una mano con eso, escríbeme por mensajes.', date: new Date().toISOString() });
    persist();
    toast(`${c.name} ha respondido a tu publicación (respuesta de ejemplo).`);
    if (parse().name === 'comunidad') refreshPost(postId);
  }, 4200);
}

/* ---------- fotos ---------- */
async function upload(input) {
  const u = me();
  const kind = input.dataset.upload;
  const files = [...input.files];
  input.value = '';
  if (!u || !files.length) return;
  try {
    if (kind === 'post') {
      const caben = files.slice(0, 6 - postFotos.length);
      if (caben.length < files.length) toast('Caben 6 fotos por publicación.');
      for (const f of caben) postFotos.push(await readImage(f, 1400, 0.8));
      return render();
    }
    if (R()) {
      const lotes = kind === 'logo' ? [[files[0], 320, 0.85]] : kind === 'cover' ? [[files[0], 1400, 0.8]]
        : files.slice(0, Math.max(0, 12 - u.gallery.length)).map((f) => [f, 1100, 0.78]);
      if (!lotes.length) return toast('Ya tienes 12 fotos. Quita alguna para subir otras.');
      toast(lotes.length > 1 ? `Subiendo ${lotes.length} fotos…` : 'Subiendo la foto…');
      const nuevas = [];
      let r;
      for (const [f, max, q] of lotes) {
        const dataUrl = await readImage(f, max, q);
        r = await servidor(() => acc.imagen(kind === 'logo' ? 'logo' : kind === 'cover' ? 'portada' : 'galeria', dataUrl));
        if (!r) return undefined;
        nuevas.push(r);
      }
      if (kind === 'gallery') r = await servidor(() => acc.fotos(nuevas));
      return r && toast(P.enviado(r, nuevas.length > 1 ? 'Fotos guardadas.' : 'Foto guardada.'));
    }
    if (kind === 'logo') u.logo = await readImage(files[0], 320, 0.85);
    else if (kind === 'cover') u.cover = await readImage(files[0], 1400, 0.8);
    else {
      for (const f of files.slice(0, 6 - u.gallery.length)) u.gallery.push(await readImage(f, 1100, 0.78));
    }
  } catch {
    return toast('Ese archivo no es una foto. Sube un JPG o un PNG.');
  }
  if (!save()) {
    if (kind === 'gallery') u.gallery.pop(); else u[kind] = null;
    save();
    return toast('No cabe en este navegador. Prueba con una foto más pequeña.');
  }
  toast('Foto guardada.');
  render();
}

/* ---------- eventos ---------- */
const closeMenu = () => {
  const nav = $('.nav.open');
  if (!nav) return;
  nav.classList.remove('open');
  const b = nav.querySelector('.menu-b');
  b?.setAttribute('aria-expanded', 'false');
  b?.setAttribute('aria-label', 'Abrir el menú');
  pausaScroll(false);
};

document.addEventListener('click', (e) => {
  // el menú de móvil se cierra al elegir un enlace o al tocar fuera
  if (!e.target.closest('.menu-b') && (e.target.closest('.links a, .links button') || !e.target.closest('.nav'))) closeMenu();
  if (e.target.closest('#modal-root a[href^="#"]')) closeModal();
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) { if (el.tagName !== 'A') e.preventDefault(); fn(el, e); }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  form.querySelectorAll('.err').forEach((x) => (x.hidden = true));
  forms[form.dataset.form]?.(form, new FormData(form));
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if ('repQ' in el.dataset) return filtraReparto(el.closest('.reparto'));
  if (el.dataset.comprobado) {
    acc.comprobado(el.dataset.comprobado, el.checked).then(() => toast(el.checked ? 'Marcado. Ya sale en su ficha.' : 'Quitado de su ficha.'), (x) => { el.checked = !el.checked; toast(explicar(x)); });
    return;
  }
  if ('trato' in el.dataset) { TR.pintar(el.closest('.trato')); $('#tr-err').hidden = true; return; }
  if ('evbusca' in el.dataset) {
    const q = el.value.trim().toLowerCase();
    el.closest('.f').querySelectorAll('.ev-socios label').forEach((l) => { l.hidden = !!q && !l.dataset.n.includes(q); });
    return;
  }
  if (el.dataset.admfiltro) {
    A.filtro[el.dataset.admfiltro] = el.value;
    const cl = $('#adm-clientes');
    if (cl) { cl.innerHTML = A.listaClientes(); return; }
    const box = $('#adm-personas');
    if (box) box.innerHTML = A.personas(nube.admin.usuarios.filter((u) => u.estado !== 'sin-alta' || u.rol));
    return;
  }
  if (el.dataset.filter) {
    filters[el.dataset.filter][el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value;
    return refreshResults(el.dataset.filter);
  }
  if (el.dataset.ctpago) {
    K.borrador.pagos[el.dataset.ctpago][el.dataset.k] = el.value;
    return sumarPagos();
  }
  if ('ctimporte' in el.dataset) sumarPagos();
  el.closest('form')?.querySelectorAll('.err:not([hidden])').forEach((p) => { p.hidden = true; }); // ya lo está arreglando
  if (el.type === 'file') return;
  if (el.id && el.closest('form')) {
    if (el.type === 'radio') el.form.querySelectorAll(`input[name="${el.name}"]`).forEach((r) => (drafts[r.id] = r.checked));
    else drafts[el.id] = val(el);
  }
  if (el.name === 'mode') syncJobForm();
  if (el.id === 'co-cat') $('#co-text').placeholder = V.pide(el.value);
});

document.addEventListener('change', async (e) => {
  const el = e.target;
  if (el.dataset.upload) return upload(el);
  if ('cartasSi' in el.dataset) { if (await servidor(async () => { await acc.quiereCartas(el.checked); return true; })) toast(el.checked ? 'Vale, te seguirán llegando.' : 'Vale, no te llega ninguna más.'); return; }
  if (el.dataset.solo) {
    el.disabled = true;
    if (await servidor(async () => { await acc.solo(el.dataset.solo, el.checked); return true; })) toast(el.dataset.solo === 'cartas' ? (el.checked ? 'Tus cartas salen solas.' : 'No sale ninguna carta más.') : el.checked ? 'Vale, de eso me encargo yo.' : 'Vale, te lo consulto siempre.');
    return render();
  }
  if (el.dataset.adm) {
    const antes = [...el.options].find((o) => o.defaultSelected)?.value;
    const ok = await servidor(() => (el.dataset.adm === 'plan' ? acc.plan(el.dataset.uid, el.value) : acc.rol(el.dataset.uid, el.value)), { el });
    if (ok) toast(el.dataset.adm === 'plan' ? 'Plan cambiado.' : 'Rol cambiado.');
    else if (antes) el.value = antes;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if ($('#modal-root').classList.contains('open')) closeModal();
  else { cerrarPops(); closeMenu(); }
});

document.addEventListener('focusin', (e) => { if (R() && e.target.closest?.('.composer, .reply, [data-form=apply], [data-form=job]')) despertar(); });

/* menús que se despliegan (avisos, cuenta, crear) */
function cerrarPops() {
  document.querySelectorAll('.tb-pop .pop:not([hidden])').forEach((p) => { if (p.matches('.avs')) N.vistas(); p.hidden = true; p.parentElement.querySelector('[data-act="abrir-pop"]')?.setAttribute('aria-expanded', 'false'); });
}
document.addEventListener('click', (e) => { if (!e.target.closest('.tb-pop') || e.target.closest('.pop a, .pop button')) cerrarPops(); }, true);

addEventListener('hashchange', () => { closeModal(); cerrarPops(); render(); });

// Exportar la página como texto: que salgan todos los socios y no solo los filtrados.
addEventListener('claude:export', (e) => {
  if (parse().name !== 'socios') return;
  e.detail?.setRows?.('#results', state.companies.map((c) => ({ Socio: c.name, Tipo: c.type, Municipio: c.zona, Oficios: c.gremios.join(', '), Plan: c.plan, Web: c.web })));
});

/* ---------- arranque ---------- */
function start(data) {
  if (data?.state) adopt(data.state);
  if (data?.drafts) drafts = data.drafts;
  if (data?.filters) filters = { ...fresh(), ...data.filters };
  render();
}

/** Qué se abre y hasta dónde se llega, por fuera y por dentro. Solo totales por día, sin saber quién es (js/contador.js). Quien administra no cuenta. */
let mide = () => {};
function medirWeb() {
  let antes = '', activo = Date.now();
  mide = () => {
    if (nube.rol === 'admin') Cu.deCasa(); // y desde ahora este aparato no cuenta, tampoco en las guías ni con la sesión cerrada
    if (!nube.listo || nube.rol === 'admin') return;
    const r = parse().name, dentro = document.body.dataset.shell === 'app', primera = !antes, cambia = antes !== `${dentro}${r}`;
    antes = `${dentro}${r}`;
    if (dentro) { if (cambia) Cu.pantalla(r); return; }
    if (!nube.user && cambia) { Cu.pagina(r); if (['alta', 'confirmar'].includes(r) && !(primera && Cu.recarga)) Cu.contarUna('empezar'); } // recargar el formulario no es empezarlo otra vez
    if (r === 'alta') { const n = [...document.querySelectorAll('#view .pasos li')].findIndex((x) => x.classList.contains('ahora')); if (n > 0) Cu.contarUna('alta', ['', 'correo', 'ficha'][n]); }
  };
  document.addEventListener('input', () => { if (parse().name === 'alta' && !nube.user) Cu.contarUna('alta', 'escribe'); });
  // El rato que se usa la plataforma: minutos con la página delante y tocando algo.
  for (const ev of ['pointerdown', 'keydown', 'scroll']) addEventListener(ev, () => { activo = Date.now(); }, { passive: true });
  setInterval(() => { if (!document.hidden && nube.user && nube.rol !== 'admin' && document.body.dataset.shell === 'app' && Date.now() - activo < 12e4) Cu.contar('minuto', '', true); }, 6e4);
  mide();
}

// Con base de datos real, arranca conectado; si no la hay, se queda la demo de siempre.
arrancar(alLlegar).then((real) => {
  arrancada = true;
  if (real) {
    render();
    medirWeb();
    // En la web de fuera. Dentro de la plataforma no sale (lo esconde css/chat.css).
    montarChat({ pagina: 'inicio', llamar, origen: { pagina: 'inicio' }, nombres: { gremio: (id) => GREMIOS.find((g) => g.id === id)?.name || 'Obra' },
      titulo: 'Hola. ¿Qué necesitas?',
      saludo: 'Soy la IA del club. Resuelvo tus dudas, te preparo el alta o te ayudo a pedir una obra.', opciones: ['Quiero entrar en el club', '¿Qué gano si entro?', 'Quiero reformar mi casa'] });
    return;
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ state, drafts, filters }));
  if (hot?.ready) hot.ready(start);
  else start(hot?.data ?? {});
}).catch((e) => {
  console.error(e);
  arrancada = true;
  pintar(parse(), C.sinRed(), 'acceso');
});
