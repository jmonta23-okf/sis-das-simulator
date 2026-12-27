import React, { useState } from 'react';
import { db, type CMBDRecord } from '../../shared/db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '../../shared/store/useAppStore';
import KPIsDashboard from '../../shared/components/KPIsDashboard';
import { CMBDValidator2026 } from './CMBDValidator2026';
import { CMBD_CASES_2026 } from './CMBDCases2026';
import { BarChart3, ShieldAlert, CheckCircle, AlertCircle, FileSpreadsheet, Search, Shield, DollarSign } from 'lucide-react';
import { pushCMBDToBilling } from '../../shared/hooks/useCrossModuleFlows';

export const CMBDModule: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'registre' | 'validador' | 'bi' | 'validator2026'>('registre');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRecord, setSelectedRecord] = useState<CMBDRecord | null>(null);
  const [billingMsg, setBillingMsg] = useState<string | null>(null);

  const { triggerAuditLog, addScore } = useAppStore();

  // Queries
  const cmbdRecords = useLiveQuery(() => db.cmbdRecords.toArray());

  const filteredRecords = cmbdRecords
    ? cmbdRecords.filter(r => 
        r.nhc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.diagnosticPrincipal.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 15)
    : [];

  // CMBD rules validator engine
  const validateCMBDRecord = (r: CMBDRecord) => {
    const errors: string[] = [];

    // Rule 1: Missing primary diagnosis
    if (!r.diagnosticPrincipal) {
      errors.push('CRÍTIC: Manca de diagnòstic principal de l\'alta.');
    }

    // Rule 2: Wrong dates
    const dateIng = new Date(r.dataIngres);
    const dateAlt = new Date(r.dataAlta);
    if (dateAlt < dateIng) {
      errors.push('CRÍTIC: Incoherència cronològica - data d\'alta anterior a l\'ingrés.');
    }

    // Rule 3: Obstetric code on Male patient
    // Obstetric codes start with 'O' in ICD-10
    if (r.diagnosticPrincipal.startsWith('O') && r.sexe === 'M') {
      errors.push('CRÍTIC: Incompatibilitat de gènere - Codi obstètric (part O82.0) en pacient masculí.');
    }

    // Rule 4: Outlier length of stays (>30 days)
    const stayMs = dateAlt.getTime() - dateIng.getTime();
    const stayDays = stayMs / (24 * 60 * 60 * 1000);
    if (stayDays > 30) {
      errors.push('ADVERTÈNCIA: Estada atípica prolongada superior a 30 dies.');
    }

    // Rule 5: Impossible age
    if (r.edatIngres < 0 || r.edatIngres > 115) {
      errors.push('CRÍTIC: Edat registrada a l\'ingrés impossible o fora de rang.');
    }

    return errors;
  };

  const handleFixValidation = async (r: CMBDRecord) => {
    try {
      // simulate fixing gender conflict in DB
      await db.cmbdRecords.update(r.id, {
        sexe: 'F' // Change male obstetric patient to female
      });
      await triggerAuditLog('UPDATE', 'cmbd', r.id, `Corregida incompatibilitat de gènere en validació CMBD CatSalut.`);
      await addScore(25);
      alert('Resolt! S\'ha corregit l\'error d\'incompatibilitat demogràfica al CMBD.');
      
      const updated = await db.cmbdRecords.get(r.id);
      setSelectedRecord(updated || null);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-4">
      {/* Sub tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-2 shadow-sm gap-1">
        <button
          onClick={() => setActiveSubTab('registre')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'registre' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileSpreadsheet size={14} />
          Registre CMBD Clínic
        </button>

        <button
          onClick={() => setActiveSubTab('validador')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'validador' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShieldAlert size={14} />
          Motor de Validació CatSalut
        </button>

        <button
          onClick={() => setActiveSubTab('bi')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'bi' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BarChart3 size={14} />
          Dashboards de Comandament (BI)
        </button>

        <button
          onClick={() => setActiveSubTab('validator2026')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'validator2026' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Shield size={14} />
          Validador CMBD-HA 2026
        </button>
      </div>

      {/* Wrapper */}
      <div className="bg-white border border-slate-200 rounded-b-lg p-4 shadow-sm min-h-96">
        {activeSubTab === 'registre' && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h4 className="font-bold text-slate-800 text-sm">Arxiu de Registres CMBD del Centre</h4>
              
              <div className="relative w-full max-w-sm">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search size={16} className="text-slate-400" />
                </span>
                <input
                  type="text"
                  placeholder="Cerca per NHC o codi de diagnòstic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm pl-9 pr-4 py-1.5 border border-slate-300 rounded-lg focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* List */}
              <div className="md:col-span-2 border border-slate-200 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 font-bold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">ID Registre</th>
                      <th className="px-3 py-2">NHC Pacient</th>
                      <th className="px-3 py-2">Ingrés</th>
                      <th className="px-3 py-2">Alta</th>
                      <th className="px-3 py-2">Codi Diagnòstic Principal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredRecords.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => setSelectedRecord(r)}
                        className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                          selectedRecord?.id === r.id ? 'bg-blanxart-blue-50/50' : ''
                        }`}
                      >
                        <td className="px-3 py-2 font-mono font-bold text-blanxart-blue-600">{r.id}</td>
                        <td className="px-3 py-2 font-mono">{r.nhc}</td>
                        <td className="px-3 py-2 text-slate-500 font-mono">{r.dataIngres}</td>
                        <td className="px-3 py-2 text-slate-500 font-mono">{r.dataAlta}</td>
                        <td className="px-3 py-2 font-mono font-semibold text-slate-700">{r.diagnosticPrincipal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Inspect Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between shadow-inner">
                {selectedRecord ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Detalls Full CMBD</span>
                      <h4 className="font-bold text-slate-800 text-sm mt-0.5">{selectedRecord.id}</h4>
                      <span className="text-[10px] font-mono text-slate-500">Pacient: {selectedRecord.nhc}</span>
                    </div>

                    <div className="text-xs space-y-1.5 text-slate-600 font-medium font-mono">
                      <div><strong>Centre Codi:</strong> {selectedRecord.centreCodi} (Blanxart)</div>
                      <div><strong>Ingrés:</strong> {selectedRecord.dataIngres}</div>
                      <div><strong>Alta:</strong> {selectedRecord.dataAlta}</div>
                      <div><strong>Tipus Alta:</strong> {selectedRecord.tipusAlta}</div>
                      <div><strong>DP:</strong> <span className="font-bold text-slate-800">{selectedRecord.diagnosticPrincipal}</span></div>
                      <div><strong>DS:</strong> {selectedRecord.diagnosticsSecundaris.join(', ') || 'Cap'}</div>
                      <div><strong>Edat Alta:</strong> {selectedRecord.edatIngres} anys</div>
                      <div><strong>GRD Assignat:</strong> <span className="text-blanxart-blue-600 font-bold">{selectedRecord.grupGRD}</span></div>
                      <div><strong>Pes GRD:</strong> {selectedRecord.pesGRD}</div>
                    </div>

                    <button
                      onClick={async () => {
                        await triggerAuditLog('EXPORT', 'cmbd', selectedRecord.id, `Exportat registre CMBD individual en format JSON CatSalut.`);
                        await addScore(10);
                        alert(`JSON exportat al portapapers!:\n${JSON.stringify(selectedRecord, null, 2)}`);
                      }}
                      className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-1.5 rounded transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      Exportar Fitxer CMBD
                    </button>

                    <button
                      onClick={async () => {
                        try {
                          const result = await pushCMBDToBilling(selectedRecord.id);
                          setBillingMsg(`✅ Factura ${result.invoiceId} generada per ${result.importTotal.toLocaleString()}€`);
                          await triggerAuditLog('CREATE', 'billing', result.invoiceId, `Enviada factura des de CMBD: ${result.invoiceId}`);
                          await addScore(25);
                        } catch (e) {
                          setBillingMsg(`❌ Error: ${e instanceof Error ? e.message : 'Error desconegut'}`);
                        }
                      }}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-1.5 rounded transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      <DollarSign size={12} />
                      Enviar a Facturació
                    </button>

                    {billingMsg && (
                      <div className={`text-[10px] p-2 rounded border font-semibold ${
                        billingMsg.startsWith('✅') 
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                          : 'bg-red-50 border-red-200 text-red-700'
                      }`}>
                        {billingMsg}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-16 text-slate-400 text-xs font-semibold my-auto">
                    Selecciona un registre CMBD de la llista per obrir el seu desglossament i verificar la seva integració amb els grups de finançament (GRD).
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'validador' && (
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Auditoria CMBD: Motor de Regles CatSalut</h4>
            <p className="text-xs text-slate-500 font-medium">Revisa incongruències o incompatibilitats clíniques (gèneres obstètrics en homes, dates impossibles) abans de l'enviament oficial de fitxers.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Conflicts list */}
              <div className="md:col-span-2 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Registres amb alertes actives</span>
                
                {cmbdRecords ? cmbdRecords.slice(0, 3).map((r, idx) => {
                  // Simulate some conflicts for students to solve
                  const mockConflictRecord = { ...r };
                  if (idx === 0) {
                    mockConflictRecord.diagnosticPrincipal = 'O82.0'; // Part por cesarea
                    mockConflictRecord.sexe = 'M'; // Male!
                  }
                  
                  const errors = validateCMBDRecord(mockConflictRecord);

                  return (
                    <div key={idx} className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <strong className="text-xs text-slate-800 font-mono">{mockConflictRecord.id} (NHC: {mockConflictRecord.nhc})</strong>
                          <span className="text-[10px] text-slate-500 font-mono block">DP: {mockConflictRecord.diagnosticPrincipal} · Sexe: {mockConflictRecord.sexe}</span>
                        </div>
                        <span className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase bg-red-100 text-red-700 border border-red-200">
                          Error de Regla
                        </span>
                      </div>

                      <div className="space-y-1">
                        {errors.map((err, eIdx) => (
                          <div key={eIdx} className="text-[11px] text-red-700 bg-red-50 border border-red-100 p-1.5 rounded flex items-center gap-1">
                            <AlertCircle size={12} className="text-red-600 shrink-0" />
                            <span>{err}</span>
                          </div>
                        ))}
                      </div>

                      {/* Action to resolve */}
                      {mockConflictRecord.sexe === 'M' && mockConflictRecord.diagnosticPrincipal === 'O82.0' && (
                        <button
                          onClick={() => handleFixValidation(mockConflictRecord)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[10px] px-2.5 py-1 rounded transition-all ml-auto"
                        >
                          Corregir gènere (Femení)
                        </button>
                      )}
                    </div>
                  );
                }) : null}
              </div>

              {/* Side rules details */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 shadow-inner text-xs space-y-3">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Normativa de qualitat CatSalut</span>
                <div className="space-y-2 text-slate-600">
                  <div className="flex items-start gap-1">
                    <CheckCircle size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Regla de Cohort Gènere:</strong> Els codis del capítol XV (Obstetrícia O00-O9A) només s'admeten per a pacients de gènere Femení.</span>
                  </div>
                  <div className="flex items-start gap-1">
                    <CheckCircle size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Regla de coherència temporal:</strong> Data d'alta mai pot ser anterior al dia de registre d'ingrés agut.</span>
                  </div>
                  <div className="flex items-start gap-1">
                    <CheckCircle size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Estades prolongades:</strong> Es requereix validació o auditoria de documentació addicional per a ingressos de més de 30 dies.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'bi' && (
          <KPIsDashboard />
        )}

        {activeSubTab === 'validator2026' && (
          <CMBDValidator2026 registres={CMBD_CASES_2026.map(c => c.dades)} casos={CMBD_CASES_2026} />
        )}
      </div>
    </div>
  );
};
export default CMBDModule;
