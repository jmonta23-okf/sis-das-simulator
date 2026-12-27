import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { db, type ClinicalDocument } from '../db/schema';
import { FileText, Save, CheckCircle, ShieldAlert } from 'lucide-react';

interface ClinicalNoteEditorProps {
  patientNhc: string;
  onSaveSuccess?: () => void;
}

const TEMPLATES = {
  ingres: {
    titol: 'Full d\'Ingrés Hospitalari',
    autor: 'Admisions',
    roles: ['administratiu', 'metge', 'DAS'],
    content: `FULL D'INGRÉS HOSPITALARI
-----------------------------
Data d'ingrés: {DATA}
NHC Pacient: {NHC}
Nom del Pacient: {PACIENT_NOM}
Servei receptor: Traumatologia

Motiu clínic d'ingrés:
[Especificar motiu de l'ingrés clínic actiu del pacient]

Constants vitals d'ingrés:
- Pressió Arterial: 120/80 mmHg
- Freqüència Cardíaca: 72 bpm
- Temperatura: 36.5 ºC
- Saturació O2: 98%

Pla diagnòstic i de cures inicial:
[Definir el pla a realitzar durant les primeres 24 hores]
`
  },
  evolució_infermera: {
    titol: 'Full d\'Evolució Infermera',
    autor: 'Infermeria de Planta',
    roles: ['infermeria'],
    content: `FULL D'EVOLUCIÓ D'INFERMERIA
------------------------------
Data: {DATA}
NHC Pacient: {NHC}
Personal infermer: DUI planta

Evolució del torn:
- Constants controlades: Correctes i estables.
- Nivell de dolor (EVA): 3/10 (dolor controlat amb analgèsics).
- Estat nutricional i hidratació: Tolera bé la dieta prescrita.
- Incidències de la ferida quirúrgica / via perifèrica: Sense signes d'infecció, via permeable.
- Tractament administrat correctament segons full de prescripció.
`
  },
  alta: {
    titol: 'Informe d\'Alta Hospitalària',
    autor: 'Facultatiu Adjunt',
    roles: ['metge'],
    content: `INFORME CLÍNIC D'ALTA HOSPITALÀRIA
-----------------------------------
Data d'Alta: {DATA}
NHC Pacient: {NHC}
Metge responsable: Dr. Puig (Grup Facultatiu)

Motiu d'ingrés i Antecedents:
[Especificar motiu i l'episodi que causa l'ingrés de l'agut]

Resum de l'estada clínica:
[Resumir proves realitzades: radiografies, analítiques de laboratori, evolució]

Tractament farmacològic prescrit post-alta:
- Paracetamol 1g c/8h (durant 5 dies si té dolor)
- Enoxaparina 40mg subcutani c/24h (15 dies de profilaxi)

Diagnòstic Principal a l'Alta:
- Pneumònia bacteriana (J15.9) / Fractura coll fèmur (S72.00) / Altres:
`
  },
  consentiment: {
    titol: 'Consentiment Informat per Proves/Cirurgia',
    autor: 'Grup Mèdic / Pacient',
    roles: ['metge', 'infermeria'],
    content: `DOCUMENT DE CONSENTIMENT INFORMAT
----------------------------------
Pacient: {PACIENT_NOM}
NHC: {NHC}

Procediment proposat:
[Nom del procediment quirúrgic o exploració diagnòstica invasiva]

Riscos explicats detalladament al pacient:
- Hemorràgia post-quirúrgica o infecció de teixits.
- Riscos anestèsics generals o específics de la ferida.

Declaració de conformitat:
El pacient declara haver estat informat amb antelació dels riscos, respost als seus dubtes i accepta el tractament signant aquesta HCE lliurement.
`
  },
  epicrisi: {
    titol: 'Epícrisi Mèdica Final',
    autor: 'Medicina Interna',
    roles: ['metge'],
    content: `EPÍCRISI CLÍNICA DE TANCAMENT
-------------------------------
NHC: {NHC}
Pacient: {PACIENT_NOM}

Breu diagnòstic i evolució final:
[Anàlisi integral de les cures mèdiques i resolució final de la patologia]

Conclusió en codis CIM-10:
- Codi Principal: [Indicar codi CIM-10]
- Codis Secundaris: [Indicar complicacions conegudes]
`
  }
};

