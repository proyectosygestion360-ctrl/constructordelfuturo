// El asistente de la web: un botón, una ventana y una charla. Resuelve dudas y deja preparada la obra de un cliente.
// Los datos de contacto no pasan por la IA: se escriben en una ficha aparte y van directos al club.
// Nada se guarda en el navegador: al recargar, empieza de cero.
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = (d, t = 20) => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const X = '<path d="M6 6l12 12M18 6L6 18"/>', SUBE = '<path d="M12 19V5M6 11l6-6 6 6"/>', OK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
const BOCADILLO = '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.6-3A7.5 7.5 0 1 1 20 11.5Z"/>';
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = () => matchMedia('(max-width: 640px)').matches;
const claro = (e, si) => (/^functions\/(invalid|failed|resource)/.test(e?.code) ? e.message.replace(/\s*\[\d{3}\]$/, '') : si);

/**
 * @param {{ pagina: string, llamar: (fn: string, datos: object) => Promise<any>, saludo: string, opciones: string[],
 *           origen?: object, alEnviar?: () => void, nombres: { gremio: (id: string) => string } }} o
 */
export function montarChat(o) {
  let charla = null, ocupado = false, ficha = null, tocada = false, abierto = false;
  const raiz = h(`<div class="asiste${o.pagina === 'inicio' ? '' : ' cliente'}" data-abierto="false">
    <button class="ch-b" type="button" aria-expanded="false" aria-controls="ch-v"><i>${ico(BOCADILLO, 22)}</i><span>¿Dudas? <b>Pregunta</b></span></button>
    <section class="ch-v" id="ch-v" role="dialog" aria-label="Asistente del club" hidden>
      <header><img src="/img/emblema-128.png" alt="" width="34" height="34"><div><b>Asistente del club</b><small>Soy una IA. Quien elige es una persona.</small></div><button type="button" class="ch-x" aria-label="Cerrar el chat">${ico(X, 19)}</button></header>
      <div class="ch-l" data-lenis-prevent role="log" aria-live="polite" tabindex="0" aria-label="Conversación"></div>
      <form class="ch-f" novalidate><label class="ch-sr" for="ch-t">Escribe tu mensaje</label><textarea id="ch-t" rows="1" maxlength="700" placeholder="Escribe aquí" enterkeyhint="send"></textarea><button type="submit" aria-label="Enviar">${ico(SUBE, 20)}</button></form>
      <p class="ch-p">Se puede equivocar. No escribas aquí datos personales. <a href="/#privacidad" target="_blank" rel="noopener">Privacidad</a></p>
    </section></div>`);
  document.body.append(raiz);
  const $ = (s) => raiz.querySelector(s);
  const boton = $('.ch-b'), ventana = $('.ch-v'), lista = $('.ch-l'), campo = $('#ch-t');

  const abajo = () => lista.scrollTo({ top: lista.scrollHeight, behavior: quieto() ? 'auto' : 'smooth' });
  function pon(el) { lista.append(el); if (!quieto()) el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); abajo(); return el; }
  const dice = (t) => pon(h(`<p class="ch-m ia">${esc(t)}</p>`));
  const quita = () => lista.querySelectorAll('.ch-o').forEach((x) => x.remove());
  const opciones = (l) => { if (l?.length) pon(h(`<div class="ch-o">${l.map((x) => `<button type="button">${esc(x)}</button>`).join('')}</div>`)); };

  function abre() {
    if (abierto) return cierra();
    abierto = true;
    raiz.dataset.abierto = 'true'; boton.setAttribute('aria-expanded', 'true'); ventana.hidden = false;
    document.documentElement.classList.toggle('ch-quieta', movil());
    if (!quieto()) ventana.animate([{ opacity: 0, transform: movil() ? 'translateY(60px)' : 'translateY(24px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)' });
    if (!lista.childElementCount) { dice(o.saludo); opciones(o.opciones); }
    if (!movil()) campo.focus({ preventScroll: true }); else $('.ch-x').focus({ preventScroll: true });
  }
  function cierra() {
    abierto = false;
    raiz.dataset.abierto = 'false'; boton.setAttribute('aria-expanded', 'false'); ventana.hidden = true;
    document.documentElement.classList.remove('ch-quieta');
    boton.focus({ preventScroll: true });
  }

  async function manda(t) {
    t = t.trim();
    if (!t || ocupado) return;
    ocupado = true; quita();
    pon(h(`<p class="ch-m yo">${esc(t)}</p>`));
    campo.value = ''; alto();
    const piensa = pon(h('<p class="ch-m ia ch-pi" aria-label="Escribiendo"><i></i><i></i><i></i></p>'));
    try {
      const r = await o.llamar('hablar', { charla, mensaje: t, pagina: o.pagina });
      piensa.remove();
      if (r.charla) charla = r.charla;
      if (r.lleno) { dice('Hemos hablado mucho ya. Si te queda algo, se lo paso a una persona del club.'); duda(); }
      else if (r.apagado) { dice('Ahora mismo no puedo contestarte yo. Déjame aquí tu pregunta y te contesta una persona del club.'); duda(t); }
      else {
        dice(r.respuesta);
        if (r.lista) datos(r.obra); else if (r.pasarDuda) duda(t); else opciones(r.opciones);
      }
    } catch (e) {
      console.warn('chat', e); piensa.remove();
      dice(claro(e, 'No he podido leerte. Mira si tienes conexión y vuelve a enviarlo.'));
      if (e?.code !== 'functions/resource-exhausted') campo.value = t; else duda(t);
    } finally { ocupado = false; }
  }

  const acepta = (texto) => `<label class="ch-ok"><input type="checkbox" name="ok"><i>${ico(OK, 14)}</i><span>${texto} <a href="/#privacidad" target="_blank" rel="noopener">Privacidad</a></span></label>`;
  const error = (f, t, c) => { const p = f.querySelector('.ch-e'); p.textContent = t; p.hidden = !t; c?.focus(); };
  async function envia(f, fn, d, hecho) {
    const b = f.querySelector('[type=submit]'); b.disabled = true; error(f, '');
    try { await o.llamar(fn, d); hecho(); } catch (e) { console.warn(fn, e); b.disabled = false; error(f, claro(e, 'No se ha podido enviar. Mira tu conexión y vuelve a pulsar.')); }
  }
  const correoMal = (v) => !/^\S+@\S+\.\S{2,}$/.test(v);

  /** Resumen de la obra y contacto. Si la charla sigue, se actualiza la misma ficha sin perder lo escrito. */
  function datos(obra) {
    const linea = [o.nombres.gremio(obra.gremio), obra.zona, obra.plazo, obra.presupuesto && obra.presupuesto !== 'Todavía no lo sé' ? obra.presupuesto : ''].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('');
    if (!ficha) {
      ficha = h(`<form class="ch-c" novalidate><h3>Esto es lo que mandamos al club</h3><div class="ch-r"></div>
        <label><span>Tu obra</span><textarea name="que" rows="3" maxlength="1600"></textarea></label>
        <label><span>Tu nombre</span><input name="nombre" type="text" maxlength="80" autocomplete="name"></label>
        <label><span>Tu teléfono <small>(si prefieres que te llamen)</small></span><input name="telefono" type="tel" maxlength="30" autocomplete="tel" inputmode="tel"></label>
        <label><span>Tu correo</span><input name="email" type="email" maxlength="120" autocomplete="email" inputmode="email"></label>
        ${acepta('Acepto que el club dé mis datos a la empresa que elija para mi obra, y a otra si esa no me encaja.')}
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
          f.replaceWith(h(`<div class="ch-c ch-h"><i>${ico(OK, 26)}</i><h3>Enviado. Gracias.</h3><p>Una persona del club elige la empresa para tu obra y te escribimos para decirte cuál es.</p></div>`));
          ficha = null; tocada = false; charla = null; abajo(); o.alEnviar?.();
        });
      });
    }
    ficha.obra = obra;
    ficha.querySelector('.ch-r').innerHTML = linea;
    if (!tocada) ficha.que.value = obra.que;
    pon(ficha);
    lista.scrollTo({ top: ficha.offsetTop - 90, behavior: quieto() ? 'auto' : 'smooth' });
  }

  /** Lo que no sabe la IA lo contesta una persona, por correo. */
  function duda(t = '') {
    lista.querySelectorAll('.ch-d').forEach((x) => x.remove());
    const f = h(`<form class="ch-c ch-d" novalidate><h3>Te contesta una persona</h3>
      <label><span>Tu pregunta</span><textarea name="duda" rows="2" maxlength="1500">${esc(t)}</textarea></label>
      <label><span>Tu correo</span><input name="email" type="email" maxlength="120" autocomplete="email" inputmode="email"></label>
      ${acepta('Usad mi correo solo para contestarme.')}<p class="ch-e" role="alert" hidden></p><button type="submit">Enviar mi pregunta</button></form>`);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = f.duda.value.trim(), m = f.elements.email.value.trim();
      if (d.length < 5) return error(f, 'Escribe tu pregunta.', f.duda);
      if (correoMal(m)) return error(f, 'Escribe un correo válido para poder contestarte.', f.elements.email);
      if (!f.elements.ok.checked) return error(f, 'Marca la casilla para que podamos contestarte.', f.elements.ok);
      envia(f, 'mandarDuda', { duda: d, email: m, aceptaPrivacidad: true }, () => { f.replaceWith(h(`<div class="ch-c ch-h"><i>${ico(OK, 26)}</i><h3>Enviada.</h3><p>Te contestamos por correo.</p></div>`)); abajo(); });
    });
    pon(f);
  }

  const alto = () => { campo.style.height = 'auto'; campo.style.height = `${Math.min(campo.scrollHeight, 120)}px`; };
  campo.addEventListener('input', alto);
  campo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); manda(campo.value); } });
  $('.ch-f').addEventListener('submit', (e) => { e.preventDefault(); manda(campo.value); });
  lista.addEventListener('click', (e) => { const b = e.target.closest('.ch-o button'); if (b) manda(b.textContent); });
  boton.addEventListener('click', abre);
  $('.ch-x').addEventListener('click', cierra);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierto && !document.querySelector('dialog[open]')) cierra(); });
  return raiz;
}
