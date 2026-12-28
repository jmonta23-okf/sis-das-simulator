import { describe, expect, it } from 'vitest';
import { TRAP_CASES, type TrapCase } from '../TrapCases';

const tc = (id: number): TrapCase => {
  const c = TRAP_CASES.find((x) => x.id === id);
  if (!c) throw new Error(`Trap Case #${id} no existeix`);
  return c;
};

const codisCorrectes = TRAP_CASES.flatMap((c) =>
  [c.codiCorrecteDP, ...(c.codisCorrectesDS ?? []), c.procedimentCorrecte].filter(
    (x): x is string => typeof x === 'string'
  )
);

const DxC = /^[A-Z][0-9][0-9A-Z](?:\.[0-9A-Z]{1,4})?$/;
const PCS = /^[0-9][0-9A-Z]{6}$/;
const OBSOLETS = ['K35.9', 'O82.0', 'I50.2', 'Z52.0', 'T74.1', 'E78.0', 'N18.3', 'Z51.1', 'S06.0', 'V43.52'];

describe('Trap Cases · codis correctes alineats amb CIE-10-ES 6a edicio', () => {
  it('hi ha els 15 casos', () => {
    expect(TRAP_CASES).toHaveLength(15);
  });

  it('cap codi correcte no és un codi obsolet o incomplet', () => {
    for (const c of OBSOLETS) {
      expect(codisCorrectes, c).not.toContain(c);
    }
  });

  it('tots els codis correctes tenen format terminal (DxC o PCS de 7 caràcters)', () => {
    for (const c of codisCorrectes) {
      expect(DxC.test(c) || PCS.test(c), c).toBe(true);
    }
  });

  it('TC #2 ensenya la norma espanyola: Z38 prohibit com a DP al SNS', () => {
    const c = tc(2);
    expect(c.codiAssignatDP).toBe('Z38.00');
    expect(c.codiCorrecteDP).toBe('O82');
    expect(c.codisCorrectesDS ?? []).toEqual([]);
    expect(c.escenari).toContain('Z38');
    expect(c.normativa).toContain('Fals Amic #1');
    expect(c.normativa.toLowerCase()).toContain('prohibit');
    expect(c.explicacio).toContain('P05-P96');
    expect(c.explicacio).toContain('Z05.-');
    expect(c.explicacio.toLowerCase()).toContain('bressols');
  });

  it('TC #4 corregeix K35.9 pel terminal K35.80', () => {
    const c = tc(4);
    expect(c.codiCorrecteDP).toBe('K35.80');
    expect(c.codiAssignatDP).toBe('R10.31');
  });

  it('TC #8 (efecte advers de fàrmac) no porta Y83/Y84 i ho explica', () => {
    const c = tc(8);
    expect(c.codisCorrectesDS).toEqual(['T88.6XXA', 'T36.0X5A']);
    for (const codi of c.codisCorrectesDS ?? []) {
      expect(codi.startsWith('Y83') || codi.startsWith('Y84')).toBe(false);
    }
    expect(c.normativa).toContain('NO porten Y83/Y84');
  });

  it('TC #13 fa servir el codi terminal Z52.000 com a DS', () => {
    const c = tc(13);
    expect(c.codiAssignatDP).toBe('Z52.000');
    expect(c.codisCorrectesDS).toEqual(['Z52.000']);
    expect(c.codiCorrecteDP).toBe('J45.909');
  });

  it('TC #14 manté M84.552A com a DP correcte', () => {
    expect(tc(14).codiCorrecteDP).toBe('M84.552A');
  });

  it('cap escenari no esmenta O82.0', () => {
    for (const c of TRAP_CASES) {
      expect(c.escenari.includes('O82.0'), `#${c.id}`).toBe(false);
    }
  });
});
