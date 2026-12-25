// El asistente de la web. Una misma charla en dos sitios: el botón flotante y la ventana de pedir presupuesto.
// Resuelve dudas, deja preparada la obra de un cliente y prepara el alta de un constructor.
// Los datos de contacto no pasan por la IA: se escriben en una ficha aparte y van directos al club.
// Nada se guarda en el navegador: al recargar, empieza de cero.
import { contarUna } from './contador.js';

const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = (d, t = 20) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const VA = '<path d="M5 12h14M13 6l6 6-6 6"/>', X = '<path d="M6 6l12 12M18 6L6 18"/>', SUBE = '<path d="M12 19V5M6 11l6-6 6 6"/>', OK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = () => matchMedia('(max-width: 640px)').matches;
const claro = (e, si) => (/^functions\/(invalid|failed|resource)/.test(e?.code) ? e.message.replace(/\s*\[\d{3}\]$/, '') : si);
const SALE = 'cubic-bezier(.16,1,.3,1)';
/** Muelle suave: llega, se pasa un poco y se posa. Donde no se entiende, la curva de siempre. */
const MUELLE = globalThis.CSS?.supports?.('transition-timing-function', 'linear(0, 1)') ? 'linear(0, .05 3%, .29 9%, .62 17%, .87 26%, 1.01 36%, 1.045 45%, 1.035 56%, 1.01 72%, 1)' : SALE;
/** Lo que se escribe cuando se pregunta el nombre: el nombre limpio, '' si no lo quiere decir, o null si está hablando de otra cosa. */
const NO_ES = /^(s[ií]|no|hola|buenas|vale|ok|gracias|nada|nadie|an[oó]nimo|qu[eé]|qui[eé]n|c[oó]mo|cu[aá]nto|cu[aá]ndo|d[oó]nde|por|para|un|una|quiero|quer[ií]a|necesito|busco|tengo|hacer|pedir|entrar|reformar?|obras?|presupuesto|precio|ba[ñn]o|cocina|casa|piso|tejado|ayuda|persona|constructor|aut[oó]nomo|empresa)$/i;
const CALLA = 'Prefiero no decirlo';
export function leeNombre(t) {
  if (t === CALLA || /^(no|paso|prefiero no|mejor no)\b/i.test(t)) return '';
  const n = t.replace(/^(hola|buenas)[\s,.!]+/i, '').replace(/^(yo )?(soy|me llamo|mi nombre es)\s+/i, '').replace(/[.!\s]+$/, '').replace(/\s+/g, ' ');
  const p = n.split(' ');
  if (!/^[\p{L}'’.\- ]{2,50}$/u.test(n) || p.length > 4 || p.some((w) => NO_ES.test(w))) return null;
  return n === n.toLowerCase() ? p.map((w) => (/^(de|del|la|las|los|i|y)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ') : n;
}
const DECALOGO = '2026-12'; // la misma versión que exige el servidor

/** La cara del asistente: una esfera de luz. Con la clase `piensa`, se acelera. */
export const esfera = (cls = '') => `<span class="orbe ${cls}" aria-hidden="true"><s></s><s></s><s></s></span>`;

/** Luz ámbar que se mueve despacio detrás de todo, y el borde que se enciende mientras piensa. */
export const LUZ = '<div class="ch-luz" aria-hidden="true"><i></i><i></i></div><div class="ch-aro" aria-hidden="true"></div>';

/** La parte de abajo y la lista de mensajes; la cabecera la pone cada sitio. */
export const cuerpoCharla = (id) => `<div class="ch-l" data-lenis-prevent role="log" aria-live="polite" tabindex="0" aria-label="Conversación"></div>
  <form class="ch-f" novalidate><label class="ch-sr" for="${id}">Escribe tu mensaje</label><textarea id="${id}" rows="1" maxlength="700" placeholder="Escribe aquí" enterkeyhint="send"></textarea><button type="submit" aria-label="Enviar">${ico(SUBE, 20)}</button></form>`;

/**
 * Pone en marcha una charla dentro de `raiz`, que ya tiene .ch-l y .ch-f.
 * @param {{ pagina: string, llamar: (fn: string, datos: object, alTrozo?: (x: object) => void) => Promise<any>, nombres: { gremio: (id: string) => string },
 *           origen?: object, obra?: object, alEnviar?: () => void, alSaber?: (obra: object) => void, alCaer?: () => boolean }} o
 */
export function crearCharla(raiz, o) {
  let charla = null, ocupado = false, ficha = null, tocada = false;
  let nombre = null, espera = null; // nombre: null si aún no se ha preguntado, '' si no lo quiso decir
  const cola = [];
  const lista = raiz.querySelector('.ch-l'), campo = raiz.querySelector('.ch-f textarea');

  /* ---------- lista ---------- */
  let sigo = true; // si la persona sube a releer, no se le mueve la pantalla
  lista.addEventListener('scroll', () => { sigo = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 90; }, { passive: true });
  const abajo = (ya = false) => { if (ya) sigo = true; if (sigo) lista.scrollTo({ top: lista.scrollHeight, behavior: quieto() ? 'auto' : 'smooth' }); };
  function pon(el, ya = true) {
    lista.append(el);
    if (!quieto() && !el.matches('.yo, .vivo')) el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SALE });
    abajo(ya); return el;
  }
  /** Lo que dice la persona sale de donde lo tocó o lo escribió y vuela hasta su sitio. */
  function vuela(el, de) {
    if (quieto() || !de?.width) return;
    const a = el.getBoundingClientRect(), x = de.left - a.left, y = Math.max(-260, Math.min(420, de.top - a.top));
    el.animate([{ transform: `translate(${x}px, ${y}px)`, opacity: .5 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: MUELLE });
  }
  const dice = (t) => pon(h(`<p class="ch-m ia">${esc(t)}</p>`));
  const quita = () => lista.querySelectorAll('.ch-o').forEach((x) => x.remove());
  /** Respuestas para tocar. Con `varias`, se marcan las que se quieran y se manda todo junto. */
  function opciones(l, varias = false, grande = false) {
    if (!l?.length) return;
    const el = pon(h(`<div class="ch-o ${varias ? 'varias' : ''} ${grande ? 'grande' : ''}">${l.map((x) => `<button type="button" ${varias ? 'aria-pressed="false"' : ''}><span>${esc(x)}</span>${grande ? ico(VA, 18) : ''}</button>`).join('')}${varias ? '<button type="button" class="sigue" hidden>Listo</button>' : ''}</div>`));
    if (!quieto()) [...el.children].forEach((b, i) => b.animate([{ opacity: 0, transform: `translateY(${grande ? 34 : 18}px) scale(.94)` }, { opacity: 1, transform: 'none' }], { duration: 780, delay: (grande ? 420 : 0) + 80 * i, easing: MUELLE, fill: 'backwards' }));
  }

  /** La respuesta va saliendo palabra a palabra, a ritmo constante, aunque llegue a tirones. */
  function escribiendo() {
    const p = h(`<p class="ch-m ia vivo" aria-busy="true">${esfera('piensa')}<em>Pensando</em></p>`);
    pon(p);
    let quiere = '', puesto = '', cerrado = false, listo, alto = 0;
    const acaba = new Promise((ok) => { listo = ok; });
    const reloj = setInterval(() => {
      if (!quiere) { if (cerrado) fin(); return; }
      if (!quiere.startsWith(puesto)) { puesto = ''; p.textContent = ''; }
      const faltan = quiere.slice(puesto.length).match(/\s*\S+/g) || [];
      const enteras = cerrado ? faltan : faltan.slice(0, -1); // la última puede estar a medias
      if (!enteras.length) { if (cerrado) fin(); return; }
      if (!puesto) p.textContent = '';
      for (const w of enteras.slice(0, enteras.length > 14 ? 3 : enteras.length > 6 ? 2 : 1)) { const s = document.createElement('span'); s.textContent = w; p.append(s); puesto += w; }
      if (p.offsetHeight !== alto) { alto = p.offsetHeight; abajo(); }
    }, 34);
    function fin() { clearInterval(reloj); p.removeAttribute('aria-busy'); p.classList.remove('vivo'); listo(); }
    return {
      llega: (t) => { quiere = t; if (quieto()) { p.textContent = t; puesto = t; } },
      /** Texto definitivo: espera a que termine de salir y lo deja limpio. */
      async cierra(t) { quiere = t; cerrado = true; if (quieto()) fin(); await acaba; p.textContent = t; abajo(); },
      quita() { clearInterval(reloj); p.remove(); },
    };
  }

  /* ---------- la entrada: la esfera en grande, el saludo y por dónde empezar ---------- */
  function escena(titulo, texto, l) {
    raiz.classList.add('en-escena');
    lista.append(h(`<div class="ch-in"><div class="ch-gran">${esfera()}</div><h3>${titulo.split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')}</h3><p>${esc(texto)}</p></div>`));
    opciones(l, false, true);
    lista.scrollTop = 0;
  }
  /** Al empezar a hablar, la esfera encoge y sube a la cabecera; el saludo se va. */
  function despega() {
    const s = lista.querySelector('.ch-in');
    if (!s) return;
    const de = s.querySelector('.orbe').getBoundingClientRect(), a = raiz.querySelector('header .orbe');
    raiz.classList.remove('en-escena');
    s.remove();
    if (quieto() || !a) return;
    const b = a.getBoundingClientRect();
    a.animate([{ transform: `translate(${de.left + de.width / 2 - b.left - b.width / 2}px, ${de.top + de.height / 2 - b.top - b.height / 2}px) scale(${de.width / b.width})` }, { transform: 'none' }], { duration: 820, easing: MUELLE });
  }

  /* ---------- hablar ---------- */
  async function manda(t, de) {
    t = t.trim();
    if (!t) return;
    de ||= campo.getBoundingClientRect();
    despega();
    quita();
    vuela(pon(h(`<p class="ch-m yo">${esc(t)}</p>`)), de);
    campo.value = ''; alto();
    if (espera) { const n = leeNombre(t); if (n === null) cola.push(t); return espera(n || ''); }
    contarUna('chat', 'escribe');
    if (ocupado) { cola.push(t); return; } // se puede seguir escribiendo mientras contesta
    ocupado = true;
    raiz.classList.add('pensando');
    // La primera vez se pregunta el nombre, como haría cualquiera al teléfono. Mientras, la respuesta ya se está preparando.
    let dicho = '', voz = null, saludo = '';
    const nueva = !charla, pinta = () => { if (dicho) voz.llega(saludo + dicho); };
    const viene = o.llamar('hablar', { charla, mensaje: t, pagina: o.pagina, ...(charla || !o.obra ? {} : { obra: o.obra }) }, (x) => { dicho = x.t; if (voz) pinta(); });
    if (nombre === null) { nombre = await preguntaNombre(viene); if (nombre) saludo = `Mucho gusto, ${nombre.split(' ')[0]}. `; raiz.classList.add('pensando'); }
    voz = escribiendo(); pinta();
    try {
      const r = await viene;
      if (r.charla) charla = r.charla;
      if (nueva && charla && nombre) o.llamar('hablar', { charla, nombre }).catch(() => {}); // va aparte: la IA no lo recibe
      if (r.lleno) { await voz.cierra('Hemos hablado mucho ya. Si te queda algo, se lo paso a una persona del club.'); duda(); }
      else if (r.apagado) {
        if (o.alCaer?.()) { voz.quita(); return; }
        await voz.cierra('Ahora mismo no puedo contestarte yo. Déjame aquí tu pregunta y te contesta una persona del club.'); duda(t);
      } else {
        o.alSaber?.(r.obra);
        await voz.cierra(saludo + r.respuesta);
        if (cola.length) return;
        if (r.altaLista) alta(r.alta); else if (r.lista) datos(r.obra); else if (r.pasarDuda) duda(t); else opciones(r.opciones);
      }
    } catch (e) {
      console.warn('chat', e);
      if (o.alCaer?.()) { voz.quita(); return; }
      const tope = e?.code === 'functions/resource-exhausted';
      await voz.cierra(claro(e, 'No he podido leerte. Mira si tienes conexión y vuelve a enviarlo.'));
      if (tope) duda(t); else if (!campo.value) { campo.value = t; alto(); }
    } finally {
      ocupado = false; raiz.classList.remove('pensando');
      if (cola.length) { const junto = cola.splice(0).join('\n'); responde(junto); }
    }
  }
  /** «¿Cómo te llamas?» Lo siguiente que escriba es su nombre. Si habla de otra cosa o no lo quiere decir, se sigue igual. */
  async function preguntaNombre(viene) {
    const q = escribiendo();
    const cae = viene.then((r) => !!r.apagado && !!o.alCaer, () => !!o.alCaer); // sin IA y con formulario: no se pregunta, se pasa a él
    if (await Promise.race([cae, new Promise((s) => { setTimeout(s, quieto() ? 0 : 620, false); })])) { q.quita(); return null; }
    const n = new Promise((s) => { espera = s; });
    cae.then((c) => { if (c) espera?.(null); });
    raiz.classList.remove('pensando');
    await q.cierra('Te ayudo con eso. ¿Cómo te llamas?');
    if (espera) { opciones([CALLA]); campo.placeholder = 'Tu nombre'; campo.autocomplete = 'given-name'; }
    const v = await n;
    espera = null; campo.placeholder = 'Escribe aquí'; campo.autocomplete = 'off';
    return v;
  }
  /** Contesta a lo que se escribió mientras hablaba, sin volver a pintar los mensajes. */
  function responde(t) { const ult = [...lista.querySelectorAll('.ch-m.yo')]; const n = t.split('\n').length; ult.slice(-n).forEach((x) => x.remove()); manda(t); }

  /* ---------- fichas ---------- */
  const acepta = (texto, n = 'ok') => `<label class="ch-ok"><input type="checkbox" name="${n}"><i>${ico(OK, 14)}</i><span>${texto}</span></label>`;
  const PRIV = '<a href="/#privacidad" target="_blank" rel="noopener">Privacidad</a>';
  const error = (f, t, c) => { const p = f.querySelector('.ch-e'); p.textContent = t; p.hidden = !t; c?.focus(); };
  async function envia(f, fn, d, hecho) {
    const b = f.querySelector('[type=submit]'); b.disabled = true; b.classList.add('va'); error(f, '');
    try { await o.llamar(fn, { ...d, charla }); hecho(); } catch (e) { console.warn(fn, e); b.disabled = false; b.classList.remove('va'); error(f, claro(e, 'No se ha podido enviar. Mira tu conexión y vuelve a pulsar.')); }
  }
  const correoMal = (v) => !/^\S+@\S+\.\S{2,}$/.test(v);
  const hecho = (f, t, p) => { const n = h(`<div class="ch-c ch-h"><i>${ico(OK, 26)}</i><h3>${t}</h3><p>${p}</p></div>`); f.replaceWith(n); if (!quieto()) n.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SALE }); abajo(true); };
  const alPrincipio = (f) => { sigo = false; lista.scrollTo({ top: Math.max(0, f.offsetTop - 84), behavior: quieto() ? 'auto' : 'smooth' }); };

  /** Resumen de la obra y contacto. Si la charla sigue, se actualiza la misma ficha sin perder lo escrito. */
  function datos(obra) {
    const linea = [o.nombres.gremio(obra.gremio), obra.zona, obra.plazo, obra.presupuesto && obra.presupuesto !== 'Todavía no lo sé' ? obra.presupuesto : ''].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('');
    if (!ficha) {
      ficha = h(`<form class="ch-c" novalidate><h3>Esto es lo que mandamos al club</h3><div class="ch-r"></div>
        <label><span>Tu obra</span><textarea name="que" rows="3" maxlength="1600"></textarea></label>
        <label><span>Tu nombre</span><input name="nombre" type="text" maxlength="80" autocomplete="name" value="${esc(nombre || '')}"></label>
        <label><span>Tu teléfono <small>(si prefieres que te llamen)</small></span><input name="telefono" type="tel" maxlength="30" autocomplete="tel" inputmode="tel"></label>
        <label><span>Tu correo</span><input name="email" type="email" maxlength="120" autocomplete="email" inputmode="email"></label>
        ${acepta(`Acepto que el club dé mis datos a la empresa que elija para mi obra, y a otra si esa no me encaja. ${PRIV}`)}
        <p class="ch-e" role="alert" hidden></p><button type="submit">Enviar al club</button></form>`);
      ficha.que.addEventListener('input', () => { tocada = true; });
      ficha.addEventListener('submit', (e) => {
        e.preventDefault();
        const f = ficha, v = (n) => f.elements[n].value.trim(), ob = f.obra;
        if (v('que').length < 15) return error(f, 'Cuenta tu obra en una frase.', f.que);
        if (v('nombre').length < 2) return error(f, 'Escribe tu nombre.', f.elements.nombre);
        if (v('telefono') && v('telefono').replace(/\D/g, '').length < 9) return error(f, 'Al teléfono le falta algún número.', f.elements.telefono);
        if (correoMal(v('email'))) return error(f, 'Escribe un correo válido. Ahí te confirmamos que ha llegado.', f.elements.email);
        if (!f.elements.ok.checked) return error(f, 'Marca la casilla para que podamos buscarte empresa.', f.elements.ok);
        envia(f, 'nuevaSolicitud', { descripcion: v('que'), gremio: ob.gremio, zona: ob.zona, plazo: ob.plazo || 'Cuando se pueda', presupuesto: ob.presupuesto || 'Todavía no lo sé',
          nombre: v('nombre'), telefono: v('telefono'), email: v('email'), aceptaPrivacidad: true, porChat: true, origen: o.origen }, () => {
          hecho(f, 'Enviado. Gracias.', 'Una persona del club elige la empresa para tu obra y te escribimos para decirte cuál es.');
          ficha = null; tocada = false; charla = null; o.alEnviar?.();
        });
      });
    }
    ficha.obra = obra;
    ficha.querySelector('.ch-r').innerHTML = linea;
    if (!tocada) ficha.que.value = obra.que;
    pon(ficha); alPrincipio(ficha);
  }

  /** El alta de un constructor: la IA la trae rellena, la persona la revisa y firma. Se confirma desde el correo. */
  async function alta(a) {
    const { camposOficio, camposZona, leerCampos, alDia } = await import('./campos.js');
    lista.querySelectorAll('.ch-alta').forEach((x) => x.remove());
    const f = h(`<form class="ch-c ch-alta" novalidate><h3>Tu alta, lista para firmar</h3>
      <div class="ch-r">${[a.tipo === 'autonomo' ? 'Autónomo' : 'Empresa', a.zona, 'Gratis'].map((x) => `<span>${esc(x)}</span>`).join('')}</div>
      <label><span>Tu empresa</span><input name="nombre" type="text" maxlength="80" autocomplete="organization" value="${esc(a.nombre)}"></label>
      ${camposOficio('ch', [a.gremio])}${camposZona('ch', { zona: a.zona }, { sinPueblo: true })}
      <label><span>Nombre y apellidos de quien firma</span><input name="firma" type="text" maxlength="80" autocomplete="name" value="${esc(nombre || '')}"></label>
      <label><span>Tu correo</span><input name="email" type="email" maxlength="120" autocomplete="email" inputmode="email"></label>
      ${acepta('Firmo las <a href="/#decalogo" target="_blank" rel="noopener">10 normas del club</a> y me comprometo a cumplirlas.', 'normas')}
      ${acepta(`Acepto las <a href="/#condiciones" target="_blank" rel="noopener">condiciones de uso</a> y la <a href="/#privacidad" target="_blank" rel="noopener">política de privacidad</a>.`)}
      <p class="ch-e" role="alert" hidden></p><button type="submit">Firmar y pedir el alta</button></form>`);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (n) => f.elements[n].value.trim();
      if (v('nombre').length < 2) return error(f, 'Escribe el nombre de tu empresa.', f.elements.nombre);
      const campos = leerCampos(f);
      if (!campos.gremios.length) return error(f, 'Marca al menos un trabajo de los que haces.', f.querySelector('[data-cg-todo]'));
      if (!f.elements.hasta.value) return error(f, 'Dinos hasta dónde vas a trabajar.', f.elements.hasta[0]);
      if (!/\S+\s+\S+/.test(v('firma'))) return error(f, 'Escribe nombre y apellidos de quien firma.', f.elements.firma);
      if (correoMal(v('email'))) return error(f, 'Escribe un correo válido. Ahí te mandamos el enlace para entrar.', f.elements.email);
      if (!f.elements.normas.checked) return error(f, 'Para entrar hay que firmar las 10 normas. Marca la casilla.', f.elements.normas);
      if (!f.elements.ok.checked) return error(f, 'Marca que aceptas las condiciones y la privacidad.', f.elements.ok);
      const email = v('email');
      envia(f, 'pedirAlta', { nombre: v('nombre'), tipo: a.tipo, ...campos, firma: v('firma'), email, decalogo: DECALOGO, aceptaCondiciones: true, aceptaPrivacidad: true }, () => {
        hecho(f, 'Mira tu correo', `Te hemos mandado un enlace a <b>${esc(email)}</b>. Ábrelo, elige tu contraseña y ya estás dentro. Si no lo ves, mira en «Spam».`);
        charla = null;
      });
    });
    pon(f); alDia(f.parentElement); alPrincipio(f);
  }

  /** Lo que no sabe la IA lo contesta una persona, por correo. */
  function duda(t = '') {
    lista.querySelectorAll('.ch-d').forEach((x) => x.remove());
    const f = h(`<form class="ch-c ch-d" novalidate><h3>Te contesta una persona</h3>
      <label><span>Tu pregunta</span><textarea name="duda" rows="2" maxlength="1500">${esc(t)}</textarea></label>
      <label><span>Tu nombre</span><input name="nombre" type="text" maxlength="80" autocomplete="name" value="${esc(nombre || '')}"></label>
      <label><span>Tu correo</span><input name="email" type="email" maxlength="120" autocomplete="email" inputmode="email"></label>
      ${acepta(`Usad mi correo solo para contestarme. ${PRIV}`)}<p class="ch-e" role="alert" hidden></p><button type="submit">Enviar mi pregunta</button></form>`);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = f.duda.value.trim(), m = f.elements.email.value.trim();
      if (d.length < 5) return error(f, 'Escribe tu pregunta.', f.duda);
      if (f.elements.nombre.value.trim().length < 2) return error(f, 'Escribe tu nombre.', f.elements.nombre);
      if (correoMal(m)) return error(f, 'Escribe un correo válido para poder contestarte.', f.elements.email);
      if (!f.elements.ok.checked) return error(f, 'Marca la casilla para que podamos contestarte.', f.elements.ok);
      envia(f, 'mandarDuda', { duda: d, nombre: f.elements.nombre.value.trim(), email: m, aceptaPrivacidad: true }, () => hecho(f, 'Enviada.', 'Te contestamos por correo.'));
    });
    pon(f);
  }

  /* ---------- escribir ---------- */
  const alto = () => { campo.style.height = 'auto'; campo.style.height = `${Math.min(campo.scrollHeight, 120)}px`; campo.form.classList.toggle('con', !!campo.value.trim()); };
  campo.addEventListener('input', () => {
    alto();
    // La esfera late con cada tecla: se nota que está escuchando.
    if (!quieto()) raiz.querySelector(raiz.classList.contains('en-escena') ? '.ch-gran' : 'header .orbe')?.animate([{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], { duration: 420, easing: SALE });
  });
  // En la entrada, la esfera mira hacia donde está el ratón.
  raiz.addEventListener('pointermove', (e) => {
    const g = raiz.querySelector('.ch-gran');
    if (!g || quieto() || e.pointerType !== 'mouse') return;
    const r = raiz.getBoundingClientRect();
    g.style.translate = `${((e.clientX - r.left) / r.width - .5) * 26}px ${((e.clientY - r.top) / r.height - .3) * 18}px`;
  });
  campo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); manda(campo.value); } });
  raiz.querySelector('.ch-f').addEventListener('submit', (e) => { e.preventDefault(); manda(campo.value); });
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('.ch-o button');
    if (!b) return;
    const g = b.closest('.varias');
    if (!g) return manda(b.textContent, b.getBoundingClientRect());
    if (!b.classList.contains('sigue')) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
    const si = [...g.querySelectorAll('[aria-pressed=true]')].map((x) => x.textContent);
    g.querySelector('.sigue').hidden = !si.length;
    if (b.classList.contains('sigue')) manda(si.join(', '), b.getBoundingClientRect());
  });
  let despierto = false;
  return {
    campo, manda,
    /** Primer mensaje: sale al momento, sin esperar al servidor, que mientras se va despertando. */
    empieza(saludo, l, varias) {
      if (!despierto) { despierto = true; o.llamar('hablar', { hola: true }).catch(() => {}); }
      if (lista.childElementCount) return;
      contarUna('chat', 'abre');
      if (o.titulo) escena(o.titulo, saludo, l); else { dice(saludo); opciones(l, varias); }
    },
  };
}

/** El botón flotante con su ventana. */
export function montarChat(o) {
  let abierto = false;
  const raiz = h(`<div class="asiste${o.pagina === 'inicio' ? '' : ' cliente'}" data-abierto="false">
    <button class="ch-b" type="button" aria-expanded="false" aria-controls="ch-v">${esfera()}<span class="ch-bt">${o.boton || '¿Te ayudo?'}<small>Asistente con IA</small></span></button>
    <section class="ch-v" id="ch-v" role="dialog" aria-label="Asistente del club" hidden>
      ${LUZ}<header>${esfera()}<div><b>Asistente del club</b><small>Soy una IA. Quien elige es una persona.</small></div><button type="button" class="ch-x" aria-label="Cerrar el chat">${ico(X, 19)}</button></header>
      ${cuerpoCharla('ch-t')}
      <p class="ch-p">Se puede equivocar. No escribas aquí tu teléfono ni tu correo. <a href="/#privacidad" target="_blank" rel="noopener">Privacidad</a></p>
    </section></div>`);
  document.body.append(raiz);
  const $ = (s) => raiz.querySelector(s);
  const boton = $('.ch-b'), ventana = $('.ch-v');
  const charla = crearCharla(ventana, o);
  // Con el teclado del móvil abierto, la ventana se queda justo encima.
  const vv = window.visualViewport;
  const ajusta = () => { if (!abierto) return; const s = document.documentElement.style; s.setProperty('--alto', `${Math.round(vv.height)}px`); s.setProperty('--teclado', `${Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop))}px`); };
  if (vv) { vv.addEventListener('resize', ajusta); vv.addEventListener('scroll', ajusta); }

  // La ventana crece desde el propio botón y, al cerrarla, vuelve a él.
  const crece = (b) => { const v = ventana.getBoundingClientRect(); return [{ clipPath: `inset(${v.height - b.height}px 0 0 ${v.width - b.width}px round ${b.height / 2}px)`, opacity: .4 }, { opacity: 1, offset: .3 }, { clipPath: 'inset(-130px -130px -130px -130px round 162px)', opacity: 1 }]; };
  const SUBIR = [{ transform: 'translateY(100%)' }, { transform: 'none' }];
  function abre() {
    if (abierto) return cierra();
    abierto = true;
    const b = boton.getBoundingClientRect();
    ventana.getAnimations().forEach((x) => x.cancel());
    raiz.dataset.abierto = 'true'; boton.setAttribute('aria-expanded', 'true'); ventana.hidden = false;
    document.documentElement.classList.toggle('ch-quieta', movil());
    if (!quieto()) ventana.animate(movil() ? SUBIR : crece(b), { duration: movil() ? 620 : 720, easing: SALE });
    charla.empieza(o.saludo, o.opciones);
    if (!movil()) charla.campo.focus({ preventScroll: true }); else $('.ch-x').focus({ preventScroll: true });
  }
  function cierra() {
    abierto = false;
    raiz.dataset.abierto = 'false'; boton.setAttribute('aria-expanded', 'false');
    if (quieto()) ventana.hidden = true;
    else ventana.animate((movil() ? SUBIR : crece(boton.getBoundingClientRect())).toReversed(), { duration: 380, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.then((x) => { if (!abierto) ventana.hidden = true; x.cancel(); }, () => {});
    document.documentElement.classList.remove('ch-quieta');
    boton.focus({ preventScroll: true });
  }
  boton.addEventListener('click', abre);
  $('.ch-x').addEventListener('click', cierra);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierto && !document.querySelector('dialog[open]')) cierra(); });
  return { raiz, abre: () => { if (!abierto) abre(); }, manda: charla.manda };
}
