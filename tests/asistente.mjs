// El asistente en un navegador real contra los emuladores (con una IA de mentira que no gasta nada):
// un cliente pregunta, cuenta su obra y la manda desde el chat; al club le llega ya filtrada y elige empresa con un toque.
// Uso (con los emuladores y el servidor en marcha, como en recorrido.mjs): node tests/asistente.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';

process.env.FIREBASE_AUTH_EMULATOR_HOST ||= '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080';
const { chromium } = createRequire(import.meta.url)('playwright');
const { initializeApp } = await import('firebase-admin/app');
const { getAuth } = await import('firebase-admin/auth');
const { getFirestore, Timestamp } = await import('firebase-admin/firestore');
initializeApp({ projectId: 'demo-club' });
const A = getAuth(), D = getFirestore();
const OUT = process.argv[2] || 'capturas';
mkdirSync(OUT, { recursive: true });
const WEB = 'http://localhost:8765/', x = Date.now().toString(36), fallos = [];
const ok = (c, t) => { console.log(`${c ? '✓' : '✗'} ${t}`); if (!c) fallos.push(t); };

async function cuenta(clave, ficha, rol = 'socio') {
  const email = `${clave}-${x}@x.test`;
  const { uid } = await A.createUser({ email, password: 'clave-segura-123', emailVerified: true });
  await A.setCustomUserClaims(uid, { rol, plan: 'gratis' });
  await D.doc(`usuarios/${uid}`).set({ email, rol, plan: 'gratis', estado: 'activo', alta: Timestamp.now(), avisos: { guia: true, guiaClub: true }, decalogo: { version: '2026-12', firmadoPor: 'Firma' } });
  if (ficha) await D.doc(`socios/${uid}`).set({ tipo: 'empresa', sistemas: [], estado: 'activo', plan: 'gratis', fotos: [], servicios: [], sobre: 'Obras bien hechas.', disponible: true, creado: Timestamp.now(), ...ficha });
  return { uid, email };
}
await Promise.all((await D.collection('limites').get()).docs.map((d) => d.ref.delete()));
const [jefe, inca] = await Promise.all([cuenta('jefa', null, 'admin'), cuenta('inca', { nombre: `Baños Raiguer ${x}`, gremios: ['reformas'], zona: 'Inca' }),
  cuenta('palma', { nombre: `Reformas Llevant ${x}`, gremios: ['reformas'], zona: 'Palma' }), cuenta('luz', { nombre: `Electra ${x}`, gremios: ['electricidad'], zona: 'Inca' })]);

