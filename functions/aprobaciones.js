// El asistente personal de Alex: todo lo que un socio quiere publicar o mandar a otros pasa por aquí antes de salir.
//
//   1. El socio lo manda → se comprueba y se guarda como petición. Todavía no lo ve nadie más.
//   2. El asistente lo lee: qué quiere, si está bien y por qué.
//      Si es algo que puede salir solo, lo lee en la misma llamada: así tarda lo que tarde en leerlo y nada más.
//   3. Si Alex le ha dicho que ese tipo de cosa la lleve él solo y está limpia, sale. Si no, espera a que Alex toque «Aprobar».
//
// Alex manda siempre: cada tipo se pone en automático o a mano desde su panel. Lo que hace Alex sale directo.
// Quién hace cada trabajo (trabajos.js) y quién habla con quién (conversaciones.js) lo decide siempre Alex: hay una comisión de por medio.
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { logger } from 'firebase-functions';
import { createHash } from 'node:crypto';
import { db, admins, admin, conCorreo, ahora, verificada, texto, opcional, deLista, auditar, correosDe } from './base.js';
import { WEB_URL, enviar, enviarATodos, plantilla, esc } from './correo.js';
import { GREMIOS, ZONAS, leerZonas } from './club.js';
import { preguntar, calentar } from './gemini.js';
import { quedaIA, tapar } from './asistente.js';
import { REVISION, OFICIOS } from './saber.js';
import { alex, juntar, abierta, nombreDe } from './conversaciones.js';
import { suma, porPublicar, porContestar } from './puntos.js';
import { leerTrato, enLetra, puedeHacerlo, entregar, comoSeAcordo } from './trabajos.js';

/** Qué es cada petición: cómo se cuenta («Rosa quiere …»), y si al autor se le escribe cuando Alex la aprueba. */
export const TIPOS = {
  reunion: { quiere: 'convocar una reunión', ver: 'reuniones', escribe: 'Tu reunión ya está convocada' },
  publicacion: { quiere: 'publicar en la comunidad', ver: 'comunidad', escribe: 'Tu publicación ya se ve en la comunidad' },
  comentario: { quiere: 'comentar en la comunidad', ver: 'comunidad' },
  trabajo: { quiere: 'pasar un trabajo', ver: 'trabajos', escribe: 'Tu trabajo ya se ve en la comunidad' },
  oferta: { quiere: 'hacer un trabajo de otro socio', ver: 'mensajes', escribe: 'El club te da paso: ya podéis hablar' },
  conversacion: { quiere: 'hablar con otro socio', ver: 'mensajes', escribe: 'El club te da paso: ya podéis hablar' },
  valoracion: { quiere: 'valorar a otro socio', ver: 'socios' },
  ficha: { quiere: 'cambiar su ficha', ver: 'mi-ficha' },
  web: { quiere: 'publicar su página web', ver: 'mi-web', escribe: 'Tu página web ya está publicada' },
};
/** Lo que el asistente lleva solo mientras Alex no diga otra cosa: entrar en el club, completar la ficha y charlar en la comunidad. */
const SOLO = { alta: true, ficha: true, publicacion: true, comentario: true };
/** Lo que decide Alex siempre, diga lo que diga ese ajuste. */
const SIEMPRE_ALEX = ['trabajo', 'oferta', 'conversacion'];
export const llevaSolo = async (tipo) => !SIEMPRE_ALEX.includes(tipo) && ({ ...SOLO, ...(await db.doc('club/asistente').get()).data()?.solo })[tipo] === true;

/** Cómo se hace cada cosa una vez aprobada. Cada módulo apunta aquí la suya. */
export const HACER = {};

const MAX_ESPERANDO = 40;
const DIAS_GUARDADO = 90;
const corto = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
const huella = (...x) => createHash('sha256').update(x.join('|')).digest('hex').slice(0, 20);

/**
 * Lo que manda un socio. Si es Alex, se hace al momento. Si no, queda esperando.
 * `vista` es lo que se le enseña a Alex; `clave` evita mandar dos veces lo mismo.
 */
export async function pedir(a, tipo, datos, vista, clave = '') {
  if (a.token.rol === 'admin') return { ok: true, ...(await HACER[tipo](a.uid, datos)) };
  const ref = db.collection('aprobaciones');
  const mias = (await ref.where('autor', '==', a.uid).where('estado', '==', 'pendiente').get()).docs.map((d) => d.data());
  const unica = `${tipo}:${clave || huella(JSON.stringify(datos))}`;
  if (mias.some((x) => x.clave === unica)) throw new HttpsError('already-exists', 'Ya lo has mandado y el club lo está revisando. Si quieres cambiarlo, retíralo y mándalo otra vez.');
  if (mias.length >= MAX_ESPERANDO) throw new HttpsError('resource-exhausted', 'Tienes muchas cosas por revisar. Espera a que el club las vea.');
  const [ficha, solo] = await Promise.all([db.doc(`socios/${a.uid}`).get(), llevaSolo(tipo)]);
  const p = {
    tipo, autor: a.uid, autorNombre: ficha.data()?.nombre || 'Un socio', datos, clave: unica, estado: 'pendiente', creada: ahora(), ...(solo ? { enMano: true } : {}),
    vista: { titulo: corto(vista.titulo, 160), texto: opcional(vista.texto, 4000), puntos: (vista.puntos || []).filter(Boolean).map((p) => corto(p, 300)).slice(0, 12), fotos: vista.fotos || [] },
  };
  const r = await ref.add(p);
  if (!solo) return { ok: true, pendiente: true, solo: false, id: r.id };
  const como = await atender(r, p, 15000).catch((e) => { logger.warn('Lo leerá el segundo intento', { tipo, error: String(e.message).slice(0, 200) }); return ''; });
  if (!como) await r.update({ enMano: false }).catch(() => null); // que lo coja ya el segundo intento
  return como === 'sale' ? { ok: true, id: r.id } : { ok: true, pendiente: true, solo: !como, id: r.id };
}

