/**
 * studentKeys.ts — claus locals de l'alumne (pseudonimització per codi/àlies).
 *
 * Les claus de `localStorage` es normalitzen amb `sanitizeStudentId()`
 * (retallat, majúscules, només [A-Z0-9_-]).
 */

import { sanitizeStudentId } from './exportSchema';

export const STUDENT_NAME_KEY = 'sis_das_student_name';
export const REFLECTION_KEY_PREFIX = 'sis_das_reflection_';

/** Clau de la reflexió metacognitiva de l'alumne: `sis_das_reflection_<CODI>`. */
export function studentReflectionKey(code: string): string {
  const normalized = sanitizeStudentId(code) || String(code ?? '').trim().toUpperCase();
  return `${REFLECTION_KEY_PREFIX}${normalized}`;
}
