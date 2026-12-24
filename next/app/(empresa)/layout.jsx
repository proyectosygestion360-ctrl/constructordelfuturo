import '../../estilos/empresa.css';
import { WEB } from '../../datos/web';

const titulo = 'Empresa de El Club del Constructor · Mallorca';
export const metadata = {
  metadataBase: new URL(WEB), title: titulo, description: 'Página web de una empresa de construcción de Mallorca, socia de El Club del Constructor.', robots: { index: false },
  openGraph: { type: 'website', locale: 'es_ES', title: titulo, description: 'Pide presupuesto gratis.', images: [`${WEB}/img/web/reformas/compartir.jpg`] }, twitter: { card: 'summary_large_image' }, icons: { icon: '/img/emblema-128.png' },
};
export const viewport = { themeColor: '#F5F5F7', viewportFit: 'cover' };
export default function Marco({ children }) {
  return <html lang="es" suppressHydrationWarning><head><link rel="preload" href="/fonts/inter-tight-latin-wght.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head><body suppressHydrationWarning>{children}</body></html>;
}
