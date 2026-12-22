// Calendario y reuniones de los socios.
// Un evento puede ser del club (lo convoca el equipo), de los socios (abierto o con invitados)
// o solo de quien lo apunta.
import { state, me, company } from './store.js';
import { icon, avatar, esc } from './ui.js';
import { nube } from './nube.js';

const btn = (label, attrs = '', cls = '') =>
  `<button class="btn ${cls}" ${attrs}><span>${label}</span><i class="chip">${icon('arrow', 16)}</i></button>`;
/** Mi identificador, también para el equipo que no tiene ficha de socio. */
const yo = () => state.me || nube.user?.uid || '';
const pad = (n) => String(n).padStart(2, '0');
/** Día en formato 2026-12-22, en la hora de quien mira. */
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hoy = () => iso(new Date());
const fecha = (dia) => { const [a, m, d] = dia.split('-').map(Number); return new Date(a, m - 1, d); };
const mas = (dia, n) => { const d = fecha(dia); d.setDate(d.getDate() + n); return iso(d); };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const largo = (dia) => cap(fecha(dia).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }));
const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const DURACIONES = [[30, 'Media hora'], [60, '1 hora'], [90, 'Hora y media'], [120, '2 horas'], [240, 'Media jornada'], [480, 'Todo el día']];

/** Lo que se está mirando: mes y día del calendario, y pestaña de reuniones. */
export const ui = { mes: '', dia: '', ver: 'proximas', tira: 0 };
const dia = () => ui.dia || hoy();
const mes = () => ui.mes || dia().slice(0, 7);

const staff = () => ['admin', 'moderador'].includes(nube.rol);
const orden = (a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora);
/** Solo lo que puedo ver: con la base real ya lo filtra el servidor; en la demo, aquí. */
const mios = () => state.events.filter((e) => e.para === 'todos' || e.by === yo() || e.inv.includes(yo()));
export const evento = (id) => mios().find((e) => e.id === id) || null;
const fin = (e) => { const d = fecha(e.fecha); const [h, m] = e.hora.split(':').map(Number); d.setHours(h, m + (e.dura || 60)); return d; };
const pasado = (e) => fin(e) < new Date();
const reunion = (e) => e.para !== 'yo';

export const eventosDe = (d) => mios().filter((e) => e.fecha === d).sort(orden);
export const proximos = () => mios().filter((e) => !e.cancelada && !pasado(e)).sort(orden);
/** Reuniones a las que me han invitado y aún no he contestado. */
export const pendientes = () => {
  const u = me();
  return u ? proximos().filter((e) => e.by !== u.id && e.inv.includes(u.id) && !e.van.includes(u.id) && !e.noVan.includes(u.id)) : [];
};

const quien = (e) => (e.tipo === 'club' ? 'El club' : e.by === me()?.id ? 'Tú' : company(e.by)?.name || 'Un socio');
const clase = (e) => `${e.para === 'yo' ? 'mio' : e.tipo === 'club' ? 'club' : 'socios'}${e.cancelada ? ' anulada' : ''}${e.noVan.includes(yo()) ? ' novoy' : ''}`;
const horas = (e) => {
  if (e.dura >= 480) return 'Todo el día';
  const f = fin(e);
  return `${e.hora} – ${pad(f.getHours())}:${pad(f.getMinutes())}`;
};
function falta(e) {
  const n = Math.round((fecha(e.fecha) - fecha(hoy())) / 864e5);
  return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : n < 7 ? `En ${n} días` : cap(fecha(e.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }));
}
const enlaceOk = (u) => /^https:\/\/\S+$/.test(u || '');

/* ---------- piezas ---------- */
const van = (e) => {
  const l = e.van.map(company).filter(Boolean);
  if (e.para === 'yo') return '';
  return `<span class="ev-van">${l.slice(0, 4).map((c) => avatar(c, 'xs')).join('')}<small>${l.length ? `${l.length} ${l.length === 1 ? 'va' : 'van'}` : 'Aún no va nadie'}</small></span>`;
};

