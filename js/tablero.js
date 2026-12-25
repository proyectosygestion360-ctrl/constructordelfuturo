// La plataforma por dentro: barra de agenda, botones redondos, inicio de cada persona
// y panel de control del equipo. Nada de la web pública entra aquí.
import { state, me, company, rating, myThreads, completeness, level, hablamos } from './store.js';
import { dudasNuevas, resumen } from './secretaria.js';
import { esfera } from './chat.js';
import { nube } from './nube.js';
import * as G from './agenda.js';
import { avisoFirma } from './miweb.js';
import { icon, esc, gremio, emblem, avatar, ago } from './ui.js';
import { PLANS } from './data.js';
import { modo } from './store.js';
import { openReqs, author, authorAvatar, place, linkBtn, planName, conQuien } from './views.js';
import { porFirmar, deTrabajo } from './contrato.js';
import { cartaAlta, cartaObra, ENLACE_ALTA } from './admin.js';
import { resumenClub } from './medidas.js';
import { saludo } from './guia.js';
import { paraMi } from './encaje.js';
import { lista, nuevas } from './novedades.js';
import { filaPildoras } from './pildoras.js';
import { tiraPuntos } from './puntos.js';
import { cartasInicio, cuantas, porDecidir, propuestas } from './peticiones.js';

const R = () => modo.real;
const esStaff = () => R() && ['admin', 'moderador'].includes(nube.rol);
/** Quien administra y además tiene empresa elige qué panel mira. */
export const tb = { modo: 'club' };
export const enClub = () => esStaff() && (!!me()?.club || tb.modo === 'club');

/** El asistente, las altas y el registro son solo de Alex; quien ayuda no los ve. */
const jefe = () => nube.rol === 'admin';
const altasPend = () => !jefe() ? [] : nube.admin.usuarios.filter((x) => x.estado === 'pendiente');
const sinLeer = () => myThreads().filter((t) => t.unread && !t.deOtros).length;
const dib = (ic, t) => (ic === 'orbe' ? esfera() : icon(ic, t));
const num = (n) => (n ? `<em class="dot">${n}</em>` : '');

/* ---------- menú ---------- */
function secciones() {
  const inv = G.pendientes().length;
  if (enClub()) return [
    ['panel', 'home', 'Inicio', ['panel']],
    ...(jefe() ? [['asistente', 'orbe', 'Asistente', ['asistente'], cuantas() + dudasNuevas().length]] : []),
    ['clientes', 'megaphone', 'Clientes', ['clientes'], nube.admin.solicitudes.length],
    ...(jefe() ? [['altas', 'user', 'Altas', ['altas']]] : []),
    ...(jefe() ? [['medidas', 'medir', 'Cómo va', ['medidas']]] : []),
    ['socios', 'users', 'Socios', ['socios', 'socio']],
    ['calendario', 'calendar', 'Agenda', ['calendario']],
    ['reuniones', 'handshake', 'Reuniones', ['reuniones'], inv],
    ['comunidad', 'chat', 'Comunidad', ['comunidad', 'ranking'], nuevas()],
    ['trabajos', 'briefcase', 'Trabajos', ['trabajos', 'trabajo', 'publicar']],
    ['obras', 'doc', 'Obras', ['obras', 'contrato']],
    ['mensajes', 'mail', 'Mensajes', ['mensajes', 'chat'], sinLeer()],
    ...(nube.rol === 'admin' ? [['registro', 'book', 'Cambios', ['registro']]] : []),
  ];
  return [
    ['panel', 'home', 'Inicio', ['panel']],
    ['calendario', 'calendar', 'Agenda', ['calendario']],
    ['reuniones', 'handshake', 'Reuniones', ['reuniones'], inv],
    ['comunidad', 'chat', 'Comunidad', ['comunidad', 'ranking'], nuevas()],
    ['socios', 'users', 'Socios', ['socios', 'socio']],
    ['trabajos', 'briefcase', 'Trabajos', ['trabajos', 'trabajo', 'publicar']],
    ...(R() ? [['obras', 'doc', 'Mis obras', ['obras', 'contrato'], porFirmar()]] : []),
    ['clientes', level() < 1 ? 'lock' : 'megaphone', 'Clientes', ['clientes'], level() < 1 ? 0 : openReqs().length],
    ['mensajes', 'mail', 'Mensajes', ['mensajes', 'chat'], sinLeer()],
    ['mi-ficha', 'user', 'Mi ficha', ['mi-ficha', 'mi-web', 'planes', 'mis-datos']],
  ];
}

