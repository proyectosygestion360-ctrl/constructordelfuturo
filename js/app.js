// Arranque, rutas y acciones.
import { PLANS } from './data.js';
import { state, save, adopt, reset, me, company, job, post, clientReq, level, earlyLeft, MAX_TAKERS, threadWith, slug, uniqueId } from './store.js';
import { toast, openModal, closeModal, readImage } from './ui.js';
import { startHero, stopHero } from './hero.js';
import * as V from './views.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');

const fresh = () => ({
  socios: { q: '', gremio: '', zona: '', sistema: '', tipo: '', sort: 'reco', avail: false },
  jobs: { q: '', kind: '', gremio: '', zona: '', mode: '' },
  posts: { cat: '' },
});
let filters = fresh();
let drafts = {};        // lo que se está escribiendo en un formulario, por id de campo
let invite = null;      // socio al que se le está pasando un trabajo
let after = null;       // a dónde ir después de darse de alta
let postPhoto = null;   // foto que se va a publicar en la comunidad
let lastRoute = '';

// La web es pública. Todo lo demás es la plataforma y pide estar dado de alta.
const PUBLIC = ['inicio', 'decalogo', 'razones', 'planes', 'alta'];
const SIMPLE = [...PUBLIC, 'panel', 'comunidad', 'socios', 'trabajos', 'publicar', 'clientes', 'mensajes', 'mi-ficha'];

function parse() {
  const h = decodeURIComponent(location.hash.replace(/^#/, ''));
  if (!h) return { name: 'inicio' };
  if (SIMPLE.includes(h)) return { name: h };
  const m = h.match(/^(socio|trabajo|chat)-(.+)$/);
  if (m) return { name: m[1], id: m[2] };
  return { name: 'inicio', anchor: h };
}

const go = (hash) => { if (location.hash === '#' + hash) render(); else location.hash = hash; };

function persist() {
  if (!save()) toast('No se ha podido guardar en este navegador. Prueba con fotos más pequeñas.');
}

/* ---------- pintar ---------- */
function render() {
  const route = parse();
  if (!PUBLIC.includes(route.name) && !me()) {
    after = location.hash.slice(1);
    toast('Firma el decálogo para entrar en la plataforma. Es gratis.');
    return go('alta');
  }
  if (route.name === 'alta' && me()) return go('panel');

  if (route.name === 'chat') {
    const t = threadWith(route.id);
    if (t && t.seen !== t.msgs.length) { t.seen = t.msgs.length; save(); }
  }

  const html = {
    inicio: () => V.landing(),
    decalogo: () => V.decalogo(),
    razones: () => V.razones(),
    planes: () => V.planes(),
    alta: () => V.alta(),
    panel: () => V.panel(),
    comunidad: () => V.comunidad(filters.posts, postPhoto),
    socios: () => V.socios(filters.socios),
    socio: () => V.socio(route.id),
    trabajos: () => V.trabajos(filters.jobs),
    trabajo: () => V.trabajo(route.id),
    publicar: () => V.publicar(invite),
    clientes: () => V.clientes(),
    mensajes: () => V.mensajes(null),
    chat: () => V.mensajes(route.id),
    'mi-ficha': () => V.miFicha(),
  }[route.name]();

  // Dentro de la plataforma manda el menú lateral; en la web, la barra de arriba.
  const shell = me() && route.name !== 'inicio' ? 'app' : 'web';
  const key = route.name + (route.id || '');
  const changed = key !== lastRoute;
  const y = window.scrollY;
  view.innerHTML = html;
  view.dataset.route = route.name;
  document.body.dataset.route = route.name;
  document.body.dataset.shell = shell;
  $('#nav').innerHTML = V.nav(route, shell);
  $('#tabbar').innerHTML = V.tabbar(route, shell);
  applyDrafts();
  syncJobForm();

  if (changed) {
    lastRoute = key;
    if (route.name !== 'publicar') invite = null;
  }
  if (route.anchor) requestAnimationFrame(() => document.getElementById(route.anchor)?.scrollIntoView({ behavior: 'instant' }));
  else window.scrollTo(0, changed ? 0 : y);
  if (route.name === 'chat') scrollChat();
  if (route.name === 'inicio') startHero(); else stopHero();
  document.title = titleFor(route);
}

function titleFor(r) {
  const base = 'El Club del Constructor';
  const t = {
    decalogo: 'Decálogo', razones: '30 razones', planes: 'Planes', alta: 'Entrar al club', panel: 'Inicio', comunidad: 'Comunidad', socios: 'Socios',
    trabajos: 'Bolsa de trabajo', publicar: 'Publicar un trabajo', clientes: 'Solicitudes de clientes', mensajes: 'Mensajes', chat: 'Mensajes', 'mi-ficha': 'Mi ficha',
  }[r.name];
  if (r.name === 'socio') return `${company(r.id)?.name || 'Socio'} · ${base}`;
  if (r.name === 'trabajo') return `${job(r.id)?.title || 'Trabajo'} · ${base}`;
  return t ? `${t} · ${base}` : `${base} · Mallorca`;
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

function scrollChat() {
  const m = $('#msgs');
  if (m) m.scrollTop = m.scrollHeight;
}

function syncJobForm() {
  const row = $('#pj-com-row');
  if (row) row.hidden = !$('#pj-mode-com')?.checked;
}

/* ---------- borradores de formularios ---------- */
const val = (el) => (/checkbox|radio/.test(el.type) ? el.checked : el.value);

function applyDrafts() {
  for (const [id, v] of Object.entries(drafts)) {
    const el = document.getElementById(id);
    if (!el || !el.closest('form')) continue;
    if (/checkbox|radio/.test(el.type)) el.checked = v;
    else el.value = v;
  }
}

function clearDrafts(form) {
  form.querySelectorAll('[id]').forEach((el) => delete drafts[el.id]);
}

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

/* ---------- acciones de botones ---------- */
const actions = {
  'close-modal': () => closeModal(),

  menu(el) {
    const nav = el.closest('.nav');
    const open = nav.classList.toggle('open');
    el.setAttribute('aria-expanded', open);
    el.setAttribute('aria-label', open ? 'Cerrar el menú' : 'Abrir el menú');
  },

  scroll(el) {
    const to = el.dataset.to;
    if (parse().name !== 'inicio') return go(to);
    document.getElementById(to)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  },

  'demo-login'(el) {
    closeModal();
    state.me = 'nivelia';
    persist();
    toast('Estás dentro como Nivelia Reformas, una cuenta de ejemplo con plan VIP.');
    go(el.dataset.go || after || 'panel');
    after = null;
  },

  logout() {
    state.me = null;
    persist();
    go('inicio');
  },

  reset() {
    reset();
    filters = fresh();
    drafts = {};
    postPhoto = null;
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

  'post-cat'(el) {
    filters.posts.cat = el.dataset.cat;
    el.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
    refreshResults('posts');
  },

  /** En la demo se cambia de plan sin pagar, para enseñar qué abre cada uno. */
  'set-plan'(el) {
    const p = PLANS.find((x) => x.id === el.dataset.plan);
    if (!p || !me()) return;
    me().plan = p.id;
    persist();
    toast(`Ahora ves la plataforma con el plan ${p.name}. Es una demo: no se cobra nada.`, p.level ? { href: '#clientes', label: 'Ver clientes' } : undefined);
    render();
  },

  like(el) {
    const p = post(el.dataset.id);
    if (!p) return;
    const i = p.likes.indexOf(state.me);
    if (i < 0) p.likes.push(state.me); else p.likes.splice(i, 1);
    persist();
    refreshPost(p.id);
  },

  'drop-post-photo'() {
    postPhoto = null;
    render();
  },

  'client-form'() {
    openModal(V.clientModal(), { mid: true });
  },

  'take-client'(el) {
    const r = clientReq(el.dataset.id);
    if (!r || level() < 1 || (earlyLeft(r) > 0 && level() < 2)) return;
    openModal(V.takeModal(r));
  },

  message(el) {
    if (!requireMe('chat-' + el.dataset.id)) return;
    threadWith(el.dataset.id, true);
    persist();
    go('chat-' + el.dataset.id);
  },

  invite(el) {
    if (!requireMe('socio-' + el.dataset.id)) return;
    invite = el.dataset.id;
    go('publicar');
  },

  assign(el) {
    const j = job(el.dataset.job);
    const c = company(el.dataset.id);
    if (!j || !c) return;
    j.status = 'asignado';
    j.assignedTo = c.id;
    const t = threadWith(c.id, true);
    t.msgs.push({ from: state.me, text: `Te he asignado el trabajo «${j.title}». Hablamos por aquí para cerrar los detalles.`, date: new Date().toISOString() });
    persist();
    toast(`Trabajo asignado a ${c.name}.`);
    render();
  },

  finish(el) {
    const j = job(el.dataset.job);
    if (!j) return;
    j.status = 'terminado';
    persist();
    render();
    openModal(V.rateModal(j));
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
    me().gallery.splice(Number(el.dataset.i), 1);
    persist();
    render();
  },
};

/* ---------- formularios ---------- */
const forms = {
  alta(form, d) {
    const name = d.get('name').trim();
    const email = d.get('email').trim();
    const signer = d.get('signer').trim();
    if (name.length < 2) return fail('al-err', 'Escribe el nombre de tu empresa.');
    if (!d.get('gremio')) return fail('al-err', 'Elige tu oficio principal.');
    if (!d.get('zona')) return fail('al-err', 'Elige tu municipio.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail('al-err', 'Revisa el correo: le falta algo.');
    if (signer.length < 5) return fail('al-err', 'Escribe el nombre y los apellidos de quien firma el decálogo.');
    if (!d.get('ok')) return fail('al-err', 'Para entrar hay que firmar el decálogo: marca la casilla.');
    const id = uniqueId(slug(name), state.companies);
    const now = new Date().toISOString();
    state.companies.push({
      id, name, type: d.get('type'), gremios: [d.get('gremio')], sistemas: ['tradicional'], zona: d.get('zona'),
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

  ficha(form, d) {
    const u = me();
    const name = d.get('name').trim();
    const gremios = d.getAll('gremios');
    if (name.length < 2) return fail('mf-err', 'El nombre no puede quedar vacío.');
    if (!gremios.length) return fail('mf-err', 'Marca al menos un oficio.');
    Object.assign(u, {
      name, about: d.get('about').trim(), gremios, sistemas: d.getAll('sistemas'),
      services: d.get('services').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 8),
      zona: d.get('zona'),
      size: d.get('size'), years: Math.max(0, Math.min(80, Number(d.get('years')) || 0)),
      web: d.get('web').trim().replace(/^https?:\/\//, ''), phone: d.get('phone').trim(),
      status: d.get('status').trim(), available: !!d.get('available'),
    });
    persist();
    clearDrafts(form);
    toast('Ficha guardada.', { href: '#socio-' + u.id, label: 'Ver mi ficha' });
    render();
  },

  job(form, d) {
    const title = d.get('title').trim();
    const desc = d.get('desc').trim();
    if (title.length < 6) return fail('pj-err', 'Ponle un título que se entienda, por ejemplo «Reforma de baño en piso».');
    if (!d.get('gremio') || !d.get('zona')) return fail('pj-err', 'Elige el oficio y el municipio.');
    if (!d.get('start').trim() || !d.get('budget').trim()) return fail('pj-err', 'Indica cuándo empieza y un presupuesto aproximado.');
    if (desc.length < 20) return fail('pj-err', 'Cuenta el trabajo con un poco más de detalle.');
    const mode = d.get('mode');
    const id = uniqueId(slug(title), state.jobs);
    const j = {
      id, kind: d.get('kind'), title, gremio: d.get('gremio'), zona: d.get('zona'),
      budget: d.get('budget').trim(), start: d.get('start').trim(), mode,
      commission: mode === 'comision' ? Math.max(1, Math.min(30, Number(d.get('commission')) || 0)) || null : null,
      by: state.me, status: 'abierto', date: new Date().toISOString(), desc, applicants: [], assignedTo: null, rated: false,
    };
    state.jobs.push(j);
    if (invite && company(invite)) {
      threadWith(invite, true).msgs.push({ from: state.me, text: `Te propongo este trabajo: «${title}» (${j.budget}, ${j.zona}). Está en la bolsa con todos los detalles.`, date: new Date().toISOString() });
    }
    const invited = invite;
    invite = null;
    persist();
    clearDrafts(form);
    toast(invited ? `Enviado a ${company(invited).name} y publicado en la bolsa.` : 'Trabajo publicado en la bolsa.');
    go('trabajo-' + id);
    demoApplicants(id, invited);
  },

  apply(form, d) {
    if (!requireMe()) return;
    const j = job(form.dataset.job);
    const msg = d.get('msg').trim();
    if (!j) return;
    if (msg.length < 10) return $('#ap-msg').focus();
    j.applicants.push({ by: state.me, msg, date: new Date().toISOString() });
    persist();
    clearDrafts(form);
    toast('Solicitud enviada.');
    render();
  },

  msg(form, d) {
    const text = d.get('text').trim();
    if (!text) return;
    threadWith(form.dataset.id, true).msgs.push({ from: state.me, text, date: new Date().toISOString() });
    persist();
    clearDrafts(form);
    $('#thread').innerHTML = V.chatBody(form.dataset.id);
    scrollChat();
    $('#m-text')?.focus();
  },

  rate(form, d) {
    const j = job(form.dataset.job);
    const text = d.get('text').trim();
    if (!j) return;
    if (text.length < 8) return fail('rt-err', 'Escribe una frase para que sirva a otros socios.');
    state.reviews.push({ id: 'r' + Date.now().toString(36), to: j.assignedTo, from: state.me, stars: Number(d.get('stars')) || 5, text, job: j.title, date: new Date().toISOString() });
    j.status = 'terminado';
    j.rated = true;
    persist();
    clearDrafts(form);
    closeModal();
    toast('Valoración publicada. Gracias por cuidar el club.', { href: '#socio-' + j.assignedTo, label: 'Verla' });
    render();
  },

  post(form, d) {
    const text = d.get('text').trim();
    if (text.length < 10) return fail('co-err', 'Cuéntalo con un poco más de detalle para que los socios puedan responder.');
    const p = { id: 'p' + Date.now().toString(36), by: state.me, cat: d.get('cat') || 'obras', date: new Date().toISOString(), likes: [], comments: [], text, photo: postPhoto };
    state.posts.push(p);
    if (!save()) {
      state.posts.pop();
      return fail('co-err', 'La foto no cabe en este navegador. Prueba con una más pequeña.');
    }
    postPhoto = null;
    filters.posts.cat = '';
    clearDrafts(form);
    toast('Publicado en la comunidad.');
    render();
    demoReply(p.id);
  },

  comment(form, d) {
    const p = post(form.dataset.id);
    const text = d.get('text').trim();
    if (!p || !text) return;
    p.comments.push({ by: state.me, text, date: new Date().toISOString() });
    persist();
    clearDrafts(form);
    refreshPost(p.id);
  },

  /** Lo que rellena un cliente en la portada entra como solicitud en la plataforma. */
  client(form, d) {
    const what = d.get('what').trim();
    if (what.length < 15) return fail('cf-err', 'Cuéntanos un poco más de la obra: qué es y de qué tamaño.');
    if (!d.get('gremio') || !d.get('zona')) return fail('cf-err', 'Elige el tipo de obra y el municipio.');
    if (d.get('name').trim().length < 2 || d.get('contact').trim().length < 6) return fail('cf-err', 'Déjanos tu nombre y un teléfono o correo para presentarte a las empresas.');
    const first = what.split(/[.\n]/)[0].trim();
    const r = {
      id: 'c' + Date.now().toString(36), title: first.length > 64 ? first.slice(0, 61).trimEnd() + '…' : first, gremio: d.get('gremio'), zona: d.get('zona'),
      budget: d.get('budget'), when: d.get('when').trim() || 'Sin fecha cerrada', origin: 'Web del club', date: new Date().toISOString(), early: true, takers: [], desc: what,
      contact: { name: d.get('name').trim(), via: d.get('contact').trim() },
    };
    state.clientReqs.push(r);
    persist();
    clearDrafts(form);
    openModal(V.clientDone(r));
    if (parse().name === 'clientes') render();
  },

  take(form) {
    const r = clientReq(form.dataset.id);
    if (!r || r.takers.includes(state.me) || r.takers.length >= MAX_TAKERS) return closeModal();
    r.takers.push(state.me);
    persist();
    closeModal();
    toast('Apuntado. El club te pasa el contacto del cliente.');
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
    ...pool.filter((c) => c.gremios.includes(j.gremio) && c.zona === j.zona),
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
      postPhoto = await readImage(files[0], 1100, 0.78);
      return render();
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
};

document.addEventListener('click', (e) => {
  // el menú de móvil se cierra al elegir un enlace o al tocar fuera
  if (!e.target.closest('.menu-b') && (e.target.closest('.links a, .links button') || !e.target.closest('.nav'))) closeMenu();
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
  if (el.dataset.filter) {
    filters[el.dataset.filter][el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value;
    return refreshResults(el.dataset.filter);
  }
  if (el.type === 'file') return;
  if (el.id && el.closest('form')) {
    if (el.type === 'radio') el.form.querySelectorAll(`input[name="${el.name}"]`).forEach((r) => (drafts[r.id] = r.checked));
    else drafts[el.id] = val(el);
  }
  if (el.name === 'mode') syncJobForm();
});

document.addEventListener('change', (e) => {
  if (e.target.dataset.upload) upload(e.target);
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if ($('#modal-root').classList.contains('open')) closeModal();
  else closeMenu();
});

addEventListener('hashchange', () => { closeModal(); render(); });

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

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ state, drafts, filters }));
if (hot?.ready) hot.ready(start);
else start(hot?.data ?? {});
