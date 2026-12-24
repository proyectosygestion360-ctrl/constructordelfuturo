// Pasar un trabajo: lo que se lleva cada uno, contado en euros; el sí o el no de quien lo pasa, y la hoja donde Alex elige quién lo hace.
import { company, job } from './store.js';
import { icon, esc, gremio, ago } from './ui.js';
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

const hace = (p) => ago(new Date(p.pacto.en?.toDate?.() || Date.now()).toISOString()).toLowerCase();
/** Cómo va el trato, en una línea, para Alex. */
export function comoVa(p) {
  const v = p.pacto, n = esc(p.autorNombre);
  if (!v) return '';
  if (v.turno === 'hecho') return `<p class="pt-n ok">${icon('check', 15)}${n} está de acuerdo. Ya puedes elegir quién lo hace.</p>`;
  if (v.turno === 'socio') return `<p class="pt-n">${icon('clock', 15)}Le propusiste ${v.porcentaje === null ? '' : `el ${pc(v.porcentaje)} para su empresa y `}el ${pc(v.porcentajeClub)} para el club. Esperas a que conteste · ${hace(p)}</p>`;
  return `<p class="pt-n ojo">${icon('chat', 15)}Te contesta: ${v.porcentaje === null ? 'no le encaja así' : `pide el ${pc(v.porcentaje)}`}.${v.nota ? ` «${esc(v.nota)}»` : ''}</p>`;
}
/** Lo que ve quien pasa el trabajo cuando Alex le propone algo: los números en euros y contestar con un toque. */
export function propuesta(p) {
  const v = p.pacto, d = p.datos;
  return `<article class="pacto"><header><img src="img/web/alex-perfil.webp" width="44" height="44" alt=""><span><b>Alex te propone esto</b><small>${esc(d.titulo)}</small></span></header>
    <ul>${v.porcentaje === null ? '' : `<li><b>${pc(v.porcentaje)}</b><small>para ti</small></li>`}<li><b>${pc(v.porcentajeClub)}</b><small>para el club</small></li></ul>
    <p>${cuentas(d.importe, v.porcentaje, v.porcentajeClub, 'ti')} Sin contar el IVA.</p>${v.nota ? `<q>${esc(v.nota)}</q>` : ''}
    <footer><button type="button" class="btn line sm" data-act="tr-otra" data-id="${esc(p.id)}"><span>Pedir otra cosa</span></button><button type="button" class="btn sm" data-act="tr-si" data-id="${esc(p.id)}"><span>Me parece bien</span><i class="chip">${icon('check', 14)}</i></button></footer></article>`;
}
export const otraModal = (p) => `<form class="hoja form ratef" data-form="tr-otra" data-id="${esc(p.id)}" novalidate><h2>¿Qué cambiarías?</h2>
    <p class="hint">Se lo decimos a Alex. Hasta que no estéis de acuerdo, el trabajo no se le pasa a nadie.</p>
    ${p.pacto.porcentaje === null ? '' : `<div class="tr-d"><label for="to-pct"><span>Lo que pides tú<small>Alex te propone el ${pc(p.pacto.porcentaje)}</small></span><span class="pct"><input id="to-pct" name="pct" type="text" inputmode="decimal" maxlength="5" value="${String(p.pacto.porcentaje).replace('.', ',')}"><em>%</em></span></label></div>`}
    <div class="f"><label for="to-nota">Dile por qué</label><textarea id="to-nota" name="nota" rows="3" maxlength="600" placeholder="El cliente es de siempre y ya le he hecho el presupuesto."></textarea></div>
    <p class="err" id="to-err" role="alert" hidden></p>
    <button class="btn block" type="submit"><span>Mandárselo a Alex</span></button></form>`;

