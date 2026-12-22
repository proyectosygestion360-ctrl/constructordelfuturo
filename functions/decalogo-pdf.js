// El decálogo firmado, en una página: se adjunta en el correo de bienvenida y se descarga desde «Mis datos».
import PDFDocument from 'pdfkit';
import { DECALOGO, DECALOGO_VERSION } from './club.js';
import { de, limpio, cuando } from './contrato-pdf.js';

const TINTA = '#1D1D1F', TEXTO = '#55555A', GRIS = '#6E6E73', LINEA = '#E3E3E8', ORO = '#F3B111', M = 56;
export const PDF_DECALOGO = 'Decalogo del Constructor.pdf';

/** @returns {Promise<Buffer>} `firma`: nombre de la persona; `empresa`: por quién firma; `en`: cuándo. */
export function pdfDecalogo({ empresa, firma, en }) {
  const doc = new PDFDocument({
    size: 'A4', margins: { top: 0, bottom: 0, left: M, right: M }, lang: 'es-ES', displayTitle: true,
    info: { Title: 'Decálogo del Constructor', Author: 'El Club del Constructor', Subject: `Firmado por ${limpio(firma)}` },
  });
  const trozos = [];
  const listo = new Promise((ok, mal) => { doc.on('data', (d) => trozos.push(d)); doc.on('end', () => ok(Buffer.concat(trozos))); doc.on('error', mal); });
  doc.registerFont('n', de('InterTight-Regular.ttf')).registerFont('b', de('InterTight-Bold.ttf'));
  const W = doc.page.width - M * 2;

  doc.rect(0, 0, doc.page.width, 158).fill('#0B0C0E');
  doc.image(de('emblema.png'), M, 40, { width: 34 });
  doc.font('b').fontSize(8).fillColor(ORO).text('EL CLUB DEL CONSTRUCTOR', M + 46, 53, { characterSpacing: 1.6 });
  doc.font('b').fontSize(28).fillColor('#FFFFFF').text('Decálogo del Constructor', M, 90, { characterSpacing: -0.6 });
  doc.font('n').fontSize(10.5).fillColor('#A9A9AE').text('Las 10 normas que firma cada empresa del club.', M, 125);

  let y = 184;
  DECALOGO.forEach(([t, x], i) => {
    doc.font('b').fontSize(13).fillColor(ORO).text(String(i + 1), M, y - 1, { width: 26 });
    doc.font('b').fontSize(10.8).fillColor(TINTA).text(t, M + 32, y, { width: W - 32 });
    doc.font('n').fontSize(9.3).fillColor(TEXTO).text(x, M + 32, doc.y + 2, { width: W - 32, lineGap: 1.8 });
    y = doc.y + 9;
    if (i < DECALOGO.length - 1) doc.moveTo(M + 32, y - 3.5).lineTo(M + W, y - 3.5).lineWidth(0.6).stroke(LINEA);
    y += 4;
  });

  const alto = 82, y0 = doc.page.height - alto - 62;
  doc.roundedRect(M, y0, W, alto, 18).fill('#F5F5F7');
  doc.roundedRect(M + 22, y0 + 20, 24, 3, 1.5).fill(ORO);
  doc.font('b').fontSize(14).fillColor(TINTA).text(limpio(firma), M + 22, y0 + 32, { width: W - 44, height: 18, ellipsis: true });
  const por = limpio(empresa) && limpio(empresa) !== limpio(firma) ? `Por ${limpio(empresa).replace(/\.$/, '')}. ` : '';
  doc.font('n').fontSize(9.5).fillColor(GRIS).text(`${por}Firmado por internet el ${cuando(en)}.`, M + 22, y0 + 53, { width: W - 44, height: 13, ellipsis: true });
  doc.font('n').fontSize(8).fillColor(GRIS).text(`elclubdelconstructor.org · Versión ${DECALOGO_VERSION}`, M, doc.page.height - 40, { width: W, lineBreak: false });
  doc.end();
  return listo;
}
