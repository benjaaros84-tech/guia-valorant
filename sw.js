/* Hace que la guía instalada abra sin conexión. Los archivos propios se piden primero a la red, para no quedarse con una versión vieja. */
const APP = 'guia-app-1', IMG = 'guia-img-1', TOPE = 300;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(APP), html = await (await fetch('./', { cache: 'reload' })).text();
  const archivos = [...html.matchAll(/(?:src|href)="((?:js|css|iconos)\/[^"]+|manifest\.webmanifest)"/g)].map(m => m[1]);
  await c.addAll(['./', ...archivos]);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('guia-') && k !== APP && k !== IMG) await caches.delete(k);
  await self.clients.claim();
})()));
async function propio(e) {
  const c = await caches.open(APP);
  try {
    const r = await fetch(e.request);
    if (r.ok) e.waitUntil(c.put(e.request, r.clone()).catch(() => {}));
    return r;
  } catch (x) { const g = await c.match(e.request, { ignoreSearch: true }); if (g) return g; throw x; }
}
async function imagen(e) {
  const c = await caches.open(IMG), g = await c.match(e.request);
  if (g) return g;
  const r = await fetch(e.request);
  if (r.ok || r.type === 'opaque') e.waitUntil(c.put(e.request, r.clone()).then(async () => {
    const k = await c.keys(); for (const v of k.slice(0, Math.max(0, k.length - TOPE))) await c.delete(v);
  }).catch(() => {}));
  return r;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) return e.respondWith(propio(e));
  if (/^(media\.valorant-api\.com|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname)) e.respondWith(imagen(e));
});
