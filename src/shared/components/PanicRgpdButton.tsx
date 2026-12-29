// ═══ BOTÓ «PÀNIC RGPD» — ESBORRAT EN 2 PASSOS ═══
// Diàleg accessible (role="dialog", aria-modal, Escape, focus trap) amb
// confirmació en dos passos: primer es mostra què s'esborrarà i després cal
// escriure ESBORRAR.
//
// · variant="student" (per defecte): esborra NOMÉS les dades de l'alumne
//   actiu (reflexió, àlies i els seus logs). No toca les dades d'altres
//   alumnes, la sessió docent ni la caché offline de l'aplicació.
// · variant="global": esborrat TOTAL del navegador; només s'ofereix dins del
//   panell docent (protegit pel PIN) i preserva la caché app-shell del SW.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, ShieldAlert, Trash2, X } from 'lucide-react';
import { executePanicRgpd, executeStudentPanic } from '../../lib/panicRgpd';
import { useAppStore } from '../store/useAppStore';
import { useDialogA11y } from '../hooks/useDialogA11y';

const PARAULA_CONFIRMACIO = 'ESBORRAR';

interface PanicRgpdButtonProps {
  /** Text del botó disparador. */
  label?: string;
  /** Classes del botó disparador (per encaixar-lo a la barra lateral). */
  className?: string;
  /** `student` (per defecte) esborra només l'alumne actiu; `global` tot el navegador. */
  variant?: 'student' | 'global';
}

export const PanicRgpdButton: React.FC<PanicRgpdButtonProps> = ({
  label,
  className = '',
  variant = 'student',
}) => {
  const studentName = useAppStore((s) => s.studentName);
  const esGlobal = variant === 'global';
  const [obert, setObert] = useState(false);
  const [pas, setPas] = useState<1 | 2>(1);
  const [text, setText] = useState('');
  const [treballant, setTreballant] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const etiqueta =
    label ??
    (esGlobal ? 'Pànic RGPD · Esborrar tot el navegador' : 'Pànic RGPD · Esborrar les meves dades');

  const tancar = useCallback(() => {
    if (treballant) return;
    setObert(false);
    setPas(1);
    setText('');
    setError('');
  }, [treballant]);

  const dialogRef = useDialogA11y<HTMLDivElement>(obert, tancar);

  useEffect(() => {
    if (obert && pas === 2) inputRef.current?.focus();
  }, [obert, pas]);

  const confirmacioValida = text.trim() === PARAULA_CONFIRMACIO;

  const executar = async () => {
    if (!confirmacioValida) return;
    setTreballant(true);
    setError('');
    try {
      const resultat = esGlobal
        ? await executePanicRgpd()
        : await executeStudentPanic(studentName ?? '');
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
        <RotateCcw size={12} className="inline mr-1" aria-hidden="true" />
        {etiqueta}
      </button>

      {obert && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) tancar();
          }}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="panic-title"
            aria-describedby="panic-desc"
            className="bg-white rounded-xl shadow-2xl max-w-md w-full text-slate-800 overflow-hidden outline-none"
          >
            <div className="flex items-start justify-between gap-3 p-4 border-b border-slate-200 bg-red-50">
              <div className="flex items-center gap-2">
                <ShieldAlert size={18} className="text-red-600 shrink-0" aria-hidden="true" />
                <h3 id="panic-title" className="font-extrabold text-sm text-red-800">
                  {esGlobal
                    ? 'Esborrar totes les dades locals del navegador'
                    : 'Esborrar les meves dades d\'alumne'}
                </h3>
              </div>
              <button
                type="button"
                onClick={tancar}
                aria-label="Tancar el diàleg"
                className="text-slate-600 hover:text-slate-800 rounded p-1"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            {pas === 1 && (
              <div className="p-4 space-y-3 text-xs">
                <p id="panic-desc" className="font-semibold text-slate-700">
                  S&apos;esborrarà de manera irreversible:
                </p>
                {esGlobal ? (
                  <>
                    <ul className="space-y-1.5 text-slate-600 font-medium list-disc pl-5">
                      <li>Tota la base de dades local (IndexedDB): pacients, episodis, missions i progrés.</li>
                      <li>El <strong>localStorage</strong>: codis/àlies d&apos;alumne, reflexions i configuració.</li>
                      <li>El <strong>sessionStorage</strong>: inclosa la sessió docent oberta.</li>
                      <li>
                        Les possibles <strong>dades d&apos;usuari en caché</strong>. La còpia offline de
                        l&apos;aplicació es conserva perquè puguis continuar treballant sense xarxa.
                      </li>
                    </ul>
                    <p className="text-xs font-semibold text-amber-800">
                      En equips compartits es recomana un perfil de navegador per alumne; aquest
                      esborrat total és només per al docent.
                    </p>
                  </>
                ) : (
                  <>
                    <ul className="space-y-1.5 text-slate-600 font-medium list-disc pl-5">
                      <li>
                        Les accions i evidències del codi d&apos;alumne actiu{' '}
                        <strong>{studentName || '—'}</strong> (IndexedDB).
                      </li>
                      <li>La seva reflexió metacognitiva i l&apos;àlies desat en aquest navegador.</li>
                    </ul>
                    <p className="rounded-md border border-emerald-200 bg-emerald-50 p-2 text-xs text-emerald-900">
                      <strong>No s&apos;esborra:</strong> les dades d&apos;altres alumnes, la sessió docent
                      ni la còpia offline de l&apos;aplicació (Service Worker), que es conserva per
                      continuar treballant sense xarxa.
                    </p>
                    <p className="text-xs text-slate-600">
                      En equips compartits es recomana un perfil de navegador per alumne; el docent
                      pot fer l&apos;esborrat total des del seu panell.
                    </p>
                  </>
                )}
                <p className="text-xs text-slate-600">
                  Aquesta acció no es pot desfer: el simulador et tornarà a demanar el codi d&apos;alumne.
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
                    <Trash2 size={12} aria-hidden="true" />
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
                <label htmlFor="panic-confirm" className="block text-xs font-bold text-slate-600 uppercase">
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
                  <p role="alert" className="text-xs text-red-600 font-semibold">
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
                    <Trash2 size={12} aria-hidden="true" />
                    {treballant
                      ? 'Esborrant…'
                      : esGlobal
                        ? 'Esborrar tot ara'
                        : 'Esborrar les meves dades'}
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
