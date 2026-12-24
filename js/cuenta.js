// Pantallas de la cuenta real: crear cuenta, confirmar correo, ficha y firma, entrar,
// cuenta en pausa y "mis datos". Solo se usan cuando hay base de datos.
import { GREMIOS, ZONAS, VALORES } from './data.js';
import { camposOficio, camposZona, oficios, alcance } from './campos.js';
import { me } from './store.js';
import { icon, esc, seal } from './ui.js';
import { nube, hayGoogle } from './nube.js';

/** Versión vigente del decálogo; la misma que exige el servidor. */
export const DECALOGO_VERSION = '2026-12';

const opt = (list, sel, first) =>
  (first ? `<option value="">${first}</option>` : '') +
  list.map((x) => {
    const [v, t] = typeof x === 'string' ? [x, x] : [x.id, x.name];
    return `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`;
  }).join('');
const btn = (label, attrs = '', cls = '') =>
  `<button class="btn ${cls}" ${attrs}><span>${label}</span><i class="chip">${icon('arrow', 16)}</i></button>`;

/** Columna izquierda común: por qué entrar al club. */
// Lo que resuelve el club, dicho con los dolores del oficio (se enseña al crear la cuenta).
const DOLORES = [
  ['¿Tienes demasiada obra?', 'Pásasela a un compañero y no pierdas al cliente.'],
  ['¿Te piden algo que no haces?', 'Busca en el club a quien sabe hacerlo, por oficio y por zona.'],
  ['¿Tienes semanas sin obra?', 'Avisa de tus fechas libres y mira las obras que a otros no les caben.'],
];

const porque = (titulo, lead, lista = VALORES.map((v) => [v.name, v.text])) => `<div class="why">
    <div class="glow" aria-hidden="true"><i></i><i></i></div>
    ${seal('md')}
    <p class="kicker">Entrar es gratis</p>
    <h1>${titulo}</h1>
    <p class="lead">${lead}</p>
    <ul class="pill-list">
      ${lista.map(([n, x], i) => `<li><i class="nro">0${i + 1}</i><div><b>${n}</b><span>${x}</span></div></li>`).join('')}
    </ul>
  </div>`;

/** Los tres pasos del alta, para que se sepa cuánto falta. */
const pasos = (n) => `<ol class="pasos" aria-label="Pasos del alta">
    ${['Tu cuenta', 'Tu correo', 'Ficha y firma'].map((t, i) => `<li class="${i + 1 < n ? 'hecho' : i + 1 === n ? 'ahora' : ''}" ${i + 1 === n ? 'aria-current="step"' : ''}>
      <i>${i + 1 < n ? icon('check', 13) : i + 1}</i><span>${t}</span></li>`).join('')}
  </ol>`;

const pass = (id, label, auto) => `<div class="f"><label for="${id}">${label}</label>
    <div class="pass"><input id="${id}" name="pass" type="password" minlength="8" maxlength="128" autocomplete="${auto}" required>
    <button type="button" class="ver" data-act="ver-clave" data-for="${id}" aria-label="Mostrar la contraseña">${icon('eye', 18)}</button></div></div>`;

/** Entrar con Google. El dibujo de la G es el oficial: Google pide usarlo tal cual. */
const conGoogle = (err) => {
  hayGoogle(); // se pregunta solo al llegar aquí, no a cada visita
  return nube.google ? `<button type="button" class="con-g" data-act="google" data-err="${err}"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Seguir con Google</span></button><p class="ac-or"><span>o con tu correo</span></p>` : '';
};

const pagina = (izq, der, cls = '') => `<section class="page alta ${cls}"><div class="wrap alta-grid">${izq}${der}</div></section>`;

