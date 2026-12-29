import { describe, expect, it } from 'vitest';
import {
  buildAggregatedCsv,
  createPortfolioExportV1,
  csvCell,
  dedupeStudents,
  parseStudentExport,
  PortfolioExportV1Schema,
  REFLECTION_MAX,
  sanitizeStudentId,
  type PortfolioExportV1,
} from '../exportSchema';
import type { StudentExport } from '../../shared/services/exportService';

const baseParams = {
  studentName: 'DAS07',
  studentId: 'DAS07',
  xp: 420,
  missionsCompleted: 9,
  achievementsUnlocked: 2,
  competencies: { codificacioCIM10: 80, rgpd: 60 },
};

const v1 = (): PortfolioExportV1 => createPortfolioExportV1({ ...baseParams });

const legacy = () => ({
  alumne: 'DAS07',
  data: '2026-11-20T10:00:00.000Z',
  puntuacioGlobal: 300,
  missions: { completades: 6, disponibles: 30, detall: { B1: { estat: 'completada' } } },
  competencies: { codificacioCIM10: 60, rgpd: 40 },
  errorsCatSalut: { critics: 2, majors: 0, menors: 0, advertencies: 0, detall: [] },
  errorsPermis: 1,
  logsTotals: 42,
});

describe('PortfolioExportV1Schema', () => {
  it('accepta un JSON v1 exportat per l\'aplicació', () => {
    const json = v1();
    const res = PortfolioExportV1Schema.safeParse(json);

    expect(res.success).toBe(true);
    expect(json.schemaVersion).toBe(1);
    expect(json.studentId).toBe('DAS07');
    expect(json.xp).toBe(420);
    expect(json.level).toBe(1);
    expect(json.missionsCompleted).toBe(9);
    expect(json.achievementsUnlocked).toBe(2);
    expect(json.competencies.codificacioCIM10).toBe(80);
    expect(json.exportDate).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('accepta el format llegat sense schemaVersion', () => {
    const res = parseStudentExport(legacy());

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.format).toBe('llegat');
      expect(res.student.alumne).toBe('DAS07');
      expect(res.student.puntuacioGlobal).toBe(300);
      expect(res.student.missions.completades).toBe(6);
    }
  });

  it('converteix un v1 a la forma interna del Teacher Dashboard', () => {
    const res = parseStudentExport(v1());

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.format).toBe('v1');
      expect(res.student.studentId).toBe('DAS07');
      expect(res.student.alumne).toBe('DAS07');
      expect(res.student.puntuacioGlobal).toBe(420);
      expect(res.student.missions.completades).toBe(9);
      expect(res.student.missions.disponibles).toBe(30);
    }
  });

  it('rebutja un JSON corrupte o que no és un objecte', () => {
    expect(parseStudentExport('{ "alumne": ').ok).toBe(false);
    expect(parseStudentExport(null).ok).toBe(false);
    expect(parseStudentExport([1, 2, 3]).ok).toBe(false);
    expect(parseStudentExport({ foo: 'bar' }).ok).toBe(false);
  });

  it('rebutja un v1 amb camps obligatoris pendents', () => {
    const res = parseStudentExport({ schemaVersion: 1, studentId: 'DAS07' });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.join(' ')).toContain('exportDate');
    }
  });
});

describe('exportació pseudonimitzada (codi/àlies)', () => {
  it('per defecte omet el nom real i només deixa el codi/àlies', () => {
    const json = createPortfolioExportV1({
      ...baseParams,
      studentName: 'Maria Puig Ferrer',
      studentId: 'DAS07',
    });

    expect(json.alumne).toBeUndefined();
    expect(json.studentId).toBe('DAS07');
    expect(JSON.stringify(json)).not.toContain('Maria');
    expect(JSON.stringify(json)).not.toContain('Puig');
  });

  it('si es desactiva la pseudonimització, inclou el camp alumne', () => {
    const json = createPortfolioExportV1({
      ...baseParams,
      studentName: 'Maria Puig Ferrer',
      studentId: 'DAS07',
      anonymized: false,
    });
    expect(json.alumne).toBe('Maria Puig Ferrer');
  });

  it('sanitizeStudentId neteja accents, espais i caràcters estranys', () => {
    expect(sanitizeStudentId('  DAS-07 ')).toBe('DAS-07');
    expect(sanitizeStudentId('alumne 3r B')).toBe('ALUMNE_3R_B');
    expect(sanitizeStudentId('Josep Montañà')).toBe('JOSEP_MONTANA');
    expect(sanitizeStudentId('')).toBe('');
  });
});

