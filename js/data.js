// Catálogos, textos del club y datos de ejemplo.
// El decálogo, las 30 razones y las seis fases salen de los documentos del club.
// Todo lo que hay en seed() es ficticio: sirve para enseñar la plataforma llena.

export const GREMIOS = [
  { id: 'reformas', name: 'Reformas integrales', icon: 'home' },
  { id: 'albanileria', name: 'Albañilería', icon: 'brick' },
  { id: 'fontaneria', name: 'Fontanería', icon: 'drop' },
  { id: 'electricidad', name: 'Electricidad', icon: 'bolt' },
  { id: 'pintura', name: 'Pintura', icon: 'roller' },
  { id: 'carpinteria', name: 'Carpintería', icon: 'plank' },
  { id: 'pladur', name: 'Pladur y techos', icon: 'layers' },
  { id: 'climatizacion', name: 'Climatización', icon: 'snow' },
  { id: 'cubiertas', name: 'Cubiertas y tejados', icon: 'roof' },
  { id: 'estructuras', name: 'Estructuras y hormigón', icon: 'beam' },
  { id: 'solados', name: 'Solados y alicatados', icon: 'tiles' },
  { id: 'excavaciones', name: 'Excavaciones', icon: 'mountain' },
  { id: 'cerrajeria', name: 'Cerrajería y metal', icon: 'key' },
  { id: 'cristaleria', name: 'Aluminio y cristal', icon: 'window' },
  { id: 'obra-nueva', name: 'Obra nueva', icon: 'crane' },
  { id: 'piscinas', name: 'Piscinas', icon: 'pool' },
];

// Municipios de Mallorca.
export const ZONAS = [
  'Palma', 'Alaró', 'Alcúdia', 'Algaida', 'Andratx', 'Ariany', 'Artà', 'Banyalbufar', 'Binissalem', 'Búger', 'Bunyola',
  'Calvià', 'Campanet', 'Campos', 'Capdepera', 'Consell', 'Costitx', 'Deià', 'Escorca', 'Esporles', 'Estellencs',
  'Felanitx', 'Fornalutx', 'Inca', 'Lloret de Vistalegre', 'Lloseta', 'Llubí', 'Llucmajor', 'Manacor',
  'Mancor de la Vall', 'Maria de la Salut', 'Marratxí', 'Montuïri', 'Muro', 'Petra', 'Pollença', 'Porreres',
  'Puigpunyent', 'Sa Pobla', 'Sant Joan', 'Sant Llorenç des Cardassar', 'Santa Eugènia', 'Santa Margalida',
  'Santa Maria del Camí', 'Santanyí', 'Selva', 'Sencelles', 'Ses Salines', 'Sineu', 'Sóller', 'Son Servera',
  'Valldemossa', 'Vilafranca de Bonany',
];
// Las comarcas, para decir de un toque hasta dónde se desplaza cada uno.
export const COMARCAS = [
  { id: 'palma', name: 'Palma', pista: 'Toda la ciudad', pueblos: ['Palma'] },
  { id: 'tramuntana', name: 'Tramuntana', pista: 'Calvià, Sóller…', pueblos: ['Andratx', 'Banyalbufar', 'Bunyola', 'Calvià', 'Deià', 'Escorca', 'Esporles', 'Estellencs', 'Fornalutx', 'Pollença', 'Puigpunyent', 'Sóller', 'Valldemossa'] },
  { id: 'raiguer', name: 'Raiguer', pista: 'Inca, Alcúdia…', pueblos: ['Alaró', 'Alcúdia', 'Binissalem', 'Búger', 'Campanet', 'Consell', 'Inca', 'Lloseta', 'Mancor de la Vall', 'Marratxí', 'Sa Pobla', 'Santa Maria del Camí', 'Selva'] },
  { id: 'pla', name: 'Pla', pista: 'Sineu, Algaida…', pueblos: ['Algaida', 'Ariany', 'Costitx', 'Lloret de Vistalegre', 'Llubí', 'Maria de la Salut', 'Montuïri', 'Muro', 'Petra', 'Porreres', 'Sant Joan', 'Santa Eugènia', 'Santa Margalida', 'Sencelles', 'Sineu', 'Vilafranca de Bonany'] },
  { id: 'llevant', name: 'Llevant', pista: 'Manacor, Artà…', pueblos: ['Artà', 'Capdepera', 'Manacor', 'Sant Llorenç des Cardassar', 'Son Servera'] },
  { id: 'migjorn', name: 'Migjorn', pista: 'Llucmajor, Campos…', pueblos: ['Campos', 'Felanitx', 'Llucmajor', 'Santanyí', 'Ses Salines'] },
];

// Sistemas constructivos del directorio (razón 15).
export const SISTEMAS = [
  { id: 'tradicional', name: 'Construcción tradicional' },
  { id: 'hormigon-modular', name: 'Hormigón modular' },
  { id: 'steel-frame', name: 'Steel frame' },
  { id: 'madera', name: 'Entramado o módulos de madera' },
  { id: 'ytong', name: 'Hormigón celular (Ytong)' },
  { id: 'paneles', name: 'Paneles industrializados' },
  { id: 'contenedores', name: 'Contenedores' },
];

export const SIZES = [
  { id: '1', name: 'Solo yo' },
  { id: '2-5', name: 'De 2 a 5 personas' },
  { id: '6-20', name: 'De 6 a 20 personas' },
  { id: '21-50', name: 'De 21 a 50 personas' },
  { id: '50+', name: 'Más de 50 personas' },
];

export const VALORES = [
  { id: 'honestidad', name: 'Honestidad', icon: 'truth', text: 'Cumplimos lo pactado y reconocemos nuestros errores, incluso cuando nos cuesta dinero.' },
  { id: 'buen-hacer', name: 'Buen hacer', icon: 'shield', text: 'Cuidamos lo que se ve y lo que queda oculto, y damos la cara después de entregar las llaves.' },
  { id: 'transparencia', name: 'Transparencia', icon: 'eye', text: 'Hablamos claro desde el primer día: precios, plazos y calidades, sin sorpresas.' },
];

