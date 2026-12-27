// ═══ BOTÓ «PÀNIC RGPD» — ESBORRAT EN 2 PASSOS ═══
// Substitueix el window.confirm per un diàleg accessible (role="dialog",
// aria-modal, Escape) amb confirmació en dos passos: primer es mostra què
// s'esborrarà i després cal escriure ESBORRAR per habilitar l'acció.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, ShieldAlert, Trash2, X } from 'lucide-react';
import { executePanicRgpd } from '../../lib/panicRgpd';

const PARAULA_CONFIRMACIO = 'ESBORRAR';

interface PanicRgpdButtonProps {
  /** Text del botó disparador. */
  label?: string;
  /** Classes del botó disparador (per encaixar-lo a la barra lateral). */
  className?: string;
}

export const PanicRgpdButton: React.FC<PanicRgpdButtonProps> = ({
  label = 'Pànic RGPD (esborra dades)',
  className = '',
}) => {
  const [obert, setObert] = useState(false);
  const [pas, setPas] = useState<1 | 2>(1);
  const [text, setText] = useState('');
  const [treballant, setTreballant] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const tancar = useCallback(() => {
    if (treballant) return;
    setObert(false);
    setPas(1);
    setText('');
    setError('');
  }, [treballant]);

  useEffect(() => {
    if (!obert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tancar();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [obert, tancar]);

  useEffect(() => {
    if (obert && pas === 2) inputRef.current?.focus();
  }, [obert, pas]);

  const confirmacioValida = text.trim() === PARAULA_CONFIRMACIO;

  const executar = async () => {
    if (!confirmacioValida) return;
    setTreballant(true);
    setError('');
    try {
      const resultat = await executePanicRgpd();
      if (resultat.errors.length > 0) {
        // No bloquegem la recàrrega: les dades s'han intentat esborrar totes.
        console.warn('Pànic RGPD amb avisos:', resultat.errors);
      }
      setTreballant(false);
      window.location.replace('/');
    } catch (e) {
      setTreballant(false);
      setError('No s\'ha pogut completar l\'esborrat: ' + (e as Error).message);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setObert(true)} className={className}>
        <RotateCcw size={12} className="inline mr-1" />
        {label}
      </button>

      {obert && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) tancar();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="panic-title"
            aria-describedby="panic-desc"
            className="bg-white rounded-xl shadow-2xl max-w-md w-full text-slate-800 overflow-hidden"
          >
            <div className="flex items-start justify-between gap-3 p-4 border-b border-slate-200 bg-red-50">
              <div className="flex items-center gap-2">
                <ShieldAlert size={18} className="text-red-600 shrink-0" />
                <h3 id="panic-title" className="font-extrabold text-sm text-red-800">
                  Esborrar totes les dades locals
                </h3>
              </div>
              <button
                type="button"
                onClick={tancar}
                aria-label="Tancar el diàleg"
                className="text-slate-500 hover:text-slate-800 rounded p-1"
              >
                <X size={16} />
              </button>
            </div>

            {pas === 1 && (
              <div className="p-4 space-y-3 text-xs">
                <p id="panic-desc" className="font-semibold text-slate-700">
                  S&apos;esborrarà de manera irreversible:
                </p>
                <ul className="space-y-1.5 text-slate-600 font-medium list-disc pl-5">
                  <li>La base de dades local (IndexedDB): pacients, episodis, missions i progrés.</li>
                  <li>El <strong>localStorage</strong>: el teu codi o àlies d&apos;alumne i la configuració.</li>
                  <li>El <strong>sessionStorage</strong>: inclosa la sessió docent oberta.</li>
                  <li>Les <strong>cachés del Service Worker</strong> (PWA): caldrà recarregar l&apos;aplicació.</li>
                </ul>
                <p className="text-[11px] text-slate-500">
                  Aquesta acció no es pot desfer: el simulador es reiniciarà sense dades i et tornarà a demanar el codi
                  d&apos;alumne.
                </p>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={tancar}
                    className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 font-bold hover:bg-slate-50"
                  >
                    Cancel·lar
                  </button>
                  <button
                    type="button"
                    onClick={() => setPas(2)}
                    className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white font-bold flex items-center gap-1.5"
                  >
                    <Trash2 size={12} />
                    Continuar
                  </button>
                </div>
              </div>
            )}

            {pas === 2 && (
              <div className="p-4 space-y-3 text-xs">
                <p className="text-slate-700 font-semibold">
                  Segon pas de seguretat: escriu <strong className="font-mono">{PARAULA_CONFIRMACIO}</strong> en
                  majúscules per habilitar l&apos;esborrat.
                </p>
                <label htmlFor="panic-confirm" className="block text-[11px] font-bold text-slate-500 uppercase">
                  Confirmació
                </label>
                <input
                  ref={inputRef}
                  id="panic-confirm"
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={PARAULA_CONFIRMACIO}
                  aria-invalid={text.length > 0 && !confirmacioValida}
                  className="w-full font-mono text-sm p-2 border border-slate-300 rounded focus:ring-red-500"
                />

                {error && (
                  <p role="alert" className="text-[11px] text-red-600 font-semibold">
                    {error}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPas(1);
                      setText('');
                    }}
                    disabled={treballant}
                    className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 disabled:opacity-50"
                  >
                    Enrere
                  </button>
                  <button
                    type="button"
                    onClick={executar}
                    disabled={!confirmacioValida || treballant}
                    className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-bold flex items-center gap-1.5"
                  >
                    <Trash2 size={12} />
                    {treballant ? 'Esborrant…' : 'Esborrar tot ara'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default PanicRgpdButton;
