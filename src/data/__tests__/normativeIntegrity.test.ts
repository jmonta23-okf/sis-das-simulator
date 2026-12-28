import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRAP_CASES } from '../../modules/coding/TrapCases';

/**
 * Integritat normativa del codi i del PRD (Sprint 1).
 *
 * Aquest test és el cinturó de seguretat perquè no tornin a entrar
 * referències normatives errònies al simulador. No valida el contingut
 * clínic: només les cites legals i els codis dels Trap Cases.
 */

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../..'); // arrel del projecte
const SRC = join(ROOT, 'src');
const PRD = join(ROOT, 'docs', 'PRD.md');

const EXTENSIONS = ['.ts', '.tsx', '.css'];

function fitxersFont(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === '__tests__' || entry === 'node_modules') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      fitxersFont(full, acc);
    } else if (EXTENSIONS.some((ext) => entry.endsWith(ext))) {
      acc.push(full);
    }
  }
  return acc;
}

const srcCorpus = fitxersFont(SRC)
  .map((f) => `\n/* ${relative(ROOT, f)} */\n${readFileSync(f, 'utf-8')}`)
  .join('\n');
const prd = readFileSync(PRD, 'utf-8');
const tot = `${srcCorpus}\n${prd}`;

describe('Referències normatives retirades', () => {
  it.each(['Decret 27/1999', 'Decret 144/2021', 'ICD-10-PCS', 'Decret 203/1997'])(
    'no apareix «%s» a src/',
    (terme) => {
      const trobats = fitxersFont(SRC).filter((f) => readFileSync(f, 'utf-8').includes(terme));
      expect(trobats, `${terme} trobat a: ${trobats.join(', ')}`).toEqual([]);
    }
  );

  it.each(['Decret 27/1999', 'Decret 144/2021', 'ICD-10-PCS', 'Decret 203/1997'])(
    'no apareix «%s» a docs/PRD.md',
    (terme) => {
      expect(prd.includes(terme), `${terme} encara és al PRD`).toBe(false);
    }
  );
});

describe('Referències normatives vigents', () => {
  it.each([
    'Llei 21/2000',
    'Llei 41/2002',
    'RD 768/2014',
    'Decret 354/2002',
    'Ordre SLT/102/2015',
    'CIM-10-SCP',
  ])('el projecte cita «%s»', (terme) => {
    expect(tot.includes(terme), `${terme} no apareix ni a src/ ni al PRD`).toBe(true);
  });

  it('la purga d\'HCE invoca la Llei 21/2000 amb els terminis de 15 i 5 anys', () => {
    const clinicalDocs = readFileSync(
      join(SRC, 'modules/clinical-docs/ClinicalDocsModule.tsx'),
      'utf-8'
    );
    expect(clinicalDocs).toContain('Llei 21/2000');
    expect(clinicalDocs).toContain('Llei 41/2002');
    expect(clinicalDocs).toContain('15 anys');
    expect(clinicalDocs).toMatch(/5 anys/);
  });

  it('el PRD mena a RD 768/2014, RD 500/2024, RD 69/2015 i CIE-10-ES 6a Edició', () => {
    for (const terme of ['RD 768/2014', 'RD 500/2024', 'RD 69/2015', 'CIE-10-ES 6a Edició']) {
      expect(prd.includes(terme), `${terme} no apareix al PRD`).toBe(true);
    }
  });
});

