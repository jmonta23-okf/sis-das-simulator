# 🏥 SIS-DAS Simulator · Hospital Blanxart

> Simulador del **Sistema d'Informació Sanitari** per al **CFGS de Documentació i Administració Sanitàries (DAS)**. Aplicació web local (offline-first) amb dades 100 % sintètiques.

**🌐 Demo pública:** <https://sis-das-simulator.jmonta23.workers.dev>  
**Repositori:** <https://github.com/jmonta23-okf/sis-das-simulator> · **Issues:** <https://github.com/jmonta23-okf/sis-das-simulator/issues> · **Discussions:** <https://github.com/jmonta23-okf/sis-das-simulator/discussions>

---

## 📚 Documentació

| Document | Descripció |
|:---------|:-----------|
| [`docs/README.md`](docs/README.md) | 📖 Visió general, instal·lació i stack |
| [`docs/MANUAL_USUARI.md`](docs/MANUAL_USUARI.md) | 👤 Manual per a estudiants DAS |
| [`docs/GUIA_DOCENT.md`](docs/GUIA_DOCENT.md) | 🎓 Guia pedagògica per a professors |
| [`docs/WHITE_PAPER.md`](docs/WHITE_PAPER.md) | 📑 Document tècnic de disseny i arquitectura |
| [`docs/RESUM_EXECUTIU.md`](docs/RESUM_EXECUTIU.md) | 📊 Estat d'implementació i full de ruta |
| [`docs/MAPA_COMPETENCIES.md`](docs/MAPA_COMPETENCIES.md) | 🗺️ Relació mòduls ↔ MPs oficials |
| [`docs/FAQS.md`](docs/FAQS.md) | ❓ Preguntes freqüents |
| [`docs/TAD.md`](docs/TAD.md) | 🏗️ Technical Architecture Document |
| [`docs/PRD.md`](docs/PRD.md) | 📋 Product Requirements Document |
| [`docs/CHANGELOG.md`](docs/CHANGELOG.md) | 📋 Historial de versions |
| [`docs/SESSION_LOG.md`](docs/SESSION_LOG.md) | 🗒️ Registre de sessions de treball (Sprints 0–3) |
| [`NOTICE.md`](NOTICE.md) | ⚖️ Nota d'ús de la IA (art. 50 RIA), RGPD i art. 32 TRLPI |
| [`docs/LICENSE-CONTINGUT.md`](docs/LICENSE-CONTINGUT.md) | ⚖️ Llicència CC BY-SA 4.0 (continguts) |
| [`AGENTS.md`](AGENTS.md) | 🤖 Instruccions per a agents que treballin al repo |

---

## 🚀 Execució ràpida

**Requisits:** Node.js `>= 20.19` (recomanat `>= 22.12 LTS`) i npm.

```bash
npm ci                 # instal·la dependències exactes del lockfile
npm run dev            # desenvolupament (http://localhost:5173)
npm run build          # build de producció (genera dist/ i dist/sw.js)
npx vite preview --port 8085 --host 0.0.0.0
```

