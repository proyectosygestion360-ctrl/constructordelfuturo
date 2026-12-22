// Movimiento del panel de inicio de la plataforma:
// cifras en rodillos que cuentan al entrar, barra de agenda por horas con marcador que se arrastra,
// filtros por chips y filas de tarjetas que se arrastran de lado.
import * as G from './agenda.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let offs = [];
let introHecha = false;
const visto = new Map();   // cifra ya mostrada por rodillo: al repintar no vuelve a contar desde cero
const filtro = { socios: { g: '' }, jobs: { s: '' } };

const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)); };

export function stopPanel() {
  offs.forEach((f) => f());
  offs = [];
}

export function startPanel() {
  stopPanel();
  const root = document.querySelector('.studio');
  if (!root) return;
  if (!introHecha && !still()) { root.classList.add('intro'); introHecha = true; }
  rodillos(root);
  restaurar(root);

  ventana(root);

  // chips y búsqueda
  on(root, 'click', (e) => {
    const c = e.target.closest('.chipf');
    if (!c) return;
    const grupo = c.closest('.chips');
    grupo.querySelectorAll('.chipf').forEach((x) => x.classList.toggle('on', x === c));
    if (c.dataset.stG !== undefined) filtro.socios.g = c.dataset.stG;
    if (c.dataset.stS !== undefined) filtro.jobs.s = c.dataset.stS;
    aplicar(root);
  });
  root.querySelectorAll('.nrow').forEach(arrastre);
}

/** Vuelve a dejar los filtros como estaban antes de repintar. */
function restaurar(root) {
  root.querySelectorAll('[data-st-g]').forEach((c) => c.classList.toggle('on', c.dataset.stG === filtro.socios.g));
  root.querySelectorAll('[data-st-s]').forEach((c) => c.classList.toggle('on', c.dataset.stS === filtro.jobs.s));
  aplicar(root, true);
}

function aplicar(root, sinAnim) {
  const { g } = filtro.socios;
  mostrar(root.querySelectorAll('.socio-n'), (el) => !g || el.dataset.g.split(' ').includes(g), sinAnim);
  const s = filtro.jobs.s;
  mostrar(root.querySelectorAll('.job-n'), (el) => !s || el.dataset.st === s, sinAnim);
  root.querySelectorAll('.nrow').forEach((row) => {
    const vacia = row.querySelector('.ncard') && ![...row.querySelectorAll('.ncard')].some((x) => !x.hidden);
    let nota = row.querySelector('.nada');
    if (vacia && !nota) row.insertAdjacentHTML('beforeend', '<p class="nada">Nada con ese filtro.</p>');
    if (!vacia && nota) nota.remove();
  });
}

/** Oculta o muestra tarjetas; las que se quedan se deslizan a su sitio nuevo. */
function mostrar(cards, ok, sinAnim) {
  const antes = new Map([...cards].filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]));
  cards.forEach((c) => { c.hidden = !ok(c); });
  if (sinAnim || still()) return;
  cards.forEach((c) => {
    if (c.hidden) return;
    const a = antes.get(c);
    const b = c.getBoundingClientRect();
    if (!a) { c.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' }); return; }
    const dx = a.left - b.left;
    if (Math.abs(dx) > 1) c.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
  });
}

/** Cada cifra rueda de 0 hasta su valor la primera vez, y desde el valor anterior si cambia. */
function rodillos(root) {
  root.querySelectorAll('.reel[data-reel]').forEach((r, i) => {
    const key = r.dataset.reel;
    const n = r.dataset.n;
    const prev = visto.get(key);
    const cols = [...r.querySelectorAll('.rc')];
    const poner = (el, d) => { el.style.transform = `translateY(${-d * 10}%)`; };
    if (still() || prev === n) { cols.forEach((c) => { c.style.transition = 'none'; poner(c, +c.dataset.d); }); visto.set(key, n); return; }
    cols.forEach((c) => { c.style.transition = 'none'; poner(c, 0); });
    visto.set(key, n);
    requestAnimationFrame(() => requestAnimationFrame(() => cols.forEach((c, j) => {
      c.style.transition = '';
      c.style.transitionDelay = `${0.25 + i * 0.12 + j * 0.06}s`;
      poner(c, +c.dataset.d);
    })));
  });
}

