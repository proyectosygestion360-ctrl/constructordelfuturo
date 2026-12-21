// Catálogos y datos de ejemplo del Club del Constructor.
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
];

export const PROVINCIAS = [
  'A Coruña', 'Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Barcelona',
  'Bizkaia', 'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ceuta', 'Ciudad Real', 'Córdoba',
  'Cuenca', 'Gipuzkoa', 'Girona', 'Granada', 'Guadalajara', 'Huelva', 'Huesca', 'Illes Balears', 'Jaén',
  'La Rioja', 'Las Palmas', 'León', 'Lleida', 'Lugo', 'Madrid', 'Málaga', 'Melilla', 'Murcia', 'Navarra',
  'Ourense', 'Palencia', 'Pontevedra', 'Salamanca', 'Santa Cruz de Tenerife', 'Segovia', 'Sevilla', 'Soria',
  'Tarragona', 'Teruel', 'Toledo', 'Valencia', 'Valladolid', 'Zamora', 'Zaragoza',
];

export const SIZES = [
  { id: '1', name: 'Solo yo' },
  { id: '2-5', name: 'De 2 a 5 personas' },
  { id: '6-20', name: 'De 6 a 20 personas' },
  { id: '21-50', name: 'De 21 a 50 personas' },
  { id: '50+', name: 'Más de 50 personas' },
];

// Los beneficios de Premium y VIP son una propuesta inicial, pendiente de validar.
export const PLANS = [
  {
    id: 'gratis', name: 'Gratis', tag: 'Para entrar hoy', price: '0 €', priceNote: 'para siempre',
    perks: ['Tu ficha de empresa con fotos y web', 'Apareces en el directorio de socios', 'Te apuntas a los trabajos del tablón', 'Recibes y das valoraciones'],
  },
  {
    id: 'premium', name: 'Premium', tag: 'Para captar más obra', price: 'Próximamente', priceNote: 'precio por definir',
    perks: ['Todo lo del plan Gratis', 'Sales destacado en el directorio', 'Aviso de trabajos de tu gremio y tu zona', 'Sello Premium en tu ficha'],
  },
  {
    id: 'vip', name: 'VIP', tag: 'Para los que mueven el club', price: 'Próximamente', priceNote: 'precio por definir',
    perks: ['Todo lo del plan Premium', 'Primeras posiciones del directorio', 'Prioridad como socio estratégico', 'Sello VIP en tu ficha'],
  },
];

const daysAgo = (n) => new Date(Date.now() - n * 864e5).toISOString();

