// Arranque, rutas y acciones.
import { state, save, adopt, reset, me, company, job, threadWith, slug, uniqueId } from './store.js';
import { toast, openModal, closeModal, readImage } from './ui.js';
import * as V from './views.js';

const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');

const fresh = () => ({
  socios: { q: '', gremio: '', prov: '', tipo: '', sort: 'reco', avail: false },
  jobs: { q: '', kind: '', gremio: '', prov: '', mode: '' },
});
let filters = fresh();
let drafts = {};        // lo que se está escribiendo en un formulario, por id de campo
let invite = null;      // socio al que se le está pasando un trabajo
let after = null;       // a dónde ir después de darse de alta
let lastRoute = '';

const PRIVATE = ['panel', 'mensajes', 'chat', 'publicar', 'mi-ficha'];
const SIMPLE = ['inicio', 'socios', 'trabajos', 'publicar', 'panel', 'mensajes', 'planes', 'mi-ficha', 'alta'];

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
  if (PRIVATE.includes(route.name) && !me()) {
    after = location.hash.slice(1);
    toast('Crea tu ficha gratis para continuar.');
    return go('alta');
  }
  if (route.name === 'alta' && me()) return go('panel');

  if (route.name === 'chat') {
    const t = threadWith(route.id);
    if (t && t.seen !== t.msgs.length) { t.seen = t.msgs.length; save(); }
  }

  const html = {
    inicio: () => V.landing(),
    socios: () => V.socios(filters.socios),
    socio: () => V.socio(route.id),
    trabajos: () => V.trabajos(filters.jobs),
    trabajo: () => V.trabajo(route.id),
    publicar: () => V.publicar(invite),
    panel: () => V.panel(),
    mensajes: () => V.mensajes(null),
    chat: () => V.mensajes(route.id),
    planes: () => V.planes(),
    'mi-ficha': () => V.miFicha(),
    alta: () => V.alta(),
  }[route.name]();

  const key = route.name + (route.id || '');
  const changed = key !== lastRoute;
  const y = window.scrollY;
  view.innerHTML = html;
  view.dataset.route = route.name;
  document.body.dataset.route = route.name;
  $('#nav').innerHTML = V.nav(route);
  $('#tabbar').innerHTML = V.tabbar(route);
  applyDrafts();
  syncJobForm();

  if (changed) {
    lastRoute = key;
    if (route.name !== 'publicar') invite = null;
  }
  if (route.anchor) requestAnimationFrame(() => document.getElementById(route.anchor)?.scrollIntoView({ behavior: 'instant' }));
  else window.scrollTo(0, changed ? 0 : y);
  if (route.name === 'chat') scrollChat();
  document.title = titleFor(route);
}

function titleFor(r) {
  const base = 'Club del Constructor';
  const t = { socios: 'Socios', trabajos: 'Trabajos', publicar: 'Publicar un trabajo', panel: 'Mi panel', mensajes: 'Mensajes', chat: 'Mensajes', planes: 'Planes', 'mi-ficha': 'Mi ficha', alta: 'Entrar al club' }[r.name];
  if (r.name === 'socio') return `${company(r.id)?.name || 'Socio'} · ${base}`;
  if (r.name === 'trabajo') return `${job(r.id)?.title || 'Trabajo'} · ${base}`;
  return t ? `${t} · ${base}` : base;
}

function refreshResults(scope) {
  const el = $('#results');
  if (el) el.innerHTML = scope === 'socios' ? V.sociosResults(filters.socios) : V.jobsResults(filters.jobs);
  const count = $('#count');
  if (count && scope === 'socios') count.innerHTML = V.sociosCount(filters.socios);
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
  toast('Crea tu ficha gratis para continuar.');
  go('alta');
  return false;
}

