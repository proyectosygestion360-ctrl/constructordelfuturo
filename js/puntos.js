// Echar una mano da trofeos. Con 100 se gana un cliente, aunque el plan sea Gratis, y con todos se sube en el ranking.
// Los números tienen que ser los mismos que en functions/puntos.js, que es quien los apunta. En la base se llaman «puntos».
import { icon, avatar, esc } from './ui.js';
import { nube } from './nube.js';
import { state, me, company } from './store.js';
import { PLANS } from './data.js';

export const META = 100;
export const SUMAN = [
  ['pasar', 20, 'swap', 'Pasas una obra a otro socio'],
  ['acuerdo', 40, 'handshake', 'Y si esa obra se firma'],
  ['presentarse', 10, 'user', 'Te presentas'],
  ['estrellas', 10, 'star', 'Te ponen 5 estrellas'],
  ['obra', 5, 'camera', 'Enseñas una obra con fotos'],
  ['ayudar', 2, 'chat', 'Contestas a otro socio'],
];
const GRACIAS = { acuerdo: 'La obra que pasaste se ha firmado', pasar: 'Has pasado una obra', presentarse: 'Ya te conocen', estrellas: 'Te han puesto 5 estrellas', obra: 'Buena obra', ayudar: 'Has echado una mano' };
/** Lo que se va ganando con el total de trofeos, que nunca baja al cambiar 100 por un cliente. */
export const NIVELES = [[0, 'Recién llegado'], [10, 'Primera piedra'], [50, 'Buena mano'], [150, 'Mano derecha'], [400, 'Pilar del club'], [1000, 'Leyenda']];
const nivelDe = (t) => NIVELES.reduce((k, [n], i) => (t >= n ? i : k), 0);

const copa = (cls = '') => `<img class="copa ${cls}" src="img/web/trofeo.webp" width="459" height="640" alt="">`;
const mini = '<img src="img/web/trofeo-mini.webp" width="69" height="96" alt="">';
const trofeos = (n) => `${n} ${n === 1 ? 'trofeo' : 'trofeos'}`;
const saldo = () => Math.min(META, nube.puntos?.saldo || 0);
/** Los clientes que se ha ganado y aún no ha recibido: puede apuntarse hasta que el club le dé uno. */
const pases = () => nube.puntos?.pases || 0;
/** Quien se ganó 30 días antes de que fuera un cliente, los conserva. */
const dentro = () => (state.turnoHasta && state.turnoHasta > Date.now() ? state.turnoHasta : 0);
const hastaDia = (ms) => new Date(ms).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
const hoy = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const nombreMes = () => new Date().toLocaleDateString('es-ES', { month: 'long', timeZone: 'Europe/Madrid' });
/** El cliente ganado es para quien no paga: con Premium o más se reciben todos. */
const dePago = () => (PLANS.find((p) => p.id === me()?.plan)?.level || 0) >= 1;

export const comoSumar = () => `<ul class="pu-como">${SUMAN.map(([, n, i, t]) => `<li><i>${icon(i, 17)}</i><span>${t}</span><b>+${n}${mini}</b></li>`).join('')}</ul>`;

