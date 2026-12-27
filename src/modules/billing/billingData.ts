// ═══ Dades de Gestió Administrativa Sanitària (MP1523) ═══
// Tarifes, règims d'assegurança, garanties d'espera, fluxos de derivació

// ─── 1. TARIFES CATSALUT PER GRD ───

export interface TarifaGRD {
  codiGRD: string;
  descripcio: string;
  tarifaBase: number;        // € per cas
  tarifaDiaria: number;      // € per dia d'estada extra
  estadaMitjana: number;     // Dies
  llindarOutlier: number;    // Dies a partir dels quals es paga extra
  factorOutlier: number;     // Multiplicador del cost diari per outlier
}

export const TARIFES_CATSALUT: TarifaGRD[] = [
  { codiGRD: '064', descripcio: 'Infart cerebral (ICTUS)', tarifaBase: 4879, tarifaDiaria: 320, estadaMitjana: 7.2, llindarOutlier: 15, factorOutlier: 0.65 },
  { codiGRD: '024', descripcio: 'Trastorns epilèptics', tarifaBase: 3140, tarifaDiaria: 280, estadaMitjana: 3.8, llindarOutlier: 8, factorOutlier: 0.55 },
  { codiGRD: '194', descripcio: 'Pneumònia simple', tarifaBase: 3757, tarifaDiaria: 310, estadaMitjana: 5.8, llindarOutlier: 12, factorOutlier: 0.60 },
  { codiGRD: '192', descripcio: 'MPOC', tarifaBase: 3978, tarifaDiaria: 315, estadaMitjana: 6.4, llindarOutlier: 14, factorOutlier: 0.60 },
  { codiGRD: '202', descripcio: 'Bronquitis/Asma', tarifaBase: 2840, tarifaDiaria: 265, estadaMitjana: 3.2, llindarOutlier: 8, factorOutlier: 0.50 },
  { codiGRD: '191', descripcio: 'Insuficiència respiratòria', tarifaBase: 5361, tarifaDiaria: 370, estadaMitjana: 8.5, llindarOutlier: 18, factorOutlier: 0.70 },
  { codiGRD: '172', descripcio: 'Neoplàsia respiratòria/digestiva', tarifaBase: 4666, tarifaDiaria: 340, estadaMitjana: 6.1, llindarOutlier: 15, factorOutlier: 0.65 },
  { codiGRD: '121', descripcio: 'Infart agut de miocardi', tarifaBase: 5703, tarifaDiaria: 390, estadaMitjana: 5.5, llindarOutlier: 12, factorOutlier: 0.70 },
  { codiGRD: '127', descripcio: 'Insuficiència cardíaca', tarifaBase: 4344, tarifaDiaria: 330, estadaMitjana: 6.1, llindarOutlier: 14, factorOutlier: 0.60 },
  { codiGRD: '139', descripcio: 'Arrítmies cardíaques', tarifaBase: 3527, tarifaDiaria: 290, estadaMitjana: 3.8, llindarOutlier: 10, factorOutlier: 0.55 },
  { codiGRD: '210', descripcio: 'Fractures de fèmur/cadera', tarifaBase: 6795, tarifaDiaria: 400, estadaMitjana: 8.5, llindarOutlier: 20, factorOutlier: 0.70 },
  { codiGRD: '211', descripcio: 'Pròtesi de maluc', tarifaBase: 7861, tarifaDiaria: 420, estadaMitjana: 6.5, llindarOutlier: 15, factorOutlier: 0.65 },
  { codiGRD: '230', descripcio: 'Pròtesi de genoll', tarifaBase: 6795, tarifaDiaria: 380, estadaMitjana: 4.8, llindarOutlier: 12, factorOutlier: 0.60 },
  { codiGRD: '168', descripcio: 'Apendicitis aguda', tarifaBase: 3883, tarifaDiaria: 300, estadaMitjana: 4.2, llindarOutlier: 10, factorOutlier: 0.55 },
  { codiGRD: '178', descripcio: 'Diverticulitis', tarifaBase: 3800, tarifaDiaria: 310, estadaMitjana: 4.8, llindarOutlier: 12, factorOutlier: 0.58 },
  { codiGRD: '254', descripcio: 'Gastroenteritis', tarifaBase: 2420, tarifaDiaria: 250, estadaMitjana: 2.5, llindarOutlier: 7, factorOutlier: 0.45 },
  { codiGRD: '603', descripcio: 'Cel·lulitis', tarifaBase: 3160, tarifaDiaria: 275, estadaMitjana: 4.5, llindarOutlier: 10, factorOutlier: 0.50 },
  { codiGRD: '695', descripcio: 'Infecció urinària', tarifaBase: 2670, tarifaDiaria: 255, estadaMitjana: 3.0, llindarOutlier: 8, factorOutlier: 0.48 },
  { codiGRD: '698', descripcio: 'Insuficiència renal aguda', tarifaBase: 4661, tarifaDiaria: 350, estadaMitjana: 7.5, llindarOutlier: 16, factorOutlier: 0.65 },
  { codiGRD: '294', descripcio: 'Diabetis tipus 2', tarifaBase: 3026, tarifaDiaria: 270, estadaMitjana: 4.0, llindarOutlier: 10, factorOutlier: 0.50 },
  { codiGRD: '295', descripcio: 'Diabetis tipus 1', tarifaBase: 3598, tarifaDiaria: 300, estadaMitjana: 5.2, llindarOutlier: 12, factorOutlier: 0.55 },
  { codiGRD: '373', descripcio: 'Cesària sense complicacions', tarifaBase: 3015, tarifaDiaria: 270, estadaMitjana: 3.5, llindarOutlier: 8, factorOutlier: 0.50 },
  { codiGRD: '374', descripcio: 'Part eutòcic', tarifaBase: 1851, tarifaDiaria: 230, estadaMitjana: 2.0, llindarOutlier: 5, factorOutlier: 0.40 },
  { codiGRD: '795', descripcio: 'Nounat sa', tarifaBase: 750, tarifaDiaria: 180, estadaMitjana: 2.1, llindarOutlier: 5, factorOutlier: 0.35 },
  { codiGRD: '999', descripcio: 'GRD no assignable', tarifaBase: 3200, tarifaDiaria: 260, estadaMitjana: 5.0, llindarOutlier: 12, factorOutlier: 0.50 },
];

