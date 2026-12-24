// Cómo va el club, contado en personas y en trabajos. Solo lo ve Alex. Cada número dice qué significa y, si hay algo que hacer, deja hacerlo.
import { GREMIOS } from './data.js';
import { state } from './store.js';
import { icon, esc, gremio, ago, avatar } from './ui.js';
import { nube } from './nube.js';
import { deTrabajo } from './contrato.js';
import { vale } from './trato.js';
import { lleva } from './peticiones.js';

export const ui = { dias: 7, abierto: '' };
const DIA = 864e5;
const ficha = (id) => state.companies.find((c) => c.id === id);
const n = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
const eur = (x) => `${Math.round(x).toLocaleString('es-ES', { useGrouping: 'always' })} €`;
const hoyMenos = (d) => new Date(Date.now() - d * DIA).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });

/** De dónde llega cada uno. Solo se mira una vez, al abrir la web; no se guarda en el navegador. */
let llegue = '';
export function deDonde() {
  if (llegue) return llegue;
  const p = new URLSearchParams(location.search), dicho = (p.get('de') || p.get('utm_source') || '').toLowerCase();
  let ref = '';
  try { ref = document.referrer && new URL(document.referrer).hostname !== location.hostname ? new URL(document.referrer).hostname : ''; } catch { /* sin origen */ }
  const es = (t) => [['whatsapp', /whatsapp|wa\.me/], ['instagram', /instagram|^ig$/], ['facebook', /facebook|^fb$|meta/], ['linkedin', /linkedin|lnkd/], ['google', /google|bing|duckduckgo|ecosia/], ['correo', /mail|correo|resend/]].find(([, r]) => r.test(t))?.[0];
  llegue = dicho === 'grupo' ? 'grupo' : dicho ? es(dicho) || 'otra' : ref ? es(ref) || 'otra' : 'directo';
  return llegue;
}

/** Quien empezó el alta y no la ha terminado, con lo que le falta. Vale para la cuenta creada en la web y para la que prepara el asistente. */
export function aMedias() {
  const us = nube.admin.usuarios, hecho = (f) => f && Date.now() - new Date(f.toDate?.() || f).getTime() < 20 * 36e5;
  const cuentas = us.filter((u) => u.estado === 'sin-alta' && !u.rol && u.email).map((u) => ({ tipo: 'cuenta', id: u.id, email: u.email, nombre: '', falta: u.correoOk ? 'Le falta rellenar su ficha' : 'Le falta abrir el correo y confirmarlo', cuando: u.creado, ya: hecho(u.recordado) }));
  const tienen = new Set(us.map((u) => u.email));
  const chat = nube.admin.altas.filter((a) => a.estado === 'esperando' && !tienen.has(a.email)).map((a) => ({ tipo: 'chat', id: a.id, email: a.email, nombre: a.ficha?.nombre, falta: 'Le falta abrir el correo y elegir contraseña', cuando: a.creada, ya: hecho(a.recordado) }));
  return [...cuentas, ...chat].sort((a, b) => String(b.cuando).localeCompare(String(a.cuando)));
}
/** La lista, con el recordatorio a un toque. */
export function mediasHtml() {
  const l = aMedias(), faltan = l.filter((x) => !x.ya);
  if (!l.length) return '';
  const fila = (x) => `<li><div class="adm-main"><b>${esc(x.nombre || x.email)}</b><small>${x.nombre ? `${esc(x.email)} · ` : ''}${x.falta} · empezó ${ago(x.cuando)}</small></div>
      ${x.ya ? '<span class="stp done"><i></i>Ya se lo he recordado</span>' : `<button class="btn line sm" type="button" data-act="md-recordar" data-a="${esc(JSON.stringify([{ tipo: x.tipo, id: x.id }]))}"><span>Recordárselo</span></button>`}</li>`;
  return `<article class="neo block medias"><header><div><h2>Se han quedado a medias <em class="as-c">${l.length}</em></h2><p class="hint">Les mando un correo de tu parte con el botón para terminar. ${lleva('cartas') ? 'Mañana lo hago yo solo, una vez, con los que sigan aquí.' : ''}</p></div>
      ${faltan.length > 1 ? `<button class="btn dark sm" type="button" data-act="md-recordar" data-a="${esc(JSON.stringify(faltan.map(({ tipo, id }) => ({ tipo, id }))))}"><span>Recordárselo a los ${faltan.length}</span></button>` : ''}</header>
    <ul class="adm-list flat">${l.slice(0, 6).map(fila).join('')}</ul>${l.length > 6 ? `<details class="al-mas"><summary>Ver ${l.length === 7 ? 'el que falta' : `los otros ${l.length - 6}`}</summary><ul class="adm-list flat">${l.slice(6).map(fila).join('')}</ul></details>` : ''}</article>`;
}

