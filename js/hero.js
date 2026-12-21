// Movimiento de la portada, calcado de la plantilla de referencia:
// galería en arco (fotos rectas, pequeñas en el centro y grandes en los bordes),
// palabra que cambia con efecto mosaico, píldora que escribe sola y cinta de oficios.
import { HERO_PROMPTS, HERO_WORDS } from './data.js';

// Huecos de cada foto sobre un lienzo de 1920 × 1200: [izquierda, derecha, arriba, abajo], del centro hacia fuera.
const LEFT = [[853, 945, 524, 623], [743, 853, 520, 629], [597, 743, 495, 646], [432, 597, 443, 694], [245, 432, 371, 768],
  [56, 245, 269, 868], [-150, 56, 187, 960], [-400, -194, 187, 960], [-650, -444, 187, 960], [-900, -694, 187, 960]];
const RIGHT = [[945, 1067, 530, 619], [1067, 1177, 525, 624], [1177, 1323, 497, 647], [1323, 1489, 450, 695], [1489, 1677, 386, 773],
  [1677, 1864, 307, 837], [1864, 2070, 182, 945], [2114, 2320, 182, 945], [2364, 2570, 182, 945], [2614, 2820, 182, 945]];

const PHOTOS = ['villa', 'cocina', 'tejado', 'piscina', 'interior', 'carpinteria', 'bano', 'estructura', 'madera', 'fachada', 'alicatado', 'socios'];
const POOL = 11;          // fotos por lado, se reciclan
const SLOT = 0.87;        // segundos que tarda una foto en ocupar el hueco siguiente
const CX = 960;
const CY = 572;

let raf = 0;
let timers = [];
let run = 0;              // cambia en cada arranque: los bucles viejos se paran solos
let geo = null;           // cómo se coloca el lienzo en esta pantalla

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => timers.push(setTimeout(r, ms)));
const mod = (n, m) => ((n % m) + m) % m;

/** Tabla de huecos de un lado. En móvil se quitan los dos del centro para que las fotos se vean grandes. */
function table(wall, skip) {
  const src = (wall === 'l' ? LEFT : RIGHT).slice(skip);
  const dx = skip ? (wall === 'l' ? CX - 4 - src[0][1] : CX + 4 - src[0][0]) : 0;
  const rows = src.map(([a, b, c, d]) => [a + dx, b + dx, c, d]);
  const first = rows[0];
  const edge = wall === 'l' ? first[1] : first[0];
  const mid = (first[2] + first[3]) / 2;
  const last = rows[rows.length - 1];
  const step = last[0] - rows[rows.length - 2][0];
  // nace en el centro sin anchura y, al salir, sigue un hueco más allá
  return [[edge, edge, mid - 16, mid + 16], ...rows, [last[0] + step, last[1] + step, last[2], last[3]], [last[0] + 2 * step, last[1] + 2 * step, last[2], last[3]]];
}

