// Medir los anuncios. Hoy no carga nada: sin identificadores no hay píxel, ni cookies, ni aviso.
// Para encenderlo: poner aquí los identificadores (son públicos), y antes actualizar la política de
// cookies en js/legal.js. Aun así, no se carga nada hasta que la persona pulsa «Aceptar».
import { contarUna } from './contador.js';

export const IDS = {
  meta: '',            // píxel de Meta (Instagram y Facebook), solo números
  google: '',          // etiqueta de Google Ads, AW-…
  googleSolicitud: '', // conversión «ha pedido presupuesto», AW-…/…
};
const CLAVE = 'club-medicion';
const hay = () => !!(IDS.meta || IDS.google);
let encendida = false;

const cargar = (src) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
function encender() {
  if (encendida || !hay()) return;
  encendida = true;
  if (IDS.meta) {
    const f = window.fbq = function (...a) { f.callMethod ? f.callMethod(...a) : f.queue.push(a); };
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    cargar('https://connect.facebook.net/es_ES/fbevents.js');
    f('init', IDS.meta); f('track', 'PageView');
  }
  if (IDS.google) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    cargar(`https://www.googletagmanager.com/gtag/js?id=${IDS.google}`);
    window.gtag('js', new Date()); window.gtag('config', IDS.google);
  }
}

/** Enciende la medición si ya dijo que sí; si no ha contestado, pregunta. */
export function iniciar() {
  if (!hay()) return;
  let r = null;
  try { r = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento: se pregunta cada vez */ }
  if (r === 'si') return encender();
  if (r === 'no') return;
  const d = document.createElement('div');
  d.className = 'permiso'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
  d.innerHTML = '<p>¿Nos dejas usar cookies para saber qué anuncios funcionan? <a href="/#cookies">Más información</a></p><div><button type="button" data-r="no">No, gracias</button><button type="button" data-r="si">Aceptar</button></div>';
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-r]'); if (!b) return;
    try { localStorage.setItem(CLAVE, b.dataset.r); } catch { /* nada */ }
    d.remove(); if (b.dataset.r === 'si') encender();
  });
  document.body.append(d);
}

/** Alguien ha enviado su obra: es lo que cuenta un anuncio como «cliente conseguido». */
export function solicitudEnviada() {
  contarUna('obra', 'enviada');
  if (!encendida) return;
  window.fbq?.('track', 'Lead');
  if (IDS.googleSolicitud) window.gtag?.('event', 'conversion', { send_to: IDS.googleSolicitud });
}
