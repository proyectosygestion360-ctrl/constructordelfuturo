// Movimiento del panel de inicio de la plataforma:
// cifras en rodillos que cuentan al entrar, barra de agenda con marcador que se arrastra,
// filtros por chips y filas de tarjetas que se arrastran de lado.
import { tiraDia, ui } from './agenda.js';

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

  tira(root);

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


/** Barra de agenda: el marcador se arrastra de día en día y debajo salen las citas de ese día. */
function tira(root) {
  const p = root.querySelector('.tira-p');
  const lista = root.querySelector('#tira-l');
  if (!p) return;
  const dias = [...p.querySelectorAll('[data-k]')];
  let act = ui.tira, id = null, x0 = 0, movido = false;
  const visibles = () => dias.filter((d) => d.offsetWidth);
  const ir = (k) => {
    if (k === act) return;
    act = k;
    ui.tira = k;
    dias.forEach((d) => d.classList.toggle('on', +d.dataset.k === k));
    lista.innerHTML = tiraDia(k);
    if (!still()) lista.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
  };
  const pos = (e) => {
    const r = p.getBoundingClientRect();
    const n = visibles().length;
    return Math.min(n - 1, Math.max(0, ((e.clientX - r.left) / r.width) * n - 0.5));
  };
  const fijar = (v) => p.style.setProperty('--i', v);
  if (act >= visibles().length) { act = -1; ir(0); }
  fijar(act);
  on(p, 'pointerdown', (e) => { if (e.button) return; id = e.pointerId; x0 = e.clientX; movido = false; });
  on(p, 'pointermove', (e) => {
    if (id !== e.pointerId) return;
    if (!movido && Math.abs(e.clientX - x0) > 5) { movido = true; p.setPointerCapture(id); p.classList.add('drag'); }
    if (movido) { const v = pos(e); fijar(v); ir(Math.round(v)); }
  });
  const soltar = (e) => { if (id !== e.pointerId) return; id = null; p.classList.remove('drag'); fijar(act); };
  on(p, 'pointerup', soltar);
  on(p, 'pointercancel', soltar);
  on(p, 'click', (e) => {
    if (movido) { movido = false; return; }
    const d = e.target.closest('[data-k]');
    if (d) { ir(+d.dataset.k); fijar(act); }
  });
}
