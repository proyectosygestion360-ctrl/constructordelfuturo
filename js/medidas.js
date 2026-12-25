// Cómo va el club: qué mejorar primero, de dónde llega la gente, qué hacen los socios, qué clientes entran y qué falla. Solo lo ve Alex.
// Lo de la web viene de los totales por día (js/contador.js); lo demás, de lo que ya hay en el club. Cada bloque dice de dónde sale.
import { GREMIOS } from './data.js';
import { state } from './store.js';
import { icon, esc, gremio, ago, avatar } from './ui.js';
import { nube } from './nube.js';
import { deTrabajo } from './contrato.js';
import { vale } from './trato.js';
import { lleva } from './peticiones.js';
import { dudasNuevas } from './secretaria.js';

export const ui = { dias: 7, abierto: '', tab: 'resumen' };
const DIA = 864e5;
const ficha = (id) => state.companies.find((c) => c.id === id);
const mil = (k) => (typeof k === 'number' ? k.toLocaleString('es-ES', { useGrouping: 'always' }) : k);
const n = (k, uno, varios) => `${mil(k)} ${k === 1 ? uno : varios}`;
const eur = (x) => `${Math.round(x).toLocaleString('es-ES', { useGrouping: 'always' })} €`;
const hoyMenos = (d) => new Date(Date.now() - d * DIA).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });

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

const EMPEZO = '2026-12-24'; // el día que se abrió el club y se empezó a contar visitas
const PRONTO = 'Se empieza a contar el 25 de diciembre. En cuanto haya algo, sale aquí solo.'; // lo que antes no se medía
const HACEN = [
  ['foto', 'Tienen su foto o su logo', 'Sin foto', (c) => !!c.logo],
  ['presentado', 'Han escrito en la comunidad', 'Aún no han escrito', (c, x) => x.escriben.has(c.id)],
  ['vuelve', 'Han vuelto a entrar otro rato', 'No han vuelto', (c, x) => x.vuelven.has(c.id)],
  ['reunion', 'Van a alguna reunión', 'No van a ninguna', (c, x) => x.van.has(c.id)],
  ['trabajo', 'Han pasado o pedido un trabajo', 'Aún no', (c, x) => x.trabajan.has(c.id)],
];
const SITIO = { grupo: 'El enlace para tu grupo', whatsapp: 'WhatsApp', google: 'Buscando en Google', instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn', tiktok: 'TikTok', youtube: 'YouTube', ia: 'ChatGPT y otras IA', tarjeta: 'Tarjeta o cartel', correo: 'Un correo', directo: 'Escribiendo la dirección', otra: 'Otras webs' };
const PAGINA = { inicio: 'Portada', planes: 'Planes', alta: 'Formulario de alta', entrar: 'Entrar', razones: '30 razones', decalogo: 'Las 10 normas', constructores: 'Página para constructores', guias: 'Lista de guías', reformas: 'Página para clientes', empresa: 'Webs de los socios', confirmar: 'Terminar el alta', correo: 'Confirmar el correo', 'no-existe': 'Una página que no existe',
  'reformas-integral': 'Reforma integral', 'reformas-banos': 'Reforma de baño', 'reformas-cocinas': 'Reforma de cocina', 'reformas-tejados': 'Tejados y fachadas', 'reformas-piscinas': 'Piscinas', 'reformas-obra-nueva': 'Obra nueva',
  'guia-precio-reforma-mallorca': 'Guía: cuánto cuesta una reforma', 'guia-permiso-obra-mallorca': 'Guía: permisos de obra', 'guia-iva-reforma-vivienda': 'Guía: el IVA', 'guia-elegir-empresa-reformas': 'Guía: elegir empresa', 'guia-conseguir-clientes-construccion': 'Guía: conseguir clientes', 'guia-registro-rea-construccion': 'Guía: el registro REA' };
const DENTRO = { panel: 'Inicio', calendario: 'Agenda', reuniones: 'Reuniones', comunidad: 'Comunidad', ranking: 'Ranking', socios: 'Lista de socios', socio: 'Ficha de un socio', trabajos: 'Trabajos', trabajo: 'Un trabajo', publicar: 'Subir un trabajo', obras: 'Mis obras', contrato: 'Un contrato', clientes: 'Clientes', mensajes: 'Mensajes', chat: 'Una conversación', 'mi-ficha': 'Mi ficha', 'mi-web': 'Mi web', 'mis-datos': 'Mis datos', planes: 'Planes', decalogo: 'Las 10 normas' };
const llama = (m, k) => esc(m[k] || (k === 'otra' ? 'Otras' : k.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())));

