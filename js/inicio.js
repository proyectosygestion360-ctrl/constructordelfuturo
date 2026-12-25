// Portada del club. Una grúa sostiene la primera piedra del club (con el emblema),
// la marca se aparta, la piedra baja al centro y un camión sube desde abajo con la
// mitad oscura; la piedra entra en la carga, el gancho sube, el camión gira de frente
// a perfil y la mitad de abajo pasa de lado contando el club. Todo va con el scroll
// y se puede deshacer hacia arriba.

const S = { on: false, raf: 0, lenis: null, timers: [], introHecha: false, mq: 0, cOn: null, pOn: null, top: null };
const L = {};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (s, a, b) => clamp((s - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const sine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const quadOut = (t) => 1 - (1 - t) * (1 - t);
const cubicIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (t) => t * t * (3 - 2 * t);
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const later = (fn, ms) => { const id = setTimeout(fn, ms); S.timers.push(id); return id; };

// Medidas de las fotos (fracciones de su ancho o alto), sacadas de los recortes.
const GRUA = { pico: 0.1416, carroX: 0.067, carroY: 0.368, corte: 0.9497, mastX: 0.6855, mastW: 0.0801, tramo: 0.06885 };
const PIEDRA = { cuerpoW: 0.989, cx: 0.5005, cy: 0.5615, alto: 0.67, cuerpoH: 0.59, armL: 0.21, armR: 0.794, armY: 0.022, atras: 0.09 };
const GANCHO = { ancho: 0.387, cazoX: 0.478, cazoY: 0.902 };
const CAMION = [1.122, 0.590, 0.3836]; // alto/ancho de frente, tres cuartos y perfil

// Momentos de la historia en píxeles de diseño de scroll (840 por segundo del vídeo de referencia).
const T = { wA: 0, wB: 672, grua: 972, camion: 1134, panel: 1739, revela: 1386, cieloA: 1386, cieloB: 1848, piedraFuera: 1470, ganchoA: 1890, ganchoB: 2058, giroA: 2310, giroB: 2772, gruaA: 2520, gruaB: 3024, franja: 2730 };

const ESC = {
  d: { col: 1440, cx: 720, bloqueW: 200, bx: 300, by: 610, ganchoH: 104, caida: 1.15, gruaW: 1160, picoY: 16, gruaDX: 120, gruaDY: -400, camionL: 553, reposo: 450, s2y: 430, s2: 0.6, cielo: 520, franja: 2380, cOn: 1475 },
  p: { col: 600, cx: 300, bloqueW: 124, bx: 118, by: 0, ganchoH: 92, caida: 1.1, gruaW: 640, picoY: 90, gruaDX: 70, gruaDY: -320, camionL: 470, reposo: 0, s2y: 0, s2: 0.5, cielo: 380, franja: 3340, cOn: 1800 },
};

export function startInicio() {
  stopInicio();
  const root = document.querySelector('.ox');
  if (!root) return;
  S.on = true;
  const $ = (q) => root.querySelector(q);
  Object.assign(L, {
    root, story: $('.ox-story'), stage: $('.ox-stage'), sky: $('.ox-sky'), crane: $('.ox-crane'), mast: $('.ox-mast'),
    frame: $('.ox-frame'), word: $('.ox-word'), big: $('.ox-big'), tag: $('.ox-tag'), copy: $('.ox-copy'),
    rig: $('.ox-rig'), cab: [...root.querySelectorAll('.ox-rig path')], block: $('.ox-block'), hook: $('.ox-hook'),
    trucks: [...root.querySelectorAll('.ox-truck img')], panel: $('.ox-panel'), track: $('.ox-track'), mq: $('.ox-mq-in'),
    stats: [...root.querySelectorAll('.ox-stat .onum')], nav: document.getElementById('nav'),
  });
  S.pOn = S.cOn = null;
  S.ys = null;
  S.top = null;
  // las secciones de después (vídeo, planes, pie) aparecen al entrar en pantalla
  const rv = [...root.querySelectorAll('.lx .rv')];
  if ('IntersectionObserver' in window) {
    S.io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); S.io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach((el) => S.io.observe(el));
  } else rv.forEach((el) => el.classList.add('in'));
  S.ultimo = -1;
  medir();
  suave();
  addEventListener('resize', medir);
  addEventListener('orientationchange', medir);
  document.fonts?.ready.then(() => { if (S.on) medir(); });
  if (!S.introHecha) intro();
  let last = performance.now();
  const loop = (now) => {
    if (!S.on) return;
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    // red de seguridad: sin pantalla de carga ni menú abierto, el scroll nunca queda bloqueado
    if (document.documentElement.style.overflow === 'hidden' && !document.querySelector('.ox-load')) { document.documentElement.style.overflow = ''; L.cargando = false; }
    try { frame(dt); } catch (e) { console.error(e); }
    S.raf = requestAnimationFrame(loop);
  };
  S.raf = requestAnimationFrame(loop);
}

export function stopInicio() {
  S.on = false;
  cancelAnimationFrame(S.raf);
  try { S.lenis?.destroy(); } catch { /* nada */ }
  S.lenis = null;
  S.io?.disconnect();
  S.io = null;
  S.timers.forEach(clearTimeout);
  S.timers = [];
  removeEventListener('resize', medir);
  removeEventListener('orientationchange', medir);
  document.documentElement.classList.remove('lenis', 'lenis-smooth');
  document.documentElement.style.overflow = '';
  document.querySelector('.ox-load')?.remove();
  L.cargando = false; // si se repinta en plena carga, la carga se da por terminada
  document.getElementById('nav')?.classList.remove('ox-top');
}

/** Lleva a un punto de la historia (anclas con data-s) o a cualquier elemento. */
// el menú a pantalla completa congela el scroll mientras está abierto
export function pausaScroll(on) {
  if (on) S.lenis?.stop();
  else if (!L.cargando) S.lenis?.start();
}

export function irA(el) {
  if (!el) return;
  let y = null;
  if (el.dataset?.s != null && L.story) y = L.story.offsetTop + Number(el.dataset.s) * L.k;
  if (S.lenis) S.lenis.scrollTo(y ?? el, { duration: 1.4 });
  else if (y != null) scrollTo({ top: y, behavior: reduce() ? 'auto' : 'smooth' });
  else el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' });
}

function suave() {
  // Scroll nativo del navegador: la capa de scroll suave llegó a dejarlo bloqueado.
  return;
  // eslint-disable-next-line no-unreachable
  if (reduce()) return;
  const crear = () => {
    if (!S.on || S.lenis || !window.Lenis) return;
    S.lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: false });
    if (L.cargando && document.querySelector('.ox-load')) S.lenis.stop();
  };
  if (window.Lenis) return crear();
  let s = document.querySelector('script[data-lenis]');
  if (!s) {
    s = document.createElement('script');
    s.src = 'js/vendor/lenis.min.js';
    s.dataset.lenis = '1';
    document.head.append(s);
  }
  s.addEventListener('load', crear, { once: true });
}

