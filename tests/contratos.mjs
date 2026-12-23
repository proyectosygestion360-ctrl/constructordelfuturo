// Contratos y comunidad en un navegador real contra los emuladores: dos socios que se pasan una obra,
// una empresa con su cliente, y el foro con presentaciones y fotos.
// Uso (con los emuladores y el servidor en marcha, como en recorrido.mjs): node tests/contratos.mjs [carpeta-de-capturas]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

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
const WEB = 'http://localhost:8765/';
const x = Date.now().toString(36);
const fallos = [];
const ok = (c, t) => { console.log(`${c ? '✓' : '✗'} ${t}`); if (!c) fallos.push(t); };

async function socio(clave, nombre, plan = 'vip', rol = 'socio') {
  const email = `${clave}-${x}@x.test`;
  const { uid } = await A.createUser({ email, password: 'clave-segura-123', emailVerified: true });
  await A.setCustomUserClaims(uid, { rol, plan });
  await D.doc(`usuarios/${uid}`).set({ email, rol, plan, estado: 'activo', alta: Timestamp.now(), avisos: { guia: true, guiaClub: true }, decalogo: { version: '2026-12', firmadoPor: 'Firma' } });
  if (rol === 'socio') await D.doc(`socios/${uid}`).set({ nombre, tipo: 'empresa', gremios: ['reformas'], sistemas: [], zona: 'Palma', estado: 'activo', plan, fotos: [], servicios: [], sobre: 'Reformas de baños y cocinas.', disponible: true, creado: Timestamp.now() });
  return { uid, email };
}
const browser = await chromium.launch({ env: { ...process.env, LC_ALL: 'C.UTF-8' } }); // para que respete la ñ en los nombres de archivo
async function pagina(quien, movil = false) {
  const ctx = await browser.newContext(movil ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => fallos.push(`error de página: ${e.message}`));
  p.on('dialog', (d) => d.accept());
  p.captura = async (n) => { await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true }); };
  p.cabe = async (n) => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n}: no se sale de la pantalla`);
  if (quien) {
    await p.goto(`${WEB}?emu#entrar`);
    await p.fill('#en-email', quien.email); await p.fill('#en-pass', 'clave-segura-123');
    await p.click('form[data-form=entrar] [type=submit]');
    await p.waitForSelector('body[data-shell=app]', { timeout: 20000 });
  }
  return p;
}
const texto = (p, t) => p.getByText(t, { exact: false }).filter({ visible: true }).first().waitFor({ timeout: 15000 });
const ir = (p, h) => p.evaluate((v) => { location.hash = v; }, h);

// Aquí Alex tiene la comunidad en automático: lo limpio sale solo. Lo que espera a su visto bueno se prueba en recorrido.mjs.
await D.doc('club/asistente').set({ solo: { publicacion: true, comentario: true } });
const [ana, joan, jefe] = await Promise.all([socio('ana', 'Nivelia Reformas'), socio('joan', 'Baños Ferrer', 'premium'), socio('jefe', '', 'gratis', 'admin')]);
const job = `obra${x}`;
await D.doc(`trabajos/${job}`).set({ autor: ana.uid, tipo: 'paso', titulo: 'Reforma de baño en Santa Catalina', detalle: 'Quitar la bañera, poner plato de ducha y alicatar 18 m².', gremio: 'reformas', zona: 'Palma', modalidad: 'comision', porcentaje: 8, fecha: 'Enero de 2027', importe: '6.500 €', estado: 'asignado', asignadoA: joan.uid, creado: Timestamp.now() });
const sol = `cli${x}`;
await D.doc(`solicitudes/${sol}`).set({ obra: { gremio: 'reformas', zona: 'Inca', descripcion: 'Quiero cambiar la cocina entera y el suelo.', presupuesto: '12.000 €', plazo: 'En primavera' }, estado: 'completa', tomadaPor: [ana.uid], interesados: [], creada: Timestamp.now(), publicadaEn: Timestamp.now() });
await D.doc(`solicitudes/${sol}/privado/contacto`).set({ nombre: 'Laura Riera Font', email: `laura-${x}@x.test`, telefono: '600000001' });

const [a, b] = await Promise.all([pagina(ana), pagina(joan, true)]);

