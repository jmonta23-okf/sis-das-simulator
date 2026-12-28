import React, { useState } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../shared/db/schema';
import CIM10Searcher from '../../shared/components/CIM10Searcher';
import { assignGRD, calcularCost, getAllGRDs } from './GRDGrouper';
import { TRAP_CASES } from './TrapCases';
import { validarRegistreCatSalut, exportarICSV, generarReportQualitat, CATSALUT_RULES, type CatSalutValidationResult, type QualitatCMBDReport } from './CMBDExportCatSalut';
import { FolderGit, CheckSquare, Award, Info, AlertCircle, CheckCircle, Wrench, Calculator, Crosshair, Download, BarChart3, Shield, Database } from 'lucide-react';
import { pushCodingToCMBD } from '../../shared/hooks/useCrossModuleFlows';

const CLINICAL_REPORTS = [
  {
    id: 1,
    title: "Informe d'Alta - Traumatologia (Fractura)",
    content: `Pacient de 82 anys d'edat que ingressa de manera urgent després de patir una caiguda accidental al seu domicili.
Es constata deformitat marcada i dolor sever a la extremitat inferior esquerra.
El diagnòstic és de Fractura del coll de fèmur esquerre.
A quiròfan es procedeix a la realització d'una artroplàstia total de maluc amb cimentació (Procediment).
Antecedents actius del pacient: Diabetis Mellitus tipus 2 de llarga evolució en tractament oral.
La cirurgia es realitza sense complicacions post-operatòries immediates.`,
    diagPrincipal: 'S72.002A',
    diagsSecundaris: ['E11.9'],
    procediments: ['0SRB0J9']
  },
  {
    id: 2,
    title: "Informe d'Alta - Pneumologia (Infecció)",
    content: `Pacient de 65 anys que acudeix a Urgències per febre de 39 ºC, tos productiva amb esput purulent i dispnea progressiva.
Radiografia de tòrax mostra infiltrat lobar inferior dret.
El diagnòstic principal de l'ingrés és Pneumònia bacteriana, no especificada (J15.9).
Durant l'ingrés de 7 dies, el pacient desenvolupa un quadre agut d'Insuficiència renal aguda (N17.9) secundari a deshidratació, que es resol amb fluidoteràpia.
A més, es controla la seva Diabetis mellitus tipus 2 (E11.9) augmentant temporalment la pauta d'insulina.`,
    diagPrincipal: 'J15.9',
    diagsSecundaris: ['N17.9', 'E11.9'],
    procediments: []
  },
  {
    id: 3,
    title: "Informe d'Alta - Neurologia (ICTUS)",
    content: `Pacient de 74 anys d'edat que presenta de forma sobtada hemiplègia esquerra i afàsia motora transitòria.
Es realitza TC cranial urgent que confirma un Ictus isquèmic agut (I63.9).
Es realitza tractament fibrinolític a la Unitat d'Ictus.
Antecedents coneguts: Insuficiència cardíaca sistòlica congestiva crònica (I50.22) de base en tractament diürètic de manteniment.
A l'alta, es recomana rehabilitació motora diària i control per part de cardiologia.`,
    diagPrincipal: 'I63.9',
    diagsSecundaris: ['I50.22'],
    procediments: []
  }
];

const SEQUENCE_EXERCISES = [
  {
    id: 1,
    scenario: 'Pacient ingressat per pneumònia bacteriana que rep antibiòtics endovenosos. El codificador col·loca com a diagnòstic principal la Diabetis tipus 2 de base del pacient (E11.9) i com a secundari la pneumònia (J15.9).',
    question: "Quin és l'error de seqüenciació en aquest cas?",
    options: [
      "El diagnòstic principal és correcte, s'ha de prioritzar la malaltia crònica.",
      "S'ha de prioritzar el motiu d'ingrés (Pneumònia J15.9) com a Diagnòstic Principal, i la Diabetis com a secundari. (Recomanat)",
      "No s'hauria de codificar la diabetis si està estable."
    ],
    correctIdx: 1,
    explicacio: "Segons les directrius de la CIM-10-ES i del CatSalut, el Diagnòstic Principal és aquell que, després de l'estudi del pacient, es determina que va causar l'ingrés a l'hospital. En aquest cas és la pneumònia aguda (J15.9).",
    grdImpact: '+0.2286 Pes GRD CatSalut (Finançament incrementat per infecció aguda).'
  },
  {
    id: 2,
    scenario: "Pacient que ingressa per operar-se programadament d'una cesària (O82). El codificador posa com a diagnòstic principal el codi de nounat nascut a l'hospital (Z38.00) a la fitxa de la mare.",
    question: "Quin error normatiu s'ha comès?",
    options: [
      "Cap, el nadó s'ha de codificar sempre primer.",
      "Z38.00 està prohibit com a DP al SNS espanyol: el nounat sa no té CMBD propi (els bressols no compten com a llits) i, si emmalalteix, el DP seria la patologia perinatal P05-P96 o, si és una sospita descartada, Z05.-. El DP correcte és el part per cesària (O82). (Recomanat)",
      "S'han de fusionar ambdós codis."
    ],
    correctIdx: 1,
    explicacio: 'Fals Amic #1 (Protocol V2.1): Z38 (nascut viu) és un codi americà prohibit com a DP al SNS espanyol. El nounat sa no genera CMBD i, si emmalalteix, el DP és la patologia perinatal (P05-P96) o Z05.- si és una sospita descartada. A la mare es codifica el part (O82).',
    grdImpact: "Evita el rebuig total de l'enviament del CMBD."
  }
];

