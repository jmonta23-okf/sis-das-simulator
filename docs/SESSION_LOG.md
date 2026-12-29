# SESSION LOG — SIS-DAS Simulator (v1.2.2 · desembre 2026)

Registre compacte de les sessions de treball dels Sprints 0–3. Node Linux 26.12.1; sense `git` al directori fins a la publicació a `jmonta23-okf/sis-das-simulator`.

---

## Sprint 0 — Neteja base, seguretat i arrencatge de tests

- `.gitignore`: `.env*`, `!.env.example`, `**/.DS_Store`, `*.tsbuildinfo`, `*.csv`, `json_rebuts/`, `coverage/`.
- Eliminats `.DS_Store`, `tailwind.config.js` (Tailwind 4 usa `@theme` a `src/index.css`).
- `server_upload.py`: bind a `127.0.0.1`, límit 2 MB, validació JSON, CORS restringit, nom de fitxer sanejat; opt-in `--host/--allow-origin`.
- `package.json`: fora `framer-motion`, `react-router-dom`, `i18next`, `react-i18next` (0 imports); + `vitest`, `zod`, scripts `test`/`test:watch`/`lint:fix`, `engines.node`.
- Primer test: `src/i18n/translations.test.ts` (paritat ca/es/en).
- Verificació: `tsc -b` 0 errors; build 1,3 MB; lint 48 errors / 6 warnings (baseline).

## Sprint 1 — Rigor normatiu, Trap Cases, DNI/CIP reals

