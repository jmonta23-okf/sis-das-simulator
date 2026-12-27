import { describe, expect, it } from 'vitest';
import { UI_TRANSLATIONS, DAS_GLOSSARY } from './translations';

/**
 * Smoke test de base (Sprint 0): comprova que el diccionari UI té paritat
 * de claus als tres idiomes. No valida contingut normatiu.
 */
describe('UI_TRANSLATIONS', () => {
  const langs = ['ca', 'es', 'en'] as const;
  const baseKeys = Object.keys(UI_TRANSLATIONS.ca).sort();

  it('defineix els tres idiomes', () => {
    expect(Object.keys(UI_TRANSLATIONS).sort()).toEqual([...langs].sort());
  });

  it.each(langs)('l\'idioma %s té les mateixes claus que ca', (lang) => {
    expect(Object.keys(UI_TRANSLATIONS[lang]).sort()).toEqual(baseKeys);
  });

  it.each(langs)('l\'idioma %s no té valors buits', (lang) => {
    for (const [key, value] of Object.entries(UI_TRANSLATIONS[lang])) {
      expect(typeof value, `${lang}.${key}`).toBe('string');
      expect(value.trim().length, `${lang}.${key}`).toBeGreaterThan(0);
    }
  });
});

describe('DAS_GLOSSARY', () => {
  it('cada terme té ca, en, definició i mòdul', () => {
    expect(DAS_GLOSSARY.length).toBeGreaterThan(0);
    for (const term of DAS_GLOSSARY) {
      expect(term.ca.trim().length).toBeGreaterThan(0);
      expect(term.en.trim().length).toBeGreaterThan(0);
      expect(term.def.trim().length).toBeGreaterThan(0);
      expect(term.module).toMatch(/^MP\d{4}$/);
    }
  });
});
