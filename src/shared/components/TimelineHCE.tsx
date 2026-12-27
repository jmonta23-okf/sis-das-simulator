import React, { useState } from 'react';
import { type ClinicalDocument } from '../db/schema';
import { FileText, Stethoscope, FileSignature, CheckSquare, Send, Calendar } from 'lucide-react';

interface TimelineHCEProps {
  documents: ClinicalDocument[];
}

export const TimelineHCE: React.FC<TimelineHCEProps> = ({ documents }) => {
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);

  if (documents.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500 font-semibold bg-white border border-dashed border-slate-300 rounded-lg p-6">
        📁 No hi ha cap document o nota d'evolució clínica registrat per a aquest pacient encara.
      </div>
    );
  }

  // Sort documents by date descending (most recent first)
  const sortedDocs = [...documents].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getDocIcon = (type: ClinicalDocument['type']) => {
    switch (type) {
      case 'ingrés':
        return <FileText size={16} className="text-blanxart-blue-600 animate-pulse" />;
      case 'evolució_infermera':
        return <Stethoscope size={16} className="text-emerald-600" />;
      case 'alta':
      case 'epicrisi':
        return <FileSignature size={16} className="text-blanxart-red-600" />;
      case 'consentiment':
        return <CheckSquare size={16} className="text-amber-600" />;
      case 'derivació':
        return <Send size={16} className="text-purple-600" />;
      default:
        return <FileText size={16} className="text-slate-500" />;
    }
  };

  return (
    <div className="relative border-l-2 border-slate-200 ml-4 pl-6 space-y-6">
      {sortedDocs.map((doc) => {
        const isExpanded = expandedDocId === doc.id;
        
        return (
          <div key={doc.id} className="relative">
            {/* Circle Node Icon */}
            <span className="absolute -left-[35px] top-1.5 w-6 h-6 rounded-full bg-white border border-slate-300 flex items-center justify-center shadow-sm">
              {getDocIcon(doc.type)}
            </span>

            {/* Timeline content box */}
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-all overflow-hidden">
              <div 
                onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                className="p-3.5 flex flex-wrap justify-between items-center gap-3 cursor-pointer select-none"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-blanxart-blue-700 bg-blanxart-blue-50 px-1 py-0.2 rounded">
                      {doc.id}
                    </span>
                    <h5 className="font-bold text-slate-800 text-sm">{doc.title}</h5>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-medium text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {doc.date}
                    </span>
                    <span>
                      <strong>Autor:</strong> {doc.author}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    doc.type === 'alta' || doc.type === 'epicrisi' ? 'bg-red-50 text-red-700 border border-red-100' :
                    doc.type === 'evolució_infermera' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                    doc.type === 'consentiment' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {doc.type}
                  </span>

                  <span className="text-[10px] text-slate-400 font-bold">
                    {isExpanded ? 'Tancar ▲' : 'Obrir ▼'}
                  </span>
                </div>
              </div>

              {/* Collapsible preview area */}
              {isExpanded && (
                <div className="bg-slate-50 border-t border-slate-200 p-4 text-xs text-slate-700 font-mono whitespace-pre-wrap leading-relaxed shadow-inner">
                  {doc.content}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
export default TimelineHCE;
