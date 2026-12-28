import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// ─── Utilitats del Service Worker ───

function llistarFitxers(dir: string, base: string = dir): string[] {
  const fitxers: string[] = [];
  for (const entry of readdirSync(dir)) {
    const complet = join(dir, entry);
    if (statSync(complet).isDirectory()) {
      fitxers.push(...llistarFitxers(complet, base));
    } else {
      fitxers.push(relative(base, complet).replace(/\\/g, '/'));
    }
  }
  return fitxers;
}

/**
 * sisDasServiceWorker(): genera `dist/sw.js` en acabar el build.
 *
 * - Calcula un hash SHA-256 truncat (12 hex) de tots els fitxers de `dist/`
 *   i el fa servir com a nom de caché (`sis-das-<hash>`).
 * - Precacheja tots els fitxers reals del build (assets, index.html, manifest,
 *   icones…) perquè l'aplicació funcioni offline des del primer carregament.
 *   Exclou `sw.js`, els `.map` i els artefactes de Cloudflare (`wrangler.json`,
 *   `.assetsignore`).
 * - Estratègies: navegació SPA network-first amb fallback a /index.html;
 *   /assets/* cache-first; resta cache-first amb xarxa de reserva.
 * - `activate` esborra les cachés `sis-das-*` antigues; missatge SKIP_WAITING
 *   perquè la pàgina pugui activar la versió nova quan l'usuari ho demani.
 */
function sisDasServiceWorker(): Plugin {
  let outDir = '';
  return {
    name: 'sis-das-service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (!outDir || !existsSync(outDir)) return;

      const fitxers = llistarFitxers(outDir)
        .filter((f) => f !== 'sw.js' && !f.endsWith('.map') && f !== 'wrangler.json' && f !== '.assetsignore')
        .sort();

      const hash = createHash('sha256');
      for (const f of fitxers) {
        hash.update(f);
        hash.update(readFileSync(join(outDir, f)));
      }
      const versio = hash.digest('hex').slice(0, 12);
      const precache = fitxers.map((f) => `/${f}`);

      const sw = `/* Generat per sisDasServiceWorker() a vite.config.ts — no editar a mà */
const CACHE = 'sis-das-${versio}';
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
          keys.filter((k) => k.startsWith('sis-das-') && k !== CACHE).map((k) => caches.delete(k))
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

  // Navegació SPA: network-first amb fallback a la còpia local de /index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() =>
        caches.match('/index.html').then((hit) => hit || caches.match('/'))
      )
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

      writeFileSync(join(outDir, 'sw.js'), sw);
      console.log(
        `[sis-das-sw] dist/sw.js generat · versió ${versio} · ${precache.length} fitxers precachejats`
      );
    },
  };
}

// ─── Chunks: separa les llibreries grans per evitar un bundle monòlit ───

function manualChunks(id: string): string | undefined {
  // Mòduls de l'aplicació: un chunk per àrea (evita un únic bundle > 500 kB)
  const modul = id.match(/\/src\/modules\/([a-z-]+)\//);
  if (modul) return `app-${modul[1]}`;
  if (!id.includes('node_modules')) return undefined;
  if (id.includes('dexie')) return 'vendor-db';
  if (id.includes('zod')) return 'vendor-zod';
  if (id.includes('recharts') || id.includes('d3-') || id.includes('internmap') || id.includes('decimal.js') || id.includes('victory-vendor')) {
    return 'vendor-charts';
  }
  if (id.includes('lucide-react')) return 'vendor-ui';
  if (id.includes('react') || id.includes('scheduler') || id.includes('zustand')) return 'vendor-react';
  return undefined;
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), sisDasServiceWorker()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks,
      },
    },
  },
});
