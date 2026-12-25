// La página web de una empresa del club: /empresa/su-nombre
// Se dibuja con su ficha (fotos, servicios, opiniones) y lo que ha elegido en «Mi página web».
// Con ?previa se pinta lo que manda el editor de la plataforma, sin publicar nada.
import { GREMIOS, ZONAS, DECALOGO } from './data.js';
import { pagina } from './contador.js';
import { alcance, llegaLejos } from './campos.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ico = (d, t = 18) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const FLE = '<path d="M5 12h14M13 6l6 6-6 6"/>', TEL = '<path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = new URLSearchParams(location.search);
const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const slug = (q.get('e') || location.pathname.replace(/^\/empresa\/?/, '').replace(/(\.html)?\/?$/, '')).toLowerCase();

/* ---------- datos ---------- */
const valor = (v) => {
  if (!v) return null;
  if ('mapValue' in v) return campos(v.mapValue.fields);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(valor);
  if ('integerValue' in v) return Number(v.integerValue);
  return Object.values(v)[0];
};
const campos = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, valor(v)]));
let P, REG;
async function leer(ruta) {
  const base = local ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com';
  const r = await fetch(`${base}/v1/projects/${P}/databases/(default)/documents/${ruta}`);
  if (r.status === 403 || r.status === 404) return null;
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
async function cargar() {
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return null;
  const { FIREBASE, REGION } = await import('./firebase-config.js');
  P = local ? 'demo-club' : FIREBASE.projectId; REG = REGION || 'europe-southwest1';
  const p = await leer(`paginas/${slug}`);
  if (!p) return null;
  const pagina = campos(p.fields);
  const [s, v] = await Promise.all([leer(`socios/${pagina.uid}`), leer(`socios/${pagina.uid}/valoraciones?pageSize=12`).catch(() => null)]);
  if (!s) return null;
  return { pagina, ficha: campos(s.fields), opiniones: (v?.documents || []).map((d) => campos(d.fields)) };
}

/* ---------- fotos de ejemplo, solo mientras la empresa no sube las suyas ---------- */
const R = '/img/web/reformas/', O = '/img/obra/';
const EJEMPLO = [
  [/ba[nñ]o|fontaner|ducha/, R + 'bano'], [/cocina/, R + 'cocina'], [/piscina/, R + 'piscina'], [/impermeab|goter/, O + 'tejado'], [/tejado|cubierta/, R + 'tejado'],
  [/fachada|comunidad|aislam/, O + 'fachada'], [/local|oficina|alba[nñ]il|derrib|demoli/, O + 'interior'], [/estructura|hormig|ciment|excava/, O + 'estructura'],
  [/construc|obra nueva|chalet|ampliaci/, R + 'nueva'], [/suelo|solado|alicat|azulej/, O + 'alicatado'], [/madera|carpint|puerta|persiana/, O + 'carpinteria'],
  [/reforma|vivienda|casa|piso|pintura|pladur|techo|electric|clima|aire|ventana|aluminio|cristal/, R + 'casa'],
];
const plano = (s) => String(s).toLowerCase();
const foto = (s) => (EJEMPLO.find(([re]) => re.test(plano(s)))?.[1] || R + 'casa') + '.webp';
const nombreGremio = (g) => GREMIOS.find((x) => x.id === g)?.name || g;

/* ---------- pintar ---------- */
const resalta = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\*/g, '');
const estrellas = (n) => `<span class="es" role="img" aria-label="${n} de 5 estrellas" style="--n:${n}">★★★★★</span>`;
const coma = (n) => n.toFixed(1).replace('.', ',');
const logo = (f, cls = '') => (f.logo ? `<span class="lg ${cls}"><img src="${esc(f.logo)}" alt=""></span>` : `<span class="lg ${cls}">${esc(f.nombre.split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase())}</span>`);
const opt = (l, sel, primero) => `<option value="">${primero}</option>` + l.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
const cta = (t, attr = '') => `<a class="bt" href="#pedir" ${attr}><span>${t}</span><i>${ico(FLE, 16)}</i></a>`;

