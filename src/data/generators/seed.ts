import { db, type Patient, type Bed, type ClinicalDocument, type CMBDRecord, type Mission, type Achievement, type Complaint } from '../../shared/db/schema';
import { generateSyntheticDni, generateSyntheticCip } from '../../lib/idValidators';
import {
  type Procedencia2026,
  type TipusAltaDetallat2026,
  type GrauDependencia2026,
  type SituacioEspecial2026,
  ZBS_VALIDES_CATALUNYA,
  ABS_VALIDES_CATALUNYA
} from '../../shared/db/schema';

// Standard Seed Data Lists
const NOMS = [
  'Jordi', 'Montserrat', 'Marc', 'Maria', 'Joan', 'Eulàlia', 'Pau', 'Anna', 'Josep', 'Marta',
  'Albert', 'Neus', 'Francesc', 'Núria', 'Oriol', 'Laura', 'Roger', 'Mireia', 'Xavier', 'Sílvia',
  'Sergi', 'Clara', 'Carles', 'Helena', 'Joaquim', 'Laia', 'Lluís', 'Gemma', 'Miquel', 'Marina',
  'Ferran', 'Cristina', 'Bernat', 'Aina', 'Gerard', 'Júlia', 'Guillem', 'Berta', 'Arnau', 'Ester'
];

const COGNOMS = [
  'Vila', 'Puig', 'Martí', 'Ferrer', 'Soler', 'Pagès', 'Vidal', 'Serra', 'Gili', 'Mas',
  'Blasi', 'Torrent', 'Rovira', 'Bosch', 'Font', 'Pujol', 'Codina', 'Riera', 'Vives', 'Cardona',
  'Garriga', 'Sabaté', 'Prats', 'Castells', 'Ortega', 'Miró', 'Oliver', 'Grau', 'Pascual', 'Roig'
];

export const MUNICIPIS = [
  { nom: 'Barcelona', cp: '08015', prov: 'Barcelona' },
  { nom: 'L\'Hospitalet', cp: '08901', prov: 'Barcelona' },
  { nom: 'Badalona', cp: '08911', prov: 'Barcelona' },
  { nom: 'Terrassa', cp: '08221', prov: 'Barcelona' },
  { nom: 'Sabadell', cp: '08202', prov: 'Barcelona' },
  { nom: 'Girona', cp: '17003', prov: 'Girona' },
  { nom: 'Lleida', cp: '25002', prov: 'Lleida' },
  { nom: 'Tarragona', cp: '43004', prov: 'Tarragona' },
  { nom: 'Reus', cp: '43201', prov: 'Tarragona' },
  { nom: 'Manresa', cp: '08240', prov: 'Barcelona' },
  { nom: 'Vic', cp: '08500', prov: 'Barcelona' },
  { nom: 'Igualada', cp: '08700', prov: 'Barcelona' },
  { nom: 'Granollers', cp: '08401', prov: 'Barcelona' },
  { nom: 'Mataró', cp: '08302', prov: 'Barcelona' },
  { nom: 'Vilanova i la Geltrú', cp: '08800', prov: 'Barcelona' },
  { nom: 'Tortosa', cp: '43500', prov: 'Tarragona' },
  { nom: 'Figueres', cp: '17600', prov: 'Girona' },
  { nom: 'Olot', cp: '17800', prov: 'Girona' },
  { nom: 'Berga', cp: '08600', prov: 'Barcelona' },
  { nom: 'Solsona', cp: '25280', prov: 'Lleida' }
];

const CARRERS = [
  'Carrer Major', 'Rambla Catalunya', 'Avinguda Diagonal', 'Carrer del Pi', 'Passeig de Gràcia',
  'Carrer de la Salut', 'Carrer Nou', 'Plaça de l\'Església', 'Carrer Sant Joan', 'Avinguda Gaudí'
];

const SERVICES = [
  'Cardiologia', 'Digestiu', 'Traumatologia', 'Neurologia', 'Pediatria',
  'Ginecologia i Obstetrícia', 'Pneumologia', 'Cirurgia General', 'Urgències'
];

export const CIM10_CODES = [
  { codi: 'J15.9', desc: 'Pneumònia bacteriana, no especificada', descEn: 'Bacterial pneumonia, unspecified', cat: 'Respiratori', validDP: true },
  { codi: 'I50.20', desc: 'Insuficiència cardíaca sistòlica (congestiva), no especificada', descEn: 'Systolic (congestive) heart failure, unspecified', cat: 'Cardiologia', validDP: true },
  { codi: 'K35.80', desc: 'Apendicitis aguda, no especificada', descEn: 'Acute appendicitis, unspecified', cat: 'Cirurgia General', validDP: true },
  { codi: 'S72.009A', desc: 'Fractura de part no especificada del coll de fèmur sense especificació de lateralitat, contacte inicial per fractura tancada', descEn: 'Fracture of unspecified part of unspecified neck of femur, initial encounter for closed fracture', cat: 'Traumatologia', validDP: true },
  { codi: 'S72.002A', desc: 'Fractura de part no especificada del coll de fèmur esquerre, contacte inicial per fractura tancada', descEn: 'Fracture of unspecified part of neck of left femur, initial encounter for closed fracture', cat: 'Traumatologia', validDP: true },
  { codi: 'C34.90', desc: 'Neoplàsia maligna de bronquis o pulmó', descEn: 'Malignant neoplasm of bronchus or lung', cat: 'Pneumologia', validDP: true },
  { codi: 'I63.9', desc: 'ICTUS isquèmic', descEn: 'Cerebral infarction, unspecified', cat: 'Neurologia', validDP: true },
  { codi: 'O82', desc: 'Admissió per part per cesària sense indicació', descEn: 'Admission for cesarean delivery without indication', cat: 'Ginecologia', validDP: true },
  { codi: 'E11.9', desc: 'Diabetis mellitus tipus 2 sense complicacions', descEn: 'Type 2 diabetes mellitus without complications', cat: 'Digestiu', validDP: false },
  { codi: 'N39.0', desc: 'Infecció de vies urinàries', descEn: 'Urinary tract infection, unspecified site', cat: 'Digestiu', validDP: true },
  { codi: 'M17.9', desc: 'Artrosi de genoll', descEn: 'Osteoarthritis of knee, unspecified', cat: 'Traumatologia', validDP: false },
  { codi: 'A09', desc: 'Gastroenteritis infecciosa', descEn: 'Infectious gastroenteritis and colitis', cat: 'Digestiu', validDP: true },
  { codi: 'J45.909', desc: 'Asma, no especificada', descEn: 'Asthma, unspecified', cat: 'Pneumologia', validDP: false },
  { codi: 'I21.9', desc: 'Infart agut de miocardi', descEn: 'Acute myocardial infarction, unspecified', cat: 'Cardiologia', validDP: true },
  { codi: 'K57.92', desc: 'Diverticulitis de colon sense perforació', descEn: 'Diverticulitis of colon without perforation', cat: 'Digestiu', validDP: true },
  { codi: 'N17.9', desc: 'Insuficiència renal aguda', descEn: 'Acute kidney failure, unspecified', cat: 'Digestiu', validDP: false },
  { codi: 'G40.909', desc: 'Epilèpsia, no especificada', descEn: 'Epilepsy, unspecified', cat: 'Neurologia', validDP: true },
  { codi: 'L03.90', desc: 'Cel·lulitis, no especificada', descEn: 'Cellulitis, unspecified', cat: 'Traumatologia', validDP: true },
  // Fals Amic #1 (Protocol V2.1): Z38 és un codi americà — prohibit com a DP al SNS espanyol.
  { codi: 'Z38.00', desc: 'Nounat únic nascut a l\'hospital (NO vàlid com a DP al SNS)', descEn: 'Single liveborn infant, born in hospital', cat: 'Pediatria', validDP: false }
];

