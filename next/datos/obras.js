// Los tipos de obra que piden los clientes y lo que más preguntan.
export const TIPOS = [
  { slug: 'integral', foto: 'casa', gremio: 'reformas', corto: 'Reforma integral', h1: 'Reformas integrales en Mallorca', grande: ['Tu casa,', 'como nueva'], de: 'cómo quieres tu casa', sub: 'Pisos y casas enteras',
    chips: ['Piso entero', 'Casa entera', 'Cocina y baño', 'Tirar tabiques', 'Cambiar suelos', 'Electricidad y agua'], ej: 'Piso de 90 m² en Palma. Queremos cambiar suelos, cocina y los dos baños.',
    q: ['¿Puedo vivir en casa mientras tanto?', 'Depende de lo que se toque. Si se cambian cocina, baños o instalaciones, lo normal es salir unas semanas. Pregúntalo en la primera visita.'] },
  { slug: 'banos', foto: 'bano', gremio: 'reformas', corto: 'Baño', h1: 'Reforma de baños en Mallorca', grande: ['Tu baño,', 'como nuevo'], de: 'cómo quieres tu baño', sub: 'De bañera a ducha, o entero',
    chips: ['Baño completo', 'Cambiar bañera por ducha', 'Cambiar azulejos', 'Cambiar tuberías', 'Muebles y sanitarios', 'Arreglar humedades'], ej: 'Baño de 5 m². Quitar la bañera y poner plato de ducha y azulejo nuevo.',
    q: ['¿Me quedo sin baño durante la obra?', 'Ese baño no se puede usar mientras dura. Si solo tienes uno, dilo al pedir presupuesto para que lo organicen contigo.'] },
  { slug: 'cocinas', foto: 'cocina', gremio: 'reformas', corto: 'Cocina', h1: 'Reforma de cocinas en Mallorca', grande: ['Tu cocina,', 'como nueva'], de: 'cómo quieres tu cocina', sub: 'Muebles, encimera y agua',
    chips: ['Cocina completa', 'Cambiar muebles', 'Cambiar encimera', 'Abrir la cocina al salón', 'Cambiar azulejos', 'Electricidad y agua'], ej: 'Cocina de 10 m². Queremos abrirla al salón y cambiar todos los muebles.',
    q: ['¿Tengo que tener ya elegidos los muebles?', 'No. Con las medidas y una idea de lo que quieres basta para empezar a hablar.'] },
  { slug: 'tejados', foto: 'tejado', gremio: 'cubiertas', corto: 'Tejado y fachada', h1: 'Tejados y fachadas en Mallorca', grande: ['Tu tejado,', 'sin goteras'], de: 'qué le pasa a tu tejado', sub: 'Teja, goteras y fachada',
    chips: ['Tengo goteras', 'Cambiar las tejas', 'Aislar el tejado', 'Arreglar la fachada', 'Pintar la fachada', 'Terraza con filtraciones'], ej: 'Casa de pueblo con goteras en dos habitaciones. El tejado tiene unos 80 m².',
    q: ['Tengo una gotera ahora mismo, ¿qué hago?', 'Ponlo al pedir presupuesto y deja tu teléfono. Así la empresa sabe que corre prisa y puede llamarte directamente.'] },
  { slug: 'piscinas', foto: 'piscina', gremio: 'piscinas', corto: 'Piscina', h1: 'Piscinas en Mallorca', grande: ['Tu piscina,', 'en casa'], de: 'cómo quieres tu piscina', sub: 'Nueva o arreglar la tuya',
    chips: ['Piscina nueva', 'Reformar la que tengo', 'Pierde agua', 'Cambiar el revestimiento', 'Cambiar la depuradora', 'Arreglar el borde y el suelo'], ej: 'Piscina nueva de 8 × 4 m en una casa con jardín en Santanyí.',
    q: ['¿Hace falta permiso?', 'Sí, para una piscina nueva hace falta permiso del ayuntamiento. Cada municipio tiene sus normas: pregunta a la empresa cómo lo tramita.'] },
  { slug: 'obra-nueva', foto: 'nueva', gremio: 'obra-nueva', corto: 'Casa nueva', h1: 'Construir una casa en Mallorca', grande: ['Tu casa,', 'desde cero'], de: 'cómo quieres tu casa', sub: 'Construir o ampliar',
    chips: ['Ya tengo terreno', 'Busco terreno', 'Tengo proyecto', 'Necesito arquitecto', 'Ampliar mi casa', 'Casa de madera o modular'], ej: 'Tengo un terreno en Sineu y quiero construir una casa de unos 140 m².',
    q: ['Todavía no tengo proyecto. ¿Puedo pedir presupuesto?', 'Sí, cuéntalo tal como está. Para un precio cerrado hará falta el proyecto de un arquitecto, pero ya puedes hablar con quien lo va a construir.'] },
];
export const OTROS = [['pintura', 'Pintar'], ['solados', 'Suelos'], ['electricidad', 'Electricidad'], ['fontaneria', 'Fontanería'], ['cristaleria', 'Ventanas'], ['climatizacion', 'Aire acondicionado'], ['carpinteria', 'Puertas y armarios'], ['albanileria', 'Albañilería']];

export const FAQ = [
  ['¿Cuánto me cuesta pedir presupuesto?', 'Nada. Pedirlo es gratis y no te compromete a hacer la obra.'],
  ['¿Quién me va a llamar?', 'Una sola empresa: la que el club elige para tu obra. Te decimos cuál es por correo. Nadie más recibe tu teléfono.'],
  ['¿Cómo sé que lo harán bien?', 'Porque la empresa pasa un filtro antes de llegar a ti. Firma 10 normas con nombre y apellidos, y una persona del club mira su ficha y elige la que encaja con tu obra. Si no nos convence, no te la mandamos.'],
  ['¿Y si algo sale mal?', 'Nos escribes a nosotros. Hablamos con la empresa y buscamos la solución contigo. La obra y su garantía son de la empresa que firma tu presupuesto, pero no te dejamos solo con el problema.'],
  ['¿Y si no me convence la empresa?', 'Nos lo dices y te buscamos otra. Y si prefieres dejarlo, lo dejas. No pagas nada.'],
];
