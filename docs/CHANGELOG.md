# 📋 CHANGELOG — SIS-DAS Simulator · Hospital Blanxart

**Projecte:** Simulador SIS-DAS (CFGS Documentació i Administració Sanitàries)  
**Autor:** Josep Montañà Piqué  
**Llicència:** GPL-3.0 (Programari) / CC BY-SA 4.0 (Continguts)

Totes les dates són orientatives — el projecte s'ha desenvolupat en sessions iteratives d'agost 2025 a juny 2026.

---

## v1.2.2 — Fixos universals de seguretat, SW Cloudflare, Pànic alumne/global, CSV i RIA 2026/1744 (desembre 2026)

### 🌐 Service Worker Cloudflare-safe
- Codi del SW extret a `src/lib/swSource.ts` (`buildServiceWorkerSource()`), usat per `sisDasServiceWorker()`.
- Precache amb `'/'` (mai `'/index.html'`) i fallback de navegació amb `caches.match('/')` reconstruint respostes redirigides (`hit.redirected`).
- Exclusions de precache: `sw.js`, `_headers`, `_redirects`, `wrangler.json`, `.assetsignore`, `.map` i fitxers ocults.
- Nou `public/_headers` (no-cache per a `/sw.js` i `/index.html`) i icones PNG 192/512 (`any` i `maskable`) generades amb Pillow.

### 📱 PWA
- `PwaNotice` no recarrega la pàgina a la primera visita (`hadController` + `reloadRequested`).

### 🔒 Pànic RGPD alumne/global
- `clearCachesSafe()` esborra només les cachés `sis-das-user-data*` (mai l'app-shell `sis-das-*`).
- `defaultPanicEnv` propaga els errors reals de `deleteIndexedDbSafe` / `clearCachesSafe`.
- Nou `executeStudentPanic()` / `defaultStudentPanicEnv()` (equips compartits): esborra només reflexió, àlies i `auditLogs` del codi actiu. L'esborrat global queda al Teacher Dashboard (PIN) amb `variant="global"`.
- `PanicRgpdButton` amb `useDialogA11y` (focus trap, `Shift+Tab`, Escape, retorn del focus).

### 🧾 CSV segur, codis d'alumne i persistència docent
- `csvCell()` exportat i amb neutralització de fórmules (`=`, `+`, `-`, `@`, `\t`, `\r`, inclosos espais i salts inicials) a totes les cel·les de text del CSV agregat; les mitjanes sense dades mostren `—`.
- Nou `src/lib/studentCode.ts` (`DNI_OR_NIE`, `DIGITS_ONLY`, `NAME_LIKE`) integrat a `StudentNamePrompt` (`role="alert"`) i avisos a `parseStudentExport()`.
- `studentReflectionKey()` normalitza `sis_das_reflection_<CODI>` (majúscules, sense accents).
- Sessions importades del docent a `sessionStorage` (`src/lib/teacherSessions.ts`): sobreviuen a F5; «Netejar dades importades» les esborra.
- Avís ambre a `TeacherLogin` i `TeacherDashboard` si `VITE_TEACHER_PIN` no està definit.
- Terminologia: «pseudonimitzat/da (codi/àlies)» als fluxos d'exportació de l'alumnat.
- Nou `src/lib/urlSafety.ts` (`isSafeHttpUrl`) bloquejant `javascript:` i `data:`.

### ⚖️ NOTICE.md i documentació
- RIA + **Reglament (UE) 2026/1744**: calendari complet (art. 4/5, art. 50, art. 5(1)(ba)–(bb), art. 111(4), Annex III i Annex I).
- Separació **art. 13 TRLPI** (exclusió de normes) i **art. 32 TRLPI** (cita i il·lustració docent).
- Citades les *Orientacions per a l'ús de la intel·ligència artificial als centres educatius* (Departament d'Educació i FP, setembre 2026, CC BY 4.0).
- Versió unificada a **1.2.2**.

---

## v1.2.1 — Alineació CIE-10-ES 2026 i comunitat (desembre 2026)

### 🧾 Codis CIE-10-ES alineats amb la taula oficial 2026 (`cie10es.db`)
- Substitucions pels terminals oficials: `K35.9` → `K35.80`, `O82.0` → `O82`, `I50.2` → `I50.20`/`I50.21`/`I50.22`, `Z52.0` → `Z52.000`, `T74.1` → `T74.11XA`, `E78.0` → `E78.00`, `N18.3` → `N18.30`, `Z51.1` → `Z51.11`, `S06.0` → `S06.0X0A`, `V43.52` → `V43.52XA`.
- PCS: `0QSF0JZ` → `0LRS0JZ` i `0SG00J9` → `0SG00AJ`. Codis de soroll (NOISE) convertits a terminals vàlids.
- **Trap Case #2 reescrit** segons el **Fals Amic #1** del Protocol V2.1: **Z38 prohibit com a DP al SNS espanyol** (bressols ≠ llits; nounat sa sense CMBD; si emmalalteix P05–P96; si sospita descartada Z05.-). `seed.ts`, la regla `EDAT-004` i `GRDGrouper` ho marquen.
- Trap Case #8 manté `T88.6XXA` + `T36.0X5A` **sense Y83/Y84** (efecte advers de fàrmac, no complicació de procediment), amb nota explicativa.

