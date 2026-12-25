// El modelo de contrato del club, escrito para que se entienda. Sin base de datos: recibe datos y devuelve texto.
//
// Hay tres casos:
//   cesion       un socio pasa la obra a otro y cobra una comisión
//   subcontrata  un socio encarga la obra a otro; el cliente sigue siendo suyo
//   cliente      una empresa del club hace la obra a un cliente particular
import { createHash } from 'node:crypto';

/** Quien cobra lo que se lleva el club. Es el titular de la web (js/legal.js). */
const CLUB = 'PROYECTOS Y GESTIÓN 360, S.L.';
export const euros = (n) => `${new Intl.NumberFormat('es-ES', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' }).format(n)} €`;
const fecha = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const quien = (p, papel) => `${papel}: ${p.nombre}, con NIF ${p.nif || '(por completar)'} y domicilio en ${p.domicilio || '(por completar)'}${p.email ? `. Correo: ${p.email}` : ''}${p.firmante && p.firmante !== p.nombre ? `. Firma ${p.firmante}` : ''}.`;

/** Reparte el total entre los pagos sin perder céntimos: el último se lleva el pico. */
export function repartir(importe, pagos) {
  let queda = Math.round(importe * 100);
  return pagos.map((p, i) => {
    const c = i === pagos.length - 1 ? queda : Math.round(importe * p.pct);
    queda -= c;
    return { ...p, importe: c / 100 };
  });
}