// ── Lo que el asistente mira ────────────────────────────────────────────

const T = (extra = {}) => ({ type: 'STRING', ...extra });
export const ESQUEMA_REVISION = {
  type: 'OBJECT', required: ['consejo', 'resumen', 'motivo'], propertyOrdering: ['resumen', 'motivo', 'consejo'],
  properties: { resumen: T(), motivo: T(), consejo: T({ enum: ['aprobar', 'mirar', 'no'] }) },
};
const minutos = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));

/** Señalar a alguien delante de todos (que no paga, que debe, que estafa) no sale solo nunca, aunque lo diga con educación: puede acabar en una denuncia. */
export const senala = (t) => /(?:^|[^a-záéíóúñü])(?:estaf(?:a|as|an|ó|aron|ado|ador|adores|adora|adoras)|moros[oa]s?|ladr[oó]n(?:es|a|as)?|sinverg[uü]enzas?|caraduras?|no (?:me |nos |le |les |te )?(?:han? )?pag(?:a|an|ó|aron|ado|aba|aban))(?![a-záéíóúñü])|(?:^|[^a-záéíóúñü])(?:me|nos|le|les) deb(?:e|en|ía|ían) (?:\d|dinero|pasta|una? |la |el |varias |tres |dos )/i.test(t);
/** Lo que se comprueba sin IA, porque no puede fallar: datos personales a la vista y reuniones que se pisan. */
async function avisoFijo({ tipo, datos, vista, autor }) {
  if (['publicacion', 'comentario', 'trabajo', 'oferta', 'conversacion', 'valoracion'].includes(tipo)) {
    const t = `${vista.titulo} ${vista.texto}`;
    if (/\b[A-Z]{2}\d{2}(?: ?\d{4}){5}\b/.test(t)) return 'Lleva un número de cuenta a la vista.';
    const x = tapar(t).match(/\[(correo|teléfono|documento)\]/)?.[1];
    if (x) return `Lleva un ${{ correo: 'correo', teléfono: 'teléfono', documento: 'DNI' }[x]} ${['oferta', 'conversacion'].includes(tipo) ? ': podrían hablar por fuera' : ' a la vista de todos'}.`;
  }
  if (['publicacion', 'comentario'].includes(tipo) && senala(`${vista.titulo} ${vista.texto}`)) return 'Dice que alguien no paga, debe dinero o engaña. Míralo antes de que salga.';
  if (tipo === 'reunion') {
    // Solo se cuentan las abiertas: las privadas de otros no se le enseñan a nadie, tampoco a Alex.
    const dia = (await db.collection('eventos').where('fecha', '==', datos.fecha).get()).docs.map((d) => d.data());
    const [ini, fin] = [minutos(datos.hora), minutos(datos.hora) + datos.dura];
    const choca = dia.find((e) => !e.cancelada && (['todos', 'club'].includes(e.para) || e.autor === autor && e.para !== 'yo') && minutos(e.hora) < fin && minutos(e.hora) + (e.dura || 60) > ini);
    if (choca) return `A esa hora ya hay otra: «${corto(choca.titulo, 60)}», a las ${choca.hora}.`;
  }
  return '';
}

/** Lo que recibe la IA: qué quiere hacer y el texto, sin el nombre de quien lo manda y con teléfonos y correos tapados. */
export const paraIA = (tipo, vista) => tapar(`${tipo === 'alta' ? 'Alguien quiere entrar en el club' : `Un socio quiere ${TIPOS[tipo].quiere}`}.\n${vista.titulo ? `Título: ${vista.titulo}\n` : ''}${(vista.puntos || []).map((p) => `- ${p}`).join('\n')}\n${vista.texto ? `Texto: ${vista.texto}` : ''}${vista.fotos?.length ? `\nLleva ${vista.fotos.length} ${vista.fotos.length === 1 ? 'foto' : 'fotos'}, en orden.` : ''}`);

/** Las fotos tal como están guardadas, para que el asistente también las vea. Si falta alguna, nulo. */
async function verFotos(l) {
  try {
    return await Promise.all(l.slice(0, 12).map(async (u) => {
      const f = getStorage().bucket().file(rutaDe(u));
      const [[meta], [datos]] = await Promise.all([f.getMetadata(), f.download()]);
      return { mimeType: meta.contentType || 'image/jpeg', data: datos.toString('base64') };
    }));
  } catch (e) { logger.warn('No he podido abrir las fotos', { error: String(e.message).slice(0, 200) }); return null; }
}

