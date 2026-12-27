import React, { useState } from 'react';
import { db, type LabOrder, type LabResult } from '../../shared/db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '../../shared/store/useAppStore';
import { LAB_PANELS, generarValorNormal, generarValorPatologic, getFlag } from './laboratoryData';
import { FlaskConical, Beaker, Microscope, ClipboardList, Search, Plus, CheckCircle2, XCircle, Activity, Clock } from 'lucide-react';

const SUB_TABS = [
  { id: 'peticions', label: 'Peticions', icon: ClipboardList },
  { id: 'processar', label: 'Processar', icon: Beaker },
  { id: 'resultats', label: 'Resultats', icon: Microscope },
  { id: 'panell', label: 'Panell clínic', icon: Activity },
];

const METGES = ['Dr. Martínez', 'Dra. Font', 'Dr. Vidal', 'Dra. Roca', 'Dr. Pons'];
const SERVEIS = ['Medicina Interna', 'Traumatologia', 'Cirurgia General', 'Urologia', 'Cardiologia', 'Pneumologia'];

/** Identificador únic per a una mostra processada (fora del render: usa rellotge i aleatori). */
function generarResultId(): string {
  return `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function formatDate(iso: string): string {
  try { return new Date(iso).toLocaleDateString('ca-ES'); } catch { return iso; }
}

const LaboratoryModule: React.FC = () => {
  const { triggerAuditLog, addScore, userRole } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState('peticions');

  // Si el rol no és de laboratori i érem al sub-tab 'processar', torna a peticions
  if (userRole !== 'laboratori' && activeSubTab === 'processar') {
    setActiveSubTab('peticions');
  }
  const [filterPatient, setFilterPatient] = useState('');
  const [filterPanel, setFilterPanel] = useState('Tots');

  // Modal pet petició
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [newPatientNhc, setNewPatientNhc] = useState('');
  const [newPatientSearch, setNewPatientSearch] = useState('');
  const [newPanel, setNewPanel] = useState(LAB_PANELS[0].id);
  const [newPrioritat, setNewPrioritat] = useState<'ordinaria' | 'urgent'>('ordinaria');

  // Live queries
  const orders = useLiveQuery(() => db.labOrders.toArray());
  const results = useLiveQuery(() => db.labResults.toArray());
  const patients = useLiveQuery(() => db.patients.toArray());

  const nomPacient = (nhc: string): string => {
    const p = patients?.find(p => p.nhc === nhc);
    return p ? `${p.cognoms}, ${p.nom}` : nhc;
  };

  const handleCreateOrder = async () => {
    if (!newPatientNhc) return;
    const id = `lab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    await db.labOrders.add({
      id,
      patientNhc: newPatientNhc,
      dataPeticio: new Date().toISOString(),
      servei: SERVEIS[Math.floor(Math.random() * SERVEIS.length)],
      metgeSol·licitant: METGES[Math.floor(Math.random() * METGES.length)],
      testPanel: newPanel,
      prioritat: newPrioritat,
      estat: 'pendent',
    } as LabOrder);
    await triggerAuditLog('CREATE', 'lab', id, `Petició de ${newPanel} per a ${newPatientNhc}`);
    await addScore(10);
    setShowNewOrder(false);
    setNewPatientNhc('');
    setNewPatientSearch('');
  };

  const handleProcessOrder = async (order: LabOrder) => {
    const panel = LAB_PANELS.find(p => p.id === order.testPanel);
    if (!panel) return;

    await db.labOrders.update(order.id, { estat: 'processant' });
    await triggerAuditLog('UPDATE', 'lab', order.id, 'Processant mostra');

    // Esperar 1.5s simulant processament
    await new Promise(r => setTimeout(r, 1500));

    const resultId = generarResultId();
    const newResult: LabResult = {
      id: resultId,
      orderId: order.id,
      patientNhc: order.patientNhc,
      dataProcessament: new Date().toISOString(),
      testPanel: order.testPanel,
      parameters: panel.parameters.map(p => {
        const low = parseFloat(p.refLow);
        const high = parseFloat(p.refHigh);
        // Aleatòriament, donem un 70% de valors normals, 30% patològics
        const isPatologic = Math.random() < 0.3;
        const value = isPatologic
          ? generarValorPatologic(low, high, Math.random() < 0.5 ? 'alt' : 'baix', Math.round(Math.random() * 2 + 1))
          : generarValorNormal(low, high);
        return {
          name: p.name,
          value,
          unit: p.unit,
          refLow: p.refLow,
          refHigh: p.refHigh,
          flag: getFlag(value, p.refLow, p.refHigh),
        };
      }),
      estat: 'completat',
    };
    await db.labResults.add(newResult);
    await db.labOrders.update(order.id, { estat: 'completat' });
    await triggerAuditLog('CREATE', 'lab', resultId, `Resultats ${order.testPanel} per a ${order.patientNhc}`);
    await addScore(25);
  };

  const handleValidateResult = async (result: LabResult) => {
    await db.labResults.update(result.id, {
      estat: 'validat',
      validatPer: userRole.toUpperCase(),
      dataValidacio: new Date().toISOString(),
    });
    await triggerAuditLog('UPDATE', 'lab', result.id, 'Resultats validats');
    await addScore(10);
  };

  const handleCancelOrder = async (order: LabOrder) => {
    await db.labOrders.update(order.id, { estat: 'anul·lat' });
    await triggerAuditLog('UPDATE', 'lab', order.id, 'Petició anul·lada');
  };

  const pendingOrders = (orders || []).filter(o => o.estat === 'pendent');
  const processingOrders = (orders || []).filter(o => o.estat === 'processant');
  const completedOrders = (orders || []).filter(o => o.estat === 'completat');
  const pendingResults = (results || []).filter(r => r.estat !== 'validat');

  return (
    <div className="space-y-4">
      {/* Capçalera */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <FlaskConical size={20} className="text-blanxart-blue-600" />
            <h2 className="font-bold text-slate-800 text-sm">Laboratori Clínic</h2>
          </div>
          {userRole !== 'laboratori' ? (
            <button onClick={() => setShowNewOrder(true)}
              className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-3 py-1.5 rounded flex items-center gap-1 transition-all">
              <Plus size={14} /> Nova Petició
            </button>
          ) : null}
        </div>
        <div className="grid grid-cols-4 gap-3 mt-4">
          <div className="bg-slate-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Pendents</span>
            <span className="text-lg font-mono font-extrabold text-amber-600 block">{pendingOrders.length}</span>
          </div>
          <div className="bg-slate-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-blue-600 uppercase block">Processant</span>
            <span className="text-lg font-mono font-extrabold text-blue-600 block">{processingOrders.length}</span>
          </div>
          <div className="bg-slate-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-emerald-600 uppercase block">Completats</span>
            <span className="text-lg font-mono font-extrabold text-emerald-600 block">{completedOrders.length}</span>
          </div>
          <div className="bg-slate-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-purple-600 uppercase block">Resultats pendents validar</span>
            <span className="text-lg font-mono font-extrabold text-purple-600 block">{pendingResults.length}</span>
          </div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="bg-white border border-slate-200 rounded-lg p-1 flex gap-1">
        {SUB_TABS.filter(tab => {
          // El sub-tab 'processar' només el veu el rol laboratori
          if (tab.id === 'processar' && userRole !== 'laboratori') return false;
          return true;
        }).map(tab => (
          <button key={tab.id} onClick={() => setActiveSubTab(tab.id)}
            className={`flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded transition-all ${
              activeSubTab === tab.id ? 'bg-blanxart-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}>
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Peticions */}
      {activeSubTab === 'peticions' && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input type="text" placeholder="Filtrar per pacient..." value={filterPatient} onChange={e => setFilterPatient(e.target.value)}
              className="text-xs border border-slate-300 rounded px-2 py-1 flex-1" />
            <select value={filterPanel} onChange={e => setFilterPanel(e.target.value)}
              className="text-[10px] border border-slate-300 rounded px-2 py-1">
              <option value="Tots">Tots els panels</option>
              {LAB_PANELS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          {(orders || []).filter(o => filterPatient === '' || o.patientNhc.includes(filterPatient))
            .filter(o => filterPanel === 'Tots' || o.testPanel === filterPanel)
            .sort((a, b) => a.dataPeticio < b.dataPeticio ? 1 : -1).map(order => (
            <div key={order.id} className={`bg-white border rounded-lg p-3 shadow-sm ${
              order.estat === 'pendent' ? 'border-l-4 border-l-amber-400' :
              order.estat === 'processant' ? 'border-l-4 border-l-blue-400' :
              order.estat === 'completat' ? 'border-l-4 border-l-emerald-400' :
              'border-l-4 border-l-slate-300 opacity-60'
            }`}>
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs">{nomPacient(order.patientNhc)}</span>
                    <span className="bg-slate-100 text-slate-700 text-[9px] font-bold px-1.5 py-0.5 rounded text-[10px]">{order.testPanel}</span>
                    <span className="text-[9px] text-slate-500">{formatDate(order.dataPeticio)}</span>
                    {order.prioritat === 'urgent' && <span className="bg-red-50 text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded">Urgent</span>}
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      order.estat === 'pendent' ? 'bg-amber-50 text-amber-700' :
                      order.estat === 'processant' ? 'bg-blue-50 text-blue-700' :
                      order.estat === 'completat' ? 'bg-emerald-50 text-emerald-700' :
                      'bg-slate-100 text-slate-500'
                    }`}>{order.estat}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">{order.metgeSol·licitant} · {order.servei}</div>
                </div>
                <div className="flex gap-1 shrink-0">
                  {order.estat === 'pendent' && userRole !== 'laboratori' && (
                    <button onClick={() => handleCancelOrder(order)} title="Anul·lar"
                      className="p-1.5 rounded hover:bg-red-50 text-red-500 transition-all"><XCircle size={16} /></button>
                  )}
                  {order.estat === 'pendent' && userRole === 'laboratori' && (
                    <button onClick={() => handleProcessOrder(order)} title="Processar mostra"
                      className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-[10px] px-2.5 py-1 rounded flex items-center gap-1 transition-all">
                      <Beaker size={12} /> Processar (+25 XP)
                    </button>
                  )}
                  {order.estat === 'processant' && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-blue-600"><Clock size={12} /> Processant...</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Processar */}
      {activeSubTab === 'processar' && (
        <div className="space-y-2">
          {pendingOrders.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <Beaker size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 font-semibold">No hi ha peticions pendents de processar</p>
            </div>
          ) : pendingOrders.map(order => (
            <div key={order.id} className="bg-white border border-amber-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-xs">{nomPacient(order.patientNhc)}</span>
                  <div className="text-[10px] text-slate-500">{order.testPanel} · {order.servei} · {formatDate(order.dataPeticio)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500">{LAB_PANELS.find(p => p.id === order.testPanel)?.parameters.length || 0} paràmetres</span>
                  <button onClick={() => handleProcessOrder(order)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-3 py-1.5 rounded flex items-center gap-1 transition-all">
                    <Microscope size={12} /> Processar (+25 XP)
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Resultats */}
      {activeSubTab === 'resultats' && (
        <div className="space-y-3">
          {(results || []).filter(r => filterPatient === '' || r.patientNhc.includes(filterPatient))
            .sort((a, b) => a.dataProcessament < b.dataProcessament ? 1 : -1).map(result => {
            const panel = LAB_PANELS.find(p => p.id === result.testPanel);
            return (
              <div key={result.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs">{nomPacient(result.patientNhc)}</span>
                    <span className="bg-slate-100 text-slate-700 text-[9px] font-bold px-1.5 py-0.5 rounded">{panel?.name || result.testPanel}</span>
                    <span className="text-[10px] text-slate-500">{formatDate(result.dataProcessament)}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      result.estat === 'validat' ? 'bg-emerald-50 text-emerald-700' :
                      'bg-amber-50 text-amber-700'
                    }`}>{result.estat === 'validat' ? '✅ Validat' : '⏳ Completat'}</span>
                  </div>
                  {result.estat !== 'validat' && (
                    <button onClick={() => handleValidateResult(result)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1 rounded flex items-center gap-1 transition-all">
                      <CheckCircle2 size={12} /> Validar (+10 XP)
                    </button>
                  )}
                </div>
                <table className="w-full text-[10px] border-collapse">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="text-left p-1.5 font-bold text-slate-500">Paràmetre</th>
                      <th className="text-right p-1.5 font-bold text-slate-500">Resultat</th>
                      <th className="text-center p-1.5 font-bold text-slate-500">Unitats</th>
                      <th className="text-center p-1.5 font-bold text-slate-500">Valors ref.</th>
                      <th className="text-center p-1.5 font-bold text-slate-500">Flag</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.parameters.map((p, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                        <td className="p-1.5 font-semibold text-slate-700">{p.name}</td>
                        <td className={`text-right p-1.5 font-mono font-bold ${
                          p.flag === 'H' ? 'text-red-600' : p.flag === 'L' ? 'text-orange-600' : ''
                        }`}>{p.value}</td>
                        <td className="text-center p-1.5 text-slate-500">{p.unit}</td>
                        <td className="text-center p-1.5 text-slate-500">{p.refLow} – {p.refHigh}</td>
                        <td className="text-center p-1.5">
                          <span className={`font-bold px-1.5 py-0.5 rounded ${
                            p.flag === 'N' ? 'text-emerald-600 bg-emerald-50' :
                            p.flag === 'H' ? 'text-red-600 bg-red-50' :
                            'text-orange-600 bg-orange-50'
                          }`}>{p.flag}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
          {(!results || results.length === 0) && (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <Microscope size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 font-semibold">Processa peticions de laboratori per veure resultats</p>
            </div>
          )}
        </div>
      )}

      {/* Panell clínic */}
      {activeSubTab === 'panell' && (
        <div className="space-y-3">
          <p className="text-[11px] text-slate-500 font-semibold">Consulta els panels analítics disponibles al laboratori amb els seus paràmetres i valors de referència.</p>
          {LAB_PANELS.map(panel => (
            <div key={panel.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <FlaskConical size={16} className="text-blanxart-blue-600" />
                <h3 className="font-bold text-xs text-slate-800">{panel.name}</h3>
                <span className="text-[9px] text-slate-500">· {panel.description}</span>
              </div>
              <table className="w-full text-[10px] border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left p-1.5 font-bold text-slate-500">Paràmetre</th>
                    <th className="text-center p-1.5 font-bold text-slate-500">Unitats</th>
                    <th className="text-center p-1.5 font-bold text-slate-500">Valors de referència</th>
                  </tr>
                </thead>
                <tbody>
                  {panel.parameters.map((p, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                      <td className="p-1.5 font-semibold text-slate-700">{p.name}</td>
                      <td className="text-center p-1.5 text-slate-500">{p.unit}</td>
                      <td className="text-center p-1.5 text-slate-500">{p.refLow} – {p.refHigh}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Nova petició */}
      {showNewOrder && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-blanxart-blue-600 text-white p-3.5 flex items-center justify-between">
              <h4 className="font-bold text-sm flex items-center gap-2"><FlaskConical size={16} /> Nova Petició de Laboratori</h4>
              <button onClick={() => setShowNewOrder(false)} className="text-white hover:text-slate-200 font-bold text-lg">&times;</button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pacient</label>
                <div className="relative">
                  <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" value={newPatientSearch} onChange={e => setNewPatientSearch(e.target.value)}
                    placeholder="Cerca per nom o NHC..."
                    className="w-full text-xs pl-7 pr-2 py-1.5 border border-slate-300 rounded" />
                </div>
                {newPatientSearch && patients && (
                  <div className="mt-1 max-h-24 overflow-y-auto border border-slate-200 rounded">
                    {patients.filter(p => p.nhc.toLowerCase().includes(newPatientSearch.toLowerCase()) ||
                      `${p.nom} ${p.cognoms}`.toLowerCase().includes(newPatientSearch.toLowerCase())
                    ).slice(0, 5).map(p => (
                      <button key={p.nhc} onClick={() => { setNewPatientNhc(p.nhc); setNewPatientSearch(`${p.cognoms}, ${p.nom}`); }}
                        className={`w-full text-left text-xs px-2 py-1 hover:bg-blanxart-blue-50 ${newPatientNhc === p.nhc ? 'bg-blanxart-blue-50 font-bold' : ''}`}>
                        {p.cognoms}, {p.nom} ({p.nhc})
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Panel analític</label>
                <select value={newPanel} onChange={e => setNewPanel(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded px-2 py-1.5">
                  {LAB_PANELS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Prioritat</label>
                <div className="flex gap-2">
                  {(['ordinaria', 'urgent'] as const).map(p => (
                    <button key={p} onClick={() => setNewPrioritat(p)}
                      className={`text-[10px] font-bold px-3 py-1 rounded transition-all ${
                        newPrioritat === p ? 'bg-blanxart-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}>{p}</button>
                  ))}
                </div>
              </div>
              <button onClick={handleCreateOrder} disabled={!newPatientNhc}
                className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 disabled:bg-slate-300 text-white font-bold text-xs py-2 rounded transition-all flex items-center justify-center gap-1">
                <Plus size={14} /> Crear Petició (+10 XP)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LaboratoryModule;