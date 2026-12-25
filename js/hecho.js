// Lo que ha hecho el asistente él solo, día a día. Sale de lo que ya hay apuntado en el club: no se guarda nada aparte.
import { state, company } from './store.js';
import { icon, esc } from './ui.js';
import { nube } from './nube.js';

const DIA = 864e5;
const ms = (f) => (f?.toMillis?.() ?? new Date(f || 0).getTime()) || 0;
const enDia = (f) => new Date(f).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const nombreDia = (d) => (d === enDia(Date.now()) ? 'Hoy' : d === enDia(Date.now() - DIA) ? 'Ayer' : new Date(`${d}T12:00:00`).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (x) => x.toUpperCase()));
const hora = (t) => new Date(t).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' });
const n = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
const CARTA = { presentate: 'preséntate', fotos: 'pon fotos', trabajo: 'pasa un trabajo', 'que-tal': '¿cómo te va?' };

/** Cada cosa suelta: qué clase de cosa es, cuándo y con quién. Lo que decidió una persona no entra. */
export function sueltas(dias = 14) {
  const a = nube.admin, l = [], desde = Date.now() - dias * DIA;
  const pon = (que, cuando, quien = '', mas = '') => { const t = ms(cuando); if (t > desde) l.push({ que, t, quien, mas }); };
  a.usuarios.forEach((u) => {
    if (u.estado === 'activo' && u.rol !== 'admin' && u.alta && !a.revisiones[`alta_${u.id}`]) pon('alta', u.alta, u.id);
    Object.entries(u.cartas || {}).forEach(([k, f]) => { if (f?.toMillis && CARTA[k]) pon('carta', f, u.id, k); });
    if (u.recordado) pon('recordado', u.recordado);
  });
  a.altas.forEach((x) => { if (x.recordado) pon('recordado', x.recordado); });
  a.peticiones.forEach((p) => { if (p.estado === 'aprobada' && p.por === 'asistente') pon(p.tipo, p.decidida, p.autor); });
  Object.entries(a.revisiones).forEach(([id, r]) => { if (r.consejo && r.consejo !== 'aprobar') pon('duda', r.cuando, r.autor, id); });
  state.posts.forEach((p) => p.comments.forEach((c) => { if (c.by === 'asistente') pon('foro', c.date, p.by); }));
  a.charlas.forEach((c) => pon('charla', c.creada, '', c.resultado || ''));
  a.todas.forEach((s) => { if (s.filtro?.cuando) pon('filtro', s.filtro.cuando, '', s.filtro.clase); });
  return l.sort((x, y) => y.t - x.t);
}

/** Los nombres, con su enlace: «Reformas Pérez, Tubex y 2 más». Quien ya no está no se nombra. */
function nombres(l) {
  const ids = [...new Set(l.map((x) => x.quien))].filter((id) => company(id)), ver = ids.slice(0, ids.length === 4 ? 4 : 3), mas = ids.length - ver.length;
  const t = ver.map((id) => `<a href="#socio-${esc(id)}">${esc(company(id).name)}</a>`);
  if (!t.length) return n(new Set(l.map((x) => x.quien)).size, 'socio', 'socios');
  return mas ? `${t.join(', ')} y ${mas} más` : t.length > 1 ? `${t.slice(0, -1).join(', ')} y ${t.at(-1)}` : t[0];
}
const cuenta = (l, k) => l.filter((x) => x.mas === k).length;
const junta = (l) => l.filter(Boolean).join(' · ');
/** Cómo se cuenta cada cosa: icono, frase y, si aporta, una línea más. */
const CUENTA = {
  alta: ['users', (l) => `He dado de alta a ${nombres(l)}`],
  charla: ['chat', (l) => `He atendido a ${n(l.length, 'persona', 'personas')} en tu web`, (l) => junta([cuenta(l, 'obra') && `${n(cuenta(l, 'obra'), 'pidió', 'pidieron')} presupuesto`, cuenta(l, 'alta') && `${n(cuenta(l, 'alta'), 'pidió', 'pidieron')} entrar en el club`, cuenta(l, 'duda') && `${n(cuenta(l, 'duda'), 'dejó', 'dejaron')} una pregunta para ti`]) || 'Solo preguntaban'],
  filtro: ['briefcase', (l) => `He leído ${n(l.length, 'cliente nuevo', 'clientes nuevos')}`, (l) => junta([cuenta(l, 'listo') && `${n(cuenta(l, 'listo'), 'listo', 'listos')} para llamar`, cuenta(l, 'falta') && `a ${cuenta(l, 'falta')} le${cuenta(l, 'falta') === 1 ? '' : 's'} falta un dato`, cuenta(l, 'mira') && `${cuenta(l, 'mira')} solo mira${cuenta(l, 'mira') === 1 ? '' : 'n'}`]).replace(/^./, (x) => x.toUpperCase())],
  publicacion: ['check', (l) => `He leído y publicado ${l.length === 1 ? 'lo que escribió' : 'lo que escribieron'} ${nombres(l)}`, (l) => (l.length > 1 ? `${l.length} publicaciones en la comunidad` : 'En la comunidad')],
  comentario: ['check', (l) => `He dejado pasar ${n(l.length, 'comentario', 'comentarios')} de ${nombres(l)}`],
  ficha: ['image', (l) => `He revisado la ficha y las fotos de ${nombres(l)}`, () => 'Todo bien: ya se ven'],
  valoracion: ['star', (l) => `He publicado ${n(l.length, 'valoración', 'valoraciones')} de ${nombres(l)}`],
  web: ['web', (l) => `He revisado la página web de ${nombres(l)}`, () => 'Ya está publicada'],
  foro: ['chat', (l) => `He contestado en la comunidad a ${nombres(l)}`, () => 'Sale con mi nombre y la marca IA'],
  carta: ['mail', (l) => `He mandado ${l.length === 1 ? 'una carta tuya' : `${l.length} cartas tuyas`} a ${nombres(l)}`, (l) => [...new Set(l.map((x) => `«${CARTA[x.mas]}»`))].join(' · ')],
  recordado: ['clock', (l) => `He mandado el recordatorio a ${n(l.length, 'persona', 'personas')} para que terminen el alta`.replace(/(1 persona para que) terminen/, '$1 termine')],
  duda: ['eye', (l) => `Te he pasado ${n(l.length, 'cosa', 'cosas')} que no veía clara${l.length === 1 ? '' : 's'}`, (l) => `De ${nombres(l)}`],
};

