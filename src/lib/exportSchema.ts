/**
 * exportSchema.ts — contracte d'exportació/importació del Portfolio DAS (zod).
 *
 * · `PortfolioExportV1Schema` és el format actual (schemaVersion: 1).
 * · `LegacyStudentExportSchema` accepta els JSON antics (sense schemaVersion)
 *   perquè els fitxers ja descarregats continuïn sent importables.
 * · `parseStudentExport()` valida qualsevol dels dos i retorna la forma
 *   interna `StudentExport` que fan servir el Teacher Dashboard i les gràfiques.
 *
 * Tot és pur (sense IndexedDB) perquè sigui directament testable amb vitest.
 */

import { z } from 'zod';
import type { StudentExport } from '../shared/services/exportService';
import { isValidStudentCode } from './studentCode';

export const REFLECTION_MAX = 1000;
export const TOTAL_MISSIONS = 30;

const CompetenciesSchema = z.record(z.string(), z.number().min(0).max(100));

const ErrorsCatSalutSchema = z.object({
  critics: z.number().int().nonnegative(),
  majors: z.number().int().nonnegative(),
  menors: z.number().int().nonnegative(),
  advertencies: z.number().int().nonnegative(),
  detall: z.array(z.string()),
});

const LatenciaSchema = z.object({
  mitjanaMin: z.number().nonnegative(),
  maximaMin: z.number().nonnegative(),
  totalAccions: z.number().int().nonnegative(),
});

/** Format actual del Portfolio (v1). */
export const PortfolioExportV1Schema = z.object({
  schemaVersion: z.literal(1),
  exportDate: z.string().min(1, 'Falta la data d\'exportació'),
  studentId: z
    .string()
    .min(2, 'El codi d\'alumne ha de tenir com a mínim 2 caràcters')
    .max(40, 'El codi d\'alumne és massa llarg'),
  /** Només hi és quan l'exportació NO és anonimitzada. */
  alumne: z.string().min(1).max(120).optional(),
  role: z.string().min(1).max(40).optional(),
  reflection: z
    .string()
    .max(REFLECTION_MAX, 'La reflexió no pot superar els 1.000 caràcters')
    .optional(),
  xp: z.number().nonnegative(),
  level: z.number().int().positive(),
  missionsCompleted: z.number().int().nonnegative(),
  achievementsUnlocked: z.number().int().nonnegative(),
  competencies: CompetenciesSchema,
  missionsDetail: z.record(z.string(), z.unknown()).optional(),
  errorsCatSalut: ErrorsCatSalutSchema.optional(),
  latencia: LatenciaSchema.optional(),
  errorsPermis: z.number().int().nonnegative().optional(),
  logsTotals: z.number().int().nonnegative().optional(),
});

/** Format llegat (el que generaven les versions anteriors, sense schemaVersion). */
export const LegacyStudentExportSchema = z.object({
  alumne: z.string().min(1, 'Falta el camp alumne'),
  data: z.string().min(1, 'Falta la data d\'exportació'),
  puntuacioGlobal: z.number(),
  missions: z.object({
    completades: z.number(),
    disponibles: z.number(),
    detall: z.record(z.string(), z.unknown()).optional(),
  }),
  competencies: CompetenciesSchema,
  errorsCatSalut: ErrorsCatSalutSchema.optional(),
  latencia: LatenciaSchema.optional(),
  errorsPermis: z.number().optional(),
  logsTotals: z.number().optional(),
});

export type PortfolioExportV1 = z.infer<typeof PortfolioExportV1Schema>;
export type LegacyStudentExport = z.infer<typeof LegacyStudentExportSchema>;

