import React, { useMemo, useState, useEffect, useCallback } from 'react';
import type {
  CMBDRecord,
  ErrorValidacioCMBD,
  AvisValidacioCMBD
} from '../../shared/db/schema';
import {
  ZBS_VALIDES_CATALUNYA,
  ABS_VALIDES_CATALUNYA
} from '../../shared/db/schema';
import { validarCMBD2026 } from './cmbdValidation';
import { useAppStore } from '../../shared/store/useAppStore';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Shield,
  FileWarning,
  Download,
  Lightbulb,
  Star,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Award,
  BookOpen,
  TrendingUp,
  Target,
  X
} from 'lucide-react';
import type { CasCMBD2026 } from './CMBDCases2026';

// ═══ TIPUS RÚBRICA LOMLOE ═══
export type NivellDomin = 'inicial' | 'en_progres' | 'assolit' | 'excel·lent';

export interface CriteriRubrica {
  id: string;
  titol: string;
  descripcio: string;
  caOficials: string[];
  valor: number;
  nivell: NivellDomin;
  color: string;
  emoji: string;
  percentatge: number;
  justificacio: string;
}

export interface InformeLOMLOE {
  dataInforme: string;
  estudiant: string;
  criteris: CriteriRubrica[];
  notaFinal: number;
  nivellFinal: NivellDomin;
  xpTotal: number;
  totalRegistres: number;
  registresValids: number;
}

// ═══ COMPONENT ═══

interface CMBDValidator2026Props {
  registres: CMBDRecord[];
  casos?: CasCMBD2026[];
  onSelectRegistre?: (registre: CMBDRecord) => void;
}

type TimerMode = 'OFF' | '5min' | '10min' | '15min';

