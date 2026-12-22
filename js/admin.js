// Panel del equipo del club: altas, solicitudes de clientes, planes, roles y registro.
import { admClub } from './agenda.js';
import { PLANS } from './data.js';
import { state } from './store.js';
import { icon, esc, gremio, ago } from './ui.js';
import { nube } from './nube.js';

const planName = (id) => PLANS.find((p) => p.id === id)?.name || 'Gratis';
const fecha = (iso) => (iso ? new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const ficha = (uid) => state.companies.find((c) => c.id === uid);
const ESTADOS = { activo: 'Activo', pendiente: 'Pendiente', suspendido: 'Suspendido', rechazado: 'Rechazado', 'sin-alta': 'Sin alta' };
const ROLES = { socio: 'Socio', moderador: 'Moderador', admin: 'Admin', pausado: 'Sin acceso' };

/** Filtro del listado de personas (se guarda mientras dure la sesión). */
export const filtro = { q: '', estado: '' };

const kpi = (label, n, ic, hot) => `<li class="neo ${hot && n ? 'hot' : ''}"><span>${icon(ic, 18)}${label}</span><b>${n}</b></li>`;

function altas(pend) {
  if (!pend.length) return `<p class="vacio">${icon('check', 18)}No hay altas pendientes.</p>`;
  return `<ul class="adm-list">${pend.map((u) => {
    const c = ficha(u.id);
    return `<li class="neo">
      <div class="adm-main">
        <b>${esc(c?.name || 'Sin ficha')}</b>
        <small>${esc(u.email)} · ${c ? `${esc(c.type === 'autonomo' ? 'Autónomo' : 'Empresa')} · ${esc(c.zona)} · ${c.gremios.map((g) => esc(gremio(g).name)).join(', ')}` : ''}</small>
        <small>Firmó el decálogo: <b>${esc(u.decalogo?.firmadoPor || '—')}</b> · ${fecha(u.alta)}</small>
      </div>
      <div class="adm-acts">
        ${c ? `<a class="btn line sm" href="#socio-${u.id}"><span>Ver ficha</span></a>` : ''}
        <button class="btn line sm" type="button" data-act="adm-rechazar" data-uid="${u.id}" data-nombre="${esc(c?.name || u.email)}"><span>Rechazar</span></button>
        <button class="btn sm" type="button" data-act="adm-decidir" data-uid="${u.id}" data-d="activo"><span>Aprobar</span><i class="chip">${icon('check', 14)}</i></button>
      </div>
    </li>`;
  }).join('')}</ul>`;
}

function solicitudes() {
  const l = [...nube.admin.solicitudes].sort((a, b) => (b.creada || '').localeCompare(a.creada || ''));
  if (!l.length) return `<p class="vacio">${icon('check', 18)}No hay solicitudes nuevas.</p>`;
  return `<ul class="adm-list">${l.map((r) => {
    const o = r.obra || {};
    const k = nube.admin.contactos[r.id];
    return `<li class="neo">
      <div class="adm-main">
        <b>${esc(gremio(o.gremio).name)} en ${esc(o.zona)}</b>
        <small>${esc(o.presupuesto || 'Presupuesto sin indicar')} · ${esc(o.plazo || 'Sin fecha')} · llegó ${ago(r.creada)}</small>
        <p>${esc(o.descripcion)}</p>
        ${k ? `<p class="contacto">${icon('user', 15)}<b>${esc(k.nombre)}</b> · <a class="textlink" href="mailto:${esc(k.email)}">${esc(k.email)}</a>${k.telefono ? ` · <a class="textlink" href="tel:${esc(k.telefono)}">${esc(k.telefono)}</a>` : ''}</p>` : ''}
      </div>
      <div class="adm-acts">
        ${k ? '' : `<button class="btn line sm" type="button" data-act="adm-contacto" data-id="${r.id}"><span>Ver contacto</span></button>`}
        <button class="btn line sm" type="button" data-act="adm-descartar" data-id="${r.id}"><span>Descartar</span></button>
        <button class="btn sm" type="button" data-act="adm-publicar" data-id="${r.id}"><span>Publicar</span><i class="chip">${icon('megaphone', 14)}</i></button>
      </div>
    </li>`;
  }).join('')}</ul>`;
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
  return `<article class="neo block"><h2>${icon('book', 19)}Registro de cambios</h2>
    ${l.length ? `<ul class="registro">${l.map((a) => `<li><b>${esc(a.accion === 'admin-inicial' ? a.detalle?.email || 'Alguien' : quien(a.quien))}</b> ${texto(a)}${objeto(a)}<small>${ago(a.cuando)}</small></li>`).join('')}</ul>` : '<p class="vacio">Aún no hay cambios.</p>'}
  </article>`;
}

export function admin() {
  const us = nube.admin.usuarios.filter((u) => u.estado !== 'sin-alta' || u.rol);
  const pend = us.filter((u) => u.estado === 'pendiente');
  const activos = us.filter((u) => u.estado === 'activo' && ficha(u.id)).length;
  const pagan = us.filter((u) => ['premium', 'vip'].includes(u.plan) && u.rol !== 'admin').length;
  return `<section class="page admin">
    <div class="wrap">
      <header class="page-h"><div><p class="kicker">Equipo del club</p><h1>Administración</h1>
        <p class="sub">Aprueba altas, publica las solicitudes de clientes y gestiona planes y roles. Cada cambio queda registrado.</p></div></header>
      <ul class="tiles">
        ${kpi('Altas por revisar', pend.length, 'user', true)}
        ${kpi('Solicitudes nuevas', nube.admin.solicitudes.length, 'megaphone', true)}
        ${kpi('Socios activos', activos, 'users')}
        ${kpi('Con plan de pago', pagan, 'crown')}
      </ul>
      <div class="panel-grid">
        <div class="col">
          <article class="neo block"><h2>${icon('user', 19)}Altas pendientes</h2>${altas(pend)}</article>
          <article class="neo block"><h2>${icon('calendar', 19)}Reuniones del club</h2>${admClub()}</article>
          <article class="neo block"><h2>${icon('megaphone', 19)}Solicitudes de clientes</h2>
            <p class="hint">Revisa que sea una obra real antes de publicarla. Al publicar, los VIP del oficio reciben un aviso y tienen 48 horas de ventaja.</p>
            ${solicitudes()}</article>
        </div>
        <div class="col">
          ${peticiones(us)}
          ${registro()}
        </div>
      </div>
      <article class="neo block">
        <h2>${icon('grid', 19)}Personas</h2>
        <div class="row filtros">
          <div class="f grow"><label class="sr" for="adm-q">Buscar</label><input id="adm-q" type="search" placeholder="Buscar por nombre o correo" value="${esc(filtro.q)}" data-admfiltro="q"></div>
          <div class="f"><label class="sr" for="adm-e">Estado</label><select id="adm-e" data-admfiltro="estado">
            <option value="">Todos</option>${Object.entries(ESTADOS).map(([v, t]) => `<option value="${v}" ${filtro.estado === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        </div>
        <div id="adm-personas">${personas(us)}</div>
        ${nube.rol === 'admin' ? '' : '<p class="hint">Los planes y los roles los cambia un admin.</p>'}
      </article>
    </div>
  </section>`;
}

export const rechazarModal = (uid, nombre, d = 'rechazado') => `<form data-form="adm-rechazar" data-uid="${esc(uid)}" data-d="${esc(d)}" class="form ratef" novalidate>
    <h2>${d === 'suspendido' ? 'Suspender' : 'Rechazar'} a ${esc(nombre)}</h2>
    <p class="hint">Le llega un correo con este motivo. Sé claro y respetuoso.</p>
    <div class="f"><label for="rz-motivo">Motivo</label><textarea id="rz-motivo" name="motivo" rows="3" maxlength="300" required></textarea></div>
    <p class="err" id="rz-err" role="alert" hidden></p>
    <button class="btn block" type="submit"><span>${d === 'suspendido' ? 'Suspender' : 'Rechazar'} y avisar</span></button>
  </form>`;

