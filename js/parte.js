// El parte: cómo está el club ahora mismo, en texto, para que el asistente le pueda contestar a Alex.
//
// A la IA no le llega ningún nombre. Cada socio, petición, cliente, duda, trabajo y reunión lleva una marca ([S3], [C1]…);
// aquí, en el navegador de Alex, la marca se cambia por el nombre al enseñar la respuesta, y el nombre por la marca al preguntar.
import { state, company } from './store.js';
import { esc, gremio, ago } from './ui.js';
import { nube } from './nube.js';
import { porDecidir, consejo, sabe, CONSEJO } from './peticiones.js';
import { candidatos, CLASES } from './admin.js';
import { datos, mejoras, cajon, total, SITIO } from './medidas.js';
import { enTexto } from './hecho.js';

/* ---------- las marcas ---------- */
let marcas = {}, de = {}; // id → S3 · S3 → id
export const guardaMarcas = () => marcas;
export function ponMarcas(m) { marcas = m || {}; de = Object.fromEntries(Object.entries(marcas).map(([k, v]) => [v, k])); }
/** Siempre la misma para lo mismo, mientras dure la conversación. */
function marca(letra, id) {
  const k = `${letra}:${id}`;
  if (!marcas[k]) { const v = letra + (Object.values(marcas).filter((x) => x[0] === letra).length + 1); marcas[k] = v; de[v] = k; }
  return `[${marcas[k]}]`;
}
export const idDe = (m) => (de[m] || '').slice(2);

