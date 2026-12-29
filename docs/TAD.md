# 🏗️ Technical Architecture Document (TAD) — SIS-DAS Simulator

## Disseny Tècnic i Diagrama d'Arquitectura del Sistema

**Projecte:** SIS-DAS Simulator · Hospital Blanxart  
**Stack:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Dexie.js + Zustand  
**Versió:** 1.2.2 (desembre 2026)

---

## 🧩 1. Visió General de l'Arquitectura

El SIS-DAS Simulator és una **aplicació web client-side (SPA) sense servidor** que funciona íntegrament al navegador de l'usuari. Tota la lògica de negoci, persistència i estat resideix al client, sense cap backend ni API externa.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                              NAVEGADOR                                       │
│                                                                              │
│  ┌─────────────┐  ┌─────────────────────────────┐  ┌────────────────────┐   │
│  │   main.tsx   │  │         App.tsx              │  │   Teacher Mode     │   │
│  │  (entry)     │──│  (routing + sidebar + modals)│──│ (full screen,      │   │
│  │              │  │                             │  │  no student data)   │   │
│  └─────────────┘  │  ┌───────────────────────┐   │  └────────────────────┘   │
│                    │  │ ROLE_ACCESS (rol→mòd)│   │                           │
│                    │  └───────────────────────┘   │                           │
│                    └─────┬────────────────────────┘                           │
│                          │                                                    │
│                          ▼                                                    │
│  ┌──────────────────────────────────────────────────┐                        │
│  │              MÒDULS (Routing per pestanya)        │                        │
│  │                                                  │                        │
│  │  Admissions ─── ClinicalDocs ──── Coding ─────┐  │                        │
│  │       │              │              │          │  │                        │
│  │  CMBDModule ── PatientCare ─── RGPDModule    │  │                        │
│  │       │              │              │          │  │                        │
│  │  BillingModule ── AcademiaModule             │  │                        │
│  │                                                  │                        │
│  └──────────────────────────────────────────────────┘                        │
│                          │                                                    │
│                          ▼                                                    │
│  ┌──────────────────────────────────────────────────┐                        │
│  │            Zustand Store (useAppStore)             │                        │
│  │  (userRole, score, missions, idioma, auditLog)     │                        │
│  └────────────────────┬─────────────────────────────┘                        │
│                       │                                                      │
│                       ▼                                                      │
│  ┌──────────────────────────────────────────────────┐                        │
│  │          Dexie.js (IndexedDB — BlanxartDB)         │                        │
│  │  10 taules: patients, beds, cmbdRecords, missions...│                       │
│  │                 500+ pacients, 1200+ episodis      │                       │
│  └───────────┬──────────────────────────────────────┘                        │
│              │                                                                 │
│              ▼                                                                 │
│  ┌──────────────────────────────────────────────────┐                        │
│  │          Seed (data/generators/seed.ts)            │                        │
│  │  Genera dades sintètiques a la 1a execució         │                        │
│  └──────────────────────────────────────────────────┘                        │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

### 1.1 Flux d'Inicialització

```
1. main.tsx → render(<App />)
2. App.tsx → useEffect: initializeStore() (carrega estat de localStorage)
3. App.tsx → useEffect: patientCount === 0 ? mostra pantalla de seeding
4. Usuari clica "Començar Simulació"
5. handleSeedInit() → seedDatabase() amb barra de progrés
6. Seed complet → dbSeedProgress = -1
7. App detecta studentName? Si no → mostra StudentNamePrompt
8. Finalment → render normal amb sidebar + mòduls
```

### 1.2 Flux de Canvi de Rol

```
1. Usuari clica un rol a la topbar (DAS, metge, infermeria...)
2. setUserRole(newRole) → Zustand
3. useEffect a App.tsx detecta canvi de rol
4. Si activeTab no està a ROLE_ACCESS[newRole] → redirigeix a 'escriptori'
5. Sidebar regenera navegació amb ROLE_ACCESS[newRole]
6. Dashboard canvia títol i descripció segons el rol
```

---

## 🏛️ 2. Estructura de Directoris

