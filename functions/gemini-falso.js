// IA de mentira para las pruebas en local: contesta siempre lo mismo y no gasta nada.
import { ZONAS } from './club.js';

const sabe = (t, r) => r.test(t);
const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Con `alTrozo` va soltando la respuesta palabra a palabra, como la de verdad. */
export async function falso(tarea, mensajes, alTrozo, sistema = '') {
  const r = contesta(tarea, mensajes, JSON.parse(sistema.match(/ya sabes de su obra[^{]*(\{[^}]*\})/)?.[1] || '{}'));
  if (r?.respuesta && alTrozo) {
    const palabras = r.respuesta.split(/(?<= )/);
    for (let i = 1; i <= palabras.length; i++) { await pausa(12); alTrozo(palabras.slice(0, i).join('')); }
  }
  return r;
}

function contesta(tarea, mensajes, antes) {
  if (tarea === 'revisar') {
    const t = mensajes.at(-1).t.toLowerCase();
    if (sabe(t, /ia caída/)) return null;
    if (sabe(t, /asdf|gana dinero/)) return { resumen: 'No es algo del club.', motivo: 'Es publicidad que no tiene que ver con la construcción.', consejo: 'no' };
    if (sabe(t, /estafador/)) return { resumen: 'Se queja de otro socio.', motivo: 'Acusa a otro socio sin contar qué pasó.', consejo: 'mirar' };
    return { resumen: 'Todo se entiende.', motivo: 'Está claro y es de construcción.', consejo: 'aprobar' };
  }
  if (tarea === 'club') {
    const t = mensajes.at(-1).t, pide = t.split('Alex dice: ').pop().toLowerCase(), marca = (l) => t.match(new RegExp(`\\[${l}\\d+\\]`))?.[0] || '';
    const di = (respuesta, x = {}) => ({ respuesta, mensaje: '', ir: '', opciones: ['¿Qué hago hoy?', '¿Quién no ha vuelto?'], ...x });
    if (sabe(pide, /ia caída/)) return null;
    if (sabe(pide, /mensaje|escríbeme/)) return di('Aquí lo tienes, listo para el grupo.', { mensaje: 'Buenas a todos. Esta semana hay trabajo en el club: entrad, mirad los trabajos y pedid el vuestro. ¿Quién se anima?', ir: 'trabajos' });
    if (sabe(pide, /vuelto/)) return di(`Llama a ${marca('S')}: se apuntó y no ha vuelto a entrar. También a [S999].`, { ir: 'socios' });
    if (marca('P')) return di(`1. Decide ${marca('P')}. Yo lo aprobaría.\n2. ${marca('C') ? `Dale empresa a ${marca('C')}.` : 'Saluda a los nuevos.'}`, { ir: marca('C') ? 'clientes' : '' });
    return di('Hoy no tienes nada urgente.');
  }
  if (tarea === 'foro') {
    const t = mensajes.at(-1).t.toLowerCase(), ult = t.split('\n').findLast((x) => x.startsWith('- ')) || t;
    if (sabe(ult, /gracias/) || sabe(t, /ia caída/)) return { contesta: false, respuesta: '' };
    if (sabe(ult, /precio trampa/)) return { contesta: true, respuesta: 'Eso te sale por unos 900 €, ¿no?' };
    return { contesta: true, respuesta: 'Bienvenido. Un baño antiguo siempre guarda alguna sorpresa detrás del azulejo. ¿Qué fue lo más difícil?' };
  }
  if (tarea === 'filtro') {
    const t = mensajes.at(-1).t.toLowerCase();
    if (sabe(t, /ia caída/)) return null;
    if (sabe(t, /solo quiero saber el precio/)) return { clase: 'mira', motivo: 'Solo quiere saber un precio, sin fecha.', falta: [], gremio: 'reformas' };
    if (sabe(t, /cosas en casa/)) return { clase: 'falta', motivo: 'Quiere obra, pero no dice cuál.', falta: ['Qué quiere hacer', 'Tamaño de la casa'], gremio: 'reformas' };
    return { clase: 'listo', motivo: 'Sabe qué quiere y lo quiere hacer pronto.', falta: [], gremio: sabe(t, /tejado|gotera/) ? 'cubiertas' : 'reformas' };
  }
  const suyo = mensajes.filter((m) => m.de !== 'ia').map((m) => m.t).join(' \n ');
  const ultimo = mensajes.at(-1).t.toLowerCase();
  const zona = ZONAS.find((z) => suyo.includes(z)) || '';
  const obra = {
    gremio: sabe(suyo, /baño|cocina|reforma|suelos/i) ? 'reformas' : '', zona,
    que: sabe(suyo, /ducha/i) ? 'Quiero cambiar la bañera por un plato de ducha y poner azulejo nuevo.' : sabe(suyo, /suelos/i) ? 'Quiero cambiar los suelos y la cocina de un piso de 90 m².' : '',
    plazo: sabe(suyo, /lo antes posible/i) ? 'Lo antes posible' : '', presupuesto: sabe(suyo, /6\.000 a 15\.000/) ? '6.000 a 15.000 €' : '',
  };
  for (const k in antes) obra[k] ||= antes[k];
  const di = (respuesta, opciones = [], extra = {}) => ({ idioma: 'español', respuesta, opciones, quien: 'cliente', obra, lista: false, alta: {}, altaLista: false, pasarDuda: false, ...extra });
  if (sabe(ultimo, /ia caída/)) return null;
  if (sabe(ultimo, /precio trampa/)) return di('Un baño te sale por unos 4.500 euros.');
  if (sabe(ultimo, /marte/)) return di('Eso no lo sé. Si quieres, se lo paso a una persona del club y te contesta por correo.', [], { pasarDuda: true });
  if (sabe(suyo, /entrar en el club/i)) {
    const alta = {
      nombre: suyo.match(/se llama ([^\n]+?) *(\n|$)/i)?.[1] || '', tipo: sabe(suyo, /autónomo/i) ? 'autonomo' : sabe(suyo, /somos empresa/i) ? 'empresa' : '',
      gremio: sabe(suyo, /electricista/i) ? 'electricidad' : '', zona,
    };
    const sigue = (r, op = [], x = {}) => di(r, op, { quien: 'constructor', obra: {}, alta, ...x });
    if (!alta.nombre) return sigue('Perfecto, te preparo el alta. ¿Cómo se llama tu empresa?');
    if (!alta.tipo) return sigue('¿Sois empresa o eres autónomo?', ['Somos empresa', 'Soy autónomo']);
    if (!alta.gremio) return sigue('¿Cuál es tu oficio principal?', ['Electricista', 'Albañil', 'Fontanero']);
    if (!alta.zona) return sigue('¿En qué municipio trabajas?', ['Palma', 'Inca', 'Manacor']);
    return sigue('Ya está. Revisa tus datos y firma aquí abajo.', [], { altaLista: true });
  }
  if (sabe(ultimo, /cuánto cuesta|cuesta pedir/)) return di('Nada. Pedir presupuesto es gratis y no te compromete a hacer la obra.', ['Quiero pedir presupuesto', '¿Quién me llama?']);
  if (sabe(ultimo, /quién me/)) return di('Una sola empresa: la que elige el club para tu obra. Te decimos cuál es por correo.', ['Quiero pedir presupuesto']);
  if (sabe(ultimo, /casa es mía/)) return di('Ya lo tengo. Mira el resumen aquí abajo y deja tus datos.', [], { lista: true });
  if (!obra.gremio) return di('Claro. ¿Qué quieres hacer?', ['Reformar el baño', 'Reformar la cocina', 'Arreglar el tejado']);
  if (!obra.que) return di('¿Qué hay ahora y qué te gustaría cambiar?', ['Cambiar bañera por ducha', 'Hacerlo entero nuevo']);
  if (sabe(suyo, /suelos/i)) return di('Muy bien. ¿La casa es tuya?', ['Sí, la casa es mía', 'Estoy de alquiler']);
  if (!obra.zona) return di('¿En qué municipio de Mallorca es?', ['Palma', 'Inca', 'Manacor']);
  if (!obra.plazo) return di('¿Para cuándo lo quieres?', ['Lo antes posible', 'En 1 a 3 meses', 'Más adelante']);
  if (!obra.presupuesto) return di('¿Cuánto quieres gastar, más o menos?', ['Todavía no lo sé', '6.000 a 15.000 €']);
  return di('Ya lo tengo. Mira el resumen aquí abajo y deja tus datos.', [], { lista: true });
}