export const PROCEDIMENT_CODES = [
  { codi: '0SRB0J9', desc: 'Substitució de l\'articulació de la cadera esquerra, obert, substitut sintètic, cementada', descEn: 'Total hip arthroplasty left, open, synthetic substitute, cemented', cat: 'Procediment Ortopèdic', validDP: false },
  { codi: '0SRB0JA', desc: 'Substitució de l\'articulació de la cadera esquerra, obert, substitut sintètic, no cementada', descEn: 'Total hip arthroplasty left, open, synthetic substitute, non-cemented', cat: 'Procediment Ortopèdic', validDP: false },
  { codi: '0SR90J9', desc: 'Substitució de l\'articulació de la cadera dreta, obert, substitut sintètic, cementada', descEn: 'Total hip arthroplasty right, open, synthetic substitute, cemented', cat: 'Procediment Ortopèdic', validDP: false },
  { codi: '0SRC0J9', desc: 'Substitució de l\'articulació del genoll dret, obert, substitut sintètic, cementada', descEn: 'Total knee arthroplasty right, open, synthetic substitute, cemented', cat: 'Procediment Ortopèdic', validDP: false }
];

// ═══ CODIS PARANY (soroll) PER AL CERCADOR CIM-10-ES ═══
// Codis plausibles però erronis per als 3 casos clínics de l'Extractor
export const NOISE_CIM10_CODES = [
  // Cas 1 - Traumatologia (Fractura fèmur esquerre S72.002A)
  { codi: 'S72.001A', desc: 'Fractura de part no especificada del coll de fèmur dret, contacte inicial', descEn: 'Fracture of neck of right femur, initial encounter', cat: 'Traumatologia', validDP: true },
  { codi: 'S72.109A', desc: 'Fractura de trocànter no especificada de fèmur, contacte inicial per fractura tancada', descEn: 'Unspecified trochanteric fracture of unspecified femur, initial encounter for closed fracture', cat: 'Traumatologia', validDP: true },
  { codi: 'S72.309A', desc: 'Fractura no especificada de diàfisi de fèmur, contacte inicial per fractura tancada', descEn: 'Unspecified fracture of shaft of unspecified femur, initial encounter for closed fracture', cat: 'Traumatologia', validDP: true },
  { codi: 'M84.452A', desc: 'Fractura patològica, fèmur esquerre, contacte inicial per fractura', descEn: 'Pathological fracture, left femur, initial encounter for fracture', cat: 'Traumatologia', validDP: true },
  { codi: 'S72.002B', desc: 'Fractura de coll de fèmur esquerre, contacte inicial per fractura oberta tipus I, II o NEOM', descEn: 'Fracture of neck of left femur, initial encounter for open fracture type I or II', cat: 'Traumatologia', validDP: false },

  // Cas 2 - Pneumologia (Pneumònia bacteriana J15.9)
  { codi: 'J18.9', desc: 'Pneumònia no especificada (organisme no especificat)', descEn: 'Pneumonia, unspecified organism', cat: 'Respiratori', validDP: true },
  { codi: 'J15.8', desc: 'Pneumònia bacteriana deguda a altres bacteris especificats', descEn: 'Bacterial pneumonia due to other specified bacteria', cat: 'Respiratori', validDP: true },
  { codi: 'J44.0', desc: 'MPOC amb infecció aguda del tracte respiratori inferior', descEn: 'COPD with acute lower respiratory infection', cat: 'Respiratori', validDP: true },
  { codi: 'J10.01', desc: 'Gripe amb pneumònia deguda al mateix tipus de virus identificat', descEn: 'Influenza with pneumonia due to identified influenza virus, same type', cat: 'Respiratori', validDP: true },
  { codi: 'R05.9', desc: 'Tos, no especificada', descEn: 'Cough, unspecified', cat: 'Respiratori', validDP: false },
  { codi: 'R50.9', desc: 'Febre, no especificada', descEn: 'Fever, unspecified', cat: 'Respiratori', validDP: false },

  // Cas 3 - Neurologia (ICTUS isquèmic I63.9)
  { codi: 'I67.9', desc: 'Malaltia cerebrovascular, no especificada', descEn: 'Cerebrovascular disease, unspecified', cat: 'Neurologia', validDP: true },
  { codi: 'I63.89', desc: 'Altres infarts cerebrals (causes especificades)', descEn: 'Other cerebral infarction', cat: 'Neurologia', validDP: true },
  { codi: 'G45.9', desc: 'Atac isquèmic transitori, no especificat', descEn: 'Transient cerebral ischemic attack, unspecified', cat: 'Neurologia', validDP: true },
  { codi: 'I61.9', desc: 'Hemorràgia intracerebral, no especificada', descEn: 'Nontraumatic intracerebral hemorrhage, unspecified', cat: 'Neurologia', validDP: true },
  { codi: 'R20.0', desc: 'Anestèsia cutània (pèrdua de sensibilitat)', descEn: 'Anesthesia of skin', cat: 'Neurologia', validDP: false },
];

