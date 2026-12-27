import React, { useState, useEffect } from 'react';
import { db, type AuditLog, type Mission } from './shared/db/schema';
import { seedDatabase } from './data/generators/seed';
import { useAppStore, type UserRole } from './shared/store/useAppStore';
import { useLiveQuery } from 'dexie-react-hooks';
import AdmissionsModule from './modules/admissions/AdmissionsModule';
import ClinicalDocsModule from './modules/clinical-docs/ClinicalDocsModule';
import CodingModule from './modules/coding/CodingModule';
import CMBDModule from './modules/cmbd/CMBDModule';
import PatientCareModule from './modules/patient-care/PatientCareModule';
import RGPDModule from './modules/rgpd/RGPDModule';
import AcademiaModule from './modules/gamification/AcademiaModule';
import BillingModule from './modules/billing/BillingModule';
import AgendaModule from './modules/scheduling/AgendaModule';
import LaboratoryModule from './modules/laboratory/LaboratoryModule';
import QualityModule from './modules/quality/QualityModule';
import PharmacyModule from './modules/pharmacy/PharmacyModule';
import { TeacherDashboard } from './modules/teacher/TeacherDashboard';
import StudentNamePrompt from './shared/components/StudentNamePrompt';
import PanicRgpdButton from './shared/components/PanicRgpdButton';
import PwaNotice from './shared/components/PwaNotice';
import TeacherLogin from './modules/teacher/TeacherLogin';
import { isTeacherSessionActive, endTeacherSession } from './lib/teacherSession';

import { 
  LayoutDashboard, Users, FolderOpen, Binary, BarChart3, 
  MessageSquare, ShieldAlert, Trophy, 
  BookOpen, Info, Languages, Sparkles, Search, Scale, Cpu, User, DollarSign, Calendar, FlaskConical, Pill
} from 'lucide-react';
import { UI_TRANSLATIONS, DAS_GLOSSARY } from './i18n/translations';
import { MISSION_MODULES } from './data/missionRules';
import { useDashboardSummary } from './shared/hooks/useCrossModuleFlows';

// Noms de mòduls per a la UI
const MODULE_LABELS: Record<string, string> = {
  admissions: 'Admissions',
  coding: 'Codificació',
  hce: 'HCE',
  cmbd: 'CMBD',
  rgpd: 'RGPD',
  patientCare: 'Atenció al Pacient',
  academia: 'Acadèmia',
  billing: 'Facturació',
  scheduling: 'Agenda',
  laboratory: 'Laboratori',
  quality: 'Qualitat',
  pharmacy: 'Farmàcia',
};

// Mòduls visibles per a cada rol (tothom veu Dashboard)
const ROLE_ACCESS: Record<string, string[]> = {
  administratiu: ['admissions', 'hce', 'patientCare', 'rgpd', 'scheduling'],
  infermeria: ['hce', 'patientCare'],
  metge: ['hce', 'coding', 'patientCare'],
  DAS: ['admissions', 'hce', 'coding', 'cmbd', 'patientCare', 'rgpd', 'billing', 'academia', 'scheduling', 'laboratory', 'quality', 'pharmacy'],
  direccio: ['cmbd', 'billing', 'patientCare', 'rgpd'],
  tcai: ['admissions', 'hce', 'patientCare', 'rgpd', 'scheduling'],
  laboratori: ['hce', 'laboratory'],
  imatge: ['hce'],
  farmacia: ['hce', 'patientCare', 'pharmacy'],
};

// Icona + descripció per a cada rol
const ROLE_META: Record<string, { icon: string; desc: string }> = {
  administratiu: { icon: '📋', desc: 'Gestió d\'admissions, arxiu HCE i atenció al pacient' },
  infermeria: { icon: '🩺', desc: 'Evolució infermera, registre clínic i cures' },
  metge: { icon: '⚕️', desc: 'Diagnòstics, codificació CIM-10 i prescripció' },
  DAS: { icon: '📊', desc: 'Documentació sanitària: codificació, CMBD, GRD i facturació' },
  direccio: { icon: '🏢', desc: 'KPIs hospitalaris, facturació i supervisió CMBD' },
  tcai: { icon: '🩹', desc: 'Cures auxiliars, registre clínic i atenció al pacient' },
  laboratori: { icon: '🔬', desc: 'Anàlisis clíniques, gestió de mostres i resultats' },
  imatge: { icon: '🩻', desc: 'Diagnòstic per imatge, PACS i informes radiològics' },
  farmacia: { icon: '💊', desc: 'Dispensació de fàrmacs, gestió d\'estoc i receptes' },
};