export function seed() {
  const companies = [
    {
      id: 'nivelia', name: 'Nivelia Reformas', type: 'empresa', gremios: ['reformas', 'albanileria', 'solados'],
      provincia: 'Valencia', ciudad: 'Valencia', size: '6-20', years: 14, plan: 'vip', verified: true, available: false,
      status: 'Agenda 2027 completa', hue: 212, joined: daysAgo(210), web: 'nivelia-reformas.example',
      about: 'Reformas integrales de vivienda y locales en Valencia y área metropolitana. Equipo propio de albañilería y alicatado, y socios de confianza para el resto de oficios.',
      services: ['Reforma integral de vivienda', 'Baños y cocinas', 'Locales comerciales', 'Alicatados y solados'],
    },
    {
      id: 'tubex', name: 'Tubex Fontanería', type: 'empresa', gremios: ['fontaneria', 'climatizacion'],
      provincia: 'Valencia', ciudad: 'Paterna', size: '2-5', years: 9, plan: 'premium', verified: true, available: true,
      status: 'Disponible en enero', hue: 196, joined: daysAgo(180), web: 'tubex.example',
      about: 'Fontanería y calefacción para reformas. Trabajamos con empresas de reforma que necesitan un fontanero que cumpla fechas y deje la instalación probada y documentada.',
      services: ['Instalación de baños y cocinas', 'Calefacción y suelo radiante', 'Detección de fugas', 'Boletines y certificados'],
    },
    {
      id: 'voltia', name: 'Voltia Instalaciones', type: 'empresa', gremios: ['electricidad'],
      provincia: 'Madrid', ciudad: 'Getafe', size: '6-20', years: 11, plan: 'premium', verified: true, available: true,
      status: 'Disponible', hue: 48, joined: daysAgo(160), web: 'voltia.example',
      about: 'Instalaciones eléctricas en vivienda, locales y naves. Boletín, legalización y proyecto incluidos cuando hace falta.',
      services: ['Instalación eléctrica completa', 'Cuadros y legalizaciones', 'Puntos de recarga', 'Iluminación de locales'],
    },
    {
      id: 'ivan-roca', name: 'Iván Roca · Albañil', type: 'autonomo', gremios: ['albanileria', 'solados'],
      provincia: 'Valencia', ciudad: 'Torrent', size: '1', years: 17, plan: 'gratis', verified: true, available: true,
      status: 'Disponible ya', hue: 18, joined: daysAgo(95), web: '',
      about: 'Oficial de primera autónomo. Tabiquería, alicatado y baños completos. Trabajo solo o me sumo a tu cuadrilla por obra.',
      services: ['Baños completos', 'Alicatado y solado', 'Tabiquería', 'Remates y repasos'],
    },
    {
      id: 'brava', name: 'Brava Construcciones', type: 'empresa', gremios: ['obra-nueva', 'reformas', 'estructuras'],
      provincia: 'Madrid', ciudad: 'Madrid', size: '21-50', years: 22, plan: 'vip', verified: true, available: false,
      status: 'Buscando cuadrillas', hue: 265, joined: daysAgo(240), web: 'brava-construcciones.example',
      about: 'Constructora de vivienda unifamiliar y rehabilitación de edificios en la Comunidad de Madrid. Tenemos más obra de la que podemos absorber y buscamos empresas serias para repartirla.',
      services: ['Vivienda unifamiliar', 'Rehabilitación de edificios', 'Estructura y cerramientos', 'Dirección de obra'],
    },
    {
      id: 'hormipilar', name: 'Hormipilar Estructuras', type: 'empresa', gremios: ['estructuras', 'obra-nueva'],
      provincia: 'Zaragoza', ciudad: 'Zaragoza', size: '21-50', years: 19, plan: 'vip', verified: true, available: true,
      status: 'Hueco en marzo', hue: 150, joined: daysAgo(200), web: 'hormipilar.example',
      about: 'Estructuras de hormigón armado y cimentaciones para promotoras y constructoras del valle del Ebro.',
      services: ['Cimentaciones', 'Estructura de hormigón', 'Muros y losas', 'Encofrados'],
    },
    {
      id: 'cubernor', name: 'Cubernor Cubiertas', type: 'empresa', gremios: ['cubiertas'],
      provincia: 'Bizkaia', ciudad: 'Barakaldo', size: '6-20', years: 13, plan: 'premium', verified: true, available: true,
      status: 'Disponible', hue: 340, joined: daysAgo(120), web: 'cubernor.example',
      about: 'Tejados, cubiertas planas e impermeabilizaciones. Trabajo en altura con medios propios y garantía por escrito.',
      services: ['Tejado de teja y pizarra', 'Cubierta plana', 'Impermeabilización', 'Canalones y bajantes'],
    },
    {
      id: 'pladuria', name: 'Pladuria', type: 'empresa', gremios: ['pladur', 'pintura'],
      provincia: 'Sevilla', ciudad: 'Dos Hermanas', size: '2-5', years: 7, plan: 'gratis', verified: false, available: true,
      status: 'Disponible', hue: 285, joined: daysAgo(60), web: '',
      about: 'Tabiquería seca, techos y trasdosados. Montaje rápido y limpio para reformas y locales.',
      services: ['Tabiques y trasdosados', 'Techos continuos y registrables', 'Aislamiento acústico'],
    },
    {
      id: 'taller-olmo', name: 'Taller Olmo Carpintería', type: 'empresa', gremios: ['carpinteria'],
      provincia: 'Málaga', ciudad: 'Málaga', size: '2-5', years: 26, plan: 'gratis', verified: true, available: true,
      status: 'Disponible', hue: 30, joined: daysAgo(75), web: 'tallerolmo.example',
      about: 'Carpintería a medida: puertas, armarios, cocinas y tarima. Taller propio y montaje en obra.',
      services: ['Puertas y armarios', 'Cocinas a medida', 'Tarima y parquet', 'Restauración'],
    },
    {
      id: 'climasur', name: 'Climasur', type: 'empresa', gremios: ['climatizacion', 'fontaneria'],
      provincia: 'Málaga', ciudad: 'Marbella', size: '6-20', years: 12, plan: 'premium', verified: true, available: false,
      status: 'Completos hasta febrero', hue: 172, joined: daysAgo(140), web: 'climasur.example',
      about: 'Aerotermia, suelo radiante y aire acondicionado por conductos en vivienda y pequeño terciario.',
      services: ['Aerotermia', 'Suelo radiante', 'Aire por conductos', 'Mantenimiento'],
    },
    {
      id: 'teso', name: 'Teso Excavaciones', type: 'empresa', gremios: ['excavaciones'],
      provincia: 'Barcelona', ciudad: 'Sabadell', size: '6-20', years: 15, plan: 'gratis', verified: true, available: true,
      status: 'Disponible', hue: 95, joined: daysAgo(88), web: '',
      about: 'Movimientos de tierra, vaciados y zanjas con maquinaria propia. Gestión de residuos incluida.',
      services: ['Vaciados y desmontes', 'Zanjas y canalizaciones', 'Demoliciones', 'Transporte de tierras'],
    },
    {
      id: 'alucris', name: 'Alucris Aluminio y Cristal', type: 'empresa', gremios: ['cristaleria', 'cerrajeria'],
      provincia: 'Alicante', ciudad: 'Elche', size: '2-5', years: 10, plan: 'gratis', verified: true, available: true,
      status: 'Disponible', hue: 228, joined: daysAgo(110), web: 'alucris.example',
      about: 'Ventanas de aluminio y PVC, cerramientos y mamparas. Fabricación propia y montaje en toda la provincia.',
      services: ['Ventanas con rotura de puente térmico', 'Cerramientos de terraza', 'Mamparas', 'Barandillas de vidrio'],
    },
    {
      id: 'marga-soler', name: 'Marga Soler · Pintura', type: 'autonomo', gremios: ['pintura'],
      provincia: 'Madrid', ciudad: 'Alcalá de Henares', size: '1', years: 8, plan: 'gratis', verified: false, available: true,
      status: 'Disponible ya', hue: 320, joined: daysAgo(30), web: '',
      about: 'Pintora autónoma. Interior de viviendas, alisado de paredes y lacados. Entrego la casa limpia.',
      services: ['Pintura interior', 'Alisado y quitar gotelé', 'Lacado de puertas'],
    },
    {
      id: 'rapidex', name: 'Rapidex Obras', type: 'empresa', gremios: ['reformas'],
      provincia: 'Barcelona', ciudad: 'Badalona', size: '2-5', years: 3, plan: 'gratis', verified: false, available: true,
      status: 'Disponible', hue: 0, joined: daysAgo(45), web: '',
      about: 'Reformas rápidas de pisos.',
      services: ['Reformas de pisos'],
    },
  ].map((c) => ({ logo: null, cover: null, gallery: [], phone: '', email: '', ...c }));

  const reviews = [
    ['nivelia', 'tubex', 5, 'Nos pasaron una reforma de baño con el presupuesto y las medidas ya cerradas. Todo era tal cual nos lo contaron.', 'Reforma de baño', 40],
    ['nivelia', 'alucris', 5, 'Pagan cuando dicen y avisan de los cambios antes de que lleguen a obra.', 'Cerramiento de terraza', 85],
    ['nivelia', 'ivan-roca', 4, 'Obra bien organizada. El planning se movió una semana, pero avisaron con tiempo.', 'Alicatado de cocina', 120],
    ['tubex', 'nivelia', 5, 'Instalación probada y fotos de todo antes de tapar. Así da gusto.', 'Baño completo en piso', 22],
    ['tubex', 'climasur', 5, 'Vinieron el día acordado y dejaron el cuarto de calderas mejor que estaba.', 'Suelo radiante', 64],
    ['tubex', 'ivan-roca', 4, 'Buen fontanero y claro con los precios desde el primer día.', 'Reforma de baño', 100],
    ['voltia', 'brava', 5, 'Boletín y legalización sin tener que perseguirles. Repetiremos.', 'Instalación en local', 35],
    ['voltia', 'marga-soler', 4, 'Coordinación fácil: sabían cuándo entraba yo a pintar y lo respetaron.', 'Vivienda en Getafe', 70],
    ['ivan-roca', 'nivelia', 5, 'Alicatado fino y sin un solo repaso. Dice la verdad con los plazos.', 'Baño en Torrent', 18],
    ['ivan-roca', 'tubex', 5, 'Limpio, puntual y deja el trabajo preparado para el siguiente oficio.', 'Baño completo', 52],
    ['brava', 'hormipilar', 5, 'Certificaciones claras y pago a 30 días como firmamos.', 'Estructura de chalet', 28],
    ['brava', 'voltia', 4, 'Obra grande y exigente, pero muy bien dirigida.', 'Rehabilitación de edificio', 90],
    ['brava', 'teso', 5, 'Nos contrataron como socio para tres vaciados seguidos. Trato de diez.', 'Vaciado de sótano', 130],
    ['hormipilar', 'brava', 5, 'Estructura entregada dos días antes de lo previsto y replanteo perfecto.', 'Chalet en Las Rozas', 26],
    ['hormipilar', 'teso', 5, 'Equipo serio. Lo que dicen por teléfono es lo que luego ves en obra.', 'Cimentación de nave', 77],
    ['cubernor', 'nivelia', 5, 'Tejado nuevo en nueve días y con garantía por escrito.', 'Cubierta de teja', 58],
    ['cubernor', 'brava', 4, 'Buen trabajo en altura y documentación de seguridad al día.', 'Impermeabilización', 104],
    ['pladuria', 'taller-olmo', 4, 'Techos rectos y rápidos. Faltó recoger algo de material al final.', 'Local en Sevilla', 44],
    ['pladuria', 'climasur', 5, 'Dejaron los registros justo donde los necesitábamos.', 'Techo registrable', 81],
    ['taller-olmo', 'climasur', 5, 'Carpintería de las de antes. Los armarios encajaron al milímetro.', 'Armarios a medida', 39],
    ['taller-olmo', 'pladuria', 5, 'Honestos con el plazo: dijeron tres semanas y fueron tres semanas.', 'Puertas de local', 92],
    ['climasur', 'taller-olmo', 5, 'Aerotermia funcionando a la primera y cliente encantado.', 'Vivienda en Marbella', 33],
    ['climasur', 'tubex', 4, 'Muy buenos técnicos. Agenda apretada, hay que reservar con tiempo.', 'Suelo radiante', 115],
    ['teso', 'hormipilar', 5, 'Vaciado limpio y sin sorpresas en la medición.', 'Excavación de sótano', 49],
    ['teso', 'brava', 4, 'Maquinaria propia y maquinistas con oficio.', 'Zanjas de saneamiento', 98],
    ['alucris', 'nivelia', 5, 'Midieron ellos, fabricaron ellos y montaron ellos. Cero problemas.', 'Ventanas de piso', 61],
    ['alucris', 'ivan-roca', 4, 'Buen remate con el alicatado. Volvería a coincidir con ellos.', 'Mampara y ventana', 125],
    ['marga-soler', 'voltia', 5, 'Paredes perfectas y casa limpia al terminar.', 'Piso en Alcalá', 20],
    ['rapidex', 'tubex', 2, 'Nos pasaron la obra con un presupuesto que no cuadraba con lo que había.', 'Piso en Badalona', 25],
    ['rapidex', 'alucris', 3, 'El trabajo salió, pero cambiaron las fechas tres veces sin avisar.', 'Cambio de ventanas', 31],
    ['rapidex', 'ivan-roca', 2, 'Tardaron dos meses en pagar lo acordado.', 'Reforma de cocina', 38],
  ].map(([to, from, stars, text, job, d], i) => ({ id: 'r' + (i + 1), to, from, stars, text, job, date: daysAgo(d) }));

  const jobs = [
    {
      id: 'bano-piso-valencia', kind: 'paso', title: 'Reforma completa de baño en piso', gremio: 'reformas',
      provincia: 'Valencia', ciudad: 'Valencia', budget: '6.500 – 8.000 €', start: 'Enero de 2027', mode: 'comision', commission: 8,
      by: 'nivelia', status: 'abierto', date: daysAgo(2),
      desc: 'Cliente nuestro de hace años. Baño de 5 m²: cambiar bañera por plato de ducha, alicatado completo, sanitarios y mueble. Ya está medido y presupuestado. No podemos cogerlo porque tenemos la agenda de 2027 completa y no queremos perder al cliente.',
      applicants: [
        { by: 'tubex', msg: 'Lo podemos empezar la segunda semana de enero. Hacemos nosotros la fontanería y contamos con albañil de confianza.', date: daysAgo(1) },
        { by: 'ivan-roca', msg: 'Hago baños completos. Tengo hueco desde el día 11 y puedo ir a ver el piso esta semana.', date: daysAgo(1) },
      ],
    },
    {
      id: 'chalet-pozuelo', kind: 'paso', title: 'Chalet unifamiliar de 180 m², obra completa', gremio: 'obra-nueva',
      provincia: 'Madrid', ciudad: 'Pozuelo de Alarcón', budget: '240.000 – 280.000 €', start: 'Marzo de 2027', mode: 'socio', commission: null,
      by: 'brava', status: 'abierto', date: daysAgo(4),
      desc: 'Proyecto visado y licencia concedida. No podemos absorberlo con nuestros equipos. Buscamos una constructora seria para llevarlo como socio estratégico: nosotros mantenemos la relación con el cliente y la dirección, tú ejecutas.',
      applicants: [{ by: 'nivelia', msg: 'Nos interesa si el arranque puede pasar a mayo. Podemos enseñaros dos obras similares.', date: daysAgo(3) }],
    },
    {
      id: 'oficiales-albanileria-madrid', kind: 'personal', title: 'Busco 2 oficiales de albañilería para 4 meses', gremio: 'albanileria',
      provincia: 'Madrid', ciudad: 'Madrid', budget: 'A convenir por jornada', start: 'Inmediato', mode: 'socio', commission: null,
      by: 'brava', status: 'abierto', date: daysAgo(1),
      desc: 'Rehabilitación de edificio en Chamberí. Necesitamos dos oficiales de primera, autónomos o de empresa, para tabiquería y recibidos. Obra con alta en plataforma de prevención.',
      applicants: [],
    },
    {
      id: 'electricidad-local-getafe', kind: 'paso', title: 'Instalación eléctrica en local de 120 m²', gremio: 'electricidad',
      provincia: 'Madrid', ciudad: 'Leganés', budget: '9.000 – 11.000 €', start: 'Febrero de 2027', mode: 'comision', commission: 10,
      by: 'voltia', status: 'abierto', date: daysAgo(5),
      desc: 'Local para clínica dental. Proyecto hecho. Se nos solapa con otra obra y preferimos pasarlo a un instalador del club antes que decirle que no al cliente.',
      applicants: [],
    },
    {
      id: 'tejado-getxo', kind: 'paso', title: 'Tejado de teja en vivienda, 140 m²', gremio: 'cubiertas',
      provincia: 'Bizkaia', ciudad: 'Getxo', budget: '18.000 – 22.000 €', start: 'Abril de 2027', mode: 'socio', commission: null,
      by: 'cubernor', status: 'abierto', date: daysAgo(6),
      desc: 'Retirada de teja vieja, aislamiento y teja nueva. Nos coincide con dos comunidades. Buscamos cuadrilla de cubiertas para ejecutarlo con nuestra dirección y nuestros medios de seguridad.',
      applicants: [],
    },
    {
      id: 'pintura-promocion-zaragoza', kind: 'personal', title: 'Pintura interior de 6 viviendas', gremio: 'pintura',
      provincia: 'Zaragoza', ciudad: 'Zaragoza', budget: '14.000 – 16.000 €', start: 'Febrero de 2027', mode: 'socio', commission: null,
      by: 'hormipilar', status: 'abierto', date: daysAgo(3),
      desc: 'Promoción de 6 viviendas terminando tabiquería. Buscamos empresa de pintura o dos autónomos que trabajen juntos. Material a nuestro cargo.',
      applicants: [],
    },
    {
      id: 'aerotermia-estepona', kind: 'paso', title: 'Aerotermia y suelo radiante en vivienda', gremio: 'climatizacion',
      provincia: 'Málaga', ciudad: 'Estepona', budget: '21.000 – 25.000 €', start: 'Marzo de 2027', mode: 'comision', commission: 6,
      by: 'climasur', status: 'abierto', date: daysAgo(7),
      desc: 'Vivienda de 160 m² en reforma. Estudio térmico hecho. Estamos completos hasta febrero y el cliente no puede esperar.',
      applicants: [],
    },
    {
      id: 'ventanas-ruzafa', kind: 'paso', title: 'Cambio de 9 ventanas de aluminio', gremio: 'cristaleria',
      provincia: 'Valencia', ciudad: 'Valencia', budget: '7.200 €', start: 'Diciembre de 2026', mode: 'socio', commission: null,
      by: 'nivelia', status: 'asignado', assignedTo: 'alucris', date: daysAgo(24),
      desc: 'Piso en Ruzafa dentro de una reforma integral nuestra. Ventanas con rotura de puente térmico y persiana motorizada.',
      applicants: [{ by: 'alucris', msg: 'Medimos el lunes y fabricamos en diez días.', date: daysAgo(23) }],
    },
  ].map((j) => ({ assignedTo: null, rated: false, ...j }));

  const threads = [
    {
      id: 't-tubex', a: 'nivelia', b: 'tubex',
      msgs: [
        { from: 'tubex', text: 'Hola. He visto el baño de Valencia que habéis publicado. ¿El plato de ducha lo pone el cliente o va en el presupuesto?', date: daysAgo(1) },
        { from: 'nivelia', text: 'Va todo en el presupuesto. Te paso las medidas y las fotos esta tarde.', date: daysAgo(1) },
      ],
    },
    {
      id: 't-brava', a: 'nivelia', b: 'brava',
      msgs: [
        { from: 'brava', text: 'Gracias por apuntaros al chalet de Pozuelo. ¿Podéis enseñarnos una obra parecida que tengáis en marcha?', date: daysAgo(2) },
      ],
    },
  ];

  return { v: 1, me: null, companies, reviews, jobs, threads, notifyPlan: null };
}