export const CodingModule: React.FC<{ preSelectedPatientNhc?: string }> = ({ preSelectedPatientNhc }) => {
  const [activeSubTab, setActiveSubTab] = useState<'extractor' | 'validador' | 'grupador' | 'trampes' | 'export'>('extractor');
  const [activeReportIdx, setActiveReportIdx] = useState(0);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  
  // Drag and drop / extraction state
  const [extractedDP, setExtractedDP] = useState<string>('');
  const [extractedDS, setExtractedDS] = useState<string[]>([]);
  const [extractedPP, setExtractedPP] = useState<string>('');
  const [extractorMsg, setExtractorMsg] = useState('');
  const [extractorMsgType, setExtractorMsgType] = useState<'success' | 'error' | ''>('');

  // Code assignment dialog state (replaces window.confirm)
  const [assignDialog, setAssignDialog] = useState<{ code: string } | null>(null);
  
  // Control del tab del cercador
  const [searchTab, setSearchTab] = useState<'diagnostic' | 'procediment'>('diagnostic');

  // 🆕 Cas Lliure: pacients + text editable
  const [freeMode, setFreeMode] = useState(false);
  const [freePatientNhc, setFreePatientNhc] = useState(preSelectedPatientNhc || '');
  const [freeText, setFreeText] = useState('');
  const [patientSearchQuery, setPatientSearchQuery] = useState('');

  // Quan arriba un preSelectedPatientNhc des de HCE, ajusta l'estat durant el render
  const [lastPreSelected, setLastPreSelected] = useState(preSelectedPatientNhc);
  if (preSelectedPatientNhc !== lastPreSelected) {
    setLastPreSelected(preSelectedPatientNhc);
    if (preSelectedPatientNhc) {
      setFreePatientNhc(preSelectedPatientNhc);
      setFreeMode(true);
      setActiveReportIdx(-1); // desmarcar casos
    }
  }

  // Exercise validation
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [exerciseFeedback, setExerciseFeedback] = useState('');

  const { triggerAuditLog, addScore } = useAppStore();
  const [cmbdCreatedId, setCmbdCreatedId] = useState<string | null>(null);
  const allPatients = useLiveQuery(() => db.patients.toArray());

  const handleExtractCode = (code: string, type: 'dp' | 'ds' | 'pp') => {
    if (type === 'dp') {
      setExtractedDP(code);
    } else if (type === 'pp') {
      setExtractedPP(code);
    } else {
      if (!extractedDS.includes(code)) {
        setExtractedDS([...extractedDS, code]);
      }
    }
  };

  const handleValidateExtraction = async () => {
    // En freeMode, no comparem contra casos predefinits
    if (freeMode) {
      if (!freePatientNhc) {
        setExtractorMsg('Selecciona un pacient primer.');
        setExtractorMsgType('error');
        return;
      }
      if (!extractedDP) {
        setExtractorMsg('Assigna almenys un Diagnòstic Principal (DP) amb el cercador CIM-10.');
        setExtractorMsgType('error');
        return;
      }

      setExtractorMsg('Codis assignats correctament al Cas Lliure!');
      setExtractorMsgType('success');

      // Push to CMBD per al pacient seleccionat
      try {
        const cmbdId = await pushCodingToCMBD({
          nhc: freePatientNhc,
          diagnosticPrincipal: extractedDP,
          diagnosticsSecundaris: extractedDS,
          procedimentPrincipal: extractedPP || undefined,
        });
        setCmbdCreatedId(cmbdId);
        await triggerAuditLog('CREATE', 'cmbd', cmbdId, `Registre CMBD creat des de Cas Lliure per a ${freePatientNhc}: ${cmbdId}`);
        await addScore(30);
      } catch (e) {
        console.error('Error pushing to CMBD:', e);
        setExtractorMsg('Error en crear el registre CMBD.');
        setExtractorMsgType('error');
      }
      return;
    }

    // Mode exercici: comparar contra casos predefinits
    const report = CLINICAL_REPORTS[activeReportIdx];
    // report sempre existeix aquí perquè activeReportIdx >= 0 en mode exercici
    let allCorrect = true;
    const reportProcs = report.procediments || [];
    const casesWithProc = activeReportIdx === 0;

    // Validate DP
    if (extractedDP === report.diagPrincipal) {
      await triggerAuditLog('UPDATE', 'cim10', extractedDP, `Estudiant completa extracció correcta de DP.`);
    } else {
      allCorrect = false;
    }

    // Validate PP (if case has procedure)
    if (casesWithProc) {
      const expectedProc = reportProcs.length > 0 ? reportProcs[0] : '';
      if (extractedPP === expectedProc) {
        await triggerAuditLog('UPDATE', 'cim10', extractedPP, `Estudiant completa extracció correcta de PP.`);
      } else {
        allCorrect = false;
      }
    }

    // Validate DS (check that all required secondary codes are present)
    const dsMatch = report.diagsSecundaris.every(
      ds => extractedDS.includes(ds)
    );
    if (!dsMatch) allCorrect = false;

    if (allCorrect) {
      setExtractorMsg('Excel·lent! Tots els codis (DP, DS i PP) són correctes!');
      setExtractorMsgType('success');
      await addScore(50);

      // Push to CMBD (pacient aleatori)
      try {
        const pats = await db.patients.toArray();
        const targetNhc = pats[Math.floor(Math.random() * pats.length)]?.nhc || '';
        if (targetNhc) {
          const cmbdId = await pushCodingToCMBD({
            nhc: targetNhc,
            diagnosticPrincipal: extractedDP,
            diagnosticsSecundaris: extractedDS,
            procedimentPrincipal: extractedPP || undefined,
          });
          setCmbdCreatedId(cmbdId);
          await triggerAuditLog('CREATE', 'cmbd', cmbdId, `Registre CMBD creat des de Codificació: ${cmbdId}`);
          await addScore(15);
        }
      } catch (e) {
        console.error('Error pushing to CMBD:', e);
      }
    } else {
      setExtractorMsgType('error');
      const errorParts: string[] = [];
      if (extractedDP !== report.diagPrincipal) {
        errorParts.push(`DP incorrecte. S'esperava: ${report.diagPrincipal}`);
      }
      if (casesWithProc && extractedPP !== reportProcs[0]) {
        errorParts.push(`Procediment incorrecte. S'esperava: ${reportProcs[0]}`);
      }
      if (!extractedDS.every(ds => report.diagsSecundaris.includes(ds)) || 
          extractedDS.length < report.diagsSecundaris.length) {
        errorParts.push(`DS incomplets. Calen: ${report.diagsSecundaris.join(', ')}`);
      }
      setExtractorMsg('❌ ' + errorParts.join(' | '));
    }
  };

  const handleValidateExercise = async (optIdx: number) => {
    setSelectedOpt(optIdx);
    const ex = SEQUENCE_EXERCISES[exerciseIdx];

    if (optIdx === ex.correctIdx) {
      setExerciseFeedback(`✓ CORRECTE! ${ex.explicacio} Impacte econòmic: ${ex.grdImpact}`);
      await addScore(40);
      await triggerAuditLog('UPDATE', 'sequence', ex.id.toString(), 'Estudiant resol exercici de seqüenciació correctament.');
    } else {
      setExerciseFeedback(`✗ Incorrecte. ${ex.explicacio}`);
    }
  };

  return (
    <div className="space-y-4">
      {/* Subnav */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-2 shadow-sm gap-1">
        <button
          onClick={() => setActiveSubTab('extractor')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'extractor' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FolderGit size={14} />
          Extractor de Codis
        </button>

        <button
          onClick={() => setActiveSubTab('validador')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'validador' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <CheckSquare size={14} />
          Validador de Seqüències
        </button>

        <button
          onClick={() => setActiveSubTab('grupador')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'grupador' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Calculator size={14} />
          Grupador GRD
        </button>

        <button
          onClick={() => setActiveSubTab('trampes')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'trampes' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Crosshair size={14} />
          Casos Trampa
        </button>

        <button
          onClick={() => setActiveSubTab('export')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'export' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Download size={14} />
          Export CatSalut
        </button>
      </div>

      {/* Main Area */}
      <div className="bg-white border border-slate-200 rounded-b-lg p-4 shadow-sm min-h-96">
        {activeSubTab === 'extractor' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-2">
              <h4 className="font-bold text-slate-800 text-xs">Aprenentatge Basat en Casos: Extracció de Codis</h4>
              
              <div className="flex gap-1.5">
                {CLINICAL_REPORTS.map((r, idx) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setActiveReportIdx(idx);
                      setFreeMode(false);
                      setCmbdCreatedId(null);
                      setExtractedDP('');
                      setExtractedDS([]);
                      setExtractedPP('');
                      setExtractorMsg('');
                      setExtractorMsgType('');
                    }}
                    className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                      activeReportIdx === idx ? 'bg-blanxart-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Cas {r.id}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setFreeMode(true);
                    setActiveReportIdx(-1);
                    setCmbdCreatedId(null);
                    setExtractedDP('');
                    setExtractedDS([]);
                    setExtractedPP('');
                    setExtractorMsg('');
                    setExtractorMsgType('');
                    // Si tenim preSelectedPatientNhc, ja està assignat
                    if (preSelectedPatientNhc) {
                      setFreePatientNhc(preSelectedPatientNhc);
                    }
                  }}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                    freeMode ? 'bg-emerald-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  ✏ Cas Lliure
                </button>
              </div>
            </div>

            {/* Split case report + Extractor box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Report view / Free-mode selector */}
              {freeMode ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">✏ Cas Lliure — Pacient real</span>

                  {/* Patient selector — Cerca en 2 passos */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Pacient</label>
                    {!freePatientNhc ? (
                      <div className="relative">
                        <input
                          type="text"
                          value={patientSearchQuery}
                          onChange={(e) => setPatientSearchQuery(e.target.value)}
                          placeholder="Cerca per NHC, nom o cognoms..."
                          className="w-full text-xs p-2 pr-8 border border-slate-300 rounded font-mono focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500"
                          autoComplete="off"
                        />
                        {patientSearchQuery.length >= 2 && (
                          <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-white border border-slate-300 rounded shadow-lg max-h-52 overflow-y-auto">
                            {(allPatients || [])
                              .filter(p =>
                                p.nhc.toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
                                p.nom.toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
                                p.cognoms.toLowerCase().includes(patientSearchQuery.toLowerCase())
                              )
                              .slice(0, 12)
                              .map(p => (
                                <button
                                  key={p.nhc}
                                  type="button"
                                  onClick={() => {
                                    setFreePatientNhc(p.nhc);
                                    setPatientSearchQuery('');
                                  }}
                                  className="w-full text-left px-3 py-1.5 text-xs border-b border-slate-100 hover:bg-blanxart-blue-50 hover:text-blanxart-blue-800 transition-colors"
                                >
                                  <span className="font-mono text-[10px] text-slate-400">[{p.nhc}]</span>{' '}
                                  <span className="font-medium">{p.cognoms}, {p.nom}</span>
                                  <span className="text-slate-400 ml-2">· {p.sexe} · {p.dataNaixement}</span>
                                </button>
                              ))}
                            {(allPatients || []).filter(p =>
                              p.nhc.toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
                              p.nom.toLowerCase().includes(patientSearchQuery.toLowerCase()) ||
                              p.cognoms.toLowerCase().includes(patientSearchQuery.toLowerCase())
                            ).length === 0 && (
                              <div className="px-3 py-2 text-[10px] text-slate-400 text-center">
                                Cap pacient amb aquest nom o NHC
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-emerald-50 border border-emerald-200 rounded px-2.5 py-1.5 text-[11px]">
                          <span className="text-emerald-700 font-semibold">✅ {(() => {
                            const p = (allPatients || []).find(x => x.nhc === freePatientNhc);
                            return p ? `${p.cognoms}, ${p.nom} [${p.nhc}]` : freePatientNhc;
                          })()}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFreePatientNhc('');
                            setFreeText('');
                            setExtractedDP('');
                            setExtractedDS([]);
                            setExtractedPP('');
                            setCmbdCreatedId(null);
                          }}
                          className="text-[10px] text-slate-500 hover:text-red-600 font-semibold px-2 py-1 rounded hover:bg-red-50 transition-colors"
                        >
                          ✕ Canviar
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Clinical report text */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Informe clínic (text editable)</label>
                    <textarea
                      value={freeText}
                      onChange={(e) => setFreeText(e.target.value)}
                      placeholder="Enganxa o escriu aquí l'informe clínic del pacient per extraure'n els codis CIM-10-ES..."
                      className="w-full text-xs p-2 border border-slate-300 rounded font-mono leading-relaxed h-48 resize-y focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500"
                    />
                    <div className="text-[9px] text-slate-400 mt-0.5 font-semibold">
                      {freeText.length} caràcters. Utilitza el cercador CIM-10 de sota per buscar i assignar codis.
                    </div>
                  </div>

                  <div className="bg-blanxart-blue-50 border border-blanxart-blue-200 text-blanxart-blue-800 text-[10px] p-2 rounded font-medium">
                    💡 Quan validis la codificació (botó "Validar Extracció de Codis"), el sistema crearà un <strong>registre CMBD</strong> per a aquest pacient. Podràs veure'l al mòdul CMBD i enviar-lo a facturació.
                  </div>
                </div>
              ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">📄 Informe Clínic d'Alta</span>
                <div className="bg-white p-3 border border-slate-200 rounded text-xs font-serif leading-relaxed text-slate-700 whitespace-pre-wrap shadow-inner h-72 overflow-y-auto">
                  {activeReportIdx >= 0 && CLINICAL_REPORTS[activeReportIdx]?.content}
                </div>
              </div>
              )}

              {/* Extraction fields */}
              <div className="bg-blanxart-blue-50/10 border border-slate-200 rounded-lg p-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">⚙ Casella d'Extracció CIM-10-ES</span>
                  
                  <div className="space-y-2.5">
                    {/* DP Field */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Diagnòstic Principal (DP)
                        <span className="text-emerald-600 ml-1">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          readOnly
                          value={extractedDP}
                          placeholder="Selecciona del cercador..."
                          className="text-xs p-2 border border-slate-300 rounded font-mono font-bold bg-white text-blanxart-blue-600 flex-1 focus:ring-0"
                        />
                        <button
                          onClick={() => setExtractedDP('')}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs px-2 py-1 rounded font-bold"
                        >
                          Netejar
                        </button>
                      </div>
                    </div>

                    {/* DS Field */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        Diagnòstics Secundaris (DS)
                      </label>
                      <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-dashed rounded min-h-10 text-xs font-mono">
                        {extractedDS.length === 0 ? (
                          <span className="text-slate-400 italic">Cap codi secundari assignat.</span>
                        ) : (
                          extractedDS.map(c => (
                            <span key={c} className="bg-slate-200 border px-1.5 py-0.5 rounded font-bold text-slate-700 flex items-center gap-1">
                              {c}
                              <button onClick={() => setExtractedDS(extractedDS.filter(x => x !== c))} className="text-slate-400 hover:text-slate-600 font-extrabold">&times;</button>
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* PP Field - NEW */}
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1 flex items-center gap-1">
                        <Wrench size={12} className="text-blanxart-blue-500" />
                        Procediment Principal (PP)
                        {activeReportIdx >= 0 && CLINICAL_REPORTS[activeReportIdx]?.procediments?.length > 0 && (
                          <span className="text-amber-600 ml-1">*</span>
                        )}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          readOnly
                          value={extractedPP}
                          placeholder="Selecciona del cercador..."
                          className="text-xs p-2 border border-slate-300 rounded font-mono font-bold bg-white text-purple-700 flex-1 focus:ring-0"
                        />
                        <button
                          onClick={() => setExtractedPP('')}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs px-2 py-1 rounded font-bold"
                        >
                          Netejar
                        </button>
                      </div>
                    </div>
                  </div>

                  {extractorMsg && (
                    <div className={`text-xs p-2 rounded border flex items-start gap-1.5 ${
                      extractorMsgType === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                    }`}>
                      <Info size={14} className="shrink-0 mt-0.5" />
                      <span>{extractorMsg}</span>
                    </div>
                  )}

                  {cmbdCreatedId && (
                    <div className="bg-blue-50 border border-blue-200 text-blue-800 text-xs p-2 rounded flex items-start gap-1.5 font-semibold">
                      <Database size={14} className="shrink-0 mt-0.5" />
                      <span>Registre CMBD creat: <strong>{cmbdCreatedId}</strong>. Ves al mòdul CMBD per veure'l i enviar-lo a facturació.</span>
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-3 border-t mt-3">
                  <div className="text-[10px] text-slate-400 font-semibold">
                    💡 Utilitza el cercador de sota per assignar codis. Quan en seleccionis un, tria si és <strong>DP</strong>, <strong>DS</strong> o <strong>PP</strong>.
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      onClick={handleValidateExtraction}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded shadow transition-all"
                    >
                      Validar Extracció de Codis
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Code Assignment Dialog (replaces window.confirm) */}
            {assignDialog && (
              <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white border border-slate-200 rounded-xl shadow-2xl p-5 max-w-sm w-full space-y-4 animate-fade-in">
                  <div className="text-center">
                    <span className="font-mono text-lg font-extrabold text-blanxart-blue-600 bg-blanxart-blue-50 px-3 py-1 rounded-lg">
                      {assignDialog.code}
                    </span>
                    <p className="text-xs text-slate-600 mt-2 font-medium">
                      On vols col·locar aquest codi?
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => {
                        handleExtractCode(assignDialog.code, 'dp');
                        setSearchTab('diagnostic');
                        setAssignDialog(null);
                      }}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-2.5 rounded-lg transition-all"
                    >
                      Diagnòstic<br/>Principal (DP)
                    </button>
                    <button
                      onClick={() => {
                        handleExtractCode(assignDialog.code, 'ds');
                        setSearchTab('diagnostic');
                        setAssignDialog(null);
                      }}
                      className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-2.5 rounded-lg transition-all"
                    >
                      Diagnostic<br/>Secundari (DS)
                    </button>
                    <button
                      onClick={() => {
                        handleExtractCode(assignDialog.code, 'pp');
                        setSearchTab('procediment');
                        setAssignDialog(null);
                      }}
                      className="bg-purple-500 hover:bg-purple-600 text-white font-bold text-xs py-2.5 rounded-lg transition-all"
                    >
                      Procediment<br/>Principal (PP)
                    </button>
                  </div>
                  <button
                    onClick={() => setAssignDialog(null)}
                    className="w-full text-xs text-slate-500 font-semibold py-1 hover:text-slate-700 transition-colors"
                  >
                    Cancel·lar
                  </button>
                </div>
              </div>
            )}

            {/* Embedded CIM-10 search tool for direct usage */}
            <div className="pt-4 border-t">
              <CIM10Searcher
                key={searchTab}
                defaultTab={searchTab}
                onSelectCode={(code) => {
                  setAssignDialog({ code });
                }} 
              />
            </div>
          </div>
        )}

        {activeSubTab === 'validador' && (
          <div className="space-y-4 max-w-2xl mx-auto">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
              <Award size={18} className="text-blanxart-blue-600" />
              Centre d'Entrenament de Seqüenciació CIM-10-ES
            </h4>

            <div className="flex gap-2 mb-4 justify-center">
              {SEQUENCE_EXERCISES.map((ex, idx) => (
                <button
                  key={ex.id}
                  onClick={() => {
                    setExerciseIdx(idx);
                    setSelectedOpt(null);
                    setExerciseFeedback('');
                  }}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                    exerciseIdx === idx ? 'bg-blanxart-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Exercici {ex.id}
                </button>
              ))}
            </div>

            {/* Scenario Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4 shadow-inner">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Cas Clínic Proposat</span>
                <p className="text-xs text-slate-700 font-mono leading-relaxed bg-white border border-slate-200 p-3 rounded shadow-sm">
                  {SEQUENCE_EXERCISES[exerciseIdx].scenario}
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">{SEQUENCE_EXERCISES[exerciseIdx].question}</span>
                <div className="space-y-2">
                  {SEQUENCE_EXERCISES[exerciseIdx].options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      disabled={selectedOpt !== null}
                      onClick={() => handleValidateExercise(oIdx)}
                      className={`w-full text-left p-3 rounded-lg border text-xs font-medium transition-all ${
                        selectedOpt === oIdx 
                          ? oIdx === SEQUENCE_EXERCISES[exerciseIdx].correctIdx 
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800' 
                            : 'bg-rose-50 border-rose-300 text-rose-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Feedback messages */}
              {exerciseFeedback && (
                <div className={`text-xs p-3 rounded-lg border flex items-start gap-2 ${
                  exerciseFeedback.includes('CORRECTE') ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold' : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}>
                  {exerciseFeedback.includes('CORRECTE') ? (
                    <CheckCircle size={16} className="text-emerald-600 shrink-0 mt-0.5 animate-bounce" />
                  ) : (
                    <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>{exerciseFeedback}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══ GRUPADOR GRD ═══ */}
        {activeSubTab === 'grupador' && <GRDGrouperView />}

        {/* ═══ CASOS TRAMPA ═══ */}
        {activeSubTab === 'trampes' && <TrapCaseView />}

        {/* ═══ EXPORT CATSALUT ═══ */}
        {activeSubTab === 'export' && <CSVExportView />}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════
// COMPONENT: GRD Grouper View
// ═══════════════════════════════════════════════

const GRDGrouperView: React.FC = () => {
  const [dpInput, setDpInput] = useState('');
  const [procInput, setProcInput] = useState('');
  const [edatInput, setEdatInput] = useState('65');
  const [resultat, setResultat] = useState<{ grd: string; desc: string; pes: number; cost: { costTotal: number; costDiari: number; sobrecost: number }; tipologia: string; mdc: string; estada: number } | null>(null);
  const [history, setHistory] = useState<{ dp: string; result: string }[]>([]);
  const [showAllGRDs, setShowAllGRDs] = useState(false);
  const allGRDs = getAllGRDs();

  const handleGroupar = () => {
    if (!dpInput.trim()) return;
    const grd = assignGRD(dpInput.trim(), procInput.trim() || undefined);
    const estada = Math.round(grd.estadaMitjana + (Math.random() * 4 - 2));
    const cost = calcularCost(grd, estada);
    setResultat({ grd: grd.codi, desc: grd.descripcio, pes: grd.pes, cost, tipologia: grd.tipologia, mdc: grd.mdcDesc, estada });
    setHistory(prev => [{ dp: dpInput.trim(), result: `GRD ${grd.codi}: ${grd.descripcio}` }, ...prev].slice(0, 10));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <Calculator size={16} className="text-blanxart-blue-600" />
          Grupador GRD Simulat (CatSalut AP-DRG)
        </h4>
        <button onClick={() => setShowAllGRDs(!showAllGRDs)} className="text-[10px] text-blanxart-blue-600 font-bold hover:underline">
          {showAllGRDs ? 'Amagar taula' : 'Veure tots els GRDs'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Codi Diagnòstic (DP)</label>
          <input
            type="text" value={dpInput} onChange={e => setDpInput(e.target.value.toUpperCase())}
            placeholder="Ex: J15.9, I63.9..."
            className="w-full text-xs p-2 border border-slate-300 rounded font-mono"
            onKeyDown={e => e.key === 'Enter' && handleGroupar()}
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Procediment (opcional)</label>
          <input
            type="text" value={procInput} onChange={e => setProcInput(e.target.value.toUpperCase())}
            placeholder="Ex: 0SRB0J9..."
            className="w-full text-xs p-2 border border-slate-300 rounded font-mono"
          />
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Edat (anys)</label>
          <input
            type="number" value={edatInput} onChange={e => setEdatInput(e.target.value)}
            className="w-full text-xs p-2 border border-slate-300 rounded"
            min={0} max={115}
          />
        </div>
      </div>

      <button onClick={handleGroupar} className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-2 rounded transition-all">
        Grupar Diagnòstic
      </button>

      {resultat && (
        <div className="bg-gradient-to-r from-slate-50 to-blue-50 border border-slate-200 rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-4 shadow-inner animate-fade-in">
          <div className="text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">GRD</span>
            <span className="text-2xl font-extrabold text-blanxart-blue-600">{resultat.grd}</span>
          </div>
          <div className="text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Descripció</span>
            <span className="text-xs font-bold text-slate-700 block mt-1">{resultat.desc}</span>
            <span className="text-[10px] text-slate-500 block">{resultat.tipologia} ({resultat.mdc})</span>
          </div>
          <div className="text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Pes GRD</span>
            <span className="text-lg font-mono font-extrabold text-emerald-600">{resultat.pes.toFixed(4)}</span>
            <span className="text-[9px] text-slate-500 block">Estada mitjana: {resultat.estada}d</span>
          </div>
          <div className="text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Cost Estimat</span>
            <span className="text-lg font-mono font-extrabold text-amber-600">{resultat.cost.costTotal.toLocaleString()}€</span>
            <span className="text-[9px] text-slate-500 block">{resultat.cost.sobrecost > 0 ? `Sobrecost: +${resultat.cost.sobrecost}€` : 'Cost estàndard'}</span>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-3">
          <span className="text-[10px] font-bold text-slate-400 block mb-2">🕐 Consultes recents</span>
          <div className="space-y-1">
            {history.map((h, i) => (
              <div key={i} className="text-[10px] font-mono text-slate-600 flex gap-2">
                <span className="font-bold text-blanxart-blue-600">{h.dp}</span>
                <span className="text-slate-400">→</span>
                <span>{h.result}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAllGRDs && (
        <div className="border border-slate-200 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
          <table className="min-w-full text-[10px] font-mono">
            <thead className="bg-slate-100 font-bold text-slate-600 sticky top-0">
              <tr>
                <th className="px-2 py-1 text-left">GRD</th>
                <th className="px-2 py-1 text-left">Descripció</th>
                <th className="px-2 py-1 text-right">Pes</th>
                <th className="px-2 py-1 text-right">Estada (d)</th>
                <th className="px-2 py-1 text-right">Cost €</th>
                <th className="px-2 py-1 text-left">Tipus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allGRDs.map((g, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-2 py-1 font-bold text-blanxart-blue-600">{g.codi}</td>
                  <td className="px-2 py-1 text-slate-700">{g.descripcio}</td>
                  <td className="px-2 py-1 text-right text-emerald-600">{g.pes.toFixed(4)}</td>
                  <td className="px-2 py-1 text-right">{g.estadaMitjana}</td>
                  <td className="px-2 py-1 text-right">{g.costEstandard.toLocaleString()}€</td>
                  <td className="px-2 py-1">
                    <span className={`px-1 py-0.5 rounded text-[9px] font-bold ${g.tipologia === 'Quirúrgic' ? 'bg-purple-100 text-purple-700' : g.tipologia === 'Mèdic' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                      {g.tipologia}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════
// COMPONENT: Trap Cases View
// ═══════════════════════════════════════════════

const DIFICULTAT_BADGES: Record<string, { color: string; label: string }> = {
  bronze: { color: 'bg-amber-100 text-amber-800 border-amber-200', label: 'Bronze' },
  plata: { color: 'bg-slate-200 text-slate-800 border-slate-300', label: 'Plata' },
  or: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Or' },
};

const TIPUS_LABELS: Record<string, string> = {
  sequenciacio: 'Seqüenciació', genere: 'Gènere', edat: 'Edat', sintoma: 'Símptoma vs Diagnòstic',
  complicacio: 'Complicació', neoplasia: 'Neoplàsia', efecte_advers: 'Efecte Advers',
  externes: 'Causa Externa', reingres: 'Reingrés', covid: 'COVID-19',
  diabetis: 'Diabetis', nounat: 'Nounat', procediment: 'Procediment vs Diagnòstic', z_codi: 'Z-Codi'
};

const TrapCaseView: React.FC = () => {
  const { triggerAuditLog, addScore } = useAppStore();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<Set<number>>(new Set());

  const tc = TRAP_CASES[currentIdx];
  const total = TRAP_CASES.length;
  const completed = answered.size;

  const handleReveal = async () => {
    setShowAnswer(true);
    if (!answered.has(tc.id)) {
      setAnswered(prev => new Set(prev).add(tc.id));
      setScore(prev => prev + tc.puntsXP);
      await addScore(tc.puntsXP);
      await triggerAuditLog('UPDATE', 'cim10', tc.id.toString(), `Resolt cas trampa: ${tc.titol}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <Crosshair size={16} className="text-blanxart-blue-600" />
          Detector de Casos Trampa CIM-10-ES ({completed}/{total})
        </h4>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">🏆 {score} XP</span>
        </div>
      </div>

      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
        <div className="bg-blanxart-blue-500 h-full transition-all duration-500" style={{ width: `${(completed / total) * 100}%` }} />
      </div>

      <div className="flex flex-wrap gap-1">
        {TRAP_CASES.map((tc, idx) => (
          <button
            key={tc.id}
            onClick={() => { setCurrentIdx(idx); setShowAnswer(false); }}
            className={`px-2 py-1 rounded text-[10px] font-bold transition-all border ${
              currentIdx === idx
                ? 'bg-blanxart-blue-600 text-white border-blanxart-blue-600'
                : answered.has(tc.id)
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
            }`}
          >
            #{tc.id}
          </button>
        ))}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4 shadow-inner">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${DIFICULTAT_BADGES[tc.dificultat].color}`}>
            {DIFICULTAT_BADGES[tc.dificultat].label}
          </span>
          <span className="text-[9px] font-bold text-slate-400 uppercase">{TIPUS_LABELS[tc.tipus]}</span>
          <span className="text-[11px] font-extrabold text-slate-800">{tc.titol}</span>
        </div>

        <div>
          <span className="text-[9px] font-bold text-slate-400 block uppercase mb-1">Escenari Clínic</span>
          <div className="bg-white border border-slate-200 p-3 rounded text-[11px] font-mono leading-relaxed text-slate-700 whitespace-pre-wrap shadow-sm">
            {tc.escenari}
          </div>
        </div>

        <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 space-y-1">
          <span className="text-[9px] font-bold text-rose-600 uppercase flex items-center gap-1">
            <AlertCircle size={11} /> Què va posar el codificador (ERRONI)
          </span>
          <div className="text-[11px] font-mono">
            <span className="font-bold">DP:</span> <span className="text-rose-700 bg-rose-100 px-1 rounded">{tc.codiAssignatDP}</span>
            {tc.codisAssignatsDS.length > 0 && (
              <> · <span className="font-bold">DS:</span> {tc.codisAssignatsDS.map(c => <span key={c} className="text-rose-700 bg-rose-100 px-1 rounded mx-0.5">{c}</span>)}</>
            )}
            {tc.procedimentAssignat && (
              <> · <span className="font-bold">PP:</span> <span className="text-rose-700 bg-rose-100 px-1 rounded">{tc.procedimentAssignat}</span></>
            )}
          </div>
        </div>

        {!showAnswer ? (
          <button onClick={handleReveal} className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-2.5 rounded-lg transition-all shadow">
            {answered.has(tc.id) ? 'Re-veure solució' : `🔍 Descobrir l'error (+${tc.puntsXP} XP)`}
          </button>
        ) : (
          <div className="space-y-3 animate-fade-in">
            {tc.codiCorrecteDP ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 space-y-1">
                <span className="text-[9px] font-bold text-emerald-600 uppercase flex items-center gap-1">
                  <CheckCircle size={11} /> Codificació Correcta
                </span>
                <div className="text-[11px] font-mono">
                  <span className="font-bold">DP correcte:</span> <span className="text-emerald-700 bg-emerald-100 px-1 rounded font-extrabold">{tc.codiCorrecteDP}</span>
                  {tc.codisCorrectesDS && tc.codisCorrectesDS.length > 0 && (
                    <> · <span className="font-bold">DS:</span> {tc.codisCorrectesDS.map(c => <span key={c} className="text-emerald-700 bg-emerald-100 px-1 rounded mx-0.5">{c}</span>)}</>
                  )}
                  {tc.procedimentCorrecte && (
                    <> · <span className="font-bold">PP:</span> <span className="text-emerald-700 bg-emerald-100 px-1 rounded">{tc.procedimentCorrecte}</span></>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <span className="text-[9px] font-bold text-amber-600 uppercase flex items-center gap-1">
                  <AlertCircle size={11} /> Error Irresoluble
                </span>
                <p className="text-xs text-amber-800 mt-1">Aquest cas no té solució: és un error de registre. Cal tornar al document font i corregir les dades abans de codificar.</p>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Explicació</span>
              <p className="text-xs text-slate-700 leading-relaxed">{tc.explicacio}</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 space-y-1">
              <span className="text-[9px] font-bold text-blue-600 uppercase flex items-center gap-1">
                <Shield size={11} /> Normativa Aplicable
              </span>
              <p className="text-[11px] text-blue-800">{tc.normativa}</p>
              <p className="text-[11px] text-blue-800 font-bold mt-1">💰 {tc.impacteGRD}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════
// COMPONENT: CSV Export / CatSalut Validation View
// ═══════════════════════════════════════════════

const CSVExportView: React.FC = () => {
  const cmbdRecords = useLiveQuery(() => db.cmbdRecords.toArray());
  const { triggerAuditLog, addScore } = useAppStore();

  const [validating, setValidating] = useState(false);
  const [results, setResults] = useState<CatSalutValidationResult[]>([]);
  const [report, setReport] = useState<QualitatCMBDReport | null>(null);
  const [selectedRegla, setSelectedRegla] = useState<string | null>(null);
  const [filterSeveritat, setFilterSeveritat] = useState<string | null>(null);

  const handleValidate = async () => {
    if (!cmbdRecords || cmbdRecords.length === 0) return;
    setValidating(true);
    setResults([]);
    setReport(null);

    const batch: CatSalutValidationResult[] = [];
    for (const r of cmbdRecords) {
      batch.push(validarRegistreCatSalut(r));
    }
    setResults(batch);
    setReport(generarReportQualitat(cmbdRecords));
    setValidating(false);
    await triggerAuditLog('UPDATE', 'cmbd', 'bulk_validacio', `Validació CatSalut executada: ${batch.filter(r => !r.valid).length} errors trobats.`);
    await addScore(30);
  };

  const handleExport = () => {
    if (!cmbdRecords || cmbdRecords.length === 0) return;
    exportarICSV(cmbdRecords, `cmbd_hblx_${new Date().toISOString().split('T')[0]}.csv`);
    triggerAuditLog('EXPORT', 'cmbd', 'bulk_csv', `Exportat CMBD-HA 2026 (${cmbdRecords.length} registres).`);
    addScore(20);
  };

  const displayedResults = filterSeveritat
    ? results.filter(r => r.errors.some(e => e.severitat === filterSeveritat))
    : results;

  const severityAllCount = results.length;
  const severityCriticCount = results.filter(r => r.errors.some(e => e.severitat === 'CRITIC')).length;
  const severityMajorCount = results.filter(r => r.errors.some(e => e.severitat === 'MAJOR')).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <Download size={16} className="text-blanxart-blue-600" />
          Export CMBD-HA 2026 + Motor de Validació CatSalut (40+ regles)
        </h4>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleValidate}
          disabled={validating || !cmbdRecords}
          className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 disabled:bg-slate-400 text-white font-bold text-xs px-4 py-2 rounded transition-all flex items-center gap-1"
        >
          <Shield size={14} />
          {validating ? 'Validant...' : `Validar ${cmbdRecords?.length || 0} registres CMBD`}
        </button>

        <button
          onClick={handleExport}
          disabled={!cmbdRecords || cmbdRecords.length === 0}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold text-xs px-4 py-2 rounded transition-all flex items-center gap-1"
        >
          <Download size={14} />
          Exportar CSV ({cmbdRecords?.length || 0} registres)
        </button>
      </div>

      {report && (
        <>
          <div className="bg-gradient-to-r from-slate-50 to-blue-50 border border-slate-200 rounded-lg p-4 grid grid-cols-2 md:grid-cols-5 gap-4 shadow-inner">
            <div className="text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Total</span>
              <span className="text-lg font-extrabold text-slate-800 block">{report.totalRegistres}</span>
            </div>
            <div className="text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">✅ Vàlids</span>
              <span className="text-lg font-extrabold text-emerald-600 block">{report.registresValids}</span>
            </div>
            <div className="text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">❌ Invàlids</span>
              <span className="text-lg font-extrabold text-rose-600 block">{report.registresInvalids}</span>
            </div>
            <div className="text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Puntuació Mitjana</span>
              <span className={`text-lg font-extrabold block ${report.puntuacioMitjana >= 80 ? 'text-emerald-600' : report.puntuacioMitjana >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                {report.puntuacioMitjana}/100
              </span>
            </div>
            <div className="text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Errors Crítics</span>
              <span className="text-lg font-extrabold text-rose-600 block">{report.errorsPerCategoria['CRITIC'] || 0}</span>
            </div>
          </div>

          <div className="flex h-3 rounded-full overflow-hidden border border-slate-200">
            {report.distribucioQualitat.excelent > 0 && (
              <div className="bg-emerald-500 h-full transition-all" style={{ width: `${(report.distribucioQualitat.excelent / report.totalRegistres) * 100}%` }} title={`Excel·lent: ${report.distribucioQualitat.excelent}`} />
            )}
            {report.distribucioQualitat.bo > 0 && (
              <div className="bg-blue-500 h-full transition-all" style={{ width: `${(report.distribucioQualitat.bo / report.totalRegistres) * 100}%` }} title={`Bo: ${report.distribucioQualitat.bo}`} />
            )}
            {report.distribucioQualitat.regular > 0 && (
              <div className="bg-amber-500 h-full transition-all" style={{ width: `${(report.distribucioQualitat.regular / report.totalRegistres) * 100}%` }} title={`Regular: ${report.distribucioQualitat.regular}`} />
            )}
            {report.distribucioQualitat.dolent > 0 && (
              <div className="bg-rose-500 h-full transition-all" style={{ width: `${(report.distribucioQualitat.dolent / report.totalRegistres) * 100}%` }} title={`Dolent: ${report.distribucioQualitat.dolent}`} />
            )}
          </div>
          <div className="flex justify-between text-[9px] text-slate-500 font-semibold">
            <span><span className="inline-block w-2 h-2 bg-emerald-500 rounded-full mr-1" /> Excel·lent ({report.distribucioQualitat.excelent})</span>
            <span><span className="inline-block w-2 h-2 bg-blue-500 rounded-full mr-1" /> Bo ({report.distribucioQualitat.bo})</span>
            <span><span className="inline-block w-2 h-2 bg-amber-500 rounded-full mr-1" /> Regular ({report.distribucioQualitat.regular})</span>
            <span><span className="inline-block w-2 h-2 bg-rose-500 rounded-full mr-1" /> Dolent ({report.distribucioQualitat.dolent})</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setFilterSeveritat(null)} className={`px-2 py-1 rounded text-[10px] font-bold border ${!filterSeveritat ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
              Tots ({severityAllCount})
            </button>
            <button onClick={() => setFilterSeveritat('CRITIC')} className={`px-2 py-1 rounded text-[10px] font-bold border ${filterSeveritat === 'CRITIC' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-rose-600 border-rose-200 hover:bg-rose-50'}`}>
              Crítics ({severityCriticCount})
            </button>
            <button onClick={() => setFilterSeveritat('MAJOR')} className={`px-2 py-1 rounded text-[10px] font-bold border ${filterSeveritat === 'MAJOR' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-amber-600 border-amber-200 hover:bg-amber-50'}`}>
              Majors ({severityMajorCount})
            </button>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden max-h-80 overflow-y-auto">
            <table className="min-w-full text-[10px] font-mono">
              <thead className="bg-slate-100 font-bold text-slate-600 sticky top-0">
                <tr>
                  <th className="px-2 py-1 text-left">NHC</th>
                  <th className="px-2 py-1 text-left">Regla</th>
                  <th className="px-2 py-1 text-left">Severitat</th>
                  <th className="px-2 py-1 text-left">Missatge</th>
                  <th className="px-2 py-1 text-right">Qualitat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayedResults.slice(0, 30).map((res, i) =>
                  res.errors.length > 0 ? res.errors.map((err, j) => (
                    <tr key={`${i}-${j}`} className="hover:bg-slate-50 cursor-pointer" onClick={() => setSelectedRegla(selectedRegla === err.codi ? null : err.codi)}>
                      <td className="px-2 py-1 font-bold text-blanxart-blue-600">{res.nhc}</td>
                      <td className="px-2 py-1 font-bold text-slate-700">{err.codi}</td>
                      <td className="px-2 py-1">
                        <span className={`px-1 py-0.5 rounded text-[9px] font-bold ${
                          err.severitat === 'CRITIC' ? 'bg-rose-100 text-rose-700' :
                          err.severitat === 'MAJOR' ? 'bg-amber-100 text-amber-700' :
                          err.severitat === 'MENOR' ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>{err.severitat}</span>
                      </td>
                      <td className="px-2 py-1 text-slate-600 max-w-xs truncate">{err.missatge}</td>
                      <td className="px-2 py-1 text-right">
                        <span className={`font-bold ${res.puntuacioQualitat >= 80 ? 'text-emerald-600' : res.puntuacioQualitat >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                          {res.puntuacioQualitat}
                        </span>
                      </td>
                    </tr>
                  )) : null
                )}
              </tbody>
            </table>
          </div>

          {selectedRegla && (() => {
            const rule = CATSALUT_RULES.find(r => r.codi === selectedRegla);
            if (!rule) return null;
            return (
              <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 shadow-sm">
                <span className="text-[10px] font-bold text-blanxart-blue-600 uppercase">{rule.codi}</span>
                <h5 className="font-bold text-slate-800 text-sm">{rule.nom}</h5>
                <p className="text-xs text-slate-600">{rule.descripcio}</p>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                  rule.severitat === 'CRITIC' ? 'bg-rose-100 text-rose-700' :
                  rule.severitat === 'MAJOR' ? 'bg-amber-100 text-amber-700' :
                  rule.severitat === 'MENOR' ? 'bg-blue-100 text-blue-700' :
                  'bg-slate-100 text-slate-700'
                }`}>{rule.severitat}</span>
              </div>
            );
          })()}
        </>
      )}

      {!report && !validating && (
        <div className="text-center py-16 text-slate-400 text-xs font-semibold">
          <BarChart3 size={32} className="mx-auto mb-3 text-slate-300" />
          Prem "Validar" per executar les 40+ regles de qualitat CatSalut sobre els registres CMBD existents.
        </div>
      )}
    </div>
  );
};

export default CodingModule;
