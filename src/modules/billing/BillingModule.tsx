import React, { useState } from 'react';
import { useAppStore } from '../../shared/store/useAppStore';
import { db, settingToText } from '../../shared/db/schema';
import type { PendingInvoice } from '../../shared/hooks/useCrossModuleFlows';
import {
  TARIFES_CATSALUT, REGIMS_ASSEGURANÇA, TARIFES_PER_REGIM,
  GARANTIES_ESPERA, FLUXOS_DERIVACIO, calcularFactura, calcularTempsEspera,
  FACTURES_SIMULADES, DERIVACIONS_SIMULADES,
  type FacturaResultat, type RègimAssegurança, type TipusDerivacio
} from './billingData';
import {
  DollarSign, Clock, Truck, Building2,
  Calculator, Shield, AlertCircle, CheckCircle, Info, ArrowRight, BarChart3, FileSpreadsheet
} from 'lucide-react';

// ─── COLOR BADGES ───

const ESTAT_BADGES: Record<string, { color: string; label: string }> = {
  pendent: { color: 'bg-amber-100 text-amber-800 border-amber-200', label: '⏳ Pendent' },
  enviada: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: '📤 Enviada' },
  cobrada: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200', label: '✅ Cobrada' },
  rebutjada: { color: 'bg-rose-100 text-rose-800 border-rose-200', label: '❌ Rebutjada' },
  reclamada: { color: 'bg-purple-100 text-purple-800 border-purple-200', label: '⚡ Reclamada' },
  en_avaluacio: { color: 'bg-amber-100 text-amber-800 border-amber-200', label: '🔍 En avaluació' },
  autoritzada: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200', label: '✅ Autoritzada' },
  completada: { color: 'bg-slate-200 text-slate-700 border-slate-300', label: '✔ Completada' },
};

// ═══════════════════════════════════════════════
// BILLING MODULE
// ═══════════════════════════════════════════════