// ─── 2. RÈGIMS D'ASSEGURANÇA ───

export type RègimAssegurança = 'CatSalut' | 'MUFACE' | 'ISFAS' | 'MUGEJU' | 'Privada' | 'Altres';

export interface RègimInfo {
  codi: RègimAssegurança;
  nom: string;
  descripcio: string;
  cobertura: string;
  copagament: number; // % copagament per l'usuari (0-100)
  facturacioDirecta: boolean;
  requerimentPreautoritzacio: boolean;
  tempsMaximPagament: number; // dies
}

export const REGIMS_ASSEGURANÇA: RègimInfo[] = [
  { codi: 'CatSalut', nom: 'CatSalut (Servei Català de la Salut)', descripcio: 'Sistema públic de salut de Catalunya. Cobertura universal per a residents.', cobertura: '100% despeses hospitalàries', copagament: 0, facturacioDirecta: true, requerimentPreautoritzacio: false, tempsMaximPagament: 60 },
  { codi: 'MUFACE', nom: 'MUFACE (Funcionaris de l\'Estat)', descripcio: 'Règim especial per a funcionaris de l\'Administració General de l\'Estat.', cobertura: '80% despeses hospitalàries (pacient: 30% farmàcia)', copagament: 0, facturacioDirecta: false, requerimentPreautoritzacio: true, tempsMaximPagament: 90 },
  { codi: 'ISFAS', nom: 'ISFAS (Forces Armades)', descripcio: 'Institut Social de les Forces Armades. Cobertura sanitària per a militars i famílies.', cobertura: '100% despeses hospitalàries', copagament: 0, facturacioDirecta: false, requerimentPreautoritzacio: true, tempsMaximPagament: 90 },
  { codi: 'MUGEJU', nom: 'MUGEJU (Mutualitat Judicial)', descripcio: 'Mutualitat General Judicial. Per a jutges, fiscals i personal de l\'Administració de Justícia.', cobertura: '80% despeses hospitalàries', copagament: 0, facturacioDirecta: false, requerimentPreautoritzacio: true, tempsMaximPagament: 90 },
  { codi: 'Privada', nom: 'Assegurança Mèdica Privada', descripcio: 'Companyies privades: Adeslas, Sanitas, DKV, AXA, etc. Cobertura segons pòlissa.', cobertura: 'Variable segons pòlissa (60-100%)', copagament: 20, facturacioDirecta: false, requerimentPreautoritzacio: true, tempsMaximPagament: 30 },
  { codi: 'Altres', nom: 'Altres règims (Treball, Trànsit, etc.)', descripcio: 'Assegurances d\'accidents de treball (MUTUAS), trànsit, responsabilitat civil.', cobertura: '100% segons responsabilitat', copagament: 0, facturacioDirecta: false, requerimentPreautoritzacio: false, tempsMaximPagament: 45 },
];