/* ---------- ranking ---------- */
/** Los socios por orden. `siempre` cuenta todo; si no, solo este mes, y así cada mes empieza de cero para todos. */
function clasificacion(siempre) {
  const d = hoy(), m = d.slice(0, 7);
  const l = Object.entries(nube.ranking?.l || {}).map(([id, x]) => ({ c: company(id), t: x.t || 0, n: siempre ? x.t || 0 : x.m === m ? x.n || 0 : 0, k: x.d === d ? x.k || 0 : 0 }))
    .filter((x) => x.c && !x.c.club && !['suspendido', 'rechazado'].includes(x.c.estado) && x.n > 0);
  const orden = (v) => (a, b) => v(b) - v(a) || b.t - a.t || a.c.name.localeCompare(b.c.name);
  // Con los mismos trofeos se comparte puesto: nadie queda por debajo de otro por su nombre.
  const puesto = (v, x) => 1 + l.filter((y) => v(y) > v(x)).length;
  const ahora = (x) => x.n, ayer = (x) => x.n - x.k;
  return l.sort(orden(ahora)).map((x) => ({ ...x, pos: puesto(ahora, x), junto: l.some((y) => y !== x && y.n === x.n), sube: x.k ? puesto(ayer, x) - puesto(ahora, x) : 0 }));
}
const sube = (x) => (x.sube > 0 ? `<em class="rk-s" title="Hoy ha subido ${x.sube} ${x.sube === 1 ? 'puesto' : 'puestos'}">${icon('arrow', 13)}${x.sube}</em>` : '');
const quien = (x) => (x.c.id === state.me ? 'Tú' : esc(x.c.name));
const cuantos = (n) => `<strong>${n}<small> ${n === 1 ? 'trofeo' : 'trofeos'}</small></strong>`;
const fila = (x) => `<li ${x.c.id === state.me ? 'class="yo"' : ''}><a href="#socio-${x.c.id}"><i>${x.pos}.º</i>${avatar(x.c, 'sm')}<span><b>${quien(x)}</b><small>${NIVELES[nivelDe(x.t)][1]}</small></span>${sube(x)}${cuantos(x.n)}</a></li>`;
/** Una torre de ladrillos por socio, más alta cuantos más trofeos; con los mismos, la misma altura. La amarilla es siempre la tuya. */
const podio = (l) => `<ol class="podio${me() && !me().club ? '' : ' equipo'}">${[1, 0, 2].map((i) => { const x = l[i];
  return x ? `<li class="p${x.pos}${x.c.id === state.me ? ' yo' : ''}" style="--p:${(0.5 + 0.5 * (x.n / l[0].n)).toFixed(3)}"><a href="#socio-${x.c.id}"><span class="po-a">${avatar(x.c, 'md')}<i>${x.pos}.º</i></span><b>${quien(x)}</b>${cuantos(x.n)}</a></li>`
    : `<li class="hueco-p" style="--p:${l.length ? 0.36 : 0.85}"><div><span class="po-a"><i>${icon('plus', 20)}</i></span><b>Sitio libre</b><strong></strong></div></li>`; }).join('')}</ol>`;
/** En qué puesto va y qué le falta para subir. */
function reto(l) {
  const u = me(); if (!u || u.club) return '';
  const x = l.find((y) => y.c.id === u.id);
  if (!x) return l.length ? 'Todavía no estás. Contesta a otro socio y entras.' : 'Contesta a otro socio y sales el primero.';
  const con = x.junto ? ', con empate' : '', antes = l.filter((y) => y.n > x.n).pop();
  if (antes) return `Vas el ${x.pos}.º${con}. Con ${trofeos(antes.n - x.n)} más ${l.some((y) => y !== antes && y.n === antes.n) ? 'alcanzas a los de delante' : `alcanzas a ${esc(antes.c.name)}`}.`;
  return x.junto ? 'Vas el 1.º, con empate. Contesta a otro socio y te adelantas.' : 'Vas el 1.º. Gracias por ayudar tanto.';
}

/** En la comunidad: los tres primeros, los que siguen y tu puesto. */
export function tarjetaRanking() {
  if (!nube.ranking) return '';
  const l = clasificacion(false), yo = l.findIndex((x) => x.c.id === state.me), t = reto(l);
  return `<section class="rk-c" aria-label="Ranking del mes"><h2>Ranking de ${nombreMes()}</h2>${podio(l)}
      ${l.length > 3 ? `<ol class="rk-l">${l.slice(3, 5).map(fila).join('')}${yo > 4 ? fila(l[yo]) : ''}</ol>` : ''}
      ${t ? `<p>${t}</p>` : ''}<a class="btn sm" href="#ranking"><span>Ver el ranking</span></a></section>`;
}

