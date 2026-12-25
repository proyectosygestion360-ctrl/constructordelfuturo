// El contador del club: cuánta gente entra, desde dónde, qué mira y qué falla. Solo suma totales por día.
// No usa cookies, no guarda nada en el navegador de quien visita y no apunta quién es nadie. Lo recibe functions/medidas.js (apuntar).
import { FIREBASE, REGION } from './firebase-config.js';

const q = new URLSearchParams(location.search);
const pruebas = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /probar-medidas/.test(location.search);
/** Solo cuenta en la web de verdad: ni en pruebas, ni robots, ni dentro del editor de «Mi web». */
const cuenta = pruebas || (/(^|\.)elclubdelconstructor\.org$/.test(location.hostname) && !navigator.webdriver && window.top === window);

/** Los aparatos de quien lleva el club no cuentan, ni con la sesión cerrada. Se marcan solos al entrar con la cuenta de administración. No va por IP: la del móvil cambia cada poco y la de una casa la comparten todos. */
const CASA = 'club-no-contar';
let casa = false;
try { casa = localStorage.getItem(CASA) === '1'; } catch { /* sin almacenamiento */ }
export function deCasa() { if (casa) return; casa = true; cola = []; try { localStorage.setItem(CASA, '1'); } catch { /* sin almacenamiento: se marca al volver a entrar */ } }

let fuera = '', propio = false;
try { const h = document.referrer && new URL(document.referrer).hostname; propio = h === location.hostname; fuera = h && !propio ? h : ''; } catch { /* sin origen */ }
const SITIOS = [['whatsapp', /whatsapp|wa\.me/], ['instagram', /instagram|^ig$/], ['facebook', /facebook|^fb$|messenger|fb\.me|^meta$/], ['linkedin', /linkedin|lnkd/], ['tiktok', /tiktok/], ['youtube', /youtu/], ['ia', /chatgpt|openai|perplexity|claude\.ai|gemini|copilot/], ['correo', /mail|outlook|android\.gm$|correo|resend/], ['google', /google|bing|duckduckgo|ecosia|yahoo/], ['grupo', /^grupo$/], ['tarjeta', /^tarjeta$/], ['directo', /^directo$/]];
const es = (t) => SITIOS.find(([, r]) => r.test(t))?.[0] || 'otra';
/** Se averigua solo, sin que nadie tenga que preparar enlaces: lo que diga el enlace, la app desde la que se abre, la página de la que viene o la marca que ponen las redes al pasar. */
const APPS = [['instagram', /Instagram/], ['tiktok', /musical_ly|BytedanceWebview|TikTok/i], ['linkedin', /LinkedInApp/], ['whatsapp', /WhatsApp/], ['facebook', /FBAN|FBAV|FB_IAB|Messenger/]];
const app = APPS.find(([, r]) => r.test(navigator.userAgent))?.[0];
const MARCAS = [['igsh', 'instagram'], ['igshid', 'instagram'], ['ttclid', 'tiktok'], ['li_fat_id', 'linkedin'], ['fbclid', 'facebook'], ['gclid', 'google'], ['gbraid', 'google'], ['wbraid', 'google'], ['msclkid', 'google']];
const dicho = (q.get('de') || q.get('utm_source') || '').toLowerCase();
const DE = dicho ? es(dicho) : app || (fuera && es(fuera) !== 'otra' ? es(fuera) : MARCAS.find(([m]) => q.has(m))?.[1] || (fuera ? 'otra' : 'directo'));
const limpio = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
const CAMPANA = limpio(q.get('utm_campaign'));
/** De dónde llega quien abre la web. Se mira una vez, al abrirla. */
export const deDonde = () => DE;
// El origen ya está leído: se quita de la dirección, para que no viaje si alguien copia el enlace.
if (q.has('de')) { q.delete('de'); try { History.prototype.replaceState.call(history, history.state, '', location.pathname + (q.size ? `?${q}` : '') + location.hash); } catch { /* da igual */ } }

const como = performance.getEntriesByType?.('navigation')[0]?.type;
/** Una visita es llegar de fuera. Pasar de una página a otra, recargar o volver atrás no lo es. */
export const recarga = como === 'reload';
const nueva = !propio && !recarga && como !== 'back_forward';
const aparato = !matchMedia('(pointer: coarse)').matches ? 'ordenador' : Math.min(screen.width, screen.height) < 600 ? 'movil' : 'tableta';

