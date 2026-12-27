/**
 * idValidators.ts — validació i generació d'identificadors (DNI/NIE i CIP).
 *
 * - DNI: 8 dígits + lletra de control calculada amb el mòdul 23
 *   (`TRWAGMYFPDXBNJZSQVHLCKE`), tal com estableix la normativa espanyola.
 * - NIE: X/Y/Z + 7 dígits + lletra; la lletra inicial es tradueix a dígit
 *   (X→0, Y→1, Z→2) abans d'aplicar el mòdul 23.
 * - CIP: aquí fem servir el format sintètic de 14 caràcters
 *   (4 lletres + 1 dígit de sexe + 6 dígits YYMMDD + 3 dígits de control).
 *
 * ⚠️ TOT EL QUE GENERA AQUEST MÒDUL ÉS SINTÈTIC PER A DOCÈNCIA: no correspon
 * a cap persona real i els 3 dígits de control del CIP no reprodueixen cap
 * algorisme oficial del CatSalut. Serveix perquè el simulador tingui
 * identificadors formalment coherents i validables en formulari.
 */

export const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';

export const CIP_LENGTH = 14;
export const CIP_SYNTHETIC_NOTICE =
  'Identificadors sintètics amb finalitat docent: no corresponen a cap persona real.';

const NIE_PREFIX_TO_DIGIT: Record<string, string> = { X: '0', Y: '1', Z: '2' };

/** Normalitza un identificador: treu espais, punts i guions i passa a majúscules. */
export function normalizeId(value: string): string {
  return String(value ?? '').replace(/[\s.-]/g, '').toUpperCase();
}

/**
 * Lletra de control d'un DNI de 8 dígits (mòdul 23).
 * Retorna cadena buida si `digits` no són exactament 8 dígits.
 */
export function computeDniLetter(digits: string | number): string {
  const d = String(digits).trim();
  if (!/^\d{8}$/.test(d)) return '';
  return DNI_LETTERS[Number(d) % 23];
}

/** Valida un DNI (8 dígits + lletra) o un NIE (X/Y/Z + 7 dígits + lletra). */
export function validateDniNie(value: string): boolean {
  const v = normalizeId(value);
  if (/^\d{8}[A-Z]$/.test(v)) {
    return computeDniLetter(v.slice(0, 8)) === v[8];
  }
  if (/^[XYZ]\d{7}[A-Z]$/.test(v)) {
    const digits = NIE_PREFIX_TO_DIGIT[v[0]] + v.slice(1, 8);
    return computeDniLetter(digits) === v[8];
  }
  return false;
}

/**
 * Genera un DNI sintètic determinista a partir d'un índex (0, 1, 2…).
 * El número de 8 dígits es deriva de l'índex i la lletra és la que toca per
 * mòdul 23, de manera que el resultat sempre passa `validateDniNie`.
 * Sintètic: no correspon a cap persona real.
 */
export function generateSyntheticDni(index: number): string {
  const n = Math.max(0, Math.trunc(index));
  const digits = String(10_000_000 + ((n * 7919) % 90_000_000)).padStart(8, '0');
  return `${digits}${computeDniLetter(digits)}`;
}

const CIP_CONSONANTS = 'BCDFGHJKLMNPQRSTVWXYZ';

/**
 * Genera un CIP sintètic de 14 caràcters:
 *   [0-3] 4 lletres · [4] sexe (0 home, 1 dona, 2 indefinit) ·
 *   [5-10] data de naixement YYMMDD · [11-13] control sintètic.
 * Determinista a partir de l'índex; sintètic i no vàlid com a CIP oficial.
 */
export function generateSyntheticCip(index: number): string {
  const n = Math.max(0, Math.trunc(index));

  let lletres = '';
  for (let k = 0; k < 4; k++) {
    lletres += CIP_CONSONANTS[(n * (k + 1) * (k + 1) + k * 7) % CIP_CONSONANTS.length];
  }

  const sexe = String(n % 3);
  const yy = String(40 + ((n * 3) % 60)).padStart(2, '0');
  const mm = String(1 + (n % 12)).padStart(2, '0');
  const dd = String(1 + ((n * 5) % 28)).padStart(2, '0');
  const control = String((n * 137 + 101) % 1000).padStart(3, '0');

  return `${lletres}${sexe}${yy}${mm}${dd}${control}`;
}

/**
 * Valida el format del CIP sintètic de 14 caràcters
 * (4 lletres + dígit de sexe 0/1/2 + YYMMDD + 3 dígits de control).
 */
export function validateCipFormat(value: string): boolean {
  const v = normalizeId(value);
  if (!/^[A-Z]{4}[012]\d{9}$/.test(v)) return false;
  const mes = Number(v.slice(7, 9));
  const dia = Number(v.slice(9, 11));
  return mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31;
}