/** Devuelve [{ titulo, parrafos }]. Es lo que se ve en pantalla, se firma y se manda por correo. */
export function textoContrato({ modelo, a, b, terminos: t, antes14 }) {
  const pagos = repartir(t.importe || 0, t.pagos || []).map((p) => `${p.concepto}: ${euros(p.importe)} (${p.pct} %).`);
  const cambios = ['Cambios', ['Si durante la obra hay que cambiar algo (materiales, medidas, precio o fechas), se pone por escrito y lo aceptan las dos partes antes de hacerlo. Lo que no esté por escrito no se puede cobrar aparte.']];
  const club = ['El papel del club', [`El Club del Constructor pone este modelo y guarda una copia, pero no hace la obra ni es parte del contrato.${t.club ? ' Solo cobra lo que se dice arriba por haber puesto en contacto a las dos partes.' : ''} Si hay un problema, las dos partes se comprometen a hablarlo primero y pueden pedir al club que ayude a buscar una solución. Esto no quita a nadie el derecho de ir a los tribunales.`]];
  // Lo que se lleva el club por poner en contacto, aparte de la comisión del socio. Lo fija Alex.
  const parte = t.club && modelo !== 'cliente' ? [['Lo que se lleva el club', [
    `Por haber puesto en contacto a las dos partes, ${b.nombre} paga al Club del Constructor (${CLUB}) el ${String(t.club).replace('.', ',')} % ${modelo === 'cesion' ? 'de lo que cobre al cliente por esta obra' : 'del precio de esta obra'}, sin contar el IVA: unos ${euros(Math.round(t.importe * t.club) / 100)}.${modelo === 'cesion' ? ` Es aparte de la comisión de ${a.nombre}.` : ''}`,
    'Se paga con factura y con el IVA que toque, en los 10 días siguientes a cobrar la obra. Si la obra no se hace, no se paga nada.']]] : [];
  const firma = ['Firma', ['Las dos partes firman este contrato por internet. Queda guardado quién firma, el día, la hora y una huella del texto que demuestra que nadie lo ha cambiado después.']];
  const extra = t.extra ? [['Lo que habéis añadido', t.extra.split(/\n+/).map((x) => x.trim()).filter(Boolean)]] : [];
  const obra = ['La obra', [t.objeto, `Dónde: ${t.lugar}.`]];
  const trabajo = ['Trabajadores y seguridad', [
    'Cada empresa responde de su gente: contratos, Seguridad Social, formación y prevención de riesgos. Las dos deben estar al corriente de pago con Hacienda y con la Seguridad Social, y enseñar los certificados si la otra los pide.',
    'Quien hace la obra tiene en vigor su seguro de responsabilidad civil y, cuando la ley lo pida, está inscrito en el Registro de Empresas Acreditadas (REA).']];
  let s;

  if (modelo === 'cesion') s = [
    ['Quién firma', [quien(a, 'Quien pasa la obra'), quien(b, 'Quien la hace')]],
    obra,
    ['Qué se acuerda', [
      `${a.nombre} pasa este trabajo a ${b.nombre}, que se queda con el cliente y hace la obra por su cuenta y bajo su responsabilidad. ${b.nombre} acuerda con el cliente su propio presupuesto y su contrato.`,
      `${a.nombre} no responde de la obra, y ${b.nombre} no trabaja para ${a.nombre}.`]],
    ['La comisión', !t.comision ? [`${a.nombre} no cobra nada por pasar esta obra.`] : [
      `${b.nombre} paga a ${a.nombre} el ${String(t.comision).replace('.', ',')} % de lo que cobre al cliente por esta obra, sin contar el IVA. El valor aproximado de la obra es de ${euros(t.importe)}, así que la comisión rondaría los ${euros(Math.round(t.importe * t.comision) / 100)}.`,
      `Se paga ${{ cobro: 'según va cobrando al cliente, en los 10 días siguientes a cada cobro', final: 'cuando el cliente pague el total de la obra, en los 10 días siguientes', inicio: 'en los 10 días siguientes a que el cliente firme el presupuesto' }[t.cuando]}. Se paga con factura y con el IVA que toque.`,
      'Si el cliente no contrata la obra, no hay comisión.']],
    ...parte,
    ['Los datos del cliente', [`${a.nombre} ha avisado al cliente de que pasa su teléfono y su correo a ${b.nombre}. ${b.nombre} los usa solo para esta obra.`]],
    ['Fechas', [`La obra empieza, como fecha prevista, el ${fecha(t.inicio)}. ${b.nombre} se compromete a llamar al cliente en los 3 días siguientes a firmar este contrato.`]],
    trabajo, cambios, ...extra, club, firma,
  ];
  else if (modelo === 'subcontrata') s = [
    ['Quién firma', [quien(a, 'Quien encarga la obra'), quien(b, 'Quien la hace')]],
    obra,
    ['Qué se acuerda', [
      `${a.nombre} encarga a ${b.nombre} esta obra. El cliente sigue siendo de ${a.nombre}, y ${b.nombre} trata con él solo para lo que haga falta en la obra.`,
      t.materiales === 'incluidos' ? 'El precio incluye los materiales.' : 'El precio es solo por el trabajo. Los materiales los pone quien encarga la obra.']],
    ['Precio y pagos', [`El precio cerrado es de ${euros(t.importe)}, sin IVA. La factura se hace con el IVA que marque la ley para esta obra.`, ...pagos, 'Cada pago se hace en los 30 días siguientes a la factura.']],
    ...parte,
    ['Fechas', [`Empieza el ${fecha(t.inicio)}. Duración: ${t.plazo}. Si hay un retraso, quien lo sepa primero avisa a la otra parte ese mismo día y dice la fecha nueva.`]],
    ['Si algo queda mal', [`${b.nombre} arregla lo que esté mal hecho sin cobrar, durante ${t.garantia} meses desde que se entrega la obra. Si la ley da más tiempo, manda la ley.`]],
    trabajo, cambios,
    ['Romper el contrato', ['Si una parte no cumple y no lo arregla en los 15 días siguientes a que se lo pidan por escrito, la otra puede romper el contrato. Se paga lo que esté bien hecho hasta ese día y se puede reclamar el daño causado.']],
    ...extra, club, firma,
  ];
  else s = [
    ['Quién firma', [quien(a, 'La empresa'), quien(b, 'El cliente')]],
    obra,
    ['Precio y pagos', [
      `El precio cerrado es de ${euros(t.importe)}, con el IVA incluido. ${t.materiales === 'incluidos' ? 'Incluye los materiales.' : 'No incluye los materiales: los compra el cliente.'}`,
      ...pagos, 'La empresa da factura de cada pago. No se paga nada que no esté aquí o en un cambio aceptado por escrito.']],
    ['Fechas', [`Empieza el ${fecha(t.inicio)}. Duración: ${t.plazo}.`,
      'Si la empresa se retrasa más de 15 días por su culpa, el cliente puede romper el contrato y pagar solo lo que esté hecho y bien. También puede reclamar el daño que le cause el retraso.']],
    ['Garantía', [
      `La empresa arregla sin cobrar lo que esté mal hecho durante ${t.garantia} meses desde que entrega la obra. Si la ley da más tiempo, manda la ley: en obra nueva y en reformas grandes son 1 año para los acabados, 3 para que la casa se pueda usar bien y 10 para la estructura (Ley 38/1999).`]],
    ['Permisos y seguro', ['La empresa dice al cliente qué permisos hacen falta antes de empezar. Los paga el cliente, salvo que se haya puesto otra cosa. La empresa tiene en vigor su seguro de responsabilidad civil y responde de su gente y de su seguridad.']],
    ['Tienes 14 días para echarte atrás', [
      'Como este contrato se firma a distancia, el cliente puede echarse atrás sin dar explicaciones en los 14 días naturales siguientes a la última firma. Basta con escribir a la empresa por correo o por carta: «Me echo atrás del contrato de esta obra», con su nombre y la fecha. La empresa le devuelve lo pagado en 14 días como mucho.',
      antes14 ? 'El cliente ha pedido que la obra empiece antes de que pasen esos 14 días. Si luego se echa atrás, paga solo la parte hecha hasta entonces. Cuando la obra esté terminada del todo, ya no podrá echarse atrás.'
        : 'La obra no empieza hasta que pasen esos 14 días.',
      'No hay este derecho en las reparaciones urgentes que el propio cliente haya pedido.']],
    cambios,
    ['Reclamaciones y datos', [
      'El cliente puede reclamar a la empresa en su domicilio o en su correo, y pedir la hoja oficial de reclamaciones. Si hay juicio, es en los juzgados del domicilio del cliente.',
      'La empresa usa los datos del cliente para hacer la obra, facturar y cumplir la ley. El cliente puede pedir verlos, corregirlos o borrarlos escribiendo a la empresa.']],
    ...extra, club, firma,
  ];
  return s.map(([titulo, parrafos]) => ({ titulo, parrafos }));
}

