import { describe, expect, it, vi, afterEach } from 'vitest';
import { clearCachesSafe, executePanicRgpd, type PanicEnv } from '../panicRgpd';

describe('executePanicRgpd', () => {
  it('esborra IndexedDB, localStorage, sessionStorage i les cachés, en aquest ordre', async () => {
    const ordre: string[] = [];
    const env: PanicEnv = {
      deleteDatabase: vi.fn(async () => {
        ordre.push('indexedDB');
      }),
      clearLocalStorage: vi.fn(() => {
        ordre.push('localStorage');
      }),
      clearSessionStorage: vi.fn(() => {
        ordre.push('sessionStorage');
      }),
      clearCaches: vi.fn(async () => {
        ordre.push('caches');
        return 4;
      }),
    };

    const report = await executePanicRgpd(env);

    expect(ordre).toEqual(['indexedDB', 'localStorage', 'sessionStorage', 'caches']);
    expect(env.deleteDatabase).toHaveBeenCalledTimes(1);
    expect(env.clearLocalStorage).toHaveBeenCalledTimes(1);
    expect(env.clearSessionStorage).toHaveBeenCalledTimes(1);
    expect(env.clearCaches).toHaveBeenCalledTimes(1);
    expect(report).toEqual({
      indexedDb: true,
      localStorage: true,
      sessionStorage: true,
      cachesDeleted: 4,
      errors: [],
    });
  });

  it('continua amb la resta de neteges si IndexedDB falla, i ho informa', async () => {
    const env: PanicEnv = {
      deleteDatabase: vi.fn(async () => {
        throw new Error('Bloquejada per una altra pestanya');
      }),
      clearLocalStorage: vi.fn(),
      clearSessionStorage: vi.fn(),
      clearCaches: vi.fn(async () => 1),
    };

    const report = await executePanicRgpd(env);

    expect(report.indexedDb).toBe(false);
    expect(report.localStorage).toBe(true);
    expect(report.sessionStorage).toBe(true);
    expect(report.cachesDeleted).toBe(1);
    expect(report.errors).toHaveLength(1);
    expect(report.errors[0]).toContain('Bloquejada');
  });

  it('també continua si localStorage o caches llancen', async () => {
    const env: PanicEnv = {
      deleteDatabase: vi.fn(async () => undefined),
      clearLocalStorage: vi.fn(() => {
        throw new Error('QuotaExceeded');
      }),
      clearSessionStorage: vi.fn(),
      clearCaches: vi.fn(async () => {
        throw new Error('CacheStorage no disponible');
      }),
    };

    const report = await executePanicRgpd(env);

    expect(report.indexedDb).toBe(true);
    expect(report.localStorage).toBe(false);
    expect(report.sessionStorage).toBe(true);
    expect(report.cachesDeleted).toBe(0);
    expect(report.errors).toHaveLength(2);
  });
});

describe('clearCachesSafe', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('esborra totes les cachés del Service Worker', async () => {
    const esborrades: string[] = [];
    vi.stubGlobal('caches', {
      keys: async () => ['sis-das-blanxart-v1', 'workbox-precache'],
      delete: async (key: string) => {
        esborrades.push(key);
        return true;
      },
    });

    const n = await clearCachesSafe();

    expect(n).toBe(2);
    expect(esborrades).toEqual(['sis-das-blanxart-v1', 'workbox-precache']);
  });

  it('retorna 0 sense error si el navegador no té CacheStorage', async () => {
    vi.stubGlobal('caches', undefined);
    expect(await clearCachesSafe()).toBe(0);
  });
});
