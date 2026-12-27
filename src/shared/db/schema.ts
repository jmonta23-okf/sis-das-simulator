import Dexie, { type Table } from 'dexie';

/** Valor admissible d'una clau de `settings` (IndexedDB no hi guarda objectes arbitraris). */
export type SettingValue = string | number | boolean | null;

/** Llegeix un valor de `settings` com a text (per a JSON.parse, camps de text, etc.). */
export function settingToText(value: SettingValue | undefined | null, fallback = ''): string {
  if (value === undefined || value === null) return fallback;
  return typeof value === 'string' ? value : String(value);
}

// ─── TIPUS CMBD-HA 2026 ───
export type Procedencia2026 =
  | 'DOMICILI' | 'TRASLLAT_HOSPITAL' | 'CONSULTA_EXTERNA' | 'URGENCIES'
  | 'QUIROFAN' | 'UCI' | 'SOCIOSANITARI' | 'PRESO';

export type TipusAltaDetallat2026 =
  | 'DOMICILI' | 'TRASLLAT_HOSPITAL' | 'TRASLLAT_SOCIOSANITARI'
  | 'HOSPITALITZACIO_DOMICILI' | 'VOLUNTARIA_AMB_RISC' | 'DEFUNCIO' | 'FUGA';

export type GrauDependencia2026 = 'G0' | 'G1' | 'G2' | 'G3' | 'ND';

export type SituacioEspecial2026 =
  | 'CAP' | 'VIOLENCIA_MASCLISTA' | 'MENOR_TUTELA'
  | 'SITUACIO_IRREGULARITAT' | 'SENSIBILITAT_CLINICA';

export const ZBS_VALIDES_CATALUNYA: string[] = Array.from({ length: 72 }, (_, i) =>
  `ZBS-${String(i + 1).padStart(3, '0')}`
);

export const ABS_VALIDES_CATALUNYA: string[] = Array.from({ length: 200 }, (_, i) =>
  `ABS-${String(i + 1).padStart(4, '0')}`
);

export interface Patient {
  nhc: string; // H2026-XXXXX
  sip: string; // CIP format
  dni: string; // Ofuscated
  nom: string;
  cognoms: string;
  dataNaixement: string;
  sexe: 'M' | 'F' | 'ND';
  adreca: {
    carrer: string;
    municipi: string;
    cp: string;
    provincia: string;
  };
  contacte: {
    telefon: string;
    email: string;
    personaReferent?: string;
  };
  mutua: 'CatSalut' | 'MUFACE' | 'Privada';
  allergies: string[];
  alertes: Array<{
    tipus: 'biològic' | 'conductual' | 'judicial' | 'social';
    descripcio: string;
  }>;
}

export interface Bed {
  id: string; // Floor-Room-Bed e.g., "P1-102-A"
  floor: number;
  room: string;
  bedName: string;
  status: 'lliure' | 'ocupat' | 'reservat' | 'neteja' | 'bloquejat' | 'aïllament';
  service: string;
  patientNhc?: string;
  admissionDate?: string;
}

export interface Appointment {
  id: string;
  patientNhc: string;
  service: string;
  type: '1a visita' | 'successiva' | 'prova' | 'hospital de dia';
  dateTime: string;
  priority: 'ordinaria' | 'preferent' | 'programable';
  status: 'pendent' | 'atès' | 'anul·lat';
}

export interface Referral {
  id: string;
  patientNhc: string;
  originService: string;
  destinationCenter: string;
  clinicalReason: string;
  cieCodi?: string;
  status: 'petició' | 'validació' | 'autoritzada' | 'enviat' | 'tancat';
}

export interface ClinicalDocument {
  id: string;
  patientNhc: string;
  episodeId: string;
  type: 'alta' | 'consentiment' | 'ingrés' | 'evolució_infermera' | 'derivació' | 'epicrisi';
  title: string;
  date: string;
  author: string;
  content: string; // JSON string or text content
  archiveStatus: 'actiu' | 'passiu' | 'historic';
  scanSimulated?: boolean;
}

export interface CMBDRecord {
  id: string;
  nhc: string;
  centreCodi: string; // "HBLX"
  dataIngres: string;
  dataAlta: string;
  tipusAlta: 'domicili' | 'trasllat' | 'defunció' | 'altres';
  diagnosticPrincipal: string; // CIM-10-ES code
  diagnosticsSecundaris: string[];
  procedimentPrincipal?: string;
  procedimentsSecundaris?: string[];
  sexe: 'M' | 'F' | 'ND';
  edatIngres: number;
  cpResidencia: string;
  pesGRD?: number;
  grupGRD?: string;

  // 🆕 CAMPS CMBD-HA 2026
  codiProcedencia: Procedencia2026;
  tipusAltaDetallat: TipusAltaDetallat2026;
  grauDependencia: GrauDependencia2026;
  codiZBS: string;
  codiABS: string;
  situacioEspecial: SituacioEspecial2026;
}

export interface Mission {
  id: string;
  titol: string;
  descripcio: string;
  dificultat: 'bronze' | 'plata' | 'or';
  linia: 'A' | 'B' | 'C' | 'D' | 'comu';
  estat: 'bloquejada' | 'activa' | 'completada';
  puntuacio: number;
  pistes: string[];
  workflowType?: string;
}

export interface Achievement {
  id: string;
  titol: string;
  descripcio: string;
  icona: string; // Lucide icon name as string
  desbloquejat: boolean;
  dataDesbloqueig?: string;
}

