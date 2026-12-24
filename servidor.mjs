// Servidor local mínimo, sin dependencias. Los videos de YouTube necesitan http://, no funcionan al abrir el archivo directo.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = dirname(fileURLToPath(import.meta.url));
const puerto = Number(process.env.PORT || process.argv[2]) || 4180;
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
http.createServer(async (req, res) => {
  try {
    let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (ruta === '/') ruta = '/index.html';
    const archivo = normalize(join(raiz, ruta));
    if (!archivo.startsWith(raiz + sep) || !tipos[extname(archivo)]) throw 0;
    const datos = await readFile(archivo);
    res.writeHead(200, { 'content-type': tipos[extname(archivo)], 'cache-control': 'no-cache' }).end(datos);
  } catch { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('No encontrado'); }
}).on('error', e => { console.log(e.code === 'EADDRINUSE' ? 'La guía ya está abierta en http://localhost:' + puerto : e.message); process.exit(1); }).listen(puerto, '127.0.0.1', () => console.log('Guía lista en http://localhost:' + puerto));