describe('Trap Cases — coherència normativa', () => {
  const byId = new Map(TRAP_CASES.map((c) => [c.id, c]));
  const tc = (id: number) => {
    const c = byId.get(id);
    expect(c, `Trap Case #${id} no existeix`).toBeDefined();
    return c!;
  };

  it('#6 (metàstasi): C78.7 com a DP i C18.9 com a DS quan l\'ingrés és exclusiu per a la metàstasi', () => {
    const c = tc(6);
    expect(c.codiCorrecteDP).toBe('C78.7');
    expect(c.codisCorrectesDS).toEqual(['C18.9']);
    expect(c.codiAssignatDP).toBe('C18.9');
    expect(c.escenari.toLowerCase()).toContain('exclusivament');
  });

  it('#12 (procediment vs diagnòstic): manté la mateixa lateralitat (0SRC0J9) i diu CIM-10-SCP', () => {
    const c = tc(12);
    expect(c.procedimentCorrecte).toBe('0SRC0J9');
    expect(c.codiAssignatDP).toBe('0SRC0J9');
    expect(c.codiCorrecteDP).toBe('M17.9');
    expect(c.normativa).toContain('CIM-10-SCP');
    expect(c.normativa).not.toContain('PCS)');
  });

  it('#13 (Z-codi): l\'impacte GRD no dona el GRD 999 com a resposta correcta', () => {
    const c = tc(13);
    expect(c.codiCorrecteDP).toBe('J45.909');
    expect(c.codiAssignatDP).toBe('Z52.000');
    expect(c.impacteGRD).not.toContain('999');
    expect(c.impacteGRD).toContain('202');
  });

  it('#14 (fractura patològica): el codi correcte porta el 7è caràcter A (M84.552A)', () => {
    const c = tc(14);
    expect(c.codiCorrecteDP).toBe('M84.552A');
    expect(c.codisCorrectesDS).toEqual(['C61']);
  });

  it('tots els casos tenen normativa i impacte GRD informats', () => {
    expect(TRAP_CASES).toHaveLength(15);
    for (const c of TRAP_CASES) {
      expect(c.normativa.trim().length, `#${c.id}`).toBeGreaterThan(0);
      expect(c.impacteGRD.trim().length, `#${c.id}`).toBeGreaterThan(0);
    }
  });
});

describe('Documentació honesta (Sprint 3)', () => {
  const DOCS_DIR = join(ROOT, 'docs');
  const fitxersDocs = [
    join(ROOT, 'README.md'),
    join(ROOT, 'NOTICE.md'),
    join(ROOT, 'AGENTS.md'),
    ...readdirSync(DOCS_DIR)
      .filter((f) => f.endsWith('.md'))
      .map((f) => join(DOCS_DIR, f)),
  ];
  const docsCorpus = fitxersDocs.map((f) => readFileSync(f, 'utf-8')).join('\n');
  const uiCorpus = [
    join(ROOT, 'index.html'),
    join(SRC, 'index.css'),
    join(ROOT, 'public', 'manual-usuari.html'),
    join(ROOT, 'presentacio-sisdas.html'),
  ]
    .map((f) => readFileSync(f, 'utf-8'))
    .join('\n');

  it('no queden IPs internes antigues', () => {
    expect(docsCorpus.includes('192.168.215.2')).toBe(false);
    expect(srcCorpus.includes('192.168.215.2')).toBe(false);
  });

  it('no es carreguen tipografies externes (fora Google Fonts)', () => {
    expect(uiCorpus.includes('fonts.googleapis.com')).toBe(false);
    expect(uiCorpus.includes('fonts.gstatic.com')).toBe(false);
    expect(srcCorpus.includes('fonts.googleapis.com')).toBe(false);
  });

  it('no es publica el recompte inflat de codis CIM-10-ES', () => {
    expect(/3\.?000\+?\s*(codis|local)/i.test(docsCorpus)).toBe(false);
    expect(/3\.?000\+?\s*(codis|local)/i.test(srcCorpus)).toBe(false);
  });

  it('no es certifica WCAG 2.1 AA sense auditoria', () => {
    expect(docsCorpus.includes('WCAG 2.1 AA')).toBe(false);
    expect(srcCorpus.includes('WCAG 2.1 AA')).toBe(false);
  });

  it('les xifres clau dels docs coincideixen amb el codi', () => {
    expect(docsCorpus).toContain('44 regles');
    expect(docsCorpus).toContain('51 GRDs');
    expect(docsCorpus).toContain('39 codis');
    expect(docsCorpus).toContain('9 rols');
    expect(docsCorpus).toContain('7.861');
    expect(docsCorpus).toContain('Llei 21/2000');
    expect(docsCorpus).toContain('Decret 354/2002');
  });

  it('el README documenta les variables d\'entorn i el repositori oficial', () => {
    const readme = readFileSync(join(ROOT, 'README.md'), 'utf-8');
    expect(readme).toContain('VITE_TEACHER_PIN');
    expect(readme).toContain('VITE_DEV_MODE');
    expect(readme).toContain('https://github.com/jmonta23-okf/sis-das-simulator');
    expect(readme).toContain('22.12');
  });

  it('NOTICE.md cobreix art. 50 RIA, RGPD/SAGA i art. 32 TRLPI', () => {
    const notice = readFileSync(join(ROOT, 'NOTICE.md'), 'utf-8');
    expect(notice).toContain('art. 50 RIA');
    expect(notice).toContain('art. 32 TRLPI');
    expect(notice).toMatch(/Pànic RGPD/);
    expect(notice).toContain('[OIA-03]');
    expect(notice).toContain('[OIA-09]');
    expect(notice).toContain('[OIA-37]');
  });

  it('AGENTS.md recull la política human-in-the-loop', () => {
    const agents = readFileSync(join(ROOT, 'AGENTS.md'), 'utf-8');
    expect(agents).toContain('[OIA-08]');
    expect(agents).toContain('[OIA-10]');
    expect(agents).toContain('[OIA-29]');
    expect(agents).toContain('jmonta23-okf/sis-das-simulator');
  });

  it('existeix la CI de GitHub Actions amb les passes obligatòries', () => {
    const ci = readFileSync(join(ROOT, '.github', 'workflows', 'ci.yml'), 'utf-8');
    expect(ci).toContain('npm ci');
    expect(ci).toContain('tsc -b');
    expect(ci).toContain('npm run lint');
    expect(ci).toContain('npm test');
    expect(ci).toContain('npm run build');
    expect(ci).toContain('node-version: 22');
    expect(ci).toContain('contents: read');
  });
});

describe('Versió unificada dels documents', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf-8')) as { version: string };
  const DOCS_AMB_CAPÇALERA = [
    'docs/README.md',
    'docs/TAD.md',
    'docs/RESUM_EXECUTIU.md',
    'docs/FAQS.md',
    'docs/WHITE_PAPER.md',
  ];

  it('package.json i package-lock.json coincideixen en la versió 1.2.1', () => {
    const lock = JSON.parse(readFileSync(join(ROOT, 'package-lock.json'), 'utf-8')) as {
      version: string;
      packages: Record<string, { version?: string }>;
    };
    expect(pkg.version).toBe('1.2.1');
    expect(lock.version).toBe('1.2.1');
    expect(lock.packages['']?.version).toBe('1.2.1');
  });

  it('tots els documents amb capçalera declaren 1.2.1 (desembre 2026)', () => {
    for (const fitxer of DOCS_AMB_CAPÇALERA) {
      const contingut = readFileSync(join(ROOT, fitxer), 'utf-8');
      expect(contingut, fitxer).toContain('**Versió:** 1.2.1 (desembre 2026)');
    }
    const prd = readFileSync(join(ROOT, 'docs', 'PRD.md'), 'utf-8');
    expect(prd).toContain('**Versió PRD:** 1.2.1 (desembre 2026)');
    expect(prd).toContain('**Versió Producte:** v1.2.1 (desembre 2026)');
  });

  it('no queden etiquetes antigues de versió (1.1 / 1.2 de juny)', () => {
    const etiquetes = [...DOCS_AMB_CAPÇALERA, 'docs/PRD.md'];
    for (const fitxer of etiquetes) {
      const contingut = readFileSync(join(ROOT, fitxer), 'utf-8');
      expect(contingut, fitxer).not.toMatch(/\*\*Versió:?\*\*:? ?1\.[01] \(/);
      expect(contingut, fitxer).not.toMatch(/Versió Producte:\*\* v1\.[01] \(/);
    }
    const changelog = readFileSync(join(ROOT, 'docs', 'CHANGELOG.md'), 'utf-8');
    expect(changelog).toContain('## v1.2.0 — ');
    expect(changelog).toContain('## v1.2.0-rc.1 — ');
    expect(changelog).not.toContain('en curs');
  });

  it("L'aplicació i la presentació mostren la mateixa versió", () => {
    expect(readFileSync(join(ROOT, 'src', 'App.tsx'), 'utf-8')).toContain('V1.2.1');
    expect(readFileSync(join(ROOT, 'presentacio-sisdas.html'), 'utf-8')).toContain('V1.2.1');
  });
});