/** Un renglón por clase de cosa y día: lo último, primero. */
export function porDias(dias = 14) {
  const l = sueltas(dias).filter((x) => CUENTA[x.que]), d = new Map();
  l.forEach((x) => { const k = enDia(x.t); if (!d.has(k)) d.set(k, new Map()); const m = d.get(k); m.set(x.que, [...(m.get(x.que) || []), x]); });
  return [...d].map(([dia, m]) => ({ dia, filas: [...m].map(([que, xs]) => ({ que, xs })) }));
}
/** Lo mismo en una línea y sin nombres, para contárselo a la IA. */
export const enTexto = (dias = 7) => porDias(dias).flatMap(({ dia, filas }) => filas.map(({ que, xs }) => `${nombreDia(dia)}: ${{ alta: 'altas que entraron solas', charla: 'personas atendidas en la web', filtro: 'clientes leídos', publicacion: 'publicaciones revisadas y publicadas', comentario: 'comentarios publicados', ficha: 'fichas revisadas', valoracion: 'valoraciones publicadas', web: 'páginas web revisadas', foro: 'respuestas en la comunidad', carta: 'cartas de Alex mandadas', recordado: 'recordatorios de terminar el alta', duda: 'cosas pasadas a Alex por no verlas claras' }[que]}: ${xs.length}`));

export const cuantasHechas = () => sueltas(7).filter((x) => x.que !== 'duda').length;
export function hecho() {
  const d = porDias(), semana = cuantasHechas(), SITIO = 2;
  const fila = ({ que, xs }) => { const [ic, frase, mas] = CUENTA[que], m = mas?.(xs);
    return `<li class="${que === 'duda' ? 'ojo' : ''}"><i>${icon(ic, 17)}</i><p>${frase(xs)}${m ? `<small>${m}</small>` : ''}</p><time>${hora(xs[0].t)}</time></li>`; };
  const dia = (x) => `<h3>${nombreDia(x.dia)}</h3><ul>${x.filas.map(fila).join('')}</ul>`;
  return `<article class="neo block as-hizo" aria-labelledby="he-h"><header><h2 id="he-h">${semana ? `He hecho ${semana} ${semana === 1 ? 'cosa' : 'cosas'} en 7 días` : 'Aún no he hecho nada esta semana'}</h2>${semana ? '<p>Sin molestarte</p>' : ''}</header>
    ${d.length ? `${d.slice(0, SITIO).map(dia).join('')}${d.length > SITIO ? `<details><summary>Ver los días de antes</summary>${d.slice(SITIO).map(dia).join('')}</details>` : ''}`
    : '<p class="hint">Cada vez que dé un alta, publique algo o atienda a alguien en la web, lo apunto aquí.</p>'}</article>`;
}
