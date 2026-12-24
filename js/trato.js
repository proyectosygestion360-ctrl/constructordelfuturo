// Pasar un trabajo: lo que se lleva cada uno, contado en euros, y la hoja donde Alex elige quién lo hace.
import { company, job } from './store.js';
import { icon, esc, avatar, gremio } from './ui.js';
import { nube } from './nube.js';
import { candidatos, listaSocios } from './admin.js';

const num = (v) => (String(v ?? '').trim() === '' ? NaN : Number(String(v).replace(',', '.')));
const pc = (n) => `${String(n).replace('.', ',')} %`;
const eur = (n) => `${Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' })} €`;

/** Lo que vale el trabajo si el socio ha puesto una sola cantidad clara. Con «6.000 – 8.000 €» se coge la de abajo. */
export function vale(t) {
  const l = (String(t || '').match(/\d{1,3}(?:\.\d{3})+|\d+/g) || []).map((x) => Number(x.replace(/\./g, ''))).filter((n) => n >= 300);
  return l[0] || 0;
}
/** «De 20.000 €: 2.000 € para Ana, 600 € para el club y 17.400 € para quien lo hace.» */
export function cuentas(importe, suyo, club, autor) {
  const base = vale(importe) || 1000, a = Math.round(base * (suyo || 0) / 100), b = Math.round(base * (club || 0) / 100);
  if (!a && !b) return 'Nadie se lleva comisión. Todo es para quien lo hace.';
  return `${vale(importe) ? 'De' : 'De cada'} ${eur(base)}: ${[a ? `<b>${eur(a)}</b> para ${esc(autor)}` : '', b ? `<b>${eur(b)}</b> para el club` : ''].filter(Boolean).join(', ')} y <b>${eur(base - a - b)}</b> para quien lo hace.`;
}
/** Los porcentajes de un trabajo, en una frase, para quien lo mira. Nulo si Alex aún no los ha puesto. */
export function trato(j, autor) {
  if (j.club == null) return '';
  return `${cuentas(j.budget, j.commission, j.club, autor)}${j.commission || j.club ? ' Sin contar el IVA.' : ''}`;
}

/** Hoja de Alex. `id` es una petición que espera o un trabajo que ya está en Trabajos. */
export function delegarModal({ peticion, trabajo }) {
  const p = peticion && nube.admin.peticiones.find((x) => x.id === peticion), j = trabajo && job(trabajo);
  if (!p && !j) return '';
  const d = p ? { ...p.datos, autor: p.autor } : { titulo: j.title, gremio: j.gremio, zona: j.zona, importe: j.budget, modalidad: j.mode, porcentaje: j.commission, club: j.club, autor: j.by, invitado: j.invited, tipo: j.kind };
  const autor = company(d.autor)?.name || p?.autorNombre || 'el socio', com = d.modalidad === 'comision', ahora = j?.assignedTo;
  const piden = j ? nube.admin.peticiones.filter((x) => x.tipo === 'oferta' && x.estado === 'pendiente' && x.datos?.trabajo === j.id).map((x) => x.autor) : [];
  const r = { obra: { gremio: d.gremio, zona: d.zona }, tomadaPor: [d.autor, ahora].filter(Boolean), interesados: [...(j ? j.applicants.map((a) => a.by) : []), ...piden], propuesto: d.invitado };
  return `<div class="hoja reparto trato" data-peticion="${esc(peticion || '')}" data-trabajo="${esc(trabajo || '')}" data-importe="${esc(d.importe || '')}" data-autor="${esc(autor)}">
    <h2>${ahora ? 'Cambiar quién lo hace' : '¿Quién lo hace?'}</h2>
    <p class="hint"><b>${esc(d.titulo)}</b><br>${esc(gremio(d.gremio).name)} en ${esc(d.zona)}${d.importe ? ` · ${esc(d.importe)}` : ''}</p>
    <h3><i>1</i>Qué se lleva cada uno</h3>
    <div class="tr-d">
      ${com ? `<label for="tr-suyo"><span>${esc(autor)}<small>${d.porcentaje == null ? 'No ha dicho cuánto pide' : p ? 'Es lo que pide' : 'Por pasarlo'}</small></span><span class="pct"><input id="tr-suyo" type="text" inputmode="decimal" maxlength="5" value="${esc(d.porcentaje == null ? '' : String(d.porcentaje).replace('.', ','))}" data-trato><em>%</em></span></label>` : ''}
      <label for="tr-club"><span>El club<small>${com ? 'Aparte de lo otro' : 'Por ponerlos en contacto'}</small></span><span class="pct"><input id="tr-club" type="text" inputmode="decimal" maxlength="5" value="${esc(d.club == null ? '' : String(d.club).replace('.', ','))}" placeholder="0" data-trato><em>%</em></span></label>
    </div>
    <p class="tr-e" id="tr-e" aria-live="polite"></p>
    <p class="err" id="tr-err" role="alert" hidden></p>
    ${d.tipo === 'personal' ? `<p class="hint">${esc(autor)} busca gente. A una persona no se le puede cobrar por encontrarle empleo: si es para meterla en nómina, pon 0.</p>` : ''}
    <h3><i>2</i>A quién se lo das</h3>
    ${listaSocios(r, 'tr-dar', { zona: d.zona, propuesto: d.invitado, vacio: 'Aún no hay más socios a quien dárselo.' })}
    ${p ? `<div class="tr-p"><span><b>¿No lo tienes claro?</b><small>Lo ven todos los socios. Quien lo quiera te lo dice y eliges tú.</small></span><button class="btn line sm" type="button" data-act="tr-preguntar"><span>Preguntar a los socios</span></button></div>`
    : ahora ? `<div class="tr-p"><span><b>Lo hace ${esc(company(ahora)?.name || 'un socio')}</b><small>Si solo quieres corregir los porcentajes, guárdalos. El contrato a medias se hace otra vez.</small></span><button class="btn line sm" type="button" data-act="tr-dar" data-uid="${esc(ahora)}"><span>Guardar porcentajes</span></button></div>` : ''}
  </div>`;
}

/** Lo que hay escrito ahora en la hoja. `mal` dice qué falta. */
export function leer(h) {
  const s = h.querySelector('#tr-suyo'), c = h.querySelector('#tr-club'), porcentaje = s ? num(s.value) : null, club = num(c.value);
  const bien = (n) => n >= 0 && n <= 30;
  const mal = s && !bien(porcentaje) ? [s, `Pon el porcentaje de ${h.dataset.autor}, de 0 a 30.`] : !bien(club) ? [c, 'Pon lo que se lleva el club, de 0 a 30. Si no se lleva nada, pon 0.'] : null;
  return { porcentaje, club, mal };
}
export function pintar(h) {
  const { porcentaje, club } = leer(h), e = h.querySelector('#tr-e');
  e.innerHTML = Number.isNaN(club) ? 'Pon lo que se lleva el club y te lo digo en euros.' : cuentas(h.dataset.importe, porcentaje > 0 && porcentaje <= 30 ? porcentaje : 0, club > 0 && club <= 30 ? club : 0, h.dataset.autor);
}
export const enCorto = (t, autor) => [t.porcentaje ? `${autor}: ${pc(t.porcentaje)}` : '', `Club: ${pc(t.club)}`].filter(Boolean).join('. ');
/** Lo que ve cada parte en la ficha del trabajo. */
export const tratoHtml = (j, autor) => { const t = trato(j, autor); return t ? `<p class="tr-e">${icon('euro', 17)}<span>${t}</span></p>` : ''; };