### 🏗️ Infra i comunitat
- Nou `wrangler.jsonc` (Cloudflare Workers, assets estàtics amb fallback SPA) i exclusió de `wrangler.json`/`.assetsignore` del precache del Service Worker.
- `CONTRIBUTING.md` i `.github/ISSUE_TEMPLATE/` (bug, error normatiu o de codi, millora pedagògica).
- `README.md`: demo pública, taula de **revisió normativa anual**, node OKF `SAD-SIM-01` i marc legal (`Ordre EDU/10/2020`, `LO 3/2022`, `RD 659/2023`).
- `NOTICE.md` i `docs/PRD.md`: referències legals i protocol `SAD-TRANSVERSAL-PROTO-02` (V2.1-Segellada).
- Llicència de continguts unificada a **CC BY-SA 4.0** (abans CC BY-NC-SA 4.0).
- Tests de domini nous: TrapCases, 44 regles de `CMBDExportCatSalut`, 10 casos CMBD i `billingData`.

---

## v1.2.0 — Versió estable per a l'aula (desembre 2026)

> Versió publicada (tag `v1.2.0`). Consolida el conjunt funcional de juny (`v1.2.0-rc.1`) i l'enduriment de desembre: seguretat, RGPD real, ESLint 0, PWA offline pura i documentació honesta.

### 🔒 Seguretat i privadesa
- **Pànic RGPD en 2 passos** (diàleg accessible, confirmació `ESBORRAR`): esborra IndexedDB, `localStorage`, `sessionStorage` i cachés del Service Worker.
- **Exportació del portfolio anonimitzada per defecte** (només codi/àlies) amb reflexió metacognitiva opcional (≤ 1.000 caràcters) i esquema **zod** (`PortfolioExportV1Schema`, compatible amb el format llegat).
- **Teacher Dashboard protegit amb PIN** (`VITE_TEACHER_PIN`, sessió a `sessionStorage`), importació validada amb zod, deduplicació per codi, resum CSV agregat i avís de no pujar JSONs d'alumnes a IA externa.
- `server_upload.py` mogut a `scripts/optional/`: bind a `127.0.0.1`, límit 2 MB, CORS restringit i `GET /fitxer/<nom>`.