// ─── 3. TARIFES PER RÈGIM ───

export interface TarifaPerRègim {
  règim: RègimAssegurança;
  factorMultiplicador: number; // Respecte a la tarifa base CatSalut
  descompteEstada: number;     // % descompte per estada per sota de la mitjana
  penalitzacioReingres: number; // % penalització per reingrés <30 dies
}

export const TARIFES_PER_REGIM: TarifaPerRègim[] = [
  { règim: 'CatSalut', factorMultiplicador: 1.00, descompteEstada: 0, penalitzacioReingres: 50 },
  { règim: 'MUFACE', factorMultiplicador: 0.85, descompteEstada: 5, penalitzacioReingres: 30 },
  { règim: 'ISFAS', factorMultiplicador: 0.90, descompteEstada: 3, penalitzacioReingres: 30 },
  { règim: 'MUGEJU', factorMultiplicador: 0.88, descompteEstada: 4, penalitzacioReingres: 30 },
  { règim: 'Privada', factorMultiplicador: 1.15, descompteEstada: 10, penalitzacioReingres: 0 },
  { règim: 'Altres', factorMultiplicador: 1.20, descompteEstada: 0, penalitzacioReingres: 20 },
];

// ─── 4. GARANTIES DE LLISTA D'ESPERA ───

export type PrioritatGarantia = 'urgent' | 'preferent' | 'ordinaria';

export interface GarantiaEspera {
  codi: string;
  patologia: string;
  descripcio: string;
  tempsMaxim: number;       // Dies màxims garantits
  prioritat: PrioritatGarantia;
  decret: string;           // Referència normativa
  excepcions: string;
}

