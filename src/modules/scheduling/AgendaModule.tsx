import React, { useState, useEffect } from 'react';
import { db, type Appointment } from '../../shared/db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '../../shared/store/useAppStore';
import { Calendar, User, Plus, CheckCircle2, XCircle, RotateCcw, Search, Filter } from 'lucide-react';

// Serveis de l'hospital per a les cites
const SERVEIS_HOSPITAL = [
  'Medicina Interna', 'Traumatologia', 'Cirurgia General', 'Urologia',
  'Gastroenterologia', 'Cardiologia', 'Pneumologia', 'Dermatologia',
  'Oftalmologia', 'Otorrino', 'Pediatria', 'Ginecologia',
  'Psiquiatria', 'Rehabilitació', 'Oncologia', 'Endocrinologia',
];

const AGENDA_TIPUS: Appointment['type'][] = ['1a visita', 'successiva', 'prova', 'hospital de dia'];

function formatHora(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('ca-ES', { hour: '2-digit', minute: '2-digit' });
  } catch { return '--:--'; }
}

function avuiStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function diaSetmana(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('ca-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  } catch { return iso; }
}

function generarCitesAvui(avui: string) {
  const cites: Omit<Appointment, 'id'>[] = [];
  const nhcs = ['H2026-00001','H2026-00002','H2026-00005','H2026-00010','H2026-00015',
                'H2026-00020','H2026-00025','H2026-00030','H2026-00035','H2026-00040',
                'H2026-00045','H2026-00050','H2026-00055','H2026-00060','H2026-00065'];

  const horesBase = ['08:30','09:00','09:30','10:00','10:30','11:00','11:30',
                     '12:00','12:30','13:00','13:30','15:00','15:30','16:00','16:30'];
  const tipus: Appointment['type'][] = ['1a visita','successiva','1a visita','prova','successiva',
                                        '1a visita','prova','successiva','1a visita','hospital de dia',
                                        'successiva','prova','1a visita','successiva','prova'];
  const prioritats: Appointment['priority'][] = ['preferent','ordinaria','ordinaria','ordinaria','ordinaria',
                                                 'ordinaria','programable','ordinaria','preferent','ordinaria',
                                                 'ordinaria','programable','ordinaria','ordinaria','programable'];
  const estatsInicials: Appointment['status'][] = ['pendent','pendent','pendent','pendent','pendent',
                                                  'pendent','pendent','pendent','pendent','pendent',
                                                  'pendent','pendent','pendent','pendent','pendent'];

  for (let i = 0; i < 15; i++) {
    cites.push({
      patientNhc: nhcs[i],
      service: SERVEIS_HOSPITAL[i % SERVEIS_HOSPITAL.length],
      type: tipus[i],
      dateTime: `${avui}T${horesBase[i]}:00`,
      priority: prioritats[i],
      status: estatsInicials[i],
    });
  }
  return cites;
}

const AgendaModule: React.FC = () => {
  const { triggerAuditLog, addScore } = useAppStore();
  const [selectedDate, setSelectedDate] = useState(avuiStr());
  const [filterService, setFilterService] = useState('Tots');
  const [filterStatus, setFilterStatus] = useState<Appointment['status'] | 'Totes'>('Totes');
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [searchPatient, setSearchPatient] = useState('');

  // Form new appointment
  const [newNhc, setNewNhc] = useState('');
  const [newService, setNewService] = useState(SERVEIS_HOSPITAL[0]);
  const [newType, setNewType] = useState<Appointment['type']>('1a visita');
  const [newPriority, setNewPriority] = useState<Appointment['priority']>('ordinaria');
  const [newTime, setNewTime] = useState('09:00');
  const [newDate, setNewDate] = useState(selectedDate);

  // Llegir cites d'IndexedDB + generar seed si buit
  const cites = useLiveQuery(
    () => db.appointments.where('dateTime').startsWith(selectedDate).toArray()
  );
  const patients = useLiveQuery(() => db.patients.toArray());

  // Seed cites del dia si no n'hi ha
  useEffect(() => {
    if (cites !== undefined && cites.length === 0) {
      const avui = selectedDate;
      const noves = generarCitesAvui(avui);
      (async () => {
        for (const c of noves) {
          await db.appointments.add({
            id: `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            ...c,
          } as Appointment);
        }
      })();
    }
  }, [cites, selectedDate]);

  const handleCreateAppointment = async () => {
    if (!newNhc) return;
    const id = `apt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await db.appointments.add({
      id,
      patientNhc: newNhc,
      service: newService,
      type: newType,
      dateTime: `${newDate}T${newTime}:00`,
      priority: newPriority,
      status: 'pendent',
    });
    await triggerAuditLog('CREATE', 'appointment', id, `Nova cita: ${newNhc} a ${newService} (${newDate} ${newTime})`);
    await addScore(10);
    setShowNewAppointment(false);
    setNewNhc('');
  };

  const handleStatusChange = async (apt: Appointment, newStatus: Appointment['status']) => {
    await db.appointments.update(apt.id, { status: newStatus });
    await triggerAuditLog('UPDATE', 'appointment', apt.id, `Cita ${apt.id} → ${newStatus}`);
    if (newStatus === 'atès') await addScore(15);
  };

  const handleReschedule = async (apt: Appointment) => {
    const novaData = prompt('Nova data (YYYY-MM-DD):', apt.dateTime.slice(0, 10));
    if (!novaData) return;
    const novaHora = prompt('Nova hora (HH:MM):', apt.dateTime.slice(11, 16));
    if (!novaHora) return;
    await db.appointments.update(apt.id, {
      dateTime: `${novaData}T${novaHora}:00`,
      status: 'pendent',
    });
    await triggerAuditLog('UPDATE', 'appointment', apt.id, `Reprogramada: ${apt.dateTime} → ${novaData}T${novaHora}`);
  };

  const filtrarServei = (apt: Appointment) => filterService === 'Tots' || apt.service === filterService;
  const filtrarEstat = (apt: Appointment) => filterStatus === 'Totes' || apt.status === filterStatus;

  const citesFiltrats = (cites || []).filter(filtrarServei).filter(filtrarEstat);
  const pendents = (cites || []).filter(c => c.status === 'pendent').length;
  const ateses = (cites || []).filter(c => c.status === 'atès').length;
  const anulades = (cites || []).filter(c => c.status === 'anul·lat').length;

  const nomPacient = (nhc: string): string => {
    const p = patients?.find(p => p.nhc === nhc);
    return p ? `${p.cognoms}, ${p.nom}` : nhc;
  };

  // Navegació de dates
  const canviarData = (dies: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + dies);
    setSelectedDate(d.toISOString().slice(0, 10));
  };

  return (
    <div className="space-y-4">
      {/* Capçalera + est addiques */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Calendar size={20} className="text-blanxart-blue-600" />
            <h2 className="font-bold text-slate-800 text-sm">Agenda i Citació</h2>
          </div>
          <button
            onClick={() => setShowNewAppointment(true)}
            className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-3 py-1.5 rounded flex items-center gap-1 transition-all"
          >
            <Plus size={14} /> Nova Cita
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mt-4">
          <div className="bg-slate-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase block">Total</span>
            <span className="text-lg font-mono font-extrabold text-blanxart-blue-600 block">{cites?.length || 0}</span>
          </div>
          <div className="bg-slate-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-amber-600 uppercase block">Pendents</span>
            <span className="text-lg font-mono font-extrabold text-amber-600 block">{pendents}</span>
          </div>
          <div className="bg-slate-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-emerald-600 uppercase block">Ateses</span>
            <span className="text-lg font-mono font-extrabold text-emerald-600 block">{ateses}</span>
          </div>
          <div className="bg-slate-50 border rounded p-2 text-center">
            <span className="text-[9px] font-bold text-red-600 uppercase block">Anul·lades</span>
            <span className="text-lg font-mono font-extrabold text-red-600 block">{anulades}</span>
          </div>
        </div>
      </div>

      {/* Navegador de data i filtres */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button onClick={() => canviarData(-1)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-2 py-1 rounded transition-all">&lt;</button>
            <span className="font-bold text-sm text-slate-800 min-w-[200px] text-center">{diaSetmana(selectedDate)}</span>
            <button onClick={() => canviarData(1)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-2 py-1 rounded transition-all">&gt;</button>
            <button onClick={() => setSelectedDate(avuiStr())} className="bg-blanxart-blue-50 text-blanxart-blue-700 font-bold text-[10px] px-2 py-1 rounded transition-all hover:bg-blanxart-blue-100">Avui</button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              <Filter size={12} className="text-slate-400" />
              <select value={filterService} onChange={e => setFilterService(e.target.value)}
                className="text-[10px] border border-slate-300 rounded px-1.5 py-1 font-semibold">
                <option>Tots</option>
                {SERVEIS_HOSPITAL.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as Appointment['status'] | 'Totes')}
              className="text-[10px] border border-slate-300 rounded px-1.5 py-1 font-semibold">
              <option value="Totes">Tots els estats</option>
              <option value="pendent">Pendent</option>
              <option value="atès">Atès</option>
              <option value="anul·lat">Anul·lat</option>
            </select>
          </div>
        </div>
      </div>

      {/* Llista de cites */}
      <div className="space-y-2">
        {citesFiltrats.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
            <Calendar size={32} className="mx-auto text-slate-300 mb-2" />
            <p className="text-sm text-slate-500 font-semibold">No hi ha cites per a aquest dia i filtres</p>
          </div>
        )}
        {citesFiltrats.sort((a, b) => a.dateTime.localeCompare(b.dateTime)).map(apt => (
          <div key={apt.id} className={`bg-white border rounded-lg p-3 shadow-sm flex items-center gap-3 transition-all ${
            apt.status === 'atès' ? 'border-l-emerald-500 border-l-4' :
            apt.status === 'anul·lat' ? 'border-l-red-400 border-l-4 opacity-60' :
            'border-l-blanxart-blue-400 border-l-4'
          }`}>
            <div className="shrink-0 w-14 text-center">
              <div className="font-mono font-extrabold text-sm text-slate-800">{formatHora(apt.dateTime)}</div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <User size={12} className="text-slate-400 shrink-0" />
                <span className="font-bold text-xs text-slate-800 truncate">{nomPacient(apt.patientNhc)}</span>
                <span className="bg-blanxart-blue-50 text-blanxart-blue-700 text-[9px] font-bold px-1.5 py-0.5 rounded">{apt.service}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                  apt.type === '1a visita' ? 'bg-purple-50 text-purple-700' :
                  apt.type === 'successiva' ? 'bg-blue-50 text-blue-700' :
                  apt.type === 'prova' ? 'bg-orange-50 text-orange-700' :
                  'bg-teal-50 text-teal-700'
                }`}>{apt.type}</span>
                {apt.priority === 'preferent' && <span className="bg-red-50 text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded">Preferent</span>}
              </div>
            </div>

            {/* Accions */}
            <div className="flex items-center gap-1 shrink-0">
              {apt.status === 'pendent' && (
                <>
                  <button onClick={() => handleStatusChange(apt, 'atès')}
                    title="Marcar com a atès"
                    className="p-1.5 rounded hover:bg-emerald-50 text-emerald-600 transition-all">
                    <CheckCircle2 size={16} />
                  </button>
                  <button onClick={() => handleStatusChange(apt, 'anul·lat')}
                    title="Anul·lar cita"
                    className="p-1.5 rounded hover:bg-red-50 text-red-500 transition-all">
                    <XCircle size={16} />
                  </button>
                  <button onClick={() => handleReschedule(apt)}
                    title="Reprogramar"
                    className="p-1.5 rounded hover:bg-amber-50 text-amber-600 transition-all">
                    <RotateCcw size={14} />
                  </button>
                </>
              )}
              {apt.status === 'atès' && (
                <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 size={12} /> Atès
                </span>
              )}
              {apt.status === 'anul·lat' && (
                <span className="text-[10px] font-bold text-red-500 flex items-center gap-1">
                  <XCircle size={12} /> Anul·lat
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Nova Cita */}
      {showNewAppointment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="bg-blanxart-blue-600 text-white p-3.5 flex items-center justify-between">
              <h4 className="font-bold text-sm flex items-center gap-2"><Calendar size={16} /> Nova Cita</h4>
              <button onClick={() => setShowNewAppointment(false)} className="text-white hover:text-slate-200 font-bold text-lg">&times;</button>
            </div>
            <div className="p-4 space-y-3">
              {/* Cerca pacient */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pacient (NHC)</label>
                <div className="relative">
                  <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" value={searchPatient} onChange={e => setSearchPatient(e.target.value)}
                    placeholder="Cerca per nom o NHC..."
                    className="w-full text-xs pl-7 pr-2 py-1.5 border border-slate-300 rounded"
                  />
                </div>
                {searchPatient && patients && (
                  <div className="mt-1 max-h-24 overflow-y-auto border border-slate-200 rounded">
                    {patients.filter(p =>
                      p.nhc.toLowerCase().includes(searchPatient.toLowerCase()) ||
                      `${p.nom} ${p.cognoms}`.toLowerCase().includes(searchPatient.toLowerCase())
                    ).slice(0, 5).map(p => (
                      <button key={p.nhc} onClick={() => { setNewNhc(p.nhc); setSearchPatient(`${p.cognoms}, ${p.nom}`); }}
                        className={`w-full text-left text-xs px-2 py-1 hover:bg-blanxart-blue-50 ${newNhc === p.nhc ? 'bg-blanxart-blue-50 font-bold' : ''}`}>
                        {p.cognoms}, {p.nom} ({p.nhc})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Servei</label>
                  <select value={newService} onChange={e => setNewService(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded px-2 py-1.5">
                    {SERVEIS_HOSPITAL.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tipus</label>
                  <select value={newType} onChange={e => setNewType(e.target.value as Appointment['type'])}
                    className="w-full text-xs border border-slate-300 rounded px-2 py-1.5">
                    {AGENDA_TIPUS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Data</label>
                  <input type="date" value={newDate} onChange={e => setNewDate(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded px-2 py-1.5" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Hora</label>
                  <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded px-2 py-1.5" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Prioritat</label>
                <div className="flex gap-2">
                  {(['ordinaria', 'preferent', 'programable'] as Appointment['priority'][]).map(p => (
                    <button key={p} onClick={() => setNewPriority(p)}
                      className={`text-[10px] font-bold px-3 py-1 rounded transition-all ${
                        newPriority === p
                          ? 'bg-blanxart-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}>{p}</button>
                  ))}
                </div>
              </div>

              <button onClick={handleCreateAppointment} disabled={!newNhc}
                className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 disabled:bg-slate-300 text-white font-bold text-xs py-2 rounded transition-all flex items-center justify-center gap-1">
                <Plus size={14} /> Crear Cita (+10 XP)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgendaModule;