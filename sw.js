const FILES = [["assets/commentary-CfxjQ4Yq.js","b7b4fac64e"],["assets/index-C7pWi61o.css","98db81c205"],["assets/index-Dp-UzrNO.js","f02a85236d"],["assets/main-BJWxRWQm.js","458616ae42"],["assets/main-Cor4gpQO.css","9f4eb854a7"],["icons/icon-180.png","d53a6165d9"],["icons/icon-192.png","feed58b10c"],["icons/icon-512.png","21f092a9de"],["./","262a141720"],["manifest.webmanifest","933ba764f1"],["models/mannequin.glb","69591853d8"],["sounds/boo.wav","351fe07043"],["sounds/clap.wav","dd8303fbb8"],["sounds/crowd.wav","756f951cb7"],["sounds/drum.wav","d916db0f92"],["sounds/goal.wav","fa42836b02"],["sounds/ooh.wav","2d0de1ecb1"],["sounds/rain.wav","ae25716de4"],["sounds/vuvuzela.wav","80d2c28873"]];
const CACHE = 'game-files';
const keyOf = (path, print) => { const u = new URL(path, self.registration.scope); u.search = 'v=' + print; return u.href; };
const KEYS = new Map(FILES.map(([path, print]) => [new URL(path, self.registration.scope).href, keyOf(path, print)]));
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await Promise.all([...KEYS.values()].map(async key => {
    if (await cache.match(key)) return;
    const r = await fetch(key, { cache: 'reload' });
    if (!r.ok || r.redirected) throw new Error('could not fetch ' + key);
    await cache.put(key, r);
  }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), wanted = new Set(KEYS.values());
  for (const r of await cache.keys()) if (!wanted.has(r.url)) await cache.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'use-new-version') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url); u.search = ''; u.hash = '';
  const key = KEYS.get(u.href);
  if (key) e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
