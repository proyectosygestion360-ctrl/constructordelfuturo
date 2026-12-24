// «Mi página web»: cada empresa puede encender la suya. Es opcional.
// Aquí se elige la frase, la dirección y el aspecto. Lo demás sale de su ficha, y se ve al momento en el móvil de al lado.
import { me, reviewsOf } from './store.js';
import { nube } from './nube.js';
import { icon, esc } from './ui.js';
import { DECALOGO } from './data.js';

const COLORES = [['ambar', 'Ámbar', '#F3B111'], ['azul', 'Azul', '#1F4E8C'], ['arena', 'Arena', '#CDAE86'], ['grafito', 'Grafito', '#1D1D1F']];
export const DOMINIO = 'elclubdelconstructor.org/empresa/';
export const FRASE = 'Tu obra, *bien hecha*';
const direccion = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[,\s]+s\.?\s?l\.?(\s?u\.?)?\s*$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
export { direccion };
export const enlace = (slug) => `${location.origin}/empresa/${slug}`;

export function miWeb() {
  const u = me();
  const p = nube.pagina || { slug: direccion(u.name), activa: false, frase: '', fondo: 'claro', color: 'ambar' };
  const puede = u.estado === 'activo';
  // Ya la ha mandado y el club aún no ha contestado
  const pend = !p.activa && (p.enviada || nube.peticiones.some((x) => x.tipo === 'web' && ['pendiente', 'haciendo'].includes(x.estado)));
  const sale = puede && (p.activa || pend || !nube.pagina), club = nube.rol === 'admin';
  const falta = [!u.about && 'cuéntanos quién eres', !u.services.length && 'pon tus servicios', !u.gallery.length && 'sube fotos de tus obras'].filter(Boolean);
  return `<section class="page mw" data-mw>
    <div class="wrap">
      <a class="backlink" href="#mi-ficha">${icon('back', 16)}Mi ficha</a>
      <header class="mw-h"><p>Tu web gratis, hecha al instante</p><h1>Los clientes <em>te escriben a ti</em></h1><span>Ven tus fotos, te piden presupuesto y te llega a tu correo. No pagas nada.</span></header>
      <div class="mw-g">
        <form class="neo block form" data-form="miweb" novalidate>
          <label class="mw-on" for="mw-on"><span><b>${p.activa ? 'Tu web está publicada' : pend ? 'Enviada. El club la está mirando' : 'Que la vea todo el mundo'}</b><small>${!puede ? 'Podrás publicarla en cuanto el club vea tu ficha. Mientras, déjala guardada.' : pend ? 'Te avisamos en cuanto salga. No tienes que hacer nada más.' : p.activa ? 'La puedes apagar cuando quieras.' : club ? 'Sale en cuanto la publiques. La apagas cuando quieras.' : 'El club le da el visto bueno y sale. La apagas cuando quieras.'}</small></span>
            <span class="switch"><input id="mw-on" name="activa" type="checkbox" ${sale ? 'checked' : ''} ${puede ? '' : 'disabled'}><i></i></span></label>
          ${p.activa ? `<div class="mw-ir"><a class="btn" href="/empresa/${p.slug}" target="_blank" rel="noopener" data-mw-link><span>Abrir mi web</span><i class="chip">${icon('arrow', 15)}</i></a><button class="btn line" type="button" data-act="copiar-web"><span>Copiar el enlace</span></button></div>` : ''}
          <div class="f"><label for="mw-frase">Tu frase <small>es lo primero que se lee</small></label><textarea id="mw-frase" name="frase" rows="2" maxlength="90" placeholder="Tu obra, bien hecha">${esc(p.frase || FRASE)}</textarea><p class="hint">Lo que pongas entre *asteriscos* sale en tu color.</p></div>
          <div class="f"><label for="mw-dir">Tu dirección</label><div class="mw-dir"><span>…/empresa/</span><input id="mw-dir" name="direccion" type="text" maxlength="40" value="${esc(p.slug)}" autocapitalize="none" autocomplete="off" spellcheck="false" required></div></div>
          <fieldset class="segf small"><legend>Fondo</legend>${[['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([v, t]) => `<label for="mw-f-${v}"><input type="radio" id="mw-f-${v}" name="fondo" value="${v}" ${p.fondo === v ? 'checked' : ''}><span><b>${t}</b></span></label>`).join('')}</fieldset>
          <fieldset class="mw-c"><legend>Tu color</legend>${COLORES.map(([v, t, h]) => `<label for="mw-c-${v}"><input type="radio" id="mw-c-${v}" name="color" value="${v}" ${p.color === v ? 'checked' : ''}><i style="--c:${h}"></i><span>${t}</span></label>`).join('')}</fieldset>
          <p class="err" id="mw-err" role="alert" hidden></p>
          <div class="actions"><button class="btn lg block" type="submit"><span class="mw-si">${p.activa || pend ? 'Guardar cambios' : 'Publicar mi web gratis'}</span><span class="mw-no">${p.activa ? 'Apagar mi web' : 'Guardar sin publicar'}</span><i class="chip">${icon('check', 16)}</i></button></div>
          <p class="mw-fi">${falta.length ? `Para que quede mejor: ${falta.join(', ')}. ` : 'Las fotos, los servicios y el texto salen de tu ficha. '}<a class="textlink" href="#mi-ficha">Abrir mi ficha</a></p>
        </form>
        <div class="mw-m" aria-label="Así se ve en un móvil"><iframe title="Cómo queda tu página" src="/empresa/?previa" data-previa></iframe></div>
      </div>
    </div>
  </section>`;
}