// Marc de referència (Catalunya): el Decret 354/2002 regula les garanties d'espera
// i l'Ordre SLT/102/2015 els terminis de garantia. El Reial Decret 605/2003 regula
// l'homogeneïtat de la informació sobre llistes d'espera al SNS: NO fixa el termini
// de garantia català, per això no s'usa com a referencia de termini.
export const GARANTIES_ESPERA: GarantiaEspera[] = [
  { codi: 'G-ONC-01', patologia: 'Cirurgia oncològica', descripcio: 'Neoplàsia maligna que requereix intervenció quirúrgica (càncer de mama, còlon, pròstata...)', tempsMaxim: 45, prioritat: 'urgent', decret: 'Decret 354/2002', excepcions: 'Casos pal·liatius, tumors molt avançats' },
  { codi: 'G-CAR-01', patologia: 'Cirurgia cardíaca', descripcio: 'Bypass coronari, reemplaçament valvular, reparació cardíaca', tempsMaxim: 90, prioritat: 'urgent', decret: 'Decret 354/2002', excepcions: 'Cirurgia d\'urgències vital (0 dies)' },
  { codi: 'G-TRA-01', patologia: 'Pròtesi de maluc', descripcio: 'Artroplàstia total de maluc per artrosi o fractura', tempsMaxim: 180, prioritat: 'ordinaria', decret: 'Decret 354/2002', excepcions: 'Fractura aguda: ingrés urgent' },
  { codi: 'G-TRA-02', patologia: 'Pròtesi de genoll', descripcio: 'Artroplàstia total de genoll per artrosi', tempsMaxim: 180, prioritat: 'ordinaria', decret: 'Ordre SLT/102/2015', excepcions: 'Si hi ha deformitat greu o immobilitat: preferent (60 dies)' },
  { codi: 'G-OFT-01', patologia: 'Cirurgia de cataractes', descripcio: 'Extracció de cataracta + implant de LIO', tempsMaxim: 180, prioritat: 'ordinaria', decret: 'Ordre SLT/102/2015', excepcions: 'Ceguesa imminent: preferent (30 dies)' },
  { codi: 'G-CIR-01', patologia: 'Cirurgia general no oncològica', descripcio: 'Colecistectomia, hernia inguinal, hemorroides', tempsMaxim: 180, prioritat: 'ordinaria', decret: 'Decret 354/2002', excepcions: 'Complicació aguda: urgències' },
  { codi: 'G-NRL-01', patologia: 'Cirurgia de columna', descripcio: 'Fusió lumbar, descompressió cervical, laminectomia', tempsMaxim: 180, prioritat: 'ordinaria', decret: 'Ordre SLT/102/2015', excepcions: 'Dèficit neurològic progressiu: urgent (30 dies)' },
  { codi: 'G-DER-01', patologia: 'Cirurgia dermatològica no oncològica', descripcio: 'Extracció de lunars, quists, lipomes', tempsMaxim: 365, prioritat: 'ordinaria', decret: 'Ordre SLT/102/2015', excepcions: 'Cap' },
  { codi: 'G-PED-01', patologia: 'Cirurgia pediàtrica programada', descripcio: 'Hèrnia inguinal infantil, fimosi, criptorquídia', tempsMaxim: 120, prioritat: 'ordinaria', decret: 'Ordre SLT/102/2015', excepcions: 'Menors de 6 mesos: control preferent' },
  { codi: 'G-GIN-01', patologia: 'Cirurgia ginecològica programada', descripcio: 'Histerectomia, miomectomia, prolapse', tempsMaxim: 180, prioritat: 'ordinaria', decret: 'Decret 354/2002', excepcions: 'Hemorràgia aguda: urgències' },
];

// ─── 5. WORKFLOW DE DERIVACIONS (PROA / CSMA / SEM) ───

export type TipusDerivacio = 'PROA' | 'CSMA' | 'SEM' | 'ALTA_HOSPITAL' | 'CONSULTA_EXTERNA';

export interface PasDerivacio {
  id: number;
  nom: string;
  descripcio: string;
  responsable: string;
  documentRequired: string;
  tempsEstimat: string;
}