/** Hoja de Alex. `id` es una petición que espera o un trabajo que ya está en Trabajos. */
export function delegarModal({ peticion, trabajo }) {
  const p = peticion && nube.admin.peticiones.find((x) => x.id === peticion), j = trabajo && job(trabajo);
  if (!p && !j) return '';
  const d = p ? { ...p.datos, autor: p.autor } : { titulo: j.title, gremio: j.gremio, zona: j.zona, importe: j.budget, modalidad: j.mode, porcentaje: j.commission, club: j.club, autor: j.by, invitado: j.invited, tipo: j.kind };
  const v = p?.pacto, tel = company(d.autor)?.phone;
  if (v) { d.porcentaje = v.porcentaje; d.club = v.porcentajeClub; }
  const autor = company(d.autor)?.name || p?.autorNombre || 'el socio', com = d.modalidad === 'comision', ahora = j?.assignedTo;
  const piden = j ? nube.admin.peticiones.filter((x) => x.tipo === 'oferta' && x.estado === 'pendiente' && x.datos?.trabajo === j.id).map((x) => x.autor) : [];
  const r = { obra: { gremio: d.gremio, zona: d.zona }, tomadaPor: [d.autor, ahora].filter(Boolean), interesados: [...(j ? j.applicants.map((a) => a.by) : []), ...piden], propuesto: d.invitado };
  return `<div class="hoja reparto trato" data-peticion="${esc(peticion || '')}" data-trabajo="${esc(trabajo || '')}" data-importe="${esc(d.importe || '')}" data-autor="${esc(autor)}" data-turno="${v?.turno || ''}" data-pide="${p?.datos.porcentaje ?? ''}" data-suyo="${v?.porcentaje ?? ''}" data-club="${v?.porcentajeClub ?? ''}">
    <h2>${ahora ? 'Cambiar quién lo hace' : p ? `Habla con ${esc(autor)}` : '¿Quién lo hace?'}</h2>
    <p class="hint"><b>${esc(d.titulo)}</b><br>${esc(gremio(d.gremio).name)} en ${esc(d.zona)}${d.importe ? ` · ${esc(d.importe)}` : ''}</p>
    <h3><i>1</i>${p ? 'Acordad cuánto se lleva cada uno' : 'Qué se lleva cada uno'}</h3>
    <div class="tr-d">
      ${com ? `<label for="tr-suyo"><span>${esc(autor)}<small>${d.porcentaje == null ? 'No ha dicho cuánto pide' : p ? (v ? (v.turno === 'alex' ? 'Es lo que te pide ahora' : `Al principio pidió el ${pc(p.datos.porcentaje ?? 0)}`) : 'Es lo que pide') : 'Por pasarlo'}</small></span><span class="pct"><input id="tr-suyo" type="text" inputmode="decimal" maxlength="5" value="${esc(d.porcentaje == null ? '' : String(d.porcentaje).replace('.', ','))}" data-trato><em>%</em></span></label>` : ''}
      <label for="tr-club"><span>El club<small>${com ? 'Aparte de lo otro' : 'Por ponerlos en contacto'}</small></span><span class="pct"><input id="tr-club" type="text" inputmode="decimal" maxlength="5" value="${esc(d.club == null ? '' : String(d.club).replace('.', ','))}" placeholder="0" data-trato><em>%</em></span></label>
    </div>
    <p class="tr-e" id="tr-e" aria-live="polite"></p>
    <p class="err" id="tr-err" role="alert" hidden></p>
    ${p ? `${v?.turno === 'alex' && v.nota ? `<p class="tr-q">«${esc(v.nota)}»</p>` : ''}<div class="tr-h"><p id="tr-h" aria-live="polite"></p>
      <button class="btn block" type="button" data-act="tr-proponer"><span>Proponérselo</span><i class="chip">${icon('arrow', 15)}</i></button>
      <div>${tel ? `<a class="btn line sm" href="tel:${esc(tel.replace(/[^+\d]/g, ''))}"><span>Llamarle</span></a>` : ''}<button class="btn line sm" type="button" data-act="message" data-id="${esc(d.autor)}"><span>Escribirle</span></button></div></div>` : ''}
    ${d.tipo === 'personal' ? `<p class="hint">${esc(autor)} busca gente. A una persona no se le puede cobrar por encontrarle empleo: si es para meterla en nómina, pon 0.</p>` : ''}
    <h3><i>2</i>${p ? 'Decide quién lo hace' : 'A quién se lo das'}</h3>
    ${p ? `<button class="tr-c" type="button" data-act="tr-preguntar"><i>${icon('megaphone', 20)}</i><span><b>Subirlo a la comunidad</b><small>Lo ven todos. Quien lo quiera te lo dice y eliges tú.</small></span>${icon('arrow', 18)}</button><p class="tr-o">O dáselo ya a una empresa</p>` : ''}
    ${listaSocios(r, 'tr-dar', { zona: d.zona, propuesto: d.invitado, vacio: 'Aún no hay más socios a quien dárselo.' })}
    ${ahora ? `<div class="tr-p"><span><b>Lo hace ${esc(company(ahora)?.name || 'un socio')}</b><small>Si solo quieres corregir los porcentajes, guárdalos. El contrato a medias se hace otra vez.</small></span><button class="btn line sm" type="button" data-act="tr-dar" data-uid="${esc(ahora)}"><span>Guardar porcentajes</span></button></div>` : ''}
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
  const { porcentaje, club, mal } = leer(h), e = h.querySelector('#tr-e');
  estado(h, porcentaje, club, !!mal);
  e.innerHTML = Number.isNaN(club) ? 'Pon lo que se lleva el club y te lo digo en euros.' : cuentas(h.dataset.importe, porcentaje > 0 && porcentaje <= 30 ? porcentaje : 0, club > 0 && club <= 30 ? club : 0, h.dataset.autor);
}
/** ¿Ha dicho que sí a lo que hay escrito ahora? Si Alex cambia un número, hay que volver a hablarlo. */
export const acordado = (h) => { const { porcentaje, club } = leer(h), n = (x) => (x === '' ? null : Number(x)), { turno, pide, suyo, club: c } = h.dataset; return !h.dataset.peticion || (turno === 'hecho' && n(suyo) === porcentaje && n(c) === club) || (n(pide) === porcentaje && club === 0); };
function estado(h, porcentaje, club, falta) {
  const t = h.querySelector('#tr-h'), b = h.querySelector('[data-act=tr-proponer]');
  if (!t) return;
  const { turno, autor, suyo, club: c } = h.dataset, igual = turno && (suyo === '' ? null : Number(suyo)) === porcentaje && Number(c) === club, si = !falta && acordado(h);
  h.classList.toggle('hablado', si);
  b.hidden = si || (turno === 'socio' && igual);
  b.firstElementChild.textContent = turno === 'alex' && igual ? 'Aceptar lo que pide' : turno ? 'Hacerle otra propuesta' : 'Proponérselo';
  t.innerHTML = si ? `${icon('check', 16)}<span>${turno === 'hecho' ? `${esc(autor)} está de acuerdo.` : 'Es justo lo que pide. No hace falta preguntarle.'}</span>`
    : turno === 'socio' && igual ? `${icon('clock', 16)}<span>Se lo has propuesto. Te aviso en cuanto conteste.</span>`
    : `${icon('chat', 16)}<span>${turno === 'alex' && igual ? `Te ha contestado. Si te encaja, dile que sí.` : `Se lo mando a ${esc(autor)} y te contesta con un toque.`}</span>`;
}
export const enCorto = (t, autor) => [t.porcentaje ? `${autor}: ${pc(t.porcentaje)}` : '', `Club: ${pc(t.club)}`].filter(Boolean).join('. ');
/** Lo que ve cada parte en la ficha del trabajo. */
export const tratoHtml = (j, autor) => { const t = trato(j, autor); return t ? `<p class="tr-e">${icon('euro', 17)}<span>${t}</span></p>` : ''; };
