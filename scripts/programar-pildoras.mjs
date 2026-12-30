// Deja vídeos de Alex preparados para que salgan solos en «Píldoras de Alex» el día y a la hora que se diga. Hasta entonces los socios no los ven.
// Los recibe el flujo «Programar píldoras» en «videos»: [{ id, video, portada, titulo, texto, sale }], con «sale» en hora universal. Un id repetido no se duplica: si aún no ha salido, se le cambia la portada, el texto y la fecha.
import { createRequire } from 'node:module';
import { createWriteStream, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const P = process.env.PROJECT;
process.env.GCLOUD_PROJECT ||= P;
process.env.FIREBASE_CONFIG ||= JSON.stringify({ projectId: P, storageBucket: `${P}.firebasestorage.app` });
const { convertir, guardar } = await import('../functions/pildoras.js');
const { db } = await import('../functions/base.js');
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { Timestamp } = require('firebase-admin/firestore'), ffmpeg = require('ffmpeg-static');
const debe = (c, t) => { if (!c) throw new Error(t); };
const lista = JSON.parse(process.env.VIDEOS || JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')).inputs.videos);
const baja = async (u, f, tipo) => { const r = await fetch(u); debe(r.ok && r.headers.get('content-type')?.startsWith(tipo), `no se puede bajar (${r.status})`); await pipeline(Readable.fromWeb(r.body), createWriteStream(f)); };

// Primero se mira todo: si algo está mal, no se deja nada a medias.
for (const v of lista) {
  debe(/^[a-z0-9-]{3,60}$/.test(v.id), 'id raro'); debe(v.titulo?.length >= 3 && v.titulo.length <= 80, `${v.id}: título`); debe(typeof v.texto === 'string' && v.texto.length <= 400, `${v.id}: texto`);
  debe(/Z$/.test(v.sale) && Date.parse(v.sale) > Date.now(), `${v.id}: la fecha ya ha pasado o no va en hora universal`);
}
const alex = (await db.collection('usuarios').where('rol', '==', 'admin').limit(1).get()).docs[0]?.id;
debe(alex, 'no encuentro al administrador');
let mal = 0;
for (const v of lista) {
  const ref = db.doc(`pildoras/${v.id}`), dir = mkdtempSync(join(tmpdir(), 'v-')), en = (n) => join(dir, n), hora = new Date(v.sale).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'medium', timeStyle: 'short' });
  try {
    const ya = (await ref.get()).data(), sale = Timestamp.fromMillis(Date.parse(v.sale));
    if (ya && ya.estado !== 'programada') { console.log(`::notice title=${v.id}::Ya ha salido. No se toca.`); continue; }
    await baja(v.portada, en('f'), 'image/');
    debe(spawnSync(ffmpeg, ['-v', 'error', '-y', '-i', en('f'), '-map_metadata', '-1', '-vf', "scale='min(1280,iw)':-2", '-frames:v', '1', '-q:v', '3', en('p.jpg')]).status === 0, 'la portada no se puede leer');
    if (ya) { // aún no ha salido: se le cambia la portada, el texto o la fecha, sin volver a preparar el vídeo
      const portada = await guardar(en('p.jpg'), `pildoras/${v.id}/portada-${Date.now().toString(36)}.jpg`, 'image/jpeg');
      await ref.update({ titulo: v.titulo, texto: v.texto, portada, sale, orden: sale.toMillis() }, { lastUpdateTime: (await ref.get()).updateTime });
      console.log(`::notice title=${v.id}::Portada y texto cambiados · sale el ${hora}`); continue;
    }
    await baja(v.video, en('o'), 'video/');
    const datos = await convertir(en('o'), en('v.mp4'), en('auto.jpg'));
    debe(datos.duracion <= 305, 'dura más de 5 minutos');
    const [video, portada] = await Promise.all([guardar(en('v.mp4'), `pildoras/${v.id}/video.mp4`, 'video/mp4'), guardar(en('p.jpg'), `pildoras/${v.id}/portada.jpg`, 'image/jpeg')]);
    for (const [u, tipo] of [[video, 'video/mp4'], [portada, 'image/jpeg']]) { const x = await fetch(u); debe(x.ok && x.headers.get('content-type') === tipo && (await x.arrayBuffer()).byteLength > 1000, `no se ve bien el ${tipo}`); }
    await ref.create({ titulo: v.titulo, texto: v.texto, ...datos, video, portada, estado: 'programada', sale, orden: sale.toMillis(), autor: alex, creado: Timestamp.now() });
    console.log(`::notice title=${v.id}::Programado para el ${hora} · ${datos.ancho}x${datos.alto} · ${datos.duracion} s`);
  } catch (e) { mal++; console.log(`::error title=${v.id}::${String(e.message).replace(/https?:\S+/g, '[enlace]').replace(/\S+@\S+/g, '[correo]').slice(0, 240)}`); }
  finally { rmSync(dir, { recursive: true, force: true }); }
}
// Lo que hay ahora en la fila, sin nombres ni enlaces.
for (const d of (await db.collection('pildoras').orderBy('orden', 'desc').get()).docs) { const x = d.data(); console.log(d.id, x.estado, x.sale?.toDate().toISOString() || '', x.publicada?.toDate().toISOString() || ''); }
process.exit(mal ? 1 : 0);
