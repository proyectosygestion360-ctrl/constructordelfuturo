// Recorrido completo en un navegador real contra los emuladores (nunca contra la base real).
//
//   1. npx --prefix tests firebase emulators:start --only auth,firestore,functions,storage --project demo-club
//   2. python3 -m http.server 8765
//   3. node tests/recorrido.mjs [carpeta-de-capturas]
//
// Hace de socio, de administrador y de cliente, y guarda capturas de cada paso.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { initializeApp } = await import('firebase-admin/app');
const { getAuth } = await import('firebase-admin/auth');

initializeApp({ projectId: 'demo-club' });
const A = getAuth();
const WEB = 'http://localhost:8765/?emu';
const OUT = process.argv[2] || 'capturas';
mkdirSync(OUT, { recursive: true });

const fallos = [];
const paso = (t) => console.log(`\n▸ ${t}`);
const ok = (cond, t) => { console.log(`  ${cond ? '✓' : '✗'} ${t}`); if (!cond) fallos.push(t); };

async function limpiar() {
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-club/accounts', { method: 'DELETE' });
  await fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-club/databases/(default)/documents', { method: 'DELETE' });
}

const browser = await chromium.launch();
async function pagina(nombre, movil = false) {
  const ctx = await browser.newContext(movil
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fallos.push(`${nombre}: error de página ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|net::/.test(m.text())) console.log(`    [${nombre} consola] ${m.text().slice(0, 200)}`); });
  p.captura = (n) => p.screenshot({ path: `${OUT}/${n}.png`, fullPage: false });
  return p;
}
const esperarTexto = (p, t, timeout = 20000) => p.getByText(t, { exact: false }).filter({ visible: true }).first().waitFor({ timeout });

async function registrar(p, email, espera = '#al-name') {
  await p.goto(WEB + '#alta');
  await p.fill('#rg-email', email);
  await p.fill('#rg-pass', 'clave-segura-123');
  await p.click('form[data-form=registro] [type=submit]');
  await esperarTexto(p, 'Mira tu correo');
  const u = await A.getUserByEmail(email);
  // Abre el enlace que lleva el correo, como haría la persona.
  let codigo;
  for (let i = 0; i < 40 && !codigo; i++) {
    const { oobCodes = [] } = await (await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-club/oobCodes')).json();
    codigo = oobCodes.filter((x) => x.email === email && x.requestType === 'VERIFY_EMAIL').at(-1)?.oobCode;
    if (!codigo) await new Promise((ok) => setTimeout(ok, 250));
  }
  if (!codigo) throw new Error(`No se ha pedido el correo de confirmación de ${email}`);
  await p.evaluate((c) => { location.hash = `correo-${c}`; }, codigo);
  await p.waitForSelector(espera, { timeout: 20000 });
  return u.uid;
}

async function alta(p, nombre, gremio = 'reformas', zona = 'Palma') {
  const sigue = () => p.click('form[data-form=alta] [type=submit]'); // una pregunta por pantalla
  await p.fill('#al-name', nombre); await sigue();
  await p.check(`#al-g-${gremio}`, { force: true }); await sigue();
  await p.selectOption('#al-zona', zona); await p.click('label[for=al-h-pueblo]'); await sigue();
  await p.fill('#al-signer', 'Persona Firmante Prueba');
  await p.check('#al-ok', { force: true });
  await p.check('#al-legal', { force: true });
  await p.click('form[data-form=alta] [type=submit]');
}

try {
  await limpiar();

  paso('Web pública');
  const web = await pagina('web');
  await web.goto(WEB);
  await esperarTexto(web, 'Mallorca');
  ok(await web.locator('[data-act=demo-login]').count() === 0, 'sin botones de demo en la web real');
  ok(await web.locator('a[href="#entrar"]').count() > 0, 'botón Entrar visible');
  await web.captura('01-web');

  paso('Alta de un socio');
  const s1 = await pagina('socio1');
  await s1.goto(WEB + '#alta');
  await s1.waitForSelector('#rg-email');
  await s1.captura('02-alta-paso1');
  await s1.fill('#rg-email', 'malo');
  await s1.fill('#rg-pass', '123');
  await s1.click('form[data-form=registro] [type=submit]');
  ok(await s1.locator('#rg-err').isVisible(), 'avisa si el correo o la contraseña están mal');
  const uid1 = await registrar(s1, 'nivelia@x.test');
  await s1.captura('03-alta-paso3');
  await s1.click('form[data-form=alta] [type=submit]');
  ok(await s1.locator('#al-err').isVisible(), 'el alta no se envía vacía');
  await alta(s1, 'Nivelia Reformas');
  await s1.locator('.st-title', { hasText: 'Persona' }).waitFor({ timeout: 20000 });
  ok(await s1.getByText('Alex va a echar un vistazo').count() === 0, 'entra solo, sin que nadie le apruebe');
  await s1.locator('.g-carta').waitFor();
  await s1.waitForTimeout(700);
  await s1.captura('04a-guia');
  for (let i = 0; i < 8 && await s1.locator('.g-carta [data-g=sigue]').count(); i++) await s1.click('.g-carta [data-g=sigue]');
  await s1.setInputFiles('#g-logo', 'img/emblema-128.png');
  await s1.locator('.g-carta a[href="#mi-ficha"]').waitFor({ timeout: 20000 });
  ok(true, 'la guía acaba con la foto de perfil subida');
  await s1.waitForTimeout(500);
  await s1.captura('04b-guia-foto');
  await s1.click('.g-carta a[href="#mi-ficha"]');
  await s1.waitForSelector('form[data-form=ficha]');
  await s1.reload();
  await s1.goto(WEB + '#panel');
  await s1.locator('.st-title', { hasText: 'Persona' }).waitFor({ timeout: 20000 });
  await s1.waitForTimeout(800);
  ok(await s1.locator('.g-carta').count() === 0, 'la guía no vuelve a salir');
  await s1.captura('04-panel-nuevo');

  paso('Segundo socio');
  const s2 = await pagina('socio2');
  const uid2 = await registrar(s2, 'tubex@x.test');
  await alta(s2, 'Tubex Fontanería', 'fontaneria', 'Inca');
  await s2.locator('.g-carta').waitFor({ timeout: 20000 });
  await s2.click('.g-carta [data-g=fin]');

  paso('Administrador');
  const ad = await pagina('admin');
  const sinWeb = async (n) => ok(await ad.locator('.rail').count() === 1 && await ad.locator('.menu-b, #nav-links').count() === 0 && !(await ad.evaluate(() => document.querySelector('#foot')?.innerText || '')).trim(), `${n}: nada de la web dentro de la plataforma`);
  await registrar(ad, 'admin@club.test', '.control');
  await ad.click('.g-carta [data-g=fin]');
  ok(true, 'el admin entra directo a su panel, sin rellenar ficha');
  await ad.goto(WEB + '#admin');
  await ad.locator('.control').waitFor({ timeout: 20000 });
  await ad.locator('.socio-n', { hasText: 'Nivelia Reformas' }).waitFor({ timeout: 20000 });
  await sinWeb('panel');
  await ad.captura('05a-admin-panel');
  await ad.goto(WEB + '#altas');
  for (const n of ['Nivelia Reformas', 'Tubex Fontanería']) await ad.locator('.al-l li', { hasText: n }).waitFor({ timeout: 20000 });
  ok(await ad.locator('[data-act=adm-decidir]').count() === 0, 've quién ha entrado y no tiene nada que aprobar');
  await ad.captura('05-altas');
  /** Alex abre su asistente, lee el consejo y aprueba. */
  const aprueba = async (texto, foto) => {
    await ad.goto(WEB + '#asistente');
    const c = ad.locator('.pt-c', { hasText: texto });
    await c.locator('.pt-dice.si').waitFor({ timeout: 25000 });
    if (foto) { await ad.waitForTimeout(400); await ad.captura(foto); }
    await c.locator('[data-act=pt-si]').click();
    await c.waitFor({ state: 'detached', timeout: 20000 });
  };
  await ad.goto(WEB + '#socios');
  await ad.locator(`select[data-adm=plan][data-uid="${uid1}"]`).selectOption('vip');
  await esperarTexto(ad, 'Plan cambiado');
  ok(true, 'cambia el plan de Nivelia a VIP');
  ok(await ad.$$eval('select[data-adm=rol] option', (o) => o.length > 0 && o.every((x) => ['socio', 'moderador'].includes(x.value))), 'a nadie se le puede hacer administrador');
  ok(await ad.locator('.fijo.unico').count() === 1, 'administrador solo hay uno y su rol no se puede tocar');
  await ad.goto(WEB + '#panel'); await ad.locator('.socio-n').first().waitFor({ timeout: 20000 });
  ok(await ad.$$eval('.ncard', (l) => l.every((c) => [...c.querySelectorAll('*')].every((e) => !e.offsetParent || e.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1))), 'ninguna tarjeta del panel sale cortada');

  paso('Cliente pide presupuesto');
  await web.goto(WEB);
  await web.click('.menu-b');
  await web.locator('#nav-links a.cli').click();
  await web.waitForSelector('.busca');
  ok(new URL(web.url()).pathname === '/reformas/', 'la web lleva a la página de clientes');
  await web.goto(new URL('/reformas/integral/?utm_source=instagram&utm_medium=anuncio&utm_campaign=palma-enero', WEB).href);
  await web.click('.bs');
  await web.locator('[data-zona="Palma"]').click();
  await web.locator('[data-cuando="Lo antes posible"]').click();
  await web.click('.bs');
  await web.click('.ficha [data-form]'); await web.fill('.ficha [name=que]', 'Reforma integral de un piso de 90 m² en Palma, cocina y dos baños.');
  await web.click('[data-sigue]');
  await web.fill('.ficha [name=nombre]', 'Laura Cliente');
  await web.fill('.ficha [name=email]', 'laura@cliente.test');
  await web.captura('06-cliente-formulario');
  await web.click('.ficha [type=submit]');
  ok(await web.locator('[data-paso="2"] .er').isVisible(), 'pide aceptar la privacidad');
  await web.check('.ficha [name=ok]', { force: true });
  await web.click('.ficha [type=submit]');
  await esperarTexto(web, 'Recibido. Gracias.');
  ok(true, 'la solicitud se envía');

  paso('El admin la revisa y pregunta a los socios');
  await ad.goto(WEB + '#clientes');
  await esperarTexto(ad, 'Reforma integral de un piso');
  await sinWeb('clientes');
  await ad.click('[data-act=adm-contacto]');
  await esperarTexto(ad, 'laura@cliente.test');
  ok(true, 've el contacto del cliente');
  await esperarTexto(ad, 'palma-enero');
  ok(true, 've de qué anuncio ha llegado');
  await ad.captura('07-admin-solicitud');
  await ad.click('[data-act=adm-publicar]');
  await esperarTexto(ad, 'Publicada.');
  ok(true, 'pregunta a los socios quién la quiere');

  paso('El socio VIP se apunta');
  await s1.reload();
  await s1.locator('.st-title', { hasText: 'Persona' }).waitFor({ timeout: 20000 });
  await s1.goto(WEB + '#clientes');
  await esperarTexto(s1, 'Reforma integral de un piso');
  await s1.captura('08-clientes-vip');
  await s1.locator('[data-act=take-client]').first().click();
  await s1.click('form[data-form=take] [type=submit]');
  await esperarTexto(s1, 'Te has apuntado');
  ok(await s1.getByText('laura@cliente.test').count() === 0, 'se apunta y todavía no ve los datos del cliente');

  paso('El socio Gratis no la ve');
  await s2.reload();
  await s2.goto(WEB + '#clientes');
  await s2.waitForTimeout(3000);
  ok(await s2.getByText('Reforma integral de un piso').count() === 0, 'Gratis no ve la obra');

  paso('El admin elige empresa, y luego la cambia');
  await ad.goto(WEB + '#clientes');
  await ad.locator('[data-act=adm-repartir]').first().click();
  await ad.locator('.reparto li:not([hidden])').first().waitFor();
  ok((await ad.locator('.reparto li:not([hidden])').first().innerText()).includes('Le interesa'), 'primero sale el socio que se ha apuntado');
  await ad.captura('07b-repartir');
  ad.once('dialog', (d) => d.accept());
  await ad.locator('.reparto li:not([hidden]) [data-act=adm-pasar]').first().click();
  await esperarTexto(ad, 'ya tiene el contacto');
  await s1.reload();
  await s1.goto(WEB + '#clientes');
  await esperarTexto(s1, 'laura@cliente.test');
  ok(true, 'la empresa elegida recibe los datos del cliente');
  await ad.getByText('Cambiar empresa').first().click();
  await ad.locator('.reparto li:not([hidden])').first().waitFor();
  await ad.captura('07c-cambiar');
  ad.once('dialog', (d) => d.accept());
  await ad.locator('.reparto li:not([hidden]) [data-act=adm-pasar]').first().click();
  await esperarTexto(ad, 'ya no ve sus datos');
  await s2.reload();
  await s2.goto(WEB + '#clientes');
  await esperarTexto(s2, 'laura@cliente.test');
  await s2.captura('08b-cliente-repartido');
  ok(true, 'el socio Gratis recibe el cliente que le pasa el club');

  paso('Comunidad');
  await s1.goto(WEB + '#comunidad');
  await s1.waitForSelector('form[data-form=post] textarea');
  await s1.fill('form[data-form=post] textarea', 'Terminamos hoy una reforma en Son Espanyolet. Gracias al equipo de Tubex por la fontanería.');
  await s1.click('form[data-form=post] [type=submit]');
  await esperarTexto(s1, 'Publicado en la comunidad');
  await s2.goto(WEB + '#comunidad');
  await esperarTexto(s2, 'Son Espanyolet');
  ok(true, 'la publicación sale sola y llega al otro socio en directo');
  await s2.locator('[data-act=like]').first().click();
  await s2.waitForTimeout(1500);
  await s1.captura('09-comunidad');

  paso('Calendario y reuniones');
  await s1.goto(WEB + '#reuniones');
  await esperarTexto(s1, 'Las convoca el club');
  ok(await s1.locator('main [data-act=ev-nuevo]').count() === 0, 'un socio no tiene botón de convocar reuniones');
  await s1.goto(WEB + '#calendario');
  await s1.locator('.ag-head [data-act=ev-nuevo]').click();
  ok(await s1.locator('.ev-para, .ev-inv').count() === 0 && !(await s1.locator('#ev-enlace').isVisible()), 'lo que apunta un socio en su agenda es solo suyo');
  await s1.fill('#ev-title', 'Comprar azulejos');
  await s1.fill('#ev-fecha', new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10));
  await s1.captura('09a-apuntar');
  await s1.click('form[data-form=evento] [type=submit]');
  await esperarTexto(s1, 'Guardado en tu calendario');
  await ad.goto(WEB + '#reuniones');
  await ad.locator('.ag-head [data-act=ev-nuevo]').click();
  await ad.locator('.ev-para label', { hasText: 'Con invitación' }).click();
  await ad.fill('#ev-title', 'Ver los baños de Son Espanyolet');
  await ad.fill('#ev-fecha', new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10));
  await ad.fill('#ev-hora', '09:30');
  for (const t of ['Tubex', 'Nivelia']) await ad.locator('.ev-socios label', { hasText: t }).click();
  await ad.fill('#ev-lugar', 'Palma');
  await ad.click('form[data-form=evento] [type=submit]');
  await esperarTexto(ad, 'Reunión convocada');
  await s2.goto(WEB + '#reuniones');
  await esperarTexto(s2, 'Ver los baños de Son Espanyolet');
  await s2.captura('09b-reuniones');
  await s1.goto(WEB + '#reuniones');
  await s2.locator('.reu', { hasText: 'Son Espanyolet' }).locator('[data-r=si]').click();
  await esperarTexto(s2, 'Apuntado');
  await s1.locator('.reu', { hasText: '2 van' }).waitFor({ timeout: 15000 });
  ok(true, 'Alex invita, el socio contesta y se ve en directo');
  await s1.goto(WEB + '#calendario');
  await s1.locator('.cd-l i', { hasText: 'Ver los baños' }).first().waitFor({ timeout: 15000 });
  await s1.captura('09c-calendario');
  await ad.goto(WEB + '#comunidad');
  await ad.waitForSelector('form[data-form=post] textarea');
  await ad.fill('form[data-form=post] textarea', 'Bienvenidos al club. Esta semana nos vemos en Marratxí.');
  await ad.click('form[data-form=post] [type=submit]');
  await s2.goto(WEB + '#comunidad');
  await s2.locator('.post', { hasText: 'Bienvenidos al club' }).locator('b', { hasText: 'El Club del Constructor' }).waitFor({ timeout: 15000 });
  ok(true, 'lo que escribe el admin sale a nombre del club');
  await s2.goto(WEB + '#reuniones');
  await ad.goto(WEB + '#panel');
  await ad.locator('.newp').click();
  await ad.locator('.st-new [data-act=ev-nuevo][data-club]').click();
  await ad.fill('#ev-title', 'Desayuno de socios');
  await ad.fill('#ev-fecha', new Date(Date.now() + 4 * 864e5).toISOString().slice(0, 10));
  await ad.fill('#ev-lugar', 'Marratxí');
  await ad.click('form[data-form=evento] [type=submit]');
  await s2.locator('.reu.club', { hasText: 'Desayuno de socios' }).waitFor({ timeout: 15000 });
  ok(true, 'la reunión del club que convoca el admin les llega a los socios');
  await s2.goto(WEB + '#panel');
  await s2.locator('.tb .barra').waitFor();
  await s2.captura('09d-panel');

  paso('Bolsa de trabajo');
  await s1.goto(WEB + '#publicar');
  await s1.waitForSelector('form[data-form=job]');
  await s1.fill('form[data-form=job] [name=title]', 'Fontanería para dos baños en Palma');
  await s1.selectOption('form[data-form=job] [name=gremio]', 'fontaneria');
  await s1.selectOption('form[data-form=job] [name=zona]', 'Palma');
  await s1.fill('form[data-form=job] [name=start]', 'Enero 2027');
  await s1.fill('form[data-form=job] [name=budget]', '6.000 €');
  await s1.fill('form[data-form=job] [name=commission]', '10');
  await s1.captura('09e-pasar');
  await s1.fill('form[data-form=job] [name=desc]', 'Dos baños completos, tuberías nuevas y conexión a bajante existente.');
  await s1.click('form[data-form=job] [type=submit]');
  await esperarTexto(s1, 'Trabajo subido');
  await ad.goto(WEB + '#asistente');
  const suya = ad.locator('.pt-c', { hasText: 'Fontanería para dos baños en Palma' });
  await suya.locator('.pt-dice.si').waitFor({ timeout: 25000 });
  await ad.captura('09f-llega-a-alex');
  await suya.locator('[data-act=tr-abrir]').click();
  await ad.locator('[data-act=tr-preguntar]').click();
  await esperarTexto(ad, 'Si no se lleva nada, pon 0');
  await ad.fill('#tr-club', '3');
  await ad.locator('#tr-e', { hasText: '180 €' }).waitFor();
  ok(/600 €.*180 €.*5\.220 €/.test(await ad.locator('#tr-e').innerText()), 'Alex ve en euros lo que se lleva cada uno');
  await ad.captura('09g-elegir');
  await ad.locator('[data-act=tr-proponer]').click();
  await esperarTexto(ad, 'Le propusiste');
  await ad.captura('09h-esperando');
  await s1.goto(WEB + '#trabajos');
  await s1.locator('.pacto', { hasText: '180 €' }).waitFor({ timeout: 20000 });
  await s1.captura('09i-propuesta');
  await s1.locator('[data-act=tr-otra]').click();
  await s1.fill('#to-pct', '12');
  await s1.fill('#to-nota', 'El cliente es de siempre.');
  await s1.waitForTimeout(400);
  await s1.captura('09j-pedir-otra');
  await s1.locator('form[data-form=tr-otra] [type=submit]').click();
  await esperarTexto(s1, 'Has pedido otra cosa');
  await suya.locator('.pt-n.ojo', { hasText: 'pide el 12 %' }).waitFor({ timeout: 20000 });
  await suya.locator('[data-act=tr-abrir]').click();
  await ad.fill('#tr-suyo', '10');
  await ad.locator('[data-act=tr-proponer]').click();
  await s1.locator('[data-act=tr-si]').click({ timeout: 20000 });
  await suya.locator('.pt-n.ok').waitFor({ timeout: 20000 });
  ok(true, 'Alex y quien lo pasa negocian el porcentaje y se ponen de acuerdo');
  await suya.locator('[data-act=tr-abrir]').click();
  await ad.locator('.trato.hablado').waitFor();
  await ad.waitForTimeout(400);
  await ad.captura('09k-de-acuerdo');
  await ad.locator('[data-act=tr-preguntar]').click();
  await suya.waitFor({ state: 'detached', timeout: 20000 });
  await s2.goto(WEB + '#comunidad');
  await s2.locator('.po-tr', { hasText: 'Fontanería para dos baños' }).waitFor({ timeout: 20000 });
  ok(true, 'el trabajo sale en la comunidad');
  await s2.captura('09l-comunidad');
  await s1.locator('a[href^="#trabajo-"]', { hasText: 'Fontanería para dos baños' }).first().click();
  await s1.waitForSelector('.jobview');
  const jobUrl = s1.url();
  ok(/#trabajo-/.test(jobUrl), 'trabajo publicado');
  await s2.goto(WEB + '#trabajo-' + jobUrl.split('#trabajo-')[1]);
  await s2.waitForSelector('#ap-msg');
  await s2.fill('#ap-msg', 'Nos encaja por fechas. Podemos ir a verlo esta semana.');
  await s2.click('form[data-form=apply] [type=submit]');
  await esperarTexto(s2, 'Ya lo has pedido');
  await s2.captura('10a-pedido');
  await ad.goto(WEB + '#asistente');
  await esperarTexto(ad, 'Que hablen');
  await ad.captura('10b-que-hablen');
  await ad.goto(WEB + '#panel');
  await ad.locator('.pide-n', { hasText: 'Nos encaja por fechas' }).locator('.pt-dice').waitFor({ timeout: 25000 });
  ok(await ad.$$eval('.ncard', (l) => l.every((c) => [...c.querySelectorAll('*')].every((e) => !e.offsetParent || e.getBoundingClientRect().bottom <= c.getBoundingClientRect().bottom + 1))), 'lo que toca decidir sale en el inicio, sin cortarse');
  await ad.captura('09a-inicio-decidir');
  await aprueba('Nos encaja por fechas');
  await esperarTexto(s1, 'Nos encaja por fechas');
  ok(true, 'la oferta llega al autor');
  await s1.goto(WEB + '#mensajes');
  await s1.locator('.threads a', { hasText: 'Tubex' }).click();
  await esperarTexto(s1, 'El club os ha puesto en contacto');
  await esperarTexto(s1, 'Nos encaja por fechas');
  ok(true, 'y la conversación también, con Alex dentro');
  await s1.captura('10c-conversacion');
  await s1.goto(jobUrl);
  await esperarTexto(s1, 'El club está eligiendo quién lo hace');
  ok(!(await s1.$('.applicants [data-act=assign], [data-act=tr-abrir]')), 'quien lo pasa no elige: elige Alex');
  await ad.goto(jobUrl);
  await esperarTexto(ad, 'Nos encaja por fechas');
  await ad.locator('[data-act=tr-abrir]').click();
  await ad.locator('.trato li em', { hasText: 'Le interesa' }).waitFor();
  await ad.waitForTimeout(500);
  await ad.captura('10d-darselo');
  ad.once('dialog', (d) => d.accept());
  await ad.locator('.trato li button', { hasText: 'Tubex' }).click();
  await esperarTexto(ad, 'Lo hace Tubex');
  await esperarTexto(s1, 'Lo hace');
  await s1.captura('10-trabajo');

  paso('Mensajes');
  await s2.goto(WEB + '#chat-' + uid1);
  await esperarTexto(s2, 'El club ha elegido a');
  ok(true, 'el mensaje de asignación llega');
  await s2.fill('#m-text', 'Perfecto, el lunes paso a verlo.');
  await s2.press('#m-text', 'Enter');
  await s1.goto(WEB + '#chat-' + uid2);
  await esperarTexto(s1, 'el lunes paso a verlo');
  ok(true, 'conversación en directo');
  await s1.captura('11-mensajes');
  await ad.goto(WEB + '#mensajes');
  await ad.locator('.threads a', { hasText: 'Nivelia' }).filter({ hasText: 'Tubex' }).click();
  await esperarTexto(ad, 'el lunes paso a verlo');
  await ad.fill('#m-text', 'Os lo dejo a vosotros. La comisión, por el contrato.');
  await ad.press('#m-text', 'Enter');
  await esperarTexto(s1, 'La comisión, por el contrato');
  await ad.captura('11b-alex-dentro');
  await ad.click('[data-act=conv-abre]');
  await esperarTexto(s1, 'El club ha cerrado esta conversación');
  ok(await s1.locator('#m-text').count() === 0, 'si Alex la cierra, ya no se puede escribir');
  await s1.captura('11c-cerrada');
  await ad.click('[data-act=conv-abre]');
  await s1.waitForSelector('#m-text');
  ok(true, 'y la puede volver a abrir');

  paso('Alex dice que no, con un motivo, y deja una cosa en manos del asistente');
  await s2.goto(WEB + '#comunidad');
  await s2.fill('form[data-form=post] textarea', 'Uno de aquí es un estafador, ya diré quién.');
  await s2.click('form[data-form=post] [type=submit]');
  await ad.goto(WEB + '#asistente');
  const mala = ad.locator('.pt-c', { hasText: 'estafador' });
  await mala.locator('.pt-dice.ojo').waitFor({ timeout: 25000 });
  await mala.locator('[data-act=pt-no]').click();
  await ad.locator('[data-act=pt-razon]').last().click();
  await ad.waitForTimeout(400);
  await ad.captura('10b-rechazar');
  await ad.click('form[data-form=pt-no] [type=submit]');
  await s2.locator('.pt-mias .no', { hasText: 'El club no lo ha aprobado' }).waitFor({ timeout: 20000 });
  await s2.captura('10c-no-aprobado');
  await s2.click('[data-act=pt-vale]');
  ok(await s2.locator('.pt-mias').count() === 0, 'le llega el motivo y lo quita con un «Vale»');
  await ad.locator('label[for=so-comentario]').click();
  await esperarTexto(ad, 'te lo consulto siempre');
  await ad.locator('label[for=so-comentario]').click();
  await esperarTexto(ad, 'de eso me encargo yo');
  await ad.captura('10d-mandos');
  await s2.locator('.post', { hasText: 'Son Espanyolet' }).first().locator('form[data-form=comment] input, form[data-form=comment] textarea').first().fill('Gracias a vosotros, un placer.');
  await s2.locator('.post', { hasText: 'Son Espanyolet' }).first().locator('form[data-form=comment] [type=submit]').click();
  await s2.locator('.post', { hasText: 'Son Espanyolet' }).getByText('Gracias a vosotros').first().waitFor({ timeout: 25000 });
  ok(true, 'el comentario sale solo, sin molestar a Alex');

  paso('La campana avisa a todos de lo que pasa en la comunidad');
  await s1.goto(WEB + '#panel');
  await ad.goto(WEB + '#panel');
  await s2.locator('.post', { hasText: 'Son Espanyolet' }).first().locator('form[data-form=comment] input').fill('¿Seguís en esa zona en enero?');
  await s2.locator('.post', { hasText: 'Son Espanyolet' }).first().locator('form[data-form=comment] [type=submit]').click();
  await s1.locator('.toast', { hasText: 'te ha contestado' }).waitFor({ timeout: 25000 });
  ok(true, 'a quien está dentro le salta en el momento');
  await s1.locator('.tb [data-act=abrir-pop]').first().click();
  await s1.locator('.tb .nov .nueva', { hasText: '¿Seguís en esa zona' }).waitFor({ timeout: 8000 });
  await s1.captura('10e-campana-socio');
  await ad.locator('.tb [data-act=abrir-pop]').first().click();
  await ad.locator('.tb .nov .nueva', { hasText: 'en la publicación de Nivelia' }).first().waitFor({ timeout: 8000 });
  await ad.captura('10f-campana-alex');
  ok(await ad.locator('.tb .pop.avs').isVisible(), 'la campana sigue abierta aunque lleguen más comentarios');
  ok(true, 'le sale a Alex y a los demás socios');
  await s1.locator('.tb .nov .nueva', { hasText: '¿Seguís en esa zona' }).click();
  await s1.waitForFunction(() => document.activeElement?.id?.startsWith('cm-'));
  ok(await s1.locator('.post-m .post').count() === 1, 'un toque abre la publicación, lista para contestar');
  await s1.keyboard.press('Escape');
  await s1.waitForTimeout(1500);
  await s1.reload();
  await s1.locator('.st-title', { hasText: 'Persona' }).waitFor({ timeout: 20000 });
  await s1.waitForTimeout(1200);
  ok(await s1.locator('.nov .nueva').count() === 0, 'lo que ya ha visto no vuelve a salir como nuevo');

  paso('El admin escribe a un socio');
  await ad.goto(WEB + '#chat-' + uid1);
  await ad.fill('#m-text', 'Hola, ¿todo bien con tu ficha?');
  await ad.press('#m-text', 'Enter');
  await s1.goto(WEB + '#mensajes');
  await s1.locator('.threads a', { hasText: 'El Club del Constructor' }).waitFor({ timeout: 15000 });
  await esperarTexto(s1, 'todo bien con tu ficha');
  ok(true, 'le llega a nombre del club');
  for (const h of ['trabajos', 'calendario', 'reuniones', 'mensajes', 'registro', 'mis-datos', 'decalogo', 'socio-' + uid1]) {
    await ad.goto(WEB + '#' + h); await ad.waitForTimeout(500); await sinWeb(h);
  }

  paso('Mis datos');
  await s2.goto(WEB + '#mis-datos');
  await esperarTexto(s2, 'Descargar mis datos');
  await s2.captura('12-mis-datos');

  paso('Textos legales');
  await web.goto(WEB + '#privacidad');
  await esperarTexto(web, 'Política de privacidad');
  await web.captura('13-privacidad');

  paso('Móvil');
  const m = await pagina('movil', true);
  await m.goto(WEB);
  await esperarTexto(m, 'Mallorca');
  await m.captura('14-movil-web');
  await m.goto(WEB + '#entrar');
  await m.fill('#en-email', 'nivelia@x.test');
  await m.fill('#en-pass', 'clave-segura-123');
  await m.click('form[data-form=entrar] [type=submit]');
  await m.locator('.st-title', { hasText: 'Persona' }).waitFor({ timeout: 20000 });
  ok(true, 'entra desde el móvil');
  await m.captura('15-movil-panel');

  paso('Entrar con Google');
  // La ventana de Google necesita apis.google.com: donde la red no llega, se dice y se sigue.
  if (await fetch('https://apis.google.com/js/api.js', { signal: AbortSignal.timeout(6000) }).then((r) => r.ok, () => false)) {
    // Quien se quedó a medias esperando el correo entra con Google y conserva su cuenta.
    const { uid: medias } = await A.createUser({ email: 'marta@gmail.test', password: 'clave-segura-123' });
    const g = await pagina('google');
    await g.goto(WEB + '#alta');
    await g.fill('#rg-email', 'a medias');
    const [v] = await Promise.all([g.waitForEvent('popup', { timeout: 20000 }), g.click('[data-act=google]')]);
    await v.waitForSelector('#add-account-button'); await v.click('#add-account-button');
    await v.fill('#email-input', 'marta@gmail.test');
    await v.fill('#display-name-input', 'Marta García');
    await v.click('#sign-in');
    await g.waitForSelector('#al-name', { timeout: 20000 });
    ok(await g.inputValue('#al-signer') === 'Marta García', 'con Google va directo a su ficha, sin esperar ningún correo');
    const u = await A.getUserByEmail('marta@gmail.test');
    ok(u.uid === medias && u.emailVerified, 'la cuenta que estaba a medias es la misma y queda confirmada');
    await g.captura('17-google-ficha');
    await g.context().close();
  } else console.log('    (sin acceso a apis.google.com: esta parte se prueba en GitHub)');

  paso('Suspender quita el acceso');
  await ad.goto(WEB + '#socios');
  await ad.locator(`[data-act=adm-rechazar][data-uid="${uid2}"]`).click();
  await ad.fill('#rz-motivo', 'Prueba de suspensión');
  await ad.click('form[data-form=adm-rechazar] [type=submit]');
  await esperarTexto(ad, 'Le hemos avisado');
  await s2.goto(WEB + '#panel');
  await s2.reload();
  await esperarTexto(s2, 'Tu cuenta está');
  await s2.captura('16-suspendido');
  ok(true, 'el suspendido ya no entra');
} catch (e) {
  fallos.push(`parado: ${e.message.split('\n')[0]}`);
  console.error(e);
} finally {
  await browser.close();
  console.log(fallos.length ? `\n✗ ${fallos.length} fallos:\n- ${fallos.join('\n- ')}` : '\n✓ Recorrido completo sin fallos');
  process.exit(fallos.length ? 1 : 0);
}