console.log('\n▸ Entre socios');
await ir(a, 'obras'); await texto(a, 'Prepara el contrato'); await a.captura('1-mis-obras');
await ir(b, `trabajo-${job}`); await texto(b, 'Te están preparando el contrato'); ok(!(await b.$('[data-act=finish]')), 'sin contrato no se puede cerrar la obra');
await a.click(`a[href="#contrato-t_${job}"]`);
await a.waitForSelector('form[data-form=contrato]');
const F = (p, n) => p.locator(`form [name="${n}"]`).first();
await F(a, 'lugar').fill('Calle Sol 3, 2.º A, Palma');
await F(a, 'inicio').fill(new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10));
await F(a, 'importe').fill('6.500');
await F(a, 'nif').fill('B12345675'); await F(a, 'domicilio').fill('Calle Mayor 1, 07001 Palma'); await F(a, 'firmante').fill('Ana Pons Riera');
await a.click('form[data-form=contrato] [type=submit]');
await texto(a, 'Ese NIF no es correcto'); ok((await F(a, 'lugar').inputValue()).includes('Calle Sol'), 'un NIF mal escrito se avisa y no borra lo escrito');
await a.captura('2-preparar');
await F(a, 'nif').fill('B12345674');
await a.click('form[data-form=contrato] [type=submit]');
await texto(a, 'Ya lo tiene'); await a.captura('3-enviado');

await ir(b, `contrato-t_${job}`); await b.waitForSelector('form[data-form=ct-firmar-b]');
await b.captura('4-movil-firmar'); await b.cabe('firmar en el móvil');
await b.click('.ct-caja summary'); await b.fill('[name=comentario]', 'Habíamos quedado en un 6 % de comisión.');
await b.click('form[data-form=ct-cambios] [type=submit]'); await texto(b, 'Has pedido un cambio');
await texto(a, 'Te pide un cambio'); await a.click('[data-act=ct-corregir]');
await a.waitForSelector('.ct-cambio'); ok((await F(a, 'lugar').inputValue()).includes('Calle Sol'), 'al corregir están los datos de antes');
await F(a, 'comision').fill('6'); await a.captura('5-corregir'); await a.click('form[data-form=contrato] [type=submit]');
await b.waitForSelector('form[data-form=ct-firmar-b]'); await texto(b, 'el 6 % de lo que cobre'); ok(true, 'el cambio llega en directo');
await F(b, 'nif').fill('12345678Z'); await F(b, 'domicilio').fill('Calle Menor 2, 07300 Inca'); await F(b, 'firmante').fill('Joan Ferrer Mas');
await b.click('form[data-form=ct-firmar-b] [type=submit]'); await texto(b, 'Marca que lo has leído');
await b.click('form[data-form=ct-firmar-b] .check'); await b.click('form[data-form=ct-firmar-b] [type=submit]'); await texto(b, 'Has firmado');
await a.waitForSelector('form[data-form=ct-firmar-a]'); await a.click('form[data-form=ct-firmar-a] .check'); await a.click('form[data-form=ct-firmar-a] [type=submit]');
await texto(a, 'Firmado por los dos'); await a.captura('6-firmado');
const pdf = async (p, sel, n) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), p.click(sel)]); await d.saveAs(`${OUT}/${n}.pdf`); return d.suggestedFilename(); };
const nombre = await pdf(a, '[data-act=ct-pdf]', 'contrato'); console.log('  ' + nombre);
ok(nombre === 'Contrato firmado - Reforma de baño en Santa Catalina.pdf', 'el socio se descarga el contrato firmado en PDF');
await a.setViewportSize({ width: 1280, height: 620 }); await a.waitForTimeout(250); await a.screenshot({ path: `${OUT}/6b-portatil.png` });
ok(await a.evaluate(() => { const r = document.querySelector('.rail'); const u = [...r.querySelectorAll('a')].pop(); u.scrollIntoView({ block: 'nearest' }); const b = u.getBoundingClientRect(); const ok = b.bottom <= innerHeight + 1; r.scrollTop = 0; return ok; }), 'en un portátil pequeño se llega a todo el menú');
await a.setViewportSize({ width: 1440, height: 900 });
await texto(b, 'Firmado por los dos'); await b.captura('7-movil-firmado'); await b.cabe('firmado en el móvil');
await a.click('[data-act=finish]'); await a.waitForSelector('form[data-form=rate]'); await a.fill('#rt-text', 'Trabajo limpio y a tiempo.'); await a.click('form[data-form=rate] [type=submit]');
await texto(b, 'Obra terminada'); await b.click('[data-act=rate]'); await texto(b, '¿Cómo ha trabajado Nivelia Reformas?'); ok(true, 'los dos se valoran al terminar');
await b.fill('#rt-text', 'Todo claro desde el primer día.'); await b.click('form[data-form=rate] [type=submit]'); await b.waitForSelector('#modal-root.open', { state: 'detached' });