/** Huella del texto: si cambia una sola letra, sale otra distinta. */
export const huella = (texto) => createHash('sha256').update(JSON.stringify(texto.map((x) => [x.titulo, x.parrafos]))).digest('hex');

/** NIF, NIE o CIF español, con su letra o número de control. Devuelve el número limpio, o '' si no vale. */
export function nif(v) {
  const s = String(v ?? '').toUpperCase().replace(/[\s.\-]/g, '');
  const m = s.match(/^([XYZ]?)(\d{7,8})([A-Z])$/);
  if (m) {
    if (m[1] ? m[2].length !== 7 : m[2].length !== 8) return '';
    const n = Number(({ X: '0', Y: '1', Z: '2' }[m[1]] || '') + m[2]);
    return 'TRWAGMYFPDXBNJZSQVHLCKE'[n % 23] === m[3] ? s : '';
  }
  const c = s.match(/^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/);
  if (!c) return '';
  const suma = [...c[2]].reduce((t, d, i) => { const x = Number(d) * (i % 2 ? 1 : 2); return t + (x > 9 ? x - 9 : x); }, 0);
  const k = (10 - (suma % 10)) % 10;
  const letra = 'JABCDEFGHI'[k];
  const vale = /[PQRSNW]/.test(c[1]) ? c[3] === letra : /[ABEH]/.test(c[1]) ? c[3] === String(k) : c[3] === String(k) || c[3] === letra;
  return vale ? s : '';
}