export const NOISE_PROCEDIMENT_CODES = [
  { codi: '0SG00AJ', desc: 'Fusió de la columna lumbar, via oberta, amb dispositiu de fusió intersomàtic (abordatge posterior, columna anterior)', descEn: 'Lumbar spinal fusion, interbody fusion device, posterior approach, anterior column, open approach', cat: 'Procediment Ortopèdic', validDP: false },
  { codi: '0SRE0J9', desc: 'Reparació de l\'articulació de la cadera esquerra, obert', descEn: 'Repair of left hip joint, open approach', cat: 'Procediment Ortopèdic', validDP: false },
  { codi: '0SRE0JA', desc: 'Reparació de l\'articulació de la cadera dreta, obert', descEn: 'Repair of right hip joint, open approach', cat: 'Procediment Ortopèdic', validDP: false },
  { codi: '0LRS0JZ', desc: 'Substitució del tendó del turmell dret amb substitut sintètic, abordatge obert', descEn: 'Replacement of right ankle tendon, synthetic substitute, open approach', cat: 'Procediment Ortopèdic', validDP: false },
];

// ═══ GENERADORS CMBD-HA 2026 ═══

function generarCodiProcedencia(diagPrincipal: string): Procedencia2026 {
  const codisUrgents = ['S', 'T', 'I21', 'I22', 'I63', 'I64', 'J15', 'J18', 'K35', 'K36', 'R10', 'R07'];
  const codisConsulta = ['E11', 'I10', 'J44', 'I50', 'C', 'Z51'];
  const codisUCI = ['I21', 'I22', 'I63', 'I64', 'J96', 'N17', 'R57'];
  const codisTrasllat = ['G30', 'G20', 'I50', 'N18'];
  if (codisUCI.some(c => diagPrincipal.startsWith(c))) return Math.random() < 0.7 ? 'UCI' : 'URGENCIES';
  if (codisUrgents.some(c => diagPrincipal.startsWith(c))) return 'URGENCIES';
  if (codisConsulta.some(c => diagPrincipal.startsWith(c))) return Math.random() < 0.6 ? 'CONSULTA_EXTERNA' : 'DOMICILI';
  if (codisTrasllat.some(c => diagPrincipal.startsWith(c))) return Math.random() < 0.5 ? 'TRASLLAT_HOSPITAL' : 'SOCIOSANITARI';
  return Math.random() < 0.7 ? 'URGENCIES' : 'DOMICILI';
}

function generarTipusAltaDetallat(tipusAlta: 'domicili' | 'trasllat' | 'defunció' | 'altres', edat: number, diagPrincipal: string): TipusAltaDetallat2026 {
  if (tipusAlta === 'domicili') {
    if (edat > 65 && Math.random() < 0.1) return 'HOSPITALITZACIO_DOMICILI';
    return 'DOMICILI';
  }
  if (tipusAlta === 'trasllat') {
    if (edat > 75 && (diagPrincipal.startsWith('G30') || diagPrincipal.startsWith('G20'))) return 'TRASLLAT_SOCIOSANITARI';
    return Math.random() < 0.6 ? 'TRASLLAT_HOSPITAL' : 'TRASLLAT_SOCIOSANITARI';
  }
  if (tipusAlta === 'defunció') return 'DEFUNCIO';
  return Math.random() < 0.8 ? 'VOLUNTARIA_AMB_RISC' : 'FUGA';
}

function generarGrauDependencia(edat: number, diagPrincipal: string, secondaryCodes: string[]): GrauDependencia2026 {
  const totsDiag = [diagPrincipal, ...secondaryCodes];
  const codisCronics = ['I50', 'E11', 'J44', 'N18', 'G30', 'G20', 'I10'];
  const numCronics = totsDiag.filter(d => codisCronics.some(c => d.startsWith(c))).length;
  if (edat > 80 && numCronics >= 2) return (['G2', 'G3', 'G2', 'G1'] as GrauDependencia2026[])[Math.floor(Math.random() * 4)];
  if (edat > 65 && numCronics >= 1) return (['G0', 'G1', 'G2', 'G1'] as GrauDependencia2026[])[Math.floor(Math.random() * 4)];
  if (edat > 65) return (['G0', 'G1', 'G0'] as GrauDependencia2026[])[Math.floor(Math.random() * 3)];
  return (['G0', 'G0', 'G0', 'G1'] as GrauDependencia2026[])[Math.floor(Math.random() * 4)];
}

function generarCodiZBS(): string { return ZBS_VALIDES_CATALUNYA[Math.floor(Math.random() * ZBS_VALIDES_CATALUNYA.length)]; }

function generarCodiABS(): string { return ABS_VALIDES_CATALUNYA[Math.floor(Math.random() * ABS_VALIDES_CATALUNYA.length)]; }

function generarSituacioEspecial(diagPrincipal: string, edat: number): SituacioEspecial2026 {
  if (['T74.0', 'T74.1', 'T74.2', 'T74.3', 'T74.9'].some(c => diagPrincipal.startsWith(c))) return 'VIOLENCIA_MASCLISTA';
  if (edat < 18 && Math.random() < 0.15) return 'MENOR_TUTELA';
  if ((diagPrincipal.startsWith('B20') || diagPrincipal.startsWith('F')) && Math.random() < 0.2) return 'SENSIBILITAT_CLINICA';
  return 'CAP';
}

function esCronicComplex(diagnostics: string[]): boolean {
  const codis = ['I50', 'E11', 'J44', 'N18', 'G30', 'G20'];
  return diagnostics.filter(d => codis.some(c => d.startsWith(c))).length >= 2;
}
void esCronicComplex; // referenced by seed generator

