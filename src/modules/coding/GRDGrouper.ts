// ═══ GRD Grouper Simulat per CatSalut ═══
// Versió simplificada per a formació DAS
// Mapeja prefixos de codis CIM-10-ES a GRDs (AP-DRG v38-like)

export interface GRDInfo {
  codi: string;
  descripcio: string;
  pes: number;         // Pes relatiu GRD (CatSalut 2025 estàndard)
  estadaMitjana: number; // Dies d'estada mitjana
  costEstandard: number; // Cost estàndard en €
  tipologia: 'Quirúrgic' | 'Mèdic' | 'Alt';
  mdc: number;         // Major Diagnostic Category
  mdcDesc: string;
}

export interface GrouperResult {
  cmbdId: string;
  grd: GRDInfo;
  punts: number;       // punts GRD = pes × nombre casos
  outlier: boolean;
  outlierReason?: string;
  estada: number;
  costTotal: number;
}

const GRD_TABLE: { prefix: string; grd: GRDInfo }[] = [
  // ═══ Sistema Nerviós (MDC 01) ═══
  { prefix: 'I63', grd: { codi: '064', descripcio: 'Infart cerebral (ICTUS)', pes: 1.5247, estadaMitjana: 7.2, costEstandard: 4879, tipologia: 'Mèdic', mdc: 1, mdcDesc: 'Sistema Nerviós' } },
  { prefix: 'I64', grd: { codi: '064', descripcio: 'Infart cerebral (ICTUS)', pes: 1.5247, estadaMitjana: 7.2, costEstandard: 4879, tipologia: 'Mèdic', mdc: 1, mdcDesc: 'Sistema Nerviós' } },
  { prefix: 'G40', grd: { codi: '024', descripcio: 'Trastorns epilèptics', pes: 0.9812, estadaMitjana: 3.8, costEstandard: 3140, tipologia: 'Mèdic', mdc: 1, mdcDesc: 'Sistema Nerviós' } },
  { prefix: 'G41', grd: { codi: '025', descripcio: 'Estat epilèptic', pes: 1.2345, estadaMitjana: 5.2, costEstandard: 3950, tipologia: 'Mèdic', mdc: 1, mdcDesc: 'Sistema Nerviós' } },
  { prefix: 'G30', grd: { codi: '057', descripcio: 'Malaltia d\'Alzheimer', pes: 1.1056, estadaMitjana: 22.4, costEstandard: 3538, tipologia: 'Mèdic', mdc: 1, mdcDesc: 'Sistema Nerviós' } },
  { prefix: 'G20', grd: { codi: '056', descripcio: 'Parkinson', pes: 1.0874, estadaMitjana: 8.9, costEstandard: 3480, tipologia: 'Mèdic', mdc: 1, mdcDesc: 'Sistema Nerviós' } },

  // ═══ ULL (MDC 02) ═══
  { prefix: 'H25', grd: { codi: '039', descripcio: 'Procediments sobre cristal·lí', pes: 0.7856, estadaMitjana: 1.5, costEstandard: 2514, tipologia: 'Quirúrgic', mdc: 2, mdcDesc: 'Ull' } },
  { prefix: 'H40', grd: { codi: '045', descripcio: 'Glaucoma', pes: 0.6521, estadaMitjana: 2.1, costEstandard: 2087, tipologia: 'Mèdic', mdc: 2, mdcDesc: 'Ull' } },

  // ═══ ORELLA-NAS-GOLA (MDC 03) ═══
  { prefix: 'J34', grd: { codi: '069', descripcio: 'Rinitis/congestió nasal', pes: 0.5421, estadaMitjana: 2.0, costEstandard: 1735, tipologia: 'Mèdic', mdc: 3, mdcDesc: 'Orella, Nas i Gola' } },
  { prefix: 'H66', grd: { codi: '074', descripcio: 'Otitis mitjana', pes: 0.7231, estadaMitjana: 2.8, costEstandard: 2314, tipologia: 'Mèdic', mdc: 3, mdcDesc: 'Orella, Nas i Gola' } },

  // ═══ SISTEMA RESPIRATORI (MDC 04) ═══
  { prefix: 'J15', grd: { codi: '194', descripcio: 'Pneumònia simple', pes: 1.1742, estadaMitjana: 5.8, costEstandard: 3757, tipologia: 'Mèdic', mdc: 4, mdcDesc: 'Sistema Respiratori' } },
  { prefix: 'J18', grd: { codi: '194', descripcio: 'Pneumònia simple', pes: 1.1742, estadaMitjana: 5.8, costEstandard: 3757, tipologia: 'Mèdic', mdc: 4, mdcDesc: 'Sistema Respiratori' } },
  { prefix: 'J44', grd: { codi: '192', descripcio: 'MPOC', pes: 1.2431, estadaMitjana: 6.4, costEstandard: 3978, tipologia: 'Mèdic', mdc: 4, mdcDesc: 'Sistema Respiratori' } },
  { prefix: 'J45', grd: { codi: '202', descripcio: 'Bronquitis/Asma', pes: 0.8876, estadaMitjana: 3.2, costEstandard: 2840, tipologia: 'Mèdic', mdc: 4, mdcDesc: 'Sistema Respiratori' } },
  { prefix: 'J96', grd: { codi: '191', descripcio: 'Insuficiència respiratòria', pes: 1.6754, estadaMitjana: 8.5, costEstandard: 5361, tipologia: 'Mèdic', mdc: 4, mdcDesc: 'Sistema Respiratori' } },
  { prefix: 'C34', grd: { codi: '172', descripcio: 'Neoplàsia respiratòria', pes: 1.4582, estadaMitjana: 6.1, costEstandard: 4666, tipologia: 'Mèdic', mdc: 4, mdcDesc: 'Sistema Respiratori' } },
  { prefix: 'R09', grd: { codi: '200', descripcio: 'Signes/símptomes respiratoris', pes: 0.7234, estadaMitjana: 3.0, costEstandard: 2315, tipologia: 'Mèdic', mdc: 4, mdcDesc: 'Sistema Respiratori' } },

  // ═══ SISTEMA CIRCULATORI (MDC 05) ═══
  { prefix: 'I21', grd: { codi: '121', descripcio: 'Infart agut de miocardi', pes: 1.7823, estadaMitjana: 5.5, costEstandard: 5703, tipologia: 'Mèdic', mdc: 5, mdcDesc: 'Sistema Circulatori' } },
  { prefix: 'I22', grd: { codi: '121', descripcio: 'Infart agut de miocardi (recurrent)', pes: 1.9321, estadaMitjana: 6.8, costEstandard: 6183, tipologia: 'Mèdic', mdc: 5, mdcDesc: 'Sistema Circulatori' } },
  { prefix: 'I50', grd: { codi: '127', descripcio: 'Insuficiència cardíaca', pes: 1.3576, estadaMitjana: 6.1, costEstandard: 4344, tipologia: 'Mèdic', mdc: 5, mdcDesc: 'Sistema Circulatori' } },
  { prefix: 'I48', grd: { codi: '139', descripcio: 'Arrítmies cardíaques', pes: 1.1023, estadaMitjana: 3.8, costEstandard: 3527, tipologia: 'Mèdic', mdc: 5, mdcDesc: 'Sistema Circulatori' } },
  { prefix: 'I10', grd: { codi: '134', descripcio: 'Hipertensió arterial', pes: 0.8421, estadaMitjana: 2.4, costEstandard: 2695, tipologia: 'Mèdic', mdc: 5, mdcDesc: 'Sistema Circulatori' } },
  { prefix: 'I25', grd: { codi: '132', descripcio: 'Cardiopatia isquèmica crònica', pes: 1.0245, estadaMitjana: 3.5, costEstandard: 3278, tipologia: 'Mèdic', mdc: 5, mdcDesc: 'Sistema Circulatori' } },

  // ═══ DIGESTIU (MDC 06) ═══
  { prefix: 'K35', grd: { codi: '168', descripcio: 'Apendicitis aguda (mèdica)', pes: 1.2134, estadaMitjana: 4.2, costEstandard: 3883, tipologia: 'Mèdic', mdc: 6, mdcDesc: 'Sistema Digestiu' } },
  { prefix: 'K57', grd: { codi: '178', descripcio: 'Diverticulitis', pes: 1.1876, estadaMitjana: 4.8, costEstandard: 3800, tipologia: 'Mèdic', mdc: 6, mdcDesc: 'Sistema Digestiu' } },
  { prefix: 'K25', grd: { codi: '183', descripcio: 'Úlcera gàstrica', pes: 1.0456, estadaMitjana: 4.0, costEstandard: 3346, tipologia: 'Mèdic', mdc: 6, mdcDesc: 'Sistema Digestiu' } },
  { prefix: 'K26', grd: { codi: '183', descripcio: 'Úlcera duodenal', pes: 1.0234, estadaMitjana: 3.8, costEstandard: 3275, tipologia: 'Mèdic', mdc: 6, mdcDesc: 'Sistema Digestiu' } },
  { prefix: 'A09', grd: { codi: '254', descripcio: 'Gastroenteritis', pes: 0.7564, estadaMitjana: 2.5, costEstandard: 2420, tipologia: 'Mèdic', mdc: 6, mdcDesc: 'Sistema Digestiu' } },
  { prefix: 'K80', grd: { codi: '198', descripcio: 'Colelitiasi/cistitis', pes: 1.3452, estadaMitjana: 3.0, costEstandard: 4305, tipologia: 'Quirúrgic', mdc: 6, mdcDesc: 'Sistema Digestiu' } },
  { prefix: 'K83', grd: { codi: '197', descripcio: 'Pancreatitis', pes: 1.5678, estadaMitjana: 5.5, costEstandard: 5017, tipologia: 'Mèdic', mdc: 6, mdcDesc: 'Sistema Digestiu' } },

  // ═══ SISTEMA MÚSCULO-ESQUELÈTIC (MDC 08) ═══
  { prefix: 'S72', grd: { codi: '210', descripcio: 'Fractures de fèmur/cadera', pes: 2.1234, estadaMitjana: 8.5, costEstandard: 6795, tipologia: 'Mèdic', mdc: 8, mdcDesc: 'Sistema Músculo-Esquelètic' } },
  { prefix: 'M17', grd: { codi: '230', descripcio: 'Artrosi de genoll', pes: 1.0123, estadaMitjana: 3.0, costEstandard: 3239, tipologia: 'Mèdic', mdc: 8, mdcDesc: 'Sistema Músculo-Esquelètic' } },
  { prefix: 'M16', grd: { codi: '229', descripcio: 'Artrosi de maluc', pes: 1.0567, estadaMitjana: 3.2, costEstandard: 3381, tipologia: 'Mèdic', mdc: 8, mdcDesc: 'Sistema Músculo-Esquelètic' } },
  { prefix: 'M54', grd: { codi: '235', descripcio: 'Dorsàlgies/lumbàlgies', pes: 0.6654, estadaMitjana: 2.8, costEstandard: 2129, tipologia: 'Mèdic', mdc: 8, mdcDesc: 'Sistema Músculo-Esquelètic' } },
  { prefix: 'L03', grd: { codi: '603', descripcio: 'Cel·lulitis', pes: 0.9876, estadaMitjana: 4.5, costEstandard: 3160, tipologia: 'Mèdic', mdc: 8, mdcDesc: 'Pell i Teixit Subcutani' } },

  // ═══ PELL (MDC 09) ═══
  { prefix: 'L02', grd: { codi: '601', descripcio: 'Abscés cutani', pes: 0.8123, estadaMitjana: 3.2, costEstandard: 2599, tipologia: 'Mèdic', mdc: 9, mdcDesc: 'Pell i Teixit Subcutani' } },
  { prefix: 'L89', grd: { codi: '592', descripcio: 'Úlcera per pressió', pes: 1.2345, estadaMitjana: 12.5, costEstandard: 3950, tipologia: 'Mèdic', mdc: 9, mdcDesc: 'Pell i Teixit Subcutani' } },

  // ═══ SISTEMA ENDOCRÍ (MDC 10) ═══
  { prefix: 'E11', grd: { codi: '294', descripcio: 'Diabetis tipus 2', pes: 0.9456, estadaMitjana: 4.0, costEstandard: 3026, tipologia: 'Mèdic', mdc: 10, mdcDesc: 'Sistema Endocrí' } },
  { prefix: 'E10', grd: { codi: '295', descripcio: 'Diabetis tipus 1', pes: 1.1245, estadaMitjana: 5.2, costEstandard: 3598, tipologia: 'Mèdic', mdc: 10, mdcDesc: 'Sistema Endocrí' } },
  { prefix: 'E14', grd: { codi: '300', descripcio: 'Diabetis no especificada', pes: 0.8765, estadaMitjana: 3.8, costEstandard: 2805, tipologia: 'Mèdic', mdc: 10, mdcDesc: 'Sistema Endocrí' } },

  // ═══ SISTEMA RENAL (MDC 11) ═══
  { prefix: 'N39', grd: { codi: '695', descripcio: 'Infecció urinària', pes: 0.8345, estadaMitjana: 3.0, costEstandard: 2670, tipologia: 'Mèdic', mdc: 11, mdcDesc: 'Sistema Renal i Urinari' } },
  { prefix: 'N17', grd: { codi: '698', descripcio: 'Insuficiència renal aguda', pes: 1.4567, estadaMitjana: 7.5, costEstandard: 4661, tipologia: 'Mèdic', mdc: 11, mdcDesc: 'Sistema Renal i Urinari' } },
  { prefix: 'N18', grd: { codi: '699', descripcio: 'Insuficiència renal crònica', pes: 1.2345, estadaMitjana: 4.8, costEstandard: 3950, tipologia: 'Mèdic', mdc: 11, mdcDesc: 'Sistema Renal i Urinari' } },
  { prefix: 'N20', grd: { codi: '313', descripcio: 'Litiasis renal/ureteral', pes: 0.9123, estadaMitjana: 2.2, costEstandard: 2919, tipologia: 'Mèdic', mdc: 11, mdcDesc: 'Sistema Renal i Urinari' } },

  // ═══ GINECOLOGIA (MDC 13) ═══
  { prefix: 'O82', grd: { codi: '373', descripcio: 'Cesària sense complicacions', pes: 0.9421, estadaMitjana: 3.5, costEstandard: 3015, tipologia: 'Quirúrgic', mdc: 13, mdcDesc: 'Embaràs i Part' } },
  { prefix: 'O80', grd: { codi: '374', descripcio: 'Part eutòcic', pes: 0.5783, estadaMitjana: 2.0, costEstandard: 1851, tipologia: 'Mèdic', mdc: 13, mdcDesc: 'Embaràs i Part' } },
  { prefix: 'O00', grd: { codi: '378', descripcio: 'Embaràs ectòpic', pes: 0.8745, estadaMitjana: 2.5, costEstandard: 2798, tipologia: 'Quirúrgic', mdc: 13, mdcDesc: 'Embaràs i Part' } },

  // ═══ NASCUTS (MDC 15) ═══
  // ⚠️ Fals Amic #1 (Protocol V2.1): Z38 no s'assigna com a DP al SNS espanyol
  //    (bressols ≠ llits; nounat sa sense CMBD; si emmalalteix, P05-P96; si sospita descartada, Z05.-).
  { prefix: 'Z38', grd: { codi: '795', descripcio: 'Nounat sa (NO vàlid com a DP al SNS)', pes: 0.2345, estadaMitjana: 2.1, costEstandard: 750, tipologia: 'Alt', mdc: 15, mdcDesc: 'Nounats' } },
  { prefix: 'P07', grd: { codi: '791', descripcio: 'Prematuritat', pes: 2.4567, estadaMitjana: 15.2, costEstandard: 7861, tipologia: 'Alt', mdc: 15, mdcDesc: 'Nounats' } },

  // ═══ ONCOLOGIA (MDC 17) ═══
  { prefix: 'C50', grd: { codi: '583', descripcio: 'Neoplàsia de mama (mèdica)', pes: 1.2345, estadaMitjana: 4.5, costEstandard: 3950, tipologia: 'Mèdic', mdc: 17, mdcDesc: 'Neoplàsies Hematològiques i Sòlides' } },
  { prefix: 'C61', grd: { codi: '585', descripcio: 'Neoplàsia de pròstata', pes: 1.3456, estadaMitjana: 3.8, costEstandard: 4306, tipologia: 'Mèdic', mdc: 17, mdcDesc: 'Neoplàsies i Tumors' } },
  { prefix: 'C18', grd: { codi: '172', descripcio: 'Neoplàsia de còlon', pes: 1.8765, estadaMitjana: 7.0, costEstandard: 6005, tipologia: 'Quirúrgic', mdc: 17, mdcDesc: 'Neoplàsies Digestives' } },
  { prefix: 'C16', grd: { codi: '174', descripcio: 'Neoplàsia gàstrica', pes: 1.6543, estadaMitjana: 8.5, costEstandard: 5294, tipologia: 'Quirúrgic', mdc: 17, mdcDesc: 'Neoplàsies Digestives' } },

  // ═══ SANG (MDC 16) ═══
  { prefix: 'D50', grd: { codi: '441', descripcio: 'Anèmia ferropènica', pes: 0.7654, estadaMitjana: 2.5, costEstandard: 2449, tipologia: 'Mèdic', mdc: 16, mdcDesc: 'Sang i Òrgans Hematopoètics' } },
  { prefix: 'D64', grd: { codi: '441', descripcio: 'Anèmia no especificada', pes: 0.7456, estadaMitjana: 2.3, costEstandard: 2386, tipologia: 'Mèdic', mdc: 16, mdcDesc: 'Sang i Òrgans Hematopoètics' } },
];

