// El asistente personal de Alex: lo que le toca decidir, lo que lleva él solo y a quién ha atendido en la web.
import { icon, esc, gremio, ago } from './ui.js';
import { nube } from './nube.js';
import { esfera } from './chat.js';
import { bandeja, mandos, decididas, cuantas } from './peticiones.js';
import { cartaAlta } from './admin.js';

export const ui = { abierta: '', ver: '' };

export const dudasNuevas = () => nube.admin.dudas.filter((d) => d.estado === 'nueva');
/** Altas que ha preparado y que esperan a que la persona abra su correo. */
export const altasEsperando = () => nube.admin.altas.filter((a) => a.estado === 'esperando');
const n = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;

const FIN = { obra: ['si', 'Pidió presupuesto'], alta: ['si', 'Pidió el alta'], duda: ['ojo', 'Dejó una duda'] };
/** A medias: había empezado a dar los datos de una obra o de un alta y se fue antes de mandarlos. */
const algo = (o) => !!o && Object.values(o).some((v) => (Array.isArray(v) ? v.length : v));
const aMedias = (c) => !c.resultado && ((c.quien === 'cliente' && algo(c.obra)) || (c.quien === 'constructor' && algo(c.alta)));
const fin = (c) => FIN[c.resultado] || ['', !aMedias(c) ? 'Solo preguntaba' : c.quien === 'cliente' ? 'No llegó a pedirla' : 'No terminó el alta'];
const contesto = (c) => (c.mensajes || []).find((m) => m.de === 'ia')?.t.replace(/\s+/g, ' ').trim() || '';
/** Lo que quería, en una línea. */
function queria(c) {
  const primera = c.mensajes?.find((m) => m.de !== 'ia')?.t || '', o = c.obra || {}, empresa = c.empresa || c.alta?.nombre;
  if (c.quien === 'constructor') return `Quiere entrar en el club${empresa ? ` con su empresa, ${empresa}` : ''}`;
  if (o.que || o.gremio) return `Quiere una obra${o.zona ? ` en ${o.zona}` : ''}: ${o.que ? `«${o.que}»` : gremio(o.gremio).name.toLowerCase()}`;
  return primera ? `Preguntó: «${primera}»` : 'Abrió el chat';
}
const cuando = (f) => { const d = new Date(f), hoy = new Date(); return `${ago(f)}${Date.now() - d < 864e5 && d.getDate() === hoy.getDate() ? ` a las ${d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` : ''}`; };

/** Lo que ha hecho en los últimos 7 días, contado en personas. */
export function semana() {
  const l = nube.admin.charlas.filter((c) => Date.now() - new Date(c.creada).getTime() < 7 * 864e5);
  const de = (r) => l.filter((c) => c.resultado === r).length;
  return { personas: l.length, obras: de('obra'), altas: de('alta'), dudas: de('duda') };
}

const carta = (d) => `<article class="as-duda">
    <p class="as-q">«${esc(d.duda)}»</p>
    <p class="as-de">${d.nombre ? `<b>${esc(d.nombre)}</b> · ` : ''}<a class="textlink" href="mailto:${esc(d.email)}">${esc(d.email)}</a> · ${ago(d.creada)}</p>
    <form data-form="contestar" data-id="${esc(d.id)}" novalidate>
      <label class="sr" for="du-${esc(d.id)}">Tu respuesta</label>
      <textarea id="du-${esc(d.id)}" name="texto" rows="2" maxlength="3000" placeholder="Escribe aquí tu respuesta. Le llega por correo."></textarea>
      <p class="err" id="du-err-${esc(d.id)}" role="alert" hidden></p>
      <div class="as-b"><button type="button" class="textlink" data-act="as-fuera" data-id="${esc(d.id)}">Ya le he contestado</button><button class="btn sm" type="submit"><span>Contestar</span><i class="chip">${icon('send', 14)}</i></button></div>
    </form></article>`;

/** Cómo seguir con esa persona: a dónde escribirle, o que no hace falta hacer nada. */
function seguir(c) {
  const d = c.resultado === 'duda' && nube.admin.dudas.find((x) => x.id === c.duda);
  if (c.resultado === 'obra') return ['Dejó su teléfono o su correo al pedir presupuesto. Los tienes en Clientes.', '<a class="btn sm" href="#clientes"><span>Ver el cliente</span></a>'];
  if (c.resultado === 'alta') return ['Ha firmado las normas y ha pedido entrar en el club.', '<a class="btn sm" href="#altas"><span>Ver las altas</span></a>'];
  if (d) return [`Su correo es <a class="textlink" href="mailto:${esc(d.email)}">${esc(d.email)}</a>.${d.estado === 'nueva' ? ' Le puedes contestar aquí arriba.' : ' Ya está contestada.'}`, ''];
  return ['No dejó teléfono ni correo, así que no le puedes escribir. No tienes que hacer nada.', ''];
}
function charla(c) {
  const abierta = ui.abierta === c.id, [cls, t] = fin(c), nombre = c.nombre || '', [sigue, boton] = seguir(c);
  return `<li class="${abierta ? 'on' : ''}"><button type="button" data-act="as-charla" data-id="${esc(c.id)}" aria-expanded="${abierta}">
      <u class="as-ini ${nombre ? '' : 'no'}" aria-hidden="true">${nombre ? esc([...nombre][0].toUpperCase()) : '?'}</u>
      <span><b>${esc(nombre || 'No dijo su nombre')}</b><small class="as-que">${esc(queria(c))}</small>${contesto(c) && !c.quien ? `<small class="as-t">El asistente contestó: «${esc(contesto(c))}»</small>` : ''}<small>${cuando(c.actualizada).replace(/^./, (x) => x.toUpperCase())}</small></span><em class="${cls}">${t}</em><i>${icon('arrow', 16)}</i></button>
    ${abierta ? `<div class="as-m">${(c.mensajes || []).map((m) => `<h4 class="${m.de === 'ia' ? '' : 'yo'}">${m.de === 'ia' ? 'Asistente' : esc(nombre || 'Visitante')}</h4><p class="${m.de === 'ia' ? 'ia' : 'yo'}">${esc(m.t)}</p>`).join('')}
      <p class="as-con">${sigue}</p>${boton}</div>` : ''}</li>`;
}

export function asistente() {
  const d = dudasNuevas(), e = altasEsperando(), s = semana(), todas = nube.admin.charlas;
  const contestadas = nube.admin.dudas.filter((x) => x.estado !== 'nueva').slice(0, 10);
  const tipos = [['', 'Todas', () => true], ['cliente', 'Buscan reforma', (c) => c.quien === 'cliente'], ['constructor', 'Constructores', (c) => c.quien === 'constructor'], ['sin', 'A medias', aMedias]];
  const l = todas.filter(tipos.find(([k]) => k === ui.ver)[2]);
  const dudas = `<article class="neo block"><h2>${d.length ? `Te toca contestar <em class="as-c">${d.length}</em>` : 'No tienes nada que contestar'}</h2>
      ${d.length ? `<div class="as-g">${d.map(carta).join('')}</div>` : '<p class="hint">Si en la web me preguntan algo que no sé, sale aquí y te llega un correo.</p>'}
      ${contestadas.length ? `<details class="as-ya"><summary>${n(contestadas.length, 'duda contestada', 'dudas contestadas')}</summary>${contestadas.map((x) => `<p><b>${esc(x.duda)}</b><span>${x.respuesta ? esc(x.respuesta) : 'Contestada fuera del panel.'}</span></p>`).join('')}</details>` : ''}</article>`;
  return `<section class="page gestion asis"><div class="wrap">
    <header class="as-h">${esfera()}<div><h1>Tu asistente</h1><p class="sub">Leo todo lo que mandan los socios antes de que salga, doy las altas y atiendo tu web.</p></div></header>
    ${bandeja(nube.admin.usuarios.filter((x) => x.estado === 'pendiente').map(cartaAlta).join(''))}
    ${d.length ? dudas : ''}
    ${mandos()}
    ${decididas()}
    <h2 class="as-k">Esta semana, en tu web</h2>
    <ul class="as-n">${[
      [s.personas, s.personas === 1 ? 'persona ha hablado conmigo' : 'personas han hablado conmigo', 'No tienes que hacer nada'],
      [s.obras, s.obras === 1 ? 'ha pedido presupuesto' : 'han pedido presupuesto', 'Tú eliges qué empresa les llama', 'clientes'],
      [s.altas, s.altas === 1 ? 'quiere entrar en el club' : 'quieren entrar en el club', 'Entran solos. Mira quiénes son', 'altas'],
      [d.length, d.length === 1 ? 'pregunta que no supe contestar' : 'preguntas que no supe contestar', d.length ? 'Contéstalas aquí arriba' : 'Nada pendiente'],
    ].map(([k, t, que, a]) => `<li>${a ? `<a href="#${a}">` : '<div>'}<b>${k}</b><span>${t}</span><small>${que}${a ? icon('arrow', 15) : ''}</small>${a ? '</a>' : '</div>'}</li>`).join('')}</ul>
    ${d.length ? '' : dudas}
    ${e.length ? `<article class="neo block"><h2>Altas a medio camino</h2><p class="hint">Las he preparado yo. A cada una le falta abrir su correo y elegir contraseña.</p><ul class="adm-list flat">${e.map(esperando).join('')}</ul></article>` : ''}
    <article class="neo block"><h2>Quién ha hablado conmigo</h2>
      ${todas.length ? `<p class="hint">Cada fila es una persona que ha escrito en el chat de tu web. Tócala para leer lo que hablaron.</p><div class="catbar" role="group" aria-label="Filtrar">${tipos.map(([k, t, f]) => `<button type="button" data-act="as-ver" data-ver="${k}" aria-pressed="${ui.ver === k}">${t}<em>${todas.filter(f).length}</em></button>`).join('')}</div>
        ${l.length ? `<ul class="as-l">${l.map(charla).join('')}</ul>` : '<p class="vacio">Ninguna de este tipo.</p>'}
        <p class="hint">A los 30 días se borran solas.</p>` : '<p class="hint">Cuando alguien me escriba en la web, lo verás aquí.</p>'}</article>
  </div></section>`;
}
export const esperando = (a) => `<li><div class="adm-main"><b>${esc(a.ficha?.nombre)}</b><small>${(a.ficha?.gremios || []).map((g) => esc(gremio(g).name)).join(', ')} · ${esc(a.ficha?.zona)} · <a class="textlink" href="mailto:${esc(a.email)}">${esc(a.email)}</a> · ${ago(a.creada)}</small></div></li>`;

/** El resumen del inicio del panel. */
export function resumen() {
  const d = dudasNuevas().length, s = semana(), k = cuantas();
  const hizo = [s.obras && n(s.obras, 'cliente', 'clientes'), s.altas && n(s.altas, 'alta', 'altas')].filter(Boolean).join(' y ');
  return `<a class="as-r" href="#asistente">${esfera()}<span><b>${k ? `Te toca decidir ${n(k, 'cosa', 'cosas')}` : d ? n(d, 'persona espera tu respuesta', 'personas esperan tu respuesta') : s.personas ? `Tu asistente ha atendido a ${n(s.personas, 'persona', 'personas')}` : 'Tu asistente está atendiendo la web'}</b>
    <small>${k ? `Ya ${k === 1 ? 'la' : 'las'} he leído y te digo qué haría yo` : s.personas ? `${hizo ? `Te ha traído ${hizo}` : 'Todavía sin clientes ni altas'} en 7 días` : 'Aquí verás a quién atiende y qué te trae'}</small></span><i>${icon('arrow', 18)}</i></a>`;
}

/** Lo que reciben los nuevos, tal cual les llega. */
export const cartasModal = (l, i) => `<div class="cartas-m"><h2>Tus cartas a los nuevos</h2><p class="hint">Salen de tu parte a las 10 de la mañana. Si te contestan, te llega a tu correo.</p>
  <div class="chips catbar" role="group" aria-label="Elige una carta">${l.map((c, k) => `<button type="button" data-act="cartas-una" data-i="${k}" aria-pressed="${k === i}">${esc(c.cuando)}</button>`).join('')}</div>
  <p class="ca-q"><b>${esc(l[i].asunto)}</b><small>${esc(l[i].si)}</small></p><iframe title="Así llega el correo" sandbox="" srcdoc="${esc(l[i].html)}"></iframe></div>`;
