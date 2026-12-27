import type { Patient } from '../../shared/db/schema';
import { db, settingToText } from '../../shared/db/schema';

// ─── TIPUS ───

export type SeveritatAlerta = 'critic' | 'major' | 'informatiu';

export interface ReglaQualitat {
  id: string;
  nom: string;
  descripcio: string;
  severitat: SeveritatAlerta;
  categoria: 'codificacio' | 'cmbd' | 'facturacio' | 'coherencia';
  normativaRef?: string;
}

export interface AlertaQualitat {
  id: string;
  reglaId: string;
  cmbdId: string;
  patientNhc: string;
  missatge: string;
  severitat: SeveritatAlerta;
  dataGeneracio: string;
  estat: 'oberta' | 'revisada' | 'descartada';
  revisadaPer?: string;
  dataRevisio?: string;
}

// ─── DEFINICIÓ DE REGLES ───

export const REGLES_QUALITAT: ReglaQualitat[] = [
  {
    id: 'CODI_PRINCIPAL_BUIT',
    nom: 'Codi principal buit',
    descripcio: 'L\'alta CMBD no té codi de diagnòstic principal assignat.',
    severitat: 'critic',
    categoria: 'cmbd',
    normativaRef: 'RD 69/2015 — CMBD obligatori',
  },
  {
    id: 'SEXE_INCOMPATIBLE',
    nom: 'Sexe incompatible',
    descripcio: 'El codi de diagnòstic no és compatible amb el sexe del pacient.',
    severitat: 'critic',
    categoria: 'coherencia',
    normativaRef: 'CIM-10-ES — Taules de validesa per sexe',
  },
  {
    id: 'EDAT_INCOMPATIBLE',
    nom: 'Edat incompatible',
    descripcio: 'El codi de diagnòstic no és compatible amb l\'edat del pacient.',
    severitat: 'major',
    categoria: 'coherencia',
    normativaRef: 'CIM-10-ES — Taules de validesa per edat',
  },
  {
    id: 'ESTADA_FORA_RANG',
    nom: 'Estada fora de rang',
    descripcio: 'L\'estada hospitalària és negativa o superior a 365 dies.',
    severitat: 'major',
    categoria: 'cmbd',
    normativaRef: 'CMBD-HA 2026 — Validació temporal',
  },
  {
    id: 'CODI_Z_EVITABLE',
    nom: 'Codi Z evitable com a principal',
    descripcio: 'El codi Z75-Z76 com a diagnòstic principal en pacient ingressat és sospitós.',
    severitat: 'major',
    categoria: 'codificacio',
    normativaRef: 'CIM-10-ES — Codis Z per a contactes sense malaltia',
  },
  {
    id: 'SIMPTOMA_AMB_DX_ESPECIFIC',
    nom: 'Símptoma amb diagnòstic específic',
    descripcio: 'El diagnòstic principal és un codi R00-R99 (símptoma) però hi ha diagnòstics secundaris més específics.',
    severitat: 'informatiu',
    categoria: 'codificacio',
    normativaRef: 'CIM-10-ES — Regla de codificació: el codi específic preval sobre el símptoma',
  },
  {
    id: 'GRD_NO_INFORMAT',
    nom: 'Grup GRD no assignat',
    descripcio: 'L\'alta CMBD no té grup GRD ni pes associat.',
    severitat: 'major',
    categoria: 'facturacio',
    normativaRef: 'CMBD-HA 2026 — GRD obligatori per facturació',
  },
  {
    id: 'SENSE_PROCEDIMENT_QUIRURGIC',
    nom: 'Sense procediment principal en cas quirúrgic',
    descripcio: 'El GRD suggereix un procediment quirúrgic però no n\'hi ha cap registrat.',
    severitat: 'major',
    categoria: 'facturacio',
    normativaRef: 'CMBD-HA 2026 — Coherència GRD-procediment',
  },
];

// ─── RANGOS DE CODIS CIM-10-ES ───

// Codis exclusivament femenins
const CODIS_FEMENINS: Array<{ inici: string; fi: string; desc: string }> = [
  { inici: 'C51', fi: 'C58', desc: 'Tumors malignes d\'òrgans genitals femenins' },
  { inici: 'N70', fi: 'N98', desc: 'Malalties de l\'aparell genital femení' },
  { inici: 'O00', fi: 'O9A', desc: 'Embaràs, part i puerperi' },
  { inici: 'Z30', fi: 'Z39', desc: 'Atenció relacionada amb la reproducció' },
  { inici: 'A34', fi: 'A34', desc: 'Tètanus obstètric' },
];

// Codis exclusivament masculins
const CODIS_MASCULINS: Array<{ inici: string; fi: string; desc: string }> = [
  { inici: 'C60', fi: 'C63', desc: 'Tumors malignes d\'òrgans genitals masculins' },
  { inici: 'N40', fi: 'N53', desc: 'Malalties de l\'aparell genital masculí' },
];

// Codis neonatals/pediàtrics (només per a < 2 anys)
const CODIS_NEONATALS: Array<{ inici: string; fi: string; desc: string }> = [
  { inici: 'P00', fi: 'P96', desc: 'Afeccions del període perinatal' },
  { inici: 'Z38', fi: 'Z38', desc: 'Nascut viu' },
];

// Codis Z que no haurien de ser principal en ingressat
const CODIS_Z_EVITABLES_PRINCIPAL: string[] = ['Z75', 'Z76'];

// ─── FUNCIONS AUXILIARS ───

function codiDinsRang(codi: string, inici: string, fi: string): boolean {
  // Compara el prefix alfanumèric del codi
  const prefix = codi.replace(/[^A-Z0-9]/gi, '').toUpperCase();
  if (prefix.length < 3) return false;
  const curt = prefix.slice(0, 3);
  if (inici.length <= 3) {
    if (curt < inici) return false;
    if (curt > fi.slice(0, Math.min(fi.length, 3))) return false;
    return true;
  }
  return prefix >= inici && prefix <= fi;
}

function estaEnRang(codi: string, rangs: Array<{ inici: string; fi: string; desc: string }>): boolean {
  return rangs.some(r => codiDinsRang(codi, r.inici, r.fi));
}

function esCodiSimptoma(codi: string): boolean {
  return codi.startsWith('R') && parseInt(codi.replace(/[^0-9]/g, '')) >= 0;
}

function esCodiZEvitable(codi: string): boolean {
  const prefix = codi.slice(0, 3).toUpperCase();
  return CODIS_Z_EVITABLES_PRINCIPAL.some(prefixZ => prefix.startsWith(prefixZ));
}

function calcularEdat(dataNaixement: string, dataReferencia: string): number {
  const naix = new Date(dataNaixement);
  const ref = new Date(dataReferencia);
  let edat = ref.getFullYear() - naix.getFullYear();
  const m = ref.getMonth() - naix.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < naix.getDate())) edat--;
  return edat;
}

function calcularEstada(dataIngres: string, dataAlta: string): number {
  const ing = new Date(dataIngres);
  const alt = new Date(dataAlta);
  return Math.round((alt.getTime() - ing.getTime()) / (1000 * 60 * 60 * 24));
}

// ─── MOTOR DE VALIDACIÓ ───

export interface ResultatValidacio {
  alerts: AlertaQualitat[];
  total: number;
  perSeveritat: Record<SeveritatAlerta, number>;
  perCategoria: Record<string, number>;
}

