// Vídeos programados: se preparan antes, los socios no los ven, y el reloj saca uno cada día a su hora.
// Con los emuladores (auth, firestore, functions, storage) y un servidor de la web en marcha: node tests/programadas.mjs CARPETA
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { spawnSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080'; process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099'; process.env.FIREBASE_STORAGE_EMULATOR_HOST ||= '127.0.0.1:9199';
const rq = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = rq('firebase-admin/app'), { getFirestore, Timestamp } = rq('firebase-admin/firestore'), { getAuth } = rq('firebase-admin/auth');
initializeApp({ projectId: 'demo-club' });
const D = getFirestore(), A = getAuth(), x = Date.now().toString(36), W = process.env.WEB || 'http://localhost:8765', DIR = process.argv[2] || join(tmpdir(), 'programadas');
mkdirSync(DIR, { recursive: true });
const debe = (c, t) => { if (!c) throw new Error(t); console.log('  ✓', t); };
const hasta = async (f, t, ms = 20000) => { const fin = Date.now() + ms; while (Date.now() < fin) { if (await f()) return debe(true, t); await new Promise((r) => setTimeout(r, 250)); } throw new Error(t); };
const dir = mkdtempSync(join(tmpdir(), 'v-')), ff = rq('ffmpeg-static');
const haz = (...a) => { const r = spawnSync(ff, ['-v', 'error', '-y', ...a]); if (r.status) throw new Error(String(r.stderr)); };
haz('-f', 'lavfi', '-i', 'testsrc2=s=1280x720:r=50:d=3', '-f', 'lavfi', '-i', 'sine=330:d=3', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', join(dir, 'v.mp4'));
haz('-f', 'lavfi', '-i', 'color=c=0xF3B111:s=1280x720', '-frames:v', '1', join(dir, 'p.jpg'));
const web = createServer((q, r) => { const f = q.url.slice(1); r.setHeader('content-type', f.endsWith('mp4') ? 'video/mp4' : 'image/jpeg'); r.end(readFileSync(join(dir, f))); }).listen(0); const U = `http://127.0.0.1:${web.address().port}`;
const programa = (l) => new Promise((ok) => { let t = ''; const p = spawn('node', [new URL('../scripts/programar-pildoras.mjs', import.meta.url).pathname], { env: { ...process.env, PROJECT: 'demo-club', VIDEOS: JSON.stringify(l) } }); for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { t += d; }); p.on('close', (c) => ok({ c, t })); });
const cuenta = async (n, rol, ficha) => {
  const email = `${n}-${x}@club.test`, { uid } = await A.createUser({ email, password: 'clave-segura-123', emailVerified: true });
  await A.setCustomUserClaims(uid, { rol, plan: 'gratis' }); await D.doc(`usuarios/${uid}`).set({ email, rol, plan: 'gratis', estado: 'activo', alta: Timestamp.now(), avisos: { guia: true, guiaClub: true }, decalogo: { version: '2026-12', firmadoPor: n } });
  if (ficha) await D.doc(`socios/${uid}`).set({ tipo: 'empresa', gremios: ['reformas'], sistemas: [], estado: 'activo', plan: 'gratis', fotos: [], servicios: [], sobre: '', disponible: true, creado: Timestamp.now(), ...ficha });
  return { email, uid };
};
const [jefe, inca] = await Promise.all([cuenta('jefe', 'admin'), cuenta('inca', 'socio', { nombre: `Baños Inca ${x}`, zona: 'Inca' })]);
const llave = (await (await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=x', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: jefe.email, password: 'clave-segura-123', returnSecureToken: true }) })).json()).idToken;
const reloj = async (minutos) => (await (await fetch('http://127.0.0.1:5001/demo-club/europe-southwest1/respuestaForo', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${llave}` }, body: JSON.stringify({ data: { accion: 'reloj', minutos } }) })).json()).result;
const b = await chromium.launch(), fallos = [];
const entra = async (email, movil) => {
  const p = await (await b.newContext(movil ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })).newPage();
  p.setDefaultTimeout(12000); p.on('pageerror', (e) => fallos.push(e.message));
  await p.goto(`${W}/?emu#entrar`); await p.fill('#en-email', email); await p.fill('#en-pass', 'clave-segura-123'); await p.click('form[data-form=entrar] [type=submit]'); await p.waitForSelector('.studio');
  return p;
};
const foto = (p, n) => p.screenshot({ path: join(DIR, `${n}.png`) });
try {
  const DIA = 1440, ocho = (d) => new Date(Date.now() + d * DIA * 60000 - 60000).toISOString().replace(/\.\d+Z/, 'Z');
  const v = (n, d) => ({ id: `parte-${n}-${x}`, video: `${U}/v.mp4`, portada: `${U}/p.jpg`, titulo: `Ventaja 1 · Parte ${n}`, texto: `Texto ${n}`, sale: ocho(d) });
  const tarde = await programa([v(1, 1), { ...v(9, 1), sale: '2020-01-01T07:00:00Z' }]);
  debe(tarde.c === 1 && !(await D.doc(`pildoras/parte-1-${x}`).get()).exists, 'con una fecha pasada no deja nada a medias');
  const uno = await programa([v(1, 1), v(2, 2), v(3, 3)]); debe(uno.c === 0, `los tres quedan programados ${uno.c ? uno.t : ''}`);
  const f = (await D.doc(`pildoras/parte-1-${x}`).get()).data(); debe(f.estado === 'programada' && f.duracion === 3 && f.ancho === 1280 && f.autor && f.video && f.portada, 'cada uno con su vídeo y su portada');
  const otra = await programa([{ ...v(1, 1), titulo: 'Otro título' }]); const g = (await D.doc(`pildoras/parte-1-${x}`).get()).data();
  debe(otra.c === 0 && g.titulo === 'Otro título' && g.portada !== f.portada && g.video === f.video && g.estado === 'programada', 'lanzarlo otra vez no lo duplica: le cambia la portada y el título'); await programa([v(1, 1)]);
  const [j, s] = await Promise.all([entra(jefe.email), entra(inca.email, true)]);
  const suyos = () => s.locator('.pild', { hasText: 'Ventaja 1' }).count();
  await j.waitForSelector('.pild >> text=Ventaja 1 · Parte 1'); debe(await j.locator('.pild', { hasText: 'Programado' }).count() >= 3 && (await j.textContent('.pild:has-text("Parte 1") small')).includes('Sale mañana a las'), 'el club ve cuándo sale cada uno');
  await j.locator('.st-pil').scrollIntoViewIfNeeded(); await foto(j, '1-club');
  await j.click('.pild:has-text("Parte 1")'); await j.waitForSelector('.pil-v video'); await j.waitForTimeout(500); await foto(j, '2-verlo-antes'); await j.click('.modal .x');
  await j.click('[data-act=pil-ordenar]'); await j.waitForTimeout(600); await foto(j, '3-lista'); await j.click('.modal .x');
  debe(await suyos() === 0, 'los socios no ven ninguno');
  await reloj(0); await s.waitForTimeout(1500); debe(await suyos() === 0, 'antes de su hora no sale nada');
  await D.doc(`pildoras/normal-${x}`).set({ titulo: 'Uno que sube Alex', texto: '', orden: Date.now() + 5 * DIA * 60000, estado: 'lista', autor: jefe.uid, creado: Timestamp.now(), publicada: Timestamp.now(), video: f.video, portada: f.portada, duracion: 3 });
  for (const [i, n] of [[1, 1], [2, 2], [3, 3]]) {
    const r = await reloj(i * DIA); debe(r.videos.length === 1 && r.videos[0] === `parte-${n}-${x}`, `día ${i}: sale solo la parte ${n}`);
    await hasta(async () => await suyos() === i && (await s.textContent('.pild >> nth=0')).includes(`Parte ${n}`), 'los socios la ven y es la primera');
  }
  const fin = await programa([{ ...v(1, 5), titulo: 'Tarde' }]); debe(fin.c === 0 && (await D.doc(`pildoras/parte-1-${x}`).get()).data().titulo === 'Ventaja 1 · Parte 1', 'lo que ya ha salido no se toca');
  await s.locator('.st-pil').scrollIntoViewIfNeeded(); await foto(s, '4-socio');
  await s.click('.topbar [data-act=abrir-pop] >> nth=0'); debe((await s.textContent('.topbar .pop.avs')).includes('ha subido un vídeo'), 'y les avisa la campana');
  debe(!fallos.length, `ningún error en la página ${fallos.join(' | ')}`); console.log('✓ Todo bien');
} catch (e) { console.log('✗', e.message.split('\n').slice(0, 6).join('\n')); process.exitCode = 1; for (const [i, c] of b.contexts().entries()) await foto(c.pages()[0], `fallo-${i}`).catch(() => null); }
await b.close(); web.close(); process.exit();
