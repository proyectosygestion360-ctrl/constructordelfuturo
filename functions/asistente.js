// El asistente de la web: un solo chat que resuelve dudas y, si la persona quiere una obra, la deja preparada.
// Y el filtro: cada cliente que llega se clasifica solo. La IA ordena y resume; la empresa la elige siempre una persona del club.
//
// Lo que protege esto:
//   · La IA no recibe nombre, teléfono ni correo: van en un formulario aparte y, si alguien los escribe en el chat, se tapan antes.
//   · No tiene poderes: devuelve texto y una ficha de la obra que aquí se comprueba dato a dato.
//   · Hay tope de mensajes por charla, por persona y por día para todo el club, para que el gasto no se dispare.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { Timestamp, FieldValue } from 'firebase-admin/firestore';
import { randomBytes } from 'node:crypto';
import { db, conCorreo, ahora, texto, opcional, correo, correosStaff, limitar } from './base.js';
import { WEB_URL, enviar, plantilla, esc } from './correo.js';
import { GREMIOS, ZONAS } from './club.js';
import { preguntar } from './gemini.js';
import { CHARLA, FILTRO, OFICIOS, PLAZOS, PRESUPUESTOS, momento } from './saber.js';

const POR_CHARLA = 24, POR_PERSONA = 60, POR_DIA = 800;
const PAGINAS = { integral: 'reforma integral', banos: 'baños', cocinas: 'cocinas', tejados: 'tejados y fachadas', piscinas: 'piscinas', 'obra-nueva': 'casa nueva' };
const T = (extra = {}) => ({ type: 'STRING', ...extra });
export const ESQUEMA_CHARLA = {
  type: 'OBJECT', required: ['idioma', 'respuesta', 'opciones', 'obra', 'lista', 'pasarDuda'],
  propertyOrdering: ['idioma', 'respuesta', 'opciones', 'obra', 'lista', 'pasarDuda'], // primero decide el idioma y luego contesta
  properties: {
    idioma: T({ description: 'Idioma del último mensaje de la persona' }), respuesta: T({ description: 'Escrita en ese idioma' }), opciones: { type: 'ARRAY', items: T({ description: 'En ese idioma' }) },
    obra: { type: 'OBJECT', required: ['gremio', 'zona', 'que', 'plazo', 'presupuesto'], properties: { gremio: T(), zona: T(), que: T(), plazo: T(), presupuesto: T() } },
    lista: { type: 'BOOLEAN' }, pasarDuda: { type: 'BOOLEAN' },
  },
};
export const ESQUEMA_FILTRO = {
  type: 'OBJECT', required: ['clase', 'motivo', 'falta', 'gremio'],
  properties: { clase: T({ enum: ['listo', 'falta', 'mira'] }), motivo: T(), falta: { type: 'ARRAY', items: T() }, gremio: T({ enum: GREMIOS }) },
};

/** Tapa correos, teléfonos y documentos antes de que salgan hacia la IA. */
export const tapar = (s) => s
  .replace(/[^\s@]+@[^\s@]+\.[^\s@]{2,}/g, '[correo]')
  .replace(/\b[XYZ]?\d{7,8}[ -]?[A-Z]\b/gi, '[documento]')
  .replace(/(?:\+|00)\d[\d .-]{8,16}\d|\b[6789]\d{2}(?:[ .-]?\d){6}\b/g, '[teléfono]');

const plano = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const deLaLista = (v, l) => l.find((x) => plano(x) === plano(v)) || '';
const corto = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);

