// La conversación de Alex con su asistente: pregunta por su club y le contesta con lo que hay dentro en ese momento.
// La pantalla se vuelve a dibujar cada vez que llegan datos; esto vive aparte y se vuelve a colocar, para no cortar una respuesta ni lo que se está escribiendo.
// La conversación se queda en esta pestaña (con marcas, sin nombres) y se borra al cerrarla o al salir. En el servidor no se guarda.
import { icon, esc, toast } from './ui.js';
import { nube, llamar, explicar } from './nube.js';
import { esfera } from './chat.js';
import { botones, consejo, CONSEJO, cuantas, sabe } from './peticiones.js';
import { datos, mejoras } from './medidas.js';
import * as PT from './parte.js';

const SITIO = 'club-consejero';
const IR = { clientes: 'Ir a Clientes', altas: 'Ir a Altas', medidas: 'Ver los números', socios: 'Ver los socios', comunidad: 'Ir a la comunidad', trabajos: 'Ver los trabajos', reuniones: 'Ir a Reuniones', obras: 'Ver las obras', mensajes: 'Ir a Mensajes' };
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const estrecho = () => matchMedia('(max-width: 860px)').matches;

let caja = null, dueno = '', charla = [], ocupado = false, abierta = false, turno = 0;
const $ = (s) => caja.querySelector(s);

const guarda = () => { try { sessionStorage.setItem(SITIO, JSON.stringify({ uid: dueno, charla: charla.slice(-30), marcas: PT.guardaMarcas() })); } catch { /* sin sitio: solo dura lo que la pantalla */ } };
function recupera() {
  dueno = nube.user?.uid || '';
  let g = null;
  try { g = JSON.parse(sessionStorage.getItem(SITIO)); } catch { /* estaba roto */ }
  const mio = g?.uid === dueno;
  charla = mio ? g.charla || [] : []; PT.ponMarcas(mio ? g.marcas : {});
}
/** Al salir de la cuenta no queda nada. */
export function olvida() { turno += 1; ocupado = false; charla = []; PT.ponMarcas({}); cierra(); caja?.remove(); caja = null; try { sessionStorage.removeItem(SITIO); } catch { /* nada */ } }

/* ---------- las piezas ---------- */
/** La respuesta, con sus renglones numerados y los nombres en su sitio. */
function texto(t) {
  const filas = t.replace(/([.:?!])\s+(?=[1-9][.)] )/g, '$1\n').split('\n').map((x) => x.trim()).filter(Boolean); let html = '', lista = false;
  for (const f of filas) {
    const m = f.match(/^(?:(\d)[.)]|[-•])\s+(.*)$/);
    if (m && !lista) { html += '<ol>'; lista = true; } else if (!m && lista) { html += '</ol>'; lista = false; }
    html += m ? `<li>${PT.enHtml(m[2])}</li>` : `<p>${PT.enHtml(f)}</p>`;
  }
  return html + (lista ? '</ol>' : '');
}
/** Lo que se puede hacer sin salir de la conversación. Lo decide él: aquí solo se le acerca el botón. */
function acciones(m) {
  const t = m.t, l = [];
  for (const id of PT.nombra(t, 'P').slice(0, 3)) {
    const p = nube.admin.peticiones.find((x) => x.id === id);
    if (!p) continue;
    if (['pendiente', 'haciendo'].includes(p.estado) && p.pacto?.turno !== 'socio') l.push(`<div class="cj-p"><p><b>${esc(p.autorNombre)}</b> quiere ${sabe(p).quiere}${p.vista?.titulo ? `: ${esc(p.vista.titulo)}` : ''}${consejo(p) ? `<small>${CONSEJO[consejo(p).consejo]?.[1] || CONSEJO.mirar[1]}</small>` : ''}</p><div><button class="btn line sm" type="button" data-act="pt-no" data-id="${esc(id)}"><span>Rechazar</span></button>${botones(p)}</div></div>`);
    else if (['aprobada', 'rechazada'].includes(p.estado)) l.push(`<p class="cj-ya">${icon('check', 15)}Lo de ${esc(p.autorNombre)} ya está decidido</p>`);
  }
  for (const id of PT.nombra(t, 'C').slice(0, 2)) if (nube.admin.todas.some((s) => s.id === id && !(s.tomadaPor || []).length && s.estado !== 'descartada')) l.push(`<div class="cj-p uno"><p><b>${esc(PT.nombreDe(id))}</b><small>Aún no tiene empresa</small></p><div><button class="btn sm" type="button" data-act="adm-repartir" data-id="${esc(id)}"><span>Elegir empresa</span></button></div></div>`);
  if (PT.nombra(t, 'D').some((id) => nube.admin.dudas.some((d) => d.id === id && d.estado === 'nueva'))) l.push('<button class="btn sm" type="button" data-cj="duda"><span>Contestar la duda</span></button>');
  if (IR[m.ir] && !(m.ir === 'clientes' && l.some((x) => x.includes('adm-repartir')))) l.push(`<a class="btn line sm" href="#${m.ir}"><span>${IR[m.ir]}</span><i class="chip">${icon('arrow', 14)}</i></a>`);
  return l.join('');
}
const globo = (m, i) => (m.de === 'persona' ? `<div class="cj-m cj-yo"><p>${PT.enHtml(m.t)}</p></div>`
  : `<div class="cj-m cj-ia${m.fallo ? ' cj-no' : ''}">${texto(m.t)}${m.mensaje ? `<div class="cj-t"><p>${PT.enHtml(m.mensaje)}</p><button class="btn sm" type="button" data-cj="copiar" data-i="${i}"><span>Copiar</span></button></div>` : ''}<div class="cj-a">${acciones(m)}</div></div>`);

