// Trae a Next.js lo que hoy está en marcha (código, estilos, fotos, letras y vídeos) para que las dos versiones no se separen.
//   npm run traer
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url)), raiz = process.env.RAIZ || join(aqui, '..');
for (const d of ['club', 'estilos']) rmSync(join(aqui, d), { recursive: true, force: true });
mkdirSync(join(aqui, 'club/vendor'), { recursive: true }); mkdirSync(join(aqui, 'estilos'), { recursive: true }); mkdirSync(join(aqui, 'public'), { recursive: true });
const sinVersion = (t) => t.replace(/(\.js|\.css)\?v=\d+/g, '$1');
for (const f of readdirSync(join(raiz, 'js'))) if (f.endsWith('.js')) writeFileSync(join(aqui, 'club', f), sinVersion(readFileSync(join(raiz, 'js', f), 'utf8')));
cpSync(join(raiz, 'js/vendor'), join(aqui, 'club/vendor'), { recursive: true });
for (const f of readdirSync(join(raiz, 'css'))) if (f.endsWith('.css')) writeFileSync(join(aqui, 'estilos', f), readFileSync(join(raiz, 'css', f), 'utf8').replace(/url\("\.\.\//g, 'url("/'));
for (const d of ['img', 'fonts', 'video']) { rmSync(join(aqui, 'public', d), { recursive: true, force: true }); cpSync(join(raiz, d), join(aqui, 'public', d), { recursive: true }); }
for (const f of ['robots.txt', 'sitemap.xml', '404.html']) if (existsSync(join(raiz, f))) cpSync(join(raiz, f), join(aqui, 'public', f));
// Guías y página de constructores: van tal cual, con sus estilos.
for (const d of ['guias', 'constructores']) { rmSync(join(aqui, 'public', d), { recursive: true, force: true }); cpSync(join(raiz, d), join(aqui, 'public', d), { recursive: true }); }
mkdirSync(join(aqui, 'public/css'), { recursive: true });
for (const f of ['reformas.css', 'guias.css']) cpSync(join(raiz, 'css', f), join(aqui, 'public/css', f));
console.log('Traído.');
