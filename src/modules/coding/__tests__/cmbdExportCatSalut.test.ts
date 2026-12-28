import { describe, expect, it } from 'vitest';
import { CATSALUT_RULES, validarRegistreCatSalut } from '../CMBDExportCatSalut';
import type { CMBDRecord } from '../../../shared/db/schema';

const base: CMBDRecord = {
  id: 'TEST-1',
  nhc: 'H2026-00001',
  centreCodi: 'HBLX',
  dataIngres: '2026-05-01T09:00:00',
  dataAlta: '2026-05-05T12:00:00',
  tipusAlta: 'domicili',
  diagnosticPrincipal: 'J15.9',
  diagnosticsSecundaris: ['I10'],
  procedimentPrincipal: undefined,
  procedimentsSecundaris: [],
  sexe: 'M',
  edatIngres: 60,
  cpResidencia: '08001',
  pesGRD: 1.2,
  grupGRD: '194',
  codiProcedencia: 'URGENCIES',
  tipusAltaDetallat: 'DOMICILI',
  grauDependencia: 'G0',
  codiZBS: 'ZBS-001',
  codiABS: 'ABS-0001',
  situacioEspecial: 'CAP',
};

const rec = (over: Partial<CMBDRecord> = {}): CMBDRecord => ({ ...base, ...over });
const rule = (codi: string) => {
  const r = CATSALUT_RULES.find((x) => x.codi === codi);
  if (!r) throw new Error(`Regla ${codi} no trobada`);
  return r;
};

describe('CatSalut · 44 regles de validació CMBD-HA 2026', () => {
  it('hi ha 44 regles amb codi únic, nom, descripció i missatge', () => {
    expect(CATSALUT_RULES).toHaveLength(44);
    expect(new Set(CATSALUT_RULES.map((r) => r.codi)).size).toBe(44);
    for (const r of CATSALUT_RULES) {
      expect(r.nom.length, r.codi).toBeGreaterThan(0);
      expect(r.descripcio.length, r.codi).toBeGreaterThan(0);
      expect(typeof r.missatgeError(rec()), r.codi).toBe('string');
      expect(typeof r.validar(rec()), r.codi).toBe('boolean');
    }
  });

  it('cap regla no llança excepció amb un registre qualsevol', () => {
    const estrany = rec({ diagnosticPrincipal: '', diagnosticsSecundaris: [], edatIngres: 0, dataAlta: '2026-04-01T00:00:00' });
    expect(() => validarRegistreCatSalut(estrany)).not.toThrow();
  });

  it('Z38 com a DP és error crític (Fals Amic #1: prohibit al SNS)', () => {
    const z38 = rec({ diagnosticPrincipal: 'Z38.00', edatIngres: 0 });
    expect(rule('EDAT-004').validar(z38)).toBe(false);
    expect(rule('EDAT-004').missatgeError(z38)).toContain('Z38');
    const res = validarRegistreCatSalut(z38);
    expect(res.valid).toBe(false);
    expect(res.errors.map((e) => e.codi)).toContain('EDAT-004');
  });

  it('EDAT-004 no marca un DP permès (O82 en dona)', () => {
    const cesaria = rec({ diagnosticPrincipal: 'O82', sexe: 'F', edatIngres: 34 });
    expect(rule('EDAT-004').validar(cesaria)).toBe(true);
  });

  it('gènere: codi obstètric en pacient masculí (GEN-001)', () => {
    const maleCesaria = rec({ diagnosticPrincipal: 'O82', sexe: 'M', edatIngres: 31 });
    expect(rule('GEN-001').validar(maleCesaria)).toBe(false);
  });

  it('edat: codi obstètric fora del rang 10-55 (EDAT-001)', () => {
    const nen = rec({ diagnosticPrincipal: 'O82', sexe: 'F', edatIngres: 8 });
    expect(rule('EDAT-001').validar(nen)).toBe(false);
  });

  it('format: DP buit (DP-001) i procediment sense 7 caràcters (PRO-002)', () => {
    expect(rule('DP-001').validar(rec({ diagnosticPrincipal: '' }))).toBe(false);
    expect(rule('PRO-002').validar(rec({ procedimentPrincipal: '0SRB0J' }))).toBe(false);
    expect(rule('PRO-002').validar(rec({ procedimentPrincipal: '0SRB0J9' }))).toBe(true);
  });
});
