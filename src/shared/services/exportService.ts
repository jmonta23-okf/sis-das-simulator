// ═══ EXPORTADOR JSON PER AL TEACHER DASHBOARD ═══
// Converteix les dades d'IndexedDB en un JSON portable (3-8 KB per alumne)

import { db, settingToText, type AuditLog } from '../db/schema';
import {
  createPortfolioExportV1,
  sanitizeStudentId,
  type PortfolioExportV1,
} from '../../lib/exportSchema';

// ─── INTERFÍCIE DEL JSON D'EXPORTACIÓ ───

export interface StudentExport {
  alumne: string;
  data: string;
  puntuacioGlobal: number;
  missions: {
    completades: number;
    disponibles: number;
    detall: Record<string, {
      estat: string;
      data?: string;
      pistesUsades?: number;
      dificultat?: string;
      linia?: string;
    }>;
  };
  competencies: Record<string, number>; // 0-100
  errorsCatSalut: {
    critics: number;
    majors: number;
    menors: number;
    advertencies: number;
    detall: string[];
  };
  latencia?: {
    mitjanaMin: number;
    maximaMin: number;
    totalAccions: number;
  };
  errorsPermis: number;
  logsTotals: number;

  // ─── Camps del format v1 (PortfolioExportV1) ───
  // Opcionals: els JSON llegats no els porten i han de seguir sent importables.
  schemaVersion?: 1;
  studentId?: string;
  reflection?: string;
  role?: string;
  level?: number;
  achievementsUnlocked?: number;
}

export interface StudentExportOptions {
  /** Per defecte true: no s'inclou el nom real, només el codi/àlies. */
  anonymized?: boolean;
  /** Reflexió metacognitiva de l'alumne (màx. 1.000 caràcters). */
  reflection?: string;
  /** Codi o àlies d'alumne; si no s'informa es deriva del nom. */
  studentId?: string;
  role?: string;
}

// ─── MAPA DE MISSIONS → COMPETÈNCIES ───

const MISSIONS_PER_COMPETENCIA: Record<string, string[]> = {
  codificacioCIM10: ['B4', 'S1', 'S4', 'G3', 'G8'],
  sequenciacio: ['S4'],
  admissions: ['B1', 'B2', 'B3', 'G1'],
  hce: ['B5', 'B6', 'B7', 'S2', 'S9', 'G4'],
  cmbd: ['S7', 'S8', 'G2', 'G6'],
  rgpd: ['B8', 'B9', 'S5', 'S6', 'G5', 'G9'],
  facturacio: [],
  qualitatCMBD: [],
  sostenibilitat: [],
};

// ─── FUNCIÓ PRINCIPAL D'EXPORTACIÓ ───

