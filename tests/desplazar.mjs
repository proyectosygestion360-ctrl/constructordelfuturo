// Que todas las pantallas bajen con la rueda y con el dedo, entrando como la gente: portada → menú → alta o entrar → plataforma.
// (El 24-12-2026 el menú dejaba la página congelada.) Con los emuladores y la web en marcha: node tests/desplazar.mjs [movil|pc|portatil]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080'; process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
const rq = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = rq('firebase-admin/app'), { getFirestore, Timestamp } = rq('firebase-admin/firestore'), { getAuth } = rq('firebase-admin/auth');
initializeApp({ projectId: 'demo-club' });
const D = getFirestore(), A = getAuth(), x = Date.now().toString(36) + Math.random().toString(36).slice(2, 5), W = process.env.WEB || 'http://localhost:8765/?emu', MODO = process.argv[2] || 'movil', movil = MODO === 'movil';
let mal = 0;
const ok = (c, t) => { console.log(`${c ? '✓' : '✗'} ${MODO} · ${t}`); if (!c) mal += 1; };
const cuenta = async (n, rol, avisos = { guia: true, guiaClub: true }) => {
  const email = `${n}-${x}@c.test`, { uid } = await A.createUser({ email, password: 'clave-segura-123', emailVerified: true });
  if (rol) {
    await A.setCustomUserClaims(uid, { rol, plan: 'gratis' });
    await D.doc(`usuarios/${uid}`).set({ email, rol, plan: 'gratis', estado: 'activo', alta: Timestamp.now(), avisos, decalogo: { version: '2026-12', firmadoPor: n } });
    await D.doc(`socios/${uid}`).set({ nombre: `Obras ${n}`, tipo: 'empresa', gremios: ['reformas'], zona: 'Inca', sistemas: [], estado: 'activo', plan: 'gratis', fotos: [], servicios: [], sobre: '', disponible: true, creado: Timestamp.now() });
  }
  return email;
};
const [socio, jefe, nueva, recien] = await Promise.all([cuenta('socio', 'socio'), cuenta('jefe', 'admin'), cuenta('nueva'), cuenta('recien', 'socio', {})]);
const b = await chromium.launch();
const ctx = () => b.newContext(movil ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: MODO === 'pc' ? { width: 1440, height: 900 } : { width: 1280, height: 620 } });

/** Baja de verdad (dedo o rueda) y mira que la página se mueva todo lo que puede. */
async function baja(p, t, xs = movil ? [0.5] : [0.03, 0.5]) {
  if (movil && await p.evaluate(() => innerWidth > 391)) ok(false, `${t}: algo es más ancho que la pantalla`);
  for (const fx of xs) {
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    const { width, height } = p.viewportSize(), px = width * fx;
    const puede = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    if (movil) {
      const c = await p.context().newCDPSession(p), dedo = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: px, y }] : [] });
      await dedo('touchStart', 640); for (let y = 620; y >= 280; y -= 20) { await dedo('touchMove', y); await p.waitForTimeout(12); } await dedo('touchEnd');
    } else { await p.mouse.move(px, height * 0.6); await p.mouse.wheel(0, 500); }
    const meta = Math.min(150, puede) - 2;
    const llega = await p.waitForFunction((m) => scrollY >= m, meta, { timeout: 2500 }).then(() => true, () => false);
    ok(llega, `${t} ${puede < 3 ? '(cabe entera)' : `baja ${await p.evaluate(() => Math.round(scrollY))} de ${puede}`}`);
  }
}
/** De la portada, por el menú, como la gente. */
async function porMenu(a) {
  const p = await (await ctx()).newPage(); p.setDefaultTimeout(12000);
  await p.goto(W); await p.waitForSelector('.ox-load', { state: 'detached' }); await p.click('#nav .menu-b'); await p.waitForTimeout(700);
  ok(await p.evaluate(() => getComputedStyle(document.documentElement).overflowY === 'hidden'), 'con el menú abierto, lo de detrás no se mueve');
  await p.locator(`#nav .nav.open a[href="#${a}"]`).last().click(); await p.waitForFunction((h) => location.hash === `#${h}`, a); await p.waitForTimeout(500);
  return p;
}
const entra = async (email) => { const p = await porMenu('entrar'); await p.fill('#en-email', email); await p.fill('#en-pass', 'clave-segura-123'); await p.click('form[data-form=entrar] [type=submit]'); return p; };
const pantallas = async (email, quien, rutas) => {
  const p = await entra(email); await p.waitForSelector('body[data-shell=app]');
  for (const r of rutas) { await p.evaluate((h) => { location.hash = h; }, r); await p.waitForFunction((h) => document.body.dataset.route === h, r).catch(() => ok(false, `${r} no abre`)); await p.waitForTimeout(250); await baja(p, `${quien}: ${r}`); }
  return p;
};
try {
  await Promise.all([
    // Nada más entrar, con las tarjetas aún apareciendo, el primer gesto también tiene que bajar.
    (async () => { const p = await entra(socio); await p.waitForSelector('body[data-shell=app]'); await p.waitForTimeout(150); await baja(p, 'el primer gesto al entrar'); })(),
    (async () => { const p = await porMenu('alta'); await baja(p, 'alta, primer paso'); })(),
    (async () => { const p = await entra(nueva); await p.fill('#al-name', 'Obras Prueba'); await p.click('[data-form=alta] [type=submit]'); await p.waitForSelector('[data-cg-todo]', { state: 'visible' }); await baja(p, 'alta, la ficha'); })(),
    pantallas(socio, 'socio', ['panel', 'comunidad', 'socios', 'trabajos', 'calendario', 'reuniones', 'mi-ficha', 'planes']),
    (async () => {
      const p = await pantallas(jefe, 'Alex', ['panel', 'asistente', 'clientes', 'altas', 'comunidad']);
      await p.evaluate(() => { location.hash = 'panel'; }); await p.locator('.pild.sube').click(); ok(await p.evaluate(() => getComputedStyle(document.documentElement).overflowY === 'hidden'), 'con una ventana abierta, lo de detrás no se mueve');
      await p.click('.modal .x'); await baja(p, 'Alex: al cerrar la ventana');
    })(),
    (async () => { const p = await entra(recien); await p.waitForSelector('.guia [data-g=fin]'); await p.waitForTimeout(500); await p.click('.guia [data-g=fin]'); await p.waitForSelector('.guia', { state: 'detached' }); await baja(p, 'recién llegado, al saltar la guía'); })(),
  ]);
} catch (e) { ok(false, e.message.split('\n').slice(0, 4).join(' ')); }
await b.close(); console.log(mal ? `✗ ${mal} fallos` : '✓ Todo baja'); process.exit(mal ? 1 : 0);