const nav = await chromium.launch();
async function pagina(url, movil) {
  const p = await (await nav.newContext(movil ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })).newPage();
  p.setDefaultTimeout(12000); p.on('pageerror', (e) => fallos.push(`error de página: ${e.message}`)); p.on('dialog', (d) => d.accept());
  p.captura = async (n) => { await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/${n}.png` }); };
  p.dice = (t) => p.locator('.ch-l').getByText(t, { exact: false }).last().waitFor({ timeout: 15000 });
  p.pulsa = (t) => p.locator('.ch-o button', { hasText: t }).click();
  p.escribe = async (t, c = '#ch-t') => { await p.fill(c, t); await p.press(c, 'Enter'); };
  /** Lo primero que pregunta es el nombre. */
  p.meLlamo = async (t, c = '#ch-t') => { await p.dice('¿Cómo te llamas?'); await p.locator('.ch-o button', { hasText: 'Prefiero no decirlo' }).waitFor(); if (t) await p.escribe(t, c); else await p.pulsa('Prefiero no decirlo'); };
  await p.goto(WEB + url);
  return p;
}

async function cliente(movil, n) {
  const c = await pagina('reformas/banos/', movil);
  if (movil) { await c.captura(`${n}-arriba`); await c.evaluate(() => scrollTo(0, 1100)); }
  await c.waitForSelector('.ch-b'); await c.captura(`${n}-boton`);
  await c.click('.ch-b'); await c.dice('Pregúntame lo que quieras'); await c.captura(`${n}-abierto`);
  await c.pulsa('¿Cuánto cuesta pedirlo?'); await c.dice('¿Cómo te llamas?'); await c.captura(`${n}-nombre`); await c.meLlamo('soy laura'); await c.dice('Mucho gusto, Laura.'); await c.dice('es gratis'); await c.captura(`${n}-gusto`);
  await c.pulsa('Quiero pedir presupuesto'); await c.pulsa('Reformar el baño'); await c.pulsa('Cambiar bañera por ducha');
  await c.dice('municipio'); await c.captura(`${n}-charla`);
  await c.escribe('Inca'); await c.pulsa('Lo antes posible'); await c.pulsa('6.000 a 15.000');
  await c.dice('Esto es lo que mandamos'); await c.captura(`${n}-resumen`);
  ok((await c.inputValue('.ch-c [name=que]')).includes('plato de ducha'), 'la obra sale ya escrita');
  ok(await c.inputValue('.ch-c [name=nombre]') === 'Laura', 'el nombre ya viene puesto en la ficha');
  await c.fill('.ch-c [name=nombre]', `Laura ${x}`); await c.fill('.ch-c [name=email]', 'mal'); await c.click('.ch-c [type=submit]'); await c.dice('Escribe un correo válido');
  await c.fill('.ch-c [name=email]', `laura-${x}@x.test`); await c.click('.ch-c [type=submit]'); await c.dice('Marca la casilla'); await c.captura(`${n}-aviso`);
  await c.click('.ch-c .ch-ok input'); await c.click('.ch-c [type=submit]'); await c.dice('Enviado. Gracias.'); await c.captura(`${n}-enviado`);
  ok(await c.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no se sale de la pantalla');
  await c.keyboard.press('Escape'); await c.waitForSelector('.ch-v', { state: 'hidden', timeout: 3000 }); ok(true, 'se cierra');
}
/** La ventana de pedir presupuesto: empieza sabiendo qué, dónde y cuándo, y termina con la obra mandada. */
async function ventana(movil, n) {
  const c = await pagina('reformas/banos/', movil);
  await c.click('[data-campo=donde] .bf'); await c.click('[data-zona=Inca]'); await c.click('[data-cuando="Lo antes posible"]');
  await c.click('.busca [type=submit]'); await c.waitForSelector('.ficha[open] .charla'); await c.dice('reformar el baño en Inca, lo antes posible'); await c.captura(`${n}-abre`);
  await c.locator('.charla .varias button').first().click(); await c.locator('.charla .varias button').nth(1).click(); await c.captura(`${n}-marca`); await c.click('.charla .sigue');
  await c.meLlamo('Marga Riera', '#fi-t'); await c.dice('Mucho gusto, Marga.'); await c.captura(`${n}-gusto`); await c.escribe('Quiero plato de ducha', '#fi-t'); await c.pulsa('6.000 a 15.000');
  await c.dice('Esto es lo que mandamos'); await c.captura(`${n}-resumen`);
  await c.fill('.ch-c [name=nombre]', `Marga ${x}`); await c.fill('.ch-c [name=email]', `marga-${x}@x.test`); await c.click('.ch-c .ch-ok input'); await c.click('.ch-c [type=submit]');
  await c.dice('Enviado. Gracias.'); await c.captura(`${n}-enviado`); ok(true, 'la ventana de pedir termina con la obra mandada');
  await c.click('.ficha .fx');
  // Si la IA no contesta, sale el formulario de siempre con lo que ya había escrito.
  await c.click('.busca [type=submit]'); await c.escribe('Tengo la ia caída y goteras', '#fi-t'); await c.waitForSelector('.fi > form:not([hidden])');
  ok((await c.inputValue('.fi > form [name=que]')).includes('goteras'), 'sin IA, sale el formulario y no se pierde lo escrito'); await c.captura(`${n}-formulario`);
}
/** Un constructor entra en el club hablando: charla, firma, correo y contraseña. */
async function constructor(movil, n) {
  const p = await pagina('?emu', movil), email = `biel-${x}@x.test`;
  await p.waitForSelector('.ch-b', { state: 'visible', timeout: 20000 }); await p.click('.ch-b'); await p.pulsa('Quiero entrar en el club'); await p.meLlamo('Biel'); await p.dice('¿Cómo se llama');
  await p.escribe(`Se llama Pons ${x}`); await p.pulsa('Soy autónomo'); await p.pulsa('Electricista'); await p.pulsa('Inca');
  await p.dice('Tu alta, lista para firmar'); await p.captura(`${n}-alta`);
  await p.click('.ch-alta [data-cz-k="*"]'); await p.fill('.ch-alta [name=firma]', 'Biel'); await p.click('.ch-alta [type=submit]'); await p.dice('nombre y apellidos de quien');
  await p.fill('.ch-alta [name=firma]', 'Biel Pons Mas'); await p.fill('.ch-alta [name=email]', email); await p.click('.ch-alta [name=normas]'); await p.click('.ch-alta [name=ok]'); await p.click('.ch-alta [type=submit]');
  await p.dice('Mira tu correo'); await p.captura(`${n}-correo`);
  const s = (await D.collection('altas').where('email', '==', email).get()).docs[0];
  const llave = randomBytes(32).toString('hex'); await D.doc(`altas/${createHash('sha256').update(llave).digest('hex')}`).set(s.data()); await s.ref.delete();
  await p.goto(`${WEB}?emu&c=1#confirmar-${llave}`); await p.waitForSelector('#cf-pass', { timeout: 20000 }); await p.captura(`${n}-confirma`);
  await p.fill('#cf-pass', 'clave-segura-123'); await p.click('form[data-form=confirmar] [type=submit]');
  await p.waitForSelector('body[data-shell=app][data-route=panel]', { timeout: 25000 }); ok(true, 'el constructor queda dentro sin rellenar nada dos veces'); await p.captura(`${n}-dentro`);
}
async function portadaMovil() { const p = await pagina('?emu', true); await p.waitForSelector('.ch-b', { state: 'visible', timeout: 20000 }); await p.captura('3-portada-movil'); }
async function portada() {
  const p = await pagina('?emu', false);
  await p.waitForSelector('.ch-b', { state: 'visible', timeout: 20000 }); await p.captura('3-portada');
  await p.click('.ch-b'); await p.escribe('¿Trabajáis en Marte?'); await p.meLlamo(''); await p.dice('Te contesta una persona'); await p.captura('3-duda');
  await p.fill('.ch-d [name=nombre]', `Tomeu ${x}`); await p.fill('.ch-d [name=email]', 'curioso@x.test'); await p.click('.ch-d .ch-ok input'); await p.click('.ch-d [type=submit]'); await p.dice('Te contestamos por correo'); ok(true, 'lo que no sabe se lo pasa a una persona');
  await p.escribe('ia caída'); await p.dice('Ahora mismo no puedo'); ok(true, 'si la IA se cae, ofrece escribir a una persona');
  await p.click('.ch-x'); await p.evaluate(() => { location.hash = 'entrar'; }); await p.fill('#en-email', jefe.email); await p.fill('#en-pass', 'clave-segura-123'); await p.click('form[data-form=entrar] [type=submit]');
  await p.waitForSelector('body[data-shell=app]', { timeout: 20000 }); ok(!(await p.isVisible('.ch-b')), 'dentro de la plataforma no estorba');
  return p;
}
const [, , j] = await Promise.all([cliente(true, '1-movil'), cliente(false, '2-ordenador'), portada(), portadaMovil(), ventana(false, '5-ventana'), ventana(true, '6-ventana-movil'), constructor(false, '7')]);