```
sis-das-simulator/
├── index.html                    # HTML entry (Vite)
├── package.json                  # Dependències (npm)
├── vite.config.ts                # Vite config: React + Tailwind
├── src/index.css                 # Tailwind 4: @theme amb colors blanxart i fonts
├── tsconfig.app.json             # TypeScript: ES2023, stringent
├── public/
│   ├── manifest.json             # PWA manifest
│   └── manifest.json             # (el Service Worker es genera al build → dist/sw.js)
│   ├── favicon.svg               # Favicon Shield
│   └── icon-192.png / icon-512.png  # PWA icons
└── src/
    ├── main.tsx                  # React entry: createRoot
    ├── App.tsx                   # Root: routing, sidebar, modals (740 línies)
    ├── App.css / index.css       # Global styles + Tailwind imports
    ├── shared/
    │   ├── db/schema.ts           # Dexie DB: 10 taules, tipus CMBD-HA 2026
    │   ├── store/useAppStore.ts   # Zustand: userRole, score, missions, auditLog
    │   └── components/            # Components reutilitzables
    │       ├── CIM10Searcher.tsx  # Cercador CIM-10-ES (jerarquia + cerca)
    │       ├── PatientBanner.tsx  # Capçalera de pacient
    │       ├── BedMap.tsx         # Mapa de 80 llits interactiu
    │       ├── KPIsDashboard.tsx  # Dashboard BI (Recharts)
    │       ├── ClinicalNoteEditor.tsx  # Editor notes per rol
    │       ├── TimelineHCE.tsx    # Timeline clínic cronològic
    │       ├── AnonymizerPanel.tsx # Anonimitzador RGPD
    │       ├── AccessibilityChecker.tsx  # Flesch-Kincaid
    │       └── StudentNamePrompt.tsx # Captura nom alumne
    ├── modules/
    │   ├── admissions/AdmissionsModule.tsx
    │   ├── clinical-docs/ClinicalDocsModule.tsx
    │   ├── coding/CodingModule.tsx     # 6 sub-tabs (GRD, Trap, CSV Export)
    │   │   ├── GRDGrouper.ts           # 51 GRDs (56 prefixos)
    │   │   ├── TrapCases.ts            # 15 trap cases
    │   │   └── CMBDExportCatSalut.ts   # 44 regles
    │   ├── cmbd/CMBDModule.tsx
    │   │   ├── CMBDValidator2026.tsx   # Validador CMBD-HA 2026
    │   │   └── CMBDCases2026.ts        # 10 casos CMBD
    │   ├── patient-care/PatientCareModule.tsx
    │   ├── rgpd/RGPDModule.tsx
    │   ├── gamification/AcademiaModule.tsx
    │   ├── billing/
    │   │   ├── BillingModule.tsx       # 5 sub-tabs
    │   │   └── billingData.ts          # Tarifes, règims, fluxos
    │   └── teacher/TeacherDashboard.tsx
    ├── data/
    │   └── generators/seed.ts   # Dades sintètiques (500 pacients)
    ├── i18n/translations.ts     # CA / ES / EN bàsic (32 claus)
    └── types/                   # (buit — tipus a schema.ts)
```

---

## 🗄️ 3. Capa de Dades: Dexie.js (IndexedDB)

### 3.1 Esquema de Base de Dades

Classe `BlanxartDB` a `shared/db/schema.ts` — estén `Dexie` amb 11 taules:

| Taula | Primary Key | Índexs secundaris | Volum estimat |
|:------|:------------|:------------------|:--------------|
| **patients** | `nhc` (string) | `sip`, `dni`, `nom`, `cognoms` | 500 |
| **beds** | `id` (string) | `status`, `service`, `patientNhc` | 80 |
| **appointments** | `id` (string) | `patientNhc`, `service`, `dateTime`, `priority`, `status` | ~300 |
| **referrals** | `id` (string) | `patientNhc`, `originService`, `status` | ~100 |
| **clinicalDocuments** | `id` (string) | `patientNhc`, `episodeId`, `type`, `archiveStatus` | ~3.500 |
| **cmbdRecords** | `id` (string) | `nhc`, `diagnosticPrincipal` | 800 |
| **missions** | `id` (string) | `dificultat`, `linia`, `estat` | 30 |
| **achievements** | `id` (string) | `desbloquejat` | 20 |
| **complaints** | `id` (string) | `patientNhc`, `status`, `type` | ~100 |
| **auditLogs** | `++id` (auto-increment) | `timestamp`, `userId`, `action` | ~500+ |
| **settings** | `key` (string) | cap | ~5 |

