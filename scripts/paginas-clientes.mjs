// Genera las páginas para quien busca una reforma: /reformas y una por tipo de obra (para anuncios y buscadores).
//   node scripts/paginas-clientes.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { GREMIOS, ZONAS } from '../js/data.js';

const V = 35;
const WEB = 'https://elclubdelconstructor.org';
export const TIPOS = [
  { slug: 'integral', foto: 'casa', gremio: 'reformas', corto: 'Reforma integral', h1: 'Reformas integrales en Mallorca', grande: ['Tu casa,', 'como nueva'], de: 'cómo quieres tu casa', sub: 'Pisos y casas enteras',
    chips: ['Piso entero', 'Casa entera', 'Cocina y baño', 'Tirar tabiques', 'Cambiar suelos', 'Electricidad y agua'], ej: 'Piso de 90 m² en Palma. Queremos cambiar suelos, cocina y los dos baños.',
    q: ['¿Puedo vivir en casa mientras tanto?', 'Depende de lo que se toque. Si se cambian cocina, baños o instalaciones, lo normal es salir unas semanas. Pregúntalo en la primera visita.'] },
  { slug: 'banos', foto: 'bano', gremio: 'reformas', corto: 'Baño', h1: 'Reforma de baños en Mallorca', grande: ['Tu baño,', 'como nuevo'], de: 'cómo quieres tu baño', sub: 'De bañera a ducha, o entero',
    chips: ['Baño completo', 'Cambiar bañera por ducha', 'Cambiar azulejos', 'Cambiar tuberías', 'Muebles y sanitarios', 'Arreglar humedades'], ej: 'Baño de 5 m². Quitar la bañera y poner plato de ducha y azulejo nuevo.',
    q: ['¿Me quedo sin baño durante la obra?', 'Ese baño no se puede usar mientras dura. Si solo tienes uno, dilo al pedir presupuesto para que lo organicen contigo.'] },
  { slug: 'cocinas', foto: 'cocina', gremio: 'reformas', corto: 'Cocina', h1: 'Reforma de cocinas en Mallorca', grande: ['Tu cocina,', 'como nueva'], de: 'cómo quieres tu cocina', sub: 'Muebles, encimera y agua',
    chips: ['Cocina completa', 'Cambiar muebles', 'Cambiar encimera', 'Abrir la cocina al salón', 'Cambiar azulejos', 'Electricidad y agua'], ej: 'Cocina de 10 m². Queremos abrirla al salón y cambiar todos los muebles.',
    q: ['¿Tengo que tener ya elegidos los muebles?', 'No. Con las medidas y una idea de lo que quieres basta para empezar a hablar.'] },
  { slug: 'tejados', foto: 'tejado', gremio: 'cubiertas', corto: 'Tejado y fachada', h1: 'Tejados y fachadas en Mallorca', grande: ['Tu tejado,', 'sin goteras'], de: 'qué le pasa a tu tejado', sub: 'Teja, goteras y fachada',
    chips: ['Tengo goteras', 'Cambiar las tejas', 'Aislar el tejado', 'Arreglar la fachada', 'Pintar la fachada', 'Terraza con filtraciones'], ej: 'Casa de pueblo con goteras en dos habitaciones. El tejado tiene unos 80 m².',
    q: ['Tengo una gotera ahora mismo, ¿qué hago?', 'Ponlo al pedir presupuesto y deja tu teléfono. Así la empresa sabe que corre prisa y puede llamarte directamente.'] },
  { slug: 'piscinas', foto: 'piscina', gremio: 'piscinas', corto: 'Piscina', h1: 'Piscinas en Mallorca', grande: ['Tu piscina,', 'en casa'], de: 'cómo quieres tu piscina', sub: 'Nueva o arreglar la tuya',
    chips: ['Piscina nueva', 'Reformar la que tengo', 'Pierde agua', 'Cambiar el revestimiento', 'Cambiar la depuradora', 'Arreglar el borde y el suelo'], ej: 'Piscina nueva de 8 × 4 m en una casa con jardín en Santanyí.',
    q: ['¿Hace falta permiso?', 'Sí, para una piscina nueva hace falta permiso del ayuntamiento. Cada municipio tiene sus normas: pregunta a la empresa cómo lo tramita.'] },
  { slug: 'obra-nueva', foto: 'nueva', gremio: 'obra-nueva', corto: 'Casa nueva', h1: 'Construir una casa en Mallorca', grande: ['Tu casa,', 'desde cero'], de: 'cómo quieres tu casa', sub: 'Construir o ampliar',
    chips: ['Ya tengo terreno', 'Busco terreno', 'Tengo proyecto', 'Necesito arquitecto', 'Ampliar mi casa', 'Casa de madera o modular'], ej: 'Tengo un terreno en Sineu y quiero construir una casa de unos 140 m².',
    q: ['Todavía no tengo proyecto. ¿Puedo pedir presupuesto?', 'Sí, cuéntalo tal como está. Para un precio cerrado hará falta el proyecto de un arquitecto, pero ya puedes hablar con quien lo va a construir.'] },
];
const OTROS = [['pintura', 'Pintar'], ['solados', 'Suelos'], ['electricidad', 'Electricidad'], ['fontaneria', 'Fontanería'], ['cristaleria', 'Ventanas'], ['climatizacion', 'Aire acondicionado'], ['carpinteria', 'Puertas y armarios'], ['albanileria', 'Albañilería']];

