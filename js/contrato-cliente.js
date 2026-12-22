// El cliente lee y firma su contrato desde el enlace de su correo, sin cuenta.
// La llave va detrás de la almohadilla (#): el navegador no la manda al servidor de la web ni a otras páginas.
import { papel, camino, camposPersona, leerPersona, casilla, euros, cuando, guardarPdf } from './contrato-papel.js';
import { icon, esc } from './ui.js';

const $ = (s) => document.querySelector(s);
const [id, llave] = location.hash.slice(1).split('.');
let c = null;
let llamar;

async function conectar() {
  const [{ FIREBASE, REGION }, fb] = await Promise.all([import('./firebase-config.js'), import('./vendor/firebase.js')]);
  const emu = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const fns = fb.getFunctions(fb.initializeApp(emu ? { ...FIREBASE, projectId: 'demo-club' } : FIREBASE), REGION || 'europe-southwest1');
  if (emu) fb.connectFunctionsEmulator(fns, '127.0.0.1', 5001);
  llamar = async (fn, d = {}) => (await fb.httpsCallable(fns, fn)({ id, llave, ...d })).data;
}
const mensaje = (e) => (/^functions\/(invalid|failed|permission|aborted)/.test(e?.code) ? e.message.replace(/\s*\[\d{3}\]$/, '') : 'No se ha podido conectar. Mira tu conexión y vuelve a probar.');
const f = (k) => `cc-${k}`;

function lado() {
  const a = esc(c.a.nombre);
  if (c.estado === 'propuesto') return `<form class="ct-caja form" id="firmar" novalidate><h2>Tu firma</h2><p>Lee el contrato entero, sin prisa. Si está bien, pon tus datos y firma.</p>
      ${camposPersona(f, { nombre: c.b.nombre }, true)}
      ${casilla(f('ok'), 'acepto', 'Lo he leído entero y <b>estoy de acuerdo</b>.')}
      ${casilla(f('14'), 'antes14', 'Quiero que empiecen <b>antes de que pasen 14 días</b>. Si luego me echo atrás, pago solo lo que esté hecho.')}
      <p class="hint">Esto último es opcional.</p><p class="err" id="cc-err" role="alert" hidden></p>
      <button class="btn block" type="submit"><span>Firmar el contrato</span><i class="chip">${icon('edit', 15)}</i></button></form>
    <details class="ct-caja"><summary>Quiero cambiar algo</summary><form class="form" id="cambiar" novalidate>
      <div class="f"><label for="cc-cam">Qué hay que cambiar</label><textarea id="cc-cam" name="comentario" rows="3" maxlength="1500"></textarea></div>
      <p class="err" id="cc-err2" role="alert" hidden></p><button class="btn line block" type="submit"><span>Pedir el cambio</span></button></form></details>`;
  if (c.estado === 'cambios') return `<div class="ct-caja"><h2>Has pedido un cambio</h2><p>«${esc(c.comentario)}» <b>${a}</b> lo corrige y te llega otro correo con el contrato nuevo.</p></div>`;
  if (c.estado === 'aceptado') return `<div class="ct-caja"><h2>Has firmado</h2><p>Ahora firma <b>${a}</b>. Cuando lo haga, te llega una copia al correo. No tienes que hacer nada más.</p></div>`;
  if (['firmado', 'terminado'].includes(c.estado)) return `<div class="ct-caja oscura"><h2>${c.estado === 'terminado' ? 'Obra terminada' : 'Firmado por los dos'}</h2><p>Tienes una copia en tu correo. Guárdala.</p></div>
    <div class="ct-caja"><h2>Pagos</h2><ul class="ct-cobros">${c.pagos.map((p) => `<li class="${p.pagado ? 'hecho' : ''}"><span><b>${euros(p.importe)}</b><small>${esc(p.concepto)}</small></span><em>${p.pagado ? 'Pagado' : 'Pendiente'}</em></li>`).join('')}</ul></div>`;
  return '<div class="ct-caja"><h2>Este contrato ya no vale</h2><p>Si tienes dudas, contesta a cualquiera de nuestros correos.</p></div>';
}

const PDF = `<button class="btn line block" type="button" id="pdf"><span>Descargar en PDF</span><i class="chip">${icon('download', 15)}</i></button>`;
function pintar() {
  const t = { propuesto: ['Tu contrato de obra', `Lo ha escrito <b>${esc(c.a.nombre)}</b> con lo que habéis hablado. No firmes nada que no entiendas: pregunta o pide que lo cambien.`],
    cambios: ['Lo están corrigiendo', ''], aceptado: ['Gracias. Ya está firmado', ''], firmado: ['Todo firmado', `Desde el ${c.firmas.a ? cuando(c.firmas.a.en) : ''}. Ya se puede empezar.`], terminado: ['Obra terminada', ''] }[c.estado] || ['Tu contrato', ''];
  $('#cc').innerHTML = `<h1>${t[0]}</h1><p class="sub">${t[1]}</p>${camino(c.estado)}<div class="ct-grid">${papel(c)}<aside class="ct-lado">${lado()}${PDF}</aside></div>`;
}

async function enviar(form, err, datos, que) {
  const b = form.querySelector('[type=submit]');
  err.hidden = true;
  b.disabled = true; b.classList.add('busy');
  try {
    await llamar('responderContrato', { version: c.version, ...datos });
    c = await llamar('verContrato');
    pintar();
    scrollTo({ top: 0, behavior: 'smooth' });
  } catch (e) {
    console.warn(que, e);
    err.textContent = mensaje(e); err.hidden = false;
    if (e.code === 'functions/aborted') { c = await llamar('verContrato').catch(() => c); pintar(); }
  } finally { if (b.isConnected) { b.disabled = false; b.classList.remove('busy'); } }
}

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(e.target);
  if (e.target.id === 'firmar') enviar(e.target, $('#cc-err'), { accion: 'firmar', acepto: d.get('acepto') === 'on', antes14: d.get('antes14') === 'on', yo: leerPersona(d) }, 'firmar');
  if (e.target.id === 'cambiar') enviar(e.target, $('#cc-err2'), { accion: 'cambios', comentario: String(d.get('comentario') || '').trim() }, 'cambios');
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('#pdf');
  if (!b) return;
  const t = b.firstElementChild;
  b.disabled = true; b.classList.add('busy');
  try { guardarPdf(await llamar('descargarContrato')); t.textContent = 'Descargar en PDF'; } catch (err) { console.warn('pdf', err); t.textContent = 'No se ha podido. Prueba otra vez'; }
  b.disabled = false; b.classList.remove('busy');
});
// Si pega otro enlace en la misma pestaña, se abre el nuevo.
addEventListener('hashchange', () => location.reload());

try {
  if (!id || !llave) throw Object.assign(new Error('Abre el enlace completo que te mandamos por correo.'), { code: 'functions/invalid' });
  await conectar();
  c = await llamar('verContrato');
  pintar();
} catch (e) {
  console.warn('contrato', e);
  $('#cc').innerHTML = `<h1>No podemos abrirlo</h1><p class="sub">${esc(mensaje(e))}</p>`;
}
