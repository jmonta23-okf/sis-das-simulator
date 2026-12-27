import React, { useState, useEffect } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import {
  REGLES_QUALITAT,
  type AlertaQualitat,
  type SeveritatAlerta,
  executarValidacio,
  canviarEstatAlerta,
  obtenirEstatsAlertes,
} from './qualityData';
import { ShieldAlert, CheckCircle2, XCircle, AlertTriangle, AlertCircle, Info, RefreshCw, Filter, Search } from 'lucide-react';

const SEVERITAT_COLORS: Record<SeveritatAlerta, { bg: string; text: string; icon: React.ReactNode }> = {
  critic: { bg: 'bg-red-50 border-l-red-500', text: 'text-red-700', icon: <AlertCircle size={14} /> },
  major: { bg: 'bg-amber-50 border-l-amber-500', text: 'text-amber-700', icon: <AlertTriangle size={14} /> },
  informatiu: { bg: 'bg-blue-50 border-l-blue-500', text: 'text-blue-700', icon: <Info size={14} /> },
};

const SEVERITAT_LABELS: Record<SeveritatAlerta, string> = {
  critic: 'Crític',
  major: 'Major',
  informatiu: 'Informatiu',
};

const CATEGORIA_LABELS: Record<string, string> = {
  codificacio: 'Codificació',
  cmbd: 'CMBD',
  facturacio: 'Facturació',
  coherencia: 'Coherència',
};

