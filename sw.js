// Меняйте номер версии, если обновляете оформление или изображения.
const CACHE_NAME = 'wedding-static-v11';
const SCOPE_PATH = new URL(self.registration.scope).pathname;
const STATIC_FILES = new Set([
  'style.css',
  'script.js',
  'ornaments-top.js',
  'ornaments-rest.js',
]);

function isStatic(url) {
  if (url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE_PATH)) return false;
  const path = url.pathname.slice(SCOPE_PATH.length);
  return path.startsWith('assets/') || STATIC_FILES.has(path);
}

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('wedding-static-') && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(SCOPE_PATH)) return;

  // Ссылки и имена всегда получаем заново, не берём из долговременного кеша.
  if (url.pathname === SCOPE_PATH + 'config.js') {
    event.respondWith(fetch(event.request, {cache:'no-store'}));
    return;
  }
  if (!isStatic(url)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (response.ok) event.waitUntil(cache.put(event.request, response.clone()).catch(() => {}));
    return response;
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'CACHE_ASSETS' || !Array.isArray(event.data.urls)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(event.data.urls.filter(value => {
      try { return isStatic(new URL(value)); } catch { return false; }
    }).map(async value => {
      if (await cache.match(value)) return;
      try {
        const response = await fetch(value, {cache:'force-cache'});
        if (response.ok) await cache.put(value, response);
      } catch { /* Повторное открытие снова попробует получить файл. */ }
    }));
  })());
});
