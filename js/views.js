// Pantallas. Cada función devuelve el HTML de una vista.
import { GREMIOS, PROVINCIAS, SIZES, PLANS } from './data.js';
import { state, me, company, job, rating, reviewsOf, underReview, myThreads, threadWith, completeness } from './store.js';
import { icon, esc, gremio, logoMark, stars, ratingLine, avatar, cover, planBadge, trustBadges, ago } from './ui.js';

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

const place = (x) => `${esc(x.ciudad)}${x.ciudad && x.ciudad !== x.provincia ? `, ${esc(x.provincia)}` : ''}`;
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

/* =========================================================
   Navegación
   ========================================================= */
export function nav(route) {
  const u = me();
  const is = (...names) => (names.includes(route.name) ? 'aria-current="page"' : '');
  const unread = u ? myThreads().filter((t) => t.unread).length : 0;
  const links = u
    ? `<a href="#socios" ${is('socios', 'socio')}>Socios</a>
       <a href="#trabajos" ${is('trabajos', 'trabajo')}>Trabajos</a>
       <a href="#mensajes" ${is('mensajes', 'chat')}>Mensajes${unread ? `<em class="dot">${unread}</em>` : ''}</a>
       <a href="#panel" ${is('panel', 'mi-ficha')}>Mi panel</a>`
    : `<a href="#socios" ${is('socios', 'socio')}>Socios</a>
       <a href="#trabajos" ${is('trabajos', 'trabajo')}>Trabajos</a>
       <button type="button" data-act="scroll" data-to="como-funciona">Cómo funciona</button>
       <a href="#planes" ${is('planes')}>Planes</a>`;
  const right = u
    ? `<a class="btn sm" href="#publicar"><span>Publicar trabajo</span><i class="chip">${icon('plus', 15)}</i></a>
       <a class="me" href="#panel" aria-label="Mi panel">${avatar(u, 'sm')}</a>`
    : `<button class="ghost" type="button" data-act="demo-login">Ver demo</button>
       <a class="btn sm" href="#alta"><span>Entrar gratis</span><i class="chip">${icon('arrow', 15)}</i></a>`;
  return `<div class="nav glass">
      <a class="brand" href="#inicio" aria-label="Club del Constructor, inicio">${logoMark(34)}<span>Club del <b>Constructor</b></span></a>
      <nav class="links" aria-label="Principal">${links}</nav>
      <div class="right">${right}</div>
    </div>`;
}

export function tabbar(route) {
  const u = me();
  const is = (...names) => (names.includes(route.name) ? 'aria-current="page"' : '');
  const items = u
    ? [['#socios', 'grid', 'Socios', is('socios', 'socio')], ['#trabajos', 'briefcase', 'Trabajos', is('trabajos', 'trabajo')],
       ['#publicar', 'plus', 'Publicar', is('publicar'), 'main'], ['#mensajes', 'chat', 'Mensajes', is('mensajes', 'chat')], ['#panel', 'user', 'Panel', is('panel', 'mi-ficha')]]
    : [['#inicio', 'home', 'Inicio', is('inicio')], ['#socios', 'grid', 'Socios', is('socios', 'socio')],
       ['#trabajos', 'briefcase', 'Trabajos', is('trabajos', 'trabajo')], ['#planes', 'crown', 'Planes', is('planes')], ['#alta', 'user', 'Entrar', is('alta')]];
  return `<div class="tabbar glass">${items.map(([h, ic, t, cur, cls]) => `<a href="${h}" class="${cls || ''}" ${cur}>${icon(ic, 21)}<span>${t}</span></a>`).join('')}</div>`;
}

