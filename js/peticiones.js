// Lo que los socios mandan y pasa por el asistente de Alex.
// Alex ve la bandeja y decide; cada socio ve lo suyo mientras espera.
import { state, me, company, job } from './store.js';
import { encajeHtml } from './encaje.js';
import { icon, esc, avatar, ago } from './ui.js';
import { nube } from './nube.js';
import { esfera } from './chat.js';
import { comoVa, propuesta } from './trato.js';

/** quiere: «Rosa quiere…» · mio: cómo lo ve quien lo mandó · ver: en qué pantallas le sale. */
const TIPOS = {
  reunion: { quiere: 'convocar una reunión', mio: 'Tu reunión', ic: 'handshake', ver: ['reuniones', 'calendario'] },
  publicacion: { quiere: 'publicar en la comunidad', mio: 'Tu publicación', ic: 'chat', ver: ['comunidad'] },
  comentario: { quiere: 'comentar en la comunidad', mio: 'Tu comentario', ic: 'chat', ver: ['comunidad'] },
  trabajo: { quiere: 'pasar un trabajo', mio: 'Tu trabajo', ic: 'briefcase', ver: ['trabajos'], elige: true },
  oferta: { quiere: 'hacer un trabajo de otro socio', mio: 'Quieres hacer un trabajo', ic: 'briefcase', ver: ['trabajos', 'trabajo', 'mensajes'], paso: true },
  conversacion: { quiere: 'hablar con otro socio', mio: 'Hablar con un socio', ic: 'chat', ver: ['mensajes'], paso: true },
  valoracion: { quiere: 'valorar a otro socio', mio: 'Tu valoración', ic: 'star', ver: ['trabajos', 'trabajo'] },
  ficha: { quiere: 'cambiar su ficha', mio: 'Los cambios de tu ficha', ic: 'user', ver: ['mi-ficha'] },
  web: { quiere: 'publicar su página web', mio: 'Tu página web', ic: 'web', ver: ['mi-web', 'mi-ficha'] },
};
export const sabe = (p) => TIPOS[p.tipo];
const reciente = (f, min) => Date.now() - new Date(f).getTime() < min * 6e4;

// ── Quien lo manda ──────────────────────────────────────────────────────

const VISTAS = 'club-vistas';
const vistas = () => { try { return JSON.parse(localStorage.getItem(VISTAS) || '[]'); } catch { return []; } };
export const darPorVista = (id) => { try { localStorage.setItem(VISTAS, JSON.stringify([...vistas(), id].slice(-60))); } catch { /* sin sitio: volverá a salir */ } };

const esperan = (p) => ['pendiente', 'haciendo'].includes(p.estado);
/** Lo mío que espera, y lo que Alex no ha aprobado esta semana y aún no he dicho «Vale». */
const mias = () => nube.peticiones.filter((p) => sabe(p) && (esperan(p) || (p.estado === 'rechazada' && reciente(p.decidida, 7 * 1440) && !vistas().includes(p.id))));

