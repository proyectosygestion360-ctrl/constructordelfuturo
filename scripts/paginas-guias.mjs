// Genera /guias, cada guía, /constructores (la puerta de los constructores para Google) y la página de «no existe».
//   node scripts/paginas-guias.mjs   (y después paginas-clientes.mjs, que escribe el mapa del sitio)
import { mkdirSync, writeFileSync } from 'node:fs';
import { GUIAS, FECHA, FECHA_T } from './datos-guias.mjs';
import { SABER, F } from '../js/saber.js';
import { DECALOGO } from '../js/data.js';
import { TIPOS } from './tipos-obra.mjs';

const V = 43, WEB = 'https://elclubdelconstructor.org';
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plano = (s) => s.replace(/<[^>]+>/g, '');
const ic = { flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>', mas: '<path d="M12 5v14M5 12h14"/>' };
const i = (n, t = 20) => `<svg class="i" width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[n]}</svg>`;
const club = { '@id': `${WEB}/#club`, '@type': 'Organization', name: 'El Club del Constructor', url: `${WEB}/`, logo: `${WEB}/img/emblema-128.png` };
const migas = (l) => ({ '@type': 'BreadcrumbList', itemListElement: [['El Club del Constructor', `${WEB}/`], ...l].map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) });
const preguntas = (l) => ({ '@type': 'FAQPage', mainEntity: l.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const faq = (l) => `<section class="s faq"><div class="w"><h2>Lo que <b>más preguntan</b></h2><div>${l.map(([q, a]) => `<details><summary>${q}<i>${i('mas', 18)}</i></summary><p>${a}</p></details>`).join('')}</div></div></section>`;
const enlaza = (t) => t.replace(/(\d) (€|%|m²)/g, '$1\u00a0$2').replace(/€ por m/g, '€ por\u00a0m').replace(/href="https:/g, 'target="_blank" rel="noopener" href="https:');

const marco = ({ url, titulo, desc, foto, ld, cuerpo, tipo = 'website', deObra, indexar = true }) => `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(titulo)}</title>
  <meta name="description" content="${e(desc)}">
  <meta name="robots" content="${indexar ? 'index, follow, max-image-preview:large' : 'noindex'}">
  <meta name="theme-color" content="#17171A">${indexar ? `
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${tipo}"><meta property="og:locale" content="es_ES"><meta property="og:site_name" content="El Club del Constructor">
  <meta property="og:url" content="${url}"><meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(desc)}">
  <meta property="og:image" content="${WEB}${foto}"><meta name="twitter:card" content="summary_large_image">` : ''}
  <link rel="icon" type="image/png" href="/img/emblema-128.png">
  <link rel="preload" href="/fonts/inter-tight-latin-wght.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/reformas.css?v=${V}">
  <link rel="stylesheet" href="/css/guias.css?v=${V}">${ld ? `
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="gu">
<header class="rn">
  <a class="rn-l" href="/" aria-label="El Club del Constructor, inicio"><img src="/img/emblema-128.png" alt="" width="34" height="34"><span>El Club del Constructor</span></a>
  ${deObra ? '<a class="rn-c" href="/reformas/">Soy cliente</a><a class="rn-b" href="/#alta">Únete gratis</a>' : '<a class="rn-c" href="/constructores/">Soy constructor</a><a class="rn-b" href="/reformas/">Pedir presupuesto</a>'}
</header>
<main>
${enlaza(cuerpo)}
</main>
<footer class="pie"><div class="w"><a class="rn-l" href="/"><img src="/img/emblema-128.png" alt="" width="34" height="34"><span>El Club del Constructor</span></a>
  <nav aria-label="Obras">${TIPOS.map((x) => `<a href="/reformas/${x.slug}/">${x.corto}</a>`).join('')}</nav>
  <nav aria-label="Guías">${GUIAS.map((g) => `<a href="/guias/${g.slug}/">${g.corto}</a>`).join('')}</nav>
  <nav class="lg" aria-label="Legal"><a href="/#aviso-legal">Aviso legal</a><a href="/#privacidad">Privacidad</a><a href="/#cookies">Cookies</a><a href="/constructores/">¿Eres constructor?</a></nav><small>Las fotos son de ejemplo.</small></div></footer>
<script type="module">import { paginaSuelta } from '/js/contador.js'; paginaSuelta(${indexar ? '' : "'no-existe'"});</script>
</body>
</html>
`;
const guarda = (dir, t) => { mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/index.html`, t); };
const boton = (href, t, cls = '') => `<a class="bt ${cls}" href="${href}">${t} ${i('flecha', 20)}</a>`;
const tarjeta = (g) => `<a class="tc" href="/guias/${g.slug}/"><img src="${g.foto}" alt="${e(g.alt)}" loading="lazy" width="1360" height="768"><span class="tt"><b>${g.corto}</b></span><i>${i('flecha', 18)}</i></a>`;
const cierre = (g) => (g.para === 'cliente'
  ? `<section class="fin"><img src="/img/web/reformas/nueva.webp" alt="" loading="lazy" width="1360" height="768"><div><h2>Cuéntanos tu obra.</h2><p>Te elegimos una empresa de Mallorca. Gratis y sin compromiso.</p>${boton('/reformas/', 'Pedir presupuesto')}</div></section>`
  : `<section class="fin"><img src="/img/web/acceso.webp" alt="" loading="lazy" width="1248" height="832"><div><h2>Entra en el club.</h2><p>Es gratis. Son cuatro preguntas.</p>${boton('/#alta', 'Únete gratis')}</div></section>`);

