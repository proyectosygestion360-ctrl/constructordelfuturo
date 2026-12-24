// Deja lista la ficha de Alex Castells (Proyectos y Gestión 360) y su página web en su propia cuenta de administración.
// Se ejecuta en cada despliegue, pero solo actúa la primera vez: lo que él cambie después no se toca.
// Solo lleva datos comprobados: lo que cuenta él en su vídeo, lo que publica su empresa y su domicilio.
// La firma de las 10 normas no se pone aquí: la hace él al entrar, con un toque.
// Además escribe la portada de cada página de empresa encendida (título para Google y WhatsApp) y las añade al mapa de la web.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { TITULAR } from '../js/legal.js';

const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const PROYECTO = process.env.PROJECT;
const correos = (process.env.ADMINS || '').split(',').filter(Boolean);
if (!PROYECTO) { console.log('Sin proyecto: nada que hacer.'); process.exit(0); }
initializeApp({ projectId: PROYECTO });
const db = getFirestore();
const SLUG = 'proyectos-y-gestion-360';

const FICHA = {
  nombre: 'Proyectos y Gestión 360', tipo: 'empresa',
  gremios: ['reformas', 'obra-nueva', 'albanileria', 'cubiertas', 'piscinas', 'estructuras'], sistemas: ['tradicional'],
  zona: 'Costitx', tamano: '', anos: 32, web: '', telefono: '',
  sobre: 'Soy Alex Castells y llevo más de 32 años en la construcción. Empecé de peón, seguí con reformas de baños y he llegado a construir casas de alto nivel en Son Vida. Fundé El Club del Constructor para que las empresas de Mallorca nos ayudemos y el cliente quede contento.',
  servicios: ['Reformas de viviendas', 'Baños y cocinas', 'Construcción de casas', 'Tejados y fachadas', 'Piscinas', 'Impermeabilizaciones', 'Locales y oficinas', 'Reformas de comunidades'],
  disponible: true, estadoAgenda: 'Disponible', logo: '/img/web/alex-perfil.webp', portada: '', fotos: [],
};

async function cuenta() {
  // La cuenta de la empresa es la que lleva su nombre; si no hay ninguna, la primera de administración.
  const marca = TITULAR.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/,?\s*s\.?l\.?$/, '').replace(/[^a-z0-9]/g, '');
  const mail = correos.find((c) => c.replace(/[^a-z0-9]/g, '').includes(marca)) || correos[0];
  return mail ? getAuth().getUserByEmail(mail).then((u) => u.uid, () => null) : null;
}

const hecho = db.doc('sistema/ficha-fundador');
const uid = (await hecho.get()).exists ? null : await cuenta();
if (uid) {
  const u = db.doc(`usuarios/${uid}`), s = db.doc(`socios/${uid}`), p = db.doc(`paginas/${SLUG}`);
  const [ficha, pagina] = [await s.get(), await p.get()];
  const lote = db.batch();
  if (!ficha.exists) {
    lote.set(s, { ...FICHA, plan: 'vip', orden: 20, valoracion: { suma: 0, n: 0 }, estado: 'activo', verificado: true, sinFirma: true, pagina: SLUG, creado: FieldValue.serverTimestamp(), actualizado: FieldValue.serverTimestamp() });
    lote.set(u, { plan: 'vip', estado: 'activo', alta: FieldValue.serverTimestamp() }, { merge: true });
  } else if (!ficha.data().pagina) lote.update(s, { pagina: SLUG });
  if (!pagina.exists) lote.set(p, { uid, activa: true, frase: 'Tu casa, en manos de alguien con *32 años* de oficio', fondo: 'claro', color: 'ambar', actualizado: FieldValue.serverTimestamp() });
  lote.set(hecho, { uid, cuando: FieldValue.serverTimestamp() });
  await lote.commit();
  console.log('::notice title=Fundador::Ficha y página web creadas');
} else console.log('::notice title=Fundador::Ficha y página ya estaban (o no hay cuenta todavía)');

// ── Portadas de las páginas encendidas ──────────────────────────────────
const raiz = new URL('../', import.meta.url);
const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const base = readFileSync(new URL('empresa/index.html', raiz), 'utf8');
// SALIDA permite probarlo en otra carpeta sin tocar la web.
const salida = process.env.SALIDA ? pathToFileURL(`${process.env.SALIDA}/`) : raiz;
let sitemap = readFileSync(new URL('sitemap.xml', raiz), 'utf8').replace(/\s*<url><loc>[^<]*\/empresa\/[^<]*<\/loc>.*?<\/url>/g, '');
let n = 0;
mkdirSync(new URL('empresa/', salida), { recursive: true });
for (const d of (await db.collection('paginas').where('activa', '==', true).get()).docs) {
  const e = (await db.doc(`socios/${d.data().uid}`).get()).data();
  if (e?.estado !== 'activo' || !/^[a-z0-9-]{3,40}$/.test(d.id) || d.id === 'index') continue;
  const dir = `https://${TITULAR.web}/empresa/${d.id}`;
  const titulo = `${esc(e.nombre)} · Construcción y reformas en ${esc(e.zona)}, Mallorca`;
  const texto = esc(`${(e.servicios || []).slice(0, 4).join(', ') || 'Construcción y reformas'}. Pide presupuesto gratis a ${e.nombre}, empresa de El Club del Constructor.`);
  // Para Google: quién es, qué hace y dónde. Solo lo que ya se ve en su página.
  const datos = JSON.stringify({ '@context': 'https://schema.org', '@type': 'GeneralContractor', name: e.nombre, url: dir, image: `https://${TITULAR.web}/img/web/reformas/compartir.jpg`,
    address: { '@type': 'PostalAddress', addressLocality: e.zona, addressRegion: 'Illes Balears', addressCountry: 'ES' }, areaServed: 'Mallorca',
    ...(e.servicios?.length ? { knowsAbout: e.servicios } : {}), memberOf: { '@id': `https://${TITULAR.web}/#club` } }).replace(/</g, '\\u003c');
  writeFileSync(new URL(`empresa/${d.id}.html`, salida), base
    .replace(/<title>.*?<\/title>/, () => `<title>${titulo}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + texto)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + titulo)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + texto)
    .replace('<meta name="robots" content="noindex">', `<link rel="canonical" href="${dir}">\n  <meta property="og:url" content="${dir}">\n  <script type="application/ld+json">${datos}</script>`));
  sitemap = sitemap.replace('</urlset>', `  <url><loc>${dir}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>\n</urlset>`);
  n++;
}
writeFileSync(new URL('sitemap.xml', salida), sitemap);
console.log(`::notice title=Páginas de empresa::${n} encendidas`);
