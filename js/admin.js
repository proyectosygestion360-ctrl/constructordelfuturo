// Panel del equipo del club: altas, solicitudes de clientes, planes, roles y registro.
import { PLANS } from './data.js';
import { state } from './store.js';
import { icon, esc, gremio, ago, avatar } from './ui.js';
import { nube } from './nube.js';

const planName = (id) => PLANS.find((p) => p.id === id)?.name || 'Gratis';
const fecha = (iso) => (iso ? new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const ficha = (uid) => state.companies.find((c) => c.id === uid);
const ESTADOS = { activo: 'Activo', pendiente: 'Pendiente', suspendido: 'Suspendido', rechazado: 'Rechazado', 'sin-alta': 'Sin alta' };
const ROLES = { socio: 'Socio', moderador: 'Moderador', admin: 'Admin', pausado: 'Sin acceso' };

/** Filtro del listado de personas (se guarda mientras dure la sesión). */
export const filtro = { q: '', estado: '', obra: '' };

export const ENLACE_ALTA = 'https://elclubdelconstructor.org/#alta';

/** Tarjeta de alguien que espera la aprobación del club. */
export function cartaAlta(u) {
  const c = ficha(u.id);
  return `<article class="ncard alta-n">
      ${c ? `<a class="nar" href="#socio-${u.id}" aria-label="Ver la ficha de ${esc(c.name)}">${icon('arrow', 18)}</a>` : ''}
      ${c ? avatar(c, 'nc') : ''}
      <b class="nm">${esc(c?.name || 'Sin ficha')}</b>
      <small class="rl2">${c ? `${icon('pin', 13)}${esc(c.zona)} · ${c.type === 'autonomo' ? 'Autónomo' : 'Empresa'}` : esc(u.email)}</small>
      <span class="gts">${(c?.gremios || []).slice(0, 2).map((g) => `<span class="gt">${esc(gremio(g).name)}</span>`).join('')}</span>
      <small class="firma-n">${icon('shield', 14)}Firmó ${esc(u.decalogo?.firmadoPor || '—')}, ${fecha(u.alta)}</small>
      <div class="jfoot"><button class="rb" type="button" data-act="adm-rechazar" data-uid="${u.id}" data-nombre="${esc(c?.name || u.email)}" aria-label="Rechazar a ${esc(c?.name || u.email)}" title="Rechazar">${icon('x', 17)}</button>
        <button class="btn sm" type="button" data-act="adm-decidir" data-uid="${u.id}" data-d="activo"><span>Aprobar</span><i class="chip">${icon('check', 14)}</i></button></div>
    </article>`;
}

/** De dónde ha llegado: un anuncio (con su campaña) o una página de la web. */
function deDonde(o) {
  if (!o) return '';
  const red = { meta: 'Meta', facebook: 'Facebook', instagram: 'Instagram', ig: 'Instagram', fb: 'Facebook', google: 'Google', tiktok: 'TikTok', whatsapp: 'WhatsApp' }[(o.fuente || '').toLowerCase()] || o.fuente;
  if (red) return ` · <b>${esc(red)}</b>${o.campana ? `, ${esc(o.campana)}` : ''}`;
  return o.pagina ? ` · Página de ${esc(o.pagina.replace('-', ' '))}` : '';
}

/** Tarjeta de un cliente que pide presupuesto. En la página de clientes va entera; en el inicio, resumida. */
export function cartaObra(r, _, __, entera = false) {
  const o = r.obra || {};
  const k = nube.admin.contactos[r.id];
  const n = (r.tomadaPor || []).length;
  const max = r.maxEmpresas || 3;
  const st = { nueva: ['open', 'Por publicar'], publicada: ['busy', n ? `${n} de ${max} empresas` : 'Publicado'], completa: ['done', 'Repartido'], descartada: ['open', 'Descartado'] }[r.estado] || ['open', r.estado];
  return `<article class="ncard job-n obra-n ${r.estado === 'nueva' ? 'hot' : ''} ${entera ? 'entera' : ''}" data-st="${esc(r.estado)}">
      ${entera ? '' : `<a class="nar" href="#clientes" aria-label="Ver esta obra">${icon('arrow', 18)}</a>`}
      <p class="dl"><span>Llegó ${ago(r.creada)}${deDonde(r.origen)}</span></p>
      <h3><span>${icon(gremio(o.gremio).icon, 20)}${esc(gremio(o.gremio).name)} en ${esc(o.zona)}</span></h3>
      <p class="desc">${esc(o.descripcion)}</p>
      <p class="dl">${icon('euro', 14)}${esc(o.presupuesto || 'Sin presupuesto')}</p><p class="dl">${icon('calendar', 14)}${esc(o.plazo || 'Sin fecha')}</p>
      ${entera ? `${k ? `<p class="contacto">${icon('user', 15)}<b>${esc(k.nombre)}</b> <a class="textlink" href="mailto:${esc(k.email)}">${esc(k.email)}</a>${k.telefono ? ` <a class="textlink" href="tel:${esc(k.telefono)}">${esc(k.telefono)}</a>` : ''}</p>` : `<button class="textlink" type="button" data-act="adm-contacto" data-id="${r.id}">Ver quién es el cliente</button>`}
      ${n ? `<p class="tienen">La tienen: ${r.tomadaPor.map((id) => `<a class="textlink" href="#socio-${esc(id)}">${esc(ficha(id)?.name || 'Un socio')}</a>`).join(', ')}</p>` : ''}` : ''}
      <div class="jfoot">${entera && r.estado === 'nueva' ? '' : `<span class="stp ${st[0]}"><i></i>${st[1]}</span>`}
        ${entera && ['nueva', 'publicada'].includes(r.estado) ? `<span class="jb"><button class="btn sm ${r.estado === 'nueva' ? 'claro' : ''}" type="button" data-act="adm-repartir" data-id="${r.id}"><span>Pasar a un socio</span></button></span>` : ''}
        ${r.estado === 'nueva' ? `<span class="jb"><button class="rb" type="button" data-act="adm-descartar" data-id="${r.id}" aria-label="Descartar" title="Descartar">${icon('x', 17)}</button><button class="btn sm dark" type="button" data-act="adm-publicar" data-id="${r.id}"><span>Publicar</span></button></span>` : ''}</div>
    </article>`;
}

/** Elegir a qué socio se le pasa un cliente: primero los de ese oficio, y de ellos los de la zona. */
export function repartirModal(id) {
  const r = nube.admin.todas.find((x) => x.id === id);
  const o = r?.obra || {};
  const ya = r?.tomadaPor || [];
  const puntos = (c) => ((c.gremios || []).includes(o.gremio) ? 2 : 0) + (c.zona === o.zona ? 1 : 0);
  const l = nube.admin.usuarios.filter((u) => u.estado === 'activo' && !ya.includes(u.id)).map((u) => ficha(u.id)).filter(Boolean).sort((a, b) => puntos(b) - puntos(a));
  return `<div class="hoja reparto"><h2>¿A quién se lo pasas?</h2>
    <p class="hint">${esc(gremio(o.gremio).name)} en ${esc(o.zona)}. Le llega el teléfono del cliente, y al cliente le decimos quién le va a llamar. Caben ${(r?.maxEmpresas || 3) - ya.length} más.</p>
    ${l.length ? `<ul>${l.map((c) => `<li><button type="button" data-act="adm-pasar" data-id="${id}" data-uid="${esc(c.id)}">${avatar(c, 'nc')}<span><b>${esc(c.name)}</b><small>${(c.gremios || []).slice(0, 2).map((g) => esc(gremio(g).name)).join(', ')} · ${esc(c.zona)}</small></span>${(c.gremios || []).includes(o.gremio) ? '<em>De este oficio</em>' : ''}</button></li>`).join('')}</ul>` : '<p>No quedan socios aprobados a quien pasárselo.</p>'}</div>`;
}

const nada = (ic, t, p) => `<div class="st-vacio">${`<i>${icon(ic, 24)}</i>`}<div><b>${t}</b><p>${p}</p></div></div>`;
const pagina = (t, sub, cuerpo, der = '') => `<section class="page gestion"><div class="wrap"><header class="page-h"><div><h1>${t}</h1><p class="sub">${sub}</p></div>${der}</header>${cuerpo}</div></section>`;

/** Altas: quien ha firmado el decálogo y espera el visto bueno. */
export function altas() {
  const us = nube.admin.usuarios;
  const pend = us.filter((u) => u.estado === 'pendiente');
  const medias = us.filter((u) => u.estado === 'sin-alta' && !u.rol);
  return pagina('Altas', 'Personas que han firmado las 10 normas y esperan tu visto bueno.',
    `${pend.length ? `<div class="ngrid">${pend.map(cartaAlta).join('')}</div>` : nada('check', 'No hay altas pendientes', 'Cuando alguien firme el decálogo, lo verás aquí y te llegará un correo.')}
    ${medias.length ? `<article class="neo block"><h2>Se quedaron a medias</h2><p class="hint">Crearon la cuenta, pero aún no han rellenado su ficha.</p><ul class="adm-list flat">${medias.map((u) => `<li><div class="adm-main"><b>${esc(u.email)}</b></div></li>`).join('')}</ul></article>` : ''}`,
    `<button class="btn" type="button" data-act="copiar-alta"><span>Copiar el enlace de alta</span><i class="chip">${icon('user', 15)}</i></button>`);
}

/** Clientes: lo que piden en la web, y a quién se le ha pasado. */
export function clientes() {
  const l = nube.admin.todas;
  const n = (e) => l.filter((r) => r.estado === e).length;
  const tabs = [['', 'Todos', l.length], ['nueva', 'Por publicar', n('nueva')], ['publicada', 'Publicados', n('publicada')], ['completa', 'Repartidos', n('completa')], ['descartada', 'Descartados', n('descartada')]];
  const ver = l.filter((r) => !filtro.obra || r.estado === filtro.obra);
  return pagina('Clientes', 'Piden presupuesto en la web. Pásaselo tú a un socio, o publícalo para que lo cojan los de pago. Como mucho, tres empresas por cliente.',
    `${l.length ? `<div class="catbar ag-tabs" role="group" aria-label="Filtrar">${tabs.map(([v, t, k]) => `<button type="button" data-act="adm-ver" data-ver="${v}" aria-pressed="${filtro.obra === v}">${t}${k ? `<em>${k}</em>` : ''}</button>`).join('')}</div>` : ''}
    ${!n('nueva') && l.length ? `<p class="hint">No hay solicitudes nuevas.</p>` : ''}
    ${ver.length ? `<div class="ngrid anchas">${ver.map((r) => cartaObra(r, 0, 0, true)).join('')}</div>` : nada('megaphone', l.length ? 'Nada en este apartado' : 'Aún no ha llegado ninguno', 'Cuando alguien pida presupuesto en la web, lo verás aquí y te llegará un correo.')}`);
}

function peticiones(us) {
  const l = us.filter((u) => u.planPedido && PLANS.find((p) => p.id === u.planPedido.plan)?.level > (PLANS.find((p) => p.id === u.plan)?.level ?? 0));
  if (!l.length) return '';
  return `<article class="neo block"><h2>${icon('crown', 19)}Peticiones de plan</h2>
    <ul class="adm-list flat">${l.map((u) => `<li>
      <div class="adm-main"><b>${esc(ficha(u.id)?.name || u.email)}</b><small>${esc(u.email)} · pide <b>${planName(u.planPedido.plan)}</b> · ahora ${planName(u.plan)}</small></div>
      <div class="adm-acts">${nube.rol === 'admin'
        ? `<button class="btn sm" type="button" data-act="adm-activar-plan" data-uid="${u.id}" data-plan="${u.planPedido.plan}"><span>Activar ${planName(u.planPedido.plan)}</span></button>`
        : '<small>Lo activa un admin</small>'}</div>
    </li>`).join('')}</ul></article>`;
}

export function personas(us) {
  const q = filtro.q.trim().toLowerCase();
  const l = us
    .filter((u) => !filtro.estado || u.estado === filtro.estado)
    .filter((u) => !q || `${u.email} ${ficha(u.id)?.name || ''}`.toLowerCase().includes(q))
    .sort((a, b) => (ficha(a.id)?.name || a.email || '').localeCompare(ficha(b.id)?.name || b.email || ''));
  const esAdmin = nube.rol === 'admin';
  const sel = (u, campo, opciones) => `<select data-adm="${campo}" data-uid="${u.id}" aria-label="${campo === 'plan' ? 'Plan' : 'Rol'} de ${esc(u.email)}" ${esAdmin && u.id !== nube.user?.uid ? '' : 'disabled'}>
      ${Object.entries(opciones).map(([v, t]) => `<option value="${v}" ${u[campo] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  if (!l.length) return '<p class="vacio">Nadie con ese filtro.</p>';
  return `<div class="tabla"><table>
    <thead><tr><th>Socio</th><th>Estado</th><th>Plan</th><th>Rol</th><th></th></tr></thead>
    <tbody>${l.map((u) => {
      const c = ficha(u.id);
      const accion = u.estado === 'activo'
        ? `<button class="textlink" type="button" data-act="adm-rechazar" data-uid="${u.id}" data-d="suspendido" data-nombre="${esc(c?.name || u.email)}">Suspender</button>`
        : ['suspendido', 'rechazado'].includes(u.estado)
          ? `<button class="textlink" type="button" data-act="adm-decidir" data-uid="${u.id}" data-d="activo">Reactivar</button>` : '';
      return `<tr>
        <td><b>${c ? `<a class="textlink" href="#socio-${u.id}">${esc(c.name)}</a>` : '<i>Sin ficha</i>'}</b><small>${esc(u.email)}</small></td>
        <td><span class="est ${esc(u.estado)}">${ESTADOS[u.estado] || esc(u.estado || '—')}</span></td>
        <td>${u.rol ? sel(u, 'plan', { gratis: 'Gratis', premium: 'Premium', vip: 'VIP' }) : '—'}</td>
        <td>${u.rol ? sel(u, 'rol', u.rol === 'pausado' ? ROLES : { socio: 'Socio', moderador: 'Moderador', admin: 'Admin' }) : '—'}</td>
        <td>${accion}</td>
      </tr>`;
    }).join('')}</tbody></table></div>`;
}

function registro() {
  if (nube.rol !== 'admin') return '';
  const l = nube.admin.auditoria;
  const quien = (uid) => (uid === 'sistema' ? 'Sistema' : ficha(uid)?.name || nube.admin.usuarios.find((u) => u.id === uid)?.email || 'Alguien');
  const texto = (a) => ({
    'socio-activo': 'aprobó o reactivó a', 'socio-rechazado': 'rechazó a', 'socio-suspendido': 'suspendió a',
    'cambiar-plan': 'cambió el plan de', 'cambiar-rol': 'cambió el rol de', 'publicar-solicitud': 'publicó una solicitud',
    'pedir-plan': 'pidió el plan', 'admin-inicial': 'pasó a ser administrador', 'cuenta-borrada': 'borró la cuenta de',
  }[a.accion] || a.accion);
  const objeto = (a) => {
    const d = a.detalle || {};
    if (a.accion === 'admin-inicial') return '';
    if (d.uid) return ` ${esc(quien(d.uid))}${d.plan ? ` → ${planName(d.plan)}` : ''}${d.rol ? ` → ${esc(ROLES[d.rol] || d.rol)}` : ''}`;
    if (a.accion === 'pedir-plan') return ` ${planName(d.plan)}`;
    return '';
  };
  return `<article class="neo block">${l.length ? `<ul class="registro">${l.map((a) => `<li><b>${esc(a.accion === 'admin-inicial' ? a.detalle?.email || 'Alguien' : quien(a.quien))}</b> ${texto(a)}${objeto(a)}<small>${ago(a.cuando)}</small></li>`).join('')}</ul>` : '<p class="vacio">Aún no hay cambios.</p>'}
  </article>`;
}

/** Socios: planes, roles y acceso de cada persona. */
export function socios() {
  const us = nube.admin.usuarios.filter((u) => u.estado !== 'sin-alta' || u.rol);
  return pagina('Socios', 'Qué plan tiene cada uno, qué puede hacer y si sigue dentro.',
    `${peticiones(us)}
    <article class="neo block">
      <div class="row filtros">
        <div class="f grow"><label class="sr" for="adm-q">Buscar</label><input id="adm-q" type="search" placeholder="Buscar por nombre o correo" value="${esc(filtro.q)}" data-admfiltro="q"></div>
        <div class="f"><label class="sr" for="adm-e">Estado</label><select id="adm-e" data-admfiltro="estado">
          <option value="">Todos</option>${Object.entries(ESTADOS).map(([v, t]) => `<option value="${v}" ${filtro.estado === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      </div>
      <div id="adm-personas">${personas(us)}</div>
      ${nube.rol === 'admin' ? '' : '<p class="hint">Los planes y los roles los cambia un admin.</p>'}
    </article>`,
    `<a class="btn line" href="#directorio"><span>Ver como lo ven ellos</span><i class="chip">${icon('eye', 15)}</i></a>`);
}

export const cambios = () => pagina('Cambios', 'Quién ha aprobado, cambiado o quitado algo, y cuándo.', registro());

export const rechazarModal = (uid, nombre, d = 'rechazado') => `<form data-form="adm-rechazar" data-uid="${esc(uid)}" data-d="${esc(d)}" class="form ratef" novalidate>
    <h2>${d === 'suspendido' ? 'Suspender' : 'Rechazar'} a ${esc(nombre)}</h2>
    <p class="hint">Le llega un correo con este motivo. Sé claro y respetuoso.</p>
    <div class="f"><label for="rz-motivo">Motivo</label><textarea id="rz-motivo" name="motivo" rows="3" maxlength="300" required></textarea></div>
    <p class="err" id="rz-err" role="alert" hidden></p>
    <button class="btn block" type="submit"><span>${d === 'suspendido' ? 'Suspender' : 'Rechazar'} y avisar</span></button>
  </form>`;