const footer = () => `<footer class="site-foot">
    <div class="wrap">
      <a class="brand" href="#inicio">${logoMark(30)}<span>Club del <b>Constructor</b></span></a>
      <p>Empresas y autónomos de la construcción que se pasan trabajo, se contratan entre ellos y se valoran.</p>
      <p class="demo">Versión de demostración. Las empresas, los trabajos y las valoraciones que ves son ejemplos, y lo que hagas se guarda solo en este navegador.
        <button type="button" class="textlink" data-act="reset">Reiniciar la demo</button></p>
    </div>
  </footer>`;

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
export function landing() {
  const top = [...state.companies].filter((c) => !underReview(c.id)).sort((a, b) => rating(b.id).avg - rating(a.id).avg || rating(b.id).n - rating(a.id).n).slice(0, 4);
  const chips = GREMIOS.map((g) => `<span class="gchip">${icon(g.icon, 17)}${g.name}</span>`).join('');
  return `
  <section class="hero">
    <div class="glow" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="wrap hero-grid">
      <div class="pitch">
        <p class="eyebrow"><i></i>Entrada gratuita para empresas y autónomos</p>
        <h1>El trabajo que no puedes coger, <em>pásalo</em>. El que te falta, <em>encuéntralo</em>.</h1>
        <p class="lead">El club donde las empresas de construcción se pasan obras, se contratan entre ellas y se valoran con estrellas.</p>
        <div class="cta">
          ${linkBtn('Entrar al club gratis', '#alta', 'lg')}
          <a class="btn glassy lg" href="#socios"><span>Ver los socios</span></a>
        </div>
        <ul class="proof">
          <li>${icon('swap', 17)}Comisión o socio estratégico</li>
          <li>${icon('star', 17)}Valoraciones de 5 estrellas</li>
          <li>${icon('hammer', 17)}Todos los gremios</li>
        </ul>
      </div>
      <div class="pass" aria-label="Ejemplo de cómo se pasa un trabajo dentro del club">
        <div class="p-card glass-d s1">
          <span class="step">1 · No llego</span>
          <div class="who"><span class="avatar" style="--h:212">NR</span><div><b>Nivelia Reformas</b><small>Agenda 2027 completa</small></div></div>
        </div>
        <div class="p-card ticket s2">
          <span class="step">2 · La paso al club</span>
          <h4>Reforma completa de baño</h4>
          <p>${icon('pin', 14)}Valencia · 6.500 – 8.000 €</p>
          <span class="mode com">${icon('percent', 14)}Comisión 8 %</span>
        </div>
        <div class="p-card glass-d s3">
          <span class="step">3 · La hace un socio</span>
          <div class="who"><span class="avatar" style="--h:18">IR</span><div><b>Iván Roca · Albañil</b><small>${stars(5)} Disponible ya</small></div></div>
          <span class="take">${icon('check', 14)}La cojo</span>
        </div>
      </div>
    </div>
    <div class="marquee" aria-label="Gremios del club"><div class="track">${chips}${chips}</div></div>
  </section>

  <section class="sec" id="como-funciona">
    <div class="wrap">
      <header class="sec-h">
        <p class="kicker">Cómo funciona</p>
        <h2>Así se mueve una obra <mark>dentro del club</mark></h2>
      </header>
      <ol class="steps">
        <li class="neo"><b class="num">1</b><h3>Te das de alta gratis</h3><p>Montas la ficha de tu empresa: qué haces, dónde trabajas, fotos de tus obras y tu web.</p></li>
        <li class="neo"><b class="num">2</b><h3>Pasas un trabajo o coges uno</h3><p>¿Te entra una reforma de baño y no llegas? La publicas. ¿Tienes hueco? Te apuntas a las de otros socios.</p></li>
        <li class="neo"><b class="num">3</b><h3>Os valoráis con estrellas</h3><p>Al terminar, quien contrata puntúa de 1 a 5. Las buenas empresas suben y las malas se quedan fuera.</p></li>
      </ol>
    </div>
  </section>

  <section class="sec dark" id="formas">
    <div class="wrap">
      <header class="sec-h">
        <p class="kicker">Dos formas de pasar un trabajo</p>
        <h2>Tú decides si cobras una <em>comisión</em> o lo haces con un <em>socio</em></h2>
      </header>
      <div class="duo">
        <article class="glass-d">
          <span class="ic">${icon('percent', 26)}</span>
          <h3>Comisión</h3>
          <p>Le pasas el cliente a un compañero. Él hace la obra y la factura. Tú cobras la comisión que hayáis acordado.</p>
          <p class="eg"><b>Ejemplo.</b> Un baño de 7.000 € con una comisión del 8 % te deja 560 € por un trabajo que ibas a rechazar.</p>
        </article>
        <article class="glass-d">
          <span class="ic">${icon('users', 26)}</span>
          <h3>Socio estratégico</h3>
          <p>El cliente sigue siendo tuyo. Contratas a un compañero del club y hace la obra contigo, como parte de tu equipo.</p>
          <p class="eg"><b>Ejemplo.</b> Te sale un chalet y tienes el año completo. Lo firmas tú y lo ejecuta una constructora del club.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="sec" id="para-quien">
    <div class="wrap">
      <header class="sec-h">
        <p class="kicker">Para quién es</p>
        <h2>De la constructora de <mark>6 millones</mark> al <mark>autónomo</mark> que trabaja solo</h2>
      </header>
      <div class="trio">
        <article class="neo"><span class="ic">${icon('crane', 24)}</span><h3>Empresas con más obra que manos</h3><p>Te falta personal y no quieres decir que no. Publicas lo que necesitas y lo encuentras dentro, con referencias.</p></article>
        <article class="neo"><span class="ic">${icon('home', 24)}</span><h3>Empresas pequeñas</h3><p>Coges la obra que otras no pueden absorber y pasas la que no es lo tuyo, sin perder al cliente.</p></article>
        <article class="neo"><span class="ic">${icon('hammer', 24)}</span><h3>Autónomos</h3><p>Te sumas a obras y cuadrillas de empresas del club. Tus estrellas hablan por ti antes de la primera llamada.</p></article>
      </div>
    </div>
  </section>

  <section class="sec dark" id="pilares">
    <div class="wrap">
      <header class="sec-h">
        <p class="kicker">Las reglas del club</p>
        <h2>Tres pilares. <em>Quien no los cumple, sale.</em></h2>
      </header>
      <div class="trio pillars">
        <article class="glass-d"><span class="ic">${icon('eye', 26)}</span><h3>Transparencia</h3><p>Presupuesto, plazos y condiciones claros desde el primer mensaje.</p></article>
        <article class="glass-d"><span class="ic">${icon('truth', 26)}</span><h3>Honestidad</h3><p>Se dice siempre la verdad, también cuando hay un retraso o un fallo.</p></article>
        <article class="glass-d"><span class="ic">${icon('shield', 26)}</span><h3>Trabajar bien</h3><p>La obra se termina y se termina bien. Las estrellas lo dejan por escrito.</p></article>
      </div>
    </div>
  </section>

  <section class="sec" id="socios-top">
    <div class="wrap">
      <header class="sec-h row">
        <div><p class="kicker">El directorio</p><h2>Empresas con <mark>cara, obras y estrellas</mark></h2></div>
        <a class="btn dark" href="#socios"><span>Ver todos los socios</span><i class="chip">${icon('arrow', 16)}</i></a>
      </header>
      <div class="grid socios">${top.map(socioCard).join('')}</div>
      <p class="note">Fichas de ejemplo para enseñar cómo se ve el directorio.</p>
    </div>
  </section>

  <section class="sec tight" id="razones">
    <div class="wrap">
      <header class="sec-h">
        <p class="kicker">Por qué estar dentro</p>
        <h2>Lo que cambia <mark>desde el primer día</mark></h2>
      </header>
      <ul class="reasons">
        <li class="neo">${icon('swap', 22)}<div><b>No pierdes clientes por falta de tiempo</b><span>La obra que no puedes hacer se queda en buenas manos.</span></div></li>
        <li class="neo">${icon('users', 22)}<div><b>Encuentras personal con referencias</b><span>Oficiales, cuadrillas y subcontratas valorados por otros socios.</span></div></li>
        <li class="neo">${icon('calendar', 22)}<div><b>Llenas los huecos de tu agenda</b><span>Te apuntas a trabajos de tu gremio y de tu zona.</span></div></li>
        <li class="neo">${icon('euro', 22)}<div><b>Cobras por trabajos que ibas a rechazar</b><span>Una comisión acordada en cada obra que pasas.</span></div></li>
        <li class="neo">${icon('camera', 22)}<div><b>Presentas tu empresa como se merece</b><span>Ficha con fotos, servicios y tu página web.</span></div></li>
        <li class="neo">${icon('star', 22)}<div><b>Sabes con quién trabajas</b><span>Estrellas puestas solo por socios que han contratado.</span></div></li>
      </ul>
    </div>
  </section>

  ${plansSection(true)}

  <section class="sec">
    <div class="wrap">
      <div class="final">
        <div class="glow" aria-hidden="true"><i></i><i></i></div>
        <h2>Entrar es <em>gratis</em>. Perder un cliente, no.</h2>
        <p>Crea la ficha de tu empresa y pasa tu primer trabajo hoy.</p>
        ${linkBtn('Entrar al club gratis', '#alta', 'lg')}
      </div>
    </div>
  </section>
  ${footer()}`;
}

