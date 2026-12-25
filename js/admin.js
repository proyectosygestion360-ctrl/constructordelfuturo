// Panel del equipo del club: altas, solicitudes de clientes, planes, roles y registro.
import { PLANS, GREMIOS, ZONAS } from './data.js';
import { state, rating } from './store.js';
import { llega } from './campos.js';
import { icon, esc, gremio, ago, avatar } from './ui.js';
import { nube } from './nube.js';
import { lleva } from './peticiones.js';
import { encajeHtml, enObra } from './encaje.js';
import { mediasHtml } from './medidas.js';

const planName = (id) => PLANS.find((p) => p.id === id)?.name || 'Gratis';
const fecha = (iso) => (iso ? new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const ficha = (uid) => state.companies.find((c) => c.id === uid);
const ESTADOS = { activo: 'Activo', pendiente: 'Pendiente', suspendido: 'Suspendido', rechazado: 'Rechazado', 'sin-alta': 'Sin alta' };
const ROLES = { socio: 'Socio', moderador: 'Ayudante', pausado: 'Sin acceso' };

/** Filtro del listado de personas (se guarda mientras dure la sesión). */
export const filtro = { q: '', estado: '', gremio: '', zona: '', obra: '', cclase: '', cq: '', cgremio: '', czona: '' };
const lista = (l, sel, todos) => `<option value="">${todos}</option>${l.map((x) => { const [v, t] = typeof x === 'string' ? [x, x] : [x.id, x.name]; return `<option value="${esc(v)}" ${sel === v ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}`;
const elegir = (campo, l, todos) => `<select data-admfiltro="${campo}" aria-label="${todos}">${lista(l, filtro[campo], todos)}</select>`;

export const ENLACE_ALTA = 'https://elclubdelconstructor.org/?de=grupo#alta';

/** Tarjeta de un alta que el asistente no ha dejado pasar sola. */
export function cartaAlta(u) {
  const c = ficha(u.id);
  return `<article class="ncard alta-n">
      ${c ? `<a class="nar" href="#socio-${u.id}" aria-label="Ver la ficha de ${esc(c.name)}">${icon('arrow', 18)}</a>` : ''}
      ${c ? avatar(c, 'nc') : ''}
      <b class="nm">${esc(c?.name || 'Sin ficha')}</b>
      <small class="rl2">${c ? `${icon('pin', 13)}${esc(c.zona)} · ${c.type === 'autonomo' ? 'Autónomo' : 'Empresa'}` : esc(u.email)}</small>
      ${nube.admin.revisiones[`alta_${u.id}`] ? `<p class="al-por">${esc(nube.admin.revisiones[`alta_${u.id}`].motivo)}</p>` : ''}
      <span class="gts">${(c?.gremios || []).slice(0, 2).map((g) => `<span class="gt">${esc(gremio(g).name)}</span>`).join('')}${u.porAsistente ? '<span class="gt por-as">Por el asistente</span>' : ''}</span>
      <small class="firma-n">${icon('shield', 14)}Firmó ${esc(u.decalogo?.firmadoPor || '—')}, ${fecha(u.alta)}</small>
      <div class="jfoot"><button class="rb" type="button" data-act="adm-rechazar" data-uid="${u.id}" data-nombre="${esc(c?.name || u.email)}" aria-label="Rechazar a ${esc(c?.name || u.email)}" title="Rechazar">${icon('x', 17)}</button>
        <button class="btn sm" type="button" data-act="adm-decidir" data-uid="${u.id}" data-d="activo"><span>Dejar entrar</span><i class="chip">${icon('check', 14)}</i></button></div>
    </article>`;
}

/** Quien ha entrado hace poco. No hay que hacer nada; si no encaja, se quita. */
const haEntrado = (u) => {
  const c = ficha(u.id);
  return `<li><a class="al-e" href="#socio-${u.id}">${avatar(c, 'sm')}<span><b>${esc(c.name)}</b><small>${c.gremios.slice(0, 2).map((g) => esc(gremio(g).name)).join(', ')} · ${esc(c.zona)} · entró ${ago(u.alta).toLowerCase()}${u.porAsistente ? ' · por el chat' : ''}</small></span></a>
    <button class="textlink" type="button" data-act="adm-rechazar" data-uid="${u.id}" data-d="suspendido" data-nombre="${esc(c.name)}">Quitar</button></li>`;
};

/** De dónde ha llegado: un anuncio (con su campaña) o una página de la web. */
function deDonde(o) {
  if (!o) return '';
  const red = { meta: 'Meta', facebook: 'Facebook', instagram: 'Instagram', ig: 'Instagram', fb: 'Facebook', google: 'Google', tiktok: 'TikTok', whatsapp: 'WhatsApp' }[(o.fuente || '').toLowerCase()] || o.fuente;
  if (red) return ` · <b>${esc(red)}</b>${o.campana ? `, ${esc(o.campana)}` : ''}`;
  if (o.pagina === 'inicio') return ' · Desde la portada';
  return o.pagina ? ` · Página de ${esc({ integral: 'reforma integral', banos: 'baños' }[o.pagina] || o.pagina.replace('-', ' '))}` : '';
}

/** Lo que ha visto la IA al llegar el cliente. Ordena y resume; decide el club. */
export const CLASES = { listo: 'Listo para llamar', falta: 'Le falta algo', mira: 'Solo mira' };
const veredicto = (f) => (CLASES[f?.clase] ? `<div class="filtro-ia ${f.clase}"><b><i></i>${CLASES[f.clase]}</b><p>${esc(f.motivo)}</p>${f.falta?.length ? `<p class="fi-falta">Pregúntale: ${f.falta.map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : ''}</div>` : '');

/** A quién le toca: cuánto hace que no recibe un cliente del club, y si paga plan o se ha ganado un cliente ayudando. */
const hace = (d) => (d < 1 ? 'hoy' : d < 2 ? 'ayer' : `hace ${Math.floor(d)} días`);
export function turnoDe(c) {
  const suyos = nube.admin.todas.filter((r) => !r.directa && (r.tomadaPor || []).includes(c.id));
  const dias = suyos.length ? (Date.now() - Math.max(...suyos.map((r) => r.asignadaEn?.toMillis?.() || new Date(r.creada).getTime()))) / 864e5 : Infinity;
  const nivel = PLANS.find((p) => p.id === c.plan)?.level || 0, pt = nube.admin.puntos[c.id], ganado = pt?.pases > 0 || (pt?.turnoHasta?.toMillis?.() || 0) > Date.now();
  return { puntos: (nivel ? 0.6 + 0.4 * Math.min(nivel, 2) : ganado ? 1 : 0) + (dias === Infinity ? 1 : Math.min(1, dias / 60)) - 0.3 * Math.min(4, suyos.length),
    t: dias === Infinity ? 'Aún no ha recibido ninguno' : `Último cliente ${hace(dias)}`, plan: nivel ? planName(c.plan) : ganado ? 'Se ha ganado uno' : '' };
}

/** Socios ordenados de más a menos adecuados para una obra: quién la quiere, su oficio, su zona y sus estrellas.
    Quien aún no tiene opiniones cuenta como un 3,5: ser nuevo no es ser malo. */
export function candidatos(r) {
  const o = r?.obra || {}, oficio = r?.filtro?.gremio || o.gremio, ya = r?.tomadaPor || [];
  const quiere = (c) => (r?.interesados || []).includes(c.id), antes = (c) => (r?.anteriores || []).includes(c.id);
  const esOficio = (c) => (c.gremios || []).includes(oficio) || (c.gremios || []).includes(o.gremio);
  const puntos = (c) => (quiere(c) ? 4 : 0) + (r?.propuesto === c.id ? 3 : 0) - (antes(c) ? 20 : 0) + (rating(c.id).avg || 3.5) / 5 + (esOficio(c) ? 2 : 0) + (c.zona === o.zona ? 1.2 : llega(c, o.zona) ? 1 : 0)
    + turnoDe(c).puntos + (c.available ? 0.6 : -1.5) - 0.7 * enObra(c.id) + (c.verified ? 0.5 : 0) - (r?.autor === c.id ? 30 : 0);
  const l = nube.admin.usuarios.filter((u) => u.estado === 'activo' && !ya.includes(u.id)).map((u) => ficha(u.id)).filter(Boolean).sort((a, b) => puntos(b) - puntos(a));
  return { l, quiere, antes, esOficio };
}
/** Los tres que mejor encajan, para elegir con un toque. Solo salen si son del oficio o la han pedido. */
function propuestos(r) {
  const { l, quiere, antes, esOficio } = candidatos(r);
  const tres = l.filter((c) => !antes(c) && (esOficio(c) || quiere(c))).slice(0, 3);
  if (!tres.length) return '';
  return `<div class="propuestos"><p>${tres.length === 1 ? 'Quien mejor encaja' : `Los ${tres.length} que mejor encajan`}</p>${tres.map((c) => `<button type="button" data-act="adm-pasar" data-id="${r.id}" data-uid="${esc(c.id)}">${avatar(c, 'nc')}<span><b>${esc(c.name)}</b><small>${[quiere(c) ? 'Quiere este cliente' : '', esOficio(c) ? 'Hace este trabajo' : '', c.zona === r.obra.zona ? `Está en ${esc(c.zona)}` : llega(c, r.obra.zona) ? `Está en ${esc(c.zona)} y llega a ${esc(r.obra.zona)}` : `Está en ${esc(c.zona)}`, rating(c.id).n ? `★ ${rating(c.id).avg.toFixed(1).replace('.', ',')}` : '', turnoDe(c).plan, turnoDe(c).t].filter(Boolean).join(' · ')}</small></span><em>Elegir</em></button>`).join('')}</div>`;
}

/** Tarjeta de un cliente que pide presupuesto. En la página de clientes va entera; en el inicio, resumida. */
export function cartaObra(r, _, __, entera = false) {
  const o = r.obra || {};
  const k = nube.admin.contactos[r.id];
  const n = (r.tomadaPor || []).length;
  const q = (r.interesados || []).length;
  const st = { nueva: ['open', 'Sin empresa'], publicada: ['busy', q ? `${q} ${q === 1 ? 'interesado' : 'interesados'}` : 'Preguntando a socios'], completa: ['done', 'Con empresa'], descartada: ['open', 'Descartado'] }[r.estado] || ['open', r.estado];
  return `<article class="ncard job-n obra-n ${r.estado === 'nueva' ? 'hot' : ''} ${entera ? 'entera' : ''}" data-st="${esc(r.estado)}">
      ${entera ? '' : `<a class="nar" href="#clientes" aria-label="Ver esta obra">${icon('arrow', 18)}</a>`}
      <p class="dl"><span>Llegó ${ago(r.creada)}${r.directa ? ' · Desde la página web de la empresa' : deDonde(r.origen)}${r.porChat ? ' · Por el chat' : ''}</span></p>
      <h3><span>${icon(gremio(o.gremio).icon, 20)}${esc(gremio(o.gremio).name)} en ${esc(o.zona)}</span></h3>
      ${n ? '' : veredicto(r.filtro)}
      <p class="desc">${esc(o.descripcion)}</p>
      <p class="dl">${icon('euro', 14)}${esc(o.presupuesto || 'Sin presupuesto')}</p><p class="dl">${icon('calendar', 14)}${esc(o.plazo || 'Sin fecha')}</p>
      ${entera ? `${k ? `<p class="contacto">${icon('user', 15)}<b>${esc(k.nombre)}</b> <a class="textlink" href="mailto:${esc(k.email)}">${esc(k.email)}</a>${k.telefono ? ` <a class="textlink" href="tel:${esc(k.telefono)}">${esc(k.telefono)}</a>` : ''}</p>` : `<button class="textlink" type="button" data-act="adm-contacto" data-id="${r.id}">Ver quién es el cliente</button>`}
      ${n ? `<p class="tienen">Lo lleva: ${r.tomadaPor.map((id) => `<a class="textlink" href="#socio-${esc(id)}">${esc(ficha(id)?.name || 'Un socio')}</a>`).join(', ')}</p>` : ''}
      ${r.contrato ? `<p class="tienen">Contrato: <a class="textlink" href="#contrato-${esc(r.contrato.id)}">${{ propuesto: 'enviado al cliente', cambios: 'el cliente pide un cambio', aceptado: 'firmado por el cliente', firmado: 'firmado por los dos', terminado: 'obra terminada' }[r.contrato.estado] || r.contrato.estado}</a></p>` : n ? '<p class="tienen">Contrato: aún no lo han hecho</p>' : ''}` : ''}
      ${entera && !n && r.estado !== 'descartada' ? propuestos(r) : ''}
      <div class="jfoot">${entera && r.estado === 'nueva' ? '' : `<span class="stp ${st[0]}"><i></i>${st[1]}</span>`}
        ${r.estado === 'nueva' && entera ? `<span class="jb"><button class="rb" type="button" data-act="adm-descartar" data-id="${r.id}" aria-label="Descartar" title="Descartar">${icon('x', 17)}</button><button class="btn sm claro" type="button" data-act="adm-publicar" data-id="${r.id}"><span>Preguntar a socios</span></button></span>` : ''}
        ${r.estado !== 'descartada' && !(r.directa && n) ? `<button class="btn sm ${r.estado === 'nueva' ? 'dark' : r.estado === 'completa' ? 'line' : ''}" type="button" data-act="adm-repartir" data-id="${r.id}"><span>${n ? (entera ? 'Cambiar empresa' : 'Cambiarla') : entera ? 'Ver todas' : 'Elegir empresa'}</span></button>` : ''}</div>
    </article>`;
}

/** Todos los socios, el que mejor encaja primero, para elegir uno con un toque. Vale para un cliente y para un trabajo.
    Los filtros se suman. Sale ya filtrado: si alguien lo quiere, los que lo quieren; si no, los del oficio que llegan y tienen hueco. */
export function listaSocios(r, act, { zona, propuesto = '', vacio }) {
  const { l, quiere, antes, esOficio } = candidatos(r), o = { gremio: r?.filtro?.gremio || r?.obra?.gremio, zona };
  const es = (c) => [(quiere(c) || c.id === propuesto) && 'quiere', esOficio(c) && 'oficio', llega(c, zona) && 'zona', c.available && 'hueco', c.verified && 'comprobado'].filter(Boolean);
  const dan = (ks) => l.filter((c) => ks.every((k) => es(c).includes(k))).length;
  const ver = [['quiere', 'Les interesa'], ['oficio', gremio(o.gremio).name], ['zona', `Llegan a ${zona}`], ['hueco', 'Con hueco'], ['comprobado', 'Comprobados por ti']].map(([k, t]) => [k, t, dan([k])]).filter(([, , n]) => n);
  const on = l.length < 2 ? [] : [['quiere'], ['oficio', 'zona', 'hueco'], ['oficio', 'zona'], ['oficio']].find((ks) => l.some((c) => !antes(c) && ks.every((k) => es(c).includes(k)))) || [];
  const sale = (c) => on.every((k) => es(c).includes(k));
  return `${l.length > 1 ? `<div class="chips catbar" role="group" aria-label="Filtrar socios">${ver.map(([k, t, n]) => `<button type="button" data-act="rep-ver" data-ver="${k}" aria-pressed="${on.includes(k)}">${esc(t)}<em>${n}</em></button>`).join('')}</div>
    ${l.length > 7 ? `<input class="rep-q" type="search" data-rep-q aria-label="Buscar un socio por su nombre" placeholder="Buscar por nombre" autocomplete="off">` : ''}
    <p class="rep-n" aria-live="polite" data-de="${l.length}">${cuantosSalen(dan(on), l.length)}</p>` : ''}
    ${l.length ? `<ul>${l.map((c) => `<li data-es="${es(c).join(' ')}" data-q="${esc(sinTildes(c.name))}" ${sale(c) ? '' : 'hidden'}><button type="button" data-act="${act}" data-id="${esc(r.id || '')}" data-uid="${esc(c.id)}">${avatar(c, 'nc')}<span><b>${esc(c.name)}</b><small>${(c.gremios || []).slice(0, 2).map((g) => esc(gremio(g).name)).join(', ')} · ${esc(c.zona)}${rating(c.id).n ? ` · ★ ${rating(c.id).avg.toFixed(1).replace('.', ',')}` : ''}</small><small>${[turnoDe(c).plan, r?.obra ? turnoDe(c).t : ''].filter(Boolean).join(' · ')}</small>${encajeHtml(c, o)}</span>${antes(c) ? '<em class="ya">Ya la tuvo</em>' : c.id === propuesto ? '<em>Lo propone el socio</em>' : quiere(c) ? '<em>Le interesa</em>' : ''}</button></li>`).join('')}</ul>` : `<p>${vacio}</p>`}`;
}
export const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const cuantosSalen = (n, de) => (n === de ? `Los ${de} socios, el que mejor encaja primero.` : n ? `${n === 1 ? 'Encaja 1' : `Encajan ${n}`} de ${de}. Quita un filtro para ver más.` : `Ninguno de los ${de} encaja con todo. Quita un filtro.`);

/** Elegir la empresa de un cliente: primero a quien le interesa, luego oficio, zona y valoración. */
export function repartirModal(id) {
  const r = nube.admin.todas.find((x) => x.id === id);
  const o = r?.obra || {}, ya = r?.tomadaPor || [];
  return `<div class="hoja reparto"><h2>${ya.length ? '¿Por quién la cambias?' : '¿Qué empresa eliges?'}</h2>
    <p class="hint">${esc(gremio(o.gremio).name)} en ${esc(o.zona)}. ${ya.length ? 'La de ahora deja de ver los datos del cliente y le avisamos.' : 'Solo esta empresa recibe el teléfono del cliente. Tú respondes de elegirla bien.'}</p>
    ${listaSocios({ ...r, id }, 'adm-pasar', { zona: o.zona, vacio: 'No quedan socios aprobados a quien pasárselo.' })}</div>`;
}

const nada = (ic, t, p) => `<div class="st-vacio">${`<i>${icon(ic, 24)}</i>`}<div><b>${t}</b><p>${p}</p></div></div>`;
const pagina = (t, sub, cuerpo, der = '') => `<section class="page gestion"><div class="wrap"><header class="page-h"><div><h1>${t}</h1><p class="sub">${sub}</p></div>${der}</header>${cuerpo}</div></section>`;

/** Altas: entran solas. Aquí se ve quién ha entrado y las pocas que el asistente le deja a Alex. */
export function altas() {
  const us = nube.admin.usuarios;
  const pend = us.filter((u) => u.estado === 'pendiente');
  const nuevos = us.filter((u) => u.estado === 'activo' && u.rol !== 'admin' && ficha(u.id) && u.alta && Date.now() - new Date(u.alta) < 30 * 864e5).sort((a, b) => b.alta.localeCompare(a.alta));
  return pagina('Altas', lleva('alta') ? 'Quien se apunta entra solo. Yo te aviso y, si algo huele mal, te lo dejo aquí.' : 'Quien se apunta espera a que tú le dejes entrar.',
    `${pend.length ? `<div class="ngrid">${pend.map(cartaAlta).join('')}</div>` : ''}
    ${mediasHtml()}
    ${nuevos.length ? `<article class="neo block"><h2>Han entrado este mes <em class="as-c">${nuevos.length}</em></h2><p class="hint">Ya están dentro. No tienes que hacer nada.</p><ul class="adm-list flat al-l">${nuevos.slice(0, 8).map(haEntrado).join('')}</ul>${nuevos.length > 8 ? `<details class="al-mas"><summary>Ver ${nuevos.length === 9 ? 'el que falta' : `los otros ${nuevos.length - 8}`}</summary><ul class="adm-list flat al-l">${nuevos.slice(8).map(haEntrado).join('')}</ul></details>` : ''}</article>` : pend.length ? '' : nada('users', 'Aún no ha entrado nadie', 'Manda el enlace a tu grupo. En cuanto alguien entre, te llega un correo y sale aquí.')}`,
    `<button class="btn" type="button" data-act="copiar-alta"><span>Copiar el enlace de alta</span><i class="chip">${icon('user', 15)}</i></button>`);
}

/** Clientes: lo que piden en la web, y a quién se le ha pasado. */
export function clientes() {
  const l = nube.admin.todas;
  const n = (e) => l.filter((r) => r.estado === e).length;
  const tabs = [['', 'Todos', l.length], ['nueva', 'Sin empresa', n('nueva')], ['publicada', 'Preguntando', n('publicada')], ['completa', 'Con empresa', n('completa')], ['descartada', 'Descartados', n('descartada')]];
  return pagina('Clientes', 'Piden presupuesto en la web. Elige tú una empresa para cada uno. Si dudas, pregunta antes a los socios quién lo quiere. Si no va bien, la cambias.',
    `${l.length ? `<div class="catbar ag-tabs" role="group" aria-label="Filtrar">${tabs.map(([v, t, k]) => `<button type="button" data-act="adm-ver" data-ver="${v}" aria-pressed="${filtro.obra === v}">${t}${k ? `<em>${k}</em>` : ''}</button>`).join('')}</div>` : ''}
    ${!n('nueva') && l.length ? `<p class="hint">No hay solicitudes nuevas.</p>` : ''}
    ${l.length > 1 ? `<div class="filtrar cuatro" role="search"><input type="search" data-admfiltro="cq" aria-label="Buscar un cliente" placeholder="Buscar: baño, cocina, tejado…" value="${esc(filtro.cq)}">${elegir('cgremio', GREMIOS, 'Todos los oficios')}${elegir('czona', ZONAS, 'Toda Mallorca')}${elegir('cclase', Object.entries(CLASES).map(([id, name]) => ({ id, name })), 'Listos y no listos')}</div>` : ''}
    <div id="adm-clientes">${listaClientes()}</div>`);
}

export function listaClientes() {
  const l = nube.admin.todas;
  const q = filtro.cq.trim().toLowerCase();
  const ver = l.filter((r) => (!filtro.obra || r.estado === filtro.obra) && (!filtro.cgremio || r.obra?.gremio === filtro.cgremio) && (!filtro.czona || r.obra?.zona === filtro.czona) && (!filtro.cclase || r.filtro?.clase === filtro.cclase)
    && (!q || `${r.obra?.descripcion} ${r.obra?.zona} ${gremio(r.obra?.gremio).name}`.toLowerCase().includes(q)));
  // Los que esperan empresa y están listos, arriba. Dentro de cada grupo, el más nuevo primero.
  const turno = (r) => (['nueva', 'publicada'].includes(r.estado) ? { listo: 0, falta: 1, mira: 3 }[r.filtro?.clase] ?? 1 : 4);
  ver.sort((a, b) => turno(a) - turno(b));
  if (ver.length) return `<div class="ngrid anchas">${ver.map((r) => cartaObra(r, 0, 0, true)).join('')}</div>`;
  return l.length ? nada('search', 'Ningún cliente con esos filtros', 'Prueba con otro oficio, otro municipio u otro apartado.')
    : nada('megaphone', 'Aún no ha llegado ninguno', 'Cuando alguien pida presupuesto en la web, lo verás aquí y te llegará un correo.');
}

function peticiones(us) {
  const l = us.filter((u) => u.planPedido && PLANS.find((p) => p.id === u.planPedido.plan)?.level > (PLANS.find((p) => p.id === u.plan)?.level ?? 0));
  if (!l.length) return '';
  return `<article class="neo block"><h2>${icon('crown', 19)}Peticiones de plan</h2>
    <ul class="adm-list flat">${l.map((u) => `<li>
      <div class="adm-main"><b>${esc(ficha(u.id)?.name || u.email)}</b><small>${esc(u.email)} · pide <b>${planName(u.planPedido.plan)}</b> · ahora ${planName(u.plan)}</small></div>
      <div class="adm-acts">${nube.rol === 'admin'
        ? `<button class="btn sm" type="button" data-act="adm-activar-plan" data-uid="${u.id}" data-plan="${u.planPedido.plan}"><span>Activar ${planName(u.planPedido.plan)}</span></button>`
        : '<small>Lo activa un admin</small>'}</div>
    </li>`).join('')}</ul></article>`;
}

export function personas(us) {
  const q = filtro.q.trim().toLowerCase();
  const l = us
    .filter((u) => !filtro.estado || u.estado === filtro.estado)
    .filter((u) => !filtro.gremio || ficha(u.id)?.gremios?.includes(filtro.gremio))
    .filter((u) => !filtro.zona || llega(ficha(u.id), filtro.zona))
    .filter((u) => !q || `${u.email} ${ficha(u.id)?.name || ''}`.toLowerCase().includes(q))
    .sort((a, b) => (ficha(a.id)?.name || a.email || '').localeCompare(ficha(b.id)?.name || b.email || ''));
  const esAdmin = nube.rol === 'admin';
  const sel = (u, campo, opciones) => (!esAdmin || u.rol === 'admin' ? `<span class="fijo">${opciones[u[campo]] || '—'}</span>` : `<select data-adm="${campo}" data-uid="${u.id}" aria-label="${campo === 'plan' ? 'Plan' : 'Rol'} de ${esc(u.email)}">
      ${Object.entries(opciones).map(([v, t]) => `<option value="${v}" ${u[campo] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`);
  if (!l.length) return '<p class="vacio">Nadie con ese filtro.</p>';
  return `<div class="tabla"><table>
    <thead><tr><th>Socio</th><th>Estado</th><th>Plan</th><th>Rol</th><th></th></tr></thead>
    <tbody>${l.map((u) => {
      const c = ficha(u.id);
      const accion = u.rol === 'admin' ? '' : u.estado === 'activo'
        ? `<button class="textlink" type="button" data-act="adm-rechazar" data-uid="${u.id}" data-d="suspendido" data-nombre="${esc(c?.name || u.email)}">Suspender</button>`
        : ['suspendido', 'rechazado'].includes(u.estado)
          ? `<button class="textlink" type="button" data-act="adm-decidir" data-uid="${u.id}" data-d="activo">Reactivar</button>` : '';
      return `<tr>
        <td><b>${c ? `<a class="textlink" href="#socio-${u.id}">${esc(c.name)}</a>` : '<i>Sin ficha</i>'}</b><small>${esc(u.email)}</small>${c ? `<small>${c.gremios.slice(0, 2).map((g) => esc(gremio(g).name)).join(', ')} · ${esc(c.zona)}</small>` : ''}</td>
        <td data-t="Estado"><span class="est ${esc(u.estado)}">${ESTADOS[u.estado] || esc(u.estado || '—')}</span></td>
        <td data-t="Plan">${u.rol ? sel(u, 'plan', { gratis: 'Gratis', premium: 'Premium', vip: 'VIP', total: 'Empresa' }) : '—'}</td>
        <td data-t="Rol">${u.rol ? u.rol === 'admin' ? '<span class="fijo unico">Administrador</span>' : sel(u, 'rol', u.rol === 'pausado' ? ROLES : { socio: 'Socio', moderador: 'Ayudante' }) : '—'}</td>
        <td class="acc">${accion}</td>
      </tr>`;
    }).join('')}</tbody></table></div>
    <p class="hint roles-n"><b>Administrador</b> solo hay uno: Proyectos y Gestión 360. <b>Socio</b> usa el club. <b>Ayudante</b> también reparte clientes, pero no aprueba nada ni toca planes ni roles.</p>`;
}

function registro() {
  if (nube.rol !== 'admin') return '';
  const l = nube.admin.auditoria;
  const quien = (uid) => (uid === 'sistema' ? 'Sistema' : ficha(uid)?.name || nube.admin.usuarios.find((u) => u.id === uid)?.email || 'Alguien');
  const texto = (a) => ({
    'socio-activo': 'aprobó o reactivó a', 'socio-rechazado': 'rechazó a', 'socio-suspendido': 'suspendió a',
    'cambiar-plan': 'cambió el plan de', 'cambiar-rol': 'cambió el rol de', 'publicar-solicitud': 'preguntó a los socios por un cliente',
    'pedir-plan': 'pidió el plan', 'admin-inicial': 'pasó a ser administrador', 'cuenta-borrada': 'borró la cuenta de', 'peticion-aprobada': 'aprobó lo que mandó', 'trabajo-delegado': 'eligió quién hace un trabajo', 'trabajo-borrado': 'borró un trabajo de', 'conversacion-abierta': 'volvió a abrir una conversación', 'conversacion-cerrada': 'cerró una conversación', 'peticion-rechazada': 'rechazó lo que mandó',
    'repartir-solicitud': 'le dio un cliente a', 'interesa-solicitud': 'se apuntó a un cliente', 'contrato-propuesto': 'mandó un contrato para firmar', 'contrato-cambios': 'pidió un cambio en un contrato', 'contrato-firma-b': 'firmó un contrato', 'contrato-firmado': 'firmó un contrato', 'contrato-terminado': 'dio una obra por terminada',
    'pagina-encendida': 'publicó su página web', 'pagina-apagada': 'apagó su página web',
  }[a.accion] || 'hizo un cambio');
  const objeto = (a) => {
    const d = a.detalle || {};
    if (a.accion === 'admin-inicial') return '';
    if (d.uid) return ` ${esc(quien(d.uid))}${d.plan ? ` → ${planName(d.plan)}` : ''}${d.rol ? ` → ${esc(ROLES[d.rol] || d.rol)}` : ''}`;
    if (a.accion === 'trabajo-delegado') return ` (${esc(quien(d.para))})`;
    if (a.accion === 'repartir-solicitud') return ` ${esc(quien(d.para))}`;
    if (a.accion === 'pedir-plan') return ` ${planName(d.plan)}`;
    return '';
  };
  return `<article class="neo block">${l.length ? `<ul class="registro">${l.map((a) => `<li><b>${esc(a.accion === 'admin-inicial' ? a.detalle?.email || 'Alguien' : quien(a.quien))}</b> ${texto(a)}${objeto(a)}<small>${ago(a.cuando)}</small></li>`).join('')}</ul>` : '<p class="vacio">Aún no hay cambios.</p>'}
  </article>`;
}

/** Socios: planes, roles y acceso de cada persona. */
export function socios() {
  const us = nube.admin.usuarios.filter((u) => u.estado !== 'sin-alta' || u.rol);
  return pagina('Socios', 'Qué plan tiene cada uno, qué puede hacer y si sigue dentro.',
    `${peticiones(us)}
    <article class="neo block">
      <div class="filtrar cuatro" role="search"><input id="adm-q" type="search" data-admfiltro="q" aria-label="Buscar un socio" placeholder="Nombre o correo" value="${esc(filtro.q)}">${elegir('gremio', GREMIOS, 'Todos los oficios')}${elegir('zona', ZONAS, 'Toda Mallorca')}${elegir('estado', Object.entries(ESTADOS).map(([id, name]) => ({ id, name })), 'Cualquier estado')}</div>
      <div id="adm-personas">${personas(us)}</div>
      ${nube.rol === 'admin' ? '' : '<p class="hint">Los planes y los roles los cambia un admin.</p>'}
    </article>`,
    `<a class="btn line" href="#directorio"><span>Ver como lo ven ellos</span><i class="chip">${icon('eye', 15)}</i></a>`);
}

export const cambios = () => pagina('Cambios', 'Quién ha aprobado, cambiado o quitado algo, y cuándo.', registro());

export const rechazarModal = (uid, nombre, d = 'rechazado') => `<form data-form="adm-rechazar" data-uid="${esc(uid)}" data-d="${esc(d)}" class="form ratef" novalidate>
    <h2>${d === 'suspendido' ? 'Suspender' : 'Rechazar'} a ${esc(nombre)}</h2>
    <p class="hint">Le llega un correo con este motivo. Sé claro y respetuoso.</p>
    <div class="f"><label for="rz-motivo">Motivo</label><textarea id="rz-motivo" name="motivo" rows="3" maxlength="300" required></textarea></div>
    <p class="err" id="rz-err" role="alert" hidden></p>
    <button class="btn block" type="submit"><span>${d === 'suspendido' ? 'Suspender' : 'Rechazar'} y avisar</span></button>
  </form>`;