function avisos() {
  const l = [];
  const a = enClub() ? cuantas() : 0, s = nube.admin.solicitudes.length, i = G.pendientes().length, m = sinLeer();
  const n = (k, uno, varios) => (k === 1 ? uno : `${k} ${varios}`);
  if (enClub() && a) l.push(['asistente', 'check', n(a, 'Una cosa espera tu visto bueno', 'cosas esperan tu visto bueno')]);
  if (enClub() && s) l.push(['clientes', 'megaphone', n(s, 'Un cliente nuevo pide obra', 'clientes nuevos piden obra')]);
  const d = enClub() ? dudasNuevas().length : 0;
  if (d) l.push(['asistente', 'chat', n(d, 'Una duda de la web por contestar', 'dudas de la web por contestar')]);
  const t = enClub() ? 0 : propuestas().length;
  if (t) l.push(['trabajos', 'briefcase', n(t, 'El club te propone algo sobre tu trabajo', 'propuestas del club por contestar')]);
  const k = enClub() ? 0 : porFirmar();
  if (k) l.push(['obras', 'doc', n(k, 'Tienes un contrato por hacer o firmar', 'contratos por hacer o firmar')]);
  if (i) l.push(['reuniones', 'handshake', n(i, 'Te han invitado a una reunión', 'invitaciones por contestar')]);
  if (m) l.push(['mensajes', 'mail', n(m, 'Tienes un mensaje sin leer', 'conversaciones sin leer')]);
  return l;
}

const cuenta = (u) => `<header>${avatar(u, 'md')}<span><b>${esc(u.name)}</b><small>${enClub() ? (nube.rol === 'admin' ? 'Administrador' : 'Ayudante') : `Plan ${planName(u.plan)}`}</small></span></header>
  ${esStaff() && !u.club ? `<button type="button" data-act="cambiar-panel">${icon('swap', 18)}${enClub() ? 'Ir al panel de mi empresa' : 'Ir al control del club'}</button>` : ''}
  ${u.club ? `<a href="#alta">${icon('briefcase', 18)}Añadir mi empresa</a>` : `<a href="#mi-ficha">${icon('user', 18)}Mi ficha</a>${R() ? `<a href="#mi-web">${icon('web', 18)}Mi web gratis</a>` : ''}<a href="#planes">${icon('crown', 18)}Mi plan</a>`}
  ${R() ? `<a href="#mis-datos">${icon('lock', 18)}Mis datos y mi cuenta</a>` : ''}
  <button type="button" data-act="ver-guia">${icon('eye', 18)}Ver la guía otra vez</button>
  <a href="#decalogo">${icon('shield', 18)}Las 10 normas</a>
  <button type="button" data-act="logout">${icon('logout', 18)}Salir</button>`;

const cosas = () => (enClub()
  ? [...(jefe() ? [['button data-act="pil-subir"', 'play', 'Subir un vídeo', 'Sale en el inicio de todos los socios']] : []),
    ['button data-act="ev-nuevo" data-club="1"', 'handshake', 'Convocar una reunión', 'Les llega a todos los socios'],
    ['a href="#comunidad"', 'megaphone', 'Escribir un aviso', 'Sale a nombre del club'],
    ['button data-act="copiar-alta"', 'user', 'Invitar a un constructor', 'Copia el enlace para darse de alta']]
  : [['a href="#publicar"', 'briefcase', 'Subir un trabajo', 'El club busca quién lo hace'],
    ['button data-act="ev-nuevo"', 'calendar', 'Apuntar algo en mi agenda', 'Una nota tuya. No la ve nadie más'],
    ['a href="#comunidad"', 'chat', 'Escribir en la comunidad', 'Pregunta o enseña una obra']]);
const cosasHtml = () => cosas().map(([t, ic, b, s]) => {
  const tag = t.split(' ')[0];
  return `<li><${t}${tag === 'button' ? ' type="button"' : ''}><i>${icon(ic, 20)}</i><span><b>${b}</b><small>${s}</small></span></${tag}></li>`;
}).join('');
export const crearModal = () => `<div class="hoja"><h2>¿Qué quieres hacer?</h2><ul>${cosasHtml()}</ul></div>`;