### 3.2 Interfícies Principals (schema.ts)

| Interfície | Camps clau | Notes |
|:-----------|:-----------|:------|
| **Patient** | nhc, sip, dni, nom, cognoms, dataNaixement, sexe, adreça, contacte, mutua, allergies, alertes | Alertes = array de {tipus, descripcio} |
| **CMBDRecord** | nhc, centreCodi, dataIngres, dataAlta, tipusAlta, diagnosticPrincipal, diagnosticsSecundaris[], procedimentPrincipal?, procedimentsSecundaris[], sexe, edatIngres, cpResidencia, pesGRD?, grupGRD? + camps CMBD-HA 2026 | 7 camps nous a v1.2 |
| **Mission** | id, titol, descripcio, dificultat (bronze/plata/or), linia (A/B/C/D/comu), estat (bloquejada/activa/completada), puntuacio, pistes[] | 30 missions en 4 línies |
| **AuditLog** | ++id, timestamp, userId, action (READ/CREATE/UPDATE/DELETE/EXPORT/PRINT/ANONYMIZE), resource, resourceId, details, ip | Motor de gamificació |

### 3.3 Tipus CMBD-HA 2026

| Tipus | Valors |
|:------|:-------|
| `Procedencia2026` | DOMICILI, TRASLLAT_HOSPITAL, CONSULTA_EXTERNA, URGENCIES, QUIROFAN, UCI, SOCIOSANITARI, PRESO |
| `TipusAltaDetallat2026` | DOMICILI, TRASLLAT_HOSPITAL, TRASLLAT_SOCIOSANITARI, HOSPITALITZACIO_DOMICILI, VOLUNTARIA_AMB_RISC, DEFUNCIO, FUGA |
| `GrauDependencia2026` | G0, G1, G2, G3, ND |
| `SituacioEspecial2026` | CAP, VIOLENCIA_MASCLISTA, MENOR_TUTELA, SITUACIO_IRREGULARITAT, SENSIBILITAT_CLINICA |
| `ZBS_VALIDES_CATALUNYA` | ZBS-001 a ZBS-072 (72 zones bàsiques) |
| `ABS_VALIDES_CATALUNYA` | ABS-0001 a ABS-0200 (200 àrees bàsiques) |

---

## 🎭 4. Capa d'Estat: Zustand Store

### 4.1 Estructura de `useAppStore`

```typescript
interface AppState {
  // -- Data --
  userRole: UserRole;                    // 'administratiu' | 'infermeria' | 'metge' | 'DAS' | 'direccio'
  currentScore: number;                  // XP total (punts DAS)
  activeMissionId: string | null;        // Missió activa actual
  activeLanguage: 'ca' | 'es' | 'en';    // Idioma
  easyReadMode: boolean;                 // Mode Lectura Fàcil
  studentName: string | null;            // Nom de l'alumne (persistit a localStorage)

  // -- Actions --
  initializeStore: () => Promise<void>;
  setUserRole: (role: UserRole) => void;
  setActiveMission: (id: string | null) => void;
  setLanguage: (lang: 'ca' | 'es' | 'en') => void;
  toggleEasyReadMode: () => void;
  setStudentName: (name: string) => void;
  addScore: (points: number) => Promise<void>;
  triggerAuditLog: (action: string, resource: string, resourceId: string, details: string) => Promise<void>;
}
```

### 4.2 Persistència

| Dada | Emmagatzematge | Persistència |
|:-----|:---------------|:-------------|
| Estat de sessió (rol, idioma, score) | Zustand (memòria) | Es perd en recarregar |
| Nom de l'alumne | `localStorage` (`sis_das_student_name`) | Persisteix entre sessions |
| Dades clíniques | IndexedDB (Dexie) | Persisteix fins a Reset |
| Missions completades | IndexedDB | Persisteix fins a Reset |

### 4.3 Motor d'Autocompletat de Missions

`triggerAuditLog()` és el cor del sistema de gamificació:

```typescript
triggerAuditLog(action, resource, resourceId, details):
  1. Crea un nou AuditLog a IndexedDB
  2. Obté totes les missions amb estat 'activa'
  3. Per a cada missió, comprova MISSION_AUTOCOMPLETE[]:
     rule.missionId === mission.id
     && rule.resource === resource
     && rule.action === action
     && (!rule.codiMatch || resourceId.includes(rule.codiMatch))
     && (!rule.detailContains || details.toLowerCase().includes(rule.detailContains.toLowerCase()))
  4. Si coincideix → mission.estat = 'completada' + addScore(puntuacio)
  5. Comprova MISSION_UNLOCKS[mission.id] → desbloqueja noves missions
```

---

## 🧩 5. Sistema de Routing i Mòduls

### 5.1 Routing per Pestanyes

`App.tsx` utilitza `useState<activeTab>` per al routing intern (sense React Router):

```typescript
const [activeTab, setActiveTab] = useState<string>('escriptori');

// Render condicional:
{activeTab === 'escriptori' && <Dashboard />}
{activeTab === 'admissions' && <AdmissionsModule />}
{activeTab === 'hce' && <ClinicalDocsModule />}
{activeTab === 'coding' && <CodingModule />}       // 6 sub-tabs interns
{activeTab === 'cmbd' && <CMBDModule />}
{activeTab === 'patientCare' && <PatientCareModule />}
{activeTab === 'rgpd' && <RGPDModule />}
{activeTab === 'academia' && <AcademiaModule />}
{activeTab === 'billing' && <BillingModule />}     // 5 sub-tabs interns
```

### 5.2 Control d'Accés per Rol (`ROLE_ACCESS`)

| Rol | Mòduls visibles |
|:----|:----------------|
| administratiu | admissions, hce, patientCare, rgpd |
| infermeria | hce, patientCare |
| metge | hce, coding, patientCare |
| **DAS** | **admissions, hce, coding, cmbd, patientCare, rgpd, billing, academia** |
| direccio | cmbd, billing, patientCare, rgpd |

La navegació es genera dinàmicament: `Dashboard + ROLE_ACCESS[userRole].map(...)`.

### 5.3 Sub-tabs interns

Alguns mòduls tenen navegació interna amb `useState<subTab>`:

- **CodingModule**: Extractor de Codis | GRD Grouper | Trap Cases | Export CatSalut
- **BillingModule**: CatSalut | Mutualitats | Assegurances | Llista d'Espera | Derivacions
- **CMBDModule**: CMBD Records | Validador CMBD-HA 2026

---

## 🎨 6. Sistema de Disseny (UI/UX)

### 6.1 Colors Corporatius (src/index.css, bloc `@theme`)

| Rol | Color | Hex |
|:----|:------|:----|
| Marca principal | Blanxart Blue | `#004A99` |
| Sostenibilitat | Blanxart Green | `#16A34A` |
| Advertència | Blanxart Orange | `#F59E0B` |
| Error/Seguretat | Blanxart Red | `#DC2626` |
| Fons app | Slate-50 | `#F8FAFC` |
| Sidebar | Slate-900 | `#0F172A` |

### 6.2 Tipografia

- **Text general**: tipografies del sistema (`system-ui`, `-apple-system`, Segoe UI, Roboto) — 10pt a 14pt
- **Codi/monospace**: `ui-monospace`, SFMono-Regular, Menlo, Monaco, Consolas (codis CIM-10-ES, logs, diagnòstics)
- **Mode Lectura Fàcil**: Classe `.lectura-facil` que escala tot + alt contrast

### 6.3 Patrons UI Comuns

- **Targetes d'informació**: bg-white + border + shadow-sm + rounded-lg
- **Botons d'acció**: bg-blanxart-blue-600 → hover:bg-blanxart-blue-700
- **Banner de simulació**: bg-blanxart-red-600 sticky top-0 (sempre visible)
- **Modal**: fixed inset-0 + bg-slate-900/60 backdrop-blur + max-w-lg

### 6.4 Components Reutilitzables

