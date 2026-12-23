// Prueba real de los vídeos de Alex en la web ya publicada: sube uno de 4 segundos como los del móvil (vertical, 60 imágenes por segundo),
// espera a que se prepare, comprueba que se puede ver, lo borra y mira que no quede nada. No lleva «orden», así que no le sale a nadie.
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');
const P = process.env.PROJECT;
initializeApp({ projectId: P, storageBucket: `${P}.firebasestorage.app` });
const ref = getFirestore().collection('pildoras').doc(`prueba-${Date.now().toString(36)}`), cubo = getStorage().bucket(), dir = mkdtempSync(join(tmpdir(), 'v-'));
const debe = (c, t) => { if (!c) throw new Error(t); }, espera = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
const quedan = async () => (await cubo.getFiles({ prefix: `pildoras/${ref.id}/` }))[0].length;

let paso = 'grabar el vídeo de prueba', mal = '', seg = 0;
try {
  const f = join(dir, 'v.mov'), r = spawnSync(require('ffmpeg-static'), ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=1080x1920:r=60:d=4', '-f', 'lavfi', '-i', 'sine=330:d=4', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', f]);
  debe(r.status === 0, String(r.stderr || r.error).slice(0, 200));
  paso = 'subirlo'; await cubo.upload(f, { destination: `pildoras/${ref.id}/original`, metadata: { contentType: 'video/quicktime' } });
  await ref.set({ titulo: 'Prueba del despliegue', texto: '', estado: 'preparando', creado: new Date() });
  paso = 'prepararlo'; const t = Date.now(); let d;
  for (let i = 0; i < 45; i++) { await espera(3); d = (await ref.get()).data(); if (d.estado !== 'preparando') break; }
  debe(d.estado === 'lista', `se queda en «${d.estado}»`); seg = Math.round((Date.now() - t) / 1000);
  debe(d.ancho === 1080 && d.alto === 1920 && d.duracion === 4, `sale de ${d.ancho}x${d.alto} y ${d.duracion} s`);
  paso = 'verlo';
  for (const [u, tipo] of [[d.video, 'video/mp4'], [d.portada, 'image/jpeg']]) { const x = await fetch(u); debe(x.ok && x.headers.get('content-type') === tipo && (await x.arrayBuffer()).byteLength > 1000, `${tipo}: ${x.status}`); }
  paso = 'borrarlo'; await ref.delete();
  for (let i = 0; i < 12 && await quedan(); i++) await espera(3);
  debe(!await quedan(), 'quedan archivos suyos');
} catch (e) { mal = `${paso}: ${String(e.message).replace(/\S+@\S+/g, '[correo]').slice(0, 240)}`; }
if (mal) { await ref.delete().catch(() => {}); await cubo.deleteFiles({ prefix: `pildoras/${ref.id}/` }).catch(() => {}); }
rmSync(dir, { recursive: true, force: true });
console.log(mal ? `::error title=Vídeo de prueba::Falla al ${mal}` : `::notice title=Vídeo de prueba::Se sube, se prepara en ${seg} s, se ve y se borra`);
process.exit(mal ? 1 : 0);