Consulta a `http://localhost:8085` (o l'URL desplegada).

### Scripts

| Script | Què fa |
|:-------|:-------|
| `npm run dev` | Vite en desenvolupament (sense Service Worker) |
| `npm run build` | `tsc -b` + Vite + plugin `sisDasServiceWorker()` (genera `dist/sw.js` amb hash de versió) |
| `npm run preview` | Serveix `dist/` |
| `npm run lint` | ESLint (objectiu: 0 errors) |
| `npm run lint:fix` | ESLint amb `--fix` |
| `npm test` | Vitest (tests de validadors, esquema d'exportació, pànic RGPD i integritat normativa) |
| `npm run test:watch` | Vitest en mode watch |

### Variables d'entorn (`.env`)

| Variable | Per defecte | Ús |
|:---------|:------------|:---|
| `VITE_TEACHER_PIN` | `1234` | PIN del Teacher Dashboard. **És un bloqueig pedagògic d'UX (client-side), no seguretat criptogràfica.** Tot el que comença per `VITE_` acaba al bundle del navegador. |
| `VITE_DEV_MODE` | `false` | Reservada per a desenvolupament; no afecta el comportament per defecte. |

No hi ha cap secret dins del repo: `.env*` és al `.gitignore`.

---

## 🧩 Què hi ha realment (v1.2.2 · desembre 2026)

| Àrea | Contingut verificat al codi |
|:-----|:-----------------------------|
| Admisions (MP1515) | 500 pacients sintètics (DNI amb lletra de control mòdul 23 i CIP de 14 caràcters), 80 llits en 4 plantes, agendes i derivacions, validació real de DNI/NIE i CIP |
| HCE (MP1518) | 3.500 documents en 1.200 episodis, editor de notes per rol, arxiu passiu, OCR simulat, pla de purgues amb criteris de la **Llei 21/2000** (15/5 anys) i **Llei 41/2002** |
| Codificació (MP1517/19/20) | 39 codis CIM-10-ES (19 diagnòstics + 4 procediments + 16 de soroll), 3 casos d'extracció (+2 de seqüència), 15 Trap Cases, GRD Grouper amb 51 GRDs (56 prefixos), 44 regles CatSalut |
| CMBD i BI (MP1522) | 800 registres, validador CMBD-HA 2026, 10 casos CMBD, dashboards Recharts |
| Facturació (MP1523) | 25 tarifes CatSalut (750–7.861 €), règims MUFACE/ISFAS/MUGEJU/privades, garanties d'espera (45/90/180/365 dies) amb **Decret 354/2002** i **Ordre SLT/102/2015** |
| Atenció al pacient / RGPD / Acadèmia | 150 queixes, enquestes PLIR, validador Flesch-Kincaid, anonimitzador, logs d'auditoria, 30 missions, 20 assoliments, portfolio imprimible + export JSON |
| Rol Actiu | **9 rols** (`administratiu`, `infermeria`, `metge`, `DAS`, `direccio`, `tcai`, `laboratori`, `imatge`, `farmacia`) amb visibilitat de mòduls i autorització documental per rol |
| Teacher Dashboard | Accés amb PIN, sessió a `sessionStorage`, càrrega de JSON (fitxers / enganxat / servidor local), deduplicació, resum CSV agregat, reflexions en desplegable |
| PWA | Service Worker autogenerat al build (precache complet + hash), manifest amb icones 192/512 `any`/`maskable`, tipografies del sistema (cap petició externa) |

**Idioma:** UI principal en **català normatiu**. El selector CA/ES/EN de l'app és bàsic (32 claus a `UI_TRANSLATIONS` + glossari); la traducció integral de tots els mòduls queda pendent de futures versions.

**Accessibilitat:** mode Lectura Fàcil, indicador `:focus-visible` global, contrastos i tancament amb `Escape` als modals. **Auditoria formal (axe/Lighthouse) pendent.**

---

## 📋 Revisió normativa anual

| Àmbit | Referència vigent | Data | Pròxima revisió |
|:------|:------------------|:-----|:----------------|
| Codificació clínica | **CIE-10-ES 6a edició** (gener 2026) | Gen 2026 | Curs 2027-28 |
| Tarifes públiques | **Tarifes CatSalut (referència 2026)** | 2026 | Curs 2027-28 |

- **Node OKF:** `SAD-SIM-01` (SIS-DAS Simulator · Hospital Blanxart), dins el graf `OKF-GRAF-SAD`.
- **Marc legal:** `Ordre EDU/10/2020` (currículum del CFGS DAS) · `LO 3/2022` (ordenació i integració de la FP) · `RD 659/2023` (desplegament del Sistema de FP).
- **Protocol de codificació:** `SAD-TRANSVERSAL-PROTO-02` (V2.1-Segellada) — blindatge anti-al·lucinació CIE-10-ES.

---

## 🔐 Privadesa i RGPD

- Totes les dades viuen al navegador (**IndexedDB**); res no s'envia a cap servidor.
- **Pànic RGPD en 2 passos**: esborra IndexedDB, `localStorage`, `sessionStorage` i les cachés del Service Worker, amb confirmació escrivint `ESBORRAR`.
- L'exportació del portfolio és **pseudonimitzada per defecte** (només codi/àlies) i admet una reflexió de fins a 1.000 caràcters.
- Els JSON d'alumnes **no s'han de pujar a eines d'IA externes**; el servidor opcional `scripts/optional/server_upload.py` només escolta a `127.0.0.1` per defecte.

---

## 🧪 Qualitat

`npx tsc -b` (0 errors) · `npm run lint` (0 errors) · `npm test` (Vitest) · `npm run build` · CI a `.github/workflows/ci.yml` (Node 22).

---

**Llicència:** codi sota **GNU GPL v3.0** (`LICENSE`); documentació i continguts sota **CC BY-SA 4.0** (`docs/LICENSE-CONTINGUT.md`). Vegeu `NOTICE.md` per a l'ús d'IA, RGPD i art. 32 TRLPI.

**Autor:** Josep Montañà Piqué