/** Filas de tarjetas que se arrastran con el ratón; en móvil y con el trackpad, se desplazan solas. */
function arrastre(row) {
  let x0 = 0, s0 = 0, id = null, movido = false;
  on(row, 'pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    x0 = e.clientX; s0 = row.scrollLeft; id = e.pointerId; movido = false;
  });
  on(row, 'pointermove', (e) => {
    if (id !== e.pointerId) return;
    const dx = e.clientX - x0;
    if (!movido && Math.abs(dx) > 6) { movido = true; row.setPointerCapture(id); row.classList.add('drag'); }
    if (movido) row.scrollLeft = s0 - dx;
  });
  const fin = (e) => {
    if (id !== e.pointerId) return;
    id = null;
    row.classList.remove('drag');
  };
  on(row, 'pointerup', fin);
  on(row, 'pointercancel', fin);
  // tras arrastrar no se abre la tarjeta
  on(row, 'click', (e) => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
}

/** Ventana de vídeo del inicio: se mueve en silencio y va enseñando lo que dice Alex. */
const DICE = [[0, '¿Cuántas veces te ha pasado que has perdido un trabajo'], [2.7, 'porque no das abasto?']];
function ventana(root) {
  const v = root.querySelector('[data-vent]');
  const s = root.querySelector('[data-sub]');
  if (!v || !s) return;
  let act = -1;
  const poner = () => {
    const i = DICE.findLastIndex(([t]) => v.currentTime >= t);
    if (i === act) return;
    act = i; s.textContent = DICE[i]?.[1] || '';
    if (!still()) s.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  poner();
  if (still()) return;
  on(v, 'timeupdate', poner);
  v.play().catch(() => {});
}

/* ---------- barra de agenda ---------- */
let reloj = null;
let aviso = () => {};
let abrir = () => {};

/** Se llama cada vez que se pinta la plataforma: engancha las barras que haya en pantalla. */
export function startBarra(op) {
  aviso = op.aviso; abrir = op.abrir;
  document.querySelectorAll('.barra').forEach(engancha);
  clearInterval(reloj);
  reloj = setInterval(() => { if (G.barraUi.m == null && !document.querySelector('.barra.drag')) repintarBarra(); }, 30000);
}
export function repintarBarra(desliza) {
  document.querySelectorAll('.barra').forEach((b) => {
    b.querySelector('.bpista').innerHTML = G.pista();
    b.querySelector('.bd span').textContent = G.barraFecha();
    if (desliza && !still()) {
      const de = `translateX(${desliza * 34}px)`;
      b.querySelectorAll('.pv, .libre').forEach((x) => x.animate([{ opacity: 0, transform: de }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' }));
      b.querySelector('.bd span').animate([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    aLaVista(b);
  });
}
const aLaVista = (b) => { const p = b.querySelector('.bp'); if (p.scrollWidth > p.clientWidth + 4) p.scrollLeft = (p.scrollWidth * G.pct(G.marca())) / 100 - p.clientWidth / 2; };

function engancha(b) {
  const p = b.querySelector('.bpista');
  let id = null, x0 = 0, movido = false, enMk = false;
  aLaVista(b);
  const min = (e) => { const r = p.getBoundingClientRect(); const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); return Math.round((G.H0 + f * (G.H1 - G.H0)) / 5) * 5; };
  const fijar = (m) => {
    G.barraUi.m = m;
    const k = p.querySelector('.mk');
    k.style.left = `${G.pct(m)}%`;
    k.firstElementChild.textContent = G.horaMarca(m);
    const l = p.querySelector('.libre');
    if (l) { const x = G.pct(m); l.style.cssText = x < 50 ? `left:calc(${x}% + 34px)` : `right:calc(${100 - x}% + 34px)`; }
    const act = G.enMarca(m);
    p.querySelectorAll('.pv').forEach((x) => x.classList.toggle('on', x.dataset.id === act?.id));
  };
  p.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    enMk = !!e.target.closest('.mk');
    if (e.pointerType !== 'mouse' && !enMk) return;   // en el móvil, el dedo desliza la barra; se arrastra desde el marcador
    id = e.pointerId; x0 = e.clientX; movido = false;
  });
  p.addEventListener('pointermove', (e) => {
    if (id !== e.pointerId) return;
    if (!movido && Math.abs(e.clientX - x0) > 5) { movido = true; p.setPointerCapture(id); b.classList.add('drag'); }
    if (movido) fijar(min(e));
  });
  const fin = (e) => {
    if (id !== e.pointerId) return;
    id = null; b.classList.remove('drag');
    if (!movido) return;
    const m = G.barraUi.m; const ev = G.enMarca(m);
    aviso(ev ? `${G.horaMarca(m)} · ${ev.title}` : `${G.horaMarca(m)} · Estás libre`);
  };
  p.addEventListener('pointerup', fin);
  p.addEventListener('pointercancel', fin);
  p.addEventListener('click', (e) => {
    if (movido) { movido = false; e.stopPropagation(); return; }
    if (e.target.closest('.pv, .mk')) return;
    const m = Math.round(min(e) / 30) * 30;
    abrir(G.barraDia(), `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  });
}