const QualityModule: React.FC = () => {
  const { userRole, triggerAuditLog } = useAppStore();
  const [alerts, setAlerts] = useState<AlertaQualitat[]>([]);
  const [stats, setStats] = useState<{ total: number; perSeveritat: Record<string, number>; perCategoria: Record<string, number> } | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [filterSeveritat, setFilterSeveritat] = useState<string>('Totes');
  const [filterCategoria, setFilterCategoria] = useState<string>('Totes');
  const [filterEstat, setFilterEstat] = useState<string>('Totes');
  const [search, setSearch] = useState('');
  const [estatsAlertes, setEstatsAlertes] = useState<Map<string, 'oberta' | 'revisada' | 'descartada'>>(new Map());

  const loadAlerts = async () => {
    try {
      const result = await executarValidacio();
      const savedStates = await obtenirEstatsAlertes();

      for (const [alertaId, estat] of savedStates) {
        const alerta = result.alerts.find(a => a.id === alertaId);
        if (alerta) alerta.estat = estat;
      }

      setAlerts(result.alerts);
      setStats({ total: result.total, perSeveritat: result.perSeveritat, perCategoria: result.perCategoria });
      setEstatsAlertes(savedStates);
    } catch (e) {
      console.error('Error executant validació:', e);
    }
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const result = await executarValidacio();
        const savedStates = await obtenirEstatsAlertes();
        if (cancelled) return;
        for (const [alertaId, estat] of savedStates) {
          const alerta = result.alerts.find(a => a.id === alertaId);
          if (alerta) alerta.estat = estat;
        }
        setAlerts(result.alerts);
        setStats({ total: result.total, perSeveritat: result.perSeveritat, perCategoria: result.perCategoria });
        setEstatsAlertes(savedStates);
      } catch (e) {
        console.error('Error executant validació:', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRunValidation = async () => {
    setRunning(true);
    await triggerAuditLog('CREATE', 'quality', 'batch', 'Execució de validació de qualitat');
    await loadAlerts();
    setRunning(false);
  };

  const handleToggleEstat = async (alerta: AlertaQualitat, nouEstat: 'oberta' | 'revisada' | 'descartada') => {
    if (nouEstat === 'oberta') {
      // Reobrir: eliminar l'estat guardat
      await canviarEstatAlerta(alerta.id, 'oberta', userRole.toUpperCase());
    } else {
      await canviarEstatAlerta(alerta.id, nouEstat, userRole.toUpperCase());
    }
    await triggerAuditLog('UPDATE', 'quality', alerta.id, `Alerta ${nouEstat}: ${alerta.missatge.slice(0, 60)}`);

    setAlerts(prev => prev.map(a => a.id === alerta.id ? { ...a, estat: nouEstat } : a));
    setEstatsAlertes(prev => {
      const newMap = new Map(prev);
      newMap.set(alerta.id, nouEstat);
      return newMap;
    });
  };

  const filteredAlerts = alerts.filter(a => {
    if (filterSeveritat !== 'Totes' && a.severitat !== filterSeveritat) return false;
    if (filterEstat !== 'Totes' && a.estat !== filterEstat) return false;
    if (filterCategoria !== 'Totes') {
      const regla = REGLES_QUALITAT.find(r => r.id === a.reglaId);
      if (!regla || regla.categoria !== filterCategoria) return false;
    }
    if (search && !a.missatge.toLowerCase().includes(search.toLowerCase()) && !a.patientNhc.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Capçalera */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <ShieldAlert size={20} className="text-blanxart-blue-600" />
            <h2 className="font-bold text-slate-800 text-sm">Alertes de Qualitat</h2>
          </div>
          <button onClick={handleRunValidation} disabled={running}
            className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 disabled:bg-slate-300 text-white font-bold text-xs px-3 py-1.5 rounded flex items-center gap-1 transition-all">
            <RefreshCw size={14} className={running ? 'animate-spin' : ''} />
            {running ? 'Validant...' : `Executar validació (${alerts.length} alertes)`}
          </button>
        </div>

        {stats && (
          <div className="grid grid-cols-5 gap-3 mt-4">
            <div className="bg-slate-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase block">Total</span>
              <span className="text-lg font-mono font-extrabold text-slate-700 block">{stats.total}</span>
            </div>
            <div className="bg-red-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-red-600 uppercase block">Crítics</span>
              <span className="text-lg font-mono font-extrabold text-red-600 block">{stats.perSeveritat['critic'] || 0}</span>
            </div>
            <div className="bg-amber-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-amber-600 uppercase block">Majors</span>
              <span className="text-lg font-mono font-extrabold text-amber-600 block">{stats.perSeveritat['major'] || 0}</span>
            </div>
            <div className="bg-blue-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-blue-600 uppercase block">Informatius</span>
              <span className="text-lg font-mono font-extrabold text-blue-600 block">{stats.perSeveritat['informatiu'] || 0}</span>
            </div>
            <div className="bg-emerald-50 border rounded p-2 text-center">
              <span className="text-[9px] font-bold text-emerald-600 uppercase block">Revisades</span>
              <span className="text-lg font-mono font-extrabold text-emerald-600 block">{[...estatsAlertes.values()].filter(v => v === 'revisada').length}</span>
            </div>
          </div>
        )}
      </div>

      {/* Filtres */}
      <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex flex-wrap gap-2 items-center">
        <Filter size={14} className="text-slate-400 ml-1" />
        <select value={filterSeveritat} onChange={e => setFilterSeveritat(e.target.value)}
          className="text-[10px] border border-slate-300 rounded px-2 py-1">
          <option value="Totes">Totes les severitats</option>
          <option value="critic">Crítics</option>
          <option value="major">Majors</option>
          <option value="informatiu">Informatius</option>
        </select>
        <select value={filterCategoria} onChange={e => setFilterCategoria(e.target.value)}
          className="text-[10px] border border-slate-300 rounded px-2 py-1">
          <option value="Totes">Totes les categories</option>
          {Object.entries(CATEGORIA_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select value={filterEstat} onChange={e => setFilterEstat(e.target.value)}
          className="text-[10px] border border-slate-300 rounded px-2 py-1">
          <option value="Totes">Tots els estats</option>
          <option value="oberta">Obertes</option>
          <option value="revisada">Revisades</option>
          <option value="descartada">Descartades</option>
        </select>
        <div className="flex-1 min-w-[120px] relative">
          <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Cerca per pacient o missatge..."
            className="w-full text-[10px] pl-6 pr-2 py-1 border border-slate-300 rounded" />
        </div>
        <span className="text-[10px] text-slate-500 font-semibold ml-auto">
          {filteredAlerts.length} de {alerts.length}
        </span>
      </div>

      {/* Sub-filtres d'estat inline */}
      <div className="flex gap-2 text-[10px] font-bold">
        <button onClick={() => setFilterEstat('oberta')}
          className={`px-2.5 py-1 rounded transition-all ${filterEstat === 'oberta' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
          Obertes ({alerts.filter(a => a.estat === 'oberta').length})
        </button>
        <button onClick={() => setFilterEstat('revisada')}
          className={`px-2.5 py-1 rounded transition-all ${filterEstat === 'revisada' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
          Revisades ({alerts.filter(a => a.estat === 'revisada').length})
        </button>
        <button onClick={() => setFilterEstat('descartada')}
          className={`px-2.5 py-1 rounded transition-all ${filterEstat === 'descartada' ? 'bg-slate-200 text-slate-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}>
          Descartades ({alerts.filter(a => a.estat === 'descartada').length})
        </button>
        {(filterEstat !== 'Totes') && (
          <button onClick={() => setFilterEstat('Totes')}
            className="text-blanxart-blue-600 hover:underline px-2">Neteja filtre</button>
        )}
      </div>

      {/* Llista d'alertes */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
          <RefreshCw size={32} className="mx-auto text-slate-300 mb-2 animate-spin" />
          <p className="text-sm text-slate-500 font-semibold">Executant validacions...</p>
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
          <ShieldAlert size={32} className="mx-auto text-slate-300 mb-2" />
          <p className="text-sm text-slate-500 font-semibold">
            {alerts.length === 0 ? 'No hi ha alertes. Executa una validació per començar.' : 'Cap alerta amb els filtres seleccionats.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAlerts.map(alerta => {
            const regla = REGLES_QUALITAT.find(r => r.id === alerta.reglaId);
            const colors = SEVERITAT_COLORS[alerta.severitat];
            return (
              <div key={alerta.id}
                className={`bg-white border border-slate-200 rounded-lg p-3.5 shadow-sm border-l-4 ${colors.bg} ${
                  alerta.estat === 'revisada' ? 'opacity-70' : alerta.estat === 'descartada' ? 'opacity-50' : ''
                }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`flex items-center gap-1 text-[10px] font-bold ${colors.text}`}>
                        {colors.icon} {SEVERITAT_LABELS[alerta.severitat]}
                      </span>
                      <span className="bg-slate-100 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded">
                        {regla?.nom || alerta.reglaId}
                      </span>
                      {regla && (
                        <span className="text-[9px] text-slate-400">
                          {CATEGORIA_LABELS[regla.categoria] || regla.categoria}
                        </span>
                      )}
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        alerta.estat === 'oberta' ? 'bg-red-50 text-red-700' :
                        alerta.estat === 'revisada' ? 'bg-emerald-50 text-emerald-700' :
                        'bg-slate-100 text-slate-500'
                      }`}>
                        {alerta.estat === 'oberta' ? 'Oberta' : alerta.estat === 'revisada' ? '✅ Revisada' : 'Descartada'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 leading-relaxed">{alerta.missatge}</p>
                    <div className="flex items-center gap-2 mt-1 text-[9px] text-slate-400">
                      <span>Pacient: {alerta.patientNhc}</span>
                      <span>·</span>
                      <span>CMBD: {alerta.cmbdId.slice(0, 12)}</span>
                      {regla?.normativaRef && (
                        <>
                          <span>·</span>
                          <span>{regla.normativaRef}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0 flex-col">
                    {alerta.estat === 'oberta' && (
                      <>
                        <button onClick={() => handleToggleEstat(alerta, 'revisada')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[9px] px-2 py-1 rounded flex items-center gap-1 transition-all">
                          <CheckCircle2 size={11} /> Revisada
                        </button>
                        <button onClick={() => handleToggleEstat(alerta, 'descartada')}
                          className="bg-slate-400 hover:bg-slate-500 text-white font-bold text-[9px] px-2 py-1 rounded flex items-center gap-1 transition-all">
                          <XCircle size={11} /> Descartar
                        </button>
                      </>
                    )}
                    {alerta.estat === 'revisada' && (
                      <button onClick={() => handleToggleEstat(alerta, 'oberta')}
                        className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-[9px] px-2 py-1 rounded flex items-center gap-1 transition-all">
                        <RefreshCw size={11} /> Reobrir
                      </button>
                    )}
                    {alerta.estat === 'descartada' && (
                      <button onClick={() => handleToggleEstat(alerta, 'oberta')}
                        className="bg-blue-500 hover:bg-blue-600 text-white font-bold text-[9px] px-2 py-1 rounded flex items-center gap-1 transition-all">
                        <RefreshCw size={11} /> Reobrir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Llegenda regles */}
      <details className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
        <summary className="text-[10px] font-bold text-slate-500 cursor-pointer select-none">
          📋 Regles de validació aplicades ({REGLES_QUALITAT.length})
        </summary>
        <div className="mt-2 space-y-1.5">
          {REGLES_QUALITAT.map(regla => (
            <div key={regla.id} className="flex items-start gap-2 text-[10px]">
              <span className={`font-bold px-1.5 py-0.5 rounded shrink-0 ${
                regla.severitat === 'critic' ? 'bg-red-50 text-red-700' :
                regla.severitat === 'major' ? 'bg-amber-50 text-amber-700' :
                'bg-blue-50 text-blue-700'
              }`}>
                {SEVERITAT_LABELS[regla.severitat]}
              </span>
              <div>
                <span className="font-semibold text-slate-700">{regla.nom}</span>
                <span className="text-slate-500"> — {regla.descripcio}</span>
                {regla.normativaRef && (
                  <div className="text-slate-400">{regla.normativaRef}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
};

export default QualityModule;