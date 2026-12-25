// Pantallas. Cada función devuelve el HTML de una vista.
import { esperando } from './peticiones.js';
import { tiraPuntos, comoSumar, tarjetaRanking, chapa, haciaCliente } from './puntos.js';
import { encaje, paraMi } from './encaje.js';
import { tratoHtml } from './trato.js';
import { botonContrato, deTrabajo, deCliente } from './contrato.js';
import { GREMIOS, ZONAS, SISTEMAS, SIZES, PLANS, VALORES, DECALOGO, RAZONES, COMPARA, REPARTO, CATS, HERO_WORDS } from './data.js';
import { state, me, company, job, rating, reviewsOf, underReview, myThreads, threadWith, completeness, level, nivelPlan, MAX_TAKERS, modo, soyAlex, hablamos } from './store.js';
import { nube } from './nube.js';
import * as G from './agenda.js';

const R = () => modo.real;
const esStaff = () => ['admin', 'moderador'].includes(nube.rol);
import { tarjetaWeb } from './miweb.js';
import { camposOficio, camposZona, llega, llegaLejos, zonasDe, alcance } from './campos.js';
import { icon, esc, gremio, emblem, seal, brand, stars, ratingLine, avatar, cover, planBadge, trustBadges, ago } from './ui.js';

const opt = (list, sel, first) =>
  (first ? `<option value="">${first}</option>` : '') +
  list.map((x) => {
    const [v, t] = typeof x === 'string' ? [x, x] : [x.id, x.name];
    return `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`;
  }).join('');

const btn = (label, attrs = '', cls = '') =>
  `<button class="btn ${cls}" ${attrs}><span>${label}</span><i class="chip">${icon('arrow', 16)}</i></button>`;
export const linkBtn = (label, href, cls = '') =>
  `<a class="btn ${cls}" href="${href}"><span>${label}</span><i class="chip">${icon('arrow', 16)}</i></a>`;

export const place = (x) => esc(x.zona);
const sistema = (id) => SISTEMAS.find((s) => s.id === id)?.name || id;
export const planName = (id) => PLANS.find((p) => p.id === id)?.name || 'Gratis';
const fecha = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const pct = (n) => `${String(n).replace('.', ',')} %`;
const masClub = (j) => (j.club ? ` · club ${pct(j.club)}` : '');
const modeChip = (j) =>
  j.mode === 'comision'
    ? `<span class="mode com">${icon('percent', 14)}${j.commission === 0 ? 'Sin comisión' : `Comisión${j.commission ? ` ${pct(j.commission)}` : ''}`}${masClub(j)}</span>`
    : `<span class="mode soc">${icon('users', 14)}Socio estratégico${masClub(j)}</span>`;
const kindChip = (j) =>
  j.kind === 'paso'
    ? `<span class="kind paso">${icon('swap', 14)}Paso un trabajo</span>`
    : `<span class="kind pers">${icon('users', 14)}Busco personal</span>`;
const statusChip = (j) =>
  ({ abierto: '<span class="st open">Abierto</span>', asignado: '<span class="st busy">Asignado</span>', terminado: '<span class="st done">Terminado</span>' }[j.status]);
const planTag = (id) => (id === 'gratis' ? '<span class="ptag free">Gratis</span>' : `<span class="ptag ${id}">${['vip', 'total'].includes(id) ? icon('crown', 12) : ''}${planName(id)}</span>`);

/** Solicitudes de clientes que el socio puede ver ahora mismo con su plan. */
export const openReqs = () => state.clientReqs.filter((r) => r.takers.length < MAX_TAKERS);

/* =========================================================
   Navegación
   ========================================================= */
export function nav(route, shell) {
  const u = me();
  const is = (...names) => (names.includes(route.name) ? 'aria-current="page"' : '');
  if (shell === 'acceso') return `<div class="nav lxnav ac-nav"><a class="lx-logo" href="#inicio" aria-label="El Club del Constructor, inicio">${emblem(34)}<span>El Club del Constructor</span></a>
      ${R() && nube.user && route.name !== 'entrar' ? '<div class="right"><button class="lx-in" type="button" data-act="logout">Salir</button></div>' : ''}</div>`;
  if (shell === 'web') {
    const right = u
      ? `<a class="lx-btn amber sm" href="#panel"><span>Mi plataforma</span></a>`
      : R()
        ? nube.user
          ? `<a class="lx-btn amber sm" href="${nube.rol === 'pausado' ? '#mis-datos' : '#alta'}"><span>${nube.rol === 'pausado' ? 'Mi cuenta' : 'Terminar mi alta'}</span></a>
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
        <a class="cli" href="/reformas/">Pedir presupuesto</a>
        ${acceso}
      </nav>
      <div class="right">${right}
        <button class="menu-b" type="button" data-act="menu" aria-label="Abrir el menú" aria-expanded="false" aria-controls="nav-links">${icon('menu', 20)}</button>
      </div>
    </div>`;
  }

  return '';
}

/** Pie de la web. En la portada lleva delante la foto de los compañeros y la llamada a entrar. */
const footer = (grande = false) => {
  const u = me();
  const alta = u ? '#panel' : '#alta';
  return `<footer class="pie">
    ${grande ? `<section class="pie-foto" aria-labelledby="pie-h">
      <img src="img/web/club-juntos-3.webp" alt="Constructores del club, juntos en una obra de Mallorca" loading="lazy" width="1920" height="1078">
      <i class="pie-velo" aria-hidden="true"></i>
      <div class="pie-cta">
        <p class="eyebrow">Constructores de Mallorca</p>
        <h2 id="pie-h">Juntos somos<br><em>más fuertes.</em></h2>
        <p>Entrar es gratis. Creas tu cuenta, firmas las 10 normas del club y ya estás dentro.</p>
        <div class="ctas">
          <a class="lx-btn amber" href="${alta}"><span>${u ? 'Ir a mi plataforma' : 'Únete gratis'}</span><i>${icon('arrow', 16)}</i></a>
          <a class="lx-btn ghost" href="/reformas/"><span>Soy cliente: pedir presupuesto</span></a>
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
          <div><h3>Socios</h3><a href="/constructores/">Para constructores</a><a href="${alta}">${u ? 'Mi plataforma' : 'Únete gratis'}</a>${R() && !u ? '<a href="#entrar">Entrar</a>' : ''}</div>
          <div><h3>Clientes</h3><a href="/reformas/">Pedir presupuesto</a><a href="/reformas/banos/">Reformar un baño</a><a href="/reformas/cocinas/">Reformar una cocina</a><a href="/reformas/tejados/">Tejados y fachadas</a><a href="/reformas/piscinas/">Piscinas</a><a href="/guias/">Guías: precios y permisos</a></div>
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
        <p class="meta">${icon('pin', 14)}${place(c)}${llegaLejos(c) ? ` · Trabaja en ${esc(alcance(c))}` : ` · ${c.type === 'autonomo' ? 'Autónomo' : 'Empresa'}`}</p>
        ${ratingLine(c.id)}
        <div class="tags">${g}${more}</div>
        <div class="foot"><span class="avail ${c.available ? 'on' : 'off'}">${esc(c.status || (c.available ? 'Disponible' : 'Sin hueco'))}</span><span class="go">Ver ficha ${icon('arrow', 15)}</span></div>
      </div>
    </a>`;
}

export function jobCard(j) {
  const c = company(j.by);
  return `<a class="card job" href="#trabajo-${j.id}">
      <div class="top">${j.status === 'abierto' && j.by !== state.me && paraMi(me(), j) ? '<span class="kind tuyo">De lo tuyo</span>' : kindChip(j)}<span class="when">${j.status !== 'abierto' ? statusChip(j) : ago(j.date)}</span></div>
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
  { img: 'slide-tejado-2', t: ['Tejados', 'y fachadas'], h: 'Cubiertas', p: 'Retejados, impermeabilización y fachadas, con oficios que ya trabajan juntos.' },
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
    <h2 class="sr" id="cine-h">Para clientes: cuéntanos tu obra y te elegimos una empresa del club</h2>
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
          <img src="img/obra/${img}.webp" alt="" loading="lazy" width="720" height="960">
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
            <p class="fx">Elegimos la empresa para tu obra. Y si algo no va bien, nos llamas a nosotros.</p>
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
            <article class="ox-card amber"><span class="ox-n">03</span><div><h3>Te faltan clientes</h3><p>Próximamente, el club te los pasa ya filtrados. Y con ${conBasis('BASIS')}, la IA para constructores, te quitas también el papeleo.</p></div></article>
          </div>

          <h2 class="ox-h2 c">Entrar es gratis. <em>Son 3 pasos.</em></h2>
          <ol class="ox-steps">
            <li><i>1</i><h3>Crea tu cuenta</h3><p>Con tu correo y una contraseña.</p></li>
            <li><i>2</i><h3>Firma las 10 normas</h3><p>Trabajar bien, hablar claro y dar la cara.</p></li>
            <li><i>3</i><h3>Ya estás dentro</h3><p>Os pasáis obra y tienes tu web gratis, hecha al instante.</p></li>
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
        <video id="alex" src="video/alex.mp4?v=9" poster="video/alex.jpg?v=8" preload="metadata" playsinline controls></video>
      </div>
    </div>
  </section>` : ''}

  <div class="lx-planes">${plansSection(true)}</div>

  ${footer(true)}
  </div>
  </div>`;
}

// Cada mención a BASIS enlaza a su web, por si alguien quiere ir a verlo.
const conBasis = (s) => String(s).replace(/\bBASIS\b/g, '<a class="basis-link" href="https://iabasis.com" target="_blank" rel="noopener"><span class="sr">BASIS</span></a>');

