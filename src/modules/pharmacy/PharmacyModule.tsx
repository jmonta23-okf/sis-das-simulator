import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type PharmacyPrescription, type NarcoticsLogEntry } from '../../shared/db/schema';
import {
  HOSPITAL_DRUGS, SERVEIS_HOSPITAL, METGES, FARMACEUTICS,
  checkInteractions, checkAllergies, seedPharmacyData, generateId,
} from './pharmacyData';
import {
  Pill, ClipboardList, Syringe, BookOpen, AlertTriangle,
  CheckCircle2, AlertCircle, Info, XCircle, Search, Plus, Activity,
} from 'lucide-react';

const SUB_TABS = [
  { id: 'prescripcions', label: 'Prescripcions', icon: ClipboardList },
  { id: 'dispensacio', label: 'Dispensar', icon: Syringe },
  { id: 'carro', label: 'Carro de medicació', icon: Pill },
  { id: 'estupefaents', label: 'Estupefaents', icon: BookOpen },
  { id: 'alertes', label: 'Alertes', icon: AlertTriangle },
];

function nomPacient(nhc: string, patients: { nhc: string; nom: string; cognoms: string }[]): string {
  const p = patients?.find(p => p.nhc === nhc);
  return p ? `${p.cognoms}, ${p.nom}` : nhc;
}

