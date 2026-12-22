// IA de mentira para las pruebas en local: contesta siempre lo mismo y no gasta nada.
import { ZONAS } from './club.js';

const sabe = (t, r) => r.test(t);
export function falso(tarea, mensajes) {
  if (tarea === 'filtro') {
    const t = mensajes.at(-1).t.toLowerCase();
    if (sabe(t, /ia caída/)) return null;
    if (sabe(t, /solo quiero saber el precio/)) return { clase: 'mira', motivo: 'Solo quiere saber un precio, sin fecha.', falta: [], gremio: 'reformas' };
    if (sabe(t, /cosas en casa/)) return { clase: 'falta', motivo: 'Quiere obra, pero no dice cuál.', falta: ['Qué quiere hacer', 'Tamaño de la casa'], gremio: 'reformas' };
    return { clase: 'listo', motivo: 'Sabe qué quiere y lo quiere hacer pronto.', falta: [], gremio: sabe(t, /tejado|gotera/) ? 'cubiertas' : 'reformas' };
  }
  const suyo = mensajes.filter((m) => m.de !== 'ia').map((m) => m.t).join(' \n ');
  const ultimo = mensajes.at(-1).t.toLowerCase();
  const obra = {
    gremio: sabe(suyo, /baño|cocina|reforma/i) ? 'reformas' : '', zona: ZONAS.find((z) => suyo.includes(z)) || '',
    que: sabe(suyo, /ducha/i) ? 'Quiero cambiar la bañera por un plato de ducha y poner azulejo nuevo.' : '',
    plazo: sabe(suyo, /lo antes posible/i) ? 'Lo antes posible' : '', presupuesto: sabe(suyo, /6\.000 a 15\.000/) ? '6.000 a 15.000 €' : '',
  };
  const di = (respuesta, opciones = [], extra = {}) => ({ respuesta, opciones, obra, lista: false, pasarDuda: false, ...extra });
  if (sabe(ultimo, /ia caída/)) return null;
  if (sabe(ultimo, /precio trampa/)) return di('Un baño te sale por unos 4.500 euros.');
  if (sabe(ultimo, /marte/)) return di('Eso no lo sé. Si quieres, se lo paso a una persona del club y te contesta por correo.', [], { pasarDuda: true });
  if (sabe(ultimo, /cuánto cuesta|cuesta pedir/)) return di('Nada. Pedir presupuesto es gratis y no te compromete a hacer la obra.', ['Quiero pedir presupuesto', '¿Quién me llama?']);
  if (sabe(ultimo, /quién me/)) return di('Una sola empresa: la que elige el club para tu obra. Te decimos cuál es por correo.', ['Quiero pedir presupuesto']);
  if (!obra.gremio) return di('Claro. ¿Qué quieres hacer?', ['Reformar el baño', 'Reformar la cocina', 'Arreglar el tejado']);
  if (!obra.que) return di('¿Qué hay ahora y qué te gustaría cambiar?', ['Cambiar bañera por ducha', 'Hacerlo entero nuevo']);
  if (!obra.zona) return di('¿En qué municipio de Mallorca es?', ['Palma', 'Inca', 'Manacor']);
  if (!obra.plazo) return di('¿Para cuándo lo quieres?', ['Lo antes posible', 'En 1 a 3 meses', 'Más adelante']);
  if (!obra.presupuesto) return di('¿Cuánto quieres gastar, más o menos?', ['Todavía no lo sé', '6.000 a 15.000 €']);
  return di('Ya lo tengo. Mira el resumen aquí abajo y deja tus datos.', [], { lista: true });
}
