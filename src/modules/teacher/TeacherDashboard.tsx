// ═══ TEACHER DASHBOARD — PANELL DE CONTROL DOCENT ═══

import React, { useState, useCallback } from 'react';
import { TeacherUploader } from './TeacherUploader';
import { TeacherHeatMap } from './TeacherHeatMap';
import { TeacherThermometer } from './TeacherThermometer';
import {
  clearImportedStudents,
  readImportedStudents,
  writeImportedStudents,
} from '../../lib/teacherSessions';
import { isTeacherPinConfigured, TEACHER_PIN_FALLBACK } from '../../lib/teacherSession';
import PanicRgpdButton from '../../shared/components/PanicRgpdButton';
import { calcularMetricsClasse, type StudentExport } from '../../shared/services/exportService';
import { dedupeStudents, buildAggregatedCsv } from '../../lib/exportSchema';
import { BarChart3, Thermometer, Upload, Download, Trash2, Users, AlertTriangle, Shield, TriangleAlert } from 'lucide-react';

type DashboardTab = 'upload' | 'heatmap' | 'thermometer';

export const TeacherDashboard: React.FC = () => {
  // Les sessions importades es desen a sessionStorage: sobreviuen a un F5 i
  // s'esborren en tancar la pestanya (o amb «Netejar dades importades»).
  const [students, setStudents] = useState<StudentExport[]>(() => readImportedStudents());
  const [activeTab, setActiveTab] = useState<DashboardTab>(() =>
    readImportedStudents().length > 0 ? 'heatmap' : 'upload'
  );
  const [confirmClear, setConfirmClear] = useState(false);
  const [avis, setAvis] = useState('');
  const pinConfigured = isTeacherPinConfigured();

  const handleStudentsLoaded = useCallback(
    (newStudents: StudentExport[]) => {
      const result = dedupeStudents([...students, ...newStudents]);
      setStudents(result);
      writeImportedStudents(result);
      // Canviar automàticament al heatmap quan arriben les primeres dades
      if (result.length > 0 && students.length === 0) {
        setActiveTab('heatmap');
      }
    },
    [students]
  );

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearImportedStudents();
    setStudents([]);
    setConfirmClear(false);
    setActiveTab('upload');
    setAvis('Dades importades esborrades (memòria i sessionStorage).');
  };

  const handleExportAggregated = () => {
    if (students.length === 0) {
      setAvis('No hi ha dades per exportar.');
      return;
    }
    const { mitjanes, alertes, ranking } = calcularMetricsClasse(students);
    const report = {
      dataExportacio: new Date().toISOString(),
      totalAlumnes: students.length,
      mitjanesCompetencies: mitjanes,
      alertesPerCompetencia: alertes,
      ranking: ranking.map((s, i) => ({
        posicio: i + 1,
        alumne: s.alumne,
        puntuacio: s.puntuacioGlobal,
        missionsCompletades: s.missions.completades,
      })),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `informe_classe_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    if (students.length === 0) {
      setAvis('No hi ha dades per exportar.');
      return;
    }
    const csv = buildAggregatedCsv(students);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `informe_classe_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4" data-teacher-dashboard>
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-blanxart-blue-900 text-white rounded-lg p-4 shadow-lg">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield size={18} className="text-amber-400" aria-hidden="true" />
              <span className="text-xs font-bold tracking-wider uppercase text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full">
                Mode Docent — Privat
              </span>
            </div>
            <h2 className="text-lg font-extrabold tracking-tight">Panell de Control Docent</h2>
            <p className="text-xs text-blanxart-blue-200 font-medium mt-0.5">
              {students.length > 0
                ? `${students.length} alumnes · última actualització: ${(() => {
                    const dates = students.map(s => s.data).filter(Boolean).sort().reverse();
                    if (dates.length === 0) return 'avui';
                    const d = new Date(dates[0]);
                    return d.toLocaleDateString('ca-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
                  })()}`
                : 'Carrega els JSON dels alumnes per visualitzar les mètriques de classe'}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {students.length > 0 && (
              <>
                <button
                  onClick={handleExportAggregated}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs px-3 py-1.5 rounded transition-all flex items-center gap-1"
                >
                  <Download size={11} aria-hidden="true" />
                  Exportar informe JSON
                </button>
                <button
                  onClick={handleExportCsv}
                  className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs px-3 py-1.5 rounded transition-all flex items-center gap-1"
                >
                  <Download size={11} aria-hidden="true" />
                  Exportar resum agregat CSV
                </button>
                <button
                  onClick={handleClearAll}
                  className="bg-red-600/20 hover:bg-red-600/40 text-red-200 font-bold text-xs px-3 py-1.5 rounded transition-all flex items-center gap-1"
                >
                  <Trash2 size={11} aria-hidden="true" />
                  {confirmClear
                    ? `Confirmar esborrat (${students.length} alumnes)`
                    : 'Netejar dades importades'}
                </button>
                {confirmClear && (
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs px-3 py-1.5 rounded transition-all"
                  >
                    Cancel·lar
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {!pinConfigured && (
        <div
          role="status"
          className="flex items-start gap-2 bg-amber-50 border border-amber-300 text-amber-900 rounded-lg p-3 text-xs leading-relaxed"
        >
          <TriangleAlert size={14} className="text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong>Avís de seguretat:</strong> <code className="font-mono">VITE_TEACHER_PIN</code> no està definida; el
            PIN aplicat és el per defecte <code className="font-mono">{TEACHER_PIN_FALLBACK}</code>. Defineix-la a
            l&apos;entorn del build abans de publicar.
          </span>
        </div>
      )}

      {avis && (
        <div role="status" className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg p-2.5 text-xs font-semibold">
          {avis}
        </div>
      )}

      {/* Pestanyes de navegació */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-1 shadow-sm gap-1">
        {([
          { id: 'upload' as DashboardTab, icon: <Upload size={14} aria-hidden="true" />, label: 'Carregar dades', badge: students.length },
          { id: 'heatmap' as DashboardTab, icon: <BarChart3 size={14} aria-hidden="true" />, label: 'Mapa de calor', badge: null },
          { id: 'thermometer' as DashboardTab, icon: <Thermometer size={14} aria-hidden="true" />, label: 'Termòmetre', badge: null },
        ]).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-blanxart-blue-600 text-white shadow'
                : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            {tab.icon}
            {tab.label}
            {tab.badge !== null && tab.badge > 0 && (
              <span className="bg-emerald-500 text-white text-xs px-1.5 py-0.2 rounded-full font-bold">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Contingut */}
      <div className="min-h-[400px]">
        {activeTab === 'upload' && (
          <TeacherUploader onStudentsLoaded={handleStudentsLoaded} />
        )}
        {activeTab === 'heatmap' && (
          <TeacherHeatMap students={students} />
        )}
        {activeTab === 'thermometer' && (
          <TeacherThermometer students={students} />
        )}
      </div>

      {/* Reflexions de l'alumne: revisió docent humana (details discret) */}
      {students.some((s) => (s.reflection ?? '').trim().length > 0) && (
        <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Reflexions lliurades ({students.filter((s) => (s.reflection ?? '').trim().length > 0).length})
          </h3>
          {students
            .filter((s) => (s.reflection ?? '').trim().length > 0)
            .map((s) => (
              <details key={s.studentId ?? s.alumne} className="border border-slate-200 rounded p-2 text-xs">
                <summary className="cursor-pointer font-semibold text-slate-700">
                  Reflexió de l&apos;alumne — per a revisió docent humana ({s.studentId ?? s.alumne})
                </summary>
                <p className="mt-2 text-slate-600 leading-relaxed whitespace-pre-wrap">{s.reflection}</p>
              </details>
            ))}
        </div>
      )}

      {/* Zona perillosa: només el docent (protegit pel PIN) pot fer el Pànic RGPD global */}
      <div className="bg-white border border-red-200 rounded-lg p-3 space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-red-700">Zona perillosa · docent</h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          L&apos;esborrat global esborra totes les dades locals del navegador (IndexedDB, localStorage,
          sessionStorage i dades d&apos;usuari en caché), però conserva la còpia offline de l&apos;aplicació.
        </p>
        <PanicRgpdButton
          variant="global"
          className="bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 font-bold text-xs px-3 py-1.5 rounded inline-flex items-center"
        />
      </div>

      {/* Footer informatiu */}
      {students.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-600 font-semibold flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Users size={12} aria-hidden="true" />
            {students.length} alumnes · {students.reduce((a, s) => a + s.missions.completades, 0)} missions completades
          </div>
          <div className="flex items-center gap-1 text-amber-700">
            <AlertTriangle size={12} aria-hidden="true" />
            Dades locals al navegador. No s&apos;envien a cap servidor.
          </div>
        </div>
      )}
    </div>
  );
};
