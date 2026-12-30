// Garde les fichiers de l'app (jamais les données des membres, servies par
// une autre adresse) pour pouvoir l'ouvrir sans réseau. Le réseau passe
// toujours en premier : une nouvelle version arrive dès l'ouverture suivante.
const CACHE = 'kitwa-1';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) =>
    c.addAll(['./', 'flutter_bootstrap.js', 'main.dart.js', 'install.js', 'manifest.json'])));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    // Le stockage est partagé avec les autres pages du site : seuls les
    // anciens caches de KiTwa sont effacés.
    for (const k of await caches.keys()) {
      if (k.startsWith('kitwa-') && k !== CACHE) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(request);
      if (fresh.status === 200) await cache.put(request, fresh.clone()).catch(() => {});
      return fresh;
    } catch (err) {
      const kept = await cache.match(request) ||
        (request.mode === 'navigate' ? await cache.match('./') : undefined);
      if (kept) return kept;
      throw err;
    }
  })());
});
