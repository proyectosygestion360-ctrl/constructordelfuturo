// Guía de la primera vez: señala cada botón del menú, dice para qué sirve y acaba pidiendo la foto.
// Sale sola una vez por cuenta. Se puede repetir desde «Mi cuenta».
import { state, save, me, modo } from './store.js';
import { nube, acc } from './nube.js';
import { nombreCorto, icon, esc, avatar } from './ui.js';
import { enClub } from './tablero.js';

/** Se saluda a la persona que firmó («Hola, Marc»), no a la empresa. */
export function saludo(u) {
  const p = String(nube.perfil?.decalogo?.firmadoPor || '').trim().split(/\s+/)[0];
  return p.length > 1 ? p[0].toUpperCase() + p.slice(1).toLowerCase() : nombreCorto(u.name);
}

const movil = () => innerWidth < 861;
let paso = -1, raiz = null, volver = null;

/** [dónde señala, título, frase]. En el móvil el menú es otro, así que los pasos también. */
const pasos = () => todos().filter(([d]) => d === 'ficha' || document.querySelector(d));
function todos() {
  if (enClub()) return movil() ? [
    ['.tabbar [href="#asistente"]', 'Aquí decides tú', 'Tu asistente lee lo que mandan los socios y te aconseja. Tú apruebas con un toque.'],
    ['.tabbar [href="#clientes"]', 'Aquí llegan los clientes', 'Lees lo que piden y eliges qué empresa del club le llama.'],
    ['.tabbar .main', 'Aquí avisas a todos', 'Convoca una reunión o escribe un aviso a nombre del club.'],
    ['.tabbar [data-act=mas]', 'Y aquí está todo lo demás', 'Socios, agenda, comunidad, trabajos y mensajes.'],
  ] : [
    ['.rail [href="#asistente"]', 'Aquí decides tú', 'Tu asistente lee lo que mandan los socios y te aconseja. Tú apruebas con un toque.'],
    ['.rail [href="#clientes"]', 'Aquí llegan los clientes', 'Lees lo que piden y eliges qué empresa del club le llama.'],
    ['.rail [href="#socios"]', 'Aquí llevas a los socios', 'Los buscas por oficio o municipio, les cambias el plan o les quitas el acceso.'],
    ['.rail [href="#reuniones"]', 'Aquí convocas reuniones', 'Pones día, hora y sitio, y les llega a todos.'],
    ['.rail [href="#comunidad"]', 'Aquí hablas con el club', 'Lo que escribes sale a nombre del club.'],
  ];
  const ficha = ['ficha', 'Ahora, ponte cara', 'Tu foto o tu logo es lo primero que ven los demás socios.'];
  return movil() ? [
    ['.tabbar [href="#calendario"]', 'Aquí tienes tu agenda', 'Tus citas y las reuniones del club, día a día.'],
    ['.tabbar .main', 'Aquí pasas una obra', '¿Te sobra trabajo o te falta gente? Se lo mandas a Alex, acordáis el porcentaje y él busca quién lo hace.'],
    ['.tabbar [href="#comunidad"]', 'Aquí está la gente', 'Pregunta una duda o enseña lo que has terminado.'],
    ['.tabbar [data-act=mas]', 'Y aquí está todo lo demás', 'Socios, tus obras con su contrato, mensajes y los clientes que te pase el club.'],
    ficha,
  ] : [
    ['.rail [href="#socios"]', 'Aquí encuentras a la gente', 'Busca por oficio o municipio, mira sus obras y pide hablar con quien quieras.'],
    ['.rail [href="#trabajos"]', 'Aquí se pasan las obras', '¿Te sobra una? Mándasela a Alex y él elige quién la hace. ¿Te falta? Pide una de las que salen aquí.'],
    ['.rail [href="#obras"]', 'Aquí llevas tus obras', 'El contrato, las firmas y los pagos, todo en el mismo sitio.'],
    ['.rail [href="#comunidad"]', 'Aquí se pregunta y se enseña', 'Preséntate, enseña una obra o pregunta una duda. Lo lee todo el club.'],
    ['.rail [href="#clientes"]', 'Aquí te llegan los clientes', 'Cuando el club te elige para uno, su teléfono aparece aquí.'],
    ficha,
  ];
}

const clave = () => (enClub() ? 'guiaClub' : 'guia');
// También se apunta aquí mismo: si recarga justo al cerrarla, no le vuelve a salir.
const aqui = () => `club-${clave()}-${nube.user?.uid}`;
const enEste = () => {
  try { if (!localStorage.getItem(aqui())) return false; } catch { return false; }
  if (nube.perfil) { nube.perfil.avisos = { ...nube.perfil.avisos, [clave()]: true }; acc.guiaVista(clave()); } // no llegó a guardarse: ahora sí, para sus otros aparatos
  return true;
};
const vista = () => (modo.real ? !nube.perfil || !!nube.perfil.avisos?.[clave()] || enEste() : !!state.guias?.[state.me]);
function apunta() {
  if (!modo.real) { (state.guias ||= {})[state.me] = true; save(); return; }
  if (!nube.perfil) return;
  nube.perfil.avisos = { ...nube.perfil.avisos, [clave()]: true };
  try { localStorage.setItem(aqui(), '1'); } catch { /* sin sitio */ }
  acc.guiaVista(clave());
}

/** Se llama cada vez que se pinta el inicio: arranca la primera vez, y si ya está abierta la recoloca. */
export function guia(ruta) {
  if (raiz) { if (ruta !== 'panel') return cierra(paso === 0); return pinta(true); }
  if (ruta !== 'panel' || !me() || vista() || document.querySelector('#modal-root > *')) return undefined;
  return abre();
}