export async function generateStudentExport(
  studentName: string,
  options: StudentExportOptions = {}
): Promise<PortfolioExportV1> {
  const missions = await db.missions.toArray();
  const auditLogs = (await db.auditLogs.toArray()) as AuditLog[];
  const scoreSetting = await db.settings.get('currentScore');
  const puntuacioGlobal = scoreSetting ? Number(scoreSetting.value) : 0;

  // Missions
  const completades = missions.filter((m) => m.estat === 'completada');
  const detallMissions: StudentExport['missions']['detall'] = {};
  for (const m of missions) {
    detallMissions[m.id] = {
      estat: m.estat,
      dificultat: m.dificultat,
      linia: m.linia,
      pistesUsades: 0,
    };
  }

  // Competències: % de missions completades dins de cada àrea
  const competencies: Record<string, number> = {};
  for (const [comp, missionIds] of Object.entries(MISSIONS_PER_COMPETENCIA)) {
    if (missionIds.length === 0) {
      // Per facturació, qualitat i sostenibilitat, mirem logs o settings
      if (comp === 'facturacio') {
        const billingLogs = auditLogs.filter(l => l.resource === 'billing' || l.resource === 'cobrament').length;
        competencies[comp] = Math.min(100, Math.round((billingLogs / 10) * 100));
      } else if (comp === 'qualitatCMBD') {
        const quals = auditLogs.filter(l => l.resource === 'cmbd' && l.action === 'UPDATE');
        competencies[comp] = quals.length > 0 ? 70 : 20;
      } else if (comp === 'sostenibilitat') {
        const ocrVal = await db.settings.get('ocrCount');
        const ocrCount = Number(settingToText(ocrVal?.value, '0'));
        competencies[comp] = Math.min(100, Math.round((ocrCount / 5) * 100));
      }
      continue;
    }
    const totals = missionIds.length;
    const fets = completades.filter(m => missionIds.includes(m.id)).length;
    competencies[comp] = Math.round((fets / totals) * 100);
  }

  // Errors CatSalut (extreure dels auditLogs que continguin errors de validació)
  const errorsLogs = auditLogs.filter(l =>
    l.resource === 'cmbd' && l.details.toLowerCase().includes('error')
  );
  const errorDetall = errorsLogs.slice(0, 10).map(l => l.details);

  // Latència: temps entre admissions CREATE i primera hce UPDATE
  let latencia: { mitjanaMin: number; maximaMin: number; totalAccions: number } | undefined;
  const admissionLogs = auditLogs.filter(l => l.resource === 'admissions' && l.action === 'CREATE');
  const hceLogs = auditLogs.filter(l => l.resource === 'hce' && l.action === 'UPDATE');
  if (admissionLogs.length > 0 && hceLogs.length > 0) {
    const difs: number[] = [];
    for (const adm of admissionLogs) {
      const admTime = new Date(adm.timestamp).getTime();
      const hcePosteriors = hceLogs
        .filter(h => new Date(h.timestamp).getTime() > admTime)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      if (hcePosteriors.length > 0) {
        const dif = (new Date(hcePosteriors[0].timestamp).getTime() - admTime) / 60000;
        if (dif > 0 && dif < 1440) difs.push(dif); // ignora >24h (soroll)
      }
    }
    if (difs.length > 0) {
      latencia = {
        mitjanaMin: Math.round((difs.reduce((a, b) => a + b, 0) / difs.length) * 100) / 100,
        maximaMin: Math.round(Math.max(...difs) * 100) / 100,
        totalAccions: admissionLogs.length + hceLogs.length,
      };
    }
  }

  // Errors de permís: comptar logs que continguin "rol incorrecte" o "permís" al details
  const permErrors = auditLogs.filter(l =>
    l.details.toLowerCase().includes('rol incorrecte') ||
    l.details.toLowerCase().includes('permís') ||
    l.details.toLowerCase().includes('no autoritzat')
  ).length;

  const roleSetting = await db.settings.get('userRole');
  const achievements = await db.achievements.toArray();
  const achievementsUnlocked = achievements.filter((a) => a.desbloquejat).length;

  // Exportació v1 amb zod: l'anonimització és el comportament per defecte.
  return createPortfolioExportV1({
    studentName,
    studentId: options.studentId ?? sanitizeStudentId(studentName),
    anonymized: options.anonymized ?? true,
    role: options.role ?? (roleSetting ? String(roleSetting.value) : undefined),
    reflection: options.reflection,
    xp: puntuacioGlobal,
    missionsCompleted: completades.length,
    achievementsUnlocked,
    competencies,
    missionsDetail: detallMissions,
    errorsCatSalut: {
      critics: errorsLogs.length,
      majors: 0,
      menors: 0,
      advertencies: 0,
      detall: errorDetall,
    },
    latencia,
    errorsPermis: permErrors,
    logsTotals: auditLogs.length,
  });
}

// ─── GENERADOR DE BLOB PER DESCARREGA ───

export function downloadJSON(data: unknown, filename: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── CALCULADORA DE COMPETÈNCIES PER AL TEACHER DASHBOARD ───
// (versió servici: rep un array d'StudentExport i en treu mètriques)

export function calcularMetricsClasse(students: StudentExport[]): {
  mitjanes: Record<string, number>;
  alertes: Record<string, number>;
  ranking: StudentExport[];
} {
  if (students.length === 0) {
    return { mitjanes: {}, alertes: {}, ranking: [] };
  }

  const totesComp = Object.keys(students[0]?.competencies || {});
  const mitjanes: Record<string, number> = {};
  const alertes: Record<string, number> = {};

  for (const comp of totesComp) {
    const vals = students.map(s => s.competencies[comp] || 0);
    const mitjana = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    mitjanes[comp] = mitjana;
    alertes[comp] = vals.filter(v => v < 40).length; // alumnes en vermell
  }

  const ranking = [...students].sort((a, b) => b.puntuacioGlobal - a.puntuacioGlobal);

  return { mitjanes, alertes, ranking };
}