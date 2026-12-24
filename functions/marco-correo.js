// Diseño único de los correos del club. Sin dependencias: lo usan las funciones y el script de administración.
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const F = "'Inter Tight',-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',Helvetica,Arial,sans-serif";

const firma = (web) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 0"><tr>
<td style="padding-right:14px"><img src="${esc(web)}/img/alex-correo.jpg" width="52" height="52" alt="Alex Castells" style="display:block;border:0;border-radius:50%"></td>
<td><b style="display:block;font:700 16px/1.3 ${F};color:#1D1D1F">Alex Castells</b><span style="display:block;font:400 14px/1.4 ${F};color:#6E6E73">Fundador de El Club del Constructor</span></td></tr></table>`;

/**
 * Tarjeta con cabecera oscura (emblema y titular) y cuerpo blanco con el botón del club.
 * `titulo` admite <b> para resaltar la palabra clave; `nota` es la letra pequeña bajo el botón.
 * `deAlex` lo firma él, con su foto.
 * `lista` son puntos numerados ([[titular, texto]]), debajo del botón.
 */
export function marco({ web, titulo, parrafos = [], boton, lista, nota, pie, deAlex }) {
  const sitio = web.replace(/^https?:\/\//, '');
  const ps = parrafos.map((p) => `<p style="margin:0 0 16px;font:400 16px/1.62 ${F};color:#424245">${p}</p>`).join('');
  const cta = boton
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:10px 0 2px"><tr><td style="border-radius:999px;background:#111215;background-image:linear-gradient(180deg,#2A2B30,#0B0C0E);box-shadow:0 10px 24px rgba(11,12,14,.22)">
<a href="${esc(boton.url)}" style="display:inline-block;padding:16px 28px;border-radius:999px;font:600 15px/1 ${F};letter-spacing:-.01em;color:#FFFFFF;text-decoration:none">${esc(boton.texto)}<span style="display:inline-block;width:7px;height:7px;margin-left:12px;border-radius:50%;background:#F3B111;vertical-align:middle"></span></a>
</td></tr></table>`
    : '';
  const pts = lista
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:30px 0 0">${lista.map(([t, x], i) => `<tr><td width="40" valign="top" style="padding:16px 0;border-top:1px solid #EDEDF0;font:700 15px/1.4 ${F};color:#8A5800">${i + 1}</td>
<td valign="top" style="padding:16px 0;border-top:1px solid #EDEDF0"><b style="display:block;font:700 15px/1.4 ${F};color:#1D1D1F">${esc(t)}</b><span style="display:block;margin-top:4px;font:400 14px/1.55 ${F};color:#6E6E73">${esc(x)}</span></td></tr>`).join('')}</table>`
    : '';
  const peq = nota ? `<p style="margin:26px 0 0;padding-top:18px;border-top:1px solid #EDEDF0;font:400 13px/1.6 ${F};color:#86868B">${nota}</p>` : '';
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only">
<style>@font-face{font-family:'Inter Tight';font-weight:100 900;font-display:swap;src:url(${esc(web)}/fonts/inter-tight-latin-wght.woff2) format('woff2')}b{font-weight:700}</style></head>
<body style="margin:0;padding:36px 12px;background:#F5F5F7">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">
<tr><td style="padding:38px 38px 36px;border-radius:28px 28px 0 0;background:#0B0C0E;background-image:radial-gradient(120% 150% at 88% 0%,#3A311A 0%,#15161A 46%,#0B0C0E 100%)">
<img src="${esc(web)}/img/emblema-128.png" width="42" height="42" alt="" style="display:block;border:0">
<p style="margin:22px 0 12px;font:600 11px/1 ${F};letter-spacing:.24em;text-transform:uppercase;color:#F3B111">El Club del Constructor</p>
<h1 style="margin:0;font:400 31px/1.12 ${F};letter-spacing:-.025em;color:#FFFFFF">${titulo}</h1>
</td></tr>
<tr><td style="padding:34px 38px 38px;border-radius:0 0 28px 28px;background:#FFFFFF;box-shadow:0 24px 60px rgba(11,12,14,.08)">
${ps}${cta}${deAlex ? firma(web) : ''}${pts}${peq}
</td></tr>
<tr><td align="center" style="padding:24px 16px 0;font:400 12px/1.7 ${F};color:#86868B">
${pie || 'Recibes este correo porque tienes relación con El Club del Constructor.'}<br>
Juntos somos más fuertes · <a href="${esc(web)}" style="color:#1D1D1F;text-decoration:none">${esc(sitio)}</a> · <a href="${esc(web)}/#privacidad" style="color:#1D1D1F;text-decoration:none">Privacidad</a>
</td></tr></table></td></tr></table></body></html>`;
}
