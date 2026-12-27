import { describe, expect, it } from 'vitest';
import {
  computeDniLetter,
  generateSyntheticCip,
  generateSyntheticDni,
  normalizeId,
  validateCipFormat,
  validateDniNie,
  CIP_LENGTH,
} from '../idValidators';

describe('computeDniLetter (mòdul 23)', () => {
  it('calcula la lletra de DNIs coneguts', () => {
    expect(computeDniLetter('12345678')).toBe('Z');
    expect(computeDniLetter(48120442)).toBe('A');
    expect(computeDniLetter('00000000')).toBe('T');
  });

  it('retorna cadena buida si no són 8 dígits', () => {
    expect(computeDniLetter('1234567')).toBe('');
    expect(computeDniLetter('1234567A')).toBe('');
    expect(computeDniLetter('')).toBe('');
  });
});

describe('validateDniNie', () => {
  it('accepta DNIs vàlids amb i sense format', () => {
    expect(validateDniNie('12345678Z')).toBe(true);
    expect(validateDniNie('12.345.678-Z')).toBe(true);
    expect(validateDniNie(' 48120442a ')).toBe(true);
  });

  it('rebutja DNIs amb lletra incorrecta o forma invàlida', () => {
    expect(validateDniNie('12345678A')).toBe(false);
    expect(validateDniNie('48120442B')).toBe(false);
    expect(validateDniNie('1234567Z')).toBe(false);
    expect(validateDniNie('123456789Z')).toBe(false);
    expect(validateDniNie('ABCDEFGHZ')).toBe(false);
  });

  it('accepta NIEs amb prefix X, Y i Z', () => {
    expect(validateDniNie('X1234567L')).toBe(true);
    expect(validateDniNie('Y1234567X')).toBe(true);
    expect(validateDniNie('Z1234567R')).toBe(true);
    expect(validateDniNie('x1234567l')).toBe(true);
  });

  it('rebutja NIEs amb lletra incorrecta', () => {
    expect(validateDniNie('X1234567A')).toBe(false);
    expect(validateDniNie('Y1234567L')).toBe(false);
    expect(validateDniNie('W1234567L')).toBe(false);
  });
});

describe('normalizeId', () => {
  it('treu separadors i passa a majúscules', () => {
    expect(normalizeId(' 48.120.442-a ')).toBe('48120442A');
    expect(normalizeId('puig-1830512001')).toBe('PUIG1830512001');
  });
});

describe('generateSyntheticDni', () => {
  it('genera 500 DNIs que passen la validació (mòdul 23)', () => {
    for (let i = 0; i < 500; i++) {
      const dni = generateSyntheticDni(i);
      expect(dni).toMatch(/^\d{8}[A-Z]$/);
      expect(validateDniNie(dni), `índex ${i}: ${dni}`).toBe(true);
    }
  });

  it('és determinista i únic per índex', () => {
    expect(generateSyntheticDni(7)).toBe(generateSyntheticDni(7));
    const set = new Set(Array.from({ length: 500 }, (_, i) => generateSyntheticDni(i)));
    expect(set.size).toBe(500);
  });
});

describe('generateSyntheticCip', () => {
  it('genera CIPs de 14 caràcters amb el format esperat', () => {
    for (let i = 0; i < 500; i++) {
      const cip = generateSyntheticCip(i);
      expect(cip).toHaveLength(CIP_LENGTH);
      expect(cip).toBe(cip.toUpperCase());
      expect(validateCipFormat(cip), `índex ${i}: ${cip}`).toBe(true);
    }
  });

  it('és determinista', () => {
    expect(generateSyntheticCip(3)).toBe(generateSyntheticCip(3));
  });
});

describe('validateCipFormat', () => {
  it('accepta el format sintètic de 14 caràcters', () => {
    expect(validateCipFormat('PUIG1830512001')).toBe(true);
    expect(validateCipFormat('puig1830512001')).toBe(true);
  });

  it('rebutja longituds altres de 14', () => {
    expect(validateCipFormat('PUIG183051200')).toBe(false);
    expect(validateCipFormat('PUIG18305120011')).toBe(false);
  });

  it('rebutja sexe, mes i dia fora de rang', () => {
    expect(validateCipFormat('PUIG3830512001')).toBe(false);
    expect(validateCipFormat('VILAP83051201B')).toBe(false);
    expect(validateCipFormat('PUIG1831312001')).toBe(false);
    expect(validateCipFormat('PUIG1830500001')).toBe(false);
  });

  it('rebutja caràcters no alfanumèrics', () => {
    expect(validateCipFormat('PUIG-830512001')).toBe(false);
    expect(validateCipFormat('PU1G1830512001')).toBe(false);
  });
});
