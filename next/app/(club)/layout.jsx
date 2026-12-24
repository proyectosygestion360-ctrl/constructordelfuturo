import '../../estilos/styles.css';
import '../../estilos/landing.css';
import '../../estilos/panel.css';
import '../../estilos/tablero.css';
import '../../estilos/inicio.css';
import '../../estilos/contrato.css';
import '../../estilos/chat.css';
import { WEB, CLUB } from '../../datos/web';

const titulo = "El Club del Constructor · Empresas de construcción y reformas en Mallorca";
const desc = "Las mejores empresas de Mallorca para construir tu proyecto. Constructoras, reformas y oficios que firman un decálogo: honestidad, buen hacer y transparencia.";
export const metadata = {
  metadataBase: new URL(WEB), title: titulo, description: desc, robots: { index: true, follow: true, 'max-image-preview': 'large' }, alternates: { canonical: `${WEB}/` },
  openGraph: { type: 'website', locale: 'es_ES', siteName: CLUB, url: `${WEB}/`, title: titulo, description: desc, images: [{ url: `${WEB}/img/compartir-1.jpg`, width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image' }, icons: { icon: '/img/emblema-128.png' },
};
export const viewport = { themeColor: '#0B0C0E' };
const buscadores = {"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"https://elclubdelconstructor.org/#club","name":"El Club del Constructor","url":"https://elclubdelconstructor.org/","logo":"https://elclubdelconstructor.org/img/emblema-128.png","description":"Club de empresas y autónomos de la construcción de Mallorca que firman un decálogo de honestidad, buen hacer y transparencia.","areaServed":{"@type":"AdministrativeArea","name":"Mallorca"},"slogan":"Juntos somos más fuertes"},{"@type":"WebSite","@id":"https://elclubdelconstructor.org/#web","url":"https://elclubdelconstructor.org/","name":"El Club del Constructor","inLanguage":"es","publisher":{"@id":"https://elclubdelconstructor.org/#club"}}]};
// Antes de pintar: deja el fondo oscuro de la portada para que no asome la versión de lectura.
const antes = "(function (d) { var h = d.documentElement, r = location.hash.replace(/^#\\/?/, '').split(/[\\/?]/)[0]; h.classList.add('js'); if (!r || r === 'inicio') h.classList.add('pre'); setTimeout(function () { if (d.querySelector('.lectura')) h.classList.remove('js', 'pre'); }, 9000); })(document);";

export default function Marco({ children }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: antes }} />
        <style dangerouslySetInnerHTML={{ __html: 'html.js .lectura { visibility: hidden; } html.pre, html.pre body { background: #111215; }' }} />
        <link rel="preload" href="/fonts/inter-tight-latin-wght.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/img/web/club/grua.webp" as="image" />
        <link rel="preload" href="/img/web/club/piedra.webp" as="image" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buscadores) }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
