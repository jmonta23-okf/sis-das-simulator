/**
 * teacherSession.ts — sessió docent de curta durada (sessionStorage).
 *
 * ⚠️ El PIN és un bloqueig pedagògic d'UX al navegador: no és seguretat
 * criptogràfica (qualsevol alumne amb accés al codi o a les DevTools el pot
 * veure o saltar). Serveix perquè el Teacher Dashboard no s'obri per accident
 * i per separar clarament el rol docent del rol alumne.
 */

export const TEACHER_SESSION_KEY = 'sis_das_teacher_session';
export const TEACHER_PIN_FALLBACK = '1234';

/** PIN configurat a `.env` (`VITE_TEACHER_PIN`); si no n'hi ha, 1234. */
export function getTeacherPin(): string {
  const fromEnv = (import.meta.env as Record<string, string | undefined>).VITE_TEACHER_PIN;
  return fromEnv && fromEnv.trim().length > 0 ? fromEnv.trim() : TEACHER_PIN_FALLBACK;
}

/** Cert si `VITE_TEACHER_PIN` està definit a l'entorn del build. */
export function isTeacherPinConfigured(): boolean {
  const fromEnv = (import.meta.env as Record<string, string | undefined>).VITE_TEACHER_PIN;
  return Boolean(fromEnv && fromEnv.trim().length > 0);
}

export function isTeacherSessionActive(): boolean {
  try {
    return globalThis.sessionStorage?.getItem(TEACHER_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function startTeacherSession(): void {
  try {
    globalThis.sessionStorage?.setItem(TEACHER_SESSION_KEY, '1');
  } catch {
    /* sense sessionStorage (mode privat) la sessió només dura la vista actual */
  }
}

export function endTeacherSession(): void {
  try {
    globalThis.sessionStorage?.removeItem(TEACHER_SESSION_KEY);
  } catch {
    /* res a fer */
  }
}
