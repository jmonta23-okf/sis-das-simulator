/**
 * serviceWorker.test.ts — el SW generat ha de precachejar '/' i mai '/index.html',
 * i ha d'excloure els artefactes de Cloudflare del precache.
 */

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildServiceWorkerSource, isPrecacheExcluded } from '../swSource';

describe('buildServiceWorkerSource', () => {
  const source = buildServiceWorkerSource({
    cachePrefix: 'sis-das-',
    version: 'abc123def456',
    precache: ['/assets/index.js', '/manifest.json', '/'],
  });

  it("precacheja '/' i no '/index.html'", () => {
    expect(source).toContain('"/"');
    expect(source).not.toContain('/index.html');
  });

  it('la navegació offline fa servir caches.match("/") i refà les respostes redirigides', () => {
    expect(source).toContain("caches.match('/')");
    expect(source).toContain('hit.redirected');
    expect(source).toContain('new Response(hit.body');
  });

  it('esborra les cachés antigues del prefix i accepta SKIP_WAITING', () => {
    expect(source).toContain("k.startsWith('sis-das-')");
    expect(source).toContain('SKIP_WAITING');
  });
});

describe('isPrecacheExcluded', () => {
  it('exclou sw.js, _headers, _redirects, wrangler.json, .assetsignore, .map i fitxers ocults', () => {
    for (const f of [
      'sw.js',
      '_headers',
      '_redirects',
      'wrangler.json',
      '.assetsignore',
      'assets/app-abc.js.map',
      '.DS_Store',
      'sub/.amagat',
    ]) {
      expect(isPrecacheExcluded(f), f).toBe(true);
    }
  });

  it('no exclou els fitxers reals de l\'app', () => {
    for (const f of ['index.html', 'manifest.json', 'favicon.svg', 'icon-192.png', 'assets/index-abc.js']) {
      expect(isPrecacheExcluded(f), f).toBe(false);
    }
  });
});

describe("dist/sw.js (si existeix el build)", () => {
  const swPath = resolve(process.cwd(), 'dist', 'sw.js');

  it("conté '/' i cap ocurrència de '/index.html', '/_headers', '/_redirects', '/wrangler.json' ni '/.assetsignore'", () => {
    if (!existsSync(swPath)) return; // abans del build: es valida el generador
    const built = readFileSync(swPath, 'utf8');
    expect(built).toContain('"/"');
    for (const prohibit of ['/index.html', '/_headers', '/_redirects', '/wrangler.json', '/.assetsignore']) {
      expect(built, prohibit).not.toContain(prohibit);
    }
  });
});