function respuesta(e, talla = 'sm') {
  const u = me();
  if (!u || e.cancelada || pasado(e) || e.para === 'yo' || e.by === u.id) return '';
  const si = e.van.includes(u.id), no = e.noVan.includes(u.id);
  return `<span class="ev-rsvp" role="group" aria-label="¿Vas a ir?">
    <button type="button" class="btn ${si ? 'dark' : 'line'} ${talla}" data-act="ev-ir" data-id="${e.id}" data-r="si" aria-pressed="${si}"><span>${si ? 'Vas' : 'Voy'}</span></button>
    <button type="button" class="btn ${no ? 'dark' : 'line'} ${talla}" data-act="ev-ir" data-id="${e.id}" data-r="no" aria-pressed="${no}"><span>No puedo</span></button>
  </span>`;
}

const fila = (e) => `<li><button type="button" class="ev-row ${clase(e)}" data-act="ev-ver" data-id="${e.id}">
    <span class="ev-h">${e.dura >= 480 ? 'Todo<br>el día' : e.hora}</span>
    <span class="ev-t"><b>${esc(e.title)}</b><small>${e.cancelada ? 'Anulada' : e.para === 'yo' ? 'Solo lo ves tú' : `${esc(quien(e))}${e.lugar ? ' · ' + esc(e.lugar) : enlaceOk(e.enlace) ? ' · Por videollamada' : ''}`}</small></span>
    ${icon('arrow', 15)}</button></li>`;

const vacio = (t, p, cta = '') => `<div class="ag-vacio"><i>${icon('calendar', 24)}</i><b>${t}</b><p>${p}</p>${cta}</div>`;
const nuevo = (txt, d = '', cls = '') => `<button type="button" class="btn ${cls}" data-act="ev-nuevo" ${d ? `data-dia="${d}"` : ''}><span>${txt}</span><i class="chip">${icon('plus', 15)}</i></button>`;

/* ---------- calendario ---------- */
export function calendario() {
  const [a, m] = mes().split('-').map(Number);
  const uno = new Date(a, m - 1, 1);
  const hueco = (uno.getDay() + 6) % 7;
  const total = Math.ceil((hueco + new Date(a, m, 0).getDate()) / 7) * 7;
  const primero = mas(iso(uno), -hueco);
  const sel = dia();
  const celdas = Array.from({ length: total }, (_, i) => {
    const d = mas(primero, i);
    const l = eventosDe(d);
    const n = Number(d.slice(8));
    return `<button type="button" class="cd ${d.slice(0, 7) !== mes() ? 'fuera' : ''} ${d === hoy() ? 'hoy' : ''} ${d === sel ? 'sel' : ''}" data-act="cal-dia" data-dia="${d}" aria-pressed="${d === sel}" aria-label="${largo(d)}${l.length ? `, ${l.length} ${l.length === 1 ? 'cita' : 'citas'}` : ''}">
      <b>${n}</b><span class="cd-l">${l.slice(0, 2).map((e) => `<i class="${clase(e)}">${e.dura >= 480 ? '' : `<u>${e.hora}</u>`}${esc(e.title)}</i>`).join('')}${l.length > 2 ? `<em>+${l.length - 2} más</em>` : ''}</span></button>`;
  }).join('');
  const lista = eventosDe(sel);
  const luego = proximos().filter((e) => e.fecha !== sel).slice(0, 4);
  const titulo = uno.toLocaleDateString('es-ES', { month: 'long' });
  return `<section class="page ag">
    <div class="wrap">
      <header class="ag-head">
        <h1><span>${cap(titulo)}</span> <em>${a}</em></h1>
        <div class="ag-nav">
          <button type="button" class="ag-b" data-act="cal-mes" data-n="-1" aria-label="Mes anterior">${icon('arrow', 18)}</button>
          <button type="button" class="ag-hoy" data-act="cal-hoy">Hoy</button>
          <button type="button" class="ag-b sig" data-act="cal-mes" data-n="1" aria-label="Mes siguiente">${icon('arrow', 18)}</button>
        </div>
        ${nuevo('Añadir al calendario', sel)}
      </header>
      <div class="ag-grid">
        <div class="cal">
          <div class="cal-d" aria-hidden="true">${DIAS.map((d) => `<span>${d}</span>`).join('')}</div>
          <div class="cal-m">${celdas}</div>
          <ul class="cal-ley"><li class="club">Del club</li><li class="socios">Con socios</li><li class="mio">Solo tuyo</li></ul>
        </div>
        <aside class="ag-dia">
          <header><small>${sel === hoy() ? 'Hoy' : sel === mas(hoy(), 1) ? 'Mañana' : 'Día elegido'}</small><h2>${largo(sel)}</h2></header>
          ${lista.length ? `<ul class="ev-l">${lista.map(fila).join('')}</ul>` : '<p class="ag-libre">No tienes nada este día.</p>'}
          <button type="button" class="ag-mas" data-act="ev-nuevo" data-dia="${sel}">${icon('plus', 16)}Añadir algo este día</button>
          ${luego.length ? `<h3>Después</h3><ul class="ev-l">${luego.map((e) => fila(e).replace('<span class="ev-h">', `<span class="ev-h"><small>${fecha(e.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</small>`)).join('')}</ul>` : ''}
        </aside>
      </div>
    </div>
  </section>`;
}

/* ---------- reuniones ---------- */
function tarjeta(e) {
  const d = fecha(e.fecha);
  return `<article class="reu ${clase(e)}">
    <button type="button" class="reu-f" data-act="ev-ver" data-id="${e.id}" aria-label="Ver ${esc(e.title)}"><small>${d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '')}</small></button>
    <div class="reu-c">
      <p class="reu-q">${e.cancelada ? 'Anulada' : e.tipo === 'club' ? 'Reunión del club' : `${e.para === 'todos' ? 'Abierta a todos' : 'Con invitación'} · ${esc(quien(e))}`}</p>
      <h3><button type="button" data-act="ev-ver" data-id="${e.id}">${esc(e.title)}</button></h3>
      <ul class="facts"><li>${icon('clock', 15)}${horas(e)}</li>${e.lugar ? `<li>${icon('pin', 15)}${esc(e.lugar)}</li>` : ''}${enlaceOk(e.enlace) ? `<li>${icon('chat', 15)}Videollamada</li>` : ''}</ul>
      ${van(e)}
    </div>
    <div class="reu-a">${respuesta(e)}${e.by === me().id && !e.cancelada && !pasado(e) ? '<span class="reu-tuya">La convocas tú</span>' : ''}</div>
  </article>`;
}

export function reuniones() {
  const todas = mios().filter(reunion);
  const fut = proximos().filter(reunion);
  const pend = pendientes();
  const hechas = todas.filter((e) => e.cancelada || pasado(e)).sort((a, b) => orden(b, a)).slice(0, 30);
  const tabs = [['proximas', 'Próximas', fut.length], ['invitaciones', 'Me han invitado', pend.length], ['pasadas', 'Pasadas', hechas.length]];
  const lista = { proximas: fut, invitaciones: pend, pasadas: hechas }[ui.ver] || fut;
  const sig = fut.find((e) => e.van.includes(me().id)) || fut.find((e) => e.tipo === 'club') || fut[0];
  const nada = {
    proximas: vacio('Todavía no hay reuniones', 'Cuando el club o un socio convoque una, sale aquí. También puedes convocarla tú: un café, una visita a obra o una videollamada.', nuevo('Convocar una reunión')),
    invitaciones: vacio('No tienes invitaciones por contestar', 'Si un socio te invita a una reunión, la verás aquí y te llega un correo.'),
    pasadas: vacio('Aquí se guardan las que ya pasaron', 'Aún no hay ninguna.'),
  }[ui.ver];
  return `<section class="page ag">
    <div class="wrap">
      <header class="ag-head"><h1><span>Reuniones</span></h1><p class="ag-sub">Queda con otros socios: en obra, tomando un café o por videollamada.</p>${nuevo('Convocar reunión')}</header>
      ${sig ? `<article class="reu-hero">
        <div class="rh-f"><small>${falta(sig)}</small><b>${sig.dura >= 480 ? 'Todo el día' : sig.hora}</b></div>
        <div class="rh-c"><p>${sig.tipo === 'club' ? 'Reunión del club' : 'La siguiente'}</p><h2>${esc(sig.title)}</h2>
          <span class="rh-l">${sig.lugar ? `${icon('pin', 16)}${esc(sig.lugar)}` : enlaceOk(sig.enlace) ? `${icon('chat', 16)}Por videollamada` : esc(quien(sig))}</span></div>
        <div class="rh-a">${enlaceOk(sig.enlace) ? `<a class="btn" href="${esc(sig.enlace)}" target="_blank" rel="noopener noreferrer"><span>Entrar a la videollamada</span></a>` : ''}
          <button type="button" class="btn glassy" data-act="ev-ver" data-id="${sig.id}"><span>Ver detalles</span></button></div>
      </article>` : ''}
      <div class="catbar ag-tabs" role="group" aria-label="Qué reuniones ver">${tabs.map(([id, t, n]) => `<button type="button" data-act="reu-ver" data-ver="${id}" aria-pressed="${ui.ver === id}">${t}${n ? `<b>${n}</b>` : ''}</button>`).join('')}</div>
      ${lista.length ? `<div class="reu-l">${lista.map(tarjeta).join('')}</div>` : nada}
    </div>
  </section>`;
}