/** Lo que necesita la página para pintarse, con lo que hay escrito ahora mismo en el formulario. */
export function previa() {
  const u = me(), f = document.querySelector('[data-form=miweb]'), m = document.querySelector('[data-previa]');
  if (!u || !f || !m) return;
  const d = new FormData(f), rs = reviewsOf(u.id);
  m.contentWindow?.postMessage({ empresa: {
    pagina: { frase: d.get('frase').trim(), fondo: d.get('fondo'), color: d.get('color') },
    ficha: { nombre: u.name, tipo: u.type, gremios: u.gremios, zona: u.zona, zonas: u.zonas, anos: Number(u.years) || 0, sobre: u.about, servicios: u.services, logo: u.logo, portada: u.cover, fotos: u.gallery, telefono: u.phone, sinFirma: u.unsigned, valoracion: { suma: rs.reduce((a, r) => a + r.stars, 0), n: rs.length } },
    opiniones: rs.map((r) => ({ estrellas: r.stars, texto: r.text })),
  } }, location.origin);
}
addEventListener('message', (e) => { if (e.origin === location.origin && e.data?.previaLista) previa(); });
document.addEventListener('input', (e) => { if (e.target.closest('[data-form=miweb]')) previa(); });

/** En «Mi ficha»: la invitación a encenderla, o el enlace si ya está. */
export function tarjetaWeb() {
  const u = me();
  return `<a class="mw-t" href="#mi-web"><span class="mw-i" aria-hidden="true"><i></i><i></i></span><span><b>${u.page ? 'Tu web está publicada' : 'Tu web gratis ya está hecha'}</b><small>${u.page ? esc(DOMINIO + u.page) : 'Se ha hecho sola con esta ficha. Mírala y publícala.'}</small></span><em>${u.page ? 'Cambiarla' : 'Verla'}</em></a>`;
}

/* ---------- firma del decálogo de quien ya tiene ficha ---------- */
export const avisoFirma = () => `<div class="st-nota firma-p">${icon('shield', 18)}<span><b>Te falta firmar las 10 normas.</b> Es un momento: tu nombre y listo.</span><button class="btn sm" type="button" data-act="firmar"><span>Leer y firmar</span></button></div>`;
export const firmaModal = () => `<form data-form="firmar" class="form firma-m" novalidate>
    <h2>Las 10 normas del club</h2>
    <ol tabindex="0" aria-label="Las 10 normas">${DECALOGO.map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join('')}</ol>
    <div class="f"><label for="fi-n">Nombre y apellidos de quien firma</label><input id="fi-n" name="firma" type="text" maxlength="80" autocomplete="name" required></div>
    <label class="check" for="fi-ok"><input id="fi-ok" name="ok" type="checkbox" required><i>${icon('check', 14)}</i><span>Firmo las 10 normas y acepto las <a class="textlink" href="#condiciones" target="_blank">condiciones de uso</a> y la <a class="textlink" href="#privacidad" target="_blank">política de privacidad</a>.</span></label>
    <p class="err" id="fi-err" role="alert" hidden></p>
    <button class="btn lg block" type="submit"><span>Firmar</span><i class="chip">${icon('edit', 16)}</i></button>
    <p class="hint">Te llega a tu correo una copia en PDF.</p>
  </form>`;