/** Los socios de verdad: dentro, sin contar al administrador. */
const dentro = () => nube.admin.usuarios.filter((u) => u.estado === 'activo' && ['socio', 'moderador'].includes(u.rol) && ficha(u.id));
export const resumenClub = () => ({ dentro: dentro().length, medias: aMedias().length });

const HACEN = [
  ['foto', 'Tienen su foto o su logo', 'Sin foto', (c) => !!c.logo],
  ['presentado', 'Han escrito en la comunidad', 'Aún no han escrito', (c, x) => x.escriben.has(c.id)],
  ['vuelve', 'Han vuelto a entrar otro rato', 'No han vuelto', (c, x) => x.vuelven.has(c.id)],
  ['reunion', 'Van a alguna reunión', 'No van a ninguna', (c, x) => x.van.has(c.id)],
  ['trabajo', 'Han pasado o pedido un trabajo', 'Aún no', (c, x) => x.trabajan.has(c.id)],
];

export function medidas() {
  const socios = dentro().map((u) => ficha(u.id)), medias = aMedias();
  const conCuenta = nube.admin.usuarios.filter((u) => u.rol !== 'admin').length + medias.filter((x) => x.tipo === 'chat').length;
  const sinCorreo = medias.filter((x) => /correo/.test(x.falta)).length, sinFicha = medias.length - sinCorreo;
  const mirando = nube.admin.usuarios.filter((u) => u.estado === 'pendiente').length;

  // Lo que hacen los que ya están dentro.
  const pide = nube.admin.peticiones.filter((p) => ['trabajo', 'oferta'].includes(p.tipo)).map((p) => p.autor);
  const x = {
    escriben: new Set(state.posts.flatMap((p) => [p.autor || p.by, ...p.comments.map((c) => c.by)])),
    vuelven: new Set(nube.admin.usuarios.filter((u) => (u.veces || 0) > 1).map((u) => u.id)),
    van: new Set(state.events.filter((e) => e.para !== 'yo').flatMap((e) => [...e.van, e.by])),
    trabajan: new Set([...pide, ...state.jobs.flatMap((j) => [j.by, j.assignedTo, ...j.applicants.map((a) => a.by)])]),
  };
  const hacen = HACEN.map(([id, t, no, f]) => { const si = socios.filter((c) => f(c, x)), faltan = socios.filter((c) => !f(c, x)); return { id, t, no, si: si.length, faltan }; });

  // Trabajos.
  const j = state.jobs, dados = j.filter((t) => t.status !== 'abierto'), firmados = dados.filter((t) => ['firmado', 'terminado'].includes(deTrabajo(t.id)?.estado));
  const conPrecio = dados.filter((t) => t.club > 0 && vale(t.budget)), club = conPrecio.reduce((s, t) => s + vale(t.budget) * t.club / 100, 0), sinPrecio = dados.filter((t) => t.club > 0 && !vale(t.budget)).length;
  const porDar = nube.admin.peticiones.filter((p) => ['trabajo', 'oferta'].includes(p.tipo) && ['pendiente', 'haciendo'].includes(p.estado)).length;
  const abiertos = j.filter((t) => t.status === 'abierto'), solos = abiertos.filter((t) => !t.applicants.length).length;

  // Oficios: lo que se pide y lo que hay.
  const pedidos = (id) => abiertos.filter((t) => t.gremio === id).length + nube.admin.peticiones.filter((p) => p.tipo === 'trabajo' && p.estado === 'pendiente' && p.datos?.gremio === id).length + nube.admin.solicitudes.filter((s) => s.obra?.gremio === id).length;
  const tabla = GREMIOS.map((g) => ({ g, hay: socios.filter((c) => c.gremios.includes(g.id)).length, hueco: socios.filter((c) => c.gremios.includes(g.id) && c.available).length, pide: pedidos(g.id) }));
  const corto = tabla.filter((o) => o.pide > o.hueco), vacios = tabla.filter((o) => !o.hay && !o.pide), hay = tabla.filter((o) => o.hay).sort((a, b) => b.hay - a.hay);

  // La web.
  const desde = ui.dias ? hoyMenos(ui.dias - 1) : '', web = nube.admin.metricas.filter((m) => m.dia >= desde);
  const suma = (k) => web.reduce((s, m) => s + (m[k] || 0), 0), por = (k) => { const o = {}; web.forEach((m) => Object.entries(m[k] || {}).forEach(([d, v]) => { o[d] = (o[d] || 0) + v; })); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const visitas = suma('visitas'), empiezan = suma('empiezan'), nuevos = nube.admin.usuarios.filter((u) => u.rol !== 'admin' && u.alta && new Date(u.alta).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }) >= desde && ficha(u.id)).length;
  const SITIO = { grupo: 'El enlace que mandas tú', whatsapp: 'WhatsApp', google: 'Buscando en Google', instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn', correo: 'Un correo', directo: 'Escribiendo la dirección', otra: 'Otras webs' };
  const c = nube.admin.correos, hoyU = new Date().toISOString().slice(0, 10), mandados = c?.dia === hoyU ? c.usados || 0 : 0;

  const paso = (k, t, p, a) => `<li><${a ? `a href="#${a}"` : 'div'}><b>${k}</b><span>${t}</span><small>${p}${a ? icon('arrow', 15) : ''}</small></${a ? 'a' : 'div'}></li>`;
  return `<section class="page gestion medidas"><div class="wrap">
    <header class="page-h"><div><h1>Cómo va el club</h1><p class="sub">${socios.length ? `Sois ${n(socios.length, 'socio', 'socios')} dentro${medias.length ? ` y ${n(medias.length, 'se ha quedado', 'se han quedado')} a medias` : ''}.` : 'Aquí verás quién entra, qué hace y cuántos trabajos se mueven.'} Tú no cuentas en estos números.</p></div>
      <button class="btn" type="button" data-act="copiar-alta"><span>Copiar el enlace de alta</span><i class="chip">${icon('user', 15)}</i></button></header>

    <h2 class="as-k">Hasta estar dentro</h2>
    <ul class="as-n tres">
      ${paso(conCuenta, conCuenta === 1 ? 'persona ha empezado el alta' : 'personas han empezado el alta', sinCorreo ? `A ${sinCorreo} le${sinCorreo === 1 ? '' : 's'} falta abrir el correo` : 'Todas han abierto su correo', sinCorreo ? 'altas' : '')}
      ${paso(conCuenta - sinCorreo, conCuenta - sinCorreo === 1 ? 'ha confirmado su correo' : 'han confirmado su correo', sinFicha ? `A ${sinFicha} le${sinFicha === 1 ? '' : 's'} falta rellenar la ficha` : 'Nadie se ha quedado aquí', sinFicha ? 'altas' : '')}
      ${paso(socios.length, socios.length === 1 ? 'está dentro' : 'están dentro', mirando ? `${n(mirando, 'espera', 'esperan')} que lo mires tú` : 'Han firmado las 10 normas', mirando ? 'altas' : 'socios')}
    </ul>
    <article class="neo block"><h2>Ya dentro, ¿qué hacen?</h2>
      ${socios.length ? `<p class="hint">De tus ${socios.length} socios. Toca una línea y ves quién falta.</p><ul class="md-l">${hacen.map((h) => `<li class="${ui.abierto === h.id ? 'on' : ''}"><button type="button" data-act="md-ver" data-ver="${h.id}" aria-expanded="${ui.abierto === h.id}">
          <b>${h.si}<small> de ${socios.length}</small></b><span>${h.t}<i style="--v:${h.si / socios.length}"></i></span>${icon('arrow', 17)}</button>
          ${ui.abierto === h.id ? `<div class="md-f">${h.faltan.length ? `<p>${h.no}:</p>${h.faltan.map((s) => `<a href="#socio-${esc(s.id)}">${avatar(s, 'xs')}${esc(s.name)}</a>`).join('')}` : '<p>Lo han hecho todos.</p>'}</div>` : ''}</li>`).join('')}</ul>`
        : '<p class="hint">En cuanto entre el primero, verás si pone su foto, si se presenta y si vuelve.</p>'}</article>

    <h2 class="as-k">Trabajos</h2>
    <ul class="as-n">
      ${paso(porDar, porDar === 1 ? 'espera que decidas' : 'esperan que decidas', porDar ? 'Elige quién los hace' : 'No tienes que hacer nada', porDar ? 'asistente' : '')}
      ${paso(abiertos.length, abiertos.length === 1 ? 'está en la comunidad' : 'están en la comunidad', solos ? `${n(solos, 'sigue', 'siguen')} sin nadie que lo quiera` : abiertos.length ? 'Todos tienen interesados' : 'Ninguno ahora mismo', abiertos.length ? 'trabajos' : '')}
      ${paso(dados.length, dados.length === 1 ? 'ya tiene quien lo haga' : 'ya tienen quien los haga', dados.length ? `${n(firmados.length, 'con contrato firmado', 'con contrato firmado')}` : 'Cuando des el primero, sale aquí', dados.length ? 'obras' : '')}
      ${paso(eur(club), 'para el club', conPrecio.length || sinPrecio ? `Si se cobran los que has dado, sin IVA${sinPrecio ? `. ${n(sinPrecio, 'no tiene', 'no tienen')} precio claro` : ''}` : 'Sale de los trabajos que des con porcentaje', '')}
    </ul>

    <article class="neo block"><h2>Oficios</h2>
      ${corto.length ? `<p class="hint">Te piden esto y no tienes bastante gente con hueco. Invita a alguien del oficio.</p><ul class="md-o corto">${corto.map((o) => `<li>${icon(o.g.icon, 19)}<b>${esc(o.g.name)}</b><small>${n(o.pide, 'trabajo', 'trabajos')} y ${o.hueco ? n(o.hueco, 'socio con hueco', 'socios con hueco') : 'nadie con hueco'}</small></li>`).join('')}</ul>` : ''}
      ${hay.length ? `<p class="hint">${corto.length ? 'Los que ya tienes:' : 'De momento tienes gente para todo lo que te piden. Esto es lo que hay:'}</p><ul class="md-o">${hay.map((o) => `<li>${icon(o.g.icon, 19)}<b>${esc(o.g.name)}</b><small>${n(o.hay, 'socio', 'socios')}</small></li>`).join('')}</ul>` : ''}
      ${vacios.length ? `<p class="hint md-v">Aún no tienes a nadie de: ${vacios.map((o) => esc(o.g.name.toLowerCase())).join(', ')}.</p>` : ''}</article>

    <article class="neo block"><header class="md-h"><h2>Tu web</h2><div class="catbar" role="group" aria-label="Desde cuándo">${[[1, 'Hoy'], [7, '7 días'], [0, 'Todo']].map(([d, t]) => `<button type="button" data-act="md-dias" data-dias="${d}" aria-pressed="${ui.dias === d}">${t}</button>`).join('')}</div></header>
      <ul class="as-n tres">
        ${paso(visitas, visitas === 1 ? 'vez se ha abierto' : 'veces se ha abierto', 'Si alguien entra dos veces, cuenta dos', '')}
        ${paso(empiezan, empiezan === 1 ? 'vez han abierto el alta' : 'veces han abierto el alta', 'Han pulsado «Únete gratis» o tu enlace', '')}
        ${paso(nuevos, nuevos === 1 ? 'ha entrado en el club' : 'han entrado en el club', nuevos ? 'Ya son socios' : 'Manda el enlace a tu grupo', nuevos ? 'altas' : '')}
      </ul>
      ${por('de').length ? `<p class="hint">De dónde llegan:</p><ul class="md-o">${por('de').map(([d, v]) => `<li><b>${SITIO[d] || SITIO.otra}</b><small>${n(v, 'vez', 'veces')}</small></li>`).join('')}</ul>` : ''}
      <p class="hint">Se cuenta desde el 24 de diciembre de 2026, sin cookies y sin saber quién es cada uno.</p></article>

    ${c?.tope ? `<article class="neo block"><h2>Correos de hoy</h2><p class="hint">Han salido <b>${mandados} de los ${c.tope}</b> que caben al día. ${c.esperan > 0 ? `Hay ${n(c.esperan, 'esperando', 'esperando')} su turno: salen solos, no tienes que hacer nada.` : 'No hay ninguno esperando.'} Los de entrar en el club pasan siempre primero.</p></article>` : ''}
  </div></section>`;
}
