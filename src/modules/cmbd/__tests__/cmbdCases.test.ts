import { describe, expect, it } from 'vitest';
import {
  CMBD_CASES_2026,
  getCasesAsCMBDRecords,
  getCorrectCases2026,
  getErrorCases2026,
} from '../CMBDCases2026';

const OBSOLETS = ['K35.9', 'O82.0', 'I50.2', 'T74.1', 'E78.0', 'N18.3', 'Z51.1', 'S06.0', 'Z52.0'];

const totsElsCodis = CMBD_CASES_2026.flatMap((c) =>
  [
    c.dades.diagnosticPrincipal,
    ...c.dades.diagnosticsSecundaris,
    c.dades.procedimentPrincipal,
    ...(c.dades.procedimentsSecundaris ?? []),
  ].filter((x): x is string => typeof x === 'string')
);

const cas = (id: string) => {
  const c = CMBD_CASES_2026.find((x) => x.dades.id === id);
  if (!c) throw new Error(`Cas ${id} no existeix`);
  return c;
};

describe('CMBD-HA 2026 · 10 casos d\'auditoria', () => {
  it('hi ha 10 casos (correctes i amb errors intencionats)', () => {
    expect(CMBD_CASES_2026).toHaveLength(10);
    expect(getCorrectCases2026().length).toBeGreaterThan(0);
    expect(getErrorCases2026().length).toBeGreaterThan(0);
    expect(getCasesAsCMBDRecords()).toHaveLength(10);
  });

  it('cap cas no conté codis obsolets o incomplets', () => {
    for (const c of OBSOLETS) {
      expect(totsElsCodis, c).not.toContain(c);
    }
  });

  it('codis clau amb el fill terminal de la 6a edició', () => {
    expect(cas('CMBD-2026-007').dades.diagnosticPrincipal).toBe('K35.80');
    expect(cas('CMBD-2026-005').dades.diagnosticPrincipal).toBe('T74.11XA');
    expect(cas('CMBD-2026-004').dades.diagnosticPrincipal).toBe('I50.21');
    expect(cas('CMBD-2026-006').dades.diagnosticPrincipal).toBe('I50.21');
    expect(cas('CMBD-2026-009').dades.diagnosticPrincipal).toBe('I50.21');
    expect(cas('CMBD-2026-003').dades.diagnosticsSecundaris).toEqual(['Z51.11', 'D63.8']);
    expect(cas('CMBD-2026-010').dades.diagnosticsSecundaris).toEqual(['I50.22', 'E11.9', 'N18.30']);
  });

  it('els procediments principals tenen format PCS de 7 caràcters', () => {
    for (const c of CMBD_CASES_2026) {
      if (c.dades.procedimentPrincipal) {
        expect(c.dades.procedimentPrincipal, c.dades.id).toMatch(/^[0-9][0-9A-Z]{6}$/);
      }
    }
  });

  it('els diagnòstics principals tenen format CIE-10-ES terminal', () => {
    for (const c of CMBD_CASES_2026) {
      expect(c.dades.diagnosticPrincipal, c.dades.id).toMatch(/^[A-Z][0-9][0-9A-Z](?:\.[0-9A-Z]{1,4})?$/);
    }
  });
});
