// ═══ MAPA DE CALOR DE COMPETÈNCIES ═══

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { StudentExport } from '../../shared/services/exportService';

interface HeatMapProps {
  students: StudentExport[];
}

const COMPETENCY_LABELS: Record<string, string> = {
  codificacioCIM10: 'CIM-10',
  sequenciacio: 'Seq.',
  admissions: 'Adm.',
  hce: 'HCE',
  cmbd: 'CMBD',
  rgpd: 'RGPD',
  facturacio: 'Fact.',
  qualitatCMBD: 'Qual.',
  sostenibilitat: 'Sost.',
};

function getCellColor(val: number): string {
  if (val >= 70) return '#16A34A';
  if (val >= 40) return '#F59E0B';
  return '#DC2626';
}

export const TeacherHeatMap: React.FC<HeatMapProps> = ({ students }) => {
  if (students.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400 text-xs font-semibold">
        ⚠️ No hi ha dades d'alumnes. Carrega fitxers JSON per veure el mapa de calor.
      </div>
    );
  }

  // Calcular mitjanes
  const totesComp = Object.keys(COMPETENCY_LABELS).filter(c => c in (students[0]?.competencies || {}));
  const mitjanes = totesComp.map(comp => {
    const vals = students.map(s => s.competencies[comp] || 0);
    const mitjana = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    const alertes = vals.filter(v => v < 40).length;
    return { name: COMPETENCY_LABELS[comp] || comp, comp, mitjana, alertes };
  });

  return (
    <div className="space-y-4">
      {/* Barra de mitjanes de classe */}
      <div>
        <h5 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blanxart-blue-600 inline-block" />
          Mitjanes de Classe ({students.length} alumnes)
        </h5>
        <div className="bg-white border border-slate-200 rounded-lg p-3">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mitjanes} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} />
              <Tooltip
                formatter={(val, _name, item) => {
                  const payload = item?.payload as { alertes?: number; name?: string } | undefined;
                  return [`${String(val)}% (${payload?.alertes ?? 0} alertes)`, payload?.name ?? ''];
                }}
              />
              <Bar dataKey="mitjana" radius={[4, 4, 0, 0]} maxBarSize={40}>
                {mitjanes.map((entry, idx) => (
                  <Cell key={idx} fill={getCellColor(entry.mitjana)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Taula de mapa de calor per alumne */}
      <div>
        <h5 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
          Detall per alumne
        </h5>
        <div className="border border-slate-200 rounded-lg overflow-x-auto max-h-80 overflow-y-auto">
          <table className="min-w-full text-[10px] font-mono">
            <thead className="bg-slate-100 font-bold text-slate-600 sticky top-0">
              <tr>
                <th className="px-2 py-1.5 text-left">Alumne</th>
                {totesComp.map(comp => (
                  <th key={comp} className="px-2 py-1.5 text-center" title={comp}>
                    {COMPETENCY_LABELS[comp] || comp}
                  </th>
                ))}
                <th className="px-2 py-1.5 text-center">Total</th>
                <th className="px-2 py-1.5 text-center">Latència</th>
                <th className="px-2 py-1.5 text-center">Export</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map(s => (
                <tr key={s.alumne} className="hover:bg-slate-50">
                  <td className="px-2 py-1.5 font-bold text-slate-800 truncate max-w-[120px]">
                    {s.alumne.length > 18 ? s.alumne.slice(0, 16) + '…' : s.alumne}
                  </td>
                  {totesComp.map(comp => {
                    const val = s.competencies[comp] || 0;
                    return (
                      <td
                        key={comp}
                        className="px-2 py-1.5 text-center font-bold"
                        style={{ backgroundColor: `${getCellColor(val)}22`, color: getCellColor(val) }}
                      >
                        {val}%
                      </td>
                    );
                  })}
                  <td className="px-2 py-1.5 text-center font-bold text-blanxart-blue-600">
                    {s.puntuacioGlobal}
                  </td>
                  <td className="px-2 py-1.5 text-center text-slate-500">
                    {s.latencia ? `${s.latencia.mitjanaMin.toFixed(1)}m` : '—'}
                  </td>
                  <td className="px-2 py-1.5 text-center text-[9px] text-slate-400" title={`Exportat: ${s.data ? new Date(s.data).toLocaleString('ca-ES') : 'desconegut'}`}>
                    {s.data ? new Date(s.data).toLocaleDateString('ca-ES', { day: '2-digit', month: '2-digit' }) : '?'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Llegenda */}
      <div className="flex items-center gap-4 text-[10px] text-slate-500 font-semibold">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> ≥70% (✅)</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-500 inline-block" /> 40-69% (⚠️)</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-600 inline-block" /> {'<40% (🚨)'}</span>
      </div>
    </div>
  );
};