let siempre = false;
export const verRanking = (v) => { siempre = v; };
export function ranking() {
  const l = clasificacion(siempre), t = reto(l), u = me(), mio = u && !u.club, total = nube.puntos?.total || 0, k = nivelDe(total), x = proximo();
  const boton = (v, n) => `<button type="button" data-act="ver-ranking"${v ? ' data-siempre="1"' : ''} aria-pressed="${siempre === v}">${n}</button>`;
  return `<section class="page"><div class="wrap rk-p">
      <header class="page-h"><div><h1>El ranking</h1><p class="sub">Ayudas a otros socios y ganas trofeos. ${mio && dePago() ? 'Cuantos más, más subes.' : `<b>Con ${META} te ganas un cliente.</b>`}</p></div></header>
      <div class="rk-g">
        <section class="rk-c gr" aria-label="Clasificación"><header><div><h2>${siempre ? 'Desde siempre' : `Ranking de ${nombreMes()}`}</h2><p>${t || (siempre ? 'Todos los trofeos, desde el primer día.' : 'Cada mes empieza de cero para todos.')}</p></div><div class="rk-b" role="group" aria-label="Qué se cuenta">${boton(false, 'Este mes')}${boton(true, 'Siempre')}</div></header>${podio(l)}</section>
        <section class="rk-m" aria-label="Tus trofeos">
          ${mio ? `<div class="rk-y">${copa()}<div><p><b>${total}</b> ${total === 1 ? 'trofeo' : 'trofeos'}</p><span>${x.falta ? `Te faltan <b>${x.falta}</b> para ${x.para}.` : 'Has llegado arriba del todo.'}</span>${barra(x.p)}</div></div>` : ''}
          <h2>${mio ? 'Gana más así' : 'Cómo se ganan'}</h2>${comoSumar()}</section>
      </div>
      ${l.length > 3 ? `<section class="rk-q"><h2>Los que siguen</h2><ol class="rk-l" style="--f:${Math.ceil(Math.min(l.length - 3, 47) / 2)}">${l.slice(3, 50).map(fila).join('')}</ol></section>` : ''}
      <section class="rk-n"><h2>Los niveles</h2><p>Los trofeos que ganas cuentan siempre: tu nivel nunca baja.</p>
        <ol>${NIVELES.slice(1).map(([n, nombre], i) => `<li class="${mio && k > i ? 'si' : ''} ${mio && k === i + 1 ? 'aqui' : ''}">${copa()}<span><b>${nombre}</b><small>${n} trofeos</small></span>${mio && k === i + 1 ? '<em>Estás aquí</em>' : ''}</li>`).join('')}</ol></section>
    </div></section>`;
}
/** Al lado del nombre en la comunidad: cuántos trofeos lleva. */
export const chapa = (id) => { const n = nube.ranking?.l?.[id]?.t || 0; return n ? `<em class="nv" title="${NIVELES[nivelDe(n)][1]}: ${trofeos(n)}">${mini}${n}</em>` : ''; };

/* ---------- lo mío ---------- */
/** En «Clientes»: cuánto le falta a quien no paga para ganarse uno. */
export const haciaCliente = () => { const s = saldo(); return `<p class="v3-n"><b>${s}</b><span>de ${META} trofeos</span></p>${barra(s / META)}`; };
/** Qué es lo próximo que consigue: un cliente, o el nivel siguiente si ya paga. */
function proximo(p = nube.puntos || {}) {
  const t = p.total || 0, s = Math.min(META, p.saldo || 0), k = nivelDe(t), sig = NIVELES[k + 1];
  if (!dePago()) return { p: s / META, falta: META - s, para: pases() || nube.puntos?.turnos ? 'ganarte otro cliente' : 'ganarte un cliente' };
  return sig ? { p: (t - NIVELES[k][0]) / (sig[0] - NIVELES[k][0]), falta: sig[0] - t, para: `ser «${sig[1]}»` } : { p: 1, falta: 0, para: '' };
}
const barra = (p) => `<div class="tro-b"><i style="--p:${p.toFixed(3)}"></i></div>`;

/** Cuántos llevas y qué te falta. En la comunidad y en el inicio. */
export function tiraPuntos() {
  const u = me(); if (!u || u.club || !nube.puntos) return '';
  const total = nube.puntos.total || 0, hasta = !dePago() && (pases() || dentro()), x = proximo(), l = clasificacion(false), yo = l.find((y) => y.c.id === u.id);
  return `<section class="tro" aria-label="Tus trofeos">
      <div class="tro-i">${copa()}</div>
      <div class="tro-t"><p class="tro-n"><b>${total}</b><span>${total === 1 ? 'trofeo' : 'trofeos'}</span><em>${NIVELES[nivelDe(total)][1]}</em></p>
        <h2>${hasta ? (pases() ? (pases() > 1 ? `Te has ganado ${pases()} clientes` : 'Te has ganado un cliente') : `Ves los clientes del club hasta el ${hastaDia(hasta)}`) : x.falta ? `Te faltan ${x.falta} para ${x.para}` : 'Has llegado arriba del todo'}</h2>${barra(x.p)}
        ${dePago() ? '' : `<p class="tro-p">${hasta ? `Apúntate a los que te gusten. ${pases() ? 'Cuando el club te dé uno, es solo tuyo. ' : ''}Te faltan ${x.falta} para ${x.para}.` : `Con ${META} te apuntas a los clientes del club, sin pagar, hasta que te toque uno.`}</p>`}</div>
      <div class="tro-a">${hasta ? '<a class="btn sm" href="#clientes"><span>Ver clientes</span></a>' : ''}<a class="btn sm ${hasta ? 'cris' : ''}" href="#ranking"><span>${yo ? `Vas el ${yo.pos}.º. Ver ranking` : 'Ver el ranking'}</span></a></div>
      <details class="pu-d"><summary><span>Cómo se ganan</span>${icon('arrow', 15)}</summary>${comoSumar()}</details>
    </section>`;
}

