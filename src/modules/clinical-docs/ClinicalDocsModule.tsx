import React, { useState } from 'react';
import { db, settingToText, type Patient, type ClinicalDocument } from '../../shared/db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '../../shared/store/useAppStore';
import PatientBanner from '../../shared/components/PatientBanner';
import TimelineHCE from '../../shared/components/TimelineHCE';
import ClinicalNoteEditor from '../../shared/components/ClinicalNoteEditor';
import { useLabResultsForPatient, usePharmacyForPatient } from '../../shared/hooks/useCrossModuleFlows';
import { FolderOpen, Archive, FileDigit, Search, Clock, AlertTriangle, RefreshCw, CheckCircle2, FlaskConical, Pill, Binary } from 'lucide-react';

// Botó de subpestanya (a nivell de mòdul perquè no es re-creï a cada render)
const SubTabBtn: React.FC<{ id: string; active: string; onClick: () => void; icon: React.ReactNode; label: string }> = ({ id, active, onClick, icon, label }) => (
  <button onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
      active === id ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
    }`}
  >
    {icon}
    {label}
  </button>
);

export const ClinicalDocsModule: React.FC<{ onNavigateToCoding?: () => void }> = ({ onNavigateToCoding }) => {
  const [activeSubTab, setActiveSubTab] = useState<'hce' | 'arxiu' | 'purgues' | 'ocr' | 'laboratori' | 'farmacia'>('hce');
  const [searchQuery, setSearchQuery] = useState('');
  const [purgedCount, setPurgedCount] = useState(0);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrText, setOcrText] = useState('');
  const [ocrDocType, setOcrDocType] = useState<'alta' | 'consentiment'>('consentiment');
  const [ocrSuccessMsg, setOcrSuccessMsg] = useState('');

  const { activePatientNhc, setActivePatientNhc, triggerAuditLog, addScore } = useAppStore();

  // Queries
  const activePatient = useLiveQuery(async () => {
    if (!activePatientNhc) return null;
    const p = await db.patients.get(activePatientNhc);
    return p || null;
  }, [activePatientNhc]) as Patient | null | undefined;

  const activeDocuments = useLiveQuery(async () => {
    if (!activePatientNhc) return [];
    return await db.clinicalDocuments.where('patientNhc').equals(activePatientNhc).toArray();
  }, [activePatientNhc]) as ClinicalDocument[] | undefined;

  const allPatients = useLiveQuery(async () => {
    return await db.patients.toArray();
  }) as Patient[] | undefined;

  // 1. Passive Archive Search
  const passivePatients = allPatients 
    ? allPatients.filter(p => 
        p.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.cognoms.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.nhc.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 10)
    : [];

  // 2. OCR scanning simulation
  const handleOcrScan = async () => {
    if (!activePatientNhc) {
      alert('Si us plau, activa primer un pacient per digitalitzar el seu document.');
      return;
    }
    setOcrScanning(true);
    setOcrSuccessMsg('');
    
    // Simulate OCR scanner delay
    setTimeout(async () => {
      setOcrScanning(false);
      
      const docId = `DOC-SCAN-${Math.floor(10000 + Math.random() * 90000)}`;
      const templateText = ocrDocType === 'consentiment'
        ? `DIGITALITZACIÓ SENSÒRICA OCR (Hospital Blanxart)
-----------------------------------------------
Document: Consentiment Informat de Cirurgia de Genoll
Pacient: ${activePatient?.nom} ${activePatient?.cognoms}
NHC: ${activePatientNhc}
Estat: Signat de puny i lletra pel pacient.
Data de digitalització: 2026-05-25`
        : `DIGITALITZACIÓ SENSÒRICA OCR (Hospital Blanxart)
