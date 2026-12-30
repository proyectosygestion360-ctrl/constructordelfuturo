// Las píldoras de Alex: sus vídeos, en el inicio de todos. Él los sube, los ordena y los borra desde aquí mismo.
import { esc, icon, ago } from './ui.js';
import { nube } from './nube.js';

const MAX_MIN = 5;
const jefe = () => nube.rol === 'admin';
const listas = () => nube.pildoras.filter((p) => p.estado === 'lista');
export const pildora = (id) => nube.pildoras.find((p) => p.id === id);
const espera = (p) => p.estado === 'programada';
/** «Sale mañana a las 8:00», con la hora del club. */
function cuando(p) {
  const f = new Date(p.sale), dia = (x) => new Date(x).toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' }), d = Math.round((Date.parse(dia(f)) - Date.parse(dia(Date.now()))) / 864e5);
  return `Sale ${d <= 0 ? 'hoy' : d === 1 ? 'mañana' : `el ${f.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Madrid' }).replace(',', '')}`} a las ${f.toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Madrid' })}`;
}
const tiempo = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/* Lo que cada uno ha visto se queda en su móvil: solo sirve para la marca de «Nuevo». */
const vistos = () => { try { return JSON.parse(localStorage.getItem('pildoras-vistas')) || []; } catch { return []; } };
export function visto(id) { try { localStorage.setItem('pildoras-vistas', JSON.stringify([...new Set([id, ...vistos()])].slice(0, 200))); } catch { /* sin memoria no pasa nada */ } }

/** Lo que se está subiendo ahora mismo. Sigue aunque se cierre la ventana o se cambie de pantalla. */
export const subida = { titulo: '', pct: 0, activa: false };

const marco = (p) => (p.portada ? `<img class="pf" src="${esc(p.portada)}" alt="" loading="lazy"><img class="pi" src="${esc(p.portada)}" alt="" loading="lazy">` : '');
function carta(p) {
  if (espera(p)) return `<button type="button" class="pild" data-act="pil-ver" data-id="${p.id}"><span class="pild-f">${marco(p)}<i>${icon('play', 22)}</i><em>${tiempo(p.duracion || 0)}</em></span><b>${esc(p.titulo)}</b><small><strong>Programado</strong> ${cuando(p)}. Los socios aún no lo ven.</small></button>`;
  if (p.estado !== 'lista') return `<article class="pild espera"><span class="pild-f"><i class="${p.estado === 'error' ? '' : 'gira'}">${p.estado === 'error' ? icon('x', 24) : ''}</i><em>${p.estado === 'error' ? 'No se ha podido preparar' : 'Preparándolo'}</em></span><b>${esc(p.titulo)}</b>
      <small>${p.estado === 'error' ? `Prueba a subirlo otra vez. <button type="button" class="textlink" data-act="pil-borrar" data-id="${p.id}">Quitar</button>` : 'Sale solo en unos minutos. Puedes cerrar.'}</small></article>`;
  const nuevo = !jefe() && Date.now() - new Date(p.publicada) < 14 * 864e5 && !vistos().includes(p.id);
  return `<button type="button" class="pild" data-act="pil-ver" data-id="${p.id}"><span class="pild-f">${marco(p)}<i>${icon('play', 22)}</i><em>${tiempo(p.duracion || 0)}</em></span><b>${esc(p.titulo)}</b><small>${nuevo ? '<strong>Nuevo</strong> ' : ''}${ago(p.publicada)}</small></button>`;
}
const cartaSubida = () => `<article class="pild espera" data-subida><span class="pild-f"><i class="num" data-pct>${subida.pct}%</i><em>Subiendo</em></span><b>${esc(subida.titulo)}</b><small>No cierres la web hasta que termine.</small></article>`;

/** La fila del inicio. Los socios solo la ven cuando hay algún vídeo; Alex, siempre, con el botón de subir. */
export function filaPildoras() {
  const l = jefe() ? [...nube.pildoras.filter(espera).sort((a, b) => a.sale.localeCompare(b.sale)), ...nube.pildoras.filter((p) => !espera(p))] : listas();
  if (!l.length && !jefe()) return '';
  return `<section class="st-sec st-pil" aria-labelledby="st-pil"><header class="st-h"><h2 id="st-pil">Píldoras de Alex</h2>${jefe() && l.length ? '<button type="button" class="cnt" data-act="pil-ordenar">Ordenar y editar</button>' : ''}</header>
    <div class="nrow pilds">${jefe() && !subida.activa ? `<button type="button" class="pild sube${l.length ? "" : " sola"}" data-act="pil-subir"><span class="pild-f"><i>${icon('plus', 26)}</i></span><b>Subir vídeo</b><small>${l.length ? 'Sale el primero' : 'Elígelo de tu móvil. Lo verán todos los socios aquí.'}</small></button>` : ''}
      ${subida.activa ? cartaSubida() : ''}${l.map(carta).join('')}</div></section>`;
}

export function verModal(id) {
  const l = listas(), i = l.findIndex((p) => p.id === id), p = l[i] || (jefe() && nube.pildoras.find((x) => x.id === id && espera(x))), sig = i >= 0 && l[i + 1];
  if (!p) return '';
  return `<div class="pil-v"><video src="${esc(p.video)}" poster="${esc(p.portada)}" controls autoplay playsinline></video>
    <div class="pil-t"><h2>${esc(p.titulo)}</h2>${p.texto ? `<p>${esc(p.texto)}</p>` : ''}${sig ? `<button type="button" class="pil-s" data-act="pil-ver" data-id="${sig.id}"><img src="${esc(sig.portada)}" alt=""><span><small>Siguiente</small><b>${esc(sig.titulo)}</b></span>${icon('play', 18)}</button>` : ''}</div></div>`;
}

const campos = (p = {}) => `<div class="f"><label for="pil-t">Título</label><input id="pil-t" name="titulo" type="text" maxlength="80" placeholder="Cómo presupuesto una reforma" value="${esc(p.titulo || '')}" autocomplete="off"></div>
  <div class="f"><label for="pil-x">De qué va <small>Opcional</small></label><textarea id="pil-x" name="texto" rows="2" maxlength="400" placeholder="En una frase, para que sepan si les interesa.">${esc(p.texto || '')}</textarea></div>
  <p class="err" id="pil-err" role="alert" hidden></p>`;
export const subirModal = () => `<form class="hoja pil-f" data-form="pildora" novalidate><h2>Subir un vídeo</h2>
  <label class="pil-e" for="pil-a"><input id="pil-a" name="archivo" type="file" accept="video/*"><i>${icon('plus', 24)}</i><span><b data-pil-n>Elige el vídeo</b><small data-pil-f>Con el móvil tumbado, en horizontal. Hasta ${MAX_MIN} minutos.</small></span></label>
  ${campos()}<div class="actions"><button class="btn lg block" type="submit"><span>Subir vídeo</span></button></div>
  <p class="hint center">Lo verán todos los socios en su inicio y les saldrá en la campana.</p></form>`;
export const editarModal = (id) => { const p = pildora(id); return p ? `<form class="hoja pil-f" data-form="pildora" data-id="${p.id}" novalidate><h2>Editar el vídeo</h2>${campos(p)}<div class="actions"><button class="btn lg block" type="submit"><span>Guardar</span></button></div></form>` : ''; };

export function ordenarModal() {
  const l = nube.pildoras.filter((p) => !espera(p)), van = nube.pildoras.filter(espera).sort((a, b) => a.sale.localeCompare(b.sale));
  const deEspera = van.map((p) => `<li><span class="mini">${p.portada ? `<img src="${esc(p.portada)}" alt="">` : ''}</span><span class="tx"><b>${esc(p.titulo)}</b><small>${cuando(p)}</small></span>
      <span class="bt"><button type="button" class="txt" data-act="pil-editar" data-id="${p.id}">Editar</button><button type="button" class="txt" data-act="pil-borrar" data-id="${p.id}">Borrar</button></span></li>`).join('');
  return `<div class="pil-o" data-pil-o><h2>Tus vídeos</h2><p class="hint">${van.length ? 'Los programados salen solos ese día y se ponen los primeros.' : 'Así los ven los socios, de arriba abajo. El primero es el que sale primero en el inicio.'}</p>
    ${l.length || van.length ? `<ul>${deEspera}${l.map((p, i) => `<li><span class="mini">${p.portada ? `<img src="${esc(p.portada)}" alt="">` : ''}</span><span class="tx"><b>${esc(p.titulo)}</b><small>${p.estado === 'lista' ? `${i ? '' : 'Sale el primero · '}${tiempo(p.duracion || 0)}` : p.estado === 'error' ? 'No se ha podido preparar' : 'Preparándolo'}</small></span>
      <span class="bt">${i ? `<button type="button" class="sube1" data-act="pil-primero" data-id="${p.id}">Poner el primero</button>` : ''}
      <button type="button" data-act="pil-mover" data-id="${p.id}" data-d="-1" aria-label="Subir un puesto" ${i ? '' : 'disabled'}>${icon('arrow', 16)}</button><button type="button" class="baja" data-act="pil-mover" data-id="${p.id}" data-d="1" aria-label="Bajar un puesto" ${i < l.length - 1 ? '' : 'disabled'}>${icon('arrow', 16)}</button>
      <button type="button" class="txt" data-act="pil-editar" data-id="${p.id}">Editar</button><button type="button" class="txt" data-act="pil-borrar" data-id="${p.id}">Borrar</button></span></li>`).join('')}</ul>` : '<p>Aún no hay ninguno.</p>'}</div>`;
}
export const borrarModal = (id) => { const p = pildora(id); return p ? `<div class="hoja"><h2>¿Borrar este vídeo?</h2><p>«${esc(p.titulo)}» ${espera(p) ? 'ya no saldrá' : 'deja de verse para todos'}. No se puede recuperar.</p><div class="actions"><button type="button" class="btn line" data-act="close-modal"><span>Dejarlo</span></button><button type="button" class="btn dark" data-act="pil-borrar-si" data-id="${p.id}"><span>Borrar vídeo</span></button></div></div>` : ''; };

/** Qué le pasa al archivo elegido, si le pasa algo. Lo que el navegador no sepa leer se deja subir: el servidor lo prepara. */
export async function revisar(f) {
  if (!f?.size) return 'Elige el vídeo que quieres subir.';
  if (f.type && !f.type.startsWith('video/')) return 'Eso no es un vídeo. Elige otro archivo.';
  if (f.size >= 1024 ** 3) return 'Pesa demasiado. Expórtalo en calidad 1080p y súbelo otra vez.';
  const dura = await new Promise((ok) => {
    const v = document.createElement('video'), fin = (n) => { URL.revokeObjectURL(v.src); ok(n); };
    v.preload = 'metadata'; v.onloadedmetadata = () => fin(v.duration); v.onerror = () => fin(0); setTimeout(() => ok(0), 5000);
    v.src = URL.createObjectURL(f);
  });
  return Number.isFinite(dura) && dura > MAX_MIN * 60 + 5 ? `Dura ${tiempo(dura)}. Para una píldora, como mucho ${MAX_MIN} minutos.` : '';
}
/** Mueve el porcentaje sin repintar la pantalla. */
export const avance = (pct) => { subida.pct = pct; document.querySelectorAll('[data-pct]').forEach((x) => { x.textContent = `${pct}%`; }); };

document.addEventListener('change', (e) => {
  if (e.target.id !== 'pil-a') return;
  const f = e.target.files[0], pon = (q, t) => { const x = document.querySelector(q); if (x) x.textContent = t; };
  pon('[data-pil-n]', f?.name || 'Elige el vídeo');
  pon('[data-pil-f]', `Con el móvil tumbado, en horizontal. Hasta ${MAX_MIN} minutos.`);
  if (!f) return;
  const v = document.createElement('video');
  v.preload = 'metadata'; v.onloadedmetadata = () => { if (v.videoHeight > v.videoWidth && e.target.files[0] === f) pon('[data-pil-f]', 'Está en vertical y saldrá con los lados borrosos. Queda mejor en horizontal.'); URL.revokeObjectURL(v.src); };
  v.src = URL.createObjectURL(f);
});
addEventListener('beforeunload', (e) => { if (subida.activa) e.preventDefault(); });
