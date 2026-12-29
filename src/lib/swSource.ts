/**
 * swSource.ts — generador pur del codi del Service Worker.
 *
 * L'usa `sisDasServiceWorker()` (vite.config.ts) en acabar el build. El
 * precache i el fallback de navegació fan servir `'/'` (mai `'/index.html'`):
 * Cloudflare Pages/Workers redirigeix `/index.html` → `/`, i una resposta
 * redirigida en una navegació offline provoca ERR_FAILED al navegador.
 * Per això, si una resposta cachejada arriba amb `redirected === true`, es
 * refà amb `new Response(...)` abans de retornar-la.
 */

export interface ServiceWorkerSourceOptions {
  /** Prefix de les cachés (p. ex. `sis-das-`). */
  cachePrefix: string;
  /** Versió (hash SHA-256 truncat de 12 hex). */
  version: string;
  /** Llista d'URLs precachejades (ha d'incloure `'/'` i no `'/index.html'`). */
  precache: readonly string[];
}

/** Fitxers que MAI no han d'entrar al precache (artefactes de Cloudflare o del build). */
export const PRECACHE_EXCLUDED_FILES: readonly string[] = [
  'sw.js',
  'wrangler.json',
  '.assetsignore',
  '_headers',
  '_redirects',
];

/**
 * Cert si un fitxer de `dist/` s'ha d'excloure del precache:
 * els `.map`, els fitxers ocults (`.DS_Store`, `.assetsignore`…) i els
 * artefactes de Cloudflare (`_headers`, `_redirects`, `wrangler.json`).
 */
export function isPrecacheExcluded(file: string): boolean {
  const normalized = file.replace(/\\/g, '/');
  if (normalized.endsWith('.map')) return true;
  if (normalized.split('/').some((part) => part.startsWith('.'))) return true;
  return PRECACHE_EXCLUDED_FILES.includes(normalized);
}

export function buildServiceWorkerSource({
  cachePrefix,
  version,
  precache,
}: ServiceWorkerSourceOptions): string {
  return `/* Generat per sisDasServiceWorker() a vite.config.ts — no editar a mà */
const CACHE = '${cachePrefix}${version}';
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('${cachePrefix}') && k !== CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegació SPA: network-first amb fallback a la còpia local de '/'.
  // (Mai el fitxer index.html: Cloudflare el redirigeix a '/' i el navegador
  // rebutja respostes redirigides en navegacions offline.)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(async () => {
        const hit = await caches.match('/');
        if (!hit) return Response.error();
        if (hit.redirected) {
          return new Response(hit.body, {
            status: hit.status,
            statusText: hit.statusText,
            headers: hit.headers,
          });
        }
        return hit;
      })
    );
    return;
  }

  // Actius amb hash de /assets/*: cache-first
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res && res.status === 200) {
              const copy = res.clone();
              caches.open(CACHE).then((cache) => cache.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // Resta (manifest, icones, etc.): cache-first amb xarxa de reserva
  event.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
`;
}
