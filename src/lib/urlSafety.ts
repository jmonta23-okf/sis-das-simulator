/**
 * urlSafety.ts — comprovació d'enllaços dinàmics.
 *
 * Només s'admeten URLs `http:` i `https:` (absolutes o relatives respecte de
 * l'origen). Es bloquegen explícitament `javascript:`, `data:`, `blob:` i
 * qualsevol altre esquema.
 */

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const raw = String(url).trim();
  if (raw.length === 0) return false;
  try {
    const parsed = new URL(raw, 'https://localhost/');
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