const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ic = {
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>', izq: '<path d="M19 12H5M11 6l-6 6 6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  casa: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>', pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  cal: '<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', mas: '<path d="M12 5v14M5 12h14"/>',
};
const i = (n, t = 20) => `<svg class="i" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[n]}</svg>`;

const FAQ = [
  ['¿Cuánto me cuesta pedir presupuesto?', 'Nada. Pedirlo es gratis y no te compromete a hacer la obra.'],
  ['¿Quién me va a llamar?', 'Una sola empresa: la que el club elige para tu obra. Te decimos cuál es por correo. Nadie más recibe tu teléfono.'],
  ['¿Cómo sé que lo harán bien?', 'Porque la empresa pasa un filtro antes de llegar a ti. Firma 10 normas con nombre y apellidos, y una persona del club mira su ficha y elige la que encaja con tu obra. Si no nos convence, no te la mandamos.'],
  ['¿Y si algo sale mal?', 'Nos escribes a nosotros. Hablamos con la empresa y buscamos la solución contigo. La obra y su garantía son de la empresa que firma tu presupuesto, pero no te dejamos solo con el problema.'],
  ['¿Y si no me convence la empresa?', 'Nos lo dices y te buscamos otra. Y si prefieres dejarlo, lo dejas. No pagas nada.'],
];

function pagina(t) {
  const hub = !t;
  const ini = t || TIPOS[0];
  const url = `${WEB}/reformas/${hub ? "" : t.slug + "/"}`;
  const h1 = hub ? 'Reformas y obras en Mallorca' : t.h1;
  const titulo = hub ? 'Reformas en Mallorca con una empresa de confianza' : `${t.h1} con una empresa de confianza`;
  const desc = hub ? 'Cuéntanos tu obra en dos minutos. Elegimos por ti una empresa de Mallorca que ha firmado 10 normas y damos la cara por ella. Presupuesto gratis y sin compromiso.'
    : `${t.h1}. Cuéntanos ${t.de} en dos minutos. Elegimos por ti una empresa de la isla que ha firmado 10 normas y damos la cara por ella. Presupuesto gratis.`;
  const faq = hub ? FAQ : [...FAQ.slice(0, 4), t.q, FAQ[4]];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', name: h1, serviceType: hub ? 'Reformas y construcción' : t.corto, url, description: desc, image: `${WEB}/img/web/reformas/${ini.foto}.webp`, areaServed: { '@type': 'AdministrativeArea', name: 'Mallorca' }, provider: { '@id': `${WEB}/#club`, '@type': 'Organization', name: 'El Club del Constructor', url: `${WEB}/` } },
    { '@type': 'BreadcrumbList', itemListElement: [['El Club del Constructor', `${WEB}/`], ['Reformas', `${WEB}/reformas/`], ...(hub ? [] : [[t.corto, url]])].map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(titulo)}</title>
  <meta name="description" content="${e(desc)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#17171A">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="El Club del Constructor">
  <meta property="og:url" content="${url}"><meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(desc)}">
  <meta property="og:image" content="${WEB}/img/web/reformas/${hub ? 'compartir.jpg' : t.foto + '.webp'}"><meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" href="/img/emblema-128.png">
  <link rel="preload" href="/fonts/inter-tight-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/img/web/reformas/${ini.foto}.webp" as="image" fetchpriority="high">
  <link rel="stylesheet" href="/css/reformas.css?v=${V}">
  <link rel="stylesheet" href="/css/chat.css?v=${V}">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body data-tipo="${hub ? '' : t.slug}">
