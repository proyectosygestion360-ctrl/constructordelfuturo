// El asistente visto desde el panel del club: qué ha hecho, qué dudas te deja y con quién ha hablado.
import { icon, esc, gremio, ago } from './ui.js';
import { nube } from './nube.js';
import { esfera } from './chat.js';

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
function titulo(c) {
  if (c.quien === 'constructor') return `${c.nombre || c.alta?.nombre || 'Un constructor'}${c.alta?.zona ? ` · ${c.alta.zona}` : ''}`;
  if (c.obra?.que) return c.obra.que;
  if (c.obra?.gremio) return `${gremio(c.obra.gremio).name}${c.obra.zona ? ` en ${c.obra.zona}` : ''}`;
  return c.mensajes?.find((m) => m.de !== 'ia')?.t || 'Conversación';
}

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

function charla(c) {
  const abierta = ui.abierta === c.id, [cls, t] = fin(c);
  return `<li class="${abierta ? 'on' : ''}"><button type="button" data-act="as-charla" data-id="${esc(c.id)}" aria-expanded="${abierta}">
      <span><b>${esc(titulo(c))}</b>${contesto(c) ? `<small class="as-t">Le contestó: «${esc(contesto(c))}»</small>` : ''}<small>${[{ cliente: 'Busca una reforma', constructor: 'Es constructor' }[c.quien], c.obra?.que && c.obra.zona ? esc(c.obra.zona) : '', ago(c.actualizada)].filter(Boolean).join(' · ').replace(/^./, (x) => x.toUpperCase())}</small></span><em class="${cls}">${t}</em><i>${icon('arrow', 16)}</i></button>
    ${abierta ? `<div class="as-m">${(c.mensajes || []).map((m) => `<p class="${m.de === 'ia' ? 'ia' : 'yo'}">${esc(m.t)}</p>`).join('')}
      ${c.resultado === 'obra' ? '<a class="btn sm" href="#clientes"><span>Ver el cliente</span></a>' : ''}${c.resultado === 'alta' ? '<a class="btn sm" href="#altas"><span>Ver las altas</span></a>' : ''}</div>` : ''}</li>`;
}

export function asistente() {
  const d = dudasNuevas(), e = altasEsperando(), s = semana(), todas = nube.admin.charlas;
  const contestadas = nube.admin.dudas.filter((x) => x.estado !== 'nueva').slice(0, 10);
  const tipos = [['', 'Todas', () => true], ['cliente', 'Buscan reforma', (c) => c.quien === 'cliente'], ['constructor', 'Constructores', (c) => c.quien === 'constructor'], ['sin', 'A medias', aMedias]];
  const l = todas.filter(tipos.find(([k]) => k === ui.ver)[2]);
  return `<section class="page gestion asis"><div class="wrap">
    <header class="as-h">${esfera()}<div><h1>Asistente</h1><p class="sub">Es el chat de tu web. Contesta a quien entra y te deja el trabajo preparado.</p></div></header>
    <h2 class="as-k">Esta semana</h2>
    <ul class="as-n">${[
      [s.personas, s.personas === 1 ? 'persona ha hablado con él' : 'personas han hablado con él', 'No tienes que hacer nada'],
      [s.obras, s.obras === 1 ? 'ha pedido presupuesto' : 'han pedido presupuesto', 'Tú eliges qué empresa les llama', 'clientes'],
      [s.altas, s.altas === 1 ? 'quiere entrar en el club' : 'quieren entrar en el club', 'Tú decides si entran', 'altas'],
      [d.length, d.length === 1 ? 'pregunta que no supo contestar' : 'preguntas que no supo contestar', d.length ? 'Contéstalas aquí abajo' : 'Nada pendiente'],
    ].map(([k, t, que, a]) => `<li>${a ? `<a href="#${a}">` : '<div>'}<b>${k}</b><span>${t}</span><small>${que}${a ? icon('arrow', 15) : ''}</small>${a ? '</a>' : '</div>'}</li>`).join('')}</ul>
    <article class="neo block"><h2>${d.length ? `Te toca contestar <em class="as-c">${d.length}</em>` : 'No tienes nada que contestar'}</h2>
      ${d.length ? `<div class="as-g">${d.map(carta).join('')}</div>` : '<p class="hint">Si le preguntan algo que no sabe, la pregunta sale aquí y te llega un correo.</p>'}
      ${contestadas.length ? `<details class="as-ya"><summary>${n(contestadas.length, 'duda contestada', 'dudas contestadas')}</summary>${contestadas.map((x) => `<p><b>${esc(x.duda)}</b><span>${x.respuesta ? esc(x.respuesta) : 'Contestada fuera del panel.'}</span></p>`).join('')}</details>` : ''}</article>
    ${e.length ? `<article class="neo block"><h2>Altas a medio camino</h2><p class="hint">El asistente las ha preparado. A cada una le falta abrir su correo y elegir contraseña.</p><ul class="adm-list flat">${e.map(esperando).join('')}</ul></article>` : ''}
    <article class="neo block"><h2>Lo que le ha preguntado la gente</h2>
      ${todas.length ? `<p class="hint">Es solo para que lo sepas. Toca una y lees la conversación entera.</p><div class="catbar" role="group" aria-label="Filtrar">${tipos.map(([k, t, f]) => `<button type="button" data-act="as-ver" data-ver="${k}" aria-pressed="${ui.ver === k}">${t}<em>${todas.filter(f).length}</em></button>`).join('')}</div>
        ${l.length ? `<ul class="as-l">${l.map(charla).join('')}</ul>` : '<p class="vacio">Ninguna de este tipo.</p>'}
        <p class="hint">A los 30 días se borran solas.</p>` : '<p class="hint">Cuando alguien hable con el asistente en la web, lo verás aquí.</p>'}</article>
  </div></section>`;
}
export const esperando = (a) => `<li><div class="adm-main"><b>${esc(a.ficha?.nombre)}</b><small>${(a.ficha?.gremios || []).map((g) => esc(gremio(g).name)).join(', ')} · ${esc(a.ficha?.zona)} · <a class="textlink" href="mailto:${esc(a.email)}">${esc(a.email)}</a> · ${ago(a.creada)}</small></div></li>`;

/** El resumen del inicio del panel. */
export function resumen() {
  const d = dudasNuevas().length, s = semana();
  const hizo = [s.obras && n(s.obras, 'cliente', 'clientes'), s.altas && n(s.altas, 'alta', 'altas')].filter(Boolean).join(' y ');
  return `<a class="as-r" href="#asistente">${esfera()}<span><b>${d ? n(d, 'persona espera tu respuesta', 'personas esperan tu respuesta') : s.personas ? `Tu asistente ha atendido a ${n(s.personas, 'persona', 'personas')}` : 'Tu asistente está atendiendo la web'}</b>
    <small>${s.personas ? `${hizo ? `Te ha traído ${hizo}` : 'Todavía sin clientes ni altas'} en 7 días` : 'Aquí verás a quién atiende y qué te trae'}</small></span><i>${icon('arrow', 18)}</i></a>`;
}