/** Lo primero que se ve: lo más urgente de hoy, en una tarjeta oscura, y dos cosas más que preguntar. */
function entrada() {
  const x = datos(7), l = mejoras(x), k = cuantas(), sin = x.socios.filter(({ u }) => !((u.veces || 0) > 1)).length, S = x.socios.length;
  const urge = k ? [`Tienes ${k} ${k === 1 ? 'cosa' : 'cosas'} por decidir`, 'Te digo qué haría yo con cada una.'] : l[0] ? [`${String(l[0].dato).replace(/^./, (y) => y.toUpperCase())} ${l[0].t}`, 'Es lo que más conviene mirar hoy.'] : ['Hoy no hay nada urgente', 'Te cuento cómo va el club.'];
  return `<div class="cj-e">${esfera()}<h2>Hola, Alex. <br><b>¿Qué necesitas?</b></h2>
    <div class="cj-g"><button type="button" class="una" data-cj="di" data-t="¿Qué hago hoy?"><b>${esc(urge[0])}</b><small>${esc(urge[1])}</small><em>¿Qué hago hoy?${icon('arrow', 16)}</em></button>
      <button type="button" data-cj="di" data-t="${S && sin ? '¿Quién no ha vuelto a entrar?' : '¿Cómo va el club?'}"><b>${S && sin ? '¿Quién no ha vuelto?' : '¿Cómo va el club?'}</b><small>${S && sin ? `${sin} de ${S} ${S === 1 ? 'socio' : 'socios'}` : `${S} ${S === 1 ? 'socio' : 'socios'} dentro`}</small></button>
      <button type="button" data-cj="di" data-t="Escríbeme un mensaje para el grupo"><b>Escríbeme un mensaje</b><small>Para el grupo de WhatsApp</small></button></div></div>`;
}

/* ---------- la caja ---------- */
function crea() {
  caja = document.createElement('section');
  caja.className = 'cj'; caja.setAttribute('aria-label', 'Habla con tu asistente');
  caja.innerHTML = `<header>${esfera()}<div><h1>Tu asistente</h1><p>Es una IA. Se puede equivocar.</p></div><button type="button" class="cj-n" data-cj="nueva" hidden aria-label="Empezar de nuevo"><span>Empezar de nuevo</span><span class="corto">Nueva</span></button><button type="button" class="cj-x" data-cj="cierra" aria-label="Cerrar la conversación">${icon('x', 19)}</button></header>
    <div class="cj-l" role="log" aria-live="polite" tabindex="0" aria-label="Conversación" data-lenis-prevent></div>
    <button type="button" class="cj-s" data-cj="abre"><span>Seguir la conversación</span>${icon('arrow', 17)}</button>
    <div class="cj-o"></div>
    <form class="cj-f" novalidate><label class="sr" for="cj-t">Pregunta a tu asistente</label><textarea id="cj-t" rows="1" maxlength="700" placeholder="Pregúntame por tu club" enterkeyhint="send" autocomplete="off"></textarea><button type="submit"><span>Enviar</span>${icon('send', 17)}</button></form>`;
  const campo = $('textarea');
  const alto = () => { campo.style.height = 'auto'; campo.style.height = `${Math.min(campo.scrollHeight, 130)}px`; caja.classList.toggle('con', !!campo.value.trim()); };
  campo.addEventListener('input', alto);
  campo.addEventListener('focus', () => { if (estrecho() && charla.length) abre(); });
  campo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('form').requestSubmit(); } });
  $('form').addEventListener('submit', (e) => { e.preventDefault(); const t = campo.value.trim(); if (!t || ocupado) return; campo.value = ''; campo.dispatchEvent(new Event('input', { bubbles: true })); manda(t); });
  caja.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cj]'); if (!b) return;
    ({ di: () => manda(b.dataset.t), nueva: () => { turno += 1; ocupado = false; caja.classList.remove('pensando'); charla = []; PT.ponMarcas({}); guarda(); pinta(); if (!estrecho()) campo.focus({ preventScroll: true }); }, abre, cierra: () => cierra(),
      copiar: () => copia(PT.conNombres(charla[b.dataset.i]?.mensaje || '')),
      duda: () => { cierra(); const d = document.querySelector('.as-duda textarea'); d?.scrollIntoView({ block: 'center', behavior: quieto() ? 'auto' : 'smooth' }); d?.focus({ preventScroll: true }); } })[b.dataset.cj]?.();
  });
  caja.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierta) { e.stopPropagation(); cierra(); } });
}
async function copia(t) { try { await navigator.clipboard.writeText(t); toast('Copiado. Pégalo donde quieras.'); } catch { toast('No he podido copiarlo. Mantén pulsado el texto y cópialo tú.'); } }

/* En el móvil, al hablar, la conversación ocupa toda la pantalla y el teclado no la tapa. */
const vv = window.visualViewport;
const ajusta = () => { if (abierta && caja) { caja.style.setProperty('--alto', `${Math.round(vv?.height || innerHeight)}px`); caja.style.setProperty('--arriba', `${Math.round(vv?.offsetTop || 0)}px`); abajo(); } };
vv?.addEventListener('resize', ajusta); vv?.addEventListener('scroll', ajusta);
function abre() { if (!estrecho() || abierta) return; abierta = true; caja.classList.add('abierta'); document.documentElement.classList.add('cj-quieta'); ajusta(); abajo(); }
function cierra() { if (!abierta) return; abierta = false; caja?.classList.remove('abierta'); document.documentElement.classList.remove('cj-quieta'); document.activeElement?.blur?.(); abajo(); }

/** Al último mensaje. Plegada en el móvil solo se enseña el principio del último. */
const abajo = () => { const l = caja && $('.cj-l'); if (l) l.scrollTop = estrecho() && !abierta ? 0 : l.scrollHeight; };
function pinta() {
  caja.classList.toggle('vacia', !charla.length);
  $('.cj-n').hidden = !charla.length;
  $('.cj-l').innerHTML = charla.length ? charla.map(globo).join('') : entrada();
  opciones(); if (charla.length) abajo();
}
function opciones() {
  const u = charla.at(-1), l = !ocupado && u?.de === 'ia' ? u.opciones || [] : [];
  $('.cj-o').innerHTML = l.map((o) => `<button type="button" data-cj="di" data-t="${esc(PT.conNombres(o))}">${esc(PT.conNombres(o))}</button>`).join('');
}