### 📚 Normativa i rigor
- Purga d'HCE amb **Llei 21/2000** (15/5 anys) i **Llei 41/2002**; garanties d'espera amb **Decret 354/2002** i **Ordre SLT/102/2015** (45/90/180/365 dies).
- Trap Cases corregits (#6 DP C78.7, #12 CIM-10-SCP, #13 sense GRD 999, #14 M84.552A).
- DNI amb lletra real (mòdul 23), NIE X/Y/Z i CIP sintètic de 14 caràcters amb validació al formulari d'ingrés.

### ⚙️ Qualitat i PWA
- **ESLint a 0 errors/0 warnings**; Vitest amb 5 fitxers de tests; CI a GitHub Actions (Node 22).
- **PWA offline pura**: `dist/sw.js` autogenerat al build amb hash de versió, manifest complet, tipografies del sistema (fora Google Fonts), avís de nova versió/sense connexió.
- `manualChunks` per vendors i per àrea (cap chunk > 500 kB).

---

## v1.2.0-rc.1 — Expansió Curricular (Juny 2026)

### 🆕 Nous mòduls

| Mòdul | MP | Descripció |
|:------|:---|:-----------|
| **Facturació Sanitària** | MP1523 | 5 sub-tabs: CatSalut, Mutualitats, Assegurances, Llista d'Espera, Derivacions. Tarifes SISCAT, 6 règims (CatSalut/MUFACE/ISFAS/MUGEJU/Privada/Altres), 25 GRD tarifats, 10 garanties d'espera, 5 fluxos de derivació (PROA/CSMA/SEM/ALTA/CONSULTA) |
| **Sostenibilitat** | MP1708 | Pestanya verda al Dashboard BI. Comptador OCR, càlcul de paper estalviat, arbres equivalents i CO₂ evitat. Gràfic d'evolució temporal per mes (Recharts) |
| **Ciberseguretat** | MP1665 | Missió S6 d'auditoria forense. Anomalia d'accés no autoritzat a HCE des de IP fora de xarxa. Botó de report d'anomalia al RGPDModule (140 XP) |

### 🆕 Noves funcionalitats

- **Sistema de Rol Actiu**: 9 rols (administratiu, infermeria, metge, DAS, direcció, TCAI, laboratori, imatge i farmàcia) amb visibilitat dinàmica de mòduls (`ROLE_ACCESS`), autorització de documents per rol, dashboard personalitzat i requisits de rol per a missions (`MISSION_ROLES`)
- **Teacher Dashboard**: Accés docent protegit amb PIN (`?teacher=true` o 5 clics al logo). Mapa de calor d'activitat, termòmetre d'aula, càrrega de JSON d'alumnes (fitxers, enganxat manual o servidor local), exportació JSON i CSV agregat
- **Dashboard BI**: Gràfics Recharts per a rendibilitat GRD, piràmides d'edat, ocupació hospitalària, nosocomials
- **GRD Grouper** (migració de v1.1): 51 GRDs (56 prefixos) en 10 MDC, pesos, estada mitjana, cost, `PROC_GRD_OVERRIDE` per a procediments quirúrgics
- **Trap Cases** (migració de v1.1): 15 casos amb 14 tipus de parany, nivells Bronze/Plata/Or, normativa referenciada
- **Export CatSalut** (migració de v1.1): 44 regles de validació en 10 categories, puntuació 0-100, generació de CSV amb format oficial

### 🔧 Canvis i millores

- **CMBD-HA 2026**: Afegits camps nous a CMBDRecord (`codiProcedencia`, `tipusAltaDetallat`, `grauDependencia`, `codiZBS`, `codiABS`, `situacioEspecial`) amb tipus enumerats i validació de 7 regles
- **CMBDCases2026**: 10 casos (5 correctes + 5 amb errors) per a pràctiques d'auditoria CMBD
- **Navegació dinàmica**: La sidebar es genera des de `ROLE_ACCESS[userRole]` en lloc de ser estàtica
- **Sistema de Missions Automàtiques**: `triggerAuditLog()` comprova `MISSION_AUTOCOMPLETE[]` i completa missions automàticament
- **Redirecció per rol**: `useEffect` redirigeix al Dashboard si el rol actual no té accés al mòdul actiu
- **Exportació JSON docent**: `exportService.ts` afegeix competències `sostenibilitat` i `errorsPermis`
- **Llicència dual**: Separació formal de `LICENSE` (GPL-3.0) i `LICENSE-CONTINGUT.md` (CC BY-SA 4.0)

### 🐛 Correccions

- **Codis CIM-10-ES**: `I50.0` → `I50.2` (I50.0 no existeix a l'edició 2026). `S72.0` → `S72.002A`. `C34.9` → `C34.90`
- **Procediments (CIE-9-MC → CIM-10-SCP)**: 7 procediments migrats (ex: `81.51` → `0SRB0J9`, `36.06` → `02703Z6`, `99.25` → `3E0433Z`)
- **Procediments eliminats**: 5 codis de proves diagnòstiques (`87.44`, `87.03`, `88.72`, `89.52`, `38.23`) — no van al CMBD
- **Seed.ts**: `S72.00` → `S72.009A`. Duplicat de `0SRB0JA` eliminat
- **GRD**: Càlcul de `grdImpact` corregit (`+0.60` → `+0.2286`)
- **Syntax errors**: Strings amb cometes simples dins de `'...'` corregits a backticks

### 📄 Documentació

- Afegits: `docs/PRD.md` (Product Requirements Document)
- Afegits: `docs/FAQS.md`, `docs/LICENSE-CONTINGUT.md`
- Actualitzats: `docs/README.md`, `docs/MANUAL_USUARI.md`, `docs/GUIA_DOCENT.md`, `docs/RESUM_EXECUTIU.md`
- Actualitzats a v1.2.0 (desembre 2026): `docs/WHITE_PAPER.md` i `docs/MAPA_COMPETENCIES.md`

### 🔮 Pitfalls coneguts (nous a v1.2)

- Anomalia de seguretat estàtica (no es generen noves anomalies automàticament)
- `noUnusedLocals: true` al tsconfig — l'error TS6133 treu el build
- `'defunció'` no és un valor vàlid per a `CMBDRecord.tipusAlta`
- Cercador CIM-10-ES redundant (ja apareix dins Extractor de Codis)

---

## v1.1 — GRD, Trap Cases i Export CatSalut (Abril 2026)

### 🆕 Noves funcionalitats

- **GRD Grouper** (`GRDGrouper.ts`): 51 GRDs (56 prefixos) mapejats per prefix CIM-10-ES, cobreix 10 MDC. Inclou `assignGRD()`, `calcularCost()`, `getAllGRDs()`. Algorisme de prefix més llarg per evitar falsos positius
- **Trap Cases** (`TrapCases.ts`): 15 casos de codificació amb paranys (5 Bronze + 5 Plata + 5 Or). 14 tipus de parany: seqüenciació, gènere, edat, símptoma, complicació, neoplàsia, efecte advers, causes externes, reingrés, COVID, diabetis, nounat, procediment, Z-codi
- **Export CatSalut** (`CMBDExportCatSalut.ts`): 44 regles de validació en 10 categories (FMT, COH, DP, GEN, EDAT, COM, PRO, NEO, CMBD, KPI) amb severitats (CRITIC/MAJOR/MENOR/ADVERTENCIA). Puntuació 0-100, generació de CSV amb format oficial
- **Validador CMBD-HA 2026**: Component React amb 7 regles + mode correcció guiada + temporitzador

### 🔧 Canvis i millores

- Mòdul de Codificació expandit de 3 a 6 sub-tabs: Extractor, GRD, Trap Cases, Export CatSalut
- Integració de missions amb `triggerAuditLog()` per a `addScore()` i `addMissionProgress()`
- Documentació inicial: WHITE_PAPER.md, MANUAL_USUARI.md, GUIA_DOCENT.md, RESUM_EXECUTIU.md, MAPA_COMPETENCIES.md

---

## v1.0 — Primera Versió Estable (Març 2026)

### Components inicials

- **👥 Admissions (MP1515)**: Directori de 500 pacients sintètics amb CIP CatSalut. Formulari d'ingrés amb validació DNI/NIE/CIP. Mapa de 80 llits (BedMap) en 4 plantes. Agendes ambulatòries i derivacions. Impressió de polsera PDF
- **📋 HCE (MP1518)**: Timeline clínic amb documents del pacient. Editor de notes amb 5 plantilles i validació per rol. Pla de purgues (Llei 21/2000). Simulador OCR
- **🔢 Codificació (MP1517/19/20)**: Cercador bilingüe CIM-10-ES (català/anglès). Extractor de 3 casos clínics d'alta complexitat (+2 de seqüència). Validador de seqüència amb impacte econòmic
- **📊 CMBD (MP1522)**: Formulari CMBD bàsic. Dashboards BI (Recharts)
- **💬 Atenció al Pacient (MP1521)**: Armari d'incidències. Enquestes PLIR. Validador d'accessibilitat Flesch-Kincaid
- **🔒 RGPD (Transversal)**: Anonimitzador de dades. Logs d'auditoria. Generador de documents NDA
- **🎓 Acadèmia (MP1524)**: 30 missions (Bronze → Plata → Or) en 4 línies. 20 assoliments/insígnies. Portfolio digital imprimible (PDF des del navegador) i export JSON

### 🔧 Stack inicial

- React 19 + TypeScript + Vite + Tailwind CSS v3 (actualitzat a v4 posteriorment)
- Dexie.js (IndexedDB) — 500 pacients + 1.200 episodis + 3.500 documents HCE
- Zustand (store), Recharts (gràfics), lucide-react (icones)
- PWA amb Service Worker autogenerat al build (precache de `dist/` i hash de versió) i manifest.json complet

### Historial alfa/beta previs

| Versió | Data | Contingut |
|:-------|:-----|:----------|
| **v1.0-alpha** | Oct 2025 | Primer prototip: Admissions + HCE + Codificació bàsica |
| **v1.0-beta** | Gen 2026 | CMBD + RGPD + Acadèmia. Proves a l'aula |
| **v1.0** | Mar 2026 | Primer desplegable estable a aules d'informàtica |

---

## 📈 Resum de Versions

| Versió | Data | Mòduls | Estat |
|:-------|:-----|:-------|:------|
| v1.0-alpha | Oct 2025 | 3 | 🟡 Històric |
| v1.0-beta | Gen 2026 | 6 | 🟡 Històric |
| **v1.0** | **Mar 2026** | 7 | ✅ **Complert** |
| **v1.1** | **Abr 2026** | 9 | ✅ **Complert** |
| **v1.2.0-rc.1** | **Jun 2026** | 11 | ✅ Complert (funcionalitats) |
| **v1.2.0** | **Des 2026** | 13 | ✅ **Complert — versió publicada** |
| v1.3 | Curs 2026-27 (previst) | 13 | 🚧 Planificació |
| v2.0 | 2027-2028 (previst) | 13 | 🔮 Futur |
| v3.0 | 2028-2029 (previst) | 14+ | 🔮 Futur |

---

## 🔜 Propera Versió (v1.3 — curs 2026-27)

### Planificació prevista

- Millores UX/UI basades en feedback de docents del curs 2025-26
- Nous casos clínics per al curs 2026-27
- Actualització de codis CIM-10-ES edició 2026
- 50+ Trap Cases (ampliació)
- Correcció de bugs reportats
- Actualitzar WHITE_PAPER.md i MAPA_COMPETENCIES.md a v1.3