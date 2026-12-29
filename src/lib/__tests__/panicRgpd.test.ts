import { describe, expect, it, vi, afterEach } from 'vitest';
import {
  clearCachesSafe,
  defaultPanicEnv,
  defaultStudentPanicEnv,
  deleteIndexedDbSafe,
  executePanicRgpd,
  executeStudentPanic,
  type PanicEnv,
  type StudentPanicEnv,
} from '../panicRgpd';
import { db } from '../../shared/db/schema';
import { STUDENT_NAME_KEY, studentReflectionKey } from '../studentKeys';

function makeEnv(overrides: Partial<PanicEnv> = {}): PanicEnv {
  return {
    deleteDatabase: vi.fn(async () => undefined),
    clearLocalStorage: vi.fn(),
    clearSessionStorage: vi.fn(),
    clearCaches: vi.fn(async () => 3),
    ...overrides,
  };
}

describe('executePanicRgpd (global, només docent)', () => {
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
    expect(report).toEqual({
      indexedDb: true,
      localStorage: true,
      sessionStorage: true,
      cachesDeleted: 4,
      errors: [],
    });
  });

  it('continua amb la resta de neteges si IndexedDB falla, i ho informa', async () => {
    const env = makeEnv({
      deleteDatabase: vi.fn(async () => {
        throw new Error('Bloquejada per una altra pestanya');
      }),
      clearCaches: vi.fn(async () => 1),
    });

    const report = await executePanicRgpd(env);

    expect(report.indexedDb).toBe(false);
    expect(report.localStorage).toBe(true);
    expect(report.sessionStorage).toBe(true);
    expect(report.cachesDeleted).toBe(1);
    expect(report.errors).toHaveLength(1);
    expect(report.errors[0]).toContain('Bloquejada');
  });

  it('també continua si localStorage o caches llancen', async () => {
    const env = makeEnv({
      clearLocalStorage: vi.fn(() => {
        throw new Error('QuotaExceeded');
      }),
      clearCaches: vi.fn(async () => {
        throw new Error('CacheStorage no disponible');
      }),
    });

    const report = await executePanicRgpd(env);

    expect(report.indexedDb).toBe(true);
    expect(report.localStorage).toBe(false);
    expect(report.sessionStorage).toBe(true);
    expect(report.cachesDeleted).toBe(0);
    expect(report.errors).toHaveLength(2);
  });
});

describe('clearCachesSafe · preserva la caché app-shell del Service Worker', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('esborra només les cachés sis-das-user-data* i no toca sis-das-<hash>', async () => {
    const keys = [
      'sis-das-user-data-reflexions',
      'sis-das-111d8aba0a34',
      'sis-das-user-data-2',
      'workbox-precache',
    ];
    const esborrades: string[] = [];
    const cacheStorage = {
      keys: async () => keys,
      delete: async (key: string) => {
        esborrades.push(key);
        return true;
      },
    };

    const n = await clearCachesSafe([], cacheStorage);

    expect(n).toBe(2);
    expect(esborrades).toEqual(['sis-das-user-data-reflexions', 'sis-das-user-data-2']);
    expect(esborrades).not.toContain('sis-das-111d8aba0a34');
  });

  it('retorna 0 sense error si el navegador no té CacheStorage', async () => {
    vi.stubGlobal('caches', undefined);
    expect(await clearCachesSafe()).toBe(0);
  });

  it('recull l\'error i retorna 0 si cacheStorage.keys falla', async () => {
    const errors: string[] = [];
    const failing = {
      keys: async () => {
        throw new Error('caches trencades');
      },
      delete: async () => true,
    } as unknown as Pick<CacheStorage, 'keys' | 'delete'>;
    expect(await clearCachesSafe(errors, failing)).toBe(0);
    expect(errors.join(' ')).toContain('caches trencades');
  });
});

