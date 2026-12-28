import type { CMBDRecord } from '../../shared/db/schema';

export interface CasCMBD2026 {
  dades: CMBDRecord;
  esCorrecte: boolean;
  errorsIntencionats?: string[];
  descripcioCas: string;
  repte: 'validacio_CMBD' | 'deteccio_errors' | 'completar_camps';
}

export const CMBD_CASES_2026: CasCMBD2026[] = [
  // ─── CASOS CORRECTES (5) ───

  // CAS 1: Quirúrgic - Pròtesi de maluc ✅
  {
    dades: {
      id: 'CMBD-2026-001',
      nhc: 'H2026-10234',
      centreCodi: 'HBLX',
      dataIngres: '2026-04-15T08:30:00',
      dataAlta: '2026-04-22T11:00:00',
      tipusAlta: 'trasllat',
      diagnosticPrincipal: 'S72.002A',
      diagnosticsSecundaris: ['I10', 'E11.9'],
      procedimentPrincipal: '0SRB0J9',
      procedimentsSecundaris: ['30233N1'],
      sexe: 'M',
      edatIngres: 72,
      cpResidencia: '08012',
      pesGRD: 3.45,
      grupGRD: 'I09A',
      codiProcedencia: 'URGENCIES',
      tipusAltaDetallat: 'TRASLLAT_SOCIOSANITARI',
      grauDependencia: 'G1',
      codiZBS: 'ZBS-042',
      codiABS: 'ABS-0842',
      situacioEspecial: 'CAP'
    },
    esCorrecte: true,
    descripcioCas: "Pacient de 72 anys que ingressa per urgències després d'una caiguda accidental a domicili. Les proves d'imatge confirmen fractura subcapital del coll del fèmur esquerre. Se li realitza una artroplàstia total de maluc esquerre sense complicacions. Durant l'hospitalització es controla la seva hipertensió arterial i diabetis tipus 2 prèviament diagnosticades. Al setè dia, donada la seva dependència moderada per a les activitats bàsiques de la vida diària, es decideix trasllat a centre sociosanitari per a rehabilitació intensiva.",
    repte: 'validacio_CMBD'
  },

  // CAS 2: Mèdic - IAM ✅
  {
    dades: {
      id: 'CMBD-2026-002',
      nhc: 'H2026-20456',
      centreCodi: 'HBLX',
      dataIngres: '2026-05-03T22:15:00',
      dataAlta: '2026-05-08T10:30:00',
      tipusAlta: 'domicili',
      diagnosticPrincipal: 'I21.9',
      diagnosticsSecundaris: ['I10', 'E78.00'],
      procedimentPrincipal: '02703Z6',
      procedimentsSecundaris: [],
      sexe: 'M',
      edatIngres: 58,
      cpResidencia: '08028',
      pesGRD: 4.12,
      grupGRD: 'F06A',
      codiProcedencia: 'URGENCIES',
      tipusAltaDetallat: 'DOMICILI',
      grauDependencia: 'G0',
      codiZBS: 'ZBS-018',
      codiABS: 'ABS-0318',
      situacioEspecial: 'CAP'
    },
    esCorrecte: true,
    descripcioCas: "Pacient de 58 anys que acudeix a urgències a les 22h amb dolor toràcic opressiu irradiat a braç esquerre de 45 minuts d'evolució. L'ECG mostra elevació del segment ST a les derivacions inferiors. Es diagnostica IAMCEST inferior i es realitza angioplàstia primària amb implantació de stent farmacològic a l'artèria coronària dreta. Evolució favorable sense complicacions. Alta domiciliària amb tractament antiagregant, estatina i IECA.",
    repte: 'validacio_CMBD'
  },

  // CAS 3: Oncològic - Càncer de pulmó ✅
  {
    dades: {
      id: 'CMBD-2026-003',
      nhc: 'H2026-30678',
      centreCodi: 'HBLX',
      dataIngres: '2026-04-20T09:00:00',
      dataAlta: '2026-04-21T14:00:00',
      tipusAlta: 'domicili',
      diagnosticPrincipal: 'C34.90',
      diagnosticsSecundaris: ['Z51.11', 'D63.8'],
      procedimentPrincipal: '3E0433Z',
      procedimentsSecundaris: [],
      sexe: 'F',
      edatIngres: 65,
      cpResidencia: '08035',
      pesGRD: 1.85,
      grupGRD: 'Y06A',
      codiProcedencia: 'CONSULTA_EXTERNA',
      tipusAltaDetallat: 'DOMICILI',
      grauDependencia: 'G1',
      codiZBS: 'ZBS-055',
      codiABS: 'ABS-1155',
      situacioEspecial: 'CAP'
    },
    esCorrecte: true,
    descripcioCas: "Pacient de 65 anys diagnosticada de neoplàsia maligna de pulmó no microcel·lular en estadi IIIA. Ingresa a hospital de dia oncològic per rebre el tercer cicle de quimioteràpia adjuvant amb esquema cisplatí-vinorelbina. Durant l'administració presenta nàusees controlades amb antiemètics. Alta domiciliària el mateix dia amb pautes per al maneig d'efectes secundaris i proper cicle programat en 21 dies.",
    repte: 'validacio_CMBD'
  },

  // CAS 4: Crònic complex - ICC + Diabetis ✅
  {
    dades: {
      id: 'CMBD-2026-004',
      nhc: 'H2026-40891',
      centreCodi: 'HBLX',
      dataIngres: '2026-05-10T16:45:00',
      dataAlta: '2026-05-17T11:30:00',
      tipusAlta: 'domicili',
      diagnosticPrincipal: 'I50.21',
      diagnosticsSecundaris: ['E11.9', 'I10', 'N18.30'],
      procedimentPrincipal: undefined,
      procedimentsSecundaris: ['30233N1'],
      sexe: 'F',
      edatIngres: 80,
      cpResidencia: '08014',
      pesGRD: 1.65,
      grupGRD: 'F14B',
      codiProcedencia: 'URGENCIES',
      tipusAltaDetallat: 'DOMICILI',
      grauDependencia: 'G2',
      codiZBS: 'ZBS-031',
      codiABS: 'ABS-0731',
      situacioEspecial: 'CAP'
    },
    esCorrecte: true,
    descripcioCas: "Pacient de 80 anys amb antecedents d'insuficiència cardíaca fracció d'ejecció reduïda, diabetis tipus 2, hipertensió i malaltia renal crònica etapa 3. Ingresa per descompensació cardíaca amb dispnea de repòs, ortopnea i edemes bilaterals. Ecocardiograma confirma FEVI 30%. Tractament amb diürètics IV, optimització de tractament cardíac i control glucèmic amb insulina.",
    repte: 'validacio_CMBD'
  },

  // CAS 5: Violència masclista ✅
  {
    dades: {
      id: 'CMBD-2026-005',
      nhc: 'H2026-50123',
      centreCodi: 'HBLX',
      dataIngres: '2026-05-18T03:20:00',
      dataAlta: '2026-05-20T12:00:00',
      tipusAlta: 'trasllat',
      diagnosticPrincipal: 'T74.11XA',
      diagnosticsSecundaris: ['S06.0X0A', 'F43.0'],
      procedimentPrincipal: undefined,
      procedimentsSecundaris: [],
      sexe: 'F',
      edatIngres: 32,
      cpResidencia: '08003',
      pesGRD: 1.22,
      grupGRD: 'V13A',
      codiProcedencia: 'URGENCIES',
      tipusAltaDetallat: 'TRASLLAT_HOSPITAL',
      grauDependencia: 'G0',
      codiZBS: 'ZBS-012',
      codiABS: 'ABS-0212',
      situacioEspecial: 'VIOLENCIA_MASCLISTA'
    },
    esCorrecte: true,
    descripcioCas: "Pacient de 32 anys que ingressa a urgències a les 3h amb policontusions després d'agressió física per part de la seva parella. TAC cranial normal. S'activa protocol de violència masclista amb treballadora social i psicòloga. Trasllat a hospital comarcal de referència per a seguiment psicosocial.",
    repte: 'validacio_CMBD'
  },

  // ─── CASOS AMB ERRORS (5) ───

  // CAS 6: DP incorrecte ❌
  {
    dades: {
      id: 'CMBD-2026-006',
      nhc: 'H2026-60345',
      centreCodi: 'HBLX',
      dataIngres: '2026-05-05T14:30:00',
      dataAlta: '2026-05-12T10:00:00',
      tipusAlta: 'domicili',
      diagnosticPrincipal: 'I50.21',
      diagnosticsSecundaris: ['J44.1', 'I10', 'E11.9'],
      procedimentPrincipal: undefined,
      procedimentsSecundaris: ['0BH17EZ'],
      sexe: 'M',
      edatIngres: 68,
      cpResidencia: '08027',
      pesGRD: 1.78,
      grupGRD: 'F14B',
      codiProcedencia: 'URGENCIES',
      tipusAltaDetallat: 'DOMICILI',
      grauDependencia: 'G2',
      codiZBS: 'ZBS-044',
      codiABS: 'ABS-0944',
      situacioEspecial: 'CAP'
    },
    esCorrecte: false,
    errorsIntencionats: [
      "DP_INCORRECTE: El diagnòstic principal és I50.21 (ICC sistòlica) quan hauria de ser J44.1 (MPOC amb exacerbació aguda). El motiu d'ingrés és la descompensació respiratòria, no la ICC."
    ],
    descripcioCas: "Pacient de 68 anys amb MPOC greu (GOLD IV), HTA i DM2. Ingresa per dispnea intensa, tos productiva purulenta i sibilàncies. Gasometria amb IR parcial. Tractament amb broncodilatadors, corticoides sistèmics i oxigenoteràpia. Durant l'ingrés presenta retenció hídrica que requereix diürètics.",
    repte: 'deteccio_errors'
  },

  // CAS 7: Menor amb PRESO ❌
  {
    dades: {
      id: 'CMBD-2026-007',
      nhc: 'H2026-70567',
      centreCodi: 'HBLX',
      dataIngres: '2026-05-11T20:30:00',
      dataAlta: '2026-05-14T10:00:00',
      tipusAlta: 'domicili',
      diagnosticPrincipal: 'K35.80',
      diagnosticsSecundaris: [],
      procedimentPrincipal: '0DTJ4ZZ',
      procedimentsSecundaris: [],
      sexe: 'M',
      edatIngres: 15,
      cpResidencia: '08001',
      pesGRD: 2.15,
      grupGRD: 'J06A',
      codiProcedencia: 'PRESO',
      tipusAltaDetallat: 'DOMICILI',
      grauDependencia: 'G0',
      codiZBS: 'ZBS-012',
      codiABS: 'ABS-0212',
      situacioEspecial: 'MENOR_TUTELA'
    },
    esCorrecte: false,
    errorsIntencionats: [
      "PROCEDENCIA_INCOMPATIBLE_EDAT: El pacient té 15 anys (menor) però la procedència és PRESO. Llei 5/2000: els menors no poden ingressar en centres penitenciaris d'adults."
    ],
    descripcioCas: "Pacient de 15 anys amb dolor abdominal a FID de 12 hores d'evolució, signes d'irritació peritoneal. TAC confirma apendicitis aguda. Apendicectomia laparoscòpica sense incidències. Alta al 3r dia postoperatori.",
    repte: 'deteccio_errors'
  },

  // CAS 8: G3 inconsistent amb edat ❌
  {
    dades: {
      id: 'CMBD-2026-008',
      nhc: 'H2026-80789',
      centreCodi: 'HBLX',
      dataIngres: '2026-05-08T11:00:00',
      dataAlta: '2026-05-15T09:30:00',
      tipusAlta: 'domicili',
      diagnosticPrincipal: 'S72.002A',
      diagnosticsSecundaris: ['I10'],
      procedimentPrincipal: '0SRB0J9',
      procedimentsSecundaris: ['0QS705Z', '30233N1'],
      sexe: 'F',
      edatIngres: 45,
      cpResidencia: '08036',
      pesGRD: 3.22,
      grupGRD: 'I09A',
      codiProcedencia: 'URGENCIES',
      tipusAltaDetallat: 'DOMICILI',
      grauDependencia: 'G3',
      codiZBS: 'ZBS-067',
      codiABS: 'ABS-1467',
      situacioEspecial: 'CAP'
    },
    esCorrecte: false,
    errorsIntencionats: [
      "GRAU_DEPENDENCIA_INCONSISTENT: G3 en pacient de 45 anys amb fractura sense dependència prèvia. Hauria de ser G0 o G1."
    ],
    descripcioCas: "Pacient de 45 anys sense antecedents que pateix accident de trànsit com a vianant. Fractura pertrocanteriana de fèmur dret. Reducció oberta amb fixació interna. Postoperatori sense complicacions.",
    repte: 'deteccio_errors'
  },

  // CAS 9: Hospitalització domicili + G3 ❌
  {
    dades: {
      id: 'CMBD-2026-009',
      nhc: 'H2026-90912',
      centreCodi: 'HBLX',
      dataIngres: '2026-05-15T08:00:00',
      dataAlta: '2026-05-22T11:00:00',
      tipusAlta: 'altres',
      diagnosticPrincipal: 'I50.21',
      diagnosticsSecundaris: ['G30.9', 'E11.9', 'I10'],
      procedimentPrincipal: undefined,
      procedimentsSecundaris: ['0BH17EZ', '05HN33Z'],
      sexe: 'M',
      edatIngres: 89,
      cpResidencia: '08022',
      pesGRD: 1.95,
      grupGRD: 'F14B',
      codiProcedencia: 'URGENCIES',
      tipusAltaDetallat: 'HOSPITALITZACIO_DOMICILI',
      grauDependencia: 'G3',
      codiZBS: 'ZBS-023',
      codiABS: 'ABS-0523',
      situacioEspecial: 'CAP'
    },
    esCorrecte: false,
    errorsIntencionats: [
      "ALTA_INCOMPATIBLE_AMB_DEPENDENCIA: HOSPITALITZACIO_DOMICILI amb G3 és incompatible. Pacient amb Alzheimer avançat requereix trasllat sociosanitari."
    ],
    descripcioCas: "Pacient de 89 anys amb Alzheimer, ICC, DM2 i HTA. Ingresa per descompensació cardíaca amb EAP. Tractament amb diürètics IV i oxigenoteràpia. Durant l'ingrés presenta confusió amb agitació psicomotriu.",
    repte: 'deteccio_errors'
  },

  // CAS 10: ZBS invàlid ❌
  {
    dades: {
      id: 'CMBD-2026-010',
      nhc: 'H2026-10134',
      centreCodi: 'HBLX',
      dataIngres: '2026-05-03T11:00:00',
      dataAlta: '2026-05-10T09:00:00',
      tipusAlta: 'trasllat',
      diagnosticPrincipal: 'J15.9',
      diagnosticsSecundaris: ['I50.22', 'E11.9', 'N18.30'],
      procedimentPrincipal: undefined,
      procedimentsSecundaris: ['0BH17EZ'],
      sexe: 'F',
      edatIngres: 78,
      cpResidencia: '08019',
      pesGRD: 1.55,
      grupGRD: 'E14B',
      codiProcedencia: 'URGENCIES',
      tipusAltaDetallat: 'TRASLLAT_SOCIOSANITARI',
      grauDependencia: 'G2',
      codiZBS: 'ZBS-999',
      codiABS: 'ABS-2099',
      situacioEspecial: 'CAP'
    },
    esCorrecte: false,
    errorsIntencionats: [
      "CODI_ZBS_INVALID: ZBS-999 no existeix al catàleg oficial (ZBS-001 a ZBS-072). Error de picatge."
    ],
    descripcioCas: "Pacient de 78 anys amb ICC, DM2 i IRC etapa 3. Ingresa per pneumònia bacteriana comunitària amb oxigenoteràpia. Tractament amb amoxicil·lina-clavulànic IV. Trasllat a sociosanitari per rehabilitació funcional.",
    repte: 'deteccio_errors'
  }
];

export function getCorrectCases2026(): CasCMBD2026[] {
  return CMBD_CASES_2026.filter(c => c.esCorrecte);
}

export function getErrorCases2026(): CasCMBD2026[] {
  return CMBD_CASES_2026.filter(c => !c.esCorrecte);
}

export function getCasesAsCMBDRecords(): CMBDRecord[] {
  return CMBD_CASES_2026.map(c => c.dades);
}