export const FLUXOS_DERIVACIO: Record<TipusDerivacio, { nom: string; descripcio: string; passos: PasDerivacio[] }> = {
  PROA: {
    nom: 'Programa d\'Orientació i Acompanyament',
    descripcio: 'Derivació hospitalària al PROA per a pacients amb necessitats socials o de continuïtat assistencial post-alta.',
    passos: [
      { id: 1, nom: 'Sol·licitud de derivació', descripcio: 'El treballador social o metge responsable emplena el formulari de derivació PROA', responsable: 'Metge/TS', documentRequired: 'Informe clínic d\'alta + derivació PROA signat', tempsEstimat: '1 dia' },
      { id: 2, nom: 'Valoració PROA', descripcio: 'L\'equip PROA avalua el cas i determina el nivell d\'intervenció (seguiment telefònic, visita domiciliària, recurs residencial)', responsable: 'Equip PROA', documentRequired: 'Valoració social + informe d\'infermeria', tempsEstimat: '3-5 dies' },
      { id: 3, nom: 'Assignació de recurs', descripcio: 'S\'assigna el recurs adequat: servei d\'atenció domiciliària (SAD), centre de dia, plaça residencial temporal', responsable: 'Treballador social PROA', documentRequired: 'Informe de proposta de recurs', tempsEstimat: '10-15 dies' },
      { id: 4, nom: 'Seguiment i tancament', descripcio: 'L\'equip PROA fa seguiment durant 1-3 mesos i emet informe de tancament', responsable: 'Equip PROA', documentRequired: 'Informe de seguiment mensual + informe de tancament', tempsEstimat: '30-90 dies' },
    ]
  },
  CSMA: {
    nom: 'Centre de Salut Mental d\'Adults',
    descripcio: 'Derivació de pacients amb trastorn mental des de l\'hospital al CSMA de referència per a seguiment ambulatori.',
    passos: [
      { id: 1, nom: 'Sol·licitud d\'interconsulta', descripcio: 'El psiquiatra de l\'hospital emplena el formulari d\'interconsulta amb diagnòstic i pla terapèutic proposat', responsable: 'Psiquiatra', documentRequired: 'Informe d\'alta psiquiàtric + formulari IC CSMA', tempsEstimat: '1 dia' },
      { id: 2, nom: 'Valoració CSMA', descripcio: 'El CSMA de referència avalua la sol·licitud i assigna prioritat (urgent: 72h, preferent: 15 dies, ordinària: 30 dies)', responsable: 'Psiquiatra CSMA', documentRequired: 'Història clínica completa + informes previs', tempsEstimat: '3-30 dies' },
      { id: 3, nom: 'Primera visita', descripcio: 'Cita programada per a valoració inicial al CSMA. Inclou: anamnesi, pla terapèutic, programació de visites de seguiment', responsable: 'Psiquiatra/Psicòleg CSMA', documentRequired: 'Història clínica CSMA', tempsEstimat: '1 dia' },
      { id: 4, nom: 'Seguiment ambulatori', descripcio: 'Visites periòdiques al CSMA segons pla terapèutic. Es coordina amb l\'hospital si cal reingrés', responsable: 'Equip CSMA', documentRequired: 'Informes de seguiment trimestrals', tempsEstimat: '3-12 mesos' },
    ]
  },
  SEM: {
    nom: 'Sistema d\'Emergències Mèdiques',
    descripcio: 'Derivació de pacients a través del SEM per a trasllat hospitalari, interhospitalari o alta concertada.',
    passos: [
      { id: 1, nom: 'Activació SEM', descripcio: 'El metge o infermera activa el SEM indicant: tipus de trasllat (urgent, programat, interhospitalari), motiu i recursos necessaris', responsable: 'Metge/Infermera', documentRequired: 'Full d\'activació SEM + informe clínic', tempsEstimat: '15 minuts' },
      { id: 2, nom: 'Valoració central SEM', descripcio: 'La central SEM valora el recurs adequat: ambulància de suport vital bàsic (SVB), avançat (SVA), medicalitzada o helicòpter', responsable: 'Central SEM', documentRequired: 'Registre d\'activació SEM', tempsEstimat: '5-10 minuts' },
      { id: 3, nom: 'Assignació de recurs', descripcio: 'S\'assigna el vehicle segons disponibilitat i nivell d\'urgència. Temps de resposta: urgent 15 min, programat 30-60 min', responsable: 'Central SEM', documentRequired: 'Full d\'assignació + ruta GPS', tempsEstimat: '15-60 minuts' },
      { id: 4, nom: 'Trasllat i recepció', descripcio: 'El personal SEM realitza el trasllat amb monitorització. A l\'arribada, es fa lliurament del pacient a l\'equip receptor amb informe verbal i documentació', responsable: 'Personal SEM + Centre receptor', documentRequired: 'Full de trasllat SEM + informe verbal + signatura de recepció', tempsEstimat: 'Variable (segons distància)' },
      { id: 5, nom: 'Facturació SEM', descripcio: 'Es genera la factura del trasllat segons tipus de recurs, distància i règim d\'assegurança del pacient', responsable: 'Administratiu facturació', documentRequired: 'Full de servei SEM + dades del pacient + règim', tempsEstimat: '5 dies' },
    ]
  },
  ALTA_HOSPITAL: {
    nom: 'Alta Hospitalària amb derivació',
    descripcio: 'Procés d\'alta del pacient amb derivació a un altre nivell assistencial: CAP, centre sociosanitari, hospital de dia.',
    passos: [
      { id: 1, nom: 'Preparació de l\'alta', descripcio: 'El metge responsable decideix l\'alta i prepara l\'informe d\'alta amb pla de continuïtat assistencial', responsable: 'Metge responsable', documentRequired: 'Informe d\'alta hospitalària', tempsEstimat: '1-2 dies' },
      { id: 2, nom: 'Coordinació amb destí', descripcio: 'Es contacta amb el recurs de destí (CAP, sociosanitari, etc.) per assegurar la continuïtat assistencial', responsable: 'Treballador social/Infermera gestora de casos', documentRequired: 'Informe de continuïtat + full de derivació', tempsEstimat: '1-5 dies' },
      { id: 3, nom: 'Alta + trasllat', descripcio: 'Es dona l\'alta administrativa al pacient i es programa el trasllat si és necessari (ambulància, vehicle propi)', responsable: 'Administratiu + Infermera', documentRequired: 'Full d\'alta administrativa + informe + receptes', tempsEstimat: '1 dia' },
      { id: 4, nom: 'Tancament episodi', descripcio: 'Es tanca l\'episodi al SIS (Sistema d\'Informació Sanitària) i es factura segons el règim del pacient', responsable: 'Administratiu de facturació', documentRequired: 'CMBD tancat + factura generada', tempsEstimat: '5 dies' },
    ]
  },
  CONSULTA_EXTERNA: {
    nom: 'Derivació a Consulta Externa Especialitzada',
    descripcio: 'Derivació del pacient des d\'atenció primària o urgències a una consulta externa hospitalària.',
    passos: [
      { id: 1, nom: 'Sol·licitud de consulta', descripcio: 'El metge d\'atenció primària o d\'urgències emplena el full de derivació a consulta externa', responsable: 'Metge sol·licitant', documentRequired: 'Full de derivació (PIMEC) + informe clínic', tempsEstimat: '1 dia' },
      { id: 2, nom: 'Triatge i assignació', descripcio: 'La unitat de consultes externes valora la prioritat i assigna cita segons protocol de garanties', responsable: 'Administratiu/Infermera de triatge', documentRequired: 'Full de derivació PIMEC', tempsEstimat: '1-5 dies' },
      { id: 3, nom: 'Visita mèdica', descripcio: 'Es realitza la visita al servei especialista. Es pot generar una nova derivació o pla de proves complementàries', responsable: 'Metge especialista', documentRequired: 'Informe de visita + petició de proves si escau', tempsEstimat: '1 dia' },
      { id: 4, nom: 'Alta o seguiment', descripcio: 'El pacient pot ser: donat d\'alta (torn al CAP), programat per a seguiment a consulta, o programat per a ingrés quirúrgic', responsable: 'Metge especialista', documentRequired: 'Informe de conclusió + pla de seguiment', tempsEstimat: '1 dia' },
    ]
  }
};

