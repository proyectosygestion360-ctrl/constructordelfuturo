// Trofeos por echar una mano. Cada cosa buena suma sola, y con 100 se entra 30 días en el turno de clientes, aunque el plan
// sea Gratis. Solo los pone el servidor: nadie se los puede apuntar. En la base se llaman «puntos»; en pantalla, trofeos.
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { db, ahora, correosDe } from './base.js';
import { WEB_URL, enviar, plantilla } from './correo.js';

export const META = 100, DIAS_TURNO = 30;
/** Cuánto suma cada cosa y cuántas veces al día, para que nadie llene la comunidad de mensajes vacíos. Igual que en js/puntos.js. */
export const REGLAS = {
  presentarse: { n: 10, dia: 1 }, // una sola vez en la vida: siempre lleva la misma clave
  ayudar: { n: 2, dia: 5 },
  obra: { n: 5, dia: 1 },
  pasar: { n: 20, dia: 2 },
  acuerdo: { n: 40, dia: 3 },
  estrellas: { n: 10, dia: 3 },
};
const diaDe = (ms) => new Date(ms).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
/** Lo que ven todos los socios: cuántos lleva cada uno, los de este mes y los de hoy. Un solo documento, para que abrir el ranking sea una lectura. */
const RANKING = () => db.doc('ranking/club');
const alRanking = (tx, uid, p) => tx.set(RANKING(), { l: { [uid]: { t: p.total, m: p.mes?.m || '', n: p.mes?.n || 0, d: p.hoy?.d || '', k: p.hoy?.n || 0 } } }, { merge: true });
export const fueraDelRanking = (uid) => RANKING().set({ l: { [uid]: FieldValue.delete() } }, { merge: true });
/** Suma en su mes o en su día. Lo de un mes ya pasado no toca el de ahora. */
const enSuMes = (v, clave, campo, n) => (v?.[campo] === clave ? { [campo]: clave, n: v.n + n } : v?.[campo] > clave ? v : { [campo]: clave, n });
const apunte = (uid, que, clave) => db.doc(`puntos/${uid}/apuntes/${que}_${clave}`);

/** Suma una vez por cada cosa. `clave` es lo que la distingue: dos respuestas en la misma publicación cuentan como una. */
export async function sumar(uid, que, clave, cuando = Date.now()) {
  const regla = REGLAS[que], ref = db.doc(`puntos/${uid}`), uno = apunte(uid, que, clave), hoy = diaDe(cuando);
  if (!['socio', 'moderador'].includes((await db.doc(`usuarios/${uid}`).get()).data()?.rol)) return null;
  const r = await db.runTransaction(async (tx) => {
    const [a, b] = [await tx.get(ref), await tx.get(uno)], p = a.data() || {};
    if (b.exists) return null;
    const van = p.dias?.[que]?.d === hoy ? p.dias[que].n : 0;
    if (van >= regla.dia) return null;
    let saldo = (p.saldo || 0) + regla.n, hasta = p.turnoHasta?.toMillis?.() || 0;
    const entra = saldo >= META;
    if (entra) { saldo -= META; hasta = Math.max(hasta, Date.now()) + DIAS_TURNO * 864e5; }
    tx.set(uno, { que, n: regla.n, cuando: Timestamp.fromMillis(cuando) });
    const total = (p.total || 0) + regla.n, mes = enSuMes(p.mes, hoy.slice(0, 7), 'm', regla.n), dia = enSuMes(p.hoy, hoy, 'd', regla.n);
    alRanking(tx, uid, { total, mes, hoy: dia });
    tx.set(ref, { saldo, total, mes, hoy: dia, ...(hasta ? { turnoHasta: Timestamp.fromMillis(hasta) } : {}), ...(entra ? { turnos: (p.turnos || 0) + 1 } : {}),
      ultimo: { que, n: regla.n, cuando: Timestamp.fromMillis(cuando) }, dias: { [que]: { d: hoy, n: van + 1 } } }, { merge: true });
    return { entra, hasta };
  });
  if (r?.entra) {
    const [email] = await correosDe([uid]);
    const dia = new Date(r.hasta).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' });
    if (email) await enviar({ a: email, asunto: 'Te lo has ganado: entras en el turno de clientes', html: plantilla({ titulo: '100 trofeos. <b>Estás dentro.</b>',
      parrafos: [`Has ayudado a otros socios y eso cuenta. Hasta el <b>${dia}</b> ves los clientes que piden presupuesto al club y te puedes apuntar a los que te interesen.`, 'El club elige una sola empresa para cada cliente, por oficio, zona y turno.'],
      boton: { texto: 'Ver los clientes', url: `${WEB_URL.value()}/#clientes` } }) });
  }
  return r;
}
/** Sin frenar lo que se estaba haciendo: si los puntos fallan, lo demás sale igual. */
export const suma = (...x) => sumar(...x).catch((e) => logger.warn('Puntos', { error: String(e.message).slice(0, 200) }));

/** Lo que se borra deja de sumar. Lo ya cambiado por turno no se quita. */
export async function restar(uid, que, clave) {
  const ref = db.doc(`puntos/${uid}`), uno = apunte(uid, que, clave);
  await db.runTransaction(async (tx) => {
    const [a, b] = [await tx.get(ref), await tx.get(uno)];
    if (!b.exists) return;
    tx.delete(uno);
    const p = a.data() || {}, n = b.data().n, cuando = diaDe(b.data().cuando?.toMillis?.() || 0), menos = (x) => Math.max(0, (x || 0) - n);
    const q = { saldo: menos(p.saldo), total: menos(p.total), ...(p.mes?.m === cuando.slice(0, 7) ? { mes: { m: p.mes.m, n: menos(p.mes.n) } } : {}), ...(p.hoy?.d === cuando ? { hoy: { d: p.hoy.d, n: menos(p.hoy.n) } } : {}) };
    alRanking(tx, uid, { mes: p.mes, hoy: p.hoy, ...q });
    tx.set(ref, q, { merge: true });
  }).catch((e) => logger.warn('Quitar puntos', { error: String(e.message).slice(0, 200) }));
}

/** Qué suma una publicación o una respuesta. Los avisos y los textos de una palabra, nada. */
export const porPublicar = (id, d) => (d.categoria === 'presentaciones' ? ['presentarse', 'una'] : d.categoria === 'obras' && d.fotos?.length ? ['obra', id] : null);
export const porContestar = (post, texto, autorPost, uid) => (autorPost && autorPost !== uid && String(texto || '').trim().length >= 15 ? ['ayudar', post] : null);

/** ¿Está en el turno por haber ayudado? Mientras dure, ve los clientes como un Premium. */
export const planCon = async (a) => {
  const plan = a.token.plan || 'gratis';
  if (plan !== 'gratis') return plan;
  return ((await db.doc(`puntos/${a.uid}`).get()).data()?.turnoHasta?.toMillis?.() || 0) > Date.now() ? 'premium' : 'gratis';
};

/** La primera vez, cuenta lo que ya habían hecho antes de que existieran los puntos. */
export async function contarLoDeAntes() {
  const ref = db.doc('club/puntos');
  if ((await ref.get()).exists) return 0;
  await ref.set({ desde: ahora() });
  const l = [], t = (x) => x.creado?.toMillis?.() || Date.now(), autor = {};
  for (const d of (await db.collection('foro').get()).docs) { const x = d.data(), r = porPublicar(d.id, x); autor[d.id] = x.autor; if (r) l.push([t(x), x.autor, ...r]); }
  for (const d of (await db.collectionGroup('comentarios').get()).docs) { const x = d.data(), r = porContestar(x.post, x.texto, autor[x.post], x.autor); if (r) l.push([t(x), x.autor, ...r]); }
  for (const d of (await db.collection('trabajos').get()).docs) l.push([t(d.data()), d.data().autor, 'pasar', d.id]);
  for (const [cuando, uid, que, clave] of l.sort((a, b) => a[0] - b[0])) if (uid) await suma(uid, que, clave, cuando);
  logger.info('Trofeos de antes', { apuntes: l.length });
  return l.length;
}
