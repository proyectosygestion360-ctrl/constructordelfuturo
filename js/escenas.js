// Movimiento de las escenas nuevas de la web:
// 1) escenario para clientes: diapositivas con barrido de bruma, miniaturas en anillos y buscador;
// 2) tarjetas de oficios que suben al entrar en pantalla y "vuelan" hasta el formulario;
// 3) recorrido "de solar a llaves": la misma cámara ve crecer la casa mientras bajas.
import { CINE, RIDE, buscadorPop } from './views.js';
import { GREMIOS } from './data.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const io3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const io2 = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/* Estado que sobrevive a cada repintado de la portada. */
const S = { cur: 0, intro: false, sel: {}, open: null };
let run = 0;
let raf = 0;
let timer = 0;
let observers = [];
let offs = [];

const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

export function stopEscenas() {
  run++;
  cancelAnimationFrame(raf);
  clearTimeout(timer);
  observers.forEach((o) => o.disconnect());
  offs.forEach((f) => f());
  observers = []; offs = [];
  S.open = null;
}

export function startEscenas() {
  stopEscenas();
  const id = run;
  const cine = document.querySelector('.cine');
  const ride = document.querySelector('.ride');
  const C = cine ? montarCine(cine, id) : null;
  const R = ride ? montarRide(ride) : null;
  revelar();
  const loop = (now) => {
    if (id !== run) return;
    C?.frame(now);
    R?.frame(now);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

/* =========================================================
   Escenario para clientes
   ========================================================= */
function montarCine(sec, id) {
  const slides = [...sec.querySelectorAll('.cs')];
  const thumbs = [...sec.querySelectorAll('.th')];
  const rail = sec.querySelector('.cine-rail');
  const [r1, r2] = sec.querySelectorAll('.ring');
  const conn = sec.querySelector('.conn');
  const cap = sec.querySelector('.cap');
  const mist = sec.querySelector('.cine-mist');
  const stack = sec.querySelector('.cine-stack');
  const dust = sec.querySelector('.cine-dust');
  let visible = false;
  let wipe = null;          // barrido en curso
  let kb0 = performance.now();
  let px = 0, py = 0;       // puntero, de -1 a 1

  // vuelve a la diapositiva en la que estaba antes de repintar
  slides.forEach((s, i) => s.classList.toggle('on', i === S.cur));
  if (S.intro) slides.forEach((s) => s.classList.add('shown', 'nt'));
  pintarCaption(S.cur, true);
  pintarSeleccion(sec);
  sec.classList.toggle('ready', S.intro);
  layout(false);

  function layout(anim = true) {
    const W = sec.clientWidth;
    const H = sec.clientHeight;
    const movil = W <= 640;
    const A = movil ? clamp(W * 0.2, 70, 104) : clamp(W * 0.113, 96, 190);
    const I = movil ? clamp(W * 0.115, 40, 56) : clamp(W * 0.054, 46, 92);
    const gap = Math.max(8, W * 0.009);
    const cx = movil ? W - A / 2 - 18 : W * 0.855;
    let y = movil ? Math.max(240, H * 0.32) : Math.max(96, H * 0.15);
    let cy = 0;
    rail.classList.toggle('nt', !anim);
    thumbs.forEach((t) => {
      const act = +t.dataset.i === S.cur;
      const s = act ? A : I;
      Object.assign(t.style, { width: s + 'px', height: s + 'px', top: y + 'px', left: cx - s / 2 + 'px' });
      t.classList.toggle('on', act);
      t.setAttribute('aria-pressed', act);
      if (act) cy = y + s / 2;
      y += s + gap;
    });
    [[r1, A / 2 + W * 0.05], [r2, A / 2 + W * 0.108]].forEach(([r, rad]) => Object.assign(r.style, { width: rad * 2 + 'px', height: rad * 2 + 'px', left: cx - rad + 'px', top: cy - rad + 'px' }));
    const L = Math.max(40, W * 0.047);
    const cr = cx - A / 2 - W * 0.008;
    Object.assign(conn.style, { width: L + 'px', left: cr - L + 'px', top: cy + 'px' });
    Object.assign(cap.style, { right: W - (cr - L - 16) + 'px', top: cy + 'px' });
    if (!anim) requestAnimationFrame(() => rail.classList.remove('nt'));
  }

  function pintarCaption(i, ya) {
    const s = CINE[i];
    cap.querySelector('.txt').innerHTML = `<b>${s.h}</b><p>${s.p}</p>`;
    cap.classList.toggle('show', !!ya);
    conn.classList.toggle('show', !!ya);
  }

  function go(j) {
    if (wipe || j === S.cur) return;
    const from = slides[S.cur];
    const to = slides[j];
    S.cur = j;
    clearTimeout(timer);
    to.classList.add('shown', 'nt');
    cap.classList.remove('show');
    conn.classList.remove('show');
    layout(true);
    if (still()) {
      from.classList.remove('on'); to.classList.add('on');
      pintarCaption(j, true);
      return programar();
    }
    to.classList.add('in');
    wipe = { from, to, t0: performance.now() };
    setTimeout(() => { if (id === run) pintarCaption(j, true); }, 650);
  }

  function programar() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (id !== run) return;
      if (visible && !S.open && !document.hidden && !still()) go((S.cur + 1) % slides.length);
      else programar();
    }, 5200);
  }

  function intro() {
    if (S.intro) return;
    S.intro = true;
    sec.classList.add('ready');
    setTimeout(() => slides[S.cur].classList.add('shown'), 250);
    setTimeout(() => { if (id === run) pintarCaption(S.cur, true); }, 900);
  }

  const vio = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { intro(); programar(); }
  }, { threshold: 0.35 });
  vio.observe(sec);
  observers.push(vio);

  on(window, 'resize', () => layout(false));
  on(sec, 'pointermove', (e) => {
    const r = sec.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1;
    py = ((e.clientY - r.top) / r.height) * 2 - 1;
  });
  on(sec, 'click', (e) => {
    const t = e.target.closest('.th');
    if (t) go(+t.dataset.i);
  });

  // buscador: abrir, elegir, filtrar y cerrar
  on(sec, 'click', (e) => {
    const b = e.target.closest('[data-act="bf-open"]');
    if (b) return abrir(sec, b.dataset.k === S.open ? null : b.dataset.k);
    const p = e.target.closest('[data-act="bf-pick"]');
    if (p) {
      S.sel[p.dataset.k] = p.dataset.v;
      pintarSeleccion(sec);
      const orden = ['gremio', 'zona', 'cuando', 'budget'];
      const sig = orden.find((k) => !S.sel[k] && k !== p.dataset.k);
      abrir(sec, sig || null);
      if (!sig) sec.querySelector('.bf-go')?.focus();
    }
  });
  on(document, 'click', (e) => { if (S.open && e.target.isConnected && !e.target.closest('.buscador')) abrir(sec, null); });
  on(sec, 'input', (e) => {
    if (!e.target.matches('[data-bfq]')) return;
    const q = norm(e.target.value);
    e.target.parentElement.querySelectorAll('.bp-i').forEach((x) => (x.hidden = q && !norm(x.textContent).includes(q)));
  });
  on(sec, 'keydown', (e) => { if (e.key === 'Escape' && S.open) { e.stopPropagation(); const k = S.open; abrir(sec, null); sec.querySelector(`.bf-b[data-k="${k}"]`)?.focus(); } });

  programar();

  return {
    frame(now) {
      // barrido con bruma, de derecha a izquierda
      if (wipe) {
        const p = clamp((now - wipe.t0) / 1250);
        const e = io3(p);
        const a = e * 135;
        const m = `linear-gradient(to left, #000 ${a - 35}%, rgba(0,0,0,.6) ${a - 17.5}%, transparent ${a}%)`;
        wipe.to.style.webkitMaskImage = m;
        wipe.to.style.maskImage = m;
        wipe.to.querySelector('.cph').style.transform = `translate3d(${(1 - e) * 2}%,0,0) scale(${1.12 - 0.08 * e})`;
        wipe.from.querySelector('.cph').style.transform = `translate3d(${-2 * e}%,0,0) scale(${1.04 + 0.05 * e})`;
        const W = sec.clientWidth;
        mist.style.transform = `translate3d(${W * (1 - (a - 17.5) / 100) - W * 0.17}px,0,0)`;
        mist.style.opacity = (Math.sin(Math.PI * p) * 0.95).toFixed(3);
        if (p >= 1) {
          wipe.from.classList.remove('on');
          wipe.from.querySelector('.cph').style.transform = '';
          wipe.to.classList.add('on');
          wipe.to.classList.remove('in');
          wipe.to.style.webkitMaskImage = wipe.to.style.maskImage = '';
          mist.style.opacity = 0;
          wipe = null;
          kb0 = now;
          programar();
        }
      } else if (visible && !still()) {
        // acercamiento muy lento y paralaje con el puntero
        const s = 1.04 + Math.min(12, (now - kb0) / 1000) * 0.0035;
        slides[S.cur].querySelector('.cph').style.transform = `translate3d(${px * -0.6}%, ${py * -0.5}%, 0) scale(${s})`;
      }
      // al bajar, la foto se queda atrás y el polvo sube por delante
      const r = sec.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight && !still()) {
        const y = Math.max(0, -r.top);
        stack.style.transform = `translate3d(0,${y * 0.42}px,0)`;
        dust.style.transform = `translate3d(0,${-y * 0.38}px,0) scale(${1 + (0.35 * y) / innerHeight})`;
        rail.style.transform = `translate3d(0,${y * 0.2}px,0)`;
        rail.style.opacity = clamp(1 - y / (innerHeight * 0.5)).toFixed(3);
      }
    },
  };
}

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function abrir(sec, k) {
  S.open = k;
  sec.querySelectorAll('.bf').forEach((f) => {
    const me = f.dataset.k === k;
    const pop = f.querySelector('.bf-pop');
    f.classList.toggle('open', me);
    f.querySelector('.bf-b').setAttribute('aria-expanded', me);
    if (me) {
      pop.innerHTML = buscadorPop(k, S.sel);
      pop.hidden = false;
      requestAnimationFrame(() => (pop.querySelector('[data-bfq]') || pop.querySelector('.bp-i.on') || pop.querySelector('.bp-i'))?.focus({ preventScroll: true }));
    } else {
      pop.hidden = true;
      pop.innerHTML = '';
    }
  });
  sec.querySelector('.buscador').classList.toggle('abierto', !!k);
}

