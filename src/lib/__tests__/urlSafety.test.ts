import { describe, expect, it } from 'vitest';
import { isSafeHttpUrl } from '../urlSafety';

describe('isSafeHttpUrl', () => {
  it('accepta http(s) i rutes relatives', () => {
    expect(isSafeHttpUrl('https://example.com/a')).toBe(true);
    expect(isSafeHttpUrl('http://example.com')).toBe(true);
    expect(isSafeHttpUrl('/ruta/interna')).toBe(true);
  });

  it('bloqueja javascript:, data: i altres esquemes', () => {
    for (const url of [
      'javascript:alert(1)',
      ' JavaScript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'blob:https://example.com/abc',
      'file:///etc/passwd',
      '',
      null,
      undefined,
    ]) {
      expect(isSafeHttpUrl(url), String(url)).toBe(false);
    }
  });
});