const mirar = async (tipo, vista, espera = 25000, fotos = []) => ((await quedaIA()) ? preguntar('revisar', { sistema: REVISION, esquema: ESQUEMA_REVISION, espera, mensajes: [{ de: 'persona', t: paraIA(tipo, vista), fotos }] }) : null);

/** Junta lo que dice la IA con lo comprobado. Sin IA, siempre lo mira Alex. */
export function juicio(r, aviso = '') {
  if (!r || !['aprobar', 'mirar', 'no'].includes(r.consejo)) return { consejo: 'mirar', resumen: '', motivo: aviso || 'No he podido leerlo bien. Míralo tú.' };
  return { consejo: aviso && r.consejo === 'aprobar' ? 'mirar' : r.consejo, resumen: corto(r.resumen, 160), motivo: aviso || corto(r.motivo, 200) };
}

/** Lee una petición. La que puede llevar solo, sale; las demás avisan a Alex. Con prisa, si la IA no contesta a tiempo se deja para `revisarPeticion`. */
async function atender(ref, p, prisa = 0) {
  const fotos = await verFotos(p.vista.fotos);
  const [aviso, r, solo] = await Promise.all([avisoFijo(p), mirar(p.tipo, p.vista, prisa || 40000, fotos || []), llevaSolo(p.tipo)]);
  if (prisa && !r) return '';
  const j = juicio(r, aviso || (fotos ? '' : 'No he podido abrir las fotos. Míralas tú.'));
  await db.doc(`revisiones/${ref.id}`).set({ ...j, tipo: p.tipo, autor: p.autor, cuando: ahora(), caduca: Timestamp.fromMillis(Date.now() + 2 * DIAS_GUARDADO * 864e5) });
  if (solo && j.consejo === 'aprobar') {
    try { await hacer(ref, 'asistente'); return 'sale'; } catch (err) { logger.warn('El asistente no ha podido hacerlo solo', { tipo: p.tipo, error: String(err.message).slice(0, 200) }); }
  }
  await avisarAlex(p, j);
  return 'espera';
}

/** Lo que decide Alex lo lee aquí. Lo demás ya se está leyendo en la llamada que lo mandó: solo entra si aquella no ha podido. */
export const revisarPeticion = onDocumentCreated({ document: 'aprobaciones/{id}', timeoutSeconds: 180, ...conCorreo }, async (e) => {
  const p = e.data?.data(), ref = e.data?.ref;
  if (p?.estado !== 'pendiente') return;
  for (let i = 0; p.enMano && i < 25; i++) {
    await new Promise((ok) => setTimeout(ok, i ? 1000 : 300));
    const [x, r] = await Promise.all([ref.get(), db.doc(`revisiones/${ref.id}`).get()]);
    if (!x.exists || x.data().estado !== 'pendiente' || r.exists) return;
    if (x.data().enMano === false) break;
  }
  await atender(ref, p);
});

/** Un correo con lo que espera. Si llegan muchas cosas seguidas no manda uno por cada una: el panel las tiene todas. */
async function avisarAlex(p, j) {
  const freno = db.doc('limites/aviso-alex');
  const manda = await db.runTransaction(async (tx) => {
    const t = (await tx.get(freno)).data()?.t?.toMillis?.() || 0;
    // Una reunión, un trabajo o algo que no ve claro avisa siempre; lo demás, como mucho cada 15 minutos.
    if (Date.now() - t < 15 * 6e4 && !['reunion', 'trabajo', 'oferta', 'conversacion', 'web'].includes(p.tipo) && j.consejo === 'aprobar') return false;
    tx.set(freno, { t: ahora() });
    return true;
  });
  if (!manda) return;
  const n = (await db.collection('aprobaciones').where('estado', '==', 'pendiente').count().get()).data().count;
  await enviar({
    a: admins(), asunto: `${p.autorNombre} quiere ${TIPOS[p.tipo].quiere}`,
    html: plantilla({
      titulo: p.tipo === 'trabajo' ? 'Te pasan un trabajo' : 'Tu asistente te pide el visto bueno',
      parrafos: [
        `<b>${esc(p.autorNombre)}</b> quiere ${TIPOS[p.tipo].quiere}${p.vista.titulo ? `: <b>${esc(p.vista.titulo)}</b>` : ''}.`,
        ...(p.vista.puntos.length ? [p.vista.puntos.map(esc).join('<br>')] : []), ...(p.vista.texto ? [`«${esc(p.vista.texto.slice(0, 400))}${p.vista.texto.length > 400 ? '…' : ''}»`] : []),
        `<b>${CONSEJO[j.consejo]}</b> ${esc(j.motivo)}`,
        ...(n > 1 ? [`En total tienes ${n} cosas esperando.`] : []),
      ],
      boton: { texto: p.tipo === 'trabajo' ? 'Hablar el porcentaje' : 'Aprobar o rechazar', url: `${WEB_URL.value()}/#asistente` }, pie: 'Nadie lo ve hasta que tú lo decidas.',
    }),
  });
}
const CONSEJO = { aprobar: 'Yo lo aprobaría.', mirar: 'Míralo bien.', no: 'Yo no lo aprobaría.' };

