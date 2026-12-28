import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { db, settingToText } from '../db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { BarChart3, TrendingUp, DollarSign, Activity, Users, Leaf } from 'lucide-react';

export const KPIsDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'activitat' | 'ocupacio' | 'financament' | 'qualitat' | 'epidemiologia' | 'sostenibilitat'>('activitat');

  // Query records from DB
  const cmbdRecords = useLiveQuery(() => db.cmbdRecords.toArray());
  const beds = useLiveQuery(() => db.beds.toArray());
  const ocrSetting = useLiveQuery(() => db.settings.get('ocrCount'));
  const digSetting = useLiveQuery(() => db.settings.get('digitalitzacions'));

  // 1. Activity Data (Admissions vs Discharges)
  const activityData = [
    { name: 'Gen', Ingressos: 85, Altes: 78 },
    { name: 'Feb', Ingressos: 94, Altes: 88 },
    { name: 'Mar', Ingressos: 110, Altes: 102 },
    { name: 'Abr', Ingressos: 125, Altes: 118 },
    { name: 'Mai', Ingressos: 132, Altes: 122 }
  ];

  // 2. Occupancy Data (by floor/service)
  const services = ['Cardiologia', 'Digestiu', 'Traumatologia', 'Neurologia'];
  const occupancyData = services.map((srv) => {
    const total = beds ? beds.filter(b => b.service === srv).length : 20;
    const occupied = beds ? beds.filter(b => b.service === srv && (b.status === 'ocupat' || b.status === 'aïllament')).length : 15;
    const rate = total > 0 ? Math.round((occupied / total) * 100) : 75;
    return {
      service: srv,
      'Taxa d\'ocupació (%)': rate,
      'CatSalut Objectiu (%)': 85
    };
  });

  // 3. Funding / DRG (GRD) Data
  // Calculated from cmbdRecords dynamically
  const grdsCount = cmbdRecords ? cmbdRecords.reduce((acc: Record<string, number>, curr) => {
    const diag = curr.diagnosticPrincipal;
    acc[diag] = (acc[diag] || 0) + 1;
    return acc;
  }, {}) : {};

  // Estimated base tariff: €3,500 per unit case
  const BASE_TARIFF = 3500;
  const fundingData = Object.entries(grdsCount).map(([diag, count]) => {
    // Determine weight based on code
    const weights: Record<string, number> = {
      'J15.9': 1.15, // Pneumonia
      'I50.20': 1.45, 'I50.21': 1.45, 'I50.22': 1.45, 'I50.23': 1.45, // Insuficiència cardíaca sistòlica
      'K35.80': 0.85, // Apendicitis
      'S72.002A': 2.10, // Fractura de fèmur
      'C34.90': 2.45, // Lung neoplasm
      'I63.9': 1.85, // Ictus
      'O82': 1.05, // Cesària
    };
    const w = weights[diag] || 1.0;
    return {
      name: diag,
      Casos: count,
      Ingressos: count * w * BASE_TARIFF
    };
  }).slice(0, 5); // show top 5

  // 4. Quality (Nosocomial infections, readmissions)
  const qualityData = [
    { name: 'Gen', Reingressos: 4.2, Infeccions: 1.1 },
    { name: 'Feb', Reingressos: 3.8, Infeccions: 0.9 },
    { name: 'Mar', Reingressos: 5.1, Infeccions: 1.5 },
    { name: 'Abr', Reingressos: 4.0, Infeccions: 1.2 },
    { name: 'Mai', Reingressos: 3.5, Infeccions: 0.8 }
  ];

  // 5. Epidemiology (Age pyramids)
  const epiData = [
    { name: '0-18', Homes: 25, Dones: 22 },
    { name: '19-35', Homes: 48, Dones: 52 },
    { name: '36-50', Homes: 98, Dones: 104 },
    { name: '51-65', Homes: 165, Dones: 172 },
    { name: '66-80', Homes: 210, Dones: 235 },
    { name: '80+', Homes: 120, Dones: 180 }
  ];

  const PIE_COLORS = ['#004A99', '#16A34A', '#F59E0B', '#DC2626', '#8B5CF6'];

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-4">
      {/* Tab Navigation header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <BarChart3 size={18} className="text-blanxart-blue-600" />
          Dashboard BI i Explotació del CMBD (Hospital Blanxart)
        </h4>

        <div className="flex flex-wrap gap-1">
          <button
            onClick={() => setActiveTab('activitat')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'activitat' ? 'bg-blanxart-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Activity size={12} />
            Activitat
          </button>
          
          <button
            onClick={() => setActiveTab('ocupacio')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'ocupacio' ? 'bg-blanxart-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <TrendingUp size={12} />
            Ocupació
          </button>

          <button
            onClick={() => setActiveTab('financament')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'financament' ? 'bg-blanxart-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <DollarSign size={12} />
            Casuística i Finançament
          </button>

          <button
            onClick={() => setActiveTab('qualitat')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'qualitat' ? 'bg-blanxart-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Qualitat
          </button>

          <button
            onClick={() => setActiveTab('epidemiologia')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'epidemiologia' ? 'bg-blanxart-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Users size={12} />
            Epidemiologia
          </button>

          <button
            onClick={() => setActiveTab('sostenibilitat')}
            className={`px-3 py-1 rounded text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'sostenibilitat' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Leaf size={12} />
            Sostenibilitat
          </button>
        </div>
      </div>

      {/* Render Chart Content */}
      <div className="w-full h-80 min-h-64 mt-4">
        {activeTab === 'activitat' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={activityData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Ingressos" fill="#004A99" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Altes" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {activeTab === 'ocupacio' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={occupancyData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="service" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
              <Tooltip formatter={(value) => `${value}%`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Taxa d'ocupació (%)" fill="#004A99" radius={[4, 4, 0, 0]} />
              <Bar dataKey="CatSalut Objectiu (%)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {activeTab === 'financament' && fundingData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
            <div className="h-full">
              <span className="text-[10px] font-bold text-slate-400 block mb-2 uppercase text-center">Distribució de Casos GRD</span>
              <ResponsiveContainer width="100%" height="90%">
                <PieChart>
                  <Pie
                    data={fundingData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="Casos"
                  >
                    {fundingData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="h-full">
              <span className="text-[10px] font-bold text-slate-400 block mb-2 uppercase text-center">Finançament Estimat CatSalut (€)</span>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={fundingData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" stroke="#64748b" fontSize={9} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={45} />
                  <Tooltip formatter={(value) => value !== undefined && value !== null ? `${value.toLocaleString('ca-ES')} €` : ''} />
                  <Bar dataKey="Ingressos" fill="#16A34A" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : activeTab === 'financament' ? (
          <div className="text-center py-16 text-slate-400 text-xs font-semibold">Generant dades de facturació des del CMBD IndexedDB...</div>
        ) : null}

        {activeTab === 'qualitat' && (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={qualityData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip formatter={(value) => `${value}%`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="Reingressos" stroke="#DC2626" strokeWidth={2.5} activeDot={{ r: 6 }} name="Reingressos <30 dies (%)" />
              <Line type="monotone" dataKey="Infeccions" stroke="#8B5CF6" strokeWidth={2.5} name="Infecció Nosocomial (%)" />
            </LineChart>
          </ResponsiveContainer>
        )}

        {activeTab === 'epidemiologia' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={epiData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Homes" fill="#004A99" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Dones" fill="#ec4899" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {activeTab === 'sostenibilitat' && (
          <SostenibilitatView ocrCount={Number(settingToText(ocrSetting?.value, '0'))} digLog={settingToText(digSetting?.value, '[]')} />
        )}
      </div>

      {/* CatSalut comparative note */}
      <div className="bg-slate-50 border border-slate-200 rounded p-2.5 text-[11px] text-slate-500 font-semibold text-center">
        💡 *Nota pedagògica: Aquests indicadors i tarifes simulen l'aplicació del model de pagament per GRD CatSalut de l'esquema tarifari SISCAT de Catalunya.*
      </div>
    </div>
  );
};

// ═══ COMPONENT DE SOSTENIBILITAT (MP1708) ═══

const SostenibilitatView: React.FC<{ ocrCount: number; digLog: string }> = ({ ocrCount, digLog }) => {
  // Constants de càlcul ambiental
  const FULLS_PER_DOC = 10;        // 10 fulls de paper per document digitalitzat
  const FULLS_PER_ARBRE = 5000;    // ~5000 fulls = 1 arbre (estimació estàndard)
  const CO2_PER_RESMA = 2.5;       // 2.5 kg CO₂ per resma de 500 fulls
  const FULLS_PER_RESMA = 500;

  const totalFulls = ocrCount * FULLS_PER_DOC;
  const arbresSalvats = totalFulls / FULLS_PER_ARBRE;
  const co2Estalviat = (totalFulls / FULLS_PER_RESMA) * CO2_PER_RESMA;

  // Dades per al gràfic d'evolució
  let digData: { data: string; doc: string; pacient: string }[] = [];
  try {
    digData = JSON.parse(digLog);
  } catch {
    // registre de digitalitzacions buit o no vàlid
  }
  
  const digPerMes: Record<string, number> = {};
  for (const entry of digData) {
    try {
      const mes = entry.data.substring(0, 7); // YYYY-MM
      digPerMes[mes] = (digPerMes[mes] || 0) + 1;
    } catch {
      // entrada sense camp 'data' vàlid
    }
  }
  const chartData = Object.entries(digPerMes)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mes, count]) => ({
      name: mes.substring(5), // MM
      Digitalitzacions: count,
      'Estalvi (fulls)': count * FULLS_PER_DOC,
    }));

  return (
    <div className="space-y-4 h-full overflow-y-auto">
      {/* Targetes d'impacte */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center shadow-sm">
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-1">
            <Leaf size={16} className="text-emerald-700" />
          </div>
          <span className="text-[9px] font-bold text-emerald-600 uppercase block">Digitalitzacions</span>
          <span className="text-xl font-mono font-extrabold text-emerald-800 block mt-0.5">{ocrCount}</span>
          <span className="text-[9px] text-emerald-600 font-semibold">documents processats</span>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center shadow-sm">
          <span className="text-[9px] font-bold text-emerald-600 uppercase block">Paper estalviat</span>
          <span className="text-xl font-mono font-extrabold text-emerald-800 block mt-0.5">{totalFulls}</span>
          <span className="text-[9px] text-emerald-600 font-semibold">fulls (≈ {(totalFulls / FULLS_PER_RESMA).toFixed(1)} resmes)</span>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center shadow-sm">
          <span className="text-[9px] font-bold text-green-600 uppercase block">🌳 Arbres salvats</span>
          <span className="text-xl font-mono font-extrabold text-green-800 block mt-0.5">{arbresSalvats.toFixed(2)}</span>
          <span className="text-[9px] text-green-600 font-semibold">equivalents a {(arbresSalvats * 50).toFixed(0)} kg CO₂ capturats</span>
        </div>

        <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 text-center shadow-sm">
          <span className="text-[9px] font-bold text-teal-600 uppercase block">♻️ CO₂ evitat</span>
          <span className="text-xl font-mono font-extrabold text-teal-800 block mt-0.5">{co2Estalviat.toFixed(2)} kg</span>
          <span className="text-[9px] text-teal-600 font-semibold">equival a {(co2Estalviat * 0.1).toFixed(1)} km en cotxe</span>
        </div>
      </div>

      {/* Gràfic d'evolució */}
      {chartData.length > 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-3">
          <span className="text-[10px] font-bold text-slate-500 block mb-2 uppercase">📈 Evolució de digitalitzacions</span>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
              <YAxis stroke="#64748b" fontSize={10} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="Digitalitzacions" fill="#16A34A" radius={[4, 4, 0, 0]} name="Digitalitzacions" />
              <Bar dataKey="Estalvi (fulls)" fill="#0D9488" radius={[4, 4, 0, 0]} name="Estalvi (fulls)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="text-center py-8 text-slate-400 text-xs font-semibold">
          🌱 Encara no s'ha digitalitzat cap document. Utilitza el Digitalitzador OCR del mòdul HCE per començar a estalviar paper.
        </div>
      )}

      {/* Missatge pedagògic */}
      <div className="bg-emerald-50 border border-emerald-200 rounded p-2.5 text-[10px] text-emerald-800 font-semibold text-center leading-relaxed">
        💡 *Cada document digitalitzat evita la impressió de ~10 fulls de paper. La digitalització de l'arxiu clínic no només millora l'eficiència hospitalària, sinó que redueix la petjada de carboni del sistema sanitari. **Lliçó: Ser ràpid fent digitalització equival a salvar arbres.***
      </div>
    </div>
  );
};

export default KPIsDashboard;