function plansSection(onLanding) {
  const u = me();
  const cards = PLANS.map((p) => {
    const current = u && u.plan === p.id;
    let cta;
    if (p.id === 'gratis') cta = u ? `<span class="current">${icon('check', 16)}${current ? 'Tu plan actual' : 'Incluido'}</span>` : linkBtn('Entrar gratis', '#alta', 'block');
    else if (current) cta = `<span class="current">${icon('check', 16)}Tu plan actual</span>`;
    else if (state.notifyPlan === p.id) cta = `<span class="current">${icon('bell', 16)}Te avisaremos</span>`;
    else cta = `<button class="btn block ${p.id === 'vip' ? 'dark' : 'line'}" type="button" data-act="notify-plan" data-plan="${p.id}"><span>Avisarme cuando salga</span><i class="chip">${icon('bell', 15)}</i></button>`;
    return `<article class="plan ${p.id} ${p.id === 'vip' ? '' : 'neo'}">
        <header><h3>${p.name}${p.id === 'vip' ? icon('crown', 20) : ''}</h3><p>${p.tag}</p></header>
        <p class="price"><b>${p.price}</b><span>${p.priceNote}</span></p>
        <ul>${p.perks.map((x) => `<li>${icon('check', 16)}${x}</li>`).join('')}</ul>
        ${cta}
      </article>`;
  }).join('');
  return `<section class="sec ${onLanding ? '' : 'first'}" id="planes-club">
    <div class="wrap">
      <header class="sec-h">
        <p class="kicker">Planes</p>
        <h2>Empieza <mark>gratis</mark>. Sube cuando quieras <mark>más obra</mark>.</h2>
      </header>
      <div class="plans">${cards}</div>
    </div>
  </section>`;
}

