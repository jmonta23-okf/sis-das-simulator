import React, { useState } from 'react';
import { db } from '../../shared/db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '../../shared/store/useAppStore';
import { generateStudentExport, downloadJSON } from '../../shared/services/exportService';
import { sanitizeStudentId, REFLECTION_MAX } from '../../lib/exportSchema';
import { studentReflectionKey } from '../../lib/studentKeys';
import { Trophy, Award, BookOpen, CheckCircle, Lock, Play, Sparkles, HelpCircle, Printer, Download } from 'lucide-react';

// ─── Reflexió metacognitiva: persistida per codi d'alumne (sense dades personals) ───
const readReflection = (code: string): string => {
  if (!code) return '';
  try {
    return (localStorage.getItem(studentReflectionKey(code)) ?? '').slice(0, REFLECTION_MAX);
  } catch {
    return '';
  }
};

const writeReflection = (code: string, value: string): void => {
  if (!code) return;
  try {
    const key = studentReflectionKey(code);
    if (value.trim()) localStorage.setItem(key, value.slice(0, REFLECTION_MAX));
    else localStorage.removeItem(key);
  } catch {
    /* localStorage no disponible */
  }
};

export const AcademiaModule: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'missions' | 'assoliments' | 'portfolio'>('missions');
  const [activeDiff, setActiveDiff] = useState<'tots' | 'bronze' | 'plata' | 'or'>('tots');
  const [openHintId, setOpenHintId] = useState<string | null>(null);

  const { activeMissionId, setActiveMissionId, currentScore, studentName } = useAppStore();

  // Exportació RGPD: per defecte pseudonimitzada (codi/àlies) + reflexió metacognitiva per codi d'alumne
  const [pseudonymized, setPseudonymized] = useState(true);
  const studentCode = sanitizeStudentId(studentName ?? '');
  const [reflection, setReflection] = useState<string>(() => readReflection(studentCode));
  const [reflectionCode, setReflectionCode] = useState(studentCode);

  // Si canvia el codi d'alumne (store carregat després del primer render), carrega'n la reflexió
  if (studentCode !== reflectionCode) {
    setReflectionCode(studentCode);
    setReflection(readReflection(studentCode));
  }

  // Queries
  const missions = useLiveQuery(() => db.missions.toArray());
  const achievements = useLiveQuery(() => db.achievements.toArray());

  // Filters
  const filteredMissions = missions
    ? missions.filter(m => activeDiff === 'tots' || m.dificultat === activeDiff)
    : [];

  const completedMissionsCount = missions ? missions.filter(m => m.estat === 'completada').length : 0;
  const unlockedBadgesCount = achievements ? achievements.filter(a => a.desbloquejat).length : 0;

  const handleActivateMission = async (mId: string) => {
    await setActiveMissionId(mId);
    alert(`Missions activada! S'ha carregat '${mId}' a l'Escriptori.`);
  };

  return (
    <div className="space-y-4">
      {/* Subnav */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-2 shadow-sm gap-1">
        <button
          onClick={() => setActiveSubTab('missions')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'missions' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Trophy size={14} />
          Centre de Missions
        </button>

        <button
          onClick={() => setActiveSubTab('assoliments')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'assoliments' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Award size={14} />
          Armari d'Assoliments i Insígnies
        </button>

        <button
          onClick={() => setActiveSubTab('portfolio')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'portfolio' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BookOpen size={14} />
          Portfolio DAS Estudiant
        </button>
      </div>

      {/* Main Area */}
      <div className="bg-white border border-slate-200 rounded-b-lg p-4 shadow-sm min-h-96">
        {activeSubTab === 'missions' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-2">
              <h4 className="font-bold text-slate-800 text-sm">Escenaris clínics i Missions Acadèmiques</h4>
              
              {/* Difficulty filter buttons */}
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                {(['tots', 'bronze', 'plata', 'or'] as const).map(diff => (
                  <button
                    key={diff}
                    onClick={() => setActiveDiff(diff)}
                    className={`px-3 py-1 rounded-md text-xs font-bold uppercase transition-all ${
                      activeDiff === diff 
                        ? 'bg-white text-blanxart-blue-600 shadow-sm' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1">
              {filteredMissions.map((m) => {
                const borderColors = {
                  bronze: 'border-l-amber-600',
                  plata: 'border-l-slate-400',
                  or: 'border-l-yellow-400'
                };
                const tagColors = {
                  bronze: 'bg-amber-50 text-amber-800 border-amber-200',
                  plata: 'bg-slate-50 text-slate-700 border-slate-200',
                  or: 'bg-yellow-50 text-yellow-800 border-yellow-200'
                };
                const style = borderColors[m.dificultat] || 'border-l-slate-300';
                const tag = tagColors[m.dificultat] || 'bg-slate-100 text-slate-700';

                return (
                  <div 
                    key={m.id} 
                    className={`bg-white border border-slate-200 border-l-4 rounded-r-lg p-3.5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-3 ${style}`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className={`text-xs px-1.5 py-0.2 rounded font-bold uppercase border ${tag}`}>
                            {m.dificultat} · {m.linia.toUpperCase()}
                          </span>
                          <h5 className="font-extrabold text-slate-800 text-sm mt-1">{m.titol}</h5>
                        </div>

                        <span className="text-xs font-bold text-slate-600">+{m.puntuacio} Pts</span>
                      </div>
                      
                      <p className="text-xs text-slate-600 font-medium mt-1.5 leading-relaxed">{m.descripcio}</p>
                    </div>

                    {/* Hints & Actions */}
                    <div className="space-y-2 pt-2 border-t border-slate-100 flex flex-col">
                      <div className="flex justify-between items-center gap-2">
                        <button
                          onClick={() => setOpenHintId(openHintId === m.id ? null : m.id)}
                          className="text-slate-600 hover:text-slate-600 font-bold text-xs flex items-center gap-0.5"
                        >
                          <HelpCircle size={12} />
                          {openHintId === m.id ? 'Tancar Pistes' : 'Pistes pedagògiques'}
                        </button>

                        <div className="flex gap-1.5">
                          {m.estat === 'completada' ? (
                            <span className="text-emerald-600 font-extrabold text-xs flex items-center gap-1">
                              <CheckCircle size={14} /> Completada
                            </span>
                          ) : m.estat === 'bloquejada' ? (
                            <span className="text-slate-600 font-extrabold text-xs flex items-center gap-1">
                              <Lock size={14} /> Bloquejada
                            </span>
                          ) : (
                            <button
                              onClick={() => handleActivateMission(m.id)}
                              className={`text-xs px-2.5 py-1 rounded font-bold transition-all flex items-center gap-0.5 ${
                                activeMissionId === m.id 
                                  ? 'bg-blanxart-blue-600 text-white shadow' 
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border'
                              }`}
                            >
                              <Play size={10} />
                              {activeMissionId === m.id ? 'Missió Activa' : 'Activar Missió'}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Render Hints dropdown */}
                      {openHintId === m.id && (
                        <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-xs text-slate-600 leading-relaxed font-mono shadow-inner list-decimal pl-6">
                          {m.pistes.map((p, pIdx) => (
                            <div key={pIdx}>- {p}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeSubTab === 'assoliments' && (
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Armari d'Assoliments i Insígnies de Grau</h4>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[450px] overflow-y-auto pr-1">
              {achievements ? achievements.map((a) => (
                <div
                  key={a.id}
                  className={`border rounded-lg p-3 text-center flex flex-col justify-between items-center gap-2 transition-all shadow-sm ${
                    a.desbloquejat 
                      ? 'border-blanxart-blue-200 bg-blanxart-blue-50/20' 
                      : 'border-slate-200 bg-slate-50 opacity-60 filter grayscale'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                    a.desbloquejat 
                      ? 'bg-blanxart-blue-100 border-blanxart-blue-300 text-blanxart-blue-700 animate-pulse' 
                      : 'bg-slate-200 border-slate-300 text-slate-600'
                  }`}>
                    {a.desbloquejat ? <Sparkles size={20} /> : <Lock size={20} />}
                  </div>

                  <div>
                    <h5 className="font-extrabold text-slate-800 text-xs">{a.titol}</h5>
                    <p className="text-xs text-slate-600 font-semibold mt-1 leading-relaxed">{a.descripcio}</p>
                  </div>

                  {a.desbloquejat && a.dataDesbloqueig && (
                    <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-1.5 rounded mt-1 border border-emerald-100">
                      Obert: {new Date(a.dataDesbloqueig).toLocaleDateString('ca-ES')}
                    </span>
                  )}
                </div>
              )) : null}
            </div>
          </div>
        )}

        {activeSubTab === 'portfolio' && (
          <div className="space-y-4 max-w-xl mx-auto text-center">
            <h4 className="font-bold text-slate-800 text-sm flex items-center justify-center gap-2 border-b pb-2">
              <BookOpen size={18} className="text-blanxart-blue-600 animate-pulse" />
              Portfolio de Simulació Clínic DAS - Hospital Blanxart
            </h4>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4 shadow-inner text-left">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white border rounded p-2">
                  <span className="text-xs font-bold text-slate-600 block uppercase">Puntuació Global</span>
                  <span className="text-lg font-mono font-extrabold text-blanxart-blue-600">{currentScore} Pts</span>
                </div>

                <div className="bg-white border rounded p-2">
                  <span className="text-xs font-bold text-slate-600 block uppercase">Missions Resoltes</span>
                  <span className="text-lg font-mono font-extrabold text-emerald-600">{completedMissionsCount} / {missions?.length || 30}</span>
                </div>

                <div className="bg-white border rounded p-2">
                  <span className="text-xs font-bold text-slate-600 block uppercase">Insígnies DAS</span>
                  <span className="text-lg font-mono font-extrabold text-amber-600">{unlockedBadgesCount} / {achievements?.length || 20}</span>
                </div>
              </div>

              {/* Print-only Header */}
              <div className="hidden print:block text-center border-b-2 border-slate-900 pb-4 mb-6 select-none">
                <h1 className="text-2xl font-extrabold text-slate-900 uppercase">Hospital Comarcal Blanxart</h1>
                <h2 className="text-lg font-bold text-slate-600">INFORME D'AVALUACIÓ DEL PORTFOLIO DAS</h2>
                <div className="mt-4 text-sm font-semibold">
                  <span>Estudiant avaluat: </span>
                  <span className="text-base font-extrabold border-b border-slate-950 px-3">{studentName || 'Sense nom'}</span>
                </div>
              </div>

              {/* Progress Summary */}
              <div className="space-y-1 bg-white border border-slate-200 rounded p-3 text-xs text-slate-600 font-semibold leading-relaxed shadow-sm">
                <div className="text-center font-bold text-slate-800 border-b pb-1.5 mb-2 flex items-center gap-1 justify-center">
                  🎓 FITXA CURRICULAR DE L'ALUMNE (MP1524 Blanxart)
                </div>
                {studentName ? (
                  <div className="text-sm border-b border-dashed pb-2 mb-2">
                    <span className="text-xs uppercase font-bold text-slate-600 block">Nom de l'Estudiant</span>
                    <strong className="text-blanxart-blue-800 text-base">{studentName}</strong>
                  </div>
                ) : (
                  <div className="text-rose-600 font-bold mb-2">⚠️ Cal introduir el nom d'estudiant per generar la fitxa.</div>
                )}
                <div><strong>Centre Educatiu:</strong> Hospital Comarcal Blanxart - Simulador</div>
                <div><strong>Data d'Emissió:</strong> {new Date().toLocaleDateString('ca-ES')}</div>
                <div className="pt-2 text-center font-bold">
                  {(() => {
                    if (!missions) return <span className="text-slate-600">Carregant progrés...</span>;
                    
                    // Missions d'Admissions: B1, B2, B3
                    const admMissions = ['B1', 'B2', 'B3'];
                    const admCompletades = admMissions.filter(id => missions.find(m => m.id === id)?.estat === 'completada').length;
                    const admPct = Math.round((admCompletades / admMissions.length) * 100);
                    
                    // Missions d'HCE: B5, B6, B7, S2, S9
                    const hceMissions = ['B5', 'B6', 'B7', 'S2', 'S9'];
                    const hceCompletades = hceMissions.filter(id => missions.find(m => m.id === id)?.estat === 'completada').length;
                    const hcePct = Math.round((hceCompletades / hceMissions.length) * 100);

                    const admOk = admPct === 100;
                    const hceOk = hcePct === 100;

                    if (admOk && hceOk) {
                      return <span className="text-emerald-700">✓ Has superat el 100% de les competències d'Admissions i HCE. Acreditable per a FCT / Dual.</span>;
                    }
                    return (
                      <span className="text-amber-700">
                        ⏳ Progrés: Admissions {admPct}% ({admCompletades}/{admMissions.length}) · HCE {hcePct}% ({hceCompletades}/{hceMissions.length})
                        {admOk && hceOk ? '' : ' — Completa totes les missions per acreditar FCT/Dual'}
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Print-only Footer */}
              <div className="hidden print:flex justify-between items-center border-t border-slate-300 pt-4 mt-8 text-xs text-slate-600 font-semibold uppercase">
                <div>Document certificador d'aprenentatge · Hospital Blanxart SIS-DAS</div>
                <div>Estudiant: {studentName}</div>
                <div>Llicència: CC BY-SA (Programari: GPL-3.0)</div>
              </div>

              {/* Exportació RGPD: pseudonimització per defecte (codi/àlies) + reflexió metacognitiva */}
              <div className="bg-white border border-slate-200 rounded p-3 space-y-3 text-left">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pseudonymized}
                    onChange={(e) => setPseudonymized(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span className="text-xs font-semibold text-slate-700">
                    Exportar pseudonimitzat (només codi o àlies d'alumne)
                    <span className="block text-xs text-slate-600 font-medium">
                      Recomanat: el JSON només porta el codi/àlies ({studentCode || 'DAS01'}) i no el nom ni cap altra dada identificativa.
                    </span>
                  </span>
                </label>

                <div>
                  <label htmlFor="portfolio-reflection" className="block text-xs font-bold uppercase text-slate-600 mb-1">
                    Reflexió de procés (opcional): què has après o què has de repassar?
                  </label>
                  <textarea
                    id="portfolio-reflection"
                    value={reflection}
                    onChange={(e) => {
                      const valor = e.target.value.slice(0, REFLECTION_MAX);
                      setReflection(valor);
                      writeReflection(studentCode, valor);
                    }}
                    maxLength={REFLECTION_MAX}
                    rows={3}
                    placeholder="Ex.: El càlcul de GRD em costa; vull repassar la seqüenciació de diagnòstics."
                    className="w-full text-xs p-2 border border-slate-300 rounded resize-y"
                  />
                  <p className="text-xs text-slate-600 mt-0.5 text-right">{reflection.length}/{REFLECTION_MAX}</p>
                </div>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={async () => {
                    if (!studentName) {
                      alert("Cal un codi o àlies d'alumne a la pantalla d'accés abans de generar el portfolio.");
                      return;
                    }
                    try {
                      const data = await generateStudentExport(studentName, { anonymized: pseudonymized, reflection });
                      const filename = `${data.studentId}_${new Date().toISOString().split('T')[0]}.json`;
                      downloadJSON(data, filename);
                    } catch (e) {
                      console.error(e);
                      alert('Error en generar l\'exportació JSON.');
                    }
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded shadow transition-all flex items-center gap-1.5"
                >
                  <Download size={12} />
                  Exportar JSON (Docent)
                </button>
                <button
                  onClick={() => {
                    if (!studentName) {
                      alert("Cal un codi o àlies d'alumne a la pantalla d'accés abans de generar el portfolio.");
                      return;
                    }
                    window.print();
                  }}
                  className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-2 rounded shadow transition-all flex items-center gap-1.5"
                >
                  <Printer size={12} />
                  Imprimir Portfolio Professional (PDF)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default AcademiaModule;