// ─── 6. FUNCIONS DE CÀLCUL ───

export interface FacturaResultat {
  tarifaBase: number;
  factorRègim: number;
  estada: number;
  estadaMitjana: number;
  diesExtres: number;
  costExtra: number;
  penalitzacio: number;
  descompte: number;
  total: number;
  copagamentPacient: number;
  importFinal: number;
}

export function calcularFactura(
  codiGRD: string,
  règim: RègimAssegurança,
  estada: number,
  reingresMenor30: boolean = false
): FacturaResultat {
  const tarifa = TARIFES_CATSALUT.find(t => t.codiGRD === codiGRD);
  const tarifaBase = tarifa?.tarifaBase ?? 3200;
  const estadaMitjana = tarifa?.estadaMitjana ?? 5;
  const tarifaDiaria = tarifa?.tarifaDiaria ?? 260;
  const factorOutlier = tarifa?.factorOutlier ?? 0.50;

  const regimInfo = TARIFES_PER_REGIM.find(t => t.règim === règim) ?? TARIFES_PER_REGIM[0];
  const règimInfo = REGIMS_ASSEGURANÇA.find(r => r.codi === règim) ?? REGIMS_ASSEGURANÇA[0];

  const tarifaAjustada = Math.round(tarifaBase * regimInfo.factorMultiplicador);
  const diesExtres = Math.max(0, estada - estadaMitjana);
  const costExtra = diesExtres > 0
    ? Math.round(Math.min(diesExtres, 30) * tarifaDiaria * factorOutlier)
    : 0;

  // Penalització per reingrés
  const penalitzacio = reingresMenor30
    ? Math.round(tarifaBase * (regimInfo.penalitzacioReingres / 100))
    : 0;

  // Descompte per estada menor a la mitjana
  const descompte = estada < estadaMitjana
    ? Math.round(tarifaAjustada * (regimInfo.descompteEstada / 100))
    : 0;

  const subtotal = tarifaAjustada + costExtra - penalitzacio - descompte;
  const copagamentPacient = règimInfo.copagament > 0
    ? Math.round(subtotal * (règimInfo.copagament / 100))
    : 0;
  const importFinal = subtotal - copagamentPacient;

  return {
    tarifaBase: tarifaAjustada,
    factorRègim: regimInfo.factorMultiplicador,
    estada,
    estadaMitjana,
    diesExtres,
    costExtra,
    penalitzacio,
    descompte,
    total: subtotal,
    copagamentPacient,
    importFinal,
  };
}

