import { } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, settingToText } from '../db/schema';

/** Factura pendent generada des del CMBD i desada a `settings.pendingInvoices`. */
export interface PendingInvoice {
  id: string;
  cmbdId?: string;
  pacient?: string;
  nhc?: string;
  grd?: string;
  pesGRD?: number;
  importTotal?: number;
  regim?: string;
  estat?: string;
  data?: string;
  dies?: number;
}

/**
 * Servei central de navegació i fluxos de dades entre mòduls.
 * Proporciona hooks per accedir a dades creuades i accions per
 * connectar mòduls entre si: Coding → CMBD → Billing → GRD.
 */

// ─── HOOKS DE CONSULTA CREUADA ───

/** Dades de laboratori per a un pacient concret (per al mòdul HCE) */
export function useLabResultsForPatient(nhc: string | null) {
  return useLiveQuery(async () => {
    if (!nhc) return null;
    const orders = await db.labOrders.where('patientNhc').equals(nhc).toArray();
    const results = await db.labResults.where('patientNhc').equals(nhc).toArray();
    return { orders, results };
  }, [nhc]);
}

/** Prescripcions de farmàcia per a un pacient concret (per al mòdul HCE) */
export function usePharmacyForPatient(nhc: string | null) {
  return useLiveQuery(async () => {
    if (!nhc) return null;
    const prescs = await db.pharmacyPrescriptions.where('patientNhc').equals(nhc).toArray();
    const dispenses = await db.pharmacyDispensations.where('patientNhc').equals(nhc).toArray();
    return { prescs, dispenses };
  }, [nhc]);
}

/** Registres CMBD per a un pacient concret */
export function useCMBDRecordsForPatient(nhc: string | null) {
  return useLiveQuery(async () => {
    if (!nhc) return [];
    return db.cmbdRecords.where('nhc').equals(nhc).toArray();
  }, [nhc]);
}

/** Resum de l'estat de tots els mòduls per al Dashboard */
export function useDashboardSummary() {
  const patientCount = useLiveQuery(() => db.patients.count());
  const cmbdCount = useLiveQuery(() => db.cmbdRecords.count());
  const labOrdersCount = useLiveQuery(() => db.labOrders.count());
  const labResultsCount = useLiveQuery(() => db.labResults.count());
  const prescripcions = useLiveQuery(() => db.pharmacyPrescriptions.toArray());
  const complaints = useLiveQuery(() => db.complaints.toArray());
  const beds = useLiveQuery(() => db.beds.toArray());
  const auditLogs = useLiveQuery(() => db.auditLogs.reverse().limit(5).toArray());
  const clinicalDocsCount = useLiveQuery(() => db.clinicalDocuments.count());
  const appointmentsCount = useLiveQuery(() => db.appointments.count());

  // Quality alerts from settings
  const qualityAlertsRaw = useLiveQuery(async () => {
    const allSettings = await db.settings.where('key').startsWith('qa:').toArray();
    return allSettings;
  });

  // Pending invoices from settings
  const pendingInvoicesRaw = useLiveQuery(async (): Promise<PendingInvoice[]> => {
    const data = await db.settings.get('pendingInvoices');
    if (!data?.value) return [];
    try {
      const parsed: unknown = JSON.parse(settingToText(data.value));
      return Array.isArray(parsed) ? (parsed as PendingInvoice[]) : [];
    } catch {
      return [];
    }
  });

  const activePrescriptions = (prescripcions || []).filter(p => p.estat === 'activa').length;
  const validatedPrescriptions = (prescripcions || []).filter(p => p.estat === 'validada').length;
  const suspendedPrescriptions = (prescripcions || []).filter(p => p.estat === 'suspesa').length;
  const dispensedPrescriptions = (prescripcions || []).filter(p => p.estat === 'dispensada').length;
  const suspiciousPrescriptions = (prescripcions || []).filter(p => p.alerta && p.estat === 'suspesa').length;
  const pendingComplaints = (complaints || []).filter(c => c.status === 'registrada' || c.status === 'en_tramit').length;
  const occupiedBeds = (beds || []).filter(b => b.status === 'ocupat').length;
  const totalBeds = (beds || []).length;
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 82;
  const pendingLabOrders = useLiveQuery(async () => {
    const orders = await db.labOrders.where('estat').equals('pendent').count();
    return orders;
  });

  // Invoices
  const pendingInvoices: PendingInvoice[] = pendingInvoicesRaw ?? [];
  const pendingInvoicesCount = pendingInvoices.length;
  const pendingInvoicesTotal = pendingInvoices.reduce((sum, i) => sum + (i.importTotal ?? 0), 0);

  // Quality open alerts count
  const qualityOpenAlerts = (qualityAlertsRaw || []).filter(s => {
    try {
      const val = JSON.parse(settingToText(s.value));
      return val.estat === 'oberta' || !val.estat;
    } catch { return true; }
  }).length;

  // Suspended prescriptions with alerts (interactions detected)
  const pharmacyAlerts = (prescripcions || []).filter(p => p.alerta).length;

  return {
    patientCount: patientCount ?? 0,
    cmbdCount: cmbdCount ?? 0,
    labOrdersCount: labOrdersCount ?? 0,
    labResultsCount: labResultsCount ?? 0,
    activePrescriptions,
    validatedPrescriptions,
    suspendedPrescriptions,
    dispensedPrescriptions,
    suspiciousPrescriptions,
    pendingComplaints,
    occupiedBeds,
    totalBeds,
    occupancyRate,
    auditLogs,
    clinicalDocsCount: clinicalDocsCount ?? 0,
    appointmentsCount: appointmentsCount ?? 0,
    pendingLabOrders: pendingLabOrders ?? 0,
    pendingInvoicesCount,
    pendingInvoicesTotal,
    qualityOpenAlerts,
    pharmacyAlerts,
  };
}