// ——— medidas: lienzo de diseño escalado a la pantalla ———
const dedo = () => matchMedia('(pointer: coarse)').matches;
/** Alto de la pantalla del móvil con la barra de direcciones a la vista (svh) y escondida (lvh). */
function alto(unidad) {
  const d = document.createElement('div');
  d.style.cssText = `position:fixed;top:0;width:0;visibility:hidden;height:100vh;height:100${unidad}`;
  document.body.append(d);
  const h = d.offsetHeight;
  d.remove();
  return h || innerHeight;
}
function medir(e) {
  if (!S.on) return;
  const vw = document.documentElement.clientWidth;
  // En el móvil la barra de direcciones se esconde y vuelve al bajar y subir. Eso no cambia nada: recalcular entonces
  // alargaba la página de golpe y parecía que el scroll se disparaba.
  if (e?.type === 'resize' && dedo() && vw === L.vw) {
    if (innerHeight > L.vt) { L.vt = innerHeight; L.stage.style.height = L.panel.style.height = `${L.vt}px`; L.rig.setAttribute('viewBox', `0 0 ${vw} ${L.vt}`); } // navegador que no dijo su alto de verdad
    return;
  }
  const vh = dedo() ? alto('svh') : innerHeight, vt = dedo() ? Math.max(vh, alto('lvh')) : vh; // se dibuja para la pequeña y se cubre la grande
  const pt = vw < 820 && vh > 1.1 * vw;
  const C = { ...(pt ? ESC.p : ESC.d) };
  let u, ox, oy, FH;
  if (pt) { u = Math.min(vw / 600, vh / 1150); ox = (vw - 600 * u) / 2; oy = 0; FH = vh / u; C.reposo = FH / 2; C.by = 0.5 * FH; C.s2y = 0.36 * FH; }
  else { u = Math.min(vw / 1440, vh / 900); ox = (vw - 1440 * u) / 2; oy = (vh - 900 * u) / 2; FH = 900; }
  const k = (vh / 900) * (pt ? 1.25 : 1); // píxeles de scroll por píxel de diseño: con el dedo se avanza a tirones largos, así que cada escena dura más
  Object.assign(L, { vw, vh, vt, k, pt, C, u, ox, oy, FH });
  L.root.classList.toggle('pt', pt);
  L.stage.style.height = `${vt}px`;
  L.panel.style.height = `${vt}px`;
  const total = T.franja + C.franja + 250;
  L.total = total;
  L.story.style.height = `${total * k + vt}px`;

  // camión: perfil de largo L; frente y tres cuartos a la misma altura de cabina
  const perfilH = C.camionL * CAMION[2];
  L.frenteH = perfilH * 0.9;
  L.tam = [
    [L.frenteH / CAMION[0], L.frenteH],
    [perfilH * 1.02 / CAMION[1], perfilH * 1.02],
    [C.camionL, perfilH],
  ];
  L.trucks.forEach((im, i) => { im.style.width = `${L.tam[i][0] * u}px`; });

  // grúa
  L.crane.style.width = `${C.gruaW * u}px`;
  const g = C.gruaW * u;
  Object.assign(L.mast.style, { left: `${GRUA.mastX * g}px`, top: `${GRUA.corte * g - 1}px`, width: `${GRUA.mastW * g}px`, height: `${vh * 2.2}px`, backgroundSize: `100% ${GRUA.tramo * g}px` });

  // piedra y gancho a su tamaño de partida (luego solo se escalan)
  L.cajaW = C.bloqueW / PIEDRA.cuerpoW;
  L.block.style.width = `${L.cajaW * u}px`;
  L.hook.style.width = `${C.ganchoH * GANCHO.ancho * u}px`;

  // lienzo del héroe
  L.frame.style.width = `${C.col}px`;
  L.frame.style.height = `${FH}px`;
  L.frame.style.transform = `translate(${ox}px, ${oy}px) scale(${u})`;
  colocarMarca();

  // franja
  L.track.style.setProperty('--ph', String(FH - C.reposo));
  L.rig.setAttribute('viewBox', `0 0 ${vw} ${vt}`);
  S.ultimo = -1;
}