// Seed generator function
export async function seedDatabase(onProgress?: (progress: number) => void) {
  // Check if patients are already populated
  const patientCount = await db.patients.count();
  if (patientCount > 0) {
    if (onProgress) onProgress(100);
    return;
  }

  if (onProgress) onProgress(5);

  // 1. Generate Patients (500)
  const seededPatients: Patient[] = [];
  for (let i = 0; i < 500; i++) {
    const isMale = Math.random() > 0.5;
    const nom = NOMS[i % NOMS.length];
    const cognoms = `${COGNOMS[i % COGNOMS.length]} ${COGNOMS[(i + 7) % COGNOMS.length]}`;
    
    // Date of Birth: 1940 to 2024
    const ageInMs = Math.random() * (80 * 365 * 24 * 60 * 60 * 1000);
    const dob = new Date(new Date(2026, 4, 25).getTime() - ageInMs);
    const dobStr = dob.toISOString().split('T')[0];

    // CIP sintètic de 14 caràcters (4 lletres + sexe + YYMMDD + 3 de control): vegeu lib/idValidators
    const cognomsSplit = cognoms.split(' ');
    const sip = generateSyntheticCip(i);

    const nhcNum = String(10000 + i).padStart(5, '0');
    const nhc = `H2026-${nhcNum}`;

    // DNI sintètic amb lletra de control real (mòdul 23): vegeu lib/idValidators
    const dni = generateSyntheticDni(i);

    const municipiObj = MUNICIPIS[i % MUNICIPIS.length];
    const cp = String(parseInt(municipiObj.cp) + (i % 5));

    const phone = `+34 6${String(Math.floor(10000000 + Math.random() * 90000000))}`;
    const email = `${nom.toLowerCase()}.${cognomsSplit[0].toLowerCase()}@simulat.cat`;

    const mutua: 'CatSalut' | 'MUFACE' | 'Privada' = i % 10 < 8 ? 'CatSalut' : i % 10 === 8 ? 'MUFACE' : 'Privada';
    
    const allergies = i % 8 === 0 ? ['Penicil·lina'] : i % 12 === 0 ? ['Lactosa', 'Contrast iodat'] : [];
    
    const alertes: Patient['alertes'] = [];
    if (i % 15 === 0) {
      alertes.push({ tipus: 'biològic', descripcio: 'Risc de contagi microbiològic elevat (MRSA)' });
    }
    if (i % 25 === 0) {
      alertes.push({ tipus: 'social', descripcio: 'Necessita acompanyant permanent, vulnerabilitat' });
    }

    seededPatients.push({
      nhc,
      sip,
      dni,
      nom,
      cognoms,
      dataNaixement: dobStr,
      sexe: isMale ? 'M' : 'F',
      adreca: {
        carrer: CARRERS[i % CARRERS.length] + `, ${Math.floor(1 + Math.random() * 120)}`,
        municipi: municipiObj.nom,
        cp,
        provincia: municipiObj.prov
      },
      contacte: {
        telefon: phone,
        email,
        personaReferent: i % 3 === 0 ? `Familiar direct` : undefined
      },
      mutua,
      allergies,
      alertes
    });
  }

  await db.patients.bulkAdd(seededPatients);
  if (onProgress) onProgress(20);

  // 2. Generate Beds (80: 4 Floors x 20 beds)
  const seededBeds: Bed[] = [];
  const floors = [1, 2, 3, 4];
  const rooms = ['101', '102', '103', '104', '105', '106', '107', '108', '109', '110'];
  const bedNames = ['A', 'B'];

  let bedCounter = 0;
  for (const floor of floors) {
    const service = SERVICES[(floor - 1) % SERVICES.length];
    for (const room of rooms) {
      for (const bedName of bedNames) {
        const id = `P${floor}-${room}-${bedName}`;
        
        // Bed Status allocation
        let status: Bed['status'] = 'lliure';
        let patientNhc: string | undefined;
        let admissionDate: string | undefined;

        const rand = Math.random();
        if (rand < 0.6) {
          status = 'ocupat';
          patientNhc = seededPatients[bedCounter % seededPatients.length].nhc;
          admissionDate = new Date(2026, 4, 15 + (bedCounter % 10)).toISOString().split('T')[0];
        } else if (rand < 0.7) {
          status = 'neteja';
        } else if (rand < 0.8) {
          status = 'reservat';
          patientNhc = seededPatients[(bedCounter + 250) % seededPatients.length].nhc;
        } else if (rand < 0.85) {
          status = 'bloquejat';
        } else if (rand < 0.9) {
          status = 'aïllament';
          patientNhc = seededPatients[(bedCounter + 120) % seededPatients.length].nhc;
          admissionDate = new Date(2026, 4, 20).toISOString().split('T')[0];
        }

        seededBeds.push({
          id,
          floor,
          room,
          bedName,
          status,
          service,
          patientNhc,
          admissionDate
        });
        bedCounter++;
      }
    }
  }
  await db.beds.bulkAdd(seededBeds);
  if (onProgress) onProgress(35);

  // 3. Generate Historical Episodes & Clinical Documents (1,200 episodes, 3,500 documents)
  const seededDocuments: ClinicalDocument[] = [];
  const seededCMBD: CMBDRecord[] = [];
  
  let docCount = 0;

  for (let ep = 0; ep < 1200; ep++) {
    const patient = seededPatients[ep % seededPatients.length];
    const service = SERVICES[ep % SERVICES.length];
    
    // Logical date selection
    const epDaysAgo = 10 + Math.floor(Math.random() * 700); // last 2 years
    const ingresDate = new Date(new Date(2026, 4, 25).getTime() - (epDaysAgo * 24 * 60 * 60 * 1000));
    const ingresStr = ingresDate.toISOString().split('T')[0];

    const stay = 2 + Math.floor(Math.random() * 10);
    const altaDate = new Date(ingresDate.getTime() + (stay * 24 * 60 * 60 * 1000));
    const altaStr = altaDate.toISOString().split('T')[0];

    const codeObj = CIM10_CODES[ep % CIM10_CODES.length];
    const diagPrincipal = codeObj.codi;

    const secondaryCodes: string[] = [];
    if (ep % 2 === 0) {
      secondaryCodes.push(CIM10_CODES[(ep + 3) % CIM10_CODES.length].codi);
    }
    if (ep % 4 === 0) {
      secondaryCodes.push(CIM10_CODES[(ep + 7) % CIM10_CODES.length].codi);
    }

    const procPrincipal = (() => {
      const cat = codeObj.cat;
      if (cat === 'Traumatologia') {
        // Procediment coherent amb el diagnòstic traumatològic
        const codi = codeObj.codi;
        if (codi.startsWith('M17')) return '0SRC0J9'; // Artrosi genoll → pròtesi genoll
        if (codi.startsWith('S72')) return ep % 2 === 0 ? '0SRB0J9' : '0SR90J9'; // Fractura fèmur → cadera esq/dreta
        if (codi.startsWith('L03')) return undefined; // Cel·lulitis → tractament mèdic, no quirúrgic
        return ep % 3 === 0 ? '0SRB0J9' : '0SRC0J9';
      }
      if (cat === 'Cirurgia General') {
        // Podria tenir procediment quirúrgic abdominal (no tenim codis SCP abdominals al cercador)
        return undefined;
      }
      // Altres categories: sense procediment (tractament mèdic)
      return undefined;
    })();

    const episodeId = `EP-2026-${String(ep + 10000)}`;

    // Create HCE Documents for this episode
    // Document 1: Full d'Ingrés
    const docIngres: ClinicalDocument = {
      id: `DOC-${String(docCount++).padStart(5, '0')}`,
      patientNhc: patient.nhc,
      episodeId,
      type: 'ingrés',
      title: 'Full d\'ingrés hospitalari programat/urgent',
      date: ingresStr,
      author: 'Admisions - Hospital Blanxart',
      content: `Pacient ingresa en data ${ingresStr} en servei de ${service}. Motiu clínic: ${codeObj.desc}. Constants inicials correctes.`,
      archiveStatus: epDaysAgo > 300 ? 'passiu' : 'actiu'
    };
    seededDocuments.push(docIngres);

    // Document 2: Evolució Infermera
    const docEvol: ClinicalDocument = {
      id: `DOC-${String(docCount++).padStart(5, '0')}`,
      patientNhc: patient.nhc,
      episodeId,
      type: 'evolució_infermera',
      title: 'Evolució diària d\'infermeria',
      date: new Date(ingresDate.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      author: 'DUI - Infermeria Planta',
      content: `Pacient estable. Tolera dieta. Control de constants correcte. Prescripció administrada sense incidències.`,
      archiveStatus: epDaysAgo > 300 ? 'passiu' : 'actiu'
    };
    seededDocuments.push(docEvol);

    // Document 3: Consentiment
    if (ep % 2 === 0) {
      const docCons: ClinicalDocument = {
        id: `DOC-${String(docCount++).padStart(5, '0')}`,
        patientNhc: patient.nhc,
        episodeId,
        type: 'consentiment',
        title: 'Consentiment informat de cirurgia/proves',
        date: ingresStr,
        author: 'Metge Adjunt - Hospital Blanxart',
        content: `Pacient informat dels riscos de la intervenció associada a ${codeObj.desc}. Signatura obtinguda digitalment.`,
        archiveStatus: epDaysAgo > 300 ? 'passiu' : 'actiu'
      };
      seededDocuments.push(docCons);
    }

    // Document 4: Informe d'Alta (Epícrisi)
    const docAlta: ClinicalDocument = {
      id: `DOC-${String(docCount++).padStart(5, '0')}`,
      patientNhc: patient.nhc,
      episodeId,
      type: 'alta',
      title: 'Informe d\'Alta Clínic - Epícrisi',
      date: altaStr,
      author: 'Cap de Servei - ' + service,
      content: `Resum clínic: Pacient amb diagnòstic de ${codeObj.desc}. Ha rebut tractament antibiòtic/analgèsic i evolució favorable. Diagnòstic principal: ${codeObj.desc} (Codi: ${diagPrincipal}). Alta a domicili.`,
      archiveStatus: epDaysAgo > 300 ? 'passiu' : 'actiu'
    };
    seededDocuments.push(docAlta);

    // Seed CMBD records (800 records out of 1200 episodes)
    if (ep < 800) {
      const pesGRD = 0.85 + (ep % 5) * 0.45; // Weight values
      const grupGRD = `GRD-${Math.floor(100 + (ep % 200))}`;
      
      const dobYear = parseInt(patient.dataNaixement.split('-')[0]);
      const ingresYear = parseInt(ingresStr.split('-')[0]);

      seededCMBD.push({
        id: `CMBD-2026-${String(ep + 10000)}`,
        nhc: patient.nhc,
        centreCodi: 'HBLX',
        dataIngres: ingresStr,
        dataAlta: altaStr,
        tipusAlta: ep % 15 === 0 ? 'trasllat' : ep % 50 === 0 ? 'defunció' : 'domicili',
        diagnosticPrincipal: diagPrincipal,
        diagnosticsSecundaris: secondaryCodes,
        procedimentPrincipal: procPrincipal,
        procedimentsSecundaris: [],
        sexe: patient.sexe,
        edatIngres: ingresYear - dobYear,
        cpResidencia: patient.adreca.cp,
        pesGRD,
        grupGRD,
        // 🆕 CAMPS CMBD-HA 2026
        codiProcedencia: generarCodiProcedencia(diagPrincipal),
        tipusAltaDetallat: (() => {
          const tipus = ep % 15 === 0 ? 'trasllat' : ep % 50 === 0 ? 'defunció' : 'domicili';
          const edat = ingresYear - dobYear;
          const detallat = generarTipusAltaDetallat(tipus, edat, diagPrincipal);
          const dependencia = generarGrauDependencia(edat, diagPrincipal, secondaryCodes);
          return dependencia === 'G3' && detallat === 'HOSPITALITZACIO_DOMICILI' ? 'TRASLLAT_SOCIOSANITARI' : detallat;
        })(),
        grauDependencia: generarGrauDependencia(ingresYear - dobYear, diagPrincipal, secondaryCodes),
        codiZBS: generarCodiZBS(),
        codiABS: generarCodiABS(),
        situacioEspecial: generarSituacioEspecial(diagPrincipal, ingresYear - dobYear)
      });
    }
  }

  // Slice documents to cap around 3500 items cleanly
  await db.clinicalDocuments.bulkAdd(seededDocuments.slice(0, 3500));
  await db.cmbdRecords.bulkAdd(seededCMBD);
  if (onProgress) onProgress(65);

  // 4. Generate Patient Complaints (150)
  const seededComplaints: Complaint[] = [];
  const channels: Complaint['channel'][] = ['presencial', 'telefonic', 'web', 'bustia'];
  const compTypes: Complaint['type'][] = ['assistencial', 'administrativa', 'hostalera', 'informacio'];
  const compStatuses: Complaint['status'][] = ['registrada', 'en_tramit', 'resolta', 'tancada'];

  for (let c = 0; c < 150; c++) {
    const patient = seededPatients[c % seededPatients.length];
    const service = SERVICES[c % SERVICES.length];
    
    const daysAgo = 5 + Math.floor(Math.random() * 200);
    const date = new Date(new Date(2026, 4, 25).getTime() - (daysAgo * 24 * 60 * 60 * 1000)).toISOString().split('T')[0];

    const severity = 1 + (c % 5);
    const status = compStatuses[c % compStatuses.length];

    seededComplaints.push({
      id: `RECL-2026-${String(c + 100).padStart(4, '0')}`,
      patientNhc: patient.nhc,
      date,
      channel: channels[c % channels.length],
      type: compTypes[c % compTypes.length],
      service,
      severity,
      status,
      description: `Reclamació referent a retards en el servei de ${service}. El pacient manifesta insatisfacció amb l'espera acumulada de més de dues hores abans de ser atès pel personal facultatiu.`,
      response: status === 'resolta' || status === 'tancada' ? 'Es respon oficialment demanant disculpes al pacient i explicant que es reestructuraran les agendes d\'aquell dia. Resolució formal acceptada.' : undefined,
      resolutionDate: status === 'resolta' || status === 'tancada' ? new Date(new Date(date).getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] : undefined
    });
  }
  await db.complaints.bulkAdd(seededComplaints);
  if (onProgress) onProgress(80);

  // 5. Generate Academic Missions (30)
  const seededMissions: Mission[] = [
    // Bronze
    { id: 'B1', titol: 'Primer Ingrés', descripcio: 'Registra un nou pacient a la base de dades d\'Admissions.', dificultat: 'bronze', linia: 'comu', estat: 'activa', puntuacio: 50, pistes: ['Vés al mòdul Admissions -> Nou Pacient', 'Omple el formulari i valida el CIP'] },
    { id: 'B2', titol: 'Cita Urgent', descripcio: 'Programa una cita ambulatòria prioritària per a Cardiologia.', dificultat: 'bronze', linia: 'comu', estat: 'activa', puntuacio: 50, pistes: ['Vés a Citacions -> Crear Cita', 'Selecciona prioritat Preferent'] },
    { id: 'B3', titol: 'Llit Disponible', descripcio: 'Troba i assigna un llit lliure de Traumatologia.', dificultat: 'bronze', linia: 'comu', estat: 'activa', puntuacio: 50, pistes: ['Consulta el mapa de llits actiu', 'Drag-and-drop o clic al llit lliure'] },
{ id: 'B4', titol: 'Codi Bàsic', descripcio: 'Identifica i assigna el codi CIM-10-ES corresponent al diagnòstic principal d\'un informe d\'alta.', dificultat: 'bronze', linia: 'A', estat: 'activa', puntuacio: 50, pistes: ['Vés al mòdul de Codificació i obre l\'Extractor de Diagnòstics', 'Llegeix atentament l\'informe clínic per identificar el diagnòstic principal', 'Utilitza el cercador CIM-10-ES per trobar el codi que descriu el motiu d\'ingrés'] },
    { id: 'B5', titol: 'Alta a Domicili', descripcio: 'Completa el flux de signar alta clínica a domicili.', dificultat: 'bronze', linia: 'comu', estat: 'activa', puntuacio: 60, pistes: ['Obre HCE del pacient ingressat', 'Genera l\'informe d\'alta hospitalària'] },
    { id: 'B6', titol: 'Recuperació HCE', descripcio: 'Troba l\'arxiu clínic històric d\'un pacient ingressat fa 25 anys.', dificultat: 'bronze', linia: 'B', estat: 'bloquejada', puntuacio: 60, pistes: ['Vés a l\'Arxiu passiu o històric', 'Aplica la Llei 21/2000 catalana (15 anys per a dades rellevants)'] },
    { id: 'B7', titol: 'Consentiment Informat', descripcio: 'Valida un consentiment informat de cirurgia major.', dificultat: 'bronze', linia: 'B', estat: 'bloquejada', puntuacio: 65, pistes: ['Cerca al catàleg el document corresponent', 'Revisa la signatura del document'] },
    { id: 'B8', titol: 'Anonimització Individual', descripcio: 'Aplica el protocol d\'anonimització a un registre clínic.', dificultat: 'bronze', linia: 'comu', estat: 'bloquejada', puntuacio: 70, pistes: ['Obre l\'anonimitzador RGPD', 'Ofusca NHC i dades de contacte'] },
    { id: 'B9', titol: 'Registre de Queixa', descripcio: 'Registra correctament una incidència per demora al servei.', dificultat: 'bronze', linia: 'D', estat: 'bloquejada', puntuacio: 70, pistes: ['Vés a Atenció al Pacient -> Queixes', 'Emplena els indicadors de gravetat'] },
    { id: 'B10', titol: 'Lectura Fàcil Bàsica', descripcio: 'Adapta a lectura fàcil les recomanacions post-alta d\'urgències.', dificultat: 'bronze', linia: 'D', estat: 'bloquejada', puntuacio: 75, pistes: ['Obre la secció de Materials en Lectura Fàcil', 'Utilitza el validador d\'accessibilitat'] },
    
    // Silver
    { id: 'S1', titol: 'El Pacient Complex', descripcio: 'Codifica un alta amb 1 diagnòstic principal i 4 secundaris.', dificultat: 'plata', linia: 'A', estat: 'bloquejada', puntuacio: 120, pistes: ['Revisa la seqüència correctament', 'Codi principal primer, secundaris després'] },
    { id: 'S2', titol: 'Arxiu Històric 1998', descripcio: 'Localitza i demana préstec d\'un expedient físic de 1998.', dificultat: 'plata', linia: 'B', estat: 'bloquejada', puntuacio: 120, pistes: ['Entra a Arxiu Passiu', 'Registra el préstec documental'] },
    { id: 'S3', titol: 'Derivació Interhospitalària', descripcio: 'Gestiona la transferència simulada d\'un pacient de l\'ICS.', dificultat: 'plata', linia: 'comu', estat: 'bloquejada', puntuacio: 130, pistes: ['Genera l\'informe de derivació correcte', 'Assigna centre receptor autoritzat'] },
    { id: 'S4', titol: 'Error de Codificació', descripcio: 'Troba l\'error en la seqüenciació d\'un pacient amb sepsis.', dificultat: 'plata', linia: 'A', estat: 'bloquejada', puntuacio: 130, pistes: ['Codi de sepsis requereix focus associat', 'Valida utilitzant el Sequence Checker'] },
    { id: 'S5', titol: 'Queixa Greu', descripcio: 'Resol un expedient de reclamació de negligència administrativa.', dificultat: 'plata', linia: 'D', estat: 'bloquejada', puntuacio: 140, pistes: ['Envia una resposta simulant anàlisi legal', 'Tanca la incidència amb NPS simulador'] },
    { id: 'S6', titol: 'Auditoria de Seguretat', descripcio: 'Detecta accessos de metges a fitxes fora del seu servei.', dificultat: 'plata', linia: 'comu', estat: 'bloquejada', puntuacio: 140, pistes: ['Revisa els Logs d\'Auditoria RGPD', 'Filtra per usuaris i alertes de servei'] },
    { id: 'S7', titol: 'Neteja de Dades', descripcio: 'Executa neteja de dates de naixement incorrectes al CMBD.', dificultat: 'plata', linia: 'C', estat: 'bloquejada', puntuacio: 150, pistes: ['Obre el validador CMBD', 'Filtra errors de edat impossible'] },
    { id: 'S8', titol: 'Explotació CMBD', descripcio: 'Exporta el fitxer CMBD de l\'últim mes validat pel CatSalut.', dificultat: 'plata', linia: 'C', estat: 'bloquejada', puntuacio: 150, pistes: ['Genera fitxer de sortida des de CMBD', 'Exporta en format oficial JSON/CSV'] },
    { id: 'S9', titol: 'Digitalització HCE', descripcio: 'Puja un consentiment en paper i executa simulador d\'OCR.', dificultat: 'plata', linia: 'B', estat: 'bloquejada', puntuacio: 160, pistes: ['Fes clic a Digitalitzar document', 'Insereix el document obtingut a HCE'] },
    { id: 'S10', titol: 'Accessibilitat LF', descripcio: 'Redacta un full de drets i deures en format LF validat.', dificultat: 'plata', linia: 'D', estat: 'bloquejada', puntuacio: 160, pistes: ['Assegura que l\'índex de lectura Flesch és > 60', 'Simplifica vocabulari sanitari complex'] },

    // Gold
    { id: 'G1', titol: 'Dia d\'Urgències (Simulació)', descripcio: 'Gestiona l\'admissió de 20 pacients de cop sota pressió.', dificultat: 'or', linia: 'comu', estat: 'bloquejada', puntuacio: 300, pistes: ['Organitza els llits ràpidament', 'Controla l\'espera i les alertes biològiques'] },
    { id: 'G2', titol: 'Auditoria CMBD Anual', descripcio: 'Revisa 50 registres i corregeix incongruències de codificació.', dificultat: 'or', linia: 'C', estat: 'bloquejada', puntuacio: 300, pistes: ['Vés al Dashboard de validació CMBD', 'Soluciona errors obstètrics de pacients homes'] },
    { id: 'G3', titol: 'Projecte Línia A (Codificació)', descripcio: 'Cas complet d\'avaluació i optimització de GRD de l\'hospital.', dificultat: 'or', linia: 'A', estat: 'bloquejada', puntuacio: 350, pistes: ['Revisa els codis de major complexitat clínica', 'Determina els pesos de finançament CatSalut'] },
    { id: 'G4', titol: 'Pla de Purga Digital (Línia B)', descripcio: 'Organitza i valida la digitalització de 100 HCE antigues.', dificultat: 'or', linia: 'B', estat: 'bloquejada', puntuacio: 350, pistes: ['Fes l\'estudi de purgues de dades d\'arxiu passiu', 'Aplica la Llei 21/2000 (15 anys per a dades rellevants, 5 per a la resta)'] },
    { id: 'G5', titol: 'Crisi RGPD (Bretxa)', descripcio: 'Gestiona la filtració simulada de dades d\'un VIP.', dificultat: 'or', linia: 'comu', estat: 'bloquejada', puntuacio: 350, pistes: ['Activa el protocol de bretxa de seguretat', 'Fes la notificació formal a l\'APDCAT'] },
    { id: 'G6', titol: 'Optimització Línia C', descripcio: 'Dissenya el quadre de comandament econòmic GRD de Blanxart.', dificultat: 'or', linia: 'C', estat: 'bloquejada', puntuacio: 400, pistes: ['Configura els Recharts amb l\'estimació tarifària', 'Presenta a Direcció amb ràtio d\'ocupació'] },
    { id: 'G7', titol: 'Humanització Línia D', descripcio: 'Circuit integral de queixes, satisfacció i drets del pacient.', dificultat: 'or', linia: 'D', estat: 'bloquejada', puntuacio: 400, pistes: ['Analitza enquestes PLIR', 'Implanta materials adaptats en Lectura Fàcil'] },
    { id: 'G8', titol: 'Bilingüisme Professional', descripcio: 'Completa 10 activitats en anglès mèdic (Glossari DAS).', dificultat: 'or', linia: 'comu', estat: 'bloquejada', puntuacio: 400, pistes: ['Revisa la traducció del glossari sanitari', 'Completar HCE en terminologia tècnica anglesa'] },
    { id: 'G9', titol: 'Certificació de Destrucció', descripcio: 'Genera el certificat oficial de destrucció de fitxers clínics.', dificultat: 'or', linia: 'comu', estat: 'bloquejada', puntuacio: 450, pistes: ['Assegura que l\'anonimitzador RGPD està registrat', 'Signa el document de responsabilitat del DAS'] },
    { id: 'G10', titol: 'Examen Final DAS', descripcio: 'Prova de simulació integradora final del CFGS DAS.', dificultat: 'or', linia: 'comu', estat: 'bloquejada', puntuacio: 500, pistes: ['Completar 3 circuits complets del pacient', 'Obtenir 0 errors a l\'auditoria CMBD'] }
  ];
  await db.missions.bulkAdd(seededMissions);

  // 6. Generate Achievements (20 badges)
  const seededAchievements: Achievement[] = [
    { id: 'A1', titol: 'Primer dia a l\'Hospital', descripcio: 'Has iniciat el teu camí de pràctiques simulades a Blanxart.', icona: 'Stethoscope', desbloquejat: true, dataDesbloqueig: new Date().toISOString() },
    { id: 'A2', titol: '100 Pacients registrats', descripcio: 'Has superat el registre de 100 fitxes de pacient d\'admissió.', icona: 'Users', desbloquejat: false },
    { id: 'A3', titol: 'Codificador Expert', descripcio: 'Has completat 50 codificacions sense cap errada.', icona: 'Binary', desbloquejat: false },
    { id: 'A4', titol: 'Data Scientist DAS', descripcio: 'Has dissenyat 5 quadres de comandament actius de BI.', icona: 'BarChart3', desbloquejat: false },
    { id: 'A5', titol: 'Guardià del RGPD', descripcio: 'Has anonimitzat amb èxit 50 històries clíniques.', icona: 'ShieldAlert', desbloquejat: false },
    { id: 'A6', titol: 'Campió d\'Accessibilitat', descripcio: 'Has adaptat i validat 10 documents a Lectura Fàcil.', icona: 'Accessibility', desbloquejat: false },
    { id: 'A7', titol: 'Bilingüe Professional', descripcio: 'Has resolt 10 escenaris clínics completament en anglès.', icona: 'Languages', desbloquejat: false },
    { id: 'A8', titol: 'Excel·lència DAS', descripcio: 'Has desbloquejat i completat totes les missions de nivell Or.', icona: 'Award', desbloquejat: false },
    { id: 'A9', titol: 'Admissions Master', descripcio: 'Has resolt el 100% de la llista d\'espera de consultes.', icona: 'Calendar', desbloquejat: false },
    { id: 'A10', titol: 'Hospitality Hero', descripcio: 'Has gestionat 20 reclamacions amb resolució ràpida.', icona: 'MessageSquare', desbloquejat: false },
    { id: 'A11', titol: 'Arxiver Sènior', descripcio: 'Has arxivat digitalment un lot sencer de 100 documents.', icona: 'Archive', desbloquejat: false },
    { id: 'A12', titol: 'Gestor de Llits', descripcio: 'Has optimitzat l\'ocupació de llits de l\'hospital al 95%.', icona: 'Bed', desbloquejat: false },
    { id: 'A13', titol: 'Auditor Acreditat', descripcio: 'Has auditat amb èxit 50 històries per a l\'alta d\'urgències.', icona: 'CheckSquare', desbloquejat: false },
    { id: 'A14', titol: 'GRD Master', descripcio: 'Has coordinat l\'explotació econòmica d\'un servei sencer.', icona: 'DollarSign', desbloquejat: false },
    { id: 'A15', titol: 'Paper Zero', descripcio: 'Has assolit el 100% d\'històries clíniques digitalitzades.', icona: 'FileDigit', desbloquejat: false },
    { id: 'A16', titol: 'Humanitzador de Salut', descripcio: 'Has redactat documents que assoleixen un Flesch > 75.', icona: 'Smile', desbloquejat: false },
    { id: 'A17', titol: 'Celeritat Administrativa', descripcio: 'Has admès un pacient d\'urgència en menys de 30 segons.', icona: 'Zap', desbloquejat: false },
    { id: 'A18', titol: 'Seguretat de Dades', descripcio: 'Has evitat i tancat una bretxa de seguretat sense pèrdues.', icona: 'Lock', desbloquejat: false },
    { id: 'A19', titol: 'Líder d\'Equip', descripcio: 'Has cooperat amb els teus companys en el mode Projecte.', icona: 'Users2', desbloquejat: false },
    { id: 'A20', titol: 'Graduat Honorari', descripcio: 'Has tancat correctament l\'Examen Final DAS.', icona: 'GraduationCap', desbloquejat: false }
  ];
  await db.achievements.bulkAdd(seededAchievements);
  if (onProgress) onProgress(95);

  // 7. Seed Settings (Active User, Language, etc.)
  await db.settings.bulkPut([
    { key: 'userRole', value: 'DAS' },
    { key: 'activeLanguage', value: 'ca' },
    { key: 'educationalMode', value: 'learning' },
    { key: 'currentScore', value: 50 },
    { key: 'activeMissionId', value: 'B1' },
    { key: 'easyReadMode', value: false },
    { key: 'ocrCount', value: 0 },
    { key: 'carbonSaved', value: 0 },
    { key: 'digitalitzacions', value: '[]' }
  ]);

  // 8. Seed anomalous audit log for forensic analysis (MP1665)
  await db.auditLogs.add({
    timestamp: new Date(2026, 4, 25, 10, 25, 44).toISOString(),
    userId: 'Dr. Martínez (Cirurgia General)',
    action: 'READ',
    resource: 'hce',
    resourceId: 'H2026-00042',
    details: '🔴 ALERTA D\'ANOMALIA: Accés no autoritzat a HCE de Pediatria des de IP 192.168.3.88 (fora de la Xarxa Blanxart). Metge de Cirurgia General accedeix a registre pediàtric sense justificació clínica. Possible bretxa de seguretat.',
    ip: '192.168.3.88'
  });

  if (onProgress) onProgress(100);
}
