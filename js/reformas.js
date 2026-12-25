// Páginas para quien busca una reforma: diapositivas, buscador (qué, dónde, cuándo) y ficha para pedir presupuesto.
import { iniciar, solicitudEnviada } from './medicion.js';
import { paginaSuelta, contarUna } from './contador.js';
import { montarChat, crearCharla, cuerpoCharla, LUZ, esfera } from './chat.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const { tipos, otros } = JSON.parse($('#tipos').textContent);
const tipo = (slug) => tipos.find((t) => t.slug === slug);
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = () => matchMedia('(max-width: 860px)').matches;
const SALE = 'cubic-bezier(.16, 1, .3, 1)';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = (d, t = 20) => `<svg class="i" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const FLE = '<path d="M5 12h14M13 6l6 6-6 6"/>', IZQ = '<path d="M19 12H5M11 6l-6 6 6 6"/>', EX = '<path d="M6 6l12 12M18 6L6 18"/>', OK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';

const pagina = document.body.dataset.tipo || '';
const sel = { slug: pagina, otro: '', zona: '', cuando: '' };

/* De dónde viene: lo que el anuncio pone en el enlace. No se guarda en el navegador. */
const q = new URLSearchParams(location.search);
const origen = {
  pagina: pagina || 'reformas',
  fuente: q.get('utm_source') || (q.has('fbclid') ? 'meta' : q.has('gclid') ? 'google' : ''),
  medio: q.get('utm_medium') || '', campana: q.get('utm_campaign') || '', anuncio: q.get('utm_content') || '',
};
$$('a[data-ir]').forEach((a) => { if (location.search) a.search = location.search; });

paginaSuelta();

/* ---------- diapositivas ---------- */
let actual = $('.dp.on').dataset.dp;
let z = 1, turno = 0, tocado = false;
async function ir(slug) {
  if (slug === actual) return;
  const nueva = $(`[data-dp="${slug}"]`), vieja = $('.dp.on');
  const img = $('img', nueva);
  const mio = ++turno;
  if (!img.src) { img.src = img.dataset.src; }
  try { await img.decode(); } catch { /* se verá cuando cargue */ }
  if (mio !== turno) return;
  actual = slug;
  $$('.minis button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mini === slug));
  nueva.style.zIndex = ++z;
  nueva.classList.add('on');
  const fin = () => { vieja.classList.remove('on'); };
  if (quieto()) return fin();
  $$('.gr b', nueva).forEach((b, i) => b.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 1100, delay: 480 + i * 90, easing: SALE, fill: 'backwards' }));
  img.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1.03)' }], { duration: 2200, easing: SALE });
  $('.gr', vieja).animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(-40px)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished.then((a) => setTimeout(() => a.cancel(), 1100), () => {});
  // barrido con niebla, de derecha a izquierda
  $('.niebla').animate([{ transform: 'translateX(60%)', opacity: 0 }, { opacity: .85, offset: .35 }, { transform: 'translateX(-160%)', opacity: 0 }], { duration: 1250, easing: 'cubic-bezier(.65,0,.35,1)' });
  nueva.animate([{ maskPosition: '0% 0', webkitMaskPosition: '0% 0' }, { maskPosition: '100% 0', webkitMaskPosition: '100% 0' }], { duration: 1250, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' }).finished.then(fin, fin);
}
if (!pagina && !quieto()) {
  setInterval(() => {
    if (tocado || document.hidden || scrollY > innerHeight * .5 || $('.pv:not([hidden])') || $('.ficha').open) return;
    ir(tipos[(tipos.findIndex((t) => t.slug === actual) + 1) % tipos.length].slug);
  }, 5200);
}

/* ---------- buscador ---------- */
const pinta = (k, v, puesto = true) => { const b = $(`[data-v="${k}"]`); b.textContent = v; b.closest('.bc').classList.toggle('ok', puesto); b.closest('.bc').classList.remove('falta'); };
function cerrar() { $$('.pv:not([hidden])').forEach((p) => { p.hidden = true; $('.bf', p.parentElement).setAttribute('aria-expanded', 'false'); }); $('.busca').classList.remove('abierto'); document.body.classList.remove('fondo'); }
function abrir(campo) {
  const c = $(`[data-campo="${campo}"]`), p = $('.pv', c), estaba = !p.hidden;
  cerrar();
  if (estaba) return;
  tocado = true;
  p.hidden = false; $('.bf', c).setAttribute('aria-expanded', 'true');
  $('.busca').classList.add('abierto');
  if (movil()) document.body.classList.add('fondo');
  else if (campo === 'donde') $('[data-zq]').focus({ preventScroll: true });
}
function siguiente() { cerrar(); if (!sel.zona) abrir('donde'); else if (!sel.cuando) abrir('cuando'); }
function elegir(slug, otro = '') {
  sel.slug = slug; sel.otro = otro; tocado = true;
  $$('[data-que], [data-otro]').forEach((b) => b.classList.toggle('on', otro ? b.dataset.otro === otro : b.dataset.que === slug));
  pinta('que', otro ? otros.find(([g]) => g === otro)[1] : tipo(slug).corto);
  $('.hc h1').textContent = otro ? 'Reformas y obras en Mallorca' : tipo(slug).h1;
  $('[data-de]').textContent = otro ? 'tu obra' : tipo(slug).de;
  if (!otro) ir(slug);
}
if (pagina) { $(`[data-que="${pagina}"]`).classList.add('on'); $('[data-campo="que"]').classList.add('ok'); }

const plano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
$('[data-zq]').addEventListener('input', (e) => { const t = plano(e.target.value.trim()); $$('[data-zona]').forEach((b) => { b.parentElement.hidden = !plano(b.dataset.zona).includes(t); }); });
$('[data-zq]').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $$('[data-zona]').find((b) => !b.parentElement.hidden)?.click(); } });

/* calendario */
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
let mes = new Date(hoy.getFullYear(), hoy.getMonth(), 1), dia = null;
function calendario() {
  const a = mes.getFullYear(), m = mes.getMonth(), hueco = (new Date(a, m, 1).getDay() + 6) % 7, n = new Date(a, m + 1, 0).getDate();
  const nombre = mes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
  $('[data-cal]').innerHTML = `<header><button type="button" data-mes="-1" aria-label="Mes anterior" ${mes <= hoy ? 'disabled' : ''}>${ico(IZQ, 17)}</button><b>${nombre[0].toUpperCase() + nombre.slice(1)}</b><button type="button" data-mes="1" aria-label="Mes siguiente">${ico(FLE, 17)}</button></header>
    <div class="cd">${'LMXJVSD'.split('').map((d) => `<small>${d}</small>`).join('')}${'<span></span>'.repeat(hueco)}${Array.from({ length: n }, (_, k) => { const f = new Date(a, m, k + 1); return `<button type="button" data-dia="${k + 1}" ${f < hoy ? 'disabled' : ''} class="${+f === +hoy ? 'hoy' : ''} ${dia && +f === +dia ? 'on' : ''}">${k + 1}</button>`; }).join('')}</div>`;
}
calendario();
const CORTO = { 'Lo antes posible': 'Ya mismo', 'En 1 a 3 meses': '1 a 3 meses', 'Solo quiero saber el precio': 'Solo precio' };
const ponCuando = (v, corto = v) => { sel.cuando = v; pinta('cuando', corto); $$('[data-cuando]').forEach((b) => b.classList.toggle('on', b.dataset.cuando === v)); };

document.addEventListener('click', (e) => {
  const t = (s) => e.target.closest(s);
  let b;
  if ((b = t('[data-mini]'))) return elegir(b.dataset.mini);
  if ((b = t('.bf'))) return abrir(b.parentElement.dataset.campo);
  if ((b = t('[data-que]'))) { elegir(b.dataset.que); return siguiente(); }
  if ((b = t('[data-otro]'))) { elegir('', b.dataset.otro); return siguiente(); }
  if ((b = t('[data-zona]'))) { sel.zona = b.dataset.zona; pinta('donde', sel.zona); $$('[data-zona]').forEach((x) => x.classList.toggle('on', x === b)); return siguiente(); }
  if ((b = t('[data-mes]'))) { mes = new Date(mes.getFullYear(), mes.getMonth() + +b.dataset.mes, 1); return calendario(); }
  if ((b = t('[data-dia]'))) {
    dia = new Date(mes.getFullYear(), mes.getMonth(), +b.dataset.dia);
    const f = dia.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '').replace(/ de /g, ' ');
    ponCuando(`A partir del ${f}`, f); calendario(); return cerrar();
  }
  if ((b = t('[data-cuando]'))) { dia = null; calendario(); ponCuando(b.dataset.cuando, CORTO[b.dataset.cuando]); return cerrar(); }
  if (t('[data-pedir]')) return pedir();
  if (!t('.pv')) cerrar();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
$('.busca').addEventListener('submit', (e) => { e.preventDefault(); pedir(); });

/** Si falta qué o dónde, se pregunta en el buscador; si está, se abre la ficha. */
function pedir() {
  cerrar();
  const falta = !sel.slug && !sel.otro ? 'que' : !sel.zona ? 'donde' : '';
  if (!falta) return ficha();
  const salta = () => { $(`[data-campo="${falta}"]`).classList.add('falta'); abrir(falta); };
  if ($('.busca').getBoundingClientRect().top < 0) { scrollTo({ top: 0, behavior: quieto() ? 'auto' : 'smooth' }); setTimeout(salta, quieto() ? 0 : 650); } else salta();
}

/* ---------- la ventana de pedir: atiende el asistente; si no puede, el formulario de siempre ---------- */
const dlg = $('.ficha');
const PRE = ['Todavía no lo sé', 'Menos de 6.000 €', '6.000 a 15.000 €', '15.000 a 40.000 €', '40.000 a 100.000 €', 'Más de 100.000 €'];
let hecho = null, abierta = '';
const GREMIO = { ...Object.fromEntries(otros), ...Object.fromEntries([...tipos].reverse().map((t) => [t.gremio, t.corto])), reformas: 'Reforma' };
const DE_QUE = { integral: 'reformar tu casa', banos: 'reformar el baño', cocinas: 'reformar la cocina', tejados: 'arreglar el tejado o la fachada', piscinas: 'hacer o arreglar una piscina', 'obra-nueva': 'construir tu casa' };
function ficha() {
  const clave = JSON.stringify(sel);
  if (abierta === clave && $('.charla', dlg)) { dlg.showModal(); return; } // vuelve a la misma charla
  abierta = clave; contarUna('obra', 'abre');
  const t = tipo(sel.slug) || { foto: 'casa', corto: otros.find(([g]) => g === sel.otro)[1], chips: [], ej: 'Cuéntalo con tus palabras: qué hay ahora y qué quieres.' };
  dlg.innerHTML = `<div class="fi">
    <figure><img src="/img/web/reformas/${t.foto}.webp" alt=""><figcaption><b>${esc(t.corto)}</b><span>${esc(sel.zona)}</span><span>${esc(sel.cuando || 'Cuando se pueda')}</span><ul class="sabe" aria-hidden="true"></ul></figcaption></figure>
    <div class="charla">${LUZ}<header>${esfera()}<div><b>Asistente del club</b><small>Soy una IA. Quien elige es una persona.</small></div><button class="fx" type="button" data-cerrar aria-label="Cerrar">${ico(EX, 20)}</button></header>
      ${cuerpoCharla('fi-t')}
      <p class="ch-p"><button type="button" data-form>Prefiero rellenarlo yo</button> <a href="/#privacidad" target="_blank" rel="noopener">Privacidad</a></p></div>
    <form novalidate hidden><button class="fx" type="button" data-cerrar aria-label="Cerrar">${ico(EX, 20)}</button>
      <div class="fp" aria-hidden="true"><i class="on"></i><i></i></div>
      <section data-paso="1"><h2>¿Qué necesitas?</h2>
        ${t.chips.length ? `<div class="ch">${t.chips.map((c) => `<label><input type="checkbox" name="chip" value="${esc(c)}"><span>${esc(c)}</span></label>`).join('')}</div>` : ''}
        <label class="ff"><span>${t.chips.length ? 'Cuéntanos algo más <small>(si quieres)</small>' : 'Cuéntanos la obra'}</span><textarea name="que" rows="3" maxlength="1600" placeholder="${esc(t.ej)}"></textarea></label>
        <label class="ff"><span>¿Cuánto quieres gastar, más o menos?</span><select name="presupuesto">${PRE.map((x) => `<option>${x}</option>`).join('')}</select></label>
        <p class="er" role="alert" hidden></p>
        <button class="bt an" type="button" data-sigue>Siguiente ${ico(FLE, 20)}</button></section>
      <section data-paso="2" hidden><h2>¿A quién llamamos?</h2>
        <label class="ff"><span>Tu nombre</span><input name="nombre" type="text" maxlength="80" autocomplete="name"></label>
        <label class="ff"><span>Tu teléfono <small>(si prefieres que te llamen)</small></span><input name="telefono" type="tel" maxlength="30" autocomplete="tel" inputmode="tel"></label>
        <label class="ff"><span>Tu correo</span><input name="email" type="email" maxlength="120" autocomplete="email" inputmode="email"></label>
        <label class="tr" aria-hidden="true">Web<input name="web" type="text" tabindex="-1" autocomplete="off"></label>
        <label class="ac"><input name="ok" type="checkbox"><i>${ico(OK, 15)}</i><span>Acepto que el club dé mis datos a la empresa que elija para mi obra, y a otra si esa no me encaja, según la <a href="/#privacidad" target="_blank" rel="noopener">política de privacidad</a>.</span></label>
        <p class="er" role="alert" hidden></p>
        <div class="fb"><button class="at" type="button" data-atras aria-label="Volver">${ico(IZQ, 20)}</button><button class="bt an" type="submit">Pedir presupuesto ${ico(FLE, 20)}</button></div></section>
    </form></div>`;
  dlg.showModal();
  if (!quieto()) {
    const fo = $('figure', dlg);
    $('.fi', dlg).animate([{ opacity: 0, transform: 'translateY(40px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: SALE });
    $('img', fo).animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 1100, easing: SALE });
  }
  const obra = { gremio: sel.otro || tipo(sel.slug).gremio, zona: sel.zona, plazo: sel.cuando, que: '', presupuesto: '' };
  const charla = crearCharla($('.charla', dlg), {
    pagina: sel.slug || 'reformas', obra, origen, nombres: { gremio: (g) => (g === obra.gremio ? t.corto : GREMIO[g] || 'Obra') },
    llamar: async (fn, d, alTrozo) => (await conectar())(fn, d, alTrozo),
    alEnviar: () => { solicitudEnviada(); abierta = ''; $('[data-form]', dlg)?.remove(); },
    alCaer: () => { formulario(); return true; },
    // Lo que va entendiendo se apunta sobre la foto.
    alSaber: (o) => { const l = [o.que && 'Tu obra', o.plazo && !sel.cuando && o.plazo, o.presupuesto && o.presupuesto !== PRE[0] && o.presupuesto].filter(Boolean); $('.sabe', dlg).innerHTML = l.map((x) => `<li>${ico(OK, 14)}${esc(x)}</li>`).join(''); },
  });
  const cuando = { 'Lo antes posible': ', lo antes posible', 'En 1 a 3 meses': ', en 1 a 3 meses' }[sel.cuando] || '';
  charla.empieza(t.chips.length ? `Hola. Quieres ${DE_QUE[sel.slug] || 'hacer una obra'} en ${sel.zona}${cuando}. ¿Qué te gustaría cambiar? Marca lo que quieras o escríbemelo.`
    : `Hola. Buscas a alguien para tu obra en ${sel.zona}${cuando}. Cuéntame qué hay ahora y qué quieres.`, t.chips, true);
  if (!movil()) charla.campo.focus({ preventScroll: true });
}
/** Cambia la charla por el formulario de siempre: porque lo pide la persona o porque el asistente no contesta. */
function formulario() {
  const c = $('.charla', dlg), f = $('.fi > form', dlg);
  if (!c || !f) return;
  const dicho = $$('.ch-m.yo', c).map((x) => x.textContent).join('. ');
  c.remove(); f.hidden = false;
  if (dicho && !f.que.value) f.que.value = dicho;
  if (!quieto()) f.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: SALE });
}
const fallo = (sec, txt, campo) => { const p = $('.er', sec); p.textContent = txt; p.hidden = false; campo?.focus(); };
function paso(n) {
  if (n === 2) contarUna('obra', 'datos');
  $$('[data-paso]', dlg).forEach((s) => { s.hidden = s.dataset.paso !== String(n); });
  $$('.fp i', dlg).forEach((x, i) => x.classList.toggle('on', i < n));
  const s = $(`[data-paso="${n}"]`, dlg);
  if (!quieto()) s.animate([{ opacity: 0, transform: `translateX(${n === 2 ? 30 : -30}px)` }, { opacity: 1, transform: 'none' }], { duration: 450, easing: SALE });
  dlg.scrollTop = 0; $('.fi > form', dlg).scrollTop = 0;
}
const texto = (f) => { const c = [...f.querySelectorAll('[name=chip]:checked')].map((x) => x.value); return [c.length ? `${tipo(sel.slug).corto}: ${c.join(', ').toLowerCase()}.` : '', f.que.value.trim()].filter(Boolean).join(' '); };
dlg.addEventListener('click', (e) => {
  if (e.target === dlg || e.target.closest('[data-cerrar]')) return dlg.close();
  if (e.target.closest('[data-form]')) return formulario();
  const f = $('.fi > form', dlg);
  if (e.target.closest('[data-atras]')) return paso(1);
  if (e.target.closest('[data-sigue]')) {
    const s = $('[data-paso="1"]', dlg);
    if (texto(f).length < 15) return fallo(s, f.querySelector('[name=chip]') ? 'Marca al menos una opción o cuéntanoslo en una frase.' : 'Cuéntanoslo en una frase, por favor.', f.que);
    $('.er', s).hidden = true; paso(2); if (!movil()) f.nombre.focus();
  }
});
dlg.addEventListener('submit', async (e) => {
  if (!e.target.matches('.fi > form')) return; // las fichas de la charla se mandan solas
  e.preventDefault();
  const f = e.target, s = $('[data-paso="2"]', dlg);
  if (!$('[data-paso="1"]', dlg).hidden) return $('[data-sigue]', dlg).click();
  if (f.nombre.value.trim().length < 2) return fallo(s, 'Escribe tu nombre.', f.nombre);
  if (!/^\S+@\S+\.\S{2,}$/.test(f.email.value.trim())) return fallo(s, 'Escribe un correo válido. Ahí te confirmamos que ha llegado.', f.email);
  if (f.telefono.value.trim() && f.telefono.value.replace(/\D/g, '').length < 9) return fallo(s, 'Al teléfono le falta algún número.', f.telefono);
  if (!f.ok.checked) return fallo(s, 'Marca la casilla para que podamos pasar tu obra a las empresas.', f.ok);
  $('.er', s).hidden = true;
  const b = $('[type=submit]', dlg); b.disabled = true; b.firstChild.textContent = 'Enviando… ';
  try {
    const enviar = await conectar();
    await enviar('nuevaSolicitud', { descripcion: texto(f), gremio: sel.otro || tipo(sel.slug).gremio, zona: sel.zona, presupuesto: f.presupuesto.value, plazo: sel.cuando || 'Cuando se pueda',
      nombre: f.nombre.value.trim(), email: f.email.value.trim(), telefono: f.telefono.value.trim(), web: f.web.value, aceptaPrivacidad: true, origen });
    solicitudEnviada(); abierta = '';
    $('.fi > form', dlg).innerHTML = `<button class="fx" type="button" data-cerrar aria-label="Cerrar">${ico(EX, 20)}</button><div class="he"><i>${ico(OK, 34)}</i><h2>Recibido. Gracias.</h2><p>Ahora nos toca a nosotros. Leemos lo que necesitas, elegimos <b>la empresa</b> para tu obra y te escribimos para decirte cuál es.</p><button class="bt" type="button" data-cerrar>Entendido</button></div>`;
  } catch (err) {
    b.disabled = false; b.firstChild.textContent = 'Pedir presupuesto ';
    const conocido = ['functions/invalid-argument', 'functions/failed-precondition', 'functions/resource-exhausted'].includes(err.code);
    fallo(s, conocido ? err.message.replace(/\s*\[\d{3}\]$/, '') : 'No se ha podido enviar. Mira si tienes conexión y vuelve a pulsar.');
  }
});

/** La conexión con el club se carga solo cuando alguien va a pedir presupuesto: la página abre antes. */
function conectar() {
  hecho ||= (async () => {
    const [{ FIREBASE, REGION }, fb] = await Promise.all([import('./firebase-config.js'), import('./vendor/firebase.js')]);
    const emu = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    const app = fb.initializeApp(emu ? { ...FIREBASE, projectId: 'demo-club' } : FIREBASE);
    const fns = fb.getFunctions(app, REGION || 'europe-southwest1');
    if (emu) fb.connectFunctionsEmulator(fns, '127.0.0.1', 5001);
    return async (fn, datos, alTrozo) => {
      const f = fb.httpsCallable(fns, fn);
      if (!alTrozo) return (await f(datos)).data;
      const r = await f.stream(datos); r.data.catch(() => {});
      for await (const x of r.stream) alTrozo(x);
      return r.data;
    };
  })().catch((e) => { hecho = null; throw e; });
  return hecho;
}

/* ---------- apariciones y botón fijo del móvil ---------- */
const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('ve'); io.unobserve(x.target); } }), { threshold: .12 });
$$('.s h2, .pasos li, .suena li, .filtro, .tc, .faq details, .fin > div').forEach((x) => { x.classList.add('ap'); io.observe(x); });
new IntersectionObserver(([x]) => { document.body.classList.toggle('bajo', !x.isIntersecting); }, { threshold: 0 }).observe($('.busca'));
document.body.classList.add('listo');
iniciar();
montarChat({
  pagina: pagina || 'reformas', origen, alEnviar: solicitudEnviada, nombres: { gremio: (g) => GREMIO[g] || 'Obra' },
  llamar: async (fn, d, alTrozo) => (await conectar())(fn, d, alTrozo),
  titulo: 'Cuéntame tu obra', saludo: 'Soy la IA del club. Pregúntame lo que quieras o dime qué quieres hacer, y te lo dejo preparado.',
  opciones: ['Quiero pedir presupuesto', '¿Cuánto cuesta pedirlo?', '¿Quién me va a llamar?'],
});
