// ═══ TERMÒMETRE D'AULA ═══

import React from 'react';
import { AlertTriangle, TrendingUp, Clock, ShieldAlert, BarChart3 } from 'lucide-react';
import type { StudentExport } from '../../shared/services/exportService';

interface ThermometerProps {
  students: StudentExport[];
}

interface ThermometerItem {
  label: string;
  key: string;
  value: number;
  unit: string;
  threshold: number;
  icon: React.ReactNode;
  description: string;
}

export const TeacherThermometer: React.FC<ThermometerProps> = ({ students }) => {
  if (students.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400 text-xs font-semibold">
        Carrega dades per veure el termòmetre d'aula.
      </div>
    );
  }

  // Calcular mètriques
  const totesComp = Object.keys(students[0]?.competencies || {});
  const n = students.length;

  const items: ThermometerItem[] = [];

  // Per cada competència
  for (const comp of totesComp) {
    const vals = students.map(s => s.competencies[comp] || 0);
    const mitjana = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    const alertes = vals.filter(v => v < 40).length;
    const labels: Record<string, string> = {
      codificacioCIM10: 'Codificació CIM-10',
      sequenciacio: 'Seqüenciació',
      admissions: 'Admissions',
      hce: 'Història Clínica',
      cmbd: 'CMBD',
      rgpd: 'RGPD',
      facturacio: 'Facturació',
      qualitatCMBD: 'Qualitat CMBD',
      sostenibilitat: 'Sostenibilitat',
    };

    items.push({
      label: labels[comp] || comp,
      key: comp,
      value: mitjana,
      unit: '%',
      threshold: 40,
      icon: <BarChart3 size={14} className="text-blanxart-blue-600" />,
      description: `${alertes}/${n} alumnes per sota del 40%`,
    });
  }

  // Latència mitjana
  const latencies = students.filter(s => s.latencia).map(s => s.latencia!.mitjanaMin);
  if (latencies.length > 0) {
    const mitjanaLat = latencies.reduce((a, b) => a + b, 0) / latencies.length;
    const maxLat = Math.max(...latencies);
    items.push({
      label: 'Temps admissió→nota',
      key: 'latencia',
      value: Math.round(mitjanaLat * 10) / 10,
      unit: 'min',
      threshold: 5,
      icon: <Clock size={14} className="text-amber-600" />,
      description: `Màxim: ${Math.round(maxLat * 10) / 10} min`,
    });
  }

  // Errors de permís totals
  const totalPermErrors = students.reduce((a, s) => a + (s.errorsPermis || 0), 0);
  items.push({
    label: 'Errors de permís',
    key: 'permis',
    value: totalPermErrors,
    unit: 'intents',
    threshold: 10,
    icon: <ShieldAlert size={14} className="text-red-500" />,
    description: `Intents de rol incorrecte a tota la classe`,
  });

  // Ranking dels millors
  const ranking = [...students].sort((a, b) => b.puntuacioGlobal - a.puntuacioGlobal);

  return (
    <div className="space-y-3">
      {/* Termòmetres individuals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map(item => {
          const pct = Math.min(100, Math.round((item.value / (item.threshold * 2)) * 100));
          const isAlert = item.key === 'permis' ? item.value > item.threshold : item.value < item.threshold;
          const color = item.key === 'permis'
            ? (item.value > item.threshold ? '#DC2626' : '#16A34A')
            : (item.value >= 70 ? '#16A34A' : item.value >= 40 ? '#F59E0B' : '#DC2626');

          return (
            <div key={item.key} className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-1.5">
                  {item.icon}
                  <span className="text-xs font-bold text-slate-700">{item.label}</span>
                </div>
                <span className="text-xs font-mono font-extrabold" style={{ color }}>
                  {item.value}{item.unit}
                  {isAlert && <AlertTriangle size={10} className="inline ml-1" style={{ color }} />}
                </span>
              </div>

              {/* Barra de progrés */}
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, pct)}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
              <div className="text-[10px] text-slate-500 font-medium mt-1">{item.description}</div>

              {/* Acció docent suggerida */}
              {isAlert && (
                <div className="mt-1.5 bg-amber-50 border border-amber-200 rounded px-2 py-1 text-[9px] text-amber-800 font-semibold">
                  💡 {item.key === 'permis'
                    ? 'Considerar dinàmica de coordinació d\'equip'
                    : item.key === 'latencia'
                    ? 'Valorar bloquejos individuals o manca de comunicació'
                    : `Revisar ${item.label} amb tota la classe`}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ranking dels millors */}
      <div className="bg-gradient-to-r from-amber-50 to-emerald-50 border border-slate-200 rounded-lg p-3">
        <h5 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
          <TrendingUp size={14} className="text-amber-600" />
          Top 5 — Millors puntuacions globals
        </h5>
        <div className="space-y-1">
          {ranking.slice(0, 5).map((s, idx) => (
            <div key={s.alumne} className="flex items-center justify-between text-xs px-2 py-1 rounded hover:bg-white/50">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blanxart-blue-600 text-white text-[9px] font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="font-semibold text-slate-700">{s.alumne}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400">{s.missions.completades}/{s.missions.disponibles} missions</span>
                <span className="font-mono font-bold text-blanxart-blue-600">{s.puntuacioGlobal} pts</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};