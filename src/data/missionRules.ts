// Regles d'autocompletat de missions basades en auditLogs
// Cada missió pot tenir una o més condicions. Quan es compleix alguna, s'autocompleta.

export interface MissionRule {
  missionId: string;
  resource: string;       // 'cim10' | 'admissions' | 'hce' | 'cmbd' | 'rgpd' | 'patientCare'
  action: string;         // 'CREATE' | 'UPDATE' | 'DELETE'
  codiMatch?: string;     // Coincidència exacta amb resourceId (per a codis CIM)
  detailContains?: string; // Substring que ha de contenir details (per a missatges de validació)
}

// Missions que es desbloquegen automàticament en completar-ne una altra
export const MISSION_UNLOCKS: Record<string, string[]> = {
  'B1': ['B2', 'B3'],
  'B2': ['B5'],
  'B3': [],
  'B4': ['S1', 'S4'],
  'B5': ['B6', 'B7'],
  'B6': [],
  'B7': [],
  'B8': ['B9', 'B10'],
  'B9': ['S6'],
  'B10': [],
  // Cadenes plata → or
  'S1': ['G3'],
  'S4': ['G3'],
  'S7': ['G2', 'G6'],
  'S8': ['G2', 'G6'],
  'S5': ['G5', 'G7'],
  'S10': ['G5', 'G7'],
  'S2': ['G4'],
  'S9': ['G4'],
  'S3': ['G1'],
  'S6': ['G1', 'G5'],
  // Or
  'G1': ['G8'],
  'G2': ['G8'],
  'G3': ['G9'],
  'G4': ['G9'],
  'G5': ['G10'],
  'G6': ['G10'],
  'G7': ['G10'],
};

// Mapa de missions → mòdul del simulador on es completa
// L'alumne veu "Anar a [mòdul]" al Dashboard en lloc de "Anar a l'Acadèmia"
export const MISSION_MODULES: Record<string, string> = {
  'B1': 'admissions',
  'B2': 'admissions',
  'B3': 'admissions',
  'B4': 'coding',
  'B5': 'hce',
  'B6': 'hce',
  'B7': 'hce',
  'B8': 'rgpd',
  'B9': 'rgpd',
  'B10': 'patientCare',
  'S1': 'coding',
  'S2': 'hce',
  'S3': 'admissions',
  'S4': 'coding',
  'S5': 'rgpd',
  'S6': 'rgpd',
  'S7': 'cmbd',
  'S8': 'cmbd',
  'S9': 'hce',
  'S10': 'patientCare',
  'G1': 'admissions',
  'G2': 'cmbd',
  'G3': 'coding',
  'G4': 'hce',
  'G5': 'rgpd',
  'G6': 'cmbd',
  'G7': 'patientCare',
  'G8': 'coding',
  'G9': 'rgpd',
  'G10': 'academia',
};

export const MISSION_AUTOCOMPLETE: MissionRule[] = [
  // === Línia A: Codificació ===
  { missionId: 'B4', resource: 'cim10', action: 'UPDATE', codiMatch: 'J15.9' },
  { missionId: 'B4', resource: 'cim10', action: 'UPDATE', codiMatch: 'S72.002A' },
  { missionId: 'B4', resource: 'cim10', action: 'UPDATE', codiMatch: 'I63.9' },
  { missionId: 'S1', resource: 'cim10', action: 'UPDATE', detailContains: 'Tots els codis (DP, DS i PP) són correctes' },
  { missionId: 'S4', resource: 'cim10', action: 'UPDATE', codiMatch: 'sequence' },
  { missionId: 'G3', resource: 'cim10', action: 'UPDATE', detailContains: 'Tots els codis (DP, DS i PP) són correctes' },

  // === Línia comu: Admissions ===
  { missionId: 'B1', resource: 'admissions', action: 'CREATE' },

  // === Línia comu: Pacient / HCE ===
  { missionId: 'B5', resource: 'hce', action: 'UPDATE', detailContains: 'Alta' },
  { missionId: 'B2', resource: 'admissions', action: 'CREATE', detailContains: 'cita' },

  // === Línia B: Arxiu HCE ===
  { missionId: 'B6', resource: 'hce', action: 'READ', detailContains: 'passiu' },
  { missionId: 'B7', resource: 'hce', action: 'READ', detailContains: 'consentiment' },
  { missionId: 'S2', resource: 'hce', action: 'READ', detailContains: 'històric' },
  { missionId: 'S9', resource: 'hce', action: 'UPDATE', detailContains: 'document' },

  // === Línia C: CMBD ===
  { missionId: 'S7', resource: 'cmbd', action: 'UPDATE' },
  { missionId: 'S7', resource: 'cmbd', action: 'UPDATE', detailContains: 'CMBD-HA 2026' },
  { missionId: 'S8', resource: 'cmbd', action: 'EXPORT' },
  { missionId: 'G2', resource: 'cmbd', action: 'UPDATE', detailContains: 'audit' },
  { missionId: 'G2', resource: 'cmbd', action: 'UPDATE', detailContains: 'completa' },
  { missionId: 'G6', resource: 'cmbd', action: 'EXPORT', detailContains: 'dashboard' },

  // === Línia D: Atenció al pacient / RGPD ===
  { missionId: 'B9', resource: 'rgpd', action: 'CREATE' },
  { missionId: 'B10', resource: 'rgpd', action: 'UPDATE', detailContains: 'accessibilitat' },
  { missionId: 'S5', resource: 'rgpd', action: 'UPDATE', detailContains: 'resolució' },
  { missionId: 'S10', resource: 'rgpd', action: 'UPDATE', detailContains: 'Flesch' },

  // === RGPD / Seguretat ===
  { missionId: 'S6', resource: 'rgpd', action: 'READ', detailContains: 'bretxa de seguretat detectada' },
  { missionId: 'G5', resource: 'rgpd', action: 'CREATE', detailContains: 'bretxa' },

  // === Línia comu: Generals ===
  { missionId: 'B3', resource: 'admissions', action: 'UPDATE', detailContains: 'llit' },
  { missionId: 'B8', resource: 'rgpd', action: 'ANONYMIZE' },
  { missionId: 'G1', resource: 'admissions', action: 'CREATE', detailContains: 'urgències' },
  { missionId: 'G4', resource: 'hce', action: 'DELETE', detailContains: 'purga' },
  { missionId: 'G7', resource: 'patientCare', action: 'UPDATE', detailContains: 'queixa' },
  { missionId: 'G8', resource: 'cim10', action: 'UPDATE', detailContains: 'anglès' },
];

// Rols requerits per completar cada missió (buit = qualsevol rol)
export const MISSION_ROLES: Record<string, string[]> = {
  'B4': ['DAS'],
  'S1': ['DAS'],
  'S4': ['DAS'],
  'G3': ['DAS'],
  'B6': ['administratiu', 'DAS', 'tcai'],
  'B7': ['administratiu', 'DAS', 'tcai'],
  'S2': ['administratiu', 'DAS', 'tcai'],
  'S9': ['administratiu', 'DAS', 'tcai'],
  'G4': ['administratiu', 'DAS', 'tcai'],
  'S7': ['DAS', 'direccio'],
  'S8': ['DAS', 'direccio'],
  'G2': ['DAS', 'direccio'],
  'G6': ['DAS', 'direccio'],
  'B8': ['DAS', 'administratiu'],
  'G1': ['metge', 'DAS'],
  'G5': ['DAS', 'direccio'],
  'G10': ['DAS'],
};