const PharmacyModule: React.FC = () => {
  const { userRole, triggerAuditLog, addScore } = useAppStore();
  const [activeSubTab, setActiveSubTab] = useState('prescripcions');
  const [searchPacient, setSearchPacient] = useState('');
  const [showNewPrescription, setShowNewPrescription] = useState(false);

  const prescs = useLiveQuery(() => db.pharmacyPrescriptions.toArray());
  const narcLogs = useLiveQuery(() => db.narcoticsLog.orderBy('data').reverse().toArray());
  const patients = useLiveQuery(() => db.patients.toArray());

  useEffect(() => {
    if (patients && patients.length > 0 && prescs !== undefined && prescs.length === 0) {
      const nhcs = patients.map(p => p.nhc).slice(0, 15);
      seedPharmacyData(nhcs);
    }
  }, [patients, prescs]);

  // Només farmàcia i DAS poden veure estupefaents: si el rol canvia, torna a prescripcions
  if (activeSubTab === 'estupefaents' && userRole !== 'farmacia' && userRole !== 'DAS') {
    setActiveSubTab('prescripcions');
  }

  const handleValidate = async (rx: PharmacyPrescription) => {
    const drug = HOSPITAL_DRUGS.find(d => d.codNacion === rx.drugCodNacion);
    const activeOthers = (prescs || []).filter(p => p.estat === 'activa' && p.id !== rx.id);

    if (drug) {
      const interaction = checkInteractions(activeOthers, drug);
      if (interaction) {
        await db.pharmacyPrescriptions.update(rx.id, {
          estat: 'suspesa',
          alerta: interaction.alerta,
          gravetatAlerta: interaction.gravetat,
        });
        await triggerAuditLog('UPDATE', 'pharmacy', rx.id, `Suspès: ${interaction.alerta}`);
        return;
      }
      const patient = patients?.find(p => p.nhc === rx.patientNhc);
      if (patient && patient.allergies?.length > 0 && checkAllergies(drug, patient.allergies)) {
        await db.pharmacyPrescriptions.update(rx.id, {
          estat: 'suspesa',
          alerta: `Al·lèrgia documentada`,
          gravetatAlerta: 'greu',
        });
        await triggerAuditLog('UPDATE', 'pharmacy', rx.id, 'Suspès per al·lèrgia');
        return;
      }
    }

    await db.pharmacyPrescriptions.update(rx.id, { estat: 'validada' });
    await triggerAuditLog('UPDATE', 'pharmacy', rx.id, 'Validada');
    await addScore(10);
  };

  const handleDispense = async (rx: PharmacyPrescription) => {
    const dispId = generateId();
    await db.pharmacyDispensations.add({
      id: dispId,
      prescriptionId: rx.id,
      patientNhc: rx.patientNhc,
      drugCodNacion: rx.drugCodNacion,
      drugNom: rx.drugNom,
      dosis: rx.dosis,
      quantitat: 1,
      via: rx.via,
      dataDispensacio: new Date().toISOString(),
      dispensatPer: userRole.toUpperCase(),
    });
    await db.pharmacyPrescriptions.update(rx.id, { estat: 'dispensada' });
    await triggerAuditLog('CREATE', 'pharmacy', dispId, `Dispensació: ${rx.drugNom}`);
    await addScore(15);

    const drug = HOSPITAL_DRUGS.find(d => d.codNacion === rx.drugCodNacion);
    if (drug?.estupefaent) {
      const narcId = generateId();
      await db.narcoticsLog.add({
        id: narcId,
        patientNhc: rx.patientNhc,
        drugCodNacion: rx.drugCodNacion,
        drugNom: rx.drugNom,
        dosis: rx.dosis,
        quantitat: 1,
        data: new Date().toISOString(),
        metgePrescriptor: rx.metge,
        farmaceuticAutoritzador: FARMACEUTICS[0],
        infermerReceptor: '',
        tipus: 'dispensacio',
      });
      await triggerAuditLog('CREATE', 'narcotics', narcId, 'Registre estupefaent');
    }
  };

  const handleSuspend = async (rx: PharmacyPrescription) => {
    await db.pharmacyPrescriptions.update(rx.id, { estat: 'suspesa' });
    await triggerAuditLog('UPDATE', 'pharmacy', rx.id, 'Suspesa manualment');
  };

  const handleNewPrescription = async () => {
    const patientNhc = (document.getElementById('new-rx-nhc') as HTMLSelectElement)?.value;
    const drugCodNacion = (document.getElementById('new-rx-drug') as HTMLSelectElement)?.value;
    const servei = (document.getElementById('new-rx-servei') as HTMLSelectElement)?.value;
    if (!patientNhc || !drugCodNacion || !servei) return;

    const drug = HOSPITAL_DRUGS.find(d => d.codNacion === drugCodNacion);
    if (!drug) return;

    const rx: PharmacyPrescription = {
      id: generateId(),
      patientNhc,
      drugCodNacion,
      drugNom: drug.nom,
      servei,
      metge: METGES[Math.floor(Math.random() * METGES.length)],
      dosis: '1',
      via: drug.viesAdministracio[0] || 'Oral',
      frequencia: 'cada 8h',
      dataPrescripcio: new Date().toISOString(),
      estat: 'activa',
    };
    await db.pharmacyPrescriptions.add(rx);
    await triggerAuditLog('CREATE', 'pharmacy', rx.id, `Nova: ${drug.nom}`);
    await addScore(5);
    setShowNewPrescription(false);
  };

  const handleSignNarcotics = async (log: NarcoticsLogEntry) => {
    const infermer = prompt('Nom del/de la infermer/a receptor/a:');
    if (!infermer) return;
    await db.narcoticsLog.update(log.id, { infermerReceptor: infermer });
    await triggerAuditLog('UPDATE', 'narcotics', log.id, `Signat: ${infermer}`);
    await addScore(5);
  };

  const filteredPrescs = (prescs || []).filter(p =>
    searchPacient === '' ||
    p.patientNhc.includes(searchPacient) ||
    p.drugNom.toLowerCase().includes(searchPacient.toLowerCase())
  );
  const filteredNarcs = (narcLogs || []).filter(l =>
    searchPacient === '' ||
    l.patientNhc.includes(searchPacient) ||
    l.drugNom.toLowerCase().includes(searchPacient.toLowerCase())
  );

  const activePrescriptions = filteredPrescs.filter(p => p.estat === 'activa');
  const validatedPrescriptions = filteredPrescs.filter(p => p.estat === 'validada');
  const suspendedPrescriptions = filteredPrescs.filter(p => p.estat === 'suspesa');
  const dispensedPrescriptions = filteredPrescs.filter(p => p.estat === 'dispensada');
  const pendingSignNarc = (narcLogs || []).filter(l => l.tipus === 'dispensacio' && !l.infermerReceptor);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Pill size={20} className="text-blanxart-blue-600" />
            <h2 className="font-bold text-slate-800 text-sm">Farmàcia Hospitalària</h2>
          </div>
          <button onClick={() => setShowNewPrescription(true)}
            className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-3 py-1.5 rounded flex items-center gap-1 transition-all">
            <Plus size={14} /> Nova Prescripció
          </button>
        </div>
        <div className="grid grid-cols-6 gap-3 mt-4">
          <div className="bg-blue-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-blue-600 uppercase block">Actives</span>
            <span className="text-lg font-mono font-extrabold text-blue-600 block">{activePrescriptions.length}</span>
          </div>
          <div className="bg-green-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-green-600 uppercase block">Validades</span>
            <span className="text-lg font-mono font-extrabold text-green-600 block">{validatedPrescriptions.length}</span>
          </div>
          <div className="bg-emerald-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-emerald-600 uppercase block">Dispensades</span>
            <span className="text-lg font-mono font-extrabold text-emerald-600 block">{dispensedPrescriptions.length}</span>
          </div>
          <div className="bg-red-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-red-600 uppercase block">Suspeses</span>
            <span className="text-lg font-mono font-extrabold text-red-600 block">{suspendedPrescriptions.length}</span>
          </div>
          <div className="bg-amber-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-amber-600 uppercase block">Estupef. pend.</span>
            <span className="text-lg font-mono font-extrabold text-amber-600 block">{pendingSignNarc.length}</span>
          </div>
          <div className="bg-purple-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-purple-600 uppercase block">Catàleg</span>
            <span className="text-lg font-mono font-extrabold text-purple-600 block">{HOSPITAL_DRUGS.length}</span>
          </div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="bg-white border border-slate-200 rounded-lg p-1 flex gap-1 flex-wrap">
        {SUB_TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveSubTab(tab.id)}
            className={`flex items-center gap-1.5 text-[10px] font-bold px-3 py-1.5 rounded transition-all ${
              activeSubTab === tab.id ? 'bg-blanxart-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}>
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Search filter */}
      <div className="bg-white border border-slate-200 rounded-lg p-2 flex items-center gap-2">
        <Search size={14} className="text-slate-400 ml-1" />
        <input type="text" value={searchPacient} onChange={e => setSearchPacient(e.target.value)}
          placeholder="Cerca per NHC, nom de pacient o medicament..."
          className="text-[10px] border border-slate-300 rounded px-2 py-1 flex-1" />
        <span className="text-[10px] text-slate-500 font-semibold">{filteredPrescs.length} prescripcions</span>
      </div>

      {/* PRESCRIPCIONS */}
      {activeSubTab === 'prescripcions' && (
        <div className="space-y-2">
          {activePrescriptions.length === 0 && validatedPrescriptions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <ClipboardList size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 font-semibold">No hi ha prescripcions.</p>
            </div>
          ) : (
            <>
              {activePrescriptions.map(rx => (
                <div key={rx.id} className="bg-white border border-blue-200 border-l-4 border-l-blue-500 rounded-lg p-3.5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-bold text-xs">{nomPacient(rx.patientNhc, patients || [])}</span>
                        <span className="bg-blue-100 text-blue-700 text-[9px] font-bold px-1.5 py-0.5 rounded">Activa</span>
                        <span className="text-[9px] text-slate-500">{rx.servei}</span>
                      </div>
                      <p className="text-[11px] font-semibold text-slate-800">{rx.drugNom}</p>
                      <div className="text-[10px] text-slate-500 mt-1">{rx.metge} · {rx.dosis} · {rx.via} · {rx.frequencia}</div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => handleValidate(rx)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[9px] px-2 py-1 rounded flex items-center gap-1">
                        <CheckCircle2 size={11} /> Validar
                      </button>
                      <button onClick={() => handleSuspend(rx)}
                        className="bg-red-500 hover:bg-red-600 text-white font-bold text-[9px] px-2 py-1 rounded flex items-center gap-1">
                        <XCircle size={11} /> Suspendre
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {validatedPrescriptions.map(rx => (
                <div key={rx.id} className="bg-white border border-emerald-200 border-l-4 border-l-emerald-500 rounded-lg p-3.5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-xs">{nomPacient(rx.patientNhc, patients || [])}</span>
                        <span className="bg-emerald-100 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded">✅ Validada</span>
                      </div>
                      <p className="text-[11px] font-semibold">{rx.drugNom}</p>
                      <div className="text-[10px] text-slate-500">{rx.metge} · {rx.dosis} · {rx.via} · {rx.frequencia}</div>
                    </div>
                    <button onClick={() => handleDispense(rx)}
                      className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-[9px] px-2 py-1 rounded flex items-center gap-1">
                      <Syringe size={11} /> Dispensar
                    </button>
                  </div>
                </div>
              ))}
              {suspendedPrescriptions.map(rx => (
                <div key={rx.id} className="bg-white border border-red-200 border-l-4 border-l-red-500 rounded-lg p-3.5 shadow-sm opacity-70">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-xs">{nomPacient(rx.patientNhc, patients || [])}</span>
                        <span className="bg-red-100 text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded">Suspesa</span>
                      </div>
                      <p className="text-[11px] font-semibold">{rx.drugNom}</p>
                      {rx.alerta && <p className="text-[10px] text-red-600 font-semibold mt-1">{rx.alerta}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* DISPENSACIÓ */}
      {activeSubTab === 'dispensacio' && (
        <div className="space-y-2">
          {validatedPrescriptions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <Syringe size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 font-semibold">Valida prescripcions primer per poder dispensar.</p>
            </div>
          ) : validatedPrescriptions.map(rx => (
            <div key={rx.id} className="bg-white border border-emerald-200 rounded-lg p-3.5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-xs">{nomPacient(rx.patientNhc, patients || [])}</span>
                    <span className="text-[9px] text-slate-500">{rx.servei}</span>
                  </div>
                  <p className="text-[11px] font-semibold">{rx.drugNom}</p>
                  <div className="text-[10px] text-slate-500">{rx.dosis} · {rx.via} · {rx.frequencia}</div>
                </div>
                <button onClick={() => handleDispense(rx)}
                  className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-[9px] px-2.5 py-1 rounded flex items-center gap-1">
                  <Syringe size={11} /> Dispensar (+15 XP)
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CARRO DE MEDICACIÓ */}
      {activeSubTab === 'carro' && (
        <div className="space-y-2">
          {dispensedPrescriptions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <Pill size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 font-semibold">Dispensa medicaments per veure'ls al carro.</p>
            </div>
          ) : SERVEIS_HOSPITAL.map(servei => {
            const items = dispensedPrescriptions.filter(d => d.servei === servei);
            if (items.length === 0) return null;
            return (
              <div key={servei} className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
                <h3 className="font-bold text-xs text-slate-700 mb-2 flex items-center gap-1">
                  <Activity size={12} /> {servei}
                  <span className="text-[9px] font-normal text-slate-400">({items.length})</span>
                </h3>
                <div className="space-y-1">
                  {items.map(item => (
                    <div key={item.id} className="flex items-center justify-between text-[10px] bg-slate-50 rounded p-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{nomPacient(item.patientNhc, patients || [])}</span>
                        <span className="text-slate-600">{item.drugNom}</span>
                      </div>
                      <span className="text-slate-400 font-mono">{item.dosis} · {item.via}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ESTUPEFAENTS */}
      {activeSubTab === 'estupefaents' && (
        <div className="space-y-2">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-[10px] text-amber-800 font-semibold flex items-center gap-1">
              <BookOpen size={14} /> Llibre Oficial d'Estupefaents — Registre de dispensacions amb doble signatura.
            </p>
          </div>
          {pendingSignNarc.length > 0 && (
            <>
              <p className="text-[10px] font-bold text-amber-700">Pendents de signatura d'infermeria:</p>
              {pendingSignNarc.map(log => (
                <div key={log.id} className="bg-white border border-amber-200 border-l-4 border-l-amber-500 rounded-lg p-3.5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-xs">{nomPacient(log.patientNhc, patients || [])}</span>
                        <span className="bg-amber-100 text-amber-700 text-[9px] font-bold px-1.5 py-0.5 rounded">Pendent signatura</span>
                      </div>
                      <p className="text-[11px] font-semibold">{log.drugNom}</p>
                      <div className="text-[10px] text-slate-500 mt-1">
                        Dosi: {log.dosis} · Qtat: {log.quantitat} · Metge: {log.metgePrescriptor} · Farm.: {log.farmaceuticAutoritzador}
                      </div>
                    </div>
                    <button onClick={() => handleSignNarcotics(log)}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-[9px] px-2.5 py-1 rounded flex items-center gap-1">
                      <CheckCircle2 size={11} /> Signar (+5 XP)
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
          <p className="text-[10px] font-bold text-slate-500 mt-4">Historial:</p>
          {filteredNarcs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <BookOpen size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 font-semibold">No hi ha registres.</p>
            </div>
          ) : filteredNarcs.map(log => (
            <div key={log.id} className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-bold text-xs">{nomPacient(log.patientNhc, patients || [])}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                  log.infermerReceptor ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {log.infermerReceptor ? '✅ Signat' : '⚠ Pendent'}
                </span>
                <span className="text-[9px] text-slate-400">{new Date(log.data).toLocaleDateString('ca-ES')}</span>
              </div>
              <p className="text-[10px] text-slate-700">{log.drugNom} · {log.dosis} · {log.quantitat} ud.</p>
              <div className="text-[9px] text-slate-400 mt-1">
                Metge: {log.metgePrescriptor} · Farmàcia: {log.farmaceuticAutoritzador}
                {log.infermerReceptor && ` · Infermeria: ${log.infermerReceptor}`}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ALERTES */}
      {activeSubTab === 'alertes' && (
        <div className="space-y-2">
          {suspendedPrescriptions.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <AlertTriangle size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-500 font-semibold">No hi ha alertes actives.</p>
            </div>
          ) : suspendedPrescriptions.map(rx => (
            <div key={rx.id} className={`bg-white border rounded-lg p-3.5 shadow-sm border-l-4 ${
              rx.gravetatAlerta === 'greu' ? 'border-l-red-500 border-red-200' :
              rx.gravetatAlerta === 'moderada' ? 'border-l-amber-500 border-amber-200' :
              'border-l-blue-500 border-blue-200'
            }`}>
              <div className="flex items-start gap-3">
                {rx.gravetatAlerta === 'greu' ? <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" /> :
                 rx.gravetatAlerta === 'moderada' ? <AlertTriangle size={16} className="text-amber-500 mt-0.5 shrink-0" /> :
                 <Info size={16} className="text-blue-500 mt-0.5 shrink-0" />}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-xs">{nomPacient(rx.patientNhc, patients || [])}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                      rx.gravetatAlerta === 'greu' ? 'bg-red-50 text-red-700' :
                      rx.gravetatAlerta === 'moderada' ? 'bg-amber-50 text-amber-700' :
                      'bg-blue-50 text-blue-700'
                    }`}>
                      {rx.gravetatAlerta === 'greu' ? '🔴 Greu' : rx.gravetatAlerta === 'moderada' ? '🟡 Moderada' : '🔵 Lleu'}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-800">{rx.drugNom}</p>
                  <p className="text-[10px] text-red-600 font-semibold mt-1">{rx.alerta}</p>
                  <div className="text-[9px] text-slate-400 mt-1">Prescrit per: {rx.metge} · Servei: {rx.servei}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: Nova Prescripció */}
      {showNewPrescription && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-blanxart-blue-600 text-white p-3.5 flex items-center justify-between">
              <h4 className="font-bold text-sm flex items-center gap-2"><Pill size={16} /> Nova Prescripció</h4>
              <button onClick={() => setShowNewPrescription(false)} className="text-white hover:text-slate-200 font-bold text-lg">&times;</button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pacient</label>
                <select id="new-rx-nhc" className="w-full text-xs border border-slate-300 rounded px-2 py-1.5">
                  <option value="">Selecciona...</option>
                  {patients?.map(p => (
                    <option key={p.nhc} value={p.nhc}>{p.cognoms}, {p.nom}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Medicament</label>
                <select id="new-rx-drug" className="w-full text-xs border border-slate-300 rounded px-2 py-1.5">
                  <option value="">Selecciona...</option>
                  {HOSPITAL_DRUGS.map(d => (
                    <option key={d.codNacion} value={d.codNacion}>{d.nom}{d.estupefaent ? ' 🚫' : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Servei</label>
                <select id="new-rx-servei" className="w-full text-xs border border-slate-300 rounded px-2 py-1.5">
                  <option value="">Selecciona...</option>
                  {SERVEIS_HOSPITAL.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <button onClick={handleNewPrescription}
                className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-2 rounded transition-all flex items-center justify-center gap-1">
                <Plus size={14} /> Crear Prescripció (+5 XP)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacyModule;