// Reglas y catálogos del club que el servidor necesita conocer.
// Deben coincidir con js/data.js (la web). Si cambias uno, cambia el otro.

export const DECALOGO_VERSION = '2026-12';
/** Las 10 normas, tal como están en la web: van en el correo de bienvenida y en el PDF. */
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

/** Los que reciben los clientes del club. Todos a la vez: ningún plan los ve antes que otro. */
export const DE_PAGO = ['premium', 'vip', 'total'];

// orden: cuánto suben en el directorio.
export const PLANES = {
  gratis: { orden: 0 },
  premium: { orden: 1 },
  vip: { orden: 2 },
  total: { orden: 3 },
};

export const GREMIOS = [
  'reformas', 'albanileria', 'fontaneria', 'electricidad', 'pintura', 'carpinteria', 'pladur', 'climatizacion',
  'cubiertas', 'estructuras', 'solados', 'excavaciones', 'cerrajeria', 'cristaleria', 'obra-nueva', 'piscinas',
];

export const ZONAS = [
  'Palma', 'Alaró', 'Alcúdia', 'Algaida', 'Andratx', 'Ariany', 'Artà', 'Banyalbufar', 'Binissalem', 'Búger', 'Bunyola',
  'Calvià', 'Campanet', 'Campos', 'Capdepera', 'Consell', 'Costitx', 'Deià', 'Escorca', 'Esporles', 'Estellencs',
  'Felanitx', 'Fornalutx', 'Inca', 'Lloret de Vistalegre', 'Lloseta', 'Llubí', 'Llucmajor', 'Manacor',
  'Mancor de la Vall', 'Maria de la Salut', 'Marratxí', 'Montuïri', 'Muro', 'Petra', 'Pollença', 'Porreres',
  'Puigpunyent', 'Sa Pobla', 'Sant Joan', 'Sant Llorenç des Cardassar', 'Santa Eugènia', 'Santa Margalida',
  'Santa Maria del Camí', 'Santanyí', 'Selva', 'Sencelles', 'Ses Salines', 'Sineu', 'Sóller', 'Son Servera',
  'Valldemossa', 'Vilafranca de Bonany',
];

/** El club tiene un solo administrador: la empresa que lo lleva. De los correos configurados se queda con el suyo (o con el primero). */
export const unicoAdmin = (correos) => (correos.find((c) => c.replace(/[^a-z0-9]/g, '').includes('proyectosygestion')) || correos[0] || '');

/** Los municipios a los que se desplaza una empresa. El suyo va siempre. */
export const leerZonas = (d) => { const l = Array.isArray(d.zonas) ? d.zonas : []; return ZONAS.filter((z) => z === d.zona || l.includes(z)); };