function rectAt(rows, u) {
  const i = Math.min(Math.floor(u), rows.length - 2);
  const f = u - i;
  const a = rows[i];
  const b = rows[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
}

/** Decide cómo se coloca todo según el tamaño de la pantalla. */
function fit(hero) {
  const W = hero.clientWidth;
  const H = Math.max(hero.clientHeight, innerHeight * 0.6);
  const board = hero.querySelector('.board');
  const bow = hero.querySelector('.bow');
  const desktop = W >= 1242 && W / H >= 1.15 && H >= 500;
  hero.dataset.mode = desktop ? 'board' : 'stack';

  if (desktop) {
    // el lienzo de 1920 × 1200 se escala hasta cubrir la pantalla, sin dejar bandas vacías
    const s = Math.max(H / 1200, Math.min(W / 1920, H / 1040));
    const navH = document.querySelector('.nav')?.offsetHeight || 72;
    const y0 = Math.max(0, Math.min((1200 - H / s) / 2, 196 - (navH + 30) / s));
    board.style.transform = `translate(${(W - 1920 * s) / 2}px, ${-y0 * s}px) scale(${s})`;
    bow.style.height = '';
    hero.style.setProperty('--s', s.toFixed(4));
    geo = { k: 1, ox: 0, oy: 0, skip: 0, l: table('l', 0), r: table('r', 0), min: -W / s, max: 1920 + W / s };
    return;
  }

  board.style.transform = '';
  const skip = W < 544 ? 2 : 0;
  const l = table('l', skip);
  const r = table('r', skip);
  // altura de la banda: lo que mide el arco en la parte que se llega a ver
  const extent = (k) => {
    const xl = CX - W / (2 * k);
    let top = 1e9;
    let bottom = -1e9;
    for (let u = 0; u < l.length - 1; u += 0.1) {
      const q = rectAt(l, u);
      if (q[1] > xl + 14 / k) { top = Math.min(top, q[2]); bottom = Math.max(bottom, q[3]); }
    }
    return bottom - top;
  };
  let k = skip ? W / 780 : Math.min(0.647, Math.max(0.5, W / 1700));
  const cap = Math.max(230, H * (skip ? 0.36 : 0.44));
  for (let i = 0; i < 4; i++) k = Math.min(k, cap / extent(k));
  const h = Math.round(extent(k) * k) + 8;
  bow.style.height = h + 'px';
  hero.style.setProperty('--s', k.toFixed(4));
  geo = { k, ox: W / 2 - CX * k, oy: h / 2 - CY * k, skip, l, r, min: -40 / k - (W / 2 - CX * k) / k, max: (W + 40 - (W / 2 - CX * k)) / k };
}

function draw(cards, T) {
  const g = geo;
  const base = Math.floor(T);
  for (const c of cards) {
    const rows = c.wall === 'l' ? g.l : g.r;
    const span = rows.length - 1;
    const pos = T + c.j;
    const turn = Math.floor(pos / POOL);
    const u = pos - turn * POOL;
    // cada vuelta estrena foto: la del lado derecho va seis por delante, así no coinciden a la vista
    const born = turn * POOL - c.j;
    const photo = PHOTOS[mod(born + (c.wall === 'r' ? 6 : 0), PHOTOS.length)];
    if (photo !== c.photo) { c.photo = photo; c.el.style.backgroundImage = `url("img/obras/${photo}.webp")`; }
    if (u >= span) { if (c.on) { c.on = false; c.el.style.visibility = 'hidden'; } continue; }
    const q = rectAt(rows, u);
    if (q[1] < g.min || q[0] > g.max) { if (c.on) { c.on = false; c.el.style.visibility = 'hidden'; } continue; }
    if (!c.on) { c.on = true; c.el.style.visibility = 'visible'; }
    const s = c.el.style;
    s.transform = `translate3d(${(q[0] * g.k + g.ox).toFixed(2)}px, ${(q[2] * g.k + g.oy).toFixed(2)}px, 0)`;
    s.width = ((q[1] - q[0]) * g.k).toFixed(2) + 'px';
    s.height = ((q[3] - q[2]) * g.k).toFixed(2) + 'px';
    s.opacity = u < 1 ? u.toFixed(3) : '1';
  }
  return base;
}

function gallery(hero, id) {
  const bow = hero.querySelector('.bow');
  const cards = [...bow.querySelectorAll('.bcard')].map((el) => ({ el, wall: el.dataset.wall, j: Number(el.dataset.j), on: false, photo: '' }));
  fit(hero);
  const T0 = 1;            // primer fotograma: todas las fotos en su hueco exacto
  let T = T0;
  draw(cards, T);
  const onResize = () => { if (id !== run) return; fit(hero); draw(cards, T); };
  addEventListener('resize', onResize);
  timers.push({ off: () => removeEventListener('resize', onResize) });
  // las letras cambian las medidas al cargar: se recoloca una vez más
  document.fonts?.ready.then(onResize);
  if (still()) return;
  let last = performance.now();
  const frame = (now) => {
    if (id !== run || !bow.isConnected) return;
    T += Math.min(0.1, (now - last) / 1000) / SLOT;
    last = now;
    if (hero.getBoundingClientRect().bottom > 0) draw(cards, T);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
}

/** La palabra cambia con un mosaico: los cuadros crecen de 1 a 13 píxeles y vuelven. */
async function words(id) {
  const slot = document.getElementById('hero-word');
  if (!slot || still()) return;
  let i = 0;
  await document.fonts?.ready;
  while (id === run && slot.isConnected) {
    await wait(1400);
    if (id !== run || !slot.isConnected) return;
    const next = HERO_WORDS[(i + 1) % HERO_WORDS.length];
    await mosaic(slot, next, id);
    i++;
  }
}

function mosaic(slot, next, id) {
  return new Promise((done) => {
    const cs = getComputedStyle(slot);
    const size = parseFloat(cs.fontSize);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    const pad = Math.ceil(size * 0.24);
    const dpr = Math.min(2, devicePixelRatio || 1);
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    const mOld = probe.measureText(slot.textContent);
    const mNew = probe.measureText(next);
    const asc = mOld.fontBoundingBoxAscent ?? size * 0.9;
    const desc = mOld.fontBoundingBoxDescent ?? size * 0.22;
    const boxH = slot.offsetHeight;
    const w = Math.ceil(Math.max(mOld.width, mNew.width)) + pad * 2;
    const h = boxH + pad * 2;
    const baseline = pad + (boxH - (asc + desc)) / 2 + asc;

    const text = (word) => {
      const c = document.createElement('canvas');
      c.width = w * dpr; c.height = h * dpr;
      const x = c.getContext('2d');
      x.scale(dpr, dpr);
      x.font = font;
      x.fillStyle = cs.color;
      x.textBaseline = 'alphabetic';
      x.fillText(word, pad, baseline);
      return c;
    };
    const from = text(slot.textContent);
    const to = text(next);
    const small = document.createElement('canvas');
    const view = document.createElement('canvas');
    view.width = w * dpr; view.height = h * dpr;
    view.className = 'px';
    view.style.cssText = `left:${-pad}px;top:${-pad}px;width:${w}px;height:${h}px`;
    const vx = view.getContext('2d');
    const sx = small.getContext('2d');
    slot.append(view);
    slot.classList.add('swapping');

    const start = performance.now();
    let swapped = false;
    const tick = (now) => {
      if (id !== run || !slot.isConnected) { view.remove(); return done(); }
      const p = Math.min(1, (now - start) / 600);
      const block = 1 + 12 * (1 - Math.abs(2 * p - 1));
      if (p >= 0.5 && !swapped) { swapped = true; slot.firstChild.nodeValue = next; }
      const src = swapped ? to : from;
      const tw = Math.max(1, Math.round(w / block));
      const th = Math.max(1, Math.round(h / block));
      small.width = tw; small.height = th;
      sx.imageSmoothingEnabled = true;
      sx.drawImage(src, 0, 0, tw, th);
      vx.clearRect(0, 0, view.width, view.height);
      vx.imageSmoothingEnabled = false;
      vx.drawImage(small, 0, 0, tw, th, 0, 0, view.width, view.height);
      if (p < 1) return requestAnimationFrame(tick);
      view.remove();
      slot.classList.remove('swapping');
      done();
    };
    requestAnimationFrame(tick);
  });
}

/** La píldora escribe ejemplos de obra: 26 ms por letra, aguanta, se apaga y pasa al siguiente. */
async function typing(id) {
  const el = document.getElementById('hero-typed');
  if (!el || still()) return;
  await wait(1600);
  let i = 0;
  while (id === run && el.isConnected) {
    const text = HERO_PROMPTS[i % HERO_PROMPTS.length];
    el.classList.add('fade');
    await wait(270);
    if (id !== run) return;
    el.textContent = '';
    await wait(500);
    el.classList.remove('fade');
    el.classList.add('typing');
    for (let c = 1; c <= text.length && id === run; c++) {
      el.textContent = text.slice(0, c);
      el.scrollLeft = el.scrollWidth;   // si la frase no cabe, se sigue viendo lo último que se escribe
      await wait(26);
    }
    await wait(1600);
    i++;
  }
}

/** La cinta de oficios corre a 72 píxeles por segundo, sea cual sea su largo. */
function marquee(hero) {
  const track = hero.querySelector('.mq-track');
  if (!track) return;
  const set = () => { track.style.animationDuration = (track.scrollWidth / 2 / 72).toFixed(1) + 's'; };
  set();
  document.fonts?.ready.then(set);
}

export function stopHero() {
  run++;
  cancelAnimationFrame(raf);
  timers.forEach((t) => (t && t.off ? t.off() : clearTimeout(t)));
  timers = [];
}

export function startHero() {
  stopHero();
  const hero = document.getElementById('hero');
  if (!hero) return;
  const id = run;
  gallery(hero, id);
  marquee(hero);
  words(id);
  typing(id);
}