/* ---------- mandar ---------- */
let cola = [], reloj = 0;
const url = pruebas ? `http://127.0.0.1:5001/${q.get('proyecto') || 'demo-club'}/${REGION}/apuntar` : `https://${REGION}-${FIREBASE.projectId}.cloudfunctions.net/apuntar`;
function manda() {
  clearTimeout(reloj); reloj = 0;
  if (!cola.length) return;
  const l = cola.splice(0, 40);
  fetch(url, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { l, de: DE, aparato, campana: CAMPANA } }) }).catch(() => {});
}
/** Suma uno. Se juntan unos segundos y salen todos a la vez. `luego`: no corre prisa, espera a que haya más o a que se vaya. */
export function contar(que, cual = '', luego = false) {
  if (!cuenta || casa) return;
  const ya = que === 'minuto' && cola.find((x) => x.que === que);
  if (ya) ya.n += 1; else cola.push({ que, cual, ...(que === 'minuto' ? { n: 1 } : {}) });
  if (!luego || cola.length > 20 || ya?.n >= 5) reloj ||= setTimeout(manda, 2500);
}
const hechas = new Set();
/** Lo mismo, pero una sola vez cada vez que se abre la web. */
export function contarUna(que, cual = '') { const k = `${que}|${cual}`; if (!hechas.has(k)) { hechas.add(k); contar(que, cual); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) manda(); });
addEventListener('pagehide', manda);

/* ---------- lo que se cuenta solo ---------- */
let donde = 'inicio', quieto = 0;
/** Dice en qué página está. La primera vez, si llega de fuera, cuenta la visita y si se queda a mirar. */
export function pagina(nombre) {
  donde = nombre;
  if (nueva && !hechas.has('visita|')) {
    hechas.add('visita|'); contar('visita', nombre);
    // Treinta segundos con la página delante: se ha quedado a mirar.
    const cada = setInterval(() => { if (!document.hidden && (quieto += 1) >= 30) { clearInterval(cada); contarUna('queda'); } }, 1000);
  }
  contar('pagina', nombre);
}
/** Dentro de la plataforma: qué apartado se abre. Sin apuntar quién lo abre. */
export function pantalla(nombre) { donde = nombre; contar('dentro', nombre, true); }

if (cuenta) {
  // Si la web tarda en verse, y si algo se rompe: dónde y en qué línea, nunca lo que había escrito.
  let lcp = 0;
  try { new PerformanceObserver((l) => { lcp = l.getEntries().at(-1).startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch { /* navegador antiguo */ }
  setTimeout(() => { if (lcp) contarUna('carga', lcp < 2500 ? 'rapida' : lcp < 4000 ? 'normal' : 'lenta'); }, 7000);
  let fallos = 0;
  const fallo = (archivo, linea) => {
    const f = String(archivo || '').split(/[?#]/)[0].split('/').pop();
    if (/\.m?js$/.test(f) && String(archivo).includes(location.host) && (fallos += 1) <= 3) contarUna('fallo', `${donde}|${f}:${linea || 0}`);
  };
  addEventListener('error', (e) => { if (e.filename) fallo(e.filename, e.lineno); });
  addEventListener('unhandledrejection', (e) => { const m = String(e.reason?.stack || '').match(/(https?:\/\/[^\s)]+?):(\d+):\d+/); if (m) fallo(m[1], m[2]); });
}

/** En las páginas sueltas (guías, reformas, constructores): se cuenta sola, y al pasar a otra página nuestra no se pierde de dónde venía. */
export function paginaSuelta(nombre) {
  const [a, b] = location.pathname.replace(/(index)?\.html$/, '').split('/').filter(Boolean);
  pagina(nombre || (a === 'guias' && b ? `guia-${b}`.slice(0, 40) : a === 'reformas' && b ? `reformas-${b}`.slice(0, 40) : a || 'inicio'));
  if (DE !== 'directo') document.addEventListener('click', (e) => {
    const l = e.target.closest?.('a[href^="/"]');
    if (l && !l.search.includes('de=')) l.search = `${l.search ? `${l.search}&` : '?'}de=${DE}`;
  }, true);
}
