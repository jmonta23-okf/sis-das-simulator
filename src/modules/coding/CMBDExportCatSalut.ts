// ═══ CSV Exporter CMBD-HA 2026 + 40+ Regles de Validació CatSalut ═══

import type { CMBDRecord } from '../../shared/db/schema';

// ═══ 1. INTERFÍCIES ═══

export interface CatSalutRule {
  codi: string;
  nom: string;
  severitat: 'CRITIC' | 'MAJOR' | 'MENOR' | 'ADVERTENCIA';
  descripcio: string;
  validar: (r: CMBDRecord) => boolean;
  missatgeError: (r: CMBDRecord) => string;
}

export interface CatSalutValidationResult {
  registreId: string;
  nhc: string;
  valid: boolean;
  errors: { codi: string; missatge: string; severitat: string }[];
  puntuacioQualitat: number; // 0-100
}

// ═══ 2. TOTES LES REGLES (40+) ═══

export const CATSALUT_RULES: CatSalutRule[] = [
  // ─── REGLES DE FORMAT ───
  {
    codi: 'FMT-001', nom: 'Format NHC',
    severitat: 'CRITIC',
    descripcio: 'El NHC ha de tenir format H2026-XXXXX (H2026 + guió + 5 dígits)',
    validar: (r) => /^H2026-\d{5}$/.test(r.nhc),
    missatgeError: (r) => `NHC "${r.nhc}" no segueix el format H2026-XXXXX`
  },
  {
    codi: 'FMT-002', nom: 'Centre Codi',
    severitat: 'MAJOR',
    descripcio: 'El codi de centre ha de ser "HBLX"',
    validar: (r) => r.centreCodi === 'HBLX',
    missatgeError: (r) => `Centre codi "${r.centreCodi}" no coincideix amb HBLX (Hospital Blanxart)`
  },
  {
    codi: 'FMT-003', nom: 'Codi procedència vàlid',
    severitat: 'MAJOR',
    descripcio: 'El codi de procedència ha de ser un dels valors permesos',
    validar: (r) => {
      const valids = ['DOMICILI', 'TRASLLAT_HOSPITAL', 'CONSULTA_EXTERNA', 'URGENCIES', 'QUIROFAN', 'UCI', 'SOCIOSANITARI', 'PRESO'];
      return valids.includes(r.codiProcedencia);
    },
    missatgeError: (r) => `Codi de procedència "${r.codiProcedencia}" no vàlid`
  },
  {
    codi: 'FMT-004', nom: 'Tipus alta detallat vàlid',
    severitat: 'MAJOR',
    descripcio: 'El tipus d\'alta detallat ha de ser un dels valors permesos',
    validar: (r) => {
      const valids = ['DOMICILI', 'TRASLLAT_HOSPITAL', 'TRASLLAT_SOCIOSANITARI', 'HOSPITALITZACIO_DOMICILI', 'VOLUNTARIA_AMB_RISC', 'DEFUNCIO', 'FUGA'];
      return valids.includes(r.tipusAltaDetallat);
    },
    missatgeError: (r) => `Tipus d'alta detallat "${r.tipusAltaDetallat}" no vàlid`
  },
  {
    codi: 'FMT-005', nom: 'Grau dependència vàlid',
    severitat: 'MENOR',
    descripcio: 'El grau de dependència ha de ser G0, G1, G2, G3 o ND',
    validar: (r) => {
      const valids = ['G0', 'G1', 'G2', 'G3', 'ND'];
      return valids.includes(r.grauDependencia);
    },
    missatgeError: (r) => `Grau de dependència "${r.grauDependencia}" no vàlid`
  },
  {
    codi: 'FMT-006', nom: 'ZBS vàlid',
    severitat: 'MENOR',
    descripcio: 'ZBS ha de tenir format ZBS-XXX',
    validar: (r) => /^ZBS-\d{3}$/.test(r.codiZBS),
    missatgeError: (r) => `ZBS "${r.codiZBS}" no té format ZBS-XXX`
  },
  {
    codi: 'FMT-007', nom: 'ABS vàlid',
    severitat: 'MENOR',
    descripcio: 'ABS ha de tenir format ABS-XXXX',
    validar: (r) => /^ABS-\d{4}$/.test(r.codiABS),
    missatgeError: (r) => `ABS "${r.codiABS}" no té format ABS-XXXX`
  },
  {
    codi: 'FMT-008', nom: 'Situació especial vàlida',
    severitat: 'MAJOR',
    descripcio: 'La situació especial ha de ser un valor permès',
    validar: (r) => {
      const valids = ['CAP', 'VIOLENCIA_MASCLISTA', 'MENOR_TUTELA', 'SITUACIO_IRREGULARITAT', 'SENSIBILITAT_CLINICA'];
      return valids.includes(r.situacioEspecial);
    },
    missatgeError: (r) => `Situació especial "${r.situacioEspecial}" no vàlida`
  },

  // ─── REGLES DE COHERÈNCIA ───
  {
    codi: 'COH-001', nom: 'Data ingrés anterior a data alta',
    severitat: 'CRITIC',
    descripcio: 'La data d\'alta no pot ser anterior a la data d\'ingrés',
    validar: (r) => new Date(r.dataAlta) >= new Date(r.dataIngres),
    missatgeError: (r) => `Alta (${r.dataAlta}) anterior a ingrés (${r.dataIngres})`
  },
  {
    codi: 'COH-002', nom: 'Estada positiva',
    severitat: 'CRITIC',
    descripcio: 'L\'estada hospitalària ha de ser > 0 dies',
    validar: (r) => {
      const dies = (new Date(r.dataAlta).getTime() - new Date(r.dataIngres).getTime()) / 86400000;
      return dies > 0;
    },
    missatgeError: () => `Estada de 0 dies (mateixa data d'ingrés i alta)`
  },
  {
    codi: 'COH-003', nom: 'Estada màxima 365 dies',
    severitat: 'MAJOR',
    descripcio: 'L\'estada no pot superar 365 dies (fora de rang CMBD)',
    validar: (r) => {
      const dies = (new Date(r.dataAlta).getTime() - new Date(r.dataIngres).getTime()) / 86400000;
      return dies <= 365;
    },
    missatgeError: () => `Estada de >365 dies (requereix notificació especial CatSalut)`
  },
  {
    codi: 'COH-004', nom: 'Edat d\'ingrés en rang',
    severitat: 'CRITIC',
    descripcio: 'L\'edat a l\'ingrés ha d\'estar entre 0 i 115 anys',
    validar: (r) => r.edatIngres >= 0 && r.edatIngres <= 115,
    missatgeError: (r) => `Edat d'ingrés ${r.edatIngres} fora del rang 0-115`
  },
  {
    codi: 'COH-005', nom: 'Sexe vàlid',
    severitat: 'MAJOR',
    descripcio: 'El sexe ha de ser M, F o ND',
    validar: (r) => ['M', 'F', 'ND'].includes(r.sexe),
    missatgeError: (r) => `Sexe "${r.sexe}" no és M, F o ND`
  },
  {
    codi: 'COH-006', nom: 'Tipus d\'alta obligatori',
    severitat: 'MAJOR',
    descripcio: 'El tipus d\'alta és obligatori',
    validar: (r) => ['domicili', 'trasllat', 'defunció', 'altres'].includes(r.tipusAlta),
    missatgeError: (r) => `Tipus d'alta "${r.tipusAlta}" no reconegut`
  },

  // ─── REGLES DE DP ───
  {
    codi: 'DP-001', nom: 'DP no buit',
    severitat: 'CRITIC',
    descripcio: 'El diagnòstic principal és obligatori',
    validar: (r) => r.diagnosticPrincipal?.trim().length > 0,
    missatgeError: () => 'Diagnòstic Principal buit o absent'
  },
  {
    codi: 'DP-002', nom: 'DP no és codi de causa externa',
    severitat: 'CRITIC',
    descripcio: 'El DP no pot ser un codi de causa externa (V, W, X, Y)',
    validar: (r) => !/^[VWXY]/.test(r.diagnosticPrincipal),
    missatgeError: (r) => `El codi "${r.diagnosticPrincipal}" és una causa externa (cap. XX) i no pot ser DP`
  },
  {
    codi: 'DP-003', nom: 'DP no és codi de símptoma si hi ha diagnòstic',
    severitat: 'MAJOR',
    descripcio: 'El DP no ha de ser un codi de símptoma (R) si n\'hi ha un de diagnòstic',
    validar: (r) => !/^R(00|01|02|03|04|05|06|07|08|09|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24|25|26|27|28|29|30|31|32|33|34|35|36|37|38|39|40|41|42|43|44|45|46|47|48|49|50|51|52|53|54|55|56|57|58|59)/.test(r.diagnosticPrincipal),
    missatgeError: (r) => `Codi R "${r.diagnosticPrincipal}" és de símptoma. Verificar que no existeix un codi diagnòstic definitiu`
  },
  {
    codi: 'DP-004', nom: 'DP no és codi de procediment',
    severitat: 'CRITIC',
    descripcio: 'El DP no pot ser un codi de procediment CIM-10-SCP (7 caràcters alfanumèrics)',
    validar: (r) => !/^\d[A-Z0-9]{6}$/.test(r.diagnosticPrincipal),
    missatgeError: (r) => `"${r.diagnosticPrincipal}" sembla un codi de procediment, no de diagnòstic`
  },
  {
    codi: 'DP-005', nom: 'DP comença amb lletra vàlida',
    severitat: 'MAJOR',
    descripcio: 'El DP ha de començar amb una lletra de capítol CIM-10-ES',
    validar: (r) => /^[A-UW-Z]/.test(r.diagnosticPrincipal),
    missatgeError: (r) => `"${r.diagnosticPrincipal}" no comença amb lletra de capítol CIM-10-ES vàlida`
  },

  // ─── REGLES DE GÈNERE ───
  {
    codi: 'GEN-001', nom: 'Codi obstètric en pacient masculí',
    severitat: 'CRITIC',
    descripcio: 'Capítol XV (O00-O9A) no permès en pacients masculins',
    validar: (r) => !(r.diagnosticPrincipal.startsWith('O') && r.sexe === 'M'),
    missatgeError: (r) => `Codi obstètric "${r.diagnosticPrincipal}" en pacient masculí`
  },
  {
    codi: 'GEN-002', nom: 'Codi obstètric en secundaris (homes)',
    severitat: 'MAJOR',
    descripcio: 'Codis O en DS també són invàlids per a homes',
    validar: (r) => {
      if (r.sexe !== 'M') return true;
      return !r.diagnosticsSecundaris.some(ds => ds.startsWith('O'));
    },
    missatgeError: (r) => `Pacient masculí amb codis obstètrics als DS: ${r.diagnosticsSecundaris.filter(d => d.startsWith('O')).join(', ')}`
  },
  {
    codi: 'GEN-003', nom: 'Codi pròstata en dona',
    severitat: 'MAJOR',
    descripcio: 'Codi de pròstata (C61, N40) no permès en pacients femenins',
    validar: (r) => !(r.sexe === 'F' && r.diagnosticPrincipal.startsWith('C61')),
    missatgeError: (r) => `Codi de pròstata "${r.diagnosticPrincipal}" en pacient femenina`
  },

  // ─── REGLES D'EDAT ───
  {
    codi: 'EDAT-001', nom: 'Codi obstètric requereix edat 10-55',
    severitat: 'MAJOR',
    descripcio: 'Codis O només vàlids per a edats entre 10 i 55 anys',
    validar: (r) => !(r.diagnosticPrincipal.startsWith('O') && (r.edatIngres < 10 || r.edatIngres > 55)),
    missatgeError: (r) => `Codi obstètric "${r.diagnosticPrincipal}" amb edat ${r.edatIngres} (fora de rang 10-55)`
  },
  {
    codi: 'EDAT-002', nom: 'Codi geriàtric (G30) requereix edat > 60',
    severitat: 'MENOR',
    descripcio: 'Codi d\'Alzheimer (G30) improbable en menors de 60 anys',
    validar: (r) => !(r.diagnosticPrincipal.startsWith('G30') && r.edatIngres < 60),
    missatgeError: (r) => `Codi Alzheimer "${r.diagnosticPrincipal}" en pacient de ${r.edatIngres} anys (improbable)`
  },
  {
    codi: 'EDAT-003', nom: 'Codi pediàtric en adult',
    severitat: 'MENOR',
    descripcio: 'Codis P (període perinatal) improbables en adults > 18 anys',
    validar: (r) => !(r.diagnosticPrincipal.startsWith('P') && r.edatIngres > 18),
    missatgeError: (r) => `Codi perinatal P en pacient de ${r.edatIngres} anys`
  },
  {
    codi: 'EDAT-004', nom: 'Z38 prohibit com a DP al SNS (Fals Amic #1)',
    severitat: 'CRITIC',
    descripcio: 'Protocol V2.1, Fals Amic #1: Z38 (nascut viu) no s\'assigna com a DP al SNS espanyol. Els bressols no compten com a llits hospitalaris ni s\'obre CMBD separat al nounat sa; si emmalalteix el DP és P05-P96 i, si és una sospita descartada, Z05.-',
    validar: (r) => !r.diagnosticPrincipal.startsWith('Z38'),
    missatgeError: (r) => `Z38 prohibit com a DP al SNS (Fals Amic #1): ${r.diagnosticPrincipal}`
  },

  // ─── REGLES DE COMPLICACIONS ───
  {
    codi: 'COM-001', nom: 'Diabetis sense complicació amb descompensació',
    severitat: 'MAJOR',
    descripcio: 'E11.9 sense complicacions vs E11.01 amb cetoacidosi per descompensació',
    validar: (r) => {
      // Si el DP és E11.9 i hi ha estada >3 dies -> possible error
      if (r.diagnosticPrincipal === 'E11.9') {
        const dies = (new Date(r.dataAlta).getTime() - new Date(r.dataIngres).getTime()) / 86400000;
        return dies < 3;
      }
      return true;
    },
    missatgeError: () => 'DP E11.9 amb estada llarga. Verificar si hi ha complicació (E11.01 o E11.65)'
  },
  {
    codi: 'COM-002', nom: 'HTA sense esment de target orgànic',
    severitat: 'MENOR',
    descripcio: 'I10 sense especificar afectació d\'òrgan diana és genèric',
    validar: (r) => r.diagnosticPrincipal !== 'I10' || r.diagnosticsSecundaris.length > 0,
    missatgeError: () => `I10 (HTA) sense DS associats. Valorar si hi ha afectació orgànica (I11, I12, I13)`
  },
  {
    codi: 'COM-003', nom: 'DP és codi de politraumatisme sense esment de lesions',
    severitat: 'MAJOR',
    descripcio: 'Codi T07 sense especificar lesions individuals',
    validar: (r) => r.diagnosticPrincipal !== 'T07' || r.diagnosticsSecundaris.some(ds => ds.startsWith('S') || ds.startsWith('T')),
    missatgeError: () => `T07 (Politraumatisme) sense codis S de lesiones individuals als DS`
  },
  {
    codi: 'COM-004', nom: 'Codi de complicació sense procediment',
    severitat: 'MENOR',
    descripcio: 'T81/T82 sense codi de procediment associat',
    validar: (r) => !r.diagnosticPrincipal.startsWith('T81') || (r.procedimentPrincipal?.length ?? 0) > 0,
    missatgeError: (r) => `Complicació post-quirúrgica "${r.diagnosticPrincipal}" sense procediment al CMBD`
  },

  // ─── REGLES DE PROCEDIMENT ───
  {
    codi: 'PRO-001', nom: 'Procediment quirúrgic vs mèdic',
    severitat: 'MAJOR',
    descripcio: 'Si hi ha procediment quirúrgic (comença per 0), el GRD ha de ser quirúrgic',
    validar: (r) => {
      if (!r.procedimentPrincipal) return true;
      return r.procedimentPrincipal.startsWith('0');
    },
    missatgeError: (r) => `Procediment "${r.procedimentPrincipal}" no segueix format CIM-10-SCP (començar per 0)`
  },
  {
    codi: 'PRO-002', nom: 'Procediment té 7 caràcters',
    severitat: 'CRITIC',
    descripcio: 'Tot codi de procediment CIM-10-SCP ha de tenir exactament 7 caràcters',
    validar: (r) => {
      if (!r.procedimentPrincipal) return true;
      return r.procedimentPrincipal.length === 7;
    },
    missatgeError: (r) => `Procediment "${r.procedimentPrincipal}" té ${(r.procedimentPrincipal ?? '').length} caràcters (ha de ser 7)`
  },

  // ─── REGLES DE NEOPLÀSIA ───
  {
    codi: 'NEO-001', nom: 'Metàstasi (C78-C79) sense primari',
    severitat: 'MAJOR',
    descripcio: 'Metàstasi sense codi de neoplàsia primària als DS',
    validar: (r) => {
      if (!/^C7[8-9]/.test(r.diagnosticPrincipal) && !/^C7[8-9]/.test(r.diagnosticsSecundaris.join(','))) return true;
      // Si hi ha metàstasi, ha d'haver-hi un primari (C00-C76 excepte C78-79)
      const tots = [r.diagnosticPrincipal, ...r.diagnosticsSecundaris];
      return tots.some(c => /^C(0[0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9]|6[0-9]|7[0-6])/.test(c));
    },
    missatgeError: () => 'Metàstasi (C78-C79) sense codi de neoplàsia primària. Cal identificar l\'origen.'
  },
  {
    codi: 'NEO-002', nom: 'Codi C80 (desconegut) sense investigació',
    severitat: 'ADVERTENCIA',
    descripcio: 'C80.1 (neoplàsia origen desconegut) requereix justificació',
    validar: (r) => r.diagnosticPrincipal !== 'C80.1',
    missatgeError: () => 'C80.1 (Neoplàsia d\'origen desconegut). Verificar que s\'han esgotat les opcions diagnòstiques.'
  },

  // ─── REGLES CMBD-HA 2026 ───
  {
    codi: 'CMBD-001', nom: 'Procedència requereix coherència amb urgències',
    severitat: 'MAJOR',
    descripcio: 'Si procedència és URGENCIES, el codi DP ha de ser coherent amb una urgència',
    validar: (r) => {
      if (r.codiProcedencia !== 'URGENCIES') return true;
      const dp = r.diagnosticPrincipal;
      // Codis no urgents: I10, E11, M17, J45 sense agudització, Z...
      const noUrgents = ['I10', 'E11', 'M17', 'J45'];
      return !noUrgents.some(p => dp.startsWith(p));
    },
    missatgeError: (r) => `Procedència URGENCIES amb DP "${r.diagnosticPrincipal}" que no sembla urgent`
  },
  {
    codi: 'CMBD-002', nom: 'Tipus alta detallat coherent amb tipus alta',
    severitat: 'MAJOR',
    descripcio: 'Si l\'alta és "defunció", el tipus detallat ha de ser DEFUNCIO',
    validar: (r) => {
      if (r.tipusAlta === 'defunció' as string) return r.tipusAltaDetallat === 'DEFUNCIO';
      if (r.tipusAltaDetallat === 'DEFUNCIO') return r.tipusAlta === 'defunció';
      return true;
    },
    missatgeError: () => 'Incoherència entre tipus d\'alta i tipus detallat (ex: alta=defunció però detallat≠DEFUNCIO)'
  },
  {
    codi: 'CMBD-003', nom: 'Grau dependència en majors de 65',
    severitat: 'MENOR',
    descripcio: 'En pacients >65 anys, el grau de dependència hauria d\'estar informat',
    validar: (r) => {
      if (r.edatIngres < 65) return true;
      return r.grauDependencia !== 'ND';
    },
    missatgeError: (r) => `Pacient de ${r.edatIngres} anys amb grau dependència ND (no informat). Valorar G0-G3.`
  },
  {
    codi: 'CMBD-004', nom: 'Codi ZBS-ABS coherent',
    severitat: 'MENOR',
    descripcio: 'ZBS i ABS haurien de ser consistents (mateix territori)',
    validar: (r) => {
      // Simplified: ZBS-XXX i ABS-YYYY haurien de compartir el mateix número de zona
      const zbsNum = parseInt(r.codiZBS.replace('ZBS-', ''));
      const absNum = parseInt(r.codiABS.replace('ABS-', ''));
      if (isNaN(zbsNum) || isNaN(absNum)) return false;
      // Relaxed: només avisar si molt fora
      return Math.abs(absNum - zbsNum * 3) < 10;
    },
    missatgeError: (r) => `ZBS=${r.codiZBS} i ABS=${r.codiABS} no semblen coherents territorialment`
  },
  {
    codi: 'CMBD-005', nom: 'Situació especial en menors',
    severitat: 'MAJOR',
    descripcio: 'Menors i violència masclista són situacions protegides que s\'han de detectar',
    validar: (r) => {
      if (r.situacioEspecial === 'MENOR_TUTELA' && r.edatIngres >= 18) {
        return false;
      }
      return true;
    },
    missatgeError: (r) => `Situació MENOR_TUTELA en pacient de ${r.edatIngres} anys (major d'edat)`
  },
  {
    codi: 'CMBD-006', nom: 'DP no és codi exclusiu d\'infecció U07.1 sense COVID',
    severitat: 'MAJOR',
    descripcio: 'U07.1 (COVID-19) només si hi ha evidència d\'infecció activa',
    validar: (r) => {
      // U07.1 és vàlid però cal verificar coherència amb la resta
      if (!r.diagnosticPrincipal.startsWith('U07')) return true;
      // Si U07.1, ha d'haver-hi codi respiratori associat
      const tots = [r.diagnosticPrincipal, ...r.diagnosticsSecundaris];
      return tots.some(c => /^J(0[0-9]|1[0-9]|2[0-9]|4[0-9]|8[0-9]|9[0-6])/.test(c));
    },
    missatgeError: () => 'U07.1 (COVID-19) sense codi respiratori associat. Verificar motiu d\'ingrés.'
  },

  // ─── REGLES DE KPI ───
  {
    codi: 'KPI-001', nom: 'Pes GRD mínim',
    severitat: 'ADVERTENCIA',
    descripcio: 'El pes GRD ha de ser > 0',
    validar: (r) => (r.pesGRD ?? 0) > 0,
    missatgeError: (r) => `Pes GRD zero o absent per al registre ${r.id}`
  },
  {
    codi: 'KPI-002', nom: 'GRD assignat',
    severitat: 'ADVERTENCIA',
    descripcio: 'Cal assignar un grup GRD a cada registre CMBD',
    validar: (r) => (r.grupGRD?.length ?? 0) > 0,
    missatgeError: (r) => `Registre ${r.id} sense GRD assignat`
  },
  {
    codi: 'KPI-003', nom: 'Indicador d\'estada prolongada',
    severitat: 'ADVERTENCIA',
    descripcio: 'Estada > 30 dies requereix auditoria clínica',
    validar: (r) => {
      const dies = (new Date(r.dataAlta).getTime() - new Date(r.dataIngres).getTime()) / 86400000;
      return dies <= 30;
    },
    missatgeError: () => `Estada prolongada > 30 dies. Requereix justificació clínica.`
  },
  {
    codi: 'KPI-004', nom: 'Reingrés < 30 dies (indicador de qualitat)',
    severitat: 'ADVERTENCIA',
    descripcio: 'Marca si el pacient va reingressar en menys de 30 dies (indicador de qualitat assistencial)',
    validar: () => true, // Això ho fa el sistema, no per CMBD individual
    missatgeError: () => 'Indicador de reingrés no aplicable a nivell individual'
  }
];