/** Alex, solo donde aporta: en el VIP descansa mientras BASIS le quita el papeleo; en Empresa, los dos abrazados. */
const escena = (id) => (id === 'vip' ? '<img class="escena" src="img/web/escena-descanso.webp" width="1080" height="720" alt="Alex descansa en una tumbona mientras BASIS ordena una montaña de papeles" loading="lazy">' : '');

const CTA = { gratis: 'line', premium: 'negro', vip: 'dark', total: 'negro' };
function plansSection(onLanding) {
  const u = me();
  const cards = PLANS.map((p) => {
    const current = u && u.plan === p.id;
    let cta;
    if (current) cta = `<span class="current">${icon('check', 16)}Tu plan actual</span>`;
    else if (u && R()) cta = p.level > nivelPlan(u)
      ? `<button class="btn block ${CTA[p.id]}" type="button" data-act="pedir-plan" data-plan="${p.id}"><span>Avísame cuando abra</span><i class="chip">${icon('arrow', 15)}</i></button>`
      : `<span class="current muted">Incluido en tu plan</span>`;
    else if (u) cta = `<button class="btn block ${CTA[p.id]}" type="button" data-act="set-plan" data-plan="${p.id}"><span>Probar ${p.name} en la demo</span><i class="chip">${icon('arrow', 15)}</i></button>`;
    else cta = p.id === 'gratis' ? linkBtn('Entrar gratis', '#alta', 'block') : `<a class="btn block ${CTA[p.id]}" href="#alta"><span>Entrar gratis mientras llega</span><i class="chip">${icon('arrow', 15)}</i></a>`;
    return `<article class="plan ${p.id} ${p.id === 'gratis' ? 'neo' : ''}${p.pronto ? ' pronto' : ''}">
        ${p.id === 'vip' ? `<p class="pl-top">${icon('crown', 16)}La mejor opción</p>` : ''}
        ${escena(p.id)}${p.id === 'total' ? '<figure class="pl-f"><img src="img/web/alex-basis.webp" width="900" height="978" alt="El avatar de Alex Castells abrazado a BASIS, la IA para constructores" loading="lazy"></figure>' : ''}
        <header><p class="pl-n"><b>${p.name}${p.id === 'vip' ? icon('crown', 18) : ''}</b><span>${p.estado}</span></p><p class="pl-m">El mejor para <b>${p.mejor}</b></p><h3>${p.id === 'total' ? conBasis(p.lema) : p.lema}</h3>${p.sub ? `<p class="pl-s">${p.sub}</p>` : ''}</header>
        <div class="pl-b"><p>${conBasis(p.intro)}</p>
          <ul>${p.caja.map(([i, t, x]) => `<li><i>${typeof i === 'number' ? i : icon(i, 20)}</i><span><b>${t}</b>${x}</span></li>`).join('')}</ul></div>
        <div class="pl-l">${p.base ? `<p>${p.base}</p>` : ''}<ul>${p.perks.map(([t, x]) => `<li>${icon('check', 16)}<span><b>${t}</b> ${x}</span></li>`).join('')}</ul></div>
        ${cta}
      </article>`;
  }).join('');
  return `<section class="sec ${onLanding ? '' : 'first'}" id="planes-club">
    <div class="wrap">
      <header class="sec-h">
        <h2>Un cliente, una sola empresa. <mark>Sin subastas.</mark></h2>
        <p class="lead">El club te busca clientes y tú haces la obra. Hoy entras gratis. Los demás planes llegan pronto, y te avisamos cuando abran.</p>
      </header>
      <div class="plans">${cards}</div>
      <p class="note">Premium, VIP y Empresa se pagan cada mes, como el móvil. Todavía no tienen precio.${u && !R() ? ' En esta demo cambias de plan con un clic y sin pagar, para ver qué abre cada uno.' : ''}</p>
    </div>
  </section>`;
}

/** Cómo se reparte un cliente, y cómo se gana uno quien no paga. */
const reparto = () => `<section class="sec tight" id="reparto">
    <div class="wrap">
      <header class="sec-h"><h2>Así se reparte <mark>un cliente</mark></h2></header>
      <ol class="rep">${REPARTO.map(([i, t, x, p], n) => `<li class="${p || (n === REPARTO.length - 1 ? 'fin' : '')}"><i>${icon(i, 22)}</i><b>${t}</b><span>${x}</span></li>`).join('')}</ol>
      <div class="gana neo"><div><h3>¿Estás en Gratis? <mark>Gánate un cliente.</mark></h3><p>Ayudar en el club da trofeos. Con 100 te apuntas a los clientes del club, sin pagar, hasta que te toque uno. Con Premium, son todos los que te toquen.</p></div>${comoSumar()}</div>
    </div>
  </section>`;