describe('reflection (metacognició)', () => {
  it('accepta exactament 1.000 caràcters', () => {
    const text = 'a'.repeat(REFLECTION_MAX);
    const res = parseStudentExport({ ...v1(), reflection: text });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.student.reflection).toHaveLength(REFLECTION_MAX);
  });

  it('rebutja una reflexió de 1.001 caràcters amb missatge clar', () => {
    const text = 'a'.repeat(REFLECTION_MAX + 1);
    const res = parseStudentExport({ ...v1(), reflection: text });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.join(' ')).toContain('1.000');
    }
  });

  it('createPortfolioExportV1 inclou la reflexió (retallada al màxim)', () => {
    const json = createPortfolioExportV1({ ...baseParams, reflection: 'He après a seqüenciar DP i DS.' });
    expect(json.reflection).toBe('He après a seqüenciar DP i DS.');

    const massa = createPortfolioExportV1({ ...baseParams, reflection: 'x'.repeat(1500) });
    expect(massa.reflection).toHaveLength(REFLECTION_MAX);
  });
});

describe('dedupeStudents', () => {
  const make = (studentId: string, data: string, xp: number): StudentExport => ({
    alumne: studentId,
    data,
    puntuacioGlobal: xp,
    missions: { completades: 1, disponibles: 30, detall: {} },
    competencies: { rgpd: 50 },
    errorsCatSalut: { critics: 0, majors: 0, menors: 0, advertencies: 0, detall: [] },
    errorsPermis: 0,
    logsTotals: 0,
    studentId,
  });

  it('conserva el més recent pel mateix studentId (sense importar l\'ordre)', () => {
    const antic = make('DAS07', '2026-09-01T10:00:00.000Z', 100);
    const nou = make('DAS07', '2026-11-15T10:00:00.000Z', 250);

    const res1 = dedupeStudents([antic, nou]);
    const res2 = dedupeStudents([nou, antic]);

    expect(res1).toHaveLength(1);
    expect(res1[0].puntuacioGlobal).toBe(250);
    expect(res2).toHaveLength(1);
    expect(res2[0].puntuacioGlobal).toBe(250);
  });

  it('manté alumnes diferents i deduplica també JSON llegats (sense studentId)', () => {
    const a = make('DAS01', '2026-10-01T10:00:00.000Z', 10);
    const b = make('DAS02', '2026-10-01T10:00:00.000Z', 20);
    const aAntic = { ...a, puntuacioGlobal: 5, data: '2026-08-01T10:00:00.000Z', studentId: undefined };

    const res = dedupeStudents([aAntic, a, b]);

    expect(res).toHaveLength(2);
    expect(res.find((s) => s.studentId === 'DAS01')?.puntuacioGlobal).toBe(10);
    expect(res.find((s) => s.studentId === 'DAS02')?.puntuacioGlobal).toBe(20);
  });
});

describe('buildAggregatedCsv', () => {
  const students: StudentExport[] = [
    {
      alumne: 'DAS01',
      data: '2026-11-20T10:00:00.000Z',
      puntuacioGlobal: 250,
      missions: { completades: 6, disponibles: 30, detall: {} },
      competencies: { codificacioCIM10: 80, rgpd: 30 },
      errorsCatSalut: { critics: 1, majors: 0, menors: 0, advertencies: 0, detall: [] },
      errorsPermis: 0,
      logsTotals: 10,
      studentId: 'DAS01',
      reflection: 'Cal repassar; el GRD "em costa".',
    },
    {
      alumne: 'DAS02',
      data: '2026-11-21T10:00:00.000Z',
      puntuacioGlobal: 120,
      missions: { completades: 3, disponibles: 30, detall: {} },
      competencies: { codificacioCIM10: 60, rgpd: 50 },
      errorsCatSalut: { critics: 0, majors: 0, menors: 0, advertencies: 0, detall: [] },
      errorsPermis: 0,
      logsTotals: 4,
      studentId: 'DAS02',
    },
  ];

  const csv = buildAggregatedCsv(students, new Date('2026-12-27T12:00:00.000Z'));

  it('comença amb BOM UTF-8 i fa servir ; com a separador', () => {
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv.slice(1).split('\r\n')[0]).toBe('SIS-DAS Simulator - Resum agregat de classe');
    expect(csv).toContain('Exportat;2026-12-27T12:00:00.000Z');
    expect(csv).toContain('Alumnes;2');
  });

  it('inclou les mitjanes per competència i la llista d\'alumnes', () => {
    expect(csv).toContain('Competencia;Mitjana;Alumnes_sota_40');
    expect(csv).toContain('codificacioCIM10;70;0');
    expect(csv).toContain('rgpd;40;1');
    expect(csv).toContain('Codi;Alumne;Data;XP;Missions_completades;Reflexio');
    expect(csv).toContain('DAS01;DAS01;2026-11-20T10:00:00.000Z;250;6;');
  });

  it('escapa les cel·les que contenen el separador o cometes', () => {
    expect(csv).toContain('"Cal repassar; el GRD ""em costa""."');
  });
});

