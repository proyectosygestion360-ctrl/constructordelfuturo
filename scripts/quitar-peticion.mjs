// Quita la petición de cliente que era una prueba (confirmado el 24-12-2026). Solo si hay una y es de antes de esa hora.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
initializeApp({ projectId: process.env.PROJECT });
const db = getFirestore();
const son = (await db.collection('solicitudes').get()).docs, viejas = son.filter((d) => d.createTime.toMillis() < Date.parse('2026-12-24T11:12:34Z'));
if (viejas.length !== 1) { console.log(`» Hay ${viejas.length} de antes de esa hora: no se borra nada.`); process.exit(viejas.length ? 1 : 0); }
await db.recursiveDelete(viejas[0].ref);
console.log(`» Borrada. Quedan ${(await db.collection('solicitudes').get()).size}.`);
