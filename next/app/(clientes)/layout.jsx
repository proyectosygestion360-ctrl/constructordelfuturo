import '../../estilos/reformas.css';
import '../../estilos/chat.css';
import { WEB } from '../../datos/web';

export const metadata = { metadataBase: new URL(WEB), icons: { icon: '/img/emblema-128.png' } };
export const viewport = { themeColor: '#17171A' };
export default function Marco({ children }) {
  return <html lang="es"><head><link rel="preload" href="/fonts/inter-tight-latin-wght.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head><body suppressHydrationWarning>{children}</body></html>;
}