const fila = (p) => {
  const no = p.estado === 'rechazada', t = (['publicacion', 'comentario'].includes(p.tipo) && p.vista?.texto) || p.vista?.titulo || p.vista?.texto || '';
  return `<li class="${no ? 'no' : ''}"><i>${icon(no ? 'x' : sabe(p).ic, 17)}</i><span><b>${sabe(p).mio}${t && p.tipo !== 'ficha' ? `: ${esc(t.length > 70 ? `${t.slice(0, 68).trimEnd()}…` : t)}` : ''}</b>
      <small>${no ? `El club no lo ha aprobado: «${esc(p.motivo)}»` : reciente(p.creada, 1) && !p.pacto && !sabe(p).elige ? 'Lo está leyendo el asistente' : `${sabe(p).elige ? (p.pacto?.turno === 'hecho' ? 'Estáis de acuerdo. El club busca quién lo hace' : p.pacto ? 'Has pedido otra cosa. El club te contesta aquí' : 'El club lo mira y te propone cuánto se lleva cada uno') : 'Pendiente de que el club lo revise'} · ${ago(p.creada).toLowerCase()}`}</small></span>
      <button type="button" class="textlink" data-act="${no ? 'pt-vale' : 'pt-retirar'}" data-id="${esc(p.id)}">${no ? 'Vale' : 'Retirar'}</button></li>`;
};
/** La tira que ve cada socio en la pantalla donde lo mandó. En el inicio salen todas. */
export function tira(ruta, id) {
  if (nube.rol === 'admin') return '';
  const pr = ['panel', 'trabajos', 'comunidad'].includes(ruta) ? propuestas().map(propuesta).join('') : '';
  return pr + lista(ruta, id);
}
/** Alex ha propuesto unos porcentajes y me toca contestar. */
export const propuestas = () => nube.peticiones.filter((p) => p.tipo === 'trabajo' && p.estado === 'pendiente' && p.pacto?.turno === 'socio');
function lista(ruta, id) {
  const l = mias().filter((p) => p.pacto?.turno !== 'socio' || p.estado !== 'pendiente').filter((p) => (ruta === 'panel' || sabe(p).ver.includes(ruta)) && (ruta !== 'trabajo' || [p.datos?.trabajo, p.datos?.id].includes(id)));
  if (!l.length) return '';
  const ver = l.slice(0, ruta === 'panel' ? 2 : 8);
  return `<ul class="pt-mias" aria-label="Lo que has mandado">${ver.map(fila).join('')}${l.length > ver.length ? `<li class="mas"><small>Y ${l.length - ver.length} más esperando.</small></li>` : ''}</ul>`;
}
/** Si ya he mandado algo sobre este trabajo o esta persona y aún no hay respuesta. */
export const esperando = (tipo, id) => nube.peticiones.find((p) => p.tipo === tipo && esperan(p) && [p.datos?.trabajo, p.datos?.id, ...(tipo === 'conversacion' ? [p.datos?.para] : [])].includes(id)) || null;
/** Esto no se aprueba: Alex elige quién lo hace. */
export const conElegir = (p) => !!sabe(p)?.elige;
/** Aprobar esto es dejar que dos socios hablen. */
export const daPaso = (id) => !!TIPOS[nube.admin.peticiones.find((p) => p.id === id)?.tipo]?.paso;
/** Qué decir al mandar algo. */
export const enviado = (r, hecho, paso) => (!r?.pendiente ? hecho : paso === 'elige' ? 'Trabajo subido. El club te propone cuánto se lleva cada uno y busca quién lo hace.' : paso ? 'Enviado. Te avisamos en cuanto podáis hablar.' : r.solo ? 'Enviado. El asistente lo mira y sale en unos segundos.' : 'Enviado. Sale en cuanto el club lo revise.');

// ── La bandeja de Alex ──────────────────────────────────────────────────

const altas = () => nube.admin.usuarios.filter((x) => x.estado === 'pendiente');
export const porDecidir = () => (nube.rol === 'admin' ? nube.admin.peticiones.filter((p) => esperan(p) && sabe(p)).sort((a, b) => a.creada.localeCompare(b.creada)) : []);
/** Lo que le toca a Alex. Si espera a que un socio le conteste, no cuenta. */
const leToca = (p) => p.pacto?.turno !== 'socio';
export const cuantas = () => (nube.rol === 'admin' ? porDecidir().filter(leToca).length + altas().length : 0);

export const CONSEJO = { aprobar: ['si', 'Yo lo aprobaría'], mirar: ['ojo', 'Míralo bien'], no: ['no', 'Yo no lo aprobaría'] };
export const consejo = (p) => nube.admin.revisiones[p.id];
/** Las que se pueden aprobar de golpe. Un trabajo no: hay que elegir quién lo hace y cuánto se lleva el club. */
const buenas = () => porDecidir().filter((p) => !['trabajo', 'oferta'].includes(p.tipo) && consejo(p)?.consejo === 'aprobar' && !p.fallo && p.estado === 'pendiente');

