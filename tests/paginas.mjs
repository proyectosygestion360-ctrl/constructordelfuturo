// La ficha del fundador, la firma de las 10 normas y la página web propia, en un navegador real contra los emuladores.
// Uso: igual que recorrido.mjs →  node tests/paginas.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080';
const { chromium } = createRequire(import.meta.url)('playwright');
const { initializeApp } = await import('firebase-admin/app');
const { getAuth } = await import('firebase-admin/auth');
const { getFirestore } = await import('firebase-admin/firestore');
initializeApp({ projectId: 'demo-club' });
const A = getAuth(), D = getFirestore();
const WEB = 'http://localhost:8765/', OUT = resolve(process.argv[2] || 'capturas');
mkdirSync(`${OUT}/portadas`, { recursive: true });
const fallos = [];
const paso = (t) => console.log(`\n▸ ${t}`);
const ok = (c, t) => { console.log(`  ${c ? '✓' : '✗'} ${t}`); if (!c) fallos.push(t); };

const browser = await chromium.launch();
const pagina = async (n, movil) => {
  const p = await (await browser.newContext(movil ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })).newPage();
  p.on('pageerror', (e) => fallos.push(`${n}: ${e.message}`));
  p.captura = (x, todo = false) => p.screenshot({ path: `${OUT}/${x}.png`, fullPage: todo });
  return p;
};
try {
  for (const u of ['http://127.0.0.1:9099/emulator/v1/projects/demo-club/accounts', 'http://127.0.0.1:8080/emulator/v1/projects/demo-club/databases/(default)/documents']) await fetch(u, { method: 'DELETE' });
  const { uid } = await A.createUser({ email: 'admin@club.test', password: 'clave-segura-123', emailVerified: true });
  const sembrar = () => execFileSync('node', ['scripts/ficha-fundador.mjs'], { env: { ...process.env, PROJECT: 'demo-club', ADMINS: 'admin@club.test', SALIDA: `${OUT}/portadas` }, stdio: 'pipe' }).toString();

  paso('La ficha del fundador la deja puesta el despliegue');
  sembrar();
  const f = (await D.doc(`socios/${uid}`).get()).data();
  ok(f?.nombre === 'Proyectos y Gestión 360' && f.sinFirma === true, 'ficha creada, con la firma pendiente');
  await D.doc(`socios/${uid}`).update({ sobre: 'Cambiado por su dueño. Segunda frase.' });
  sembrar();
  ok((await D.doc(`socios/${uid}`).get()).data().sobre.startsWith('Cambiado'), 'el siguiente despliegue no pisa lo que él cambie');
  const cab = readFileSync(`${OUT}/portadas/empresa/proyectos-y-gestion-360.html`, 'utf8');
  ok(cab.includes('<title>Proyectos y Gestión 360') && cab.includes('rel="canonical"') && !cab.includes('noindex'), 'portada con su nombre para Google y WhatsApp');

  paso('El administrador entra y firma');
  const a = await pagina('admin');
  await a.goto(WEB + '?emu#entrar');
  await a.fill('input[type=email]', 'admin@club.test');
  await a.fill('input[type=password]', 'clave-segura-123');
  await a.click('form[data-form=entrar] [type=submit]');
  await a.locator('.firma-p').first().waitFor({ timeout: 25000 });
  if (await a.locator('.g-carta').waitFor({ timeout: 2500 }).then(() => true, () => false)) await a.keyboard.press('Escape');
  await a.captura('p1-pendiente');
  await a.locator('[data-act=firmar]').first().click();
  await a.click('form[data-form=firmar] [type=submit]');
  ok(await a.locator('#fi-err').isVisible(), 'no se firma sin nombre');
  ok(await a.locator('.firma-m li').count() === 10, 'lee las 10 normas antes de firmar');
  await a.fill('#fi-n', 'Persona Firmante');
  await a.check('#fi-ok', { force: true });
  await a.waitForTimeout(400);
  await a.captura('p2-firma');
  await a.click('form[data-form=firmar] [type=submit]');
  await a.locator('.firma-p').first().waitFor({ state: 'detached', timeout: 15000 });
  ok((await D.doc(`usuarios/${uid}`).get()).data().decalogo?.firmadoPor === 'Persona Firmante', 'firma guardada y el aviso desaparece');
  await a.goto(WEB + '?emu#mis-datos');
  const baja = a.waitForEvent('download', { timeout: 20000 });
  await a.click('[data-act=mi-decalogo]');
  const nombrePdf = (await baja).suggestedFilename();
  ok(nombrePdf.endsWith('.pdf'), `descarga su decálogo en PDF (${nombrePdf})`);

  paso('Prepara su página web');
  await a.goto(WEB + '?emu#mi-ficha');
  await a.locator('.mw-t').waitFor();
  await a.captura('p3-ficha');
  await a.click('.mw-t');
  const m = a.frameLocator('[data-previa]');
  await m.locator('.hero h1').waitFor({ timeout: 15000 });
  await a.fill('#mw-frase', 'Obras que *duran*');
  await m.locator('.hero h1 em', { hasText: 'duran' }).waitFor({ timeout: 5000 });
  ok(true, 'lo que escribe se ve al momento en el móvil');
  await a.check('#mw-f-oscuro', { force: true });
  await a.check('#mw-c-azul', { force: true });
  await D.doc(`socios/${uid}`).update({ servicios: ['Reformas', 'Piscinas'] }); // llega un cambio mientras escribe
  await a.waitForTimeout(900);
  ok(await a.inputValue('#mw-frase') === 'Obras que *duran*' && await a.isChecked('#mw-c-azul'), 'un cambio de fuera no le borra lo escrito');
  await a.captura('p4-editor');
  await a.fill('#mw-dir', 'Proyectos 360');
  await a.click('form[data-form=miweb] [type=submit]');
  await a.locator('[data-mw-link][href="/empresa/proyectos-360"]').waitFor({ timeout: 15000 });
  ok(!(await D.doc('paginas/proyectos-y-gestion-360').get()).exists, 'cambia de dirección y la vieja queda libre');

  paso('Un cliente la abre y pide presupuesto');
  for (const [n, movil] of [['escritorio', false], ['movil', true]]) {
    const c = await pagina(n, movil);
    await c.goto(WEB + 'empresa/?e=proyectos-360');
    await c.locator('.hero h1', { hasText: 'Obras que duran' }).waitFor({ timeout: 15000 });
    ok(await c.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n}: nada se sale de la pantalla`);
    ok(await c.locator('.no').count() === 1, `${n}: enseña que ha firmado las normas`);
    await c.fill('#pi', 'Cambiar el baño entero');
    await c.click('.pi button');
    await c.waitForTimeout(900);
    await c.selectOption('[name=gremio]', 'reformas');
    await c.selectOption('[name=zona]', 'Inca');
    await c.fill('[name=nombre]', 'Neus Pol');
    await c.fill('[name=telefono]', '600');
    await c.fill('[name=email]', 'neus@x.test');
    await c.click('[data-pedir] [type=submit]');
    ok(await c.locator('.er').isVisible(), `${n}: avisa si falta algo`);
    await c.fill('[name=telefono]', '600111222');
    await c.check('[name=ok]');
    await c.click('[data-pedir] [type=submit]');
    await c.locator('.hecho').waitFor({ timeout: 20000 });
    await c.captura(`p5-${n}`);
  }
  const s = await D.collection('solicitudes').get();
  ok(s.size === 2 && s.docs.every((d) => d.data().directa && d.data().tomadaPor[0] === uid), 'los dos clientes van directos a esa empresa');

  paso('Lo ve en su panel, y si la apaga desaparece');
  await a.goto(WEB + '?emu#panel');
  await a.reload();
  await a.locator('.studio').waitFor({ timeout: 20000 });
  await a.goto(WEB + '?emu#clientes');
  await a.getByText('Desde la página web de la empresa').first().waitFor({ timeout: 15000 });
  ok(await a.locator('[data-act=adm-repartir]').count() === 0, 'el club ve de dónde llegó y no se lo da a otra');
  await a.captura('p6-clientes');
  await a.goto(WEB + '?emu#mi-web');
  await a.uncheck('#mw-on', { force: true });
  await a.click('form[data-form=miweb] [type=submit]');
  await a.locator('[data-mw-link]').waitFor({ state: 'detached', timeout: 15000 });
  const x = await pagina('apagada');
  await x.goto(WEB + 'empresa/?e=proyectos-360');
  await x.getByText('Esta página ya no está').waitFor({ timeout: 15000 });
  ok(true, 'apagada, nadie la ve');
} catch (e) { fallos.push(e.message.split('\n').slice(0, 3).join(' ')); }
await browser.close();
console.log(fallos.length ? `\n✗ ${fallos.length} fallos:\n- ${fallos.join('\n- ')}` : '\n✓ Todo bien');
process.exit(fallos.length ? 1 : 0);