function pintarSeleccion(sec) {
  const txt = { gremio: (v) => GREMIOS.find((g) => g.id === v)?.name, zona: (v) => v, cuando: (v) => v, budget: (v) => v };
  const sub = { gremio: 'Tipo de obra', zona: 'Municipio', cuando: 'Plazo', budget: 'Presupuesto' };
  Object.entries(S.sel).forEach(([k, v]) => {
    const f = sec.querySelector(`.bf[data-k="${k}"]`);
    if (!f || !v) return;
    f.querySelector('b').textContent = txt[k](v);
    f.querySelector('small').textContent = sub[k];
    f.classList.add('lleno');
  });
}

/** Lo que el cliente eligió en el buscador, para rellenar el formulario. */
export const seleccion = () => ({ ...S.sel });

/* =========================================================
   Tarjetas que suben al entrar y foto que vuela al formulario
   ========================================================= */
function revelar() {
  const els = document.querySelectorAll('.of:not(.in)');
  if (!els.length) return;
  if (still() || !('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('in'));
  const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: 0.15 });
  els.forEach((e) => o.observe(e));
  observers.push(o);
}

/** Una copia de la foto vuela desde la tarjeta hasta la cabecera del formulario. */
export function volar(desde, hasta) {
  if (!desde || !hasta || still()) return;
  const a = desde.getBoundingClientRect();
  const b = hasta.getBoundingClientRect();
  const img = hasta.querySelector('img');
  const f = document.createElement('img');
  f.src = desde.currentSrc || desde.src;
  f.alt = '';
  f.className = 'vuelo';
  Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.appendChild(f);
  img.style.opacity = 0;
  const t0 = performance.now();
  const paso = (now) => {
    const p = clamp((now - t0) / 900);
    const e = io3(p);
    const l = (x, y) => x + (y - x) * e;
    Object.assign(f.style, { left: l(a.left, b.left) + 'px', top: l(a.top, b.top) + 'px', width: l(a.width, b.width) + 'px', height: l(a.height, b.height) + 'px', borderRadius: l(22, 18) + 'px' });
    if (p < 1) requestAnimationFrame(paso);
    else { img.style.opacity = ''; f.remove(); }
  };
  requestAnimationFrame(paso);
}

