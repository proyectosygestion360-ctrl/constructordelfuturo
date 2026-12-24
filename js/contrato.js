// Mis obras y sus contratos, dentro de la plataforma.
// La obra va en cuatro pasos: contrato, firmas, en obra y terminada. El contrato lo escribe y lo guarda el servidor.
import { state, me, job, company, modo } from './store.js';
import { nube } from './nube.js';
import { icon, esc, avatar, ago } from './ui.js';
import { linkBtn } from './views.js';
import { enClub } from './tablero.js';
import { papel, camino, camposPersona, casilla, euros, cuando } from './contrato-papel.js';

export const contrato = (id) => state.contratos.find((c) => c.id === id);
const soy = (c, u = me()) => (c.a.uid === u?.id ? 'a' : c.b.uid === u?.id ? 'b' : '');
/** ¿Me toca hacer algo con este contrato? */
export const meToca = (c) => ({ a: ['cambios', 'aceptado'], b: ['propuesto'] }[soy(c)] || []).includes(c.estado);
const cidTrabajo = (id) => `t_${id}`;
const cidCliente = (id) => `c_${id}_${state.me}`;

/** Lo que se está rellenando: los pagos se añaden y se quitan, así que se guardan aparte. */
export const borrador = { id: '', editar: false, pagos: [] };
export const REPARTOS = [
  ['Al terminar', [['Al terminar la obra', 100]]],
  ['En dos pagos', [['Al empezar', 50], ['Al terminar la obra', 50]]],
  ['En tres pagos', [['Al empezar', 30], ['A mitad de obra', 40], ['Al terminar la obra', 30]]],
];
export const reparto = (i) => { borrador.pagos = REPARTOS[i][1].map(([concepto, pct]) => ({ concepto, pct })); };

