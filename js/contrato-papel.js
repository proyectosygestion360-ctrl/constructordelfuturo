// El contrato tal como se lee, y los datos de quien firma.
// Lo usan la plataforma (los socios) y la página del cliente (/contrato/).
import { icon, esc } from './ui.js';

export const PASOS = ['Contrato', 'Firmas', 'En obra', 'Terminada'];
/** En qué paso va la obra. 4 = todo hecho. */
export const paso = (estado) => ({ propuesto: 1, cambios: 1, aceptado: 1, firmado: 2, terminado: 4 }[estado] ?? 0);
export const camino = (estado) => {
  const n = paso(estado);
  return `<ol class="ct-pasos" aria-label="Cómo va la obra">${PASOS.map((t, i) => `<li class="${i < n ? 'hecho' : i === n ? 'ya' : ''}" ${i === n ? 'aria-current="step"' : ''}><i>${i < n ? icon('check', 14) : i + 1}</i><span>${t}</span></li>`).join('')}</ol>`;
};

export const euros = (n) => `${new Intl.NumberFormat('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' }).format(n)} €`;
export const cuando = (iso) => new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const NOMBRES = { cesion: 'Contrato para pasar una obra', subcontrata: 'Contrato para hacer una obra', cliente: 'Contrato de obra' };

export function papel(c) {
  const firma = (k, p) => (c.firmas?.[k]
    ? `<div class="ct-firma hecho"><i>${icon('check', 16)}</i><b>${esc(c.firmas[k].nombre)}</b><span>NIF ${esc(c.firmas[k].nif)}</span><small>Firmado el ${cuando(c.firmas[k].en)}</small></div>`
    : `<div class="ct-firma"><b>${esc(p.nombre)}</b><small>Falta su firma</small></div>`);
  return `<article class="ct-papel" id="ct-papel">
    <header><img src="/img/emblema-128.png" alt="" width="40" height="40"><div><small>El Club del Constructor</small><h2>${NOMBRES[c.modelo]}</h2></div></header>
    ${c.texto.map((s, i) => `<section><h3><i>${i + 1}</i>${esc(s.titulo)}</h3>${s.parrafos.map((p) => `<p>${esc(p)}</p>`).join('')}</section>`).join('')}
    <div class="ct-firmas">${firma('a', c.a)}${firma('b', c.b)}</div>
    ${c.firmas?.a && c.firmas?.b ? `<p class="ct-huella">Huella del texto: ${esc(c.huella)}</p>` : ''}
  </article>`;
}

/** Datos que la ley pide de quien firma. */
export const camposPersona = (id, f = {}, particular = false) => `
  <div class="f"><label for="${id('nombre')}">${particular ? 'Tu nombre y apellidos' : 'Nombre de la empresa, o el tuyo si eres autónomo'}</label><input id="${id('nombre')}" name="nombre" type="text" maxlength="120" autocomplete="${particular ? 'name' : 'organization'}" value="${esc(f.nombre || '')}" required></div>
  <div class="f"><label for="${id('nif')}">${particular ? 'DNI o NIE' : 'NIF'}</label><input id="${id('nif')}" name="nif" type="text" maxlength="14" autocomplete="off" spellcheck="false" placeholder="${particular ? '12345678Z' : 'B12345674'}" value="${esc(f.nif || '')}" required></div>
  <div class="f"><label for="${id('dom')}">Dirección completa</label><input id="${id('dom')}" name="domicilio" type="text" maxlength="200" autocomplete="street-address" placeholder="Calle Mayor 1, 07001 Palma" value="${esc(f.domicilio || '')}" required></div>
  ${particular ? '' : `<div class="f"><label for="${id('fir')}">Quién firma: nombre y apellidos</label><input id="${id('fir')}" name="firmante" type="text" maxlength="80" autocomplete="name" value="${esc(f.firmante || '')}" required></div>`}`;

export const leerPersona = (d) => {
  const t = (k) => String(d.get(k) || '').trim();
  return { nombre: t('nombre'), nif: t('nif'), domicilio: t('domicilio'), firmante: t('firmante') || t('nombre') };
};
export const casilla = (id, name, texto) => `<label class="check" for="${id}"><input id="${id}" name="${name}" type="checkbox"><i>${icon('check', 14)}</i><span>${texto}</span></label>`;

/** Guarda en el ordenador o el móvil el PDF que devuelve el servidor. */
export function guardarPdf({ nombre, pdf }) {
  const datos = Uint8Array.from(atob(pdf), (x) => x.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([datos], { type: 'application/pdf' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