export const DECALOGO = [
  ['Somos honestos, incluso cuando nos cuesta dinero.', 'Cumplimos lo pactado y reconocemos nuestros errores aunque nadie más los haya visto.'],
  ['Cuidamos lo que se ve y lo que queda oculto.', 'Ponemos el mismo esmero en una instalación que mañana taparemos que en el último remate.'],
  ['Hablamos claro desde el primer día.', 'Detallamos precios, plazos y calidades. Antes de hacer un cambio, explicamos cuánto costará, cómo afectará al plazo y pedimos la conformidad del cliente.'],
  ['Sabemos hasta dónde podemos llegar.', 'Aceptamos las obras que podemos atender bien y confiamos cada oficio a profesionales cualificados que trabajen con seguridad.'],
  ['Nos echamos una mano.', 'Si a un compañero le falta un oficial o se le complica una obra, le ofrecemos nuestro tiempo, nuestra experiencia o un contacto de confianza.'],
  ['Compartimos oportunidades.', 'Cuando no podemos asumir una obra, ayudamos al cliente a encontrar a un compañero que pueda hacerla bien y a tiempo.'],
  ['Honramos la confianza de quien nos recomienda.', 'Cuidamos al cliente que nos presenta un compañero, respetamos su relación con él y cumplimos los acuerdos de colaboración.'],
  ['Nos respetamos también cuando competimos.', 'Cada socio dirige su empresa y fija sus precios. Defendemos nuestro trabajo sin desacreditar el de los demás.'],
  ['Compartimos lo que sabemos.', 'Enseñamos el oficio a quienes empiezan y seguimos aprendiendo de quienes trabajan de otra manera.'],
  ['Damos la cara después de entregar las llaves.', 'Si surge un problema, escuchamos al cliente, revisamos la obra y corregimos lo que nos corresponde.'],
];

export const RAZONES = [
  {
    group: 'Trabajo entre socios', icon: 'swap', note: 'Cada empresa elige sus obras, precios y proveedores. Las condiciones de cada colaboración se acuerdan antes de empezar.',
    items: [
      ['Recomienda una obra y cuida a tu cliente', 'Si tienes la agenda llena, presenta al cliente a uno o varios socios. Cada empresa hará su presupuesto y el cliente elegirá. Si se firma la obra, se aplicará la comisión que hayáis acordado previamente.'],
      ['Cubre los huecos de tu agenda', '¿Se retrasa una licencia y te quedan tres semanas libres? Indica qué partidas puedes asumir, en qué municipios y a partir de qué día. Otro socio puede necesitar justo ese refuerzo.'],
      ['Encuentra al profesional que te falta', 'Si el lunes entra el alicatador y aún te falta un fontanero, búscalo en el club por oficio, zona y fechas libres. Podrás ver trabajos anteriores y hablar directamente con el profesional.'],
      ['Trabaja con otros sistemas constructivos', 'Si construyes en hormigón y te piden una casa de entramado de madera, presenta a un socio con experiencia. Si quieres incorporar ese sistema, podrás visitar una obra suya y colaborar en una primera ejecución.'],
      ['Accede a proyectos de mayor tamaño', 'Quizá no puedas asumir la reforma completa de un hotel, pero sí sus baños. Varios socios podrán estudiar juntos el encargo y acordar quién coordina, qué ejecuta cada uno y cómo se cobra.'],
      ['Busca apoyo para proyectos parados', 'Si tienes un proyecto viable que necesita inversión, el club podrá ayudarte a preparar una presentación y buscar posibles socios o inversores interesados en estudiarlo.'],
    ],
  },
  {
    group: 'Compras y recursos', icon: 'box', note: 'Las ofertas dependerán de los acuerdos con proveedores. Cada socio decide qué herramientas quiere utilizar.',
    items: [
      ['Negocia con más fuerza', 'El club reunirá las necesidades de los socios para negociar con almacenes y fabricantes. Cada empresa podrá comparar las condiciones ofrecidas y seguir comprando donde prefiera.'],
      ['Agrupa pedidos de material', 'Si varias obras necesitan el mismo aislamiento, se podrá pedir una oferta por el volumen total y organizar entregas por obra. Antes de sumarte conocerás el coste que te corresponde.'],
      ['Compara compras fuera de Mallorca', '¿Compensa traer carpinterías de la Península o del extranjero? Compara el importe final con portes, descarga, plazos, garantías y reposición de piezas antes de decidir.'],
      ['Ahorra en maquinaria y herramientas', 'Para dos días de trabajo quizá te interese alquilar una máquina. El club buscará acuerdos de alquiler y un directorio de equipos disponibles con precio, transporte y condiciones de uso.'],
      ['Presupuesta por voz con BASIS', 'Al salir de una visita, dicta las medidas y los trabajos. Podrás preparar un borrador con tus partidas y precios, revisar las cantidades y enviarlo al cliente cuando lo tengas claro.'],
      ['Controla lo que ganas en cada obra', 'Anota jornadas, materiales y extras. Si ya has consumido las horas previstas para alicatar y quedan dos baños, lo verás a tiempo de corregirlo.'],
    ],
  },
  {
    group: 'Clientes y visibilidad', icon: 'megaphone', note: 'Publicaremos las obras con permiso del cliente. Premium será opcional y de pago.',
    items: [
      ['Da a conocer tus obras', 'La web y las redes del club podrán mostrar obras reales, con permiso del cliente e identificando a las empresas que participaron. Quien vea un acabado podrá saber quién lo hizo.'],
      ['Conecta con arquitectos y aparejadores', 'Presenta tus especialidades y obras a técnicos, inmobiliarias y administradores de fincas. Si buscan una empresa para rehabilitar una fachada, podrán localizar a quienes ya lo hayan hecho.'],
      ['Que te encuentren por lo que sabes hacer', 'Quien busque una empresa podrá encontrarte por tu experiencia en construcción tradicional, hormigón modular, steel frame, entramado o módulos de madera, hormigón celular tipo Ytong, paneles industrializados o contenedores.'],
      ['Mejora cómo te ven en internet', 'Podrás solicitar apoyo para ordenar tus fotos, preparar una ficha de empresa, actualizar la web y facilitar que un cliente te pida una visita. Cada servicio opcional tendrá presupuesto previo.'],
      ['Promociona una oferta puntual', '¿Tienes dos huecos en febrero para reformas de baño? Podrás proponer una campaña limitada por fechas y zona, con el alcance, las exclusiones y la inversión definidos desde el principio.'],
      ['Recibe solicitudes de clientes', 'El club te podrá pasar clientes que piden presupuesto, según tu oficio, tu zona y a quién le toque. Antes de aceptar sabrás qué obra es y qué condiciones tiene.', 'premium'],
    ],
  },
  {
    group: 'Apoyo a tu empresa', icon: 'handshake', note: 'Los profesionales indicarán sus honorarios antes del encargo. Los talleres y acuerdos se pondrán en marcha por fases.',
    items: [
      ['Resuelve dudas fiscales', 'Si vas a comprar una furgoneta o dar de alta tu actividad, podrás consultar con una asesoría qué documentación preparar y qué ayudas conviene estudiar para tu caso.'],
      ['Prepara nuevas contrataciones', 'Antes de ampliar la plantilla, podrás pedir una estimación del coste de incorporar a un oficial y revisar con un asesor laboral los trámites y las opciones de contratación.'],
      ['Cuenta con apoyo jurídico', 'Si el cliente discute un extra o queda una certificación pendiente de cobro, podrás consultar a profesionales que conozcan el sector y pedir una valoración de los pasos y costes.'],
      ['Aprende a defender tu presupuesto', 'Practica con casos reales cómo explicar calidades, aclarar exclusiones y hacer seguimiento. Si te dicen que otro cobra menos, aprende a comparar qué incluye cada oferta.'],
      ['Prueba tecnología antes de invertir', 'En demostraciones prácticas podrás comparar herramientas de medición, planificación y seguimiento fotográfico sobre una obra de ejemplo y valorar cuánto tiempo te ahorrarían.'],
      ['Cuida a tu equipo y a ti mismo', 'El club buscará acuerdos de fisioterapia y bienestar, además de talleres sobre desgaste físico, estrés y organización del trabajo para quienes están en obra y quienes dirigen la empresa.'],
    ],
  },
  {
    group: 'Oficio y futuro del sector', icon: 'book', note: 'Buscaremos convenios con centros de formación de Mallorca.',
    items: [
      ['Conoce a futuros profesionales', 'Mediante convenios con FP, universidades y academias privadas, las empresas podrán proponer prácticas con un tutor y conocer a jóvenes interesados en incorporarse al sector.'],
      ['Participa en una escuela de oficios', 'Si varias empresas necesitan encofradores o alicatadores, podrán proponer cursos prácticos y ofrecer espacios y profesionales para enseñar el oficio según las necesidades de la isla.'],
      ['Accede a formación especializada', 'Se buscará colaborar con la Fundación Laboral de la Construcción y otras entidades para acercar cursos, demostraciones y jornadas técnicas a los socios.'],
      ['Recupera la confianza del cliente', 'Firmar las 10 normas del club es un compromiso a la vista de todos. Explicar bien qué incluye la obra, cumplir la palabra, avisar de los cambios y responder de los remates son formas de demostrar el buen hacer.'],
      ['Haz oír tu voz', 'Si un trámite retrasa obras en distintos municipios, el club podrá reunir casos concretos, documentar su impacto y presentar propuestas ante las instituciones correspondientes.'],
      ['Amplía tu red fuera de la isla', 'A medida que el club crezca, podrás encontrar colaboradores en otras zonas. Si un cliente habitual te pide una obra fuera de Mallorca, tendrás a quién acudir para estudiar el encargo.'],
    ],
  },
];