function colocarMarca() {
  const { C } = L;
  const bodyH = C.bloqueW * PIEDRA.cuerpoH;
  const fs = parseFloat(getComputedStyle(L.big).fontSize);
  // centro de las mayúsculas sobre el centro de la piedra
  L.big.style.left = `${C.bx + C.bloqueW / 2 + (L.pt ? 18 : 34)}px`;
  L.big.style.top = `${C.by - 0.5 * fs * 0.72 - fs * 0.14}px`;
  L.tag.style.left = `${C.bx - C.bloqueW / 2}px`;
  L.tag.style.top = `${C.by + bodyH / 2 + (L.pt ? 22 : 30)}px`;
  if (L.pt) { L.copy.style.left = '40px'; L.copy.style.top = `${C.by + bodyH / 2 + 80}px`; }
  else { L.copy.style.left = '560px'; L.copy.style.top = '318px'; }
  L.word.style.transformOrigin = `${C.bx}px ${C.by}px`;
}

// ——— cada fotograma ———
function frame(dt) {
  const { C, u, ox, oy, vt, k, FH } = L;
  if (!C) return;
  // la animación sigue al scroll con un pelín de inercia, para que la rueda del ratón no vaya a saltos
  const yReal = Math.max(0, scrollY - L.story.offsetTop);
  S.ys = S.ys == null || reduce() || Math.abs(yReal - S.ys) < 0.4 ? yReal : S.ys + (yReal - S.ys) * (1 - Math.exp(-dt * (L.pt ? 10 : 14)));
  const y = S.ys;
  const Sv = y / k;
  marquesina(dt);
  navArriba(y);
  if (Math.abs(Sv - S.ultimo) < 0.01) return;
  S.ultimo = Sv;
  const P = (x, yy) => [ox + x * u, oy + yy * u];

  // 1. la marca se aparta
  const a = sine(seg(Sv, T.wA, T.wB));
  L.word.style.transform = a ? `translateY(${-150 * a}px) scale(${1 - 0.15 * a})` : '';
  L.word.style.opacity = String(1 - a);
  L.word.style.filter = a > 0.01 && a < 0.99 ? `blur(${(7 * a).toFixed(2)}px)` : '';
  L.word.style.visibility = a >= 1 ? 'hidden' : '';

  // 2. grúa: sube y luego se va a la derecha
  const sube = quadOut(seg(Sv, T.wA, T.grua));
  const fuera = cubicIO(seg(Sv, T.gruaA, T.gruaB));
  const gx = C.bx - GRUA.carroX * C.gruaW + C.gruaDX * sube + fuera * (L.vw / 2) / u;
  const gy = C.picoY - GRUA.pico * C.gruaW + C.gruaDY * sube;
  const [gsx, gsy] = P(gx, gy);
  L.crane.style.transform = `translate3d(${gsx.toFixed(1)}px,${gsy.toFixed(1)}px,0)`;
  L.crane.style.visibility = fuera >= 1 ? 'hidden' : '';

  // 3. horizonte: el camión y la mitad oscura suben desde abajo
  const truckH = L.frenteH;
  const hz = lerp(Math.max(FH, (vt - oy) / u) + truckH + 20, C.reposo, quadOut(seg(Sv, T.camion, T.panel)));
  L.panel.style.transform = `translate3d(0,${(oy + hz * u).toFixed(1)}px,0)`;
  const pOn = Sv >= T.revela;
  if (pOn !== S.pOn) { S.pOn = pOn; L.panel.classList.toggle('on', pOn); }

  // cielo
  const franja = clamp(Sv - T.franja, 0, C.franja);
  L.sky.style.opacity = String(sine(seg(Sv, T.cieloA, T.cieloB)));
  const skyTop = oy + (hz + 2 - C.cielo) * u;
  L.sky.style.transform = `translate3d(0,${skyTop.toFixed(1)}px,0)`;
  L.sky.style.height = `${C.cielo * u}px`;
  L.sky.style.backgroundPositionX = `${(-franja * 0.35 * u).toFixed(1)}px`;

  // 4. piedra
  const s = lerp(1, C.s2, a);
  const bodyW = C.bloqueW * s;
  const bodyH = bodyW * PIEDRA.cuerpoH;
  const cx = lerp(C.bx, C.cx, a);
  const libre = lerp(C.by, C.s2y, a) + 40 * seg(Sv, T.wB, T.camion);
  const cama = hz - 0.36 * truckH;
  const cy = Math.min(libre, cama - bodyH / 2);
  const cajaW = L.cajaW * s;
  const cajaH = cajaW * PIEDRA.alto;
  const cajaX = cx - PIEDRA.cx * cajaW;
  const cajaY = cy - PIEDRA.cy * cajaH;
  const [bsx, bsy] = P(cajaX, cajaY);
  L.block.style.transform = `translate3d(${bsx.toFixed(1)}px,${bsy.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
  L.block.style.visibility = Sv >= T.piedraFuera ? 'hidden' : '';

  // 5. gancho y eslingas; después sube y se va
  const hH = C.ganchoH * lerp(1, 0.8, a);
  const hW = hH * GANCHO.ancho;
  const armY = cajaY + PIEDRA.armY * cajaH;
  const arriba = cubicIO(seg(Sv, T.ganchoA, T.ganchoB)) * (cy + 300);
  const cazoX = cx;
  const cazoY = armY - C.caida * hH - arriba;
  const hx = cazoX - GANCHO.cazoX * hW;
  const hy = cazoY - GANCHO.cazoY * hH;
  const [hsx, hsy] = P(hx, hy);
  L.hook.style.transform = `translate3d(${hsx.toFixed(1)}px,${hsy.toFixed(1)}px,0) scale(${(hH / C.ganchoH).toFixed(4)})`;
  const tx = gx + GRUA.carroX * C.gruaW;
  const ty = Math.max(-10 / u - oy / u, gy + GRUA.carroY * C.gruaW);
  const [c1x, c1y] = P(tx, ty);
  const [k1x, k1y] = P(hx + hW * 0.42, hy + hH * 0.03);
  const [k2x] = P(hx + hW * 0.58, 0);
  const [bx, by] = P(cazoX, cazoY);
  const [e1x, e1y] = P(cajaX + PIEDRA.armL * cajaW, armY);
  const [e2x] = P(cajaX + PIEDRA.armR * cajaW, 0);
  const [r1x, r1y] = P(cajaX + 0.3 * cajaW, cajaY + PIEDRA.atras * cajaH);
  const [r2x] = P(cajaX + 0.7 * cajaW, 0);
  const sueltas = Sv >= T.piedraFuera ? 0 : 1;
  const d = (x1, y1, x2, y2) => `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  const [pc1, pc2, ps3, ps4, ps1, ps2] = L.cab;
  const half = (k2x - k1x) / 2;
  pc1.setAttribute('d', d(c1x - half, c1y, k1x, k1y));
  pc2.setAttribute('d', d(c1x + half, c1y, k2x, k1y));
  const slings = sueltas ? [d(bx, by, r1x, r1y), d(bx, by, r2x, r1y), d(bx, by, e1x, e1y), d(bx, by, e2x, e1y)] : ['', '', '', ''];
  [ps3, ps4, ps1, ps2].forEach((p, i) => p.setAttribute('d', slings[i]));
  L.hook.style.visibility = hy * u + oy + hH * u < -20 ? 'hidden' : '';

  // 6. camión: de frente a perfil con tres vistas
  const giro = cubicIO(seg(Sv, T.giroA, T.giroB));
  const ver = Sv > T.camion - 40;
  const op = [
    1 - smooth(seg(giro, 0.16, 0.4)),
    smooth(seg(giro, 0.16, 0.4)) * (1 - smooth(seg(giro, 0.6, 0.84))),
    smooth(seg(giro, 0.6, 0.84)),
  ];
  const sx = [1 + 0.4 * seg(giro, 0, 0.4), lerp(0.72, 1.12, seg(giro, 0.16, 0.84)), lerp(0.8, 1, seg(giro, 0.6, 1))];
  L.trucks.forEach((im, i) => {
    const [w, h] = L.tam[i];
    const [px, py] = P(C.cx - (w * sx[i]) / 2, hz - h);
    const o = ver ? op[i] : 0;
    im.style.opacity = o.toFixed(3);
    im.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scaleX(${sx[i].toFixed(4)})`;
  });

  // 7. franja de lado a lado
  L.track.style.transform = `translate3d(${(ox - franja * u).toFixed(1)}px,0,0) scale(${u})`;
  const cOn = franja > C.cOn;
  if (cOn !== S.cOn) {
    S.cOn = cOn;
    L.track.classList.toggle('c-on', cOn);
    L.stats.forEach((n) => {
      const digs = String(n.dataset.n).split('').map(Number);
      n.querySelectorAll('.dg i').forEach((col, k) => { col.style.transform = `translateY(${cOn ? -digs[k] : 0}em)`; });
    });
  }
}

function marquesina(dt) {
  if (!L.mq || reduce()) return;
  S.mq += 30 * dt;
  const w = L.mq.scrollWidth / 6;
  if (w > 0 && S.mq > w) S.mq -= w;
  L.mq.style.transform = `translate3d(${-S.mq.toFixed(1)}px,0,0)`;
}

function navArriba(y) {
  const top = y < L.total * L.k + L.vh * 0.6;
  if (top !== S.top) { S.top = top; L.nav?.classList.toggle('ox-top', top); }
}

// ——— pantalla de carga: contador a 100 y escalera que destapa la escena ———
function intro() {
  S.introHecha = true;
  const fotos = ['grua', 'piedra', 'gancho', 'camion-0'].map((n) => `img/web/club/${n}.webp`);
  const el = document.createElement('div');
  el.className = 'ox-load';
  el.setAttribute('aria-hidden', 'true');
  const dg = '<span class="dg"><i>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</i></span>';
  el.innerHTML = `<canvas></canvas>
    <div class="ox-lmark"><i class="cable"></i><img src="img/emblema-128.png" alt=""><p class="w"><span>C</span><span>L</span><span>U</span><span>B</span></p><p class="s"><span>Del Constructor</span></p></div>
    <p class="ox-lcount">${dg}${dg}${dg}<em>%</em></p><p class="ox-lmeta">El Club del Constructor<br>Mallorca</p><i class="ox-lbar"></i>`;
  document.body.append(el);
  L.cargando = true;
  document.documentElement.style.overflow = 'hidden';
  S.lenis?.stop();
  const cv = el.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const cols = [...el.querySelectorAll('.ox-lcount .dg i')];
  const bar = el.querySelector('.ox-lbar');
  const t0 = performance.now();
  let hechas = 0;
  let listo = false;
  let fuentes = false;
  fotos.forEach((src) => { const im = new Image(); im.onload = im.onerror = () => { hechas += 1; }; im.src = src; });
  document.fonts?.ready.then(() => { fuentes = true; });
  if (!document.fonts) fuentes = true;
  later(() => { listo = true; }, reduce() ? 4000 : 10000);
  let shown = 0;
  let fin = 0;
  const tam = () => { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = innerHeight * r; ctx.setTransform(r, 0, 0, r, 0, 0); };
  tam();
  const pinta = (p) => {
    const W = innerWidth;
    const H = innerHeight;
    const pt = W < 820 && H > 1.1 * W;
    const N = pt ? 7 : 12;
    const M = pt ? 9 : 7;
    ctx.clearRect(0, 0, W, H);
    const cw = W / N;
    for (let i = 0; i < N; i++) {
      const loc = clamp((p - (i / (N - 1)) * 0.45) / 0.55);
      const rows = Math.floor(loc * (M + 0.999));
      const yb = H - (rows * H) / M;
      ctx.fillStyle = '#111215';
      ctx.fillRect(Math.floor(i * cw), 0, Math.ceil(cw) + 1, Math.max(0, yb));
      if (rows > 0 && rows < M) {
        ctx.fillStyle = '#F3B111';
        ctx.fillRect(Math.floor(i * cw), yb, Math.ceil(cw) + 1, Math.max(3, (H / M) * 0.1));
      }
    }
  };
  pinta(0);
  const quitar = () => {
    el.remove();
    L.cargando = false;
    document.documentElement.style.overflow = '';
    S.lenis?.start();
  };
  if (reduce()) {
    const mira = () => { if (!S.on) return; if ((hechas >= fotos.length && fuentes) || listo) quitar(); else later(mira, 100); };
    return mira();
  }
  const paso = (now) => {
    if (!S.on || !el.isConnected) return;
    const t = (now - t0) / 1000;
    if (!listo && hechas >= fotos.length && fuentes && t > 1.1) listo = true;
    const meta = listo ? 100 : Math.min(96, 80 * (hechas / fotos.length) + 16 * Math.min(t / 1.1, 1));
    shown += (meta - shown) * 0.12;
    if (meta === 100 && 100 - shown < 0.4) shown = 100;
    const v = Math.round(shown);
    const ds = String(v).padStart(3, '0').split('').map(Number);
    cols.forEach((c, k) => { c.style.transform = `translateY(${-ds[k]}em)`; });
    bar.style.width = `${shown}%`;
    if (v >= 100 && !fin) {
      fin = now;
      later(() => el.classList.add('fade'), 250 + 120);
      later(() => el.classList.add('out'), 250 + 200);
      el.querySelectorAll('.ox-lmark .w span').forEach((sp, k) => { sp.style.transitionDelay = `${k * 35}ms`; });
      later(() => el.classList.add('up'), 250 + 330);
      later(() => { L.block?.classList.add('flash'); }, 250 + 350);
      later(quitar, 250 + 750);
    }
    if (fin) pinta(sine(clamp((now - fin - 250) / 700)));
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