/** Armazón de la plataforma: agenda arriba, secciones a la izquierda. */
export function armazon(route) {
  const u = me();
  const cur = (names) => (names.includes(route.name) ? 'aria-current="page"' : '');
  const av = avisos(), com = lista(), n = av.length + nuevas();
  const campana = `<div class="pop avs" hidden>${av.length ? `<h2>Te toca a ti</h2>${av.map(([h, ic, t]) => `<a href="#${h}">${icon(ic, 18)}${t}</a>`).join('')}` : ''}${com}${av.length || com ? '' : '<h2>Avisos</h2><p>Todo al día. Aquí verás quién publica y quién comenta.</p>'}</div>`;
  return `<header class="tb">
      <a class="tb-logo" href="#panel" aria-label="El Club del Constructor, inicio">${emblem(44)}</a>
      ${G.barra()}
      <div class="tb-pop">
        <button class="tb-b" type="button" data-act="abrir-pop" aria-expanded="false" aria-label="Avisos${n ? `: ${n}` : ''}">${icon('bell', 21)}${num(n)}</button>
        ${campana}
      </div>
      <div class="tb-pop">
        <button class="tb-b yo" type="button" data-act="abrir-pop" aria-expanded="false" aria-label="Mi cuenta">${avatar(u, 'sm')}</button>
        <div class="pop cta" hidden>${cuenta(u)}</div>
      </div>
    </header>
    <nav class="rail" aria-label="Secciones">${secciones().map(([h, ic, t, names, n]) => `<a href="#${h}" ${cur(names)}><i>${dib(ic, 21)}${num(n)}</i><span>${t}</span></a>`).join('')}</nav>
    <div class="topbar glass">
      <a class="brand" href="#panel" aria-label="El Club del Constructor">${emblem(32)}<span>${enClub() ? 'Control del club' : 'El Club del Constructor'}</span></a>
      <div class="right">
        <div class="tb-pop"><button class="icon-b" type="button" data-act="abrir-pop" aria-expanded="false" aria-label="Avisos${n ? `: ${n}` : ''}">${icon('bell', 20)}${num(n)}</button>
          ${campana}</div>
        <button class="me" type="button" data-act="mas" aria-label="Mi cuenta">${avatar(u, 'sm')}</button>
      </div>
    </div>`;
}

export function tabbar(route) {
  const is = (...n) => (n.includes(route.name) ? 'aria-current="page"' : '');
  const a = (h, ic, t, n = 0) => `<a href="#${h}" ${is(h)}>${dib(ic, 21)}<span>${t}</span>${n ? '<i class="pt"></i>' : ''}</a>`;
  const club = enClub();
  const visibles = club ? ['panel', jefe() ? 'asistente' : 'socios', 'clientes'] : ['panel', 'calendario', 'comunidad'];
  const resto = secciones().filter(([h]) => !visibles.includes(h));
  const mas = `<button type="button" data-act="mas" ${is(...resto.flatMap((x) => x[3]))}>${icon('grid', 21)}<span>Más</span>${resto.some((x) => x[4]) ? '<i class="pt"></i>' : ''}</button>`;
  const crear = `<button type="button" class="main" data-act="crear" aria-label="Crear">${icon('plus', 21)}<span>Crear</span></button>`;
  return `<div class="tabbar glass">${club
    ? `${a('panel', 'home', 'Inicio')}${jefe() ? a('asistente', 'orbe', 'Asistente', cuantas() + dudasNuevas().length) : a('socios', 'users', 'Socios')}${crear}${a('clientes', 'megaphone', 'Clientes', nube.admin.solicitudes.length)}${mas}`
    : `${a('panel', 'home', 'Inicio')}${a('calendario', 'calendar', 'Agenda')}${crear}${a('comunidad', 'chat', 'Comunidad', nuevas())}${mas}`}</div>`;
}

/** Todas las secciones y la cuenta, para el móvil. */
export function masModal(route) {
  return `<div class="hoja mas"><h2>${enClub() ? 'Control del club' : 'Todo tu club'}</h2><ul>${secciones().filter(([h]) => h !== 'panel').map(([h, ic, t, names, n]) =>
    `<li><a href="#${h}" ${names.includes(route.name) ? 'aria-current="page"' : ''}><i>${dib(ic, 20)}</i><b>${t}</b>${num(n)}</a></li>`).join('')}</ul>
    <div class="hoja-cta pop">${cuenta(me())}</div></div>`;
}

