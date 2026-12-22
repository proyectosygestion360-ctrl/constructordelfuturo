// La IA del club: Gemini, dentro del propio proyecto de Google Cloud y procesada en la Unión Europea.
// No hay llave que guardar: usa el permiso del servidor. Si no hay modelos configurados, está apagada y la web sigue igual.
import { defineString } from 'firebase-functions/params';
import { logger } from 'firebase-functions';
import { GoogleAuth } from 'google-auth-library';
import { falso } from './gemini-falso.js';

/** Modelos por orden, separados por comas. Los pone el despliegue después de comprobar que contestan. */
const IA_MODELOS = defineString('IA_MODELOS', { default: '' });
const EMU = process.env.FUNCTIONS_EMULATOR === 'true';
const auth = new GoogleAuth({ scopes: 'https://www.googleapis.com/auth/cloud-platform' });

export const direccion = (proyecto, modelo) => `https://aiplatform.eu.rep.googleapis.com/v1/projects/${proyecto}/locations/eu/publishers/google/models/${modelo}:generateContent`;
export const cuerpo = ({ sistema, mensajes, esquema }) => ({
  systemInstruction: { parts: [{ text: sistema }] },
  contents: mensajes.map((m) => ({ role: m.de === 'ia' ? 'model' : 'user', parts: [{ text: m.t }] })),
  generationConfig: { responseMimeType: 'application/json', responseSchema: esquema, maxOutputTokens: 3000, thinkingConfig: { thinkingLevel: 'LOW' } },
});
/** Saca el objeto de la respuesta. Si la IA se negó, se cortó o no contestó bien, es un fallo. */
export function leer(r) {
  const c = r?.candidates?.[0];
  if (c?.finishReason !== 'STOP') throw new Error(`Sin respuesta útil: ${c?.finishReason || r?.promptFeedback?.blockReason || 'vacía'}`);
  return JSON.parse(c.content.parts.filter((p) => !p.thought).map((p) => p.text || '').join(''));
}

/** Pregunta a la IA y devuelve el objeto que pide el esquema, o null si no puede contestar. */
export async function preguntar(tarea, { sistema, mensajes, esquema, espera = 14000 }) {
  if (EMU) return falso(tarea, mensajes);
  const modelos = IA_MODELOS.value().split(',').map((m) => m.trim()).filter(Boolean);
  for (const modelo of modelos) {
    const t0 = Date.now();
    try {
      const res = await fetch(direccion(process.env.GCLOUD_PROJECT, modelo), {
        method: 'POST', signal: AbortSignal.timeout(espera),
        headers: { Authorization: `Bearer ${await auth.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(cuerpo({ sistema, mensajes, esquema })),
      });
      if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
      const r = await res.json();
      const u = r.usageMetadata || {};
      logger.info('IA', { tarea, modelo, ms: Date.now() - t0, entrada: u.promptTokenCount, salida: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) }); // sin el texto: aquí no se guardan conversaciones
      return leer(r);
    } catch (err) {
      logger.warn('La IA no ha contestado', { tarea, modelo, ms: Date.now() - t0, error: String(err.message || err).slice(0, 300) });
    }
  }
  return null;
}
