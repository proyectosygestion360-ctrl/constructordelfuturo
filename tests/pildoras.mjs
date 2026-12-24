// Lo que pidió Alex: marcar varios oficios, decir hasta dónde llega y subir sus vídeos al inicio de todos.
// Con los emuladores (auth, firestore, functions, storage) y un servidor de la web en marcha: node tests/pildoras.mjs CARPETA
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080'; process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
const rq = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = rq('firebase-admin/app'), { getFirestore, Timestamp } = rq('firebase-admin/firestore'), { getAuth } = rq('firebase-admin/auth');
initializeApp({ projectId: 'demo-club' });
const D = getFirestore(), A = getAuth(), x = Date.now().toString(36), W = process.env.WEB || 'http://localhost:8765', DIR = process.argv[2] || join(tmpdir(), 'pildoras');
mkdirSync(DIR, { recursive: true });
const debe = (c, t) => { if (!c) throw new Error(t); console.log('  ✓', t); };
const hasta = async (f, t, ms = 45000) => { const fin = Date.now() + ms; while (Date.now() < fin) { if (await f()) return debe(true, t); await new Promise((r) => setTimeout(r, 300)); } throw new Error(t); };

const dir = mkdtempSync(join(tmpdir(), 'v-')), ff = rq('ffmpeg-static');
const video = (n, tam, tono, s = 3) => { const f = join(dir, n); const r = spawnSync(ff, ['-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc2=s=${tam}:r=30:d=${s}`, '-f', 'lavfi', '-i', `sine=${tono}:d=${s}`, '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', f]); if (r.status) throw new Error(String(r.stderr)); return f; };
const [alto, ancho] = [video('IMG_0412.mov', '720x1280', 330), video('entrevista.mp4', '1280x720', 440)];

const cuenta = async (n, rol, ficha) => {
  const email = `${n}-${x}@club.test`, { uid } = await A.createUser({ email, password: 'clave-segura-123', emailVerified: true });
  if (rol) { await A.setCustomUserClaims(uid, { rol, plan: 'gratis' }); await D.doc(`usuarios/${uid}`).set({ email, rol, plan: 'gratis', estado: 'activo', alta: Timestamp.now(), avisos: { guia: true, guiaClub: true }, decalogo: { version: '2026-12', firmadoPor: n } }); }
  if (ficha) await D.doc(`socios/${uid}`).set({ tipo: 'empresa', gremios: ['reformas'], sistemas: [], estado: 'activo', plan: 'gratis', fotos: [], servicios: [], sobre: '', disponible: true, creado: Timestamp.now(), ...ficha });
  return { email, uid };
};
const [jefe, inca, nueva] = await Promise.all([cuenta('jefe', 'admin'), cuenta('inca', 'socio', { nombre: `Baños Inca ${x}`, zona: 'Inca' }), cuenta('nueva')]);
const b = await chromium.launch(), fallos = [];
const entra = async (email, movil) => {
  const p = await (await b.newContext(movil ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })).newPage();
  p.setDefaultTimeout(12000); p.on('pageerror', (e) => fallos.push(e.message));
  await p.goto(`${W}/?emu#entrar`); await p.fill('#en-email', email); await p.fill('#en-pass', 'clave-segura-123'); await p.click('form[data-form=entrar] [type=submit]');
  return p;
};
const foto = (p, n, o) => p.screenshot({ path: join(DIR, `${n}.png`), ...o });
try {
  const [n, j, s] = await Promise.all([entra(nueva.email, true), entra(jefe.email), entra(inca.email, true)]);
  console.log('▸ El alta: varios oficios y hasta dónde llega');
  await n.waitForSelector('[data-form=alta] #al-name');
  await n.click('[data-form=alta] [type=submit]'); debe((await n.textContent('#al-err')).includes('nombre'), 'una pregunta por pantalla, y dice qué falta'); await n.fill('#al-name', `Alex Obras ${x}`); await n.click('[data-form=alta] [type=submit]');
  await n.click('[data-form=alta] [type=submit]'); debe((await n.textContent('#al-err')).includes('al menos un trabajo'), 'sin oficios no deja seguir y dice por qué');
  await n.click('[data-cg-todo]'); debe(await n.locator('[name=gremios]:checked').count() === 16, '«Lo hago todo» marca los 16');
  await n.click('label[for=al-g-excavaciones]'); await n.click('label[for=al-g-cerrajeria]');
  debe(await n.getAttribute('[data-cg-todo]', 'aria-pressed') === 'false', 'y se pueden quitar los que no hace');
  await n.click('[data-form=alta] [type=submit]'); await n.waitForSelector('#al-zona', { state: 'visible' });
  await n.goBack(); await n.waitForSelector('[data-cg-todo]', { state: 'visible' }); debe(await n.locator('[name=gremios]:checked').count() === 14, 'el atrás del móvil vuelve a la pregunta de antes, sin perder nada'); await n.click('[data-form=alta] [type=submit]');
  await n.selectOption('#al-zona', 'Palma'); await n.click('[data-form=alta] [type=submit]'); debe((await n.textContent('#al-err')).includes('hasta dónde'), 'pregunta hasta dónde va');
  await n.click('label[for=al-h-zonas]'); await n.click('[data-cz-k=raiguer]');
  debe((await n.textContent('[data-cz-r]')).includes('Palma y Raiguer'), 'una comarca de un toque: Palma y Raiguer');
  await foto(n, '1-alta-zonas');
  await n.click('[data-cz-k="*"]'); debe((await n.textContent('[data-cz-r]')).includes('toda Mallorca'), 'toda Mallorca de un toque');
  await foto(n, '1-alta', { fullPage: true }); await n.click('[data-form=alta] [type=submit]');
  await n.fill('#al-signer', 'Alejandro Prueba'); await n.check('#al-ok', { force: true }); await n.check('#al-legal', { force: true }); await n.click('[data-form=alta] [type=submit]');
  await hasta(async () => (await D.doc(`socios/${nueva.uid}`).get()).exists, 'entra');
  const f = (await D.doc(`socios/${nueva.uid}`).get()).data();
  debe(f.gremios.length === 14 && f.zonas.length === 53 && !f.gremios.includes('excavaciones'), 'queda guardado: 14 oficios y los 53 municipios');

  console.log('▸ Alex sube sus vídeos');
  const sube = async (archivo, titulo, texto = '') => { await j.click('.pild.sube'); if (texto) { await j.click('[data-form=pildora] [type=submit]'); debe((await j.textContent('#pil-err')).includes('Elige el vídeo'), 'sin vídeo lo dice'); await foto(j, '2-subir'); }
    await j.setInputFiles('#pil-a', archivo); if (texto) await hasta(async () => (await j.textContent('[data-pil-f]')).includes('Está en vertical'), 'si está en vertical se lo dice'); await j.fill('#pil-t', titulo); await j.fill('#pil-x', texto); await j.click('[data-form=pildora] [type=submit]'); };
  await sube(alto, 'Cómo presupuesto una reforma', 'Las tres cosas que miro antes de dar un precio.');
  await j.waitForSelector('.pild.espera'); await foto(j, '3-preparando');
  await hasta(() => j.locator('.pild[data-act=pil-ver]').count(), 'el primero se prepara solo');
  await sube(ancho, 'Por qué firmo todo antes de empezar');
  await hasta(async () => await j.locator('.pild[data-act=pil-ver]').count() === 2, 'y el segundo');
  debe((await j.textContent('.pild[data-act=pil-ver] >> nth=0')).includes('firmo todo'), 'el nuevo sale el primero');
  debe(await j.evaluate(() => [...document.querySelectorAll('.pild-f')].every((x) => Math.abs(x.offsetWidth / x.offsetHeight - 16 / 9) < 0.03)), 'todas en horizontal');
  await foto(j, '4-inicio-alex');
  await j.click('[data-act=pil-ordenar]'); await j.waitForTimeout(700); await foto(j, '5-ordenar'); await j.click('[data-act=pil-primero]');
  await hasta(async () => (await j.textContent('.pil-o li >> nth=0')).includes('presupuesto'), 'puede poner otro el primero'); await j.click('.modal .x');

  console.log('▸ Los socios los ven');
  await hasta(async () => (await s.locator('.pild[data-act=pil-ver]').count()) === 2 && (await s.textContent('.pild >> nth=0')).includes('presupuesto'), 'en su inicio y en el orden de Alex');
  debe(!(await s.locator('.pild.sube, [data-act=pil-ordenar]').count()), 'un socio no puede subir ni ordenar');
  const llave = (await (await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=x`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: inca.email, password: 'clave-segura-123', returnSecureToken: true }) })).json()).idToken;
  const intento = await fetch('http://127.0.0.1:9199/v0/b/demo-club.appspot.com/o?name=pildoras%2Fmio%2Foriginal', { method: 'POST', headers: { 'Content-Type': 'video/mp4', Authorization: `Bearer ${llave}` }, body: 'x' });
  debe(llave && intento.status === 403, 'ni colándose por detrás');
  await foto(s, '6-inicio-socio', { fullPage: true });
  await s.click('.topbar [data-act=abrir-pop] >> nth=0'); debe((await s.textContent('.topbar .pop.avs')).includes('Alex Castells ha subido un vídeo'), 'y les avisa la campana'); await foto(s, '7-campana');
  await s.click('.topbar .pop.avs [data-act=pil-ver] >> nth=0'); await hasta(() => s.evaluate(() => document.querySelector('.pil-v video')?.currentTime > 0.3), 'el vídeo se reproduce'); await foto(s, '8-ver');
  await s.evaluate(() => document.querySelector('[data-act="close-modal"].x').click());
  await s.click('.pild >> nth=0'); await s.waitForSelector('.pil-v video'); await s.waitForTimeout(700); await foto(s, '9-ver-alto'); await s.click('.pil-s'); await hasta(async () => (await s.textContent('.pil-t h2')).includes('firmo todo'), '«Siguiente» pasa al otro');
  await j.click('.pild[data-act=pil-ver] >> nth=0'); await j.waitForTimeout(600); await foto(j, '9-ver-alto-pc'); await j.click('.modal .x');

  console.log('▸ Editar y borrar');
  await j.click('[data-act=pil-ordenar]'); await j.click('[data-act=pil-editar] >> nth=0'); await j.fill('#pil-t', 'Así presupuesto yo'); await j.click('[data-form=pildora] [type=submit]');
  await hasta(async () => (await s.textContent('.pild >> nth=0')).includes('Así presupuesto yo'), 'cambia el título');
  await j.click('[data-act=pil-ordenar]'); await j.click('[data-act=pil-borrar] >> nth=0'); await j.click('[data-act=pil-borrar-si]');
  await hasta(async () => await s.locator('.pild[data-act=pil-ver]').count() === 1, 'al borrarlo desaparece para todos');

  console.log('▸ Encontrar a quien llega');
  await s.goto(`${W}/?emu#socios`); await s.waitForSelector('#f-zona'); await s.selectOption('#f-zona', 'Artà');
  await hasta(async () => { const t = await s.textContent('#results'); return t.includes(`Alex Obras ${x}`) && !t.includes('Baños Inca'); }, 'al buscar en Artà sale quien trabaja en toda Mallorca');
  await foto(s, '10-directorio'); await s.goto(`${W}/?emu#socio-${nueva.uid}`); await s.waitForSelector('.facts-box'); debe((await s.textContent('.facts-box')).includes('Toda Mallorca'), 'y su ficha lo dice'); await s.locator('.facts-box').scrollIntoViewIfNeeded(); await foto(s, '11-ficha');
  await n.goto(`${W}/?emu#mi-ficha`); await n.waitForSelector('[data-form=ficha] [data-cz]'); debe(await n.isChecked('#mf-h-todo'), 'su ficha recuerda que va a toda Mallorca'); await n.click('label[for=mf-h-zonas]'); await n.click('[data-form=ficha] [data-cz-k=llevant]'); await n.click('[data-form=ficha] [type=submit]');
  await hasta(async () => (await D.doc(`socios/${nueva.uid}`).get()).data().zonas.length === 6, 'y lo cambia cuando quiera: Palma y Llevant');
  debe(!fallos.length, `ningún error en la página ${fallos.join(' | ')}`);
  console.log('✓ Todo bien');
} catch (e) { console.log('✗', e.message.split('\n').slice(0, 6).join('\n')); process.exitCode = 1; for (const [i, c] of b.contexts().entries()) await foto(c.pages()[0], `fallo-${i}`).catch(() => null); }
await b.close(); process.exit();
