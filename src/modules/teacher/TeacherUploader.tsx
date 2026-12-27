// ═══ TEACHER UPLOADER — CÀRREGA VALIDADA AMB ZOD (fitxers / xarxa local / manual) ═══

import React, { useState, useRef } from 'react';
import { Upload, Server, FileJson, Plus, CheckCircle2, AlertCircle, RefreshCw, ShieldAlert } from 'lucide-react';
import type { StudentExport } from '../../shared/services/exportService';
import { parseStudentExport } from '../../lib/exportSchema';

interface UploaderProps {
  onStudentsLoaded: (students: StudentExport[]) => void;
}

type Mode = 'file' | 'network' | 'manual';

interface FileStatus {
  name: string;
  status: 'loading' | 'ok' | 'error';
  error?: string;
}

const MAX_ERROR_LENGTH = 90;

export const TeacherUploader: React.FC<UploaderProps> = ({ onStudentsLoaded }) => {
  const [mode, setMode] = useState<Mode>('file');
  const [files, setFiles] = useState<FileStatus[]>([]);
  const [serverUrl, setServerUrl] = useState('http://127.0.0.1:9090');
  const [serverPolling, setServerPolling] = useState(false);
  const [serverFiles, setServerFiles] = useState<string[]>([]);
  const [serverImported, setServerImported] = useState(0);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [manualJson, setManualJson] = useState('');
  const [manualError, setManualError] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const importedRef = useRef<Set<string>>(new Set());
  const [serverError, setServerError] = useState('');

  /** Valida un text JSON amb zod (v1 o llegat) i retorna el resultat. */
  const parseText = (text: string): { ok: true; student: StudentExport } | { ok: false; errors: string[] } => {
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch (e) {
      return { ok: false, errors: [`JSON il·legible: ${(e as Error).message}`] };
    }
    const res = parseStudentExport(json);
    return res.ok ? { ok: true, student: res.student } : { ok: false, errors: res.errors };
  };

  // ─── MÈTODE 1: FITXERS (multiple) ───

  const handleFileSelect = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const students: StudentExport[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      setFiles((prev) => [...prev, { name: file.name, status: 'loading' }]);

      try {
        const text = await file.text();
        const res = parseText(text);
        if (!res.ok) {
          const missatge = res.errors.join(' · ');
          setFiles((prev) =>
            prev.map((f) => (f.name === file.name ? { ...f, status: 'error', error: missatge } : f))
          );
          continue;
        }
        students.push(res.student);
        setFiles((prev) => prev.map((f) => (f.name === file.name ? { ...f, status: 'ok' } : f)));
      } catch (e) {
        setFiles((prev) =>
          prev.map((f) => (f.name === file.name ? { ...f, status: 'error', error: (e as Error).message } : f))
        );
      }
    }

    if (students.length > 0) onStudentsLoaded(students);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    void handleFileSelect(e.dataTransfer.files);
  };

  // ─── MÈTODE 2: RECEPCIÓ EN XARXA (servidor local) ───

  const pollOnce = async (url: string) => {
    const base = url.replace(/\/$/, '');
    const res = await fetch(base);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const llista: unknown = await res.json();
    if (!Array.isArray(llista)) return;

    const noms = llista.filter((x): x is string => typeof x === 'string');
    setServerFiles(noms);

    const nous: StudentExport[] = [];
    for (const nom of noms) {
      if (importedRef.current.has(nom)) continue;
      importedRef.current.add(nom);
      try {
        const resposta = await fetch(`${base}/fitxer/${encodeURIComponent(nom)}`);
        if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
        const res2 = parseText(await resposta.text());
        if (res2.ok) {
          nous.push(res2.student);
        } else {
          setServerErrors((prev) => [...prev, `${nom}: ${res2.errors[0]}`]);
        }
      } catch (e) {
        setServerErrors((prev) => [...prev, `${nom}: ${(e as Error).message}`]);
      }
    }
    if (nous.length > 0) {
      setServerImported((n) => n + nous.length);
      onStudentsLoaded(nous);
    }
  };

  const toggleServerPolling = () => {
    if (serverPolling) {
      if (pollRef.current) clearInterval(pollRef.current);
      setServerPolling(false);
      return;
    }

    setServerPolling(true);
    setServerError('');

    const run = async () => {
      try {
        await pollOnce(serverUrl);
      } catch (e) {
        setServerError((e as Error).message);
        if (pollRef.current) clearInterval(pollRef.current);
        setServerPolling(false);
      }
    };

    void run();
    pollRef.current = setInterval(() => void run(), 3000);
  };

  // ─── MÈTODE 3: MANUAL (enganxar JSON) ───

  const handleManualParse = () => {
    const res = parseText(manualJson);
    if (!res.ok) {
      setManualError(res.errors);
      return;
    }
    setManualError([]);
    onStudentsLoaded([res.student]);
    setManualJson('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
      {/* Avís RGPD permanent a la zona d'importació */}
      <div className="flex items-start gap-2 bg-amber-50 border-b border-amber-200 text-amber-900 px-3 py-2 rounded-t-lg text-[11px] font-semibold">
        <ShieldAlert size={14} className="text-amber-600 shrink-0 mt-0.5" />
        <span>
          Dades sensibles: no pugeu JSONs identificables d&apos;alumnes a eines d&apos;IA externes; processeu-los sempre
          localment.
        </span>
      </div>

      {/* Mode selector */}
      <div className="flex border-b border-slate-200 bg-slate-50 rounded-t-lg p-1 gap-1">
        {([
          { id: 'file' as Mode, icon: <Upload size={14} />, label: 'Fitxers' },
          { id: 'network' as Mode, icon: <Server size={14} />, label: 'Xarxa local' },
          { id: 'manual' as Mode, icon: <Plus size={14} />, label: 'Manual' },
        ]).map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all ${
              mode === m.id ? 'bg-white text-blanxart-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {m.icon}
            {m.label}
          </button>
        ))}
        <div className="flex-1 text-right text-[10px] text-slate-400 self-center pr-2 font-semibold">
          {files.length} fitxers processats
        </div>
      </div>

      <div className="p-4">
        {/* ─── MÈTODE 1: FITXERS ─── */}
        {mode === 'file' && (
          <div className="space-y-3">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
                dragOver
                  ? 'border-blanxart-blue-500 bg-blanxart-blue-50'
                  : 'border-slate-300 hover:border-blanxart-blue-400 hover:bg-slate-50'
              }`}
            >
              <Upload size={32} className="mx-auto text-slate-400 mb-2" />
              <p className="text-xs font-bold text-slate-600">
                Arrossega els fitxers JSON aquí o fes clic per seleccionar
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Selecciona múltiples fitxers de cop (Ctrl+clic / Cmd+clic). Cada fitxer es valida amb esquema.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".json"
                onChange={(e) => void handleFileSelect(e.target.files)}
                className="hidden"
              />
            </div>

            {files.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-1 border border-slate-100 rounded p-2">
                {files.map((f) => (
                  <div key={f.name} className="flex items-start justify-between gap-2 text-[11px] px-2 py-1 rounded hover:bg-slate-50">
                    <span className="font-mono text-slate-700 truncate max-w-[220px]" title={f.name}>
                      {f.name}
                    </span>
                    {f.status === 'loading' && <RefreshCw size={12} className="animate-spin text-amber-500 shrink-0" />}
                    {f.status === 'ok' && <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />}
                    {f.status === 'error' && (
                      <span className="text-red-600 text-[10px] text-right" title={f.error}>
                        {f.error && f.error.length > MAX_ERROR_LENGTH
                          ? `${f.error.slice(0, MAX_ERROR_LENGTH)}…`
                          : f.error}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─── MÈTODE 2: XARXA LOCAL ─── */}
        {mode === 'network' && (
          <div className="space-y-3">
            <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs text-slate-700 font-medium">
              Recepció per xarxa local. Executa el servidor al teu ordinador (només loopback per defecte):
              <code className="block mt-1 bg-slate-100 px-2 py-1 rounded text-[10px] font-mono">
                python3 scripts/optional/server_upload.py
              </code>
              <span className="block mt-1 text-[10px] text-slate-500">
                Els JSONs rebuts es validen amb zod en arribar i es dedupliquen per codi d&apos;alumne.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
                placeholder="http://127.0.0.1:9090"
                aria-label="URL del servidor local de recepció"
                className="flex-1 text-xs p-2 border border-slate-300 rounded font-mono"
              />
              <button
                onClick={toggleServerPolling}
                className={`px-3 py-2 rounded text-xs font-bold transition-all flex items-center gap-1 ${
                  serverPolling ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-blanxart-blue-600 text-white hover:bg-blanxart-blue-700'
                }`}
              >
                <Server size={12} />
                {serverPolling ? 'Aturar' : 'Connectar'}
              </button>
            </div>

            {serverError && (
              <div className="bg-red-50 border border-red-200 rounded p-2 text-xs text-red-700 flex items-center gap-1.5">
                <AlertCircle size={12} />
                {serverError}
              </div>
            )}

            {serverPolling && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-emerald-700 font-bold">
                  <RefreshCw size={12} className="animate-spin" />
                  Escoltant… {serverFiles.length} fitxers al servidor · {serverImported} importats
                </div>
                {serverFiles.length > 0 && (
                  <div className="max-h-32 overflow-y-auto border border-slate-100 rounded p-2">
                    {serverFiles.map((f) => (
                      <div key={f} className="text-[11px] font-mono text-slate-600 py-0.5">
                        {f}
                      </div>
                    ))}
                  </div>
                )}
                {serverErrors.length > 0 && (
                  <div className="text-[10px] text-red-600 space-y-0.5">
                    {serverErrors.slice(-3).map((e, i) => (
                      <div key={i}>{e}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ─── MÈTODE 3: MANUAL ─── */}
        {mode === 'manual' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-500">Enganxa el contingut JSON d&apos;un alumne individualment:</p>
            <textarea
              value={manualJson}
              onChange={(e) => {
                setManualJson(e.target.value);
                if (manualError.length > 0) setManualError([]);
              }}
              placeholder='{"schemaVersion":1,"studentId":"DAS01","xp":250,"competencies":{...}}'
              rows={5}
              aria-label="JSON d'alumne"
              className="w-full text-[10px] font-mono p-2 border border-slate-300 rounded focus:ring-blanxart-blue-500 resize-none"
            />
            {manualError.length > 0 && (
              <ul role="alert" className="text-[10px] text-red-600 space-y-0.5 list-disc pl-4">
                {manualError.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}
            <button
              onClick={handleManualParse}
              disabled={!manualJson.trim()}
              className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 disabled:bg-slate-300 text-white font-bold text-xs px-4 py-2 rounded transition-all flex items-center gap-1.5"
            >
              <FileJson size={12} />
              Processar JSON manual
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