console.log('\n▸ El club');
await D.collection('solicitudes').add({ obra: { gremio: 'reformas', zona: 'Palma', descripcion: 'Quiero hacer cosas en casa, ya diré.', presupuesto: '', plazo: '' }, estado: 'nueva', tomadaPor: [], interesados: [], creada: Timestamp.now(), publicadaEn: null });
await j.evaluate(() => { location.hash = 'clientes'; });
await j.waitForSelector('.filtro-ia.falta', { timeout: 20000 }); await j.waitForSelector('.filtro-ia.listo');
await j.screenshot({ path: `${OUT}/4-club.png`, fullPage: true });
ok(await j.evaluate(() => document.querySelector('.ngrid .filtro-ia').classList.contains('listo')), 'los que están listos salen los primeros');
const carta = j.locator('.obra-n', { has: j.locator('.filtro-ia.listo') }).first();
ok((await carta.locator('.propuestos button').count()) >= 2 && (await carta.locator('.propuestos b').first().textContent()).startsWith('Baños Raiguer'), 'propone primero a quien es del oficio y del mismo pueblo');
ok(!(await carta.locator('.propuestos').textContent()).includes(`Electra ${x}`), 'no propone a quien no hace ese trabajo');
await j.selectOption('[data-admfiltro=cclase]', 'falta'); await j.waitForSelector('.filtro-ia.listo', { state: 'detached' }); ok(true, 'se pueden ver solo los que les falta algo'); await j.selectOption('[data-admfiltro=cclase]', '');
await j.setViewportSize({ width: 390, height: 844 }); await j.waitForTimeout(500); await j.screenshot({ path: `${OUT}/4-club-movil.png` });
ok(await j.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'cabe en el móvil'); await j.setViewportSize({ width: 1440, height: 900 });
await carta.locator('.propuestos button', { hasText: `Baños Raiguer ${x}` }).click(); await j.getByText('ya tiene el contacto').waitFor({ timeout: 15000 });
ok((await D.collection('solicitudes').where('tomadaPor', 'array-contains', inca.uid).get()).size === 1, 'con un toque, el cliente es de esa empresa');