export async function executarValidacio(): Promise<ResultatValidacio> {
  const alerts: AlertaQualitat[] = [];
  const patients = await db.patients.toArray();
  const cmbdRecords = await db.cmbdRecords.toArray();

  const patientMap = new Map<string, Patient>();
  for (const p of patients) patientMap.set(p.nhc, p);

  for (const cmbd of cmbdRecords) {
    const patient = patientMap.get(cmbd.nhc);
    const seconds = Date.now();

    // ── 1. Codi principal buit ──
    if (!cmbd.diagnosticPrincipal || cmbd.diagnosticPrincipal.trim() === '') {
      alerts.push({
        id: `al-${seconds}-${cmbd.id}-codi-buit`,
        reglaId: 'CODI_PRINCIPAL_BUIT',
        cmbdId: cmbd.id,
        patientNhc: cmbd.nhc,
        missatge: `L'alta del pacient ${cmbd.nhc} no té codi de diagnòstic principal assignat.`,
        severitat: 'critic',
        dataGeneracio: new Date().toISOString(),
        estat: 'oberta',
      });
    }

    if (!cmbd.diagnosticPrincipal) continue; // No podem validar més sense codi

    const codi = cmbd.diagnosticPrincipal.toUpperCase().trim();

    // ── 2. Sexe incompatible ──
    if (patient) {
      if (patient.sexe === 'M' && estaEnRang(codi, CODIS_FEMENINS)) {
        alerts.push({
          id: `al-${seconds}-${cmbd.id}-sexe`,
          reglaId: 'SEXE_INCOMPATIBLE',
          cmbdId: cmbd.id,
          patientNhc: cmbd.nhc,
          missatge: `Pacient masculí (${patient.nom} ${patient.cognoms}) amb codi de diagnòstic femení: ${codi}.`,
          severitat: 'critic',
          dataGeneracio: new Date().toISOString(),
          estat: 'oberta',
        });
      }
      if (patient.sexe === 'F' && estaEnRang(codi, CODIS_MASCULINS)) {
        alerts.push({
          id: `al-${seconds}-${cmbd.id}-sexe`,
          reglaId: 'SEXE_INCOMPATIBLE',
          cmbdId: cmbd.id,
          patientNhc: cmbd.nhc,
          missatge: `Pacient femenina (${patient.nom} ${patient.cognoms}) amb codi de diagnòstic masculí: ${codi}.`,
          severitat: 'critic',
          dataGeneracio: new Date().toISOString(),
          estat: 'oberta',
        });
      }

      // ── 3. Edat incompatible ──
      const edat = calcularEdat(patient.dataNaixement, cmbd.dataIngres);
      if (edat > 2 && estaEnRang(codi, CODIS_NEONATALS)) {
        alerts.push({
          id: `al-${seconds}-${cmbd.id}-edat`,
          reglaId: 'EDAT_INCOMPATIBLE',
          cmbdId: cmbd.id,
          patientNhc: cmbd.nhc,
          missatge: `Pacient de ${edat} anys amb codi neonatal/pediàtric: ${codi}. Edat màxima recomanada: 2 anys.`,
          severitat: 'major',
          dataGeneracio: new Date().toISOString(),
          estat: 'oberta',
        });
      }
    }

    // ── 4. Estada fora de rang ──
    if (cmbd.dataIngres && cmbd.dataAlta) {
      const estada = calcularEstada(cmbd.dataIngres, cmbd.dataAlta);
      if (estada < 0) {
        alerts.push({
          id: `al-${seconds}-${cmbd.id}-estada-neg`,
          reglaId: 'ESTADA_FORA_RANG',
          cmbdId: cmbd.id,
          patientNhc: cmbd.nhc,
          missatge: `L'estada calculada és negativa (${estada} dies). La data d'alta (${cmbd.dataAlta}) és anterior a la d'ingrés (${cmbd.dataIngres}).`,
          severitat: 'major',
          dataGeneracio: new Date().toISOString(),
          estat: 'oberta',
        });
      } else if (estada > 365) {
        alerts.push({
          id: `al-${seconds}-${cmbd.id}-estada-llarga`,
          reglaId: 'ESTADA_FORA_RANG',
          cmbdId: cmbd.id,
          patientNhc: cmbd.nhc,
          missatge: `L'estada hospitalària és de ${estada} dies (> 365). Cal verificar que no sigui un error de codificació.`,
          severitat: 'major',
          dataGeneracio: new Date().toISOString(),
          estat: 'oberta',
        });
      }
    }

    // ── 5. Codi Z evitable com a principal ──
    if (esCodiZEvitable(codi)) {
      alerts.push({
        id: `al-${seconds}-${cmbd.id}-z-evitable`,
        reglaId: 'CODI_Z_EVITABLE',
        cmbdId: cmbd.id,
        patientNhc: cmbd.nhc,
        missatge: `El diagnòstic principal és ${codi} (codi Z evitable). Revisar si correspon a un contacte sense malaltia en pacient ingressat.`,
        severitat: 'major',
        dataGeneracio: new Date().toISOString(),
        estat: 'oberta',
      });
    }

    // ── 6. Símptoma + diagnòstic específic ──
    if (esCodiSimptoma(codi) && cmbd.diagnosticsSecundaris && cmbd.diagnosticsSecundaris.length > 0) {
      // Si el codi principal és un símptoma (R00-R99) i hi ha secundaris, potser el principal hauria de ser un específic
      alerts.push({
        id: `al-${seconds}-${cmbd.id}-simptoma`,
        reglaId: 'SIMPTOMA_AMB_DX_ESPECIFIC',
        cmbdId: cmbd.id,
        patientNhc: cmbd.nhc,
        missatge: `El diagnòstic principal és un codi de símptoma (${codi}) però hi ha ${cmbd.diagnosticsSecundaris.length} diagnòstic(s) secundari(s). Valorar si algun dels secundaris hauria de ser el principal.`,
        severitat: 'informatiu',
        dataGeneracio: new Date().toISOString(),
        estat: 'oberta',
      });
    }

    // ── 7. GRD no informat ──
    if (!cmbd.grupGRD || cmbd.grupGRD.trim() === '') {
      alerts.push({
        id: `al-${seconds}-${cmbd.id}-grd-buit`,
        reglaId: 'GRD_NO_INFORMAT',
        cmbdId: cmbd.id,
        patientNhc: cmbd.nhc,
        missatge: `L'alta CMBD del pacient ${cmbd.nhc} no té grup GRD assignat. Imprescindible per facturació.`,
        severitat: 'major',
        dataGeneracio: new Date().toISOString(),
        estat: 'oberta',
      });
    }

    // ── 8. Sense procediment en cas quirúrgic ──
    if (cmbd.grupGRD && /^[0-9]{2,3}[A-C]/i.test(cmbd.grupGRD) && !cmbd.procedimentPrincipal) {
      alerts.push({
        id: `al-${seconds}-${cmbd.id}-proc-quirurgic`,
        reglaId: 'SENSE_PROCEDIMENT_QUIRURGIC',
        cmbdId: cmbd.id,
        patientNhc: cmbd.nhc,
        missatge: `El GRD ${cmbd.grupGRD} suggereix un procediment quirúrgic (grup quirúrgic A-C) però no n'hi ha cap registrat.`,
        severitat: 'major',
        dataGeneracio: new Date().toISOString(),
        estat: 'oberta',
      });
    }
  }

  // Estadístiques
  const perSeveritat: Record<SeveritatAlerta, number> = { critic: 0, major: 0, informatiu: 0 };
  const perCategoria: Record<string, number> = {};

  for (const a of alerts) {
    perSeveritat[a.severitat]++;
    const regla = REGLES_QUALITAT.find(r => r.id === a.reglaId);
    if (regla) {
      perCategoria[regla.categoria] = (perCategoria[regla.categoria] || 0) + 1;
    }
  }

  return {
    alerts,
    total: alerts.length,
    perSeveritat,
    perCategoria,
  };
}

export async function canviarEstatAlerta(
  alertaId: string,
  nouEstat: 'oberta' | 'revisada' | 'descartada',
  revisadaPer: string
): Promise<void> {
  if (nouEstat === 'oberta') {
    // Reobrir: eliminar l'estat guardat
    await db.settings.delete(`qa:${alertaId}`);
  } else {
    await db.settings.put({
      key: `qa:${alertaId}`,
      value: JSON.stringify({ estat: nouEstat, revisadaPer, dataRevisio: new Date().toISOString() }),
    });
  }
}

export async function obtenirEstatsAlertes(): Promise<Map<string, 'oberta' | 'revisada' | 'descartada'>> {
  const map = new Map<string, 'oberta' | 'revisada' | 'descartada'>();
  const settings = await db.settings.where('key').startsWith('qa:').toArray();
  for (const s of settings) {
    const alertaId = s.key.replace('qa:', '');
    const val = JSON.parse(settingToText(s.value));
    map.set(alertaId, val.estat);
  }
  return map;
}