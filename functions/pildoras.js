// Los vídeos de Alex. Los sube desde su móvil tal cual salen; aquí se dejan listos para verse en cualquier teléfono:
// más ligeros, sin datos de dónde se grabaron y con su imagen de portada. El original no se guarda.
import { onDocumentCreated, onDocumentDeleted } from 'firebase-functions/v2/firestore';
import { getStorage } from 'firebase-admin/storage';
import { logger } from 'firebase-functions';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { db, ahora } from './base.js';

const EMU = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
const cubo = () => (EMU ? getStorage().bucket('demo-club.appspot.com') : getStorage().bucket());

/** Ejecuta el conversor y devuelve lo que cuenta. Si se pasa de tiempo, se corta. */
async function ff(args, ms = 480000, vale = false) {
  const { default: bin } = await import('ffmpeg-static');
  return new Promise((ok, mal) => {
    const p = spawn(bin, ['-hide_banner', '-nostdin', '-y', ...args]);
    let t = '';
    const corte = setTimeout(() => p.kill('SIGKILL'), ms);
    p.stderr.on('data', (b) => { t = (t + b).slice(-20000); });
    p.on('error', mal);
    p.on('close', (c, s) => { clearTimeout(corte); if (c === 0 || vale) ok(t); else mal(new Error(s ? 'tarda demasiado' : t.slice(-600))); });
  });
}
/** Cuánto dura, qué tamaño tiene y si viene en HDR (los iPhone graban así). */
async function mirar(f) {
  const t = await ff(['-i', f], 60000, true);
  const d = t.match(/Duration: (\d+):(\d+):([\d.]+)/), v = t.match(/Video:.*?(\d{2,5})x(\d{2,5})/);
  return { dura: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0, ancho: +v?.[1] || 0, alto: +v?.[2] || 0, fps: Math.round(+(t.match(/([\d.]+) fps/)?.[1] || 0)), rapido: +(t.match(/([\d.]+) fps/)?.[1] || 0) > 31, hdr: /arib-std-b67|smpte2084/.test(t), video: !!v };
}

export async function convertir(de, video, foto) {
  const o = await mirar(de);
  if (!o.video) throw new Error('no es un vídeo');
  const filtros = [o.rapido && `fps=${o.fps % 25 ? 30 : 25}`, "scale='if(gt(iw,ih),min(1920,iw),min(1080,iw))':-2",
    o.hdr && 'zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv', 'setsar=1', 'format=yuv420p'].filter(Boolean).join(',');
  await ff(['-i', de, '-map', '0:v:0', '-map', '0:a:0?', '-sn', '-dn', '-map_metadata', '-1', '-vf', filtros, 
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-maxrate', '5M', '-bufsize', '10M', '-profile:v', 'high', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-movflags', '+faststart', video]);
  const r = await mirar(video);
  await ff(['-ss', String(Math.min(1, r.dura / 3)), '-i', video, '-vf', "thumbnail=24,scale=-2:'min(960,ih)'", '-frames:v', '1', '-q:v', '4', foto], 60000);
  return { duracion: Math.max(1, Math.round(r.dura)), ancho: r.ancho, alto: r.alto };
}

export async function guardar(local, ruta, tipo) {
  const llave = randomUUID(), b = cubo();
  await b.upload(local, { destination: ruta, metadata: { contentType: tipo, cacheControl: 'private, max-age=31536000', metadata: { firebaseStorageDownloadTokens: llave } } });
  return `${EMU ? `http://${EMU}` : 'https://firebasestorage.googleapis.com'}/v0/b/${b.name}/o/${encodeURIComponent(ruta)}?alt=media&token=${llave}`;
}

export const prepararPildora = onDocumentCreated({ document: 'pildoras/{id}', memory: '4GiB', cpu: 4, concurrency: 1, maxInstances: 1, timeoutSeconds: 540 }, async (e) => {
  const id = e.params.id, ref = db.doc(`pildoras/${id}`);
  if ((await ref.get()).data()?.estado !== 'preparando') return;
  const dir = await mkdtemp(join(tmpdir(), 'pildora-')), en = (n) => join(dir, n);
  try {
    await cubo().file(`pildoras/${id}/original`).download({ destination: en('original') });
    const datos = await convertir(en('original'), en('v.mp4'), en('p.jpg'));
    const [video, portada] = await Promise.all([guardar(en('v.mp4'), `pildoras/${id}/video.mp4`, 'video/mp4'), guardar(en('p.jpg'), `pildoras/${id}/portada.jpg`, 'image/jpeg')]);
    // Si la ha borrado mientras se preparaba, no queda nada suyo guardado.
    if (!(await ref.get()).exists) return void (await cubo().deleteFiles({ prefix: `pildoras/${id}/` }));
    await ref.update({ ...datos, video, portada, estado: 'lista', publicada: ahora() });
  } catch (err) {
    logger.error('Vídeo sin preparar', id, String(err.message || err).slice(0, 600));
    await ref.update({ estado: 'error' }).catch(() => null);
  }
  await cubo().file(`pildoras/${id}/original`).delete().catch(() => null);
  await rm(dir, { recursive: true, force: true });
});

/** Los programados que ya tocan salen ahora, el más nuevo el primero. Lo mira el reloj de cada minuto. Mientras esperan, los socios no los ven. */
export async function sacarPildoras(hoy = Date.now()) {
  const l = (await db.collection('pildoras').where('estado', '==', 'programada').get()).docs
    .filter((d) => d.data().sale?.toMillis() <= hoy).sort((a, b) => a.data().sale.toMillis() - b.data().sale.toMillis());
  const van = [];
  for (const { ref } of l) {
    const salio = await db.runTransaction(async (tx) => {
      const x = (await tx.get(ref)).data(), otras = await tx.get(db.collection('pildoras').where('estado', '==', 'lista'));
      if (x?.estado !== 'programada') return false;
      tx.update(ref, { estado: 'lista', publicada: ahora(), orden: Math.max(Date.now(), ...otras.docs.map((d) => d.data().orden + 1)) });
      return true;
    });
    if (salio) van.push(ref.id);
  }
  return van;
}

export const pildoraBorrada = onDocumentDeleted('pildoras/{id}', async (e) => {
  await cubo().deleteFiles({ prefix: `pildoras/${e.params.id}/` }).catch((err) => logger.error('Vídeo sin borrar', e.params.id, String(err.message)));
});
