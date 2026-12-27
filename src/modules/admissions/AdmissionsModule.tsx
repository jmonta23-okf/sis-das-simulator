import React, { useState } from 'react';
import { db, type Patient } from '../../shared/db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '../../shared/store/useAppStore';
import BedMap from '../../shared/components/BedMap';
import { Users, BedDouble, Calendar, ArrowRightLeft, Search, PlusCircle, Printer, FolderOpen, ShieldAlert } from 'lucide-react';
import { MUNICIPIS } from '../../data/generators/seed';
import { normalizeId, validateDniNie, validateCipFormat } from '../../lib/idValidators';

export const AdmissionsModule: React.FC<{ onNavigateToHce?: () => void }> = ({ onNavigateToHce }) => {
  const [activeSubTab, setActiveSubTab] = useState<'pacients' | 'llits' | 'cites' | 'derivacions'>('pacients');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // Modals / forms
  const [showAddForm, setShowAddForm] = useState(false);
  const [showWristband, setShowWristband] = useState<Patient | null>(null);

  // Form states for new Patient
  const [newNom, setNewNom] = useState('');
  const [newCognoms, setNewCognoms] = useState('');
  const [newSexe, setNewSexe] = useState<'M' | 'F' | 'ND'>('M');
  const [newDob, setNewDob] = useState('1980-01-01');
  const [newSip, setNewSip] = useState('');
  const [newDni, setNewDni] = useState('');
  const [newMunicipi, setNewMunicipi] = useState('Barcelona');
  const [newMutua, setNewMutua] = useState<'CatSalut' | 'MUFACE' | 'Privada'>('CatSalut');
  const [newSipError, setNewSipError] = useState('');
  const [newDniError, setNewDniError] = useState('');

  const { triggerAuditLog, addScore, setActivePatientNhc } = useAppStore();

  // Queries from Dexie
  const patients = useLiveQuery(() => db.patients.toArray());
  const occupiedBeds = useLiveQuery(() => db.beds.where('status').equals('ocupat').toArray());

  // Patients currently hospitalized (have an occupied bed)
  const hospitalizedNhcs = new Set((occupiedBeds || []).map(b => b.patientNhc).filter(Boolean));

  const [showAllPatients, setShowAllPatients] = useState(false);

  let filteredPatients = patients
    ? patients.filter(p => 
        p.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.cognoms.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.nhc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sip.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  // Si no estem cercant activament i showAllPatients és fals, només ingressats
  if (!searchQuery && !showAllPatients) {
    filteredPatients = filteredPatients.filter(p => hospitalizedNhcs.has(p.nhc));
  }

  // Paginate top 15 results
  filteredPatients = filteredPatients.slice(0, 15);

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNom || !newCognoms || !newSip || !newDni) {
      alert('Tots els camps són obligatoris per a l\'admissió.');
      return;
    }

    // Validació real: DNI/NIE amb lletra de control (mòdul 23) i CIP de 14 caràcters
    const dniNet = normalizeId(newDni);
    const sipNet = normalizeId(newSip);
    const dniValid = validateDniNie(dniNet);
    const sipValid = validateCipFormat(sipNet);
    setNewDniError(dniValid ? '' : 'DNI/NIE no vàlid: 8 dígits + lletra (DNI) o X/Y/Z + 7 dígits + lletra (NIE), amb la lletra de control correcta (mòdul 23).');
    setNewSipError(sipValid ? '' : 'CIP no vàlid: ha de tenir 14 caràcters (4 lletres + dígit de sexe 0/1/2 + AAMMDD + 3 dígits de control).');
    if (!dniValid || !sipValid) return;

    // No s'admeten duplicats pel mateix DNI/NIE ni pel mateix CIP
    const dniDuplicat = await db.patients.where('dni').equals(dniNet).first();
    if (dniDuplicat) {
      alert(`Ja hi ha un pacient registrat amb aquest DNI/NIE (NHC ${dniDuplicat.nhc}).`);
      return;
    }
    const sipDuplicat = await db.patients.where('sip').equals(sipNet).first();
    if (sipDuplicat) {
      alert(`Ja hi ha un pacient registrat amb aquest CIP (NHC ${sipDuplicat.nhc}).`);
      return;
    }

    try {
      const nhcNum = String(10500 + Math.floor(Math.random() * 5000)).padStart(5, '0');
      const nhc = `H2026-${nhcNum}`;

      const newP: Patient = {
        nhc,
        sip: sipNet,
        dni: dniNet,
        nom: newNom,
        cognoms: newCognoms,
        dataNaixement: newDob,
        sexe: newSexe,
        adreca: {
          carrer: 'Carrer de la Salut, 12',
          municipi: newMunicipi,
          cp: '08000',
          provincia: 'Barcelona'
        },
        contacte: {
          telefon: '+34 600 000 000',
          email: `${newNom.toLowerCase()}@simulat.cat`
        },
        mutua: newMutua,
        allergies: [],
        alertes: []
      };

      await db.patients.add(newP);
      await triggerAuditLog('CREATE', 'patient', nhc, `Nou pacient admès i registrat administrativament a admissions: ${newNom} ${newCognoms}`);
      await addScore(20);
      
      setShowAddForm(false);
      setSelectedPatient(newP);
      setNewNom('');
      setNewCognoms('');
      setNewSip('');
      setNewDni('');
    } catch (err) {
      console.error(err);
      alert('Error en crear pacient. Verifica que el CIP o DNI no estiguin duplicats.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Tab select bar */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-2 shadow-sm gap-1">
        <button
          onClick={() => setActiveSubTab('pacients')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'pacients' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users size={14} />
          Directori de Pacients
        </button>

        <button
          onClick={() => setActiveSubTab('llits')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'llits' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BedDouble size={14} />
          Gestió de Llits
        </button>

        <button
          onClick={() => setActiveSubTab('cites')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'cites' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Calendar size={14} />
          Agendes Ambulatòries
        </button>

        <button
          onClick={() => setActiveSubTab('derivacions')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'derivacions' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ArrowRightLeft size={14} />
          Derivacions Interhospitalàries
        </button>
      </div>

      {/* Main Module Content */}
      <div className="bg-white border border-slate-200 rounded-b-lg p-4 shadow-sm min-h-96">
        {activeSubTab === 'pacients' && (
          <div className="space-y-4">
            {/* Search and actions bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full max-w-sm">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search size={16} className="text-slate-400" />
                </span>
                <input
                  type="text"
                  placeholder="Cerca per NHC, Cognoms, Nom o CIP..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm pl-9 pr-4 py-1.5 border border-slate-300 rounded-lg focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500"
                />
              </div>

              <button
                onClick={() => setShowAddForm(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1.5 rounded flex items-center gap-1 transition-colors"
              >
                <PlusCircle size={14} />
                Nou Ingrés / Admissió
              </button>

              <button
                onClick={() => setShowAllPatients(!showAllPatients)}
                className={`font-bold text-xs px-3 py-1.5 rounded flex items-center gap-1 transition-colors border ${
                  showAllPatients 
                    ? 'bg-blanxart-blue-50 text-blanxart-blue-700 border-blanxart-blue-200' 
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {showAllPatients ? '🟦 Directori complet' : '🏥 Només ingressats'}
              </button>
            </div>

            {/* Content grid: list + details card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* List */}
              <div className="md:col-span-2 border border-slate-200 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 font-bold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">NHC</th>
                      <th className="px-3 py-2">Nom i Cognoms</th>
                      <th className="px-3 py-2">CIP</th>
                      <th className="px-3 py-2">Sexe</th>
                      <th className="px-3 py-2">Població</th>
                      <th className="px-3 py-2">Estat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredPatients.map((p) => (
                      <tr 
                        key={p.nhc}
                        onClick={() => setSelectedPatient(p)}
                        className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                          selectedPatient?.nhc === p.nhc ? 'bg-blanxart-blue-50/50' : ''
                        }`}
                      >
                        <td className="px-3 py-2 font-mono font-bold text-blanxart-blue-600">{p.nhc}</td>
                        <td className="px-3 py-2 font-semibold text-slate-800">{p.cognoms}, {p.nom}</td>
                        <td className="px-3 py-2 font-mono text-slate-500">{p.sip}</td>
                        <td className="px-3 py-2 font-medium">{p.sexe}</td>
                        <td className="px-3 py-2 text-slate-500">{p.adreca.municipi}</td>
                        <td className="px-3 py-2">
                          {hospitalizedNhcs.has(p.nhc) ? (
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase bg-blanxart-blue-100 text-blanxart-blue-700 border border-blanxart-blue-200">
                              🏥 Ingressat
                            </span>
                          ) : (
                            <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase bg-slate-100 text-slate-500 border border-slate-200">
                              Ambulatori
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Detail side-card */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between shadow-inner">
                {selectedPatient ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Fitxa d'Admissions</span>
                      <h4 className="font-bold text-slate-800 text-base mt-0.5">{selectedPatient.nom} {selectedPatient.cognoms}</h4>
                      <span className="text-xs font-mono text-slate-500">NHC: {selectedPatient.nhc}</span>
                    </div>

                    <div className="text-xs space-y-1.5 text-slate-600 font-medium">
                      <div><strong>CIP:</strong> <span className="font-mono">{selectedPatient.sip}</span></div>
                      <div><strong>DNI:</strong> <span className="font-mono">{selectedPatient.dni}</span></div>
                      <div><strong>Naixement:</strong> {selectedPatient.dataNaixement}</div>
                      <div><strong>Mútua:</strong> {selectedPatient.mutua}</div>
                      <div><strong>Adreça:</strong> {selectedPatient.adreca.carrer}, {selectedPatient.adreca.municipi} ({selectedPatient.adreca.cp})</div>
                      <div><strong>Telèfon:</strong> {selectedPatient.contacte.telefon}</div>
                    </div>

                    {/* Allergies / alerts */}
                    {selectedPatient.allergies.length > 0 && (
                      <div className="bg-red-50 border border-red-200 text-red-800 text-[10px] p-2 rounded font-bold flex items-center gap-1 animate-pulse">
                        <ShieldAlert size={12} className="text-red-600 shrink-0" />
                        Al·lèrgies: {selectedPatient.allergies.join(', ')}
                      </div>
                    )}

                    <div className="space-y-2 pt-3 border-t border-slate-200">
                      <button
                        onClick={() => {
                          setActivePatientNhc(selectedPatient.nhc);
                          onNavigateToHce?.();
                        }}
                        className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-1.5 rounded transition-all flex items-center justify-center gap-1 shadow-sm"
                      >
                        <FolderOpen size={12} />
                        Obrir Història Clínica (HCE)
                      </button>

                      <button
                        onClick={() => setShowWristband(selectedPatient)}
                        className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs py-1.5 rounded transition-all flex items-center justify-center gap-1 border border-slate-300"
                      >
                        <Printer size={12} />
                        Polsera Identificativa
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-16 text-slate-400 text-xs font-semibold my-auto">
                    Selecciona un pacient de la llista de l'esquerra per veure la seva fitxa demogràfica, imprimir polseres o accedir directament a la seva HCE activa.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'llits' && (
          <BedMap />
        )}

        {activeSubTab === 'cites' && (
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Calendari de Consultes Externes</h4>
            <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
              {/* Google calendar style schedule days */}
              {['Dl', 'Dm', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'].map((day, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-2 min-h-64 flex flex-col gap-2 shadow-inner">
                  <span className="text-[10px] font-bold text-slate-400 block text-center uppercase border-b pb-1">{day} 2{idx + 5} maig</span>
                  
                  {idx < 5 ? (
                    <div className="bg-blanxart-blue-50 border-l-4 border-blanxart-blue-600 text-slate-800 text-[10px] p-1.5 rounded shadow-sm">
                      <strong className="block">09:00 - Cardiologia</strong>
                      <span>Visita successiva</span>
                    </div>
                  ) : null}

                  {idx === 2 ? (
                    <div className="bg-amber-50 border-l-4 border-amber-600 text-slate-800 text-[10px] p-1.5 rounded shadow-sm">
                      <strong className="block">11:30 - Traumatologia</strong>
                      <span className="font-bold">Prioritat Urgent</span>
                    </div>
                  ) : null}

                  {idx === 4 ? (
                    <div className="bg-emerald-50 border-l-4 border-emerald-600 text-slate-800 text-[10px] p-1.5 rounded shadow-sm">
                      <strong className="block">15:00 - Obstetrícia</strong>
                      <span>1a visita embaràs</span>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
            
            <div className="bg-slate-100 p-2.5 rounded text-[10px] font-semibold text-slate-500 text-center border">
              ℹ Aquest panell simula la gestió de les agendes clíniques i cues d'espera del consultori extern associat a Hospital Blanxart.
            </div>
          </div>
        )}

        {activeSubTab === 'derivacions' && (
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Derivacions Actives CatSalut (ICS)</h4>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 font-bold text-slate-600">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">NHC</th>
                    <th className="px-3 py-2">Servei Origen</th>
                    <th className="px-3 py-2">Centre Receptor</th>
                    <th className="px-3 py-2">Estat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  <tr>
                    <td className="px-3 py-2 font-mono font-bold text-blanxart-blue-600">DER-8422</td>
                    <td className="px-3 py-2 font-mono">H2026-00042</td>
                    <td className="px-3 py-2">Cardiologia</td>
                    <td className="px-3 py-2">Hospital Clínic (Barcelona)</td>
                    <td className="px-3 py-2">
                      <span className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">Enviat</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-mono font-bold text-blanxart-blue-600">DER-1204</td>
                    <td className="px-3 py-2 font-mono">H2026-00125</td>
                    <td className="px-3 py-2">Pediatria</td>
                    <td className="px-3 py-2">Hospital Vall d'Hebron</td>
                    <td className="px-3 py-2">
                      <span className="text-[9px] px-1.5 py-0.2 rounded font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">Validació</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: Nou Ingrés Pacient */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-lg shadow-xl w-full max-w-lg overflow-hidden">
            <div className="bg-blanxart-blue-600 text-white p-3.5 flex items-center justify-between">
              <h4 className="font-bold text-sm flex items-center gap-2">
                <Users size={16} />
                Formulari d'Admissió / Nou Pacient
              </h4>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-white hover:text-slate-200 font-bold text-lg"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreatePatient} className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pNom" className="text-[10px] font-bold text-slate-500 uppercase">Nom</label>
                  <input
                    id="pNom"
                    type="text"
                    required
                    value={newNom}
                    onChange={(e) => setNewNom(e.target.value)}
                    placeholder="Ex: Jordi"
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded focus:ring-blanxart-blue-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label htmlFor="pCognoms" className="text-[10px] font-bold text-slate-500 uppercase">Cognoms</label>
                  <input
                    id="pCognoms"
                    type="text"
                    required
                    value={newCognoms}
                    onChange={(e) => setNewCognoms(e.target.value)}
                    placeholder="Ex: Vila i Puig"
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded focus:ring-blanxart-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="pSexe" className="text-[10px] font-bold text-slate-500 uppercase">Sexe</label>
                  <select
                    id="pSexe"
                    value={newSexe}
                    onChange={(e) => setNewSexe(e.target.value as 'M' | 'F' | 'ND')}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded"
                  >
                    <option value="M">Home (M)</option>
                    <option value="F">Dona (F)</option>
                    <option value="ND">No definit</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pDob" className="text-[10px] font-bold text-slate-500 uppercase">Data Naixement</label>
                  <input
                    id="pDob"
                    type="date"
                    required
                    value={newDob}
                    onChange={(e) => setNewDob(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded"
                  />
                </div>

                <div>
                  <label htmlFor="pMutua" className="text-[10px] font-bold text-slate-500 uppercase">Mútua</label>
                  <select
                    id="pMutua"
                    value={newMutua}
                    onChange={(e) => setNewMutua(e.target.value as 'CatSalut' | 'MUFACE' | 'Privada')}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded"
                  >
                    <option value="CatSalut">CatSalut</option>
                    <option value="MUFACE">MUFACE</option>
                    <option value="Privada">Privada</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pSip" className="text-[10px] font-bold text-slate-500 uppercase">CIP Salut (Catalunya)</label>
                  <input
                    id="pSip"
                    type="text"
                    required
                    value={newSip}
                    onChange={(e) => setNewSip(e.target.value)}
                    placeholder="Ex: PUIG1830512001"
                    aria-invalid={newSipError ? true : undefined}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded font-mono uppercase"
                  />
                  {newSipError && (
                    <p role="alert" className="text-[10px] text-red-600 font-semibold mt-1">{newSipError}</p>
                  )}
                  <p className="text-[10px] text-slate-400 mt-1">Format: 4 lletres + sexe (0/1/2) + AAMMDD + 3 dígits de control.</p>
                </div>

                <div>
                  <label htmlFor="pDni" className="text-[10px] font-bold text-slate-500 uppercase">DNI / NIE</label>
                  <input
                    id="pDni"
                    type="text"
                    required
                    value={newDni}
                    onChange={(e) => setNewDni(e.target.value)}
                    placeholder="Ex: 48.120.442-A"
                    aria-invalid={newDniError ? true : undefined}
                    className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded font-mono"
                  />
                  {newDniError && (
                    <p role="alert" className="text-[10px] text-red-600 font-semibold mt-1">{newDniError}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="pMunicipi" className="text-[10px] font-bold text-slate-500 uppercase">Municipi (Catalunya)</label>
                <select
                  id="pMunicipi"
                  value={newMunicipi}
                  onChange={(e) => setNewMunicipi(e.target.value)}
                  className="w-full text-xs p-2 bg-slate-50 border border-slate-300 rounded"
                >
                  {MUNICIPIS.map((m: { nom: string; prov: string }) => (
                    <option key={m.nom} value={m.nom}>{m.nom} ({m.prov})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-slate-500 hover:text-slate-700 text-xs font-bold px-3 py-2 rounded transition-colors"
                >
                  Cancel·lar
                </button>

                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded transition-colors"
                >
                  Confirmar Ingrés
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Polsera Identificativa Impressió */}
      {showWristband && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-md p-4 text-center space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Impressió de Polsera Identificativa de Pacient</h4>
            
            {/* The Wristband layout box */}
            <div className="bg-white border border-slate-300 rounded p-4 text-left font-sans text-xs border-l-[16px] border-l-blanxart-blue-600 flex justify-between items-center gap-3 shadow-inner select-none max-w-sm mx-auto">
              <div className="space-y-1">
                <div className="font-extrabold text-sm">{showWristband.cognoms}, {showWristband.nom}</div>
                <div className="font-mono text-[10px] text-slate-500 flex flex-wrap gap-2">
                  <span><strong>NHC:</strong> {showWristband.nhc}</span>
                  <span><strong>CIP:</strong> {showWristband.sip}</span>
                </div>
                <div className="text-[10px] text-slate-600 font-bold">MUTUA: {showWristband.mutua}</div>
                {showWristband.allergies.length > 0 && (
                  <div className="text-[9px] font-extrabold bg-red-100 border border-red-200 text-red-700 px-1 py-0.2 rounded inline-block">
                    !!! AL·LÈRGIA !!!
                  </div>
                )}
              </div>
              
              {/* Simulated barcode */}
              <div className="shrink-0 flex flex-col items-center">
                <div className="w-1.5 h-10 bg-slate-800 inline-block"></div>
                <div className="w-0.5 h-10 bg-slate-800 inline-block ml-0.5"></div>
                <div className="w-1 h-10 bg-slate-800 inline-block ml-0.5"></div>
                <div className="w-1.5 h-10 bg-slate-800 inline-block ml-0.5"></div>
                <div className="w-0.5 h-10 bg-slate-800 inline-block ml-0.5"></div>
                <span className="text-[8px] font-mono mt-1">{showWristband.nhc}</span>
              </div>
            </div>

            <div className="flex gap-2 justify-center">
              <button
                onClick={() => setShowWristband(null)}
                className="text-slate-500 hover:text-slate-700 text-xs font-bold px-3 py-1.5 rounded transition-all"
              >
                Tancar
              </button>

              <button
                onClick={async () => {
                  window.print();
                  await triggerAuditLog('PRINT', 'wristband', showWristband.nhc, `S'ha imprès la polsera identificativa del pacient.`);
                  await addScore(15);
                  setShowWristband(null);
                }}
                className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-1.5 rounded shadow transition-all flex items-center gap-1"
              >
                <Printer size={12} />
                Imprimir ara
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdmissionsModule;
