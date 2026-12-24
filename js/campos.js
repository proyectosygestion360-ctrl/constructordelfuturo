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

/** Todos los oficios, para marcar uno, varios o todos de golpe. Cada uno lleva su círculo: vacío o con la marca. */
export const camposOficio = (pre, marcados = [], icono = () => '') => `<fieldset class="cg" data-cg>
    <legend>¿Qué trabajos haces? <small>Toca todos los que hagas</small></legend>
    <button type="button" class="pk" data-cg-todo aria-pressed="false"><span><b>Hago de todo</b></span></button>
    <div class="op">${GREMIOS.map((g) => chip(`${pre}-g-${g.id}`, 'gremios', g.id, marcados.includes(g.id), `<b>${esc(g.name)}</b>${icono(g.icon)}`)).join('')}</div>
  </fieldset>`;

const hasta = (pre, v, on, texto, pista, extra = '') => `<label class="pick" for="${pre}-h-${v}" ${extra}><input type="radio" id="${pre}-h-${v}" name="hasta" value="${v}" ${on ? 'checked' : ''}><span><b>${texto}${pista ? `<small>${pista}</small>` : ''}</b></span></label>`;

/** Dónde está y hasta dónde se desplaza: toda la isla, solo su pueblo o las zonas que elija. */
export const camposZona = (pre, c = {}, { sinPueblo = false } = {}) => {
  const l = c.zonas || [], modo = !l.length ? '' : ZONAS.every((z) => l.includes(z)) ? 'todo' : l.every((z) => z === c.zona) ? 'pueblo' : 'zonas';
  return `<fieldset class="cz" data-cz>
    ${sinPueblo ? `<input type="hidden" name="zona" value="${esc(c.zona)}">` : `<div class="f"><label for="${pre}-zona">¿En qué municipio estás? <small>Islas Baleares</small></label>
      <select id="${pre}-zona" name="zona" required><option value="">Toca aquí para elegir</option>${ZONAS.map((z) => `<option value="${esc(z)}" ${z === c.zona ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>`}
    <p class="cz-q" id="${pre}-zq">¿Hasta dónde vas a trabajar?</p>
    <div class="op uno" role="radiogroup" aria-labelledby="${pre}-zq">
      ${hasta(pre, 'todo', modo === 'todo', 'Toda Mallorca', '', 'data-cz-k="*"')}
      ${hasta(pre, 'pueblo', modo === 'pueblo', 'Solo en mi municipio', '')}
      ${hasta(pre, 'zonas', modo === 'zonas', 'Solo en algunas zonas', 'Ahora te dejamos elegirlas')}
    </div>
    <div class="cz-z" data-cz-z ${modo === 'zonas' ? '' : 'hidden'}>
      <p class="cz-q">Toca las zonas a las que vas</p>
      <div class="cz-g">${COMARCAS.map((k) => `<button type="button" data-cz-k="${k.id}" aria-pressed="false"><span><b>${esc(k.name)}<small>${esc(k.pista)}</small></b></span></button>`).join('')}</div>
      <details><summary>Prefiero elegir pueblo a pueblo</summary><div class="op">${ZONAS.map((z, i) => chip(`${pre}-z-${i}`, 'zonas', z, l.includes(z), `<b>${esc(z)}</b>`)).join('')}</div></details>
    </div>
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
    f.querySelectorAll('button[data-cz-k]').forEach((b) => b.setAttribute('aria-pressed', estado(COMARCAS.find((k) => k.id === b.dataset.czK).pueblos)));
    const modo = f.querySelector('[name=hasta]:checked')?.value;
    f.querySelector('[data-cz-z]').hidden = modo !== 'zonas';
    if (zona) on.add(zona);
    f.querySelector('[data-cz-r]').innerHTML = modo && on.size ? `Trabajas en <b>${esc(alcance({ zona, zonas: [...on] }))}</b>.` : '';
  });
}

const cambia = (l, si) => l.forEach((x) => { if (x.checked !== si) { x.checked = si; x.dispatchEvent(new Event('input', { bubbles: true })); } });
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-cg-todo]'), k = e.target.closest('button[data-cz-k]');
  if (t) cambia([...t.closest('[data-cg]').querySelectorAll('input')], t.getAttribute('aria-pressed') !== 'true');
  else if (k) {
    const pueblos = COMARCAS.find((x) => x.id === k.dataset.czK).pueblos;
    cambia([...k.closest('[data-cz]').querySelectorAll('[name=zonas]')].filter((x) => pueblos.includes(x.value)), k.getAttribute('aria-pressed') !== 'true');
  } else return;
  alDia((t || k).closest('form'));
});
document.addEventListener('input', (e) => {
  const f = e.target.closest?.('[data-cg], [data-cz]');
  if (!f) return;
  if (e.target.name === 'hasta') {
    const l = [...f.querySelectorAll('[name=zonas]')], v = e.target.value;
    if (v !== 'zonas') cambia(l, v === 'todo'); else if (l.every((x) => x.checked)) cambia(l, false);
  }
  alDia(f.closest('form'));
});