/* ---------- acciones de botones ---------- */
const actions = {
  'close-modal': () => closeModal(),

  scroll(el) {
    const to = el.dataset.to;
    if (parse().name !== 'inicio') return go(to);
    document.getElementById(to)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  },

  'demo-login'() {
    state.me = 'nivelia';
    persist();
    toast('Estás dentro como Nivelia Reformas, una cuenta de ejemplo.');
    go(after || 'panel');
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

  'notify-plan'(el) {
    state.notifyPlan = el.dataset.plan;
    persist();
    toast('Hecho. Te avisaremos cuando salga ese plan.');
    render();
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
    if (name.length < 2) return fail('al-err', 'Escribe el nombre de tu empresa.');
    if (!d.get('gremio')) return fail('al-err', 'Elige tu gremio principal.');
    if (!d.get('provincia')) return fail('al-err', 'Elige tu provincia.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail('al-err', 'Revisa el correo: le falta algo.');
    if (!d.get('ok')) return fail('al-err', 'Para entrar hay que comprometerse con los tres pilares.');
    const id = uniqueId(slug(name), state.companies);
    state.companies.push({
      id, name, type: d.get('type'), gremios: [d.get('gremio')], provincia: d.get('provincia'), ciudad: d.get('provincia'),
      size: d.get('type') === 'autonomo' ? '1' : '2-5', years: 1, plan: 'gratis', verified: false, available: true, status: 'Disponible',
      hue: Math.floor(Math.random() * 360), joined: new Date().toISOString(), web: '', phone: '', email, about: '', services: [],
      logo: null, cover: null, gallery: [],
    });
    state.me = id;
    persist();
    clearDrafts(form);
    toast('Ya estás dentro. Completa tu ficha para recibir trabajo.');
    go(after || 'mi-ficha');
    after = null;
  },

  ficha(form, d) {
    const u = me();
    const name = d.get('name').trim();
    const gremios = d.getAll('gremios');
    if (name.length < 2) return fail('mf-err', 'El nombre no puede quedar vacío.');
    if (!gremios.length) return fail('mf-err', 'Marca al menos un gremio.');
    Object.assign(u, {
      name, about: d.get('about').trim(), gremios,
      services: d.get('services').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 8),
      provincia: d.get('provincia'), ciudad: d.get('ciudad').trim() || d.get('provincia'),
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
    if (!d.get('gremio') || !d.get('provincia')) return fail('pj-err', 'Elige el gremio y la provincia.');
    if (!d.get('start').trim() || !d.get('budget').trim()) return fail('pj-err', 'Indica cuándo empieza y un presupuesto aproximado.');
    if (desc.length < 20) return fail('pj-err', 'Cuenta el trabajo con un poco más de detalle.');
    const mode = d.get('mode');
    const id = uniqueId(slug(title), state.jobs);
    const j = {
      id, kind: d.get('kind'), title, gremio: d.get('gremio'), provincia: d.get('provincia'), ciudad: d.get('ciudad').trim() || d.get('provincia'),
      budget: d.get('budget').trim(), start: d.get('start').trim(), mode,
      commission: mode === 'comision' ? Math.max(1, Math.min(30, Number(d.get('commission')) || 0)) || null : null,
      by: state.me, status: 'abierto', date: new Date().toISOString(), desc, applicants: [], assignedTo: null, rated: false,
    };
    state.jobs.push(j);
    if (invite && company(invite)) {
      threadWith(invite, true).msgs.push({ from: state.me, text: `Te propongo este trabajo: «${title}» (${j.budget}, ${j.ciudad}). Está en el tablón con todos los detalles.`, date: new Date().toISOString() });
    }
    const invited = invite;
    invite = null;
    persist();
    clearDrafts(form);
    toast(invited ? `Enviado a ${company(invited).name} y publicado en el tablón.` : 'Trabajo publicado en el tablón.');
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
};

/** En la demo no hay más gente conectada: simulamos que dos socios del gremio se apuntan. */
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
    ...pool.filter((c) => c.gremios.includes(j.gremio) && c.provincia === j.provincia),
    ...pool.filter((c) => c.gremios.includes(j.gremio)),
    ...pool.filter((c) => c.provincia === j.provincia),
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

/* ---------- fotos ---------- */
async function upload(input) {
  const u = me();
  const kind = input.dataset.upload;
  const files = [...input.files];
  input.value = '';
  if (!u || !files.length) return;
  try {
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
document.addEventListener('click', (e) => {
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
  if (e.key === 'Escape' && $('#modal-root').classList.contains('open')) closeModal();
});

addEventListener('hashchange', () => { closeModal(); render(); });

// Exportar la página como texto: que salgan todos los socios y no solo los filtrados.
addEventListener('claude:export', (e) => {
  if (parse().name !== 'socios') return;
  e.detail?.setRows?.('#results', state.companies.map((c) => ({ Socio: c.name, Tipo: c.type, Provincia: c.provincia, Gremios: c.gremios.join(', '), Web: c.web })));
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

