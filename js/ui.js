// Piezas pequeñas que se repiten: iconos, estrellas, avatares, avisos y ventanas.
import { GREMIOS } from './data.js';
import { rating, underReview, modo } from './store.js';

const P = {
  // gremios
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',
  brick: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 12h18M9 5v7M15 12v7"/>',
  drop: '<path d="M12 3.5s6 6 6 10.5a6 6 0 0 1-12 0C6 9.5 12 3.5 12 3.5Z"/>',
  bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z"/>',
  roller: '<rect x="3" y="3.5" width="14" height="6" rx="2"/><path d="M17 6.5h2.5a1 1 0 0 1 1 1V11a1 1 0 0 1-1 1H12v3"/><rect x="10.5" y="15" width="3" height="6" rx="1"/>',
  plank: '<rect x="3" y="7.5" width="18" height="9" rx="2.5"/><path d="M7.5 7.5c1.6 2.4 1.6 6.6 0 9M12.5 11h5M12.5 13.5h3"/>',
  layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
  snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8"/><path d="m9.5 4.5 2.5 2 2.5-2M9.5 19.5l2.5-2 2.5 2"/>',
  roof: '<path d="M2.5 12.5 12 4.5l9.5 8"/><path d="M5.5 11v8.5h13V11"/><path d="M9 15h6"/>',
  beam: '<path d="M5 4.5h14M5 19.5h14M10 4.5v15M14 4.5v15"/>',
  tiles: '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5"/><rect x="13" y="13" width="7.5" height="7.5" rx="1.5"/>',
  mountain: '<path d="m3 19 6-10 4 6 2-3 6 7H3Z"/>',
  key: '<circle cx="8" cy="15.5" r="4"/><path d="m11 12.5 8.5-8.5M16 7.5l2.5 2.5M13.5 10l2 2"/>',
  web: '<rect x="3" y="4.5" width="18" height="15" rx="3.5"/><path d="M3 9.5h18M6.5 7h.01M9.5 7h.01"/>',
  window: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M4 12h16"/>',
  crane: '<path d="M7 21V4.5M7 4.5 20 8H7M7 4.5 3.5 8H7M16.5 8v4"/><path d="M4 21h7"/><rect x="15" y="12" width="3" height="3" rx=".6"/>',
  pool: '<path d="M3 15.5c1.5 0 1.5 1.2 3 1.2s1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2M3 19.8c1.5 0 1.5 1.2 3 1.2s1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2 1.5 1.2 3 1.2 1.5-1.2 3-1.2"/><path d="M8 12.5V5.8a2.3 2.3 0 0 1 4.5-.6M15 12.5V5.8a2.3 2.3 0 0 1 4.5-.6M8 9h7"/>',
  // interfaz
  box: '<path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9L12 3Z"/><path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9"/>',
  megaphone: '<path d="M4 10v4a1 1 0 0 0 1 1h2.5L15 19V5L7.5 9H5a1 1 0 0 0-1 1Z"/><path d="M18.5 9.5a4 4 0 0 1 0 5M8 15v3.5a1.5 1.5 0 0 0 3 0V17"/>',
  handshake: '<path d="m3 8 4-2.5 4 1.5 2-1 4-1 4 3v6.5l-3 .5"/><path d="m3 8v7l3 .5 4.5 4a1.6 1.6 0 0 0 2.300-2.200M11 7l-3 3.500a1.700 1.700 0 0 0 2.500 2.200L13 10.500l5 5.500a1.500 1.500 0 0 1-2.200 2.100"/>',
  book: '<path d="M4 5.5A1.500 1.500 0 0 1 5.500 4H11a2 2 0 0 1 1 .300A2 2 0 0 1 13 4h5.500A1.500 1.500 0 0 1 20 5.500v12a1 1 0 0 1-1 1h-5.500a2 2 0 0 0-1.500.700 2 2 0 0 0-1.500-.700H5a1 1 0 0 1-1-1v-12Z"/><path d="M12 4.300v14.900"/>',
  lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/><circle cx="12" cy="15.500" r="1.200"/>',
  thumb: '<path d="M7.500 10.500 11 4a2.300 2.300 0 0 1 2.800 2.800L13 10h5a2 2 0 0 1 2 2.400l-1.200 5.600a2.500 2.500 0 0 1-2.400 2H7.500"/><rect x="3.500" y="10.500" width="4" height="9.500" rx="1.200"/>',
  flag: '<path d="M5 21V4M5 4.500c5-2.500 8 2.500 14 0v9c-6 2.500-9-2.500-14 0"/>',
  spark: '<path d="M12 3.500 13.800 9l5.700 1.800-5.700 1.800L12 18.100l-1.800-5.500L4.500 10.800 10.200 9 12 3.500Z"/><path d="M18.500 16.500v4M16.500 18.500h4"/>',
  image: '<rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><circle cx="9" cy="10" r="1.700"/><path d="m4.500 17.500 4.500-4 3.500 3 2.500-2 4.500 4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="3"/><path d="M15.5 5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chat: '<path d="M20 12a7.5 7.5 0 0 1-11 6.6L4 20l1.4-4.6A7.5 7.5 0 1 1 20 12Z"/>',
  medir: '<path d="M4 20.5h16"/><rect x="5" y="12" width="3.400" height="5.500" rx="1.200"/><rect x="10.300" y="7.500" width="3.400" height="10" rx="1.200"/><rect x="15.600" y="3.500" width="3.400" height="14" rx="1.200"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/>',
  users: '<circle cx="9" cy="8.5" r="3.3"/><path d="M2.5 20c.8-3.6 3.3-5 6.5-5s5.7 1.4 6.5 5"/><path d="M16 5.6a3.3 3.3 0 0 1 0 5.8M18.5 15.4c1.6.7 2.6 2.2 3 4.6"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.5-2.5h5L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z"/><circle cx="12" cy="13" r="3.2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
  euro: '<path d="M18 6.6A6.8 6.8 0 1 0 18 17.4M4 10.4h9M4 13.6h9"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.2 2.9 7.6 7 9.5 4.1-1.9 7-5.3 7-9.5V6l-7-3Z"/><path d="m9 12 2.2 2.2L15 10.4"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  send: '<path d="M4 12 20 4l-5 16-3.5-6.5L4 12Z"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7.500 8 6 8-6"/>',
  download: '<path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 19.500h14"/>',
  trash: '<path d="M4.500 7h15M9.500 7V5h5v2m-8 0 .8 12.500h9.400L17.500 7"/>',
  doc: '<path d="M7 3.500h7l4 4V20.500H7z"/><path d="M14 3.500v4h4M9.500 12h6m-6 3.500h6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
  crown: '<path d="m4 8 4 4 4-6 4 6 4-4-1.5 10h-13L4 8Z"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h9"/>',
  swap: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
  phone: '<path d="M6 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 5.7 2 2 0 0 1 6 3.5Z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  hammer: '<path d="m13.5 10.5-9 9a1.6 1.6 0 0 1-2.2-2.2l9-9"/><path d="M11 6.5 14.5 3l6.5 6.5-3.5 3.5-2-2-2.5-2.5-2-2Z"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2Z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  truth: '<path d="M20 12a7.5 7.5 0 0 1-11 6.6L4 20l1.4-4.6A7.5 7.5 0 1 1 20 12Z"/><path d="m9.2 12 2.1 2.1 3.7-3.8"/>',
  play: '<path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7Z" fill="currentColor"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.5Z"/>',
};