export const BillingModule: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'catsalut' | 'mutualitats' | 'assegurances' | 'espera' | 'derivacions' | 'cmbd'>('catsalut');

  return (
    <div className="space-y-4">
      {/* Subnav */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-2 shadow-sm gap-1 flex-wrap">
        <button onClick={() => setActiveSubTab('catsalut')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeSubTab === 'catsalut' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>
          <DollarSign size={14} /> CatSalut
        </button>
        <button onClick={() => setActiveSubTab('mutualitats')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeSubTab === 'mutualitats' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>
          <Building2 size={14} /> Mutualitats
        </button>
        <button onClick={() => setActiveSubTab('assegurances')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeSubTab === 'assegurances' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>
          <Shield size={14} /> Assegurances
        </button>
        <button onClick={() => setActiveSubTab('espera')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeSubTab === 'espera' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>
          <Clock size={14} /> Llista d'Espera
        </button>
        <button onClick={() => setActiveSubTab('derivacions')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeSubTab === 'derivacions' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>
          <Truck size={14} /> Derivacions
        </button>
        <button onClick={() => setActiveSubTab('cmbd')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeSubTab === 'cmbd' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'}`}>
          <FileSpreadsheet size={14} /> CMBD
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-b-lg p-4 shadow-sm min-h-96">
        {activeSubTab === 'catsalut' && <CatSalutView />}
        {activeSubTab === 'mutualitats' && <MutualitatsView />}
        {activeSubTab === 'assegurances' && <AssegurancesView />}
        {activeSubTab === 'espera' && <EsperaView />}
        {activeSubTab === 'derivacions' && <DerivacionsView />}
        {activeSubTab === 'cmbd' && <CMBDView />}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════
// CATSALUT VIEW
// ═══════════════════════════════════════════════

const CatSalutView: React.FC = () => {
  const { triggerAuditLog, addScore } = useAppStore();
  const [grdSeleccionat, setGrdSeleccionat] = useState('064');
  const [regim, setRegim] = useState<RègimAssegurança>('CatSalut');
  const [estada, setEstada] = useState(7);
  const [reingres, setReingres] = useState(false);
  const [result, setResult] = useState<FacturaResultat | null>(null);
  const [showTarifes, setShowTarifes] = useState(false);

  const handleCalcular = () => {
    const r = calcularFactura(grdSeleccionat, regim, estada, reingres);
    setResult(r);
    triggerAuditLog('UPDATE', 'billing', grdSeleccionat, `Facturació CatSalut calculada: GRD ${grdSeleccionat}, règim ${regim}, ${estada}d. Total: ${r.importFinal}€`);
    addScore(15);
  };

  return (
    <div className="space-y-4">
      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
        <DollarSign size={16} className="text-blanxart-blue-600" />
        Facturació Hospitalària CatSalut (GRD + Estada)
      </h4>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">GRD</label>
          <select value={grdSeleccionat} onChange={e => setGrdSeleccionat(e.target.value)}
            className="w-full text-xs p-2 border border-slate-300 rounded font-mono">
            {TARIFES_CATSALUT.map(t => (
              <option key={t.codiGRD} value={t.codiGRD}>GRD {t.codiGRD} — {t.descripcio}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Règim</label>
          <select value={regim} onChange={e => setRegim(e.target.value as RègimAssegurança)}
            className="w-full text-xs p-2 border border-slate-300 rounded">
            {REGIMS_ASSEGURANÇA.map(r => (
              <option key={r.codi} value={r.codi}>{r.nom.split(' ')[0]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Estada (dies)</label>
          <input type="number" value={estada} onChange={e => setEstada(parseInt(e.target.value) || 1)}
            className="w-full text-xs p-2 border border-slate-300 rounded" min={1} max={365} />
        </div>
        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={reingres} onChange={e => setReingres(e.target.checked)}
              className="rounded border-slate-300" />
            <span className="text-[10px] font-bold text-slate-500">Reingrés &lt;30 dies</span>
          </label>
        </div>
      </div>

      <button onClick={handleCalcular} className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-2 rounded transition-all">
        <Calculator size={14} className="inline mr-1" /> Calcular Factura
      </button>

      {/* Result */}
      {result && (
        <div className="bg-gradient-to-r from-slate-50 to-emerald-50 border border-slate-200 rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-4 shadow-inner animate-fade-in">
          <div className="text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase">Tarifa Base</span>
            <span className="text-lg font-mono font-extrabold text-slate-800 block">{result.tarifaBase.toLocaleString()}€</span>
            <span className="text-[9px] text-slate-500">Factor: ×{result.factorRègim}</span>
          </div>
          <div className="text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase">Cost Estada</span>
            <span className="text-sm font-mono font-bold text-blue-700 block">{result.estada}d ({result.estadaMitjana}d mitjana)</span>
            <span className="text-[9px] text-slate-500">{result.diesExtres > 0 ? `+${result.diesExtres}d extra` : 'Dins de la mitjana'}</span>
          </div>
          <div className="text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase">Extres / Penalitzacions</span>
            <span className="text-sm font-mono font-bold block">
              {result.costExtra > 0 ? <span className="text-amber-600">+{result.costExtra}€</span> : ''}
              {result.penalitzacio > 0 ? <span className="text-rose-600"> -{result.penalitzacio}€</span> : ''}
              {result.descompte > 0 ? <span className="text-blue-600"> -{result.descompte}€</span> : ''}
              {result.costExtra === 0 && result.penalitzacio === 0 && result.descompte === 0 ? '—' : ''}
            </span>
          </div>
          <div className="text-center">
            <span className="text-[9px] font-bold text-slate-400 uppercase">Import Final</span>
            <span className="text-xl font-mono font-extrabold text-emerald-600 block">{result.importFinal.toLocaleString()}€</span>
            <span className="text-[9px] text-slate-500">{result.copagamentPacient > 0 ? `Copagament: ${result.copagamentPacient}€` : 'Copagament 0€'}</span>
          </div>
        </div>
      )}

      {/* Factures table */}
      <div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Factures recents — Hospital Blanxart</span>
          <button onClick={() => setShowTarifes(!showTarifes)} className="text-[10px] text-blanxart-blue-600 font-bold hover:underline">
            {showTarifes ? 'Amagar tarifes' : 'Veure taula de tarifes GRD'}
          </button>
        </div>
        <div className="border border-slate-200 rounded-lg overflow-hidden mt-2 max-h-60 overflow-y-auto">
          <table className="min-w-full text-[10px] font-mono">
            <thead className="bg-slate-100 font-bold text-slate-600 sticky top-0">
              <tr>
                <th className="px-2 py-1 text-left">ID</th>
                <th className="px-2 py-1 text-left">Pacient</th>
                <th className="px-2 py-1 text-left">GRD</th>
                <th className="px-2 py-1 text-left">Règim</th>
                <th className="px-2 py-1 text-right">Import</th>
                <th className="px-2 py-1 text-center">Estat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {FACTURES_SIMULADES.map(f => (
                <tr key={f.id} className="hover:bg-slate-50">
                  <td className="px-2 py-1 font-bold text-blanxart-blue-600">{f.id}</td>
                  <td className="px-2 py-1 text-slate-700">{f.nom}</td>
                  <td className="px-2 py-1">{f.grd}</td>
                  <td className="px-2 py-1">{f.règim}</td>
                  <td className="px-2 py-1 text-right font-bold">{f.importTotal.toLocaleString()}€</td>
                  <td className="px-2 py-1 text-center">
                    <span className={`text-[9px] px-1 py-0.5 rounded font-bold border ${ESTAT_BADGES[f.estat]?.color || ''}`}>
                      {ESTAT_BADGES[f.estat]?.label || f.estat}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tarifes table */}
      {showTarifes && (
        <div className="border border-slate-200 rounded-lg overflow-hidden max-h-72 overflow-y-auto">
          <table className="min-w-full text-[9px] font-mono">
            <thead className="bg-slate-100 font-bold text-slate-600 sticky top-0">
              <tr>
                <th className="px-2 py-1 text-left">GRD</th>
                <th className="px-2 py-1 text-left">Descripció</th>
                <th className="px-2 py-1 text-right">Tarifa Base</th>
                <th className="px-2 py-1 text-right">Tarifa/Dia</th>
                <th className="px-2 py-1 text-right">Estada Mitj.</th>
                <th className="px-2 py-1 text-right">Llindar Outlier</th>
                <th className="px-2 py-1 text-right">Factor Outlier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {TARIFES_CATSALUT.map(t => (
                <tr key={t.codiGRD} className="hover:bg-slate-50">
                  <td className="px-2 py-1 font-bold text-blanxart-blue-600">{t.codiGRD}</td>
                  <td className="px-2 py-1 text-slate-700">{t.descripcio}</td>
                  <td className="px-2 py-1 text-right">{t.tarifaBase.toLocaleString()}€</td>
                  <td className="px-2 py-1 text-right">{t.tarifaDiaria}€</td>
                  <td className="px-2 py-1 text-right">{t.estadaMitjana}d</td>
                  <td className="px-2 py-1 text-right">{t.llindarOutlier}d</td>
                  <td className="px-2 py-1 text-right">×{t.factorOutlier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════
// MUTUALITATS VIEW
// ═══════════════════════════════════════════════

const MutualitatsView: React.FC = () => {
  const [selectedRègim, setSelectedRègim] = useState('MUFACE');

  const règim = REGIMS_ASSEGURANÇA.find(r => r.codi === selectedRègim);
  const tarifaRègim = TARIFES_PER_REGIM.find(t => t.règim === selectedRègim);

  return (
    <div className="space-y-4">
      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
        <Building2 size={16} className="text-blanxart-blue-600" />
        Règims Especials d'Assegurança Sanitària
      </h4>

      {/* Selector de règim */}
      <div className="flex flex-wrap gap-1.5">
        {REGIMS_ASSEGURANÇA.filter(r => r.codi !== 'CatSalut' && r.codi !== 'Privada' && r.codi !== 'Altres').map(r => (
          <button key={r.codi} onClick={() => setSelectedRègim(r.codi)}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all border ${
              selectedRègim === r.codi ? 'bg-blanxart-blue-600 text-white border-blanxart-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}>
            {r.codi}
          </button>
        ))}
      </div>

      {/* Detall del règim */}
      {règim && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 shadow-inner">
          <div className="flex items-center gap-2">
            <Building2 size={18} className="text-blanxart-blue-600" />
            <h5 className="font-bold text-slate-800">{règim.nom}</h5>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{règim.descripcio}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-white border rounded p-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Cobertura</span>
              <span className="text-xs font-bold text-slate-700 block">{règim.cobertura}</span>
            </div>
            <div className="bg-white border rounded p-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Copagament</span>
              <span className="text-xs font-bold text-emerald-700 block">{règim.copagament}%</span>
            </div>
            <div className="bg-white border rounded p-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Facturació Directa</span>
              <span className="text-xs font-bold block">{règim.facturacioDirecta ? <span className="text-emerald-600">✅ Sí</span> : <span className="text-amber-600">❌ No</span>}</span>
            </div>
            <div className="bg-white border rounded p-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Preautorització</span>
              <span className="text-xs font-bold block">{règim.requerimentPreautoritzacio ? <span className="text-amber-600">⚠ Requerida</span> : <span className="text-emerald-600">❌ No</span>}</span>
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded p-2">
            <span className="text-[9px] font-bold text-blue-600 uppercase flex items-center gap-1">
              <Info size={11} /> Factor Multiplicador: ×{tarifaRègim?.factorMultiplicador.toFixed(2) || '1.00'} sobre tarifa CatSalut
            </span>
            <span className="text-[10px] text-blue-800 font-medium">{règim.codi}: temps màxim de pagament {règim.tempsMaximPagament} dies</span>
          </div>
        </div>
      )}

      {/* Comparativa de règims */}
      <div className="border border-slate-200 rounded-lg overflow-hidden">
        <span className="text-[10px] font-bold text-slate-400 uppercase block p-2 border-b">Comparativa de Règims</span>
        <table className="min-w-full text-[10px] font-mono">
          <thead className="bg-slate-100 font-bold text-slate-600">
            <tr>
              <th className="px-2 py-1 text-left">Règim</th>
              <th className="px-2 py-1 text-left">Factor</th>
              <th className="px-2 py-1 text-left">Copagament</th>
              <th className="px-2 py-1 text-left">Fact. Directa</th>
              <th className="px-2 py-1 text-left">Preautorització</th>
              <th className="px-2 py-1 text-left">Descompte Estada</th>
              <th className="px-2 py-1 text-left">Penal. Reingrés</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {TARIFES_PER_REGIM.map(t => {
              const règim = REGIMS_ASSEGURANÇA.find(r => r.codi === t.règim);
              return (
                <tr key={t.règim} className={`hover:bg-slate-50 ${selectedRègim === t.règim ? 'bg-blanxart-blue-50' : ''}`}>
                  <td className="px-2 py-1 font-bold">{règim?.codi || t.règim}</td>
                  <td className="px-2 py-1">×{t.factorMultiplicador.toFixed(2)}</td>
                  <td className="px-2 py-1">{règim?.copagament || 0}%</td>
                  <td className="px-2 py-1">{règim?.facturacioDirecta ? '✅' : '❌'}</td>
                  <td className="px-2 py-1">{règim?.requerimentPreautoritzacio ? '⚠ Sí' : 'No'}</td>
                  <td className="px-2 py-1">-{t.descompteEstada}%</td>
                  <td className="px-2 py-1">-{t.penalitzacioReingres}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════
// ASSEGURANCES VIEW
// ═══════════════════════════════════════════════

const AssegurancesView: React.FC = () => {
  const { addScore } = useAppStore();
  const [codiPolissa, setCodiPolissa] = useState('AD-2026-00042');
  const [tipusCobertura, setTipusCobertura] = useState('completa');
  const [copagament, setCopagament] = useState(20);
  const [franquicia, setFranquicia] = useState(150);
  const [costProcediment, setCostProcediment] = useState(5000);
  const [resultatAsseg, setResultatAsseg] = useState<{ cobriment: number; cobertura: string; pagamentPacient: number; desglossament: { concepte: string; import: number }[] } | null>(null);

  const assegurancesPrivades = [
    { codi: 'AD', nom: 'Adeslas', productes: ['Salut Total', 'Salut Essencial', 'Dental'] },
    { codi: 'SN', nom: 'Sanitas', productes: ['Sanitas Pro', 'Sanitas Bàsica', 'Reemborsament'] },
    { codi: 'DK', nom: 'DKV', productes: ['DKV Completa', 'DKV Jove', 'DKV Sènior'] },
    { codi: 'AX', nom: 'AXA', productes: ['AXA Salut', 'AXA Estalvi', 'Reemborsament'] },
    { codi: 'MG', nom: 'Mapfre', productes: ['Mapfre Salut', 'Mapfre Família'] },
  ];

  const calcularAsseguranca = () => {
    let cobriment: number;
    let cobertura: string;
    const desglossament: { concepte: string; import: number }[] = [];

    if (tipusCobertura === 'completa') {
      cobriment = costProcediment * (1 - copagament / 100) - franquicia;
      cobertura = `${100 - copagament}% (copag. ${copagament}%) - franquícia ${franquicia}€`;
      desglossament.push({ concepte: 'Cost del procediment', import: costProcediment });
      desglossament.push({ concepte: `Copagament pacient (${copagament}%)`, import: -Math.round(costProcediment * copagament / 100) });
      desglossament.push({ concepte: 'Franquícia', import: -franquicia });
    } else {
      cobriment = costProcediment * 0.6;
      cobertura = '60% reemborsament (sense franquícia)';
      desglossament.push({ concepte: 'Cost del procediment', import: costProcediment });
      desglossament.push({ concepte: 'Reemborsament 60%', import: -Math.round(costProcediment * 0.4) });
    }

    const pagamentPacient = costProcediment - Math.max(0, cobriment);
    setResultatAsseg({ cobriment: Math.max(0, cobriment), cobertura, pagamentPacient, desglossament });
    addScore(10);
  };

  return (
    <div className="space-y-4">
      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
        <Shield size={16} className="text-blanxart-blue-600" />
        Validació d'Assegurances Mèdiques Privades
      </h4>

      {/* Companyies disponibles */}
      <div className="flex flex-wrap gap-1.5">
        {assegurancesPrivades.map(a => (
          <div key={a.codi} className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-[10px]">
            <span className="font-bold text-slate-700">{a.nom}</span>
            <span className="text-slate-400 ml-1">({a.productes.slice(0, 2).join(', ')})</span>
          </div>
        ))}
      </div>

      {/* Calculadora */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Pòlissa</label>
          <select value={codiPolissa} onChange={e => setCodiPolissa(e.target.value)}
            className="w-full text-xs p-2 border border-slate-300 rounded">
            <option value="AD-2026-00042">Adeslas — Salut Total</option>
            <option value="AD-2026-00123">Adeslas — Salut Essencial</option>
            <option value="SN-2026-00089">Sanitas — Sanitas Pro</option>
            <option value="SN-2026-00065">Sanitas — Reemborsament</option>
            <option value="DK-2026-00012">DKV — DKV Completa</option>
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Tipus Cobertura</label>
          <select value={tipusCobertura} onChange={e => setTipusCobertura(e.target.value)}
            className="w-full text-xs p-2 border border-slate-300 rounded">
            <option value="completa">Completa (copagament + franquícia)</option>
            <option value="reemborsament">Reemborsament (60%)</option>
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Cost Procediment (€)</label>
          <input type="number" value={costProcediment} onChange={e => setCostProcediment(parseInt(e.target.value) || 0)}
            className="w-full text-xs p-2 border border-slate-300 rounded" />
        </div>
        <div className="flex items-end gap-1">
          <div className="flex-1">
            <label className="text-[10px] font-bold text-slate-500 block mb-1">Copagament</label>
            <input type="number" value={copagament} onChange={e => setCopagament(parseInt(e.target.value) || 0)}
              className="w-full text-xs p-2 border border-slate-300 rounded" min={0} max={100} />
          </div>
          <div className="flex-1">
            <label className="text-[10px] font-bold text-slate-500 block mb-1">Franquícia</label>
            <input type="number" value={franquicia} onChange={e => setFranquicia(parseInt(e.target.value) || 0)}
              className="w-full text-xs p-2 border border-slate-300 rounded" min={0} />
          </div>
        </div>
      </div>

      <button onClick={calcularAsseguranca} className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-2 rounded transition-all">
        <Calculator size={14} className="inline mr-1" /> Calcular Cobertura
      </button>

      {resultatAsseg && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 shadow-inner animate-fade-in">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Resultat de la Validació</span>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="bg-white border rounded p-3 text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Cobertura</span>
              <span className="text-lg font-mono font-extrabold text-emerald-600 block">{resultatAsseg.cobertura}</span>
            </div>
            <div className="bg-white border rounded p-3 text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Pagament Assegurança</span>
              <span className="text-lg font-mono font-extrabold text-slate-800 block">{Math.round(resultatAsseg.cobriment).toLocaleString()}€</span>
            </div>
            <div className="bg-white border rounded p-3 text-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Pagament Pacient</span>
              <span className="text-lg font-mono font-extrabold text-amber-600 block">{resultatAsseg.pagamentPacient.toLocaleString()}€</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════
// ESPERA VIEW
// ═══════════════════════════════════════════════

const EsperaView: React.FC = () => {
  const { addScore } = useAppStore();
  const [selectedGarantia, setSelectedGarantia] = useState(GARANTIES_ESPERA[0]);
  const [dataDerivacio, setDataDerivacio] = useState('2026-05-01');
  const [resultEspera, setResultEspera] = useState<{ diesEspera: number; diesRestants: number; dinsGarantia: boolean; percentatge: number } | null>(null);

  const handleCalcularEspera = () => {
    const r = calcularTempsEspera(dataDerivacio, selectedGarantia.codi);
    setResultEspera(r);
    addScore(10);
  };

  return (
    <div className="space-y-4">
      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
        <Clock size={16} className="text-blanxart-blue-600" />
        Garanties de Llista d'Espera Quirúrgica
      </h4>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Patologia / Procediment</label>
          <select value={selectedGarantia.codi} onChange={e => {
            const g = GARANTIES_ESPERA.find(x => x.codi === e.target.value);
            if (g) setSelectedGarantia(g);
          }}
            className="w-full text-xs p-2 border border-slate-300 rounded">
            {GARANTIES_ESPERA.map(g => (
              <option key={g.codi} value={g.codi}>{g.patologia} (límit: {g.tempsMaxim} dies)</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] font-bold text-slate-500 block mb-1">Data de derivació</label>
          <input type="date" value={dataDerivacio} onChange={e => setDataDerivacio(e.target.value)}
            className="w-full text-xs p-2 border border-slate-300 rounded" />
        </div>
      </div>

      <button onClick={handleCalcularEspera} className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-2 rounded transition-all">
        <Clock size={14} className="inline mr-1" /> Calcular Temps d'Espera
      </button>

      {/* Detall garantia */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
        <span className="text-[9px] font-bold text-slate-400 uppercase">Garantia seleccionada</span>
        <h5 className="font-bold text-slate-800 text-sm mt-0.5">{selectedGarantia.patologia}</h5>
        <p className="text-xs text-slate-600 mt-1">{selectedGarantia.descripcio}</p>
        <div className="flex flex-wrap gap-3 mt-2">
          <span className="text-[10px] text-slate-500"><strong>Límit màxim:</strong> {selectedGarantia.tempsMaxim} dies</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${selectedGarantia.prioritat === 'urgent' ? 'bg-rose-100 text-rose-700' : selectedGarantia.prioritat === 'preferent' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
            {selectedGarantia.prioritat.toUpperCase()}
          </span>
          <span className="text-[10px] text-slate-500"><strong>Decret:</strong> {selectedGarantia.decret}</span>
        </div>
      </div>

      {/* Result */}
      {resultEspera && (
        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              Temps d'espera: <span className="font-mono text-lg">{resultEspera.diesEspera}</span> dies
            </span>
            {resultEspera.dinsGarantia ? (
              <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                <CheckCircle size={14} /> Dins de la garantia
              </span>
            ) : (
              <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                <AlertCircle size={14} /> Fuera de garantia!
              </span>
            )}
          </div>

          <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden border">
            <div className={`h-full transition-all duration-500 rounded-full ${resultEspera.dinsGarantia ? 'bg-emerald-500' : 'bg-rose-500'}`}
              style={{ width: `${resultEspera.percentatge}%` }} />
          </div>

          <div className="flex justify-between text-[11px]">
            <span className="font-semibold text-slate-600">Dies transcorreguts: {resultEspera.diesEspera}</span>
            <span className="font-semibold text-slate-600">Dies restants: {resultEspera.diesRestants}</span>
            <span className="font-semibold text-slate-600">Límit: {selectedGarantia.tempsMaxim} dies</span>
          </div>
        </div>
      )}

      {/* Taula de garanties */}
      <div className="border border-slate-200 rounded-lg overflow-hidden max-h-60 overflow-y-auto">
        <span className="text-[10px] font-bold text-slate-400 uppercase block p-2 border-b bg-slate-50">Totes les Garanties</span>
        <table className="min-w-full text-[10px] font-mono">
          <thead className="bg-slate-100 font-bold text-slate-600 sticky top-0">
            <tr>
              <th className="px-2 py-1 text-left">Codi</th>
              <th className="px-2 py-1 text-left">Patologia</th>
              <th className="px-2 py-1 text-right">Límit (dies)</th>
              <th className="px-2 py-1 text-center">Prioritat</th>
              <th className="px-2 py-1 text-left">Decret</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {GARANTIES_ESPERA.map(g => (
              <tr key={g.codi} className={`hover:bg-slate-50 cursor-pointer ${selectedGarantia.codi === g.codi ? 'bg-blanxart-blue-50' : ''}`}
                onClick={() => setSelectedGarantia(g)}>
                <td className="px-2 py-1 font-bold text-blanxart-blue-600">{g.codi}</td>
                <td className="px-2 py-1 text-slate-700">{g.patologia}</td>
                <td className="px-2 py-1 text-right font-bold">{g.tempsMaxim} d</td>
                <td className="px-2 py-1 text-center">
                  <span className={`text-[9px] px-1 py-0.5 rounded font-bold ${g.prioritat === 'urgent' ? 'bg-rose-100 text-rose-700' : g.prioritat === 'preferent' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                    {g.prioritat}
                  </span>
                </td>
                <td className="px-2 py-1 text-slate-500">{g.decret.split('(')[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════
// DERIVACIONS VIEW
// ═══════════════════════════════════════════════

const DerivacionsView: React.FC = () => {
  const { addScore } = useAppStore();
  const [selectedTipus, setSelectedTipus] = useState<TipusDerivacio>('PROA');
  const [selectedDerivacio, setSelectedDerivacio] = useState(DERIVACIONS_SIMULADES[0]);
  const [currentStep, setCurrentStep] = useState(0);
  const [showWorkflow, setShowWorkflow] = useState(false);

  const flux = FLUXOS_DERIVACIO[selectedTipus];

  const handleStartWorkflow = () => {
    setCurrentStep(0);
    setShowWorkflow(true);
    addScore(15);
  };

  return (
    <div className="space-y-4">
      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2">
        <Truck size={16} className="text-blanxart-blue-600" />
        Gestió de Derivacions i Trasllats (PROA / CSMA / SEM)
      </h4>

      {/* Selector de flux */}
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(FLUXOS_DERIVACIO) as TipusDerivacio[]).map(t => (
          <button key={t} onClick={() => { setSelectedTipus(t); setShowWorkflow(false); setCurrentStep(0); }}
            className={`px-3 py-1.5 rounded text-xs font-bold transition-all border ${
              selectedTipus === t ? 'bg-blanxart-blue-600 text-white border-blanxart-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}>
            {FLUXOS_DERIVACIO[t].nom}
          </button>
        ))}
      </div>

      {/* Descripció del flux */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
        <h5 className="font-bold text-slate-800 text-sm">{flux.nom}</h5>
        <p className="text-xs text-slate-600 mt-1">{flux.descripcio}</p>
      </div>

      {/* Casos de derivació simulants */}
      {!showWorkflow && (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <span className="text-[10px] font-bold text-slate-400 uppercase block p-2 border-b bg-slate-50">Derivacions actives</span>
          <div className="divide-y divide-slate-100">
            {DERIVACIONS_SIMULADES.filter(d => d.tipus === selectedTipus).map(d => (
              <div key={d.id}
                className={`p-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors ${selectedDerivacio.id === d.id ? 'bg-blanxart-blue-50' : ''}`}
                onClick={() => setSelectedDerivacio(d)}>
                <div>
                  <span className="text-xs font-bold text-slate-800">{d.nom}</span>
                  <span className="text-[10px] text-slate-500 ml-2">({d.nhc})</span>
                  <span className="text-[10px] text-slate-500 block">{d.origen} → {d.desti}</span>
                </div>
                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${ESTAT_BADGES[d.estat]?.color || ''}`}>
                  {ESTAT_BADGES[d.estat]?.label || d.estat}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Workflow interactiu */}
      {!showWorkflow && (
        <button onClick={handleStartWorkflow} className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs px-4 py-2 rounded transition-all">
          <ArrowRight size={14} className="inline mr-1" /> Iniciar simulació de flux ({flux.nom})
        </button>
      )}

      {showWorkflow && (
        <div className="space-y-3 animate-fade-in">
          {/* Progress bar */}
          <div className="flex gap-1">
            {flux.passos.map((pas, idx) => (
              <div key={pas.id}
                onClick={() => setCurrentStep(idx)}
                className={`flex-1 h-2 rounded-full cursor-pointer transition-all ${
                  idx <= currentStep ? 'bg-blanxart-blue-500' : 'bg-slate-200'
                }`} />
            ))}
          </div>

          <div className="flex justify-between text-[9px] text-slate-500 font-bold">
            {flux.passos.map((pas, idx) => (
              <span key={pas.id} className={`${idx === currentStep ? 'text-blanxart-blue-600' : ''}`}>
                Pas {pas.id}
              </span>
            ))}
          </div>

          {/* Current step */}
          {currentStep < flux.passos.length && (
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold text-blanxart-blue-600 uppercase">
                  Pas {flux.passos[currentStep].id} de {flux.passos.length}
                </span>
                <span className="text-[9px] text-slate-500">{flux.passos[currentStep].tempsEstimat}</span>
              </div>
              <h5 className="font-bold text-slate-800 text-sm">{flux.passos[currentStep].nom}</h5>
              <p className="text-xs text-slate-600 leading-relaxed">{flux.passos[currentStep].descripcio}</p>
              <div className="bg-slate-50 border border-slate-200 rounded p-2 flex flex-wrap gap-3">
                <span className="text-[10px]"><strong>Responsable:</strong> {flux.passos[currentStep].responsable}</span>
                <span className="text-[10px]"><strong>Documentació:</strong> {flux.passos[currentStep].documentRequired}</span>
              </div>

              {/* Navigation */}
              <div className="flex justify-between pt-2">
                <button onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                  className="bg-slate-200 hover:bg-slate-300 disabled:opacity-30 text-slate-700 text-xs font-bold px-3 py-1.5 rounded transition-all">
                  ← Anterior
                </button>
                {currentStep < flux.passos.length - 1 ? (
                  <button onClick={() => setCurrentStep(currentStep + 1)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded transition-all">
                    Següent →
                  </button>
                ) : (
                  <button onClick={() => { setShowWorkflow(false); setCurrentStep(0); }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded transition-all flex items-center gap-1">
                    <CheckCircle size={14} /> Completar flux
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── CMBD VIEW (Factures importades des de CMBD) ───

const CMBDView: React.FC = () => {
  const [pendingInvoices, setPendingInvoices] = useState<PendingInvoice[]>([]);
  const { triggerAuditLog, addScore } = useAppStore();

  // Load pending invoices from settings on mount
  React.useEffect(() => {
    const load = async () => {
      const data = await db.settings.get('pendingInvoices');
      if (data?.value) {
        try {
          const parsed: unknown = JSON.parse(settingToText(data.value));
          setPendingInvoices(Array.isArray(parsed) ? (parsed as PendingInvoice[]) : []);
        } catch {
          setPendingInvoices([]);
        }
      }
    };
    load();
  }, []);

  const handleProcess = async (inv: PendingInvoice) => {
    // Mark invoice as processed: remove from pending list
    const updated = pendingInvoices.filter(i => i.id !== inv.id);
    setPendingInvoices(updated);
    await db.settings.put({ key: 'pendingInvoices', value: JSON.stringify(updated) });
    await triggerAuditLog('UPDATE', 'billing', inv.id, `Factura ${inv.id} processada i enviada a CatSalut`);
    await addScore(30);
  };

  const totalPending = pendingInvoices.reduce((sum, i) => sum + (i.importTotal || 0), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b pb-2">
        <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <FileSpreadsheet size={16} className="text-blanxart-blue-600" />
          Factures pendents importades des de CMBD
        </h4>
        <div className="text-xs font-mono font-bold text-slate-500">
          {pendingInvoices.length} factures · {totalPending.toLocaleString()}€ pendents
        </div>
      </div>

      {pendingInvoices.length === 0 ? (
        <div className="text-center py-16 text-slate-400 text-xs font-semibold">
          <BarChart3 size={32} className="mx-auto text-slate-300 mb-2" />
          No hi ha factures pendents de processar.
          <div className="text-[10px] text-slate-400 mt-1 font-medium">
            Ves al mòdul CMBD, selecciona un registre i prem "Enviar a Facturació".
          </div>
        </div>
      ) : (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="min-w-full text-[10px] font-mono">
            <thead className="bg-slate-50 font-bold text-slate-500">
              <tr>
                <th className="px-3 py-1 text-left">ID Factura</th>
                <th className="px-3 py-1 text-left">Pacient</th>
                <th className="px-3 py-1 text-left">GRD</th>
                <th className="px-3 py-1 text-left">Pes GRD</th>
                <th className="px-3 py-1 text-right">Import</th>
                <th className="px-3 py-1 text-left">Règim</th>
                <th className="px-3 py-1 text-left">Acció</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingInvoices.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="px-3 py-1 font-bold text-blanxart-blue-600">{inv.id.slice(0, 18)}</td>
                  <td className="px-3 py-1 text-slate-700">{inv.pacient}</td>
                  <td className="px-3 py-1">{inv.grd}</td>
                  <td className="px-3 py-1">{inv.pesGRD}</td>
                  <td className="px-3 py-1 text-right font-bold">{inv.importTotal?.toLocaleString()}€</td>
                  <td className="px-3 py-1">
                    <span className="text-[9px] px-1 py-0.5 rounded font-bold border bg-amber-100 text-amber-700 border-amber-200">
                      {inv.regim}
                    </span>
                  </td>
                  <td className="px-3 py-1">
                    <button onClick={() => handleProcess(inv)}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[9px] px-2 py-0.5 rounded transition-all"
                    >
                      Processar factura
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[10px] text-slate-500 font-semibold shadow-inner">
        <strong>Flux:</strong> Codificació → CMBD → Facturació (aquest panell). Cada factura prové d'un registre CMBD enviat des del mòdul de CMBD. Un cop processada, es tramita a CatSalut.
      </div>
    </div>
  );
};

export default BillingModule;