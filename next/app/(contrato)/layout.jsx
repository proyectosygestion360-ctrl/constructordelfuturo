import '../../estilos/styles.css';
import '../../estilos/contrato.css';

export const metadata = { title: 'Tu contrato de obra · El Club del Constructor', robots: { index: false, follow: false }, referrer: 'no-referrer', icons: { icon: '/img/emblema-128.png' } };
export const viewport = { themeColor: '#F5F5F7' };
export default function Marco({ children }) {
  return <html lang="es" suppressHydrationWarning><head><link rel="preload" href="/fonts/inter-tight-latin-wght.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head><body className="cpag" suppressHydrationWarning>{children}</body></html>;
}