export const planes = () => plansSection(false) + footer();

/* =========================================================
   Directorio de socios
   ========================================================= */
export function filterSocios(f) {
  const q = f.q.trim().toLowerCase();
  const list = state.companies.filter((c) => {
    if (f.gremio && !c.gremios.includes(f.gremio)) return false;
    if (f.prov && c.provincia !== f.prov) return false;
    if (f.tipo && c.type !== f.tipo) return false;
    if (f.avail && !c.available) return false;
    if (q) {
      const hay = [c.name, c.ciudad, c.provincia, c.about, ...c.services, ...c.gremios.map((g) => gremio(g).name)].join(' ').toLowerCase();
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
    return `<div class="empty neo">${icon('search', 28)}<h3>No hay socios con esos filtros</h3><p>Prueba con otro gremio o quita la provincia.</p><button class="btn line" type="button" data-act="clear-filters" data-scope="socios"><span>Quitar filtros</span></button></div>`;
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
        <div><p class="kicker">Directorio</p><h1>Socios del club</h1><p class="sub">Encuentra a quién pasarle una obra o a quién contratar. Ordenados por plan y por estrellas.</p></div>
      </header>
      <div class="filters glass" role="search">
        <label class="field search" for="f-q">${icon('search', 18)}<input id="f-q" type="search" placeholder="Oficio, empresa o ciudad" value="${esc(f.q)}" data-filter="socios" data-key="q" autocomplete="off"></label>
        <label class="sr" for="f-gremio">Gremio</label>
        <select id="f-gremio" data-filter="socios" data-key="gremio">${opt(GREMIOS, f.gremio, 'Todos los gremios')}</select>
        <label class="sr" for="f-prov">Provincia</label>
        <select id="f-prov" data-filter="socios" data-key="prov">${opt(PROVINCIAS, f.prov, 'Toda España')}</select>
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
  </section>${footer()}`;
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
      ${underReview(c.id) ? `<p class="alert">${icon('shield', 18)}Este socio está en revisión: su media no llega a 3 estrellas. Si no mejora, sale del club.</p>` : ''}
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
              <div><dt>Zona</dt><dd>${esc(c.provincia)}</dd></div>
              <div><dt>En el club</dt><dd>${ago(c.joined)}</dd></div>
              ${c.web ? `<div><dt>Web</dt><dd><a href="https://${esc(c.web.replace(/^https?:\/\//, ''))}" rel="noopener">${esc(c.web.replace(/^https?:\/\//, ''))}</a></dd></div>` : ''}
              ${c.phone ? `<div><dt>Teléfono</dt><dd>${esc(c.phone)}</dd></div>` : ''}
            </dl>
            <div class="tags">${c.gremios.map((g) => `<span class="tag">${icon(gremio(g).icon, 14)}${esc(gremio(g).name)}</span>`).join('')}</div>
          </div>
        </aside>
      </div>
    </div>
  </section>${footer()}`;
}

/* =========================================================
   Tablón de trabajos
   ========================================================= */
export function filterJobs(f) {
  const q = f.q.trim().toLowerCase();
  return state.jobs
    .filter((j) => {
      if (j.status !== 'abierto') return false;
      if (f.kind && j.kind !== f.kind) return false;
      if (f.gremio && j.gremio !== f.gremio) return false;
      if (f.prov && j.provincia !== f.prov) return false;
      if (f.mode && j.mode !== f.mode) return false;
      if (q && ![j.title, j.desc, j.ciudad, j.provincia, gremio(j.gremio).name].join(' ').toLowerCase().includes(q)) return false;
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
        <div><p class="kicker">Tablón</p><h1>Trabajos del club</h1><p class="sub">Obras que otros socios no pueden absorber y empresas que buscan personal.</p></div>
        ${linkBtn('Publicar un trabajo', '#publicar')}
      </header>
      <div class="filters glass" role="search">
        <div class="seg" role="group" aria-label="Tipo de trabajo">${seg}</div>
        <label class="field search" for="j-q">${icon('search', 18)}<input id="j-q" type="search" placeholder="Baño, chalet, oficiales…" value="${esc(f.q)}" data-filter="jobs" data-key="q" autocomplete="off"></label>
        <label class="sr" for="j-gremio">Gremio</label>
        <select id="j-gremio" data-filter="jobs" data-key="gremio">${opt(GREMIOS, f.gremio, 'Todos los gremios')}</select>
        <label class="sr" for="j-prov">Provincia</label>
        <select id="j-prov" data-filter="jobs" data-key="prov">${opt(PROVINCIAS, f.prov, 'Toda España')}</select>
        <label class="sr" for="j-mode">Forma de colaborar</label>
        <select id="j-mode" data-filter="jobs" data-key="mode">${opt([{ id: 'comision', name: 'Con comisión' }, { id: 'socio', name: 'Socio estratégico' }], f.mode, 'Comisión o socio')}</select>
      </div>
      <div id="results">${jobsResults(f)}</div>
    </div>
  </section>${footer()}`;
}

/* =========================================================
   Detalle de un trabajo
   ========================================================= */
export function trabajo(id) {
  const j = job(id);
  if (!j) return notFound('Ese trabajo ya no está en el tablón', '#trabajos', 'Ver los trabajos');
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
    side = `<h2>${j.status === 'asignado' ? 'Ya está asignado' : 'Trabajo terminado'}</h2><p class="hint">Este trabajo ya tiene socio. Mira el resto del tablón.</p>${linkBtn('Ver trabajos abiertos', '#trabajos', 'block')}`;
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
            <li>${icon(gremio(j.gremio).icon, 18)}<span>Gremio</span><b>${esc(gremio(j.gremio).name)}</b></li>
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
  </section>${footer()}`;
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
        <p class="sub">${inv ? 'Le llegará por mensaje y quedará también en el tablón.' : 'Dos minutos. Cuanto más claro lo cuentes, mejores solicitudes recibes.'}</p></div></header>
      <form class="neo block form" data-form="job" novalidate>
        <fieldset class="segf">
          <legend>¿Qué necesitas?</legend>
          <label for="pj-kind-paso"><input type="radio" id="pj-kind-paso" name="kind" value="paso" checked><span>${icon('swap', 18)}<b>Pasar un trabajo</b><small>Una obra que no puedo coger</small></span></label>
          <label for="pj-kind-pers"><input type="radio" id="pj-kind-pers" name="kind" value="personal"><span>${icon('users', 18)}<b>Encontrar personal</b><small>Oficiales, cuadrillas o subcontratas</small></span></label>
        </fieldset>
        <div class="f"><label for="pj-title">Título</label><input id="pj-title" name="title" type="text" maxlength="80" placeholder="Reforma completa de baño en piso" required></div>
        <div class="f2">
          <div class="f"><label for="pj-gremio">Gremio</label><select id="pj-gremio" name="gremio" required>${opt(GREMIOS, inv?.gremios[0] || u?.gremios[0] || '', 'Elige un gremio')}</select></div>
          <div class="f"><label for="pj-prov">Provincia</label><select id="pj-prov" name="provincia" required>${opt(PROVINCIAS, u?.provincia || '', 'Elige provincia')}</select></div>
        </div>
        <div class="f2">
          <div class="f"><label for="pj-city">Localidad</label><input id="pj-city" name="ciudad" type="text" maxlength="40" value="${esc(u?.ciudad || '')}" placeholder="Valencia"></div>
          <div class="f"><label for="pj-start">¿Cuándo empieza?</label><input id="pj-start" name="start" type="text" maxlength="30" placeholder="Enero de 2027" required></div>
        </div>
        <div class="f"><label for="pj-budget">Presupuesto aproximado</label><input id="pj-budget" name="budget" type="text" maxlength="40" placeholder="6.500 – 8.000 €" required></div>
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
  </section>${footer()}`;
}

/* =========================================================
   Mi panel
   ========================================================= */
export function panel() {
  const u = me();
  const r = rating(u.id);
  const comp = completeness(u);
  const mineJobs = state.jobs.filter((j) => j.by === u.id).sort((a, b) => b.date.localeCompare(a.date));
  const applied = state.jobs.filter((j) => j.applicants.some((a) => a.by === u.id) && j.by !== u.id);
  const pending = mineJobs.reduce((s, j) => s + (j.status === 'abierto' ? j.applicants.length : 0), 0);
  const toRate = mineJobs.filter((j) => j.status === 'asignado' || (j.status === 'terminado' && !j.rated));

  const mineRows = mineJobs.length
    ? mineJobs.map((j) => {
        const a = j.assignedTo ? company(j.assignedTo) : null;
        const next = j.status === 'abierto'
          ? `<a class="btn line sm" href="#trabajo-${j.id}"><span>${j.applicants.length ? `Ver ${j.applicants.length} ${j.applicants.length === 1 ? 'solicitud' : 'solicitudes'}` : 'Ver'}</span></a>`
          : j.status === 'asignado'
            ? `<button class="btn sm" type="button" data-act="finish" data-job="${j.id}"><span>Terminar y valorar</span><i class="chip">${icon('star', 14)}</i></button>`
            : j.rated ? `<span class="hint ok">${icon('check', 15)}Valorado</span>` : `<button class="btn sm" type="button" data-act="rate" data-job="${j.id}"><span>Valorar</span><i class="chip">${icon('star', 14)}</i></button>`;
        return `<li><a class="t" href="#trabajo-${j.id}"><b>${esc(j.title)}</b><small>${statusChip(j)} ${a ? `con ${esc(a.name)}` : `${place(j)} · ${ago(j.date)}`}</small></a>${next}</li>`;
      }).join('')
    : `<li class="none"><p>Todavía no has publicado ningún trabajo.</p>${linkBtn('Publicar el primero', '#publicar', 'sm')}</li>`;

  const appliedRows = applied.length
    ? applied.map((j) => {
        const st = j.assignedTo === u.id ? '<span class="st done">Te lo han asignado</span>' : j.status === 'abierto' ? '<span class="st open">Esperando respuesta</span>' : '<span class="st busy">Asignado a otro socio</span>';
        return `<li><a class="t" href="#trabajo-${j.id}"><b>${esc(j.title)}</b><small>${st} ${esc(company(j.by)?.name || '')}</small></a><a class="btn line sm" href="#trabajo-${j.id}"><span>Ver</span></a></li>`;
      }).join('')
    : `<li class="none"><p>No te has apuntado a ningún trabajo todavía.</p>${linkBtn('Ver el tablón', '#trabajos', 'sm')}</li>`;

  const rs = reviewsOf(u.id).slice(0, 3);
  return `<section class="page">
    <div class="wrap">
      <header class="page-h">
        <div class="hello">${avatar(u, 'lg')}<div><p class="kicker">Mi panel</p><h1>Hola, ${esc(u.name)}</h1></div></div>
        ${linkBtn('Publicar un trabajo', '#publicar')}
      </header>
      <ul class="tiles">
        <li class="neo"><span>Solicitudes por revisar</span><b>${pending}</b></li>
        <li class="neo"><span>Trabajos publicados</span><b>${mineJobs.length}</b></li>
        <li class="neo"><span>Trabajos a los que me apunté</span><b>${applied.length}</b></li>
        <li class="neo"><span>Mis estrellas</span><b>${r.n ? r.avg.toFixed(1).replace('.', ',') : '–'}</b>${r.n ? stars(r.avg) : '<small>Sin valoraciones</small>'}</li>
      </ul>
      ${toRate.length ? `<p class="alert soft">${icon('star', 18)}Tienes ${toRate.length} ${toRate.length === 1 ? 'obra pendiente' : 'obras pendientes'} de cerrar y valorar. Tus estrellas ayudan al resto de socios.</p>` : ''}
      <div class="panel-grid">
        <div class="col">
          <article class="neo block"><h2>Trabajos que he publicado</h2><ul class="rows">${mineRows}</ul></article>
          <article class="neo block"><h2>Trabajos a los que me he apuntado</h2><ul class="rows">${appliedRows}</ul></article>
        </div>
        <div class="col">
          <article class="neo block ficha">
            <h2>Mi ficha</h2>
            <div class="meter" role="img" aria-label="Ficha completa al ${comp.pct} por ciento"><i style="width:${comp.pct}%"></i></div>
            <p class="hint"><b>${comp.pct} %</b> completa. ${comp.todo.length ? 'Te falta: ' + comp.todo.slice(0, 3).join(', ').toLowerCase() + '.' : 'Tu ficha está lista para convencer.'}</p>
            <div class="row"><a class="btn sm" href="#mi-ficha"><span>Editar ficha</span><i class="chip">${icon('edit', 14)}</i></a><a class="btn line sm" href="#socio-${u.id}"><span>Ver cómo me ven</span></a></div>
          </article>
          <article class="neo block">
            <h2>Mi plan ${planBadge(u) || '<span class="badge">Gratis</span>'}</h2>
            <p class="hint">${u.plan === 'gratis' ? 'Con Premium y VIP sales antes en el directorio.' : 'Sales destacado en el directorio de socios.'}</p>
            <a class="btn line sm" href="#planes"><span>Ver planes</span></a>
          </article>
          <article class="neo block"><h2>Lo que dicen de mí</h2>
            ${rs.length ? `<ul class="reviews mini">${rs.map((x) => `<li><div class="r-top">${stars(x.stars)}<small>${esc(company(x.from)?.name || '')}</small></div><p>${esc(x.text)}</p></li>`).join('')}</ul>` : `<p class="hint">Aquí verás las estrellas que te pongan los socios que te contraten.</p>`}
          </article>
          <button type="button" class="textlink out" data-act="logout">${icon('logout', 16)}Salir de la cuenta</button>
        </div>
      </div>
    </div>
  </section>${footer()}`;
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
        <p class="kicker">Entrada gratuita</p>
        <h1>Entra al club en <em>un minuto</em></h1>
        <p class="lead">Solo pedimos lo justo para montar tu ficha. El resto lo completas cuando quieras.</p>
        <ul class="pill-list">
          <li>${icon('eye', 20)}<div><b>Transparencia</b><span>Condiciones claras desde el primer mensaje.</span></div></li>
          <li>${icon('truth', 20)}<div><b>Honestidad</b><span>Se dice siempre la verdad.</span></div></li>
          <li>${icon('shield', 20)}<div><b>Trabajar bien</b><span>Las estrellas lo dejan por escrito.</span></div></li>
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
          <div class="f"><label for="al-gremio">Tu gremio principal</label><select id="al-gremio" name="gremio" required>${opt(GREMIOS, '', 'Elige un gremio')}</select></div>
          <div class="f"><label for="al-prov">Provincia</label><select id="al-prov" name="provincia" required>${opt(PROVINCIAS, '', 'Elige provincia')}</select></div>
        </div>
        <div class="f"><label for="al-email">Correo de contacto</label><input id="al-email" name="email" type="email" maxlength="80" placeholder="hola@tuempresa.es" autocomplete="email" required></div>
        <label class="check" for="al-ok"><input id="al-ok" name="ok" type="checkbox" required><i>${icon('check', 14)}</i><span>Me comprometo con los tres pilares del club: <b>transparencia</b>, <b>honestidad</b> y <b>trabajar bien</b>.</span></label>
        <p class="err" id="al-err" role="alert" hidden></p>
        <div class="actions">${btn('Crear mi ficha gratis', 'type="submit"', 'lg block')}</div>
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
  return `<section class="page narrow">
    <div class="wrap">
      <a class="backlink" href="#panel">${icon('back', 16)}Mi panel</a>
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
        <fieldset class="picks"><legend>Gremios</legend>${gchecks}</fieldset>
        <div class="f2">
          <div class="f"><label for="mf-prov">Provincia</label><select id="mf-prov" name="provincia" required>${opt(PROVINCIAS, u.provincia)}</select></div>
          <div class="f"><label for="mf-city">Localidad</label><input id="mf-city" name="ciudad" type="text" maxlength="40" value="${esc(u.ciudad)}"></div>
        </div>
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
  </section>${footer()}`;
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
