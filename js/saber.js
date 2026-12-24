// Lo que hay que saber antes de cada obra: precio orientativo, permiso y qué contar. Lo usan las páginas de /reformas y sus copias en Next.js.
// Los precios NO son del club: son los que publican otras webs, con su enlace. Si cambian, se cambian aquí.
export const F = {
  guia: ['mallorca.com', 'https://www.mallorca.com/es/consejos/inmobiliaria/construir-reformar/reforma-integral-mallorca-costes'],
  imperial: ['Imperial Properties', 'https://www.imperial-properties.com/es/blog/costes-reforma-mallorca-2026-guia-completa'],
  tejado: ['Habitissimo', 'https://habitissimo.es/presupuestos/tejados/illes-balears/palma-de-mallorca'],
  casa: ['mallorca.com', 'https://www.mallorca.com/en/advice/property/building-renovating/buy-build-or-renovate-a-house-in-mallorca'],
};
export const SABER = {
  integral: {
    precio: '900 a 1.200 € por m²', nota: 'Es lo que se publica en Mallorca para una reforma entera de calidad media. La básica ronda los 650 a 800 € y la de más nivel, de 1.400 a 2.000 €.', fuente: 'guia',
    sube: ['Cambiar toda la electricidad y las tuberías', 'Tirar paredes', 'Un piso alto sin ascensor'],
    permiso: 'En Palma, la reforma entera de una vivienda no entra en el trámite más sencillo. Y si se toca la estructura, hace falta licencia.',
  },
  banos: {
    precio: '8.000 a 20.000 €', nota: 'Es lo que se publica en Mallorca para un baño principal con buenos acabados. Cambiar solo la bañera por una ducha cuesta bastante menos.', fuente: 'imperial',
    sube: ['Mover el váter o la ducha de sitio', 'Cambiar las tuberías viejas', 'Azulejo grande o piedra'],
    permiso: 'Cambiar azulejos y sanitarios suele ir con una comunicación previa: avisas al ayuntamiento antes de empezar.',
  },
  cocinas: {
    precio: 'Unos 15.000 €', nota: 'Es lo que se publica en Mallorca para una cocina de buena calidad ya puesta. Con piedra y electrodomésticos de gama alta sube a 30.000 € o más.', fuente: 'imperial',
    sube: ['La encimera y los electrodomésticos', 'Abrir la cocina al salón', 'Mover el agua o el gas de sitio'],
    permiso: 'Cambiar muebles y azulejos suele ir con una comunicación previa. Si quieres tirar una pared, dilo desde el principio: el trámite puede cambiar.',
  },
  tejados: {
    precio: '50 a 100 € por m²', nota: 'De 50 a 70 € por colocar de nuevo las tejas y de 90 a 100 € por un tejado nuevo de teja. Son precios de toda España: en Mallorca pueden ser más altos.', fuente: 'tejado',
    sube: ['El andamio y la altura de la casa', 'Vigas en mal estado', 'Añadir aislamiento'],
    permiso: 'Si se cambian vigas o la forma del tejado, hace falta licencia. En casas protegidas o del centro histórico hay reglas propias.',
  },
  piscinas: {
    precio: '25.000 a 45.000 €', nota: 'Es lo que se publica en Mallorca para una piscina nueva normal. Las que desbordan empiezan en 45.000 €. La obra dura de 8 a 16 semanas.', fuente: 'imperial',
    sube: ['Terreno con roca o en cuesta', 'Que la máquina no pueda entrar', 'El suelo de alrededor y el muro'],
    permiso: 'Una piscina nueva necesita licencia. En terreno rústico, pregunta en el ayuntamiento antes de gastar en nada.',
  },
  'obra-nueva': {
    precio: '1.800 a 2.800 € por m²', nota: 'Es lo que se publica para construir en Mallorca, sin contar el terreno. Con acabados de lujo pasa de 3.000 €.', fuente: 'casa',
    sube: ['La forma y la cuesta del terreno', 'Que no lleguen la luz o el agua', 'Los acabados'],
    permiso: 'Hacen falta un proyecto de arquitecto y licencia de obra. Sin ella no se puede empezar.',
  },
};
