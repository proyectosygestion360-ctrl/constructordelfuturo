// Pantallas. Cada función devuelve el HTML de una vista.
import { GREMIOS, ZONAS, SISTEMAS, SIZES, PLANS, VALORES, DECALOGO, RAZONES, FASES, CATS, HERO_WORDS } from './data.js';
import { state, me, company, job, rating, reviewsOf, underReview, myThreads, threadWith, completeness, level, earlyLeft, MAX_TAKERS, modo } from './store.js';
import { nube } from './nube.js';
import * as G from './agenda.js';

const R = () => modo.real;
const esStaff = () => ['admin', 'moderador'].includes(nube.rol);
const pendientes = () => nube.admin.usuarios.filter((x) => x.estado === 'pendiente').length;
import { icon, esc, gremio, emblem, seal, brand, stars, ratingLine, avatar, cover, planBadge, trustBadges, ago } from './ui.js';

const opt = (list, sel, first) =>
  (first ? `<option value="">${first}</option>` : '') +
  list.map((x) => {
    const [v, t] = typeof x === 'string' ? [x, x] : [x.id, x.name];
    return `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`;
  }).join('');

const btn = (label, attrs = '', cls = '') =>
  `<button class="btn ${cls}" ${attrs}><span>${label}</span><i class="chip">${icon('arrow', 16)}</i></button>`;
const linkBtn = (label, href, cls = '') =>
  `<a class="btn ${cls}" href="${href}"><span>${label}</span><i class="chip">${icon('arrow', 16)}</i></a>`;

const place = (x) => esc(x.zona);
const sistema = (id) => SISTEMAS.find((s) => s.id === id)?.name || id;
const planName = (id) => PLANS.find((p) => p.id === id)?.name || 'Gratis';
const fecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const modeChip = (j) =>
  j.mode === 'comision'
    ? `<span class="mode com">${icon('percent', 14)}Comisión${j.commission ? ` ${j.commission} %` : ''}</span>`
    : `<span class="mode soc">${icon('users', 14)}Socio estratégico</span>`;
const kindChip = (j) =>
  j.kind === 'paso'
    ? `<span class="kind paso">${icon('swap', 14)}Paso un trabajo</span>`
    : `<span class="kind pers">${icon('users', 14)}Busco personal</span>`;
const statusChip = (j) =>
  ({ abierto: '<span class="st open">Abierto</span>', asignado: '<span class="st busy">Asignado</span>', terminado: '<span class="st done">Terminado</span>' }[j.status]);
const planTag = (id) => (id === 'gratis' ? '<span class="ptag free">Gratis</span>' : `<span class="ptag paid">${icon('crown', 12)}${planName(id)}</span>`);

/** Solicitudes de clientes que el socio puede ver ahora mismo con su plan. */
const openReqs = () => state.clientReqs.filter((r) => r.takers.length < MAX_TAKERS);

/* =========================================================
   Navegación
   ========================================================= */
export function nav(route, shell) {
  const u = me();
  const is = (...names) => (names.includes(route.name) ? 'aria-current="page"' : '');
  if (shell === 'web') {
    const right = u
      ? `<a class="lx-btn amber sm" href="#panel"><span>Mi plataforma</span></a>`
      : R()
        ? nube.user
          ? `${esStaff()
              ? '<a class="lx-btn amber sm" href="#admin"><span>Administración</span></a>'
              : `<a class="lx-btn amber sm" href="${nube.rol === 'pausado' ? '#mis-datos' : '#alta'}"><span>${nube.rol === 'pausado' ? 'Mi cuenta' : 'Terminar mi alta'}</span></a>`}
             <button class="lx-in" type="button" data-act="logout">Salir</button>`
          : `<a class="lx-in" href="#entrar">Entrar</a><a class="lx-btn amber sm" href="#alta"><span>Únete gratis</span></a>`
        : `<button class="lx-in" type="button" data-act="demo-login">Ver demo</button><a class="lx-btn amber sm" href="#alta"><span>Únete gratis</span></a>`;
    const acceso = u || (R() && nube.user) ? ''
      : R() ? '<a class="acc" href="#entrar">Entrar</a>' : '<button class="acc" type="button" data-act="demo-login">Ver demo</button>';
    const inicio = route.name === 'inicio';
    const ir = (to, txt) => `<button type="button" data-act="scroll" data-to="${to}">${txt}</button>`;
    return `<div class="nav lxnav ${inicio ? 'on-hero' : ''}">
      <a class="lx-logo" href="#inicio" aria-label="El Club del Constructor, inicio">${emblem(34)}<span>El Club del Constructor</span></a>
      <nav class="links" id="nav-links" aria-label="Principal">
        ${VIDEO_ALEX ? ir('video', 'Por qué entrar') : ''}
        ${ir('club', 'El club')}
        ${ir('dentro', 'Plataforma')}
        ${ir('como-funciona', 'Cómo funciona')}
        ${ir('planes-club', 'Planes')}
        <a href="#decalogo" ${is('decalogo')}>Decálogo</a>
        <button type="button" class="cli" data-act="client-form">Pedir presupuesto</button>
        ${acceso}
      </nav>
      <div class="right">${right}
        <button class="menu-b" type="button" data-act="menu" aria-label="Abrir el menú" aria-expanded="false" aria-controls="nav-links">${icon('menu', 20)}</button>
      </div>
    </div>`;
  }

  const unread = myThreads().filter((t) => t.unread).length;
  const lvl = level(u);
  const pend = R() && esStaff() ? nube.admin.solicitudes.length + pendientes() : 0;
  const inv = G.pendientes().length;
  const item = (href, ic, label, names, extra = '') => `<a href="${href}" ${is(...names)}>${icon(ic, 19)}<span>${label}</span>${extra}</a>`;
  const num = (n) => (n ? `<em class="dot">${n}</em>` : '');
  return `<aside class="side" aria-label="Plataforma">
      ${brand('#panel', 34)}
      <button class="btn block" type="button" data-act="crear"><span>Crear</span><i class="chip">${icon('plus', 16)}</i></button>
      <nav aria-label="Secciones">
        ${item('#panel', 'home', 'Inicio', ['panel'])}
        ${item('#calendario', 'calendar', 'Calendario', ['calendario'])}
        ${item('#reuniones', 'handshake', 'Reuniones', ['reuniones'], num(inv))}
        ${item('#comunidad', 'chat', 'Comunidad', ['comunidad'])}
        ${item('#socios', 'users', 'Socios', ['socios', 'socio'])}
        ${item('#trabajos', 'briefcase', 'Trabajos', ['trabajos', 'trabajo', 'publicar'])}
        ${item('#clientes', 'megaphone', 'Clientes', ['clientes'], lvl < 1 ? `<em class="lk">${icon('lock', 13)}</em>` : num(openReqs().length))}
        ${item('#mensajes', 'mail', 'Mensajes', ['mensajes', 'chat'], num(unread))}
        ${R() && esStaff() ? item('#admin', 'shield', 'Administración', ['admin'], num(pend)) : ''}
        <hr>
        ${item('#mi-ficha', 'user', 'Mi ficha', ['mi-ficha'])}
        ${item('#planes', 'crown', 'Mi plan', ['planes'])}
        ${R() ? item('#mis-datos', 'lock', 'Mis datos', ['mis-datos']) : ''}
      </nav>
      <div class="side-me">
        <a href="#socio-${u.id}" class="who">${avatar(u, 'sm')}<span><b>${esc(u.name)}</b><small>Plan ${planName(u.plan)}</small></span></a>
        <button type="button" data-act="logout" aria-label="Salir de la cuenta" title="Salir">${icon('logout', 18)}</button>
      </div>
    </aside>
    <div class="appbar">
      <div class="ab-pill">
        <a class="ab-date" href="#calendario" title="Abrir el calendario">${icon('calendar', 16)}${new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</a>
        <form class="ab-search" data-form="buscar-app" role="search"><i>${icon('search', 17)}</i><input name="q" type="search" placeholder="Busca socios por nombre, oficio o municipio" aria-label="Buscar socios" autocomplete="off"></form>
      </div>
      <a class="ab-bell" href="#mensajes" aria-label="Mensajes${unread ? `: ${unread} sin leer` : ''}">${icon('mail', 20)}${unread ? `<em class="dot">${unread}</em>` : ''}</a>
      <a class="ab-me" href="#mi-ficha" aria-label="Mi ficha">${avatar(u, 'sm')}</a>
    </div>
    <div class="topbar glass">
      ${brand('#panel', 30)}
      <div class="right">
        <a class="icon-b" href="#mensajes" aria-label="Mensajes">${icon('mail', 20)}${unread ? `<em class="dot">${unread}</em>` : ''}</a>
        <a class="me" href="#panel" aria-label="Inicio de la plataforma">${avatar(u, 'sm')}</a>
      </div>
    </div>`;
}

export function tabbar(route, shell) {
  if (shell !== 'app') return '';
  const is = (...names) => (names.includes(route.name) ? 'aria-current="page"' : '');
  const enMas = ['reuniones', 'trabajos', 'trabajo', 'publicar', 'socios', 'socio', 'clientes', 'mensajes', 'chat', 'mi-ficha', 'planes', 'mis-datos', 'admin'];
  const avisos = G.pendientes().length + myThreads().filter((t) => t.unread).length;
  const a = (h, ic, t, cur) => `<a href="${h}" ${cur}>${icon(ic, 21)}<span>${t}</span></a>`;
  return `<div class="tabbar glass">${a('#panel', 'home', 'Inicio', is('panel'))}${a('#calendario', 'calendar', 'Calendario', is('calendario'))}
    <button type="button" class="main" data-act="crear" aria-label="Crear">${icon('plus', 21)}<span>Crear</span></button>
    ${a('#comunidad', 'chat', 'Comunidad', is('comunidad'))}<button type="button" data-act="mas" ${is(...enMas)}>${icon('grid', 21)}<span>Más</span>${avisos ? '<i class="pt"></i>' : ''}</button></div>`;
}

/** Botón «Crear»: lo que un socio puede poner en marcha. */
export const crearModal = () => `<div class="hoja"><h2>¿Qué quieres hacer?</h2><ul>
    <li><a href="#publicar"><i>${icon('briefcase', 20)}</i><span><b>Publicar un trabajo</b><small>Pasa una obra o busca gente</small></span></a></li>
    <li><button type="button" data-act="ev-nuevo"><i>${icon('handshake', 20)}</i><span><b>Convocar una reunión</b><small>Un café, una visita o una videollamada</small></span></button></li>
    <li><a href="#comunidad"><i>${icon('chat', 20)}</i><span><b>Escribir en la comunidad</b><small>Pregunta o enseña una obra</small></span></a></li>
  </ul></div>`;

/** Todas las secciones, para el móvil. */
export function masModal(route) {
  const lvl = level();
  const it = (h, ic, t, n = '') => `<li><a href="${h}" ${h === '#' + route.name ? 'aria-current="page"' : ''}><i>${icon(ic, 20)}</i><b>${t}</b>${n ? `<em class="dot">${n}</em>` : ''}</a></li>`;
  return `<div class="hoja mas"><h2>Todo tu club</h2><ul>
    ${it('#reuniones', 'handshake', 'Reuniones', G.pendientes().length)}${it('#mensajes', 'mail', 'Mensajes', myThreads().filter((t) => t.unread).length)}
    ${it('#trabajos', 'briefcase', 'Trabajos')}${it('#socios', 'users', 'Socios')}
    ${it('#clientes', lvl < 1 ? 'lock' : 'megaphone', 'Clientes')}${it('#mi-ficha', 'user', 'Mi ficha')}
    ${it('#planes', 'crown', 'Mi plan')}${it('#decalogo', 'shield', 'Decálogo')}
    ${R() ? it('#mis-datos', 'lock', 'Mis datos') : ''}${R() && esStaff() ? it('#admin', 'shield', 'Administración', nube.admin.solicitudes.length + pendientes()) : ''}
  </ul><button type="button" class="btn line block" data-act="logout"><span>Salir de la cuenta</span></button></div>`;
}

/** Pie de la web. En la portada lleva delante la foto de los compañeros y la llamada a entrar. */
const footer = (grande = false) => {
  const u = me();
  const alta = u ? '#panel' : '#alta';
  return `<footer class="pie">
    ${grande ? `<section class="pie-foto" aria-labelledby="pie-h">
      <img src="img/web/club-juntos.webp" alt="Constructores del club, juntos en una obra de Mallorca" loading="lazy" width="1568" height="672">
      <i class="pie-velo" aria-hidden="true"></i>
      <div class="pie-cta">
        <p class="eyebrow">Constructores de Mallorca</p>
        <h2 id="pie-h">Juntos somos<br><em>más fuertes.</em></h2>
        <p>Entrar es gratis. Creas tu cuenta, firmas las 10 normas del club y ya estás dentro.</p>
        <div class="ctas">
          <a class="lx-btn amber" href="${alta}"><span>${u ? 'Ir a mi plataforma' : 'Únete gratis'}</span><i>${icon('arrow', 16)}</i></a>
          <button class="lx-btn ghost" type="button" data-act="client-form"><span>Soy cliente: pedir presupuesto</span></button>
        </div>
      </div>
    </section>` : ''}
    <div class="pie-in">
      <div class="pie-top">
        <div class="pie-marca">
          <a class="lx-logo" href="#inicio" aria-label="El Club del Constructor, inicio">${emblem(40)}<span>El Club<br>del Constructor</span></a>
          <p>El club de las empresas y autónomos de la construcción de Mallorca. Un mismo compromiso: <b>honestidad, buen hacer y transparencia.</b></p>
        </div>
        <nav class="pie-cols" aria-label="Pie">
          <div><h3>El club</h3><a href="#decalogo">Decálogo</a><a href="#razones">30 razones</a><a href="#planes">Planes</a></div>
          <div><h3>Socios</h3><a href="${alta}">${u ? 'Mi plataforma' : 'Únete gratis'}</a>${R() && !u ? '<a href="#entrar">Entrar</a>' : ''}</div>
          <div><h3>Clientes</h3><button type="button" data-act="client-form">Pedir presupuesto</button></div>
          <div><h3>Legal</h3><a href="#aviso-legal">Aviso legal</a><a href="#privacidad">Privacidad</a><a href="#cookies">Cookies</a><a href="#condiciones">Condiciones de uso</a></div>
        </nav>
      </div>
      <p class="pie-lema" aria-hidden="true">El Club <em>del Constructor</em></p>
      <div class="pie-bajo">
        <span>© ${new Date().getFullYear()} El Club del Constructor · Mallorca</span>
        <span class="pie-valores"><i></i>Honestidad<i></i>Buen hacer<i></i>Transparencia</span>
      </div>
      ${R() ? '' : `<p class="demo">Versión de demostración. Las empresas, los trabajos, las solicitudes y las valoraciones son ejemplos; las fotos están generadas con IA como muestra. Lo que hagas se guarda solo en este navegador.
        <button type="button" class="textlink" data-act="reset">Reiniciar la demo</button></p>`}
    </div>
  </footer>`;
};

/** Pie para las páginas que se ven tanto en la web como dentro de la plataforma. */
const foot = () => (me() ? '' : footer());

/* =========================================================
   Tarjetas
   ========================================================= */
export function socioCard(c) {
  const g = c.gremios.slice(0, 2).map((id) => `<span class="tag">${icon(gremio(id).icon, 14)}${esc(gremio(id).name)}</span>`).join('');
  const more = c.gremios.length > 2 ? `<span class="tag more">+${c.gremios.length - 2}</span>` : '';
  return `<a class="card socio ${c.plan}" href="#socio-${c.id}">
      ${cover(c)}
      <div class="over">${planBadge(c)}${trustBadges(c)}</div>
      <div class="body">
        ${avatar(c, 'lg')}
        <h3>${esc(c.name)}</h3>
        <p class="meta">${icon('pin', 14)}${place(c)} · ${c.type === 'autonomo' ? 'Autónomo' : 'Empresa'}</p>
        ${ratingLine(c.id)}
        <div class="tags">${g}${more}</div>
        <div class="foot"><span class="avail ${c.available ? 'on' : 'off'}">${esc(c.status || (c.available ? 'Disponible' : 'Sin hueco'))}</span><span class="go">Ver ficha ${icon('arrow', 15)}</span></div>
      </div>
    </a>`;
}

export function jobCard(j) {
  const c = company(j.by);
  return `<a class="card job" href="#trabajo-${j.id}">
      <div class="top">${kindChip(j)}<span class="when">${j.status !== 'abierto' ? statusChip(j) : ago(j.date)}</span></div>
      <h3>${esc(j.title)}</h3>
      <ul class="facts">
        <li>${icon('pin', 15)}${place(j)}</li>
        <li>${icon('calendar', 15)}${esc(j.start)}</li>
        <li>${icon('euro', 15)}${esc(j.budget)}</li>
      </ul>
      <div class="foot">
        <span class="by">${avatar(c, 'xs')}<span><b>${esc(c?.name || '')}</b>${ratingLine(j.by)}</span></span>
        ${modeChip(j)}
      </div>
    </a>`;
}

/* =========================================================
   Web de presentación
   ========================================================= */
const BOW = {
  l: [['villa', 'Casa terminada'], ['bano', 'Baño reformado'], ['tejado', 'Tejado de teja árabe'], ['interior', 'Casa de pueblo en rehabilitación'], ['madera', 'Ampliación en madera'], ['socios', 'Dos socios en obra']],
  r: [['piscina', 'Piscina en finca'], ['cocina', 'Cocina recién montada'], ['estructura', 'Estructura de hormigón'], ['carpinteria', 'Persianas mallorquinas'], ['alicatado', 'Solado'], ['fachada', 'Fachada en restauración']],
};

/* ---------- Escenario para clientes (diapositivas, anillos y buscador) ---------- */
export const CINE = [
  { img: 'slide-casa', t: ['Construye', 'tu casa'], h: 'Obra nueva', p: 'Casas de marès y cal, de la cimentación a las llaves, con empresas que firman el decálogo.' },
  { img: 'slide-cocina', t: ['Reforma', 'sin sustos'], h: 'Reformas', p: 'Cocinas, baños y casas de pueblo. Presupuesto claro y quien firma, responde.' },
  { img: 'slide-tejado', t: ['Tejados', 'y fachadas'], h: 'Cubiertas', p: 'Retejados, impermeabilización y fachadas, con oficios que ya trabajan juntos.' },
];
export const CUANDO = ['Lo antes posible', 'En 1 a 3 meses', 'En 3 a 6 meses', 'Más adelante'];
export const PRESUPUESTOS = ['Menos de 10.000 €', '10.000 – 30.000 €', '30.000 – 80.000 €', '80.000 – 200.000 €', 'Más de 200.000 €', 'Todavía no lo sé'];

function cineSection() {
  const slides = CINE.map((s, i) => `<div class="cs${i === 0 ? ' on' : ''}" data-i="${i}">
      <div class="cph" style="background-image:url(img/web/${s.img}.webp)"></div>
      <p class="ttl" aria-hidden="true">${s.t.map((w) => `<span class="ln"><span class="w">${w}</span></span>`).join('')}</p>
    </div>`).join('');
  // de arriba abajo: la última diapositiva arriba, como en la plantilla
  const thumbs = CINE.map((s, i) => `<button type="button" class="th${i === 0 ? ' on' : ''}" data-i="${i}" aria-label="Ver ${s.h.toLowerCase()}" aria-pressed="${i === 0}">
      <img src="img/web/${s.img}-mini.webp" alt="" width="180" height="180" loading="lazy"></button>`).reverse().join('');
  const field = (k, ic, label, sub) => `<div class="bf" data-k="${k}">
      <button type="button" class="bf-b" data-act="bf-open" data-k="${k}" aria-expanded="false" aria-haspopup="true">
        ${icon(ic, 17)}<span><b data-v="${k}">${label}</b><small>${sub}</small></span></button>
      <div class="bf-pop" role="group" aria-label="${sub}" hidden></div>
    </div>`;
  return `<section class="cine" id="tu-obra" aria-labelledby="cine-h">
    <h2 class="sr" id="cine-h">Para clientes: cuéntanos tu obra y te presentamos hasta tres empresas del club</h2>
    <div class="cine-stack">${slides}<i class="cine-mist" aria-hidden="true"></i></div>
    <div class="cine-dust" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="cine-rail" aria-label="Tipos de obra">
      <i class="ring r1" aria-hidden="true"></i><i class="ring r2" aria-hidden="true"></i>
      ${thumbs}
      <i class="conn" aria-hidden="true"></i>
      <div class="cap" aria-live="polite"><i class="bar" aria-hidden="true"></i><div class="txt"><b>${CINE[0].h}</b><p>${CINE[0].p}</p></div></div>
    </div>
    <div class="cine-fade" aria-hidden="true"></div>
    <form class="buscador" data-form="buscar" aria-label="Pedir presupuesto">
      ${field('gremio', 'briefcase', 'Tu obra', 'Elige el tipo')}
      ${field('zona', 'pin', 'Mallorca', 'Elige el municipio')}
      ${field('cuando', 'calendar', 'Cuándo', 'Elige el plazo')}
      ${field('budget', 'euro', 'Presupuesto', 'Aproximado')}
      <button class="bf-go" type="submit" aria-label="Seguir: contar mi obra">${icon('arrow', 20)}<span>Pedir presupuestos</span></button>
    </form>
  </section>`;
}

/** Contenido de cada desplegable del buscador. */
export function buscadorPop(k, sel = {}) {
  const item = (v, label, ic = '') => `<button type="button" class="bp-i${sel[k] === v ? ' on' : ''}" data-act="bf-pick" data-k="${k}" data-v="${esc(v)}">${ic ? icon(ic, 16) : ''}<span>${esc(label)}</span></button>`;
  if (k === 'gremio') return `<div class="bp-grid">${GREMIOS.map((g) => item(g.id, g.name, g.icon)).join('')}</div>`;
  if (k === 'zona') return `<input class="bp-q" type="search" placeholder="Busca tu municipio" aria-label="Busca tu municipio" data-bfq autocomplete="off">
      <div class="bp-list">${ZONAS.map((z) => item(z, z)).join('')}</div>`;
  if (k === 'cuando') return `<div class="bp-list short">${CUANDO.map((x) => item(x, x)).join('')}</div>`;
  return `<div class="bp-list short">${PRESUPUESTOS.map((x) => item(x, x)).join('')}</div>`;
}

/* ---------- Oficios (tarjetas con foto) ---------- */
const OFICIOS = [
  ['obra-nueva', 'villa', 'Casas y chalets'], ['reformas', 'interior', 'Casas de pueblo y pisos'], ['cubiertas', 'tejado', 'Teja árabe e impermeabilización'],
  ['estructuras', 'estructura', 'Forjados, muros y cimientos'], ['piscinas', 'piscina', 'Nuevas y rehabilitadas'], ['carpinteria', 'carpinteria', 'Persianas mallorquinas y puertas'],
  ['solados', 'alicatado', 'Suelos, baños y cocinas'], ['fontaneria', 'bano', 'Baños, agua y saneamiento'],
];

function oficiosSection() {
  return `<section class="sec oficios" id="oficios">
    <div class="wrap">
      <header class="sec-h row">
        <div><p class="kicker">Para clientes · Oficios del club</p><h2>Elige el oficio y te presentamos <mark>a quien mejor lo hace</mark></h2></div>
        <button class="btn line" type="button" data-act="client-form"><span>Cuéntanos tu obra</span><i class="chip">${icon('arrow', 16)}</i></button>
      </header>
      <div class="of-grid">${OFICIOS.map(([id, img, sub], i) => `<button type="button" class="of" data-act="oficio" data-gremio="${id}" style="--d:${(i % 4) * 90}ms">
          <img src="img/obras/${img}.webp" alt="" loading="lazy" width="720" height="960">
          <span class="of-pill">${icon('arrow', 13)}Pedir presupuesto</span>
          <span class="of-txt"><b>${esc(gremio(id).name)}</b><small>${icon('pin', 13)}${sub}</small></span>
        </button>`).join('')}</div>
    </div>
  </section>`;
}

/* ---------- Recorrido "de solar a llaves" ---------- */
export const RIDE = [
  { img: 'fase-1', n: 'Solar', pct: 0, txt: 'Topografía, proyecto y licencia. Antes de mover tierra ya sabes quién hace cada cosa.',
    tags: [['Topografía', 0.69, 0.6], ['Proyecto y licencia', 0.42, 0.52]] },
  { img: 'fase-2', n: 'Cimientos', pct: 15, txt: 'Excavación, ferralla y hormigón. Oficios del club que se conocen y se coordinan.',
    tags: [['Excavación', 0.66, 0.36], ['Cimentación', 0.42, 0.6]] },
  { img: 'fase-3', n: 'Estructura', pct: 40, txt: 'Pilares, forjados y grúa. Plazos por escrito y obra limpia.',
    tags: [['Estructura de hormigón', 0.46, 0.42], ['Grúa torre', 0.61, 0.2]] },
  { img: 'fase-4', n: 'Fachada', pct: 75, txt: 'Marès, cal y carpintería. Lo que se ve durante cincuenta años.',
    tags: [['Cantería · marès', 0.38, 0.42], ['Andamios', 0.64, 0.44]] },
  { img: 'fase-5', n: 'Llaves', pct: 100, txt: 'Instalaciones, remates y entrega. Al terminar, valoras a cada empresa con estrellas.',
    tags: [['Carpintería exterior', 0.5, 0.52], ['Jardín y cerramiento', 0.32, 0.64]] },
];

function rideSection() {
  const layers = RIDE.map((r, k) => `<div class="rl" data-k="${k}"><img src="img/web/${r.img}.webp" alt="" ${k ? 'loading="lazy"' : ''} width="1360" height="768"></div>`).join('');
  const tags = RIDE.flatMap((r, k) => r.tags.map(([t, u, v]) => `<div class="rtag" data-k="${k}" data-u="${u}" data-v="${v}"><span>${t}</span><i></i><b></b></div>`)).join('');
  return `<section class="ride" id="de-solar-a-llaves" aria-labelledby="ride-h">
    <div class="ride-stage">
      <div class="ride-layers" aria-hidden="true">${layers}<i class="ride-shade"></i></div>
      <div class="ride-ui">
        <div class="ride-hero">
          <p class="eyebrow">De solar a llaves</p>
          <h2 id="ride-h">Una obra. <br>Todos los oficios.</h2>
          <p class="ride-lede">Baja y recorre una casa en Mallorca, fase a fase, con las empresas del club.</p>
          <span class="ride-hint" aria-hidden="true"><i></i>Desliza</span>
        </div>
        <div class="ride-rail" aria-hidden="true">
          <b class="top">05</b><i class="line"></i><span class="word">Fases</span><i class="rdot"></i>
          <span class="lab" data-roll="fase"><span>01</span></span>
          <span class="stat"><b data-roll="pct"><span>0</span></b><em>%</em><small>de la obra</small></span>
        </div>
        <div class="ride-count" aria-hidden="true">
          <span class="sm" data-roll="sm"><span>Fase</span></span>
          <span class="big"><span class="bw" data-roll="nombre"><span>${RIDE[0].n}</span></span><span class="rnum" data-roll="num"><span>01</span></span></span>
        </div>
        <p class="ride-txt" aria-live="polite">${RIDE[0].txt}</p>
        <div class="ride-dashes" aria-hidden="true">${RIDE.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>
        ${tags}
        <div class="ride-fin">
          <div class="fin">
            <p class="eyebrow fx">El Club del Constructor</p>
            <h2 class="fx">De solar a llaves, <br>con un solo club.</h2>
            <p class="fx">Te presentamos hasta tres empresas por obra. Todas han firmado el mismo compromiso.</p>
          </div>
          <div class="fcta fx">
            <button class="btn lg" type="button" data-act="client-form"><span>Cuéntanos tu obra</span><i class="chip">${icon('arrow', 18)}</i></button>
            <a class="btn glassy lg" href="#alta"><span>Soy constructor</span></a>
          </div>
        </div>
      </div>
      <ol class="sr">${RIDE.map((r) => `<li>${r.n}: ${r.txt}</li>`).join('')}</ol>
    </div>
  </section>`;
}

const valoresCards = (cls = '') => `<div class="valores ${cls}">${VALORES.map((v, i) => `<article>
    <span class="vnum">0${i + 1}</span>
    <h3>${v.name}</h3><p>${v.text}</p></article>`).join('')}</div>`;

const decalogoList = () => `<ol class="deca">${DECALOGO.map(([t, x], i) => `<li><b class="n">${String(i + 1).padStart(2, '0')}</b><div><h3>${t}</h3><p>${x}</p></div></li>`).join('')}</ol>`;

// Cambia a true cuando esté subido video/alex.mp4 (con su póster video/alex.jpg).
export const VIDEO_ALEX = true;

// Portada: una grúa coloca la primera piedra del club, un camión se la lleva
// y la mitad de abajo cuenta el club de lado a lado. La anima js/inicio.js.

export function landing() {
  const u = me();
  const alta = u ? '#panel' : '#alta';
  const altaTxt = u ? 'Ir a mi plataforma' : 'Únete gratis';
  const mq = Array.from({ length: 6 }, () => VALORES.map((v) => `${v.name}<i>O</i>`).join('')).join('');
  const linea = (t) => `<span class="ln"><span>${t}</span></span>`;
  return `<div class="ox">
  <section class="ox-story" aria-labelledby="ox-h">
    <i class="ox-anchor" id="club" data-s="2380"></i>
    <i class="ox-anchor" id="dentro" data-s="3900"></i>
    <i class="ox-anchor" id="como-funciona" data-s="5110"></i>
    <div class="ox-stage">
      <div class="ox-sky" aria-hidden="true"></div>
      <div class="ox-crane" aria-hidden="true"><img src="img/web/club/grua.webp" alt="" fetchpriority="high"><i class="ox-mast"></i></div>
      <div class="ox-frame">
        <div class="ox-word">
          <p class="ox-big" aria-hidden="true">CLUB</p>
          <p class="ox-tag">Del Constructor · Mallorca</p>
          <h1 class="ox-copy" id="ox-h">Las <b>mejores empresas</b><br>de Mallorca para<br>construir tu proyecto.</h1>
        </div>
      </div>
      <svg class="ox-rig" aria-hidden="true"><path class="c1"/><path class="c2"/><path class="s3"/><path class="s4"/><path class="s1"/><path class="s2"/></svg>
      <div class="ox-block" aria-hidden="true"><img src="img/web/club/piedra.webp" alt=""></div>
      <div class="ox-hook" aria-hidden="true"><img src="img/web/club/gancho.webp" alt=""></div>
      <div class="ox-truck" aria-hidden="true"><img class="t0" src="img/web/club/camion-0.webp" alt=""><img class="t1" src="img/web/club/camion-1.webp" alt="" loading="lazy"><img class="t2" src="img/web/club/camion-2.webp" alt="" loading="lazy"></div>
      <div class="ox-panel">
        <div class="ox-track">
          <div class="ox-ag" aria-hidden="true"><header><b>Tu semana</b><span>Completa</span></header><div class="ox-ag-d"><div><i>L</i><u style="--f:1.0;--n:0"></u><u style="--f:0.7;--n:1"></u></div><div><i>M</i><u style="--f:0.8;--n:2"></u><u style="--f:1.0;--n:3"></u></div><div><i>X</i><u style="--f:1.0;--n:4"></u><u style="--f:0.55;--n:5"></u><u style="--f:0.6;--n:6"></u></div><div><i>J</i><u style="--f:0.9;--n:6"></u><u style="--f:0.9;--n:7"></u></div><div><i>V</i><u style="--f:1.0;--n:8"></u><u style="--f:0.75;--n:9"></u></div></div><div class="ox-ag-j"><p><small>Llega una obra nueva</small><b>Reforma de baño · Palma</b></p><span class="no">No te cabe</span><span class="si">Se la pasas a un socio<i>→</i></span></div></div>
          <h2 class="ox-h2 a">${linea('¿Cuántas obras')}${linea('has perdido por')}${linea('<em>no dar abasto</em>?')}</h2>
          <p class="ox-p a">Cuando dices «no puedo», ese cliente se va con otro. En el club se la pasas a un compañero. Y cuando a él no le quepa una, te la puede pasar a ti.</p>
          <div class="ox-links a"><a href="#decalogo">Las 10 normas<i>→</i></a><a href="#razones">30 razones<i>→</i></a><button type="button" data-act="scroll" data-to="planes-club">Planes<i>→</i></button></div>
          <div class="ox-mq" aria-hidden="true"><div class="ox-mq-in">${mq}</div></div>

          <h2 class="ox-h2 b">Tres problemas. <em>Tres soluciones.</em></h2>
          <div class="ox-cards">
            <article class="ox-card light"><span class="ox-n">01</span><div><h3>Tienes demasiada obra</h3><p>La que no te cabe se la pasas a un compañero. El cliente queda atendido y tú quedas bien.</p></div></article>
            <article class="ox-card line"><span class="ox-n">02</span><div><h3>Te piden algo que no haces</h3><p>¿Te piden una casa de acero y tú solo haces hormigón? Buscas en el club a quien sabe y la hacéis juntos.</p></div></article>
            <article class="ox-card amber"><span class="ox-n">03</span><div><h3>Te faltan clientes</h3><p>Próximamente, en el plan VIP: te ayudamos a conseguirlos con ${conBasis('BASIS')}, la IA para constructores.</p></div></article>
          </div>

          <h2 class="ox-h2 c">Entrar es gratis. <em>Son 3 pasos.</em></h2>
          <ol class="ox-steps">
            <li><i>1</i><h3>Crea tu cuenta</h3><p>Con tu correo y una contraseña.</p></li>
            <li><i>2</i><h3>Firma las 10 normas</h3><p>Trabajar bien, hablar claro y dar la cara.</p></li>
            <li><i>3</i><h3>Ya estás dentro</h3><p>Conoces a los demás socios y os pasáis obra.</p></li>
          </ol>
          <div class="ox-cta">
            <h2 class="ox-h2">¿Construyes en<br><em>Mallorca</em>?</h2>
            <a class="ox-go" href="${alta}"><span>${altaTxt}</span><i><b></b></i></a>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="lx">
  ${VIDEO_ALEX ? `<section class="lx-sec lx-video" id="video" aria-labelledby="video-h">
    <div class="box">
      <p class="eyebrow rv">Alex Castells · fundador del club</p>
      <h2 id="video-h" class="rv">¿Por qué un club?<br><em>Te lo cuenta él mismo.</em></h2>
      <div class="vframe rv">
        <video id="alex" src="video/alex.mp4?v=6" poster="video/alex.jpg?v=6" preload="metadata" playsinline controls></video>
      </div>
    </div>
  </section>` : ''}

  <div class="lx-planes">${plansSection(true)}</div>

  ${footer(true)}
  </div>
  </div>`;
}

// Cada mención a BASIS enlaza a su web, por si alguien quiere ir a verlo.
const conBasis = (s) => String(s).replace(/\bBASIS\b/g, '<a class="basis-link" href="https://iabasis.com" target="_blank" rel="noopener">BASIS<i aria-hidden="true">↗</i></a>');

function plansSection(onLanding) {
  const u = me();
  const cards = PLANS.map((p) => {
    const current = u && u.plan === p.id;
    let cta;
    if (current) cta = `<span class="current">${icon('check', 16)}Tu plan actual</span>`;
    else if (u && R()) cta = p.level > level(u)
      ? `<button class="btn block ${p.id === 'vip' ? 'dark' : ''}" type="button" data-act="pedir-plan" data-plan="${p.id}"><span>Avísame cuando abra</span><i class="chip">${icon('arrow', 15)}</i></button>`
      : `<span class="current muted">Incluido en tu plan</span>`;
    else if (u) cta = `<button class="btn block ${p.id === 'vip' ? 'dark' : p.id === 'premium' ? '' : 'line'}" type="button" data-act="set-plan" data-plan="${p.id}"><span>Probar ${p.name} en la demo</span><i class="chip">${icon('arrow', 15)}</i></button>`;
    else cta = p.id === 'gratis' ? linkBtn('Entrar gratis', '#alta', 'block') : `<a class="btn block ${p.id === 'vip' ? 'dark' : 'line'}" href="#alta"><span>Entrar gratis mientras llega</span><i class="chip">${icon('arrow', 15)}</i></a>`;
    return `<article class="plan ${p.id} ${p.id === 'vip' ? '' : 'neo'}${p.pronto ? ' pronto' : ''}">
        
        <header><h3>${p.name}${p.id === 'vip' ? icon('crown', 20) : ''}</h3><p>${p.tag}</p></header>
        <p class="price"><span class="amount"><b>${p.price}</b>${p.per ? `<i>${p.per}</i>` : ''}</span><span>${p.year}</span></p>
        <ul>${p.perks.map((x) => `<li>${icon('check', 16)}<span>${conBasis(x)}</span></li>`).join('')}</ul>
        ${cta}
      </article>`;
  }).join('');
  return `<section class="sec ${onLanding ? '' : 'first'}" id="planes-club">
    <div class="wrap">
      <header class="sec-h">
        <p class="kicker">Planes del club</p>
        <h2>Entrar es <mark>gratis</mark>. Premium y VIP, <mark>próximamente</mark>.</h2>
      </header>
      <div class="plans">${cards}</div>
      <p class="note">Hoy puedes entrar gratis. Premium y VIP llegarán más adelante: todavía no tienen precio y te avisaremos cuando abran.${u ? ' En esta demo cambias de plan con un clic y sin pagar, para ver qué abre cada uno.' : ''}</p>
    </div>
  </section>`;
}

export function planes() {
  const cell = (ok) => (ok ? `<td class="yes">${icon('check', 17)}<span class="sr">Incluido</span></td>` : `<td class="no">${icon('lock', 15)}<span class="sr">No incluido</span></td>`);
  const rows = FASES.map((f) => `<tr><th scope="row"><b>${f.n}</b><span>${f.title}<small>${conBasis(f.points.join(' · '))}</small></span></th>${cell(true && f.plan === 'gratis')}${cell(true)}${cell(true)}</tr>`).join('');
  return `${plansSection(false)}
  <section class="sec tight">
    <div class="wrap">
      <header class="sec-h"><p class="kicker">Qué abre cada plan</p><h2>Las seis fases, <mark>plan por plan</mark></h2></header>
      <div class="neo matrix-box"><table class="matrix">
        <thead><tr><th scope="col">Fase de la hoja de ruta</th><th scope="col">Gratis</th><th scope="col">Premium</th><th scope="col">VIP</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <p class="note">Los VIP ven además cada solicitud de cliente 48 horas antes.</p>
    </div>
  </section>${foot()}`;
}

/* =========================================================
   Decálogo y 30 razones
   ========================================================= */
export function decalogo() {
  const u = me();
  const firma = u
    ? `<div class="firma ok">${icon('shield', 26)}<div><b>Firmado por ${esc(u.signedBy || u.name)}</b><span>${fecha(u.signed || u.joined)} · ${esc(u.name)}</span></div></div>`
    : `<div class="firma"><div><b>¿Lo firmas?</b><span>Es lo único que pedimos para entrar. La inscripción es gratuita.</span></div>${linkBtn('Firmar y entrar al club', '#alta')}</div>`;
  return `<section class="page docpage">
    <div class="wrap">
      <header class="doc-h">
        <div class="glow" aria-hidden="true"><i></i><i></i></div>
        ${seal('md')}
        <div><p class="kicker">El compromiso de cada socio</p><h1>Decálogo del <em>Constructor</em></h1><p class="lead">El club que nos une para ser mejores.</p></div>
      </header>
      ${valoresCards('compact')}
      <div class="neo block deca-box">${decalogoList()}</div>
      <blockquote class="pledge light"><p>Que cada cliente pueda decir: <em>«Volvería a construir con ellos»</em>.</p></blockquote>
      ${firma}
    </div>
  </section>${foot()}`;
}