describe('csvCell (CSV segur)', () => {
  it('neutralitza fórmules = + - @ i tabuladors/CR, també amb espais o salts inicials', () => {
    expect(csvCell('=1+1')).toBe("'=1+1");
    expect(csvCell('+1')).toBe("'+1");
    expect(csvCell('-1')).toBe("'-1");
    expect(csvCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(csvCell(' =1+1')).toBe("' =1+1");
    expect(csvCell('\t=1+1')).toBe("'\t=1+1");
    expect(csvCell('\r=1+1')).toBe("\"'\r=1+1\"");
    expect(csvCell('\n=1+1')).toBe("\"'\n=1+1\"");
  });

  it('escapa el separador i les cometes', () => {
    expect(csvCell('a;b')).toBe('"a;b"');
    expect(csvCell('diu "hola"')).toBe('"diu ""hola"""');
  });

  it('deixa intactes els textos normals', () => {
    expect(csvCell('DAS01')).toBe('DAS01');
    expect(csvCell('')).toBe('');
  });
});

describe('buildAggregatedCsv · cèl·lules segures i dades absents', () => {
  const perillos: StudentExport = {
    alumne: '=1+1',
    data: '2026-11-20T10:00:00.000Z',
    puntuacioGlobal: 100,
    missions: { completades: 1, disponibles: 30, detall: {} },
    competencies: { rgpd: 50 },
    errorsCatSalut: { critics: 0, majors: 0, menors: 0, advertencies: 0, detall: [] },
    errorsPermis: 0,
    logsTotals: 1,
    studentId: '@SUM',
    reflection: '\n=1+1',
  };

  it('neutralitza fórmules a totes les cel·les de text (codi, alumne, reflexió)', () => {
    const csv = buildAggregatedCsv([perillos], new Date('2026-12-27T12:00:00.000Z'));
    expect(csv).toContain("'@SUM");
    expect(csv).toContain("'=1+1");
    expect(csv).not.toContain(';=1+1');
    expect(csv).toContain("' =1+1");
  });

  it('mostra — (mai 0) quan una competència no té cap dada', () => {
    const csv = buildAggregatedCsv([perillos], new Date('2026-12-27T12:00:00.000Z'));
    expect(csv).toContain('Competencia;Mitjana;Alumnes_sota_40');
    expect(csv).toContain('facturacio;—;0');
    expect(csv).toContain('rgpd;50;0');
  });
});

describe('parseStudentExport · avisos de codi', () => {
  it('accepta el codi ANONIM sense avisos', () => {
    const res = parseStudentExport(createPortfolioExportV1({ ...baseParams, studentId: 'ANONIM' }));
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.warnings).toEqual([]);
    }
  });

  it('avisa si el codi/àlies no compleix el format recomanat, però no rebutja el JSON', () => {
    const res = parseStudentExport({ ...v1(), studentId: 'Maria.Garcia' });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.warnings).toHaveLength(1);
      expect(res.warnings[0]).toContain('format recomanat');
    }
  });

  it('avisa també en format llegat amb un nom amb espais', () => {
    const res = parseStudentExport({ ...legacy(), alumne: 'Maria Garcia' });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.warnings).toHaveLength(1);
    }
  });
});
