/**
 * teacherSessions.ts — persistència de les sessions importades pel docent a
 * `sessionStorage`: sobreviuen a un F5 però es tanquen en tancar la pestanya.
 *
 * No s'usa `parseStudentExport()` en llegir perquè aquí es desa ja la forma
 * interna `StudentExport` (amb `studentId`, `reflection`, `level`…), que el
 * parser v1/llegat no preservaria. Es valida l'estructura mínima abans de
 * retornar-la.
 */

import type { StudentExport } from '../shared/services/exportService';

export const TEACHER_SESSIONS_KEY = 'sis_das_teacher_sessions';

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

function isStudentExportLike(x: unknown): x is StudentExport {
  if (x === null || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;
  if (typeof o.alumne !== 'string' || typeof o.puntuacioGlobal !== 'number') return false;
  const m = o.missions as Record<string, unknown> | undefined;
  if (!m || typeof m !== 'object' || typeof m.completades !== 'number') return false;
  if (o.competencies === null || typeof o.competencies !== 'object') return false;
  return true;
}

/** Llegeix els alumnes desats a la sessió del navegador (mai llança). */
export function readImportedStudents(): StudentExport[] {
  const ss = storage();
  if (!ss) return [];
  try {
    const raw = ss.getItem(TEACHER_SESSIONS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStudentExportLike);
  } catch {
    return [];
  }
}

/** Desa els alumnes importats a la sessió del navegador. */
export function writeImportedStudents(students: readonly StudentExport[]): void {
  const ss = storage();
  if (!ss) return;
  try {
    ss.setItem(TEACHER_SESSIONS_KEY, JSON.stringify(students));
  } catch {
    /* quota exhaurida o mode privat: es queda només en memòria */
  }
}

/** Esborra les sessions importades de `sessionStorage`. */
export function clearImportedStudents(): void {
  const ss = storage();
  if (!ss) return;
  try {
    ss.removeItem(TEACHER_SESSIONS_KEY);
  } catch {
    /* res a fer */
  }
}