/* ---------- ventanas ---------- */
export function verModal(e) {
  const mio = e.by === yo() || (e.tipo === 'club' && staff());
  const l = e.van.map(company).filter(Boolean);
  const espera = e.inv.filter((id) => !e.van.includes(id) && !e.noVan.includes(id)).map(company).filter(Boolean);
  return `<div class="ev-m">
    <p class="ev-tag ${clase(e)}">${e.cancelada ? 'Anulada' : e.para === 'yo' ? 'Solo lo ves tú' : e.tipo === 'club' ? 'Reunión del club' : e.para === 'todos' ? 'Abierta a todos los socios' : 'Con invitación'}</p>
    <h2>${esc(e.title)}</h2>
    <ul class="ev-d">
      <li>${icon('calendar', 18)}<span><b>${largo(e.fecha)}</b><small>${horas(e)}</small></span></li>
      ${e.lugar ? `<li>${icon('pin', 18)}<span><b>${esc(e.lugar)}</b><small><a class="textlink" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.lugar + ', Mallorca')}">Cómo llegar</a></small></span></li>` : ''}
      ${e.para !== 'yo' ? `<li>${icon('user', 18)}<span><b>${esc(quien(e))}</b><small>Convoca</small></span></li>` : ''}
    </ul>
    ${e.detalle ? `<p class="ev-det">${esc(e.detalle)}</p>` : ''}
    ${e.para !== 'yo' ? `<div class="ev-gente"><b>${l.length ? `${l.length} ${l.length === 1 ? 'va' : 'van'}` : 'Aún no va nadie'}</b>${l.length ? `<ul>${l.map((c) => `<li><a href="#socio-${c.id}">${avatar(c, 'xs')}${esc(c.name)}</a></li>`).join('')}</ul>` : ''}${espera.length ? `<small>Sin contestar: ${espera.map((c) => esc(c.name)).join(', ')}</small>` : ''}</div>` : ''}
    <div class="ev-pie">
      ${enlaceOk(e.enlace) && !e.cancelada && !pasado(e) ? `<a class="btn block" href="${esc(e.enlace)}" target="_blank" rel="noopener noreferrer"><span>Entrar a la videollamada</span><i class="chip">${icon('arrow', 15)}</i></a>` : ''}
      ${respuesta(e, '')}
      ${e.cancelada ? '' : `<button type="button" class="btn line" data-act="ev-movil" data-id="${e.id}"><span>Guardar en mi móvil</span></button>`}
      ${mio && !e.cancelada ? `<button type="button" class="textlink out" data-act="ev-anular" data-id="${e.id}">${e.para === 'yo' ? 'Borrar del calendario' : 'Anular la reunión'}</button>` : ''}
    </div>
  </div>`;
}

export function nuevoModal(d = '', invitado = '', club = false) {
  const u = me();
  const h = new Date();
  const soloClub = !u;
  const socios = state.companies.filter((c) => c.id !== yo()).sort((a, b) => a.name.localeCompare(b.name));
  const para = soloClub || club ? 'club' : invitado ? 'invitados' : 'todos';
  const op = (v, t, p) => `<label><input type="radio" name="para" value="${v}" ${v === para ? 'checked' : ''}><span><b>${t}</b><small>${p}</small></span></label>`;
  return `<form data-form="evento" class="form ev-f" novalidate autocomplete="off">
    <header><h2>Añadir al calendario</h2></header>
    <fieldset class="ev-para"><legend class="sr">¿Quién lo ve?</legend>
      ${soloClub ? '' : op('todos', 'Reunión abierta', 'Puede venir cualquier socio') + op('invitados', 'Con invitación', 'Eliges tú a quién') + op('yo', 'Solo para mí', 'No lo ve nadie más')}
      ${staff() || club ? op('club', 'Del club', 'Reunión oficial, para todos') : ''}
    </fieldset>
    <div class="f"><label for="ev-title">¿Qué es?</label><input id="ev-title" name="title" type="text" maxlength="90" placeholder="Café de socios en Inca" required></div>
    <div class="f3">
      <div class="f"><label for="ev-fecha">Día</label><input id="ev-fecha" name="fecha" type="date" min="${hoy()}" value="${d && d >= hoy() ? d : hoy()}" required></div>
      <div class="f"><label for="ev-hora">Hora</label><input id="ev-hora" name="hora" type="time" value="${pad(Math.min(20, h.getHours() + 1))}:00" required></div>
      <div class="f"><label for="ev-dura">Dura</label><select id="ev-dura" name="dura">${DURACIONES.map(([n, t]) => `<option value="${n}" ${n === 60 ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    </div>
    <div class="f ev-inv"><label for="ev-busca">¿A quién invitas?</label>
      ${socios.length ? `<input id="ev-busca" type="search" placeholder="Busca un socio" data-evbusca>
      <div class="ev-socios">${socios.map((c) => `<label data-n="${esc(c.name.toLowerCase())}"><input type="checkbox" name="inv" value="${c.id}" ${c.id === invitado ? 'checked' : ''}><span>${avatar(c, 'xs')}${esc(c.name)}</span></label>`).join('')}</div>` : '<p class="hint">Todavía no hay más socios a los que invitar.</p>'}</div>
    <div class="ev-quedar">
      <div class="f"><label for="ev-lugar">Dónde</label><input id="ev-lugar" name="lugar" type="text" maxlength="120" placeholder="Bar o calle, municipio"></div>
      <div class="f"><label for="ev-enlace">Enlace de videollamada <span class="opt">si es a distancia</span></label><input id="ev-enlace" name="enlace" type="url" maxlength="300" placeholder="https://meet.google.com/…"></div>
    </div>
    <div class="f"><label for="ev-detalle">Algo más que deban saber <span class="opt">opcional</span></label><textarea id="ev-detalle" name="detalle" rows="2" maxlength="800"></textarea></div>
    <p class="err" id="ev-err" role="alert" hidden></p>
    <div class="ev-ok">${btn('Guardar', 'type="submit"', 'block')}</div>
  </form>`;
}

/** Archivo de calendario para el móvil (sirve para iPhone, Google y Outlook). */
export function ics(e) {
  const f = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const ini = fecha(e.fecha); const [h, m] = e.hora.split(':').map(Number); ini.setHours(h, m);
  const t = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//El Club del Constructor//ES', 'BEGIN:VEVENT', `UID:${e.id}@elclubdelconstructor.org`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${f(ini)}`, `DTEND:${f(fin(e))}`, `SUMMARY:${t(e.title)}`,
    e.lugar ? `LOCATION:${t(e.lugar)}` : '', e.detalle || e.enlace ? `DESCRIPTION:${t([e.detalle, e.enlace].filter(Boolean).join('\n'))}` : '',
    'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
}

/* ---------- piezas del panel de inicio ---------- */
export const TIRA = 14;
/** En la barra no salen las anuladas ni a las que has dicho que no vas. */
const visibles = (d) => eventosDe(d).filter((e) => !e.cancelada && !e.noVan.includes(yo()));
/** Las citas de un día, debajo de la barra de agenda. */
export function tiraDia(i) {
  const d = mas(hoy(), i);
  const l = visibles(d);
  const t = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : largo(d);
  return `<b class="td-d">${t}</b>${l.length
    ? `<ul>${l.slice(0, 3).map((e) => `<li><button type="button" class="${clase(e)}" data-act="ev-ver" data-id="${e.id}"><i></i><u>${e.dura >= 480 ? 'Todo el día' : e.hora}</u>${esc(e.title)}</button></li>`).join('')}${l.length > 3 ? `<li><a href="#calendario">+${l.length - 3} más</a></li>` : ''}</ul>`
    : '<span class="td-l">No tienes nada este día</span>'}
    <button type="button" class="td-mas" data-act="ev-nuevo" data-dia="${d}">${icon('plus', 15)}<span>Añadir</span></button>`;
}

export function agendaBar() {
  const i = Math.min(TIRA - 1, Math.max(0, ui.tira));
  return `<section class="tira" aria-label="Mi agenda de las próximas dos semanas">
    <header><h2>Mi agenda</h2><a href="#calendario">Ver el mes ${icon('arrow', 14)}</a></header>
    <div class="tira-p" style="--i:${i}">
      <div class="tira-d">${Array.from({ length: TIRA }, (_, k) => {
        const d = mas(hoy(), k); const f = fecha(d);
        const l = visibles(d);
        return `<button type="button" data-k="${k}" class="${k === i ? 'on' : ''} ${[0, 6].includes(f.getDay()) ? 'fin' : ''}" aria-label="${largo(d)}${l.length ? `, ${l.length} ${l.length === 1 ? 'cita' : 'citas'}` : ''}"><small>${k === 0 ? 'Hoy' : f.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '')}</small><b>${f.getDate()}</b><span>${l.slice(0, 3).map((e) => `<i class="${clase(e)}"></i>`).join('')}</span></button>`;
      }).join('')}</div>
      <i class="tira-m" aria-hidden="true"><s></s></i>
    </div>
    <div class="tira-l" id="tira-l" aria-live="polite">${tiraDia(i)}</div>
  </section>`;
}