/* =========================================================
   Recorrido "de solar a llaves"
   ========================================================= */
const T_END = 10;
const B = [0, 1.8, 3.6, 5.4, 7.2, T_END];       // empieza cada fase
const PCT = [[1.0, 0], [2.1, 15], [3.9, 40], [5.7, 75], [7.5, 100]];
const IMG_AR = 1360 / 768;
const FIN = 8.6;

function montarRide(sec) {
  const stage = sec.querySelector('.ride-stage');
  const layers = [...sec.querySelectorAll('.rl')];
  const tags = [...sec.querySelectorAll('.rtag')];
  const hero = sec.querySelector('.ride-hero');
  const count = sec.querySelector('.ride-count');
  const txt = sec.querySelector('.ride-txt');
  const dashes = [...sec.querySelectorAll('.ride-dashes i')];
  const pctEl = sec.querySelector('[data-roll="pct"]');
  const fin = sec.querySelector('.ride-fin');
  const rolls = Object.fromEntries([...sec.querySelectorAll('[data-roll]')].map((e) => [e.dataset.roll, e]));
  let cur = 0;
  let last = 0;
  let fase = -1;
  let near = false;
  let W = 0, H = 0, iw = 0, ih = 0;

  const medir = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    if (W / H > IMG_AR) { iw = W; ih = W / IMG_AR; } else { ih = H; iw = H * IMG_AR; }
    stage.style.setProperty('--iw', Math.ceil(iw) + 'px');
    stage.style.setProperty('--ih', Math.ceil(ih) + 'px');
  };
  medir();
  on(window, 'resize', medir);
  const o = new IntersectionObserver(([e]) => { near = e.isIntersecting; }, { rootMargin: '200px 0px' });
  o.observe(sec);
  observers.push(o);

  const target = () => {
    const r = sec.getBoundingClientRect();
    const total = r.height - innerHeight;
    return clamp((-r.top / (total * 0.96)) * T_END, 0, T_END);
  };
  cur = target();

  // opacidad de cada fase: entra y sale con un fundido corto alrededor de su frontera
  const alpha = (k, t) => {
    const up = k === 0 ? 1 : clamp((t - (B[k] - 0.25)) / 0.5);
    const down = k === layers.length - 1 ? 1 : 1 - clamp((t - (B[k + 1] - 0.25)) / 0.5);
    return io2(Math.min(up, down));
  };
  const pctAt = (t) => {
    if (t <= PCT[0][0]) return 0;
    for (let i = 1; i < PCT.length; i++) if (t <= PCT[i][0]) {
      const [t0, v0] = PCT[i - 1]; const [t1, v1] = PCT[i];
      return Math.round(v0 + (v1 - v0) * io2((t - t0) / (t1 - t0)));
    }
    return 100;
  };

  return {
    frame(now) {
      const dt = Math.min(0.1, (now - (last || now)) / 1000);
      last = now;
      if (!near) return;
      const tg = target();
      // retraso suave que no depende de los fotogramas por segundo del aparato
      cur = still() ? tg : cur + (tg - cur) * (1 - Math.exp(-dt / 0.19));
      if (Math.abs(tg - cur) < 0.0005) cur = tg;
      const t = cur;
      // la misma cámara, acercándose muy despacio mientras crece la casa
      const sc = 1 + 0.018 * t + (t > 7.2 ? -0.012 * (t - 7.2) : 0);
      layers.forEach((l, k) => {
        const a = alpha(k, t);
        l.style.opacity = a.toFixed(3);
        l.style.visibility = a <= 0.001 ? 'hidden' : 'visible';
        l.style.transform = `scale(${sc})`;
      });
      const hk = clamp((t - 0.7) / 0.45);
      hero.style.opacity = (1 - hk).toFixed(3);
      hero.style.filter = hk ? `blur(${(8 * hk).toFixed(1)}px)` : '';
      hero.style.transform = `translate3d(0,${-30 * hk}px,0)`;
      hero.style.pointerEvents = hk > 0.5 ? 'none' : '';
      count.classList.toggle('big-on', t >= 0.9);
      const k = Math.max(0, B.findIndex((b, i) => t >= b && t < (B[i + 1] ?? Infinity)));
      if (k !== fase) {
        const dir = k > fase ? 1 : -1;
        roll(rolls.num, String(k + 1).padStart(2, '0'), dir);
        roll(rolls.nombre, RIDE[k].n, dir);
        roll(rolls.fase, RIDE[k].n, dir);
        dashes.forEach((d, i) => d.classList.toggle('on', i === k));
        if (fase >= 0) { txt.classList.remove('show'); setTimeout(() => { txt.textContent = RIDE[k].txt; txt.classList.add('show'); }, 220); } else txt.textContent = RIDE[k].txt;
        fase = k;
      }
      const finOn = t >= FIN;
      txt.classList.toggle('show', t >= 0.9 && !finOn && txt.textContent === RIDE[k].txt);
      sec.querySelector('.ride-dashes').classList.toggle('show', t >= 0.9 && !finOn);
      sec.querySelector('.ride-rail .stat').classList.toggle('show', t >= 0.9);
      pctEl.firstElementChild.textContent = pctAt(t);
      fin.classList.toggle('fin-on', finOn);
      // etiquetas de oficio, clavadas en su sitio de la foto
      tags.forEach((g) => {
        const gk = +g.dataset.k;
        const ini = gk === 0 ? 1.05 : B[gk] + 0.35;
        const end = gk === 4 ? FIN - 0.2 : B[gk + 1] - 0.3;
        const x0 = (W - iw) / 2 + +g.dataset.u * iw;
        const y0 = (H - ih) / 2 + +g.dataset.v * ih;
        const x = W / 2 + (x0 - W / 2) * sc;
        const y = H / 2 + (y0 - H / 2) * sc;
        const tw = g.offsetWidth;
        const dentro = x > tw / 2 + 8 && x < W - tw / 2 - 8;
        g.style.left = x + 'px';
        g.style.top = y + 'px';
        g.classList.toggle('show', dentro && t >= ini && t < end && alpha(gk, t) > 0.4);
      });
    },
  };
}

/** Cambia el texto de una ranura haciéndolo rodar hacia arriba o hacia abajo. */
function roll(slot, text, dir) {
  if (!slot) return;
  const old = slot.lastElementChild;
  if (old && old.textContent === text) return;
  const n = document.createElement('span');
  n.textContent = text;
  if (still() || !old) { slot.replaceChildren(n); return; }
  n.style.transform = `translateY(${dir * 100}%)`;
  n.style.opacity = 0;
  slot.appendChild(n);
  requestAnimationFrame(() => requestAnimationFrame(() => { n.style.transform = 'none'; n.style.opacity = 1; }));
  old.style.transform = `translateY(${-dir * 100}%)`;
  old.style.opacity = 0;
  setTimeout(() => old.remove(), 320);
}