// Procediments quirúrgics que s'assignen al seu propi GRD
const PROC_GRD_MAP: Record<string, string> = {
  '0SRB0J9': '211',   // Pròtesi de maluc esq cementada
  '0SRB0JA': '211',   // Pròtesi de maluc esq no cementada
  '0SR90J9': '211',   // Pròtesi de maluc dr cementada
  '0SRC0J9': '230',   // Pròtesi de genoll dr cementada
  '0SRD0J9': '230',   // Pròtesi de genoll esq cementada
};

const PROC_GRD_OVERRIDE: Record<string, GRDInfo> = {
  '211': { codi: '211', descripcio: 'Procediments sobre maluc i fèmur (quirúrgic)', pes: 2.4567, estadaMitjana: 6.5, costEstandard: 7861, tipologia: 'Quirúrgic', mdc: 8, mdcDesc: 'Sistema Músculo-Esquelètic' },
  '230': { codi: '230', descripcio: 'Procediments sobre genoll (quirúrgic)', pes: 2.1234, estadaMitjana: 4.8, costEstandard: 6795, tipologia: 'Quirúrgic', mdc: 8, mdcDesc: 'Sistema Músculo-Esquelètic' },
};

export function assignGRD(diagnosticPrincipal: string, procedimentPrincipal?: string): GRDInfo {
  // Si hi ha procediment quirúrgic, pot sobreescriure el GRD
  if (procedimentPrincipal && PROC_GRD_MAP[procedimentPrincipal]) {
    const grdCodi = PROC_GRD_MAP[procedimentPrincipal];
    const override = PROC_GRD_OVERRIDE[grdCodi];
    if (override) return override;
  }

  // Buscar per prefix (el més llarg primer)
  const sorted = [...GRD_TABLE].sort((a, b) => b.prefix.length - a.prefix.length);
  for (const entry of sorted) {
    if (diagnosticPrincipal.startsWith(entry.prefix)) {
      return entry.grd;
    }
  }

  // GRD genèric per defecte
  return {
    codi: '999',
    descripcio: 'GRD no assignable (codi no classificat)',
    pes: 1.0000,
    estadaMitjana: 5.0,
    costEstandard: 3200,
    tipologia: 'Mèdic',
    mdc: 0,
    mdcDesc: 'No Classificat'
  };
}

