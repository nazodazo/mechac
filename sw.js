const VERSION = "fwdop-v15";
const CACHE = VERSION;

// Everything needed to boot offline. The four js/ files are classic scripts loaded in
// dependency order by index.html, and the sprite strips are now real PNGs rather than
// inlined base64 — so unlike previous versions this list is load-bearing: a missing
// entry means a blank screen on a cold offline start, not just a missing sprite.
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./js/config.js",
  "./js/data.js",
  "./js/tech.js",
  "./js/worldgen.js",
  "./assets/sprites/north.png",
  "./assets/sprites/north-east.png",
  "./assets/sprites/east.png",
  "./assets/sprites/south-east.png",
  "./assets/sprites/south.png",
  "./assets/sprites/south-west.png",
  "./assets/sprites/west.png",
  "./assets/sprites/north-west.png",
  "./assets/fonts/GeistMono-Regular.woff2",
  "./assets/fonts/GeistMono-Medium.woff2"
];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", e=>{
  e.waitUntil(
    caches.keys().then(keys=>
      Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first, cache fallback. Correct while iterating (you always get the latest
// build without fighting the cache), but backwards for a shipped game: the content only
// changes when VERSION is bumped, so every launch pays a round-trip for bytes we already
// have, and a weak or captive-portal connection stalls until the fetch times out.
// Switch to cache-first (or stale-while-revalidate) at ship time — the VERSION bump above
// plus the activate handler's cache sweep is already the invalidation mechanism that needs.
self.addEventListener("fetch", e=>{
  e.respondWith(
    fetch(e.request)
      .then(res=>{
        const copy = res.clone();
        caches.open(CACHE).then(c=>c.put(e.request, copy));
        return res;
      })
      .catch(()=>caches.match(e.request))
  );
});