const diaDe = (f) => (f ? new Date(f.toDate?.() || f).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' }) : '');
const corto = (dia, o = { day: 'numeric', month: 'short' }) => new Date(`${dia}T12:00:00`).toLocaleDateString('es-ES', o).replace('.', '');
const total = (l, k) => l.reduce((s, m) => s + (m[k] || 0), 0);
/** Suma un cajón de varios días y lo ordena de más a menos. */
const cajon = (l, k) => { const o = {}; l.forEach((m) => Object.entries(m[k] || {}).forEach(([d, v]) => { o[d] = (o[d] || 0) + v; })); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
const solo = (l, k, c) => l.reduce((s, m) => s + (m[k]?.[c] || 0), 0);

/* ---------- piezas ---------- */
const sale = (t) => `<p class="mt-f"><b>De dónde sale:</b> ${t}</p>`;
/** Una lista con su barra. Cada fila: nombre, cuántos y, si hace falta, algo más. */
const lista = (filas, nada) => {
  if (!filas.length) return `<p class="mt-0">${nada}</p>`;
  const max = Math.max(...filas.map((f) => f[1]), 1);
  return `<ul class="mt-l">${filas.map(([t, v, x]) => `<li><span>${t}</span><b>${mil(v)}</b><i style="--v:${v / max}"></i>${x ? `<small>${x}</small>` : ''}</li>`).join('')}</ul>`;
};
/** El camino, de arriba abajo: cuántos llegan a cada paso y cuántos se pierden entre uno y otro. */
const camino = (pasos) => {
  const max = Math.max(...pasos.map((p) => p[1]), 1);
  return `<ol class="mt-c">${pasos.map(([t, v, x], i) => { const antes = pasos[i - 1]?.[1], pierde = i && antes > v ? antes - v : 0;
    return `<li><b>${mil(v)}</b><div><span>${t}</span><i style="--v:${v / max}"></i></div><em>${!i ? '' : pierde ? `${pierde === antes ? 'No pasa ninguno' : `Siguen ${mil(v)} de ${mil(antes)}`}` : v ? 'Siguen todos' : ''}</em>${x ? `<small>${x}</small>` : ''}</li>`; }).join('')}</ol>`;
};
/** Barras por día (o por hora). Al pasar por encima sale el detalle; debajo, la misma información en tabla. */
const barras = (puntos, que, tabla) => {
  const max = Math.max(...puntos.map((p) => p.v), 1), cada = Math.ceil(puntos.length / 8), pocas = puntos.length <= 14;
  return `<div class="mt-b${pocas ? '' : ' muchas'}" role="img" aria-label="${esc(puntos.filter((p) => p.v).map((p) => `${p.largo || p.t}: ${p.v}`).join('. ') || 'Sin datos todavía')}">${puntos.map((p, i) => `<div tabindex="-1">${pocas && p.v ? `<b>${mil(p.v)}</b>` : ''}<i${p.v ? '' : ' class="cero"'} style="--v:${p.v / max}"></i><span>${pocas || i % cada === 0 ? p.t : ''}</span><em>${p.largo || p.t}<br><strong>${mil(p.v)}</strong> ${que}${p.x ? `<br>${p.x}` : ''}</em></div>`).join('')}</div>
    <details class="mt-t"><summary>Verlo en una tabla</summary><table><thead><tr><th>${tabla}</th><th>${que.replace(/^./, (c) => c.toUpperCase())}</th></tr></thead><tbody>${puntos.filter((p) => p.v).map((p) => `<tr><td>${p.largo || p.t}</td><td>${mil(p.v)}</td></tr>`).join('') || '<tr><td>Nada todavía</td><td>0</td></tr>'}</tbody></table></details>`;
};
const bloque = (t, sub, dentroHtml, de, clase = '') => `<article class="mt ${clase}"><header><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</header>${dentroHtml}${de ? sale(de) : ''}</article>`;

/* ---------- los números ---------- */
function datos() {
  const d = ui.dias, desde = d ? [hoyMenos(d - 1), EMPEZO].sort()[1] : EMPEZO, M = nube.admin.metricas;
  const dentroDe = (f, a = desde, b = '9999') => { const x = diaDe(f); return x >= a && x <= b; };
  // Lo mismo, justo antes. Solo se compara si entonces ya se contaba.
  const a1 = d ? hoyMenos(2 * d - 1) : '', a2 = d ? hoyMenos(d) : '', compara = d && a1 >= EMPEZO;
  const web = M.filter((m) => m.dia >= desde), webAntes = compara ? M.filter((m) => m.dia >= a1 && m.dia <= a2) : [];
  const us = nube.admin.usuarios.filter((u) => u.rol !== 'admin'), socios = dentro().map((u) => ({ u, c: ficha(u.id) }));
  const posts = state.posts.filter((p) => p.by !== 'club' && p.autor !== nube.user?.uid), respuestas = state.posts.flatMap((p) => p.comments).filter((c) => c.by !== 'club' && c.by !== 'asistente' && c.by !== nube.user?.uid);
  const pide = nube.admin.peticiones.filter((p) => ['trabajo', 'oferta'].includes(p.tipo));
  const hechos = {
    escriben: new Set([...posts.map((p) => p.autor || p.by), ...respuestas.map((c) => c.by)]),
    vuelven: new Set(us.filter((u) => (u.veces || 0) > 1).map((u) => u.id)),
    van: new Set(state.events.filter((e) => e.para !== 'yo').flatMap((e) => [...e.van, e.by])),
    trabajan: new Set([...pide.map((p) => p.autor), ...state.jobs.flatMap((j) => [j.by, j.assignedTo, ...j.applicants.map((x) => x.by)])]),
  };
  const nuevos = (a, b) => socios.filter(({ u }) => u.alta && dentroDe(u.alta, a, b)).length, entran = (a, b) => socios.filter(({ u }) => dentroDe(u.ultima, a, b)).length;
  const clientes = nube.admin.todas.filter((s) => dentroDe(s.creada)), charlas = nube.admin.charlas.filter((c) => dentroDe(c.creada));
  return { desde, compara, web, webAntes, us, socios, posts, respuestas, pide, hechos, dentroDe, nuevos, entran, clientes, charlas, a1, a2, medias: aMedias(),
    fino: web.filter((m) => m.paginas) }; // los días en que ya se contaba página a página
}

/** Lo que más conviene arreglar, con los datos que hay. Cada consejo dice en qué número se apoya y a dónde ir. */
function mejoras(x) {
  const l = [], S = x.socios.length, hacen = (id) => x.socios.filter(({ c }) => HACEN.find((h) => h[0] === id)[3](c, x.hechos)).length;
  const di = (peso, dato, t, haz, ir, boton) => l.push({ peso, dato, t, haz, ir, boton });
  const dudas = dudasNuevas().length, sinDar = x.clientes.filter((s) => s.estado === 'nueva').length;
  if (sinDar) di(100, sinDar, sinDar === 1 ? 'cliente espera respuesta' : 'clientes esperan respuesta', 'Cada día que pasa, busca a otro. Dale una empresa hoy.', '#clientes', 'Ver clientes');
  if (dudas) di(95, dudas, dudas === 1 ? 'pregunta sin contestar' : 'preguntas sin contestar', 'Alguien ha escrito desde la web y la IA no sabía la respuesta.', '#asistente', 'Contestar');
  if (x.medias.length) di(90, x.medias.length, x.medias.length === 1 ? 'persona se ha quedado a medias en el alta' : 'personas se han quedado a medias en el alta', 'Un recordatorio puede bastar: el alta ya la habían empezado.', '#altas', 'Recordárselo');
  if (S > 1) {
    const t = hacen('trabajo'), r = hacen('reunion'), f = hacen('foto'), e = hacen('presentado'), v = hacen('vuelve');
    if (t < S / 3) di(80, `${t} de ${S}`, t === 1 ? 'socio ha pasado o pedido una obra' : 'socios han pasado o pedido una obra', 'Es para lo que existe el club. Llama a uno y ayúdale a subir la primera: los demás lo verán.', '#socios', 'Ver socios');
    if (r < S / 3) di(70, `${r} de ${S}`, r === 1 ? 'socio va a una reunión' : 'socios van a una reunión', 'Convoca una y avisa en el grupo. Quien se conoce en persona se pasa obras.', '#reuniones', 'Convocar');
    if (v < S * 0.7) di(65, `${S - v} de ${S}`, S - v === 1 ? 'socio no ha vuelto a entrar' : 'socios no han vuelto a entrar', 'Escríbeles y pregúntales qué buscaban y no encontraron.', '', '');
    if (e < S * 0.7) di(60, `${S - e} de ${S}`, S - e === 1 ? 'socio aún no ha escrito' : 'socios aún no han escrito', 'Salúdalos por su nombre en la comunidad y pídeles que se presenten.', '#comunidad', 'Ir a la comunidad');
    if (f < S * 0.7) di(50, `${S - f} de ${S}`, S - f === 1 ? 'socio no tiene foto ni logo' : 'socios no tienen foto ni logo', 'Una ficha sin cara da menos confianza. Pídesela por WhatsApp.', '', '');
  }
  const vis = total(x.web, 'visitas'), abre = total(x.web, 'empiezan');
  if (vis >= 30 && abre / vis < 0.1) di(75, `${mil(abre)} de ${mil(vis)}`, 'visitas abren el alta', 'La portada no convence, o el botón no se ve. Es lo primero que hay que cambiar en la web.', '', '');
  const vf = total(x.fino, 'visitas'), qf = total(x.fino, 'quedan');
  if (vf >= 30 && qf / vf < 0.35) di(68, `${mil(qf)} de ${mil(vf)}`, 'visitas se quedan más de medio minuto', 'La mayoría se va enseguida: lo primero que ven no les habla a ellos.', '', '');
  const carga = Object.fromEntries(cajon(x.web, 'carga')), nc = Object.values(carga).reduce((s, v) => s + v, 0);
  if (nc >= 20 && (carga.lenta || 0) / nc > 0.2) di(66, `${carga.lenta} de ${nc}`, 'veces la web ha tardado en verse', 'Más de cuatro segundos. Mucha gente se va antes.', '', '');
  const fallos = cajon(x.web, 'fallos').reduce((s, [, v]) => s + v, 0);
  if (fallos) di(85, fallos, fallos === 1 ? 'fallo técnico' : 'fallos técnicos', 'A alguien se le ha roto algo. Está apuntado dónde.', '@falla', 'Ver dónde');
  return l.sort((a, b) => b.peso - a.peso);
}

/* ---------- las pestañas ---------- */
const TABS = [['resumen', 'Resumen'], ['llegan', 'De dónde llegan'], ['dentro', 'Qué hacen los socios'], ['obras', 'Clientes y obras'], ['falla', 'Qué falla']];
const PASADO = { 1: 'ayer', 7: 'los 7 días antes', 30: 'los 30 días antes' };

const boton = (m) => (!m.ir ? '' : m.ir[0] === '@' ? `<button class="btn sm" type="button" data-act="md-tab" data-tab="${m.ir.slice(1)}"><span>${m.boton}</span></button>` : `<a class="btn sm" href="${m.ir}"><span>${m.boton}</span></a>`);
function resumen(x) {
  const cifra = (v, antes, t, de) => { const dif = v - antes; return `<li><b>${mil(v)}</b><span>${t}</span>${x.compara ? `<em class="${dif > 0 ? 'sube' : dif < 0 ? 'baja' : ''}">${dif ? `${icon('arrow', 14)}${mil(Math.abs(dif))} ${dif > 0 ? 'más' : 'menos'} que ${PASADO[ui.dias]}` : `Igual que ${PASADO[ui.dias]}`}</em>` : ''}<small>${de}</small></li>`; };
  const l = mejoras(x), tres = l.slice(0, 3);
  const cuando = (f) => x.compara && x.dentroDe(f, x.a1, x.a2);
  const n0 = ui.dias || 60, lista0 = Array.from({ length: n0 }, (_, i) => hoyMenos(n0 - 1 - i)), primero = lista0.findIndex((d) => d >= EMPEZO), rango = ui.dias === 7 ? lista0 : lista0.slice(Math.max(0, Math.min(primero, n0 - 7)));
  const puntos = ui.dias === 1 ? horas(x) : rango.map((d) => { const m = nube.admin.metricas.find((y) => y.dia === d) || {}, s = x.socios.filter(({ u }) => u.alta && diaDe(u.alta) === d).length; return { t: corto(d, rango.length <= 7 ? { weekday: 'short', day: 'numeric' } : { day: 'numeric', month: 'short' }), largo: corto(d, { weekday: 'long', day: 'numeric', month: 'long' }), v: m.visitas || 0, x: d < EMPEZO ? 'El club aún no había abierto' : `${n(m.empiezan || 0, 'abre', 'abren')} el alta · ${n(s, 'socio nuevo', 'socios nuevos')}` }; });
  const cuentas = x.us.filter((u) => x.dentroDe(u.creado)), chat = x.medias.filter((m) => m.tipo === 'chat' && x.dentroDe(m.cuando)).length;
  const correo = cuentas.filter((u) => u.correoOk || u.alta || u.rol).length, son = x.socios.filter(({ u }) => x.dentroDe(u.creado || u.alta));
  const hacenAlgo = son.filter(({ c }) => x.hechos.escriben.has(c.id) || x.hechos.trabajan.has(c.id)).length;
  return `<section class="mt oscura" aria-label="Qué mejorar primero"><header><h2>Qué mejorar primero</h2><p>${tres.length ? 'Sale solo de los datos y cambia cuando lo arreglas.' : 'Ahora mismo no hay nada urgente. En cuanto los datos digan algo, sale aquí.'}</p></header>
      ${tres.length ? `<ol>${tres.map((m) => `<li><b>${mil(m.dato)}</b><div><h3>${m.t}</h3><p>${m.haz}</p></div>${boton(m)}</li>`).join('')}</ol>${l.length > 3 ? `<details><summary>Ver ${n(l.length - 3, 'cosa más', 'cosas más')}</summary><ol>${l.slice(3).map((m) => `<li><b>${mil(m.dato)}</b><div><h3>${m.t}</h3><p>${m.haz}</p></div>${boton(m)}</li>`).join('')}</ol></details>` : ''}` : ''}</section>
    <ul class="mt-n">
      ${cifra(total(x.web, 'visitas'), total(x.webAntes, 'visitas'), 'visitas a la web', 'Gente que llega de fuera')}
      ${cifra(x.nuevos(), x.compara ? x.nuevos(x.a1, x.a2) : 0, 'socios nuevos', `Sois ${x.socios.length} en total`)}
      ${cifra(x.posts.filter((p) => x.dentroDe(p.date)).length + x.respuestas.filter((c) => x.dentroDe(c.date)).length, x.posts.filter((p) => cuando(p.date)).length + x.respuestas.filter((c) => cuando(c.date)).length, 'mensajes en la comunidad', 'Publicaciones y respuestas de socios')}
      ${cifra(x.clientes.length, nube.admin.todas.filter((s) => cuando(s.creada)).length, 'clientes piden obra', 'Desde la web y el chat')}
    </ul>
    ${bloque(ui.dias === 1 ? 'Visitas de hoy, por horas' : 'Visitas por día', 'Toca una barra y ves el detalle.', barras(puntos, 'visitas', ui.dias === 1 ? 'Hora' : 'Día'), 'el contador de la web suma uno cada vez que alguien llega de fuera. Si la misma persona entra dos veces, cuenta dos.')}
    ${bloque('El camino hasta ser socio', 'Donde la barra se acorta de golpe, ahí se pierde la gente.', camino([
    ['Llegan a la web', total(x.web, 'visitas')], ['Abren el alta', total(x.web, 'empiezan')], ['Crean la cuenta', cuentas.length + chat], ['Confirman su correo', correo], ['Entran en el club', son.length], ['Escriben o mueven una obra', hacenAlgo]]),
  'las dos primeras líneas, del contador de la web; las demás, de las cuentas del club.')}`;
}
const horas = (x) => { const h = Object.fromEntries(cajon(x.web, 'horas')); return Array.from({ length: 24 }, (_, i) => ({ t: `${i} h`, largo: `De ${i} a ${i + 1} h`, v: h[String(i).padStart(2, '0')] || 0 })); };

const ENLACES = [['instagram', 'Instagram'], ['whatsapp', 'WhatsApp'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['tarjeta', 'Tarjeta o cartel']];
function llegan(x) {
  const de = cajon(x.web, 'de'), abre = Object.fromEntries(cajon(x.web, 'deAlta')), queda = Object.fromEntries(cajon(x.web, 'deQueda')), socios = {};
  x.socios.filter(({ u }) => x.dentroDe(u.alta)).forEach(({ u }) => { const s = u.origen || 'directo'; socios[s] = (socios[s] || 0) + 1; });
  const sitios = [...new Set([...de.map(([d]) => d), ...Object.keys(abre), ...Object.keys(socios)])], v = Object.fromEntries(de);
  const ap = cajon(x.web, 'aparatos'), camp = cajon(x.web, 'campanas');
  return `${bloque('De dónde llega la gente', 'Mira la última columna: el sitio bueno no es el que más visitas trae, sino el que trae socios.', sitios.length ? `<div class="mt-x"><table><thead><tr><th>Sitio</th><th>Visitas</th><th>Se quedan</th><th>Abren el alta</th><th>Socios</th></tr></thead><tbody>${sitios.map((s) => `<tr><td>${llama(SITIO, s)}</td><td>${mil(v[s] || 0)}</td><td>${x.fino.length ? mil(queda[s] || 0) : '–'}</td><td>${mil(abre[s] || 0)}</td><td><b${socios[s] ? '' : ' class="cero"'}>${socios[s] || 0}</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="mt-0">Todavía no ha entrado nadie en estos días.</p>',
    'del enlace desde el que entran. «Se quedan» es que han mirado la web más de medio minuto. «Escribiendo la dirección» junta a quien la teclea y a quien abre un enlace que no dice de dónde viene.')}
    ${bloque('Un enlace para cada sitio', 'Pon en cada sitio el suyo y sabrás cuál te trae socios.', `<div class="mt-e">${ENLACES.map(([k, t]) => `<button type="button" data-act="md-enlace" data-de="${k}"><span>${t}</span>${icon('copy', 17)}</button>`).join('')}</div>`, '')}
    ${x.fino.length ? `<div class="mt-2">
      ${bloque('Por qué página entran', '', lista(cajon(x.web, 'entra').slice(0, 5).map(([k, c]) => [llama(PAGINA, k), c]), PRONTO), 'la primera página que ve cada visita.')}
      ${bloque('Qué páginas miran más', '', lista(cajon(x.web, 'paginas').slice(0, 5).map(([k, c]) => [llama(PAGINA, k), c]), PRONTO), 'cada vez que se abre una página, sin contar a los socios.')}
      ${bloque('Con qué aparato', '', lista(ap.map(([k, c]) => [{ movil: 'Móvil', ordenador: 'Ordenador', tableta: 'Tableta' }[k] || 'Otro', c]), PRONTO), 'el tamaño y el tipo de pantalla.')}
      ${bloque('Hasta dónde llegan en el alta', '', lista([['Abren el formulario', solo(x.fino, 'paginas', 'alta')], ['Empiezan a escribir', solo(x.web, 'pasos', 'escribe')], ['Llegan a confirmar el correo', solo(x.web, 'pasos', 'correo')], ['Llegan a la ficha y la firma', solo(x.web, 'pasos', 'ficha')]].filter(([, c], i, a) => a.some((y) => y[1])), PRONTO), 'cada paso que se abre en el formulario de alta.')}
    </div>
    ${bloque('A qué hora entran', 'La mejor hora para publicar es un poco antes de la barra más alta.', barras(horas(x), 'visitas', 'Hora'), 'la hora de cada visita, en hora de Mallorca.')}` : bloque('Muy pronto, aquí', 'Por qué página entran, qué miran más, si usan móvil u ordenador, hasta dónde llegan en el alta y a qué hora entran.', `<p class="mt-0">${PRONTO}</p>`, '')}
    ${camp.length ? bloque('Anuncios', '', lista(camp.map(([k, c]) => [llama({}, k), c]), ''), 'el nombre de campaña que lleva el enlace de cada anuncio.') : ''}`;
}

function haciendo(x) {
  const S = x.socios.length;
  if (!S) return bloque('Aún no hay socios', 'En cuanto entre el primero, verás si pone su foto, si se presenta y si vuelve.', '', '');
  const filas = HACEN.map(([id, t, no, f]) => { const faltan = x.socios.filter(({ c }) => !f(c, x.hechos)).map(({ c }) => c); return { id, t, no, si: S - faltan.length, faltan }; });
  const min = total(x.web, 'minutos'), dias = total(x.web.filter((m) => m.minutos), 'activos'), fuera = x.socios.filter(({ u }) => !u.ultima || Date.now() - new Date(u.ultima.toDate?.() || u.ultima).getTime() > 7 * DIA);
  const c = (v, t, de) => `<li><b>${v}</b><span>${t}</span><small>${de}</small></li>`;
  return `<ul class="mt-n">
      ${c(`${x.entran()}<i> de ${S}</i>`, 'socios han entrado', ui.dias === 1 ? 'Hoy' : 'En estos días')}
      ${c(dias ? `${Math.max(1, Math.round(min / dias))}<i> min</i>` : '–', 'cada vez que entran', dias ? 'De media, por socio y día' : 'Aún sin datos: se cuenta desde el 25 de diciembre')}
      ${c(x.posts.filter((p) => x.dentroDe(p.date)).length, 'publicaciones', `y ${n(x.respuestas.filter((r) => x.dentroDe(r.date)).length, 'respuesta', 'respuestas')} entre socios`)}
      ${c(fuera.length, fuera.length === 1 ? 'lleva una semana sin entrar' : 'llevan una semana sin entrar', fuera.length ? fuera.slice(0, 3).map(({ c: s }) => esc(s.name)).join(', ') : 'Todos han pasado por aquí')}
    </ul>
    ${bloque('Qué han hecho ya', `De tus ${S} socios. Toca una línea y ves quién falta.`, `<ul class="md-l">${filas.map((h) => `<li class="${ui.abierto === h.id ? 'on' : ''}"><button type="button" data-act="md-ver" data-ver="${h.id}" aria-expanded="${ui.abierto === h.id}">
          <b>${h.si}<small> de ${S}</small></b><span>${h.t}<i style="--v:${h.si / S}"></i></span>${icon('arrow', 17)}</button>
          ${ui.abierto === h.id ? `<div class="md-f">${h.faltan.length ? `<p>${h.no}:</p>${h.faltan.map((s) => `<a href="#socio-${esc(s.id)}">${avatar(s, 'xs')}${esc(s.name)}</a>`).join('')}` : '<p>Lo han hecho todos.</p>'}</div>` : ''}</li>`).join('')}</ul>`, 'de las fichas, la comunidad, las reuniones y los trabajos. Cuenta desde el primer día.')}
    ${bloque('Qué apartados usan', 'Lo que está abajo del todo, o no se entiende o no hace falta.', lista(cajon(x.web, 'dentro').slice(0, 14).map(([k, v]) => [llama(DENTRO, k), v]), PRONTO), 'cada vez que un socio abre un apartado. Se suma el total, no quién ha sido. Lo que abres tú no cuenta.')}`;
}

function obras(x) {
  const S = x.socios.map(({ c }) => c), j = state.jobs, dados = j.filter((t) => t.status !== 'abierto'), firmados = dados.filter((t) => ['firmado', 'terminado'].includes(deTrabajo(t.id)?.estado));
  const conPrecio = dados.filter((t) => t.club > 0 && vale(t.budget)), club = conPrecio.reduce((s, t) => s + vale(t.budget) * t.club / 100, 0), sinPrecio = dados.filter((t) => t.club > 0 && !vale(t.budget)).length;
  const porDar = x.pide.filter((p) => ['pendiente', 'haciendo'].includes(p.estado)).length, abiertos = j.filter((t) => t.status === 'abierto'), solos = abiertos.filter((t) => !t.applicants.length).length;
  const pedidos = (id) => abiertos.filter((t) => t.gremio === id).length + x.pide.filter((p) => p.tipo === 'trabajo' && p.estado === 'pendiente' && p.datos?.gremio === id).length + nube.admin.solicitudes.filter((s) => s.obra?.gremio === id).length;
  const tabla = GREMIOS.map((g) => ({ g, hay: S.filter((c) => c.gremios.includes(g.id)).length, hueco: S.filter((c) => c.gremios.includes(g.id) && c.available).length, pide: pedidos(g.id) }));
  const falta = tabla.filter((o) => o.pide > o.hueco), vacios = tabla.filter((o) => !o.hay && !o.pide), hay = tabla.filter((o) => o.hay).sort((a, b) => b.hay - a.hay);
  const vieron = cajon(x.web, 'paginas').filter(([k]) => k.startsWith('reformas')).reduce((s, [, v]) => s + v, 0), abren = solo(x.web, 'obra', 'abre'), datosPuestos = solo(x.web, 'obra', 'datos');
  const dadas = x.clientes.filter((s) => s.tomadaPor?.length), fuente = (s) => (s.porChat ? 'El chat de la web' : s.directa ? 'La web de un socio' : s.origen?.fuente ? llama(SITIO, String(s.origen.fuente).toLowerCase()) : 'El formulario'), por = {};
  x.clientes.forEach((s) => { const f = fuente(s); por[f] = (por[f] || 0) + 1; });
  const paso = (k, t, p, a) => `<li>${a ? `<a href="#${a}">` : ''}<b>${k}</b><span>${t}</span><small>${p}</small>${a ? '</a>' : ''}</li>`;
  return `${bloque('El camino de un cliente', 'De quien busca una reforma a quien ya tiene empresa.', camino([...(vieron ? [['Abren una página para clientes', vieron]] : []), ...(abren ? [['Abren el formulario', abren]] : []), ['Envían su obra', x.clientes.length, datosPuestos > x.clientes.length ? `${datosPuestos} llegaron a la pantalla de poner sus datos` : ''], ['Ya tienen empresa', dadas.length]]), 'las primeras líneas, del contador de la web; las demás, de las obras que llegan al club.')}
    <div class="mt-2">
      ${bloque('Por dónde piden obra', '', lista(Object.entries(por).sort((a, b) => b[1] - a[1]), 'Ningún cliente en estos días.'), 'cada obra guarda desde dónde se envió.')}
      ${bloque('En qué acaban las charlas con la IA', '', lista([['Dejan su obra', 'obra'], ['Piden el alta', 'alta'], ['Dejan una pregunta', 'duda'], ['Solo miran', '']].map(([t, r]) => [t, x.charlas.filter((c) => (c.resultado || '') === r).length]).filter(([, v]) => v), 'Nadie ha hablado con la IA en estos días.'), 'las últimas 100 charlas. Se borran solas a los 30 días.')}
    </div>
    ${bloque('Trabajos entre socios', 'Cómo están ahora mismo.', `<ul class="mt-n junto">
      ${paso(porDar, porDar === 1 ? 'espera que decidas' : 'esperan que decidas', porDar ? 'Elige quién los hace' : 'No tienes que hacer nada', porDar ? 'asistente' : '')}
      ${paso(abiertos.length, abiertos.length === 1 ? 'está en la comunidad' : 'están en la comunidad', solos ? `${n(solos, 'sigue', 'siguen')} sin nadie que lo quiera` : abiertos.length ? 'Todos tienen interesados' : 'Ninguno ahora mismo', abiertos.length ? 'trabajos' : '')}
      ${paso(dados.length, dados.length === 1 ? 'ya tiene quien lo haga' : 'ya tienen quien los haga', dados.length ? n(firmados.length, 'con contrato firmado', 'con contrato firmado') : 'Cuando des el primero, sale aquí', dados.length ? 'obras' : '')}
      ${paso(eur(club), 'para el club', conPrecio.length || sinPrecio ? `Si se cobran los que has dado, sin IVA${sinPrecio ? `. ${n(sinPrecio, 'no tiene', 'no tienen')} precio claro` : ''}` : 'Sale de los trabajos que des con porcentaje', '')}</ul>`, 'los trabajos que suben los socios y sus contratos.')}
    ${bloque('Oficios', falta.length ? 'Te piden esto y no tienes bastante gente con hueco. Invita a alguien del oficio.' : hay.length ? 'De momento tienes gente para todo lo que te piden.' : '', `${falta.length ? `<ul class="md-o corto">${falta.map((o) => `<li>${icon(o.g.icon, 19)}<b>${esc(o.g.name)}</b><small>${n(o.pide, 'trabajo', 'trabajos')} y ${o.hueco ? n(o.hueco, 'socio con hueco', 'socios con hueco') : 'nadie con hueco'}</small></li>`).join('')}</ul>` : ''}
      ${hay.length ? `<ul class="md-o">${hay.map((o) => `<li>${icon(o.g.icon, 19)}<b>${esc(o.g.name)}</b><small>${n(o.hay, 'socio', 'socios')}</small></li>`).join('')}</ul>` : ''}
      ${vacios.length ? `<p class="mt-0">Aún no tienes a nadie de: ${vacios.map((o) => esc(o.g.name.toLowerCase())).join(', ')}.</p>` : ''}`, 'los oficios que cada socio pone en su ficha.')}`;
}

function falla(x) {
  const fallos = cajon(x.web, 'fallos'), carga = Object.fromEntries(cajon(x.web, 'carga')), nc = Object.values(carga).reduce((s, v) => s + v, 0), dudas = dudasNuevas().length, rotos = solo(x.web, 'paginas', 'no-existe');
  const c = nube.admin.correos, hoyU = new Date().toISOString().slice(0, 10), mandados = c?.dia === hoyU ? c.usados || 0 : 0;
  const cosa = (v, t, p, a) => `<li>${a ? `<a href="#${a}">` : ''}<b>${v}</b><span>${t}</span><small>${p}</small>${a ? '</a>' : ''}</li>`;
  return `<ul class="mt-n">
      ${cosa(fallos.reduce((s, [, v]) => s + v, 0), 'fallos técnicos', fallos.length ? 'Abajo está dónde' : 'Nada roto en estos días')}
      ${cosa(nc ? `${mil(carga.lenta || 0)}<i> de ${mil(nc)}</i>` : '–', 'veces la web va lenta', nc ? 'Tarda más de 4 segundos' : 'Aún sin datos: se cuenta desde el 25 de diciembre')}
      ${cosa(rotos, rotos === 1 ? 'enlace roto abierto' : 'enlaces rotos abiertos', 'Alguien llega a una página que no existe')}
      ${cosa(dudas, dudas === 1 ? 'pregunta sin contestar' : 'preguntas sin contestar', dudas ? 'La IA no sabía la respuesta' : 'Todo contestado', dudas ? 'asistente' : '')}
    </ul>
    ${bloque('Dónde se ha roto algo', fallos.length ? 'Haz una foto de esta lista y pásala a quien lleva la web: con eso se arregla.' : '', lista(fallos.slice(0, 12).map(([k, v]) => { const [p, d] = k.split('|'); return [llama({ ...PAGINA, ...DENTRO }, p), v, d ? `Pieza ${esc(d)}` : '']; }), 'Nada. Si a alguien se le rompe algo, sale aquí solo, sin que tenga que avisarte.'), 'el navegador de cada persona avisa solo cuando algo se rompe. Dice dónde, nunca lo que estaba escribiendo.')}
    ${mediasHtml()}
    ${c?.tope ? bloque('Correos de hoy', `Han salido <b>${mandados} de los ${c.tope}</b> que caben al día. ${c.esperan > 0 ? `Hay ${c.esperan} esperando su turno: salen solos.` : 'No hay ninguno esperando.'}`, '', 'el servicio que manda los correos. Los de entrar en el club pasan siempre primero.') : ''}`;
}

export function medidas() {
  const x = datos(), pinta = { resumen, llegan, dentro: haciendo, obras, falla }[ui.tab] || resumen;
  return `<section class="page gestion medidas"><div class="wrap">
    <header class="page-h"><div><h1>Cómo va el club</h1><p class="sub">Qué funciona, qué no y qué arreglar primero.</p></div>
      <div class="mt-p" role="group" aria-label="Desde cuándo">${[[1, 'Hoy'], [7, '7 días'], [30, '30 días'], [0, 'Todo']].map(([d, t]) => `<button type="button" data-act="md-dias" data-dias="${d}" aria-pressed="${ui.dias === d}">${t}</button>`).join('')}</div></header>
    <nav class="mt-g" aria-label="Apartados">${TABS.map(([k, t]) => `<button type="button" data-act="md-tab" data-tab="${k}" aria-pressed="${ui.tab === k}">${t}</button>`).join('')}</nav>
    <div class="mt-w">${pinta(x)}</div>
    <p class="mt-f fin">Las visitas se cuentan desde el 24 de diciembre de 2026, y el resto de la web desde el 25. Sin cookies y sin saber quién es cada visita. Lo que haces tú dentro de la plataforma no cuenta.</p>
  </div></section>`;
}
