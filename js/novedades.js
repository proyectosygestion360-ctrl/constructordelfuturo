// Lo que pasa en la comunidad, para la campana de todos: quién ha publicado o comentado, los trabajos, las reuniones y los vídeos nuevos.
// Cada aviso invita a contestar y abre la publicación con un toque.
import { state, me, save, modo } from './store.js';
import { esc, ago } from './ui.js';
import { nube, acc } from './nube.js';
import { authorAvatar, author } from './views.js';

const FRASE = {
  presentaciones: ['se ha presentado', 'Dale la bienvenida'],
  obras: ['ha subido una obra', 'Dile qué te parece'],
  dudas: ['tiene una duda', 'Échale una mano'],
  agenda: ['ha contado qué días tiene libres', 'Contéstale'],
  compras: ['propone comprar juntos', 'Apúntate'],
  avisos: ['ha publicado un aviso', 'Léelo'],
};
const yo = () => (modo.real ? nube.user?.uid : state.me);
const HACE = 7 * 864e5; // la primera vez, lo de la última semana cuenta como nuevo

const visto = () => {
  const v = modo.real ? nube.perfil?.avisos?.comunidadVista : state.comunidadVista?.[state.me];
  return typeof v === 'string' ? v : new Date(Date.now() - HACE).toISOString();
};

/** Las últimas novedades de los demás, de la más nueva a la más vieja. Los comentarios de una publicación van en un solo aviso. */
export function novedades() {
  if (modo.real && !nube.perfil) return [];
  const u = yo(), v = visto(), l = [];
  for (const p of state.posts) {
    const mia = p.autor ? p.autor === u : p.by === u;
    if (!mia) l.push({ id: p.id, clave: p.id, fecha: p.date, quien: [p.by], que: (FRASE[p.cat] || FRASE.obras)[0], texto: p.text, pide: (FRASE[p.cat] || FRASE.obras)[1], foto: (p.photos || [p.photo])[0] });
    const otros = p.comments.filter((c) => c.by !== u && (mia || c.by !== 'asistente')); // lo del asistente solo avisa a quien preguntó
    if (!otros.length) continue;
    const nuevos = otros.filter((c) => c.date > v), ver = nuevos.length ? nuevos : otros.slice(-1), ult = ver[ver.length - 1];
    const quien = [...new Set(ver.map((c) => c.by).reverse())];
    const estuve = p.comments.some((c) => c.by === u);
    l.push({ id: p.id, clave: `${p.id}/${ult.date}`, fecha: ult.date, quien, texto: ult.text, pide: 'Contesta',
      que: mia ? `${quien.length > 1 ? 'te han' : 'te ha'} contestado` : `${quien.length > 1 ? 'han' : 'ha'} comentado ${quien.length === 1 && quien[0] === p.by ? 'en su publicación' : `en la publicación de ${author(p.by).name}`}${estuve ? ', donde tú también escribiste' : ''}` });
  }
  // Los vídeos nuevos de Alex también se avisan a todos, menos a quien lo ha subido.
  for (const p of nube.pildoras) if (p.estado === 'lista' && p.autor !== u) l.push({ id: p.id, clave: p.id, fecha: p.publicada, quien: ['club'], nombre: 'Alex Castells', act: 'pil-ver', que: 'ha subido un vídeo', texto: p.titulo, pide: 'Míralo', foto: p.portada });
  // Los trabajos que Alex sube para todos, y las reuniones abiertas.
  if (nube.rol !== 'admin') for (const j of state.jobs) if (j.status === 'abierto' && j.by !== u) l.push({ id: j.id, clave: `t-${j.id}`, fecha: j.date, quien: [j.by], act: 'ver-trabajo', que: j.kind === 'personal' ? 'busca gente' : 'pasa un trabajo', texto: j.title, pide: '¿Lo quieres?' });
  for (const e of state.events) if (e.para === 'todos' && e.date && e.by !== u && !e.cancelada && e.fecha >= new Date().toISOString().slice(0, 10)) l.push({ id: e.id, clave: `e-${e.id}`, fecha: e.date, quien: [e.tipo === 'club' ? 'club' : e.by], act: 'ev-ver', que: 'convoca una reunión', texto: e.title, pide: 'Apúntate' });
  return l.sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12).map((x) => ({ ...x, nueva: x.fecha > v }));
}
export const nuevas = () => novedades().filter((x) => x.nueva).length;

/** Al cerrar la campana o al entrar en la comunidad, lo de ahora ya está visto. */
export function vistas() {
  const l = novedades();
  if (!l.some((x) => x.nueva)) return;
  const t = l[0].fecha;
  if (!modo.real) { (state.comunidadVista ||= {})[state.me] = t; save(); return; }
  nube.perfil.avisos = { ...nube.perfil.avisos, comunidadVista: t };
  acc.comunidadVista(t);
}

const nombres = (q) => { const n = q.map((id) => author(id).name); return n.length === 1 ? n[0] : n.length === 2 ? `${n[0]} y ${n[1]}` : `${n[0]} y ${n.length - 1} más`; };
const corto = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);
const quienes = (x) => x.nombre || nombres(x.quien);
export const enUnaLinea = (x) => `${quienes(x)} ${x.que}.`;

export function lista() {
  const l = novedades();
  if (!l.length) return '';
  return `<h2>En la comunidad</h2><ul class="nov">${l.slice(0, 8).map((x) => `<li><button type="button" data-act="${x.act || 'ver-post'}" data-id="${esc(x.id)}" ${x.act ? '' : 'data-escribe'} class="${x.nueva ? 'nueva' : ''}">
      ${authorAvatar(author(x.quien[0]), 'sm')}<span><span><b>${esc(quienes(x))}</b> ${esc(x.que)}</span><q>${esc(corto(x.texto, 80))}</q><small>${ago(x.fecha)} · <em>${x.pide}</em></small></span>
      ${x.foto ? `<img src="${esc(x.foto)}" alt="" loading="lazy">` : ''}</button></li>`).join('')}</ul><a class="nov-t" href="#comunidad">Ver toda la comunidad</a>`;
}

/** Avisa en el momento a quien está dentro. La primera carga no avisa de nada. */
let conocidas = null, callado = 0;
export const callar = () => { callado = Date.now(); };
export function reciente(ruta) {
  if (!me() || (modo.real && !nube.perfil)) { conocidas = null; return ''; }
  const l = novedades(), antes = conocidas;
  conocidas = new Set(l.map((x) => x.clave));
  if (!antes || ruta === 'comunidad' || Date.now() - callado < 2e4) return '';
  const x = l.find((n) => n.nueva && !antes.has(n.clave) && Date.now() - new Date(n.fecha).getTime() < 9e4);
  return x ? enUnaLinea(x) : '';
}