export function calcularTempsEspera(
  dataDerivacio: string,
  codiGarantia: string
): { diesEspera: number; diesRestants: number; dinsGarantia: boolean; percentatge: number } {
  const garantia = GARANTIES_ESPERA.find(g => g.codi === codiGarantia);
  if (!garantia) return { diesEspera: 0, diesRestants: 0, dinsGarantia: false, percentatge: 0 };

  const data = new Date(dataDerivacio);
  const avui = new Date();
  const diesEspera = Math.floor((avui.getTime() - data.getTime()) / 86400000);
  const diesRestants = garantia.tempsMaxim - diesEspera;
  const dinsGarantia = diesEspera <= garantia.tempsMaxim;
  const percentatge = Math.min(100, Math.round((diesEspera / garantia.tempsMaxim) * 100));

  return { diesEspera, diesRestants, dinsGarantia, percentatge };
}

// ─── 7. MOCK DATA PER AL SIMULADOR ───

export interface FacturaSimulada {
  id: string;
  nhc: string;
  nom: string;
  grd: string;
  descGrd: string;
  règim: RègimAssegurança;
  dataIngres: string;
  dataAlta: string;
  estada: number;
  importTotal: number;
  estat: 'pendent' | 'enviada' | 'cobrada' | 'rebutjada' | 'reclamada';
}