export function planes() {
  const cell = (ok, plan) => (ok ? `<td class="yes">${icon('check', 17)}<em aria-hidden="true">${plan}</em><span class="sr">Incluido</span></td>` : `<td class="no">${icon('lock', 15)}<em aria-hidden="true">${plan}</em><span class="sr">No incluido</span></td>`);
  const rows = COMPARA.map(([t, l, nota]) => `<tr><th scope="row"><span>${t}${nota ? `<small>Con ${conBasis(nota)}</small>` : ''}</span></th>${cell(l < 1, 'Gratis')}${cell(l < 2, 'Premium')}${cell(l < 3, 'VIP')}${cell(true, 'Empresa')}</tr>`).join('');
  return `${plansSection(false)}
  ${reparto()}
  <section class="sec tight">
    <div class="wrap">
      <header class="sec-h"><h2>Qué entra en <mark>cada plan</mark></h2></header>
      <div class="neo matrix-box"><table class="matrix">
        <thead><tr><th scope="col">Lo que tienes</th><th scope="col">${planTag('gratis')}</th><th scope="col">${planTag('premium')}</th><th scope="col">${planTag('vip')}</th><th scope="col">${planTag('total')}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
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
    if (f.zona && !llega(c, f.zona)) return false;
    if (f.sistema && !(c.sistemas || []).includes(f.sistema)) return false;
    if (f.tipo && c.type !== f.tipo) return false;
    if (f.avail && !c.available) return false;
    if (q) {
      const hay = [c.name, ...zonasDe(c), c.about, ...(c.sistemas || []).map(sistema), ...c.services, ...c.gremios.map((g) => gremio(g).name)].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const w = { total: 2, vip: 2, premium: 1, gratis: 0 };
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
    : `${u?.club ? '' : btn('Pasarle un trabajo', `type="button" data-act="invite" data-id="${c.id}"`)}
       ${u ? hablarBtn(c, '') : ''}`;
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
            <p class="meta">${icon('pin', 15)}${place(c)} · ${c.type === 'autonomo' ? 'Autónomo' : 'Empresa'}${c.years ? ` · ${c.years} ${c.years === 1 ? 'año' : 'años'} en el sector` : ''}</p>
            ${ratingLine(c.id, true)}
          </div>
          <div class="p-actions">${actions}</div>
        </div>
      </div>
      ${soyAlex() && !mine ? `<label class="neo comprob" for="p-comp"><input id="p-comp" type="checkbox" ${c.verified ? 'checked' : ''} data-comprobado="${c.id}"><i></i><span><b>Comprobado por ti</b><small>Márcalo cuando hayas visto sus papeles y su seguro. Lo ven todos en su ficha y sube cuando eliges a quién dar un trabajo.</small></span></label>` : ''}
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
              <div><dt>Está en</dt><dd>${esc(c.zona)}</dd></div>
              ${llegaLejos(c) ? `<div><dt>Trabaja en</dt><dd>${esc(alcance(c).replace(/^t/, 'T'))}</dd></div>` : ''}
              <div><dt>En el club</dt><dd>${ago(c.joined)}</dd></div>
              <div><dt>Decálogo</dt>${c.unsigned ? '<dd>Pendiente de firmar</dd>' : `<dd class="okk">${icon('shield', 15)}Firmado</dd>`}</div>
              ${c.page ? `<div><dt>Página</dt><dd><a href="/empresa/${esc(c.page)}" target="_blank" rel="noopener">Ver su página web</a></dd></div>` : ''}
              ${c.web ? `<div><dt>Web</dt><dd><a href="https://${esc(c.web.replace(/^https?:\/\//, ''))}" rel="noopener">${esc(c.web.replace(/^https?:\/\//, ''))}</a></dd></div>` : ''}
              ${c.phone && (!R() || mine || soyAlex()) ? `<div><dt>Teléfono</dt><dd>${esc(c.phone)}</dd></div>` : ''}
            </dl>
            <h3 class="mini-h">${GREMIOS.every((g) => c.gremios.includes(g.id)) ? 'Hace de todo' : 'Qué hace'}</h3><div class="tags">${c.gremios.map((g) => `<span class="tag">${icon(gremio(g).icon, 14)}${esc(gremio(g).name)}</span>`).join('')}</div>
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
      if (f.mios && !paraMi(me(), j)) return false;
      if (q && ![j.title, j.desc, j.zona, gremio(j.gremio).name].join(' ').toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => paraMi(me(), b) - paraMi(me(), a) || b.date.localeCompare(a.date));
}

export function jobsResults(f) {
  const list = filterJobs(f);
  // Alex puede borrar cualquiera desde la lista, y abajo tiene también los que ya no están abiertos.
  const tarjeta = (j) => (soyAlex() ? `<div class="job-b">${jobCard(j)}<button type="button" class="p-x" data-act="borrar-trabajo" data-id="${j.id}" aria-label="Borrar ${esc(j.title)}">${icon('trash', 17)}</button></div>` : jobCard(j));
  const cerrados = soyAlex() ? state.jobs.filter((j) => j.status !== 'abierto').sort((a, b) => b.date.localeCompare(a.date)) : [];
  const resto = cerrados.length ? `<h2 class="job-t">En obra y terminados</h2><div class="grid jobs">${cerrados.map(tarjeta).join('')}</div>` : '';
  if (!list.length)
    return `<div class="empty neo">${icon('briefcase', 28)}${state.jobs.some((j) => j.status === 'abierto') ? `<h3>No hay trabajos abiertos con esos filtros</h3><p>Quita algún filtro para ver los demás.</p><button class="btn line" type="button" data-act="clear-filters" data-scope="jobs"><span>Quitar filtros</span></button>` : `<h3>Todavía no hay trabajos</h3><p>${soyAlex() ? 'Cuando un socio quiera pasar uno, te llega a ti y lo negociáis. Aquí salen los que subas a la comunidad.' : 'Si tienes una obra que no te cabe, súbela y el club elige quién la hace.'}</p>`}</div>${resto}`;
  return `<p class="count"><b>${list.length}</b> ${list.length === 1 ? 'trabajo abierto' : 'trabajos abiertos'}</p><div class="grid jobs">${list.map(tarjeta).join('')}</div>${resto}`;
}

export function trabajos(f) {
  const seg = [['', 'Todos'], ['paso', 'Pasan un trabajo'], ['personal', 'Buscan personal']]
    .map(([v, t]) => `<button type="button" data-act="job-kind" data-kind="${v}" ${f.kind === v ? 'aria-pressed="true"' : 'aria-pressed="false"'}>${t}</button>`).join('');
  return `<section class="page">
    <div class="wrap">
      <header class="page-h">
        <div><p class="kicker">Trabajos</p><h1>Trabajos entre socios</h1><p class="sub">Obras que a otros socios no les caben y empresas que buscan gente.</p></div>
        ${me()?.club ? '' : linkBtn('Subir un trabajo', '#publicar')}
      </header>
      <div class="filters glass" role="search">
        <div class="seg" role="group" aria-label="Tipo de trabajo">${seg}</div>
        ${me() && !me().club ? `<label class="switch" for="j-mios"><input id="j-mios" type="checkbox" ${f.mios ? 'checked' : ''} data-filter="jobs" data-key="mios"><i></i>Solo de lo mío</label>` : ''}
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

/** Obra ya asignada: primero el contrato y, cuando está firmado, terminarla. Buscar gente no lo necesita. */
function enMarcha(j, mia) {
  const fin = btn('Obra terminada, valorar', `type="button" data-act="finish" data-job="${j.id}"`, 'block');
  if (!R()) return `<p class="hint">Cuando la obra esté terminada, márcala y valora a tu compañero.</p>${fin}`;
  const k = deTrabajo(j.id);
  if (k?.estado === 'firmado') return `<p class="hint ok">${icon('check', 16)}Contrato firmado por los dos.</p>${fin}${botonContrato('trabajo', j.id, mia)}`;
  const personal = j.kind === 'personal';
  return `<p class="hint">${k ? 'El contrato está en marcha. Cuando lo firméis los dos, ya se puede empezar.' : mia ? (personal ? 'Si es una obra cerrada, haz aquí el contrato. Si le contratas como trabajador, eso va por tu gestoría.' : 'Ahora prepara el contrato. Lo firmáis aquí los dos y os quedáis una copia.') : 'Te están preparando el contrato. Te llega un correo cuando puedas firmarlo.'}</p>${botonContrato('trabajo', j.id, mia)}${personal ? fin : ''}`;
}
const yaValorada = (j, otro) => (j.rated ? `<p class="hint ok">${icon('check', 16)}Ya has valorado esta obra.</p>` : btn('Valorar a ' + esc(otro.name), `type="button" data-act="rate" data-job="${j.id}"`, 'block')) + (R() ? botonContrato('trabajo', j.id, false) : '');

/** Los que quieren un trabajo, con lo que han dicho. */
const interesados = (j, extra = () => '') => `<ul class="applicants">${j.applicants.map((a) => { const ac = company(a.by); return `<li><a class="who" href="#socio-${a.by}">${avatar(ac, 'sm')}<span><b>${esc(ac?.name || 'Socio')}</b>${ratingLine(a.by)}</span></a><p>${esc(a.msg)}</p>${ac ? extra(a) : ''}</li>`; }).join('')}</ul>`;
const aAlex = () => (R() && state.alex && state.alex !== state.me ? `<button class="btn line block" type="button" data-act="message" data-id="${state.alex}"><span>Escribir al club</span><i class="chip">${icon('chat', 15)}</i></button>` : '');

/* =========================================================
   Detalle de un trabajo
   ========================================================= */
/** Antes de pedirlo: si no es de lo suyo o no llega, se le dice. Puede pedirlo igual, pero que lo explique o arregle su ficha. */
const noEncaja = (u, j) => {
  const l = encaje(u, j).filter(([si, t]) => !si && /^No |^Sin hueco/.test(t)).map(([, t]) => (/^No tiene/.test(t) ? `no pone que hagas ${gremio(j.gremio).name.toLowerCase()}` : /^No llega/.test(t) ? `no pone que llegues a ${j.zona}` : 'pone que no tienes hueco'));
  return l.length ? `<p class="hint ojo-f">${icon('eye', 16)}<span>En tu ficha ${l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]}. El club lo ve. Si no es así, <a class="textlink" href="#mi-ficha">cámbialo ahora</a>.</span></p>` : '';
};
export function trabajo(id) {
  const j = job(id);
  if (!j) return notFound('Ese trabajo ya no está', '#trabajos', 'Ver los trabajos');
  const u = me();
  const c = company(j.by);
  const mine = u && u.id === j.by;
  const applied = u && j.applicants.some((a) => a.by === u.id);
  const assigned = j.assignedTo ? company(j.assignedTo) : null;

  let side;
  const espera = R() && esperando('oferta', j.id);
  if (soyAlex() && j.status === 'abierto') {
    side = `<h2>¿Quién lo hace?</h2>
      <p class="hint">${j.applicants.length ? 'Estos ya te han dicho que lo quieren. Elige a uno o busca entre todos.' : 'Todos los socios lo ven. Si alguien lo quiere, sale aquí. También puedes dárselo tú a quien quieras.'}</p>
      ${j.applicants.length ? interesados(j) : ''}
      ${btn('Elegir quién lo hace', `type="button" data-act="tr-abrir" data-trabajo="${j.id}"`, 'block')}`;
  } else if (soyAlex() && j.status === 'asignado' && !mine && j.assignedTo !== u.id) {
    const k = deTrabajo(j.id);
    side = `<h2>Lo hace</h2>
      <a class="who solo" href="#socio-${assigned.id}">${avatar(assigned, 'md')}<span><b>${esc(assigned.name)}</b>${ratingLine(assigned.id)}</span></a>
      <p class="hint">${k ? `Contrato: ${{ propuesto: 'enviado, falta que lo firmen', cambios: 'piden un cambio', aceptado: 'firmado por uno, falta el otro', firmado: 'firmado por los dos' }[k.estado] || 'todavía no lo han hecho'}.` : 'Contrato: todavía no lo han hecho.'}</p>
      ${k ? linkBtn('Ver el contrato', `#contrato-${k.id}`, 'block line') : ''}`;
  } else if (mine) {
    if (j.status === 'abierto') {
      side = `<h2>El club está eligiendo quién lo hace</h2>
        ${j.applicants.length ? `<p class="hint">Estos socios lo quieren y ya podéis hablar. Si prefieres a uno, díselo al club.</p>${interesados(j, (a) => hablarBtn(company(a.by), 'sm'))}` : '<p class="hint">Se lo ha preguntado a los socios. En cuanto elija, te llega un correo y podéis hablar.</p>'}
        ${aAlex()}`;
    } else if (j.status === 'asignado') {
      side = `<h2>Lo hace</h2>
        <a class="who solo" href="#socio-${assigned.id}">${avatar(assigned, 'md')}<span><b>${esc(assigned.name)}</b>${ratingLine(assigned.id)}</span></a>
        ${enMarcha(j, true)}
        ${hablarBtn(assigned)}`;
    } else {
      side = `<h2>Terminado</h2>
        <a class="who solo" href="#socio-${assigned.id}">${avatar(assigned, 'md')}<span><b>${esc(assigned.name)}</b>${ratingLine(assigned.id)}</span></a>
        ${yaValorada(j, assigned)}`;
    }
  } else if (u && j.assignedTo === u.id) {
    side = `<h2>${j.status === 'terminado' ? 'Terminado' : 'Esta obra es tuya'}</h2>
      <a class="who solo" href="#socio-${c.id}">${avatar(c, 'md')}<span><b>${esc(c.name)}</b><small>Te la pasa</small></span></a>
      ${j.status === 'terminado' ? yaValorada(j, c) : enMarcha(j, false)}
      ${hablarBtn(c)}`;
  } else if (j.status !== 'abierto') {
    side = `<h2>${j.status === 'asignado' ? 'Ya tiene quien lo haga' : 'Trabajo terminado'}</h2><p class="hint">Ya lo hace otro socio. Mira los que siguen abiertos.</p>${linkBtn('Ver trabajos abiertos', '#trabajos', 'block')}`;
  } else if (applied) {
    side = `<h2>${R() ? 'El club te ha dado paso' : 'Solicitud enviada'}</h2><p class="hint ok">${icon('check', 16)}${esc(c.name)} ya sabe que te interesa. ${R() ? 'Habladlo aquí, con el club.' : 'Te responderá por mensajes.'}</p>
      ${hablarBtn(c)}`;
  } else if (espera) {
    side = `<h2>Ya lo has pedido</h2><p class="hint">El club lo está mirando. Si te elige, te llega un correo.</p>`;
  } else if (u?.club) {
    side = `<h2>Lo ves como equipo</h2><p class="hint">Es un trabajo entre socios. Si algo no encaja, escribe a quien lo publica.</p>
      ${hablarBtn(c)}`;
  } else {
    side = `<h2>${R() && j.invited === u?.id ? 'Han pensado en ti' : '¿Lo puedes hacer?'}</h2>
      ${noEncaja(u, j)}
      <form data-form="apply" data-job="${j.id}" novalidate>
        <label for="ap-msg">${R() ? 'Cuéntanos por qué eres el adecuado' : 'Cuéntale por qué eres la empresa adecuada'}</label>
        <textarea id="ap-msg" name="msg" rows="4" placeholder="Cuándo puedes empezar, obras parecidas que has hecho…" required></textarea>
        ${btn(R() ? 'Quiero hacerlo' : 'Me interesa', 'type="submit"', 'block')}
      </form>
      <p class="hint">${R() ? 'El club lo lee y elige quién lo hace. ' : ''}${R() && j.club != null ? '' : j.mode === 'comision' ? `Si te lo asignan, acuerdas con ${esc(c.name)} una comisión${j.commission ? ` del ${j.commission} %` : ''}.` : `Si te lo asignan, trabajas como socio estratégico de ${esc(c.name)}.`}</p>`;
  }

  if (soyAlex() && j.status === 'asignado' && deTrabajo(j.id)?.estado !== 'firmado') side += `<button type="button" class="btn line block" data-act="tr-abrir" data-trabajo="${j.id}"><span>Cambiar empresa o porcentajes</span></button>`;

  return `<section class="page jobview">
    <div class="wrap">
      <a class="backlink" href="#trabajos">${icon('back', 16)}Trabajos</a>
      <div class="j-grid">
        <article class="neo block j-main">
          <div class="top">${kindChip(j)}${statusChip(j)}<span class="when">Desde ${ago(j.date).toLowerCase()}</span></div>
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
              ? `${icon('percent', 22)}<div><b>Se pasa ${j.commission === 0 ? 'sin comisión' : `con comisión${j.commission ? ` del ${pct(j.commission)}` : ''}`}</b><span>${mine || soyAlex() ? 'Quien la haga se queda' : 'Te quedas'} con el cliente y con la obra.${j.commission === 0 ? '' : ` ${mine ? 'Tú cobras' : `${esc(c.name)} cobra`} la comisión.`}</span></div>`
              : `${icon('users', 22)}<div><b>Se hace como socio estratégico</b><span>El cliente sigue siendo de ${esc(c.name)}. ${mine ? 'Contratas a quien la haga.' : 'Te contrata para hacer la obra.'}</span></div>`}
          </div>
          ${tratoHtml(j, c?.name || 'el socio')}
          <a class="poster" href="#socio-${c.id}">${avatar(c, 'md')}<span><small>Lo pasa</small><b>${esc(c.name)}</b>${ratingLine(c.id)}</span><i>${icon('arrow', 16)}</i></a>
        </article>
        <aside class="neo block j-side">${side}${soyAlex() ? `<button type="button" class="job-x" data-act="borrar-trabajo" data-id="${j.id}">${icon('trash', 16)}Borrar este trabajo</button>` : ''}</aside>
      </div>
    </div>
  </section>`;
}

/** Solo le sale a Alex. Dice qué pasa de verdad según cómo esté el trabajo. */
export function borrarTrabajoModal(j) {
  const k = deTrabajo(j.id)?.estado, n = j.assignedTo && company(j.assignedTo)?.name;
  const mas = ['firmado', 'terminado'].includes(k) ? 'El contrato firmado se guarda, pero ya no podrán terminar la obra ni valorarse desde aquí.'
    : k && k !== 'anulado' ? 'El contrato que tenían a medias deja de valer.' : 'También se borra lo que mandaron los interesados.';
  return `<div class="hoja"><h2>¿Borrar este trabajo?</h2><p>«${esc(j.title)}», de ${esc((company(j.by)?.name || 'un socio').replace(/\.$/, ''))}${n && j.status !== 'abierto' ? `, lo hace ${esc(n)}` : ''}. Deja de verse para todos y no se puede recuperar. ${mas}</p>
    <div class="actions"><button type="button" class="btn line" data-act="close-modal"><span>Dejarlo</span></button><button type="button" class="btn dark" data-act="borrar-trabajo-si" data-id="${j.id}"><span>Borrar trabajo</span></button></div></div>`;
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
      <header class="page-h"><div><p class="kicker">Trabajos</p><h1>${inv ? `Un trabajo para ${esc(inv.name)}` : 'Sube un trabajo'}</h1>
        <p class="sub">${R() && !soyAlex() ? `Lo subes, acuerdas el porcentaje con el club y el club elige quién lo hace.${inv ? ` Le diremos que te gustaría que fuera ${esc(inv.name)}.` : ' Cuanto más claro lo cuentes, antes encontramos a alguien.'}` : inv ? 'Le llegará por mensaje y quedará también en Trabajos.' : 'Dos minutos. Cuanto más claro lo cuentes, mejores solicitudes recibes.'}</p></div></header>
      <form class="neo block form" data-form="job" novalidate>
        <fieldset class="segf">
          <legend>¿Qué necesitas?</legend>
          <label for="pj-kind-paso"><input type="radio" id="pj-kind-paso" name="kind" value="paso" checked><span>${icon('swap', 18)}<b>Pasar una obra</b><small>Una que no puedo hacer</small></span></label>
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
        <div class="f" id="pj-com-row"><label for="pj-com">Qué porcentaje pides tú (%)</label><input id="pj-com" name="commission" type="text" inputmode="decimal" maxlength="5" placeholder="De 0 a 30"><small class="hint">Lo paga quien haga el trabajo, sobre lo que cobre sin IVA. Si no pides nada, pon 0.</small></div>
        ${R() ? (soyAlex() ? `<div class="f"><label for="pj-club">Qué se lleva el club (%)</label><input id="pj-club" name="club" type="text" inputmode="decimal" maxlength="5" placeholder="De 0 a 30"></div>` : `<p class="tr-e">${icon('percent', 17)}<span>Es un punto de partida. El club te propone cuánto te llevas tú y cuánto se queda por poneros en contacto, y tú le dices que sí o pides otra cosa. Lo paga quien haga el trabajo.</span></p>`) : ''}
        <div class="f"><label for="pj-desc">Cuenta el trabajo</label><textarea id="pj-desc" name="desc" rows="5" placeholder="Qué hay que hacer, en qué punto está y por qué lo pasas." required></textarea></div>
        <p class="err" id="pj-err" role="alert" hidden></p>
        <div class="actions">${btn(R() && !soyAlex() ? 'Subir trabajo' : inv ? 'Enviar y publicar' : 'Publicar trabajo', 'type="submit"', 'lg')}</div>
      </form>
    </div>
  </section>`;
}

/** Clientes que llegarán ya filtrados por la IA: aún no está abierto, así que se dice y no se enseñan datos. */
export function publicidad(corta) {
  const aviso = R()
    ? `<button class="btn sm" type="button" data-act="pedir-plan" data-plan="vip"><span>Avísame cuando abra</span><i class="chip">${icon('bell', 14)}</i></button>`
    : `<button class="btn sm" type="button" data-act="avisar-pub"><span>Avísame cuando abra</span><i class="chip">${icon('bell', 14)}</i></button>`;
  if (corta) return `<section class="pub" aria-labelledby="pub-h"><p class="pub-t"><span>Próximamente</span><span class="v">${icon('crown', 12)}VIP</span></p>
      <h2 id="pub-h">Te pasamos clientes a tu medida</h2><p>Nuestra IA, ya entrenada, habla antes con ellos. Y te ayuda con los presupuestos, con tus precios, y con la gestión de obra con IA.</p>${aviso}</section>`;
  const bloque = (ic, t, x, dibujo) => `<li><header><i>${icon(ic, 22)}</i><h3>${t}</h3></header><p>${x}</p><div class="vmini" aria-hidden="true">${dibujo}</div></li>`;
  const linea = (t, e, c = '') => `<p class="${c}"><span>${t}</span><b>${e}</b></p>`;
  return `<section class="pub ancha" aria-labelledby="pub-h">
      <header class="pub-h"><div><p class="pub-t"><span class="v">${icon('crown', 13)}Plan VIP</span><span>Próximamente</span></p>
        <h2 id="pub-h">Te pasamos clientes. <em>Te quitamos papeleo.</em></h2>${aviso}</div>
        <figure class="pub-a"><img src="img/web/alex-avatar.webp" width="820" height="1190" alt="Alex Castells, fundador del club, dibujado como constructor">
          <span class="ch a" aria-hidden="true"><i>${icon('users', 16)}</i>Cliente a tu medida</span><span class="ch b" aria-hidden="true"><i>${icon('doc', 16)}</i>Presupuesto listo</span><span class="ch c" aria-hidden="true"><i>${icon('hammer', 16)}</i>Obra al día</span></figure></header>
      <ol>
        ${bloque('users', 'Clientes a tu medida', 'Nos dices qué obra buscas y te pasamos clientes así. Nuestra IA, ya entrenada, habla antes con ellos.',
    linea('Qué obra quiere', icon('check', 15), 'si') + linea('Dónde y cuándo', icon('check', 15), 'si') + linea('Cuánto quiere gastar', icon('check', 15), 'si') + '<strong>Te lo pasamos a ti</strong>')}
        ${bloque('doc', 'Presupuestos con IA', 'Con <b>tu propio libro de precios</b>. Le cuentas la obra y te lo prepara con lo que cobras tú.',
    linea('Quitar la bañera', 'Tu precio') + linea('Poner plato de ducha', 'Tu precio') + linea('Alicatar', 'Tu precio') + '<strong>Presupuesto listo</strong>')}
        ${bloque('hammer', 'Gestión de obra con IA', 'Cada obra en su sitio: qué está hecho, qué falta y cuánto llevas gastado.',
    linea('Demolición', 'Hecho', 'si') + linea('Fontanería', 'En marcha', 'va') + linea('Alicatado', 'Falta') + '<strong>Costes al día</strong>')}
      </ol>
      <p class="pub-b">Con ${conBasis('BASIS')}, la IA para constructores. Los clientes son como los que buscas y la IA te quita el papeleo.</p></section>`;
}

/* =========================================================
   Mensajes
   En el club nadie escribe por privado a otro socio: o es con el club, o el club les ha dado paso y está dentro.
   ========================================================= */
const fotoClub = () => `<span class="avatar sm club">${emblem(20)}</span>`;
const esAlex = (id) => R() && !!state.alex && id === state.alex;
/** Quién es cada uno en Mensajes: quien administra sale como el club, no con su nombre ni el de su empresa. */
const persona = (id) => (esAlex(id) ? { nombre: 'El Club del Constructor', foto: fotoClub() } : { nombre: company(id)?.name || 'Socio del club', foto: avatar(company(id) || { name: 'Socio' }, 'sm') });
/** Con quién es una conversación. Para Alex, las que ha abierto entre dos socios llevan los dos nombres. */
/** Los avisos de la conversación. Los de antes decían «Alex»: se leen igual que los de ahora. */
const aviso = (t, mio) => { const x = t.replace(/^Alex /, 'El club ').replace('Él también está', 'El club también está'); return mio ? x.replace('El club os ha puesto', 'Les has puesto').replace('El club también está en esta conversación.', 'Tú también estás dentro.').replace(/^El club ha /, 'Has ') : x; };
export const conQuien = (t) => (t.deOtros || (t.tres && soyAlex()) ? { nombre: `${persona(t.a).nombre} y ${persona(t.b).nombre}`, foto: `<span class="dos">${persona(t.a).foto}${persona(t.b).foto}</span>` } : persona(t.other || (t.a === state.me ? t.b : t.a)));

/** El botón para hablar con otra empresa: directo si ya se puede; si no, se le pide a Alex. */
export function hablarBtn(c, cls = 'block') {
  if (hablamos(c.id)) return `<button class="btn line ${cls}" type="button" data-act="message" data-id="${c.id}"><span>${esAlex(c.id) ? 'Escribir al club' : `Escribir a ${esc(c.name)}`}</span><i class="chip">${icon('chat', 15)}</i></button>`;
  if (esperando('conversacion', c.id)) return `<p class="hint ok">${icon('clock', 16)}Has pedido hablar con ${esc(c.name)}. Te avisamos.</p>`;
  return `<button class="btn line ${cls}" type="button" data-act="pedir-hablar" data-id="${c.id}"><span>Pedir hablar<span class="sr"> con ${esc(c.name)}</span></span><i class="chip">${icon('chat', 15)}</i></button>`;
}
export const hablarModal = (c) => `<form data-form="hablar" data-id="${c.id}" class="form ratef" novalidate>
    <h2>Hablar con ${esc(c.name)}</h2>
    <p class="hint">El club lo revisa. Si dice que sí, se abre la conversación, con el club dentro.</p>
    <div class="f"><label for="ha-t">¿Para qué quieres hablar?</label><textarea id="ha-t" name="mensaje" rows="4" maxlength="1500" placeholder="Tengo una obra en Inca en marzo y me falta un electricista." required></textarea></div>
    <p class="err" id="ha-err" role="alert" hidden></p>
    ${btn('Enviar petición', 'type="submit"', 'block')}
  </form>`;

export function chatBody(id) {
  const u = me();
  const t = threadWith(id);
  if (!t && !company(id)) return '';
  const alex = soyAlex(), tres = !!t?.tres, q = t ? conQuien(t) : persona(id), abierta = t ? t.abierta : hablamos(id);
  if (!t && !abierta) return `<div class="choose">${icon('chat', 30)}<p>Para hablar con ${esc(q.nombre)}, pide paso aquí.</p>${hablarBtn(company(id), '')}</div>`;
  const de = (m) => (tres ? `<b>${esc(persona(m.from).nombre)}</b>` : '');
  const msgs = t?.msgs.length
    ? t.msgs.map((m) => (m.from === 'club' ? `<li class="aviso">${esc(aviso(m.text, alex))}</li>`
      : `<li class="${m.from === u.id ? 'mine' : 'theirs'}">${m.from === u.id ? '' : de(m)}<p>${esc(m.text)}</p><small>${ago(m.date)}</small></li>`)).join('')
    : `<li class="start">Empieza la conversación con ${esc(q.nombre)}.</li>`;
  const sub = tres ? `<small>${alex ? (t.sobre ? esc(t.sobre) : 'Les has dado paso tú') : 'El club también está en esta conversación'}</small>` : '';
  const otro = t && !alex ? (t.a === u.id ? t.b : t.a) : id;
  return `<header><a class="backlink only-m" href="#mensajes" aria-label="Volver a los mensajes">${icon('back', 16)}</a>${tres && alex ? `<span class="who">` : `<a class="who" href="#socio-${otro}">`}${q.foto}<span><b>${esc(q.nombre)}</b>${sub}</span>${tres && alex ? '</span>' : '</a>'}
      ${tres && alex ? `<button type="button" class="btn line sm cierra" data-act="conv-abre" data-id="${t.id}" data-abre="${abierta ? '' : '1'}"><span>${abierta ? 'Cerrar' : 'Volver a abrir'}</span></button>` : ''}</header>
    <ul class="msgs" id="msgs">${msgs}</ul>
    ${abierta ? `<form data-form="msg" data-id="${tres ? t.id : id}" novalidate>
      <label class="sr" for="m-text">Mensaje</label>
      <input id="m-text" name="text" type="text" placeholder="Escribe un mensaje" autocomplete="off" maxlength="4000" required>
      <button class="send" type="submit" aria-label="Enviar">${icon('send', 18)}</button>
    </form>` : `<div class="cerrada">${alex ? '<p>Está cerrada: no pueden escribirse.</p>' : tres ? `<p>El club ha cerrado esta conversación.</p>${state.alex ? `<button class="btn line sm" type="button" data-act="message" data-id="${state.alex}"><span>Escribir al club</span></button>` : ''}`
      : `<p>Ahora las conversaciones entre socios las abre el club.</p>${company(otro) ? hablarBtn(company(otro), 'sm') : ''}`}</div>`}`;
}

export function mensajes(activeId) {
  const u = me();
  const ts = myThreads();
  const active = activeId || null;
  const quien = (t) => (t.last.from === u.id ? 'Tú: ' : t.tres && t.last.from !== 'club' ? `${persona(t.last.from).nombre}: ` : '');
  const fila = (t) => { const q = conQuien(t);
    return `<li><a href="#chat-${t.other}" ${active === t.other ? 'aria-current="true"' : ''}>${q.foto}<span><b>${esc(q.nombre)}</b><small>${t.last ? esc(quien(t) + (t.last.from === 'club' ? aviso(t.last.text, soyAlex()) : t.last.text)) : 'Sin mensajes'}</small></span>${t.unread ? '<i class="new"></i>' : ''}</a></li>`; };
  const deOtros = ts.filter((t) => t.deOtros), mias = ts.filter((t) => !t.deOtros);
  // Alex siempre a mano: cualquiera le puede escribir.
  const alex = R() && state.alex && !soyAlex() && !mias.some((t) => t.other === state.alex) ? `<li><a href="#chat-${state.alex}" data-act="message" data-id="${state.alex}">${fotoClub()}<span><b>El Club del Constructor</b><small>Escríbenos cuando quieras</small></span></a></li>` : '';
  const list = `${alex}${mias.map(fila).join('')}${deOtros.length ? `<li class="tit">Entre socios, contigo dentro</li>${deOtros.map(fila).join('')}` : ''}`
    || `<li class="none">${soyAlex() ? 'Todavía no hay conversaciones. Entra en la ficha de un socio y escríbele.' : 'Todavía no tienes conversaciones. Escribe a un socio desde su ficha.'}</li>`;
  return `<section class="page chatpage ${active ? 'has-active' : ''}">
    <div class="wrap">
      <header class="page-h"><div><p class="kicker">Mensajes</p><h1>Conversaciones</h1>${R() ? `<p class="sub">${soyAlex() ? 'Dos socios solo hablan si tú les das paso, y tú estás dentro.' : 'Con el club hablas cuando quieras. Con otro socio, cuando el club os da paso.'}</p>` : ''}</div></header>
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
        ${camposOficio('al', [], (i) => icon(i, 15))}
        ${camposZona('al')}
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
  const schecks = SISTEMAS.map((x) => `<label class="pick" for="mf-s-${x.id}"><input type="checkbox" id="mf-s-${x.id}" name="sistemas" value="${x.id}" ${(u.sistemas || []).includes(x.id) ? 'checked' : ''}><span>${x.name}</span></label>`).join('');
  return `<section class="page narrow">
    <div class="wrap">
      <a class="backlink" href="#panel">${icon('back', 16)}Inicio</a>
      <header class="page-h"><div><p class="kicker">Mi ficha</p><h1>Así te ven los socios</h1><p class="sub">Una ficha con fotos y servicios claros recibe más trabajo.</p></div>
        <a class="btn line" href="#socio-${u.id}"><span>Ver mi ficha</span></a></header>
      ${R() ? tarjetaWeb() : ''}

      <div class="neo block photos">
        <h2>Fotos</h2>
        <div class="ph-top">
          <div class="ph-cover">${cover(u, 'wide')}<label class="up" for="mf-cover">${icon('camera', 16)}Cambiar portada<input id="mf-cover" type="file" accept="image/*" data-upload="cover"></label></div>
          <div class="ph-logo">${avatar(u, 'xl')}<label class="up" for="mf-logo">${icon('camera', 16)}Tu foto o logo<input id="mf-logo" type="file" accept="image/*" data-upload="logo"></label></div>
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
        ${camposOficio('mf', u.gremios, (i) => icon(i, 15))}
        ${camposZona('mf', u)}
        <fieldset class="picks"><legend>Sistemas constructivos <small>con los que tienes experiencia</small></legend>${schecks}</fieldset>
        <div class="f2">
          <div class="f"><label for="mf-size">Equipo</label><select id="mf-size" name="size">${opt(SIZES, u.size)}</select></div>
          <div class="f"><label for="mf-years">Años en el sector</label><input id="mf-years" name="years" type="number" min="0" max="80" inputmode="numeric" value="${esc(u.years)}"></div>
        </div>
        <div class="f2">
          <div class="f"><label for="mf-web">Página web</label><input id="mf-web" name="web" type="text" maxlength="80" value="${esc(u.web)}" placeholder="tuempresa.es"></div>
          <div class="f"><label for="mf-phone">Teléfono</label><input id="mf-phone" name="phone" type="tel" maxlength="20" value="${esc(u.phone)}" placeholder="600 000 000">${R() ? '<small>Lo ve el club, y sale en tu página web si la enciendes.</small>' : ''}</div>
        </div>
        <div class="f2">
          <div class="f"><label for="mf-status">Tu disponibilidad, en pocas palabras</label><input id="mf-status" name="status" type="text" maxlength="30" value="${esc(u.status)}" placeholder="Disponible en febrero"></div>
          <label class="switch tall" for="mf-avail"><input id="mf-avail" name="available" type="checkbox" ${u.available ? 'checked' : ''}><i></i>Tengo hueco para más trabajo</label>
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
  const c = company(j.by === me()?.id ? j.assignedTo : j.by);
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
export const author = (id) => (id === 'asistente' ? { id, name: 'Asistente de Alex', ia: true } : id === 'club' ? { id: 'club', name: 'El Club del Constructor', club: true } : company(id) || { id, name: 'Socio del club' });
export const authorAvatar = (a, cls = 'sm') => (a.ia ? `<span class="avatar ${cls} de-ia"><img src="img/web/alex-ia.webp" width="200" height="200" alt=""></span>` : a.club ? `<span class="avatar ${cls} club">${emblem(24)}</span>` : avatar(a, cls));
const cat = (id) => CATS.find((c) => c.id === id) || CATS[0];

export function postCard(p) {
  const u = me();
  const a = author(p.by);
  const c = cat(p.cat);
  const liked = p.likes.includes(u.id);
  const name = a.club || !company(a.id) ? `<b>${esc(a.name)}</b>` : `<a href="#socio-${a.id}"><b>${esc(a.name)}</b></a>`;
  return `<article class="post neo" id="post-${p.id}">
      <header>${authorAvatar(a, 'md')}<div><span class="qn">${name}${chapa(p.by)}</span><small>${a.club ? 'Equipo del club' : esc(a.zona || '')} · ${ago(p.date)}</small></div><span class="tag">${icon(c.icon, 14)}${c.tag}</span></header>
      <p class="about">${esc(p.text)}</p>
      ${fotosDe(p).length ? `<div class="p-fotos n${fotosDe(p).length}">${fotosDe(p).map((f, i) => `<button type="button" data-act="ver-foto" data-id="${p.id}" data-i="${i}" aria-label="Ver la foto ${i + 1}"><img src="${f}" alt="Foto ${i + 1} de ${esc(a.name)}" loading="lazy"></button>`).join('')}</div>` : ''}
      <footer>
        <button type="button" class="like" data-act="like" data-id="${p.id}" aria-pressed="${liked}">${icon('thumb', 17)}<span>Buen trabajo</span><b>${p.likes.length}</b></button>
        <span class="cc">${icon('chat', 16)}${p.comments.length} ${p.comments.length === 1 ? 'respuesta' : 'respuestas'}</span>
        ${p.by === u.id || (R() && esStaff()) ? `<button type="button" class="p-x" data-act="borrar-post" data-id="${p.id}" aria-label="Borrar esta publicación">${icon('trash', 16)}</button>` : ''}
      </footer>
      ${p.comments.length ? `<ul class="comments">${p.comments.map((m) => { const ma = author(m.by); return `<li>${authorAvatar(ma, 'xs')}<div><b>${esc(ma.name)}${ma.ia ? '<abbr class="ia" title="Contesta una inteligencia artificial">IA</abbr>' : ''}</b>${chapa(m.by)}<small>${ago(m.date)}</small>${m.id && R() && (m.by === u.id || esStaff()) ? `<button type="button" class="c-x" data-act="borrar-com" data-post="${p.id}" data-id="${m.id}" aria-label="Borrar esta respuesta">${icon('trash', 14)}</button>` : ''}<p>${esc(m.text)}</p></div></li>`; }).join('')}</ul>` : ''}
      ${soyAlex() ? nube.admin.respuestas.filter((r) => r.post === p.id).map((r) => `<div class="va-ia">${authorAvatar(author('asistente'), 'xs')}<div><p><b>Tu asistente va a contestar</b> sobre las ${new Date(new Date(r.sale).getTime() + 6e4).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}, si no contestas tú antes.</p><blockquote>${esc(r.texto)}</blockquote><div class="row"><button class="btn line sm" type="button" data-act="foro-ia" data-que="cancelar" data-id="${esc(r.id)}"><span>Que no conteste</span></button><button class="btn sm" type="button" data-act="foro-ia" data-que="ya" data-id="${esc(r.id)}"><span>Enviar ya</span></button></div></div></div>`).join('') : ''}
      <form class="reply" data-form="comment" data-id="${p.id}" novalidate>
        <label class="sr" for="cm-${p.id}">Responder a ${esc(a.name)}</label>
        <input id="cm-${p.id}" name="text" type="text" maxlength="400" placeholder="Responder…" autocomplete="off" required>
        <button class="send sm" type="submit" aria-label="Enviar respuesta">${icon('send', 16)}</button>
      </form>
    </article>`;
}

export const pide = (id) => cat(id).pide;
const fotosDe = (p) => p.photos || (p.photo ? [p.photo] : []);
export const fotoModal = (p, i) => `<img class="zoomed" src="${fotosDe(p)[i]}" alt="Foto de ${esc(author(p.by).name)}">`;

/** Obras con fotos: se ven como un muro. Al tocar una se abre entera, con sus respuestas. */
const enMuro = (p) => { const a = author(p.by); return `<button type="button" class="obra-m" data-act="ver-post" data-id="${p.id}">
    <img src="${fotosDe(p)[0]}" alt="" loading="lazy">${fotosDe(p).length > 1 ? `<em>${icon('image', 14)}${fotosDe(p).length}</em>` : ''}
    <span>${authorAvatar(a, 'xs')}<span><b>${esc(a.name)}</b><small>${esc(p.text)}</small></span></span></button>`; };

/** Lo demás que pasa en el club, contado como una publicación más: trabajos abiertos, reuniones y vídeos de Alex. */
const OTROS = { trabajos: { id: 'trabajos', name: 'Trabajos', icon: 'briefcase' }, reuniones: { id: 'reuniones', name: 'Reuniones', icon: 'handshake' } };
const abiertos = () => state.jobs.filter((j) => j.status === 'abierto' && company(j.by));
const quedadas = () => G.proximos().filter((e) => e.para === 'todos');
const deOtro = (a, que, fecha, tag, ic, cuerpo, pie, cls) => `<article class="post neo ${cls}"><header>${authorAvatar(a, 'md')}<div>${a.club || !company(a.id) ? `<b>${esc(a.name)}</b>` : `<a href="#socio-${a.id}"><b>${esc(a.name)}</b></a>`}<small>${que}${fecha ? ` · ${ago(fecha).toLowerCase()}` : ''}</small></div><span class="tag">${icon(ic, 14)}${tag}</span></header>${cuerpo}${pie}</article>`;
function jobPost(j) {
  const mio = j.by === state.me, n = j.applicants.length, pedido = j.applicants.some((a) => a.by === state.me) || esperando('oferta', j.id), trato = tratoHtml(j, author(j.by).name);
  return deOtro(author(j.by), j.kind === 'personal' ? 'busca gente' : 'pasa un trabajo', j.date, 'Trabajo', 'briefcase',
    `<a class="po-t" href="#trabajo-${j.id}"><h3>${esc(j.title)}</h3><ul>${[['pin', j.zona], ['euro', j.budget], ['calendar', j.start], [gremio(j.gremio).icon, gremio(j.gremio).name]].filter(([, t]) => t).map(([i, t]) => `<li>${icon(i, 15)}${esc(t)}</li>`).join('')}</ul><p>${esc(j.desc)}</p></a>${trato}`,
    `<footer class="po-p">${n && (mio || soyAlex()) ? `<span class="cc">${icon('users', 16)}${n === 1 ? 'A uno le interesa' : `Les interesa a ${n}`}</span>` : ''}${linkBtn(soyAlex() ? 'Elegir quién lo hace' : mio ? 'Ver mi trabajo' : pedido ? 'Lo has pedido. El club decide' : 'Lo quiero', `#trabajo-${j.id}`, `sm ${mio || pedido ? 'line' : ''}`)}</footer>`, 'po-tr');
}
function eventPost(e) {
  const d = new Date(`${e.fecha}T12:00:00`);
  return deOtro(author(e.tipo === 'club' ? 'club' : e.by), 'convoca una reunión', e.date, 'Reunión', 'handshake',
    `<div class="po-e"><time datetime="${e.fecha}"><b>${d.getDate()}</b>${d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}</time><div><h3>${esc(e.title)}</h3><p>${G.resumen(e).replace(/^<b>.*?<\/b>/, '')}${e.lugar ? `<small>${esc(e.lugar)}</small>` : ''}</p></div></div>`,
    `<footer class="po-p"><button class="btn sm" type="button" data-act="ev-ver" data-id="${e.id}"><span>${e.van.includes(state.me) ? 'Vas. Ver quién más' : 'Ver y apuntarme'}</span><i class="chip">${icon('arrow', 14)}</i></button></footer>`, 'po-ev');
}
const videoPost = (p) => deOtro({ id: 'club', name: 'Alex Castells', club: true }, 'ha subido un vídeo', p.publicada, 'Vídeo', 'play',
  `<button type="button" class="po-v" data-act="pil-ver" data-id="${p.id}"><img src="${esc(p.portada)}" alt="" loading="lazy"><i>${icon('play', 26)}</i><b>${esc(p.titulo)}</b></button>`, '', 'po-vi');

/** Los trabajos abiertos, dentro de la comunidad. Los filtros y los terminados siguen en Trabajos. */
function feedTrabajos() {
  const l = abiertos().sort((a, b) => b.date.localeCompare(a.date));
  const pie = `<div class="po-mas">${soyAlex() || me()?.club ? '' : linkBtn('Subir un trabajo', '#publicar', 'sm')}${l.length ? '<a class="btn line sm" href="#trabajos"><span>Buscar por oficio o zona</span></a>' : ''}</div>`;
  return l.length ? pie + l.map(jobPost).join('') : `<div class="empty neo">${icon('briefcase', 28)}<h3>Ahora no hay trabajos abiertos</h3><p>${soyAlex() ? 'Cuando subas uno a la comunidad, sale aquí para todos.' : '¿Te sobra uno? Súbelo. Acuerdas cuánto te llevas y el club busca quién lo haga.'}</p>${pie}</div>`;
}
function feedReuniones() {
  const l = quedadas();
  return l.length ? l.map(eventPost).join('') : `<div class="empty neo">${icon('handshake', 28)}<h3>No hay ninguna reunión a la vista</h3>${G.convoca() ? '<p>Un café es un buen comienzo.</p><button class="btn sm" type="button" data-act="ev-nuevo"><span>Convocar una</span></button>' : '<p>Cuando el club convoque una, sale aquí.</p>'}</div>`;
}

export function feed(f) {
  if (f.cat === 'trabajos') return feedTrabajos();
  if (f.cat === 'reuniones') return feedReuniones();
  if (!f.cat) {
    const todo = [...state.posts.map((p) => [p.date, () => postCard(p)]), ...abiertos().map((j) => [j.date, () => jobPost(j)]), ...quedadas().map((e) => [e.date || '', () => eventPost(e)]), ...nube.pildoras.filter((p) => p.estado === 'lista').map((p) => [p.publicada, () => videoPost(p)])];
    if (todo.length) return todo.sort((a, b) => b[0].localeCompare(a[0])).map(([, h]) => h()).join('');
  }
  const list = state.posts.filter((p) => !f.cat || p.cat === f.cat).sort((a, b) => b.date.localeCompare(a.date));
  if (!list.length) {
    const c = cat(f.cat || 'presentaciones');
    const t = { presentaciones: ['Aún no se ha presentado nadie', 'Sé tú quien empiece. Con dos frases basta.'], obras: ['Aquí irán las obras de todos', 'Sube la primera: una reforma, un tejado, un muro bien hecho.'],
      dudas: ['Nadie tiene dudas de momento', 'Pregunta lo que sea. Aquí hay gente de todos los oficios.'], agenda: ['Nadie ha dicho que tenga un hueco', '¿Tienes días libres? Dilo y que te llamen.'],
      compras: ['Aún no hay ningún pedido en marcha', 'Si pedís juntos, sale mejor de precio.'], avisos: ['El club no ha publicado avisos', 'Cuando haya algo que debas saber, saldrá aquí.'] }[c.id];
    const puede = c.id !== 'avisos' || (R() && esStaff());
    return `<div class="empty neo">${icon(c.icon, 28)}<h3>${t[0]}</h3><p>${t[1]}</p>${puede ? `<button class="btn sm" type="button" data-act="escribir" data-cat="${c.id}"><span>Escribir</span><i class="chip">${icon('edit', 14)}</i></button>` : ''}</div>`;
  }
  if (f.cat !== 'obras') return list.map(postCard).join('');
  const con = list.filter((p) => fotosDe(p).length);
  return `${con.length ? `<div class="muro">${con.map(enMuro).join('')}</div>` : ''}${list.filter((p) => !fotosDe(p).length).map(postCard).join('')}`;
}

/** La bienvenida de Alex, siempre arriba. Cuando ya te has presentado, se queda en una línea. */
function bienvenida(u) {
  const hecho = u.club || state.posts.some((p) => p.by === u.id) || (R() && nube.peticiones.some((p) => p.tipo === 'publicacion' && p.estado === 'pendiente'));
  return `<section class="bienv ${hecho ? 'corta' : ''}" aria-label="Bienvenida de Alex Castells">
    <img src="img/web/alex-perfil.webp" width="200" height="200" alt="Alex Castells">
    <div><p class="b-q"><b>Alex Castells</b><span>Fundador del club</span></p>
      ${hecho ? '<p class="b-t">Aquí nos ayudamos entre todos: enseña, pregunta y contesta.</p>'
        : `<h2>Qué bien que estés aquí.</h2>
      <p class="b-t">Este sitio es para conocernos y ayudarnos. Empieza por lo fácil: di <b>quién eres, qué haces y por dónde trabajas</b>. Luego enseña una obra o pregunta lo que quieras.</p>
      <div class="row"><button class="btn" type="button" data-act="escribir" data-cat="presentaciones"><span>Presentarme</span><i class="chip">${icon('arrow', 15)}</i></button>
        <button class="btn line" type="button" data-act="ver-alex"><span>Ver su vídeo</span></button></div>`}</div>
  </section>`;
}

export function comunidad(f, fotos = [], elegida) {
  const u = me();
  const chips = [{ id: '', name: 'Todo', icon: 'grid' }, OTROS.trabajos, ...CATS.slice(0, -1), OTROS.reuniones, CATS[CATS.length - 1]].map((c) => {
    const n = c.id === 'trabajos' ? abiertos().length : c.id === 'reuniones' ? quedadas().length : c.id ? state.posts.filter((p) => p.cat === c.id).length : 0;
    return `<button type="button" data-act="post-cat" data-cat="${c.id}" aria-pressed="${f.cat === c.id}">${icon(c.icon, 15)}${c.name}${n ? `<em>${n}</em>` : ''}</button>`;
  }).join('');
  const norms = [4, 5, 8].map((i) => `<li>${icon('check', 16)}<span>${DECALOGO[i][0]}</span></li>`).join('');
  const presentado = state.posts.some((p) => p.by === u.id);
  const actual = elegida || (u.club ? 'avisos' : presentado ? 'obras' : 'presentaciones');
  const socios = state.companies.filter((c) => c.estado !== 'suspendido' && c.estado !== 'rechazado').sort((a, b) => (b.joined || '').localeCompare(a.joined || ''));
  const prox = G.proximos().find((e) => e.para !== 'yo');
  return `<section class="page">
    <div class="wrap">
      <header class="page-h"><div><h1>La comunidad</h1><p class="sub">Los trabajos que salen, las obras de todos, las dudas y las reuniones. Todo en un sitio.</p></div></header>
      <div class="feed-grid">
        <div class="feed-main">
          ${bienvenida(u)}
          ${tiraPuntos()}
          <form class="neo block composer" data-form="post" novalidate>
            <div class="c-top">${avatar(u, 'md')}
              <div class="f"><label class="sr" for="co-text">Escribe a la comunidad</label><textarea id="co-text" name="text" rows="3" maxlength="900" placeholder="${esc(pide(actual))}" required></textarea></div></div>
            ${fotos.length ? `<div class="c-fotos">${fotos.map((p, i) => `<div class="c-photo"><img src="${p}" alt="Foto ${i + 1} que vas a publicar"><button type="button" data-act="drop-post-photo" data-i="${i}" aria-label="Quitar la foto ${i + 1}">${icon('x', 14)}</button></div>`).join('')}</div>` : ''}
            <p class="err" id="co-err" role="alert" hidden></p>
            <div class="c-bar">
              <label class="sr" for="co-cat">Dónde lo publicas</label>
              <select id="co-cat" name="cat">${opt(CATS.filter((c) => c.id !== 'avisos' || (R() && esStaff())), actual)}</select>
              ${fotos.length < 6 ? `<label class="up" for="co-photo">${icon('image', 16)}${fotos.length ? 'Más fotos' : 'Fotos'}<input id="co-photo" type="file" accept="image/*" multiple data-upload="post"></label>` : ''}
              ${btn('Publicar', 'type="submit"', 'sm')}
            </div>
          </form>
          <div class="catbar" role="group" aria-label="Espacios">${chips}</div>
          <div id="results" class="feed">${feed(f)}</div>
        </div>
        <aside class="feed-side">
          ${tarjetaRanking()}
          <div class="neo block dentro">
            <h2>${socios.length === 1 ? '1 socio dentro' : `${socios.length} socios dentro`}</h2>
            ${socios.length ? `<div class="caras">${socios.slice(0, 10).map((c) => `<a href="#socio-${c.id}" title="${esc(c.name)}" aria-label="${esc(c.name)}">${avatar(c, 'sm')}</a>`).join('')}</div>` : '<p class="hint">Los primeros están a punto de entrar.</p>'}
            <a class="btn line sm" href="#socios"><span>Ver a todos</span></a>
          </div>
          <div class="neo block prox-c"><h2>Próxima reunión</h2>${prox ? `<p>${G.resumen(prox)}</p><button class="btn line sm" type="button" data-act="ev-ver" data-id="${prox.id}"><span>Ver y apuntarme</span></button>`
            : G.convoca() ? '<p class="hint">No hay ninguna. Un café es un buen comienzo.</p><button class="btn line sm" type="button" data-act="ev-nuevo"><span>Convocar una</span></button>' : '<p class="hint">No hay ninguna todavía. Cuando el club convoque una, sale aquí.</p>'}</div>
          <div class="neo block norms">
            <h2>${icon('shield', 19)}Aquí se viene a sumar</h2>
            <ol>${norms}</ol>
            <a class="btn line sm" href="#decalogo"><span>Ver las 10 normas</span></a>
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
  const locked = !mine && lvl < 1;
  const wants = !!r.wants?.includes(u.id);
  const slots = `<span class="slots"><span>${mine ? (deCliente(r.id) ? 'Contrato en marcha' : 'Llámale y prepara el contrato') : full ? 'Ya tiene empresa' : 'El club elige una empresa'}</span></span>`;
  let cta;
  if (mine) cta = R() ? botonContrato('cliente', r.id, true, 'sm') : `<span class="hint ok">${icon('check', 16)}Llámale</span>`;
  else if (lvl < 1) cta = `<a class="btn sm" href="#planes"><span>Abrir con Premium</span><i class="chip">${icon('lock', 14)}</i></a>`;
  else if (full) cta = '<span class="st done">Cerrada</span>';
  else if (wants) cta = `<span class="hint ok">${icon('check', 16)}Te has apuntado</span>`;
  else cta = `<button class="btn sm" type="button" data-act="take-client" data-id="${r.id}"><span>Me interesa</span><i class="chip">${icon('arrow', 14)}</i></button>`;
  return `<article class="creq neo ${locked ? 'locked' : ''}">
      <div class="top"><span class="tag">${icon(g.icon, 14)}${esc(g.name)}</span><span class="when">${esc(r.origin)} · ${ago(r.date)}</span></div>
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

/** Las tres formas de recibir clientes, juntas y sin bajar: para quien está en Gratis. */
const tresVias = () => {
  const cuando = (plan) => (R() ? `<button class="btn" type="button" data-act="pedir-plan" data-plan="${plan}"><span>Avísame<em> cuando abra</em></span><i class="chip">${icon('bell', 15)}</i></button>`
    : linkBtn('Ver el plan', '#planes'));
  const via = (id, pronto, t, x, lista, pie) => `<article class="v3 ${id}">${escena(id)}<p class="v3-t">${planTag(id)}${pronto ? '<em>Próximamente</em>' : ''}</p><div class="v3-x"><h2>${t}</h2><p>${x}</p>${lista.length ? `<ul>${lista.map((y) => `<li>${icon('check', 16)}<span>${y}</span></li>`).join('')}</ul>` : ''}<div class="v3-p">${pie}</div></div></article>`;
  return `<div class="tres">
      ${via('gratis', false, 'Gánate uno', '<span class="v3-g">Ayuda a otros socios.</span> Con 100 trofeos te ganas un cliente.', ['Te presentas: <b>+10</b>', 'Pasas una obra: <b>+20</b>'], `${haciaCliente()}<a class="btn" href="#ranking"><span>Cómo se ganan</span><i class="chip">${icon('arrow', 15)}</i></a>`)}
      ${via('premium', true, 'Recíbelos siempre', 'El club te pasa todos los que te toquen.', ['<b>Ya filtrados:</b> sabes qué quieren', '<b>Solo tuyos:</b> de nadie más', '<b>Sin trofeos:</b> te entran solos', '<b>Se paga cada mes,</b> como el móvil'], cuando('premium'))}
      ${via('vip', true, 'Los que tú buscas', `Clientes a tu medida, y ${conBasis('BASIS')} te quita el papeleo.`, ['<b>Nos dices</b> qué obra quieres', '<b>Presupuestos</b> con IA', '<b>Gestión de obra</b> con IA'], cuando('vip'))}
      <article class="v3 total"><p class="v3-t">${planTag('total')}<em>Próximamente</em></p><h2>Toda tu empresa<span class="v3-g">, con ${conBasis('BASIS')}</span></h2><p class="v3-m">Todo lo del VIP, y además certificaciones, equipo y facturas.</p>${cuando('total')}</article>
    </div>`;
};

export function clientes() {
  const u = me();
  const lvl = level(u);
  const list = [...state.clientReqs].sort((a, b) => b.date.localeCompare(a.date));
  const mine = list.filter((r) => r.takers.includes(u.id)).length;
  const hay = R() ? nube.solicitudes.bloqueadas || 0 : openReqs().length;
  const cartas = `<div class="grid reqs">${list.map(reqCard).join('')}</div>`;
  const cabeza = (sub, der = '') => `<header class="page-h"><div><h1>${lvl < 1 && !mine ? 'Recibe clientes del club' : 'Clientes que piden presupuesto'}</h1><p class="sub">${sub}</p></div>${der}</header>
      ${R() && !list.length && nube.solicitudes.cargando ? '<p class="sr" role="status">Mirando si hay clientes para ti…</p>' : ''}
      ${R() && nube.solicitudes.fallo ? `<div class="aviso-red" role="alert"><p><b>No hemos podido traer tus clientes.</b> Parece la conexión. No se ha perdido nada.</p>${btn('Volver a probar', 'data-act="recargar-clientes"', 'sm')}</div>` : ''}`;
  if (lvl < 1) return `<section class="page clis">
    <div class="wrap">
      ${mine ? `${cabeza('Este cliente es solo tuyo. Llámale cuanto antes.')}<div class="grid reqs">${list.filter((r) => r.takers.includes(u.id)).map(reqCard).join('')}</div><h2 class="v3-h">¿Quieres más clientes?</h2>`
    : cabeza(`Cada cliente va a una sola empresa. <b>Hay cuatro formas de que sea la tuya:</b>${hay ? ` <mark class="hay">${hay === 1 ? '1 cliente espera' : `${hay} clientes esperan`} empresa ahora</mark>` : ''}`)}
      ${tresVias()}
    </div>
  </section>`;
  return `<section class="page">
    <div class="wrap">
      ${cabeza('Apúntate a los que te interesen. El club elige una sola empresa para cada uno.', nivelPlan(u) < 1 ? '<span class="ptag premium">Ganado con trofeos</span>' : planTag(u.plan))}
      <ul class="tiles">
        <li class="neo"><span>Solicitudes abiertas</span><b>${openReqs().length}</b></li>
        <li class="neo"><span>Los que me ha pasado el club</span><b>${mine}</b></li>
      </ul>
      ${cartas}
      <p class="note">${R() ? '' : 'Solicitudes de ejemplo. '}Todos los socios que reciben clientes los ven a la vez. Nadie va antes que nadie.</p>
      ${nivelPlan(u) < 2 ? publicidad(false) : ''}
    </div>
  </section>`;
}

export function takeModal(r) {
  const lvl = level();
  return `<form data-form="take" data-id="${r.id}" class="ratef" novalidate>
      <div class="who solo"><span class="avatar md club">${emblem(30)}</span><span><small>${esc(r.zona)} · ${esc(r.budget)}</small><b>${esc(r.title)}</b></span></div>
      <ul class="terms">
        <li>${icon('users', 17)}<span>El club mira quién se apunta y elige <b>una sola empresa</b>.</span></li>
        <li>${icon('phone', 17)}<span>Si eres tú, te llega el <b>teléfono del cliente</b> y nadie más le llama.</span></li>
        <li>${icon('percent', 17)}<span>El club puede llevarse una comisión. Te la decimos antes, y <b>solo se paga si firmas la obra</b>.</span></li>
      </ul>
      ${btn('Sí, me interesa', 'type="submit"', 'block')}
    </form>`;
}

/** Formulario que rellena un cliente desde la portada. */
export function clientModal(text = '') {
  return `<form data-form="client" class="form cform" novalidate>
      <header><p class="kicker">Para clientes</p><h2>Cuéntanos tu obra</h2><p class="hint">El club elige una empresa que ha firmado el decálogo y da la cara por ella.</p></header>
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
      ${btn('Pedir presupuesto', 'type="submit"', 'lg block')}
      <p class="hint center">Demo: no se envía a nadie. La solicitud aparece dentro de la plataforma, en «Clientes».</p>
    </form>`;
}

export function clientDone(r) {
  return `<div class="cdone">
      <span class="ic">${icon('check', 28)}</span>
      <h2>Recibido. Gracias.</h2>
      <p>El equipo del club revisa tu solicitud y elige <b>una empresa</b> de ${esc(gremio(r.gremio).name.toLowerCase())} para tu obra en ${esc(r.zona)}.</p>
      <div class="row center"><button class="btn" type="button" data-act="close-modal"><span>Entendido</span></button>
      <button class="btn line" type="button" data-act="demo-login" data-go="clientes"><span>Ver cómo la recibe un socio</span></button></div>
    </div>`;
}
