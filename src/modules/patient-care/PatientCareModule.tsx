import React, { useState } from 'react';
import { db, type Complaint } from '../../shared/db/schema';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '../../shared/store/useAppStore';
import AccessibilityChecker from '../../shared/components/AccessibilityChecker';
import { MessageSquare, HeartHandshake, BookOpen, Search, Smile, Frown, CheckCircle } from 'lucide-react';

const EASY_READ_DOCS = [
  {
    titol: 'Guia d\'ingrés a l\'Hospital (Lectura Fàcil)',
    original: `Pacient que requereix ingrés agut a les àrees de planta haurà de personar-se al taulell d'admissions aportant la targeta sanitària individual (TSI) juntament amb l'ordre d'ingrés facilitada pel metge adjunt. Després de la indexació demogràfica, procedirà a l'assignació d'unitat residencial infermera.`,
    simplificat: `GUIA FÀCIL PER ENTRAR A L'HOSPITAL
1. Vés al taulell d'Admissions (a l'entrada).
2. Porta la teva Targeta Sanitària (TSI).
3. L'administratiu et donarà un llit i un llapis de polsera.
4. Una infermera t'acompanyarà a la teva habitació.`
  },
  {
    titol: 'Consentiment Informat Quirúrgic Simplificat',
    original: `L'artroplàstia total implica l'exèresi quirúrgica del cap del fèmur danyat juntament amb el desbridament del teixit cartilaginós de l'acetàbul per a la seva substitució protèsica mitjançant implant de titani cimentat. Riscos: embòlia de greix, infecció de la pròtesi.`,
    simplificat: `INFORMACIÓ DE L'OPERACIÓ DE MALUC
- El metge et canviarà la part gastada del maluc per una peça de metall nova que es diu pròtesi.
- Això et treurà el dolor i podràs tornar a caminar bé.
- Riscos: Com en qualsevol operació, hi pot haver sagnat o infecció que es cura amb medicines.`
  }
];