describe('defaultPanicEnv · propaga els errors reals', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('deleteIndexedDbSafe retorna false i recull l\'error si db.delete falla', async () => {
    const spy = vi.spyOn(db, 'delete').mockRejectedValueOnce(new Error('boom IndexedDB'));
    const errors: string[] = [];
    const ok = await deleteIndexedDbSafe(errors);
    spy.mockRestore();
    expect(ok).toBe(false);
    expect(errors.join(' ')).toContain('boom IndexedDB');
  });

  it('defaultPanicEnv.deleteDatabase llança si deleteIndexedDbSafe falla', async () => {
    const spy = vi.spyOn(db, 'delete').mockRejectedValueOnce(new Error('boom real'));
    await expect(defaultPanicEnv.deleteDatabase()).rejects.toThrow(/boom real/);
    spy.mockRestore();
  });

  it('defaultPanicEnv.clearCaches llança si clearCachesSafe recull errors', async () => {
    const original = globalThis.caches;
    const failingCaches = {
      keys: async () => {
        throw new Error('cache error');
      },
      delete: async () => true,
    } as unknown as CacheStorage;
    Object.defineProperty(globalThis, 'caches', { value: failingCaches, configurable: true });
    try {
      await expect(defaultPanicEnv.clearCaches()).rejects.toThrow(/cache error/);
    } finally {
      Object.defineProperty(globalThis, 'caches', { value: original, configurable: true });
    }
  });
});

describe('Pànic de l\'alumne actiu (equips compartits)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('esborra només els auditLogs del codi actiu (majúscules/minúscules incloses)', async () => {
    const files = [
      { id: 1, timestamp: '2026-12-01T10:00:00.000Z', userId: 'DAS01', action: 'READ' as const, resource: 'hce', resourceId: 'X', details: '', ip: '127.0.0.1' },
      { id: 2, timestamp: '2026-12-01T10:00:00.000Z', userId: 'DAS02', action: 'READ' as const, resource: 'hce', resourceId: 'X', details: '', ip: '127.0.0.1' },
      { id: 3, timestamp: '2026-12-01T10:00:00.000Z', userId: 'das01', action: 'CREATE' as const, resource: 'cmbd', resourceId: 'Y', details: '', ip: '127.0.0.1' },
      { id: 4, timestamp: '2026-12-01T10:00:00.000Z', userId: 'Dra. Puig (DAS-Blanxart)', action: 'UPDATE' as const, resource: 'cmbd', resourceId: 'Z', details: '', ip: '127.0.0.1' },
    ];
    vi.spyOn(db.auditLogs, 'toArray').mockResolvedValueOnce(files as never);
    const bulk = vi.spyOn(db.auditLogs, 'bulkDelete').mockResolvedValueOnce(undefined as never);

    await defaultStudentPanicEnv('DAS01').deleteStudentData();

    expect(bulk).toHaveBeenCalledTimes(1);
    expect(bulk.mock.calls[0][0]).toEqual([1, 3]);
  });

  it('esborra la reflexió i l\'àlies del codi actiu, i conserva els d\'altres alumnes', () => {
    const data = new Map<string, string>([
      [studentReflectionKey('DAS01'), 'reflexió DAS01'],
      [studentReflectionKey('DAS02'), 'reflexió DAS02'],
      [STUDENT_NAME_KEY, 'DAS01'],
    ]);
    vi.stubGlobal('localStorage', {
      removeItem: (key: string) => {
        data.delete(key);
      },
    });

    defaultStudentPanicEnv('das01').clearStudentLocal();

    expect(data.has(studentReflectionKey('DAS01'))).toBe(false);
    expect(data.has(studentReflectionKey('DAS02'))).toBe(true);
    expect(data.has(STUDENT_NAME_KEY)).toBe(false);
  });

  it('executeStudentPanic no toca cachés ni sessionStorage', async () => {
    const studentEnv: StudentPanicEnv = {
      deleteStudentData: vi.fn(async () => undefined),
      clearStudentLocal: vi.fn(),
    };
    const report = await executeStudentPanic('DAS01', studentEnv);

    expect(report).toEqual({ indexedDb: true, localStorage: true, errors: [] });
    expect(studentEnv.deleteStudentData).toHaveBeenCalledTimes(1);
    expect(studentEnv.clearStudentLocal).toHaveBeenCalledTimes(1);
    expect(report).not.toHaveProperty('cachesDeleted');
    expect(report).not.toHaveProperty('sessionStorage');
  });

  it('informa dels errors si IndexedDB de l\'alumne falla', async () => {
    const studentEnv: StudentPanicEnv = {
      deleteStudentData: vi.fn(async () => {
        throw new Error('logs bloquejats');
      }),
      clearStudentLocal: vi.fn(),
    };
    const report = await executeStudentPanic('DAS01', studentEnv);

    expect(report.indexedDb).toBe(false);
    expect(report.localStorage).toBe(true);
    expect(report.errors.join(' ')).toContain('logs bloquejats');
  });
});