/* ---------- piezas del inicio ---------- */
/** Número con cada cifra en un rodillo de 0 a 9 (se anima en panel.js). */
const reel = (n, key) => {
  const txt = String(n);
  return `<span class="reel" data-reel="${key}" data-n="${txt}" aria-label="${txt}">${[...txt].map((ch) => (/\d/.test(ch)
    ? `<span class="rd" aria-hidden="true"><span class="rc" data-d="${ch}">${'0123456789'.split('').map((d) => `<i>${d}</i>`).join('')}</span></span>`
    : `<span class="rs" aria-hidden="true">${ch}</span>`)).join('')}</span>`;
};

const dots = (v) => `<span class="pdots" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${v >= i - 0.25 ? 'on' : ''}"></i>`).join('')}</span>`;

/** Tarjeta con muesca y flecha, como las de la plantilla del panel. */
function notchSocio(c) {
  const r = rating(c.id);
  const g = c.gremios.slice(0, 1).map((id) => `<span class="gt">${esc(gremio(id).name)}</span>`).join('') + (c.gremios.length > 1 ? `<span class="gt">y ${c.gremios.length - 1} más</span>` : '');
  return `<a class="ncard socio-n" href="#socio-${c.id}" data-g="${c.gremios.join(' ')}" data-q="${esc((c.name + ' ' + c.zona + ' ' + c.gremios.map((x) => gremio(x).name).join(' ')).toLowerCase())}">
      <span class="nar" aria-hidden="true">${icon('arrow', 18)}</span>
      ${avatar(c, 'nc')}
      <b class="nm">${esc(c.name)}</b>
      <small class="rl2">${icon('pin', 13)}${esc(c.zona)} · ${c.type === 'autonomo' ? 'Autónomo' : 'Empresa'}</small>
      <span class="gts una">${g || '<span class="gt">Sin oficio</span>'}</span>
      <span class="n2">
        <span><span class="lbl">Estado</span><span class="av ${c.available ? 'on' : ''}"><i></i>${c.available ? 'Con hueco' : 'Sin hueco'}</span></span>
        <span><span class="lbl">Valoración</span>${r.n ? dots(r.avg) : '<small class="muted">Nueva</small>'}</span>
      </span>
    </a>`;
}

const faltaContrato = (j) => R() && j.kind !== 'personal' && deTrabajo(j.id)?.estado !== 'firmado';
function notchJob(j, u) {
  const mine = j.by === u.id;
  const other = mine ? (j.assignedTo ? company(j.assignedTo) : null) : company(j.by);
  const st = j.status === 'asignado' ? ['busy', faltaContrato(j) && (mine || j.assignedTo === u.id) ? 'Falta el contrato' : mine ? 'En obra' : j.assignedTo === u.id ? 'Es tuya' : 'Asignado a otro']
    : j.status === 'terminado' ? ['done', j.rated || !mine ? 'Terminado' : 'Falta valorar']
    : ['open', mine ? (j.applicants.length ? `${j.applicants.length} ${j.applicants.length === 1 ? 'interesado' : 'interesados'}` : 'Buscando a quién dárselo') : 'Esperando respuesta'];
  const mia = mine || j.assignedTo === u.id || j.applicants.some((a) => a.by === u.id);
  if (!mia) st.splice(0, 2, 'open', 'Libre');
  const hot = j.status === 'asignado' && (mine || j.assignedTo === u.id);
  const act = mine && j.status === 'asignado' && !faltaContrato(j)
    ? `<button class="rb dark" type="button" data-act="finish" data-job="${j.id}" aria-label="Terminar y valorar">${icon('star', 17)}</button>`
    : mine && j.status === 'terminado' && !j.rated
      ? `<button class="rb dark" type="button" data-act="rate" data-job="${j.id}" aria-label="Valorar">${icon('star', 17)}</button>`
      : `<a class="rb dark" href="#trabajo-${j.id}" aria-label="Abrir el trabajo">${icon('arrow', 17)}</a>`;
  return `<article class="ncard job-n ${hot ? 'hot' : ''}" data-st="${j.status}">
      <a class="nar" href="#trabajo-${j.id}" aria-label="Abrir ${esc(j.title)}">${icon('arrow', 18)}</a>
      <div class="who">${other ? avatar(other, 'sm') : `<span class="avatar sm club">${emblem(20)}</span>`}<span><b>${esc(other?.name || 'El club está eligiendo')}</b><small>${mine ? 'Lo pasas tú' : mia ? 'Te apuntaste' : 'Busca a alguien'}</small></span></div>
      <h3><a href="#trabajo-${j.id}">${icon(j.kind === 'personal' ? 'users' : 'briefcase', 20)}${esc(j.title)}</a></h3>
      <p class="dl">${icon('calendar', 14)}${esc(j.start || ago(j.date))} · ${place(j)}</p>
      <div class="jfoot"><span class="stp ${st[0]}"><i></i>${st[1]}</span>
        <span class="jb">${other && other.id !== u.id && hablamos(other.id) ? `<a class="rb" href="#chat-${other.id}" data-act="message" data-id="${other.id}" aria-label="Escribir a ${esc(other.name)}">${icon('chat', 17)}</a>` : ''}${act}</span></div>
    </article>`;
}


const titular = (html, leido) => `<h1 class="st-title${leido.length > 17 ? ' largo' : ''}">${html}</h1>`;
const dato = (href, cifra, t, p) => `<li><a href="${href}">${cifra}<span><b>${t}</b>${p}</span></a></li>`;
const crearPop = () => `<div class="tb-pop st-new"><button class="newp" type="button" data-act="abrir-pop" aria-expanded="false"><i>${icon('plus', 19)}</i>Crear</button><div class="pop hoja" hidden><ul>${cosasHtml()}</ul></div></div>`;
const fila = (id, t, enlace, chips, cuerpo) => `<section class="st-sec" aria-labelledby="${id}">
    <header class="st-h"><h2 id="${id}">${t}</h2>${enlace}${chips ? `<div class="st-tools"><div class="chips" role="group" aria-label="Filtrar">${chips}</div></div>` : ''}</header>${cuerpo}</section>`;
const vacia = (ic, t, p, cta = '') => `<div class="st-vacio"><i>${icon(ic, 24)}</i><div><b>${t}</b><p>${p}</p></div>${cta ? `<div class="row">${cta}</div>` : ''}</div>`;

const comunidadDk = () => {
  const l = [...state.posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return `<div class="dk"><p class="dk-h">En la comunidad<a href="#comunidad">Escribir</a></p>${l.length
    ? `<ul class="dk-list pst">${l.map((p) => { const a = author(p.by); return `<li><a href="#comunidad">${authorAvatar(a, 'xs')}<span><b>${esc(a.name)}<small> · ${ago(p.date)}</small></b><small>${esc(p.text)}</small></span></a></li>`; }).join('')}</ul>`
    : `<p class="dk-empty">${enClub() ? 'Aún no ha escrito nadie. Rompe tú el hielo con una bienvenida.' : 'Aún no ha escrito nadie. Preséntate: quién eres, qué haces y por dónde trabajas.'}</p>`}</div>`;
};
const mensajesDk = (u) => {
  const ts = myThreads().slice(0, 2);
  return `<div class="dk"><p class="dk-h">Mensajes<a href="#mensajes">Ver todos</a></p>${ts.length
    ? `<ul class="dk-list">${ts.map((t) => { const o = conQuien(t); return `<li><a href="#chat-${t.other}">${o.foto}<span><b>${esc(o.nombre)}</b><small>${t.last ? (t.last.from === u.id ? 'Tú: ' : '') + esc(t.last.text) : 'Sin mensajes'}</small></span>${t.unread ? '<i class="new"></i>' : ''}</a></li>`; }).join('')}</ul>`
    : `<p class="dk-empty">${enClub() ? 'Entra en la ficha de un socio y escríbele: le llega a nombre del club.' : R() && state.alex ? `Aún no tienes ninguno. <a href="#chat-${state.alex}" data-act="message" data-id="${state.alex}">Escribe al club</a>` : 'Entra en la ficha de un socio y escríbele.'}</p>`}</div>`;
};

/** Primeros pasos de quien acaba de entrar. Desaparecen cuando los ha hecho. */
function primeros(pasos) {
  const hechos = pasos.filter(([ok]) => ok).length;
  return fila('st-pasos', 'Empieza por aquí', `<span class="cnt no">${hechos} de ${pasos.length} hechos</span>`, '',
    `<div class="nrow pasos-n">${pasos.map(([ok, t, p, tag], i) => `<${tag} class="ncard paso-n ${ok ? 'ok' : ''}"><span class="nar" aria-hidden="true">${icon(ok ? 'check' : 'arrow', 18)}</span><i class="pn">${i + 1}</i><b class="nm">${t}</b><p>${p}</p><span class="stp ${ok ? 'done' : ''}"><i></i>${ok ? 'Hecho' : 'Por hacer'}</span></${tag.split(' ')[0]}>`).join('')}</div>`);
}

/* ---------- inicio de un socio ---------- */
export function panel() {
  if (enClub()) return control();
  const u = me();
  const lvl = level(u);
  const comp = completeness(u);
  const mios = state.jobs.filter((j) => j.by === u.id).sort((a, b) => b.date.localeCompare(a.date));
  const apuntado = state.jobs.filter((j) => j.applicants.some((a) => a.by === u.id) && j.by !== u.id);
  const libres = state.jobs.filter((j) => j.status === 'abierto' && j.by !== u.id && !apuntado.includes(j)).sort((a, b) => paraMi(u, b) - paraMi(u, a) || b.date.localeCompare(a.date)); // las de lo suyo, primero
  const jobs = [...mios, ...apuntado].sort((a, b) => (b.status === 'asignado') - (a.status === 'asignado') || b.date.localeCompare(a.date));
  const porCerrar = mios.filter((j) => (j.status === 'asignado' && !faltaContrato(j)) || (j.status === 'terminado' && !j.rated)).length;
  const socios = state.companies.filter((c) => c.id !== u.id).sort((a, b) => (rating(b.id).avg || 0) - (rating(a.id).avg || 0)).slice(0, 12);
  const oficios = [...new Set(socios.flatMap((c) => c.gremios))].slice(0, 3);
  const nombre = saludo(u);
  const reus = G.proximos().filter((e) => e.para !== 'yo').length;
  const publicado = state.posts.some((p) => p.by === u.id);
  const quedado = state.events.some((e) => e.van.includes(u.id) && e.para !== 'yo');
  const nuevo = (comp.todo.length >= 4 || !publicado || !quedado) && !mios.length && !apuntado.length;
  const nota = R() && u.estado === 'pendiente'
    ? `<p class="st-nota">${icon('clock', 17)}<span><b>El club va a echar un vistazo a tu ficha.</b> Mientras, ya puedes usar todo. Te avisamos por correo en cuanto salga en el directorio.</span></p>`
    : R() && porFirmar() ? `<p class="st-nota">${icon('doc', 17)}<span><b>${porFirmar() === 1 ? 'Tienes un contrato' : `Tienes ${porFirmar()} contratos`} por hacer o firmar.</b> <a class="textlink" href="#obras">Abrir mis obras</a></span></p>`
    : porCerrar ? `<p class="st-nota">${icon('star', 17)}<span>Tienes <b>${porCerrar} ${porCerrar === 1 ? 'obra' : 'obras'}</b> por cerrar y valorar.</span></p>` : '';

  const filaSocios = fila('st-socios', 'Socios', `<a class="cnt" href="#socios">${state.companies.length > 1 ? `Ver los ${state.companies.length}` : 'Ver todos'}</a>`,
    socios.length > 4 ? `<button type="button" class="chipf on" data-st-g="">Todos</button>${oficios.map((g) => `<button type="button" class="chipf" data-st-g="${g}">${esc(gremio(g).name)}</button>`).join('')}` : '',
    socios.length ? `<div class="nrow" data-row="socios">${socios.map(notchSocio).join('')}</div>` : vacia('users', 'Eres de los primeros', 'Los socios nuevos aparecen aquí en cuanto entran.'));
  const filaTrabajos = jobs.length
    ? fila('st-trab', 'Mis trabajos', '<a class="cnt" href="#trabajos">Ver todos los del club</a>',
      jobs.length > 1 ? '<button type="button" class="chipf on" data-st-s="">Todos</button><button type="button" class="chipf" data-st-s="abierto">Abiertos</button><button type="button" class="chipf" data-st-s="asignado">En obra</button><button type="button" class="chipf" data-st-s="terminado">Terminados</button>' : '',
      `<div class="nrow" data-row="jobs">${jobs.map((j) => notchJob(j, u)).join('')}</div>`)
    : fila('st-trab', libres.length ? 'Obras que puedes coger' : 'Mis trabajos', '<a class="cnt" href="#trabajos">Ver todas</a>', '',
      libres.length ? `<div class="nrow" data-row="jobs">${libres.slice(0, 8).map((j) => notchJob(j, u)).join('')}</div>`
        : vacia('briefcase', 'Aún no hay trabajos', '¿Te sobra una obra? Súbela. ¿Te falta? Aquí verás las que otros no pueden coger.', linkBtn('Subir un trabajo', '#publicar', 'sm')));

  return `<section class="page studio">
    <div class="wrap">
      <header class="st-head">
        ${titular(`Hola, <b>${esc(nombre)}</b>`, `Hola, ${nombre}`)}
        ${crearPop()}
        <ul class="st-stats">
          ${dato('#reuniones', reel(reus, 'reus'), 'Reuniones', 'en camino')}
          ${dato('#trabajos', reel(libres.length, 'jobs'), 'Obras', 'que puedes coger')}
          ${dato('#clientes', lvl < 1 ? `<span class="reel lock">${icon('lock', 26)}</span>` : reel(openReqs().length, 'reqs'), 'Clientes', lvl < 1 ? 'con Premium o 100 trofeos' : 'piden presupuesto')}
        </ul>
      </header>
      ${u.unsigned ? avisoFirma() : ''}${nota}
      <div class="solo-movil">${G.barra()}</div>
      <div class="st-grid">
        <div class="st-main">
          ${filaPildoras()}
          ${tiraPuntos()}
          ${nuevo ? primeros([
            [comp.todo.length < 4, 'Completa tu ficha', 'Con fotos y teléfono. Es lo que verán clientes y socios.', 'a href="#mi-ficha"'],
            [publicado, 'Preséntate', 'Di en la comunidad quién eres y qué haces.', 'button type="button" data-act="escribir" data-cat="presentaciones"'],
            [quedado, 'Conoce a alguien', 'Mira las reuniones del club y di si vas.', 'a href="#reuniones"'],
          ]) : filaSocios}
          ${nuevo && !libres.length ? filaSocios : filaTrabajos}
        </div>
        <aside class="st-side">
          <button class="vent" type="button" data-act="ver-alex" aria-label="Ver el vídeo de Alex Castells, fundador del club">
            <img src="video/saludo.jpg?v=48" alt="" width="960" height="640"><video src="video/saludo.mp4?v=48" muted loop playsinline preload="none" data-vent></video>
            <span class="v-top"><i></i>Alex Castells · fundador</span>
            <span class="v-play">${icon('play', 20)}</span>
            <span class="v-sub" data-sub></span>
          </button>
          <section class="st-dark" aria-label="Tu día">
            ${G.proximaDk()}
            ${mensajesDk(u)}
            ${comunidadDk()}
            <a class="dk dk-pub" href="#clientes"><span><b>Clientes ya filtrados</b><small>Y presupuestos y gestión de obra con IA.</small></span><em>Próximamente</em></a>
          </section>
          ${R() ? '' : '<div class="row center muted-actions"><button type="button" class="textlink out" data-act="reset">Reiniciar la demo</button></div>'}
        </aside>
      </div>
    </div>
  </section>`;
}

/* ---------- control del club (administrador y moderador) ---------- */
function control() {
  const us = nube.admin.usuarios;
  const altas = altasPend();
  const obras = nube.admin.todas.filter((s) => s.estado !== 'descartada');
  const nuevas = nube.admin.solicitudes.length;
  const socios = state.companies.filter((c) => c.estado === 'activo' && nube.admin.usuarios.find((x) => x.id === c.id)?.rol !== 'admin').sort((a, b) => b.joined.localeCompare(a.joined));
  const recientes = socios.filter((c) => Date.now() - new Date(c.joined).getTime() < 7 * 864e5).length;
  const piden = us.filter((x) => x.planPedido && (PLANS.find((p) => p.id === x.planPedido.plan)?.level || 0) > (PLANS.find((p) => p.id === x.plan)?.level || 0)).length;

  const pide = porDecidir().length + altas.length;
  const vacio = !pide && !socios.length;
  const pocos = !pide && socios.length < 4; // Con pocos socios, la invitación va a su lado y no se repite en el lateral.
  const fila1 = vacio
    ? primeros([
      [false, 'Invita a los primeros', 'Copia el enlace de alta y mándalo a tu grupo. Entrar es gratis.', 'button type="button" data-act="copiar-alta"'],
      [G.proximos().some((e) => e.tipo === 'club'), 'Convoca la primera reunión', 'Un desayuno para que se conozcan. Les llega a todos.', 'button type="button" data-act="ev-nuevo" data-club="1"'],
      [state.posts.some((p) => p.by === 'club'), 'Da la bienvenida', 'Escribe un aviso a nombre del club en la comunidad.', 'a href="#comunidad"'],
    ])
    : pide
      ? fila('st-altas', 'Te toca decidir', '<a class="cnt" href="#asistente">Ver todo</a>', '', `<div class="nrow">${altas.slice(0, 6).map(cartaAlta).join('')}${cartasInicio()}</div>`)
      : fila('st-altas', 'Socios', '<a class="cnt" href="#socios">Ver todos</a>', '', `<div class="nrow">${socios.slice(0, 10).map(notchSocio).join('')}${pocos ? `<div class="invita-n"><b class="nm">Trae a los siguientes</b><p>Manda el enlace a tu grupo. Entrar es gratis y se hace en un minuto.</p><div class="dk-row"><button type="button" data-act="copiar-alta">Copiar enlace</button><a href="https://wa.me/?text=${encodeURIComponent(`Entra gratis en El Club del Constructor: ${ENLACE_ALTA}`)}" target="_blank" rel="noopener">WhatsApp</a></div></div>` : ''}</div>`);
  const fila2 = fila('st-obras', 'Clientes que piden obra', '<a class="cnt" href="#clientes">Ver todos</a>',
    obras.length > 1 ? '<button type="button" class="chipf on" data-st-s="">Todos</button><button type="button" class="chipf" data-st-s="nueva">Sin empresa</button><button type="button" class="chipf" data-st-s="publicada">Preguntando</button><button type="button" class="chipf" data-st-s="completa">Con empresa</button>' : '',
    obras.length ? `<div class="nrow" data-row="jobs">${obras.slice(0, 12).map(cartaObra).join('')}</div>`
      : vacia('megaphone', 'Aún no ha llegado ninguno', 'Cuando alguien pida presupuesto en la web, lo verás aquí. Tú eliges qué empresa del club le llama.'));
  const prox = G.proximos().find((e) => e.tipo === 'club');
  return `<section class="page studio control">
    <div class="wrap">
      <header class="st-head">
        ${titular('Control <b>del club</b>', 'Control del club')}
        ${crearPop()}
        <ul class="st-stats">
          ${jefe() ? dato('#asistente', reel(pide, 'altas'), 'Por decidir', 'te espera tu asistente') : ''}
          ${dato('#clientes', reel(nuevas, 'nuevas'), 'Clientes', 'por publicar')}
          ${dato('#socios', reel(socios.length, 'socios'), 'Socios', recientes ? `${recientes} ${recientes === 1 ? 'nuevo' : 'nuevos'} esta semana` : 'en el club')}
        </ul>
      </header>
      ${me()?.unsigned ? avisoFirma() : ''}
      ${piden ? `<p class="st-nota">${icon('crown', 17)}<span><b>${piden === 1 ? 'Un socio pide' : `${piden} socios piden`} otro plan.</b> <a class="textlink" href="#socios">Ver quién</a></span></p>` : ''}
      <div class="solo-movil">${G.barra()}</div>
      ${jefe() ? `<div class="solo-movil">${resumen()}</div>` : ''}
      <div class="st-grid">
        <div class="st-main">${pide || vacio ? fila1 + filaPildoras() : filaPildoras() + fila1}${fila2}</div>
        <aside class="st-side">
          <div class="vent foto">
            <img src="img/web/club-juntos-3.webp" alt="">
            <span class="v-top"><i></i>${prox ? 'Próxima reunión del club' : 'Reuniones del club'}</span>
            <span class="v-pie">${prox ? G.resumen(prox) : '<b>Todavía no hay ninguna</b><small>Un desayuno es un buen comienzo.</small>'}
              <button type="button" class="btn sm" ${prox ? `data-act="ev-ver" data-id="${prox.id}"` : 'data-act="ev-nuevo" data-club="1"'}><span>${prox ? 'Ver' : 'Convocar'}</span></button></span>
          </div>
          <section class="st-dark" aria-label="Lo último del club">
            ${jefe() ? resumen() : ''}
            ${jefe() ? `<a class="dk dk-pub" href="#medidas"><span><b>Cómo va el club</b><small>${resumenClub().dentro} dentro${resumenClub().medias ? ` y ${resumenClub().medias} a medias` : ''}. Mira qué hacen.</small></span>${icon('arrow', 18)}</a>` : ''}
            ${vacio || pocos ? '' : `<div class="dk"><p class="dk-h">Que entren más constructores</p><p class="dk-p">Manda el enlace de alta a tu grupo. Entrar es gratis.</p><div class="dk-row"><button type="button" data-act="copiar-alta">Copiar enlace</button><a href="https://wa.me/?text=${encodeURIComponent(`Entra gratis en El Club del Constructor: ${ENLACE_ALTA}`)}" target="_blank" rel="noopener">WhatsApp</a></div></div>`}
            ${mensajesDk(me())}
            ${comunidadDk()}
          </section>
        </aside>
      </div>
    </div>
  </section>`;
}