export function abre() {
  if (raiz) return;
  document.querySelectorAll('.guia').forEach((x) => x.remove()); // la anterior podía estar aún desvaneciéndose
  volver = document.activeElement;
  paso = 0;
  raiz = document.createElement('div');
  raiz.className = 'guia';
  raiz.innerHTML = '<div class="g-luz" aria-hidden="true"></div><section class="g-carta" role="dialog" aria-modal="true" aria-labelledby="g-t" aria-describedby="g-p" tabindex="-1"></section>';
  document.body.append(raiz);
  fondo(true);
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    if (b.dataset.g === 'fin') cierra();
    else { paso += b.dataset.g === 'atras' ? -1 : 1; pinta(); }
  });
  addEventListener('resize', recoloca);
  addEventListener('keydown', tecla);
  pinta();
}

/** `sinVer`: la pantalla cambió sola antes de que la leyera (pasa al terminar el alta). No cuenta como vista. */
export function cierra(sinVer = false) {
  if (!raiz) return;
  const r = raiz;
  raiz = null;
  if (!sinVer) apunta();
  removeEventListener('resize', recoloca);
  removeEventListener('keydown', tecla);
  fondo(false);
  r.classList.add('fuera');
  if (sinVer) r.remove(); else setTimeout(() => r.remove(), 380);
  volver?.isConnected && volver.focus?.({ preventScroll: true });
}

/** Mientras dura, lo de detrás no se puede pulsar ni recorrer con el teclado. */
const fondo = (quieto) => [...document.body.children].forEach((x) => { if (x !== raiz && x.id !== 'toasts' && !/^(SCRIPT|STYLE)$/.test(x.tagName) && !x.classList.contains('guia')) x.inert = quieto; });

function tecla(e) {
  if (e.key === 'Escape') cierra();
  else if (e.key === 'ArrowRight' && paso < pasos().length - 1) { paso += 1; pinta(); }
  else if (e.key === 'ArrowLeft' && paso > 0) { paso -= 1; pinta(); }
}

let ancho = innerWidth;
const recoloca = () => { if (movil() !== (ancho < 861)) paso = 0; ancho = innerWidth; pinta(true); };

function pinta(quieta = false) {
  const l = pasos();
  paso = Math.min(paso, l.length - 1);
  const [donde, titulo, frase] = l[paso];
  const u = me();
  const carta = raiz.querySelector('.g-carta');
  const ultimo = paso === l.length - 1;
  const foto = donde === 'ficha', lista = foto && !!u.logo;
  carta.classList.toggle('foto', foto);
  carta.innerHTML = `<div class="g-in ${quieta ? 'ya' : ''}">
    ${paso === 0 ? `<p class="g-hola">Hola, <b>${esc(saludo(u))}</b>. Esto es un minuto.</p>` : ''}
    ${foto ? `<label class="g-foto" for="g-logo">${avatar(u, 'xl')}<i>${icon('camera', 18)}</i><span class="sr">Subir tu foto o tu logo</span><input id="g-logo" type="file" accept="image/*" data-upload="logo"></label>` : ''}
    <h2 id="g-t">${lista ? 'Así te ven los demás' : titulo}</h2><p id="g-p">${lista ? 'Ahora cuenta qué haces y sube fotos de tus obras.' : frase}</p>
    <footer>${lista ? '' : `<span class="g-puntos" role="img" aria-label="Paso ${paso + 1} de ${l.length}">${l.map((_, i) => `<i class="${i === paso ? 'on' : i < paso ? 'ya' : ''}"></i>`).join('')}</span>`}
      ${foto
    ? `<button class="textlink" type="button" data-g="fin">Luego</button>${lista ? `<a class="btn" href="#mi-ficha"><span>Completar mi ficha</span></a>` : '<label class="btn" for="g-logo"><span>Subir foto</span></label>'}`
    : `${ultimo ? '' : '<button class="textlink" type="button" data-g="fin">Saltar</button>'}<button class="btn" type="button" data-g="${ultimo ? 'fin' : 'sigue'}"><span>${ultimo ? 'Empezar' : 'Siguiente'}</span></button>`}</footer></div>`;
  coloca(foto ? null : document.querySelector(donde), carta);
  if (!quieta) carta.focus({ preventScroll: true });
}

/** La luz rodea el botón y la carta se pone al lado (o encima, en el móvil). */
function coloca(el, carta) {
  const luz = raiz.querySelector('.g-luz');
  const w = carta.offsetWidth, h = carta.offsetHeight;
  const b = el?.getBoundingClientRect(), ic = el?.querySelector('.i, i')?.getBoundingClientRect(); // el «+» sobresale de su botón
  const top = b && Math.min(b.top, ic?.top ?? b.top);
  const r = b && { left: b.left, right: b.right, width: b.width, top, height: b.bottom - top };
  raiz.classList.toggle('sin-luz', !r);
  if (!r) {
    luz.style.cssText = `left:${innerWidth / 2}px;top:${innerHeight / 2}px;width:0;height:0`;
    carta.style.transform = `translate(${(innerWidth - w) / 2}px, ${(innerHeight - h) / 2}px)`;
    return;
  }
  const m = 5;
  luz.style.cssText = `left:${r.left - m}px;top:${r.top - m}px;width:${r.width + m * 2}px;height:${r.height + m * 2}px`;
  const x = movil() ? (innerWidth - w) / 2 : r.right + 26;
  const y = movil() ? r.top - h - 24 : Math.min(Math.max(16, r.top + r.height / 2 - h / 2), innerHeight - h - 16);
  carta.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