export interface Complaint {
  id: string;
  patientNhc: string;
  date: string;
  channel: 'presencial' | 'telefonic' | 'web' | 'bustia';
  type: 'assistencial' | 'administrativa' | 'hostalera' | 'informacio';
  service: string;
  severity: number; // 1 to 5
  status: 'registrada' | 'en_tramit' | 'resolta' | 'tancada';
  description: string;
  response?: string;
  resolutionDate?: string;
}

export interface AuditLog {
  id?: number;
  timestamp: string;
  userId: string;
  action: 'READ' | 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'PRINT' | 'ANONYMIZE';
  resource: string;
  resourceId: string;
  details: string;
  ip: string;
}

export interface ErrorValidacioCMBD {
  codi: string;
  camp: keyof CMBDRecord | string;
  missatge: string;
  severitat: 'critic' | 'major';
  normativaRef: string;
}

export interface AvisValidacioCMBD {
  codi: string;
  camp: keyof CMBDRecord | string;
  missatge: string;
  severitat: 'informatiu' | 'atencio';
  normativaRef: string;
}

export interface ValidacioCMBD2026 {
  valid: boolean;
  errors: ErrorValidacioCMBD[];
  avisos: AvisValidacioCMBD[];
  puntuacioQualitat: number;
}

export interface LabResult {
  id: string;
  orderId: string;
  patientNhc: string;
  dataProcessament: string;
  testPanel: string;
  parameters: Array<{
    name: string;
    value: string;
    unit: string;
    refLow: string;
    refHigh: string;
    flag: 'N' | 'H' | 'L' | 'C';
  }>;
  estat: 'completat' | 'validat' | 'pendent_revisio';
  validatPer?: string;
  dataValidacio?: string;
}

export interface LabOrder {
  id: string;
  patientNhc: string;
  dataPeticio: string;
  servei: string;
  metgeSol·licitant: string;
  testPanel: string;
  prioritat: 'ordinaria' | 'urgent';
  estat: 'pendent' | 'processant' | 'completat' | 'anul·lat';
  diagnòsticSospita?: string;
}

// ─── FARMÀCIA HOSPITALÀRIA ───

export interface PharmacyDrug {
  codNacion: string;
  nom: string;
  presentacio: string;
  principisActius: string[];
  viesAdministracio: string[];
  estupefaent: boolean;
  psicotrop: boolean;
  controlEspecial: boolean;
}

export interface PharmacyPrescription {
  id: string;
  patientNhc: string;
  drugCodNacion: string;
  drugNom: string;
  servei: string;
  metge: string;
  dosis: string;
  via: string;
  frequencia: string;
  dataPrescripcio: string;
  estat: 'activa' | 'validada' | 'dispensada' | 'suspesa';
  alerta?: string;
  gravetatAlerta?: 'lleu' | 'moderada' | 'greu';
}

export interface PharmacyDispensation {
  id: string;
  prescriptionId: string;
  patientNhc: string;
  drugCodNacion: string;
  drugNom: string;
  dosis: string;
  quantitat: number;
  via: string;
  dataDispensacio: string;
  dispensatPer: string;
  validatPer?: string;
  observacions?: string;
}

export interface NarcoticsLogEntry {
  id: string;
  patientNhc: string;
  drugCodNacion: string;
  drugNom: string;
  dosis: string;
  quantitat: number;
  data: string;
  metgePrescriptor: string;
  farmaceuticAutoritzador: string;
  infermerReceptor: string;
  tipus: 'dispensacio' | 'devolucio' | 'destruccio';
  observacions?: string;
}

export class BlanxartDB extends Dexie {
  patients!: Table<Patient, string>;
  beds!: Table<Bed, string>;
  appointments!: Table<Appointment, string>;
  referrals!: Table<Referral, string>;
  clinicalDocuments!: Table<ClinicalDocument, string>;
  cmbdRecords!: Table<CMBDRecord, string>;
  missions!: Table<Mission, string>;
  achievements!: Table<Achievement, string>;
  complaints!: Table<Complaint, string>;
  auditLogs!: Table<AuditLog, number>;
  settings!: Table<{ key: string; value: SettingValue }, string>;
  labOrders!: Table<LabOrder, string>;
  labResults!: Table<LabResult, string>;
  pharmacyPrescriptions!: Table<PharmacyPrescription, string>;
  pharmacyDispensations!: Table<PharmacyDispensation, string>;
  narcoticsLog!: Table<NarcoticsLogEntry, string>;

  constructor() {
    super('BlanxartDB');
    this.version(1).stores({
      patients: 'nhc, sip, dni, nom, cognoms',
      beds: 'id, status, service, patientNhc',
      appointments: 'id, patientNhc, service, dateTime, priority, status',
      referrals: 'id, patientNhc, originService, status',
      clinicalDocuments: 'id, patientNhc, episodeId, type, archiveStatus',
      cmbdRecords: 'id, nhc, diagnosticPrincipal',
      missions: 'id, dificultat, linia, estat',
      achievements: 'id, desbloquejat',
      complaints: 'id, patientNhc, status, type',
      auditLogs: '++id, timestamp, userId, action',
      settings: 'key'
    });
    this.version(2).stores({
      labOrders: 'id, patientNhc, servei, estat, prioritat',
      labResults: 'id, orderId, patientNhc, testPanel, estat',
    });
    this.version(3).stores({
      pharmacyPrescriptions: 'id, patientNhc, drugCodNacion, servei, estat',
      pharmacyDispensations: 'id, prescriptionId, patientNhc, drugCodNacion, dataDispensacio',
      narcoticsLog: 'id, patientNhc, drugCodNacion, data, tipus',
    });
  }
}

export const db = new BlanxartDB();