// Los planes de pago aún no están abiertos: sin precios hasta que el club los anuncie.
// Lo que cambia de uno a otro es de dónde te llega el cliente: de otro socio (Gratis), del club siempre que te toca (Premium)
// o del club y, además, con la IA de BASIS llevándote el papeleo (VIP). Los clientes llegan a la vez a todos los de pago: nadie va antes
// que nadie, porque el club está para ayudarse. El que se recomienda es el VIP. Empresa («total») es el más completo: todo el negocio con BASIS.
// Con 100 trofeos, quien está en Gratis se gana UN cliente: es la prueba, no el plan. Por eso compensa pagar.
// «mejor» es para quién es, «lema» lo que ganas, en grande, y «sub», cómo; «caja» son las cosas importantes y «perks», lo demás.
export const PLANS = [
  {
    id: 'gratis', level: 0, name: 'Gratis', estado: '0 €', mejor: 'empezar', lema: 'Te pasan obra', sub: 'El cliente te llega de otro socio que no da abasto.',
    intro: 'Hoy ya puedes:',
    caja: [
      ['briefcase', 'Conseguir obra', 'La que otro socio no puede hacer.'],
      ['swap', 'Pasar obra', 'La que no te cabe a ti.'],
      ['star', 'Ganarte un cliente', 'Con 100 trofeos, para probar.'],
    ],
    base: 'También tienes:',
    perks: [
      ['Tu web gratis,', 'hecha al instante.'],
      ['Lista de socios', 'de todos los oficios.'],
      ['Comunidad y reuniones', 'para preguntar y conoceros.'],
    ],
  },
  {
    id: 'premium', level: 1, name: 'Premium', estado: 'Próximamente', mejor: 'llenar la agenda', lema: 'Te pasamos clientes', sub: 'Ya filtrados, y todos los que te toquen.', pronto: true,
    intro: 'Con Premium:',
    caja: [
      ['check', 'Ya filtrados', 'Sabes qué quieren antes de llamar.'],
      ['user', 'Solo tuyos', 'El club no se los da a nadie más.'],
      ['calendar', 'Se paga cada mes', 'Como el móvil.'],
    ],
    base: 'Todo lo de Gratis, y además:',
    perks: [
      ['Más visible:', 'sales destacado en la lista de socios.'],
      ['Compras en grupo', 'para negociar mejor el material.'],
    ],
  },
  {
    id: 'vip', level: 2, name: 'VIP', estado: 'Próximamente', mejor: 'ganar tiempo', lema: 'Más obra,<br>menos papeleo', sub: 'Clientes como los que buscas, y la IA te lleva los papeles.', pronto: true,
    intro: 'Con la IA de BASIS:',
    caja: [
      ['users', 'Clientes a tu medida', 'Nos dices qué obra buscas y te pasamos clientes así.'],
      ['doc', 'Presupuestos con IA', 'Con tus precios, sin perder el domingo.'],
      ['hammer', 'Gestión de obra con IA', 'Qué está hecho, qué falta y cuánto llevas gastado.'],
    ],
    base: 'Todo lo de Premium, y además:',
    perks: [
      ['Tu libro de precios:', 'la IA calcula con los tuyos.'],
      ['Promocionamos tu empresa', 'cada tres meses.'],
    ],
  },
  {
    id: 'total', level: 3, name: 'Empresa', estado: 'Próximamente', mejor: 'empresas con equipo', lema: 'Toda tu empresa, con BASIS', sub: 'Todo lo del VIP y, además, el día a día de tu empresa.', pronto: true,
    intro: 'Todo con IA:',
    caja: [
      ['doc', 'Certificaciones', 'Lo hecho en la obra, listo para cobrar.'],
      ['users', 'Control de equipo', 'Quién está en cada obra.'],
      ['euro', 'Facturas', 'Todas en un sitio, sin perder la tarde.'],
      ['briefcase', 'Gestión de empresa', 'Tu negocio, de un vistazo.'],
    ],
    base: '', perks: [['Y más módulos con IA', 'cuando los necesites.']],
  },
];

