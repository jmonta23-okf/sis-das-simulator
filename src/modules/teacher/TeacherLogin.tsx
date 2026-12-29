// ═══ ACCÉS DOCENT — PIN D'UX (NO ÉS SEGURETAT CRIPTOGRÀFICA) ═══

import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert, Lock, ArrowLeft, KeyRound, TriangleAlert } from 'lucide-react';
import {
  getTeacherPin,
  isTeacherPinConfigured,
  startTeacherSession,
  TEACHER_PIN_FALLBACK,
} from '../../lib/teacherSession';

interface TeacherLoginProps {
  onUnlock: () => void;
  onCancel: () => void;
}

export const TeacherLogin: React.FC<TeacherLoginProps> = ({ onUnlock, onCancel }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const pinConfigured = isTeacherPinConfigured();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === getTeacherPin()) {
      startTeacherSession();
      setError('');
      onUnlock();
      return;
    }
    setError('PIN incorrecte. Torna-ho a provar.');
    setPin('');
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
      <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-7 max-w-md w-full text-white space-y-5">
        <div className="flex items-center gap-2 text-amber-300">
          <ShieldAlert size={18} aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider">Accés restringit · Mode docent</span>
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
            <Lock size={18} className="text-amber-400" aria-hidden="true" />
            Teacher Dashboard
          </h1>
          <p className="text-xs text-slate-300 font-medium leading-relaxed">
            Introdueix el PIN docent per obrir el panell de control de la classe.
          </p>
        </div>

        {!pinConfigured && (
          <div
            role="status"
            className="flex items-start gap-2 bg-amber-900/30 border border-amber-500/50 text-amber-100 rounded-lg p-3 text-xs leading-relaxed"
          >
            <TriangleAlert size={14} className="text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Avís:</strong> la variable d&apos;entorn <code className="font-mono">VITE_TEACHER_PIN</code> no
              està definida: el PIN que s&apos;aplica és el per defecte{' '}
              <code className="font-mono">{TEACHER_PIN_FALLBACK}</code>. Defineix-la abans de publicar.
            </span>
          </div>
        )}

        <form onSubmit={enviar} className="space-y-3" aria-describedby="teacher-pin-note">
          <label htmlFor="teacher-pin" className="block text-xs font-bold uppercase text-slate-300">
            PIN docent
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <KeyRound size={15} className="text-slate-400" aria-hidden="true" />
            </span>
            <input
              ref={inputRef}
              id="teacher-pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'teacher-pin-error' : undefined}
              placeholder="PIN"
              className="w-full text-sm pl-10 pr-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono tracking-widest"
            />
          </div>

          {error && (
            <p id="teacher-pin-error" role="alert" className="text-xs text-red-300 font-semibold">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pin.trim().length === 0}
            className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-slate-600 disabled:text-slate-400 text-white font-extrabold py-2.5 rounded-lg text-xs tracking-wider transition-all"
          >
            Desbloquejar panell docent
          </button>
        </form>

        <button
          type="button"
          onClick={onCancel}
          className="w-full text-xs font-bold text-slate-300 hover:text-white flex items-center justify-center gap-1.5"
        >
          <ArrowLeft size={12} aria-hidden="true" />
          Tornar al simulador (rol alumne)
        </button>

        <p id="teacher-pin-note" className="text-xs text-slate-300 leading-relaxed border-t border-slate-700 pt-3">
          🔐 Aquest PIN és un <strong>bloqueig pedagògic d&apos;interfície (client-side)</strong>, no una mesura de
          seguretat criptogràfica: es defineix amb <code className="font-mono">VITE_TEACHER_PIN</code> a l&apos;entorn i
          serveix per evitar que el panell s&apos;obri per accident. La sessió es tanca en tancar la pestanya.
        </p>
      </div>
    </div>
  );
};

export default TeacherLogin;