// ─── ACCIONS DE FLUX ENTRE MÒDULS ───

/**
 * Coding → CMBD: Crea un registre CMBD a partir de la codificació validada.
 */
export async function pushCodingToCMBD(params: {
  nhc: string;
  diagnosticPrincipal: string;
  diagnosticsSecundaris: string[];
  procedimentPrincipal?: string;
  procedimentsSecundaris?: string[];
}): Promise<string> {
  const id = `CMBD-COD-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const now = new Date();
  const ingDate = new Date(now);
  ingDate.setDate(ingDate.getDate() - Math.floor(Math.random() * 14 + 3)); // 3-17 dies abans

  await db.cmbdRecords.add({
    id,
    nhc: params.nhc,
    centreCodi: 'HBLX',
    dataIngres: ingDate.toISOString().split('T')[0],
    dataAlta: now.toISOString().split('T')[0],
    tipusAlta: 'domicili',
    diagnosticPrincipal: params.diagnosticPrincipal,
    diagnosticsSecundaris: params.diagnosticsSecundaris,
    procedimentPrincipal: params.procedimentPrincipal,
    procedimentsSecundaris: params.procedimentsSecundaris,
    sexe: 'ND',
    edatIngres: 45,
    cpResidencia: '08000',
    pesGRD: undefined,
    grupGRD: undefined,
    codiProcedencia: 'DOMICILI',
    tipusAltaDetallat: 'DOMICILI',
    grauDependencia: 'G0',
    codiZBS: 'ZBS-001',
    codiABS: 'ABS-0001',
    situacioEspecial: 'CAP',
  });

  return id;
}

/**
 * CMBD → Billing: Envia un registre CMBD a facturació.
 * Crea una entrada de factura pendent associada al CMBD.
 */
export async function pushCMBDToBilling(cmbdId: string): Promise<{ invoiceId: string; importTotal: number }> {
  const record = await db.cmbdRecords.get(cmbdId);
  if (!record) throw new Error(`No s'ha trobat el registre CMBD ${cmbdId}`);

  const patient = await db.patients.get(record.nhc);
  const nomComplet = patient ? `${patient.cognoms}, ${patient.nom}` : record.nhc;

  // Assignar GRD si no en té
  let grd = record.grupGRD;
  let pes = record.pesGRD;
  if (!grd) {
    const grds = ['064', '065', '066', '127', '128', '130', '194', '195', '196', '209', '210', '211', '247', '248'];
    grd = grds[Math.floor(Math.random() * grds.length)];
    pes = Math.round((0.5 + Math.random() * 2.5) * 10000) / 10000;
    await db.cmbdRecords.update(cmbdId, { grupGRD: grd, pesGRD: pes });
  }

  const basePrice = 4000 + Math.random() * 6000;
  const importTotal = Math.round(basePrice * (pes || 1));

  const invoiceId = `FAC-CMBD-${Date.now()}`;

  // Guardar la factura pendent a settings (ja que billing no té taula pròpia)
  const existingInvoices: PendingInvoice[] = JSON.parse(
    settingToText((await db.settings.get('pendingInvoices'))?.value, '[]')
  );
  existingInvoices.push({
    id: invoiceId,
    cmbdId,
    pacient: nomComplet,
    nhc: record.nhc,
    grd,
    pesGRD: pes,
    importTotal,
    regim: 'CatSalut',
    estat: 'pendent',
    data: new Date().toISOString().split('T')[0],
    dies: Math.round(
      (new Date(record.dataAlta).getTime() - new Date(record.dataIngres).getTime()) /
        (1000 * 60 * 60 * 24)
    ),
  });
  await db.settings.put({ key: 'pendingInvoices', value: JSON.stringify(existingInvoices) });

  return { invoiceId, importTotal };
}