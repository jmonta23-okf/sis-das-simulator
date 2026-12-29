// ═══ PWA NOTICE — avís discret de nova versió / mode sense connexió ═══
// - «Nova versió disponible [Actualitza]»: apareix quan el Service Worker ha
//   instal·lat una versió nova i n'espera l'activació (SKIP_WAITING).
// - «Sense connexió · còpia local»: apareix quan el navegador perd la xarxa
//   (l'app continua funcionant gràcies al precache del Service Worker).
// - A la primera visita (`controllerchange` sense controlador previ) NO es
//   recarrega la pàgina: només es recarrega quan ja hi havia un controlador
//   substituït o quan l'usuari clica «Actualitza».

import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';

export const PwaNotice: React.FC = () => {
  const [offline, setOffline] = useState<boolean>(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  /** Cert només si l'usuari ha demanat explícitament actualitzar. */
  const reloadRequested = useRef(false);

  // Estat de la connexió (events del navegador)
  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Detecció d'una versió nova del Service Worker
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    let cancelled = false;
    // Primera visita: encara no hi havia cap controlador. En aquest cas NO
    // s'ha de recarregar la pàgina quan el Service Worker acabi d'activar-se.
    const hadController = Boolean(sw.controller);

    const marcarWaiting = (worker: ServiceWorker | null) => {
      if (worker) setWaiting(worker);
    };

    sw.getRegistration()
      .then((reg) => {
        if (!reg || cancelled) return;
        marcarWaiting(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const nou = reg.installing;
          if (!nou) return;
          nou.addEventListener('statechange', () => {
            if (nou.state === 'installed' && sw.controller) marcarWaiting(nou);
          });
        });
      })
      .catch(() => {
        /* sense Service Worker (dev o navegador antic) */
      });

    const onControllerChange = () => {
      // Només recarrega si ja hi havia un controlador previ substituït o si
      // l'usuari ha clicat «Actualitza».
      if (!hadController && !reloadRequested.current) return;
      window.location.reload();
    };
    sw.addEventListener('controllerchange', onControllerChange);

    return () => {
      cancelled = true;
      sw.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const actualitzar = () => {
    reloadRequested.current = true;
    if (waiting) waiting.postMessage({ type: 'SKIP_WAITING' });
    else window.location.reload();
  };

  if (!offline && !waiting) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-2 text-xs font-bold"
    >
      {offline && (
        <div className="flex items-center gap-1.5 bg-slate-800 text-slate-100 border border-slate-600 rounded-full px-3 py-1.5 shadow-lg">
          <WifiOff size={12} className="text-amber-300" aria-hidden="true" />
          Sense connexió · còpia local
        </div>
      )}
      {waiting && (
        <div className="flex items-center gap-2 bg-blanxart-blue-600 text-white rounded-full pl-3 pr-1.5 py-1 shadow-lg">
          <span>Nova versió disponible</span>
          <button
            type="button"
            onClick={actualitzar}
            className="bg-white text-blanxart-blue-700 hover:bg-blanxart-blue-50 rounded-full px-2.5 py-0.5 flex items-center gap-1"
          >
            <RefreshCw size={11} aria-hidden="true" />
            Actualitza
          </button>
        </div>
      )}
    </div>
  );
};

export default PwaNotice;