export const FACTURES_SIMULADES: FacturaSimulada[] = [
  { id: 'FAC-001', nhc: 'H2026-10001', nom: 'Jordi Vila', grd: '064', descGrd: 'ICTUS', règim: 'CatSalut', dataIngres: '2026-05-10', dataAlta: '2026-05-17', estada: 7, importTotal: 5348, estat: 'cobrada' },
  { id: 'FAC-002', nhc: 'H2026-10005', nom: 'Montserrat Puig', grd: '194', descGrd: 'Pneumònia', règim: 'MUFACE', dataIngres: '2026-05-12', dataAlta: '2026-05-18', estada: 6, importTotal: 3291, estat: 'enviada' },
  { id: 'FAC-003', nhc: 'H2026-10012', nom: 'Marc Martí', grd: '210', descGrd: 'Fractura fèmur', règim: 'Privada', dataIngres: '2026-05-01', dataAlta: '2026-05-10', estada: 9, importTotal: 8538, estat: 'pendent' },
  { id: 'FAC-004', nhc: 'H2026-10020', nom: 'Maria Ferrer', grd: '373', descGrd: 'Cesària', règim: 'CatSalut', dataIngres: '2026-05-20', dataAlta: '2026-05-24', estada: 4, importTotal: 3178, estat: 'cobrada' },
  { id: 'FAC-005', nhc: 'H2026-10033', nom: 'Joan Soler', grd: '121', descGrd: 'IAM', règim: 'ISFAS', dataIngres: '2026-05-05', dataAlta: '2026-05-12', estada: 7, importTotal: 5783, estat: 'rebutjada' },
  { id: 'FAC-006', nhc: 'H2026-10045', nom: 'Anna Pagès', grd: '230', descGrd: 'Pròtesi genoll', règim: 'CatSalut', dataIngres: '2026-04-20', dataAlta: '2026-04-26', estada: 6, importTotal: 7290, estat: 'cobrada' },
  { id: 'FAC-007', nhc: 'H2026-10052', nom: 'Pau Vidal', grd: '168', descGrd: 'Apendicitis', règim: 'Privada', dataIngres: '2026-05-14', dataAlta: '2026-05-17', estada: 3, importTotal: 3742, estat: 'reclamada' },
  { id: 'FAC-008', nhc: 'H2026-10067', nom: 'Eulàlia Serra', grd: '127', descGrd: 'Insuf. cardíaca', règim: 'CatSalut', dataIngres: '2026-04-28', dataAlta: '2026-05-06', estada: 8, importTotal: 4983, estat: 'enviada' },
  { id: 'FAC-009', nhc: 'H2026-10078', nom: 'Francesc Gili', grd: '698', descGrd: 'IRA', règim: 'MUFACE', dataIngres: '2026-05-08', dataAlta: '2026-05-15', estada: 7, importTotal: 4191, estat: 'pendent' },
  { id: 'FAC-010', nhc: 'H2026-10089', nom: 'Núria Mas', grd: '192', descGrd: 'MPOC', règim: 'CatSalut', dataIngres: '2026-05-02', dataAlta: '2026-05-10', estada: 8, importTotal: 4640, estat: 'rebutjada' },
];

export interface DerivacioSimulada {
  id: string;
  nhc: string;
  nom: string;
  tipus: TipusDerivacio;
  estat: 'pendent' | 'en_avaluacio' | 'autoritzada' | 'completada' | 'rebutjada';
  dataSol: string;
  prioritat: 'urgent' | 'preferent' | 'ordinaria';
  origen: string;
  desti: string;
}

export const DERIVACIONS_SIMULADES: DerivacioSimulada[] = [
  { id: 'DER-001', nhc: 'H2026-10001', nom: 'Jordi Vila', tipus: 'PROA', estat: 'en_avaluacio', dataSol: '2026-05-17', prioritat: 'preferent', origen: 'H. Blanxart - Traumatologia', desti: 'PROA Dreta de l\'Eixample' },
  { id: 'DER-002', nhc: 'H2026-10005', nom: 'Montserrat Puig', tipus: 'CSMA', estat: 'pendent', dataSol: '2026-05-18', prioritat: 'urgent', origen: 'H. Blanxart - Psiquiatria', desti: 'CSMA Sant Martí' },
  { id: 'DER-003', nhc: 'H2026-10033', nom: 'Joan Soler', tipus: 'SEM', estat: 'autoritzada', dataSol: '2026-05-12', prioritat: 'urgent', origen: 'H. Blanxart - UCI', desti: 'Hospital Clínic - Unitat Coronària' },
  { id: 'DER-004', nhc: 'H2026-10067', nom: 'Eulàlia Serra', tipus: 'ALTA_HOSPITAL', estat: 'completada', dataSol: '2026-05-06', prioritat: 'ordinaria', origen: 'H. Blanxart - Cardiologia', desti: 'CAP Casc Antic' },
  { id: 'DER-005', nhc: 'H2026-10089', nom: 'Núria Mas', tipus: 'CONSULTA_EXTERNA', estat: 'pendent', dataSol: '2026-05-10', prioritat: 'ordinaria', origen: 'CAP Sant Andreu', desti: 'H. Blanxart - Pneumologia' },
  { id: 'DER-006', nhc: 'H2026-10020', nom: 'Maria Ferrer', tipus: 'ALTA_HOSPITAL', estat: 'completada', dataSol: '2026-05-24', prioritat: 'ordinaria', origen: 'H. Blanxart - Ginecologia', desti: 'CAP Clot' },
];