/** Cómo se reparte un cliente que llega al club: [icono, título, texto, plan]. */
export const REPARTO = [
  ['megaphone', 'Pide presupuesto', 'Un cliente cuenta su obra en la web del club.'],
  ['check', 'Lo filtramos', 'Le preguntamos qué quiere, dónde y para cuándo.', 'vip'],
  ['users', 'Os apuntáis', 'Todos lo veis a la vez. Nadie va antes que nadie.', 'premium'],
  ['handshake', 'Le toca a uno', 'Por oficio, zona, opiniones y turno. Así llega a todos.'],
];

// La tabla de «Planes»: qué entra en cada uno. El número es el plan desde el que se tiene.
export const COMPARA = [
  ['Trabajos que se pasan los socios', 0],
  ['Lista de socios, comunidad y reuniones', 0],
  ['Tu web gratis, hecha al instante', 0],
  ['Ganarte un cliente del club con 100 trofeos', 0],
  ['Todos los clientes que te toquen, sin trofeos', 1],
  ['Clientes ya filtrados', 1],
  ['Compras de material en grupo', 1],
  ['Clientes a tu medida: la obra que tú buscas', 2],
  ['Presupuestos con IA y tu propio libro de precios', 2, 'BASIS'],
  ['Gestión de tus obras con IA', 2, 'BASIS'],
  ['Certificaciones, control de equipo y facturación con IA', 3, 'BASIS'],
  ['Gestión de toda la empresa con IA y más módulos', 3, 'BASIS'],
];

export const CATS = [
  { id: 'presentaciones', name: 'Preséntate', tag: 'Presentación', icon: 'user', pide: 'Soy… Me dedico a… Trabajo por la zona de… Me vendría bien conocer a…' },
  { id: 'obras', name: 'Enseña tu obra', tag: 'Obra', icon: 'camera', pide: '¿Qué obra es? Cuenta qué te encontraste, qué hiciste y cuánto tardaste. Con fotos gana mucho.' },
  { id: 'dudas', name: 'Dudas del oficio', tag: 'Duda', icon: 'chat', pide: '¿Qué duda tienes? Di el material, la medida o el problema, y sube una foto si ayuda.' },
  { id: 'agenda', name: 'Tengo un hueco', tag: 'Hueco libre', icon: 'calendar', pide: '¿Qué días tienes libres y qué trabajo puedes hacer?' },
  { id: 'compras', name: 'Comprar juntos', tag: 'Compra', icon: 'box', pide: '¿Qué material vas a pedir, cuánto y para cuándo?' },
  { id: 'avisos', name: 'Avisos', tag: 'Aviso', icon: 'megaphone', pide: 'Escribe el aviso. Les sale a todos a nombre del club.' },
];

// Lo que ve un cliente en la portada: la palabra que cambia y los ejemplos de la píldora.
export const HERO_WORDS = ['proyecto', 'casa', 'chalet', 'piscina', 'local'];
export const HERO_PROMPTS = [
  'Reforma integral de un piso de 90 m² en Palma…',
  'Una piscina en una finca de Santanyí…',
  'Cambiar la cubierta de una casa de pueblo en Sineu…',
  'Ampliar la casa con entramado de madera en Pollença…',
];

// Fotos de ejemplo (generadas con IA) para las fichas: la primera es la portada y el resto, la galería.
const foto = (n) => `img/obra/${n}.webp`;
const FOTOS = {
  nivelia: ['cocina', 'bano', 'interior', 'alicatado'],
  tubex: ['bano'],
  'ivan-roca': ['alicatado', 'bano'],
  brava: ['villa', 'estructura', 'piscina', 'fachada'],
  hormipilar: ['estructura'],
  cubernor: ['tejado', 'fachada'],
  'taller-olmo': ['carpinteria', 'madera', 'interior'],
  teso: ['piscina'],
  'marga-soler': ['interior'],
};

const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();
const hoursAgo = (n) => new Date(Date.now() - n * 36e5).toISOString();

