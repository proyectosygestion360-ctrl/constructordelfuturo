// Quién habla con quién. En el club no hay conversaciones privadas entre socios:
//   · Cualquier socio puede escribir a Alex, y Alex a cualquiera.
//   · Dos socios solo hablan si Alex les da paso, y él está dentro de esa conversación. La puede cerrar y volver a abrir.
// Las conversaciones de dos socios las abre siempre el servidor (`c_` y los dos); el navegador no puede (firestore.rules).
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { FieldValue } from 'firebase-admin/firestore';
import { db, admin, conCorreo, ahora, texto, auditar, correosDe } from './base.js';
import { WEB_URL, enviar, plantilla, esc } from './correo.js';

/** La cuenta de Alex: el único administrador. */
export const alex = async () => (await db.collection('usuarios').where('rol', '==', 'admin').limit(1).get()).docs[0]?.id || '';
export const nombreDe = async (uid) => (await db.doc(`socios/${uid}`).get()).data()?.nombre || 'El Club del Constructor';
const idDos = (a, b) => `c_${[a, b].sort().join('_')}`;
export const abierta = async (a, b) => (await db.doc(`conversaciones/${idDos(a, b)}`).get()).data()?.abierta === true;

/**
 * Abre la conversación entre dos personas y deja el primer mensaje. Solo se llama cuando Alex ya ha dicho que sí.
 * `dice` es quien firma ese mensaje: 'club' cuando es un aviso de lo que ha decidido Alex.
 * Si uno de los dos es Alex, es la suya de siempre. Devuelve con quién la encuentra cada uno (`#chat-…`).
 */
export async function juntar(de, para, t, sobre = '', dice = de) {
  const jefe = await alex(), dos = [de, para].sort(), suya = dos.includes(jefe);
  const c = db.doc(`conversaciones/${suya ? dos.join('_') : idDos(de, para)}`), m = c.collection('mensajes');
  const lote = db.batch().set(c, {
    miembros: suya || !jefe ? dos : [...dos, jefe], ultimo: { texto: t.slice(0, 120), creado: ahora() },
    avisado: { [de]: ahora(), [para]: ahora() }, // de abrirla ya se avisa aparte
    ...(suya ? {} : { socios: dos, abierta: true, sobre: sobre.slice(0, 120) }),
  }, { merge: true });
  if (!suya && !(await abierta(de, para))) lote.set(m.doc(), { autor: 'club', texto: `El club os ha puesto en contacto${sobre ? ` por «${sobre.slice(0, 120)}»` : ''}. El club también está en esta conversación.`, creado: new Date(Date.now() - 1000) });
  lote.set(m.doc(), { autor: dice === 'club' && suya ? jefe : dice, texto: t, creado: ahora() });
  await lote.commit();
}

/** Alex cierra una conversación entre dos socios, o la vuelve a abrir. Lo escrito no se borra. */
export const cambiarConversacion = onCall(async (req) => {
  const a = admin(req);
  const id = texto(req.data?.id, 'conversación', { max: 200 }), abre = req.data?.abierta === true;
  const ref = /^c_[\w-]+$/.test(id) ? db.doc(`conversaciones/${id}`) : null, c = ref && (await ref.get()).data();
  if (!c?.socios) throw new HttpsError('not-found', 'Esa conversación ya no está.');
  if (c.abierta === abre) return { ok: true };
  const t = abre ? 'El club ha vuelto a abrir la conversación.' : 'El club ha cerrado la conversación.';
  await db.batch().update(ref, { abierta: abre, ultimo: { texto: t, creado: ahora() }, miembros: FieldValue.arrayUnion(a.uid) }).set(ref.collection('mensajes').doc(), { autor: 'club', texto: t, creado: ahora() }).commit();
  await auditar(a.uid, abre ? 'conversacion-abierta' : 'conversacion-cerrada', { id });
  return { ok: true };
});

const HORAS = 3;
/** Unos segundos para ver si lo está leyendo en la plataforma: entonces el correo sobra. */
const MARGEN = process.env.FUNCTIONS_EMULATOR === 'true' ? 700 : 12000;
/**
 * Un correo cuando te escriben y no estás dentro. Si ya leíste lo anterior, sale enseguida; si aún no lo has abierto,
 * como mucho uno cada tres horas por conversación. A Alex no se le avisa de lo que hablan otros dos.
 */
export const avisarMensaje = onDocumentCreated({ document: 'conversaciones/{id}/mensajes/{m}', ...conCorreo }, async (e) => {
  const m = e.data?.data();
  if (!m || m.autor === 'club') return;
  const ref = db.doc(`conversaciones/${e.params.id}`), escrito = m.creado?.toMillis?.() || Date.now();
  await new Promise((ok) => setTimeout(ok, MARGEN));
  const para = await db.runTransaction(async (tx) => {
    const c = (await tx.get(ref)).data();
    const l = (c?.socios || c?.miembros || []).filter((u) => {
      const leyo = c.leidoEn?.[u]?.toMillis?.() || 0, aviso = c.avisado?.[u]?.toMillis?.() || 0;
      return u !== m.autor && leyo < escrito && (leyo > aviso || Date.now() - aviso > HORAS * 36e5);
    });
    if (l.length) tx.update(ref, Object.fromEntries(l.map((u) => [`avisado.${u}`, ahora()])));
    return l;
  });
  if (!para.length) return;
  const nombre = await nombreDe(m.autor), con = (u) => (e.params.id.startsWith('c_') ? e.params.id.slice(2).split('_').find((x) => x !== u) : m.autor);
  for (const u of para) {
    const [email] = await correosDe([u]);
    if (email) await enviar({ a: email, asunto: `${nombre} te ha escrito`, html: plantilla({ titulo: `${esc(nombre)} te ha escrito`, parrafos: [`«${esc(m.texto.slice(0, 200))}${m.texto.length > 200 ? '…' : ''}»`], boton: { texto: 'Contestar', url: `${WEB_URL.value()}/#chat-${con(u)}` } }) });
  }
});