export function icon(name, size = 20, cls = '') {
  return `<svg class="i ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const gremio = (id) => GREMIOS.find((g) => g.id === id) || { id, name: id, icon: 'hammer' };

/** El emblema dorado del club, suelto. */
export const emblem = (size = 34, cls = '') =>
  `<img class="emblem ${cls}" src="img/emblema-128.png" width="${size}" height="${size}" alt="">`;

/** El sello completo: emblema y nombre del club, con la tipografía de la web. */
export const seal = (cls = '') =>
  `<span class="seal ${cls}" role="img" aria-label="El Club del Constructor. Juntos somos más fuertes. Construimos confianza.">
    <img src="img/emblema.png" alt=""><span class="l1">El club del</span><span class="l2">Constructor</span><span class="l3">Juntos somos más fuertes</span></span>`;

export const brand = (href, size = 34) =>
  `<a class="brand" href="${href}" aria-label="El Club del Constructor">${emblem(size)}<span>El Club del Constructor</span></a>`;

export function stars(value, size = '') {
  return `<span class="stars ${size}" style="--v:${Number(value).toFixed(2)}" aria-hidden="true">★★★★★</span>`;
}

export function ratingLine(id, big = false) {
  const r = rating(id);
  if (!r.n) return `<span class="rating none">Sin valoraciones todavía</span>`;
  const label = `${r.avg.toFixed(1).replace('.', ',')} de 5, ${r.n} ${r.n === 1 ? 'valoración' : 'valoraciones'}`;
  return `<span class="rating ${big ? 'big' : ''}" aria-label="${label}">${stars(r.avg)}<b>${r.avg.toFixed(1).replace('.', ',')}</b><span class="n">(${r.n})</span></span>`;
}

export function initials(name) {
  const w = name.replace(/[·|]/g, ' ').split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] || '') + (w[1]?.[0] || '')).toUpperCase();
}

/** El nombre corto para saludar: dos palabras, sin dejarlo a medias («Proyectos y» → «Proyectos y Gestión»). */
export function nombreCorto(n) {
  const w = String(n || '').trim().split(/\s+/);
  let i = 2;
  while (i < w.length && /^(y|i|e|&|de|del|d|la|las|el|los|les|els)$/i.test(w[i - 1])) i++;
  return w.slice(0, i).join(' ');
}

export function avatar(c, cls = '') {
  if (!c) return '';
  if (c.logo) return `<span class="avatar ${cls}"><img src="${c.logo}" alt=""></span>`;
  return `<span class="avatar ${cls}" style="--h:${c.hue ?? 210}">${esc(initials(c.name))}</span>`;
}

export function cover(c, cls = '') {
  const g = gremio(c.gremios[0]);
  if (c.cover) return `<div class="cover ${cls}"><img src="${c.cover}" alt=""></div>`;
  return `<div class="cover gen ${cls}" style="--h:${c.hue ?? 210}">${icon(g.icon, 120, 'wm')}</div>`;
}

export function planBadge(c) {
  if (c.plan === 'total') return `<span class="badge vip">${icon('crown', 13)}Empresa</span>`;
  if (c.plan === 'vip') return `<span class="badge vip">${icon('crown', 13)}VIP</span>`;
  if (c.plan === 'premium') return `<span class="badge premium">Premium</span>`;
  return '';
}

export function trustBadges(c) {
  const out = [];
  if (underReview(c.id)) out.push(`<span class="badge warn">En revisión</span>`);
  else if (c.verified) out.push(`<span class="badge ok">${icon('shield', 13)}${modo.real ? 'Comprobado por el club' : 'Verificado'}</span>`);
  return out.join('');
}

export function ago(iso) {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (d <= 0) return 'hoy';
  if (d === 1) return 'ayer';
  if (d < 7) return `hace ${d} días`;
  if (d < 30) return `hace ${Math.floor(d / 7)} sem.`;
  if (d < 365) return `hace ${Math.floor(d / 30)} ${Math.floor(d / 30) === 1 ? 'mes' : 'meses'}`;
  return `hace ${Math.floor(d / 365)} ${Math.floor(d / 365) === 1 ? 'año' : 'años'}`;
}

/* ---------- avisos ---------- */
export function toast(text, link) {
  const root = document.getElementById('toasts');
  root.querySelectorAll('.toast').forEach((t) => { if (t.firstElementChild.textContent === text) t.remove(); }); // el mismo aviso no se apila
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `<span>${esc(text)}</span>${link ? `<a href="${link.href}">${esc(link.label)}</a>` : ''}`;
  root.append(el);
  setTimeout(() => el.classList.add('out'), 4600);
  setTimeout(() => el.remove(), 5000);
}

/* ---------- ventanas ---------- */
let lastFocus = null;

export function openModal(html, { wide = false, mid = false } = {}) {
  const root = document.getElementById('modal-root');
  lastFocus = document.activeElement;
  root.innerHTML = `<div class="scrim" data-act="close-modal"></div>
    <div class="modal ${wide ? 'wide' : mid ? 'mid' : ''}" role="dialog" aria-modal="true">
      <button class="x" data-act="close-modal" aria-label="Cerrar">${icon('x', 18)}</button>${html}</div>`;
  root.classList.add('open');
  root.querySelector('input,textarea,select,button.btn')?.focus();
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.remove('open');
  root.innerHTML = '';
  lastFocus?.focus?.();
}

/** Reduce una foto antes de guardarla, para que quepa en el navegador. */
export function readImage(file, max = 1200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) return reject(new Error('no-image'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * k);
      cv.height = Math.round(img.height * k);
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve(cv.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad-image')); };
    img.src = url;
  });
}