export function calcularCost(grd: GRDInfo, estada: number): { costTotal: number; costDiari: number; sobrecost: number } {
  const costBase = grd.costEstandard;
  const costDiari = costBase / grd.estadaMitjana;
  const desviacio = estada - grd.estadaMitjana;
  const sobrecost = desviacio > 1 ? desviacio * costDiari * 0.5 : 0; // 50% cost marginal
  return {
    costTotal: Math.round(costBase + sobrecost),
    costDiari: Math.round(costDiari),
    sobrecost: Math.round(sobrecost)
  };
}

// Per l'algorisme de cerca inversa: donat un GRD, quins codis el contenen?
export function getGRDDescription(codiGRD: string): string {
  const entry = GRD_TABLE.find(g => g.grd.codi === codiGRD);
  if (entry) return entry.grd.descripcio;
  const override = PROC_GRD_OVERRIDE[codiGRD];
  if (override) return override.descripcio;
  return 'GRD desconegut';
}

// Llistat complet de GRDs únics (per al selector)
export function getAllGRDs(): GRDInfo[] {
  const seen = new Set<string>();
  const result: GRDInfo[] = [];
  for (const entry of GRD_TABLE) {
    if (!seen.has(entry.grd.codi)) {
      seen.add(entry.grd.codi);
      result.push(entry.grd);
    }
  }
  for (const [, override] of Object.entries(PROC_GRD_OVERRIDE)) {
    if (!seen.has(override.codi)) {
      seen.add(override.codi);
      result.push(override);
    }
  }
  return result.sort((a, b) => parseInt(a.codi) - parseInt(b.codi));
}