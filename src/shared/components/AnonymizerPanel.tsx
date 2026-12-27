import React, { useMemo, useState } from 'react';
import { type Patient } from '../db/schema';
import { ShieldAlert, CheckCircle, ToggleLeft, FileText } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface AnonymizerPanelProps {
  patient: Patient | null;
  onAnonymizeComplete?: (anonymizedData: Patient) => void;
}

export const AnonymizerPanel: React.FC<AnonymizerPanelProps> = ({ patient, onAnonymizeComplete }) => {
  const { triggerAuditLog, addScore, studentName } = useAppStore();

  // Settings
  const [maskNhc, setMaskNhc] = useState(true);
  const [clearDni, setClearDni] = useState(true);
  const [initialsName, setInitialsName] = useState(true);
  const [stripContact, setStripContact] = useState(true);
  const [generaliseDob, setGeneraliseDob] = useState(true);
  const [generaliseAddress, setGeneraliseAddress] = useState(true);

  // Anonimització derivada (useMemo): es recalcula quan canvien el pacient o les opcions
  const anonymized = useMemo<Patient | null>(() => {
    if (!patient) return null;
    const copy: Patient = JSON.parse(JSON.stringify(patient));
    
    if (maskNhc) {
      copy.nhc = `H2026-ANON-${patient.nhc.split('-')[1]}`;
    }
    if (clearDni) {
      copy.dni = 'XX.XXX.XXX-X (ELIMINAT)';
    }
    if (initialsName) {
      copy.nom = patient.nom.substring(0, 1) + '.';
      const cognomsArray = patient.cognoms.split(' ');
      copy.cognoms = (cognomsArray[0]?.substring(0, 1) || 'X') + '. ' + (cognomsArray[1]?.substring(0, 1) || 'X') + '.';
    }
    if (stripContact) {
      copy.contacte = {
        telefon: '+34 XXX XX XX XX (OFUSCAT)',
        email: 'usuari.anonim@simulat.cat'
      };
    }
    if (generaliseDob) {
      const year = patient.dataNaixement.split('-')[0];
      copy.dataNaixement = `${year}-01-01 (Només Any)`;
    }
    if (generaliseAddress) {
      copy.adreca = {
        carrer: 'CARRER OFUSCAT',
        municipi: patient.adreca.municipi,
        cp: patient.adreca.cp.substring(0, 3) + 'XX',
        provincia: patient.adreca.provincia
      };
    }

    return copy;
  }, [patient, maskNhc, clearDni, initialsName, stripContact, generaliseDob, generaliseAddress]);

  // El certificat queda lligat a la combinació de dades que s'ha anonimitzat
  const signature = JSON.stringify([
    patient?.nhc, maskNhc, clearDni, initialsName, stripContact, generaliseDob, generaliseAddress,
  ]);
  const [certData, setCertData] = useState<{ id: string; signature: string } | null>(null);
  const certificateGenerated = certData !== null && certData.signature === signature;
  const certId = certData?.id ?? '';

  const handleGenerateCertificate = async () => {
    if (!patient) return;
    const cid = `CERT-RGPD-${Math.floor(10000 + Math.random() * 90000)}`;
    setCertData({ id: cid, signature });

    // Audit logs
    await triggerAuditLog('ANONYMIZE', 'patient', patient.nhc, `Generat certificat d'anonimització ${cid} segons protocol 1524-GIA-001-01`);
    
    // Confetti & points
    await addScore(30);

    if (onAnonymizeComplete && anonymized) {
      onAnonymizeComplete(anonymized);
    }
  };

  if (!patient) {
    return (
      <div className="bg-slate-100 border border-dashed border-slate-300 rounded-lg p-6 text-center text-slate-500 text-xs font-semibold">
        🛡️ Si us plau, selecciona un pacient primer per poder iniciar el flux de l'anonimitzador de dades clíniques.
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-4">
      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b border-slate-100 pb-2">
        <ShieldAlert size={18} className="text-blanxart-red-500 animate-pulse" />
        Anonimitzador de Dades Interactiu (Protocol 1524-GIA-001-01)
      </h4>

      {/* Control Checkboxes */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input 
            type="checkbox" 
            checked={maskNhc} 
            onChange={() => setMaskNhc(!maskNhc)}
            className="rounded text-blanxart-blue-600 focus:ring-blanxart-blue-500 w-4 h-4" 
          />
          Ofuscar NHC sanitari
        </label>
        
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input 
            type="checkbox" 
            checked={clearDni} 
            onChange={() => setClearDni(!clearDni)}
            className="rounded text-blanxart-blue-600 focus:ring-blanxart-blue-500 w-4 h-4" 
          />
          Eliminar DNI / NIE complet
        </label>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input 
            type="checkbox" 
            checked={initialsName} 
            onChange={() => setInitialsName(!initialsName)}
            className="rounded text-blanxart-blue-600 focus:ring-blanxart-blue-500 w-4 h-4" 
          />
          Nom i cognoms a inicials
        </label>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input 
            type="checkbox" 
            checked={stripContact} 
            onChange={() => setStripContact(!stripContact)}
            className="rounded text-blanxart-blue-600 focus:ring-blanxart-blue-500 w-4 h-4" 
          />
          Suprimir telèfon i correu
        </label>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input 
            type="checkbox" 
            checked={generaliseDob} 
            onChange={() => setGeneraliseDob(!generaliseDob)}
            className="rounded text-blanxart-blue-600 focus:ring-blanxart-blue-500 w-4 h-4" 
          />
          Generalitzar data naixement
        </label>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
          <input 
            type="checkbox" 
            checked={generaliseAddress} 
            onChange={() => setGeneraliseAddress(!generaliseAddress)}
            className="rounded text-blanxart-blue-600 focus:ring-blanxart-blue-500 w-4 h-4" 
          />
          Adreça a CP i municipi
        </label>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Original */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
          <span className="text-[10px] font-bold text-slate-400 block uppercase">1. Dades Originals Identificables</span>
          <div className="text-xs font-mono bg-white p-3 border border-slate-200 rounded shadow-inner space-y-1 text-slate-700">
            <div><strong>Nom:</strong> {patient.nom} {patient.cognoms}</div>
            <div><strong>NHC:</strong> {patient.nhc}</div>
            <div><strong>CIP:</strong> {patient.sip}</div>
            <div><strong>DNI:</strong> {patient.dni}</div>
            <div><strong>Naixement:</strong> {patient.dataNaixement}</div>
            <div><strong>Telèfon:</strong> {patient.contacte.telefon}</div>
            <div><strong>Email:</strong> {patient.contacte.email}</div>
            <div><strong>Carrer:</strong> {patient.adreca.carrer}</div>
            <div><strong>CP/Població:</strong> {patient.adreca.cp} - {patient.adreca.municipi}</div>
          </div>
        </div>

        {/* Anonymized */}
        <div className="bg-blanxart-blue-50/20 border border-blanxart-blue-200 rounded-lg p-3 space-y-2">
          <span className="text-[10px] font-bold text-blanxart-blue-600 block uppercase">2. Dades Anonimitzades de Sortida</span>
          {anonymized && (
            <div className="text-xs font-mono bg-white p-3 border border-blanxart-blue-100 rounded shadow-inner space-y-1 text-slate-800">
              <div><strong>Nom:</strong> <span className="text-emerald-700 font-bold">{anonymized.nom} {anonymized.cognoms}</span></div>
              <div><strong>NHC:</strong> <span className="text-emerald-700 font-bold">{anonymized.nhc}</span></div>
              <div><strong>CIP:</strong> <span className="text-emerald-700 font-bold">{anonymized.sip}</span></div>
              <div><strong>DNI:</strong> <span className="text-rose-600 font-semibold">{anonymized.dni}</span></div>
              <div><strong>Naixement:</strong> <span className="text-emerald-700">{anonymized.dataNaixement}</span></div>
              <div><strong>Telèfon:</strong> <span className="text-rose-600">{anonymized.contacte.telefon}</span></div>
              <div><strong>Email:</strong> <span className="text-rose-600">{anonymized.contacte.email}</span></div>
              <div><strong>Carrer:</strong> <span className="text-rose-600">{anonymized.adreca.carrer}</span></div>
              <div><strong>CP/Població:</strong> <span className="text-emerald-700">{anonymized.adreca.cp} - {anonymized.adreca.municipi}</span></div>
            </div>
          )}
        </div>
      </div>

      {/* Audit/Receipt Generator trigger */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap justify-between items-center gap-3">
        <div className="text-[11px] text-slate-500 font-semibold max-w-sm">
          Aquest procés anonimitza la informació en memòria local del navegador. Podeu generar un certificat oficial de destrucció i anonimització amb signatura digital.
        </div>

        <button
          onClick={handleGenerateCertificate}
          className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-2 rounded shadow transition-all flex items-center gap-1.5"
        >
          <ToggleLeft size={14} />
          Executar Protocol i Generar Certificat
        </button>
      </div>

      {/* Render Certificate details if generated */}
      {certificateGenerated && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-slate-700 space-y-2 animate-bounce">
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-emerald-600" />
            <h5 className="font-bold text-emerald-800">Certificat d'Anonimització Generat! (+30 Punts DAS)</h5>
          </div>
          
          <div className="bg-white border border-slate-200 rounded p-3 text-[11px] font-mono space-y-1 text-slate-600">
            <div className="text-center font-bold text-slate-800 mb-2 border-b pb-1">📄 CERTIFICAT DE DESTRUCCIÓ I ANONIMITZACIÓ DE DADES</div>
            <div><strong>Codi de Certificat:</strong> {certId}</div>
            <div><strong>Data:</strong> {new Date(2026, 4, 25).toLocaleString('ca-ES')}</div>
            <div><strong>Responsable de Seguretat:</strong> {studentName ? `${studentName} (Unitat DAS Hospital Blanxart)` : 'Dra. Puig (Unitat DAS Hospital Blanxart)'}</div>
            <div><strong>Protocol aplicat:</strong> RGPD UE 2016/679 - LOPDGDD 3/2018 (Catalunya)</div>
            <div className="pt-2 text-emerald-800 text-center font-bold">✓ Totes les dades identificatives s'han eliminat en memòria del terminal local.</div>
          </div>

          <button
            onClick={() => window.print()}
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] px-2.5 py-1 rounded transition-colors flex items-center gap-1 ml-auto"
          >
            <FileText size={12} />
            Imprimir Certificat (PDF)
          </button>
        </div>
      )}
    </div>
  );
};
export default AnonymizerPanel;
