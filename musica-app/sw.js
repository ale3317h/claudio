/* Sonora Music — service worker.
   Para publicar una actualización: subí los cambios y aumentá VERSION.
   La app detecta la versión nueva y muestra "Actualizar". */
const VERSION = '1.3.0';
const SHELL_CACHE = 'sonora-shell-' + VERSION;
const IMG_CACHE = 'sonora-img-v1';
const SHELL = ['./', './index.html', './styles.css', './app.js', './manifest.webmanifest',
  './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL_CACHE);
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    // versiones viejas (sin aviso de actualización): pasar directo a esta
    const legacy = (await caches.keys()).some(k => /^sonora-(v\d|shell-v\d)$/.test(k));
    if (legacy) self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== SHELL_CACHE && k !== IMG_CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
  if (e.data === 'version') e.source?.postMessage({ type: 'version', version: VERSION });
});

async function trimImages(max = 400) {
  const c = await caches.open(IMG_CACHE); const keys = await c.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) await c.delete(k);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // App: siempre la versión instalada (rápida y sin conexión). Las novedades llegan con el aviso "Actualizar".
  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(SHELL_CACHE);
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      try { return await fetch(req); }
      catch { return req.mode === 'navigate' ? (await c.match('./index.html')) : new Response('', { status: 504 }); }
    })());
    return;
  }

  // Portadas: caché primero, así se ven también sin conexión
  if (url.hostname.endsWith('archive.org') && url.pathname.startsWith('/services/img/')) {
    e.respondWith(caches.open(IMG_CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const r = await fetch(req);
        if (r.ok || r.type === 'opaque') { c.put(req, r.clone()); trimImages(); }
        return r;
      } catch { return new Response('', { status: 504 }); }
    }));
  }
});
