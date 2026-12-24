// Si un socio encaja con un trabajo: su oficio, si llega al pueblo, si tiene hueco y cuántas obras del club lleva ya.
// Lo usan la hoja donde Alex elige, su bandeja, la lista de trabajos y el formulario para pedir uno.
import { state } from './store.js';
import { llega } from './campos.js';
import { gremio } from './ui.js';

export const enObra = (id) => state.jobs.filter((j) => j.status === 'asignado' && j.assignedTo === id).length;
export const deOficio = (c, g) => (c?.gremios || []).includes(g);
/** «Para mí»: es de lo mío y llego. */
export const paraMi = (c, j) => !!c && !c.club && deOficio(c, j.gremio) && llega(c, j.zona);

/** [bien, texto] de cada cosa que mira Alex antes de dar un trabajo. */
export function encaje(c, { gremio: g, zona }) {
  if (!c) return [];
  const van = enObra(c.id), nombre = gremio(g).name;
  return [
    [deOficio(c, g), deOficio(c, g) ? 'Es su oficio' : `No tiene puesto ${nombre.toLowerCase()}`],
    [llega(c, zona), llega(c, zona) ? `Llega a ${zona}` : `No llega a ${zona}`],
    [!!c.available, c.available ? 'Con hueco' : 'Sin hueco'],
    ...(van ? [[van < 2, `Lleva ${van} ${van === 1 ? 'obra' : 'obras'} del club`]] : []),
    ...(c.verified ? [[true, 'Comprobado']] : []),
  ];
}
export const encajeHtml = (c, o) => `<span class="enc">${encaje(c, o).map(([si, t]) => `<em class="${si ? 'si' : 'no'}">${t.replace(/[&<>]/g, '')}</em>`).join('')}</span>`;