export const ClinicalNoteEditor: React.FC<ClinicalNoteEditorProps> = ({ patientNhc, onSaveSuccess }) => {
  const { userRole, triggerAuditLog, addScore } = useAppStore();
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<keyof typeof TEMPLATES>('evolució_infermera');
  const [textValue, setTextValue] = useState<string>('');
  const [saveStatus, setSaveStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({ type: 'idle', message: '' });

  const handleLoadTemplate = async () => {
    try {
      const patient = await db.patients.get(patientNhc);
      if (!patient) return;

      const template = TEMPLATES[selectedTemplateKey];
      
      // Auto replace variables
      const formatted = template.content
        .replace(/{DATA}/g, new Date(2026, 4, 25).toLocaleDateString('ca-ES'))
        .replace(/{NHC}/g, patient.nhc)
        .replace(/{PACIENT_NOM}/g, `${patient.nom} ${patient.cognoms}`);

      setTextValue(formatted);
      setSaveStatus({ type: 'idle', message: '' });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const template = TEMPLATES[selectedTemplateKey];

    // 1. Role validation check
    if (!template.roles.includes(userRole)) {
      setSaveStatus({
        type: 'error',
        message: `Accés denegat: El teu rol actual '${userRole.toUpperCase()}' no té permisos per signar documents tipus '${template.titol}'. Canvia de rol a la barra superior si cal.`
      });
      await triggerAuditLog('CREATE', 'clinicalDocument', 'failed_auth', `Intento de signar ${template.titol} amb rol no autoritzat: ${userRole.toUpperCase()}`);
      return;
    }

    if (!textValue.trim()) {
      setSaveStatus({ type: 'error', message: 'La nota clínica no pot estar buida.' });
      return;
    }

    try {
      const docId = `DOC-${Math.floor(20000 + Math.random() * 80000)}`;
      
      const newDoc: ClinicalDocument = {
        id: docId,
        patientNhc,
        episodeId: `EP-2026-${Math.floor(10000 + Math.random() * 90000)}`,
        type: selectedTemplateKey as ClinicalDocument['type'],
        title: template.titol,
        date: new Date(2026, 4, 25).toISOString().split('T')[0],
        author: template.autor + ` (${userRole.toUpperCase()})`,
        content: textValue,
        archiveStatus: 'actiu'
      };

      await db.clinicalDocuments.add(newDoc);
      setSaveStatus({ type: 'success', message: `Nota clínica signada i guardada a l'HCE amb codi: ${docId}!` });
      await triggerAuditLog('CREATE', 'clinicalDocument', docId, `S'ha creat un document clínic de tipus: ${selectedTemplateKey.toUpperCase()}`);
      
      // Award gamification points
      await addScore(15);
      
      if (onSaveSuccess) {
        setTimeout(onSaveSuccess, 1500);
      }
    } catch (err) {
      console.error(err);
      setSaveStatus({ type: 'error', message: 'Error en desar el document a IndexedDB.' });
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <h4 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
          <FileText size={16} className="text-blanxart-blue-600" />
          Editor Clínic de Notes i Consentiments
        </h4>

        {/* Template selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="templateSelector" className="text-xs font-semibold text-slate-600">Template:</label>
          <select 
            id="templateSelector"
            value={selectedTemplateKey}
            onChange={(e) => setSelectedTemplateKey(e.target.value as keyof typeof TEMPLATES)}
            className="text-xs bg-white border border-slate-300 rounded px-2 py-1 font-medium text-slate-700"
          >
            <option value="ingres">Full d'Ingrés (Admin/Med)</option>
            <option value="evolució_infermera">Full de Notes Infermeria (Infermer/a)</option>
            <option value="alta">Informe d'Alta Clínic (Metge/ssa)</option>
            <option value="consentiment">Consentiment Informat (Med/Inf)</option>
            <option value="epicrisi">Epícrisi Mèdica Final (Metge/ssa)</option>
          </select>

          <button 
            type="button"
            onClick={handleLoadTemplate}
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-2 py-1 rounded transition-colors"
          >
            Carregar
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-3">
        <div>
          <label htmlFor="clinicalNoteArea" className="sr-only">Notes clíniques</label>
          <textarea
            id="clinicalNoteArea"
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            placeholder="Carrega una plantilla o redacta directament aquí la teva nota d'evolució clínica o consentiment..."
            rows={10}
            className="w-full text-sm font-mono p-3 bg-white border border-slate-300 rounded-lg focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500"
          />
        </div>

        {/* Save messages / alerts */}
        {saveStatus.type === 'success' && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-2 rounded flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-600" />
            {saveStatus.message}
          </div>
        )}

        {saveStatus.type === 'error' && (
          <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-2 rounded flex items-start gap-2">
            <ShieldAlert size={16} className="text-red-600 shrink-0 mt-0.5" />
            <span>{saveStatus.message}</span>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button 
            type="button" 
            onClick={() => { setTextValue(''); setSaveStatus({ type: 'idle', message: '' }); }}
            className="text-slate-500 hover:text-slate-700 hover:bg-slate-100 text-xs px-3 py-1.5 rounded transition-colors font-bold"
          >
            Netejar
          </button>
          
          <button 
            type="submit"
            className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white text-xs px-4 py-1.5 rounded font-bold transition-colors flex items-center gap-1"
          >
            <Save size={12} />
            Signar i Desar a l'HCE
          </button>
        </div>
      </form>
    </div>
  );
};
export default ClinicalNoteEditor;
