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
  const ayer = [...l].sort(orden((x) => x.n - x.k));
  return l.sort(orden((x) => x.n)).map((x, i) => ({ ...x, pos: i + 1, sube: x.k ? ayer.indexOf(x) - i : 0 }));
}
const sube = (x) => (x.sube > 0 ? `<em class="rk-s" title="Hoy ha subido ${x.sube} ${x.sube === 1 ? 'puesto' : 'puestos'}">${icon('arrow', 13)}${x.sube}</em>` : '');
const cuantos = (n) => `<strong>${n}${mini}<span class="sr"> trofeos</span></strong>`;
const fila = (x) => `<li ${x.c.id === state.me ? 'class="yo"' : ''}><a href="#socio-${x.c.id}"><i>${x.pos}</i>${avatar(x.c, 'sm')}<span><b>${x.c.id === state.me ? 'Tú' : esc(x.c.name)}</b><small>${NIVELES[nivelDe(x.t)][1]}</small></span>${sube(x)}${cuantos(x.n)}</a></li>`;
const podio = (l) => `<ol class="podio">${[1, 0, 2].map((i) => { const x = l[i];
  return `<li class="p${i + 1}">${x ? `<a href="#socio-${x.c.id}">${i ? '' : copa()}${avatar(x.c, 'md')}<b>${x.c.id === state.me ? 'Tú' : esc(x.c.name)}</b>${cuantos(x.n)}</a>` : `<span class="libre"><i>${icon('plus', 20)}</i><b>Libre</b></span>`}<div><span class="sr">Puesto </span>${i + 1}</div></li>`; }).join('')}</ol>`;
/** Qué le falta para adelantar al de delante. */
function reto(l) {
  const u = me(); if (!u || u.club) return '';
  const i = l.findIndex((x) => x.c.id === u.id);
  if (i === 0) return l[1] ? `Vas primero. Le sacas ${trofeos(l[0].n - l[1].n)} al segundo.` : 'Vas primero.';
  if (i > 0) return `Vas el ${i + 1}.º. Te faltan ${trofeos(l[i - 1].n - l[i].n + 1)} para pasar a ${esc(l[i - 1].c.name)}.`;
  return l.length ? 'Todavía no estás. Contesta a alguien y entras.' : 'Contesta a alguien y te pones el primero.';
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
  const l = clasificacion(siempre), t = reto(l), total = nube.puntos?.total || 0, k = nivelDe(total), u = me();
  return `<section class="page"><div class="wrap rk-p">
      <header class="page-h"><div><h1>El ranking</h1><p class="sub">Sube quien más ayuda, no quien más escribe. Cada mes empieza de cero para todos.</p></div></header>
      <div class="catbar" role="group" aria-label="Qué se cuenta"><button type="button" data-act="ver-ranking" aria-pressed="${!siempre}">Este mes</button><button type="button" data-act="ver-ranking" data-siempre="1" aria-pressed="${siempre}">Desde siempre</button></div>
      <div class="rk-g">
        <section class="rk-c gr" aria-label="Clasificación"><h2>${siempre ? 'Desde siempre' : `Ranking de ${nombreMes()}`}</h2>${t ? `<p>${t}</p>` : ''}${podio(l)}${l.length > 3 ? `<ol class="rk-l">${l.slice(3, 50).map(fila).join('')}</ol>` : ''}</section>
        <div class="rk-d">
          <section class="neo block"><h2>Cómo se ganan</h2>${comoSumar()}</section>
          <section class="neo block"><h2>Los niveles</h2><ol class="nvs">${NIVELES.slice(1).map(([n, nombre], i) => `<li class="${u && !u.club && k > i ? 'si' : ''} ${u && !u.club && k === i + 1 ? 'aqui' : ''}">${copa()}<span><b>${nombre}</b><small>Con ${n} trofeos</small></span>${u && !u.club && k > i ? `<i>${icon('check', 16)}</i>` : ''}</li>`).join('')}</ol></section>
        </div>
      </div>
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
  const total = nube.puntos.total || 0, hasta = !dePago() && (pases() || dentro()), x = proximo(), l = clasificacion(false), yo = l.findIndex((y) => y.c.id === u.id);
  return `<section class="tro" aria-label="Tus trofeos">
      <div class="tro-i">${copa()}</div>
      <div class="tro-t"><p class="tro-n"><b>${total}</b><span>${total === 1 ? 'trofeo' : 'trofeos'}</span><em>${NIVELES[nivelDe(total)][1]}</em></p>
        <h2>${hasta ? (pases() ? (pases() > 1 ? `Te has ganado ${pases()} clientes` : 'Te has ganado un cliente') : `Ves los clientes del club hasta el ${hastaDia(hasta)}`) : x.falta ? `Te faltan ${x.falta} para ${x.para}` : 'Has llegado arriba del todo'}</h2>${barra(x.p)}
        ${dePago() ? '' : `<p class="tro-p">${hasta ? `Apúntate a los que te gusten. ${pases() ? 'Cuando el club te dé uno, es solo tuyo. ' : ''}Te faltan ${x.falta} para ${x.para}.` : `Con ${META} te apuntas a los clientes del club, sin pagar, hasta que te toque uno.`}</p>`}</div>
      <div class="tro-a">${hasta ? '<a class="btn sm" href="#clientes"><span>Ver clientes</span></a>' : ''}<a class="btn sm ${hasta ? 'cris' : ''}" href="#ranking"><span>${yo >= 0 ? `Vas el ${yo + 1}.º. Ver ranking` : 'Ver el ranking'}</span></a></div>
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
  document.querySelector('.mas')?.remove();
  const x = proximo(p), y = proximo({ total: antes.total, saldo: antes.saldo }), el = document.createElement('div');
  el.className = 'mas'; el.setAttribute('role', 'status');
  el.innerHTML = `${Array.from({ length: 10 }, (_, i) => `<i class="ch" style="--a:${i * 36}deg;--r:${(i % 3) * 0.04}s"></i>`).join('')}${copa()}<div><p>${GRACIAS[p.ultimo.que] || 'Bien hecho'}</p><b>+${p.ultimo.n}</b><div class="tro-b"><i style="--p:${Math.max(x.p, 0).toFixed(3)};--de:${Math.min(y.p, x.p).toFixed(3)}"></i></div><small>${x.falta ? `Te faltan ${x.falta} para ${x.para}` : trofeos(p.total)}</small></div>`;
  document.body.append(el);
  setTimeout(() => el.remove(), 4200);
}

/** Nunca corta a quien está escribiendo: espera a que suelte el teclado. */
const escribiendo = () => document.activeElement?.matches?.('input:not([type=checkbox]):not([type=radio]), textarea, select') && !!document.activeElement.value;
function fiesta(x) { if (escribiendo()) setTimeout(() => nube.user && fiesta(x), 1500); else abreFiesta(x); }
function abreFiesta({ clase, img, arriba, titulo, texto, ir, boton }) {
  document.querySelectorAll('.fiesta, .mas').forEach((x) => x.remove());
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