/* ---------- la ficha del alta: una pregunta por pantalla ---------- */
export const preguntas = { n: 1, total: 4 };
/** Deja a la vista solo la pregunta que toca, con su barra y su botón. */
export function verPregunta(form) {
  const { n, total } = preguntas;
  form.querySelectorAll('[data-q]').forEach((s) => { s.hidden = Number(s.dataset.q) !== n; });
  form.querySelector('.aq-p b').textContent = `Pregunta ${n} de ${total}`;
  form.querySelectorAll('.aq-p i').forEach((x, i) => x.classList.toggle('on', i < n));
  form.querySelector('.aq-n [data-act="alta-atras"]').hidden = n === 1;
  form.querySelector('.aq-n [type=submit] span').textContent = n === total ? 'Firmar y entrar' : 'Siguiente';
  form.querySelector('#al-err').hidden = true;
}
/** Lo que falta en una pregunta, dicho claro. Vacío si está bien. */
export function faltaEn(n, d) {
  const t = (k) => String(d.get(k) || '').trim();
  if (n === 1) return t('name').length < 2 ? 'Escribe el nombre de tu empresa.' : '';
  if (n === 2) return d.getAll('gremios').length ? '' : 'Marca al menos un trabajo de los que haces.';
  if (n === 3) return !t('zona') ? 'Elige tu municipio.' : !t('hasta') ? 'Dinos hasta dónde vas a trabajar.' : '';
  if (t('signer').length < 5) return 'Escribe tu nombre y tus apellidos.';
  if (!d.get('ok')) return 'Para entrar hay que firmar las 10 normas: toca el primer cuadro.';
  return d.get('legal') ? '' : 'Falta aceptar las condiciones y la privacidad: toca el segundo cuadro.';
}

/* ---------- alta en tres pasos ---------- */
export function alta() {
  const u = nube.user;
  if (!u) {
    return pagina(porque('Deja de perder obras. <em>Entra al club</em>', 'Son tres pasos: creas tu cuenta, confirmas tu correo y firmas las 10 normas del club.', DOLORES),
      `<form class="neo block form" data-form="registro" novalidate>
        ${pasos(1)}
        <h2>Crea tu cuenta</h2>
        ${conGoogle('rg-err')}
        <div class="f"><label for="rg-email">Tu correo</label><input id="rg-email" name="email" type="email" maxlength="120" placeholder="hola@tuempresa.es" autocomplete="email" required></div>
        ${pass('rg-pass', 'Contraseña <small>(8 caracteres o más)</small>', 'new-password')}
        <p class="err" id="rg-err" role="alert" hidden></p>
        <div class="actions">${btn('Crear mi cuenta', 'type="submit"', 'lg block')}</div>
        <p class="hint center">¿Ya tienes cuenta? <a class="textlink" href="#entrar">Entra aquí</a></p>
      </form>`);
  }
  if (!u.emailVerified) {
    return pagina(porque('Confirma tu correo y <em>seguimos</em>', 'Así sabemos que el correo es tuyo y que los avisos del club te llegan.'),
      `<div class="neo block form">
        ${pasos(2)}
        <span class="ic big">${icon('mail', 28)}</span>
        ${nube.correoMal ? `<h2>El correo no ha salido</h2>
        <p>Tu cuenta ya está creada con <b>${esc(u.email)}</b>. Solo falta mandarte el enlace para confirmarla.</p>` : `<h2>Mira tu correo</h2>
        <p>Te hemos enviado un enlace a <b>${esc(u.email)}</b>. Ábrelo y sigues desde ahí.</p>
        <p class="hint">${nube.porGoogle ? 'Hoy se está apuntando mucha gente y este correo lo manda Google por nosotros. ' : ''}¿No lo ves? Mira en «Promociones» o en «Spam».</p>`}
        <p class="err" id="vf-err" role="alert" ${nube.correoMal ? '' : 'hidden'}>${esc(nube.correoMal)}</p>
        <div class="actions">${nube.correoMal ? btn('Enviármelo otra vez', 'type="button" data-act="reenviar"', 'lg block') : btn('Ya lo he confirmado', 'type="button" data-act="comprobar"', 'lg block')}</div>
        <div class="row center">
          ${nube.correoMal ? '' : '<button type="button" class="textlink" data-act="reenviar">Enviármelo otra vez</button>'}
          <button type="button" class="textlink" data-act="logout">Usar otro correo</button>
        </div>
      </div>`);
  }
  const admin = ['admin', 'moderador'].includes(nube.rol), q = preguntas.n;
  return pagina(porque(admin ? 'La ficha de <em>tu empresa</em>' : 'Tu ficha y tu <em>firma</em>', admin
    ? 'Ya administras el club con esta cuenta. Esta ficha es aparte y opcional: rellénala solo si quieres que tu empresa salga en el directorio como una más.'
    : 'Lo último: cuéntanos quién eres y firma el decálogo. En cuanto lo firmes, ya estás dentro.'),
    `<form class="neo block form aq" data-form="alta" novalidate>
      ${admin ? `<p class="aviso-admin"><b>Estás dentro como administrador.</b> Para aprobar altas, planes y solicitudes ve al <a href="#admin">panel de administración</a>. No necesitas esta ficha para administrar.</p>` : ''}
      <div class="aq-p"><b role="status">Pregunta ${q} de ${preguntas.total}</b><span aria-hidden="true">${[1, 2, 3, 4].map((x) => `<i class="${x <= q ? 'on' : ''}"></i>`).join('')}</span></div>
      <section data-q="1" ${q === 1 ? '' : 'hidden'}>
        <h2 tabindex="-1">¿Cómo se llama tu empresa?</h2>
        <div class="f"><label for="al-name">Si trabajas a tu nombre, pon tu nombre</label><input id="al-name" name="name" type="text" maxlength="80" placeholder="Reformas García" autocomplete="organization" required></div>
        <fieldset class="cg"><legend>¿Qué eres?</legend><div class="op">
          <label class="pick" for="al-type-emp"><input type="radio" id="al-type-emp" name="type" value="empresa" checked><span><b>Empresa</b></span></label>
          <label class="pick" for="al-type-aut"><input type="radio" id="al-type-aut" name="type" value="autonomo"><span><b>Autónomo</b></span></label>
        </div></fieldset>
      </section>
      <section data-q="2" ${q === 2 ? '' : 'hidden'}>
        <h2 tabindex="-1">¿Qué trabajos haces?</h2>
        <p class="aq-s">Toca todos los que hagas.</p>
        ${camposOficio('al', [], (i) => icon(i, 20))}
      </section>
      <section data-q="3" ${q === 3 ? '' : 'hidden'}>
        <h2 tabindex="-1">¿Dónde trabajas?</h2>
        ${camposZona('al')}
      </section>
      <section data-q="4" ${q === 4 ? '' : 'hidden'}>
        <h2 tabindex="-1">Firma y ya estás dentro</h2>
        <div class="f"><label for="al-signer">Tu nombre y apellidos</label><input id="al-signer" name="signer" type="text" maxlength="80" placeholder="Marta García Pons" autocomplete="name" value="${esc(/\S \S/.test(u.displayName || '') ? u.displayName : '')}" required></div>
        <label class="check ck" for="al-ok"><input id="al-ok" name="ok" type="checkbox" required><i>${icon('check', 18)}</i><span><b>Firmo las 10 normas del club</b> y me comprometo a cumplirlas. Me llega una copia en PDF a mi correo. <a class="textlink" href="#decalogo" target="_blank">Leer las normas</a></span></label>
        <label class="check ck" for="al-legal"><input id="al-legal" name="legal" type="checkbox" required><i>${icon('check', 18)}</i><span><b>He leído y acepto</b> las <a class="textlink" href="#condiciones" target="_blank">condiciones de uso</a> y la <a class="textlink" href="#privacidad" target="_blank">política de privacidad</a>.</span></label>
        <label class="check ck" for="al-com"><input id="al-com" name="com" type="checkbox"><i>${icon('check', 18)}</i><span>Quiero recibir por correo las novedades y los eventos del club. <small>Este no es obligatorio.</small></span></label>
      </section>
      <div class="aq-n">
        <p class="err" id="al-err" role="alert" hidden></p>
        <button type="button" class="aq-a" data-act="alta-atras" ${q === 1 ? 'hidden' : ''}>Atrás</button>
        ${btn(q === preguntas.total ? 'Firmar y entrar' : 'Siguiente', 'type="submit"', 'lg block')}
      </div>
    </form>`, 'solo');
}