const plano = (t) => String(t || '').replace(/[<>[\]]/g, ' ').replace(/\s+/g, ' ').trim();
const corto = (t, max) => { const x = tapaNombres(plano(t)); return x.length > max ? `${x.slice(0, max - 1).trimEnd()}…` : x; };
const FORMA = /[\s,]+(s\.?\s?l\.?\s?u?\.?|s\.?\s?a\.?|c\.?\s?b\.?)$/i;
/** Cambia por su marca el nombre de cualquier socio que salga en un texto. */
export function tapaNombres(t) {
  let x = t;
  for (const c of [...state.companies].sort((a, b) => b.name.length - a.name.length)) for (const n of new Set([c.name, c.name.replace(FORMA, '')])) {
    if (n.length < 4 || VULGAR.test(n)) continue;
    x = x.replace(new RegExp(`(?<![\\p{L}\\d])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'giu'), marca('S', c.id));
  }
  return x;
}

const VULGAR = /^(reformas?|construcci[oó]n(es)?|obras?|baños?|cocinas?|pinturas?|piscinas?|electricidad|fontaner[ií]a|empresa|servicios?|grupo|mallorca|palma|proyectos?|gesti[oó]n|interiores|instalaciones|integral(es)?|hermanos|multiservicios|carpinter[ií]a|alba[ñn]iler[ií]a|tejados?|jardiner[ií]a|arquitectura|balears?)$/i;
/** Lo que escribe Alex: también vale el nombre a medias («Nivelia»), si solo hay uno que se llame así. */
export function tapaPregunta(t) {
  let x = tapaNombres(plano2(t));
  const palabras = (c) => c.name.split(/[\s,.&-]+/).filter((w) => w.length > 3 && !VULGAR.test(w)).map((w) => w.toLowerCase()), todas = state.companies.map(palabras);
  state.companies.forEach((c, i) => todas[i].forEach((w) => { if (todas.filter((l) => l.includes(w)).length === 1) x = x.replace(new RegExp(`(?<![\\p{L}\\d])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\d])`, 'giu'), marca('S', c.id)); }));
  return x;
}
const plano2 = (t) => String(t || '').replace(/[<>[\]]/g, ' ').trim();

const obra = (s) => `${gremio(s.obra?.gremio).name} en ${s.obra?.zona || 'Mallorca'}`;
/** Qué es cada marca y a dónde lleva. */
function leer(m) {
  const id = idDe(m), z = { S: () => company(id) && [company(id).name, `#socio-${id}`], T: () => { const j = state.jobs.find((x) => x.id === id); return j && [`«${j.title}»`, `#trabajo-${id}`]; },
    C: () => { const s = nube.admin.todas.find((x) => x.id === id); return s && [`el cliente de ${obra(s).replace(/^./, (x) => x.toLowerCase())}`, '#clientes']; },
    P: () => { const p = nube.admin.peticiones.find((x) => x.id === id); return p && [`lo que manda ${p.autorNombre}`, '']; },
    D: () => nube.admin.dudas.some((x) => x.id === id) && ['la duda de la web', ''],
    R: () => { const e = state.events.find((x) => x.id === id); return e && [`«${e.title}»`, '#reuniones']; } }[m[0]];
  return z?.() || ['', ''];
}
/** Cómo se llama un cliente sin decir quién es: «Reforma de baño en Inca». */
export const nombreDe = (id) => { const s = nube.admin.todas.find((x) => x.id === id); return s ? obra(s) : ''; };
const RE = /\[([SPCDTR]\d{1,3})\]/g;
/** Al empezar la frase, en mayúscula. */
const alza = (t, i, x) => (/(^|[.:!?\n]\s*|\d\.\s)$/.test(t.slice(0, i)) ? x.replace(/^[a-záéíóú]/, (y) => y.toUpperCase()) : x);
export const conNombres = (t) => t.replace(RE, (_, m, i) => alza(t, i, leer(m)[0] || 'un socio'));
export function enHtml(t) {
  const x = t.replace(/\s?\[[A-Z]?\d*$/, ''); // la última marca puede estar a medio escribir
  let html = '', i = 0;
  for (const m of x.matchAll(RE)) { const [n, a] = leer(m[1]), v = esc(alza(x, m.index, n || 'un socio')); html += esc(x.slice(i, m.index)) + (a ? `<a href="${esc(a)}">${v}</a>` : `<b>${v}</b>`); i = m.index + m[0].length; }
  return html + esc(x.slice(i));
}
/** Lo que nombra una respuesta y se puede hacer desde ahí mismo. */
export const nombra = (t, letra) => [...new Set([...t.matchAll(RE)].map((m) => m[1]).filter((m) => m[0] === letra))].map(idDe);

/* ---------- el parte ---------- */
const lista = (titulo, l, nada = 'nada') => `${titulo}${l.length ? ` (${l.length})` : ''}:${l.length ? `\n${l.join('\n')}` : ` ${nada}`}`;
const cuando = (f) => (f ? ago(f).toLowerCase() : 'sin fecha');
const fecha = (f) => (f?.toDate?.() || (f ? new Date(f) : null));
const oficios = (c) => c.gremios.map((g) => gremio(g).name.toLowerCase()).slice(0, 4).join(', ') || 'sin oficio';

export function parte() {
  const a = nube.admin, x = datos(7), todo = datos(0), h = todo.hechos;
  const abiertos = a.todas.filter((s) => s.estado !== 'descartada'), sinEmpresa = abiertos.filter((s) => !(s.tomadaPor || []).length), con = abiertos.filter((s) => (s.tomadaPor || []).length);
  const cliente = (s) => { const f = s.filtro, tres = (s.tomadaPor || []).length ? [] : (() => { const c = candidatos(s); return c.l.filter((y) => !c.antes(y) && (c.esOficio(y) || c.quiere(y))).slice(0, 3); })();
    return `${marca('C', s.id)} ${obra(s)}. «${corto(s.obra?.descripcion, 160)}» Presupuesto: ${corto(s.obra?.presupuesto, 40) || 'no lo dice'}. Plazo: ${corto(s.obra?.plazo, 40) || 'no lo dice'}. Llegó ${cuando(s.creada)}. ${f ? `Mi lectura: ${CLASES[f.clase] ? `${CLASES[f.clase]}. ` : ''}${corto(f.motivo, 120)}` : ''}${(s.tomadaPor || []).length ? ` Lo lleva ${s.tomadaPor.map((i) => marca('S', i)).join(', ')}${s.contrato ? `; contrato ${s.contrato.estado}` : '; sin contrato'}` : ` Sin empresa.${tres.length ? ` Quien mejor encaja: ${tres.map((c) => marca('S', c.id)).join(', ')}.` : ' Ningún socio es de ese oficio.'}`}`; };
  const peticion = (p) => { const r = consejo(p); return `${marca('P', p.id)} ${marca('S', p.autor)} quiere ${sabe(p).quiere}${p.vista?.titulo ? `: «${corto(p.vista.titulo, 90)}»` : ''}${p.vista?.puntos?.length ? `. ${corto(p.vista.puntos.join('. '), 200)}` : ''}${p.vista?.texto ? `. Dice: «${corto(p.vista.texto, 160)}»` : ''}. Lo mandó ${cuando(p.creada)}. ${p.pacto?.turno === 'socio' ? 'Espera a que conteste el socio, no Alex.' : r ? `Mi consejo: ${CONSEJO[r.consejo]?.[1] || 'Míralo bien'}. ${corto(r.motivo, 140)}` : ''}`; };
  const socio = ({ u, c }) => { const d = [oficios(c), c.zona, `plan ${c.plan}`, `entró ${cuando(u.alta)}`, (u.veces || 0) > 1 ? `última vez ${cuando(fecha(u.ultima))}` : 'no ha vuelto a entrar', h.escriben.has(c.id) ? '' : 'no ha escrito en la comunidad', c.logo ? '' : 'sin foto ni logo', c.gallery.length ? '' : 'sin fotos de obras', h.trabajan.has(c.id) ? 'ha pasado o pedido trabajo' : '', c.available ? '' : 'dice que no tiene hueco', a.puntos[c.id]?.total ? `${a.puntos[c.id].total} trofeos` : ''].filter(Boolean); return `${marca('S', c.id)} ${d.join('; ')}`; };
  const hoy = new Date(), dia = hoy.toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const sitios = cajon(x.web, 'de'), empresa = (id) => (company(id) ? marca('S', id) : 'el club');
  const medias = x.medias;
  return [
    `HOY: ${hoy.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${hoy.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}. El club se abrió el 24 de diciembre de 2026.`,
    lista('ESPERA LA DECISIÓN DE ALEX', [...porDecidir().slice(0, 12).map(peticion), ...a.usuarios.filter((u) => u.estado === 'pendiente').slice(0, 8).map((u) => `${company(u.id) ? marca('S', u.id) : 'Una empresa'} pide entrar en el club y no lo he visto claro. ${corto(a.revisiones[`alta_${u.id}`]?.motivo, 120)}`)]),
    lista('CLIENTES SIN EMPRESA', sinEmpresa.slice(0, 12).map(cliente), 'ninguno'),
    lista('CLIENTES QUE YA TIENEN EMPRESA', con.slice(0, 8).map(cliente), 'ninguno'),
    lista('DUDAS DE LA WEB SIN CONTESTAR', a.dudas.filter((d) => d.estado === 'nueva').slice(0, 8).map((d) => `${marca('D', d.id)} «${corto(d.duda, 200)}», ${cuando(d.creada)}`), 'ninguna'),
    `SE HAN QUEDADO A MEDIAS EN EL ALTA: ${medias.length ? `${medias.length}. A ${medias.filter((m) => m.ya).length} ya se lo hemos recordado hoy. Se les escribe desde la pantalla altas.` : 'nadie'}`,
    lista('SOCIOS, sin contar a Alex', x.socios.slice(0, 60).map(socio), 'ninguno todavía'),
    lista('TRABAJOS ENTRE SOCIOS', state.jobs.slice(0, 12).map((j) => `${marca('T', j.id)} «${corto(j.title, 90)}» de ${empresa(j.by)}, ${gremio(j.gremio).name} en ${j.zona}, ${j.status}${j.assignedTo ? `, lo hace ${empresa(j.assignedTo)}` : `, lo han pedido ${j.applicants.length}`}`), 'ninguno'),
    lista('REUNIONES QUE VIENEN', state.events.filter((e) => e.para !== 'yo' && e.fecha >= dia && !e.cancelada).slice(0, 6).map((e) => `${marca('R', e.id)} «${corto(e.title, 80)}», ${e.fecha} a las ${e.hora}, en ${corto(e.lugar, 50) || 'línea'}. Van ${e.van.length}`), 'ninguna'),
    lista('LO ÚLTIMO EN LA COMUNIDAD', state.posts.slice(0, 10).map((p) => `${empresa(p.by)} (${cuando(p.date)}): «${corto(p.text, 140)}» ${p.comments.length} respuestas, ${p.likes.length} «buen trabajo»`)),
    `LA WEB EN 7 DÍAS: ${total(x.web, 'visitas')} visitas; ${total(x.web, 'empiezan')} abrieron el alta; han entrado ${x.nuevos(x.desde)} socios; ${x.clientes.length} clientes han pedido obra; ${x.charlas.length} personas han escrito en el chat.${sitios.length ? ` Llegan desde: ${sitios.slice(0, 6).map(([k, v]) => `${SITIO[k] || k} ${v}`).join(', ')}.` : ' Aún no se sabe desde dónde llegan.'}`,
    lista('LO QUE HE HECHO YO SOLO', enTexto(7), 'nada todavía'),
    lista('LO QUE MÁS CONVIENE MEJORAR, de más a menos', mejoras(x).slice(0, 6).map((m) => `${m.dato} ${m.t}. ${m.haz}`), 'no hay datos para decirlo'),
  ].join('\n\n').slice(0, 25500);
}
