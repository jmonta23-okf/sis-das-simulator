/**
 * cmbdValidation.ts — motor de validació CMBD-HA 2026 (pur, sense React).
 * Separat del component perquè es pugui testar i reutilitzar sense UI.
 */

import type {
  CMBDRecord,
  ValidacioCMBD2026,
  ErrorValidacioCMBD,
  AvisValidacioCMBD,
} from '../../shared/db/schema';
import {
  ZBS_VALIDES_CATALUNYA,
  ABS_VALIDES_CATALUNYA,
} from '../../shared/db/schema';

// ═══ MOTOR DE VALIDACIÓ CMBD-HA 2026 ═══

export function validarCMBD2026(registre: CMBDRecord): ValidacioCMBD2026 {
  const errors: ErrorValidacioCMBD[] = [];
  const avisos: AvisValidacioCMBD[] = [];

  if (registre.codiProcedencia === 'PRESO' && registre.edatIngres < 18) {
    errors.push({ codi: 'ERR-2026-001', camp: 'codiProcedencia', missatge: `Un menor de 18 anys (edat: ${registre.edatIngres}) no pot procedir d'un centre penitenciari d'adults. Llei Orgànica 5/2000.`, severitat: 'critic', normativaRef: 'LO 5/2000 · §3.1.2' });
  }

  if (registre.grauDependencia === 'G3') {
    const codisCronicsGreus = ['G30', 'G20', 'G12', 'F03', 'F02', 'C6', 'I50'];
    const teCronicGreu = registre.diagnosticsSecundaris.some(d => codisCronicsGreus.some(c => d.startsWith(c)));
    if (!teCronicGreu && registre.edatIngres < 65) {
      errors.push({ codi: 'ERR-2026-002', camp: 'grauDependencia', missatge: `G3 en pacient de ${registre.edatIngres} anys requereix crònics greus (Alzheimer, Parkinson, demència) als secundaris.`, severitat: 'major', normativaRef: 'Manual CMBD-HA 2026 §3.4.1' });
    }
    if (registre.edatIngres < 45) {
      avisos.push({ codi: 'AVS-2026-002', camp: 'grauDependencia', missatge: `G3 en pacient de ${registre.edatIngres} anys és molt atípic.`, severitat: 'atencio', normativaRef: '§3.4.1' });
    }
  }

  if (!ZBS_VALIDES_CATALUNYA.includes(registre.codiZBS)) {
    errors.push({ codi: 'ERR-2026-003', camp: 'codiZBS', missatge: `El codi ZBS '${registre.codiZBS}' no existeix al catàleg oficial (ZBS-001 a ZBS-072).`, severitat: 'critic', normativaRef: 'CatSalut · Catàleg ZBS 2025' });
  }
  if (!ABS_VALIDES_CATALUNYA.includes(registre.codiABS)) {
    errors.push({ codi: 'ERR-2026-004', camp: 'codiABS', missatge: `El codi ABS '${registre.codiABS}' no és vàlid. Format: ABS-XXXX (0001-0200).`, severitat: 'major', normativaRef: 'CatSalut · Catàleg ABS 2025' });
  }

  const codisViolencia = ['T74.0', 'T74.1', 'T74.2', 'T74.3', 'T74.9', 'Z91.8'];
  const teViolencia = codisViolencia.some(c => registre.diagnosticPrincipal.startsWith(c)) ||
    registre.diagnosticsSecundaris.some(d => codisViolencia.some(c => d.startsWith(c)));
  if (teViolencia && registre.situacioEspecial !== 'VIOLENCIA_MASCLISTA') {
    errors.push({ codi: 'ERR-2026-005', camp: 'situacioEspecial', missatge: `Diagnòstic de violència detectat però situacioEspecial no marcat. Obligatori per RGPD art. 9.`, severitat: 'critic', normativaRef: 'Protocol SISCAT VM · RGPD art. 9' });
  }

  if (registre.tipusAltaDetallat === 'VOLUNTARIA_AMB_RISC') {
    avisos.push({ codi: 'AVS-2026-006', camp: 'tipusAltaDetallat', missatge: `Alta voluntària amb risc. Verifica consentiment informat signat.`, severitat: 'atencio', normativaRef: 'Llei 41/2002 · §4.1.3' });
  }

  if (registre.tipusAltaDetallat === 'HOSPITALITZACIO_DOMICILI' && registre.grauDependencia === 'G3') {
    errors.push({ codi: 'ERR-2026-007', camp: 'tipusAltaDetallat', missatge: `Hospitalització a domicili incompatible amb G3.`, severitat: 'critic', normativaRef: 'Protocol HAD CatSalut 2025' });
  }

  const coherencia = validarCoherenciaTipusAlta(registre.tipusAlta, registre.tipusAltaDetallat);
  if (!coherencia.valid) {
    avisos.push({ codi: 'AVS-2026-COH-01', camp: 'tipusAltaDetallat', missatge: coherencia.missatge, severitat: 'atencio', normativaRef: '§4.1' });
  }

  const puntuacioQualitat = Math.max(0, 100 - (errors.length * 15) - (avisos.length * 3));
  return { valid: errors.length === 0, errors, avisos, puntuacioQualitat };
}

function validarCoherenciaTipusAlta(tipusAlta: CMBDRecord['tipusAlta'], t: CMBDRecord['tipusAltaDetallat']): { valid: boolean; missatge: string } {
  const mapa: Record<string, string[]> = {
    domicili: ['DOMICILI', 'HOSPITALITZACIO_DOMICILI', 'VOLUNTARIA_AMB_RISC'],
    trasllat: ['TRASLLAT_HOSPITAL', 'TRASLLAT_SOCIOSANITARI'],
    defunció: ['DEFUNCIO'],
    altres: ['FUGA']
  };
  const valids = mapa[tipusAlta] || [];
  if (!valids.includes(t)) return { valid: false, missatge: `Incoherència: tipusAlta='${tipusAlta}' però tipusAltaDetallat='${t}'.` };
  return { valid: true, missatge: '' };
}