/* ---------- el enlace del correo: confirma y sigue ---------- */
export const correo = { codigo: '', hecho: false, error: '' };
export function confirmarCorreo() {
  if (!correo.hecho && !correo.error) return cargando();
  return pagina(porque(correo.hecho ? 'Correo <em>confirmado</em>' : 'Este enlace <em>ya no vale</em>', correo.hecho ? 'Entra con tu correo y tu contraseña, y termina tu ficha.' : correo.error),
    `<div class="neo block form">${correo.hecho ? pasos(3) : ''}<span class="ic big">${icon(correo.hecho ? 'check' : 'mail', 28)}</span>
      <h2>${correo.hecho ? 'Ya casi estás dentro' : 'Entra en tu cuenta'}</h2><p>${correo.hecho ? 'Solo te queda contarnos quién eres y firmar las 10 normas.' : 'Entra con tu correo y tu contraseña. Si te falta confirmarlo, te mandamos otro enlace.'}</p>
      <div class="actions"><a class="btn lg block" href="#entrar"><span>Entrar</span><i class="chip">${icon('arrow', 16)}</i></a></div></div>`);
}

/* ---------- confirmar el alta que preparó el asistente ---------- */
export const conf = { llave: '', d: null, error: '' };
export function confirmar() {
  const { d, error } = conf;
  if (error || d?.hecha) return pagina(porque(d?.hecha ? 'Tu alta ya está <em>confirmada</em>' : 'Este enlace <em>ya no vale</em>', d?.hecha ? 'Solo te queda entrar con tu correo y tu contraseña.' : error),
    `<div class="neo block form"><h2>${d?.hecha ? 'Entra en tu cuenta' : 'Pide el alta otra vez'}</h2><p>${d?.hecha ? `Tu correo es <b>${esc(d.email)}</b>.` : 'Es gratis y son dos minutos.'}</p><div class="actions"><a class="btn lg block" href="#${d?.hecha ? 'entrar' : 'alta'}"><span>${d?.hecha ? 'Entrar' : 'Darme de alta'}</span><i class="chip">${icon('arrow', 15)}</i></a></div></div>`);
  if (!d) return cargando();
  return pagina(porque('Elige tu contraseña y <em>estás dentro</em>', 'Es lo último. Con esto confirmas tus datos y tu firma de las 10 normas.'),
    `<form class="neo block form" data-form="confirmar" novalidate>
      <h2>${esc(d.nombre)}</h2>
      <ul class="cf-l">
        <li><small>Qué eres</small><b>${d.tipo === 'autonomo' ? 'Autónomo' : 'Empresa'}</b></li>
        <li><small>Oficios</small><b>${esc(oficios(d.gremios))}</b></li>
        <li><small>Trabajas en</small><b>${esc(alcance(d).replace(/^t/, 'T'))}</b></li>
        <li><small>Firma las <a class="textlink" href="#decalogo" target="_blank">10 normas</a></small><b>${esc(d.firma)}</b></li>
        <li><small>Correo</small><b>${esc(d.email)}</b></li>
      </ul>
      <input type="hidden" name="email" autocomplete="username" value="${esc(d.email)}">
      ${pass('cf-pass', 'Tu contraseña <small>(8 caracteres o más)</small>', 'new-password')}
      <p class="err" id="cf-err" role="alert" hidden></p>
      <div class="actions">${btn('Confirmar y entrar', 'type="submit"', 'lg block')}</div>
      <p class="hint center">¿Hay algo mal? No confirmes y <a class="textlink" href="#alta">pide el alta otra vez</a>.</p>
    </form>`);
}

