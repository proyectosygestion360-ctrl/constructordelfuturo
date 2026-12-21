// Reglas y catálogos del club que el servidor necesita conocer.
// Deben coincidir con js/data.js (la web). Si cambias uno, cambia el otro.

export const DECALOGO_VERSION = '2026-12';
export const MAX_EMPRESAS = 3;
export const HORAS_VIP = 48;

// orden: cuánto suben en el directorio.
export const PLANES = {
  gratis: { orden: 0 },
  premium: { orden: 1 },
  vip: { orden: 2 },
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