export const FRASE = 'Tu obra, *bien hecha*';
let datos, elegido = 0;
export function pintar(d) {
  datos = d;
  const { pagina: p, ficha: f, opiniones = [] } = d;
  const auto = f.tipo === 'autonomo';
  document.documentElement.dataset.fondo = p.fondo || 'claro';
  document.documentElement.dataset.color = p.color || 'ambar';
  $('meta[name=theme-color]').content = p.fondo === 'oscuro' ? '#0F1013' : '#F5F5F7';
  const servicios = (f.servicios?.length ? f.servicios : (f.gremios || []).map(nombreGremio));
  const fotos = f.fotos || [];
  const portada = f.portada || fotos[0] || (f.gremios?.includes('obra-nueva') ? R + 'nueva.webp' : foto(nombreGremio(f.gremios?.[0])));
  const frase = p.frase || FRASE;
  const val = f.valoracion || { suma: 0, n: 0 };
  const media = val.n ? val.suma / val.n : 0;
  const [primera, ...resto] = String(f.sobre || '').split(/(?<=[.!?])\s+/);
  const hechos = [
    f.anos && !new RegExp(`\\b${f.anos}\\b`).test(frase) ? [f.anos, f.anos === 1 ? 'año de oficio' : 'años de oficio'] : null,
    val.n ? [coma(media), val.n === 1 ? 'en 1 opinión' : `en ${val.n} opiniones`] : null,
    f.sinFirma ? null : ['10', 'normas firmadas'],
  ].filter(Boolean);
  const secciones = [['servicios', 'Servicios'], ...(fotos.length ? [['obras', 'Obras']] : []), ...(primera ? [['quien', auto ? 'Quién soy' : 'Quiénes somos']] : []), ...(opiniones.length ? [['opiniones', 'Opiniones']] : [])];
  elegido = 0;

  $('#e').innerHTML = `
  <header class="cab"><a class="yo" href="#inicio">${logo(f)}<b>${esc(f.nombre)}</b></a>
    <nav aria-label="Secciones">${secciones.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</nav>${cta('Pedir presupuesto', 'data-corto="Pedir"')}</header>
  <main>
    <section class="hero" id="inicio">
      <img src="${esc(portada)}" alt="" fetchpriority="high">
      <div class="ht"><p class="zo">${esc(f.zona)}${llegaLejos(f) ? ` · Trabajamos en ${esc(alcance(f))}`.replace('Trabajamos', auto ? 'Trabajo' : 'Trabajamos') : ', Mallorca'}</p><h1>${resalta(frase)}</h1>
        <form class="pi" data-pi><label class="sr" for="pi">¿Qué obra quieres hacer?</label><input id="pi" maxlength="200" placeholder="¿Qué obra quieres hacer?" autocomplete="off"><button class="bt" type="submit"><span>Pedir presupuesto</span><i>${ico(FLE, 16)}</i></button></form></div>
      ${hechos.length ? `<ul class="he">${hechos.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul>` : ''}
    </section>

    <section class="se" id="servicios">
      <h2>${auto ? 'Lo que hago' : 'Lo que hacemos'}</h2>
      <div class="sv"><ol>${servicios.map((s, i) => `<li><button type="button" data-s="${i}" aria-pressed="${i === 0}"><span>${esc(s)}</span></button></li>`).join('')}</ol>
        <figure>${servicios.map((s, i) => `<img src="${foto(s)}" alt="" ${i ? 'loading="lazy"' : 'class="on"'} data-si="${i}">`).join('')}<figcaption><b data-sn>${esc(servicios[0])}</b>${cta('Pedir precio', 'data-sp')}</figcaption></figure></div>
      <p class="nota">Las fotos de esta parte son de ejemplo.</p>
    </section>

    ${fotos.length ? `<section class="se" id="obras"><h2>${auto ? 'Mis obras' : 'Nuestras obras'}</h2><div class="ga n${Math.min(fotos.length, 6)}">${fotos.slice(0, 6).map((x, i) => `<button type="button" data-f="${i}" aria-label="Ampliar la foto ${i + 1}"><img src="${esc(x)}" alt="Obra de ${esc(f.nombre)}" loading="lazy"></button>`).join('')}</div></section>` : ''}

    ${primera ? `<section class="se qu" id="quien">${logo(f, 'xl')}<div><h2>${esc(primera)}</h2>${resto.length ? `<p>${esc(resto.join(' '))}</p>` : ''}</div></section>` : ''}

    ${opiniones.length ? `<section class="se" id="opiniones"><h2>Lo que dicen otras empresas</h2><ul class="op">${opiniones.slice(0, 6).map((o) => `<li>${estrellas(o.estrellas)}<p>${esc(o.texto)}</p></li>`).join('')}</ul><p class="nota">Solo opina quien ha trabajado con ${esc(f.nombre)} dentro del club.</p></section>` : ''}

    ${f.sinFirma ? '' : `<section class="no"><div><img src="/img/emblema-128.png" alt="" width="44" height="44"><h2>Ha firmado las 10 normas del club</h2></div>
      <ul>${[2, 0, 9].map((i) => `<li><b>${esc(DECALOGO[i][0].replace(/\.$/, ''))}</b><span>${esc(DECALOGO[i][1])}</span></li>`).join('')}</ul></section>`}

    <section class="pe" id="pedir">
      <div class="pt"><h2>Cuéntanos <em>tu obra</em></h2><p>Es gratis y no te compromete a nada. ${esc(f.nombre)} te llama o te escribe.</p>
        <ol class="pa"><li>Escribes qué quieres hacer.</li><li>Te llama la empresa y mira tu obra.</li><li>Te da el precio por escrito.</li></ol>${f.telefono ? `<a class="tl" href="tel:${esc(f.telefono.replace(/[^\d+]/g, ''))}">${ico(TEL, 20)}${esc(f.telefono)}</a>` : ''}</div>
      <form data-pedir novalidate>
        <label class="c a"><span>¿Qué necesitas?</span><textarea name="descripcion" rows="3" maxlength="1900" placeholder="Qué hay ahora y qué quieres hacer." required></textarea></label>
        <label class="c"><span>Tipo de obra</span><select name="gremio" required>${opt((f.gremios || []).map((g) => [g, nombreGremio(g)]), f.gremios?.length === 1 ? f.gremios[0] : '', 'Elige una')}</select></label>
        <label class="c"><span>¿Dónde es?</span><select name="zona" required>${opt(ZONAS.map((z) => [z, z]), '', 'Elige municipio')}</select></label>
        <label class="c"><span>Tu nombre</span><input name="nombre" maxlength="80" autocomplete="name" required></label>
        <label class="c"><span>Teléfono</span><input name="telefono" type="tel" maxlength="30" autocomplete="tel" inputmode="tel" required></label>
        <label class="c a"><span>Correo</span><input name="email" type="email" maxlength="160" autocomplete="email" required></label>
        <input class="tr" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="ok a"><input type="checkbox" name="ok" required><span>Acepto la <a href="/#privacidad" target="_blank" rel="noopener">política de privacidad</a> y que El Club del Constructor le dé mis datos a <b>${esc(f.nombre)}</b> para que me contacte.</span></label>
        <p class="er a" role="alert" hidden></p>
        <button class="bt a" type="submit"><span>Enviar</span><i>${ico(FLE, 16)}</i></button>
      </form>
    </section>
  </main>
  <footer class="pie"><span><b>${esc(f.nombre)}</b> · ${esc(f.zona)}, Mallorca</span><a href="/">${'<img src="/img/emblema-128.png" alt="" width="22" height="22">'}Empresa de El Club del Constructor</a><span><a href="/#aviso-legal">Aviso legal</a> · <a href="/#privacidad">Privacidad</a></span></footer>
  <dialog class="zo-d"><button type="button" aria-label="Cerrar"><img alt=""></button></dialog>`;
  if (!q.has('previa')) document.title = `${f.nombre} · Construcción y reformas en ${f.zona}, Mallorca`;
  aparecer();
}

function aparecer() {
  if (quieto() || q.has('previa')) return;
  const ob = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('ya'); ob.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.se, .no, .pe').forEach((s) => { s.classList.add('ap'); ob.observe(s); });
}
function servicio(i) {
  elegido = i;
  $$('[data-s]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === String(i)));
  $$('[data-si]').forEach((x) => { x.loading = 'eager'; x.classList.toggle('on', x.dataset.si === String(i)); });
  $('[data-sn]').textContent = $(`[data-s="${i}"]`).textContent;
}
const baja = () => { $('#pedir').scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' }); };

document.addEventListener('click', (e) => {
  const t = (s) => e.target.closest(s);
  let b;
  if ((b = t('[data-s]'))) return servicio(+b.dataset.s);
  if (t('[data-sp]')) { const a = $('[name=descripcion]'); if (!a.value.trim()) a.value = `${$('[data-sn]').textContent}: `; return; }
  if ((b = t('[data-f]'))) { const d = $('.zo-d'); $('img', d).src = datos.ficha.fotos[+b.dataset.f]; return d.showModal(); }
  if (t('.zo-d')) $('.zo-d').close();
});
document.addEventListener('pointerover', (e) => { const b = e.pointerType === 'mouse' && e.target.closest('[data-s]'); if (b && +b.dataset.s !== elegido) servicio(+b.dataset.s); });
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (e.target.matches('[data-pi]')) {
    const v = $('#pi').value.trim();
    if (v) $('[name=descripcion]').value = v;
    baja();
    setTimeout(() => $(v ? '[name=gremio]' : '[name=descripcion]').focus({ preventScroll: true }), quieto() ? 0 : 700);
    return;
  }
  const form = e.target, d = Object.fromEntries(new FormData(form)), er = $('.er', form), bo = $('[type=submit]', form);
  const mal = (t, c) => { er.textContent = t; er.hidden = false; if (c) form.elements[c].focus(); };
  er.hidden = true;
  if (d.descripcion.trim().length < 15) return mal('Cuéntanos un poco más de la obra, con una frase vale.', 'descripcion');
  for (const [c, t] of [['gremio', 'Elige el tipo de obra.'], ['zona', 'Elige el municipio.'], ['nombre', 'Dinos cómo te llamas.']]) if (d[c].trim().length < 2) return mal(t, c);
  if (d.telefono.replace(/\D/g, '').length < 9) return mal('Revisa el teléfono: le falta algún número.', 'telefono');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email.trim())) return mal('Revisa el correo: le falta algo.', 'email');
  if (!d.ok) return mal('Marca la casilla para poder enviarlo.', 'ok');
  if (q.has('previa')) return mal('Esto es una prueba: aquí no se envía nada.');
  bo.disabled = true; bo.classList.add('va');
  try {
    const url = local ? `http://127.0.0.1:5001/${P}/${REG}/nuevaSolicitud` : `https://${REG}-${P}.cloudfunctions.net/nuevaSolicitud`;
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: {
      empresa: slug, descripcion: d.descripcion.trim(), gremio: d.gremio, zona: d.zona, nombre: d.nombre.trim(), telefono: d.telefono.trim(), email: d.email.trim(), web: d.web, aceptaPrivacidad: true,
      origen: { pagina: slug, fuente: q.get('utm_source') || '', medio: q.get('utm_medium') || '', campana: q.get('utm_campaign') || '', anuncio: q.get('utm_content') || '' },
    } }) });
    const x = await r.json();
    if (x.error) throw Object.assign(new Error(x.error.message), { claro: x.error.status !== 'INTERNAL' });
    form.outerHTML = `<div class="hecho" tabindex="-1"><b>Enviado</b><p>${esc(datos.ficha.nombre)} ya tiene lo que necesitas. Te llamará o te escribirá. Te hemos mandado una copia a tu correo.</p></div>`;
    $('.hecho').focus({ preventScroll: true });
  } catch (err) {
    mal(err.claro ? err.message : 'No se ha podido enviar. Mira tu conexión y vuelve a probar.');
    bo.disabled = false; bo.classList.remove('va');
  }
});

/* ---------- arranque ---------- */
if (q.has('previa')) {
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data?.empresa) { const y = scrollY; pintar(e.data.empresa); scrollTo(0, y); } });
  parent.postMessage({ previaLista: true }, location.origin);
} else {
  const nada = (t, x) => { $('#e').innerHTML = `<div class="nada"><img src="/img/emblema-128.png" alt="" width="56" height="56"><h1>${t}</h1><p>${x}</p><a class="bt" href="/reformas/"><span>Buscar empresa para mi obra</span><i>${ico(FLE, 16)}</i></a></div>`; };
  pagina('empresa');
  cargar().then((d) => { if (d) pintar(d); else nada('Esta página ya no está', 'Puede que la empresa la haya apagado o cambiado de dirección.'); if (location.hash) $(location.hash)?.scrollIntoView(); },
    () => nada('No se ha podido abrir', 'Mira tu conexión y vuelve a cargar la página.'));
}
