import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Sparkles, User, ShieldAlert } from 'lucide-react';
import { validateDniNie } from '../../lib/idValidators';
import { sanitizeStudentId } from '../../lib/exportSchema';

export const StudentNamePrompt: React.FC = () => {
  const { setStudentName } = useAppStore();
  const [nameInput, setNameInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setErrorMsg('Cal un codi o àlies d\'alumne (p. ex. DAS01).');
      return;
    }
    if (validateDniNie(trimmed) || /^\d{8}$/.test(trimmed.replace(/[\s.-]/g, ''))) {
      setErrorMsg('No escriguis un DNI/NIE: fes servir un codi o àlies (p. ex. DAS01).');
      return;
    }
    if (/\s/.test(trimmed)) {
      setErrorMsg('Fes servir un codi sense espais (p. ex. DAS01).');
      return;
    }
    if (!/^[A-Za-z0-9._-]{3,24}$/.test(trimmed)) {
      setErrorMsg('Només lletres, números, punt, guió o guió baix (3-24 caràcters).');
      return;
    }
    setStudentName(sanitizeStudentId(trimmed));
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 text-white font-sans selection:bg-blanxart-blue-500 selection:text-white">
      <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8 max-w-md w-full text-center space-y-6 animate-fade-in">
        {/* Logo SVG Shield */}
        <div className="w-20 h-20 bg-blanxart-blue-600 rounded-2xl flex items-center justify-center mx-auto border-2 border-blanxart-blue-400 shadow-lg animate-bounce">
          <svg viewBox="0 0 100 100" className="w-12 h-12 fill-white stroke-white">
            <path d="M50 10 L85 25 L85 60 C85 80 50 95 50 95 C50 95 15 80 15 60 L15 25 Z" fill="none" strokeWidth="6" />
            <path d="M50 25 L50 75 M25 50 L75 50" strokeWidth="10" strokeLinecap="round" />
          </svg>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight">Hospital Comarcal Blanxart</h1>
          <p className="text-blanxart-blue-300 font-bold text-sm uppercase tracking-wider">SIS-DAS Simulator · Accés Estudiant</p>
        </div>

        <p className="text-slate-400 text-xs leading-relaxed max-w-sm mx-auto font-medium">
          Benvingut/da al Sistema d'Informació Sanitari de simulació per al{' '}
          <strong className="text-slate-300">CFGS de Documentació i Administració Sanitàries</strong>. Per personalitzar
          el teu aprenentatge, avaluar les missions i generar el Portfolio DAS, indica un codi o àlies d'alumne.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="text-left">
            <label htmlFor="student-alias" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Codi o àlies d'alumne (no escriguis nom i cognoms ni DNI)
            </label>
            <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <User size={16} className="text-slate-400" />
            </span>
            <input
              id="student-alias"
              type="text"
              autoComplete="off"
              spellCheck={false}
              maxLength={24}
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="DAS01, DAS02…"
              aria-describedby="student-alias-rgpd"
              className="w-full text-sm pl-10 pr-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blanxart-blue-500 focus:border-transparent transition-all font-semibold font-mono uppercase"
              autoFocus
            />
            </div>
            <p id="student-alias-rgpd" className="mt-2 text-[10px] leading-relaxed text-amber-200/90 bg-amber-900/20 border border-amber-700/40 rounded p-2">
              Avís RGPD: fes servir només un codi (DAS01, DAS02…). No hi escriguis el teu nom, cognoms, DNI/NIE ni cap
              altra dada personal: aquest codi acompanya els fitxers d'exportació que comparteixes amb el docent.
            </p>
          </div>

          {errorMsg && (
            <div className="bg-red-900/30 border border-red-500/50 text-red-200 text-xs py-2 px-3 rounded-lg flex items-center gap-1.5 justify-center">
              <ShieldAlert size={14} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-extrabold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all tracking-wider text-sm flex items-center justify-center gap-2"
          >
            <Sparkles size={16} />
            Començar / Accedir al simulador
          </button>
        </form>

        <div className="bg-slate-800/50 border border-slate-700 text-[10px] text-slate-500 rounded p-2.5 uppercase font-bold text-center">
          🔐 Les dades de navegació i d'aprenentatge resideixen exclusivament al teu navegador (IndexedDB) de conformitat amb la RGPD.
        </div>
      </div>
    </div>
  );
};
export default StudentNamePrompt;