/* ---------- entrar ---------- */
export function entrar() {
  let guardado = '';
  try { guardado = localStorage.getItem('club-correo') || ''; } catch { /* sin almacenamiento */ }
  return `<section class="acceso">
    <div class="ac-foto" aria-hidden="true"><img src="img/web/acceso.webp" alt="" width="1248" height="832" fetchpriority="high"></div>
    <i class="ac-velo" aria-hidden="true"></i>
    <div class="ac-txt">
      <p class="ac-k">El Club del Constructor · Mallorca</p>
      <h1>Bienvenido<br><em>de vuelta.</em></h1>
      <ul class="ac-dots" aria-label="Los valores del club">${VALORES.map((v) => `<li>${v.name}</li>`).join('')}</ul>
    </div>
    <form class="ac-card" data-form="entrar" novalidate>
      <a class="ac-logo" href="#inicio" aria-label="Volver a la portada"><img src="img/emblema-128.png" alt="" width="44" height="44"></a>
      <h2>Entra en tu plataforma</h2>
      <p class="ac-sub">Tu ficha, los trabajos, la comunidad y tus mensajes.</p>
      ${conGoogle('en-err')}
      <div class="f"><label for="en-email">Correo</label><input id="en-email" name="email" type="email" maxlength="120" autocomplete="email" required value="${esc(guardado)}" placeholder="tu@empresa.com"></div>
      ${pass('en-pass', 'Contraseña', 'current-password')}
      <div class="ac-row">
        <label class="ac-check"><input type="checkbox" name="recordar" ${guardado ? 'checked' : ''}><i aria-hidden="true">${icon('check', 12)}</i><span>Recordar mi correo</span></label>
        <button type="button" class="ac-link" data-act="recuperar">¿Olvidaste la contraseña?</button>
      </div>
      <p class="err" id="en-err" role="alert" hidden></p>
      <p class="ok" id="en-ok" role="status" hidden></p>
      <button class="ac-go" type="submit"><span>Entrar</span><i>${icon('arrow', 17)}</i></button>
      <p class="ac-or"><span>o</span></p>
      <p class="ac-new">¿Todavía no eres socio? <a href="#alta">Únete gratis</a></p>
    </form>
  </section>`;
}

/* ---------- cuenta en pausa o rechazada ---------- */
export function pausada() {
  const rechazada = nube.perfil?.estado === 'rechazado';
  return pagina(porque(rechazada ? 'Tu alta <em>no se ha aprobado</em>' : 'Tu cuenta está <em>en pausa</em>',
    'El club cuida quién está dentro para que todos os podáis fiar.'),
  `<div class="neo block form">
      <span class="ic big">${icon('lock', 28)}</span>
      <h2>${rechazada ? 'No hemos podido aprobarla' : 'Ahora no puedes entrar'}</h2>
      <p>Si crees que es un error o quieres hablarlo, responde al correo que te enviamos y lo vemos contigo.</p>
      <div class="actions"><a class="btn line block" href="#mis-datos"><span>Mis datos y mi cuenta</span></a></div>
      <div class="row center"><button type="button" class="textlink" data-act="logout">${icon('logout', 16)}Salir</button></div>
    </div>`);
}

/* ---------- cargando ---------- */
export const cargando = () => `<section class="page cargando" aria-busy="true"><div class="wrap"><span class="spin" aria-hidden="true"></span><p>Cargando el club…</p></div></section>`;

/** La web no ha podido conectar. Nunca se enseña la demo en su lugar. */
export const sinRed = () => `<section class="page"><div class="wrap"><div class="aviso-red" role="alert"><p><b>No hay conexión con el club.</b> Mira si tienes cobertura y prueba otra vez.</p>${btn('Volver a probar', 'data-act="recargar-web"', 'sm')}</div></div></section>`;

/** Quien pulsa «No quiero más cartas» en el correo. Se confirma con un botón: hay programas que abren los enlaces solos. */
export const sinCartas = (llave) => `<section class="page narrow"><div class="wrap"><article class="neo block sin-cartas" data-cartas><h1>¿Dejamos de escribirte?</h1>
  <p>No te llegarán más cartas de bienvenida de Alex. Los avisos de tus trabajos, mensajes y reuniones siguen igual.</p><p class="err" id="ca-err" role="alert" hidden></p>
  <button class="btn" type="button" data-act="cartas-baja" data-llave="${esc(llave || '')}"><span>No quiero más cartas</span></button></article></div></section>`;

/* ---------- mis datos (RGPD) ---------- */
export function misDatos() {
  const u = nube.user;
  return `<section class="page narrow">
    <div class="wrap">
      <header class="page-h"><div><p class="kicker">Tu cuenta</p><h1>Mis datos</h1>
        <p class="sub">Tus datos son tuyos. Aquí puedes descargarlos o borrar tu cuenta. Para cualquier otra petición, escríbenos.</p></div></header>
      <article class="neo block">
        <h2>${icon('user', 19)}Cuenta</h2>
        <p class="hint">Correo: <b>${esc(u?.email || '')}</b></p>
        <p class="hint">Rol: <b>${esc(nube.rol || 'sin alta')}</b> · Plan: <b>${esc(nube.plan)}</b></p>
      </article>
      ${me() && !me().club ? `<article class="neo block">
        <h2>${icon('shield', 19)}Mi decálogo</h2>
        <p class="hint">${me().unsigned ? 'Todavía no has firmado las 10 normas del club.' : 'Las 10 normas del club, con tu nombre y la fecha en que las firmaste.'}</p>
        ${me().unsigned ? '<button class="btn" type="button" data-act="firmar"><span>Leer y firmar</span></button>' : `<button class="btn line" type="button" data-act="mi-decalogo"><span>Descargar en PDF</span><i class="chip">${icon('download', 15)}</i></button>`}
      </article>` : ''}
      ${me() && !me().club && nube.rol !== 'admin' ? `<article class="neo block"><h2>${icon('mail', 19)}Las cartas de Alex</h2>
        <label class="ca-s" for="ca-si"><span>Consejos de Alex por correo en tus primeras dos semanas.</span><span class="switch"><input id="ca-si" type="checkbox" data-cartas-si ${nube.perfil?.avisos?.cartas === false ? '' : 'checked'}><i></i></span></label></article>` : ''}
      <article class="neo block">
        <h2>${icon('download', 19)}Descargar mis datos</h2>
        <p class="hint">Un archivo con tu cuenta, tu ficha, tus publicaciones, tus trabajos y tus mensajes.</p>
        <button class="btn line" type="button" data-act="exportar"><span>Descargar (JSON)</span><i class="chip">${icon('download', 15)}</i></button>
      </article>
      <article class="neo block danger">
        <h2>${icon('trash', 19)}Borrar mi cuenta</h2>
        <p class="hint">Se borran tu cuenta, tu ficha y tus fotos. Lo que publicaste en la comunidad queda sin tu nombre. <b>No se puede deshacer.</b></p>
        <form data-form="borrar" class="row" novalidate>
          <div class="f grow"><label for="bo-txt">Escribe <b>BORRAR</b> para confirmar</label><input id="bo-txt" name="txt" type="text" autocomplete="off" maxlength="10"></div>
          <button class="btn danger" type="submit"><span>Borrar mi cuenta</span></button>
        </form>
        <p class="err" id="bo-err" role="alert" hidden></p>
      </article>
    </div>
  </section>`;
}

/* ---------- formulario de clientes (real) ---------- */
const PRESUPUESTOS = ['Menos de 10.000 €', '10.000 – 30.000 €', '30.000 – 80.000 €', '80.000 – 200.000 €', 'Más de 200.000 €', 'Todavía no lo sé'];

export function clienteForm(text = '') {
  return `<form data-form="client" class="form cform" novalidate>
      <header><p class="kicker">Para clientes</p><h2>Cuéntanos tu obra</h2><p class="hint">El club elige una empresa que ha firmado el decálogo y da la cara por ella. Sin compromiso y sin coste.</p></header>
      <div class="f"><label for="cf-what">¿Qué quieres construir o reformar?</label><textarea id="cf-what" name="what" rows="3" maxlength="2000" placeholder="Reforma integral de un piso de 90 m² en Palma…" required>${esc(text)}</textarea></div>
      <div class="f2">
        <div class="f"><label for="cf-gremio">Tipo de obra</label><select id="cf-gremio" name="gremio" required>${opt(GREMIOS, '', 'Elige una')}</select></div>
        <div class="f"><label for="cf-zona">Municipio</label><select id="cf-zona" name="zona" required>${opt(ZONAS, '', 'Elige municipio')}</select></div>
      </div>
      <div class="f2">
        <div class="f"><label for="cf-budget">Presupuesto aproximado</label><select id="cf-budget" name="budget">${opt(PRESUPUESTOS, 'Todavía no lo sé')}</select></div>
        <div class="f"><label for="cf-when">¿Para cuándo?</label><input id="cf-when" name="when" type="text" maxlength="40" placeholder="Primavera de 2027"></div>
      </div>
      <div class="f"><label for="cf-name">Tu nombre</label><input id="cf-name" name="name" type="text" maxlength="80" autocomplete="name" required></div>
      <div class="f2">
        <div class="f"><label for="cf-email">Tu correo</label><input id="cf-email" name="email" type="email" maxlength="120" autocomplete="email" required></div>
        <div class="f"><label for="cf-phone">Teléfono <small>(opcional)</small></label><input id="cf-phone" name="phone" type="tel" maxlength="30" autocomplete="tel"></div>
      </div>
      <div class="trampa" aria-hidden="true"><label for="cf-web">Web</label><input id="cf-web" name="web" type="text" tabindex="-1" autocomplete="off"></div>
      <label class="check" for="cf-ok"><input id="cf-ok" name="ok" type="checkbox" required><i>${icon('check', 14)}</i><span>Acepto que el club dé mis datos a la empresa que elija para mi obra, y a otra si esa no me encaja, según la <a class="textlink" href="#privacidad" target="_blank">política de privacidad</a>.</span></label>
      <p class="err" id="cf-err" role="alert" hidden></p>
      ${btn('Pedir mis presupuestos', 'type="submit"', 'lg block')}
    </form>`;
}

export const clienteHecho = () => `<div class="cdone">
    <span class="ic">${icon('check', 28)}</span>
    <h2>Recibido. Gracias.</h2>
    <p>Te hemos enviado un correo de confirmación. El equipo del club revisa tu obra y elige <b>una empresa</b> para hacerla. Te diremos cuál es.</p>
    <div class="row center"><button class="btn" type="button" data-act="close-modal"><span>Entendido</span></button></div>
  </div>`;