/** Ejecuta lo pedido, una sola vez. Si algo ha cambiado y ya no se puede, vuelve a quedar esperando con el motivo. */
async function hacer(ref, por, trato = {}) {
  const p = await db.runTransaction(async (tx) => {
    const x = (await tx.get(ref)).data();
    // Si se quedó a medias (el servidor se cortó), a los 3 minutos se puede volver a intentar.
    const colgada = x?.estado === 'haciendo' && Date.now() - (x.desde?.toMillis?.() || 0) > 3 * 6e4;
    if (x?.estado !== 'pendiente' && !colgada) throw new HttpsError('failed-precondition', 'Esto ya está decidido.');
    tx.update(ref, { estado: 'haciendo', desde: ahora(), fallo: FieldValue.delete() });
    return x;
  });
  try {
    const autor = (await db.doc(`usuarios/${p.autor}`).get()).data();
    if (!['socio', 'moderador'].includes(autor?.rol)) throw new HttpsError('failed-precondition', 'Quien lo pidió ya no está en el club. Recházalo.');
    Object.assign(p.datos, trato);
    const r = await HACER[p.tipo](p.autor, p.datos, por);
    await ref.update({ estado: 'aprobada', por, decidida: ahora(), caduca: caduca(), hecho: r?.id || '' });
  } catch (e) {
    await ref.update({ estado: 'pendiente', fallo: e instanceof HttpsError ? e.message : 'No se ha podido hacer. Prueba otra vez.' });
    throw e;
  }
  return p;
}
const caduca = () => Timestamp.fromMillis(Date.now() + DIAS_GUARDADO * 864e5);

/** Las fotos de una publicación que no sale se borran. */
async function limpiarFotos(p) {
  if (p.tipo === 'publicacion' && p.datos.id) await getStorage().bucket().deleteFiles({ prefix: `foro/${p.autor}/${p.datos.id}` }).catch(() => null);
  if (p.tipo === 'ficha') await Promise.all([p.datos.logo, p.datos.portada, ...(p.datos.fotosMas || [])].filter(Boolean).map((u) => getStorage().bucket().file(rutaDe(u)).delete().catch(() => null)));
}
/** De la dirección de una foto a su sitio en el almacén. */
export const rutaDe = (u) => { try { return decodeURIComponent(new URL(u).pathname.split('/o/')[1] || ''); } catch { return ''; } };

/** Alex decide: una o varias a la vez. */
export const decidirPeticion = onCall({ timeoutSeconds: 120, ...conCorreo }, async (req) => {
  const a = admin(req);
  const ids = [...new Set((Array.isArray(req.data?.ids) ? req.data.ids : [req.data?.id]).filter((x) => typeof x === 'string' && /^[\w-]{1,64}$/.test(x)))].slice(0, 50);
  if (!ids.length) throw new HttpsError('invalid-argument', 'No sé cuál dices.');
  const si = deLista(req.data?.decision, ['aprobar', 'rechazar'], 'decisión') === 'aprobar';
  const motivo = si ? '' : texto(req.data?.motivo, 'motivo', { min: 5, max: 300 });
  let hechas = 0; const fallos = [];
  for (const id of ids) {
    const ref = db.doc(`aprobaciones/${id}`);
    try {
      let p;
      if (si) {
        const x = (await ref.get()).data(), trato = x?.tipo === 'trabajo' ? leerTrato(req.data?.trato, x.datos.modalidad) : {};
        if (trato.para) await puedeHacerlo(trato.para, x.autor);
        if (x?.tipo === 'trabajo' && x.estado === 'pendiente') trato.acuerdo = comoSeAcordo(x, trato, req.data?.trato?.hablado);
        p = await hacer(ref, a.uid, trato);
      }
      else {
        p = await db.runTransaction(async (tx) => {
          const x = (await tx.get(ref)).data();
          if (x?.estado !== 'pendiente') throw new HttpsError('failed-precondition', 'Esto ya está decidido.');
          tx.update(ref, { estado: 'rechazada', por: a.uid, motivo, decidida: ahora(), caduca: caduca() });
          return x;
        });
        await limpiarFotos(p);
      }
      hechas++;
      await auditar(a.uid, si ? 'peticion-aprobada' : 'peticion-rechazada', { uid: p.autor, tipo: p.tipo });
      await contarAutor(p, si, motivo);
    } catch (e) {
      if (!(e instanceof HttpsError)) logger.error('Decidir petición', e);
      fallos.push(e instanceof HttpsError ? e.message : 'No se ha podido hacer. Prueba otra vez.');
    }
  }
  if (!hechas) throw new HttpsError('failed-precondition', fallos[0]);
  return { ok: true, hechas, fallos };
});

