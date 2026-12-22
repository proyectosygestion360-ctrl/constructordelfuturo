// El contrato en PDF: el que se adjunta en los correos y el que se descarga desde la plataforma.
// Sale siempre del texto guardado en la base de datos, así que es el mismo que se firma.
import PDFDocument from 'pdfkit';
import { fileURLToPath } from 'node:url';

export const de = (f) => fileURLToPath(new URL(`./fonts/${f}`, import.meta.url));
const NOMBRES = { cesion: 'Contrato para pasar una obra', subcontrata: 'Contrato para hacer una obra', cliente: 'Contrato de obra' };
export const TINTA = '#1D1D1F', TEXTO = '#424245', GRIS = '#6E6E73', LINEA = '#E3E3E8', ORO = '#F3B111', M = 56;
export const cuando = (t) => (t?.toDate ? t.toDate() : new Date(t)).toLocaleString('es-ES', { timeZone: 'Europe/Madrid', dateStyle: 'long', timeStyle: 'short' });
/** La letra incluida cubre el alfabeto latino. Lo que no conoce (emojis, otros alfabetos) se quita para no dejar cuadros vacíos. */
export const limpio = (s) => String(s ?? '').normalize('NFC').replace(/[^\n\x20-\x7E\u00A0-\u00FF\u0131\u0152\u0153\u02C6\u02DA\u02DC\u2013\u2014\u2018-\u201E\u2022\u2026\u2039\u203A\u20AC\u2122]/g, '').replace(/ {2,}/g, ' ');

export const nombrePdf = (c) => `Contrato ${c.firmas?.a && c.firmas?.b ? 'firmado' : 'sin firmar'} - ${limpio(c.titulo).replace(/\s+/g, ' ').replace(/[^\p{L}\p{N} -]/gu, '').trim().slice(0, 60) || 'obra'}.pdf`;

/** @returns {Promise<Buffer>} */
export function pdfContrato(c) {
  const firmado = Boolean(c.firmas?.a && c.firmas?.b);
  const doc = new PDFDocument({
    size: 'A4', bufferPages: true, margins: { top: 64, bottom: 74, left: M, right: M }, lang: 'es-ES', displayTitle: true,
    info: { Title: `${NOMBRES[c.modelo]}: ${limpio(c.titulo)}`, Author: 'El Club del Constructor', Subject: firmado ? 'Contrato firmado por las dos partes' : 'Contrato sin firmar' },
  });
  const trozos = [];
  const listo = new Promise((ok, mal) => { doc.on('data', (d) => trozos.push(d)); doc.on('end', () => ok(Buffer.concat(trozos))); doc.on('error', mal); });
  doc.registerFont('n', de('InterTight-Regular.ttf')).registerFont('b', de('InterTight-Bold.ttf'));
  const W = doc.page.width - M * 2;
  const fondo = () => doc.page.height - doc.page.margins.bottom;
  const cabe = (alto) => { if (doc.y + alto > fondo()) doc.addPage(); };

  // Cabecera
  doc.image(de('emblema.png'), M, 54, { width: 40 });
  doc.font('b').fontSize(8).fillColor(GRIS).text('EL CLUB DEL CONSTRUCTOR', M + 54, 58, { characterSpacing: 1.4 });
  doc.font('b').fontSize(19).fillColor(TINTA).text(NOMBRES[c.modelo], M + 54, 70, { characterSpacing: -0.3 });
  const t = firmado ? 'Firmado por los dos' : 'Sin firmar todavía';
  doc.font('b').fontSize(9);
  const ancho = doc.widthOfString(t) + 24;
  doc.roundedRect(M + W - ancho, 61, ancho, 24, 12).fill(firmado ? '#0B0C0E' : '#FFF3D1');
  doc.fillColor(firmado ? '#FFFFFF' : '#6B4600').text(t, M + W - ancho, 67.5, { width: ancho, align: 'center' });
  doc.moveTo(M, 114).lineTo(M + W, 114).lineWidth(0.8).stroke(LINEA);
  doc.y = 134;

  // Apartados numerados
  c.texto.forEach((s, i) => {
    doc.font('n').fontSize(10.5);
    const primero = doc.heightOfString(limpio(s.parrafos[0]), { width: W - 30, lineGap: 3 });
    cabe(Math.min(28 + primero, 150)); // el título nunca se queda solo al pie de una página
    const y = doc.y;
    doc.circle(M + 9, y + 7, 9).fill('#FFF3D1');
    doc.font('b').fontSize(9).fillColor('#6B4600').text(String(i + 1), M, y + 1.8, { width: 18, align: 'center' });
    doc.font('b').fontSize(12).fillColor(TINTA).text(limpio(s.titulo), M + 30, y, { width: W - 30 });
    doc.moveDown(0.3);
    s.parrafos.forEach((p) => { doc.font('n').fontSize(10.5).fillColor(TEXTO).text(limpio(p), M + 30, doc.y, { width: W - 30, lineGap: 3 }); doc.moveDown(0.45); });
    doc.moveDown(0.7);
  });

  // Firmas, siempre juntas en la misma página
  const partes = [c.a, c.b].map((p, i) => ({ p, f: c.firmas?.[i ? 'b' : 'a'] }));
  const col = (W - 16) / 2;
  const nombre = ({ p, f }) => limpio(f?.nombre || p.firmante || p.nombre);
  const empresa = ({ p }) => (p.firmante && p.firmante !== p.nombre ? `Por ${limpio(p.nombre)}` : '');
  const caja = 72 + Math.max(...partes.map((x) => doc.font('b').fontSize(12).heightOfString(nombre(x), { width: col - 32 })
    + (empresa(x) ? doc.font('n').fontSize(9).heightOfString(empresa(x), { width: col - 32 }) : 0)));
  cabe(caja + 60);
  const y0 = doc.y + 4;
  partes.forEach((x, i) => {
    const X = M + i * (col + 16);
    doc.roundedRect(X, y0, col, caja, 14).lineWidth(1).fillAndStroke(x.f ? '#F5F5F7' : '#FFFFFF', x.f ? '#F5F5F7' : LINEA);
    doc.roundedRect(X + 16, y0 + 16, 22, 3, 1.5).fill(x.f ? ORO : LINEA);
    doc.font('b').fontSize(12).fillColor(TINTA).text(nombre(x), X + 16, y0 + 28, { width: col - 32 });
    doc.font('n').fontSize(9).fillColor(GRIS);
    if (empresa(x)) doc.text(empresa(x), { width: col - 32 });
    if (x.f) doc.text(`NIF ${limpio(x.f.nif)}`, { width: col - 32 }).text(`Firmado el ${cuando(x.f.en)}`, { width: col - 32 });
    else doc.text('Falta su firma', { width: col - 32 });
  });
  doc.y = y0 + caja + 14;
  if (firmado) {
    doc.font('n').fontSize(8).fillColor(GRIS).text(`Firmado por internet en elclubdelconstructor.org. Huella del texto, para comprobar que nadie lo ha cambiado: ${c.huella}`, M, doc.y, { width: W, lineGap: 2 });
  }

  // Pie en todas las páginas
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0; // si no, escribir en el pie abriría otra página
    const y = doc.page.height - 44;
    doc.font('n').fontSize(8).fillColor(GRIS).text(firmado ? 'El Club del Constructor' : 'El Club del Constructor. Este contrato aún no vale: faltan firmas.', M, y, { width: W, lineBreak: false });
    doc.text(`Página ${i + 1} de ${count}`, M, y, { width: W, align: 'right', lineBreak: false });
  }
  doc.end();
  return listo;
}
