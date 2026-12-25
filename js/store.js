// Estado de la demo. Se guarda en el navegador de quien la usa (localStorage).
// Cuando haya base de datos real, este es el único archivo que cambia.
import { seed, PLANS } from './data.js';

const KEY = 'cdc:v2';
const valid = (s) => s && s.v === 2 && Array.isArray(s.companies) && Array.isArray(s.posts) && Array.isArray(s.clientReqs);

/** Quien guardó la demo antes de que hubiera calendario recibe las citas de ejemplo. */
const conAgenda = (s) => { if (!Array.isArray(s.events)) s.events = seed().events; return s; };

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (valid(s)) return conAgenda(s);
    }
    return migrate();
  } catch {
    return null;
  }
}

/** Quien creó su ficha en la primera versión de la demo la conserva. */
function migrate() {
  const old = JSON.parse(localStorage.getItem('cdc:v1') || 'null');
  const mine = old?.companies?.find((c) => c.id === old.me);
  if (!mine) return null;
  const s = seed();
  if (s.companies.some((c) => c.id === mine.id)) return null;
  const { ciudad, provincia, ...rest } = mine;
  s.companies.push({ ...rest, zona: 'Palma', sistemas: ['tradicional'], signed: mine.joined, signedBy: '' });
  s.me = mine.id;
  return s;
}

export let state = load() || seed();
state.contratos ||= [];   // la demo no firma contratos

/** Con base de datos real no se guarda nada en el navegador: lo guarda el servidor. */
export const modo = { real: false };

/** Guarda. Devuelve false si el navegador no deja (por ejemplo, sin espacio). */
export function save() {
  if (modo.real) return true;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function adopt(data) {
  if (valid(data)) { state = conAgenda(data); state.contratos ||= []; }
}

export function reset() {
  state = seed();
  state.contratos = [];
  save();
}

/* ---------- lecturas ---------- */
/** El equipo del club no tiene ficha de empresa: escribe y convoca como «El Club del Constructor». */
export const clubComo = (id) => ({
  id, name: 'El Club del Constructor', club: true, type: 'empresa', gremios: [], sistemas: [], services: [], gallery: [], zona: 'Mallorca',
  size: '', years: 0, plan: 'vip', verified: true, available: true, status: '', about: '', web: '', phone: '', logo: 'img/emblema-128.png', cover: null, estado: 'activo', joined: '',
});
const equipo = (id) => (id && (state.equipo || []).includes(id) ? clubComo(id) : null);
export const me = () => state.companies.find((c) => c.id === state.me) || equipo(state.me);
export const company = (id) => state.companies.find((c) => c.id === id) || equipo(id);
export const job = (id) => state.jobs.find((j) => j.id === id) || null;
export const post = (id) => state.posts.find((p) => p.id === id) || null;
export const clientReq = (id) => state.clientReqs.find((r) => r.id === id) || null;
export const reviewsOf = (id) => state.reviews.filter((r) => r.to === id).sort((a, b) => b.date.localeCompare(a.date));

/** 0 = Gratis, 1 = Premium, 2 = VIP, 3 = Total. */
export const nivelPlan = (c = me()) => PLANS.find((p) => p.id === c?.plan)?.level ?? 0;
/** Lo que puede ver: quien se ha ganado el turno con sus puntos ve los clientes como un Premium. */
export const level = (c = me()) => Math.max(nivelPlan(c), c?.id === state.me && state.turnoHasta > Date.now() ? 1 : 0);

/** A cada cliente le llama una sola empresa: la que elige el club. */
export const MAX_TAKERS = 1;
/** Horas que una solicitud nueva es solo para VIP. */
export const EARLY_HOURS = 48;
export const earlyLeft = (r) => (r.early ? Math.ceil(EARLY_HOURS - (Date.now() - new Date(r.date).getTime()) / 36e5) : 0);

export function rating(id) {
  const rs = state.reviews.filter((r) => r.to === id);
  if (!rs.length) return { avg: 0, n: 0 };
  return { avg: rs.reduce((s, r) => s + r.stars, 0) / rs.length, n: rs.length };
}

/** Un socio entra "en revisión" si tiene 3 o más valoraciones y su media no llega a 3. */
export function underReview(id) {
  const r = rating(id);
  return r.n >= 3 && r.avg < 3;
}

/** Alex: la única cuenta con la que cualquiera habla sin pedir paso. Solo existe con la base de datos real. */
export const soyAlex = () => !!state.alex && state.me === state.alex;
/** ¿Me puedo escribir con esta persona? En la demo, con todas. */
export const hablamos = (id) => !modo.real || soyAlex() || id === state.alex || !!threadWith(id)?.abierta;

export function threadWith(otherId, create = false) {
  const mine = state.me;
  let t = state.threads.find((x) => x.id === otherId || (x.a === mine && x.b === otherId) || (x.a === mine && x.b === otherId) || (x.b === mine && x.a === otherId));
  if (!t && create) {
    t = { id: 't' + Date.now().toString(36), a: mine, b: otherId, msgs: [], abierta: true };
    state.threads.push(t);
  }
  return t || null;
}

export function myThreads() {
  const mine = state.me;
  return state.threads
    .filter((t) => t.a === mine || t.b === mine || (t.tres && soyAlex()))
    .map((t) => {
      const last = t.msgs[t.msgs.length - 1] || null, deOtros = t.a !== mine && t.b !== mine;
      return { ...t, other: deOtros ? t.id : t.a === mine ? t.b : t.a, deOtros, last, unread: !!last && last.from !== mine && (t.seen || 0) < t.msgs.length };
    })
    .sort((x, y) => (y.last?.date || '').localeCompare(x.last?.date || ''));
}

export function completeness(c) {
  const checks = [
    [!!c.about && c.about.length > 40, 'Cuenta qué haces'],
    [c.services.length >= 2, 'Añade tus servicios'],
    [!!c.logo, 'Pon tu foto o tu logo'],
    [!!c.cover, 'Sube una foto de portada'],
    [c.gallery.length >= 2, 'Sube fotos de tus obras'],
    [!!c.web, 'Pon tu página web'],
    [!!c.phone, 'Pon un teléfono'],
  ];
  const done = checks.filter(([ok]) => ok).length;
  return { pct: Math.round((done / checks.length) * 100), todo: checks.filter(([ok]) => !ok).map(([, t]) => t) };
}

/* ---------- utilidades ---------- */
export function slug(text) {
  return String(text)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'socio';
}

export function uniqueId(base, list) {
  let id = base, n = 2;
  while (list.some((x) => x.id === id)) id = `${base}-${n++}`;
  return id;
}