/** Lo que dice la IA no se da por bueno: cada dato tiene que estar en las listas del club. */
// Los botones fijos, por si la IA los deja en español hablando en otro idioma.
const FIJOS = ['Lo antes posible', 'En 1 a 3 meses', 'Más adelante', 'Solo quiero saber el precio', 'Todavía no lo sé'];
const TRADUCIDOS = {
  ingles: ['As soon as possible', 'In 1 to 3 months', 'Later on', 'I just want to know the price', "I don't know yet"],
  aleman: ['So bald wie möglich', 'In 1 bis 3 Monaten', 'Später', 'Ich möchte nur den Preis wissen', 'Weiß ich noch nicht'],
  catalan: ['Com més aviat millor', "D'aquí a 1 o 3 mesos", 'Més endavant', 'Només vull saber el preu', 'Encara no ho sé'],
};
const enSuIdioma = (o, idioma) => TRADUCIDOS[plano(idioma)]?.[FIJOS.findIndex((x) => plano(x) === plano(o))] || o;

export function revisar(r) {
  const obra = {
    gremio: deLaLista(r.obra?.gremio, GREMIOS), zona: deLaLista(r.obra?.zona, ZONAS), que: tapar(corto(r.obra?.que, 1200)),
    plazo: deLaLista(r.obra?.plazo, PLAZOS), presupuesto: deLaLista(r.obra?.presupuesto, PRESUPUESTOS),
  };
  let respuesta = corto(r.respuesta, 700).replace(/[*_#`]/g, '');
  // La red de seguridad: aunque se le escape, un precio nunca llega a la pantalla.
  if (/[1-9][\d.,]*\s*(mil\s*)?(€|euros?\b|eur\b)|€\s*[1-9]/i.test(respuesta)) respuesta = 'El precio te lo da la empresa cuando conoce tu obra. Pedirlo es gratis y no te compromete. ¿Seguimos?';
  return {
    respuesta: respuesta || '¿Me lo cuentas con otras palabras?',
    opciones: (Array.isArray(r.opciones) ? r.opciones : []).map((o) => enSuIdioma(corto(o, 44), r.idioma)).filter(Boolean).slice(0, 4),
    obra, lista: Boolean(r.lista && obra.gremio && obra.zona && obra.que.length >= 15), pasarDuda: Boolean(r.pasarDuda),
  };
}

/** Tope del día para todo el club. Es aproximado a propósito: no frena la conversación. */
async function quedaIA() {
  const ref = db.doc(`limites/ia-${new Date().toISOString().slice(0, 10)}`);
  if (((await ref.get()).data()?.n || 0) >= POR_DIA) return false;
  await ref.set({ n: FieldValue.increment(1), caduca: Timestamp.fromMillis(Date.now() + 2 * 864e5) }, { merge: true });
  return true;
}

/** Un mensaje del chat de la web. No hace falta cuenta. */
export const hablar = onCall({ timeoutSeconds: 60, maxInstances: 5 }, async (req) => {
  const d = req.data || {};
  if (d.web) return { apagado: true }; // Campo trampa: solo lo rellenan los robots.
  const mensaje = tapar(texto(d.mensaje, 'mensaje', { max: 700 }));
  const suya = typeof d.charla === 'string' && /^[\w-]{32}$/.test(d.charla) ? d.charla : '';
  await limitar(req, 'charla', POR_PERSONA, 'Hoy ya hemos hablado mucho. Pide presupuesto o escríbenos y te contesta una persona.');

  const ref = db.doc(`charlas/${suya || randomBytes(24).toString('base64url')}`);
  const c = (suya && (await ref.get()).data()) || { mensajes: [], obra: null, n: 0 };
  if (c.n >= POR_CHARLA) return { charla: ref.id, lleno: true };
  const mensajes = [...c.mensajes, { de: 'persona', t: mensaje }];
  // Lo que ya se sabe viaja con el último mensaje, para no volver a preguntarlo.
  const contexto = momento([d.pagina === 'inicio' ? 'Escribe desde la portada, donde entran sobre todo constructores.' : `Escribe desde la página para clientes que quieren una obra${PAGINAS[d.pagina] ? `: ${PAGINAS[d.pagina]}` : ''}.`,
    c.obra ? `Lo que ya sabes de su obra: ${JSON.stringify(c.obra)}` : '']);
  const r = (await quedaIA()) ? await preguntar('charla', { sistema: `${CHARLA}\n\n${contexto}`, mensajes, esquema: ESQUEMA_CHARLA }) : null;
  if (!r) return { charla: c.n ? ref.id : null, apagado: true };
  const v = revisar(r);
  await ref.set({ mensajes: [...mensajes, { de: 'ia', t: v.respuesta }], obra: v.obra, n: c.n + 1, actualizada: ahora(), caduca: Timestamp.fromMillis(Date.now() + 30 * 864e5) });
  return { charla: ref.id, ...v };
});

/** Una duda que el asistente no sabe: va por correo al equipo, que contesta a la persona directamente. */
export const mandarDuda = onCall(conCorreo, async (req) => {
  const d = req.data || {};
  if (d.web) return { ok: true };
  if (d.aceptaPrivacidad !== true) throw new HttpsError('failed-precondition', 'Marca la casilla para que podamos contestarte.');
  const email = correo(d.email), duda = texto(d.duda, 'tu duda', { min: 5, max: 1500 }), nombre = opcional(d.nombre, 80);
  await limitar(req, 'duda', 5, 'Ya nos has escrito varias veces hoy. Te contestamos en cuanto podamos.');
  await enviar({
    a: await correosStaff(), responderA: email, asunto: `Una duda desde la web${nombre ? ` · ${nombre}` : ''}`,
    html: plantilla({ titulo: 'Te preguntan algo', parrafos: [`«${esc(duda)}»`, `${nombre ? `<b>${esc(nombre)}</b> · ` : ''}${esc(email)}`, 'Contesta a este correo y le llega a esa persona.'], pie: 'Llega desde el chat de la web.' }),
  });
  return { ok: true };
});

const CLASES = { listo: 'Listo para llamar', falta: 'Le falta algo', mira: 'Solo mira' };

/** Cada cliente nuevo se clasifica solo y se avisa al equipo. Si la IA no contesta, el aviso sale igual. */
export const filtrarCliente = onDocumentCreated({ document: 'solicitudes/{id}', timeoutSeconds: 120, ...conCorreo }, async (e) => {
  const s = e.data?.data();
  if (!s?.obra) return;
  const { gremio, zona, descripcion, presupuesto, plazo } = s.obra;
  let filtro = null;
  const r = (await quedaIA()) ? await preguntar('filtro', {
    sistema: FILTRO, esquema: ESQUEMA_FILTRO, espera: 25000,
    mensajes: [{ de: 'persona', t: `Marcó: ${OFICIOS[gremio] || gremio}\nMunicipio: ${zona}\nCuándo: ${plazo || 'no lo dice'}\nDinero: ${presupuesto || 'no lo dice'}\nLo que cuenta: ${tapar(descripcion)}` }],
  }) : null;
  if (r && CLASES[r.clase]) {
    filtro = { clase: r.clase, motivo: corto(r.motivo, 160), falta: (Array.isArray(r.falta) ? r.falta : []).map((x) => corto(x, 60)).filter(Boolean).slice(0, 3), gremio: deLaLista(r.gremio, GREMIOS) || gremio, cuando: ahora() };
    await e.data.ref.update({ filtro });
  }
  await enviar({
    a: await correosStaff(),
    asunto: filtro ? `${CLASES[filtro.clase]}: cliente nuevo en ${zona}` : `Cliente nuevo en ${zona}`,
    html: plantilla({
      titulo: filtro ? `Cliente nuevo: <b>${CLASES[filtro.clase].toLowerCase()}</b>` : 'Cliente nuevo',
      parrafos: [...(filtro ? [`${esc(filtro.motivo)}${filtro.falta.length ? ` Falta saber: ${esc(filtro.falta.join(', ').toLowerCase())}.` : ''}`] : []), `«${esc(descripcion)}»`, `${esc(presupuesto || 'Sin presupuesto')} · ${esc(plazo || 'Sin fecha')}`],
      boton: { texto: 'Elegir empresa', url: `${WEB_URL.value()}/#clientes` },
    }),
  });
});