/** Neteja un codi/àlies d'alumne: sense accents, majúscules, només [A-Z0-9._-], màx. 24. */
export function sanitizeStudentId(raw: string): string {
  return String(raw ?? '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .replace(/^[_.-]+|[_.-]+$/g, '')
    .slice(0, 24)
    .toUpperCase();
}

export interface CreatePortfolioParams {
  /** Nom o àlies que ha escrit l'alumne (pot ser un nom real en exportacions no anonimitzades). */
  studentName: string;
  /** Codi/àlies ja net; si no s'informa es deriva de studentName. */
  studentId?: string;
  /** Per defecte true: s'omet el camp `alumne` (nom real). */
  anonymized?: boolean;
  role?: string;
  reflection?: string;
  xp: number;
  level?: number;
  missionsCompleted: number;
  achievementsUnlocked: number;
  competencies: Record<string, number>;
  missionsDetail?: Record<string, unknown>;
  errorsCatSalut?: PortfolioExportV1['errorsCatSalut'];
  latencia?: PortfolioExportV1['latencia'];
  errorsPermis?: number;
  logsTotals?: number;
  exportDate?: string;
}

/** Construeix i valida un PortfolioExportV1 (l'anonimització és el comportament per defecte). */
export function createPortfolioExportV1(params: CreatePortfolioParams): PortfolioExportV1 {
  const anonymized = params.anonymized ?? true;
  const studentId = sanitizeStudentId(params.studentId ?? params.studentName) || 'ANONIM';
  const xp = params.xp;

  const obj: PortfolioExportV1 = {
    schemaVersion: 1,
    exportDate: params.exportDate ?? new Date().toISOString(),
    studentId,
    ...(anonymized ? {} : { alumne: params.studentName }),
    ...(params.role ? { role: params.role } : {}),
    ...(params.reflection ? { reflection: params.reflection.slice(0, REFLECTION_MAX) } : {}),
    xp,
    level: params.level ?? Math.max(1, Math.floor(xp / 500) + 1),
    missionsCompleted: params.missionsCompleted,
    achievementsUnlocked: params.achievementsUnlocked,
    competencies: params.competencies,
    ...(params.missionsDetail ? { missionsDetail: params.missionsDetail } : {}),
    ...(params.errorsCatSalut ? { errorsCatSalut: params.errorsCatSalut } : {}),
    ...(params.latencia ? { latencia: params.latencia } : {}),
    ...(params.errorsPermis !== undefined ? { errorsPermis: params.errorsPermis } : {}),
    ...(params.logsTotals !== undefined ? { logsTotals: params.logsTotals } : {}),
  };

  return PortfolioExportV1Schema.parse(obj);
}

/** Converteix una exportació v1 a la forma interna del Teacher Dashboard. */
export function v1ToStudentExport(v1: PortfolioExportV1): StudentExport {
  return {
    alumne: v1.alumne || v1.studentId,
    data: v1.exportDate,
    puntuacioGlobal: v1.xp,
    missions: {
      completades: v1.missionsCompleted,
      disponibles: TOTAL_MISSIONS,
      detall: (v1.missionsDetail ?? {}) as StudentExport['missions']['detall'],
    },
    competencies: v1.competencies,
    errorsCatSalut:
      v1.errorsCatSalut ?? { critics: 0, majors: 0, menors: 0, advertencies: 0, detall: [] },
    latencia: v1.latencia,
    errorsPermis: v1.errorsPermis ?? 0,
    logsTotals: v1.logsTotals ?? 0,
    studentId: v1.studentId,
    reflection: v1.reflection,
    role: v1.role,
    level: v1.level,
    achievementsUnlocked: v1.achievementsUnlocked,
    schemaVersion: 1,
  };
}

export type ParseResult =
  | { ok: true; student: StudentExport; format: 'v1' | 'llegat'; warnings: string[] }
  | { ok: false; errors: string[] };

/** Avís si el codi/àlies no compleix el format recomanat (2–12 alfanumèrics amb dígit). */
function codeWarning(code: string | undefined | null): string | null {
  const c = String(code ?? '').trim();
  if (c.length === 0 || c.toUpperCase() === 'ANONIM') return null;
  if (isValidStudentCode(c)) return null;
  return `El codi/àlies «${c}» no compleix el format recomanat (2–12 caràcters alfanumèrics, amb almenys un dígit, sense punts ni espais).`;
}

const issueToText = (issue: { path: ReadonlyArray<PropertyKey>; message: string }): string => {
  const camp = issue.path.length > 0 ? issue.path.map(String).join('.') : '(arrel)';
  return `${camp}: ${issue.message}`;
};

/** Valida un JSON importat (v1 o llegat) i el converteix a `StudentExport`. */
export function parseStudentExport(input: unknown): ParseResult {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: ['El contingut no és un objecte JSON vàlid.'] };
  }

  const obj = input as Record<string, unknown>;

  if ('schemaVersion' in obj) {
    const res = PortfolioExportV1Schema.safeParse(obj);
    if (!res.success) {
      return { ok: false, errors: res.error.issues.map(issueToText) };
    }
    const avis = codeWarning(res.data.studentId);
    return { ok: true, student: v1ToStudentExport(res.data), format: 'v1', warnings: avis ? [avis] : [] };
  }

  const res = LegacyStudentExportSchema.safeParse(obj);
  if (!res.success) {
    return {
      ok: false,
      errors: [
        'Format no reconegut: ha de ser un PortfolioExportV1 (schemaVersion: 1) o un JSON llegat amb alumne, data, puntuacioGlobal, missions i competencies.',
        ...res.error.issues.map(issueToText),
      ],
    };
  }

  const l = res.data;
  const avis = codeWarning(l.alumne);
  return {
    ok: true,
    format: 'llegat',
    warnings: avis ? [avis] : [],
    student: {
      alumne: l.alumne,
      data: l.data,
      puntuacioGlobal: l.puntuacioGlobal,
      missions: {
        completades: l.missions.completades,
        disponibles: l.missions.disponibles,
        detall: (l.missions.detall ?? {}) as StudentExport['missions']['detall'],
      },
      competencies: l.competencies,
      errorsCatSalut:
        l.errorsCatSalut ?? { critics: 0, majors: 0, menors: 0, advertencies: 0, detall: [] },
      latencia: l.latencia,
      errorsPermis: l.errorsPermis ?? 0,
      logsTotals: l.logsTotals ?? 0,
    },
  };
}