<header class="rn">
  <a class="rn-l" href="/" aria-label="El Club del Constructor, inicio"><img src="/img/emblema-128.png" alt="" width="34" height="34"><span>El Club del Constructor</span></a>
  <a class="rn-c" href="/#alta">Soy constructor</a>
  <button class="rn-b" type="button" data-pedir>Pedir presupuesto</button>
</header>
<main>
<section class="hero" aria-label="Pide presupuesto">
  <div class="diapos">${TIPOS.map((x) => `
    <div class="dp${x === ini ? ' on' : ''}" data-dp="${x.slug}">
      <img ${x === ini ? 'src' : 'data-src'}="/img/web/reformas/${x.foto}.webp" alt="" width="1360" height="768"${x === ini ? ' fetchpriority="high"' : ''}>
      <p class="gr" aria-hidden="true">${x.grande.map((l) => `<span><b>${l}</b></span>`).join('')}</p>
    </div>`).join('')}
  </div>
  <div class="niebla" aria-hidden="true"></div>
  <div class="hc">
    <h1>${h1}</h1>
    <p class="hp">Cuéntanos <span data-de>${hub ? 'tu obra' : t.de}</span>. Te elegimos <b>una empresa de confianza</b> y damos la cara por ella.</p>
  </div>
  <div class="aros" aria-hidden="true"><i></i><i></i><i></i></div>
  <nav class="minis" aria-label="Tipo de obra">${TIPOS.map((x) => `
    <button type="button" data-mini="${x.slug}" aria-pressed="${x === ini}"><img src="/img/web/reformas/${x.foto}-mini.webp" alt="" width="120" height="120"><span>${x.corto}</span></button>`).join('')}
  </nav>
  <form class="busca" id="pedir" autocomplete="off">
    <div class="bc" data-campo="que"><button type="button" class="bf" aria-expanded="false"><i>${i('casa')}</i><span><small>¿Qué obra?</small><b data-v="que">${hub ? 'Elige una' : t.corto}</b></span></button>
      <div class="pv pv-que" hidden role="dialog" aria-label="¿Qué obra quieres hacer?"><p class="pv-t">¿Qué quieres hacer?</p><div class="qg">${TIPOS.map((x) => `<button type="button" data-que="${x.slug}"><img src="/img/web/reformas/${x.foto}-mini.webp" alt="" loading="lazy" width="120" height="120"><span>${x.corto}</span></button>`).join('')}</div>
        <div class="qo">${OTROS.map(([g, n]) => `<button type="button" data-otro="${g}">${n}</button>`).join('')}</div></div></div>
    <div class="bc" data-campo="donde"><button type="button" class="bf" aria-expanded="false"><i>${i('pin')}</i><span><small>¿Dónde?</small><b data-v="donde">Tu municipio</b></span></button>
      <div class="pv pv-donde" hidden role="dialog" aria-label="¿Dónde es la obra?"><label class="pv-b"><span class="sr">Busca tu municipio</span><input type="search" placeholder="Escribe tu municipio" data-zq></label><ul>${ZONAS.map((z) => `<li><button type="button" data-zona="${e(z)}">${e(z)}</button></li>`).join('')}</ul></div></div>
    <div class="bc" data-campo="cuando"><button type="button" class="bf" aria-expanded="false"><i>${i('cal')}</i><span><small>¿Cuándo?</small><b data-v="cuando">Elige</b></span></button>
      <div class="pv pv-cuando" hidden role="dialog" aria-label="¿Cuándo quieres empezar?"><div class="cr">${['Lo antes posible', 'En 1 a 3 meses', 'Más adelante', 'Solo quiero saber el precio'].map((x) => `<button type="button" data-cuando="${x}">${x}</button>`).join('')}</div><p class="pv-s">O elige desde qué día te viene bien</p><div class="cal" data-cal></div></div></div>
    <button class="bs" type="submit"><span>Pedir presupuesto</span>${i('flecha', 22)}</button>
  </form>
</section>

<section class="s pasos"><div class="w">
  <h2>Tú lo cuentas. <b>Nosotros elegimos.</b></h2>
  <ol><li><i>1</i><h3>Cuéntanos la obra</h3><p>Qué quieres hacer, dónde y cuándo. Son dos minutos.</p></li>
    <li><i>2</i><h3>Elegimos la empresa</h3><p>Una sola: la que encaja con tu obra. Te decimos cuál es y te llama.</p></li>
    <li><i>3</i><h3>Damos la cara</h3><p>Si algo no va bien, nos escribes. Hablamos con ella y, si hace falta, te buscamos otra.</p></li></ol>