// ═══ 3. MOTOR DE VALIDACIÓ ═══

export function validarRegistreCatSalut(r: CMBDRecord): CatSalutValidationResult {
  const errors: { codi: string; missatge: string; severitat: string }[] = [];

  for (const rule of CATSALUT_RULES) {
    if (!rule.validar(r)) {
      errors.push({
        codi: rule.codi,
        missatge: rule.missatgeError(r),
        severitat: rule.severitat
      });
    }
  }

  // Puntuació de qualitat: 100 - penalització per errors
  const critics = errors.filter(e => e.severitat === 'CRITIC').length;
  const majors = errors.filter(e => e.severitat === 'MAJOR').length;
  const menors = errors.filter(e => e.severitat === 'MENOR').length;
  const advertencies = errors.filter(e => e.severitat === 'ADVERTENCIA').length;

  let puntuacio = 100;
  puntuacio -= critics * 15;    // -15 per crític
  puntuacio -= majors * 8;     // -8 per major
  puntuacio -= menors * 4;     // -4 per menor
  puntuacio -= advertencies * 2; // -2 per advertència
  puntuacio = Math.max(0, Math.min(100, puntuacio));

  return {
    registreId: r.id,
    nhc: r.nhc,
    valid: critics === 0,
    errors,
    puntuacioQualitat: puntuacio
  };
}

// ═══ 4. GENERADOR DE CSV CMBD-HA 2026 (Format CatSalut Oficial) ═══

export interface CMBDExportConfig {
  separador: ',' | ';';
  incloureCapcalera: boolean;
  codiCentre: string;
  anyProcess: number;
  mesProcess: number;
}

const DEFAULT_CONFIG: CMBDExportConfig = {
  separador: ';',
  incloureCapcalera: true,
  codiCentre: 'HBLX',
  anyProcess: new Date().getFullYear(),
  mesProcess: new Date().getMonth() + 1
};

// Camps obligatoris segons especificació CMBD-HA 2026 CatSalut
const CSV_HEADERS = [
  'CODICENTRE', 'NHC', 'CIP', 'DATAINGRES', 'DATAALTA',
  'TIPUSALTA', 'TIPUSALTADETALLAT', 'PROCEDENCIA',
  'DIAGPRINCIPAL', 'DIAGSSECUNDARIS',
  'PROCPRINCIPAL', 'PROCSSECUNDARIS',
  'SEXE', 'EDAT', 'CODI_ZBS', 'CODI_ABS',
  'GRAU_DEPENDENCIA', 'SITUACIO_ESPECIAL',
  'GRD', 'PES_GRD', 'ESTADA_DIES'
];

function escriureCamp(valor: string | undefined | null, separador: string): string {
  if (!valor) return '';
  const s = String(valor);
  // Escapar si conté separador, cometes o salt de línia
  if (s.includes(separador) || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generarCSV(registres: CMBDRecord[], config?: Partial<CMBDExportConfig>): string {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  const sep = cfg.separador;
  const linies: string[] = [];

  if (cfg.incloureCapcalera) {
    linies.push(CSV_HEADERS.join(sep));
  }

  for (const r of registres) {
    const dies = Math.max(1, Math.round(
      (new Date(r.dataAlta).getTime() - new Date(r.dataIngres).getTime()) / 86400000
    ));

    const fila = [
      cfg.codiCentre,
      r.nhc,
      r.nhc, // CIP simulat = NHC (en entorn real seria diferent)
      r.dataIngres,
      r.dataAlta,
      r.tipusAlta,
      r.tipusAltaDetallat,
      r.codiProcedencia,
      r.diagnosticPrincipal,
      r.diagnosticsSecundaris.join('+'),
      r.procedimentPrincipal || '',
      (r.procedimentsSecundaris || []).join('+'),
      r.sexe,
      String(r.edatIngres),
      r.codiZBS,
      r.codiABS,
      r.grauDependencia,
      r.situacioEspecial,
      r.grupGRD || '',
      String(r.pesGRD || ''),
      String(dies)
    ].map(v => escriureCamp(v, sep));

    linies.push(fila.join(sep));
  }

  return '\uFEFF' + linies.join('\n'); // BOM UTF-8 per compatibilitat Excel
}

export function exportarICSV(registres: CMBDRecord[], nomFitxer: string = 'cmbd_hblx_export.csv'): void {
  const csv = generarCSV(registres);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nomFitxer;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ═══ 5. ESTADÍSTIQUES DE QUALITAT ═══

export interface QualitatCMBDReport {
  totalRegistres: number;
  registresValids: number;
  registresInvalids: number;
  puntuacioMitjana: number;
  errorsPerCategoria: Record<string, number>;
  errorsPerRegla: Record<string, number>;
  distribucioQualitat: { excelent: number; bo: number; regular: number; dolent: number };
}

export function generarReportQualitat(registres: CMBDRecord[]): QualitatCMBDReport {
  const resultats = registres.map(r => validarRegistreCatSalut(r));

  const errorsPerCategoria: Record<string, number> = {};
  const errorsPerRegla: Record<string, number> = {};
  let sumaPunts = 0;

  for (const res of resultats) {
    sumaPunts += res.puntuacioQualitat;
    for (const err of res.errors) {
      errorsPerCategoria[err.severitat] = (errorsPerCategoria[err.severitat] || 0) + 1;
      errorsPerRegla[err.codi] = (errorsPerRegla[err.codi] || 0) + 1;
    }
  }

  const valids = resultats.filter(r => r.valid).length;
  const excelent = resultats.filter(r => r.puntuacioQualitat >= 90).length;
  const bo = resultats.filter(r => r.puntuacioQualitat >= 70 && r.puntuacioQualitat < 90).length;
  const regular = resultats.filter(r => r.puntuacioQualitat >= 40 && r.puntuacioQualitat < 70).length;
  const dolent = resultats.filter(r => r.puntuacioQualitat < 40).length;

  return {
    totalRegistres: registres.length,
    registresValids: valids,
    registresInvalids: registres.length - valids,
    puntuacioMitjana: Math.round(sumaPunts / registres.length),
    errorsPerCategoria,
    errorsPerRegla,
    distribucioQualitat: { excelent, bo, regular, dolent }
  };
}