export const CMBDValidator2026: React.FC<CMBDValidator2026Props> = ({ registres, casos, onSelectRegistre }) => {
  const { addScore, triggerAuditLog } = useAppStore();
  const [registreSeleccionat, setRegistreSeleccionat] = useState<CMBDRecord | null>(registres[0] || null);
  const [filtreSeveritat, setFiltreSeveritat] = useState<string>('tots');

  // 1️⃣ XP i Missions
  const [xpGained, setXpGained] = useState(0);
  const [casosValidats, setCasosValidats] = useState<Set<string>>(new Set());

  // 2️⃣ Mode Correcció Guiada
  const [guidedMode, setGuidedMode] = useState(false);
  const [hintLevels, setHintLevels] = useState<Record<string, number>>({});

  // 3️⃣ Temporitzador
  const [timerMode, setTimerMode] = useState<TimerMode>('OFF');
  const [timeLeft, setTimeLeft] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timeUpMsg, setTimeUpMsg] = useState<string | null>(null);

  // 4️⃣ Rúbrica LOMLOE
  const [showRubrica, setShowRubrica] = useState(false);

  // ─── Lògica ───

  const resultatsValidacio = useMemo(() => registres.map(r => ({ registre: r, validacio: validarCMBD2026(r) })), [registres]);
  const validacioActual = useMemo(() => registreSeleccionat ? validarCMBD2026(registreSeleccionat) : null, [registreSeleccionat]);

  const estadistiques = useMemo(() => {
    const total = resultatsValidacio.length;
    const valids = resultatsValidacio.filter(r => r.validacio.valid).length;
    const errors = resultatsValidacio.reduce((acc, r) => acc + r.validacio.errors.length, 0);
    const avisos = resultatsValidacio.reduce((acc, r) => acc + r.validacio.avisos.length, 0);
    const mitjana = resultatsValidacio.reduce((acc, r) => acc + r.validacio.puntuacioQualitat, 0) / total;
    return { total, valids, errors, avisos, mitjanaQualitat: mitjana };
  }, [resultatsValidacio]);

  const errorsFiltrats = useMemo(() => {
    if (!validacioActual) return [];
    if (filtreSeveritat === 'tots') return validacioActual.errors;
    return validacioActual.errors.filter(e => e.severitat === filtreSeveritat);
  }, [validacioActual, filtreSeveritat]);

  const avisosFiltrats = useMemo(() => {
    if (!validacioActual) return [];
    if (filtreSeveritat === 'tots') return validacioActual.avisos;
    return validacioActual.avisos.filter(a => a.severitat === filtreSeveritat);
  }, [validacioActual, filtreSeveritat]);

  // Cas actual per al mode guiat
  const casActual = useMemo(() => {
    if (!casos || !registreSeleccionat) return null;
    return casos.find(c => c.dades.id === registreSeleccionat!.id) || null;
  }, [casos, registreSeleccionat]);

  // Dades per a la rúbrica LOMLOE
  const dadesRubrica = useMemo(() => {
    const totalCamps = registres.length * 2; // ZBS + ABS
    const campsOk = registres.reduce((acc, r) => {
      let ok = 0;
      if (ZBS_VALIDES_CATALUNYA.includes(r.codiZBS)) ok++;
      if (ABS_VALIDES_CATALUNYA.includes(r.codiABS)) ok++;
      return acc + ok;
    }, 0);
    const totalErrors = registres.reduce((acc, r) => acc + validarCMBD2026(r).errors.length, 0);
    const errorsDetectats = resultatsValidacio.filter(rv => !rv.validacio.valid).length;
    const criteris = calcularRubricaLOMLOE(estadistiques, {
      casosCompletats: casosValidats.size,
      totalCasos: casos?.length || registres.length,
      pistesDemanaDes: Object.values(hintLevels).reduce((a, b) => a + b, 0),
      reglesNormativaConsultades: resultatsValidacio.reduce((acc, rv) => acc + rv.validacio.errors.length + rv.validacio.avisos.length, 0),
      campsZBSABSIdentificats: campsOk,
      totalCampsZBSABS: totalCamps,
      errorsDetectatsCorrectament: errorsDetectats,
      totalErrorsExistents: totalErrors || 1
    });
    const { nota, nivell } = calcularNotaFinal(criteris);
    return { criteris, nota, nivell };
  }, [resultatsValidacio, estadistiques, casosValidats, casos, hintLevels, registres]);

  const exportarInformeLOMLOE = () => {
    const informe: InformeLOMLOE = {
      dataInforme: new Date().toISOString(),
      estudiant: 'Estudiant DAS',
      criteris: dadesRubrica.criteris,
      notaFinal: dadesRubrica.nota,
      nivellFinal: dadesRubrica.nivell,
      xpTotal: xpGained,
      totalRegistres: estadistiques.total,
      registresValids: estadistiques.valids
    };
    const blob = new Blob([JSON.stringify(informe, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `informe-lomloe-cmbd2026-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const startTimer = () => {
    const min = timerMode === '5min' ? 5 : timerMode === '10min' ? 10 : 15;
    setTimeLeft(min * 60);
    setIsTimerRunning(true);
    setTimeUpMsg(null);
  };

  const resetTimer = () => { setIsTimerRunning(false); setTimeLeft(0); setTimeUpMsg(null); };

  const handleValidate = useCallback((registre: CMBDRecord, isForced = false) => {
    const result = validarCMBD2026(registre);
    if (result.valid) {
      addScore(10);
      setXpGained(prev => prev + 10);
      triggerAuditLog('UPDATE', 'cmbd', registre.id, 'Validació CMBD-HA 2026 completada: correcta');
      setCasosValidats(prev => new Set(prev).add(registre.id));
    } else {
      triggerAuditLog('UPDATE', 'cmbd', registre.id, `Validació CMBD-HA 2026: ${result.errors.length} errors`);
    }

    if (isForced && timeLeft <= 0 && timerMode !== 'OFF') {
      addScore(25);
      setXpGained(prev => prev + 25);
      triggerAuditLog('UPDATE', 'cmbd', 'crono', 'Auditoria cronometrada finalitzada (+25 XP)');
    }

    // Tots els casos correctes?
    if (casos && casosValidats.size >= casos.length - 1) {
      const totsValids = [...casosValidats, registre.id].every(id => {
        const r = registres.find(rr => rr.id === id);
        return r && validarCMBD2026(r).valid;
      });
      if (totsValids) {
        addScore(50);
        setXpGained(prev => prev + 50);
        triggerAuditLog('UPDATE', 'cmbd', 'completat', 'Auditoria CMBD-HA 2026 completa');
      }
    }
  }, [addScore, triggerAuditLog, casos, casosValidats, registres, timerMode, timeLeft]);

  const handleTimeUp = useCallback(() => {
    if (registreSeleccionat) {
      handleValidate(registreSeleccionat, true);
    }
  }, [registreSeleccionat, handleValidate]);

  // Timer effect: en arribar a zero, tanca l'auditoria cronometrada
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft, handleTimeUp]);

  const exportarInforme = () => {
    const dades = { dataInforme: new Date().toISOString(), totalRegistres: estadistiques.total, estadistiques, detalls: resultatsValidacio.map(rv => ({ nhc: rv.registre.nhc, id: rv.registre.id, valid: rv.validacio.valid, puntuacio: rv.validacio.puntuacioQualitat, errors: rv.validacio.errors, avisos: rv.validacio.avisos })) };
    const blob = new Blob([JSON.stringify(dades, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `informe-validacio-cmbd2026-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
    triggerAuditLog('EXPORT', 'cmbd', 'informe', 'Exportació informe validació CMBD-HA 2026');
    addScore(15);
    setXpGained(prev => prev + 15);
  };

  const handleHint = () => {
    if (!casActual) return;
    const level = hintLevels[casActual.dades.id] || 0;
    if (level < (casActual.errorsIntencionats?.length || 0)) {
      setHintLevels(prev => ({ ...prev, [casActual!.dades.id]: level + 1 }));
    }
  };

  const currentHintLevel = casActual ? (hintLevels[casActual.dades.id] || 0) : 0;
  const maxHints = casActual?.errorsIntencionats?.length || 0;

  return (
    <div className="space-y-4">
      {/* ═══ CAPÇALERA AMB CONTROLS ═══ */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
              <Shield size={16} className="text-blanxart-blue-600" />
              Motor de Validació CMBD-HA 2026
            </h4>
            <p className="text-[10px] text-slate-500 font-medium">Validació segons Manual CatSalut 2025 · 7 regles actives</p>
          </div>
          <div className="flex items-center gap-3">
            {xpGained > 0 && (
              <div className="flex items-center gap-1.5 bg-yellow-50 border border-yellow-200 px-3 py-1.5 rounded-full">
                <Star size={14} className="text-yellow-500 fill-yellow-500" />
                <span className="text-xs font-bold text-yellow-700">+{xpGained} XP</span>
              </div>
            )}
            <button onClick={() => setShowRubrica(true)} className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-1.5 px-3 rounded transition-all flex items-center gap-1.5">
              <Award size={14} /> Rúbrica LOMLOE
            </button>
            <button onClick={exportarInforme} className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-1.5 px-3 rounded transition-all flex items-center gap-1.5">
              <Download size={14} /> Exportar
            </button>
          </div>
        </div>

        {/* Controls Mode Guiat + Temporitzador */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100">
          {/* Toggle Mode Correcció Guiada */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <div className={`relative w-10 h-5 rounded-full transition-colors ${guidedMode ? 'bg-blanxart-blue-600' : 'bg-slate-300'}`}>
              <input type="checkbox" className="sr-only" checked={guidedMode} onChange={e => setGuidedMode(e.target.checked)} />
              <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${guidedMode ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
            <span className="text-xs font-medium text-slate-700 flex items-center gap-1">
              <Lightbulb size={12} className="text-yellow-500" /> Mode correcció guiada
            </span>
          </label>

          <div className="h-5 w-px bg-slate-200" />

          {/* Temporitzador */}
          <div className="flex items-center gap-2">
            <Clock size={12} className="text-slate-500" />
            <select value={timerMode} onChange={e => { setTimerMode(e.target.value as TimerMode); resetTimer(); }} className="text-[11px] border border-slate-300 rounded p-1 focus:ring-blanxart-blue-500" disabled={isTimerRunning}>
              <option value="OFF">⏱️ OFF</option>
              <option value="5min">5 min</option>
              <option value="10min">10 min</option>
              <option value="15min">15 min</option>
            </select>
            {timerMode !== 'OFF' && !isTimerRunning && timeLeft === 0 && (
              <button onClick={startTimer} className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-2 py-1 rounded transition-all">
                <Play size={10} /> Iniciar
              </button>
            )}
            {isTimerRunning && (
              <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-2 py-1 rounded">
                <span className="font-mono font-bold text-red-700 text-xs">⏱️ {formatTime(timeLeft)}</span>
                <button onClick={() => setIsTimerRunning(false)} className="text-red-600 hover:text-red-800"><Pause size={12} /></button>
              </div>
            )}
            {!isTimerRunning && timeLeft > 0 && (
              <div className="flex items-center gap-1">
                <span className="font-mono text-xs text-slate-500">⏸️ {formatTime(timeLeft)}</span>
                <button onClick={startTimer} className="text-slate-400 hover:text-slate-600"><Play size={12} /></button>
                <button onClick={resetTimer} className="text-slate-400 hover:text-slate-600"><RotateCcw size={12} /></button>
              </div>
            )}
          </div>
        </div>

        {timeUpMsg && (
          <div className="bg-red-50 border-l-4 border-red-500 p-3 rounded-r-md animate-pulse">
            <div className="flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-600" />
              <p className="text-xs font-bold text-red-800">{timeUpMsg}</p>
            </div>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Total</span>
          <div className="text-2xl font-bold text-slate-800">{estadistiques.total}</div>
        </div>
        <div className="bg-white border border-emerald-200 rounded-lg p-3 shadow-sm">
          <span className="text-[10px] font-bold text-emerald-500 uppercase block mb-1">Vàlids</span>
          <div className="text-2xl font-bold text-emerald-600">{estadistiques.valids}</div>
          <p className="text-[10px] text-slate-400">{((estadistiques.valids / estadistiques.total) * 100).toFixed(0)}%</p>
        </div>
        <div className="bg-white border border-red-200 rounded-lg p-3 shadow-sm">
          <span className="text-[10px] font-bold text-red-500 uppercase block mb-1">Errors</span>
          <div className="text-2xl font-bold text-red-600">{estadistiques.errors}</div>
        </div>
        <div className="bg-white border border-yellow-200 rounded-lg p-3 shadow-sm">
          <span className="text-[10px] font-bold text-yellow-500 uppercase block mb-1">Avisos</span>
          <div className="text-2xl font-bold text-yellow-600">{estadistiques.avisos}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Qualitat</span>
          <div className="text-2xl font-bold text-slate-800">{estadistiques.mitjanaQualitat.toFixed(0)}<span className="text-sm text-slate-400">/100</span></div>
        </div>
      </div>

      {/* Selector de registre */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
        <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Registre a validar</span>
        <div className="flex gap-2">
          <select value={registreSeleccionat?.id || ''} onChange={e => { const reg = registres.find(r => r.id === e.target.value); if (reg) { setRegistreSeleccionat(reg); onSelectRegistre?.(reg); } }} className="flex-1 text-sm border border-slate-300 rounded-lg p-1.5 focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500">
            <option value="">Selecciona un registre...</option>
            {registres.map(r => <option key={r.id} value={r.id}>{r.nhc} · {r.diagnosticPrincipal}</option>)}
          </select>
          <button onClick={() => registreSeleccionat && handleValidate(registreSeleccionat)} className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-3 py-1.5 rounded transition-all flex items-center gap-1">
            <CheckCircle2 size={14} /> Validar
          </button>
        </div>
      </div>

      {/* ═══ RESULTAT ═══ */}
      {registreSeleccionat && validacioActual && (
        <>
          <div className={`border-2 rounded-lg p-4 ${validacioActual.valid ? 'border-emerald-500 bg-emerald-50' : 'border-red-500 bg-red-50'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {validacioActual.valid ? <CheckCircle2 size={36} className="text-emerald-600" /> : <AlertCircle size={36} className="text-red-600" />}
                <div>
                  <div className="font-bold text-sm text-slate-800">{validacioActual.valid ? 'Registre vàlid ✓' : `Registre amb ${validacioActual.errors.length} errors`}</div>
                  <p className="text-xs text-slate-500">NHC: {registreSeleccionat.nhc} · Puntuació: {validacioActual.puntuacioQualitat}/100</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1.5 rounded-lg font-bold text-sm ${validacioActual.valid ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'}`}>{validacioActual.puntuacioQualitat}%</span>
              </div>
            </div>
          </div>

          {/* ═══ MODE CORRECCIÓ GUIADA ═══ */}
          {guidedMode && casActual && !casActual.esCorrecte && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <Lightbulb size={14} className="text-blue-600" />
                <span className="text-xs font-bold text-blue-800">Assistent de correcció</span>
              </div>
              {casActual.errorsIntencionats?.slice(0, currentHintLevel).map((hint, idx) => (
                <div key={idx} className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-800 flex gap-2">
                  <span className="font-bold shrink-0">Pista {idx + 1}:</span>
                  <span>{hint}</span>
                </div>
              ))}
              {currentHintLevel < maxHints ? (
                <button onClick={handleHint} className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded transition-all">
                  <Lightbulb size={12} /> Demana pista ({currentHintLevel}/{maxHints})
                </button>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 size={16} className="text-emerald-600" />
                    <span className="text-xs font-bold text-emerald-800">Solució: {casActual.descripcioCas.substring(0, 200)}...</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Filtre */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase">Filtrar per severitat:</span>
            <select value={filtreSeveritat} onChange={e => setFiltreSeveritat(e.target.value)} className="text-sm border border-slate-300 rounded-lg p-1 focus:ring-blanxart-blue-500 w-36">
              <option value="tots">Tots</option>
              <option value="critic">Crítics</option>
              <option value="major">Majors</option>
              <option value="atencio">Atenció</option>
            </select>
          </div>

          {errorsFiltrats.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-red-700 flex items-center gap-2"><AlertCircle size={14} /> Errors ({errorsFiltrats.length})</div>
              {errorsFiltrats.map((error, idx) => <ErrorCard key={idx} error={error} />)}
            </div>
          )}
          {avisosFiltrats.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-bold text-yellow-700 flex items-center gap-2"><AlertTriangle size={14} /> Avisos ({avisosFiltrats.length})</div>
              {avisosFiltrats.map((avis, idx) => <AvisCard key={idx} avis={avis} />)}
            </div>
          )}
          {validacioActual.valid && avisosFiltrats.length === 0 && (
            <div className="border-2 border-emerald-500 bg-emerald-50 rounded-lg p-4 flex items-center gap-3">
              <CheckCircle2 size={20} className="text-emerald-600" />
              <div><p className="text-xs font-bold text-emerald-800">Cap error ni avís</p><p className="text-[10px] text-emerald-700">Compleix totes les normes CMBD-HA 2026</p></div>
            </div>
          )}
        </>
      )}

      {/* Llista completa */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
        <div className="p-3 border-b border-slate-100">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Estat de tots els registres</span>
        </div>
        <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
          {resultatsValidacio.map(({ registre, validacio }) => (
            <div key={registre.id} className={`flex items-center justify-between p-2.5 cursor-pointer hover:bg-slate-50 transition-colors text-xs ${registreSeleccionat?.id === registre.id ? 'bg-blanxart-blue-50' : ''}`} onClick={() => setRegistreSeleccionat(registre)}>
              <div className="flex items-center gap-2">
                {validacio.valid ? <CheckCircle2 size={14} className="text-emerald-600" /> : <FileWarning size={14} className="text-red-600" />}
                <div><span className="font-semibold text-slate-700 font-mono">{registre.nhc}</span><span className="text-slate-400 ml-2">{registre.diagnosticPrincipal}</span></div>
              </div>
              <div className="flex items-center gap-1.5">
                {validacio.errors.length > 0 && <span className="px-1.5 py-0.5 rounded font-bold text-[9px] bg-red-600 text-white">{validacio.errors.length} err</span>}
                {validacio.avisos.length > 0 && <span className="px-1.5 py-0.5 rounded font-bold text-[9px] bg-yellow-500 text-white">{validacio.avisos.length} av</span>}
                <span className="px-1.5 py-0.5 rounded font-bold text-[9px] border border-slate-300 text-slate-600">{validacio.puntuacioQualitat}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ MODAL RÚBRICA LOMLOE ═══ */}
      {showRubrica && (
        <PanelRubricaLOMLOE
          criteris={dadesRubrica.criteris}
          notaFinal={dadesRubrica.nota}
          nivellFinal={dadesRubrica.nivell}
          onClose={() => setShowRubrica(false)}
          onExportar={exportarInformeLOMLOE}
        />
      )}
    </div>
  );
};

// ═══ SUBCOMPONENTS ═══

const ErrorCard: React.FC<{ error: ErrorValidacioCMBD }> = ({ error }) => (
  <div className="border border-red-300 bg-red-50 rounded-lg p-3">
    <div className="flex items-start gap-2">
      <AlertCircle size={14} className="text-red-600 mt-0.5 shrink-0" />
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="px-1.5 py-0.5 rounded font-bold text-[9px] bg-red-600 text-white">{error.codi}</span>
          <span className={`px-1.5 py-0.5 rounded font-bold text-[9px] ${error.severitat === 'critic' ? 'bg-red-700 text-white' : 'bg-orange-500 text-white'}`}>{error.severitat === 'critic' ? 'CRÍTIC' : 'MAJOR'}</span>
          <span className="text-[9px] text-slate-500 font-mono">camp: {error.camp}</span>
        </div>
        <p className="text-[11px] text-red-800">{error.missatge}</p>
        <p className="text-[9px] text-red-600 italic">📖 {error.normativaRef}</p>
      </div>
    </div>
  </div>
);

const AvisCard: React.FC<{ avis: AvisValidacioCMBD }> = ({ avis }) => (
  <div className="border border-yellow-300 bg-yellow-50 rounded-lg p-3">
    <div className="flex items-start gap-2">
      <AlertTriangle size={14} className="text-yellow-600 mt-0.5 shrink-0" />
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="px-1.5 py-0.5 rounded font-bold text-[9px] bg-yellow-500 text-white">{avis.codi}</span>
          <span className="text-[9px] text-slate-500 font-mono">camp: {avis.camp}</span>
        </div>
        <p className="text-[11px] text-yellow-800">{avis.missatge}</p>
        <p className="text-[9px] text-yellow-600 italic">📖 {avis.normativaRef}</p>
      </div>
    </div>
  </div>
);

export default CMBDValidator2026;

// ═══ MOTOR RÚBRICA LOMLOE ═══

function calcularNivell(percentatge: number, llindars: [number, number, number]): NivellDomin {
  if (percentatge >= llindars[2]) return 'excel·lent';
  if (percentatge >= llindars[1]) return 'assolit';
  if (percentatge >= llindars[0]) return 'en_progres';
  return 'inicial';
}

function crearCriteri(id: string, titol: string, descripcio: string, caOficials: string[], percentatge: number, nivell: NivellDomin, justificacio: string): CriteriRubrica {
  const valors: Record<NivellDomin, number> = { 'inicial': 1, 'en_progres': 2, 'assolit': 3, 'excel·lent': 4 };
  const colors: Record<NivellDomin, string> = { 'inicial': 'blue', 'en_progres': 'yellow', 'assolit': 'emerald', 'excel·lent': 'amber' };
  const emojis: Record<NivellDomin, string> = { 'inicial': '🔵', 'en_progres': '🟡', 'assolit': '🟢', 'excel·lent': '🏆' };
  return { id, titol, descripcio, caOficials, valor: valors[nivell], nivell, color: colors[nivell], emoji: emojis[nivell], percentatge: Math.round(percentatge), justificacio };
}

function calcularRubricaLOMLOE(
  stats: { total: number; valids: number; errors: number; avisos: number; mitjanaQualitat: number },
  activitat: { casosCompletats: number; totalCasos: number; pistesDemanaDes: number; reglesNormativaConsultades: number; campsZBSABSIdentificats: number; totalCampsZBSABS: number; errorsDetectatsCorrectament: number; totalErrorsExistents: number }
): CriteriRubrica[] {
  const criteris: CriteriRubrica[] = [];
  const pZBS = activitat.totalCampsZBSABS > 0 ? (activitat.campsZBSABSIdentificats / activitat.totalCampsZBSABS) * 100 : 0;
  criteris.push(crearCriteri('C1', 'Composició i estructura del CMBD', 'Identifica camps del CMBD-HA 2026 (procedència, dependència, ZBS, ABS, situació especial).', ['CA4.1', 'CA4.4'], pZBS, calcularNivell(pZBS, [50, 75, 90]), `Ha identificat ${activitat.campsZBSABSIdentificats}/${activitat.totalCampsZBSABS} camps (${pZBS.toFixed(1)}%).`));
  const pErr = activitat.totalErrorsExistents > 0 ? (activitat.errorsDetectatsCorrectament / activitat.totalErrorsExistents) * 100 : 100;
  criteris.push(crearCriteri('C2', 'Validació de registres CMBD', 'Aplica regles de validació per detectar errors DP/DS segons normativa CatSalut.', ['CA4.3', 'CA6.1', 'CA6.8'], pErr, calcularNivell(pErr, [50, 75, 90]), `Ha detectat ${activitat.errorsDetectatsCorrectament}/${activitat.totalErrorsExistents} errors (${pErr.toFixed(1)}%).`));
  const qual = stats.mitjanaQualitat;
  criteris.push(crearCriteri('C3', 'Qualitat i indicadors del procés', 'Interpreta KPIs (qualitat, errors, avisos) i n\'extreu conclusions.', ['CA6.3', 'CA6.4'], qual, calcularNivell(qual, [50, 70, 85]), `Qualitat mitjana: ${qual.toFixed(1)}/100. ${stats.valids}/${stats.total} vàlids.`));
  const pCasos = activitat.totalCasos > 0 ? (activitat.casosCompletats / activitat.totalCasos) * 100 : 0;
  const bonPistes = Math.min(10, activitat.pistesDemanaDes * 2);
  const pC4 = Math.min(100, pCasos + bonPistes);
  criteris.push(crearCriteri('C4', 'Proposta de millora', 'Proposa accions correctores i usa el mode correcció guiada.', ['CA6.5'], pC4, calcularNivell(pC4, [25, 50, 75]), `Ha completat ${activitat.casosCompletats}/${activitat.totalCasos} casos. Ha demanat ${activitat.pistesDemanaDes} pistes.`));
  const pNorm = Math.min(100, (Math.min(7, activitat.reglesNormativaConsultades) / 7) * 100);
  criteris.push(crearCriteri('C5', 'Normativa i legislació', 'Identifica i aplica la normativa de referència en cada regla de validació.', ['CA4.5', 'CA4.6'], pNorm, calcularNivell(pNorm, [42, 71, 85]), `Ha consultat normativa en ${Math.min(7, activitat.reglesNormativaConsultades)}/7 regles (${pNorm.toFixed(1)}%).`));
  return criteris;
}

function calcularNotaFinal(criteris: CriteriRubrica[]): { nota: number; nivell: NivellDomin } {
  if (criteris.length === 0) return { nota: 0, nivell: 'inicial' };
  const nota = criteris.reduce((a, c) => a + c.valor, 0) / criteris.length;
  let nivell: NivellDomin;
  if (nota >= 3.5) nivell = 'excel·lent';
  else if (nota >= 2.5) nivell = 'assolit';
  else if (nota >= 1.5) nivell = 'en_progres';
  else nivell = 'inicial';
  return { nota, nivell };
}

// ═══ PANEL RÚBRICA LOMLOE ═══

const colorsNivellRub: Record<NivellDomin, { bg: string; text: string; border: string; bar: string }> = {
  'inicial': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-500', bar: 'bg-blue-500' },
  'en_progres': { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-500', bar: 'bg-yellow-500' },
  'assolit': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-500', bar: 'bg-emerald-500' },
  'excel·lent': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-500', bar: 'bg-amber-500' }
};

const etiqNivell: Record<NivellDomin, string> = { 'inicial': 'Inicial', 'en_progres': 'En Progrés', 'assolit': 'Assolit', 'excel·lent': 'Excel·lent' };

interface PanelRubricaProps {
  criteris: CriteriRubrica[];
  notaFinal: number;
  nivellFinal: NivellDomin;
  onClose: () => void;
  onExportar: () => void;
}

const PanelRubricaLOMLOE: React.FC<PanelRubricaProps> = ({ criteris, notaFinal, nivellFinal, onClose, onExportar }) => {
  const [pestanya, setPestanya] = useState<'resum' | 'detall' | 'curriculum'>('resum');

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white border-2 border-blanxart-blue-200 rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-blanxart-blue-600 to-blanxart-blue-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Award size={28} />
            <div><h2 className="text-lg font-bold">Rúbrica LOMLOE · CMBD-HA 2026</h2><p className="text-xs text-blanxart-blue-100">Avaluació competencial · CFGS Documentació i Administració Sanitàries</p></div>
          </div>
          <button onClick={onClose} className="text-white hover:bg-blanxart-blue-800 p-2 rounded-lg transition-colors"><X size={20} /></button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 flex">
          {(['resum', 'detall', 'curriculum'] as const).map(t => (
            <button key={t} onClick={() => setPestanya(t)} className={`px-5 py-2.5 text-xs font-semibold transition-colors ${pestanya === t ? 'bg-white text-blanxart-blue-700 border-b-2 border-blanxart-blue-600' : 'text-slate-600 hover:bg-slate-100'}`}>
              {t === 'resum' && <><TrendingUp size={14} className="inline mr-1.5" />Resum</>}
              {t === 'detall' && <><Target size={14} className="inline mr-1.5" />Detall</>}
              {t === 'curriculum' && <><BookOpen size={14} className="inline mr-1.5" />Currículum</>}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {pestanya === 'resum' && (
            <div className="space-y-5">
              <div className={`border-2 rounded-xl p-5 ${colorsNivellRub[nivellFinal].bg} ${colorsNivellRub[nivellFinal].border}`}>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div><p className="text-xs font-medium text-slate-600 mb-1">Nota final LOMLOE</p><div className="flex items-baseline gap-2"><span className="text-4xl font-bold text-slate-800">{notaFinal.toFixed(2)}</span><span className="text-base text-slate-500">/ 4.00</span></div></div>
                  <div className="text-right"><p className="text-xs font-medium text-slate-600 mb-1">Nivell assolit</p>
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-sm ${colorsNivellRub[nivellFinal].bg} ${colorsNivellRub[nivellFinal].text} border-2 ${colorsNivellRub[nivellFinal].border}`}>
                      <span className="text-lg">{nivellFinal === 'excel·lent' ? '🏆' : nivellFinal === 'assolit' ? '🟢' : nivellFinal === 'en_progres' ? '🟡' : '🔵'}</span>{etiqNivell[nivellFinal]}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {criteris.map(c => (
                  <div key={c.id} className={`border-2 rounded-lg p-3.5 ${colorsNivellRub[c.nivell].bg} ${colorsNivellRub[c.nivell].border}`}>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1"><span className="font-bold text-slate-800 text-xs">{c.id}</span><span className="font-semibold text-slate-700 text-xs">{c.titol}</span></div>
                        <div className="flex items-center gap-1 flex-wrap">{c.caOficials.map(ca => <span key={ca} className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-200 text-slate-700">{ca}</span>)}</div>
                      </div>
                      <div className="text-right shrink-0"><div className={`text-lg font-bold ${colorsNivellRub[c.nivell].text}`}>{c.valor}/4</div><div className="text-[10px] text-slate-500">{c.emoji} {etiqNivell[c.nivell]}</div></div>
                    </div>
                    <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-slate-200">
                      <div className={`h-full ${colorsNivellRub[c.nivell].bar} transition-all duration-500`} style={{ width: `${c.percentatge}%` }} />
                    </div>
                    <div className="flex justify-between mt-1 text-[10px] text-slate-500"><span>{c.percentatge}%</span><span>Inicial · En Progrés · Assolit · Excel·lent</span></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pestanya === 'detall' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-600">Explicació de com s'ha calculat cada nivell.</p>
              {criteris.map(c => (
                <div key={c.id} className="border border-slate-200 rounded-lg p-3.5">
                  <div className="flex items-center gap-2 mb-2"><span className="text-lg">{c.emoji}</span><span className="font-bold text-xs text-slate-800">{c.id}: {c.titol}</span>
                    <span className={`ml-auto px-2 py-0.5 rounded text-[10px] font-bold ${colorsNivellRub[c.nivell].bg} ${colorsNivellRub[c.nivell].text}`}>{c.valor}/4 · {etiqNivell[c.nivell]}</span></div>
                  <p className="text-xs text-slate-600 mb-2 italic">{c.descripcio}</p>
                  <div className="bg-slate-50 border-l-4 border-blanxart-blue-500 p-2.5 rounded"><p className="text-[10px] font-semibold text-slate-700 mb-0.5">📊 Càlcul:</p><p className="text-xs text-slate-800">{c.justificacio}</p></div>
                </div>
              ))}
            </div>
          )}

          {pestanya === 'curriculum' && (
            <div className="space-y-3">
              <div className="bg-blanxart-blue-50 border border-blanxart-blue-200 rounded-lg p-3.5">
                <h3 className="font-bold text-blanxart-blue-900 text-xs mb-1">📚 Relació amb el currículum oficial</h3>
                <p className="text-xs text-blanxart-blue-800">Alineat amb els CA del CFGS DAS (RD 768/2014, DOGC).</p>
              </div>
              <div className="border border-slate-200 rounded-lg p-3.5">
                <h4 className="font-bold text-slate-800 text-xs mb-2">Mòdul 1522 · Validació i explotació de dades</h4>
                <p className="text-[10px] text-slate-500 italic mb-2">RA4: Maneja l'estructura, utilitats, validacions i explotacions del CMBD</p>
                <div className="space-y-1.5 text-xs">{['CA4.1→C1','CA4.3→C2','CA4.4→C1','CA4.5→C5','CA4.6→C5','CA6.3→C3','CA6.4→C3','CA6.5→C4'].map(item => {
                  const [ca, c] = item.split('→');
                  return <div key={item} className="flex gap-2"><span className="font-mono font-bold text-blanxart-blue-700 w-14 text-[10px]">{ca}</span><span className="text-slate-600 text-[10px]">→ <strong>{c}</strong></span></div>;
                })}</div>
              </div>
              <div className="border border-slate-200 rounded-lg p-3.5">
                <h4 className="font-bold text-slate-800 text-xs mb-2">Mòdul 1519 · Sistemes d'informació i classificació sanitaris</h4>
                <p className="text-[10px] text-slate-500 italic mb-2">RA6: Duu a terme processos de codificació de diagnòstics amb la CIM</p>
                <div className="space-y-1.5 text-xs">{['CA6.1→C2','CA6.8→C2'].map(item => {
                  const [ca, c] = item.split('→');
                  return <div key={item} className="flex gap-2"><span className="font-mono font-bold text-blanxart-blue-700 w-14 text-[10px]">{ca}</span><span className="text-slate-600 text-[10px]">→ <strong>{c}</strong></span></div>;
                })}</div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 p-4 flex justify-end gap-3">
          <button onClick={onClose} className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs px-4 py-2 rounded transition-all">Tancar</button>
          <button onClick={onExportar} className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-2 rounded transition-all flex items-center gap-1.5"><Download size={14} /> Exportar informe LOMLOE</button>
        </div>
      </div>
    </div>
  );
};
