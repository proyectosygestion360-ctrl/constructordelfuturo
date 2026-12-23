// Qué hace cada empresa y hasta dónde llega. Los mismos campos en el alta, en «Mi ficha» y en el chat.
import { GREMIOS, ZONAS, COMARCAS } from './data.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nombre = (id) => GREMIOS.find((g) => g.id === id)?.name || id;
const yCompleta = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);

/** Los municipios donde trabaja. Quien no lo ha dicho, solo el suyo. */
export const zonasDe = (c) => (c?.zonas?.length ? c.zonas : [c?.zona].filter(Boolean));
export const llega = (c, z) => c?.zona === z || zonasDe(c).includes(z);
/** Dicho en palabras: «toda Mallorca», «Llevant y Migjorn» o «Inca, Selva y 3 más». */
export function alcance(c) {
  const l = zonasDe(c);
  if (ZONAS.every((z) => l.includes(z))) return 'toda Mallorca';
  const enteras = COMARCAS.filter((k) => k.pueblos.length > 1 && k.pueblos.every((z) => l.includes(z)));
  const sueltos = l.filter((z) => !enteras.some((k) => k.pueblos.includes(z)));
  const t = [...sueltos.filter((z) => z === c.zona || z === 'Palma'), ...enteras.map((k) => k.name), ...sueltos.filter((z) => z !== c.zona && z !== 'Palma')];
  return t.length > 4 ? `${t.slice(0, 3).join(', ')} y ${t.length - 3} más` : yCompleta(t);
}
export const llegaLejos = (c) => zonasDe(c).length > 1;
/** «Hace de todo» cuando los ha marcado todos. */
export const oficios = (l = []) => (GREMIOS.every((g) => l.includes(g.id)) ? 'Hace de todo' : l.map(nombre).join(', '));

const chip = (id, name, value, on, texto) => `<label class="pick" for="${id}"><input type="checkbox" id="${id}" name="${name}" value="${esc(value)}" ${on ? 'checked' : ''}><span>${texto}</span></label>`;

/** Todos los oficios, para marcar uno, varios o todos de golpe. */
export const camposOficio = (pre, marcados = [], icono = () => '') => `<fieldset class="picks cg" data-cg>
    <legend>¿Qué trabajos haces? <small>Marca todos los que quieras</small></legend>
    <button type="button" class="pk" data-cg-todo aria-pressed="false">Lo hago todo</button>
    ${GREMIOS.map((g) => chip(`${pre}-g-${g.id}`, 'gremios', g.id, marcados.includes(g.id), `${icono(g.icon)}${esc(g.name)}`)).join('')}
  </fieldset>`;

/** Dónde está y hasta dónde se desplaza: toda la isla, por comarcas o pueblo a pueblo. */
export const camposZona = (pre, c = {}, { sinPueblo = false } = {}) => {
  const l = c.zonas || [];
  return `<fieldset class="cz" data-cz>
    ${sinPueblo ? `<input type="hidden" name="zona" value="${esc(c.zona)}">` : `<div class="f2">
      <div class="f"><label for="${pre}-prov">Provincia</label><input id="${pre}-prov" class="fijo-c" type="text" value="Islas Baleares" readonly tabindex="-1"></div>
      <div class="f"><label for="${pre}-zona">Tu municipio</label><select id="${pre}-zona" name="zona" required><option value="">Elige municipio</option>${ZONAS.map((z) => `<option ${z === c.zona ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>
    </div>`}
    <p class="cz-q" id="${pre}-zq">¿Hasta dónde te desplazas?</p>
    <div class="cz-g" role="group" aria-labelledby="${pre}-zq">
      <button type="button" class="cz-t" data-cz-k="*" aria-pressed="false"><b>Toda Mallorca</b></button>
      ${COMARCAS.map((k) => `<button type="button" data-cz-k="${k.id}" aria-pressed="false"><b>${esc(k.name)}</b><small>${esc(k.pista)}</small></button>`).join('')}
    </div>
    <details><summary>O elige pueblo a pueblo</summary><div class="picks">${ZONAS.map((z, i) => chip(`${pre}-z-${i}`, 'zonas', z, l.includes(z), esc(z))).join('')}</div></details>
    <p class="cz-r" data-cz-r aria-live="polite"></p>
  </fieldset>`;
};

/** Lo marcado en un formulario. Su municipio va siempre. */
export function leerCampos(form) {
  const d = new FormData(form), zona = d.get('zona') || '', z = new Set([zona, ...d.getAll('zonas')]);
  return { gremios: d.getAll('gremios'), zona, zonas: ZONAS.filter((x) => z.has(x)) };
}

/** Pone al día los botones de «todo» según lo que haya marcado debajo. */
export function alDia(raiz = document) {
  raiz.querySelectorAll('[data-cg]').forEach((f) => f.querySelector('[data-cg-todo]').setAttribute('aria-pressed', [...f.querySelectorAll('input')].every((x) => x.checked)));
  raiz.querySelectorAll('[data-cz]').forEach((f) => {
    const zona = f.querySelector('[name=zona]').value, on = new Set([...f.querySelectorAll('[name=zonas]:checked')].map((x) => x.value));
    const estado = (l) => { const n = l.filter((z) => on.has(z)).length; return n === l.length ? 'true' : n ? 'mixed' : 'false'; };
    f.querySelectorAll('[data-cz-k]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.czK === '*' ? String(estado(ZONAS) === 'true') : estado(COMARCAS.find((k) => k.id === b.dataset.czK).pueblos)));
    if (zona) on.add(zona);
    f.querySelector('[data-cz-r]').innerHTML = on.size ? `Trabajas en <b>${esc(alcance({ zona, zonas: [...on] }))}</b>.` : '';
  });
}

const cambia = (l, si) => l.forEach((x) => { if (x.checked !== si) { x.checked = si; x.dispatchEvent(new Event('input', { bubbles: true })); } });
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-cg-todo]'), k = e.target.closest('[data-cz-k]');
  if (t) cambia([...t.closest('[data-cg]').querySelectorAll('input')], t.getAttribute('aria-pressed') !== 'true');
  else if (k) {
    const pueblos = k.dataset.czK === '*' ? ZONAS : COMARCAS.find((x) => x.id === k.dataset.czK).pueblos;
    cambia([...k.closest('[data-cz]').querySelectorAll('[name=zonas]')].filter((x) => pueblos.includes(x.value)), k.getAttribute('aria-pressed') !== 'true');
  } else return;
  alDia((t || k).closest('form'));
});
document.addEventListener('input', (e) => { const f = e.target.closest?.('[data-cg], [data-cz]'); if (f) alDia(f.closest('form')); });
