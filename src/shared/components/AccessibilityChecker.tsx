import React, { useMemo } from 'react';
import { Accessibility, AlertTriangle, CheckCircle2, BookOpen } from 'lucide-react';

interface AccessibilityCheckerProps {
  text: string;
}

interface AnalysisResult {
  fleschIndex: number;
  readabilityLevel: string;
  sentenceCount: number;
  wordCount: number;
  longSentences: string[];
  complexTermsDetected: Array<{ original: string; simplified: string }>;
}

const CLINICAL_JARGON_MAP: Record<string, string> = {
  'epícrisi': 'resum final del metge',
  'nosocomial': 'que s\'agafa a dins de l\'hospital',
  'neoplàsia': 'càncer o tumor dolent',
  'congestiva': 'amb acumulació de líquids',
  'diverticulitis': 'infecció a les bosses del budell',
  'isquèmic': 'amb manca de reg de sang',
  'cesària': 'operació per treure el nadó per la panxa',
  'anatomia patològica': 'estudi de cèl·lules al laboratori',
  'infart': 'atac de cor o mort de teixit',
  'profilaxi': 'prevenció o protecció davant de malalties',
  'antibiòtic': 'medicament contra els bacteris',
  'constants vitals': 'valors bàsics del cos (com la temperatura o el pols)',
  'ingrés': 'entrar a viure a l\'hospital',
  'alta': 'marxar a casa recuperat/da'
};

/** Analitza un text clínic: llegibilitat (Flesch-Kincaid adaptat) i argot detectat. */
function analitzarText(text: string): AnalysisResult | null {
  if (!text || text.trim().length < 5) {
    return null;
  }

  // 1. Sentence and Word splitting
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const words = text.toLowerCase().match(/[a-à-öu-üç]+/g) || [];

  const sentenceCount = sentences.length || 1;
  const wordCount = words.length || 1;

  // 2. Flesch-Kincaid read index approximation for Catalan/Spanish
  // Formula: 206.84 - (1.02 * (words/sentences)) - (0.60 * (syllables/words * 100))
  // Syllable counting approximation: count vowels and diphthongs
  let syllableCount = 0;
  for (const w of words) {
    // approximate: count vowel clusters
    const matches = w.match(/[aeiouàèéíòóúü]+/g);
    syllableCount += matches ? matches.length : 1;
  }

  const wordsPerSentence = wordCount / sentenceCount;
  const syllablesPerWord = syllableCount / wordCount;

  // Adjusted index for Romance languages
  const fleschIndex = Math.round(Math.min(100, Math.max(0, 206.84 - (1.02 * wordsPerSentence) - (0.6 * syllablesPerWord * 100) + 12)));

  // Readability label
  let readabilityLevel = 'Molt Complex (Llenguatge científic o acadèmic)';
  if (fleschIndex > 80) readabilityLevel = 'Lectura Fàcil (Ideal per a pacients o materials divulgatius)';
  else if (fleschIndex > 65) readabilityLevel = 'Fàcil i Accessible (Comprensió ràpida)';
  else if (fleschIndex > 50) readabilityLevel = 'Estàndard / Mitjà';
  else if (fleschIndex > 30) readabilityLevel = 'Complex (Requereix atenció o estudis DAS)';

  // 3. Scan for long sentences (>20 words)
  const longSentences = sentences.filter(s => {
    const wCount = s.trim().split(/\s+/).length;
    return wCount > 18;
  }).map(s => s.trim());

  // 4. Scan for complex jargon
  const complexTermsDetected: Array<{ original: string; simplified: string }> = [];
  const lowerText = text.toLowerCase();
  
  Object.entries(CLINICAL_JARGON_MAP).forEach(([original, simplified]) => {
    if (lowerText.includes(original)) {
      complexTermsDetected.push({ original, simplified });
    }
  });
  return {
    fleschIndex,
    readabilityLevel,
    sentenceCount,
    wordCount,
    longSentences,
    complexTermsDetected
  };
}

export const AccessibilityChecker: React.FC<AccessibilityCheckerProps> = ({ text }) => {
  const result = useMemo(() => analitzarText(text), [text]);



  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 shadow-inner space-y-4">
      <h4 className="font-bold text-slate-800 text-xs flex items-center gap-2">
        <Accessibility size={16} className="text-blanxart-green-600 animate-bounce" />
        Validador d'Accessibilitat i Lectura Fàcil (LF)
      </h4>

      {!result ? (
        <div className="text-xs text-slate-400 py-6 text-center flex flex-col items-center justify-center gap-1">
          <BookOpen size={24} className="stroke-slate-300" />
          Comença a escriure o carregar un document a l'editor per analitzar la seva accessibilitat en temps real.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Readability Score Gauge */}
          <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Índex de Lectura Flesch</span>
              <div className="text-2xl font-mono font-extrabold text-blanxart-green-600 mt-0.5">{result.fleschIndex} / 100</div>
              <span className="text-[11px] font-bold text-slate-600 block mt-1">{result.readabilityLevel}</span>
            </div>
            
            <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center font-bold text-xs shrink-0 ${
              result.fleschIndex > 75 ? 'border-emerald-500 text-emerald-700 bg-emerald-50' :
              result.fleschIndex > 55 ? 'border-blanxart-blue-500 text-blanxart-blue-700 bg-blanxart-blue-50' :
              result.fleschIndex > 35 ? 'border-amber-500 text-amber-700 bg-amber-50' : 'border-red-500 text-red-700 bg-red-50'
            }`}>
              {result.fleschIndex}%
            </div>
          </div>

          {/* Clinical Jargon Warnings */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">1. Vocabulari Clínic Complex Detectat</span>
            {result.complexTermsDetected.length === 0 ? (
              <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-100 p-2 rounded flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                No s'han detectat termes mèdics incomprensibles per a pacients. Excel·lent!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-1.5 max-h-32 overflow-y-auto pr-1">
                {result.complexTermsDetected.map((term, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded p-2 text-xs flex justify-between items-center gap-2">
                    <span className="font-semibold text-rose-700 font-mono bg-rose-50 px-1 rounded shrink-0">{term.original}</span>
                    <span className="text-[11px] text-slate-500">→ simplifica a:</span>
                    <span className="font-bold text-emerald-700 text-right">{term.simplified}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Long Sentences warning */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">2. Frases excessivament llargues</span>
            {result.longSentences.length === 0 ? (
              <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-100 p-2 rounded flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                Totes les frases són curtes, millorant la velocitat de comprensió lectora.
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 text-slate-700 text-[11px] p-2 rounded space-y-1">
                <div className="flex items-center gap-1 font-bold text-amber-900">
                  <AlertTriangle size={12} className="text-amber-600" />
                  S'han detectat {result.longSentences.length} frases llargues (&gt;18 paraules):
                </div>
                <div className="pl-3.5 space-y-1 list-disc max-h-24 overflow-y-auto">
                  {result.longSentences.map((s, idx) => (
                    <div key={idx} className="italic text-slate-600 border-l-2 border-amber-300 pl-1.5 leading-relaxed">
                      "{s.substring(0, 50)}..." ({s.split(/\s+/).length} paraules)
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
export default AccessibilityChecker;
