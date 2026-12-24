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
import { db, conCorreo, ahora, admin, admins, texto, opcional, correo, correosStaff, limitar } from './base.js';
import { WEB_URL, enviar, plantilla, esc } from './correo.js';
import { GREMIOS, ZONAS } from './club.js';
import { preguntar, calentar } from './gemini.js';
import { esCharla, marcarCharla } from './charlas.js';
import { CHARLA, FILTRO, OFICIOS, PLAZOS, PRESUPUESTOS, momento } from './saber.js';

const POR_CHARLA = 24, POR_PERSONA = 240, POR_DIA = 800;
const PAGINAS = { integral: 'reforma integral', banos: 'baños', cocinas: 'cocinas', tejados: 'tejados y fachadas', piscinas: 'piscinas', 'obra-nueva': 'casa nueva' };
const T = (extra = {}) => ({ type: 'STRING', ...extra });
export const ESQUEMA_CHARLA = {
  type: 'OBJECT', required: ['idioma', 'respuesta', 'opciones', 'quien', 'obra', 'lista', 'alta', 'altaLista', 'pasarDuda'],
  propertyOrdering: ['idioma', 'respuesta', 'opciones', 'quien', 'obra', 'lista', 'alta', 'altaLista', 'pasarDuda'], // primero decide el idioma y luego contesta
  properties: {
    idioma: T({ description: 'Idioma del último mensaje de la persona' }), respuesta: T({ description: 'Escrita en ese idioma' }), opciones: { type: 'ARRAY', items: T({ description: 'En ese idioma' }) },
    obra: { type: 'OBJECT', required: ['gremio', 'zona', 'que', 'plazo', 'presupuesto'], properties: { gremio: T(), zona: T(), que: T(), plazo: T(), presupuesto: T() } },
    quien: T(), lista: { type: 'BOOLEAN' }, pasarDuda: { type: 'BOOLEAN' }, altaLista: { type: 'BOOLEAN' },
    alta: { type: 'OBJECT', required: ['nombre', 'tipo', 'gremio', 'zona'], properties: { nombre: T(), tipo: T(), gremio: T(), zona: T() } },
  },
};
export const ESQUEMA_FILTRO = {
  type: 'OBJECT', required: ['clase', 'motivo', 'falta', 'gremio'],
  properties: { clase: T({ enum: ['listo', 'falta', 'mira'] }), motivo: T(), falta: { type: 'ARRAY', items: T() }, gremio: T({ enum: GREMIOS }) },
};

/** Tapa correos, teléfonos y documentos antes de que salgan hacia la IA. */
export const tapar = (s) => String(s || '')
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

const PRECIO = /[1-9][\d.,]*\s*(mil\s*)?(€|euros?\b|eur\b)|€\s*[1-9]/i;
const DIA = /^A partir del \d{1,2} [a-záéíóú]{3,10} \d{4}$/i;
const VACIA = { gremio: '', zona: '', que: '', plazo: '', presupuesto: '' };
/** Repasa lo que se sabe de una obra. Vale para lo que dice la IA y para lo que ya se eligió en el buscador de la página. */
const leerObra = (o = {}) => ({
  gremio: deLaLista(o.gremio, GREMIOS), zona: deLaLista(o.zona, ZONAS), que: tapar(corto(o.que, 1200)),
  plazo: deLaLista(o.plazo, PLAZOS) || (DIA.test(o.plazo) ? corto(o.plazo, 40) : ''), presupuesto: deLaLista(o.presupuesto, PRESUPUESTOS),
});
/** Lo nuevo manda; lo que la IA deje en blanco se queda como estaba. */
const juntar = (antes, nuevo) => Object.fromEntries(Object.keys(nuevo).map((k) => [k, nuevo[k] || antes?.[k] || '']));

