// Quita del panel las preguntas de prueba que este mismo despliegue hacía al asistente (hasta la versión 24 quedaban guardadas).
// Solo borra las que son exactamente la pregunta de prueba, sin nada más hablado y de antes de esta fecha.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

initializeApp({ projectId: process.env.PROJECT });
const db = getFirestore();
const HASTA = Date.parse('2026-12-23T12:00:00Z');
const cuando = (v) => (v?.toMillis ? v.toMillis() : Date.parse(v));
const son = (await db.collection('charlas').where('pagina', '==', 'reformas').get()).docs.filter((x) => {
  const c = x.data();
  return c.n === 1 && !c.resultado && c.mensajes?.length === 2 && c.mensajes[0].t === '¿Cuánto cuesta pedir presupuesto?' && cuando(c.creada) < HASTA;
});
await Promise.all(son.map((x) => x.ref.delete()));
console.log(`::notice title=Preguntas de prueba::${son.length} quitadas del panel`);
