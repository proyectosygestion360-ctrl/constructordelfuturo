import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Se genera una web de archivos: la sirve Firebase Hosting igual que ahora, sin servidor propio ni coste nuevo. */
export default {
  output: 'export',
  trailingSlash: true,
  reactStrictMode: false, // el motor de la plataforma se monta una sola vez
  poweredByHeader: false,
  images: { unoptimized: true },
  turbopack: { root: dirname(fileURLToPath(import.meta.url)) },
};