-----------------------------------------------
Document: Full d'Alta Ambulatòria
Pacient: ${activePatient?.nom} ${activePatient?.cognoms}
NHC: ${activePatientNhc}
Diagnòstic principal: Fractura de tíbia
Estat: Arxivat digitalment correcte.`;

      setOcrText(templateText);

      try {
        const newDoc: ClinicalDocument = {
          id: docId,
          patientNhc: activePatientNhc,
          episodeId: `EP-2026-SCAN`,
          type: ocrDocType,
          title: ocrDocType === 'consentiment' ? 'Consentiment quirúrgic escanejat' : "Full d'alta de consultes escanejat",
          date: new Date(2026, 4, 25).toISOString().split('T')[0],
          author: 'Unitat de Digitalització i Arxiu (DAS)',
          content: templateText,
          archiveStatus: 'actiu',
          scanSimulated: true
        };

        await db.clinicalDocuments.add(newDoc);
        await triggerAuditLog('CREATE', 'clinicalDocument', docId, `OCR Digitalització d'arxiu clínic completada. Codi: ${docId}`);
        await addScore(25);
        
        // Increment sustainability counter (MP1708)
        const currentCount = Number(settingToText((await db.settings.get('ocrCount'))?.value, '0'));
        await db.settings.put({ key: 'ocrCount', value: currentCount + 1 });
        const prevLog = JSON.parse(settingToText((await db.settings.get('digitalitzacions'))?.value, '[]'));
        prevLog.push({ data: new Date().toISOString(), doc: docId, pacient: activePatientNhc });
        await db.settings.put({ key: 'digitalitzacions', value: JSON.stringify(prevLog) });
        
        setOcrSuccessMsg(`Escaneig complet! El document '${newDoc.title}' ha estat indexat automàticament a l'HCE del pacient. (+1 digitalització, estalvi de paper ≈ 10 fulls)`);
      } catch (err) {
        console.error(err);
      }
    }, 2000);
  };

  // 3. Purging planner actions
  const handlePurgeAction = async (pNhc: string) => {
    try {
      await db.clinicalDocuments.where('patientNhc').equals(pNhc).delete();
      await triggerAuditLog('DELETE', 'clinicalDocument', pNhc, `Aplicat protocol de purga legal segons la Llei 21/2000 (Catalunya, modificada per la Llei 16/2010: 15 anys per a dades rellevants, 5 per a la resta) i la Llei 41/2002 (mínim 5 anys). Destrucció d'HCE físic/passiu.`);
      await addScore(30);
      setPurgedCount(prev => prev + 1);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub tabs nav */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-2 shadow-sm gap-1 flex-wrap">
        <SubTabBtn id="hce" active={activeSubTab} onClick={() => setActiveSubTab('hce')} icon={<FolderOpen size={14} />} label="Història Clínica (HCE) Activa" />
        <SubTabBtn id="arxiu" active={activeSubTab} onClick={() => setActiveSubTab('arxiu')} icon={<Archive size={14} />} label="Cercador Arxiu Passiu" />
        <SubTabBtn id="ocr" active={activeSubTab} onClick={() => setActiveSubTab('ocr')} icon={<FileDigit size={14} />} label="Digitalitzador / Escàner OCR" />
        <SubTabBtn id="purgues" active={activeSubTab} onClick={() => setActiveSubTab('purgues')} icon={<Clock size={14} />} label="Pla de Purgues (Llei 21/2000)" />
        <SubTabBtn id="laboratori" active={activeSubTab} onClick={() => setActiveSubTab('laboratori')} icon={<FlaskConical size={14} />} label="Laboratori" />
        <SubTabBtn id="farmacia" active={activeSubTab} onClick={() => setActiveSubTab('farmacia')} icon={<Pill size={14} />} label="Farmàcia" />
      </div>

      {/* Content wrapper */}
      <div className="bg-white border border-slate-200 rounded-b-lg p-4 shadow-sm min-h-96">
        {activeSubTab === 'hce' && (
          <div className="space-y-4">
            <PatientBanner patient={activePatient || null} onClose={() => setActivePatientNhc(null)} />

            {activePatientNhc && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-1 space-y-4">
                  <ClinicalNoteEditor patientNhc={activePatientNhc} />
                  {activePatientNhc && onNavigateToCoding && (
                    <button
                      onClick={onNavigateToCoding}
                      className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-2 rounded transition-all flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Binary size={14} />
                      Codificar aquest pacient (CIM-10-ES)
                    </button>
                  )}
                </div>
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 shadow-inner">
                    <h4 className="font-bold text-slate-800 text-sm mb-4 flex items-center gap-2">
                      <FolderOpen size={16} className="text-blanxart-blue-600" />
                      Línia Temporal Clínic (Timeline) de l'Evolució
                    </h4>
                    <TimelineHCE documents={activeDocuments || []} />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeSubTab === 'arxiu' && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h4 className="font-bold text-slate-800 text-sm">Préstec documental i Cercador d'expedients</h4>
              <div className="relative w-full max-w-sm">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search size={16} className="text-slate-400" />
                </span>
                <input
                  type="text"
                  placeholder="Cerca expedient per NHC o cognoms a l'arxiu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm pl-9 pr-4 py-1.5 border border-slate-300 rounded-lg focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500"
                />
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 font-bold text-slate-600">
                  <tr>
                    <th className="px-3 py-2">NHC</th>
                    <th className="px-3 py-2">Nom i Cognoms</th>
                    <th className="px-3 py-2">Dates Ingressos històrics</th>
                    <th className="px-3 py-2">Ubicació Arxiu</th>
                    <th className="px-3 py-2">Acció</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {passivePatients.map((p, idx) => (
                    <tr key={p.nhc} className="hover:bg-slate-50">
                      <td className="px-3 py-2 font-mono font-bold text-blanxart-blue-600">{p.nhc}</td>
                      <td className="px-3 py-2 font-semibold text-slate-800">{p.cognoms}, {p.nom}</td>
                      <td className="px-3 py-2 text-slate-500 font-mono">1998-05-15 (Històric)</td>
                      <td className="px-3 py-2 font-semibold text-amber-700">Prestatgeria Passiu - Bloc {idx + 1}</td>
                      <td className="px-3 py-2">
                        <button
                          onClick={async () => {
                            setActivePatientNhc(p.nhc);
                            await triggerAuditLog('READ', 'archive', p.nhc, "Sol·licitat préstec d'expedient físic d'arxiu passiu.");
                            await addScore(15);
                            setActiveSubTab('hce');
                          }}
                          className="bg-blanxart-blue-50 hover:bg-blanxart-blue-100 text-blanxart-blue-700 border border-blanxart-blue-200 font-bold text-[10px] px-2 py-0.8 rounded transition-all"
                        >
                          Demandar Préstec HCE
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'ocr' && (
          <div className="space-y-4 max-w-xl mx-auto">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
              <FileDigit size={18} className="text-blanxart-blue-600 animate-pulse" />
              Simulador d'Escaneig i Reconeixement OCR
            </h4>

            {activePatientNhc ? (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
                <div className="text-xs text-slate-600 font-medium">
                  Aquesta eina simula un escàner de digitalització d'arxiu. Puja documents físics (paper) o imatges de consentiment per convertir-los a text indexat a l'HCE del pacient <strong>{activePatient?.nom} {activePatient?.cognoms}</strong>.
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Tipus de document</label>
                    <select value={ocrDocType} onChange={(e) => setOcrDocType(e.target.value as 'alta' | 'consentiment')}
                      className="w-full text-xs p-2 bg-white border border-slate-300 rounded mt-1"
                    >
                      <option value="consentiment">Consentiment informat signat</option>
                      <option value="alta">Full d'alta (Paper històric)</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button onClick={handleOcrScan} disabled={ocrScanning}
                      className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-2 rounded shadow transition-all flex items-center justify-center gap-1.5"
                    >
                      {ocrScanning ? (
                        <><RefreshCw className="animate-spin" size={14} /> Llegint OCR...</>
                      ) : (
                        <><FileDigit size={14} /> Iniciar Escaneig OCR</>
                      )}
                    </button>
                  </div>
                </div>

                {ocrText && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Resultat de lectura OCR (Text codificat)</span>
                    <pre className="text-[10px] font-mono p-3 bg-white border border-slate-200 rounded shadow-inner whitespace-pre-wrap leading-relaxed max-h-36 overflow-y-auto">{ocrText}</pre>
                  </div>
                )}

                {ocrSuccessMsg && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-2 rounded flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                    {ocrSuccessMsg}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400 text-xs font-semibold">
                ⚠️ Si us plau, selecciona i activa primer un pacient al mòdul d'Admissions per utilitzar el simulador d'escaneig OCR.
              </div>
            )}
          </div>
        )}

        {activeSubTab === 'purgues' && <PurguesView allPatients={allPatients} purgedCount={purgedCount} handlePurgeAction={handlePurgeAction} />}

        {activeSubTab === 'laboratori' && <LabResultsPanel patientNhc={activePatientNhc} />}

        {activeSubTab === 'farmacia' && <PharmacyPanel patientNhc={activePatientNhc} />}
      </div>
    </div>
  );
};

// ─── PURGUES ───
// Marc legal de la conservació de la documentació clínica:
//   · Llei 21/2000, de 29 de desembre (Catalunya; modificada per la Llei 16/2010):
//     15 anys mínim per a les dades rellevants de la història clínica
//     i 5 anys mínim per a la resta de documentació clínica.
//   · Llei 41/2002, de 14 de novembre (estatal): mínim 5 anys.
// (Atenció: la purga de residus sanitaris té una normativa pròpia i no és el marc
// legal de la conservació de la història clínica.)

interface CriteriConservacio {
  text: string;
  classe: string;
  purgable: boolean;
}

const anysTranscorreguts = (isoDate: string): number => {
  const d = new Date(isoDate);
  const avui = new Date();
  let anys = avui.getFullYear() - d.getFullYear();
  const m = avui.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && avui.getDate() < d.getDate())) anys--;
  return anys;
};

const dataFaAnys = (anys: number): string => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - anys);
  return d.toISOString().slice(0, 10);
};

// Desfasaments simulats (anys des del darrer ingrés) per a les 5 fitxes de mostra
const DESFASAMENTS_PURGA = [2, 5, 7, 16, 21];

const criteriConservacio = (anys: number): CriteriConservacio => {
  if (anys >= 15) {
    return {
      text: 'Purgable: 15 anys exhaurits (dades rellevants)',
      classe: 'bg-red-100 text-red-700 border-red-200',
      purgable: true
    };
  }
  if (anys >= 5) {
    return {
      text: 'Conservació obligatòria: 5 anys mínim (15 si és dada rellevant)',
      classe: 'bg-amber-100 text-amber-800 border-amber-200',
      purgable: false
    };
  }
  return {
    text: 'Conservació mínima: 5 anys',
    classe: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    purgable: false
  };
};

const PurguesView: React.FC<{ allPatients: Patient[] | undefined; purgedCount: number; handlePurgeAction: (pNhc: string) => Promise<void> }> = ({ allPatients, purgedCount, handlePurgeAction }) => (
  <div className="space-y-4">
    <div className="flex flex-wrap justify-between items-center gap-2">
      <div>
        <h4 className="font-bold text-slate-800 text-sm">Pla de Purgues de Dades (Llei 21/2000 i Llei 41/2002)</h4>
        <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
          Llei 21/2000 (modificada per la Llei 16/2010): 15 anys mínim per a les dades rellevants de la història clínica i 5 anys per a la resta. Llei 41/2002: mínim 5 anys.
        </p>
      </div>
      {purgedCount > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-2.5 py-1 rounded font-bold">
          ✓ {purgedCount} expedients purgats correctament!
        </div>
      )}
    </div>

    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
        <thead className="bg-slate-50 font-bold text-slate-600">
          <tr>
            <th className="px-3 py-2">NHC</th>
            <th className="px-3 py-2">Nom i Cognoms</th>
            <th className="px-3 py-2">Darrer ingrés (simulat)</th>
            <th className="px-3 py-2">Criteri de conservació (Llei 21/2000)</th>
            <th className="px-3 py-2">Acció</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {allPatients ? allPatients.slice(0, 5).map((p, idx) => {
            const desfasament = DESFASAMENTS_PURGA[idx] ?? 2;
            const darrerIngres = dataFaAnys(desfasament);
            const anys = anysTranscorreguts(darrerIngres);
            const criteri = criteriConservacio(anys);
            return (
              <tr key={p.nhc} className="hover:bg-slate-50">
                <td className="px-3 py-2 font-mono font-bold text-blanxart-blue-600">{p.nhc}</td>
                <td className="px-3 py-2 font-semibold text-slate-800">{p.cognoms}, {p.nom}</td>
                <td className="px-3 py-2 font-mono text-slate-500">{darrerIngres} ({anys} anys)</td>
                <td className="px-3 py-2 text-slate-600">
                  <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase border flex items-center gap-1 w-fit ${criteri.classe}`}>
                    <AlertTriangle size={10} />
                    {criteri.text}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <button
                    onClick={() => handlePurgeAction(p.nhc)}
                    disabled={!criteri.purgable}
                    title={criteri.purgable
                      ? 'Destruir la documentació purgable (15 anys exhaurits)'
                      : 'No es pot purgar: dins del termini legal de conservació'}
                    className={criteri.purgable
                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[10px] px-2.5 py-1 rounded transition-all'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 font-bold text-[10px] px-2.5 py-1 rounded cursor-not-allowed'}
                  >
                    Destruir / Purgar HCE
                  </button>
                </td>
              </tr>
            );
          }) : null}
        </tbody>
      </table>
    </div>

    <p className="text-[10px] text-slate-500 leading-relaxed">
      Criteri aplicat: les dades rellevants per a l&apos;assistència es conserven un mínim de 15 anys des del darrer contacte
      (Llei 21/2000, art. 12, segons la redacció de la Llei 16/2010); la resta de documentació, 5 anys. La Llei 41/2002 fixa
      el mínim estatal en 5 anys. Només són purgables les fitxes que superen els 15 anys.
    </p>
  </div>
);

// ─── SUBCOMPONENT LABORATORI (connexió HCE ⇄ Laboratori) ───

const LabResultsPanel: React.FC<{ patientNhc: string | null }> = ({ patientNhc }) => {
  const data = useLabResultsForPatient(patientNhc);

  if (!patientNhc) {
    return (
      <div className="text-center py-16 text-slate-400 text-xs font-semibold">
        ⚠️ Selecciona un pacient primer per veure els seus resultats de laboratori.
      </div>
    );
  }

  if (!data) {
    return <div className="text-center py-16 text-slate-400 text-xs">Carregant dades de laboratori...</div>;
  }

  const { orders, results } = data;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b pb-2">
        <FlaskConical size={16} className="text-blanxart-blue-600" />
        <h4 className="font-bold text-slate-800 text-sm">Resultats de Laboratori del Pacient</h4>
        <span className="text-[10px] text-slate-400 ml-auto font-mono">{orders.length} peticions · {results.length} resultats</span>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 text-slate-400 text-xs font-semibold">
          Aquest pacient no té peticions de laboratori.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Peticions */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="bg-slate-50 px-3 py-2 border-b font-bold text-[10px] text-slate-500 uppercase flex items-center gap-2">
              <FlaskConical size={12} /> Peticions ({orders.length})
            </div>
            <table className="min-w-full text-[10px] font-mono">
              <thead className="bg-slate-50 font-bold text-slate-500">
                <tr>
                  <th className="px-3 py-1 text-left">Panell</th>
                  <th className="px-3 py-1 text-left">Servei</th>
                  <th className="px-3 py-1 text-left">Prioritat</th>
                  <th className="px-3 py-1 text-left">Estat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="px-3 py-1 font-semibold">{o.testPanel}</td>
                    <td className="px-3 py-1 text-slate-500">{o.servei}</td>
                    <td className="px-3 py-1">
                      <span className={`text-[9px] px-1 py-0.5 rounded font-bold border ${
                        o.prioritat === 'urgent' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-slate-100 text-slate-500'
                      }`}>{o.prioritat}</span>
                    </td>
                    <td className="px-3 py-1">
                      <span className={`text-[9px] px-1 py-0.5 rounded font-bold border ${
                        o.estat === 'completat' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                        o.estat === 'processant' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                        o.estat === 'pendent' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                        'bg-slate-100 text-slate-500 border-slate-200'
                      }`}>{o.estat}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Resultats */}
          {results.length > 0 && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-50 px-3 py-2 border-b font-bold text-[10px] text-slate-500 uppercase flex items-center gap-2">
                <FlaskConical size={12} /> Resultats ({results.length})
              </div>
              {results.map(r => (
                <div key={r.id} className="p-3 border-b last:border-b-0">
                  <div className="flex justify-between text-[10px] text-slate-500 mb-1.5">
                    <span className="font-bold">{r.testPanel}</span>
                    <span className="font-mono">{r.estat} · {new Date(r.dataProcessament).toLocaleDateString('ca-ES')}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {r.parameters.slice(0, 8).map((p, i) => (
                      <div key={i} className={`p-1.5 rounded text-[9px] ${
                        p.flag === 'H' ? 'bg-red-50 text-red-700 border border-red-200' :
                        p.flag === 'L' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        'bg-slate-50 text-slate-600'
                      }`}>
                        <div className="font-bold">{p.name}</div>
                        <div className="font-mono">{p.value} {p.unit}</div>
                        <div className="text-slate-400">ref: {p.refLow}-{p.refHigh}</div>
                      </div>
                    ))}
                  </div>
                  {r.parameters.length > 8 && (
                    <div className="text-[9px] text-slate-400 mt-1 font-semibold">
                      +{r.parameters.length - 8} paràmetres més
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── SUBCOMPONENT FARMÀCIA (connexió HCE ⇄ Farmàcia) ───

const PharmacyPanel: React.FC<{ patientNhc: string | null }> = ({ patientNhc }) => {
  const data = usePharmacyForPatient(patientNhc);

  if (!patientNhc) {
    return (
      <div className="text-center py-16 text-slate-400 text-xs font-semibold">
        ⚠️ Selecciona un pacient primer per veure les seves prescripcions de farmàcia.
      </div>
    );
  }

  if (!data) {
    return <div className="text-center py-16 text-slate-400 text-xs">Carregant dades de farmàcia...</div>;
  }

  const { prescs, dispenses } = data;
  const activePrescs = prescs.filter(p => p.estat === 'activa');
  const validatedPrescs = prescs.filter(p => p.estat === 'validada');
  const dispensedPrescs = prescs.filter(p => p.estat === 'dispensada');
  const suspendedPrescs = prescs.filter(p => p.estat === 'suspesa');
  

  const ESTAT_BADGES: Record<string, string> = {
    activa: 'bg-blue-100 text-blue-700 border-blue-200',
    validada: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dispensada: 'bg-purple-100 text-purple-700 border-purple-200',
    suspesa: 'bg-red-100 text-red-700 border-red-200',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b pb-2">
        <Pill size={16} className="text-blanxart-blue-600" />
        <h4 className="font-bold text-slate-800 text-sm">Prescripcions de Farmàcia del Pacient</h4>
        <span className="text-[10px] text-slate-400 ml-auto font-mono">{prescs.length} prescripcions · {dispenses.length} dispensacions</span>
      </div>

      {prescs.length === 0 ? (
        <div className="text-center py-16 text-slate-400 text-xs font-semibold">
          Aquest pacient no té prescripcions de farmàcia.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Resum */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-blue-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-blue-600 uppercase block">Actives</span>
              <span className="text-lg font-mono font-extrabold text-blue-600 block">{activePrescs.length}</span>
            </div>
            <div className="bg-emerald-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-emerald-600 uppercase block">Validades</span>
              <span className="text-lg font-mono font-extrabold text-emerald-600 block">{validatedPrescs.length}</span>
            </div>
            <div className="bg-purple-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-purple-600 uppercase block">Dispensades</span>
              <span className="text-lg font-mono font-extrabold text-purple-600 block">{dispensedPrescs.length}</span>
            </div>
            <div className="bg-red-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-red-600 uppercase block">Suspeses</span>
              <span className="text-lg font-mono font-extrabold text-red-600 block">{suspendedPrescs.length}</span>
            </div>
          </div>

          {/* Llista de prescripcions */}
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="min-w-full text-[10px] font-mono">
              <thead className="bg-slate-50 font-bold text-slate-500">
                <tr>
                  <th className="px-3 py-1 text-left">Fàrmac</th>
                  <th className="px-3 py-1 text-left">Dosi</th>
                  <th className="px-3 py-1 text-left">Via</th>
                  <th className="px-3 py-1 text-left">Metge</th>
                  <th className="px-3 py-1 text-left">Servei</th>
                  <th className="px-3 py-1 text-left">Estat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {prescs.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-3 py-1 font-semibold text-slate-800">{p.drugNom}</td>
                    <td className="px-3 py-1 text-slate-500">{p.dosis}</td>
                    <td className="px-3 py-1 text-slate-500">{p.via}</td>
                    <td className="px-3 py-1 text-slate-500">{p.metge}</td>
                    <td className="px-3 py-1 text-slate-500">{p.servei}</td>
                    <td className="px-3 py-1">
                      <span className={`text-[9px] px-1 py-0.5 rounded font-bold border ${ESTAT_BADGES[p.estat] || ''}`}>
                        {p.estat}
                      </span>
                      {p.alerta && (
                        <span className="text-[8px] text-red-600 block font-semibold mt-0.5">{p.alerta}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Dispensacions recents */}
          {dispenses.length > 0 && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="bg-slate-50 px-3 py-2 border-b font-bold text-[10px] text-slate-500 uppercase flex items-center gap-2">
                <Pill size={12} /> Dispensacions recents
              </div>
              <table className="min-w-full text-[10px] font-mono">
                <thead className="bg-slate-50 font-bold text-slate-500">
                  <tr>
                    <th className="px-3 py-1 text-left">Fàrmac</th>
                    <th className="px-3 py-1 text-left">Data</th>
                    <th className="px-3 py-1 text-left">Dispensat per</th>
                    <th className="px-3 py-1 text-left">Quantitat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dispenses.slice(0, 10).map(d => (
                    <tr key={d.id} className="hover:bg-slate-50">
                      <td className="px-3 py-1 font-semibold">{d.drugNom}</td>
                      <td className="px-3 py-1 text-slate-500">{new Date(d.dataDispensacio).toLocaleDateString('ca-ES')}</td>
                      <td className="px-3 py-1 text-slate-500">{d.dispensatPer}</td>
                      <td className="px-3 py-1 text-slate-500">{d.quantitat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ClinicalDocsModule;