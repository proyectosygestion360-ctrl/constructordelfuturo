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
  contents: mensajes.map((m) => ({ role: m.de === 'ia' ? 'model' : 'user', parts: [{ text: m.t }, ...(m.fotos || []).map((f) => ({ inlineData: f }))] })),
  generationConfig: { responseMimeType: 'application/json', responseSchema: esquema, maxOutputTokens: 3000, thinkingConfig: { thinkingLevel: 'LOW' } },
});
/** Saca el objeto de la respuesta. Si la IA se negó, se cortó o no contestó bien, es un fallo. */
export function leer(r) {
  const c = r?.candidates?.[0];
  if (c?.finishReason !== 'STOP') throw new Error(`Sin respuesta útil: ${c?.finishReason || r?.promptFeedback?.blockReason || 'vacía'}`);
  return JSON.parse(c.content.parts.filter((p) => !p.thought).map((p) => p.text || '').join(''));
}

/** Lo que ya se puede leer de "respuesta" mientras la IA aún está escribiendo el resto. */
export function aMedias(json) {
  const m = json.match(/"respuesta"\s*:\s*"((?:[^"\\]|\\.)*)/s);
  if (!m) return '';
  try { return JSON.parse(`"${m[1].replace(/\\u[0-9a-f]{0,3}$/i, '')}"`); } catch { return ''; }
}

/** Lee la respuesta según llega y la junta como si hubiera venido entera. */
async function enVivo(res, alTrozo, sigue) {
  const lector = new TextDecoder();
  let resto = '', json = '', fin = '', uso = {}, visto = '';
  for await (const b of res.body) {
    sigue();
    resto += lector.decode(b, { stream: true });
    const partes = resto.split(/\r?\n\r?\n/);
    resto = partes.pop();
    for (const x of partes) {
      if (!x.startsWith('data:')) continue;
      const r = JSON.parse(x.slice(5)), c = r.candidates?.[0];
      uso = r.usageMetadata || uso; fin = c?.finishReason || fin || r.promptFeedback?.blockReason || '';
      json += (c?.content?.parts || []).filter((q) => !q.thought).map((q) => q.text || '').join('');
    }
    const t = aMedias(json);
    if (t && t !== visto) { visto = t; alTrozo(t); }
  }
  return { candidates: [{ finishReason: fin, content: { parts: [{ text: json }] } }], usageMetadata: uso };
}

/** Pregunta a la IA y devuelve el objeto que pide el esquema, o null si no puede contestar. Con `alTrozo`, va dando la respuesta según se escribe. */
export async function preguntar(tarea, { sistema, mensajes, esquema, espera = 9000, alTrozo }) {
  if (EMU) return falso(tarea, mensajes, alTrozo, sistema);
  const modelos = IA_MODELOS.value().split(',').map((m) => m.trim()).filter(Boolean);
  if (tarea === 'club') modelos.reverse(); // van del más rápido al más listo: para aconsejar a Alex, primero el más listo
  for (const modelo of modelos) {
    const t0 = Date.now(), corte = new AbortController();
    let primera = 0, reloj = setTimeout(() => corte.abort(), espera);
    const sigue = () => { primera ||= Date.now() - t0; clearTimeout(reloj); reloj = setTimeout(() => corte.abort(), espera); };
    try {
      const url = direccion(process.env.GCLOUD_PROJECT, modelo);
      const res = await fetch(alTrozo ? url.replace(':generateContent', ':streamGenerateContent?alt=sse') : url, {
        method: 'POST', signal: corte.signal,
        headers: { Authorization: `Bearer ${await auth.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(cuerpo({ sistema, mensajes, esquema })),
      });
      if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 300)}`);
      const r = alTrozo ? await enVivo(res, alTrozo, sigue) : await res.json();
      const u = r.usageMetadata || {};
      logger.info('IA', { tarea, modelo, ms: Date.now() - t0, primera, entrada: u.promptTokenCount, salida: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) }); // sin el texto: aquí no se guardan conversaciones
      return leer(r);
    } catch (err) {
      logger.warn('La IA no ha contestado', { tarea, modelo, ms: Date.now() - t0, error: String(err.message || err).slice(0, 300) });
    } finally { clearTimeout(reloj); }
  }
  return null;
}
/** Deja listo el permiso para que la primera respuesta no espere. */
export const calentar = async () => { if (!EMU && IA_MODELOS.value()) await auth.getAccessToken().catch(() => {}); };