- Purga d'HCE: eliminada la cita normativa errònia (residus sanitaris) → **Llei 21/2000** (mod. Llei 16/2010: 15/5 anys) i **Llei 41/2002** (5 anys), amb taula per anys simulats i botó deshabilitat dins termini.
- `LO 5/2000` mantinguda («centres penitenciaris d'adults»).
- Garanties d'espera: **Decret 354/2002** i **Ordre SLT/102/2015**; 45/90/180/365 dies; RD 605/2003 només com a aclariment.
- PRD: **RD 768/2014** (mod. **RD 500/2024**), **CIE-10-ES 6a Edició** (gener 2026) + RD 69/2015, Manual CMBD-HA 2026 / Instrucció 02/2020.
- Trap Cases: #6 (DP C78.7 + DS C18.9, ingrés exclusiu per metàstasi), #12 (**CIM-10-SCP** i mateixa lateralitat 0SRC0J9), #13 (fora GRD 999), #14 (**M84.552A**).
- `src/lib/idValidators.ts`: DNI mòdul 23, NIE X/Y/Z, CIP sintètic de 14 caràcters; `seed.ts` (500 pacients) i `AdmissionsModule` amb validació real i duplicats.
- Tests: `idValidators.test.ts`, `normativeIntegrity.test.ts`. Verificació: 44 tests; build 1,3 MB; lint 48/6.

## Sprint 2 — RGPD real, pànic en 2 passos, zod i Teacher protegit

- `src/lib/panicRgpd.ts` + `PanicRgpdButton.tsx`: esborra IndexedDB, `localStorage`, `sessionStorage` i cachés; diàleg `role="dialog"` amb `Escape` i confirmació `ESBORRAR`.
- `src/lib/exportSchema.ts`: `PortfolioExportV1Schema` + `LegacyStudentExportSchema`, `parseStudentExport`, `sanitizeStudentId`, `dedupeStudents`, `buildAggregatedCsv` (BOM + `;`).
- Portfolio: anonimitzat per defecte, reflexió ≤ 1.000 caràcters persistida a `sis_das_reflection_<CODI>`.
- Accés alumne: «Codi o àlies d'alumne (no escriguis nom i cognoms ni DNI)», avís RGPD.
- Teacher: PIN `VITE_TEACHER_PIN` (sessió `sessionStorage`, «Tancar sessió docent»), import validat amb zod (fitxers/enganxat/xarxa), avís de dades sensibles, dedupe, CSV agregat, reflexions en `<details>`.
- `server_upload.py`: accepta `studentId` i serveix `GET /fitxer/<nom>`.
- `.env.example` no es va poder escriure (quarantena del terminal sobre `.env*`): variables documentades a `README.md` i `AGENTS.md`.
- Tests: `panicRgpd.test.ts`, `exportSchema.test.ts` (5 fitxers, 65 tests). Lint 42/5.

## Sprint 3 — ESLint 0, PWA offline pura, docs honestos i CI

- **ESLint 0 errors / 0 warnings**: refactors sense `eslint-disable` ni `any` (estat derivat durant el render, `useMemo` a `AccessibilityChecker`/`AnonymizerPanel`, `SubTabBtn` a nivell de mòdul, motor CMBD a `cmbdValidation.ts`, `SettingValue` + `settingToText`, tipus `PendingInvoice`, `PortfolioExportV1` viatja a `exportService`).
- Eliminat `UI_TRANSLATIONS.panicConfirm` (32 claus per idioma).
- **PWA**: fora `public/sw.js` i registre inline; `sisDasServiceWorker()` a `vite.config.ts` genera `dist/sw.js` amb hash SHA-256 (12 hex) i precache de tot `dist/`; registre a `src/main.tsx` només en `PROD`; `PwaNotice.tsx` (nova versió / sense connexió); manifest complet (lang `ca`, `start_url`, `scope`, icones 192/512 `any`/`maskable`).
- Fora Google Fonts: tipografies del sistema a `index.css` (`system-ui…`, `ui-monospace…`); `:focus-visible` global; `Escape` als modals de glossari i crèdits.
- `manualChunks` (vendor-react, vendor-db, vendor-charts, vendor-zod, vendor-ui + un chunk per àrea `app-*`): cap chunk > 500 kB (max ~452 kB), sense avís de Vite.
- Docs alineats amb el codi (39 codis CIM-10-ES, 3 casos d'extracció, 51 GRDs, 25 tarifes 750–7.861 €, 9 rols, 44 regles, garanties 45/90/180/365, PIN docent, CSV agregat, i18n i WCAG honestos, sense IPs internes).
- Nous: `NOTICE.md` (art. 50 RIA, RGPD/SAGA, art. 32 TRLPI), `AGENTS.md`, `docs/SESSION_LOG.md`, `.github/workflows/ci.yml`.
- Tests ampliats: `normativeIntegrity.test.ts` comprova que no queda cap IP interna antiga, cap import de tipografies externes, cap xifra inflada de codis CIM-10-ES i cap certificació d'accessibilitat sense auditoria.
- Verificació final: `tsc -b` 0 errors · `lint` 0 · `npm test` verd · `build` OK (< 2 MB, `dist/sw.js` present).

## Sprint v1.2.1 — Alineació CIE-10-ES 2026, demo i comunitat (desembre 2026)

- Validació de tots els codis «correctes / DP / DS actius» de `seed.ts`, `TrapCases.ts` i `CMBDCases2026.ts` contra `cie10es.db` amb `cie10es_validator.py` → **0 `no_existeix`, 0 `incomplet`** (74 codis actius: 59 DxC + 15 PCS).
- Substitucions: K35.9→K35.80, O82.0→O82, I50.2→I50.20/21/22, Z52.0→Z52.000, T74.1→T74.11XA, E78.0→E78.00, N18.3→N18.30, Z51.1→Z51.11, S06.0→S06.0X0A, V43.52→V43.52XA; PCS 0QSF0JZ→0LRS0JZ, 0SG00J9→0SG00AJ; NOISE a terminals vàlids.
- TC#2 reescrit (Fals Amic #1: Z38 prohibit com a DP al SNS); `seed.ts`, regla `EDAT-004` i `GRDGrouper` marcats; TC#8 amb nota Y83/Y84.
- `wrangler.jsonc`, `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/*` (3), README (demo, revisió normativa anual, `SAD-SIM-01`), NOTICE/PRD (`Ordre EDU/10/2020`, `LO 3/2022`, `RD 659/2023`, `SAD-TRANSVERSAL-PROTO-02`), AGENTS (peu Docker + regla anti-al·lucinació), llicència CC BY-SA 4.0.
- Tests de domini nous; versió 1.2.1 a `package.json`, `package-lock.json`, `src/App.tsx`, `presentacio` i capçaleres de documents.
- Verificació: `tsc -b` 0 · `lint` 0/0 · `npm test` verd · `build` OK (< 2 MB, `dist/sw.js` generat).

## Sprint v1.2.2 — Fixos universals de seguretat, SW Cloudflare, Pànic alumne/global, CSV i RIA 2026/1744 (desembre 2026)

- SW: `src/lib/swSource.ts` (`buildServiceWorkerSource`, `isPrecacheExcluded`) + `vite.config.ts`; precache amb `'/'` (0 `'/index.html'`), exclou `_headers`, `_redirects`, `wrangler.json`, `.assetsignore`, `.map` i ocults. `public/_headers` + icones PNG 192/512 (Pillow) i manifest/index.html actualitzats.
- `PwaNotice`: sense recàrrega a la primera visita (`hadController` + `reloadRequested`).
- `panicRgpd.ts`: cachés només `sis-das-user-data*`; `defaultPanicEnv` propaga errors; nou `executeStudentPanic()`; botó amb `useDialogA11y`; variant global només al Teacher Dashboard.
- `exportSchema.ts`: `csvCell()` neutralitza fórmules; mitjana `—` sense dades; avisos de codi a `parseStudentExport()`. Nou `studentCode.ts`, `studentKeys.ts`, `urlSafety.ts`, `teacherSessions.ts`.
- `TeacherDashboard`/`TeacherLogin`/`TeacherUploader`/`StudentNamePrompt`/`AcademiaModule`: persistència a sessionStorage, avisos de PIN per defecte, pseudonimització, contrast i mides de text.
- `NOTICE.md`: RIA + Reglament (UE) 2026/1744, separació art. 13/32 TRLPI, Orientacions IA 2026, Pànic alumne/global.
- Versió 1.2.2 a package.json, package-lock, App, presentació i capçaleres; CHANGELOG i SESSION_LOG.
- Tests nous: `serviceWorker.test.ts`, `studentCode.test.ts`, `urlSafety.test.ts`, ampliació de `panicRgpd.test.ts` i `exportSchema.test.ts`.
- Verificació: `tsc -b` 0 · `lint` 0/0 · `npm test` verd · `build` OK (sense avisos > 500 kB).
