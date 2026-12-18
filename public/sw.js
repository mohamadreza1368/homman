// HOOMAAN Offline Asset Cache Service Worker
// Caches immutable 3D GLB meshes, Draco WASM decoders, and clinical catalogs
// so mobile and tablet browsers do not re-download ~62 MB of 3D assets on repeat visits.

const ASSET_CACHE = "hoomaan-3d-assets-v1";
const SHELL_CACHE = "hoomaan-shell-v1";

const IMMUTABLE_ASSET_PATTERN = /\.(glb|wasm)$/i;
const CATALOG_DATA_PATTERN = /\/(anatomy|diseases|draco)\/.*\.(json|js)$/i;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== ASSET_CACHE && k !== SHELL_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for heavy 3D GLB models and Draco WASM decoders
  if (IMMUTABLE_ASSET_PATTERN.test(url.pathname)) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const fresh = await fetch(request);
        if (fresh.ok) {
          cache.put(request, fresh.clone());
        }
        return fresh;
      }),
    );
    return;
  }

  // Stale-while-revalidate for anatomy & disease JSON manifests
  if (CATALOG_DATA_PATTERN.test(url.pathname)) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((fresh) => {
            if (fresh.ok) cache.put(request, fresh.clone());
            return fresh;
          })
          .catch(() => cached);
        return cached || networkPromise;
      }),
    );
  }
});