/* ---------- la celebración ---------- */
/** Cada trofeo se celebra: salta la copa, sale el «+20» y la barra avanza. Al subir de nivel o ganarse un cliente, a lo grande. */
let antes;
export function celebra(p) {
  const ult = p?.ultimo?.cuando?.toMillis?.() || 0, turnos = p?.turnos || 0, total = p?.total || 0;
  if (antes && ult > antes.ult) {
    if (turnos > antes.turnos) fiesta({ clase: 'turno', img: 'escena-ayudarse.webp', arriba: `${META} trofeos`, titulo: 'Te ganas un cliente.', texto: 'Mira los que llegan al club y apúntate a los que te gusten. Cuando te toque uno, es solo tuyo.', ir: '#clientes', boton: 'Ver clientes' });
    else if (nivelDe(total) > nivelDe(antes.total)) fiesta({ clase: 'nivel', img: 'trofeo.webp', arriba: `${trofeos(total)}. Subes de nivel`, titulo: `${NIVELES[nivelDe(total)][1]}.`, texto: `${GRACIAS[p.ultimo.que] || 'Bien hecho'}: +${p.ultimo.n}.${proximo(p).falta ? ` Te faltan ${proximo(p).falta} para ${proximo(p).para}.` : ''}`, ir: '#ranking', boton: 'Ver el ranking' });
    else sumaUno(p);
    try { navigator.vibrate?.([18, 40, 30]); } catch { /* no vibra */ }
  }
  antes = { ult, turnos, total, saldo: p?.saldo || 0 };
}
export const olvida = () => { antes = undefined; };

function sumaUno(p) {
  document.querySelector('.tro-mas')?.remove();
  const x = proximo(p), y = proximo({ total: antes.total, saldo: antes.saldo }), el = document.createElement('div');
  el.className = 'tro-mas'; el.setAttribute('role', 'status');
  el.innerHTML = `${Array.from({ length: 10 }, (_, i) => `<i class="ch" style="--a:${i * 36}deg;--r:${(i % 3) * 0.04}s"></i>`).join('')}${copa()}<div><p>${GRACIAS[p.ultimo.que] || 'Bien hecho'}</p><b>+${p.ultimo.n}</b><div class="tro-b"><i style="--p:${Math.max(x.p, 0).toFixed(3)};--de:${Math.min(y.p, x.p).toFixed(3)}"></i></div><small>${x.falta ? `Te faltan ${x.falta} para ${x.para}` : trofeos(p.total)}</small></div>`;
  document.body.append(el);
  setTimeout(() => el.remove(), 4200);
}

/** Nunca corta a quien está escribiendo: espera a que suelte el teclado. */
const escribiendo = () => document.activeElement?.matches?.('input:not([type=checkbox]):not([type=radio]), textarea, select') && !!document.activeElement.value;
function fiesta(x) { if (escribiendo()) setTimeout(() => nube.user && fiesta(x), 1500); else abreFiesta(x); }
function abreFiesta({ clase, img, arriba, titulo, texto, ir, boton }) {
  document.querySelectorAll('.fiesta, .tro-mas').forEach((x) => x.remove());
  const el = document.createElement('div');
  el.className = `fiesta ${clase}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', arriba);
  const papel = Array.from({ length: 48 }, (_, i) => `<i style="--x:${(Math.random() * 100).toFixed(1)}vw;--g:${Math.round(Math.random() * 720 - 360)}deg;--t:${(1.8 + Math.random() * 1.6).toFixed(2)}s;--r:${(Math.random() * 0.6).toFixed(2)}s;--c:${['#F3B111', '#FFD35A', '#FFF1C4', '#fff'][i % 4]}"></i>`).join('');
  el.innerHTML = `<div class="rayos"></div>${papel}<div class="fi-c"><img src="img/web/${img}" alt=""><div><p>${arriba}</p><h2>${titulo}</h2><span>${texto}</span><a class="btn" href="${ir}"><span>${boton}</span></a></div></div>`;
  el.addEventListener('click', () => el.remove());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') el.remove(); }, { once: true });
  document.body.append(el);
  el.querySelector('a').focus({ preventScroll: true });
  if (clase === 'nivel') setTimeout(() => el.remove(), 5000); // subir de nivel se va sola; ganarse un cliente espera a que la vea
}