console.log('\n▸ El asistente en el panel');
await j.evaluate(() => { location.hash = 'panel'; }); await j.waitForSelector('.st-dark .as-r'); await j.waitForTimeout(700); await j.screenshot({ path: `${OUT}/8-inicio.png` });
await j.click('.st-dark .as-r'); await j.waitForSelector('.as-duda'); await j.waitForTimeout(500);
await j.locator('.as-l > li > button', { hasText: `Pons ${x}` }).click(); await j.waitForSelector('.as-m'); await j.screenshot({ path: `${OUT}/8-asistente.png`, fullPage: true });
const quienes = await j.locator('.as-l b').allTextContents();
ok(quienes.includes('Biel Pons Mas') && quienes.includes(`Laura ${x}`) && quienes.includes(`Tomeu ${x}`), 'de cada conversación se sabe con quién fue');
await j.setViewportSize({ width: 1000, height: 780 }); await j.waitForTimeout(500); await j.screenshot({ path: `${OUT}/8-asistente-mediano.png` });
ok(await j.evaluate(() => document.querySelector('.tb .bp').offsetWidth > 300), 'la agenda de arriba se ve también en una ventana mediana'); await j.setViewportSize({ width: 1440, height: 900 });
const duda = j.locator('.as-duda', { hasText: 'Marte' }).first();
await duda.locator('textarea').fill('Todavía no. Trabajamos en toda Mallorca.'); await duda.locator('[type=submit]').click(); await j.getByText('Le llega a su correo').waitFor({ timeout: 15000 }); ok(true, 'la duda se contesta desde el panel');
// Alex le pregunta por su club: contesta con nombres, pero a la IA no le ha llegado ninguno.
const salen = []; j.on('request', (r) => { if (r.url().includes('preguntarClub') && r.method() === 'POST') salen.push(r.postData()); });
const pregunta = async (t, n) => { await j.fill('#cj-t', t); await j.locator('.cj-f button').click(); await j.waitForSelector(`.cj:not(.pensando) .cj-ia:nth-child(${n})`, { timeout: 20000 }); return j.locator('.cj-ia').last().innerText(); };
const vuelve = await pregunta(`¿Quién no ha vuelto? ¿Baños Raiguer ${x}?`, 2);
ok(/Llama a (?!un socio)\S+/.test(vuelve) && !vuelve.includes('['), 'el asistente contesta a Alex con el nombre del socio');
ok(salen.length === 1 && !/Raiguer|Electra|@x\.test|curioso|Laura|Tomeu/.test(salen[0]), 'a la IA no le llega ningún nombre ni correo');
await pregunta('Escríbeme un mensaje para el grupo', 4); ok(await j.locator('.cj-t [data-cj=copiar]').count() === 1, 'le escribe un mensaje listo para copiar');
await j.reload(); await j.waitForSelector('.cj-ia'); ok(await j.locator('.cj-m').count() === 4 && !(await j.locator('.cj-l').innerText()).includes('['), 'al recargar, la conversación sigue ahí');
await j.click('#as-t-hecho'); await j.waitForSelector('.as-hizo'); ok(/He dado de alta a/.test(await j.locator('.as-hizo').innerText()), 'se ve lo que ha hecho él solo'); await j.screenshot({ path: `${OUT}/8-lo-hecho.png` }); await j.click('.cj-n');
await j.setViewportSize({ width: 390, height: 844 }); await j.waitForTimeout(500); await j.screenshot({ path: `${OUT}/8-asistente-movil.png`, fullPage: true });
ok(await j.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'el asistente cabe en el móvil'); await j.setViewportSize({ width: 1440, height: 900 });
await j.evaluate(() => { location.hash = 'altas'; }); const pons = j.locator('.al-l li', { hasText: `Pons ${x}` }); await pons.getByText('por el chat').waitFor(); await j.waitForTimeout(500); await j.screenshot({ path: `${OUT}/8-altas.png` });
ok(await pons.locator('[data-act=adm-decidir]').count() === 0, 'el alta ha entrado sola y Alex ve quién es');

await nav.close();
console.log(fallos.length ? `\n✗ ${fallos.length} fallos:\n${fallos.join('\n')}` : '\n✓ Asistente sin fallos');
process.exit(fallos.length ? 1 : 0);
