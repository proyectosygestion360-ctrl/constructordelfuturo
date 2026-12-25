// El asistente con el que habla Alex: le pregunta por su club y le contesta con lo que hay dentro.
//
// Lo que protege esto:
//   · Solo lo usa el administrador.
//   · La IA no recibe nombres: su navegador los cambia por marcas ([S3]) y los vuelve a poner al enseñarlo. Aquí, además, se tapan correos, teléfonos y documentos.
//   · No tiene poderes: aconseja y redacta. Aprobar, rechazar o elegir lo hace siempre Alex con su botón.
//   · No se guarda nada de lo que se habla.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { admin, limitar } from './base.js';
import { preguntar, calentar } from './gemini.js';
import { quedaIA, tapar } from './asistente.js';
import { CONSEJERO } from './saber.js';

const T = (description) => ({ type: 'STRING', description });
export const IR = ['asistente', 'clientes', 'altas', 'medidas', 'socios', 'comunidad', 'trabajos', 'reuniones', 'obras', 'mensajes'];
export const ESQUEMA_CONSEJO = {
  type: 'OBJECT', required: ['respuesta', 'mensaje', 'ir', 'opciones'], propertyOrdering: ['respuesta', 'mensaje', 'ir', 'opciones'],
  properties: {
    respuesta: T('Lo que le dices a Alex'), mensaje: T('Solo si ha pedido un texto para mandar: el texto listo para copiar. Si no, vacío'),
    ir: T(`La pantalla donde se hace, si la hay: ${IR.join(', ')}. Si no, vacío`), opciones: { type: 'ARRAY', items: T('Lo siguiente que Alex podría pedirte') },
  },
};
const limpio = (t, max) => String(t || '').replace(/[*_#`]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
/** Una marca que no estaba en los datos es un invento: se quita. */
export const sinInventos = (t, hay) => t.replace(/\s?\[([A-Z]\d{1,3})\]/g, (todo, m) => (hay.has(m) ? todo : ''));

/** Los datos y la pregunta, bien separados: lo de dentro es información, lo de fuera es de Alex. */
export const conDatos = (parte, t) => `<datos>\n${parte}\n</datos>\n\nAlex dice: ${t}`;
/** Repasa lo que contesta la IA antes de enseñarlo. */
export function repasar(r, parte) {
  const hay = new Set([...parte.matchAll(/\[([A-Z]\d{1,3})\]/g)].map((m) => m[1]));
  return {
    respuesta: sinInventos(limpio(r.respuesta, 1500), hay) || 'No te he entendido bien. ¿Me lo dices de otra manera?',
    mensaje: sinInventos(limpio(r.mensaje, 1200), hay), ir: IR.includes(r.ir) ? r.ir : '',
    opciones: (Array.isArray(r.opciones) ? r.opciones : []).map((o) => sinInventos(limpio(o, 60), hay)).filter(Boolean).slice(0, 3),
  };
}

export const preguntarClub = onCall({ timeoutSeconds: 90, maxInstances: 3 }, async (req, res) => {
  admin(req);
  const d = req.data || {};
  if (d.hola === true) { await calentar(); return { hola: true }; }
  const charla = (Array.isArray(d.charla) ? d.charla : []).slice(-12).map((m) => ({ de: m?.de === 'ia' ? 'ia' : 'persona', t: tapar(limpio(m?.t, 1200)) })).filter((m) => m.t);
  while (charla[0]?.de === 'ia') charla.shift(); // la conversación la empieza siempre una persona
  if (charla.at(-1)?.de !== 'persona') throw new HttpsError('invalid-argument', 'Escribe tu pregunta.');
  const parte = tapar(String(d.parte || '').slice(0, 26000));
  await limitar(req, 'consejero', 200, 'Hoy ya hemos hablado mucho. Mañana seguimos.');
  if (!(await quedaIA())) return { apagado: true };
  const ult = charla.pop();
  const alTrozo = req.acceptsStreaming ? (t) => { const x = t.replace(/[*_#`]/g, '').replace(/\s?\[[A-Z]?\d*$/, ''); if (x) res.sendChunk({ t: x }); } : undefined;
  const r = await preguntar('club', { sistema: CONSEJERO, esquema: ESQUEMA_CONSEJO, espera: 20000, alTrozo, mensajes: [...charla, { de: 'persona', t: conDatos(parte, ult.t) }] });
  return r ? repasar(r, parte) : { apagado: true };
});