async function contarAutor(p, si, motivo) {
  const t = TIPOS[p.tipo];
  if (si && (!t.escribe || (p.tipo === 'trabajo' && p.datos.para))) return; // si ya lo hace alguien, se lo cuenta `entregar`
  const [email] = await correosDe([p.autor]);
  await enviar({
    a: email, asunto: si ? t.escribe : 'El club no ha aprobado lo que mandaste',
    html: plantilla({
      titulo: si ? t.escribe : 'Esta vez no sale',
      parrafos: [`Querías ${t.quiere}${p.vista.titulo ? `: <b>${esc(p.vista.titulo)}</b>` : ''}.`, si && p.tipo === 'trabajo' ? `Ya lo ven todos los socios. Quien lo quiera lo pide, y el club elige a uno. ${esc(enLetra(p.datos, 'Tu empresa'))}` : si ? 'El club lo ha visto y le ha dado el visto bueno.' : `El club lo ha visto y te dice: «${esc(motivo)}»`, ...(si ? [] : ['Puedes cambiarlo y mandarlo otra vez, o contestar a este correo.'])],
      boton: { texto: si ? 'Verlo' : 'Entrar en la plataforma', url: `${WEB_URL.value()}/#${t.ver}` },
    }),
  });
}

/** Quien lo mandó se arrepiente antes de que Alex lo vea. */
export const retirarPeticion = onCall(async (req) => {
  const a = verificada(req);
  const ref = db.doc(`aprobaciones/${texto(req.data?.id, 'petición', { max: 64 }).replace(/[^\w-]/g, '')}`);
  const p = await db.runTransaction(async (tx) => {
    const x = (await tx.get(ref)).data();
    if (!x || x.autor !== a.uid) throw new HttpsError('not-found', 'Eso ya no está.');
    if (x.estado !== 'pendiente') throw new HttpsError('failed-precondition', 'El club ya lo ha visto.');
    tx.delete(ref); tx.delete(db.doc(`revisiones/${ref.id}`));
    return x;
  });
  await limpiarFotos(p);
  return { ok: true };
});

// ── Lo que se manda desde la comunidad, los trabajos y la ficha ─────────