const tabla = `<div class="gt" role="table" aria-label="Precios orientativos">${TIPOS.map((t) => { const s = SABER[t.slug], [n, u] = F[s.fuente]; return `<div role="row"><a role="cell" href="/reformas/${t.slug}/">${t.corto}</a><b role="cell">${s.precio}</b><p role="cell">${s.nota} <a href="${u}">Fuente: ${n}</a></p></div>`; }).join('')}</div>`;

for (const g of GUIAS) {
  const url = `${WEB}/guias/${g.slug}/`, bloques = g.bloques({ tabla });
  const fuentes = g.fuentes.length ? g.fuentes : (g.slug.startsWith('precio') ? [[`Reforma integral, según ${F.guia[0]}`, F.guia[1]], [`Baño, cocina y piscina, según ${F.imperial[0]}`, F.imperial[1]], [`Tejado, según ${F.tejado[0]}`, F.tejado[1]], [`Casa nueva, según ${F.casa[0]}`, F.casa[1]]] : []);
  guarda(`guias/${g.slug}`, marco({
    url, titulo: g.titulo, desc: g.desc, foto: g.foto, tipo: 'article', deObra: g.para === 'constructor',
    ld: [{ '@type': 'Article', headline: g.titulo, description: g.desc, image: `${WEB}${g.foto}`, datePublished: FECHA, dateModified: FECHA, inLanguage: 'es', mainEntityOfPage: url, author: club, publisher: club }, migas([['Guías', `${WEB}/guias/`], [g.corto, url]]), preguntas(g.faq)],
    cuerpo: `<section class="gh"><img src="${g.foto}" alt="${e(g.alt)}" width="1360" height="768" fetchpriority="high"><div class="w"><p class="gm"><a href="/guias/">Guías</a> · Revisado el ${FECHA_T}</p><h1>${g.h1}</h1></div></section>
<div class="w gr-r"><p><b class="ge">En corto</b>${g.resumen}</p></div>
<article class="w ga">${bloques.map(([t, x]) => `<section><h2>${t}</h2><div>${x}</div></section>`).join('')}</article>
${faq(g.faq)}
${cierre(g)}
<section class="s tipos"><div class="w"><h2>Más <b>guías</b></h2><div class="tg tres">${GUIAS.filter((x) => x !== g).sort((a, b) => (b.para === g.para) - (a.para === g.para)).slice(0, 3).map(tarjeta).join('')}</div>
${fuentes.length ? `<div class="gf"><b>De dónde salen los datos</b><ul>${fuentes.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul><p>Es información general. Para tu caso, pregunta en tu ayuntamiento o a tu gestor.</p></div>` : ''}</div></section>`,
  }));
}

const grupo = (p) => GUIAS.filter((g) => g.para === p);
guarda('guias', marco({
  url: `${WEB}/guias/`, titulo: 'Guías de reformas y construcción en Mallorca', foto: '/img/web/reformas/compartir.jpg',
  desc: 'Precios, permisos, IVA y cómo elegir empresa para tu reforma en Mallorca. Y para constructores: conseguir clientes y el registro REA. Explicado fácil.',
  ld: [{ '@type': 'CollectionPage', name: 'Guías de reformas y construcción en Mallorca', url: `${WEB}/guias/`, hasPart: GUIAS.map((g) => ({ '@type': 'Article', headline: g.titulo, url: `${WEB}/guias/${g.slug}/` })) }, migas([['Guías', `${WEB}/guias/`]])],
  cuerpo: `<section class="gh"><img src="/img/web/fase-3.webp" alt="Edificio en construcción con una grúa en Mallorca" width="1360" height="768" fetchpriority="high"><div class="w"><h1>Tu obra en Mallorca, <b>explicada fácil</b></h1></div></section>
<section class="s tipos"><div class="w"><h2>Si vas a <b>hacer una obra</b></h2><div class="tg par">${grupo('cliente').map(tarjeta).join('')}</div></div></section>
<section class="s tipos junto"><div class="w"><h2>Si te dedicas a <b>construir</b></h2><div class="tg par">${grupo('constructor').map(tarjeta).join('')}</div></div></section>
${cierre({ para: 'cliente' })}<div class="aire"></div>`,
}));

const OFICIOS = ['Constructoras', 'Reformas', 'Albañiles', 'Fontaneros', 'Electricistas', 'Pintores', 'Carpinteros', 'Tejados y fachadas', 'Piscinas', 'Ventanas y cristal', 'Aire acondicionado', 'Suelos y azulejos'];
const PC = [
  ['¿Cuánto cuesta entrar?', 'Nada. Entrar es gratis.'],
  ['Soy autónomo y trabajo solo. ¿Puedo entrar?', 'Sí. El club es para empresas y para autónomos de la construcción que trabajan en Mallorca.'],
  ['¿Qué me pedís para entrar?', 'Cuatro preguntas sobre ti y tu oficio, y tu firma en las 10 normas del club. Se hace desde el móvil.'],
  ['¿El club me pasa clientes?', 'Hoy, gratis, puedes quedarte la obra que otro socio no puede hacer. Y si ayudas a otros socios juntas trofeos: con 100 te ganas un cliente del club, sin pagar. Los planes de pago, para recibir todos los que te toquen, llegan pronto.'],
  ['¿Tengo que pagar comisión?', 'En los trabajos que pasa un socio, las condiciones se dicen antes de que aceptes. Tú decides si te interesa.'],
];
guarda('constructores', marco({
  url: `${WEB}/constructores/`, deObra: true, foto: '/img/web/club-juntos-3.webp',
  titulo: 'Club de constructores en Mallorca: obra, contactos y web gratis',
  desc: 'Para constructoras, empresas de reformas y autónomos de Mallorca. Consigue la obra que otros no pueden hacer, pasa la que no te cabe y ten tu web gratis.',
  ld: [{ '@type': 'WebPage', name: 'Club de constructores en Mallorca', url: `${WEB}/constructores/`, about: club, inLanguage: 'es' }, migas([['Para constructores', `${WEB}/constructores/`]]), preguntas(PC)],
  cuerpo: `<section class="gh alto"><img src="/img/web/club-juntos-3.webp" alt="Seis constructores con casco y chaleco en una obra junto al mar en Mallorca" width="1920" height="1078" fetchpriority="high"><div class="w"><h1>El club de los constructores <b>de Mallorca</b></h1><p class="gs">Si no te cabe una obra, la pasas. Si te falta, te la pasan.</p>${boton('/#alta', 'Únete gratis')}</div></section>
<section class="s pasos"><div class="w"><h2>Lo que tienes <b>gratis</b></h2>
  <ol><li><i>1</i><h3>Consigues obra</h3><p>La que a otro socio no le cabe, en tu zona y de tu oficio.</p></li><li><i>2</i><h3>Pasas obra</h3><p>La que tú no puedes hacer. El cliente queda bien atendido y tú también.</p></li><li><i>3</i><h3>Tu web, al instante</h3><p>Se hace sola con los datos de tu ficha. No tienes que saber de ordenadores.</p></li></ol></div></section>
<section class="s suena"><div class="w"><h2>¿Te <b>suena</b>?</h2><ul><li>Dices «no puedo» y ese cliente se va con otro.</li><li>Un mes no das abasto y al siguiente estás parado.</li><li>Te piden un oficio que no haces y no sabes a quién llamar.</li></ul>
  <div class="filtro"><img src="/img/web/club-cuadrilla-2.webp" alt="Cuadrilla con chaleco y casco en una calle de pueblo de Mallorca" loading="lazy" width="1360" height="768"><div><h3>Solos no damos abasto. <b>Juntos, sí.</b></h3><p>Dentro tienes la lista de socios por oficio, los trabajos que se pasan y un sitio para preguntar.</p><a class="lk" href="/#decalogo">Leer las 10 normas ${i('flecha', 17)}</a></div></div></div></section>
<section class="s"><div class="w"><h2>Para <b>todos los oficios</b></h2><ul class="go">${OFICIOS.map((o) => `<li>${o}</li>`).join('')}</ul></div></section>
<section class="s junto"><div class="w gv"><div><h2>Y lo que <b>viene</b></h2><p class="gs">Clientes ya filtrados. Presupuestos con IA y tu propio libro de precios. Y la gestión de tus obras con IA.</p><p class="gb">Con <a class="basis" href="https://iabasis.com"><img src="/img/web/basis-claro.webp" alt="BASIS" width="103" height="26"></a>, la IA para constructores. <span>Próximamente</span></p></div><img src="/img/web/alex-senala.webp" alt="Alex Castells, en dibujo 3D, con casco y señalando" loading="lazy" width="640" height="831"></div></section>
<section class="s gz"><div class="w"><h2>Tres de las <b>10 normas</b></h2><ol>${[2, 5, 9].map((n) => `<li><h3>${DECALOGO[n][0].replace(/\.$/, '')}</h3><p>${DECALOGO[n][1]}</p></li>`).join('')}</ol></div></section>
${faq(PC)}
${cierre({ para: 'constructor' })}
<section class="s tipos"><div class="w"><h2>Te puede <b>servir</b></h2><div class="tg par">${grupo('constructor').map(tarjeta).join('')}</div></div></section>`,
}));

writeFileSync('404.html', marco({ titulo: 'Esta página no existe · El Club del Constructor', desc: 'La página que buscas no existe o ha cambiado de sitio.', foto: '', indexar: false,
  cuerpo: `<section class="gh alto"><img src="/img/web/fase-1.webp" alt="Terreno vacío en el campo de Mallorca" width="1360" height="768"><div class="w"><h1>Aquí <b>no hay nada</b> construido</h1><p class="gs">La página que buscas no existe o ha cambiado de sitio.</p><div class="g2">${boton('/reformas/', 'Quiero hacer una obra')}${boton('/constructores/', 'Soy constructor', 'cl')}</div></div></section>` }));
console.log('Guías:', GUIAS.length, '+ índice, constructores y 404');
