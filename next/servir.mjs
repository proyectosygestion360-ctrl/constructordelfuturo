// Sirve la versión generada en local, con las mismas reglas que Firebase Hosting (para las pruebas).
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = join(dirname(fileURLToPath(import.meta.url)), 'out'), puerto = Number(process.argv[2] || 8765);
const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.vtt': 'text/vtt' };
const archivo = (r) => { try { return statSync(r).isFile() ? r : null; } catch { return null; } };
createServer((q, s) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)), b = join(raiz, p);
  const f = archivo(b) || archivo(join(b, 'index.html')) || archivo(`${b}.html`) || (/^\/empresa\/[^/]+\/?$/.test(p) ? join(raiz, 'empresa/index.html') : null);
  if (!f) { s.writeHead(404, { 'Content-Type': 'text/html' }); return s.end('No está'); }
  const t = statSync(f).size, h = { 'Content-Type': TIPO[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' }, r = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
  if (r) { const a = Number(r[1]), z = r[2] ? Number(r[2]) : t - 1; s.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${z}/${t}`, 'Content-Length': z - a + 1 }); return createReadStream(f, { start: a, end: z }).pipe(s); }
  s.writeHead(200, { ...h, 'Content-Length': t }); return createReadStream(f).pipe(s);
}).listen(puerto, '127.0.0.1', () => console.log(`En http://localhost:${puerto}`));