| Component | Ubicació | Funcionalitat |
|:----------|:---------|:--------------|
| `CIM10Searcher` | shared/components | Cercador bilingüe amb jerarquia capítols/blocs, selecció per clic |
| `PatientBanner` | shared/components | Banner amb dades del pacient (NHC, nom, edat, alertes) |
| `BedMap` | shared/components | Mapa de 80 llits en graella 4 plantes × 20 llits |
| `KPIsDashboard` | shared/components | Gràfics Recharts (rendibilitat, ocupació, piràmide edat) |
| `ClinicalNoteEditor` | shared/components | Editor de notes amb 5 plantilles per rol, autenticació per signar |
| `TimelineHCE` | shared/components | Timeline cronològic de documents clínics |
| `AnonymizerPanel` | shared/components | Ofuscació per camp (nom, DNI, telèfon, data) |
| `AccessibilityChecker` | shared/components | Càlcul Flesch-Kincaid adaptat al català |
| `StudentNamePrompt` | shared/components | Input de nom amb persistència a localStorage |

---

## 🎯 7. Gamificació

### 7.1 Sistema de Missions

| Component | Descripció |
|:----------|:-----------|
| **30 missions** | 10 Bronze + 10 Plata + 10 Or, en 4 línies (A/B/C/D) + comunes |
| **Desbloquejos en cadena** | `MISSION_UNLOCKS[]` especifica quina missió desbloqueja quina altra |
| **Autocompletat** | `MISSION_AUTOCOMPLETE[]` connecta AuditLogs amb missions |
| **Requisits de rol** | `MISSION_ROLES[]` especifica quin rol pot completar cada missió |
| **Integració** | `triggerAuditLog()` a cada mòdul activa el motor d'autocompletat |

### 7.2 Assoliments

- 20 assoliments/insígnies amb icones lucide-react
- Criteris de desbloqueig: acumulació de XP, missions completades, mòduls visitats

---

## 📦 8. Eines i Configuració de Build

### 8.1 Vite (vite.config.ts)

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()]
})
```

### 8.2 TypeScript (tsconfig.app.json)

| Parameter | Valor | Raó |
|:----------|:------|:----|
| `target` | es2023 | Compatible amb navegadors moderns |
| `module` | esnext | Bundler mode |
| `noUnusedLocals` | true | Evita codi mort (TS6133) |
| `noUnusedParameters` | true | Evita paràmetres no usats |
| `verbatimModuleSyntax` | true | Imports explícits |
| `jsx` | react-jsx | JSX transform automàtic |

### 8.3 Dependències Principals (package.json)

```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "dexie": "^4.0.0",
    "dexie-react-hooks": "^1.1.0",
    "zustand": "^5.0.0",
    "recharts": "^2.0.0",
    "lucide-react": "^0.0.0",
    "canvas-confetti": "^1.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "vite": "^8.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "@tailwindcss/vite": "^4.0.0",
    "tailwindcss": "^4.0.0"
  }
}
```

---

## 🔄 9. Fluxos Clau de Dades

### 9.1 Flux d'Admissions (MP1515)

```
1. AdmissionsModule → formulari d'ingrés
2. Validació DNI/NIE/CIP → OK
3. db.patients.add(patient) → IndexedDB
4. db.beds.update(bedId, {status: 'ocupat', patientNhc})
5. triggerAuditLog('CREATE', 'patient', nhc, 'Nou ingrés')
6. → MISSION_AUTOCOMPLETE comprova si alguna missió coincideix
```

### 9.2 Flux de Codificació (MP1517/19/20)

```
1. CodingModule → mostra cas clínic
2. Usuari busca codis a CIM10Searcher (bilingüe, jerarquia)
3. Omple extractor: DP + DS + POA + procediments
4. Validador de seqüència → feedback (XP si correcte)
5. triggerAuditLog('UPDATE', 'coding', ...) → missions
```

### 9.3 Flux de Facturació (MP1523)

```
1. BillingModule → selecció GRD + règim + estada
2. calcularFactura(grd, règim, estada):
   - tarifaBase × pesGRD
   - costExtra per outlier
   - penalització per reingrés
   - descompte per estada curta
   - copagament segons règim