/** Bloque del equipo en Administración: las reuniones oficiales. */
export function admClub() {
  const l = proximos().filter((e) => e.tipo === 'club');
  return `${l.length ? `<ul class="ev-l adm-ev">${l.map((e) => fila(e).replace('<span class="ev-h">', `<span class="ev-h"><small>${fecha(e.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</small>`)).join('')}</ul>` : '<p class="empty-line">Todavía no hay ninguna. La primera puede ser un desayuno para que se conozcan.</p>'}
    <button type="button" class="btn sm" data-act="ev-nuevo" data-club="1"><span>Convocar reunión del club</span><i class="chip">${icon('plus', 14)}</i></button>`;
}

/** Tarjeta de reuniones del panel. */
export function reunionesCard() {
  const l = proximos().filter(reunion).slice(0, 3);
  const p = pendientes().length;
  return `<section class="st-reu" aria-labelledby="st-reu">
    <header><h2 id="st-reu">Reuniones</h2>${p ? `<em>${p} por contestar</em>` : ''}<a class="rb" href="#reuniones" aria-label="Ver todas las reuniones">${icon('arrow', 16)}</a></header>
    ${l.length ? `<ul>${l.map((e) => { const d = fecha(e.fecha); return `<li><button type="button" class="${clase(e)}" data-act="ev-ver" data-id="${e.id}"><span class="f"><b>${d.getDate()}</b><small>${d.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '')}</small></span><span class="t"><b>${esc(e.title)}</b><small>${falta(e)} · ${e.dura >= 480 ? 'todo el día' : e.hora}${e.van.includes(me().id) ? ' · Vas' : ''}</small></span></button></li>`; }).join('')}</ul>`
      : '<p>Todavía no hay ninguna. Convoca tú la primera: un café, una visita a obra o una videollamada.</p>'}
    <button type="button" class="btn line sm block" data-act="ev-nuevo"><span>Convocar reunión</span><i class="chip">${icon('plus', 14)}</i></button>
  </section>`;
}