/** «12.500,50» o «12500.5» → número. */
export function dinero(v) {
  let s = String(v ?? '').replace(/[\s€]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return Number(s) || 0;
}

/** Todas las obras en las que estoy: las que me pasan, las que paso y las de clientes. */
export function misObras() {
  const u = me();
  if (!u) return [];
  const l = [];
  state.jobs.filter((j) => j.assignedTo && j.status !== 'abierto' && [j.by, j.assignedTo].includes(u.id)).forEach((j) => {
    const mia = j.by === u.id;
    const c = contrato(cidTrabajo(j.id));
    if (!c && j.kind === 'personal') return;
    l.push({ cid: cidTrabajo(j.id), titulo: j.title, lugar: j.zona, con: company(mia ? j.assignedTo : j.by), que: mia ? 'Se la pasas tú' : 'Te la pasan', c, preparo: mia, date: j.date, cerrada: j.status === 'terminado' });
  });
  state.clientReqs.filter((r) => r.takers.includes(u.id)).forEach((r) => l.push({
    cid: cidCliente(r.id), titulo: r.title, lugar: r.zona, con: { name: r.contact?.name || 'Cliente', hue: 40 }, que: 'Cliente del club', c: contrato(cidCliente(r.id)), preparo: true, date: r.date }));
  // Contratos cuya obra ya no está en las listas (por ejemplo, un cliente antiguo).
  state.contratos.filter((c) => soy(c, u) && c.estado !== 'anulado' && !l.some((o) => o.cid === c.id)).forEach((c) => {
    const otro = soy(c, u) === 'a' ? c.b : c.a;
    l.push({ cid: c.id, titulo: c.titulo, lugar: '', con: company(otro.uid) || { name: otro.nombre, hue: 40 }, que: c.modelo === 'cliente' ? 'Cliente del club' : 'Entre socios', c, date: c.creado });
  });
  return l.sort((a, b) => toca(b) - toca(a) || b.date.localeCompare(a.date));
}
const toca = (o) => Number(o.c ? meToca(o.c) : !!o.preparo && !o.cerrada);
export const porFirmar = () => (modo.real ? misObras().filter(toca).length : 0);

/** Qué pasa ahora, dicho para quien mira. */
function ahora(c, preparo) {
  if (!c) return preparo ? 'Prepara el contrato' : 'Te lo está preparando';
  const k = soy(c);
  const otro = esc(k === 'b' ? c.a.nombre : c.b.nombre);
  return {
    propuesto: k === 'b' ? 'Léelo y firma' : `Lo tiene ${otro} para firmar`,
    cambios: k === 'a' ? 'Te piden un cambio' : `${esc(c.a.nombre)} lo está corrigiendo`,
    aceptado: k === 'a' ? 'Falta tu firma' : `Falta la firma de ${esc(c.a.nombre)}`,
    firmado: 'Firmado. En obra', terminado: 'Terminada', anulado: 'Anulado',
  }[c.estado];
}

/** Botón del contrato para la ficha de un trabajo o la tarjeta de un cliente. */
export function botonContrato(tipo, id, preparo, cls = 'block') {
  const cid = tipo === 'cliente' ? cidCliente(id) : cidTrabajo(id);
  const c = contrato(cid);
  if (!c && !preparo) return '';
  return linkBtn(!c ? 'Preparar el contrato' : meToca(c) ? (c.estado === 'cambios' ? 'Corregir el contrato' : 'Leer y firmar el contrato') : 'Ver el contrato', `#contrato-${cid}`, `${cls} ${c && !meToca(c) ? 'line' : ''}`);
}
export const deCliente = (id) => contrato(cidCliente(id));
export const deTrabajo = (id) => contrato(cidTrabajo(id));

const vacio = (t, p, cta = '') => `<div class="st-vacio"><i>${icon('doc', 24)}</i><div><b>${t}</b><p>${p}</p></div>${cta ? `<div class="row">${cta}</div>` : ''}</div>`;

/* ---------- Mis obras ---------- */
export function obras() {
  if (enClub()) return obrasClub();
  const l = misObras();
  return `<section class="page gestion"><div class="wrap">
    <header class="page-h"><div><h1>Mis obras</h1><p class="sub">Las que te pasan, las que pasas y las de tus clientes. Aquí haces el contrato, lo firmáis y llevas los pagos.</p></div></header>
    ${l.length ? `<div class="ct-obras">${l.map((o) => `<a class="ct-obra ${toca(o) ? 'toca' : ''}" href="#contrato-${o.cid}">
        <span class="ct-quien">${avatar(o.con, 'sm')}<span><b>${esc(o.con?.name || 'Socio')}</b><small>${o.que}</small></span></span>
        <h2>${esc(o.titulo)}</h2>
        ${camino(o.c?.estado)}
        <span class="ct-ahora"><b>${ahora(o.c, o.preparo)}</b><i>${icon('arrow', 16)}</i></span></a>`).join('')}</div>`
      : vacio('Todavía no tienes obras en marcha', 'Cuando un socio o el club te pase una obra, o tú pases la tuya, la llevas desde aquí de principio a fin.', linkBtn('Ver trabajos', '#trabajos', 'sm'))}
  </div></section>`;
}

/** El equipo ve todos los contratos, sin poder tocarlos. */
function obrasClub() {
  const l = state.contratos;
  const enObra = l.filter((c) => c.estado === 'firmado').length;
  return `<section class="page gestion"><div class="wrap">
    <header class="page-h"><div><h1>Obras</h1><p class="sub">Los contratos que se hacen dentro del club. ${enObra ? `Ahora mismo ${enObra === 1 ? 'hay 1 obra' : `hay ${enObra} obras`} en marcha.` : 'Los ves todos, pero solo los firman ellos.'}</p></div></header>
    ${l.length ? `<div class="ct-obras">${l.map((c) => `<a class="ct-obra" href="#contrato-${c.id}">
        <span class="ct-quien"><span><b>${esc(c.a.nombre)}</b><small>con ${esc(c.b.nombre)}${c.modelo === 'cliente' ? ' (cliente)' : ''}</small></span></span>
        <h2>${esc(c.titulo)}</h2>${camino(c.estado)}
        ${c.terminos?.club ? `<p class="ct-club">Para el club: <b>unos ${euros(Math.round(c.terminos.importe * c.terminos.club) / 100)}</b> (${String(c.terminos.club).replace('.', ',')} %)</p>` : ''}<span class="ct-ahora"><b>${ahora(c)}</b><i>${icon('arrow', 16)}</i></span></a>`).join('')}</div>`
      : vacio('Aún no hay contratos', 'Cuando una empresa prepare el contrato de una obra, lo verás aquí.')}
  </div></section>`;
}

/* ---------- un contrato ---------- */
export function ver(cid) {
  const c = contrato(cid);
  if (!c && !nube.contratosListos) return `<section class="page"><div class="wrap"><div class="empty neo">${icon('clock', 28)}<h3>Abriendo el contrato…</h3></div></div></section>`;
  const editando = borrador.id === cid && borrador.editar;
  const o = origen(cid, c);
  if (!c || (editando && soy(c) === 'a' && !['firmado', 'terminado', 'anulado'].includes(c.estado))) {
    return o ? preparar(cid, c, o) : `<section class="page"><div class="wrap">${vacio('Este contrato no está', 'Puede que aún lo estén preparando. Te llegará un correo cuando esté listo.', linkBtn('Ver mis obras', '#obras', 'sm'))}</div></section>`;
  }
  return `<section class="page ct"><div class="wrap">
    <a class="backlink" href="#obras">${icon('back', 16)}${enClub() ? 'Obras' : 'Mis obras'}</a>
    <header class="page-h"><div><h1>${esc(c.titulo)}</h1><p class="sub">${c.modelo === 'cliente' ? 'Con tu cliente' : 'Entre socios'}: ${esc(c.a.nombre)} y ${esc(c.b.nombre)}.</p></div></header>
    ${camino(c.estado)}
    <div class="ct-grid">${papel(c)}<aside class="ct-lado">${lado(c)}${c.estado === 'anulado' ? '' : enPdf(c)}</aside></div>
  </div></section>`;
}

/** Datos de la obra de la que sale un contrato que todavía no existe (o que se corrige). */
function origen(cid, c) {
  const u = me();
  if (cid.startsWith('t_')) {
    const j = job(cid.slice(2));
    if (!j || j.by !== u.id || !j.assignedTo) return null;
    return { origen: 'trabajo', id: j.id, modelo: j.mode === 'comision' ? 'cesion' : 'subcontrata', otro: company(j.assignedTo), nombre: company(j.assignedTo)?.name, titulo: j.title, objeto: `${j.title}. ${j.desc}`, lugar: j.zona, comision: j.commission, club: j.club };
  }
  const id = cid.slice(2).replace(`_${u.id}`, '');
  const r = state.clientReqs.find((x) => x.id === id && x.takers.includes(u.id));
  if (r) return { origen: 'cliente', id, modelo: 'cliente', nombre: r.contact?.name, titulo: r.title, objeto: r.desc, lugar: r.zona };
  return c ? { origen: 'cliente', id, modelo: 'cliente', nombre: c.b.nombre, titulo: c.titulo, objeto: '', lugar: '' } : null;
}

const elige = (id, name, l, v) => `<select id="${id}" name="${name}">${l.map(([k, t]) => `<option value="${k}" ${String(v) === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`;

export const pagosHtml = (cid, importe = 0) => {
  const suma = borrador.pagos.reduce((n, p) => n + dinero(p.pct), 0);
  return `<div class="chips catbar ct-rep" role="group" aria-label="Formas de pago">${REPARTOS.map(([t, l], i) => `<button type="button" data-act="ct-reparto" data-i="${i}" aria-pressed="${JSON.stringify(l) === JSON.stringify(borrador.pagos.map((p) => [p.concepto, dinero(p.pct)]))}">${t}</button>`).join('')}</div>
    <ul>${borrador.pagos.map((p, i) => `<li>
      <label class="sr" for="ct-pc${i}-${cid}">Cuándo se paga</label><input id="ct-pc${i}-${cid}" type="text" maxlength="80" value="${esc(p.concepto)}" data-ctpago="${i}" data-k="concepto" placeholder="Cuándo se paga">
      <label class="sr" for="ct-pp${i}-${cid}">Tanto por ciento</label><span class="pct"><input id="ct-pp${i}-${cid}" type="text" inputmode="decimal" maxlength="5" value="${esc(p.pct)}" data-ctpago="${i}" data-k="pct"><em>%</em></span>
      <b data-ctimp="${i}">${importe ? euros(Math.round(importe * dinero(p.pct)) / 100) : ''}</b>
      ${borrador.pagos.length > 1 ? `<button type="button" data-act="ct-quitar" data-i="${i}" aria-label="Quitar este pago">${icon('x', 14)}</button>` : '<span></span>'}</li>`).join('')}</ul>
    <div class="ct-suma"><button type="button" class="textlink" data-act="ct-anadir">Añadir otro pago</button><span class="${Math.abs(suma - 100) > 0.001 ? 'mal' : ''}" id="ct-suma">${Math.abs(suma - 100) > 0.001 ? `Suman ${String(suma).replace('.', ',')} %. Tienen que sumar 100.` : 'Suman el 100 %'}</span></div>`;
};

function preparar(cid, c, o) {
  const t = c?.terminos || {};
  if (borrador.id !== cid || !borrador.pagos.length) {
    const editar = borrador.id === cid && borrador.editar;
    Object.assign(borrador, { id: cid, editar, pagos: (t.pagos || []).map((p) => ({ ...p })) });
    if (!borrador.pagos.length) reparto(2);
  }
  const u = me();
  const id = (k) => `ct-${k}-${cid}`;
  const f = c?.a || { nombre: u.name, ...(nube.perfil?.fiscal || {}) };
  const manana = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const ces = o.modelo === 'cesion';
  const imp = document.getElementById(id('imp'))?.value ?? (t.importe ? String(t.importe).replace('.', ',') : '');
  return `<section class="page ct"><div class="wrap">
    <a class="backlink" href="#obras">${icon('back', 16)}Mis obras</a>
    <header class="page-h"><div><h1>${c ? 'Corrige el contrato' : 'Prepara el contrato'}</h1><p class="sub">Es para <b>${esc(o.nombre || 'la otra parte')}</b>. Rellena lo que ya habéis hablado y nosotros lo escribimos. Tardas unos 5 minutos.</p></div></header>
    ${c?.estado === 'cambios' ? `<blockquote class="ct-cambio"><small>${esc(c.b.nombre)} pide</small>«${esc(c.comentario)}»</blockquote>` : ''}
    ${c?.estado === 'aceptado' ? `<p class="st-nota">${icon('bell', 17)}<span>${esc(c.b.nombre)} ya ha firmado. Si cambias algo, <b>tendrá que firmar otra vez</b>.</span></p>` : ''}
    <div class="ct-grid">
      <form class="neo block form" data-form="contrato" data-cid="${cid}" data-origen="${o.origen}" data-id="${o.id}" data-modelo="${o.modelo}" novalidate>
        <h2>La obra</h2>
        <div class="f"><label for="${id('obj')}">Qué se va a hacer</label><textarea id="${id('obj')}" name="objeto" rows="5" maxlength="4000" placeholder="Quitar la bañera, poner plato de ducha, alicatar 18 m²…" required>${esc(t.objeto || o.objeto)}</textarea><small class="hint">Cuanto más detalle, menos líos. Pon también lo que no entra.</small></div>
        <div class="f"><label for="${id('lug')}">Dirección de la obra</label><input id="${id('lug')}" name="lugar" type="text" maxlength="200" placeholder="Calle Sol 3, 2.º A, Palma" value="${esc(t.lugar || '')}" required></div>
        <div class="f2">
          <div class="f"><label for="${id('ini')}">Cuándo empieza</label><input id="${id('ini')}" name="inicio" type="date" min="${manana}" value="${esc(t.inicio || '')}" required></div>
          ${ces ? '' : `<div class="f"><label for="${id('pla')}">Cuánto dura</label><input id="${id('pla')}" name="plazo" type="text" maxlength="60" placeholder="3 semanas" value="${esc(t.plazo || '')}" required></div>`}
        </div>
        <h2>El dinero</h2>
        <div class="f2">
          <div class="f"><label for="${id('imp')}">${ces ? 'Cuánto vale la obra, más o menos (€, sin IVA)' : o.modelo === 'cliente' ? 'Precio total con IVA (€)' : 'Precio sin IVA (€)'}</label><input id="${id('imp')}" name="importe" type="text" inputmode="decimal" maxlength="14" placeholder="6.500" value="${esc(imp)}" data-ctimporte required></div>
          ${ces ? `<div class="f"><label for="${id('com')}">Tu comisión (%)</label><input id="${id('com')}" name="comision" type="text" inputmode="decimal" maxlength="5" value="${esc(String((o.club != null ? o.comision : t.comision ?? o.comision) ?? '').replace('.', ','))}" ${o.club != null ? 'readonly' : ''} required>${o.club != null ? '<small class="hint">Lo ha puesto el club. Si no cuadra, escríbele.</small>' : ''}</div>`
            : `<div class="f"><label for="${id('mat')}">Materiales</label>${elige(id('mat'), 'materiales', [['incluidos', 'Van en el precio'], ['aparte', o.modelo === 'cliente' ? 'Los compra el cliente' : 'Los pongo yo']], t.materiales)}</div>`}
        </div>
        ${o.club ? `<p class="tr-e">${icon('percent', 17)}<span>El club se lleva el <b>${String(o.club).replace('.', ',')} %</b> por poneros en contacto. Lo paga ${esc(o.nombre || 'quien hace la obra')} y ya va en el contrato.</span></p>` : ''}
        ${ces ? `<div class="f"><label for="${id('cua')}">Cuándo te pagan la comisión</label>${elige(id('cua'), 'cuando', [['final', 'Cuando el cliente pague toda la obra'], ['cobro', 'Poco a poco, según va pagando el cliente'], ['inicio', 'Al principio, cuando el cliente firme']], t.cuando)}</div>`
          : `<fieldset class="ct-pagos"><legend>Cuándo se paga</legend><div id="ct-pagos">${pagosHtml(cid, dinero(imp))}</div></fieldset>
        <div class="f"><label for="${id('gar')}">Garantía</label>${elige(id('gar'), 'garantia', [['12', '1 año'], ['24', '2 años'], ['36', '3 años'], ['60', '5 años']], t.garantia || 24)}<small class="hint">Si algo queda mal en ese tiempo, se arregla sin cobrar.</small></div>`}
        <div class="f"><label for="${id('ext')}">Algo más que hayáis hablado <small>si hace falta</small></label><textarea id="${id('ext')}" name="extra" rows="2" maxlength="2000" placeholder="El cliente deja las llaves en portería.">${esc(t.extra || '')}</textarea></div>
        <h2>Tus datos</h2>
        <p class="hint">Son los que salen en el contrato. Se guardan para la próxima vez.</p>
        ${camposPersona(id, f)}
        <p class="err" id="ct-err" role="alert" hidden></p>
        <div class="actions"><button class="btn lg" type="submit"><span>${c ? 'Enviar corregido' : 'Enviar el contrato'}</span><i class="chip">${icon('send', 16)}</i></button>${c ? '<button class="btn line lg" type="button" data-act="ct-dejar"><span>Dejarlo como estaba</span></button>' : ''}</div>
      </form>
      <aside class="ct-lado"><div class="ct-caja oscura"><h2>Qué pasa después</h2><ol class="ct-luego">
        <li><i>1</i><span><b>Le llega por correo</b>${o.origen === 'cliente' ? 'Tu cliente lo abre desde el móvil, sin darse de alta.' : `${esc(o.nombre || '')} lo lee en la plataforma.`}</span></li>
        <li><i>2</i><span><b>Lo firma, o pide un cambio</b>Te avisamos en el momento.</span></li>
        <li><i>3</i><span><b>Firmas tú</b>Os llega una copia a los dos y ya podéis empezar.</span></li></ol></div></aside>
    </div></div></section>`;
}

const enPdf = (c) => `<button class="btn line block" type="button" data-act="ct-pdf" data-id="${esc(c.id)}"><span>Descargar en PDF</span><i class="chip">${icon('download', 15)}</i></button>`;

function lado(c) {
  const k = soy(c);
  const id = (x) => `ct-${x}-${c.id}`;
  const datos = `data-id="${c.id}" data-version="${c.version}" data-huella="${c.huella}"`;
  const leido = casilla(id('ok'), 'acepto', 'Lo he leído entero y <b>estoy de acuerdo</b>.');
  const err = '<p class="err" id="ct-err" role="alert" hidden></p>';
  const espera = (t, p) => `<div class="ct-caja"><h2>${t}</h2><p>${p}</p></div>`;
  const corregir = '<button class="btn line block" type="button" data-act="ct-corregir" data-id="' + c.id + '"><span>Cambiar algo</span></button>';
  if (c.estado === 'anulado') return espera('Este contrato ya no vale', 'El club ha cambiado la empresa de este cliente antes de que lo firmarais.');
  if (!k) return espera(ahora(c), 'Lo ves como equipo del club. Solo lo pueden firmar ellos dos.') + (['firmado', 'terminado'].includes(c.estado) ? pagos(c, k) : '');
  if (c.estado === 'propuesto' && k === 'b') {
    return `<form class="ct-caja form" data-form="ct-firmar-b" ${datos} novalidate><h2>Tu firma</h2><p>Lee el contrato entero. Si está bien, pon tus datos y firma.</p>
        ${camposPersona(id, { nombre: me().name, ...(nube.perfil?.fiscal || {}) })}${leido}${err}
        <button class="btn block" type="submit"><span>Firmar el contrato</span><i class="chip">${icon('edit', 15)}</i></button></form>
      <details class="ct-caja"><summary>Quiero cambiar algo</summary><form class="form" data-form="ct-cambios" ${datos} novalidate>
        <div class="f"><label for="${id('cam')}">Qué hay que cambiar</label><textarea id="${id('cam')}" name="comentario" rows="3" maxlength="1500" placeholder="Habíamos quedado en 3 semanas, no en 2."></textarea></div>
        <p class="err" id="ct-err2" role="alert" hidden></p><button class="btn line block" type="submit"><span>Pedir el cambio</span></button></form></details>`;
  }
  if (c.estado === 'propuesto') return espera('Ya lo tiene', `Se lo hemos mandado a <b>${esc(c.b.nombre)}</b> por correo. Te avisamos cuando lo firme o pida un cambio.`) + corregir;
  if (c.estado === 'cambios') return k === 'a' ? `<div class="ct-caja"><h2>Te pide un cambio</h2><p>«${esc(c.comentario)}»</p><button class="btn block" type="button" data-act="ct-corregir" data-id="${c.id}"><span>Corregir el contrato</span><i class="chip">${icon('edit', 15)}</i></button></div>` : espera('Has pedido un cambio', `«${esc(c.comentario)}» ${esc(c.a.nombre)} lo corrige y te lo manda otra vez.`);
  if (c.estado === 'aceptado') return k === 'a' ? `<form class="ct-caja form" data-form="ct-firmar-a" ${datos} novalidate><h2>Falta tu firma</h2><p><b>${esc(c.b.nombre)}</b> ya ha firmado. Míralo una última vez.</p>${leido}${err}
      <button class="btn block" type="submit"><span>Firmar y cerrar</span><i class="chip">${icon('edit', 15)}</i></button></form>${corregir}` : espera('Has firmado', `Ahora falta la firma de <b>${esc(c.a.nombre)}</b>. Cuando firme, os llega la copia a los dos.`);

  // Firmado o terminado
  const j = c.origen === 'trabajo' ? job(c.ref) : null;
  let fin = '';
  if (c.estado === 'firmado') {
    fin = j ? `<button class="btn block" type="button" data-act="finish" data-job="${j.id}"><span>Obra terminada, valorar</span><i class="chip">${icon('star', 15)}</i></button>`
      : c.origen !== 'trabajo' && k === 'a' ? `<button class="btn block" type="button" data-act="ct-terminar" data-id="${c.id}"><span>La obra está terminada</span><i class="chip">${icon('check', 15)}</i></button>` : '';
  } else if (j && !j.rated) fin = `<button class="btn block" type="button" data-act="rate" data-job="${j.id}"><span>Valorar a ${esc(company(j.by === state.me ? j.assignedTo : j.by)?.name || 'tu compañero')}</span><i class="chip">${icon('star', 15)}</i></button>`;
  return `<div class="ct-caja oscura"><h2>${c.estado === 'terminado' ? 'Obra terminada' : 'Firmado por los dos'}</h2><p>${c.estado === 'terminado' ? 'Queda guardado aquí por si lo necesitáis.' : `Desde el ${cuando(c.firmadoEn)}. Tenéis una copia en el correo.`}</p></div>
    ${pagos(c, k)}${fin}`;
}

/** Lista de pagos: los apunta quien los cobra. */
function pagos(c, k) {
  if (!c.pagos.length) return '';
  const cobro = k === (c.modelo === 'subcontrata' ? 'b' : 'a');
  const van = c.pagos.filter((p) => p.pagado).reduce((n, p) => n + p.importe, 0);
  const total = c.pagos.reduce((n, p) => n + p.importe, 0);
  return `<div class="ct-caja"><h2>Pagos</h2><ul class="ct-cobros">${c.pagos.map((p, i) => `<li class="${p.pagado ? 'hecho' : ''}"><span><b>${euros(p.importe)}</b><small>${esc(p.concepto)}${p.pagado ? ` · pagado ${ago(p.pagado)}` : ''}</small></span>${cobro ? `<button type="button" data-act="ct-pagado" data-id="${c.id}" data-i="${i}" aria-pressed="${!!p.pagado}">${p.pagado ? `${icon('check', 14)}Pagado` : 'Ya me lo han pagado'}</button>` : `<em>${p.pagado ? 'Pagado' : 'Pendiente'}</em>`}</li>`).join('')}</ul>
    <p class="hint">${van >= total ? 'Está todo pagado.' : `Pagados ${euros(van)} de ${euros(total)}.`}${cobro ? '' : ' Lo apunta quien cobra.'}</p></div>`;
}