</div></section>

<section class="s suena"><div class="w">
  <h2>¿Te <b>suena</b>?</h2>
  <ul><li>Llamas a tres y no te contesta ninguno.</li><li>Te dan un precio y acabas pagando otro.</li><li>Te dicen dos semanas y son dos meses.</li></ul>
  <div class="filtro"><img src="/img/web/club-cuadrilla-2.webp" alt="Una cuadrilla de constructores en una obra de Mallorca" loading="lazy" width="1360" height="768"><div><h3>Aquí no entra <b>cualquiera</b>.</h3>
    <ol>${[['Firma 10 normas', 'Con nombre y apellidos: precio claro, cumplir lo pactado y dar la cara al terminar.'], ['La elige una persona', 'Alguien del club mira su ficha, sus obras y sus valoraciones antes de darle tu teléfono.'], ['La elegimos para ti', 'Por el tipo de obra y por la zona. No por quién llega primero.']].map(([a, b]) => `<li><i>${i('ok', 18)}</i><span><b>${a}</b>${b}</span></li>`).join('')}</ol>
    <a class="lk" href="/#decalogo">Leer las 10 normas ${i('flecha', 17)}</a></div></div>
</div></section>

<section class="s tipos"><div class="w">
  <h2>${hub ? '¿Qué quieres <b>hacer</b>?' : 'Otras <b>obras</b>'}</h2>
  <div class="tg">${TIPOS.filter((x) => x !== t).map((x) => `<a class="tc" href="/reformas/${x.slug}/" data-ir><img src="/img/web/reformas/${x.foto}.webp" alt="${e(x.corto)}" loading="lazy" width="1360" height="768"><span class="tp">Presupuesto gratis</span><span class="tt"><b>${x.corto}</b><small>${x.sub}</small></span><i>${i('flecha', 18)}</i></a>`).join('')}</div>
</div></section>

<section class="s faq"><div class="w">
  <h2>Lo que <b>más preguntan</b></h2>
  <div>${faq.map(([q, a]) => `<details><summary>${q}<i>${i('mas', 18)}</i></summary><p>${a}</p></details>`).join('')}</div>
</div></section>

<section class="fin"><img src="/img/web/reformas/${hub ? 'nueva' : t.foto}.webp" alt="" loading="lazy" width="1360" height="768"><div><h2>Cuéntanos ${hub ? 'tu obra' : t.de}.</h2><p>Dos minutos. Gratis. Sin compromiso.</p><button class="bt" type="button" data-pedir>Pedir presupuesto ${i('flecha', 20)}</button></div></section>
</main>
<footer class="pie"><div class="w"><a class="rn-l" href="/"><img src="/img/emblema-128.png" alt="" width="34" height="34"><span>El Club del Constructor</span></a>
  <nav aria-label="Pie">${TIPOS.map((x) => `<a href="/reformas/${x.slug}/" data-ir>${x.corto}</a>`).join('')}</nav>
  <nav class="lg" aria-label="Legal"><a href="/#aviso-legal">Aviso legal</a><a href="/#privacidad">Privacidad</a><a href="/#cookies">Cookies</a><a href="/#alta">¿Eres constructor? Entra gratis</a></nav><small>Las fotos son de ejemplo, para enseñar cada tipo de obra.</small></div></footer>
<button class="fijo" type="button" data-pedir>Pedir presupuesto gratis ${i('flecha', 19)}</button>
<dialog class="ficha" aria-label="Pide tu presupuesto"></dialog>
<script type="application/json" id="tipos">${JSON.stringify({ tipos: TIPOS.map(({ slug, foto, gremio, corto, h1, de, chips, ej }) => ({ slug, foto, gremio, corto, h1, de, chips, ej })), otros: OTROS })}</script>
<script type="module" src="/js/reformas.js?v=${V}"></script>
</body>
</html>
`;
}
for (const [g] of OTROS) if (!GREMIOS.some((x) => x.id === g)) throw new Error(g);
mkdirSync('reformas', { recursive: true });
writeFileSync('reformas/index.html', pagina(null));
for (const t of TIPOS) { mkdirSync(`reformas/${t.slug}`, { recursive: true }); writeFileSync(`reformas/${t.slug}/index.html`, pagina(t)); }
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${WEB}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${WEB}/reformas/</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
${TIPOS.map((t) => `  <url><loc>${WEB}/reformas/${t.slug}/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`).join('\n')}
</urlset>
`);
console.log('Páginas de clientes:', TIPOS.length + 1);