function dice(p) {
  const r = consejo(p);
  if (!r) return `<div class="pt-dice ${reciente(p.creada, 2) ? 'lee' : 'ojo'}">${esfera()}<p><b>${reciente(p.creada, 2) ? 'Lo estoy leyendo…' : 'No he podido leerlo'}</b>${reciente(p.creada, 2) ? '' : 'Míralo tú.'}</p></div>`;
  const [cls, c] = CONSEJO[r.consejo] || CONSEJO.mirar, t = r.consejo === 'aprobar' && sabe(p).elige ? 'Está todo claro' : c;
  return `<div class="pt-dice ${cls}">${esfera()}<p><b>${t}</b>${esc(r.motivo)}</p></div>`;
}
export const botones = (p) => (sabe(p).elige ? `<button class="btn sm" type="button" data-act="tr-abrir" data-peticion="${esc(p.id)}"><span>${{ hecho: 'Elegir quién lo hace', socio: 'Abrir', alex: 'Contestarle' }[p.pacto?.turno] || 'Hablar el porcentaje'}</span></button>`
  : `<button class="btn sm ${p.tipo === 'oferta' ? 'line' : ''}" type="button" data-act="pt-si" data-id="${esc(p.id)}"><span>${sabe(p).paso ? 'Que hablen' : 'Aprobar'}</span>${p.tipo === 'oferta' ? '' : `<i class="chip">${icon('check', 14)}</i>`}</button>${p.tipo === 'oferta' ? `<button class="btn sm" type="button" data-act="tr-abrir" data-trabajo="${esc(p.datos?.trabajo)}"><span>Dárselo</span></button>` : ''}`);