export function socioActivo(req) {
  const a = verificada(req);
  if (!['socio', 'moderador', 'admin'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Solo para socios del club.');
  return a;
}
const idDe = (v, campo) => { const s = texto(v, campo, { max: 64 }); if (!/^[\w-]+$/.test(s)) throw new HttpsError('invalid-argument', `Revisa el campo «${campo}».`); return s; };
/** Solo fotos subidas a la carpeta de esa misma persona. */
const fotosDe = (l, carpeta, max) => (Array.isArray(l) ? l : []).filter((u) => typeof u === 'string' && u.length < 700 && /^https?:\/\/(firebasestorage\.googleapis\.com|127\.0\.0\.1:\d+|localhost:\d+)\//.test(u) && rutaDe(u).startsWith(carpeta)).slice(0, max);
const CATEGORIAS = { presentaciones: 'Presentaciones', obras: 'Obras', dudas: 'Dudas', agenda: 'Agenda', compras: 'Compras', avisos: 'Avisos del club' };

const LEER = {
  async publicacion(a, d) {
    const categoria = deLista(d.categoria, Object.keys(CATEGORIAS), 'dónde lo publicas');
    if (categoria === 'avisos' && !['admin', 'moderador'].includes(a.token.rol)) throw new HttpsError('permission-denied', 'Los avisos los escribe el equipo.');
    const id = idDe(d.id, 'publicación');
    if ((await db.doc(`foro/${id}`).get()).exists) throw new HttpsError('already-exists', 'Eso ya está publicado.');
    const datos = { id, categoria, texto: texto(d.texto, 'texto', { min: 10, max: 4000 }), fotos: fotosDe(d.fotos, `foro/${a.uid}/`, 6) };
    return [datos, { titulo: CATEGORIAS[categoria], texto: datos.texto, fotos: datos.fotos }, id];
  },
  async comentario(a, d) {
    const datos = { post: idDe(d.post, 'publicación'), texto: texto(d.texto, 'comentario', { max: 1500 }) };
    const p = (await db.doc(`foro/${datos.post}`).get()).data();
    if (!p) throw new HttpsError('not-found', 'Esa publicación ya no está.');
    return [datos, { titulo: '', texto: datos.texto, puntos: [`Contesta a: «${corto(p.texto, 140)}»`] }];
  },
  async trabajo(a, d) {
    const modalidad = deLista(d.modalidad, ['comision', 'socio'], 'cómo lo pasas');
    const pct = d.porcentaje === null || d.porcentaje === '' ? NaN : Number(d.porcentaje), club = Number(d.club);
    const datos = {
      tipo: deLista(d.tipo, ['paso', 'personal'], 'qué buscas'), titulo: texto(d.titulo, 'título', { min: 6, max: 120 }), detalle: texto(d.detalle, 'detalle', { min: 20, max: 3000 }),
      gremio: deLista(d.gremio, GREMIOS, 'oficio'), zona: deLista(d.zona, ZONAS, 'municipio'), modalidad, porcentaje: modalidad === 'comision' && pct >= 0 && pct <= 30 ? pct : null,
      fecha: opcional(d.fecha, 80), importe: opcional(d.importe, 80), invitado: d.invitado ? idDe(d.invitado, 'socio') : '',
      ...(a.token.rol === 'admin' ? { porcentajeClub: club >= 0 && club <= 30 ? club : 0 } : {}), // el del club solo lo pone Alex
    };
    const inv = datos.invitado ? (await db.doc(`socios/${datos.invitado}`).get()).data() : null;
    return [datos, { titulo: datos.titulo, texto: datos.detalle, puntos: [`${datos.tipo === 'personal' ? 'Busca gente' : 'Pasa una obra'}: ${OFICIOS[datos.gremio]} en ${datos.zona}`, datos.importe && `Dinero: ${datos.importe}`, datos.fecha && `Empieza: ${datos.fecha}`,
      modalidad === 'socio' ? 'El cliente sigue siendo suyo y contrata a quien lo haga' : datos.porcentaje === null ? 'No ha dicho qué porcentaje pide' : datos.porcentaje ? `Pide el ${datos.porcentaje} %` : 'No pide nada a cambio', inv && `Le gustaría que lo hiciera ${inv.nombre}`] }];
  },
  async oferta(a, d) {
    const id = idDe(d.trabajo, 'trabajo'), t = (await db.doc(`trabajos/${id}`).get()).data();
    if (!t) throw new HttpsError('not-found', 'Ese trabajo ya no está.');
    if (t.autor === a.uid) throw new HttpsError('failed-precondition', 'Este trabajo lo has publicado tú.');
    if (t.estado !== 'abierto') throw new HttpsError('failed-precondition', 'Este trabajo ya lo hace otro socio.');
    const datos = { trabajo: id, mensaje: texto(d.mensaje, 'mensaje', { min: 10, max: 1500 }) };
    return [datos, { titulo: t.titulo, texto: datos.mensaje, puntos: [`Lo pasa ${await nombreDe(t.autor)}`, t.importe && `Dinero: ${t.importe}`, t.porcentaje ? `Comisión: ${t.porcentaje} %` : ''] }, id];
  },
  async conversacion(a, d) {
    const para = idDe(d.para, 'socio'), s = (await db.doc(`socios/${para}`).get()).data();
    if (!s || s.estado !== 'activo' || para === a.uid) throw new HttpsError('not-found', 'Ese socio ya no está.');
    if (para === await alex()) throw new HttpsError('failed-precondition', 'Al club le puedes escribir directamente.');
    if (await abierta(a.uid, para)) throw new HttpsError('already-exists', 'Ya podéis hablar: está en Mensajes.');
    const datos = { para, mensaje: texto(d.mensaje, 'para qué', { min: 10, max: 1500 }) };
    return [datos, { titulo: `Con ${s.nombre}`, texto: datos.mensaje }, para];
  },
  async ficha(a, d) {
    const ref = db.doc(`socios/${a.uid}`), s = (await ref.get()).data();
    if (!s) throw new HttpsError('failed-precondition', 'Primero crea la ficha de tu empresa.');
    const c = d.campos && typeof d.campos === 'object' ? leerCampos(d.campos) : {};
    // Estar libre o no lo cambia cada uno al momento: no hay nada que revisar.
    const libre = { ...(typeof d.disponible === 'boolean' ? { disponible: d.disponible } : {}) };
    if (Object.keys(libre).length) await ref.update({ ...libre, actualizado: ahora() });
    if (d.campos && !Array.isArray(d.campos.zonas)) delete c.zonas; // quien tenga la web abierta de antes no borra las suyas
    const datos = Object.fromEntries(Object.entries(c).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(s[k] ?? (Array.isArray(v) ? [] : typeof v === 'number' ? 0 : ''))));
    const [logo] = fotosDe([d.logo], `socios/${a.uid}/`, 1), [portada] = fotosDe([d.portada], `socios/${a.uid}/`, 1), fotosMas = fotosDe(d.fotosMas, `socios/${a.uid}/`, 12);
    if (logo) datos.logo = logo;
    if (portada) datos.portada = portada;
    if (fotosMas.length) datos.fotosMas = fotosMas;
    if (!Object.keys(datos).length) return null;
    return [datos, {
      titulo: '', texto: datos.sobre || '', fotos: [logo, portada, ...fotosMas].filter(Boolean),
      puntos: [...Object.entries(datos).filter(([k]) => CAMPOS[k] && k !== 'sobre').map(([k, v]) => `${CAMPOS[k]}: ${k === 'gremios' ? v.map((g) => OFICIOS[g]).join(', ') : k === 'zonas' && v.length === ZONAS.length ? 'toda Mallorca' : Array.isArray(v) ? v.join(', ') : v || '(lo quita)'}`), logo && 'Cambia su logo o su foto', portada && 'Cambia su portada', fotosMas.length && `Añade ${fotosMas.length} ${fotosMas.length === 1 ? 'foto' : 'fotos'} de obras`],
    }];
  },
};
const CAMPOS = { nombre: 'Nombre', tipo: 'Es', gremios: 'Oficios', sistemas: 'Formas de construir', zona: 'Municipio', zonas: 'Trabaja en', tamano: 'Personas', anos: 'Años', web: 'Web', telefono: 'Teléfono', sobre: 'Descripción', servicios: 'Servicios', estadoAgenda: 'Disponibilidad' };
function leerCampos(d) {
  const gremios = Array.isArray(d.gremios) ? [...new Set(d.gremios)].slice(0, GREMIOS.length) : [];
  if (!gremios.length || gremios.some((g) => !GREMIOS.includes(g))) throw new HttpsError('invalid-argument', 'Elige al menos un oficio.');
  const lista = (l, n, max) => (Array.isArray(l) ? l : []).slice(0, n).map((x) => opcional(x, max)).filter(Boolean);
  return {
    nombre: texto(d.nombre, 'nombre de empresa', { min: 2, max: 80 }), tipo: deLista(d.tipo, ['empresa', 'autonomo'], 'tipo'), gremios, sistemas: lista(d.sistemas, 7, 40), zona: deLista(d.zona, ZONAS, 'municipio'), zonas: leerZonas(d),
    tamano: opcional(d.tamano, 10), anos: Math.max(0, Math.min(99, parseInt(d.anos, 10) || 0)), web: opcional(d.web, 120), telefono: opcional(d.telefono, 30), sobre: opcional(d.sobre, 1500), servicios: lista(d.servicios, 8, 80), estadoAgenda: opcional(d.estadoAgenda, 30) || 'Disponible',
  };
}

/** La puerta de entrada de la comunidad, los trabajos y la ficha. */
export const proponer = onCall({ timeoutSeconds: 90, ...conCorreo }, async (req) => {
  const a = socioActivo(req);
  if (req.data?.tipo === 'hola') { await calentar(); return { ok: true }; } // al entrar en la plataforma: despierta al servidor para que lo siguiente vaya rápido
  const tipo = deLista(req.data?.tipo, Object.keys(LEER), 'qué quieres hacer');
  const l = await LEER[tipo](a, req.data?.datos || {});
  return l ? pedir(a, tipo, ...l) : { ok: true };
});

HACER.publicacion = async (uid, { id, ...d }) => {
  await db.doc(`foro/${id}`).create({ autor: uid, ...d, creado: ahora(), likes: 0, comentarios: 0 });
  const r = porPublicar(id, d);
  if (r) await suma(uid, ...r);
  return { id };
};
HACER.comentario = async (uid, d) => {
  const p = db.doc(`foro/${d.post}`), x = (await p.get()).data();
  if (!x) throw new HttpsError('not-found', 'Esa publicación ya no está.');
  const { id } = await p.collection('comentarios').add({ autor: uid, post: d.post, texto: d.texto, creado: ahora() });
  const r = porContestar(d.post, d.texto, x.autor, uid);
  if (r) await suma(uid, ...r);
  await teContestan(x.autor, uid, d).catch((e) => logger.warn('Aviso de comentario', { error: String(e.message).slice(0, 200) }));
  return { id };
};
/** A quien publicó le llega un correo cuando le contestan. Si no ha vuelto a entrar desde el último, como mucho uno cada tres horas. */
export async function teContestan(autor, quien, { post, texto: t }, firma) {
  if (!autor || autor === quien) return;
  const freno = db.doc(`limites/contestan_${autor}`), u = (await db.doc(`usuarios/${autor}`).get()).data();
  if (!u?.email || u.avisos?.comunidad === false) return;
  const manda = await db.runTransaction(async (tx) => {
    const antes = (await tx.get(freno)).data()?.t?.toMillis?.() || 0, vino = Date.parse(u.avisos?.comunidadVista || '') || 0;
    if (Date.now() - antes < 3 * 36e5 && vino < antes) return false;
    tx.set(freno, { t: ahora(), post, caduca: Timestamp.fromMillis(Date.now() + 2 * 864e5) });
    return true;
  });
  if (!manda) return;
  const nombre = firma || await nombreDe(quien);
  await enviar({ a: u.email, asunto: `${nombre} te ha contestado en la comunidad`, html: plantilla({ titulo: `${esc(nombre)} te ha contestado`, parrafos: [`«${esc(t.slice(0, 300))}${t.length > 300 ? '…' : ''}»`], boton: { texto: 'Verlo y contestar', url: `${WEB_URL.value()}/#comunidad` } }) });
}
/** Un trabajo nuevo en la comunidad: correo a los de ese oficio que llegan a ese municipio. */
async function avisarOficio(id, uid, d, menos) {
  const l = (await db.collection('socios').where('estado', '==', 'activo').where('gremios', 'array-contains', d.gremio).get()).docs
    .filter((x) => ![uid, menos].includes(x.id) && (x.data().zona === d.zona || (x.data().zonas || []).includes(d.zona))).map((x) => x.id);
  const us = await Promise.all(l.map((u) => db.doc(`usuarios/${u}`).get()));
  const correos = us.map((x) => x.data()).filter((u) => u?.email && u.rol !== 'admin' && u.avisos?.solicitudes !== false).map((u) => u.email);
  await enviarATodos(correos, { asunto: `Trabajo de ${OFICIOS[d.gremio].toLowerCase()} en ${d.zona}: ${d.titulo}`, html: plantilla({
    titulo: 'Hay un trabajo <b>de lo tuyo</b>', parrafos: [`<b>${esc(d.titulo)}</b><br>${[d.zona, d.importe, d.fecha && `Empieza: ${d.fecha}`].filter(Boolean).map(esc).join(' · ')}`, `«${esc(d.detalle.slice(0, 300))}${d.detalle.length > 300 ? '…' : ''}»`, 'Si lo quieres, dilo en la ficha del trabajo. El club elige quién lo hace.'],
    boton: { texto: 'Ver el trabajo', url: `${WEB_URL.value()}/#trabajo-${id}` } }) });
}
HACER.trabajo = async (uid, { invitado, para, ...d }, por) => {
  const va = !para && invitado && invitado !== uid && (await db.doc(`socios/${invitado}`).get()).exists;
  const { id } = await db.collection('trabajos').add({ autor: uid, ...d, ...(va ? { invitado } : {}), estado: 'abierto', creado: ahora() });
  await suma(uid, 'pasar', id);
  if (!para) await avisarOficio(id, uid, d, va ? invitado : '').catch((e) => logger.warn('Aviso de trabajo', { error: String(e.message).slice(0, 200) }));
  if (para) { await entregar(id, { para, porcentaje: d.porcentaje, porcentajeClub: d.porcentajeClub }, por); return { id }; }
  if (va) {
    // Se le avisa, pero no se abre conversación: si le interesa, lo dice y Alex les da paso.
    const [email] = await correosDe([invitado]), nombre = await nombreDe(uid);
    if (uid === await alex()) await juntar(uid, invitado, `Te propongo este trabajo: «${d.titulo}» (${[d.importe, d.zona].filter(Boolean).join(', ')}). Está en Trabajos con todos los detalles.`);
    await enviar({ a: email, asunto: `${nombre} te propone un trabajo`, html: plantilla({ titulo: 'Te proponen un trabajo', parrafos: [`<b>${esc(nombre)}</b> ha pensado en ti para <b>${esc(d.titulo)}</b>${d.importe ? ` (${esc(d.importe)})` : ''}, en ${esc(d.zona)}.`, 'Si te interesa, dilo en el trabajo. El club elige quién lo hace.'], boton: { texto: 'Ver el trabajo', url: `${WEB_URL.value()}/#trabajo-${id}` } }) });
  }
  return { id };
};
HACER.oferta = async (uid, d) => {
  const ref = db.doc(`trabajos/${d.trabajo}`), t = (await ref.get()).data();
  if (t?.estado !== 'abierto') throw new HttpsError('failed-precondition', 'Ese trabajo ya no está abierto.');
  await ref.collection('ofertas').doc(uid).set({ de: uid, autorTrabajo: t.autor, trabajo: d.trabajo, mensaje: d.mensaje, cuando: '', creado: ahora() });
  await presentar(uid, t.autor, d.mensaje, t.titulo);
  return { id: d.trabajo };
};
HACER.conversacion = async (uid, d) => {
  await presentar(uid, d.para, d.mensaje);
  return { id: d.para };
};
/** Alex ha dicho que sí: se abre la conversación con lo que quería decir y se avisa a la otra persona. */
async function presentar(de, para, mensaje, trabajo = '') {
  await juntar(de, para, mensaje, trabajo);
  if (para === await alex()) return; // lo acaba de aprobar él
  const [[email], nombre] = await Promise.all([correosDe([para]), nombreDe(de)]);
  await enviar({ a: email, asunto: trabajo ? `${nombre} quiere hacer tu trabajo` : `${nombre} quiere hablar contigo`, html: plantilla({
    titulo: trabajo ? 'Un socio quiere hacer tu trabajo' : 'Un socio quiere hablar contigo',
    parrafos: [trabajo ? `<b>${esc(nombre)}</b> quiere hacer <b>${esc(trabajo)}</b>. El club os da paso para hablarlo antes de decidir.` : `<b>${esc(nombre)}</b> quiere hablar contigo y el club os da paso.`, `«${esc(mensaje)}»`],
    boton: { texto: 'Abrir la conversación', url: `${WEB_URL.value()}/#chat-${de}` },
  }) });
}
HACER.ficha = async (uid, { fotosMas, ...d }) => {
  const ref = db.doc(`socios/${uid}`);
  await db.runTransaction(async (tx) => {
    const s = (await tx.get(ref)).data();
    if (!s) throw new HttpsError('failed-precondition', 'Esa ficha ya no está.');
    tx.update(ref, { ...d, ...(fotosMas ? { fotos: [...(s.fotos || []), ...fotosMas].slice(0, 12) } : {}), actualizado: ahora() });
  });
  return { id: uid };
};

// ── Altas ───────────────────────────────────────────────────────────────

const plano = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
/**
 * ¿Entra sola? Sí, salvo que Alex haya puesto las altas a mano, que ya haya un socio con ese nombre
 * o que salte a la vista que no es una empresa de verdad (insultos, letras al azar, publicidad).
 * Si la IA no contesta, entra: Alex se entera igual y la puede quitar.
 */
export async function mirarAlta(uid, f) {
  if (!(await llevaSolo('alta'))) return { entra: false, motivo: 'Has pedido decidir tú las altas.' };
  const igual = (await db.collection('socios').get()).docs.find((d) => d.id !== uid && plano(d.data().nombre) === plano(f.nombre));
  if (igual) return { entra: false, motivo: `Ya hay un socio que se llama «${corto(igual.data().nombre, 80)}».` };
  const r = await mirar('alta', { titulo: f.nombre, puntos: [f.tipo === 'autonomo' ? 'Es autónomo' : 'Es empresa', `Oficio: ${f.gremios.map((g) => OFICIOS[g]).join(', ')}`, `Municipio: ${f.zona}`, f.web && `Web: ${f.web}`], texto: f.sobre }, 6000);
  return r?.consejo === 'no' ? { entra: false, motivo: corto(r.motivo, 200) } : { entra: true, motivo: '' };
}
