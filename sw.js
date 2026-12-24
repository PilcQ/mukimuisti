/* MukiMuisti toimii ilman verkkoa: tallennettu versio avautuu heti ja päivittyy taustalla.
   Nosta version numeroa, kun ASSETS-lista muuttuu. */
const CACHE = 'mukimuisti-v3';
const ASSETS = ['./', 'manifest.webmanifest', 'vendor/zxing-0.23.0.min.js', 'vendor/supabase-2.121.0.js', 'tietosuoja.html', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())));

/* Samassa osoitteessa voi olla muitakin sovelluksia, joten poistetaan vain omat vanhat välimuistit */
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mukimuisti-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || !(r.url.startsWith(self.registration.scope) || FONTS.includes(u.origin))) return;
  const key = r.mode === 'navigate' ? self.registration.scope : r;
  const fresh = fetch(r).then(async res => {
    if (res.ok || res.type === 'opaque') await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