function carta(p, corta) {
  const c = company(p.autor), v = p.vista || {};
  return `<article class="${corta ? 'ncard pide-n' : 'pt-c'}" data-pt="${esc(p.id)}">
    ${corta ? `<a class="nar" href="#asistente" aria-label="Verlo entero">${icon('arrow', 18)}</a>` : ''}<header><a href="#socio-${esc(p.autor)}" aria-label="Ver la ficha de ${esc(p.autorNombre)}">${c ? avatar(c, 'sm') : ''}</a><span><b>${esc(p.autorNombre)}</b><small>quiere ${sabe(p).quiere} · ${ago(p.creada).toLowerCase()}</small></span></header>
    ${v.titulo ? `<h3>${esc(v.titulo)}</h3>` : ''}
    ${v.puntos?.length ? `<ul>${(corta ? v.puntos.slice(0, 2) : v.puntos).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${v.texto ? `<p class="pt-t">${esc(v.texto)}</p>` : ''}
    ${v.fotos?.length && !corta ? `<div class="pt-f">${v.fotos.map((f, i) => `<a href="${esc(f)}" target="_blank" rel="noopener"><img src="${esc(f)}" alt="Foto ${i + 1} de lo que manda" loading="lazy"></a>`).join('')}</div>` : v.fotos?.length ? `<p class="pt-n">${icon('image', 14)}Lleva ${v.fotos.length} ${v.fotos.length === 1 ? 'foto' : 'fotos'}</p>` : ''}
    ${p.fallo ? `<p class="pt-fallo">${icon('clock', 15)}No se ha podido aprobar: ${esc(p.fallo)}</p>` : ''}
    ${p.tipo === 'oferta' && job(p.datos?.trabajo) ? encajeHtml(c, job(p.datos.trabajo)) : ''}
    ${p.pacto ? comoVa(p) : dice(p)}
    ${p.tipo === 'oferta' ? `<p class="pt-n">${icon('chat', 15)}Dáselo ya, o deja que hablen antes, contigo dentro.</p>` : sabe(p).paso ? `<p class="pt-n">${icon('chat', 15)}Si dices que sí, se abre una conversación entre los dos, contigo dentro.</p>` : ''}
    <footer><button class="btn line sm" type="button" data-act="pt-no" data-id="${esc(p.id)}"><span>Rechazar</span></button>${botones(p)}</footer>
  </article>`;
}
/** En el inicio: las primeras, resumidas. */
export const cartasInicio = () => porDecidir().slice(0, 8).map((p) => carta(p, true)).join('');
/** Entera, arriba del todo en la pantalla del asistente. `altasHtml`: las altas que no ha dejado pasar solas. */
export function bandeja(altasHtml) {
  const l = porDecidir().sort((a, c) => leToca(c) - leToca(a)), n = cuantas(), b = buenas();
  return `<section class="pt-b" aria-labelledby="pt-h"><header><h2 id="pt-h">${n ? `Te toca decidir <em class="as-c">${n}</em>` : 'No tienes nada que decidir'}</h2>
      ${b.length > 1 ? `<button class="btn dark sm" type="button" data-act="pt-todas" data-ids="${b.map((p) => esc(p.id)).join(' ')}"><span>Aprobar las ${b.length} que veo bien</span></button>` : ''}</header>
    ${n || l.length ? `<p class="hint">${n ? 'Nadie lo ve hasta que tú lo decidas.' : 'Esperas a que te contesten.'}</p>${altasHtml ? `<div class="ngrid">${altasHtml}</div>` : ''}${l.length ? `<div class="pt-g">${l.map((p) => carta(p)).join('')}</div>` : ''}`
    : '<p class="hint">Cuando un socio quiera pasar un trabajo, hacer el de otro o hablar con alguien, sale aquí con mi consejo. También te llega un correo.</p>'}
  </section>`;
}

export const noModal = (p) => `<form data-form="pt-no" data-id="${esc(p.id)}" class="form ratef" novalidate>
    <h2>¿Por qué no?</h2>
    <p class="hint">A ${esc(p.autorNombre)} le llega por correo, de tu parte.</p>
    <div class="pt-r">${(RAZONES[p.tipo] || RAZONES.otra).map((t) => `<button type="button" class="chipf" data-act="pt-razon">${t}</button>`).join('')}</div>
    <div class="f"><label for="pt-motivo">Dile el motivo</label><textarea id="pt-motivo" name="motivo" rows="3" maxlength="300" required></textarea></div>
    <p class="err" id="pt-err" role="alert" hidden></p>
    <button class="btn block" type="submit"><span>Rechazar y avisar</span></button>
  </form>`;
const RAZONES = {
  reunion: ['Ese día ya hay otra reunión. Prueba con otra fecha.', 'Falta decir bien dónde es.', 'Llámame y lo organizamos juntos.'],
  trabajo: ['Falta contar mejor el trabajo.', 'Pon un presupuesto aproximado.', 'Llámame y lo vemos.'],
  oferta: ['Este trabajo ya lo tengo hablado con otra empresa.', 'No es para tu oficio o tu zona.', 'Llámame y lo vemos.'],
  conversacion: ['Cuéntame mejor para qué es.', 'Llámame y os pongo en contacto yo.', 'Ahora mismo no puede con más obra.'],
  valoracion: ['Cuenta qué pasó, sin insultos.', 'Llámame y lo hablamos antes.'],
  otra: ['No tiene que ver con el club.', 'Quita los datos personales y mándalo otra vez.', 'Dilo de otra manera, con respeto.'],
};

/** Lo que Alex deja en manos del asistente. */
const MANDOS = [
  ['Entrar', [['alta', 'Dar de alta a quien se apunta', 'Entra solo y te aviso. Si algo huele mal, te lo dejo a ti.'], ['ficha', 'Cambios en su ficha y fotos', 'Miro que las fotos sean de obras y no haya nada raro.']]],
  ['Comunidad', [['publicacion', 'Publicaciones', 'Presentaciones, obras y dudas.'], ['comentario', 'Comentarios', 'Las respuestas a lo que publica otro.'], ['foro', 'Contestar en la comunidad', 'A los pocos minutos, si tú no has contestado. Sale como «Asistente de Alex», con la marca IA.', 'Yo contesto', 'No contesto']]],
  ['Lo demás', [['valoracion', 'Valoraciones', 'Las estrellas y lo que cuentan.'], ['web', 'Páginas web', 'La página pública de cada empresa.'], ['cartas', 'Tus cartas a los nuevos', 'Cuatro correos de tu parte en sus dos primeras semanas.', 'Encendidas', 'Apagadas']]],
];
const DE_SERIE = { alta: true, ficha: true, publicacion: true, comentario: true, foro: true, cartas: true };
export const lleva = (k) => ({ ...DE_SERIE, ...nube.admin.solo })[k] === true;
export const mandos = () => `<article class="neo block pt-m"><h2>Qué hago yo solo</h2>
    <p class="hint">Encendido: si lo veo bien, sale sin molestarte. Lo que no vea claro te lo paso siempre. Quién hace cada trabajo y quién habla con quién lo decides siempre tú.</p>
    <div>${MANDOS.map(([t, l]) => `<fieldset><legend>${t}</legend>${l.map(([k, n, p, si = 'Yo solo', no = 'Decides tú']) => `<label for="so-${k}"><span><b>${n}</b><small>${p}</small></span><em>${lleva(k) ? si : no}</em><span class="switch"><input id="so-${k}" type="checkbox" data-solo="${k}" ${lleva(k) ? 'checked' : ''}><i></i></span></label>`).join('')}</fieldset>`).join('')}</div><button type="button" class="btn line sm" data-act="cartas-ver"><span>Leer tus cartas</span><i class="chip">${icon('mail', 14)}</i></button></article>`;

/** Lo último que ha decidido Alex. Lo que saca solo el asistente se cuenta aparte (js/hecho.js). */
export function decididas() {
  const l = nube.admin.peticiones.filter((p) => ['aprobada', 'rechazada'].includes(p.estado) && p.por !== 'asistente' && sabe(p)).sort((a, b) => (b.decidida || '').localeCompare(a.decidida || '')).slice(0, 8);
  if (!l.length) return '';
  return `<article class="neo block"><h2>Lo que has decidido tú</h2><ul class="pt-u">${l.map((p) => `<li><i class="${p.estado === 'aprobada' ? 'si' : 'no'}">${icon(p.estado === 'aprobada' ? 'check' : 'x', 14)}</i><span><b>${esc(p.autorNombre)}</b> ${p.estado === 'aprobada' ? 'pudo' : 'no pudo'} ${sabe(p).quiere}${p.vista?.titulo && p.tipo !== 'publicacion' ? `: ${esc(p.vista.titulo)}` : ''}<small>${p.estado === 'rechazada' ? `Lo rechazaste tú: «${esc(p.motivo)}»` : 'Lo aprobaste tú'} · ${ago(p.decidida).toLowerCase()}</small></span></li>`).join('')}</ul></article>`;
}

/** Mientras se aprueba, cada uno ve en su propia ficha los cambios que ha mandado. */
export function conLoMio(c) {
  const u = state.me;
  if (!u || c.id !== u) return c;
  for (const { datos: d } of nube.peticiones.filter((p) => p.tipo === 'ficha' && esperan(p)).sort((a, b) => a.creada.localeCompare(b.creada))) {
    const pon = { nombre: 'name', tipo: 'type', gremios: 'gremios', sistemas: 'sistemas', zona: 'zona', zonas: 'zonas', tamano: 'size', anos: 'years', web: 'web', telefono: 'phone', sobre: 'about', servicios: 'services', estadoAgenda: 'status', logo: 'logo', portada: 'cover' };
    for (const [k, v] of Object.entries(d || {})) if (pon[k]) c[pon[k]] = v;
  }
  return c;
}
