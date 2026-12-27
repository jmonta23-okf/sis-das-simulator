import React from 'react';
import { type Patient } from '../db/schema';
import { ShieldAlert, AlertTriangle, UserCheck, Heart } from 'lucide-react';

interface PatientBannerProps {
  patient: Patient | null;
  onClose?: () => void;
}

export const PatientBanner: React.FC<PatientBannerProps> = ({ patient, onClose }) => {
  if (!patient) {
    return (
      <div className="bg-slate-100 border border-dashed border-slate-300 rounded-lg p-4 text-center text-slate-500 text-sm font-medium">
        Cap pacient en selecció activa. Si us plau, cerca un pacient a Admissions o a l'Arxiu per obrir la seva HCE.
      </div>
    );
  }

  // Calculate age
  const birthDate = new Date(patient.dataNaixement);
  const today = new Date(2026, 4, 25); // Set relative to task date
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return (
    <div className="bg-white border-l-4 border-blanxart-blue-500 rounded-r-lg shadow-sm border border-slate-200 overflow-hidden mb-4">
      <div className="p-4 flex flex-wrap items-center justify-between gap-4">
        {/* Basic demographics */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-blanxart-blue-50 text-blanxart-blue-600 flex items-center justify-center font-bold text-lg border border-blanxart-blue-200">
            {patient.nom.substring(0, 1)}{patient.cognoms.substring(0, 1)}
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
              {patient.cognoms}, {patient.nom}
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                {patient.sexe === 'M' ? 'Home' : patient.sexe === 'F' ? 'Dona' : 'ND'}
              </span>
            </h3>
            <div className="flex flex-wrap gap-x-4 text-xs font-mono text-slate-500 mt-0.5">
              <span><strong>NHC:</strong> {patient.nhc}</span>
              <span><strong>CIP:</strong> {patient.sip}</span>
              <span><strong>DNI:</strong> {patient.dni}</span>
              <span><strong>Edat:</strong> {age} anys ({patient.dataNaixement})</span>
            </div>
          </div>
        </div>

        {/* Mutual/Insurance & Core alerts */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Mutual */}
          <span className="text-xs px-2 py-1 rounded bg-blanxart-blue-50 border border-blanxart-blue-200 text-blanxart-blue-700 font-semibold flex items-center gap-1">
            <Heart size={12} className="fill-blanxart-blue-600 stroke-blanxart-blue-600" />
            {patient.mutua}
          </span>

          {/* Allergies */}
          {patient.allergies.length > 0 ? (
            <span className="text-xs px-2 py-1 rounded bg-blanxart-red-50 border border-blanxart-red-200 text-blanxart-red-600 font-bold flex items-center gap-1 animate-pulse">
              <ShieldAlert size={12} />
              AL·LÈRGIA: {patient.allergies.join(', ')}
            </span>
          ) : (
            <span className="text-xs px-2 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold flex items-center gap-1">
              <UserCheck size={12} />
              Sense al·lèrgies conegudes
            </span>
          )}

          {/* Active clinical risks */}
          {patient.alertes.map((alerta, idx) => {
            const colors = {
              biologic: 'bg-red-100 text-red-800 border-red-200',
              conductual: 'bg-amber-100 text-amber-800 border-amber-200',
              judicial: 'bg-purple-100 text-purple-800 border-purple-200',
              social: 'bg-blue-100 text-blue-800 border-blue-200',
            };
            const tipusKey = alerta.tipus === 'biològic' ? 'biologic' : alerta.tipus;
            const style = colors[tipusKey as keyof typeof colors] || 'bg-slate-100 text-slate-800 border-slate-200';
            
            return (
              <span 
                key={idx} 
                className={`text-xs px-2 py-1 rounded border font-semibold flex items-center gap-1 ${style}`}
                title={alerta.descripcio}
              >
                <AlertTriangle size={12} />
                Alertes: {alerta.tipus.toUpperCase()}
              </span>
            );
          })}
        </div>

        {/* Direct close control */}
        {onClose && (
          <button 
            onClick={onClose}
            aria-label="Tancar HCE activa"
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-full transition-colors"
          >
            &times; Tancar Fitxa
          </button>
        )}
      </div>

      {/* Detail description banner if risks are active */}
      {patient.alertes.length > 0 && (
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-2 flex flex-col gap-1">
          {patient.alertes.map((alerta, idx) => (
            <div key={idx} className="text-xs text-slate-600 flex items-start gap-1">
              <strong className="text-slate-700 capitalize">{alerta.tipus}:</strong> {alerta.descripcio}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
export default PatientBanner;