export function seed() {
  const companies = [
    {
      id: 'nivelia', name: 'Nivelia Reformas', type: 'empresa', gremios: ['reformas', 'albanileria', 'solados'], sistemas: ['tradicional', 'ytong'],
      zona: 'Palma', size: '6-20', years: 14, plan: 'vip', verified: true, available: false,
      status: 'Agenda 2027 completa', hue: 158, joined: daysAgo(210), web: 'nivelia-reformas.example',
      about: 'Reformas integrales de vivienda y locales en Palma y alrededores. Equipo propio de albañilería y alicatado, y socios de confianza para el resto de oficios.',
      services: ['Reforma integral de vivienda', 'Baños y cocinas', 'Locales comerciales', 'Alicatados y solados'],
    },
    {
      id: 'tubex', name: 'Tubex Fontanería', type: 'empresa', gremios: ['fontaneria', 'climatizacion'], sistemas: ['tradicional'],
      zona: 'Marratxí', size: '2-5', years: 9, plan: 'premium', verified: true, available: true,
      status: 'Disponible en enero', hue: 196, joined: daysAgo(180), web: 'tubex.example',
      about: 'Fontanería y calefacción para reformas. Trabajamos con empresas que necesitan un fontanero que cumpla fechas y deje la instalación probada y documentada.',
      services: ['Instalación de baños y cocinas', 'Calefacción y suelo radiante', 'Detección de fugas', 'Boletines y certificados'],
    },
    {
      id: 'voltia', name: 'Voltia Instalaciones', type: 'empresa', gremios: ['electricidad'], sistemas: ['tradicional', 'steel-frame'],
      zona: 'Inca', size: '6-20', years: 11, plan: 'premium', verified: true, available: true,
      status: 'Disponible', hue: 48, joined: daysAgo(160), web: 'voltia.example',
      about: 'Instalaciones eléctricas en vivienda, locales y naves. Boletín, legalización y proyecto incluidos cuando hace falta.',
      services: ['Instalación eléctrica completa', 'Cuadros y legalizaciones', 'Puntos de recarga', 'Iluminación de locales'],
    },
    {
      id: 'ivan-roca', name: 'Iván Roca · Albañil', type: 'autonomo', gremios: ['albanileria', 'solados'], sistemas: ['tradicional'],
      zona: 'Llucmajor', size: '1', years: 17, plan: 'gratis', verified: true, available: true,
      status: 'Disponible ya', hue: 18, joined: daysAgo(95), web: '',
      about: 'Oficial de primera autónomo. Tabiquería, alicatado y baños completos. Trabajo solo o me sumo a tu cuadrilla por obra.',
      services: ['Baños completos', 'Alicatado y solado', 'Tabiquería', 'Remates y repasos'],
    },
    {
      id: 'brava', name: 'Brava Construcciones', type: 'empresa', gremios: ['obra-nueva', 'reformas', 'estructuras'], sistemas: ['tradicional', 'hormigon-modular'],
      zona: 'Calvià', size: '21-50', years: 22, plan: 'vip', verified: true, available: false,
      status: 'Buscando cuadrillas', hue: 265, joined: daysAgo(240), web: 'brava-construcciones.example',
      about: 'Constructora de vivienda unifamiliar y rehabilitación en el suroeste de la isla. Tenemos más obra de la que podemos absorber y buscamos empresas serias para repartirla.',
      services: ['Vivienda unifamiliar', 'Rehabilitación de edificios', 'Estructura y cerramientos', 'Dirección de obra'],
    },
    {
      id: 'hormipilar', name: 'Hormipilar Estructuras', type: 'empresa', gremios: ['estructuras', 'obra-nueva'], sistemas: ['tradicional', 'hormigon-modular'],
      zona: 'Manacor', size: '21-50', years: 19, plan: 'vip', verified: true, available: true,
      status: 'Hueco en marzo', hue: 140, joined: daysAgo(200), web: 'hormipilar.example',
      about: 'Estructuras de hormigón armado y cimentaciones para promotoras y constructoras del Llevant.',
      services: ['Cimentaciones', 'Estructura de hormigón', 'Muros y losas', 'Encofrados'],
    },
    {
      id: 'cubernor', name: 'Cubernor Cubiertas', type: 'empresa', gremios: ['cubiertas'], sistemas: ['tradicional', 'madera'],
      zona: 'Sóller', size: '6-20', years: 13, plan: 'premium', verified: true, available: true,
      status: 'Disponible', hue: 340, joined: daysAgo(120), web: 'cubernor.example',
      about: 'Tejados de teja árabe, cubiertas planas e impermeabilizaciones en la Serra. Trabajo en altura con medios propios y garantía por escrito.',
      services: ['Tejado de teja árabe', 'Cubierta plana', 'Impermeabilización', 'Canalones y bajantes'],
    },
    {
      id: 'pladuria', name: 'Pladuria', type: 'empresa', gremios: ['pladur', 'pintura'], sistemas: ['tradicional', 'steel-frame', 'paneles'],
      zona: 'Palma', size: '2-5', years: 7, plan: 'gratis', verified: false, available: true,
      status: 'Disponible', hue: 285, joined: daysAgo(60), web: '',
      about: 'Tabiquería seca, techos y trasdosados. Montaje rápido y limpio para reformas y locales.',
      services: ['Tabiques y trasdosados', 'Techos continuos y registrables', 'Aislamiento acústico'],
    },
    {
      id: 'taller-olmo', name: 'Taller Olmo Carpintería', type: 'empresa', gremios: ['carpinteria'], sistemas: ['tradicional', 'madera'],
      zona: 'Pollença', size: '2-5', years: 26, plan: 'gratis', verified: true, available: true,
      status: 'Disponible', hue: 30, joined: daysAgo(75), web: 'tallerolmo.example',
      about: 'Carpintería a medida: persianas mallorquinas, puertas, armarios y entramado de madera. Taller propio y montaje en obra.',
      services: ['Persianas mallorquinas', 'Puertas y armarios', 'Entramado de madera', 'Restauración'],
    },
    {
      id: 'climasur', name: 'Climasur', type: 'empresa', gremios: ['climatizacion', 'fontaneria'], sistemas: ['tradicional'],
      zona: 'Santanyí', size: '6-20', years: 12, plan: 'premium', verified: true, available: false,
      status: 'Completos hasta febrero', hue: 172, joined: daysAgo(140), web: 'climasur.example',
      about: 'Aerotermia, suelo radiante y aire acondicionado por conductos en vivienda y pequeño terciario del Migjorn.',
      services: ['Aerotermia', 'Suelo radiante', 'Aire por conductos', 'Mantenimiento'],
    },
    {
      id: 'teso', name: 'Teso Excavaciones', type: 'empresa', gremios: ['excavaciones', 'piscinas'], sistemas: ['tradicional'],
      zona: 'Felanitx', size: '6-20', years: 15, plan: 'gratis', verified: true, available: true,
      status: 'Disponible', hue: 95, joined: daysAgo(88), web: '',
      about: 'Movimientos de tierra, vaciados para piscinas y zanjas con maquinaria propia. Gestión de residuos incluida.',
      services: ['Vaciados y desmontes', 'Excavación de piscinas', 'Zanjas y canalizaciones', 'Transporte de tierras'],
    },
    {
      id: 'alucris', name: 'Alucris Aluminio y Cristal', type: 'empresa', gremios: ['cristaleria', 'cerrajeria'], sistemas: ['tradicional', 'paneles'],
      zona: 'Alcúdia', size: '2-5', years: 10, plan: 'gratis', verified: true, available: true,
      status: 'Disponible', hue: 208, joined: daysAgo(110), web: 'alucris.example',
      about: 'Ventanas de aluminio y PVC, cerramientos y mamparas. Fabricación propia y montaje en toda la isla.',
      services: ['Ventanas con rotura de puente térmico', 'Cerramientos de terraza', 'Mamparas', 'Barandillas de vidrio'],
    },
    {
      id: 'marga-soler', name: 'Marga Soler · Pintura', type: 'autonomo', gremios: ['pintura'], sistemas: ['tradicional'],
      zona: 'Andratx', size: '1', years: 8, plan: 'gratis', verified: false, available: true,
      status: 'Disponible ya', hue: 320, joined: daysAgo(30), web: '',
      about: 'Pintora autónoma. Interior de viviendas, alisado de paredes y lacados. Entrego la casa limpia.',
      services: ['Pintura interior', 'Alisado y quitar gotelé', 'Lacado de puertas'],
    },
    {
      id: 'rapidex', name: 'Rapidex Obras', type: 'empresa', gremios: ['reformas'], sistemas: ['tradicional'],
      zona: 'Palma', size: '2-5', years: 3, plan: 'gratis', verified: false, available: true,
      status: 'Disponible', hue: 0, joined: daysAgo(45), web: '',
      about: 'Reformas rápidas de pisos.',
      services: ['Reformas de pisos'],
    },
  ].map((c) => ({ logo: null, phone: '', email: '', signed: c.joined, signedBy: '', ...c, cover: FOTOS[c.id]?.[0] ? foto(FOTOS[c.id][0]) : null, gallery: (FOTOS[c.id] || []).slice(1).map(foto) }));

  const reviews = [
    ['nivelia', 'tubex', 5, 'Nos pasaron una reforma de baño con el presupuesto y las medidas ya cerradas. Todo era tal cual nos lo contaron.', 'Reforma de baño', 40],
    ['nivelia', 'alucris', 5, 'Pagan cuando dicen y avisan de los cambios antes de que lleguen a obra.', 'Cerramiento de terraza', 85],
    ['nivelia', 'ivan-roca', 4, 'Obra bien organizada. El planning se movió una semana, pero avisaron con tiempo.', 'Alicatado de cocina', 120],
    ['tubex', 'nivelia', 5, 'Instalación probada y fotos de todo antes de tapar. Así da gusto.', 'Baño completo en piso', 22],
    ['tubex', 'climasur', 5, 'Vinieron el día acordado y dejaron el cuarto de calderas mejor que estaba.', 'Suelo radiante', 64],
    ['tubex', 'ivan-roca', 4, 'Buen fontanero y claro con los precios desde el primer día.', 'Reforma de baño', 100],
    ['voltia', 'brava', 5, 'Boletín y legalización sin tener que perseguirles. Repetiremos.', 'Instalación en local', 35],
    ['voltia', 'marga-soler', 4, 'Coordinación fácil: sabían cuándo entraba yo a pintar y lo respetaron.', 'Vivienda en Inca', 70],
    ['ivan-roca', 'nivelia', 5, 'Alicatado fino y sin un solo repaso. Dice la verdad con los plazos.', 'Baño en Llucmajor', 18],
    ['ivan-roca', 'tubex', 5, 'Limpio, puntual y deja el trabajo preparado para el siguiente oficio.', 'Baño completo', 52],
    ['brava', 'hormipilar', 5, 'Certificaciones claras y pago a 30 días como firmamos.', 'Estructura de chalet', 28],
    ['brava', 'voltia', 4, 'Obra grande y exigente, pero muy bien dirigida.', 'Rehabilitación de edificio', 90],
    ['brava', 'teso', 5, 'Nos contrataron como socio para tres vaciados seguidos. Trato de diez.', 'Vaciado de sótano', 130],
    ['hormipilar', 'brava', 5, 'Estructura entregada dos días antes de lo previsto y replanteo perfecto.', 'Chalet en Santa Ponça', 26],
    ['hormipilar', 'teso', 5, 'Equipo serio. Lo que dicen por teléfono es lo que luego ves en obra.', 'Cimentación de nave', 77],
    ['cubernor', 'nivelia', 5, 'Tejado nuevo en nueve días y con garantía por escrito.', 'Cubierta de teja', 58],
    ['cubernor', 'brava', 4, 'Buen trabajo en altura y documentación de seguridad al día.', 'Impermeabilización', 104],
    ['pladuria', 'taller-olmo', 4, 'Techos rectos y rápidos. Faltó recoger algo de material al final.', 'Local en Palma', 44],
    ['pladuria', 'climasur', 5, 'Dejaron los registros justo donde los necesitábamos.', 'Techo registrable', 81],
    ['taller-olmo', 'climasur', 5, 'Carpintería de las de antes. Las persianas encajaron al milímetro.', 'Persianas mallorquinas', 39],
    ['taller-olmo', 'pladuria', 5, 'Honestos con el plazo: dijeron tres semanas y fueron tres semanas.', 'Puertas de local', 92],
    ['climasur', 'taller-olmo', 5, 'Aerotermia funcionando a la primera y cliente encantado.', 'Vivienda en Santanyí', 33],
    ['climasur', 'tubex', 4, 'Muy buenos técnicos. Agenda apretada, hay que reservar con tiempo.', 'Suelo radiante', 115],
    ['teso', 'hormipilar', 5, 'Vaciado limpio y sin sorpresas en la medición.', 'Excavación de sótano', 49],
    ['teso', 'brava', 4, 'Maquinaria propia y maquinistas con oficio.', 'Zanjas de saneamiento', 98],
    ['alucris', 'nivelia', 5, 'Midieron ellos, fabricaron ellos y montaron ellos. Cero problemas.', 'Ventanas de piso', 61],
    ['alucris', 'ivan-roca', 4, 'Buen remate con el alicatado. Volvería a coincidir con ellos.', 'Mampara y ventana', 125],
    ['marga-soler', 'voltia', 5, 'Paredes perfectas y casa limpia al terminar.', 'Piso en Andratx', 20],
    ['rapidex', 'tubex', 2, 'Nos pasaron la obra con un presupuesto que no cuadraba con lo que había.', 'Piso en Palma', 25],
    ['rapidex', 'alucris', 3, 'El trabajo salió, pero cambiaron las fechas tres veces sin avisar.', 'Cambio de ventanas', 31],
    ['rapidex', 'ivan-roca', 2, 'Tardaron dos meses en pagar lo acordado.', 'Reforma de cocina', 38],
  ].map(([to, from, stars, text, job, d], i) => ({ id: 'r' + (i + 1), to, from, stars, text, job, date: daysAgo(d) }));

  const jobs = [
    {
      id: 'bano-piso-palma', kind: 'paso', title: 'Reforma completa de baño en piso', gremio: 'reformas',
      zona: 'Palma', budget: '6.500 – 8.000 €', start: 'Enero de 2027', mode: 'comision', commission: 8,
      by: 'nivelia', status: 'abierto', date: daysAgo(2),
      desc: 'Cliente nuestro de hace años. Baño de 5 m²: cambiar bañera por plato de ducha, alicatado completo, sanitarios y mueble. Ya está medido. No podemos hacerlo porque tenemos la agenda de 2027 completa y no queremos perder al cliente.',
      applicants: [
        { by: 'tubex', msg: 'Lo podemos empezar la segunda semana de enero. Hacemos nosotros la fontanería y contamos con albañil de confianza.', date: daysAgo(1) },
        { by: 'ivan-roca', msg: 'Hago baños completos. Tengo hueco desde el día 11 y puedo ir a ver el piso esta semana.', date: daysAgo(1) },
      ],
    },
    {
      id: 'chalet-santa-ponca', kind: 'paso', title: 'Chalet unifamiliar de 180 m², obra completa', gremio: 'obra-nueva',
      zona: 'Calvià', budget: '240.000 – 280.000 €', start: 'Marzo de 2027', mode: 'socio', commission: null,
      by: 'brava', status: 'abierto', date: daysAgo(4),
      desc: 'Proyecto visado y licencia concedida en Santa Ponça. No podemos absorberlo con nuestros equipos. Buscamos una constructora seria para llevarlo como socio estratégico: nosotros mantenemos la relación con el cliente y la dirección, tú ejecutas.',
      applicants: [{ by: 'nivelia', msg: 'Nos interesa si el arranque puede pasar a mayo. Podemos enseñaros dos obras similares.', date: daysAgo(3) }],
    },
    {
      id: 'oficiales-albanileria-palma', kind: 'personal', title: 'Busco 2 oficiales de albañilería para 4 meses', gremio: 'albanileria',
      zona: 'Palma', budget: 'A convenir por jornada', start: 'Inmediato', mode: 'socio', commission: null,
      by: 'brava', status: 'abierto', date: daysAgo(1),
      desc: 'Rehabilitación de edificio en Santa Catalina. Necesitamos dos oficiales de primera, autónomos o de empresa, para tabiquería y recibidos.',
      applicants: [],
    },
    {
      id: 'banos-hotel-alcudia', kind: 'paso', title: 'Baños de un hotel: 24 unidades', gremio: 'reformas',
      zona: 'Alcúdia', budget: '150.000 – 180.000 €', start: 'Noviembre de 2027', mode: 'socio', commission: null,
      by: 'brava', status: 'abierto', date: daysAgo(3),
      desc: 'Nos piden la reforma completa de un hotel y no podemos con todo. Buscamos dos o tres socios para estudiar juntos los baños y acordar quién coordina, qué ejecuta cada uno y cómo se cobra.',
      applicants: [],
    },
    {
      id: 'electricidad-local-inca', kind: 'paso', title: 'Instalación eléctrica en local de 120 m²', gremio: 'electricidad',
      zona: 'Inca', budget: '9.000 – 11.000 €', start: 'Febrero de 2027', mode: 'comision', commission: 10,
      by: 'voltia', status: 'abierto', date: daysAgo(5),
      desc: 'Local para clínica dental. Proyecto hecho. Se nos solapa con otra obra y preferimos pasarlo a un instalador del club antes que decirle que no al cliente.',
      applicants: [],
    },
    {
      id: 'tejado-fornalutx', kind: 'paso', title: 'Tejado de teja árabe en vivienda, 140 m²', gremio: 'cubiertas',
      zona: 'Fornalutx', budget: '18.000 – 22.000 €', start: 'Abril de 2027', mode: 'socio', commission: null,
      by: 'cubernor', status: 'abierto', date: daysAgo(6),
      desc: 'Retirada de teja vieja, aislamiento y teja nueva. Nos coincide con dos comunidades. Buscamos cuadrilla de cubiertas para ejecutarlo con nuestra dirección y nuestros medios de seguridad.',
      applicants: [],
    },
    {
      id: 'pintura-promocion-manacor', kind: 'personal', title: 'Pintura interior de 6 viviendas', gremio: 'pintura',
      zona: 'Manacor', budget: '14.000 – 16.000 €', start: 'Febrero de 2027', mode: 'socio', commission: null,
      by: 'hormipilar', status: 'abierto', date: daysAgo(3),
      desc: 'Promoción de 6 viviendas terminando tabiquería. Buscamos empresa de pintura o dos autónomos que trabajen juntos. Material a nuestro cargo.',
      applicants: [],
    },
    {
      id: 'aerotermia-ses-salines', kind: 'paso', title: 'Aerotermia y suelo radiante en vivienda', gremio: 'climatizacion',
      zona: 'Ses Salines', budget: '21.000 – 25.000 €', start: 'Marzo de 2027', mode: 'comision', commission: 6,
      by: 'climasur', status: 'abierto', date: daysAgo(7),
      desc: 'Vivienda de 160 m² en reforma. Estudio térmico hecho. Estamos completos hasta febrero y el cliente no puede esperar.',
      applicants: [],
    },
    {
      id: 'ventanas-casco-antiguo', kind: 'paso', title: 'Cambio de 9 ventanas de aluminio', gremio: 'cristaleria',
      zona: 'Palma', budget: '7.200 €', start: 'Diciembre de 2026', mode: 'socio', commission: null,
      by: 'nivelia', status: 'asignado', assignedTo: 'alucris', date: daysAgo(24),
      desc: 'Piso en el casco antiguo dentro de una reforma integral nuestra. Ventanas con rotura de puente térmico y persiana motorizada.',
      applicants: [{ by: 'alucris', msg: 'Medimos el lunes y fabricamos en diez días.', date: daysAgo(23) }],
    },
  ].map((j) => ({ assignedTo: null, rated: false, ...j }));

  const threads = [
    {
      id: 't-tubex', a: 'nivelia', b: 'tubex',
      msgs: [
        { from: 'tubex', text: 'Hola. He visto el baño de Palma que habéis publicado. ¿El plato de ducha lo pone el cliente o va en el presupuesto?', date: daysAgo(1) },
        { from: 'nivelia', text: 'Va todo en el presupuesto. Te paso las medidas y las fotos esta tarde.', date: daysAgo(1) },
      ],
    },
    {
      id: 't-brava', a: 'nivelia', b: 'brava',
      msgs: [{ from: 'brava', text: 'Gracias por apuntaros al chalet de Santa Ponça. ¿Podéis enseñarnos una obra parecida que tengáis en marcha?', date: daysAgo(2) }],
    },
  ];

  // Comunidad: `by` es un socio o 'club' para los avisos del equipo.
  const posts = [
    {
      id: 'p1', by: 'club', cat: 'avisos', date: daysAgo(6), likes: ['nivelia', 'tubex', 'brava', 'ivan-roca', 'cubernor'],
      text: 'Ya estamos en marcha. Primera fase: reunir a los primeros socios. Completad vuestra ficha con oficio, zona y disponibilidad para que sepamos a quién llamar cuando surja una obra.',
      comments: [{ by: 'brava', text: 'Ficha completa. Nosotros ya tenemos dos obras para repartir.', date: daysAgo(5) }],
    },
    {
      id: 'p2', by: 'brava', cat: 'dudas', date: daysAgo(3), likes: ['taller-olmo', 'nivelia'],
      text: 'Nos piden una casa de entramado de madera y nosotros siempre hemos construido en hormigón. ¿Algún socio con experiencia que nos deje visitar una obra suya?',
      comments: [
        { by: 'taller-olmo', text: 'Tenemos una en marcha en Pollença. Venid el jueves por la mañana y os la enseño.', date: daysAgo(3) },
        { by: 'cubernor', text: 'Si hace falta, la cubierta sobre madera la hemos hecho varias veces.', date: daysAgo(2) },
      ],
    },
    {
      id: 'p3', by: 'nivelia', cat: 'compras', date: daysAgo(2), likes: ['tubex', 'pladuria', 'ivan-roca', 'climasur'],
      text: '¿Quién necesita aislamiento este trimestre? Nosotros tenemos tres obras. Si juntamos varias pedimos oferta por el volumen total y organizamos entregas por obra.',
      comments: [{ by: 'pladuria', text: 'Me apunto con unos 300 m² de lana mineral.', date: daysAgo(1) }],
    },
    {
      id: 'p4', by: 'ivan-roca', cat: 'agenda', date: daysAgo(1), likes: ['nivelia'],
      text: 'Se retrasa una licencia y me quedan tres semanas libres desde el 11 de enero. Puedo asumir alicatado y tabiquería en Llucmajor, Palma y Marratxí.',
      comments: [],
    },
    {
      id: 'p5', by: 'cubernor', cat: 'obras', date: hoursAgo(9), likes: ['brava', 'taller-olmo', 'nivelia', 'hormipilar', 'alucris', 'tubex'], photo: 'img/obra/tejado.webp',
      text: 'Terminada la cubierta de teja árabe en Sóller: 160 m², aislamiento nuevo y canalones de zinc. El cliente nos ha dado permiso para enseñarla.',
      comments: [{ by: 'nivelia', text: 'Qué remate en el alero. Buen trabajo.', date: hoursAgo(6) }],
    },
  ].map((p) => ({ photo: null, ...p }));

  // Solicitudes de clientes que incluye el equipo del club.
  const clientReqs = [
    {
      id: 'c1', title: 'Reforma integral de piso de 90 m²', gremio: 'reformas', zona: 'Palma', budget: '45.000 – 60.000 €', when: 'Primavera de 2027',
      origin: 'Web del club', date: hoursAgo(5), takers: [],
      desc: 'Piso de los años 70 en el Eixample. Quieren cambiar distribución, instalaciones completas, cocina y dos baños. Tienen plano y fotos.',
    },
    {
      id: 'c2', title: 'Ampliación de vivienda con entramado de madera', gremio: 'obra-nueva', zona: 'Pollença', budget: '70.000 – 90.000 €', when: 'Verano de 2027',
      origin: 'Arquitecto colaborador', date: hoursAgo(20), takers: ['taller-olmo'],
      desc: 'Ampliación de 45 m² en planta baja con estructura de madera. Proyecto básico hecho por el arquitecto de la familia.',
    },
    {
      id: 'c3', title: 'Rehabilitación de fachada en comunidad de 12 vecinos', gremio: 'albanileria', zona: 'Palma', budget: '38.000 – 46.000 €', when: 'Febrero de 2027',
      origin: 'Administrador de fincas', date: daysAgo(3), takers: [], wants: ['brava', 'ivan-roca'],
      desc: 'Fachada principal y patio interior. Hay informe de la inspección técnica. La comunidad quiere tres presupuestos comparables.',
    },
    {
      id: 'c4', title: 'Cambio de cubierta en casa de pueblo', gremio: 'cubiertas', zona: 'Sineu', budget: '16.000 – 20.000 €', when: 'Abril de 2027',
      origin: 'Web del club', date: daysAgo(4), takers: ['cubernor'],
      desc: 'Casa de 120 m² de planta. Teja árabe sobre cañizo en mal estado. Quieren aislar y recuperar la teja que se pueda.',
    },
    {
      id: 'c5', title: 'Piscina de 8 × 4 m en finca', gremio: 'piscinas', zona: 'Santanyí', budget: '32.000 – 40.000 €', when: 'Antes del verano',
      origin: 'Web del club', date: daysAgo(6), takers: [],
      desc: 'Finca rústica con licencia en trámite. Piscina de obra con borde de piedra y depuración salina.',
    },
    {
      id: 'c6', title: 'Reforma de dos baños', gremio: 'reformas', zona: 'Marratxí', budget: '12.000 – 15.000 €', when: 'Enero de 2027',
      origin: 'Web del club', date: daysAgo(8), takers: ['nivelia'],
      desc: 'Adosado de 2005. Cambiar bañeras por platos de ducha y renovar alicatado y sanitarios.',
    },
  ];

  // Días en la hora de quien mira, para que el calendario de ejemplo siempre tenga algo cerca.
  const dia = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const cita = (x) => ({ tipo: 'socio', para: 'todos', detalle: '', dura: 60, lugar: '', enlace: '', inv: [], van: [x.by], noVan: [], cancelada: false, ...x });
  const events = [
    cita({ id: 'e1', by: 'brava', tipo: 'club', title: 'Desayuno de socios', fecha: dia(2), hora: '08:00', dura: 90, lugar: 'Cafetería del polígono, Marratxí', van: ['brava', 'tubex', 'voltia', 'nivelia'], detalle: 'Para conocernos los que acabamos de entrar. Cada uno cuenta en dos minutos qué hace y qué le falta.' }),
    cita({ id: 'e2', by: 'nivelia', para: 'yo', title: 'Medir la cocina de Son Espanyolet', fecha: dia(1), hora: '09:30', lugar: 'Palma' }),
    cita({ id: 'e3', by: 'tubex', para: 'invitados', title: 'Ver los dos baños antes de presupuestar', fecha: dia(3), hora: '16:00', lugar: 'Palma', inv: ['nivelia'], detalle: 'Quedamos en el portal y subimos juntos. Llevo el plano de las bajantes.' }),
    cita({ id: 'e4', by: 'cubernor', title: 'Pedido conjunto de teja y aislante', fecha: dia(6), hora: '19:00', enlace: 'https://meet.google.com/', van: ['cubernor', 'brava'], detalle: 'Si pedimos entre varios, sale mejor de precio. Trae cuántos metros necesitas.' }),
    cita({ id: 'e5', by: 'nivelia', para: 'yo', title: 'Entrega de llaves en Santa Catalina', fecha: dia(8), hora: '12:00', lugar: 'Palma' }),
    cita({ id: 'e6', by: 'brava', tipo: 'club', title: 'Reunión mensual del club', fecha: dia(13), hora: '18:30', dura: 90, lugar: 'Palma', van: ['brava', 'cubernor', 'voltia'] }),
    cita({ id: 'e7', by: 'brava', title: 'Visita a obra: estructura de hormigón', fecha: dia(-5), hora: '10:00', dura: 120, lugar: 'Llucmajor', van: ['brava', 'nivelia', 'hormipilar'] }),
  ];

  return { v: 2, me: null, companies, reviews, jobs, threads, posts, clientReqs, events };
}
