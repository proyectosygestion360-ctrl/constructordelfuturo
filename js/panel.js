// Movimiento del panel de inicio de la plataforma:
// cifras en rodillos que cuentan al entrar, menú "Nuevo", filtros por chips y búsqueda,
// y filas de tarjetas que se arrastran de lado.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let offs = [];
let introHecha = false;
const visto = new Map();   // cifra ya mostrada por rodillo: al repintar no vuelve a contar desde cero
const filtro = { socios: { q: '', g: '' }, jobs: { s: '' } };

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

  // menú "Nuevo"
  const menu = root.querySelector('.st-menu');
  const bt = root.querySelector('[data-act="st-menu"]');
  const cerrar = () => { if (!menu.hidden) { menu.hidden = true; bt.setAttribute('aria-expanded', 'false'); bt.classList.remove('on'); } };
  on(bt, 'click', (e) => {
    e.stopPropagation();
    const abrir = menu.hidden;
    menu.hidden = !abrir;
    bt.setAttribute('aria-expanded', String(abrir));
    bt.classList.toggle('on', abrir);
    if (abrir) menu.querySelector('a')?.focus({ preventScroll: true });
  });
  on(document, 'click', (e) => { if (!e.target.closest('.st-new')) cerrar(); });
  on(document, 'keydown', (e) => { if (e.key === 'Escape') cerrar(); });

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
  on(root, 'input', (e) => {
    if (!e.target.matches('[data-st-q]')) return;
    filtro.socios.q = e.target.value.trim().toLowerCase();
    aplicar(root);
  });

  root.querySelectorAll('.nrow').forEach(arrastre);
}

/** Vuelve a dejar los filtros como estaban antes de repintar. */
function restaurar(root) {
  const q = root.querySelector('[data-st-q]');
  if (q && filtro.socios.q) q.value = filtro.socios.q;
  root.querySelectorAll('[data-st-g]').forEach((c) => c.classList.toggle('on', c.dataset.stG === filtro.socios.g));
  root.querySelectorAll('[data-st-s]').forEach((c) => c.classList.toggle('on', c.dataset.stS === filtro.jobs.s));
  aplicar(root, true);
}

function aplicar(root, sinAnim) {
  const { q, g } = filtro.socios;
  mostrar(root.querySelectorAll('.socio-n'), (el) => (!g || el.dataset.g.split(' ').includes(g)) && (!q || el.dataset.q.includes(q)), sinAnim);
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
