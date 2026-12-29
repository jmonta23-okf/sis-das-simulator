import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { buildServiceWorkerSource, isPrecacheExcluded } from './src/lib/swSource';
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

const CACHE_PREFIX = 'sis-das-';

/**
 * sisDasServiceWorker(): genera `dist/sw.js` en acabar el build.
 *
 * - Calcula un hash SHA-256 truncat (12 hex) de tots els fitxers de `dist/`
 *   i el fa servir com a nom de caché (`sis-das-<hash>`).
 * - Precacheja els fitxers reals del build, amb `'/'` (mai `'/index.html'`):
 *   Cloudflare redirigeix `/index.html` → `/`.
 * - Exclou `sw.js`, els `.map`, els fitxers ocults (`.DS_Store`,
 *   `.assetsignore`) i els artefactes de Cloudflare (`wrangler.json`,
 *   `_headers`, `_redirects`), que Cloudflare no serveix per HTTP.
 * - El codi del SW el genera `buildServiceWorkerSource()` (`src/lib/swSource.ts`).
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
        .filter((f) => !isPrecacheExcluded(f))
        .sort();

      const hash = createHash('sha256');
      for (const f of fitxers) {
        hash.update(f);
        hash.update(readFileSync(join(outDir, f)));
      }
      const versio = hash.digest('hex').slice(0, 12);
      // Cloudflare redirigeix /index.html → /: es precacheja '/' i mai '/index.html'.
      const precache = fitxers
        .filter((f) => f !== 'index.html')
        .map((f) => `/${f}`)
        .concat(['/']);

      const sw = buildServiceWorkerSource({ cachePrefix: CACHE_PREFIX, version: versio, precache });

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