export const PatientCareModule: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'queixes' | 'enquestes' | 'lf'>('queixes');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  
  // Complaint response state
  const [responseVal, setResponseVal] = useState('');
  const [resolveMsg, setResolveMsg] = useState('');

  // Accessibility analyzer input
  const [customText, setCustomText] = useState('');

  const { triggerAuditLog, addScore } = useAppStore();

  // Queries
  const complaints = useLiveQuery(() => db.complaints.toArray());

  const filteredComplaints = complaints
    ? complaints.filter(c => 
        c.patientNhc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.id.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 10)
    : [];

  const handleResolveComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint || !responseVal) return;

    try {
      await db.complaints.update(selectedComplaint.id, {
        status: 'resolta',
        response: responseVal,
        resolutionDate: new Date(2026, 4, 25).toISOString().split('T')[0]
      });

      await triggerAuditLog('UPDATE', 'complaint', selectedComplaint.id, `Reclamació ${selectedComplaint.id} resolta formalment per Atenció al Pacient.`);
      await addScore(25);
      
      const updated = await db.complaints.get(selectedComplaint.id);
      setSelectedComplaint(updated || null);
      setResponseVal('');
      setResolveMsg('La resposta oficial s\'ha enviat al pacient i l\'expedient s\'ha resolt correctament!');
    } catch (err) {
      console.error(err);
    }
  };

  // Simple sentiment analyzer helper
  const analyzeSentiment = (comment: string) => {
    const positiveWords = ['bo', 'bé', 'excel·lent', 'ràpid', 'atents', 'amables', 'bona', 'gràcies', 'profesionals', 'net'];
    const negativeWords = ['retard', 'demora', 'malament', 'dolent', 'espera', 'brut', 'fred', 'gritar', 'rebuig', 'lento'];
    
    let score = 0;
    const words = comment.toLowerCase().split(/\s+/);
    words.forEach(w => {
      if (positiveWords.includes(w)) score++;
      if (negativeWords.includes(w)) score--;
    });

    if (score > 0) return { label: 'Positiu', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', icon: <Smile className="text-emerald-600" /> };
    if (score < 0) return { label: 'Negatiu', color: 'text-rose-700 bg-rose-50 border-rose-200', icon: <Frown className="text-rose-600" /> };
    return { label: 'Neutre', color: 'text-slate-700 bg-slate-50 border-slate-200', icon: <Smile className="text-slate-400" /> };
  };

  return (
    <div className="space-y-4">
      {/* Sub tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-lg p-2 shadow-sm gap-1">
        <button
          onClick={() => setActiveSubTab('queixes')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'queixes' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MessageSquare size={14} />
          Queixes i Suggeriments
        </button>

        <button
          onClick={() => setActiveSubTab('enquestes')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'enquestes' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <HeartHandshake size={14} />
          Enquestes PLIR CatSalut
        </button>

        <button
          onClick={() => setActiveSubTab('lf')}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${
            activeSubTab === 'lf' ? 'bg-blanxart-blue-600 text-white shadow' : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BookOpen size={14} />
          Biblioteca Lectura Fàcil
        </button>
      </div>

      {/* Wrapper */}
      <div className="bg-white border border-slate-200 rounded-b-lg p-4 shadow-sm min-h-96">
        {activeSubTab === 'queixes' && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <h4 className="font-bold text-slate-800 text-sm">Registre d'Incidències i Reclamacions de l'Hospital</h4>
              
              <div className="relative w-full max-w-sm">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search size={16} className="text-slate-400" />
                </span>
                <input
                  type="text"
                  placeholder="Cerca reclamació per ID o NHC..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm pl-9 pr-4 py-1.5 border border-slate-300 rounded-lg focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Table */}
              <div className="md:col-span-2 border border-slate-200 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50 font-bold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">ID Codi</th>
                      <th className="px-3 py-2">NHC</th>
                      <th className="px-3 py-2">Tipologia</th>
                      <th className="px-3 py-2">Servei</th>
                      <th className="px-3 py-2">Estat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {filteredComplaints.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedComplaint(c)}
                        className={`cursor-pointer transition-colors hover:bg-slate-50 ${
                          selectedComplaint?.id === c.id ? 'bg-blanxart-blue-50/50' : ''
                        }`}
                      >
                        <td className="px-3 py-2 font-mono font-bold text-blanxart-blue-600">{c.id}</td>
                        <td className="px-3 py-2 font-mono">{c.patientNhc}</td>
                        <td className="px-3 py-2 font-semibold capitalize">{c.type}</td>
                        <td className="px-3 py-2">{c.service}</td>
                        <td className="px-3 py-2">
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase border ${
                            c.status === 'resolta' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            c.status === 'en_tramit' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {c.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Action drawer */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between shadow-inner">
                {selectedComplaint ? (
                  <div className="space-y-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Expedient Atenció Pacient</span>
                      <h4 className="font-bold text-slate-800 text-sm mt-0.5">{selectedComplaint.id}</h4>
                      <span className="text-[10px] font-mono text-slate-500">Pacient: {selectedComplaint.patientNhc}</span>
                    </div>

                    <div className="text-xs space-y-1.5 text-slate-600">
                      <div><strong>Canal Entrada:</strong> <span className="capitalize">{selectedComplaint.channel}</span></div>
                      <div><strong>Servei afectat:</strong> {selectedComplaint.service}</div>
                      <div><strong>Gravetat del cas:</strong> {selectedComplaint.severity} / 5</div>
                      <div className="bg-white p-2 border rounded font-serif italic text-slate-700 mt-1 max-h-24 overflow-y-auto">
                        "{selectedComplaint.description}"
                      </div>
                    </div>

                    {/* Show response if already solved */}
                    {selectedComplaint.status === 'resolta' ? (
                      <div className="bg-emerald-50 border border-emerald-200 rounded p-2.5 text-xs text-slate-700 font-serif">
                        <strong>Resposta oficial enviada:</strong> "{selectedComplaint.response}"
                      </div>
                    ) : (
                      <form onSubmit={handleResolveComplaint} className="space-y-2">
                        <label htmlFor="compResponseArea" className="text-[10px] font-bold text-slate-500 uppercase">Resoldre Reclamació (Resposta Oficial)</label>
                        <textarea
                          id="compResponseArea"
                          required
                          rows={3}
                          value={responseVal}
                          onChange={(e) => setResponseVal(e.target.value)}
                          placeholder="Redacta la disculpa o resposta de millora administrativa per enviar al pacient..."
                          className="w-full text-xs p-2 border bg-white rounded focus:ring-1 focus:ring-blanxart-blue-500 font-sans"
                        />
                        <button
                          type="submit"
                          className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-1.5 rounded transition-all"
                        >
                          Enviar Resolució Formal
                        </button>
                      </form>
                    )}

                    {resolveMsg && (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] p-2 rounded flex items-center gap-1">
                        <CheckCircle size={12} className="text-emerald-600 shrink-0 animate-bounce" />
                        {resolveMsg}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-16 text-slate-400 text-xs font-semibold my-auto">
                    Selecciona una reclamació actua de la taula per obrir el seu historial, redactar la resolució d'Atenció al Pacient i arxivar el tancament.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'enquestes' && (
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">PLIR CatSalut: Simulador de Sentiment en Satisfacció d'usuaris</h4>
            <p className="text-xs text-slate-500 font-medium">Revisa les valoracions lliures dels pacients a les enquestes de satisfacció CatSalut (PLIR). El motor analitza paraules clau i determina el sentiment de l'atenció de manera automatitzada.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {[
                  { pacient: 'Jordi V.', comentari: 'L\'atenció d\'infermeria ha estat genial, molt professionals i atents. La planta estava molt neta.' },
                  { pacient: 'Montserrat F.', comentari: 'Massa retard a la sala d\'espera de traumatologia. Vam estar més de tres hores de demora sense cap informació.' },
                  { pacient: 'Marc S.', comentari: 'El menjar de l\'hospital estava molt fred. El metge va ser molt sec amb nosaltres durant l\'alta.' },
                  { pacient: 'Anna P.', comentari: 'Moltes gràcies a tot l\'equip del servei de cardiologia per la seva gran feina en el meu ingrés.' }
                ].map((survey, sIdx) => {
                  const sent = analyzeSentiment(survey.comentari);
                  return (
                    <div key={sIdx} className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 border-b pb-1">
                        <span className="text-xs font-bold text-slate-700">Enquesta PLIR - Pacient: {survey.pacient}</span>
                        
                        <span className={`text-[10px] px-2 py-0.2 rounded font-bold border flex items-center gap-1 uppercase ${sent.color}`}>
                          {sent.icon}
                          {sent.label}
                        </span>
                      </div>
                      <p className="text-xs font-serif italic text-slate-600">"{survey.comentari}"</p>
                    </div>
                  );
                })}
              </div>

              {/* Sentiment rules metadata */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 shadow-inner text-xs space-y-3">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">Com funciona l'anàlisi de sentiment?</span>
                <p className="text-slate-600 leading-relaxed font-semibold">
                  Aquesta eina educativa analitza els patrons semàntics de les enquestes de satisfacció realitzades post-alta. 
                  En detectar verbs/adjectius positius (amables, net, professionals) assigna un badge verd, mentre que si conté queixes de retards, brutedat o demores, adverteix el servei afectat de forma automàtica.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'lf' && (
          <div className="space-y-4">
            <h4 className="font-bold text-slate-800 text-sm">Biblioteca i Validador de Lectura Fàcil (LF)</h4>
            <p className="text-xs text-slate-500 font-medium">Tots els consentiments i guies mèdiques han d'estar adaptats per garantir l'accessibilitat universal de les persones (Lectura Fàcil). Utilitza el validador per comprovar textos i simplificar-los.</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Examples library */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-slate-400 block uppercase mb-1">Documents Model: Original vs Simplificat LF</span>
                {EASY_READ_DOCS.map((doc, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm space-y-2.5">
                    <h5 className="font-bold text-slate-800 text-xs border-b pb-1 flex items-center gap-1">
                      <BookOpen size={12} className="text-blanxart-blue-600" />
                      {doc.titol}
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono leading-relaxed">
                      <div className="bg-red-50/20 border border-red-200 rounded p-2 text-rose-900">
                        <strong className="block text-[9px] text-rose-700 font-bold uppercase mb-1">❌ Text complex oríginal:</strong>
                        {doc.original}
                      </div>

                      <div className="bg-emerald-50/20 border border-emerald-200 rounded p-2 text-emerald-900">
                        <strong className="block text-[9px] text-emerald-700 font-bold uppercase mb-1">✓ Lectura Fàcil adaptada:</strong>
                        {doc.simplificat}
                      </div>
                    </div>

                    <button
                      onClick={async () => {
                        setCustomText(doc.original);
                        await addScore(10);
                        alert('Text carregat correctament al validador d\'accessibilitat. Fes scroll cap a la dreta per comprovar el seu índex Flesch!');
                      }}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[9px] px-2 py-0.5 rounded transition-all ml-auto block"
                    >
                      Analitzar text original
                    </button>
                  </div>
                ))}
              </div>

              {/* Accessibility validator playground */}
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-slate-400 block uppercase mb-1">Àrea de Proves i Validador Flesch Actiu</span>
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  rows={4}
                  placeholder="Escriu o enganxa un text clínic complex aquí per analitzar l'accessibilitat..."
                  className="w-full text-xs p-2 border border-slate-300 rounded bg-slate-50 focus:bg-white font-mono"
                />

                <AccessibilityChecker text={customText} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default PatientCareModule;