console.log('\n▸ Con un cliente');
await ir(a, 'clientes'); await a.waitForSelector(`a[href="#contrato-c_${sol}_${ana.uid}"]`); await a.captura('8-cliente-tarjeta');
await a.click(`a[href="#contrato-c_${sol}_${ana.uid}"]`); await a.waitForSelector('form[data-form=contrato]');
ok((await F(a, 'nif').inputValue()) === 'B12345674', 'sus datos ya están puestos de la vez anterior');
await F(a, 'lugar').fill('Carrer Major 8, Inca'); await F(a, 'inicio').fill(new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10)); await F(a, 'plazo').fill('4 semanas'); await F(a, 'importe').fill('12.000');
await a.click('[data-act=ct-reparto][data-i="1"]'); ok((await a.textContent('[data-ctimp="0"]')) === '6.000 €', 'los pagos se calculan solos');
await a.fill('[data-ctpago="0"][data-k=pct]', '60'); await texto(a, 'Suman 110 %'); await a.fill('[data-ctpago="1"][data-k=pct]', '40'); await texto(a, 'Suman el 100 %');
await a.captura('9-preparar-cliente');
let llave;
a.on('response', async (r) => { if (r.url().includes('proponerContrato') && r.request().method() === 'POST') llave = (await r.json()).result?.llave; });
await a.click('form[data-form=contrato] [type=submit]'); await texto(a, 'Ya lo tiene');
const cid = `c_${sol}_${ana.uid}`;
const c = await pagina(null, true);
await c.goto(`${WEB}contrato/#${cid}.mala`); await texto(c, 'Este enlace ya no sirve'); ok(true, 'un enlace falso no abre nada');
await c.goto(`${WEB}contrato/#${cid}.${llave}`); await c.waitForSelector('#firmar'); await c.captura('10-cliente-movil'); await c.cabe('contrato del cliente');
await c.fill('[name=nif]', '12345678Z'); await c.fill('[name=domicilio]', 'Carrer Major 8, 07300 Inca');
await c.click('label[for=cc-ok]'); await c.click('label[for="cc-14"]'); await c.click('#firmar [type=submit]');
await texto(c, 'Gracias. Ya está firmado'); await c.captura('11-cliente-firmado');
await a.waitForSelector('form[data-form=ct-firmar-a]'); await a.click('form[data-form=ct-firmar-a] .check'); await a.click('form[data-form=ct-firmar-a] [type=submit]');
await a.waitForSelector('[data-act=ct-pagado]'); await a.click('[data-act=ct-pagado]'); await texto(a, 'Pagados 7.200 € de 12.000 €'); ok(true, 'la empresa apunta un pago'); await a.captura('12-pagos');
await c.reload(); await texto(c, 'Todo firmado'); ok((await pdf(c, '#pdf', 'contrato-cliente')) === 'Contrato firmado - Obra en Inca.pdf', 'el cliente se descarga el suyo sin cuenta'); await c.captura('13-cliente-todo');
await a.click('[data-act=ct-terminar]'); await texto(a, 'Obra terminada');
await ir(a, 'obras'); await a.waitForSelector('.ct-obra'); await a.captura('14-mis-obras-fin');