export const App: React.FC = () => {
  const { 
    userRole, setUserRole, currentScore, activePatientNhc, activeMissionId,
    activeLanguage, setLanguage, easyReadMode, toggleEasyReadMode,
    initializeStore, triggerAuditLog, studentName
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<string>('escriptori');
  const [dbSeedProgress, setDbSeedProgress] = useState<number>(-1); // -1 means already seeded or not started
  const [showGlossary, setShowGlossary] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [showCredits, setShowCredits] = useState(false);
  const [isTeacherMode, setIsTeacherMode] = useState(() => new URLSearchParams(window.location.search).get('teacher') === 'true');
  const [teacherUnlocked, setTeacherUnlocked] = useState(() => isTeacherSessionActive());
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [showTeacherEntry, setShowTeacherEntry] = useState(false);

  // Live queries
  const patientCount = useLiveQuery(() => db.patients.count());
  const auditLogs = useLiveQuery(() => db.auditLogs.reverse().limit(5).toArray()) as AuditLog[] | undefined;
  const activeMission = useLiveQuery(async () => {
    if (!activeMissionId) return null;
    return (await db.missions.get(activeMissionId)) || null;
  }, [activeMissionId]) as Mission | null | undefined;
  const summary = useDashboardSummary();

  // Load store initial data
  useEffect(() => {
    void initializeStore();
  }, [initializeStore]);

  // Tancament amb Escape dels modals (glossari i crèdits)
  useEffect(() => {
    if (!showGlossary && !showCredits) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGlossary(false);
        setShowCredits(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showGlossary, showCredits]);

  // Estat del seed derivat: si la BD és buida i no s'ha començat, mostra el 0%
  if (patientCount === 0 && dbSeedProgress === -1) {
    setDbSeedProgress(0);
  }

  // Redirigeix si el rol actiu no té accés a la pestanya actual
  const accessibleTabs = ROLE_ACCESS[userRole] || [];
  if (activeTab !== 'escriptori' && !accessibleTabs.includes(activeTab)) {
    setActiveTab('escriptori');
  }

  const handleSeedInit = async () => {
    setDbSeedProgress(1);
    try {
      await seedDatabase((p) => {
        setDbSeedProgress(p);
      });
      await triggerAuditLog('CREATE', 'database', 'seed', 'Base de dades IndexedDB inicialitzada i seed carregat amb èxit.');
      setDbSeedProgress(-1);
    } catch (e) {
      console.error(e);
      alert('Error en carregar el seed.');
    }
  };

  const t = UI_TRANSLATIONS[activeLanguage];

  // Render Teacher Mode: ?teacher=true i els 5 clics al logo obren el panell,
  // però abans cal el PIN docent (bloqueig pedagògic d'UX, no seguretat).
  if (isTeacherMode) {
    if (!teacherUnlocked) {
      return (
        <TeacherLogin
          onUnlock={() => setTeacherUnlocked(true)}
          onCancel={() => {
            setIsTeacherMode(false);
            window.history.replaceState({}, '', '/');
          }}
        />
      );
    }
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <header className="bg-slate-900 text-white text-[10px] font-bold py-1.5 px-4 text-center tracking-wider select-none flex items-center justify-center gap-2">
          <ShieldAlert size={14} className="text-amber-400" />
          TEACHER DASHBOARD · SIS-DAS Simulator · Hospital Blanxart
          <button
            onClick={() => {
              endTeacherSession();
              setTeacherUnlocked(false);
              setIsTeacherMode(false);
              window.history.replaceState({}, '', '/');
            }}
            className="ml-4 bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded text-[9px] transition-all"
          >
            Tancar sessió docent
          </button>
        </header>
        <div className="flex-1 p-4 max-w-6xl mx-auto w-full">
          <TeacherDashboard />
        </div>
      </div>
    );
  }

  // Render Onboarding Seeder Screen
  if (dbSeedProgress >= 0) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 text-white font-sans selection:bg-blanxart-blue-500 selection:text-white">
        <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-8 max-w-lg w-full text-center space-y-6 animate-fade-in">
          {/* Logo SVG Shield */}
          <div className="w-20 h-20 bg-blanxart-blue-600 rounded-2xl flex items-center justify-center mx-auto border-2 border-blanxart-blue-400 shadow-lg animate-bounce">
            <svg viewBox="0 0 100 100" className="w-12 h-12 fill-white stroke-white">
              <path d="M50 10 L85 25 L85 60 C85 80 50 95 50 95 C50 95 15 80 15 60 L15 25 Z" fill="none" strokeWidth="6" />
              <path d="M50 25 L50 75 M25 50 L75 50" strokeWidth="10" strokeLinecap="round" />
            </svg>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold tracking-tight">Hospital Comarcal Blanxart</h1>
            <p className="text-blanxart-blue-300 font-bold text-sm uppercase tracking-wider">SIS-DAS Simulator · Entorn Educatiu</p>
          </div>

          <p className="text-slate-400 text-xs leading-relaxed max-w-sm mx-auto font-medium">
            Benvingut/da al Sistema d'Informació Sanitari de simulació per al **CFGS de Documentació i Administració Sanitàries**.
            Per començar les teves pràctiques educatives, premeu el botó següent per carregar el seed de dades locals segures.
          </p>

          {dbSeedProgress === 0 ? (
            <button
              onClick={handleSeedInit}
              className="w-full bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-extrabold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all tracking-wider text-sm flex items-center justify-center gap-2"
            >
              <Sparkles size={16} />
              Començar Simulació (Carregar Seed)
            </button>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-mono font-bold text-slate-300">
                <span>Generant base de dades...</span>
                <span>{dbSeedProgress}%</span>
              </div>
              <div className="w-full bg-slate-700 h-2.5 rounded-full overflow-hidden border border-slate-600">
                <div 
                  className="bg-blanxart-blue-500 h-full transition-all duration-300 rounded-full" 
                  style={{ width: `${dbSeedProgress}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Seeding: 500 pacients, 1200 episodis clínics, 3500 fitxers HCE, 800 CMBDs.
              </div>
            </div>
          )}

          <div className="bg-slate-800 border border-slate-700 text-[10px] text-slate-500 rounded p-2.5 uppercase font-bold text-center">
            🔐 Totes les dades clíniques generades són 100% fictícies i resideixen exclusivament al teu navegador (IndexedDB).
          </div>
        </div>
      </div>
    );
  }

  // Render Student Name Input Screen if not set yet
  if (dbSeedProgress === -1 && patientCount !== undefined && patientCount > 0 && !studentName) {
    return <StudentNamePrompt />;
  }

  return (
    <div className={`min-h-screen bg-slate-50 flex flex-col font-sans select-auto text-slate-950 ${easyReadMode ? 'lectura-facil' : ''}`}>
      {/* 1. Permanent Safety Simulation Banner */}
      <header className="bg-blanxart-red-600 text-white text-[10px] sm:text-xs font-mono font-extrabold uppercase py-1.5 px-4 text-center tracking-wider sticky top-0 z-50 shadow border-b border-blanxart-red-700 select-none flex items-center justify-center gap-1.5">
        <ShieldAlert size={14} className="animate-pulse" />
        ENTORN DE SIMULACIÓ SANITÀRIA EDUCACIONAL · DADES 100% FICTÍCIES · HOSPITAL BLANXART
      </header>

      {/* Avís discret de PWA: nova versió disponible / sense connexió */}
      <PwaNotice />

      {/* 2. Page layout columns */}
      <div className="flex-1 flex flex-col lg:flex-row relative">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 bg-slate-900 text-slate-400 p-4 flex flex-col justify-between border-r border-slate-800 lg:sticky lg:top-8 lg:h-[calc(100vh-32px)]">
          <div className="space-y-6">
            {/* Branding Header */}
            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div 
                className="w-10 h-10 bg-blanxart-blue-600 rounded-lg flex items-center justify-center shrink-0 border border-blanxart-blue-400 shadow-md cursor-pointer"
                onClick={() => {
                  const newCount = logoClickCount + 1;
                  setLogoClickCount(newCount);
                  if (newCount >= 5) {
                    setShowTeacherEntry(true);
                    setLogoClickCount(0);
                  }
                }}
                title={logoClickCount > 0 ? `${5 - logoClickCount} clics per al mode docent` : 'Logo Hospital Blanxart'}
              >
                <svg viewBox="0 0 100 100" className="w-6 h-6 fill-white stroke-white">
                  <path d="M50 10 L85 25 L85 60 C85 80 50 95 50 95 C50 95 15 80 15 60 L15 25 Z" fill="none" strokeWidth="6" />
                  <path d="M50 25 L50 75 M25 50 L75 50" strokeWidth="10" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <h2 className="font-extrabold text-white text-sm leading-tight">H. Blanxart</h2>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Simulator DAS <span className="text-blanxart-blue-400 text-[9px] ml-1">V1.2.0</span></span>
              </div>
            </div>

            {/* Student Profile Card */}
            {studentName && (
              <div className="bg-slate-800/40 border border-slate-800/80 rounded-lg p-3 flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-blanxart-blue-500/20 border border-blanxart-blue-500/30 text-blanxart-blue-300 flex items-center justify-center shrink-0">
                  <User size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Alumne DAS</span>
                  <div className="text-white text-[11px] font-extrabold truncate" title={studentName}>
                    {studentName}
                  </div>
                </div>
              </div>
            )}

            {/* Global Score Panel */}
            <div className="bg-slate-800/50 border border-slate-800 rounded-lg p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center">
                <Trophy size={16} />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Rang Acadèmic</span>
                <span className="font-mono text-xs font-extrabold text-white">{currentScore} Punts DAS</span>
              </div>
            </div>

            {/* Role info badge */}
            <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-2.5 flex items-center gap-2">
              <span className="text-lg shrink-0">{ROLE_META[userRole]?.icon || '👤'}</span>
              <div className="min-w-0">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Rol actiu</span>
                <span className="text-[10px] font-semibold text-slate-300 truncate block" title={ROLE_META[userRole]?.desc}>
                  {userRole.toUpperCase()} — {ROLE_META[userRole]?.desc}
                </span>
              </div>
            </div>

            {/* Navigation menu */}
            <nav className="space-y-1 text-xs font-bold" aria-label="Navegació Principal">
              {[
                { id: 'escriptori', label: t.dashboard, icon: <LayoutDashboard size={14} /> },
                ...ROLE_ACCESS[userRole]?.map(id => ({
                  id,
                  label: MODULE_LABELS[id] || id,
                  icon: {
                    admissions: <Users size={14} />,
                    hce: <FolderOpen size={14} />,
                    coding: <Binary size={14} />,
                    cmbd: <BarChart3 size={14} />,
                    patientCare: <MessageSquare size={14} />,
                    rgpd: <ShieldAlert size={14} />,
                    academia: <Trophy size={14} />,
                    billing: <DollarSign size={14} />,
                    scheduling: <Calendar size={14} />,
                    laboratory: <FlaskConical size={14} />,
                    quality: <Search size={14} />,
                    pharmacy: <Pill size={14} />,
                  }[id] || <div className="w-3.5 h-3.5" />
                })) || []
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md transition-all ${
                    activeTab === item.id 
                      ? 'bg-blanxart-blue-600 text-white shadow-md' 
                      : 'hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Bottom control switches */}
          <div className="space-y-3 pt-4 border-t border-slate-800 mt-6 lg:mt-0">
            {/* Glossary toggle */}
            <button
              onClick={() => setShowGlossary(true)}
              className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-[10px] py-1.5 rounded flex items-center justify-center gap-1 transition-all"
            >
              <BookOpen size={12} />
              Diccionari Glossari DAS
            </button>

            {/* Easy Read toggle */}
            <button
              onClick={toggleEasyReadMode}
              className={`w-full font-bold text-[10px] py-1.5 rounded transition-all flex items-center justify-center gap-1 ${
                easyReadMode 
                  ? 'bg-blanxart-green-600 hover:bg-blanxart-green-700 text-white' 
                  : 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400'
              }`}
            >
              <Info size={12} />
              {easyReadMode ? 'Lectura Fàcil ACTIVA' : 'Activar Lectura Fàcil'}
            </button>

            {showTeacherEntry && (
              <button
                onClick={() => {
                  setIsTeacherMode(true);
                  window.history.replaceState({}, '', '/?teacher=true');
                }}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] py-1.5 rounded transition-all flex items-center justify-center gap-1 animate-pulse"
              >
                <BarChart3 size={12} />
                👨‍🏫 Teacher Dashboard (Mode Docent)
              </button>
            )}

            {/* Pànic RGPD: esborrat complet en 2 passos (diàleg accessible) */}
            <PanicRgpdButton
              label="Reset base de dades"
              className="w-full bg-blanxart-red-600/10 hover:bg-blanxart-red-600 border border-blanxart-red-900/30 hover:border-transparent text-blanxart-red-500 hover:text-white font-bold text-[10px] py-1.5 rounded transition-all"
            />

            {/* Creative Commons License Badge */}
            <div 
              onClick={() => setShowCredits(true)}
              className="mt-4 pt-3 border-t border-slate-800 text-[9px] text-slate-500 font-semibold leading-relaxed text-center select-none cursor-pointer hover:bg-slate-800/40 rounded p-1 transition-colors"
              title="Fes clic per veure la llicència i avisos de col·laboració IA"
            >
              <div className="text-slate-400 font-bold mb-0.5 hover:underline flex items-center justify-center gap-1">
                <Scale size={10} />
                Llicència GPL-3.0 / CC BY-NC-SA
              </div>
              <div>© 2026 Josep Montañà Piqué</div>
              <div className="text-[8px] text-slate-600 mt-1 flex items-center justify-center gap-0.5">
                <Cpu size={8} />
                Col·laboració IA Docent
              </div>
            </div>
          </div>
        </aside>

        {/* Content Box */}
        <main className="flex-1 flex flex-col min-w-0" id="mainContentPanel">
          {/* Topbar navigation widgets */}
          <div className="bg-white border-b border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            {/* Left: greeting or active role switcher */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-500">{t.roleLabel}:</span>
              
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                {(['administratiu', 'metge', 'infermeria', 'DAS', 'direccio', 'tcai', 'laboratori', 'imatge', 'farmacia'] as UserRole[]).map(role => (
                  <button
                    key={role}
                    onClick={() => setUserRole(role)}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase transition-all ${
                      userRole === role 
                        ? 'bg-white text-blanxart-blue-600 shadow-sm' 
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            {/* Middle: Active Mission Alert widget */}
            {activeMission && (
              <div className="bg-amber-50 border border-amber-200 rounded px-3 py-1 flex items-center gap-1.5 max-w-sm animate-pulse">
                <Trophy size={14} className="text-amber-600 shrink-0" />
                <div className="text-[10px] text-amber-800 font-semibold leading-none truncate">
                  🎯 <strong>Missió activa:</strong> {activeMission.titol}
                </div>
              </div>
            )}

            {/* Right: Language switch bar */}
            <div className="flex items-center gap-2">
              <Languages size={14} className="text-slate-400" />
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                {(['ca', 'es', 'en'] as const).map(lang => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase transition-all ${
                      activeLanguage === lang 
                        ? 'bg-white text-slate-800 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Module Content Switch box */}
          <div className="p-4 flex-1">
            {activeTab === 'escriptori' && (
              <div className="space-y-4">
                {/* Greeting hero banner */}
                <div className="bg-gradient-to-r from-blanxart-blue-600 to-blanxart-blue-800 text-white rounded-lg p-5 shadow flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1.5 text-center sm:text-left">
                    <span className="text-[10px] font-bold tracking-wider uppercase text-blanxart-blue-200 bg-blanxart-blue-500 px-2 py-0.5 rounded-full inline-block">{ROLE_META[userRole]?.icon} {userRole.toUpperCase()} · Hospital Blanxart</span>
                    <h2 className="text-xl font-extrabold tracking-tight">{{
                      administratiu: 'Gestió d\'Admissions i Arxiu Clínic',
                      infermeria: 'Control d\'Evolució Infermera i Cures',
                      metge: 'Diagnòstic Clínic i Codificació CIM-10-ES',
                      DAS: 'Documentació Sanitària Integral (CMBD, GRD, Facturació)',
                      direccio: 'Supervisió de KPIs, Facturació i Qualitat CMBD',
                      tcai: 'Cures Auxiliars i Atenció al Pacient',
                      laboratori: 'Anàlisis Clíniques i Gestió de Mostres',
                      imatge: 'Diagnòstic per Imatge i PACS',
                      farmacia: 'Dispensació de Fàrmacs i Gestió d\'Estoc',
                    }[userRole] || 'Hospital Blanxart'}</h2>
                    <p className="text-xs text-blanxart-blue-100 font-medium">{{
                      administratiu: 'Gestiona admissions, arxiu HCE, registre de queixes i protocols RGPD. El teu àmbit: la porta d\'entrada del pacient a l\'hospital.',
                      infermeria: 'Registra evolucions d\'infermeria, signa fulls de cures i col·labora en l\'atenció al pacient. El teu àmbit: el benestar del pacient a planta.',
                      metge: 'Codifica diagnòstics en CIM-10-ES, prescriu tractaments i signa informes d\'alta. El teu àmbit: la precisió diagnòstica i terapèutica.',
                      DAS: 'Controla l\'admissió de pacients, codifica altes en CIM-10-ES, gestiona queixes de seguretat RGPD, i completa el portfolio del cicle.',
                      direccio: 'Supervisa KPIs hospitalaris, analitza facturació per GRD i Garanties, i avalua la qualitat del CMBD. El teu àmbit: la direcció estratègica.',
                      tcai: 'Registra constants vitals, administra cures auxiliars i col·labora en l\'atenció al pacient. El teu àmbit: el confort i benestar del pacient.',
                      laboratori: 'Processa mostres biològiques, valida resultats analítics i gestiona el laboratori clínic. El teu àmbit: la precisió diagnòstica de laboratori.',
                      imatge: 'Realitza proves d\'imatge diagnòstica, gestiona el PACS i col·labora en informes radiològics. El teu àmbit: la visualització del cos humà.',
                      farmacia: 'Dispensa medicació, controla l\'estoc de fàrmacs i assessora sobre receptes. El teu àmbit: la seguretat farmacoterapèutica.',
                    }[userRole] || 'Banc de proves del Simulador Hospitalari DAS.'}</p>
                  </div>

                  {/* Active student indicator badge */}
                  <div className="shrink-0 bg-white/10 border border-white/20 rounded-lg p-3 text-center sm:text-right">
                    <span className="text-[9px] font-bold uppercase text-blanxart-blue-200 block">Usuari Actiu</span>
                    <strong className="text-sm block">{studentName || 'Dra. Puig (DAS-Blanxart)'}</strong>
                    <span className="text-[10px] font-mono text-slate-300">Terminal: 192.168.42.25</span>
                  </div>
                </div>

                {/* Llicència i Advertència IA Callout */}
                <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm select-none">
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
                      <Cpu size={16} />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-amber-900">Llicència GPL-3.0 / CC BY-NC-SA i Desenvolupament IA (Josep Montañà Piqué)</div>
                      <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
                        El codi d'aquest programari és lliure sota la llicència <strong>GNU GPL v3.0</strong>, mentre que la documentació està subjecta a **Creative Commons Reconeixement-NoComercial-CompartirIgual**. Desenvolupat en una aliança col·laborativa <strong>home-màquina (IA)</strong>. Fes clic per revisar els termes de les llicències i el detall de l'avís.
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowCredits(true)}
                    className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-extrabold text-[11px] px-3 py-1.5 rounded shadow-sm transition-all shrink-0 flex items-center gap-1"
                  >
                    <Info size={12} className="text-blanxart-blue-600" />
                    Més detalls i crèdits
                  </button>
                </div>

                {/* Dashboard grid widgets */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Left: quick actions or live logs */}
                  <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-4">
                    <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 border-b pb-2">
                      <LayoutDashboard size={14} className="text-blanxart-blue-600" />
                      Activitat de Traçabilitat (Logs Recents)
                    </h4>

                    <div className="space-y-2">
                      {auditLogs && auditLogs.map((log: AuditLog, idx: number) => (
                        <div key={idx} className="bg-slate-50 border border-slate-200 rounded p-2 text-[10px] font-mono text-slate-600 flex flex-col gap-1 shadow-inner">
                          <div className="flex justify-between text-slate-400 font-bold">
                            <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                            <span className="text-blanxart-blue-600 uppercase font-extrabold">{log.action}</span>
                          </div>
                          <div className="text-slate-800 font-semibold">{log.details}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: quick access dashboard stats */}
                  <div className="md:col-span-2 bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-4">
                    <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 border-b pb-2">
                      <BarChart3 size={14} className="text-blanxart-blue-600" />
                      Indicadors Hospitalaris Actius (Admissions)
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <DashboardTile
                        label="Pacients"
                        value={String(summary.patientCount)}
                        sub="Registrats"
                        color="blue"
                        icon={<Users size={14} />}
                        onClick={() => setActiveTab('admissions')}
                      />
                      <DashboardTile
                        label="CMBD"
                        value={String(summary.cmbdCount)}
                        sub="Registres d'alta"
                        color="emerald"
                        icon={<BarChart3 size={14} />}
                        onClick={() => setActiveTab('cmbd')}
                      />
                      <DashboardTile
                        label="Laboratori"
                        value={`${summary.labOrdersCount} ordres`}
                        sub={`${summary.pendingLabOrders} pendents`}
                        color="orange"
                        icon={<FlaskConical size={14} />}
                        onClick={() => setActiveTab('laboratory')}
                      />
                      <DashboardTile
                        label="Farmàcia actives"
                        value={String(summary.activePrescriptions)}
                        sub={`${summary.suspiciousPrescriptions} alertes`}
                        color={summary.suspiciousPrescriptions > 0 ? 'red' : 'slate'}
                        icon={<Pill size={14} />}
                        onClick={() => setActiveTab('pharmacy')}
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <DashboardTile
                        label="Qualitat"
                        value={String(summary.qualityOpenAlerts)}
                        sub="Alertes obertes"
                        color={summary.qualityOpenAlerts > 0 ? 'amber' : 'emerald'}
                        icon={<ShieldAlert size={14} />}
                        onClick={() => setActiveTab('quality')}
                      />
                      <DashboardTile
                        label="HCE"
                        value={String(summary.clinicalDocsCount)}
                        sub="Documents clínics"
                        color="blue"
                        icon={<FolderOpen size={14} />}
                        onClick={() => setActiveTab('hce')}
                      />
                      <DashboardTile
                        label="Facturació"
                        value={`${summary.pendingInvoicesCount} pendents`}
                        sub={`${summary.pendingInvoicesTotal.toLocaleString()}€`}
                        color="purple"
                        icon={<DollarSign size={14} />}
                        onClick={() => setActiveTab('billing')}
                      />
                      <DashboardTile
                        label="Farmàcia totals"
                        value={String(summary.dispensedPrescriptions)}
                        sub={`${summary.pharmacyAlerts} interaccions`}
                        color={summary.pharmacyAlerts > 0 ? 'red' : 'slate'}
                        icon={<Pill size={14} />}
                      />
                    </div>

                    {/* Active mission widget */}
                    {activeMission ? (
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 shadow-inner flex flex-col sm:flex-row justify-between items-center gap-3">
                        <div className="space-y-1 text-center sm:text-left">
                          <span className="text-[9px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full inline-block">Missió de Curs activa</span>
                          <h5 className="font-extrabold text-slate-800 text-sm mt-1">{activeMission.titol}</h5>
                          <p className="text-[11px] text-slate-500 font-semibold">{activeMission.descripcio}</p>
                        </div>

                        <button
                          onClick={() => {
                            const modul = MISSION_MODULES[activeMission.id] || 'academia';
                            if (modul === 'academia') {
                              setActiveTab('academia');
                            } else {
                              setActiveTab(modul);
                            }
                          }}
                          className="bg-blanxart-blue-600 hover:bg-blanxart-blue-700 text-white font-extrabold text-xs px-4 py-2 rounded shadow transition-all shrink-0"
                        >
                          Anar a {MODULE_LABELS[MISSION_MODULES[activeMission.id] || 'academia']}
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'admissions' && <AdmissionsModule onNavigateToHce={() => setActiveTab('hce')} />}
            {activeTab === 'hce' && <ClinicalDocsModule onNavigateToCoding={() => setActiveTab('coding')} />}
            {activeTab === 'coding' && <CodingModule preSelectedPatientNhc={activePatientNhc || undefined} />}
            {activeTab === 'cmbd' && <CMBDModule />}
            {activeTab === 'patientCare' && <PatientCareModule />}
            {activeTab === 'rgpd' && <RGPDModule />}
            {activeTab === 'academia' && <AcademiaModule />}
            {activeTab === 'billing' && <BillingModule />}
            {activeTab === 'scheduling' && <AgendaModule />}
            {activeTab === 'laboratory' && <LaboratoryModule />}
            {activeTab === 'quality' && <QualityModule />}
            {activeTab === 'pharmacy' && <PharmacyModule />}
          </div>
        </main>
      </div>

      {/* MODAL: DAS Dictionary Glossary */}
      {showGlossary && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-blanxart-blue-600 text-white p-3.5 flex items-center justify-between shrink-0">
              <h4 className="font-bold text-sm flex items-center gap-2">
                <BookOpen size={16} />
                Glossari de Terminologia i Competències DAS (Bilingüe CA/EN)
              </h4>
              <button 
                onClick={() => setShowGlossary(false)}
                className="text-white hover:text-slate-200 font-bold text-lg"
              >
                &times;
              </button>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto flex-1">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search size={14} className="text-slate-400" />
                </span>
                <input
                  type="text"
                  placeholder="Cerca terme en català o anglès..."
                  value={glossaryQuery}
                  onChange={(e) => setGlossaryQuery(e.target.value)}
                  className="w-full text-xs pl-8 pr-4 py-1.5 border border-slate-300 rounded focus:ring-blanxart-blue-500 focus:bg-white"
                />
              </div>

              {/* Glossary list */}
              <div className="space-y-3">
                {DAS_GLOSSARY.filter(item => 
                  item.ca.toLowerCase().includes(glossaryQuery.toLowerCase()) ||
                  item.en.toLowerCase().includes(glossaryQuery.toLowerCase())
                ).map((item, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 rounded p-3 text-xs leading-relaxed space-y-1">
                    <div className="flex items-center justify-between gap-2 border-b pb-1">
                      <strong className="text-blanxart-blue-800 font-bold text-xs">{item.ca}</strong>
                      <span className="text-[10px] text-slate-400 font-bold">{item.module}</span>
                    </div>
                    <div className="font-semibold text-slate-500 font-mono text-[11px]">EN: {item.en}</div>
                    <p className="text-slate-600 text-[11px] font-medium">{item.def}</p>
                  </div>
                ))}
              </div>
            </div>            <div className="bg-slate-50 p-3 border-t text-right shrink-0">
              <button
                onClick={() => setShowGlossary(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs px-4 py-1.5 rounded transition-all"
              >
                Tancar Diccionari
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Credits i Llicència (CC BY-NC-SA i IA) */}
      {showCredits && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in animate-duration-150">
          <div className="bg-white border border-slate-200 rounded-lg shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
            <div className="bg-blanxart-blue-600 text-white p-3.5 flex items-center justify-between shrink-0">
              <h4 className="font-bold text-sm flex items-center gap-2">
                <Scale size={16} />
                Llicència i Col·laboració en el Desenvolupament
              </h4>
              <button 
                onClick={() => setShowCredits(false)}
                className="text-white hover:text-slate-200 font-bold text-lg"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs text-slate-700 leading-relaxed font-medium">
              {/* Llicències section */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2 text-blanxart-blue-800 font-bold text-sm border-b pb-1.5">
                  <Scale size={18} className="text-blanxart-blue-600" />
                  <span>Drets de Llicència i Propietat</span>
                </div>
                
                <div className="space-y-1">
                  <strong className="text-slate-800 block text-xs">💻 Codi (el Motor): GNU GPL v3.0</strong>
                  <p className="text-[11px] text-slate-600">
                    El <strong>codi font del programari</strong> (components React, lògica d'estat, cercador CIM-10-SCP, etc.) és programari lliure sota <strong>GNU GPL v3.0</strong>. Pots modificar-lo, distribuir-lo i estudiar-lo lliurement, amb l'obligació de mantenir el codi obert i compartir les millores sota la mateixa llicència.
                  </p>
                </div>

                <div className="space-y-1 pt-2 border-t border-slate-200">
                  <strong className="text-slate-800 block text-xs">📄 Continguts (l'Ànima): CC BY-NC-SA 4.0 🛡️</strong>
                  <p className="text-[11px] text-slate-600">
                    Els <strong>continguts pedagògics</strong> (500 pacients simulats, 3 casos clínics CIM-10-ES, 30 missions gamificades, diccionari glossari DAS, dades de seed, jerarquies de codificació) estan protegits sota <strong>CC BY-NC-SA 4.0</strong>. Cap editorial, empresa o institució pot comercialitzar, vendre o publicar aquests continguts sense permís exprés de l'autor.
                  </p>
                </div>

                <div className="text-[11px] text-slate-700 font-bold pt-1 border-l-2 border-blanxart-blue-500 pl-2">
                  Autor: Josep Montañà Piqué
                </div>
              </div>

              {/* AI Human-Machine Collaboration warning */}
              <div className="bg-amber-50/50 border border-amber-200 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
                  <Cpu size={18} className="text-amber-600" />
                  <span>Advertència de Col·laboració Home-Màquina (IA)</span>
                </div>
                <p>
                  Aquest sistema d'informació sanitari de simulació educatiu ha estat dissenyat i desenvolupat mitjançant un procés actiu de <strong>col·laboració home-màquina (co-creació amb Intel·ligència Artificial)</strong>.
                </p>
                <p>
                  S'ha utilitzat tecnologia d'intel·ligència artificial com a assistent avançat de programació, optimitzador d'estructures de codi, generador de conjunts de dades clíniques sintètiques (fictícies) i dissenyador de propostes UX/UI. Tot el contingut educatiu, la validació de regles del CMBD de CatSalut, la lògica curricular i la supervisió tècnica general han estat definits, validats i corregits per l'autor humà per garantir la màxima fidelitat formativa i el rigor acadèmic.
                </p>
              </div>

              {/* Disclaimer */}
              <div className="bg-red-50/50 border border-red-200 rounded-lg p-3 text-[10px] text-red-800 space-y-1">
                <div className="font-bold flex items-center gap-1">
                  <ShieldAlert size={12} className="text-red-600" />
                  AVÍS D'ÚS EDUCACIONAL
                </div>
                <p>
                  Totes les dades demogràfiques de pacients, episodis clínics, codis assignats, reclamacions i dades de personal són completament fictícies i han estat simulades amb fins docents per al CFGS en Documentació i Administració Sanitàries. No corresponen a cap cas real ni a cap institució sanitària vigent.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 border-t flex items-center justify-between shrink-0">
              <button
                onClick={() => window.open('/manual-usuari.html', '_blank')}
                className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-600 font-bold text-xs px-3 py-1.5 rounded transition-all flex items-center gap-1.5"
                title="Obre el Manual d'Usuari en una pestanya nova. Des d'allà pots imprimir-lo o desar-lo com a PDF."

              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                📖 Manual d'Usuari
              </button>
              <button
                onClick={() => setShowCredits(false)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs px-4 py-1.5 rounded transition-all"
              >
                Entès
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
const DashboardTile: React.FC<{ label: string; value: string; sub: string; color: string; icon: React.ReactNode; onClick?: () => void }> = ({ label, value, sub, color, icon, onClick }) => {
  const colorMap: Record<string, { bg: string; text: string }> = {
    blue: { bg: 'bg-blanxart-blue-50 border-blanxart-blue-200', text: 'text-blanxart-blue-600' },
    emerald: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-600' },
    orange: { bg: 'bg-orange-50 border-orange-200', text: 'text-orange-600' },
    red: { bg: 'bg-red-50 border-red-200', text: 'text-red-600' },
    amber: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-600' },
    purple: { bg: 'bg-purple-50 border-purple-200', text: 'text-purple-600' },
    slate: { bg: 'bg-slate-50 border-slate-200', text: 'text-slate-600' },
  };
  const c = colorMap[color] || colorMap.slate;
  return (
    <button onClick={onClick} className={`${c.bg} border rounded-lg p-3 text-center shadow-inner hover:shadow-md transition-all cursor-pointer text-center w-full`}>
      <div className="flex items-center justify-center gap-1">
        <span className={`${c.text}`}>{icon}</span>
        <span className="text-[9px] font-bold uppercase tracking-wider block">{label}</span>
      </div>
      <span className={`text-lg font-mono font-extrabold ${c.text} block mt-0.5`}>{value}</span>
      <span className="text-[9px] font-semibold text-slate-500 block">{sub}</span>
    </button>
  );
};
export default App;