export function razones() {
  let n = 0;
  const blocks = RAZONES.map((g) => `<section class="rblock">
      <header><span class="ic">${icon(g.icon, 24)}</span><div><h2>${g.group}</h2><p>${g.note}</p></div></header>
      <ol class="rlist">${g.items.map(([t, x, tag]) => `<li class="neo"><b class="n">${String(++n).padStart(2, '0')}</b><h3>${conBasis(t)}${tag ? ` ${planTag('premium')}` : ''}</h3><p>${x}</p></li>`).join('')}</ol>
    </section>`).join('');
  return `<section class="page docpage">
    <div class="wrap">
      <header class="page-h"><div><p class="kicker">Por qué estar dentro</p><h1>30 razones para sumarte al club</h1>
        <p class="sub">Compartir oportunidades, ahorrar en compras, encontrar profesionales y dar visibilidad a las obras bien hechas. El club funciona con lo que aportan sus socios.</p></div>
        ${me() ? '' : linkBtn('Entrar al club gratis', '#alta')}</header>
      ${blocks}
    </div>
  </section>${foot()}`;
}

/* =========================================================
   Directorio de socios
   ========================================================= */
export function filterSocios(f) {
  const q = f.q.trim().toLowerCase();
  const list = state.companies.filter((c) => {
    if (f.gremio && !c.gremios.includes(f.gremio)) return false;
    if (f.zona && c.zona !== f.zona) return false;
    if (f.sistema && !(c.sistemas || []).includes(f.sistema)) return false;
    if (f.tipo && c.type !== f.tipo) return false;
    if (f.avail && !c.available) return false;
    if (q) {
      const hay = [c.name, c.zona, c.about, ...(c.sistemas || []).map(sistema), ...c.services, ...c.gremios.map((g) => gremio(g).name)].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const w = { vip: 2, premium: 1, gratis: 0 };
  const byRating = (a, b) => rating(b.id).avg - rating(a.id).avg || rating(b.id).n - rating(a.id).n;
  if (f.sort === 'valor') list.sort(byRating);
  else if (f.sort === 'nuevo') list.sort((a, b) => b.joined.localeCompare(a.joined));
  else list.sort((a, b) => Number(underReview(a.id)) - Number(underReview(b.id)) || w[b.plan] - w[a.plan] || byRating(a, b));
  return list;
}

export function sociosResults(f) {
  const list = filterSocios(f);
  if (!list.length)
    return `<div class="empty neo">${icon('search', 28)}<h3>No hay socios con esos filtros</h3><p>Prueba con otro oficio o quita el municipio.</p><button class="btn line" type="button" data-act="clear-filters" data-scope="socios"><span>Quitar filtros</span></button></div>`;
  return `<div class="grid socios">${list.map(socioCard).join('')}</div>`;
}

export function sociosCount(f) {
  const n = filterSocios(f).length;
  return `<b>${n}</b> ${n === 1 ? 'socio' : 'socios'}`;
}

export function socios(f) {
  return `<section class="page">
    <div class="wrap">
      <header class="page-h">
        <div><p class="kicker">Directorio</p><h1>Socios del club</h1><p class="sub">Encuentra a quién recomendarle una obra o a quién contratar, por oficio, municipio y sistema constructivo.</p></div>
      </header>
      <div class="filters glass" role="search">
        <label class="field search" for="f-q">${icon('search', 18)}<input id="f-q" type="search" placeholder="Oficio, empresa o municipio" value="${esc(f.q)}" data-filter="socios" data-key="q" autocomplete="off"></label>
        <label class="sr" for="f-gremio">Oficio</label>
        <select id="f-gremio" data-filter="socios" data-key="gremio">${opt(GREMIOS, f.gremio, 'Todos los oficios')}</select>
        <label class="sr" for="f-zona">Municipio</label>
        <select id="f-zona" data-filter="socios" data-key="zona">${opt(ZONAS, f.zona, 'Toda Mallorca')}</select>
        <label class="sr" for="f-sistema">Sistema constructivo</label>
        <select id="f-sistema" data-filter="socios" data-key="sistema">${opt(SISTEMAS, f.sistema, 'Cualquier sistema')}</select>
        <label class="sr" for="f-tipo">Tipo</label>
        <select id="f-tipo" data-filter="socios" data-key="tipo">${opt([{ id: 'empresa', name: 'Empresas' }, { id: 'autonomo', name: 'Autónomos' }], f.tipo, 'Empresas y autónomos')}</select>
        <label class="switch" for="f-avail"><input id="f-avail" type="checkbox" ${f.avail ? 'checked' : ''} data-filter="socios" data-key="avail"><i></i>Con hueco ahora</label>
      </div>
      <div class="listbar">
        <p class="count" id="count">${sociosCount(f)}</p>
        <label class="sr" for="f-sort">Orden</label>
        <select id="f-sort" data-filter="socios" data-key="sort">${opt([{ id: 'reco', name: 'Recomendados primero' }, { id: 'valor', name: 'Mejor valorados' }, { id: 'nuevo', name: 'Recién llegados' }], f.sort)}</select>
      </div>
      <div id="results">${sociosResults(f)}</div>
    </div>
  </section>`;
}

/* =========================================================
   Ficha de un socio
   ========================================================= */
export function socio(id) {
  const c = company(id);
  if (!c) return notFound('Ese socio no está en el club', '#socios', 'Ver el directorio');
  const u = me();
  const mine = u && u.id === c.id;
  const rs = reviewsOf(c.id);
  const r = rating(c.id);
  const open = state.jobs.filter((j) => j.by === c.id && j.status === 'abierto');
  const dist = [5, 4, 3, 2, 1].map((n) => {
    const k = rs.filter((x) => x.stars === n).length;
    return `<li><span>${n}</span><i><b style="width:${rs.length ? (k / rs.length) * 100 : 0}%"></b></i><span>${k}</span></li>`;
  }).join('');
  const gallery = c.gallery.length
    ? `<div class="gallery">${c.gallery.map((g, i) => `<button type="button" data-act="zoom" data-i="${i}" data-id="${c.id}" aria-label="Ampliar foto ${i + 1}"><img src="${g}" alt="Obra de ${esc(c.name)}" loading="lazy"></button>`).join('')}</div>`
    : `<div class="gallery none">${c.gremios.slice(0, 3).map((g) => `<span style="--h:${c.hue}">${icon(gremio(g).icon, 44)}</span>`).join('')}<p>${mine ? 'Todavía no has subido fotos de tus obras.' : 'Este socio todavía no ha subido fotos de sus obras.'}</p></div>`;
  const actions = mine
    ? linkBtn('Editar mi ficha', '#mi-ficha')
    : `${btn('Pasarle un trabajo', `type="button" data-act="invite" data-id="${c.id}"`)}
       <button class="btn line" type="button" data-act="message" data-id="${c.id}"><span>Enviar mensaje</span><i class="chip">${icon('chat', 15)}</i></button>`;
  return `<section class="page profile">
    <div class="wrap">
      <a class="backlink" href="#socios">${icon('back', 16)}Socios</a>
      <div class="p-head neo">
        ${cover(c, 'wide')}
        <div class="p-id">
          ${avatar(c, 'xl')}
          <div class="p-name">
            <div class="badges">${planBadge(c)}${trustBadges(c)}</div>
            <h1>${esc(c.name)}</h1>
            <p class="meta">${icon('pin', 15)}${place(c)} · ${c.type === 'autonomo' ? 'Autónomo' : 'Empresa'} · ${c.years} ${c.years === 1 ? 'año' : 'años'} en el sector</p>
            ${ratingLine(c.id, true)}
          </div>
          <div class="p-actions">${actions}</div>
        </div>
      </div>
      ${underReview(c.id) ? `<p class="alert">${icon('shield', 18)}Este socio está en revisión: su media no llega a 3 estrellas. El club revisa si cumple el decálogo.</p>` : ''}
      <div class="p-grid">
        <div class="p-main">
          <article class="neo block"><h2>Qué hacemos</h2><p class="about">${esc(c.about) || 'Sin descripción todavía.'}</p>
            <ul class="services">${c.services.map((s) => `<li>${icon('check', 15)}${esc(s)}</li>`).join('')}</ul></article>
          <article class="neo block"><h2>Obras</h2>${gallery}</article>
          ${open.length ? `<article class="block bare"><h2>Trabajos que tiene abiertos</h2><div class="grid jobs">${open.map(jobCard).join('')}</div></article>` : ''}
          <article class="neo block" id="valoraciones"><h2>Valoraciones</h2>
            ${rs.length ? `<div class="r-sum"><div class="big"><b>${r.avg.toFixed(1).replace('.', ',')}</b>${stars(r.avg, 'lg')}<span>${r.n} ${r.n === 1 ? 'valoración' : 'valoraciones'}</span></div><ul class="dist">${dist}</ul></div>
            <ul class="reviews">${rs.map((x) => { const f = company(x.from); return `<li><div class="r-top">${avatar(f, 'sm')}<div><b>${f ? `<a href="#socio-${f.id}">${esc(f.name)}</a>` : 'Socio del club'}</b><small>${esc(x.job)} · ${ago(x.date)}</small></div>${stars(x.stars)}</div><p>${esc(x.text)}</p></li>`; }).join('')}</ul>`
            : `<p class="about">Todavía no tiene valoraciones. Solo puntúan los socios que le han contratado dentro del club.</p>`}
          </article>
        </div>
        <aside class="p-side">
          <div class="neo block facts-box">
            <h2>Datos</h2>
            <dl>
              <div><dt>Estado</dt><dd><span class="avail ${c.available ? 'on' : 'off'}">${esc(c.status || (c.available ? 'Disponible' : 'Sin hueco'))}</span></dd></div>
              <div><dt>Equipo</dt><dd>${esc(SIZES.find((s) => s.id === c.size)?.name || '')}</dd></div>
              <div><dt>Zona</dt><dd>${esc(c.zona)}</dd></div>
              <div><dt>En el club</dt><dd>${ago(c.joined)}</dd></div>
              <div><dt>Decálogo</dt><dd class="okk">${icon('shield', 15)}Firmado</dd></div>
              ${c.web ? `<div><dt>Web</dt><dd><a href="https://${esc(c.web.replace(/^https?:\/\//, ''))}" rel="noopener">${esc(c.web.replace(/^https?:\/\//, ''))}</a></dd></div>` : ''}
              ${c.phone ? `<div><dt>Teléfono</dt><dd>${esc(c.phone)}</dd></div>` : ''}
            </dl>
            <div class="tags">${c.gremios.map((g) => `<span class="tag">${icon(gremio(g).icon, 14)}${esc(gremio(g).name)}</span>`).join('')}</div>
            ${(c.sistemas || []).length ? `<h3 class="mini-h">Sistemas constructivos</h3><div class="tags">${c.sistemas.map((x) => `<span class="tag sys">${esc(sistema(x))}</span>`).join('')}</div>` : ''}
          </div>
        </aside>
      </div>
    </div>
  </section>`;
}

/* =========================================================
   Bolsa de trabajo
   ========================================================= */
export function filterJobs(f) {
  const q = f.q.trim().toLowerCase();
  return state.jobs
    .filter((j) => {
      if (j.status !== 'abierto') return false;
      if (f.kind && j.kind !== f.kind) return false;
      if (f.gremio && j.gremio !== f.gremio) return false;
      if (f.zona && j.zona !== f.zona) return false;
      if (f.mode && j.mode !== f.mode) return false;
      if (q && ![j.title, j.desc, j.zona, gremio(j.gremio).name].join(' ').toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function jobsResults(f) {
  const list = filterJobs(f);
  if (!list.length)
    return `<div class="empty neo">${icon('briefcase', 28)}<h3>No hay trabajos abiertos con esos filtros</h3><p>Quita algún filtro o publica tú el primero.</p><button class="btn line" type="button" data-act="clear-filters" data-scope="jobs"><span>Quitar filtros</span></button></div>`;
  return `<p class="count"><b>${list.length}</b> ${list.length === 1 ? 'trabajo abierto' : 'trabajos abiertos'}</p><div class="grid jobs">${list.map(jobCard).join('')}</div>`;
}

export function trabajos(f) {
  const seg = [['', 'Todos'], ['paso', 'Pasan un trabajo'], ['personal', 'Buscan personal']]
    .map(([v, t]) => `<button type="button" data-act="job-kind" data-kind="${v}" ${f.kind === v ? 'aria-pressed="true"' : 'aria-pressed="false"'}>${t}</button>`).join('');
  return `<section class="page">
    <div class="wrap">
      <header class="page-h">
        <div><p class="kicker">Trabajos</p><h1>Trabajos entre socios</h1><p class="sub">Obras que a otros socios no les caben y empresas que buscan gente.</p></div>
        ${linkBtn('Publicar un trabajo', '#publicar')}
      </header>
      <div class="filters glass" role="search">
        <div class="seg" role="group" aria-label="Tipo de trabajo">${seg}</div>
        <label class="field search" for="j-q">${icon('search', 18)}<input id="j-q" type="search" placeholder="Baño, chalet, oficiales…" value="${esc(f.q)}" data-filter="jobs" data-key="q" autocomplete="off"></label>
        <label class="sr" for="j-gremio">Oficio</label>
        <select id="j-gremio" data-filter="jobs" data-key="gremio">${opt(GREMIOS, f.gremio, 'Todos los oficios')}</select>
        <label class="sr" for="j-zona">Municipio</label>
        <select id="j-zona" data-filter="jobs" data-key="zona">${opt(ZONAS, f.zona, 'Toda Mallorca')}</select>
        <label class="sr" for="j-mode">Forma de colaborar</label>
        <select id="j-mode" data-filter="jobs" data-key="mode">${opt([{ id: 'comision', name: 'Con comisión' }, { id: 'socio', name: 'Socio estratégico' }], f.mode, 'Comisión o socio')}</select>
      </div>
      <div id="results">${jobsResults(f)}</div>
    </div>
  </section>`;
}

/* =========================================================
   Detalle de un trabajo
   ========================================================= */
export function trabajo(id) {
  const j = job(id);
  if (!j) return notFound('Ese trabajo ya no está', '#trabajos', 'Ver los trabajos');
  const u = me();
  const c = company(j.by);
  const mine = u && u.id === j.by;
  const applied = u && j.applicants.some((a) => a.by === u.id);
  const assigned = j.assignedTo ? company(j.assignedTo) : null;

  let side;
  if (mine) {
    if (j.status === 'abierto') {
      side = `<h2>Solicitudes <em class="pill">${j.applicants.length}</em></h2>
        ${j.applicants.length ? `<ul class="applicants">${j.applicants.map((a) => { const ac = company(a.by); return `<li>
            <a class="who" href="#socio-${a.by}">${avatar(ac, 'sm')}<span><b>${esc(ac?.name || '')}</b>${ratingLine(a.by)}</span></a>
            <p>${esc(a.msg)}</p>
            <div class="row"><button class="btn sm" type="button" data-act="assign" data-job="${j.id}" data-id="${a.by}"><span>Asignar</span><i class="chip">${icon('check', 14)}</i></button>
            <button class="btn line sm" type="button" data-act="message" data-id="${a.by}"><span>Mensaje</span></button></div></li>`; }).join('')}</ul>`
          : `<p class="hint">Todavía no se ha apuntado nadie. Te avisamos aquí en cuanto llegue la primera solicitud.</p>`}`;
    } else if (j.status === 'asignado') {
      side = `<h2>Asignado</h2>
        <a class="who solo" href="#socio-${assigned.id}">${avatar(assigned, 'md')}<span><b>${esc(assigned.name)}</b>${ratingLine(assigned.id)}</span></a>
        <p class="hint">Cuando la obra esté terminada, márcala y valora a tu compañero.</p>
        ${btn('Obra terminada, valorar', `type="button" data-act="finish" data-job="${j.id}"`, 'block')}
        <button class="btn line block" type="button" data-act="message" data-id="${assigned.id}"><span>Enviar mensaje</span></button>`;
    } else {
      side = `<h2>Terminado</h2>
        <a class="who solo" href="#socio-${assigned.id}">${avatar(assigned, 'md')}<span><b>${esc(assigned.name)}</b>${ratingLine(assigned.id)}</span></a>
        ${j.rated ? `<p class="hint ok">${icon('check', 16)}Ya has valorado esta obra.</p>` : btn('Valorar a ' + esc(assigned.name), `type="button" data-act="rate" data-job="${j.id}"`, 'block')}`;
    }
  } else if (j.status !== 'abierto') {
    side = `<h2>${j.status === 'asignado' ? 'Ya está asignado' : 'Trabajo terminado'}</h2><p class="hint">Este trabajo ya tiene socio. Mira los que siguen abiertos.</p>${linkBtn('Ver trabajos abiertos', '#trabajos', 'block')}`;
  } else if (applied) {
    side = `<h2>Solicitud enviada</h2><p class="hint ok">${icon('check', 16)}${esc(c.name)} ya tiene tu solicitud. Te responderá por mensajes.</p>
      <button class="btn line block" type="button" data-act="message" data-id="${c.id}"><span>Escribir a ${esc(c.name)}</span></button>`;
  } else {
    side = `<h2>¿Lo puedes hacer?</h2>
      <form data-form="apply" data-job="${j.id}" novalidate>
        <label for="ap-msg">Cuéntale por qué eres la empresa adecuada</label>
        <textarea id="ap-msg" name="msg" rows="4" placeholder="Cuándo puedes empezar, obras parecidas que has hecho…" required></textarea>
        ${btn('Me interesa', 'type="submit"', 'block')}
      </form>
      <p class="hint">${j.mode === 'comision' ? `Si te lo asignan, acuerdas con ${esc(c.name)} una comisión${j.commission ? ` del ${j.commission} %` : ''}.` : `Si te lo asignan, trabajas como socio estratégico de ${esc(c.name)}.`}</p>`;
  }

  return `<section class="page jobview">
    <div class="wrap">
      <a class="backlink" href="#trabajos">${icon('back', 16)}Trabajos</a>
      <div class="j-grid">
        <article class="neo block j-main">
          <div class="top">${kindChip(j)}${statusChip(j)}<span class="when">Publicado ${ago(j.date)}</span></div>
          <h1>${esc(j.title)}</h1>
          <ul class="factgrid">
            <li>${icon('pin', 18)}<span>Dónde</span><b>${place(j)}</b></li>
            <li>${icon('calendar', 18)}<span>Empieza</span><b>${esc(j.start)}</b></li>
            <li>${icon('euro', 18)}<span>Presupuesto</span><b>${esc(j.budget)}</b></li>
            <li>${icon(gremio(j.gremio).icon, 18)}<span>Oficio</span><b>${esc(gremio(j.gremio).name)}</b></li>
          </ul>
          <h2>El trabajo</h2>
          <p class="about">${esc(j.desc)}</p>
          <div class="how ${j.mode}">
            ${j.mode === 'comision'
              ? `${icon('percent', 22)}<div><b>Se pasa con comisión${j.commission ? ` del ${j.commission} %` : ''}</b><span>Te quedas con el cliente y con la obra. ${esc(c.name)} cobra la comisión acordada.</span></div>`
              : `${icon('users', 22)}<div><b>Se hace como socio estratégico</b><span>El cliente sigue siendo de ${esc(c.name)}. Tú ejecutas la obra como parte de su equipo.</span></div>`}
          </div>
          <a class="poster" href="#socio-${c.id}">${avatar(c, 'md')}<span><small>Lo publica</small><b>${esc(c.name)}</b>${ratingLine(c.id)}</span><i>${icon('arrow', 16)}</i></a>
        </article>
        <aside class="neo block j-side">${side}</aside>
      </div>
    </div>
  </section>`;
}

/* =========================================================
   Publicar un trabajo
   ========================================================= */
export function publicar(inviteId) {
  const u = me();
  const inv = inviteId ? company(inviteId) : null;
  return `<section class="page narrow">
    <div class="wrap">
      <a class="backlink" href="#trabajos">${icon('back', 16)}Trabajos</a>
      <header class="page-h"><div><p class="kicker">Publicar</p><h1>${inv ? `Pasarle un trabajo a ${esc(inv.name)}` : 'Publica un trabajo'}</h1>
        <p class="sub">${inv ? 'Le llegará por mensaje y quedará también en Trabajos.' : 'Dos minutos. Cuanto más claro lo cuentes, mejores solicitudes recibes.'}</p></div></header>
      <form class="neo block form" data-form="job" novalidate>
        <fieldset class="segf">
          <legend>¿Qué necesitas?</legend>
          <label for="pj-kind-paso"><input type="radio" id="pj-kind-paso" name="kind" value="paso" checked><span>${icon('swap', 18)}<b>Pasar un trabajo</b><small>Una obra que no puedo coger</small></span></label>
          <label for="pj-kind-pers"><input type="radio" id="pj-kind-pers" name="kind" value="personal"><span>${icon('users', 18)}<b>Encontrar personal</b><small>Oficiales, cuadrillas o subcontratas</small></span></label>
        </fieldset>
        <div class="f"><label for="pj-title">Título</label><input id="pj-title" name="title" type="text" maxlength="80" placeholder="Reforma completa de baño en piso" required></div>
        <div class="f2">
          <div class="f"><label for="pj-gremio">Oficio</label><select id="pj-gremio" name="gremio" required>${opt(GREMIOS, inv?.gremios[0] || u?.gremios[0] || '', 'Elige un oficio')}</select></div>
          <div class="f"><label for="pj-zona">Municipio</label><select id="pj-zona" name="zona" required>${opt(ZONAS, u?.zona || '', 'Elige municipio')}</select></div>
        </div>
        <div class="f2">
          <div class="f"><label for="pj-start">¿Cuándo empieza?</label><input id="pj-start" name="start" type="text" maxlength="30" placeholder="Enero de 2027" required></div>
          <div class="f"><label for="pj-budget">Presupuesto aproximado</label><input id="pj-budget" name="budget" type="text" maxlength="40" placeholder="6.500 – 8.000 €" required></div>
        </div>
        <fieldset class="segf">
          <legend>¿Cómo lo quieres hacer?</legend>
          <label for="pj-mode-com"><input type="radio" id="pj-mode-com" name="mode" value="comision" checked><span>${icon('percent', 18)}<b>Con comisión</b><small>Le paso el cliente y cobro un porcentaje</small></span></label>
          <label for="pj-mode-soc"><input type="radio" id="pj-mode-soc" name="mode" value="socio"><span>${icon('users', 18)}<b>Socio estratégico</b><small>El cliente es mío y lo contrato a él</small></span></label>
        </fieldset>
        <div class="f" id="pj-com-row"><label for="pj-com">Comisión que pides (%)</label><input id="pj-com" name="commission" type="number" min="1" max="30" step="1" inputmode="numeric" value="8"></div>
        <div class="f"><label for="pj-desc">Cuenta el trabajo</label><textarea id="pj-desc" name="desc" rows="5" placeholder="Qué hay que hacer, en qué punto está y por qué lo pasas." required></textarea></div>
        <p class="err" id="pj-err" role="alert" hidden></p>
        <div class="actions">${btn(inv ? 'Enviar y publicar' : 'Publicar trabajo', 'type="submit"', 'lg')}</div>
      </form>
    </div>
  </section>`;
}

/* =========================================================
   Inicio de la plataforma
   ========================================================= */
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
  const g = c.gremios.slice(0, 2).map((id) => `<span class="gt">${esc(gremio(id).name)}</span>`).join('');
  return `<a class="ncard socio-n" href="#socio-${c.id}" data-g="${c.gremios.join(' ')}" data-q="${esc((c.name + ' ' + c.zona + ' ' + c.gremios.map((x) => gremio(x).name).join(' ')).toLowerCase())}">
      <span class="nar" aria-hidden="true">${icon('arrow', 18)}</span>
      ${avatar(c, 'nc')}
      <b class="nm">${esc(c.name)}</b>
      <small class="rl2">${icon('pin', 13)}${esc(c.zona)} · ${c.type === 'autonomo' ? 'Autónomo' : 'Empresa'}</small>
      <span class="lbl">Oficio</span>
      <span class="gts">${g || '<span class="gt">Sin oficio</span>'}</span>
      <span class="n2">
        <span><span class="lbl">Estado</span><span class="av ${c.available ? 'on' : ''}"><i></i>${c.available ? 'Con hueco' : 'Sin hueco'}</span></span>
        <span><span class="lbl">Valoración</span>${r.n ? dots(r.avg) : '<small class="muted">Nueva</small>'}</span>
      </span>
    </a>`;
}

function notchJob(j, u) {
  const mine = j.by === u.id;
  const other = mine ? (j.assignedTo ? company(j.assignedTo) : null) : company(j.by);
  const st = j.status === 'asignado' ? ['busy', mine ? 'En obra' : j.assignedTo === u.id ? 'Te lo asignaron' : 'Asignado a otro']
    : j.status === 'terminado' ? ['done', j.rated || !mine ? 'Terminado' : 'Falta valorar']
    : ['open', mine ? (j.applicants.length ? `${j.applicants.length} ${j.applicants.length === 1 ? 'solicitud' : 'solicitudes'}` : 'Abierto') : 'Esperando respuesta'];
  const hot = j.status === 'asignado' && (mine || j.assignedTo === u.id);
  const act = mine && j.status === 'asignado'
    ? `<button class="rb dark" type="button" data-act="finish" data-job="${j.id}" aria-label="Terminar y valorar">${icon('star', 17)}</button>`
    : mine && j.status === 'terminado' && !j.rated
      ? `<button class="rb dark" type="button" data-act="rate" data-job="${j.id}" aria-label="Valorar">${icon('star', 17)}</button>`
      : `<a class="rb dark" href="#trabajo-${j.id}" aria-label="Abrir el trabajo">${icon('arrow', 17)}</a>`;
  return `<article class="ncard job-n ${hot ? 'hot' : ''}" data-st="${j.status}">
      <a class="nar" href="#trabajo-${j.id}" aria-label="Abrir ${esc(j.title)}">${icon('arrow', 18)}</a>
      <div class="who">${other ? avatar(other, 'sm') : `<span class="avatar sm club">${emblem(20)}</span>`}<span><b>${esc(other?.name || 'Sin asignar')}</b><small>${mine ? 'Lo publicaste tú' : 'Te apuntaste'}</small></span></div>
      <h3><a href="#trabajo-${j.id}">${icon(j.kind === 'personal' ? 'users' : 'briefcase', 20)}${esc(j.title)}</a></h3>
      <p class="dl">${icon('calendar', 14)}${esc(j.start || ago(j.date))} · ${place(j)}</p>
      <span class="lbl">Estado</span>
      <div class="jfoot"><span class="stp ${st[0]}"><i></i>${st[1]}</span>
        <span class="jb">${other && other.id !== u.id ? `<a class="rb" href="#chat-${other.id}" data-act="message" data-id="${other.id}" aria-label="Escribir a ${esc(other.name)}">${icon('chat', 17)}</a>` : ''}${act}</span></div>
    </article>`;
}

export function panel() {
  const u = me();
  const r = rating(u.id);
  const lvl = level(u);
  const comp = completeness(u);
  const mineJobs = state.jobs.filter((j) => j.by === u.id).sort((a, b) => b.date.localeCompare(a.date));
  const applied = state.jobs.filter((j) => j.applicants.some((a) => a.by === u.id) && j.by !== u.id);
  const toRate = mineJobs.filter((j) => j.status === 'asignado' || (j.status === 'terminado' && !j.rated));
  const openJobs = state.jobs.filter((j) => j.status === 'abierto' && j.by !== u.id).length;
  const reqs = openReqs().length;
  const posts = [...state.posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2);
  const ts = myThreads().slice(0, 3);
  const unread = myThreads().filter((t) => t.unread).length;
  const socios = state.companies.filter((c) => c.id !== u.id)
    .sort((a, b) => (rating(b.id).avg || 0) - (rating(a.id).avg || 0)).slice(0, 12);
  const gremiosTop = [...new Set(socios.flatMap((c) => c.gremios))].slice(0, 3);
  const jobs = [...mineJobs, ...applied].sort((a, b) => (a.status === 'asignado' ? -1 : 0) - (b.status === 'asignado' ? -1 : 0) || b.date.localeCompare(a.date));
  const nombre = (u.name || '').split(/\s+/).slice(0, 2).join(' ');
  const rs = reviewsOf(u.id).slice(0, 2);
  const reus = G.proximos().filter((e) => e.para !== 'yo').length;
  const miosPosts = state.posts.filter((p) => p.by === u.id).length;
  const enReu = state.events.some((e) => e.van.includes(u.id) && e.para !== 'yo');
  const nuevo = comp.todo.length >= 4 || !miosPosts || !enReu ? !mineJobs.length && !applied.length : false;

  return `<section class="page studio">
    <div class="wrap">
      ${R() && u.estado === 'pendiente' ? `<p class="alert soft">${icon('clock', 18)}<span><b>Tu alta está en revisión.</b> Ya puedes usar la plataforma; tu ficha saldrá en el directorio público cuando el equipo la apruebe. Mientras, <a class="textlink" href="#mi-ficha">complétala con fotos</a>: se aprueba antes.</span></p>` : ''}
      <header class="st-head">
        <h1 class="st-title"><span class="hi">Hola,</span> <span class="nmh">${esc(nombre)}</span></h1>
        <ul class="st-stats">
          <li><a href="#reuniones">${reel(reus, 'reus')}<span><b>Reuniones</b>en camino</span></a></li>
          <li><a href="#trabajos">${reel(openJobs, 'jobs')}<span><b>Trabajos</b>que puedes coger</span></a></li>
          <li><a href="#clientes">${lvl < 1 ? `<span class="reel lock">${icon('lock', 26)}</span>` : reel(reqs, 'reqs')}<span><b>Clientes</b>${lvl < 1 ? 'con Premium' : 'piden presupuesto'}</span></a></li>
        </ul>
      </header>

      ${toRate.length ? `<p class="alert soft">${icon('star', 18)}Tienes ${toRate.length} ${toRate.length === 1 ? 'obra pendiente' : 'obras pendientes'} de cerrar y valorar. Tus estrellas ayudan al resto de socios.</p>` : ''}
      ${nuevo ? primeros(u, comp, miosPosts) : ''}

      ${G.agendaBar()}

      <div class="st-grid">
        <div class="st-main">
          <div class="st-duo">
            ${G.reunionesCard()}
            <section class="st-com" aria-labelledby="st-com">
              <header><h2 id="st-com">Comunidad</h2><a class="rb" href="#comunidad" aria-label="Ver la comunidad">${icon('arrow', 16)}</a></header>
              ${posts.length ? `<ul>${posts.map((p) => { const a = author(p.by); return `<li><a href="#comunidad">${authorAvatar(a, 'xs')}<span><b>${esc(a.name)} <small>${ago(p.date)}</small></b><p>${esc(p.text.slice(0, 130))}</p>${p.comments.length ? `<small>${p.comments.length} ${p.comments.length === 1 ? 'respuesta' : 'respuestas'}</small>` : ''}</span></a></li>`; }).join('')}</ul>` : '<p>Aún no ha escrito nadie. Preséntate: quién eres, qué haces y por dónde trabajas.</p>'}
              <a class="btn line sm block" href="#comunidad"><span>Escribir a todos</span><i class="chip">${icon('edit', 14)}</i></a>
            </section>
          </div>

          <section class="st-sec" aria-labelledby="st-trab">
            <header class="st-h">
              <h2 id="st-trab">Mis trabajos</h2><a class="cnt" href="#trabajos">Ver todos los del club</a>
              ${jobs.length > 1 ? `<div class="st-tools">
                <div class="chips" role="group" aria-label="Filtrar por estado">
                  <button type="button" class="chipf on" data-st-s="">Todos</button>
                  <button type="button" class="chipf" data-st-s="abierto">Abiertos</button>
                  <button type="button" class="chipf" data-st-s="asignado">En obra</button>
                  <button type="button" class="chipf" data-st-s="terminado">Terminados</button>
                </div>
              </div>` : ''}
            </header>
            ${jobs.length ? `<div class="nrow" data-row="jobs">${jobs.map((j) => notchJob(j, u)).join('')}</div>` : `<div class="st-vacio"><i>${icon('briefcase', 24)}</i><div><b>Aún no tienes trabajos</b><p>¿Te sobra una obra? Pásala a otro socio. ¿Te falta? Mira las que hay.</p></div><div class="row">${linkBtn('Pasar una obra', '#publicar', 'sm')}<a class="btn line sm" href="#trabajos"><span>Ver obras</span></a></div></div>`}
          </section>

          <section class="st-sec" aria-labelledby="st-socios">
            <header class="st-h">
              <h2 id="st-socios">Socios</h2><a class="cnt" href="#socios">Ver los ${state.companies.length}</a>
              ${socios.length > 4 ? `<div class="st-tools">
                <div class="chips" role="group" aria-label="Filtrar por oficio">
                  <button type="button" class="chipf on" data-st-g="">Todos</button>
                  ${gremiosTop.map((g) => `<button type="button" class="chipf" data-st-g="${g}">${esc(gremio(g).name)}</button>`).join('')}
                </div>
              </div>` : ''}
            </header>
            ${socios.length ? `<div class="nrow" data-row="socios">${socios.map(notchSocio).join('')}</div>` : `<div class="st-vacio"><i>${icon('users', 24)}</i><div><b>Eres de los primeros</b><p>Los socios nuevos aparecen aquí en cuanto el club los aprueba.</p></div></div>`}
          </section>
        </div>

        <aside class="st-side">
          <a class="st-photo ${lvl < 1 ? 'locked' : ''}" href="${lvl < 1 ? '#planes' : '#clientes'}">
            <img src="img/web/slide-cocina.webp" alt="" loading="lazy">
            <span class="live"><i></i>${lvl < 1 ? 'Premium' : `${reqs} ${reqs === 1 ? 'abierta' : 'abiertas'}`}</span>
            <span class="ph-txt"><b>Piden presupuesto</b><small>${lvl < 1 ? 'Clientes que buscan constructor en Mallorca y nos lo cuentan en la web.' : lvl === 1 ? 'Como mucho tres empresas por cliente.' : 'Como VIP los ves 48 horas antes que nadie.'}</small></span>
            <span class="ph-go">${lvl < 1 ? 'Ver planes' : 'Ver clientes'}${icon('arrow', 15)}</span>
          </a>
          ${publicidad(true)}
          <section class="st-dark" aria-labelledby="st-act">
            <header><h2 id="st-act">Mensajes</h2>${unread ? `<em class="dot">${unread}</em>` : ''}<a class="rb ghost" href="#mensajes" aria-label="Abrir mensajes">${icon('arrow', 16)}</a></header>
            <div class="dk">
              ${ts.length ? `<ul class="dk-list">${ts.map((t) => { const o = company(t.other); return `<li><a href="#chat-${t.other}">${avatar(o, 'xs')}<span><b>${esc(o?.name || 'Socio')}</b><small>${t.last ? (t.last.from === u.id ? 'Tú: ' : '') + esc(t.last.text) : 'Sin mensajes'}</small></span>${t.unread ? '<i class="new"></i>' : ''}</a></li>`; }).join('')}</ul>` : '<p class="dk-empty">Todavía no has hablado con nadie. Entra en la ficha de un socio y escríbele.</p>'}
            </div>
            <div class="dk ficha-dk">
              <p class="dk-h">Mi ficha <b>${r.n ? `${r.avg.toFixed(1).replace('.', ',')} de 5 · ${r.n} ${r.n === 1 ? 'opinión' : 'opiniones'}` : ''}</b></p>
              <p class="dk-p">${comp.todo.length ? `<b>${comp.todo.length === 1 ? 'Te falta 1 cosa' : `Te faltan ${comp.todo.length} cosas`}:</b> ${esc(comp.todo.slice(0, 2).join(' y ').toLowerCase())}${comp.todo.length > 2 ? '…' : '.'}` : '<b>Completa.</b> Así te ven clientes y socios.'}</p>
              <div class="dk-row"><a href="#mi-ficha">${comp.todo.length ? 'Completarla' : 'Editarla'}</a><a href="#socio-${u.id}">Ver cómo queda</a></div>
            </div>
            ${rs.length ? `<div class="dk"><p class="dk-h">Lo que dicen de ti</p><ul class="dk-rev">${rs.map((x) => `<li>${stars(x.stars)}<p>${esc(x.text)}</p><small>${esc(company(x.from)?.name || '')}</small></li>`).join('')}</ul></div>` : ''}
          </section>
          ${R() ? '' : '<div class="row center muted-actions"><button type="button" class="textlink out" data-act="reset">Reiniciar la demo</button></div>'}
        </aside>
      </div>
    </div>
  </section>`;
}

/** Primeros pasos de quien acaba de entrar. Desaparece cuando los ha hecho. */
function primeros(u, comp, posts) {
  const pasos = [
    [comp.todo.length < 4, 'Completa tu ficha', 'Con fotos y teléfono. Es lo que verán clientes y socios.', '#mi-ficha', ''],
    [posts > 0, 'Preséntate', 'Di en la comunidad quién eres y qué haces.', '#comunidad', ''],
    [state.events.some((e) => e.van.includes(u.id) && e.para !== 'yo'), 'Conoce a alguien', 'Apúntate a una reunión, o convoca tú un café.', '#reuniones', ''],
  ];
  const hechos = pasos.filter(([ok]) => ok).length;
  return `<section class="st-pasos" aria-labelledby="st-pasos"><header><h2 id="st-pasos">Empieza por aquí</h2><span>${hechos} de 3 hechos</span></header>
    <ol>${pasos.map(([ok, t, p, h], i) => `<li class="${ok ? 'ok' : ''}"><a href="${h}"><i>${ok ? icon('check', 18) : i + 1}</i><span><b>${t}</b><small>${p}</small></span></a></li>`).join('')}</ol></section>`;
}

/** Clientes que llegarán por anuncios: aún no está abierto, así que se dice y no se enseñan datos. */
function publicidad(corta) {
  const aviso = R()
    ? `<button class="btn sm" type="button" data-act="pedir-plan" data-plan="vip"><span>Avísame cuando abra</span><i class="chip">${icon('bell', 14)}</i></button>`
    : `<button class="btn sm" type="button" data-act="avisar-pub"><span>Avísame cuando abra</span><i class="chip">${icon('bell', 14)}</i></button>`;
  if (corta) return `<section class="pub" aria-labelledby="pub-h"><p class="pub-t"><span>Próximamente</span><span class="v">${icon('crown', 12)}VIP</span></p>
      <h2 id="pub-h">Clientes por publicidad</h2><p>Haremos anuncios para encontrar gente que quiere hacer obra. Sus datos te llegarán aquí.</p>${aviso}</section>`;
  return `<section class="pub ancha" aria-labelledby="pub-h"><div><p class="pub-t"><span>Próximamente</span><span class="v">${icon('crown', 12)}VIP</span></p>
      <h2 id="pub-h">Clientes que te llegan por publicidad</h2><p>Hoy los clientes llegan por la web del club. Dentro de poco, también por anuncios. Será para los socios VIP.</p>${aviso}</div>
      <ol><li><b>Hacemos el anuncio</b><small>Para gente de Mallorca que quiere hacer obra.</small></li>
        <li><b>El cliente deja sus datos</b><small>Qué obra quiere, dónde y su teléfono.</small></li>
        <li><b>Te llega a ti</b><small>Lo ves en esta pantalla y le llamas.</small></li></ol></section>`;
}

/* =========================================================
   Mensajes
   ========================================================= */
export function chatBody(otherId) {
  const u = me();
  const t = threadWith(otherId);
  const o = company(otherId);
  if (!o) return '';
  const msgs = t?.msgs.length
    ? t.msgs.map((m) => `<li class="${m.from === u.id ? 'mine' : 'theirs'}"><p>${esc(m.text)}</p><small>${ago(m.date)}</small></li>`).join('')
    : `<li class="start">Empieza la conversación con ${esc(o.name)}.</li>`;
  return `<header><a class="backlink only-m" href="#mensajes">${icon('back', 16)}</a><a class="who" href="#socio-${o.id}">${avatar(o, 'sm')}<span><b>${esc(o.name)}</b>${ratingLine(o.id)}</span></a></header>
    <ul class="msgs" id="msgs">${msgs}</ul>
    <form data-form="msg" data-id="${o.id}" novalidate>
      <label class="sr" for="m-text">Mensaje</label>
      <input id="m-text" name="text" type="text" placeholder="Escribe un mensaje" autocomplete="off" required>
      <button class="send" type="submit" aria-label="Enviar">${icon('send', 18)}</button>
    </form>`;
}

export function mensajes(activeId) {
  const u = me();
  const ts = myThreads();
  const active = activeId || null;
  const list = ts.length
    ? ts.map((t) => {
        const o = company(t.other);
        return `<li><a href="#chat-${t.other}" ${active === t.other ? 'aria-current="true"' : ''}>${avatar(o, 'sm')}<span><b>${esc(o?.name || '')}</b><small>${t.last ? (t.last.from === u.id ? 'Tú: ' : '') + esc(t.last.text) : 'Sin mensajes'}</small></span>${t.unread ? '<i class="new"></i>' : ''}</a></li>`;
      }).join('')
    : `<li class="none">Todavía no tienes conversaciones. Escribe a un socio desde su ficha.</li>`;
  return `<section class="page chatpage ${active ? 'has-active' : ''}">
    <div class="wrap">
      <header class="page-h"><div><p class="kicker">Mensajes</p><h1>Conversaciones</h1></div></header>
      <div class="chat neo">
        <ul class="threads">${list}</ul>
        <div class="thread" id="thread">${active ? chatBody(active) : `<div class="choose">${icon('chat', 30)}<p>Elige una conversación</p></div>`}</div>
      </div>
    </div>
  </section>`;
}

/* =========================================================
   Alta
   ========================================================= */
export function alta() {
  return `<section class="page alta">
    <div class="wrap alta-grid">
      <div class="why">
        <div class="glow" aria-hidden="true"><i></i><i></i></div>
        ${seal('md')}
        <p class="kicker">De momento, la entrada es gratuita</p>
        <h1>Firma el decálogo y <em>entra al club</em></h1>
        <p class="lead">Te das de alta aquí y pasas directamente a tu plataforma: tu ficha, los socios, los trabajos y la comunidad.</p>
        <ul class="pill-list">
          ${VALORES.map((v, i) => `<li><i class="nro">0${i + 1}</i><div><b>${v.name}</b><span>${v.text}</span></div></li>`).join('')}
        </ul>
      </div>
      <form class="neo block form" data-form="alta" novalidate>
        <h2>Crea tu ficha</h2>
        <div class="f"><label for="al-name">Nombre de tu empresa o tu nombre</label><input id="al-name" name="name" type="text" maxlength="50" placeholder="Reformas García" autocomplete="organization" required></div>
        <fieldset class="segf small">
          <legend>¿Qué eres?</legend>
          <label for="al-type-emp"><input type="radio" id="al-type-emp" name="type" value="empresa" checked><span><b>Empresa</b></span></label>
          <label for="al-type-aut"><input type="radio" id="al-type-aut" name="type" value="autonomo"><span><b>Autónomo</b></span></label>
        </fieldset>
        <div class="f2">
          <div class="f"><label for="al-gremio">Tu oficio principal</label><select id="al-gremio" name="gremio" required>${opt(GREMIOS, '', 'Elige un oficio')}</select></div>
          <div class="f"><label for="al-zona">Municipio</label><select id="al-zona" name="zona" required>${opt(ZONAS, '', 'Elige municipio')}</select></div>
        </div>
        <div class="f"><label for="al-email">Correo de contacto</label><input id="al-email" name="email" type="email" maxlength="80" placeholder="hola@tuempresa.es" autocomplete="email" required></div>
        <fieldset class="sign">
          <legend>${icon('shield', 17)}Tu firma del decálogo</legend>
          <div class="f"><label for="al-signer">Nombre y apellidos de quien firma</label><input id="al-signer" name="signer" type="text" maxlength="60" placeholder="Marta García Pons" autocomplete="name" required></div>
          <label class="check" for="al-ok"><input id="al-ok" name="ok" type="checkbox" required><i>${icon('check', 14)}</i><span>Firmo el <a class="textlink" href="#decalogo">Decálogo del Constructor</a> y me comprometo con la <b>honestidad</b>, el <b>buen hacer</b> y la <b>transparencia</b>.</span></label>
        </fieldset>
        <p class="err" id="al-err" role="alert" hidden></p>
        <div class="actions">${btn('Firmar y entrar gratis', 'type="submit"', 'lg block')}</div>
        <p class="or"><span>o</span></p>
        <button class="btn line block" type="button" data-act="demo-login"><span>Entrar con una cuenta de ejemplo</span></button>
        <p class="hint center">Demo: tu ficha se guarda solo en este navegador.</p>
      </form>
    </div>
  </section>`;
}

/* =========================================================
   Editar mi ficha
   ========================================================= */
export function miFicha() {
  const u = me();
  const gchecks = GREMIOS.map((g) => `<label class="pick" for="mf-g-${g.id}"><input type="checkbox" id="mf-g-${g.id}" name="gremios" value="${g.id}" ${u.gremios.includes(g.id) ? 'checked' : ''}><span>${icon(g.icon, 15)}${g.name}</span></label>`).join('');
  const schecks = SISTEMAS.map((x) => `<label class="pick" for="mf-s-${x.id}"><input type="checkbox" id="mf-s-${x.id}" name="sistemas" value="${x.id}" ${(u.sistemas || []).includes(x.id) ? 'checked' : ''}><span>${x.name}</span></label>`).join('');
  return `<section class="page narrow">
    <div class="wrap">
      <a class="backlink" href="#panel">${icon('back', 16)}Inicio</a>
      <header class="page-h"><div><p class="kicker">Mi ficha</p><h1>Así te ven los socios</h1><p class="sub">Una ficha con fotos y servicios claros recibe más trabajo.</p></div>
        <a class="btn line" href="#socio-${u.id}"><span>Ver mi ficha</span></a></header>

      <div class="neo block photos">
        <h2>Fotos</h2>
        <div class="ph-top">
          <div class="ph-cover">${cover(u, 'wide')}<label class="up" for="mf-cover">${icon('camera', 16)}Cambiar portada<input id="mf-cover" type="file" accept="image/*" data-upload="cover"></label></div>
          <div class="ph-logo">${avatar(u, 'xl')}<label class="up" for="mf-logo">${icon('camera', 16)}Logo<input id="mf-logo" type="file" accept="image/*" data-upload="logo"></label></div>
        </div>
        <h3>Tus obras <small>hasta 6 fotos</small></h3>
        <div class="ph-grid">
          ${u.gallery.map((g, i) => `<div class="ph"><img src="${g}" alt="Foto ${i + 1} de tus obras"><button type="button" data-act="del-photo" data-i="${i}" aria-label="Quitar foto ${i + 1}">${icon('x', 14)}</button></div>`).join('')}
          ${u.gallery.length < 6 ? `<label class="ph add" for="mf-gal">${icon('plus', 22)}<span>Añadir foto</span><input id="mf-gal" type="file" accept="image/*" multiple data-upload="gallery"></label>` : ''}
        </div>
      </div>

      <form class="neo block form" data-form="ficha" novalidate>
        <h2>Datos</h2>
        <div class="f"><label for="mf-name">Nombre</label><input id="mf-name" name="name" type="text" maxlength="50" value="${esc(u.name)}" required></div>
        <div class="f"><label for="mf-about">Qué haces</label><textarea id="mf-about" name="about" rows="4" maxlength="600" placeholder="A qué te dedicas, dónde trabajas y qué te diferencia.">${esc(u.about)}</textarea></div>
        <div class="f"><label for="mf-services">Servicios <small>uno por línea</small></label><textarea id="mf-services" name="services" rows="4" placeholder="Baños y cocinas&#10;Alicatados">${esc(u.services.join('\n'))}</textarea></div>
        <fieldset class="picks"><legend>Oficios</legend>${gchecks}</fieldset>
        <fieldset class="picks"><legend>Sistemas constructivos <small>con los que tienes experiencia</small></legend>${schecks}</fieldset>
        <div class="f"><label for="mf-zona">Municipio</label><select id="mf-zona" name="zona" required>${opt(ZONAS, u.zona)}</select></div>
        <div class="f2">
          <div class="f"><label for="mf-size">Equipo</label><select id="mf-size" name="size">${opt(SIZES, u.size)}</select></div>
          <div class="f"><label for="mf-years">Años en el sector</label><input id="mf-years" name="years" type="number" min="0" max="80" inputmode="numeric" value="${esc(u.years)}"></div>
        </div>
        <div class="f2">
          <div class="f"><label for="mf-web">Página web</label><input id="mf-web" name="web" type="text" maxlength="80" value="${esc(u.web)}" placeholder="tuempresa.es"></div>
          <div class="f"><label for="mf-phone">Teléfono</label><input id="mf-phone" name="phone" type="tel" maxlength="20" value="${esc(u.phone)}" placeholder="600 000 000"></div>
        </div>
        <div class="f2">
          <div class="f"><label for="mf-status">Tu disponibilidad, en pocas palabras</label><input id="mf-status" name="status" type="text" maxlength="30" value="${esc(u.status)}" placeholder="Disponible en febrero"></div>
          <label class="switch tall" for="mf-avail"><input id="mf-avail" name="available" type="checkbox" ${u.available ? 'checked' : ''}><i></i>Tengo hueco para coger trabajo</label>
        </div>
        <p class="err" id="mf-err" role="alert" hidden></p>
        <div class="actions">${btn('Guardar ficha', 'type="submit"', 'lg')}</div>
      </form>
    </div>
  </section>`;
}

/* =========================================================
   Ventanas
   ========================================================= */
export function rateModal(j) {
  const c = company(j.assignedTo);
  return `<form data-form="rate" data-job="${j.id}" class="ratef" novalidate>
      <div class="who solo">${avatar(c, 'md')}<span><small>${esc(j.title)}</small><b>¿Cómo ha trabajado ${esc(c.name)}?</b></span></div>
      <fieldset class="starpick"><legend class="sr">Estrellas</legend>
        ${[5, 4, 3, 2, 1].map((n) => `<input type="radio" id="rt-${n}" name="stars" value="${n}" ${n === 5 ? 'checked' : ''}><label for="rt-${n}" title="${n} ${n === 1 ? 'estrella' : 'estrellas'}"><span class="sr">${n} ${n === 1 ? 'estrella' : 'estrellas'}</span>★</label>`).join('')}
      </fieldset>
      <label for="rt-text">Cuéntalo en una frase</label>
      <textarea id="rt-text" name="text" rows="3" placeholder="¿Fue transparente, dijo la verdad, trabajó bien?" required></textarea>
      <p class="err" id="rt-err" role="alert" hidden></p>
      ${btn('Publicar valoración', 'type="submit"', 'block')}
    </form>`;
}

export function zoomModal(c, i) {
  return `<img class="zoomed" src="${c.gallery[i]}" alt="Obra de ${esc(c.name)}">`;
}

function notFound(title, href, label) {
  return `<section class="page"><div class="wrap"><div class="empty neo">${icon('search', 28)}<h3>${title}</h3>${linkBtn(label, href)}</div></div></section>`;
}

/* =========================================================
   Comunidad
   ========================================================= */
const author = (id) => (id === 'club' ? { id: 'club', name: 'El Club del Constructor', club: true } : company(id) || { id, name: 'Socio del club' });
const authorAvatar = (a, cls = 'sm') => (a.club ? `<span class="avatar ${cls} club">${emblem(24)}</span>` : avatar(a, cls));
const cat = (id) => CATS.find((c) => c.id === id) || CATS[0];

export function postCard(p) {
  const u = me();
  const a = author(p.by);
  const c = cat(p.cat);
  const liked = p.likes.includes(u.id);
  const name = a.club ? `<b>${a.name}</b>` : `<a href="#socio-${a.id}"><b>${esc(a.name)}</b></a>`;
  return `<article class="post neo" id="post-${p.id}">
      <header>${authorAvatar(a, 'md')}<div>${name}<small>${a.club ? 'Equipo del club' : esc(a.zona || '')} · ${ago(p.date)}</small></div><span class="tag">${icon(c.icon, 14)}${c.name}</span></header>
      <p class="about">${esc(p.text)}</p>
      ${p.photo ? `<img class="p-photo" src="${p.photo}" alt="Foto de la publicación de ${esc(a.name)}" loading="lazy">` : ''}
      <footer>
        <button type="button" class="like" data-act="like" data-id="${p.id}" aria-pressed="${liked}">${icon('thumb', 17)}<span>Buen trabajo</span><b>${p.likes.length}</b></button>
        <span class="cc">${icon('chat', 16)}${p.comments.length} ${p.comments.length === 1 ? 'respuesta' : 'respuestas'}</span>
      </footer>
      ${p.comments.length ? `<ul class="comments">${p.comments.map((m) => { const ma = author(m.by); return `<li>${authorAvatar(ma, 'xs')}<div><b>${esc(ma.name)}</b><small>${ago(m.date)}</small><p>${esc(m.text)}</p></div></li>`; }).join('')}</ul>` : ''}
      <form class="reply" data-form="comment" data-id="${p.id}" novalidate>
        <label class="sr" for="cm-${p.id}">Responder a ${esc(a.name)}</label>
        <input id="cm-${p.id}" name="text" type="text" maxlength="400" placeholder="Responder…" autocomplete="off" required>
        <button class="send sm" type="submit" aria-label="Enviar respuesta">${icon('send', 16)}</button>
      </form>
    </article>`;
}

export function feed(f) {
  const list = state.posts.filter((p) => !f.cat || p.cat === f.cat).sort((a, b) => b.date.localeCompare(a.date));
  if (!list.length) return `<div class="empty neo">${icon('chat', 28)}<h3>Nadie ha publicado aquí todavía</h3><p>Estrena tú la categoría.</p></div>`;
  return list.map(postCard).join('');
}

export function comunidad(f, photo) {
  const u = me();
  const chips = [{ id: '', name: 'Todo', icon: 'grid' }, ...CATS]
    .map((c) => `<button type="button" data-act="post-cat" data-cat="${c.id}" aria-pressed="${f.cat === c.id}">${icon(c.icon, 15)}${c.name}</button>`).join('');
  const norms = [4, 5, 8].map((i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><span>${DECALOGO[i][0]}</span></li>`).join('');
  return `<section class="page">
    <div class="wrap">
      <header class="page-h"><div><h1>El foro del club</h1><p class="sub">Enseña una obra terminada, pregunta una duda del oficio, avisa de un hueco en tu agenda o junta un pedido con otros socios.</p></div></header>
      <div class="feed-grid">
        <div class="feed-main">
          <form class="neo block composer" data-form="post" novalidate>
            <div class="c-top">${avatar(u, 'md')}
              <div class="f"><label class="sr" for="co-text">Escribe a la comunidad</label><textarea id="co-text" name="text" rows="3" maxlength="900" placeholder="¿Qué quieres compartir con los socios?" required></textarea></div></div>
            ${photo ? `<div class="c-photo"><img src="${photo}" alt="Foto que vas a publicar"><button type="button" data-act="drop-post-photo" aria-label="Quitar la foto">${icon('x', 14)}</button></div>` : ''}
            <p class="err" id="co-err" role="alert" hidden></p>
            <div class="c-bar">
              <label class="sr" for="co-cat">Categoría</label>
              <select id="co-cat" name="cat">${opt(CATS.filter((c) => c.id !== 'avisos'), 'obras')}</select>
              <label class="up" for="co-photo">${icon('image', 16)}Foto<input id="co-photo" type="file" accept="image/*" data-upload="post"></label>
              ${btn('Publicar', 'type="submit"', 'sm')}
            </div>
          </form>
          <div class="catbar" role="group" aria-label="Categorías">${chips}</div>
          <div id="results" class="feed">${feed(f)}</div>
        </div>
        <aside class="feed-side">
          <div class="neo block norms">
            <h2>${icon('shield', 19)}Aquí se viene a sumar</h2>
            <ol>${norms}</ol>
            <a class="btn line sm" href="#decalogo"><span>Ver el decálogo</span></a>
          </div>
          <div class="neo block">
            <h2>De qué se habla</h2>
            <ul class="catcount">${CATS.map((c) => `<li>${icon(c.icon, 16)}<span>${c.name}</span><b>${state.posts.filter((p) => p.cat === c.id).length}</b></li>`).join('')}</ul>
          </div>
        </aside>
      </div>
    </div>
  </section>`;
}

/* =========================================================
   Solicitudes de clientes
   ========================================================= */
function reqCard(r) {
  const u = me();
  const lvl = level(u);
  const g = gremio(r.gremio);
  const mine = r.takers.includes(u.id);
  const full = r.takers.length >= MAX_TAKERS;
  const left = earlyLeft(r);
  const early = left > 0;
  const locked = lvl < 1 || (early && lvl < 2);
  const slots = `<span class="slots" aria-label="${r.takers.length} de ${MAX_TAKERS} empresas">${[0, 1, 2].map((i) => `<i class="${i < r.takers.length ? 'on' : ''}"></i>`).join('')}<span>${r.takers.length} de ${MAX_TAKERS} empresas</span></span>`;
  let cta;
  if (lvl < 1) cta = `<a class="btn sm" href="#planes"><span>Abrir con Premium</span><i class="chip">${icon('lock', 14)}</i></a>`;
  else if (early && lvl < 2) cta = `<span class="hint">${icon('clock', 15)} Para Premium en ${left} h</span>`;
  else if (mine) cta = `<span class="hint ok">${icon('check', 16)}La estás presupuestando</span>`;
  else if (full) cta = `<span class="st done">Completa</span>`;
  else cta = `<button class="btn sm" type="button" data-act="take-client" data-id="${r.id}"><span>Quiero presupuestarla</span><i class="chip">${icon('arrow', 14)}</i></button>`;
  return `<article class="creq neo ${locked ? 'locked' : ''} ${early ? 'early' : ''}">
      <div class="top"><span class="tag">${icon(g.icon, 14)}${esc(g.name)}</span>${early ? `<span class="badge vip">${icon('crown', 13)}VIP primero</span>` : ''}<span class="when">${esc(r.origin)} · ${ago(r.date)}</span></div>
      <h3>${esc(r.title)}</h3>
      <ul class="facts"><li>${icon('pin', 15)}${esc(r.zona)}</li><li>${icon('calendar', 15)}${esc(r.when)}</li><li>${icon('euro', 15)}${esc(r.budget)}</li></ul>
      <p class="about ${locked ? 'veil' : ''}" ${locked ? 'aria-hidden="true"' : ''}>${locked ? 'Los detalles de la obra y el contacto del cliente se abren con el plan que corresponde a esta solicitud.' : esc(r.desc)}</p>
      ${mine && r.contact ? `<div class="contacto-cli"><p class="kicker">Contacto del cliente</p><b>${esc(r.contact.name)}</b>
        <div class="row">${r.contact.email ? `<a class="btn line sm" href="mailto:${esc(r.contact.email)}"><span>${icon('mail', 15)}${esc(r.contact.email)}</span></a>` : ''}
        ${r.contact.phone ? `<a class="btn line sm" href="tel:${esc(r.contact.phone.replace(/\s/g, ''))}"><span>${icon('phone', 15)}${esc(r.contact.phone)}</span></a>` : ''}
        ${!r.contact.email && !r.contact.phone && r.contact.via ? `<span>${esc(r.contact.via)}</span>` : ''}</div></div>` : ''}
      <div class="foot">${slots}${cta}</div>
    </article>`;
}

export function clientes() {
  const u = me();
  const lvl = level(u);
  const list = [...state.clientReqs].sort((a, b) => b.date.localeCompare(a.date));
  const mine = list.filter((r) => r.takers.includes(u.id)).length;
  const gate = lvl < 1
    ? `<div class="gate">
        <div class="glow" aria-hidden="true"><i></i><i></i></div>
        <span class="ic">${icon('lock', 26)}</span>
        <div><h2>Las solicitudes de clientes son del plan <em>Premium</em></h2>
          <p>Son presupuestos que los clientes piden al club. Cada una se reparte como mucho entre tres empresas, así no compites contra veinte.</p></div>
        ${linkBtn('Ver planes', '#planes', 'lg')}
      </div>`
    : `<ul class="tiles three">
        <li class="neo"><span>Solicitudes abiertas</span><b>${openReqs().length}</b></li>
        <li class="neo"><span>Las que estoy presupuestando</span><b>${mine}</b></li>
        <li class="neo"><span>Comisión del club si firmas</span><b>Por anunciar</b><small>Solo si firmas la obra</small></li>
      </ul>`;
  return `<section class="page">
    <div class="wrap">
      <header class="page-h"><div><h1>Clientes que piden presupuesto</h1>
        <p class="sub">Presupuestos que llegan al club por la web. El equipo del club los revisa y los publica aquí.</p></div>
        ${planTag(lvl === 2 ? 'vip' : 'premium')}</header>
      ${gate}
      <div class="grid reqs">${list.map(reqCard).join('')}</div>
      <p class="note">${R() ? 'Los VIP las ven 48 horas antes que el resto. Como mucho, tres empresas por solicitud.' : 'Solicitudes de ejemplo. Los VIP las ven 48 horas antes que el resto.'}</p>
      ${publicidad(false)}
    </div>
  </section>`;
}

export function takeModal(r) {
  const lvl = level();
  const left = MAX_TAKERS - r.takers.length;
  return `<form data-form="take" data-id="${r.id}" class="ratef" novalidate>
      <div class="who solo"><span class="avatar md club">${emblem(30)}</span><span><small>${esc(r.zona)} · ${esc(r.budget)}</small><b>${esc(r.title)}</b></span></div>
      <ul class="terms">
        <li>${icon('users', 17)}<span>Como mucho <b>tres empresas</b> por solicitud. ${left === 1 ? 'Queda <b>1 plaza</b>.' : `Quedan <b>${left} plazas</b>.`}</span></li>
        <li>${icon('phone', 17)}<span>El club te pasa el <b>contacto del cliente</b> y tú le haces tu presupuesto.</span></li>
        <li>${icon('percent', 17)}<span>Comisión del club: <b>por anunciar</b>, y solo si firmas la obra.</span></li>
      </ul>
      ${btn('Confirmar: quiero presupuestarla', 'type="submit"', 'block')}
    </form>`;
}

/** Formulario que rellena un cliente desde la portada. */
export function clientModal(text = '') {
  return `<form data-form="client" class="form cform" novalidate>
      <header><p class="kicker">Para clientes</p><h2>Cuéntanos tu obra</h2><p class="hint">El club te presenta hasta tres empresas que han firmado el decálogo. Tú eliges.</p></header>
      <div class="f"><label for="cf-what">¿Qué quieres construir o reformar?</label><textarea id="cf-what" name="what" rows="3" maxlength="600" placeholder="Reforma integral de un piso de 90 m² en Palma…" required>${esc(text)}</textarea></div>
      <div class="f2">
        <div class="f"><label for="cf-gremio">Tipo de obra</label><select id="cf-gremio" name="gremio" required>${opt(GREMIOS, '', 'Elige una')}</select></div>
        <div class="f"><label for="cf-zona">Municipio</label><select id="cf-zona" name="zona" required>${opt(ZONAS, '', 'Elige municipio')}</select></div>
      </div>
      <div class="f2">
        <div class="f"><label for="cf-budget">Presupuesto aproximado</label><select id="cf-budget" name="budget">${opt(['Menos de 10.000 €', '10.000 – 30.000 €', '30.000 – 80.000 €', '80.000 – 200.000 €', 'Más de 200.000 €', 'Todavía no lo sé'], '30.000 – 80.000 €')}</select></div>
        <div class="f"><label for="cf-when">¿Para cuándo?</label><input id="cf-when" name="when" type="text" maxlength="30" placeholder="Primavera de 2027"></div>
      </div>
      <div class="f2">
        <div class="f"><label for="cf-name">Tu nombre</label><input id="cf-name" name="name" type="text" maxlength="50" autocomplete="name" required></div>
        <div class="f"><label for="cf-contact">Teléfono o correo</label><input id="cf-contact" name="contact" type="text" maxlength="80" autocomplete="off" required></div>
      </div>
      <p class="err" id="cf-err" role="alert" hidden></p>
      ${btn('Pedir mis presupuestos', 'type="submit"', 'lg block')}
      <p class="hint center">Demo: no se envía a nadie. La solicitud aparece dentro de la plataforma, en «Clientes».</p>
    </form>`;
}

export function clientDone(r) {
  return `<div class="cdone">
      <span class="ic">${icon('check', 28)}</span>
      <h2>Recibido. Gracias.</h2>
      <p>El equipo del club revisa tu solicitud y te presenta hasta <b>tres empresas</b> de ${esc(gremio(r.gremio).name.toLowerCase())} que trabajan en ${esc(r.zona)}.</p>
      <div class="row center"><button class="btn" type="button" data-act="close-modal"><span>Entendido</span></button>
      <button class="btn line" type="button" data-act="demo-login" data-go="clientes"><span>Ver cómo la recibe un socio</span></button></div>
    </div>`;
}