console.log('\n▸ El equipo');
const j = await pagina(jefe);
await ir(j, 'obras'); await j.waitForSelector('.ct-obra'); await j.captura('15-control-obras');
for (const [alto, quien, p] of [[900, 'equipo', j], [768, 'equipo', j], [700, 'equipo', j], [900, 'socio', a], [768, 'socio', a], [660, 'socio', a]]) {
  await p.setViewportSize({ width: 1440, height: alto }); await p.waitForTimeout(120);
  ok(await p.evaluate(() => { const r = document.querySelector('.rail'); return r.scrollHeight <= r.clientHeight + 1; }), `el menú del ${quien} cabe entero con ${alto} de alto`);
}
await a.setViewportSize({ width: 1440, height: 900 }); await j.setViewportSize({ width: 1440, height: 900 });
await ir(j, `contrato-${cid}`); await texto(j, 'Lo ves como equipo'); ok(!(await j.$('.ct form')), 'el equipo lo lee, pero no puede firmar por nadie');
await ir(j, 'clientes'); await j.waitForSelector(`a[href="#contrato-${cid}"]`); await j.captura('16-control-clientes');

console.log('\n▸ Comunidad');
const FOTOS = ['fase-3', 'fase-4', 'club-cuadrilla-2'].map((n) => new URL(`../img/web/${n}.webp`, import.meta.url).pathname);
await Promise.all([ir(a, 'comunidad'), ir(b, 'comunidad')]);
await a.waitForSelector('.bienv:not(.corta)'); await a.captura('20-comunidad'); await b.waitForSelector('.bienv'); await b.captura('21-comunidad-movil'); await b.cabe('comunidad en el móvil');
await a.click('.bienv [data-act=escribir]'); ok((await a.getAttribute('#co-text', 'placeholder')).startsWith('Soy…'), 'el botón de Alex deja listo para presentarse');
await a.fill('#co-text', 'Soy Ana, de Nivelia. Hago baños y cocinas en Palma y busco un buen fontanero.'); await a.click('form[data-form=post] [type=submit]');
await texto(b, 'Soy Ana, de Nivelia'); await a.waitForSelector('.bienv.corta'); ok(true, 'la presentación llega en directo y la bienvenida se recoge');
await a.selectOption('#co-cat', 'obras'); await a.setInputFiles('#co-photo', FOTOS); await a.waitForFunction(() => document.querySelectorAll('.c-fotos .c-photo').length === 3);
await a.fill('#co-text', 'Casa de piedra en Sóller: muros nuevos y tejado. Diez semanas.'); await a.captura('22-publicar-obra'); await a.click('form[data-form=post] [type=submit]');
await a.waitForSelector('.p-fotos.n3', { timeout: 20000 }); await a.captura('23-obra-publicada');
await b.click('[data-act=post-cat][data-cat=obras]'); await b.waitForSelector('.obra-m'); await b.captura('24-muro-movil'); await b.click('.obra-m'); await b.waitForSelector('.post-m .p-fotos'); await b.captura('25-obra-abierta');
await b.fill('.post-m .reply input', 'Muy buen trabajo.'); await b.click('.post-m .reply [type=submit]'); await texto(a, 'Muy buen trabajo.'); await b.locator('.post-m .comments').getByText('Muy buen trabajo.').waitFor(); ok(true, 'se responde desde el muro y sale en la ventana abierta');
ok(await b.evaluate(() => { const m = document.querySelector('.modal'); return m.scrollWidth <= m.clientWidth; }), 'la obra abierta cabe en el móvil');
ok(!(await b.$('.post-m [data-act=borrar-post]')), 'nadie puede borrar la publicación de otro');
await a.click('[data-act=post-cat][data-cat=obras]'); await a.waitForSelector('.obra-m'); await a.captura('26-muro');
await a.click('.obra-m'); await a.click('.post-m [data-act=borrar-post]'); await a.waitForSelector('.obra-m', { state: 'detached' });
let quedan = 1; for (let i = 0; i < 36 && quedan; i++) { await a.waitForTimeout(700); quedan = (await D.collectionGroup('comentarios').where('autor', '==', joan.uid).get()).size; }
ok(!quedan, 'al borrar una obra se van también sus respuestas');

await browser.close();
console.log(fallos.length ? `\n✗ ${fallos.length} fallos:\n- ${fallos.join('\n- ')}` : '\n✓ Contratos y comunidad sin fallos');
process.exit(fallos.length ? 1 : 0);
