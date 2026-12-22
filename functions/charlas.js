// Las charlas del asistente: dónde se guardan y cómo se apunta en qué acabó cada una.
import { db, ahora } from './base.js';

export const esCharla = (id) => typeof id === 'string' && /^[\w-]{32}$/.test(id);

/** Apunta el resultado de una charla (dejó su obra, pidió el alta, dejó una duda). Si no existe, no pasa nada. */
export async function marcarCharla(id, datos) {
  if (!esCharla(id)) return;
  await db.doc(`charlas/${id}`).update({ ...datos, actualizada: ahora() }).catch(() => {});
}