3. Visualització desglossada + taula comparativa
```

### 9.4 Flux d'Exportació CMBD (CatSalut)

```
1. CMBDRecord amb 44 regles de validació
2. validarRegistreCatSalut(record) → { valid, errors, avisos, puntuacioQualitat }
3. generarCSV(registres) → string CSV (BOM UTF-8, separador ;)
4. exportarCSV(registres, nomFitxer) → Blob + descàrrega
5. triggerAuditLog('EXPORT', 'cmbd', ...) → +15 XP
```

---

## 🖥️ 10. Teacher Dashboard (Mode Docent)

### 10.1 Activació

- **Mètode 1**: URL `?teacher=true`
- **Mètode 2**: 5 clics al logo de l'Hospital Blanxart (sidebar)

### 10.2 Arquitectura

El Teacher Dashboard renderitza en **mode full-screen** (substitueix tota l'App):

```typescript
if (isTeacherMode) {
  return <TeacherDashboard />;  // Render completament a part
}
```

Sense cap connexió amb les dades d'estudiants reals (no hi ha servidor). L'exportació JSON és l'única via de transferència de dades dels alumnes al docent.

### 10.3 Components

- **Mapa de calor**: Representació visual d'activitat per mòdul (intensitat de color)
- **Termòmetre d'aula**: Percentatge de missions completades respecte al total
- **Exportació JSON**: Botó que genera fitxer JSON amb totes les dades d'activitat

---

## 🧪 11. PWA i Mode Offline

### 11.1 Estratègia offline

El Service Worker el genera el plugin `sisDasServiceWorker()` de `vite.config.ts` (hook `closeBundle`): calcula un hash SHA-256 truncat (12 hex) de tots els fitxers de `dist/` i escriu `dist/sw.js` amb la llista de precache (`sis-das-<hash>`). No hi ha cap `public/sw.js` manual.

| Estratègia | Descripció |
|:-----------|:-----------|
| **Precache** | Tots els fitxers reals del build (`assets/*`, `index.html`, `manifest.json`, icones…) |
| **Navegació SPA** | *network-first* amb fallback a `/index.html` cachejat |
| **`/assets/*`** | *cache-first* amb farciment de caché |
| **Resta** | *cache-first* amb xarxa de reserva |
| **Actualitzacions** | `activate` purga les cachés `sis-das-*` antigues; missatge `SKIP_WAITING` i component `PwaNotice` («Nova versió disponible [Actualitza]» / «Sense connexió · còpia local») |
| **Dades** | IndexedDB local (no cal sincronització) |

Registre: `src/main.tsx` només en producció (`import.meta.env.PROD`).

### 11.2 manifest.json

```json
{
  "lang": "ca",
  "name": "SIS-DAS Simulator · Hospital Blanxart",
  "short_name": "SIS-DAS Blanxart",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#004A99",
  "theme_color": "#004A99"
}
```

Icones: `/favicon.svg` referenciada com a `192x192` i `512x512` amb `purpose` `any` i `maskable`.

---

## ⚠️ 12. Pitfalls Tècnics (Errors Coneguts)

| Error | Causa | Solució |
|:------|:------|:--------|
| **TS6133** (unused var) | `noUnusedLocals: true` | Eliminar imports/variables o prefixar amb `_` |
| **TS2367** (comparació tipus) | `tipusAlta` no inclou `'defunció'` | Cast a string: `'defunció' as string` |
| **TS18048** (opcional .length) | `procedimentPrincipal?.length` | `(procedimentPrincipal ?? '').length` |
| **Syntax errors JS** (navegador) | Coma que falta entre propietats d'objecte | Provar imports mòdul per mòdul amb Playwright |
| **IndexedDB no actualitzada** | seed.ts es carrega una vegada | Reset DB + recàrrega |
| **Cache del navegador** | Vells JS al cache | Hard refresh (Cmd+Shift+R) |
| **Build falla per node_modules** | node_modules és darwin-arm64 | Fer `npm run build` des del Mac |

---

## 📈 13. Mètriques d'Arquitectura

| Mètrica | Valor |
|:--------|:------|
| Línies de codi (App.tsx) | 740 |
| Mòduls de negoci | 8 (Admissions, HCE, Coding, CMBD, PatientCare, RGPD, Academia, Billing) |
| Components compartits | 9 |
| Taules IndexedDB | 11 |
| Tipus CMBD-HA 2026 | 4 enumeracions + 2 vectors de codis |
| Missions gamificades | 30 |
| Rols actius | 5 |
| Dependències npm (directes) | 10 |
| Configuracions de build | 3 (Vite + 2 TSConfig) |