import { describe, expect, it } from 'vitest';
import { isValidStudentCode, validateStudentCode, STUDENT_CODE_ERROR_TEXT } from '../studentCode';

describe('studentCode · codi/àlies d\'alumne', () => {
  it('accepta codis alfanumèrics curts amb almenys un dígit', () => {
    for (const code of ['DAS01', 'A01', 'das02', 'HBD01', 'G205', '1234-AB', 'DAS_01']) {
      expect(validateStudentCode(code), code).toBeNull();
      expect(isValidStudentCode(code), code).toBe(true);
    }
  });

  it('rebutja buit, espais i massa curt', () => {
    expect(validateStudentCode('')).toBe('required');
    expect(validateStudentCode('   ')).toBe('required');
    expect(validateStudentCode('DAS 01')).toBe('spaces');
    expect(validateStudentCode('A')).toBe('too_short');
  });

  it('rebutja DNI/NIE amb - o _ i seqüències de 8–9 dígits', () => {
    for (const code of ['12345678Z', '12345678-Z', '12345678_Z', 'X1234567L', 'X1234567_L', 'x1234567_l', '12345678', '123456789']) {
      expect(validateStudentCode(code), code).toBe('dni');
    }
  });

  it('rebutja noms amb punts, espais o accents', () => {
    expect(validateStudentCode('Maria.Garcia')).toBe('name');
    expect(validateStudentCode('Joan Marti')).toBe('spaces');
    expect(validateStudentCode('Josep.Montañà')).toBe('name');
  });

  it('rebutja caràcters no permesos i codis sense cap dígit', () => {
    expect(validateStudentCode('DAS01!')).toBe('chars');
    expect(validateStudentCode('MariaGarcia')).toBe('format');
    expect(validateStudentCode('ANONIM')).toBe('format');
  });

  it('té missatges en català per a tots els errors', () => {
    for (const key of ['required', 'too_short', 'spaces', 'dni', 'name', 'chars', 'format'] as const) {
      expect(STUDENT_CODE_ERROR_TEXT[key].length).toBeGreaterThan(0);
    }
  });
});
