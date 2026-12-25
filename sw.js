const FILES = [["assets/commentary-CfxjQ4Yq.js","b7b4fac64e",429394],["assets/index-B3hiwOFh.css","d30f2d37b2",560],["assets/index-kXJXkWcM.js","3742a2ea06",3162],["assets/main-BnEtyAZ0.js","a413ae2f0a",1405064],["assets/main-Jix_HbRs.css","4b54dae78b",147540],["icons/icon-180.png","d53a6165d9",22045],["icons/icon-192.png","feed58b10c",24184],["icons/icon-512.png","21f092a9de",94001],["./","0256df8439",1156],["manifest.webmanifest","933ba764f1",683],["models/mannequin.glb","69591853d8",7618436],["sounds/boo.wav","351fe07043",242594],["sounds/clap.wav","dd8303fbb8",537644],["sounds/crowd.wav","756f951cb7",768044],["sounds/drum.wav","d916db0f92",547244],["sounds/goal.wav","fa42836b02",374894],["sounds/ooh.wav","2d0de1ecb1",158804],["sounds/rain.wav","ae25716de4",512044],["sounds/vuvuzela.wav","80d2c28873",640044]];
const CACHE = 'game-files';
const keyOf = (path, print) => { const u = new URL(path, self.registration.scope); u.search = 'v=' + print; return u.href; };
const SIZES = new Map(FILES.map(([path, print, bytes]) => [keyOf(path, print), bytes]));
const TOTAL = FILES.reduce((n, f) => n + f[2], 0);
const KEYS = new Map(FILES.map(([path, print]) => [new URL(path, self.registration.scope).href, keyOf(path, print)]));
const tell = async msg => { for (const c of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) c.postMessage(msg); };
const get = async key => {
  for (let tries = 1; ; tries++) {
    try {
      const r = await fetch(key, { cache: 'reload' });
      if (!r.ok || r.redirected) throw new Error('could not fetch ' + key);
      return r;
    } catch (err) { if (tries === 3) throw err; await new Promise(go => setTimeout(go, tries * 1000)); }
  }
};
// brings in whatever is missing; what has arrived stays, so a broken download goes on where it stopped
const fill = async () => {
  const cache = await caches.open(CACHE);
  let done = 0;
  const all = await Promise.allSettled([...KEYS.values()].map(async key => {
    if (!await cache.match(key)) await cache.put(key, await get(key));
    done += SIZES.get(key);
    await tell({ kept: done / TOTAL });
  }));
  const bad = all.find(r => r.status === 'rejected');
  if (bad) { await tell({ failed: true }); throw bad.reason; }
};
self.addEventListener('install', e => e.waitUntil(fill()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), wanted = new Set(KEYS.values());
  for (const r of await cache.keys()) if (!wanted.has(r.url)) await cache.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('message', e => {
  if (e.data === 'use-new-version') self.skipWaiting();
  if (e.data === 'check') e.waitUntil(fill().catch(() => undefined));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url); u.search = ''; u.hash = '';
  const key = KEYS.get(u.href);
  if (key) e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
