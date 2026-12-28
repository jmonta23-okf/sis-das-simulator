import React, { useState } from 'react';
import { CIM10_CODES, PROCEDIMENT_CODES, NOISE_CIM10_CODES, NOISE_PROCEDIMENT_CODES } from '../../data/generators/seed';
import { Search, FolderTree, AlertCircle, CheckCircle, HelpCircle, Wrench, Stethoscope } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface CIM10SearcherProps {
  onSelectCode?: (code: string) => void;
  activeCode?: string;
  defaultTab?: 'diagnostic' | 'procediment';
}

export const CIM10Searcher: React.FC<CIM10SearcherProps> = ({ onSelectCode, activeCode, defaultTab }) => {
  const [query, setQuery] = useState<string>('');
  const [selectedCodeObj, setSelectedCodeObj] = useState<typeof CIM10_CODES[0] | null>(null);
  const [tab, setTab] = useState<'diagnostic' | 'procediment'>(defaultTab || 'diagnostic');
  const { triggerAuditLog } = useAppStore();

  const currentCodes = [
    ...(tab === 'diagnostic' ? CIM10_CODES : PROCEDIMENT_CODES),
    ...(tab === 'diagnostic' ? NOISE_CIM10_CODES : NOISE_PROCEDIMENT_CODES),
  ].sort((a, b) => a.codi.localeCompare(b.codi)); // ordre tabular CIM-10-MC

  const handleSearch = (val: string) => {
    setQuery(val);
    if (!val) return;
  };

  const filteredCodes = query 
    ? currentCodes.filter(item => 
        item.codi.toLowerCase().includes(query.toLowerCase()) || 
        item.desc.toLowerCase().includes(query.toLowerCase()) || 
        item.descEn.toLowerCase().includes(query.toLowerCase())
      )
    : currentCodes.slice(0, 50); // Llista tabular: mostra 50 codis ordenats

  const handleSelect = async (codeItem: typeof CIM10_CODES[0]) => {
    setSelectedCodeObj(codeItem);
    if (onSelectCode) {
      onSelectCode(codeItem.codi);
    }
    await triggerAuditLog('READ', 'cim10', codeItem.codi, `Cerca i selecció de codi CIM-10-ES: ${codeItem.codi} (${codeItem.desc})`);
  };

  const handleTabSwitch = (newTab: 'diagnostic' | 'procediment') => {
    setTab(newTab);
    setQuery('');
    setSelectedCodeObj(null);
  };

  // Generate simulated hierarchy tree (with auto-fallback per a codis no catalogats)
  const getHierarchy = (item: typeof CIM10_CODES[0]) => {
    const chapterMap: Record<string, string> = {
      Respiratori: 'J00-J99 Malalties del sistema respiratori',
      Cardiologia: 'I00-I99 Malalties de l\'aparell circulatori',
      'Cirurgia General': 'K00-K93 Malalties de l\'aparell digestiu',
      Traumatologia: 'M00-M99 Malalties de l\'aparell locomotor / S00-T88 Traumatismes',
      Pneumologia: 'C00-D49 Neoplàsies',
      Neurologia: 'G00-G99 Malalties del sistema nerviós',
      Ginecologia: 'O00-O9A Embaràs, part i puerperi',
      Pediatria: 'Z00-Z99 Factors que influeixen en l\'estat de salut',
      Digestiu: 'E00-E89 Malalties endocrines, nutricionals i metabòliques',
      'Procediment Ortopèdic': '0 Secció Mèdic-Quirúrgica -> 0SR Substitució Articulacions Inferiors'
    };

    // Mapa de jerarquies precises (per a codis coneguts)
    const blockMap: Record<string, string> = {
      'J15.9': 'J09-J18 Grip i pneumònia -> J15 Pneumònia bacteriana',
      'I50.20': 'I30-I52 Altres formes de cardiopatia -> I50 Insuficiència cardíaca -> I50.20 Insuficiència sistòlica congestiva, no especificada',
      'K35.80': 'K35-K38 Malalties de l\'apèndix -> K35 Apendicitis aguda -> K35.80 No especificada',
      'S72.00': 'S70-S79 Traumatismes del maluc i de la cuixa -> S72 Fractura de fèmur -> S72.00 Fractura de coll de fèmur NEOM',
      'S72.002A': 'S70-S79 Traumatismes del maluc i de la cuixa -> S72 Fractura de fèmur -> S72.00 Coll NEOM -> S72.002 Coll esquerre -> S72.002A Contacte inicial fractura tancada',
      'C34.90': 'C30-C39 Neoplàsies malignes dels òrgans respiratoris -> C34 Neoplàsia de bronquis o pulmó',
      'I63.9': 'I60-I69 Malalties cerebrovasculars -> I63 Infart cerebral',
      'O82': 'O80-O82 Part -> O82 Admissió per part per cesària sense indicació',
      'E11.9': 'E08-E13 Diabetis mellitus -> E11 Diabetis mellitus tipus 2',
      'N39.0': 'N30-N39 Altres malalties de l\'aparell urinari -> N39 Altres trastorns de l\'aparell urinari',
      'M17.9': 'M15-M19 Artrosi -> M17 Gonartrosi (artrosi de genoll)',
      'A09': 'A00-A09 Malalties intestinals infeccioses -> A09 Diarrea i gastroenteritis',
      'J45.909': 'J40-J47 Malalties obstructives cròniques -> J45 Asma',
      'I21.9': 'I20-I25 Malalties isquèmiques del cor -> I21 Infart agut de miocardi',
      'K57.92': 'K55-K64 Altres malalties de l\'intestí -> K57 Diverticulosi',
      'N17.9': 'N17-N19 Insuficiència renal -> N17 Insuficiència renal aguda',
      'G40.909': 'G40-G47 Trastorns episòdics i paroxístics -> G40 Epilèpsia',
      'L03.90': 'L00-L08 Infeccions de la pell -> L03 Cel·lulitis',
      'Z38.00': 'Z30-Z39 Persones en contacte amb serveis -> Z38 Nounats vius (prohibit com a DP al SNS · Fals Amic #1)',
      // Procediments
      '0SRB0J9': '0 Mèdic-Quirúrgica -> 0SR Substitució Articulacions Inf. -> 0SRB Cadera esquerra -> 0SRB0J9 Substitut sintètic cementat',
      '0SRB0JA': '0 Mèdic-Quirúrgica -> 0SR Substitució Articulacions Inf. -> 0SRB Cadera esquerra -> 0SRB0JA Substitut sintètic NO cementat (trampa: qualificador)',
      '0SR90J9': '0 Mèdic-Quirúrgica -> 0SR Substitució Articulacions Inf. -> 0SR9 Cadera dreta -> 0SR90J9 Substitut sintètic cementat (trampa: lateralitat)',
      '0SRC0J9': '0 Mèdic-Quirúrgica -> 0SR Substitució Articulacions Inf. -> 0SRC Genoll dret -> 0SRC0J9 Substitut sintètic cementat (trampa: procediment diferent)'
    };

    // Si el codi té jerarquia al blockMap, la fem servir
    if (blockMap[item.codi]) {
      return {
        capitol: chapterMap[item.cat] || 'Capítol Clínic no catalogat',
        bloc: blockMap[item.codi]
      };
    }

    // Si no té jerarquia al blockMap, la generem automàticament a partir dels prefixos
    const code = item.codi;
    const parts = code.includes('.') ? code.split('.') : [code];
    const autoParts: string[] = [];

    if (code.includes('.')) {
      // Codi de diagnòstic: S72.002A → S72 → S72.0 → S72.00 → S72.002 → S72.002A
      let prefix = parts[0];
      autoParts.push(prefix);
      for (let i = 1; i <= parts.length; i++) {
        const sub = (i < parts.length) ? parts.slice(1, i + 1).join('.') : parts.slice(1).join('.');
        if (sub) {
          prefix = parts[0] + '.' + sub;
          autoParts.push(prefix);
        }
      }
    } else if (code.length >= 2 && code.match(/^[0-9][A-Z]/)) {
      // Codi de procediment: 0SRB0J9 → 0 → 0S → 0SR → 0SRB → ...
      for (let i = 1; i < code.length; i++) {
        autoParts.push(code.substring(0, i));
      }
    } else {
      autoParts.push(`${code.substring(0, 3)}`);
    }

    return {
      capitol: chapterMap[item.cat] || `${item.cat || 'Capítol'} - Jerarquia automàtica`,
      bloc: autoParts.length > 1 ? autoParts[0] + ' -> ' + autoParts.slice(1).join(' -> ') : autoParts[0]
    };
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
      <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
        <FolderTree size={16} className="text-blanxart-blue-600" />
        Buscador i Jerarquia CIM-10-ES (Bilingüe CA/EN)
      </h4>

      {/* Tab Switcher: Diagnòstics / Procediments */}
      <div className="flex gap-1 mb-3">
        <button
          onClick={() => handleTabSwitch('diagnostic')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${
            tab === 'diagnostic'
              ? 'bg-blanxart-blue-600 text-white shadow'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Stethoscope size={12} />
          Diagnòstics CIM
        </button>
        <button
          onClick={() => handleTabSwitch('procediment')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all ${
            tab === 'procediment'
              ? 'bg-purple-600 text-white shadow'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Wrench size={12} />
          Procediments SCP
        </button>
      </div>

      {/* Search Input bar */}
      <div className="relative mb-4">
        <label htmlFor="cim10SearchField" className="sr-only">Cercar codi o descripció CIM-10</label>
        <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search size={16} className="text-slate-400" />
        </span>
        <input
          id="cim10SearchField"
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder={`Escriu codi o terme... (Ex: '${tab === 'diagnostic' ? 'pneumonia, J15.9' : '0SRB0J9, cadera'}')`}
          className={`w-full text-sm pl-9 pr-4 py-2 border rounded-lg bg-slate-50 focus:bg-white focus:ring-2 transition-all ${
            tab === 'diagnostic'
              ? 'border-slate-300 focus:ring-blanxart-blue-500 focus:border-blanxart-blue-500'
              : 'border-slate-300 focus:ring-purple-500 focus:border-purple-500'
          }`}
        />
      </div>

      {/* Grid: Search results + Hierarchy tree */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Results column */}
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          <span className="text-xs font-bold text-slate-500 block mb-1">
            {query
              ? `Resultats (${filteredCodes.length})`
              : tab === 'diagnostic'
                ? 'Diagnòstics freqüents'
                : 'Procediments disponibles'
            }
          </span>

          {filteredCodes.length === 0 ? (
            <div className="text-xs text-slate-500 p-4 bg-slate-50 rounded border text-center">
              Cap codi trobat. Intenta buscar per termes mèdics catalans/anglesos o un codi genèric.
            </div>
          ) : (
            filteredCodes.map((item) => (
              <button
                key={item.codi}
                type="button"
                onClick={() => handleSelect(item)}
                className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all flex items-start justify-between gap-2 hover:bg-slate-50 ${
                  activeCode === item.codi || selectedCodeObj?.codi === item.codi
                    ? 'border-blanxart-blue-500 bg-blanxart-blue-50/50'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <strong className={`font-mono px-1 py-0.5 rounded text-xs ${
                      tab === 'procediment'
                        ? 'bg-purple-50 text-purple-700'
                        : 'bg-blanxart-blue-50 text-blanxart-blue-700'
                    }`}>
                      {item.codi}
                    </strong>
                    <span className="font-bold text-slate-700 truncate">{item.desc}</span>
                  </div>
                  <div className="text-slate-400 italic text-[11px] mt-1 ml-1 truncate">
                    EN: {item.descEn}
                  </div>
                </div>

<div className="shrink-0 flex flex-col items-end gap-1">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                    tab === 'procediment' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {item.cat}
                  </span>
                  {tab === 'procediment' ? (
                    <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      SCP
                    </span>
                  ) : item.validDP ? (
                    <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      DP Vàlid
                    </span>
                  ) : (
                    <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      Secundari
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Hierarchy tree & metadata */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col justify-between">
          {selectedCodeObj ? (
            <div className="space-y-3">
              <div>
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Detalls de codificació</span>
                <h5 className="font-bold text-slate-800 text-sm flex items-center gap-1 mt-0.5">
                  <span className={`font-mono px-1 rounded ${
                    tab === 'procediment' ? 'bg-purple-100 text-purple-700' : 'bg-blanxart-blue-100 text-blanxart-blue-600'
                  }`}>
                    {selectedCodeObj.codi}
                  </span>
                  {selectedCodeObj.desc}
                </h5>
              </div>

              {/* Hierarchy */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">
                  {tab === 'procediment' ? 'Arbre SCP (Procediments)' : 'Arbre de jerarquia oficial'}
                </span>
                <div className="text-[11px] font-mono bg-white border border-slate-200 rounded p-2 text-slate-600 space-y-1 shadow-inner">
                  <div className="text-slate-800 truncate" title={getHierarchy(selectedCodeObj).capitol}>
                    📁 {getHierarchy(selectedCodeObj).capitol}
                  </div>
                  <div className="pl-3 truncate" title={getHierarchy(selectedCodeObj).bloc}>
                    └── 📄 {getHierarchy(selectedCodeObj).bloc}
                  </div>
                  <div className={`pl-6 font-bold ${
                    tab === 'procediment' ? 'text-purple-700' : 'text-blanxart-blue-700'
                  }`}>
                    └── 🎯 {selectedCodeObj.codi} - {selectedCodeObj.desc}
                  </div>
                </div>
              </div>

              {/* Validation notes */}
              <div className={`text-xs rounded p-2 flex items-start gap-2 ${
                tab === 'procediment'
                  ? 'bg-purple-50 border border-purple-200 text-purple-700'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}>
                {tab === 'procediment' ? (
                  <>
                    <Wrench size={14} className="text-purple-600 mt-0.5 shrink-0" />
                    <span><strong>Codi de Procediment CIM-10-SCP:</strong> Aquest codi pertany al sistema de classificació de procediments CIM-10-ES i no és ni DP ni DS; es registra al camp PP del CMBD.</span>
                  </>
                ) : selectedCodeObj.validDP ? (
                  <>
                    <CheckCircle size={14} className="text-emerald-600 mt-0.5 shrink-0" />
                    <span><strong>CatSalut Aprovat:</strong> Aquest codi és admès oficialment com a Diagnòstic Principal d'alta al CMBD.</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={14} className="text-amber-600 mt-0.5 shrink-0" />
                    <span><strong>Restricció de Seqüència:</strong> Codi no indexat com a diagnòstic principal. Ha d'acompanyar una patologia primària causant.</span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-8 text-slate-400 space-y-2 my-auto">
              <HelpCircle size={32} className="stroke-slate-300" />
              <div className="text-xs font-semibold">Selecciona un codi de la llista de l'esquerra per visualitzar el seu arbre de jerarquia i regles de codificació.</div>
            </div>
          )}

          {selectedCodeObj && onSelectCode && (
            <button
              type="button"
              onClick={() => onSelectCode(selectedCodeObj.codi)}
              className="mt-3 w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-bold text-xs py-1.5 rounded transition-colors text-center"
            >
              Confirmar i Assignar codi {selectedCodeObj.codi}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
export default CIM10Searcher;
