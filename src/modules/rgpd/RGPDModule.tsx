import React, { useState } from 'react';
import { db, type Patient } from '../../shared/db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '../../shared/store/useAppStore';
import AnonymizerPanel from '../../shared/components/AnonymizerPanel';
import { Eye, Lock, FileCheck, Search, ShieldAlert, Printer, CheckCircle2 } from 'lucide-react';

export const RGPDModule: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'anonimitzador' | 'audit' | 'certificats'>('anonimitzador');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const { triggerAuditLog, addScore, studentName } = useAppStore();

  // Forms / NDAs
  const [ndaGenerated, setNdaGenerated] = useState(false);
  const [ndaName, setNdaName] = useState(studentName || 'Montserrat Puig');
  const [ndaText, setNdaText] = useState('');
  const [anomalyReported, setAnomalyReported] = useState(false);

  // Si el nom d'alumne s'acaba de carregar (store), actualitza el camp del NDA
  const [lastStudentName, setLastStudentName] = useState(studentName);
  if (studentName && studentName !== lastStudentName) {
    setLastStudentName(studentName);
    setNdaName(studentName);
  }

  // Queries
  const auditLogs = useLiveQuery(() => 
    db.auditLogs.toArray()
  );
  
  const patients = useLiveQuery(() => db.patients.toArray());

  const filteredLogs = auditLogs
    ? auditLogs.filter(l => 
        l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.resource.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.details.toLowerCase().includes(searchQuery.toLowerCase())
      ).reverse().slice(0, 20) // show last 20 events
    : [];

  const handleGenerateNDA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndaName) return;

    const formattedNda = `CONVENI CONTRACTUAL DE CONFIDENCIALITAT DAS (Hospital Blanxart)
-----------------------------------------------------------------
En data 25 de maig de 2026, la Unitat de Documentació i Seguretat de l'Hospital Comarcal Blanxart sota el paraigua legal del RGPD 2016/679 autoritza a:
Dra./Estudiant: ${ndaName} (CFGS DAS Blanxart)

A accedir amb caràcter restrictiu i exclusivament de pràctiques educatives simulades als expedients i cmbds allotjats en els terminals de l'hospital.
Queda terminantment prohibit exportar o compartir elements demogràfics que puguin trencar el secret professional de l'esquema.

Signat digitalment pel responsable del tractament de l'Hospital Blanxart.`;

    setNdaText(formattedNda);
    setNdaGenerated(true);

    await triggerAuditLog('CREATE', 'nda', ndaName, `Generat i formalitzat Acord de Confidencialitat (NDA) personalitzat.`);
    await addScore(25);
  };

  const handleReportAnomaly = async () => {
    setAnomalyReported(true);
    await triggerAuditLog('READ', 'rgpd', 'anomalia-seguretat-s6',
      `Auditoria de seguretat completada: Reportatge d'accés no autoritzat a HCE de Pediatria per Dr. Martínez (Cirurgia General) des de IP externa 192.168.3.88. Possible bretxa de seguretat detectada.`
    );
    await addScore(140);
  };

  return (
    <div className="space-y-4">
      {/* Subnav */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-2 shadow-sm gap-1">
        <button
          onClick={() => setActiveSubTab('anonimitzador')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'anonimitzador' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Lock size={14} />
          Anonimitzador de Pacients
        </button>

        <button
          onClick={() => setActiveSubTab('audit')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'audit' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Eye size={14} />
          Logs d'Auditoria d'Accessos
        </button>

        <button
          onClick={() => setActiveSubTab('certificats')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'certificats' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileCheck size={14} />
          Convinguts i Certificats RGPD
        </button>
      </div>

      {/* Main Wrapper */}
      <div className="bg-white border border-slate-200 rounded-b-lg p-4 shadow-sm min-h-96">
        {activeSubTab === 'anonimitzador' && (
          <div className="space-y-4">
            {/* Select patient bar */}
            <div className="flex items-center gap-3">
              <label htmlFor="anonPatientSelector" className="text-xs font-semibold text-slate-600">Pacient per ofuscar:</label>
              <select
                id="anonPatientSelector"
                onChange={async (e) => {
                  const p = await db.patients.get(e.target.value);
                  setSelectedPatient(p || null);
                }}
                className="text-xs bg-slate-50 border rounded px-2.5 py-1.5 focus:bg-white text-slate-700 font-semibold"
              >
                <option value="">-- Selecciona un pacient del seed actiu --</option>
                {patients ? patients.slice(0, 10).map(p => (
                  <option key={p.nhc} value={p.nhc}>{p.cognoms}, {p.nom} ({p.nhc})</option>
                )) : null}
              </select>
            </div>

            <AnonymizerPanel patient={selectedPatient} />
          </div>
        )}

        {activeSubTab === 'audit' && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h4 className="font-bold text-slate-800 text-sm">Auditoria Integral d'Accessos i Traçabilitat legal</h4>
              
              <div className="relative w-full max-w-sm">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search size={16} className="text-slate-400" />
                </span>
                <input
                  type="text"
                  placeholder="Cerca logs per acció, usuari o element..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm pl-9 pr-4 py-1.5 border border-slate-300 rounded-lg focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500"
                />
              </div>
            </div>

            {/* Simulated high risk audit warning alert */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2 shadow-sm">
              <ShieldAlert size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <strong className="text-amber-900 block font-bold text-xs">⚠️ ALARMA DE SEGURETAT ACTIVA: Accés anòmal detectat</strong>
                <p className="text-[11px] text-slate-700 mt-1 font-medium">
                  S'ha registrat un intent d'accés a l'HCE de Pediatria per part del <strong>Dr. Martínez (Cirurgia General)</strong> des de la IP <code className="bg-amber-100 px-1 rounded text-[10px]">192.168.3.88</code> (fora de la xarxa Blanxart).
                </p>
                {!anomalyReported ? (
                  <button
                    onClick={handleReportAnomaly}
                    className="mt-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] px-3 py-1.5 rounded transition-all flex items-center gap-1 shadow-sm"
                  >
                    <ShieldAlert size={11} />
                    Reportar Anomalia (Missió S6)
                  </button>
                ) : (
                  <div className="mt-2 bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] px-2.5 py-1 rounded font-bold flex items-center gap-1.5">
                    <CheckCircle2 size={12} />
                    Anomalia reportada correctament. Credencial d'auditor registrada.
                  </div>
                )}
              </div>
            </div>

            {/* Logs list */}
            <div className="border border-slate-200 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs font-mono">
                <thead className="bg-slate-50 font-bold text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Data i hora</th>
                    <th className="px-3 py-2">Usuari</th>
                    <th className="px-3 py-2">Acció</th>
                    <th className="px-3 py-2">Recurs</th>
                    <th className="px-3 py-2">Detall operació</th>
                    <th className="px-3 py-2">IP Terminal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredLogs.map((log, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 text-[11px]">
                      <td className="px-3 py-2 text-slate-400">{new Date(log.timestamp).toLocaleString('ca-ES')}</td>
                      <td className="px-3 py-2 font-bold text-slate-700">{log.userId}</td>
                      <td className="px-3 py-2">
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase border ${
                          log.action === 'CREATE' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                          log.action === 'DELETE' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                          log.action === 'ANONYMIZE' ? 'bg-purple-50 text-purple-800 border-purple-200' :
                          'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-semibold uppercase text-slate-500">{log.resource}</td>
                      <td className="px-3 py-2 text-slate-600 truncate max-w-xs" title={log.details}>{log.details}</td>
                      <td className="px-3 py-2 text-slate-400 font-bold">{log.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'certificats' && (
          <div className="space-y-4 max-w-xl mx-auto">
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
              <FileCheck size={18} className="text-blanxart-blue-600" />
              Gestió i signatura de convenis de seguretat RGPD
            </h4>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
              <p className="text-xs text-slate-600 font-medium">Tots els estudiants i treballadors de l'Hospital Blanxart han de signar digitalment l'Acord de Confidencialitat (NDA) abans d'iniciar les pràctiques en alternança dual (FCT).</p>

              <form onSubmit={handleGenerateNDA} className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label htmlFor="ndaNameField" className="text-[10px] font-bold text-slate-500 uppercase">Nom complet de l'estudiant</label>
                  <input
                    id="ndaNameField"
                    type="text"
                    required
                    value={ndaName}
                    onChange={(e) => setNdaName(e.target.value)}
                    placeholder="Montserrat Puig i Sole"
                    className="w-full text-xs p-2 bg-white border border-slate-300 rounded font-semibold mt-1"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-2 rounded shadow transition-all"
                  >
                    Generar NDA FCT
                  </button>
                </div>
              </form>

              {/* Render NDA PDF box */}
              {ndaGenerated && (
                <div className="space-y-3 animate-fade-in">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Conveni Contractual Formalitzat</span>
                  
                  <pre className="text-[10px] font-mono p-4 bg-white border border-slate-300 rounded shadow-inner whitespace-pre-wrap leading-relaxed">
                    {ndaText}
                  </pre>

                  <div className="flex justify-end">
                    <button
                      onClick={() => window.print()}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs px-3 py-1.5 rounded shadow transition-all flex items-center gap-1 border"
                    >
                      <Printer size={12} />
                      Imprimir NDA signat
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default RGPDModule;