/** Repasa la respuesta de la IA: nada llega a la pantalla ni a la base de datos sin pasar por aquí. `antes` es lo que ya se sabía. */
export function revisar(r, antes = {}) {
  const obra = juntar(antes.obra, leerObra(r.obra));
  const alta = juntar(antes.alta, { nombre: tapar(corto(r.alta?.nombre, 80)), tipo: deLaLista(r.alta?.tipo, ['empresa', 'autonomo']), gremio: deLaLista(r.alta?.gremio, GREMIOS), zona: deLaLista(r.alta?.zona, ZONAS) });
  const altaLista = Boolean(r.altaLista && alta.nombre.length > 1 && alta.tipo && alta.gremio && alta.zona);
  let respuesta = corto(r.respuesta, 700).replace(/[*_#`]/g, '');
  // La red de seguridad: aunque se le escape, un precio nunca llega a la pantalla.
  if (PRECIO.test(respuesta)) respuesta = 'El precio te lo da la empresa cuando conoce tu obra. Pedirlo es gratis y no te compromete. ¿Seguimos?';
  return {
    respuesta: respuesta || '¿Me lo cuentas con otras palabras?',
    opciones: (Array.isArray(r.opciones) ? r.opciones : []).map((o) => enSuIdioma(corto(o, 44), r.idioma)).filter(Boolean).slice(0, 4),
    quien: deLaLista(r.quien, ['cliente', 'constructor']) || antes.quien || '',
    obra, lista: Boolean(!altaLista && r.lista && obra.gremio && obra.zona && obra.que.length >= 15), alta, altaLista, pasarDuda: Boolean(r.pasarDuda),
  };
}
/** Lo que se puede ensenar de una respuesta a medio escribir: sin el último número, por si fuera un precio. */
export const ensenar = (t) => (PRECIO.test(t) ? '' : t.replace(/[*_#`]/g, '').replace(/[\s€]*[€\d][\d.,]*\s*(m|mi|mil|e|eu|eur)?\s*$/i, ''));

/** Tope del día para todo el club. Es aproximado a propósito: no frena la conversación. */
export async function quedaIA() {
  const ref = db.doc(`limites/ia-${new Date().toISOString().slice(0, 10)}`);
  if (((await ref.get()).data()?.n || 0) >= POR_DIA) return false;
  await ref.set({ n: FieldValue.increment(1), caduca: Timestamp.fromMillis(Date.now() + 2 * 864e5) }, { merge: true });
  return true;
}

/** Un mensaje del chat de la web. No hace falta cuenta. La respuesta va saliendo mientras la IA la escribe. */
export const hablar = onCall({ timeoutSeconds: 60, maxInstances: 5 }, async (req, res) => {
  const d = req.data || {};
  if (d.web) return { apagado: true }; // Campo trampa: solo lo rellenan los robots.
  // Al abrir el chat se despierta el servidor, para que la primera respuesta no tarde.
  if (d.hola === true) { await Promise.all([calentar(), db.doc('limites/hola').get()]); return { hola: true }; }
  // Cómo se llama quien habla. Va aparte de los mensajes: se guarda con la charla y la IA no lo recibe.
  if (d.nombre !== undefined) {
    await limitar(req, 'charla-nombre', 120, 'Prueba más tarde.');
    await marcarCharla(d.charla, { nombre: tapar(corto(d.nombre, 50)) });
    return { ok: true };
  }
  const mensaje = tapar(texto(d.mensaje, 'mensaje', { max: 700 }));
  const ref = db.doc(`charlas/${esCharla(d.charla) ? d.charla : randomBytes(24).toString('base64url')}`);
  const [, previa, hay] = await Promise.all([
    limitar(req, 'charla', POR_PERSONA, 'Hoy ya hemos hablado mucho. Pide presupuesto o escríbenos y te contesta una persona.'),
    esCharla(d.charla) ? ref.get() : null, quedaIA(),
  ]);
  // Una charla nueva puede empezar sabiendo ya qué, dónde y cuándo: lo que se eligió en el buscador.
  const c = previa?.data() || { mensajes: [], obra: d.obra && typeof d.obra === 'object' ? leerObra(d.obra) : VACIA, alta: null, quien: d.obra ? 'cliente' : '', n: 0 };
  if (c.n >= POR_CHARLA) return { charla: ref.id, lleno: true };
  const mensajes = [...c.mensajes, { de: 'persona', t: mensaje }];
  const sabe = (x) => x && Object.values(x).some(Boolean);
  // Lo que ya se sabe viaja con el último mensaje, para no volver a preguntarlo.
  const contexto = momento([d.pagina === 'inicio' ? 'Escribe desde la portada, donde entran sobre todo constructores.' : `Escribe desde la página para clientes que quieren una obra${PAGINAS[d.pagina] ? `: ${PAGINAS[d.pagina]}` : ''}.`,
    sabe(c.obra) ? `Lo que ya sabes de su obra (no lo vuelvas a preguntar): ${JSON.stringify(c.obra)}` : '', sabe(c.alta) ? `Lo que ya sabes de su alta (no lo vuelvas a preguntar): ${JSON.stringify(c.alta)}` : '']);
  let puesto = '';
  const alTrozo = req.acceptsStreaming ? (t) => { const x = ensenar(t); if (x && x !== puesto) { puesto = x; res.sendChunk({ t: x }); } } : undefined;
  const r = hay ? await preguntar('charla', { sistema: `${CHARLA}\n\n${contexto}`, mensajes, esquema: ESQUEMA_CHARLA, alTrozo }) : null;
  if (!r) return { charla: c.n ? ref.id : null, apagado: true };
  const v = revisar(r, c);
  if (d.prueba === true) return v; // La pregunta que hace el despliegue para ver si contesta: no es una visita y no se guarda.
  await ref.set({
    mensajes: [...mensajes, { de: 'ia', t: v.respuesta }], obra: v.obra, alta: v.alta, quien: v.quien, n: c.n + 1, pagina: opcional(d.pagina, 20),
    creada: c.creada || ahora(), actualizada: ahora(), caduca: Timestamp.fromMillis(Date.now() + 30 * 864e5),
  }, { merge: true });
  return { charla: ref.id, ...v };
});

/** Una duda que el asistente no sabe: queda en el panel del club y avisa por correo. La contesta una persona. */
export const mandarDuda = onCall(conCorreo, async (req) => {
  const d = req.data || {};
  if (d.web) return { ok: true };
  if (d.aceptaPrivacidad !== true) throw new HttpsError('failed-precondition', 'Marca la casilla para que podamos contestarte.');
  const email = correo(d.email), duda = texto(d.duda, 'tu duda', { min: 5, max: 1500 }), nombre = opcional(d.nombre, 80);
  await limitar(req, 'duda', 5, 'Ya nos has escrito varias veces hoy. Te contestamos en cuanto podamos.');
  const ref = await db.collection('dudas').add({ duda, email, nombre, estado: 'nueva', charla: esCharla(d.charla) ? d.charla : '', creada: ahora(), caduca: Timestamp.fromMillis(Date.now() + 365 * 864e5) });
  await marcarCharla(d.charla, { resultado: 'duda', duda: ref.id, ...(nombre ? { nombre } : {}) });
  await enviar({
    urgente: true, a: admins(), responderA: email, asunto: `Una duda desde la web${nombre ? ` · ${nombre}` : ''}`,
    html: plantilla({ titulo: 'Te preguntan algo', parrafos: [`«${esc(duda)}»`, `${nombre ? `<b>${esc(nombre)}</b> · ` : ''}${esc(email)}`, 'Contéstale desde tu panel, o responde a este correo y le llega a esa persona.'], boton: { texto: 'Contestar', url: `${WEB_URL.value()}/#asistente` }, pie: 'Llega desde el chat de la web.' }),
  });
  return { ok: true };
});

/** Alex contesta una duda desde su panel. Sin texto, solo se marca como contestada por otro lado. */
export const contestarDuda = onCall(conCorreo, async (req) => {
  const a = admin(req);
  const d = req.data || {};
  const ref = db.doc(`dudas/${texto(d.id, 'duda', { max: 40 }).replace(/\W/g, '')}`);
  const q = (await ref.get()).data();
  if (!q) throw new HttpsError('not-found', 'Esa duda ya no está.');
  if (q.estado !== 'nueva') throw new HttpsError('failed-precondition', 'Esa duda ya está contestada.');
  const respuesta = d.fuera === true ? '' : texto(d.texto, 'respuesta', { min: 2, max: 3000 });
  await ref.update({ estado: 'contestada', respuesta, por: a.uid, contestada: ahora() });
  if (respuesta) {
    await enviar({
      urgente: true, a: q.email, responderA: a.token.email, asunto: 'Te contestamos · El Club del Constructor',
      html: plantilla({ titulo: 'Aquí tienes tu respuesta', parrafos: [`Nos preguntaste: «${esc(q.duda)}»`, ...respuesta.split(/\n{2,}/).map((x) => esc(x).replace(/\n/g, '<br>')), 'Si te queda algo, contesta a este correo.'], pie: 'Recibes este correo porque nos has preguntado en la web.' }),
    });
  }
  return { ok: true };
});

const CLASES = { listo: 'Listo para llamar', falta: 'Le falta algo', mira: 'Solo mira' };

/** Cada cliente nuevo se clasifica solo y se avisa al equipo. Si la IA no contesta, el aviso sale igual. */
export const filtrarCliente = onDocumentCreated({ document: 'solicitudes/{id}', timeoutSeconds: 120, ...conCorreo }, async (e) => {
  const s = e.data?.data();
  if (!s?.obra || s.directa) return; // la que llega desde la web de una empresa ya tiene dueña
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
    urgente: true, a: await correosStaff(),
    asunto: filtro ? `${CLASES[filtro.clase]}: cliente nuevo en ${zona}` : `Cliente nuevo en ${zona}`,
    html: plantilla({
      titulo: filtro ? `Cliente nuevo: <b>${CLASES[filtro.clase].toLowerCase()}</b>` : 'Cliente nuevo',
      parrafos: [...(filtro ? [`${esc(filtro.motivo)}${filtro.falta.length ? ` Falta saber: ${esc(filtro.falta.join(', ').toLowerCase())}.` : ''}`] : []), `«${esc(descripcion)}»`, `${esc(presupuesto || 'Sin presupuesto')} · ${esc(plazo || 'Sin fecha')}`],
      boton: { texto: 'Elegir empresa', url: `${WEB_URL.value()}/#clientes` },
    }),
  });
});
