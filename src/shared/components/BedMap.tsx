import React, { useState, useEffect } from 'react';
import { db, type Bed, type Patient } from '../db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { BedDouble, Info, LogOut, ShieldAlert } from 'lucide-react';

const SERVICES = [
  'Cardiologia', 'Digestiu', 'Traumatologia', 'Neurologia', 'Pediatria',
  'Ginecologia i Obstetrícia', 'Pneumologia', 'Cirurgia General', 'Urgències'
];
import { useAppStore } from '../store/useAppStore';

export const BedMap: React.FC = () => {
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  const [bedPatient, setBedPatient] = useState<Patient | null>(null);
  const [actionStatus, setActionStatus] = useState<string>('');
  
  const { userRole, triggerAuditLog, addScore } = useAppStore();

  // Query beds from Dexie
  const beds = useLiveQuery(() => db.beds.toArray());

  // Filter beds for the current selected floor
  const floorBeds = beds ? beds.filter(b => b.floor === selectedFloor) : [];

  // Recalculate KPIs based on all beds
  const totalBedsCount = beds ? beds.length : 0;
  const occupiedBedsCount = beds ? beds.filter(b => b.status === 'ocupat' || b.status === 'aïllament').length : 0;
  const cleaningCount = beds ? beds.filter(b => b.status === 'neteja').length : 0;
  const reservedCount = beds ? beds.filter(b => b.status === 'reservat').length : 0;
  const blockedCount = beds ? beds.filter(b => b.status === 'bloquejat').length : 0;

  const occupancyRate = totalBedsCount > 0 ? Math.round((occupiedBedsCount / totalBedsCount) * 100) : 0;

  // Load patient details when a bed is selected
  useEffect(() => {
    const loadPatient = async () => {
      if (selectedBed?.patientNhc) {
        const p = await db.patients.get(selectedBed.patientNhc);
        setBedPatient(p || null);
      } else {
        setBedPatient(null);
      }
      setActionStatus('');
    };
    loadPatient();
  }, [selectedBed]);

  if (!beds) {
    return <div className="text-center py-8 text-slate-500 font-semibold">Carregant el mapa de llits actiu...</div>;
  }

  // Handle discharge directly from the bed map
  const handleDischarge = async () => {
    if (!selectedBed) return;

    // Authorization check
    if (userRole !== 'metge' && userRole !== 'DAS') {
      setActionStatus(`Error de permís: Només els metges o el personal de DAS poden signar una alta hospitalària.`);
      return;
    }

    try {
      const patientNhc = selectedBed.patientNhc || '';
      
      // Update bed status in db
      await db.beds.update(selectedBed.id, {
        status: 'neteja',
        patientNhc: undefined,
        admissionDate: undefined
      });

      // Log action
      await triggerAuditLog('DELETE', 'bed', selectedBed.id, `Alta hospitalària del pacient ${patientNhc} efectuada des del mapa de llits. Llit passa a estat NETEJA.`);
      
      // Award gamification score
      await addScore(25);

      setActionStatus('Alta processada correctament! El llit s\'ha alliberat i ha passat a estat de neteja.');
      
      // Refresh current bed status
      const updatedBed = await db.beds.get(selectedBed.id);
      setSelectedBed(updatedBed || null);
    } catch (e) {
      console.error(e);
      setActionStatus('Error en processar l\'alta.');
    }
  };

  // Handle bed cleaning completion
  const handleCleanFinished = async () => {
    if (!selectedBed) return;
    try {
      await db.beds.update(selectedBed.id, { status: 'lliure' });
      await triggerAuditLog('UPDATE', 'bed', selectedBed.id, `Neteja de llit finalitzada. Llit disponible.`);
      await addScore(10);
      
      const updatedBed = await db.beds.get(selectedBed.id);
      setSelectedBed(updatedBed || null);
      setActionStatus('El llit ja està net i disponible per a nous ingressos!');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-4">
      {/* Real-time KPIs banner */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Ocupació Global</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-mono font-extrabold text-blanxart-blue-600">{occupancyRate}%</span>
            <span className="text-xs text-slate-400">({occupiedBedsCount}/{totalBedsCount})</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Llits en Neteja</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-mono font-extrabold text-orange-600">{cleaningCount}</span>
            <span className="text-xs text-slate-400">pendents</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Reservats</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-mono font-extrabold text-amber-600">{reservedCount}</span>
            <span className="text-xs text-slate-400">programats</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Bloquejats (Manteniment)</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-mono font-extrabold text-red-600">{blockedCount}</span>
            <span className="text-xs text-slate-400">tancats</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Estada Mitjana</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-mono font-extrabold text-emerald-600">5.4</span>
            <span className="text-xs text-slate-400">dies/pacient</span>
          </div>
        </div>
      </div>

      {/* Grid: Map + Detail drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Map box */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          {/* Header tabs (Floors) */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Plantes:</span>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                {[1, 2, 3, 4].map(floor => (
                  <button
                    key={floor}
                    onClick={() => setSelectedFloor(floor)}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                      selectedFloor === floor 
                        ? 'bg-white text-blanxart-blue-600 shadow-sm' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Planta {floor}
                  </button>
                ))}
              </div>
            </div>

            {/* Service label */}
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">
              Servei actiu: {SERVICES[(selectedFloor - 1) % SERVICES.length]}
            </span>
          </div>

          {/* Color Legenda */}
          <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4 bg-slate-50 rounded border border-slate-100 p-2 text-[10px] font-semibold text-slate-600 justify-center">
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-emerald-500 rounded-full inline-block"></span> Lliure
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-blanxart-blue-500 rounded-full inline-block"></span> Ocupat
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-amber-500 rounded-full inline-block"></span> Reservat
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-orange-500 rounded-full inline-block"></span> Neteja
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-red-600 rounded-full inline-block"></span> Bloquejat
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 bg-purple-600 rounded-full inline-block"></span> Aïllament
            </div>
          </div>

          {/* Beds Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-96 overflow-y-auto pr-1">
            {floorBeds.map((bed) => {
              const colors = {
                lliure: 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100',
                ocupat: 'bg-blanxart-blue-50 text-blanxart-blue-900 border-blanxart-blue-200 hover:bg-blanxart-blue-100',
                reservat: 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100',
                neteja: 'bg-orange-50 text-orange-900 border-orange-200 hover:bg-orange-100',
                bloquejat: 'bg-red-50 text-red-900 border-red-200 hover:bg-red-100',
                aïllament: 'bg-purple-50 text-purple-900 border-purple-200 hover:bg-purple-100'
              };
              
              const bedStyle = colors[bed.status] || 'bg-slate-50 border-slate-200';
              const dotColors = {
                lliure: 'bg-emerald-500',
                ocupat: 'bg-blanxart-blue-500',
                reservat: 'bg-amber-500',
                neteja: 'bg-orange-500',
                bloquejat: 'bg-red-600',
                aïllament: 'bg-purple-500'
              };
              const dotStyle = dotColors[bed.status] || 'bg-slate-400';

              return (
                <button
                  key={bed.id}
                  onClick={() => setSelectedBed(bed)}
                  className={`border rounded-lg p-2.5 text-left transition-all relative flex flex-col justify-between gap-2 shadow-sm ${bedStyle} ${
                    selectedBed?.id === bed.id ? 'ring-2 ring-blanxart-orange-500 border-transparent shadow-md scale-[1.02]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-slate-500">{bed.id}</span>
                    <span className={`w-2.5 h-2.5 rounded-full ${dotStyle}`}></span>
                  </div>

                  <div className="flex items-center gap-1.5 py-0.5">
                    <BedDouble size={16} className="opacity-80 shrink-0" />
                    <span className="text-xs font-bold">Llit {bed.room}-{bed.bedName}</span>
                  </div>

                  <span className="text-[9px] font-semibold tracking-wide uppercase opacity-75 truncate block">
                    {bed.status}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Info / Action side-drawer */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between min-h-80 shadow-sm">
          {selectedBed ? (
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Detalls del Llit</span>
                <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 mt-0.5">
                  <BedDouble size={18} className="text-blanxart-blue-600" />
                  Llit Planta {selectedBed.floor} · Habitació {selectedBed.room} · {selectedBed.bedName}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-500">Estat:</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    selectedBed.status === 'lliure' ? 'bg-emerald-100 text-emerald-800' :
                    selectedBed.status === 'ocupat' ? 'bg-blanxart-blue-100 text-blanxart-blue-800' :
                    selectedBed.status === 'neteja' ? 'bg-orange-100 text-orange-800' :
                    selectedBed.status === 'aïllament' ? 'bg-purple-100 text-purple-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedBed.status}
                  </span>
                </div>
              </div>

              {/* Patient in Bed card */}
              {selectedBed.patientNhc && bedPatient ? (
                <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Paciente Ocupant</span>
                      <strong className="text-xs text-slate-800 block mt-0.5">{bedPatient.nom} {bedPatient.cognoms}</strong>
                      <span className="text-[10px] font-mono text-slate-500 block">NHC: {bedPatient.nhc}</span>
                      <span className="text-[10px] font-mono text-slate-500 block">CIP: {bedPatient.sip}</span>
                    </div>
                  </div>

                  {selectedBed.admissionDate && (
                    <div className="text-[10px] text-slate-500 border-t border-slate-100 pt-1.5 flex justify-between">
                      <span>Data Ingrés:</span>
                      <span className="font-mono font-semibold">{selectedBed.admissionDate}</span>
                    </div>
                  )}

                  {/* Biological risks alerts */}
                  {bedPatient.alertes.some(a => a.tipus === 'biològic') && (
                    <div className="bg-red-50 border border-red-100 text-red-800 text-[10px] p-1.5 rounded flex items-start gap-1">
                      <ShieldAlert size={12} className="text-red-600 mt-0.5 shrink-0" />
                      <span>Risc Biològic Actiu: Aïllament Recomanat.</span>
                    </div>
                  )}
                </div>
              ) : selectedBed.status === 'reservat' && selectedBed.patientNhc ? (
                <div className="bg-amber-50/50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                  ⚠️ <strong>Ingrés programat:</strong> Aquest llit està reservat per al pacient <strong>{selectedBed.patientNhc}</strong> que ingressarà en les properes hores.
                </div>
              ) : selectedBed.status === 'neteja' ? (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-xs text-orange-800 space-y-2">
                  <span>🧹 <strong>En neteja:</strong> El llit es troba actualment desinfectant-se i preparant-se per al proper ingrés sanitari.</span>
                  
                  <button
                    onClick={handleCleanFinished}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs py-1 rounded transition-colors"
                  >
                    Marcar neteja finalitzada
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-800">
                  🟢 <strong>Llit Disponible:</strong> Llit net i lliure, apte per rebre trasllats o ingressar nous pacients immediatament.
                </div>
              )}

              {/* Status responses/warnings */}
              {actionStatus && (
                <div className={`text-xs p-2 rounded border flex items-start gap-1.5 ${
                  actionStatus.includes('Error') ? 'bg-red-50 border-red-200 text-red-800' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}>
                  <Info size={14} className="shrink-0 mt-0.5" />
                  <span>{actionStatus}</span>
                </div>
              )}

              {/* Action buttons */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                {selectedBed.patientNhc && (
                  <>
                    <button
                      onClick={handleDischarge}
                      className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-1.5 rounded transition-colors flex items-center justify-center gap-1"
                    >
                      <LogOut size={12} />
                      Signar Alta i Alliberar llit
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-12 text-slate-400 space-y-2 my-auto">
              <Info size={32} className="stroke-slate-300" />
              <div className="text-xs font-semibold">Selecciona un llit del mapa interactiu per visualitzar informació detallada i aplicar accions assistencials.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default BedMap;
