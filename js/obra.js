// Escenas de la portada: la casa que se construye con el scroll, el texto que aparece
// letra a letra, la galería 3D, los pasos con barrido de foto y la banda final.
// Un solo bucle de animación; cada parte se salta si no está en pantalla.

const S = { on: false, raf: 0, lenis: null, io: null, timers: [], introHecha: false };
const H = { t: 0 };
const G = {};
const P = {};
const B = {};

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (t) => t * t * (3 - 2 * t);
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => matchMedia('(max-width: 820px), (orientation: portrait)').matches;
const later = (fn, ms) => { const id = setTimeout(fn, ms); S.timers.push(id); return id; };

// Fotogramas de la obra: dibujo → estructura → muros → casa terminada al anochecer.
const FOTOS = 4;
const fuente = (i) => `img/web/obra/f${i}${small() ? '-m' : ''}.webp`;

export function startObra() {
  stopObra();
  const root = document.querySelector('.lx');
  if (!root) return;
  S.on = true;
  S.root = root;
  root.querySelectorAll('.split').forEach(partir);
  revelar(root);
  heroSetup(root);
  galeriaSetup(root);
  pasosSetup(root);
  bandaSetup(root);
  suave();
  addEventListener('resize', alCambiar);
  let last = performance.now();
  const loop = (now) => {
    if (!S.on) return;
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    try { S.lenis?.raf(now); } catch { /* sigue */ }
    for (const f of [heroFrame, galeriaFrame, pasosFrame, bandaFrame]) {
      try { f(now, dt); } catch { /* una parte no para las demás */ }
    }
    S.raf = requestAnimationFrame(loop);
  };
  S.raf = requestAnimationFrame(loop);
}

export function stopObra() {
  S.on = false;
  cancelAnimationFrame(S.raf);
  try { S.lenis?.destroy(); } catch { /* nada */ }
  S.lenis = null;
  S.io?.disconnect();
  S.timers.forEach(clearTimeout);
  S.timers = [];
  removeEventListener('resize', alCambiar);
  document.documentElement.classList.remove('lenis', 'lenis-smooth');
}

/** Desplaza hasta un elemento con el mismo scroll suave de la portada. */
export function irA(el) {
  if (!el) return;
  if (S.lenis) S.lenis.scrollTo(el, { duration: 1.2 });
  else el.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' });
}

function alCambiar() {
  if (!S.on) return;
  heroTam();
  galeriaTam();
  H.dibujado = '';
}

// ——— Scroll suave (Lenis, servido desde la propia web) ———
function suave() {
  if (reduce()) return;
  const crear = () => {
    if (!S.on || S.lenis || !window.Lenis) return;
    S.lenis = new window.Lenis({ lerp: 0.16, wheelMultiplier: 1.1 });
  };
  if (window.Lenis) return crear();
  if (!document.querySelector('script[data-lenis]')) {
    const s = document.createElement('script');
    s.src = 'js/vendor/lenis.min.js';
    s.dataset.lenis = '1';
    s.onload = crear;
    document.head.append(s);
  } else {
    document.querySelector('script[data-lenis]').addEventListener('load', crear, { once: true });
  }
}

// ——— Texto letra a letra ———
function partir(block) {
  if (block.dataset.partido) return;
  block.dataset.partido = '1';
  block.querySelectorAll('.l1, .l2').forEach((line) => {
    const txt = line.textContent;
    line.textContent = '';
    for (const c of txt) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      s.setAttribute('aria-hidden', 'true');
      line.append(s);
    }
  });
}

function letras(block, on, ya = false) {
  if (!block) return;
  (block._t || []).forEach(clearTimeout);
  block._t = [];
  const lines = [...block.querySelectorAll('.l1, .l2')];
  const fades = [...block.querySelectorAll('.fadeup')];
  if (!on || ya || reduce()) {
    block.querySelectorAll('.ch').forEach((c) => c.classList.toggle('in', on));
    fades.forEach((f) => f.classList.toggle('in', on));
    return;
  }
  lines.forEach((line, li) => line.querySelectorAll('.ch').forEach((c, i) => {
    block._t.push(setTimeout(() => c.classList.add('in'), li * 30 + i * 8));
  }));
  fades.forEach((f, k) => block._t.push(setTimeout(() => f.classList.add('in'), 120 + k * 120)));
}

// ——— Apariciones al entrar en pantalla ———
function revelar(root) {
  const els = root.querySelectorAll('.rv, .lx-sec .fadeup, .lx-band .fadeup');
  if (reduce()) { els.forEach((e) => e.classList.add('in')); return; }
  S.io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); S.io.unobserve(e.target); }
  }, { threshold: 0.25 });
  els.forEach((e) => S.io.observe(e));
}

// ——— Portada: la casa que se construye ———
function heroSetup(root) {
  const sec = root.querySelector('.lx-hero');
  if (!sec) return;
  H.sec = sec;
  H.cam = sec.querySelector('.hcam');
  H.plate = sec.querySelector('#heroPlate');
  H.scrimL = sec.querySelector('.scrimL');
  H.scrimD = sec.querySelector('.scrimD');
  H.a = sec.querySelector('#copyA');
  H.b = sec.querySelector('#copyB');
  H.hint = sec.querySelector('.lx-hint');
  H.aOn = null;
  H.bOn = false;
  H.ya = S.introHecha; // al repintar la misma portada, el texto sale ya puesto
  H.dibujado = '';
  H.tam = '';
  // Cuatro fotos apiladas: la tarjeta gráfica solo cambia su opacidad y la cámara.
  H.imgs = [...sec.querySelectorAll('.hf')];
  const resto = () => H.imgs.slice(1).forEach((im, k) => { if (!im.src) { im.decoding = 'async'; im.src = fuente(k + 1); } });
  H.plate.addEventListener('load', () => { H.dibujado = ''; H.tam = ''; });
  if (H.plate.complete && H.plate.naturalWidth) resto();
  else H.plate.addEventListener('load', resto, { once: true });
  cortina(sec);
}

function heroTam() { H.dibujado = ''; H.alto = 0; }

/** Barras verticales que destapan la portada al cargar, de arriba abajo y en escalera. */
function cortina(sec) {
  const cv = sec.querySelector('#cells');
  if (!cv) return;
  if (S.introHecha || reduce()) {
    cv.style.display = 'none';
    S.introHecha = true;
    return;
  }
  const ctx = cv.getContext('2d');
  const W = (cv.width = innerWidth);
  const Hh = (cv.height = innerHeight);
  const GC = small() ? 5 : 10;
  const STAG = small() ? 90 : 52;
  const BAR = 280;
  const DUR = (GC - 1) * STAG + BAR;
  const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
  const dibuja = (ms) => {
    ctx.clearRect(0, 0, W, Hh);
    ctx.fillStyle = '#FBF4E6';
    for (let c = 0; c < GC; c++) {
      const p = ease(clamp((ms - c * STAG) / BAR));
      if (p >= 1) continue;
      const x0 = Math.round((c * W) / GC);
      const x1 = Math.round(((c + 1) * W) / GC);
      const y0 = Math.round(p * Hh);
      ctx.fillRect(x0, y0, x1 - x0, Hh - y0);
    }
  };
  dibuja(0);
  let empezado = false;
  const empezar = () => {
    if (empezado || !S.on) return;
    empezado = true;
    later(() => {
      const t0 = performance.now();
      const paso = (now) => {
        const ms = now - t0;
        dibuja(ms);
        if (ms < DUR && S.on) requestAnimationFrame(paso);
      };
      requestAnimationFrame(paso);
    }, 150);
    later(() => { S.introHecha = true; }, 150 + DUR - 250);
    later(() => { cv.style.display = 'none'; }, 150 + DUR + 100);
  };
  if (H.plate.complete && H.plate.naturalWidth) empezar();
  else H.plate.addEventListener('load', empezar, { once: true });
  later(empezar, 2500);
}

function heroFrame(now, dt) {
  if (!H.sec) return;
  const r = H.sec.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const raw = clamp(-r.top / (r.height - innerHeight));
  const p = clamp(raw / 0.82);
  // 0 → 0,6: la obra se levanta. 0,6 → 1: la cámara se acerca a la casa terminada.
  const tgt = p < 0.42 ? (0.6 * p) / 0.42 : 0.6 + (0.4 * (p - 0.42)) / 0.58;
  H.t += (tgt - H.t) * (1 - Math.exp(-16 * dt));
  if (Math.abs(tgt - H.t) < 0.0015) H.t = tgt;
  if (reduce()) H.t = tgt;
  heroDibuja(H.t);

  H.hint?.style.setProperty('opacity', String(1 - clamp(p / 0.06)));
  if (H.scrimL) H.scrimL.style.opacity = String(1 - clamp((p - 0.4) / 0.12));
  if (H.scrimD) H.scrimD.style.opacity = String(clamp((p - 0.55) / 0.15));

  const a = 1 - clamp((p - 0.47) / 0.09);
  H.a.style.opacity = String(a);
  H.a.style.filter = a < 1 ? `blur(${((1 - a) * 6).toFixed(2)}px)` : '';
  const aOn = S.introHecha && p < 0.44 ? true : p > 0.56 ? false : H.aOn;
  if (aOn !== H.aOn) { H.aOn = aOn; letras(H.a, !!aOn, H.ya); }

  const bOn = p > 0.58;
  if (bOn !== H.bOn) {
    H.bOn = bOn;
    H.b.classList.toggle('on', bOn);
    H.b.setAttribute('aria-hidden', String(!bOn));
    letras(H.b, bOn, H.ya);
  }
  H.ya = false;
}

function heroDibuja(t) {
  const b = clamp(t / 0.6);
  const viaje = smooth(clamp((t - 0.6) / 0.4));
  const pos = b * (FOTOS - 1);
  const k = Math.min(FOTOS - 2, Math.floor(pos));
  const mezcla = smooth(clamp((pos - k - 0.15) / 0.7));
  const key = `${k}|${mezcla.toFixed(3)}|${viaje.toFixed(4)}|${b.toFixed(4)}|${innerWidth}x${innerHeight}`;
  if (key === H.dibujado) return;
  H.dibujado = key;
  // Fundido entre la fase k y la siguiente.
  H.imgs.forEach((im, i) => {
    const o = i === k ? 1 : i === k + 1 && im.complete && im.naturalWidth ? mezcla : 0;
    if (im._o !== o) { im._o = o; im.style.opacity = String(o); }
  });
  // Cámara: acercamiento lento a la casa. En ordenador la casa vive en el tercio derecho.
  const mov = small();
  const Z = mov ? 1 + 0.035 * b + 0.16 * viaje : 1.2 + 0.03 * b + 0.14 * viaje;
  const ax = mov ? 0.76 - 0.06 * viaje : 0.16 + 0.24 * viaje;
  const ay = 0.5 - 0.05 * viaje;
  const W = innerWidth;
  const Hh = H.alto || (H.alto = H.sec.querySelector('.pin').clientHeight);
  const ref = H.plate;
  const nw = ref.naturalWidth || 1920;
  const nh = ref.naturalHeight || 1084;
  const s0 = Math.max(W / nw, Hh / nh);
  const dw = nw * s0;
  const dh = nh * s0;
  // cada foto ocupa su tamaño real "cover", centrada; se mueve y escala el conjunto
  const tam = `${Math.round(dw)}x${Math.round(dh)}`;
  if (H.tam !== tam) {
    H.tam = tam;
    const css = `width:${dw.toFixed(1)}px;height:${dh.toFixed(1)}px;left:${((W - dw) / 2).toFixed(1)}px;top:${((Hh - dh) / 2).toFixed(1)}px`;
    H.imgs.forEach((im) => { im.style.cssText = `${css};opacity:${im._o ?? (im === ref ? 1 : 0)}`; });
  }
  const tx = (W - Z * dw) * ax - Z * (W - dw) / 2;
  const ty = (Hh - Z * dh) * ay - Z * (Hh - dh) / 2;
  H.cam.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${Z.toFixed(4)})`;
}

// ——— Galería 3D fijada ———
function galeriaSetup(root) {
  const sec = root.querySelector('.lx-gal');
  if (!sec) return;
  G.sec = sec;
  G.slides = [...sec.querySelectorAll('.slide')];
  G.cards = G.slides.map((s) => s.querySelector('.gcard'));
  G.txts = G.slides.map((s) => s.querySelector('.txt'));
  G.fill = sec.querySelector('.prog i');
  G.act = -1;
  sec.querySelectorAll('[data-gal]').forEach((b) => b.addEventListener('click', () => {
    const next = clamp(G.act + Number(b.dataset.gal), 0, G.slides.length - 1);
    const top = sec.getBoundingClientRect().top + scrollY;
    const y = top + (next / (G.slides.length - 1)) * (sec.offsetHeight - innerHeight);
    if (S.lenis) S.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: 'smooth' });
  }));
  galeriaTam();
}

function galeriaTam() {
  if (!G.sec) return;
  const mov = small();
  G.pitch = mov ? innerWidth : innerWidth * 0.8;
  G.travel = G.pitch * (G.slides.length - 1);
  G.slides[0].style.transform = 'none';
  G.cardMid = G.cards[0].offsetLeft + G.cards[0].offsetWidth / 2;
  G.sec.style.height = `${innerHeight + G.travel * (mov ? 0.85 : 0.65)}px`;
}

function galeriaFrame() {
  if (!G.sec) return;
  const r = G.sec.getBoundingClientRect();
  if (r.bottom < -innerHeight * 0.2 || r.top > innerHeight * 1.2) return;
  const p = clamp(-r.top / (r.height - innerHeight));
  const x = -p * G.travel;
  const mov = small();
  const rest = mov ? innerWidth / 2 : innerWidth * 0.63;
  G.slides.forEach((s, i) => {
    const sx = i * G.pitch + x;
    s.style.transform = `translate3d(${sx.toFixed(1)}px,0,0)`;
    G.txts[i].style.opacity = String(clamp(1 - Math.abs(sx / G.pitch) * 1.7));
    const card = G.cards[i];
    const d = (sx + G.cardMid - rest) / innerWidth;
    const rot = clamp(d < 0 ? d * 120 : d * 70, -62, 32);
    card.style.transformOrigin = d < 0 ? '100% 50%' : '0% 50%';
    card.style.transform = `perspective(${(innerWidth * 0.9).toFixed(0)}px) rotateY(${rot.toFixed(2)}deg)`;
  });
  if (G.fill) G.fill.style.width = `${(p * 100).toFixed(2)}%`;
  const dentro = r.top < innerHeight / 2 && r.bottom > innerHeight / 2;
  const act = Math.round(p * (G.slides.length - 1));
  if (dentro && act !== G.act) {
    G.act = act;
    const s = G.slides[act];
    glitch(s.querySelector('h3'));
    glitch(s.querySelector('.val'), 900);
  }
}

const GLIFOS = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function glitch(el, dur = 340) {
  if (!el || reduce()) return;
  if (!el.dataset.final) el.dataset.final = el.innerHTML;
  const final = el.dataset.final;
  const tmp = document.createElement('div');
  tmp.innerHTML = final.replace(/<br\s*\/?>/g, '\n');
  const txt = tmp.textContent;
  const total = txt.replace(/\s/g, '').length || 1;
  const t0 = performance.now();
  cancelAnimationFrame(el._g);
  const paso = (now) => {
    const k = clamp((now - t0) / dur);
    if (k >= 1) { el.innerHTML = final; el.style.textShadow = ''; return; }
    let n = 0;
    const out = [...txt].map((c) => {
      if (c === '\n') return '<br>';
      if (/\s/.test(c)) return c;
      n++;
      if (n / total < k * 1.15 - 0.1) return c.replace(/[<>&]/g, '');
      const g = GLIFOS[Math.floor(Math.random() * GLIFOS.length)].replace(/[<>&]/g, '#');
      return `<span style="opacity:.55">${g}</span>`;
    }).join('');
    el.innerHTML = out;
    el.style.textShadow = `${((1 - k) * 3).toFixed(1)}px 0 rgba(242,242,240,.35)`;
    el._g = requestAnimationFrame(paso);
  };
  el._g = requestAnimationFrame(paso);
}

// ——— Pasos con barrido de foto ———
function pasosSetup(root) {
  const sec = root.querySelector('.lx-pasos');
  if (!sec) return;
  P.sec = sec;
  P.stages = [...sec.querySelectorAll('.stage')];
  P.card = sec.querySelector('.pcard');
  P.cap = sec.querySelector('.pcap');
  P.act = 0;
}

function pasosFrame() {
  if (!P.sec) return;
  const r = P.sec.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const ref = small() ? innerHeight * 0.7 : innerHeight / 2;
  let best = 0;
  let bd = Infinity;
  P.stages.forEach((s, i) => {
    const sr = s.getBoundingClientRect();
    const c = small() ? sr.top + innerHeight * 0.7 - innerHeight * 0.7 + sr.height * 0.35 : sr.top + sr.height / 2;
    const d = Math.abs(c - ref);
    if (d < bd) { bd = d; best = i; }
  });
  if (best === P.act) return;
  P.act = best;
  const s = P.stages[best];
  const lay = document.createElement('div');
  lay.className = 'lay wipe';
  lay.style.backgroundImage = `url("${s.dataset.img}")`;
  P.card.insertBefore(lay, P.cap);
  P.cap.innerHTML = s.dataset.cap;
  requestAnimationFrame(() => requestAnimationFrame(() => lay.classList.add('go')));
  later(() => {
    [...P.card.querySelectorAll('.lay')].forEach((l) => { if (l !== lay) l.remove(); });
  }, 420);
}

// ——— Foto del pie, que se mueve más despacio que la página ———
function bandaSetup(root) {
  const sec = root.querySelector('.pie-foto');
  if (!sec || reduce()) return;
  B.sec = sec;
  B.img = sec.querySelector('img');
}

function bandaFrame() {
  if (!B.sec) return;
  const r = B.sec.getBoundingClientRect();
  const vis = r.bottom > 0 && r.top < innerHeight;
  if (!vis) return;
  // la foto se mueve un poco más despacio que la página
  const k = clamp((innerHeight - r.top) / (innerHeight + r.height));
  B.img.style.transform = `translate3d(0,${((k - 0.5) * r.height * 0.12).toFixed(1)}px,0)`;
}
