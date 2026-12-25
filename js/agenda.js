// Calendario y reuniones de los socios.
// Las reuniones las convoca solo el administrador: del club o con invitados.
// Un socio se apunta a ellas y puede guardar notas que solo ve él.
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
export const ui = { mes: '', dia: '', ver: 'proximas' };
const dia = () => ui.dia || hoy();
const mes = () => ui.mes || dia().slice(0, 7);

const staff = () => ['admin', 'moderador'].includes(nube.rol);
/** Convocar, solo el administrador (el servidor también lo comprueba). */
export const convoca = () => nube.rol === 'admin';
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
  return u && !u.club ? proximos().filter((e) => e.by !== u.id && e.inv.includes(u.id) && !e.van.includes(u.id) && !e.noVan.includes(u.id)) : [];
};

const quien = (e) => (e.tipo === 'club' ? 'El club' : e.by === me()?.id ? 'Tú' : company(e.by)?.name || 'Un socio');
const clase = (e) => `${e.para === 'yo' ? 'mio' : e.para === 'invitados' ? 'socios' : 'club'}${e.cancelada ? ' anulada' : ''}${e.noVan.includes(yo()) ? ' novoy' : ''}`;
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
  if (!u || u.club || e.cancelada || pasado(e) || e.para === 'yo' || e.by === u.id) return '';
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
        ${nuevo(convoca() ? 'Añadir al calendario' : 'Apuntar algo mío', sel)}
      </header>
      <div class="ag-grid">
        <div class="cal">
          <div class="cal-d" aria-hidden="true">${DIAS.map((d) => `<span>${d}</span>`).join('')}</div>
          <div class="cal-m">${celdas}</div>
          <ul class="cal-ley"><li class="club">Del club</li><li class="socios">Con invitación</li><li class="mio">Solo tuyo</li></ul>
        </div>
        <aside class="ag-dia">
          <header><small>${sel === hoy() ? 'Hoy' : sel === mas(hoy(), 1) ? 'Mañana' : 'Día elegido'}</small><h2>${largo(sel)}</h2></header>
          ${lista.length ? `<ul class="ev-l">${lista.map(fila).join('')}</ul>` : '<p class="ag-libre">No tienes nada este día.</p>'}
          <button type="button" class="ag-mas" data-act="ev-nuevo" data-dia="${sel}">${icon('plus', 16)}${convoca() ? 'Añadir algo' : 'Apuntar algo mío'} este día</button>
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
      <p class="reu-q">${e.cancelada ? 'Anulada' : e.para === 'invitados' ? `Con invitación · ${esc(quien(e))}` : 'Reunión del club'}</p>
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
    proximas: convoca() ? vacio('Todavía no hay reuniones', 'Pon día, hora y sitio, y les llega a todos los socios. O invita solo a quien tú elijas.', nuevo('Convocar una reunión'))
      : vacio('Todavía no hay reuniones', 'Las convoca el club. Cuando haya una, sale aquí y te avisamos para que digas si vas.'),
    invitaciones: vacio('No tienes invitaciones por contestar', 'Si el club te invita a una reunión, la verás aquí y te llega un correo.'),
    pasadas: vacio('Aquí se guardan las que ya pasaron', 'Aún no hay ninguna.'),
  }[ui.ver];
  return `<section class="page ag">
    <div class="wrap">
      <header class="ag-head"><h1><span>Reuniones</span></h1><p class="ag-sub">${convoca() ? 'Reúne a los socios: en obra, tomando un café o por videollamada.' : 'Las convoca el club. Tú solo dices si vas.'}</p>${convoca() ? nuevo('Convocar reunión') : ''}</header>
      ${sig ? `<article class="reu-hero">
        <div class="rh-f"><small>${falta(sig)}</small><b>${sig.dura >= 480 ? 'Todo el día' : sig.hora}</b></div>
        <div class="rh-c"><p>${sig.para === 'invitados' ? 'Con invitación' : 'Reunión del club'}</p><h2>${esc(sig.title)}</h2>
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
    <p class="ev-tag ${clase(e)}">${e.cancelada ? 'Anulada' : e.para === 'yo' ? 'Solo lo ves tú' : e.para === 'invitados' ? 'Con invitación' : 'Reunión del club'}</p>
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

export function nuevoModal(d = '', invitado = '', hora = '') {
  const h = new Date();
  const solo = !convoca(); // un socio solo apunta cosas suyas
  const socios = state.companies.filter((c) => c.id !== yo()).sort((a, b) => a.name.localeCompare(b.name));
  const para = invitado ? 'invitados' : 'club';
  const op = (v, t, p) => `<label><input type="radio" name="para" value="${v}" ${v === para ? 'checked' : ''}><span><b>${t}</b><small>${p}</small></span></label>`;
  return `<form data-form="evento" class="form ev-f" novalidate autocomplete="off">
    <header><h2>${solo ? 'Apuntar en mi agenda' : 'Añadir al calendario'}</h2></header>
    ${solo ? '<input type="hidden" name="para" value="yo"><p class="hint ev-solo">Es una nota para ti. No la ve nadie más.</p>' : `<fieldset class="ev-para"><legend class="sr">¿Quién lo ve?</legend>
      ${op('club', 'Para todos', 'Les llega a todos los socios')}${op('invitados', 'Con invitación', 'Eliges tú a quién')}${op('yo', 'Solo para mí', 'No lo ve nadie más')}
    </fieldset>`}
    <div class="f"><label for="ev-title">¿Qué es?</label><input id="ev-title" name="title" type="text" maxlength="90" placeholder="${solo ? 'Visita a la obra de Inca' : 'Café de socios en Inca'}" required></div>
    <div class="f3">
      <div class="f"><label for="ev-fecha">Día</label><input id="ev-fecha" name="fecha" type="date" min="${hoy()}" value="${d && d >= hoy() ? d : hoy()}" required></div>
      <div class="f"><label for="ev-hora">Hora</label><input id="ev-hora" name="hora" type="time" value="${/^\d\d:\d\d$/.test(hora) ? hora : `${pad(Math.min(20, h.getHours() + 1))}:00`}" required></div>
      <div class="f"><label for="ev-dura">Dura</label><select id="ev-dura" name="dura">${DURACIONES.map(([n, t]) => `<option value="${n}" ${n === 60 ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    </div>
    ${solo ? '' : `<div class="f ev-inv"><label for="ev-busca">¿A quién invitas?</label>
      ${socios.length ? `<input id="ev-busca" type="search" placeholder="Busca un socio" data-evbusca>
      <div class="ev-socios">${socios.map((c) => `<label data-n="${esc(c.name.toLowerCase())}"><input type="checkbox" name="inv" value="${c.id}" ${c.id === invitado ? 'checked' : ''}><span>${avatar(c, 'xs')}${esc(c.name)}</span></label>`).join('')}</div>` : '<p class="hint">Todavía no hay más socios a los que invitar.</p>'}</div>`}
    <div class="ev-quedar">
      <div class="f"><label for="ev-lugar">Dónde</label><input id="ev-lugar" name="lugar" type="text" maxlength="120" placeholder="Bar o calle, municipio"></div>
      <div class="f" ${solo ? 'hidden' : ''}><label for="ev-enlace">Enlace de videollamada <span class="opt">si es a distancia</span></label><input id="ev-enlace" name="enlace" type="url" maxlength="300" placeholder="https://meet.google.com/…"></div>
    </div>
    <div class="f"><label for="ev-detalle">${solo ? 'Notas' : 'Algo más que deban saber'} <span class="opt">opcional</span></label><textarea id="ev-detalle" name="detalle" rows="2" maxlength="800"></textarea></div>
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

/* ---------- barra de agenda: el día por horas, siempre arriba ---------- */
export const H0 = 8 * 60;
export const H1 = 20 * 60;
export const barraUi = { d: 0, m: null };
const reloj = (m) => `${Math.floor(m / 60)}:${pad(m % 60)}`;
const ahoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
/** Minuto que marca el cursor: donde lo dejaste, o la hora que es. */
export const marca = () => Math.min(H1, Math.max(H0, barraUi.m ?? (barraUi.d ? 10 * 60 : ahoraMin())));
export const barraDia = () => mas(hoy(), barraUi.d);
export const pct = (m) => ((m - H0) / (H1 - H0)) * 100;
const minutos = (e) => { if (e.dura >= 480) return [H0, H1]; const [h, m] = e.hora.split(':').map(Number); return [h * 60 + m, h * 60 + m + (e.dura || 60)]; };
/** No salen las anuladas ni a las que has dicho que no vas. */
const visibles = (d) => eventosDe(d).filter((e) => !e.cancelada && !e.noVan.includes(yo()));
export const enMarca = (m) => visibles(barraDia()).find((e) => { const [a, b] = minutos(e); return m >= a && m < b; }) || null;
export const horaMarca = reloj;

export function pista() {
  const d = barraDia();
  const m = marca();
  const l = visibles(d);
  const act = enMarca(m);
  const sig = l.length ? null : proximos().find((e) => e.fecha > d);
  return `${[10, 12, 14, 16, 18].map((h) => `<span class="tk" style="left:${pct(h * 60)}%">${h}:00</span>`).join('')}
    ${l.map((e) => { const [a, b] = minutos(e); const x = Math.max(a, H0), y = Math.min(Math.max(b, a + 45), H1); return y <= H0 || a >= H1 ? '' : `<button type="button" class="pv ${clase(e)} ${e === act ? 'on' : ''}" style="left:${pct(x)}%;width:${pct(y) - pct(x)}%" data-act="ev-ver" data-id="${e.id}" title="${esc(e.title)}, ${horas(e)}"><i>${icon(e.para === 'yo' ? 'clock' : e.tipo === 'club' ? 'flag' : 'handshake', 15)}</i><span>${esc(e.title)}</span></button>`; }).join('')}
    ${l.length ? '' : `<span class="libre" style="${pct(m) < 50 ? `left:max(58px, calc(${pct(m)}% + 34px))` : `right:calc(${100 - pct(m)}% + 34px)`}">${sig ? `Lo próximo: ${esc(sig.title)}, ${falta(sig).toLowerCase()}` : 'Día libre. Toca una hora y apunta algo'}</span>`}
    <span class="mk" style="left:max(24px, ${pct(m)}%)"><b>${reloj(m)}</b></span>`;
}
export const barraFecha = () => {
  const f = fecha(barraDia());
  return barraUi.d === 0 ? `Hoy, ${f.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).replace('.', '')}` : cap(f.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '').replace(',', ''));
};
export const barra = () => `<section class="barra" aria-label="Tu agenda del día">
    <a class="bt" href="#calendario">Tu agenda</a>
    <button type="button" class="bd" data-act="barra-hoy" title="Volver a hoy">${icon('calendar', 17)}<span>${barraFecha()}</span></button>
    <div class="bp"><div class="bpista">${pista()}</div></div>
    <button type="button" class="bs" data-act="barra-sig" aria-label="Día siguiente">${icon('arrow', 18)}</button>
  </section>`;

/** Resumen de una reunión en dos líneas. */
export const resumen = (e) => `<b>${esc(e.title)}</b><small>${falta(e)}, ${e.dura >= 480 ? 'todo el día' : e.hora}${e.van.length ? ` · ${e.van.length} ${e.van.length === 1 ? 'va' : 'van'}` : ''}</small>`;

/** Lo próximo en el calendario, en el panel oscuro del inicio. */
export function proximaDk() {
  const l = proximos().slice(0, 2);
  const p = pendientes()[0];
  if (p) return `<div class="dk"><p class="dk-h">${esc(quien(p))} te invita</p><p class="dk-t">${esc(p.title)}</p><p class="dk-p">${falta(p)}, ${p.hora}${p.lugar ? ' · ' + esc(p.lugar) : ''}</p>${respuesta(p)}</div>`;
  if (!l.length) return `<div class="dk"><p class="dk-h">Lo próximo<a href="#calendario">Ver agenda</a></p><p class="dk-empty">No tienes nada apuntado.${convoca() ? '' : ' Cuando el club convoque una reunión, sale aquí.'}</p><div class="dk-row"><button type="button" data-act="ev-nuevo">${convoca() ? 'Convocar reunión' : 'Apuntar algo mío'}</button></div></div>`;
  return `<div class="dk"><p class="dk-h">Lo próximo<a href="#calendario">Ver agenda</a></p><ul class="dk-tl">${l.map((e) => `<li><button type="button" data-act="ev-ver" data-id="${e.id}"><u>${falta(e)}</u><i></i><span><b>${esc(e.title)}</b><small>${e.dura >= 480 ? 'Todo el día' : e.hora}${e.lugar ? ' · ' + esc(e.lugar) : enlaceOk(e.enlace) ? ' · Videollamada' : ''}</small></span></button></li>`).join('')}</ul></div>`;
}