/** Clau d'identitat per deduplicar: studentId si n'hi ha, si no el nom. */
export function studentKey(s: StudentExport): string {
  return String(s.studentId || s.alumne || '').trim().toUpperCase();
}

const temps = (s: StudentExport): number => {
  const t = Date.parse(s.data ?? '');
  return Number.isNaN(t) ? 0 : t;
};

/** Deduplica per studentId/alumne conservant sempre l'exportació més recent. */
export function dedupeStudents(list: StudentExport[]): StudentExport[] {
  const mapa = new Map<string, StudentExport>();
  for (const s of list) {
    const key = studentKey(s);
    if (!key) continue;
    const previ = mapa.get(key);
    if (!previ || temps(s) >= temps(previ)) mapa.set(key, s);
  }
  return [...mapa.values()];
}

/**
 * Cel·la CSV segura: neutralitza fórmules (CSV injection) fins i tot amb
 * espais o salts inicials (`" =1+1"`, `"\n=1+1"`) i escapa `;`, cometes i salts.
 */
export function csvCell(value: string): string {
  let v = String(value ?? '');
  // Neutralitza fórmules fins i tot amb espais o salts inicials (" =1+1", "\n=1+1").
  if (/^\s*[=+\-@]/.test(v) || /^[\t\r]/.test(v)) v = `'${v}`;
  return /[;"\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/**
 * Resum agregat de classe en CSV (separador `;`, BOM UTF-8 per a Excel).
 * Inclou mitjanes per competència i una fila per alumne (codi, data, XP,
 * missions i reflexió, si n'hi ha).
 */
export function buildAggregatedCsv(students: StudentExport[], exportedAt: Date = new Date()): string {
  // Catàleg fix de competències + les que apareguin als payloads: si ningú no
  // té dada d'una competència, la mitjana surt '—' (mai un 0 inventat).
  const CATALEG = [
    'codificacioCIM10', 'sequenciacio', 'admissions', 'hce', 'cmbd',
    'rgpd', 'facturacio', 'qualitatCMBD', 'sostenibilitat',
  ];
  const competencies = [
    ...new Set([...CATALEG, ...students.flatMap((s) => Object.keys(s.competencies ?? {}))]),
  ].sort();
  const linies: string[] = [];

  linies.push('SIS-DAS Simulator - Resum agregat de classe');
  linies.push(['Exportat', exportedAt.toISOString()].join(';'));
  linies.push(['Alumnes', String(students.length)].join(';'));
  linies.push('');

  linies.push(['Competencia', 'Mitjana', 'Alumnes_sota_40'].join(';'));
  for (const comp of competencies) {
    const vals = students
      .map((s) => s.competencies?.[comp])
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    // Sense cap dada no s'inventa un 0: es mostra '—'.
    const mitjana =
      vals.length > 0 ? String(Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)) : '—';
    const alertes = vals.filter((v) => v < 40).length;
    linies.push([csvCell(comp), mitjana, String(alertes)].join(';'));
  }

  linies.push('');
  linies.push(['Codi', 'Alumne', 'Data', 'XP', 'Missions_completades', 'Reflexio'].join(';'));
  for (const s of students) {
    linies.push(
      [
        csvCell(s.studentId ?? ''),
        csvCell(s.alumne ?? ''),
        csvCell(s.data ?? ''),
        String(s.puntuacioGlobal ?? 0),
        String(s.missions?.completades ?? 0),
        csvCell((s.reflection ?? '').replace(/\s+/g, ' ')),
      ].join(';')
    );
  }

  return `\uFEFF${linies.join('\r\n')}\r\n`;
}