/** La respuesta va saliendo palabra a palabra, a ritmo constante, aunque llegue a tirones. */
function escribiendo() {
  const el = document.createElement('div'); el.className = 'cj-m cj-ia'; el.innerHTML = '<p class="cj-w"><i></i>Mirando cómo está el club…</p>';
  $('.cj-l').append(el); abajo();
  let quiere = '', van = 0, fin = null, vista = '';
  const sigue = () => { const l = $('.cj-l'); return l.scrollHeight - l.scrollTop - l.clientHeight < 120; };
  const reloj = setInterval(() => {
    const p = quiere.match(/\s*\S+/g) || [], hay = fin ? p.length : p.length - 1; // la última palabra puede estar a medias
    if (van >= hay) { if (fin) { clearInterval(reloj); fin(); } return; }
    van = Math.min(hay, van + (hay - van > 14 ? 3 : hay - van > 6 ? 2 : 1));
    const html = texto(p.slice(0, van).join(''));
    if (html !== vista) { const s = sigue(); vista = html; el.innerHTML = html; if (s) abajo(); }
  }, 34);
  return { llega: (t) => { quiere = t; }, acaba: (t) => new Promise((ok) => { quiere = t; if (quieto() || document.hidden) { clearInterval(reloj); return ok(); } fin = ok; }), quita: () => { clearInterval(reloj); el.remove(); } };
}

async function manda(t) {
  if (ocupado) return;
  const mio = (turno += 1), nuevas = PT.tapaPregunta(t);
  charla.push({ de: 'persona', t: nuevas }); ocupado = true; caja.classList.add('pensando');
  abre(); pinta();
  const voz = escribiendo(), envio = charla.filter((m) => !m.fallo).slice(-11).map(({ de, t: x, mensaje }) => ({ de, t: mensaje ? `${x}\n${mensaje}` : x }));
  let m;
  try {
    const r = await llamar('preguntarClub', { charla: envio, parte: PT.parte() }, (x) => voz.llega(x.t));
    m = r.apagado ? { t: 'Ahora mismo no puedo contestar. Prueba dentro de un rato: lo que te toca decidir lo tienes en esta misma pantalla.', fallo: true } : { t: r.respuesta, mensaje: r.mensaje, ir: r.ir, opciones: r.opciones };
  } catch (e) { m = { t: /resource-exhausted/.test(e?.code) ? explicar(e) : 'No me ha llegado la pregunta. Mira si tienes internet y vuelve a probar.', fallo: true }; }
  if (mio !== turno) return voz.quita(); // ha empezado otra conversación
  await voz.acaba(m.t);
  if (mio !== turno) return voz.quita();
  charla.push({ de: 'ia', ...m }); ocupado = false; caja.classList.remove('pensando');
  guarda(); voz.quita(); pinta();
}

/** Se llama cada vez que se dibuja la pantalla del asistente. Devuelve la caja a su sitio, tal como estaba. */
export function monta() {
  const sitio = document.querySelector('[data-consejero]');
  if (!sitio) { if (caja) cierra(); return; }
  const nueva = !caja || dueno !== (nube.user?.uid || '');
  if (nueva) { caja?.remove(); recupera(); crea(); llamar('preguntarClub', { hola: true }).catch(() => {}); } // el servidor se va despertando: la primera respuesta no espera
  const l = $('.cj-l'), y = l.scrollTop, fuera = caja.parentElement !== sitio;
  if (fuera) sitio.replaceChildren(caja);
  if (nueva) pinta();
  else if (!charla.length) l.innerHTML = entrada();
  else charla.forEach((m, i) => { const a = l.children[i]?.querySelector('.cj-a'), h = m.de === 'ia' ? acciones(m) : ''; if (a && a.dataset.h !== h) { a.innerHTML = h; a.dataset.h = h; } }); // lo que ya se ha decidido deja de tener botón
  if (fuera && !nueva) l.scrollTop = y;
}
