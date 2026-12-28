import { describe, expect, it } from 'vitest';
import { GARANTIES_ESPERA, TARIFES_CATSALUT, TARIFES_PER_REGIM, calcularTempsEspera } from '../billingData';

describe('Facturació MP1523 · dades de referència', () => {
  it('garanties d\'espera: 45 / 90 / 180 / 365 dies', () => {
    const per = (pat: string) => GARANTIES_ESPERA.find((g) => g.patologia.includes(pat))?.tempsMaxim;
    expect(per('oncològica')).toBe(45);
    expect(per('cardíaca')).toBe(90);
    expect(per('cataractes')).toBe(180);
    expect(per('maluc')).toBe(180);
    expect(per('genoll')).toBe(180);
    expect(per('dermatològica')).toBe(365);
  });

  it('les garanties citen el Decret 354/2002 o l\'Ordre SLT/102/2015', () => {
    for (const g of GARANTIES_ESPERA) {
      expect(/Decret 354\/2002|Ordre SLT\/102\/2015/.test(g.decret), g.codi).toBe(true);
    }
  });

  it('tarifes CatSalut: 750 € (GRD 795) a 7.861 € (GRD 211)', () => {
    const valors = TARIFES_CATSALUT.map((t) => t.tarifaBase);
    expect(Math.min(...valors)).toBe(750);
    expect(Math.max(...valors)).toBe(7861);
  });

  it('multiplicadors per règim: MUFACE 0,85 · ISFAS 0,90 · MUGEJU 0,88', () => {
    const mult = (r: string) => TARIFES_PER_REGIM.find((t) => t.règim === r)?.factorMultiplicador;
    expect(mult('CatSalut')).toBe(1);
    expect(mult('MUFACE')).toBe(0.85);
    expect(mult('ISFAS')).toBe(0.90);
    expect(mult('MUGEJU')).toBe(0.88);
  });

  it('calcularTempsEspera: fora i dins de garantia', () => {
    const fora = calcularTempsEspera('2020-01-01', 'G-ONC-01');
    expect(fora.dinsGarantia).toBe(false);
    expect(fora.diesEspera).toBeGreaterThan(45);
    const dins = calcularTempsEspera(new Date().toISOString(), 'G-ONC-01');
    expect(dins.dinsGarantia).toBe(true);
    expect(dins.diesEspera).toBe(0);
  });
});
