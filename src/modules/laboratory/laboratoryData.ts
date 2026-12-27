export interface LabParameter {
  name: string;
  unit: string;
  refLow: string;
  refHigh: string;
}

export interface LabPanel {
  id: string;
  name: string;
  description: string;
  parameters: LabParameter[];
}

// Panels analítics complets
export const LAB_PANELS: LabPanel[] = [
  {
    id: 'hemogram',
    name: 'Hemograma complet',
    description: 'Sèrie vermella, blanca i plaquetes',
    parameters: [
      { name: 'Eritròcits', unit: '×10¹²/L', refLow: '4.50', refHigh: '5.90' },
      { name: 'Hemoglobina', unit: 'g/dL', refLow: '13.0', refHigh: '17.0' },
      { name: 'Hematòcrit', unit: '%', refLow: '40.0', refHigh: '50.0' },
      { name: 'VCM', unit: 'fL', refLow: '80', refHigh: '100' },
      { name: 'HCM', unit: 'pg', refLow: '27', refHigh: '34' },
      { name: 'CHCM', unit: 'g/dL', refLow: '32', refHigh: '36' },
      { name: 'Leucòcits', unit: '×10⁹/L', refLow: '4.0', refHigh: '11.0' },
      { name: 'Neutròfils', unit: '%', refLow: '40', refHigh: '75' },
      { name: 'Limfòcits', unit: '%', refLow: '20', refHigh: '45' },
      { name: 'Monòcits', unit: '%', refLow: '2', refHigh: '10' },
      { name: 'Eosinòfils', unit: '%', refLow: '0.5', refHigh: '5.0' },
      { name: 'Plaquetes', unit: '×10⁹/L', refLow: '150', refHigh: '400' },
    ],
  },
  {
    id: 'bioquimica',
    name: 'Bioquímica sanguínia',
    description: 'Funció renal, hepàtica i metabòlica',
    parameters: [
      { name: 'Glucosa', unit: 'mg/dL', refLow: '70', refHigh: '110' },
      { name: 'Urea', unit: 'mg/dL', refLow: '15', refHigh: '45' },
      { name: 'Creatinina', unit: 'mg/dL', refLow: '0.6', refHigh: '1.2' },
      { name: 'Sodi', unit: 'mEq/L', refLow: '136', refHigh: '145' },
      { name: 'Potassi', unit: 'mEq/L', refLow: '3.5', refHigh: '5.1' },
      { name: 'Calci total', unit: 'mg/dL', refLow: '8.4', refHigh: '10.2' },
      { name: 'Bilirrubina total', unit: 'mg/dL', refLow: '0.3', refHigh: '1.2' },
      { name: 'AST (GOT)', unit: 'U/L', refLow: '10', refHigh: '40' },
      { name: 'ALT (GPT)', unit: 'U/L', refLow: '7', refHigh: '45' },
      { name: 'GGT', unit: 'U/L', refLow: '8', refHigh: '61' },
      { name: 'Fosfatasa alcalina', unit: 'U/L', refLow: '44', refHigh: '147' },
      { name: 'Proteïnes totals', unit: 'g/dL', refLow: '6.4', refHigh: '8.3' },
    ],
  },
  {
    id: 'perfil-renal',
    name: 'Perfil renal',
    description: 'Funció renal i electròlits',
    parameters: [
      { name: 'Creatinina', unit: 'mg/dL', refLow: '0.6', refHigh: '1.2' },
      { name: 'Urea', unit: 'mg/dL', refLow: '15', refHigh: '45' },
      { name: 'Àcid úric', unit: 'mg/dL', refLow: '3.5', refHigh: '7.2' },
      { name: 'Sodi', unit: 'mEq/L', refLow: '136', refHigh: '145' },
      { name: 'Potassi', unit: 'mEq/L', refLow: '3.5', refHigh: '5.1' },
      { name: 'Clor', unit: 'mEq/L', refLow: '98', refHigh: '107' },
      { name: 'Filtració glomerular', unit: 'mL/min/1.73m²', refLow: '60', refHigh: '120' },
    ],
  },
  {
    id: 'perfil-hepatic',
    name: 'Perfil hepàtic',
    description: 'Funció hepàtica i marcadors de lesió',
    parameters: [
      { name: 'Bilirrubina total', unit: 'mg/dL', refLow: '0.3', refHigh: '1.2' },
      { name: 'Bilirrubina directa', unit: 'mg/dL', refLow: '0.0', refHigh: '0.3' },
      { name: 'AST (GOT)', unit: 'U/L', refLow: '10', refHigh: '40' },
      { name: 'ALT (GPT)', unit: 'U/L', refLow: '7', refHigh: '45' },
      { name: 'GGT', unit: 'U/L', refLow: '8', refHigh: '61' },
      { name: 'Fosfatasa alcalina', unit: 'U/L', refLow: '44', refHigh: '147' },
      { name: 'Lactat deshidrogenasa', unit: 'U/L', refLow: '140', refHigh: '280' },
    ],
  },
  {
    id: 'perfil-lipids',
    name: 'Perfil lipídic',
    description: 'Lípids i risc cardiovascular',
    parameters: [
      { name: 'Colesterol total', unit: 'mg/dL', refLow: '120', refHigh: '200' },
      { name: 'HDL colesterol', unit: 'mg/dL', refLow: '40', refHigh: '60' },
      { name: 'LDL colesterol', unit: 'mg/dL', refLow: '60', refHigh: '130' },
      { name: 'Triglicèrids', unit: 'mg/dL', refLow: '50', refHigh: '150' },
    ],
  },
  {
    id: 'orina',
    name: 'Anàlisi d\'orina',
    description: 'Sediment urinari, tira reactiva',
    parameters: [
      { name: 'Densitat', unit: '', refLow: '1.005', refHigh: '1.030' },
      { name: 'pH', unit: '', refLow: '5.0', refHigh: '8.0' },
      { name: 'Proteïnes', unit: 'mg/dL', refLow: '0', refHigh: '15' },
      { name: 'Glucosa', unit: 'mg/dL', refLow: '0', refHigh: '15' },
      { name: 'Cetònics', unit: 'mg/dL', refLow: '0', refHigh: '5' },
      { name: 'Nitrits', unit: '', refLow: 'Negatiu', refHigh: 'Negatiu' },
      { name: 'Leucòcits', unit: '/camp', refLow: '0', refHigh: '5' },
    ],
  },
  {
    id: 'microbiologia',
    name: 'Microbiologia / Cultiu',
    description: 'Cultiu i antibiograma',
    parameters: [
      { name: 'Tipus de mostra', unit: '', refLow: '', refHigh: '' },
      { name: 'Colonització', unit: 'UFC/mL', refLow: '<10.000', refHigh: '<10.000' },
      { name: 'Microorganisme', unit: '', refLow: 'Negatiu', refHigh: 'Negatiu' },
      { name: 'Sensibilitat', unit: '', refLow: '', refHigh: '' },
    ],
  },
  {
    id: 'gasometria',
    name: 'Gasometria arterial',
    description: 'Equilibri àcid-base i oxigenació',
    parameters: [
      { name: 'pH', unit: '', refLow: '7.35', refHigh: '7.45' },
      { name: 'pCO₂', unit: 'mmHg', refLow: '35', refHigh: '45' },
      { name: 'pO₂', unit: 'mmHg', refLow: '75', refHigh: '100' },
      { name: 'HCO₃⁻', unit: 'mEq/L', refLow: '22', refHigh: '26' },
      { name: 'EB (Excés de base)', unit: 'mEq/L', refLow: '-2', refHigh: '+2' },
      { name: 'Sat O₂', unit: '%', refLow: '94', refHigh: '100' },
    ],
  },
];

// Per a cada paràmetre, generem un valor "normal" dins del rang de referència
export function generarValorNormal(low: number, high: number): string {
  const rang = high - low;
  const valor = low + rang * (0.3 + Math.random() * 0.4);
  return valor.toFixed(rang < 1 ? 2 : rang < 10 ? 1 : 0);
}

// Generem un valor "anormal" (alt o baix) basat en el diagnòstic del pacient
export function generarValorPatologic(
  low: number, high: number, direccio: 'alt' | 'baix', severitat: number = 1
): string {
  const desviacio = (high - low) * (0.3 + severitat * 0.3);
  const valor = direccio === 'alt' ? high + desviacio : low - desviacio;
  return valor.toFixed(high < 1 ? 2 : high < 10 ? 1 : 0);
}

export function getFlag(
  value: string, refLow: string, refHigh: string
): 'N' | 'H' | 'L' {
  const v = parseFloat(value);
  const l = parseFloat(refLow);
  const h = parseFloat(refHigh);
  if (isNaN(v) || isNaN(l) || isNaN(h)) return 'N';
  if (v > h) return 'H';
  if (v < l) return 'L';
  return 'N';
}