import type { PharmacyDrug, PharmacyPrescription } from '../../shared/db/schema';
import { db } from '../../shared/db/schema';

// ─── CATÀLEG DE MEDICAMENTS HOSPITALARIS ───

export const HOSPITAL_DRUGS: PharmacyDrug[] = [
  // ═══ ANTIBIÒTICS ═══
  { codNacion: '791301', nom: 'Amikacina 500mg/2ml vial', presentacio: 'VIAL 2ML SOL INY', principisActius: ['Amikacina'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791302', nom: 'Piperacil·lina/Tazobactam 4g/0.5g vial', presentacio: 'VIAL POLVO INY', principisActius: ['Piperacil·lina', 'Tazobactam'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791303', nom: 'Meropenem 1g vial', presentacio: 'VIAL POLVO INY', principisActius: ['Meropenem'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791304', nom: 'Vancomicina 1g vial', presentacio: 'VIAL POLVO INY', principisActius: ['Vancomicina'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791305', nom: 'Ceftriaxona 1g vial', presentacio: 'VIAL POLVO INY', principisActius: ['Ceftriaxona'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791306', nom: 'Cefazolina 1g vial', presentacio: 'VIAL POLVO INY', principisActius: ['Cefazolina'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791307', nom: 'Linezolid 600mg comp.', presentacio: 'COMP RECUB', principisActius: ['Linezolid'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791308', nom: 'Levofloxacina 500mg comp.', presentacio: 'COMP RECUB', principisActius: ['Levofloxacina'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791309', nom: 'Metronidazol 500mg/100ml perfusió', presentacio: 'BOLSA PERFUSIÓ', principisActius: ['Metronidazol'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '791310', nom: 'Fluconazol 200mg comp.', presentacio: 'CÁPSULA', principisActius: ['Fluconazol'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: false, controlEspecial: false },
  // ═══ ANALGÈSICS OPIOIDES ═══
  { codNacion: '792001', nom: 'Morfina 10mg/ml ampolla', presentacio: 'AMPOLLA 1ML SOL INY', principisActius: ['Morfina'], viesAdministracio: ['IV', 'SC'], estupefaent: true, psicotrop: false, controlEspecial: true },
  { codNacion: '792002', nom: 'Morfina 30mg comp. retard', presentacio: 'COMP LIBERAC PROLONG', principisActius: ['Morfina'], viesAdministracio: ['Oral'], estupefaent: true, psicotrop: false, controlEspecial: true },
  { codNacion: '792003', nom: 'Fentanil 0.1mg/2ml ampolla', presentacio: 'AMPOLLA 2ML SOL INY', principisActius: ['Fentanil'], viesAdministracio: ['IV'], estupefaent: true, psicotrop: false, controlEspecial: true },
  { codNacion: '792004', nom: 'Fentanil 25mcg/h pegat transdèrmic', presentacio: 'PEGAT TRANSDÈRMIC', principisActius: ['Fentanil'], viesAdministracio: ['Transdèrmica'], estupefaent: true, psicotrop: false, controlEspecial: true },
  { codNacion: '792005', nom: 'Remifentanil 2mg vial', presentacio: 'VIAL POLVO INY', principisActius: ['Remifentanil'], viesAdministracio: ['IV'], estupefaent: true, psicotrop: false, controlEspecial: true },
  { codNacion: '792006', nom: 'Tramadol 50mg càpsules', presentacio: 'CÁPSULA', principisActius: ['Tramadol'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: true, controlEspecial: false },
  { codNacion: '792007', nom: 'Tramadol 100mg/2ml ampolla', presentacio: 'AMPOLLA 2ML SOL INY', principisActius: ['Tramadol'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: true, controlEspecial: false },
  { codNacion: '792008', nom: 'Metadona 5mg comp.', presentacio: 'COMP DISPERSABLE', principisActius: ['Metadona'], viesAdministracio: ['Oral'], estupefaent: true, psicotrop: false, controlEspecial: true },
  { codNacion: '792009', nom: 'Oxicodona 10mg comp. retard', presentacio: 'COMP LIBERAC PROLONG', principisActius: ['Oxicodona'], viesAdministracio: ['Oral'], estupefaent: true, psicotrop: false, controlEspecial: true },
  // ═══ ANSIOLÍTICS / SEDANTS ═══
  { codNacion: '793001', nom: 'Midazolam 15mg/3ml ampolla', presentacio: 'AMPOLLA 3ML SOL INY', principisActius: ['Midazolam'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: true, controlEspecial: false },
  { codNacion: '793002', nom: 'Propofol 200mg/20ml emulsió', presentacio: 'EMULSIÓ INYECTABLE', principisActius: ['Propofol'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: true },
  { codNacion: '793003', nom: 'Diazepam 10mg/2ml ampolla', presentacio: 'AMPOLLA 2ML EMULSIÓ INY', principisActius: ['Diazepam'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: true, controlEspecial: false },
  { codNacion: '793004', nom: 'Lorazepam 1mg comp.', presentacio: 'COMPRIMIT', principisActius: ['Lorazepam'], viesAdministracio: ['Oral', 'Sublingual'], estupefaent: false, psicotrop: true, controlEspecial: false },
  // ═══ ANTICOAGULANTS ═══
  { codNacion: '794001', nom: 'Enoxaparina 40mg xeringa', presentacio: 'XERINGA PRECARREGADA', principisActius: ['Enoxaparina'], viesAdministracio: ['SC'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '794002', nom: 'Enoxaparina 60mg xeringa', presentacio: 'XERINGA PRECARREGADA', principisActius: ['Enoxaparina'], viesAdministracio: ['SC'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '794003', nom: 'Heparina sòdica 5000UI/5ml vial', presentacio: 'VIAL 5ML SOL INY', principisActius: ['Heparina sòdica'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '794004', nom: 'Acenocumarol 4mg comp. (Sintrom)', presentacio: 'COMPRIMIT', principisActius: ['Acenocumarol'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '794005', nom: 'Rivaroxaban 20mg comp.', presentacio: 'COMP RECUB', principisActius: ['Rivaroxaban'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '794006', nom: 'Apixaban 5mg comp.', presentacio: 'COMPRIMIT', principisActius: ['Apixaban'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: false, controlEspecial: false },
  // ═══ CARDIOVASCULAR ═══
  { codNacion: '795001', nom: 'Nitroglicerina 0.4mg spray sublingual', presentacio: 'SPRAY SUBLINGUAL', principisActius: ['Nitroglicerina'], viesAdministracio: ['Sublingual'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '795002', nom: 'Dobutamina 250mg/20ml concentrat', presentacio: 'Vial 20ml', principisActius: ['Dobutamina'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '795003', nom: 'Adrenalina 1mg/ml ampolla', presentacio: 'AMPOLLA 1ML SOL INY', principisActius: ['Adrenalina'], viesAdministracio: ['IV', 'IM', 'SC'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '795004', nom: 'Amiodarona 150mg/3ml ampolla', presentacio: 'AMPOLLA 3ML SOL INY', principisActius: ['Amiodarona'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '795005', nom: 'Furosemida 20mg/2ml ampolla', presentacio: 'AMPOLLA 2ML SOL INY', principisActius: ['Furosemida'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '795006', nom: 'Enalapril 1.25mg/ml ampolla', presentacio: 'AMPOLLA 1ML SOL INY', principisActius: ['Enalapril'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  // ═══ DIURÈTICS / RENAL ═══
  { codNacion: '796001', nom: 'Manitol 20% 500ml perfusió', presentacio: 'BOLSA PERFUSIÓ', principisActius: ['Manitol'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '796002', nom: 'Espironolactona 25mg comp.', presentacio: 'COMPRIMIT', principisActius: ['Espironolactona'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: false, controlEspecial: false },
  // ═══ DIGESTIU ═══
  { codNacion: '797001', nom: 'Omeprazol 40mg vial', presentacio: 'VIAL POLVO INY', principisActius: ['Omeprazol'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '797002', nom: 'Pantoprazol 40mg vial', presentacio: 'VIAL POLVO INY', principisActius: ['Pantoprazol'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '797003', nom: 'Ondansetron 8mg/4ml ampolla', presentacio: 'AMPOLLA 4ML SOL INY', principisActius: ['Ondansetron'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '797004', nom: 'Metoclopramida 10mg/2ml ampolla', presentacio: 'AMPOLLA 2ML SOL INY', principisActius: ['Metoclopramida'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: false, controlEspecial: false },
  // ═══ ENDOCRÍ ═══
  { codNacion: '798001', nom: 'Insulina glargina 100UI/ml pluma (Lantus)', presentacio: 'PLUMA PRECARREGADA', principisActius: ['Insulina glargina'], viesAdministracio: ['SC'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '798002', nom: 'Insulina lispro 100UI/ml vial (Humalog)', presentacio: 'VIAL 10ML SOL INY', principisActius: ['Insulina lispro'], viesAdministracio: ['SC', 'IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '798003', nom: 'Metformina 850mg comp.', presentacio: 'COMP RECUB', principisActius: ['Metformina'], viesAdministracio: ['Oral'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '798004', nom: 'Metilprednisolona 40mg vial', presentacio: 'VIAL POLVO INY', principisActius: ['Metilprednisolona'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '798005', nom: 'Hidrocortisona 100mg vial', presentacio: 'VIAL POLVO INY', principisActius: ['Hidrocortisona'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: false, controlEspecial: false },
  // ═══ SÈRUMS I ELECTRÒLITS ═══
  { codNacion: '799001', nom: 'ClNa 0.9% 500ml perfusió', presentacio: 'BOLSA PERFUSIÓ', principisActius: ['Clorur sòdic'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '799002', nom: 'Glucosa 5% 500ml perfusió', presentacio: 'BOLSA PERFUSIÓ', principisActius: ['Glucosa'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '799003', nom: 'Ringer Lactat 500ml perfusió', presentacio: 'BOLSA PERFUSIÓ', principisActius: ['Clorur sòdic', 'Clorur potàssic', 'Lactat sòdic'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '799004', nom: 'ClK 20mEq/10ml ampolla', presentacio: 'AMPOLLA 10ML CONCENTRAT', principisActius: ['Clorur potàssic'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
  // ═══ ANTIAL·LÈRGICS ═══
  { codNacion: '800001', nom: 'Dexclorfeniramina 5mg/2ml ampolla', presentacio: 'AMPOLLA 2ML SOL INY', principisActius: ['Dexclorfeniramina'], viesAdministracio: ['IV', 'IM'], estupefaent: false, psicotrop: false, controlEspecial: false },
  { codNacion: '800002', nom: 'Metilprednisolona 500mg vial', presentacio: 'VIAL POLVO INY', principisActius: ['Metilprednisolona'], viesAdministracio: ['IV'], estupefaent: false, psicotrop: false, controlEspecial: false },
];

// ─── MOTOR D'INTERACCIONS ───

interface InteractionRule {
  pa1: string;     // Principi actiu 1
  pa2: string;     // Principi actiu 2
  gravetat: 'lleu' | 'moderada' | 'greu';
  descripcio: string;
}

const INTERACTIONS: InteractionRule[] = [
  { pa1: 'Heparina sòdica', pa2: 'Enoxaparina', gravetat: 'greu', descripcio: 'Duplicitat d\'anticoagulants. Risc d\'hemorràgia greu.' },
  { pa1: 'Enoxaparina', pa2: 'Acenocumarol', gravetat: 'greu', descripcio: 'Risc d\'hemorràgia. Monitoritzar INR.' },
  { pa1: 'Enoxaparina', pa2: 'Rivaroxaban', gravetat: 'greu', descripcio: 'Duplicitat anticoagulant. Risc hemorràgic.' },
  { pa1: 'Fentanil', pa2: 'Midazolam', gravetat: 'greu', descripcio: 'Depressió respiratòria. Monitorització estricta.' },
  { pa1: 'Morfina', pa2: 'Midazolam', gravetat: 'greu', descripcio: 'Risc de depressió respiratòria. Ajustar dosis.' },
  { pa1: 'Morfina', pa2: 'Diazepam', gravetat: 'moderada', descripcio: 'Potenciació d\'efectes sedants.' },
  { pa1: 'Tramadol', pa2: 'Diazepam', gravetat: 'moderada', descripcio: 'Somnolència i mareig. Evitar conducció.' },
  { pa1: 'Tramadol', pa2: 'Lorazepam', gravetat: 'moderada', descripcio: 'Augment del risc de depressió del SNC.' },
  { pa1: 'Furosemida', pa2: 'Enalapril', gravetat: 'moderada', descripcio: 'Hipotensió i risc d\'insuficiència renal.' },
  { pa1: 'Amiodarona', pa2: 'Furosemida', gravetat: 'greu', descripcio: 'Risc d\'arrítmies per alteració electrolítica.' },
  { pa1: 'Insulina glargina', pa2: 'Metformina', gravetat: 'moderada', descripcio: 'Risc d\'hipoglucèmia. Monitoritzar glucosa.' },
  { pa1: 'Amiodarona', pa2: 'Rivaroxaban', gravetat: 'moderada', descripcio: 'Augment d\'exposició a rivaroxaban. Control hematològic.' },
];

export function checkInteractions(prescriptions: PharmacyPrescription[], drug: PharmacyDrug): { alerta: string; gravetat: 'lleu' | 'moderada' | 'greu' } | null {
  if (!drug.principisActius || drug.principisActius.length === 0) return null;

  for (const pa of drug.principisActius) {
    // Check against active prescriptions' drugs
    for (const rx of prescriptions) {
      if (rx.estat !== 'activa') continue;
      // Find the drug for this prescription
      const rxDrug = HOSPITAL_DRUGS.find(d => d.codNacion === rx.drugCodNacion);
      if (!rxDrug) continue;
      for (const rxPa of rxDrug.principisActius) {
        const match = INTERACTIONS.find(i =>
          (i.pa1 === pa && i.pa2 === rxPa) || (i.pa1 === rxPa && i.pa2 === pa)
        );
        if (match) {
          return { alerta: match.descripcio, gravetat: match.gravetat };
        }
      }
    }
  }
  return null;
}

export function checkAllergies(drug: PharmacyDrug, patientAllergies: string[]): boolean {
  return drug.principisActius.some(pa =>
    patientAllergies.some(a => pa.toLowerCase().includes(a.toLowerCase()))
  );
}

// ─── SERVEIS HOSPITALARIS ───

export const SERVEIS_HOSPITAL = [
  'Medicina Interna', 'Traumatologia', 'Cirurgia General', 'UCI',
  'Cardiologia', 'Pneumologia', 'Neurologia', 'Nefrologia',
  'Oncologia', 'Pediatria', 'Obstetrícia', 'Urgències',
];

export const METGES = [
  'Dr. Martínez', 'Dra. Font', 'Dr. Vidal', 'Dra. Roca',
  'Dr. Pons', 'Dra. Serra', 'Dr. Soler', 'Dr. Casals',
];

export const FARMACEUTICS = ['J. Montañà', 'M. Puig', 'A. Rius', 'C. Bosch'];

// ─── GENERADOR DE PRESCRIPCIONS DE DEMO ───

export function generateSeedPrescriptions(patientNhcs: string[]): PharmacyPrescription[] {
  const presc: PharmacyPrescription[] = [];
  const used = new Set<string>();

  for (const nhc of patientNhcs) {
    const numRx = Math.floor(Math.random() * 3) + 1;
    for (let i = 0; i < numRx; i++) {
      let drug: PharmacyDrug;
      let tries = 0;
      do {
        drug = HOSPITAL_DRUGS[Math.floor(Math.random() * HOSPITAL_DRUGS.length)];
        tries++;
      } while (used.has(`${nhc}-${drug.codNacion}`) && tries < 10);

      used.add(`${nhc}-${drug.codNacion}`);
      const servei = SERVEIS_HOSPITAL[Math.floor(Math.random() * SERVEIS_HOSPITAL.length)];
      const metge = METGES[Math.floor(Math.random() * METGES.length)];

      presc.push({
        id: `ph-rx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        patientNhc: nhc,
        drugCodNacion: drug.codNacion,
        drugNom: drug.nom,
        servei,
        metge,
        dosis: '1',
        via: drug.viesAdministracio[0] || 'Oral',
        frequencia: 'cada ' + (Math.random() > 0.5 ? '8' : '12') + 'h',
        dataPrescripcio: new Date().toISOString(),
        estat: 'activa',
      });
    }
  }
  return presc;
}

// ─── FUNCIONS DE CÀRREGA ───

export async function seedPharmacyData(patientNhcs: string[]): Promise<void> {
  const existingCount = await db.pharmacyPrescriptions.count();
  if (existingCount > 0) return;

  const prescs = generateSeedPrescriptions(patientNhcs);
  await db.pharmacyPrescriptions.bulkAdd(prescs);
  console.log(`✅ Farmàcia: ${prescs.length} prescripcions generades per a ${patientNhcs.length} pacients`);
}

export function generateId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // crypto.randomUUID pot no existir o llançar en entorns restringits: generador alternatiu
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}