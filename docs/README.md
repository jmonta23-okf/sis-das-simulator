# 🏥 SIS-DAS Simulator · Hospital Blanxart
### Sistema d'Informació Sanitari Educatiu per a estudiants del CFGS Documentació i Administració Sanitàries
**Versió:** 1.2.2 (desembre 2026)

Aplicació web per a l'aprenentatge pràctic dels estudiants de **2n curs del CFGS Documentació i Administració Sanitàries (DAS)** a Catalunya. Funciona **localment (offline-first)** amb dades 100 % sintètiques.

---

## 🚀 Instal·lació i posada en marxa

Funciona **offline-first (PWA)** sense dependències de servidors externs, amb tota la informació emmagatzemada al navegador via **IndexedDB (Dexie.js)**.

### Requisits previs
- **Node.js** `>= 20.19` (recomanat `>= 22.12 LTS`)
- **npm** (inclòs amb Node.js)

### Instruccions ràpides

```bash
npm ci                # dependències exactes del lockfile
npm run dev           # servidor de desenvolupament (port 5173)
# o
npm run build         # build de producció (tsc -b + vite + dist/sw.js)
npx vite preview --port 8085 --host 0.0.0.0
```

Obre `http://localhost:8085` al navegador.

### Variables d'entorn (`.env`)

| Variable | Per defecte | Ús |
|:---------|:------------|:---|
| `VITE_TEACHER_PIN` | `1234` | PIN del Teacher Dashboard (bloqueig pedagògic d'UX client-side, **no** seguretat criptogràfica). Tot el que comença per `VITE_` és públic al bundle. |
| `VITE_DEV_MODE` | `false` | Reservada per a desenvolupament. |

### Qualitat

```bash
npx tsc -b            # 0 errors
npm run lint          # ESLint (0 errors)
npm test              # Vitest
npm run build         # dist/ + dist/sw.js autogenerat
```

---

## 🏗️ Àrees funcionals (13)

| # | Mòdul | MP | Descripció |
|:-:|:------|:--:|:-----------|
| 1 | **👥 Admissions** | MP1515 | 500 pacients sintètics (DNI mòdul 23, CIP 14 caràcters), 80 llits (4 plantes), agenda, derivacions |
| 2 | **📋 HCE** | MP1518 | Timeline clínic (3.500 documents), editor de notes per rol, arxiu passiu, OCR simulat, pla de purgues (Llei 21/2000) |
| 3 | **🔢 Codificació** | MP1517/19/20 | Cercador bilingüe CIM-10-ES (39 codis), extractor de 3 casos (+2 de seqüència), **15 Trap Cases**, GRD Grouper (51 GRDs / 56 prefixos), 44 regles CatSalut |
| 4 | **📊 CMBD** | MP1522 | Formulari CMBD-HA 2026, validador, 10 casos CMBD, dashboards BI |
| 5 | **💰 Facturació** | MP1523 | 25 tarifes CatSalut (750–7.861 €), règims d'assegurança, garanties d'espera (45/90/180/365 dies), derivacions PROA/CSMA/SEM |
| 6 | **💬 Atenció al Pacient** | MP1521 | 150 queixes, enquestes PLIR, validador Lectura Fàcil (Flesch-Kincaid) |
| 7 | **🔒 RGPD** | Transversal | Anonimitzador, logs d'auditoria, NDA, pànic RGPD en 2 passos |
| 8 | **🎓 Acadèmia** | MP1524 | 30 missions, 20 assoliments, portfolio imprimible (PDF via navegador) + export JSON pseudonimitzat (codi/àlies) |
| 9 | **🏢 Rol Actiu** | Transversal | **9 rols** amb visibilitat de mòduls, autorització de documents i requisits de missió |
| 10 | **👨‍🏫 Teacher Dashboard** | — | Accés amb PIN (`?teacher=true` o 5 clics al logo), càrrega de JSON validats, deduplicació, mapa de calor, termòmetre, CSV agregat, reflexions |
| 11 | **♻️ Sostenibilitat** | MP1708 | Pestanya verda al BI: fulls estalviats, arbres i CO₂ a partir de les digitalitzacions |
| 12 | **🛡️ Ciberseguretat** | MP1665 | Missió S6 i alerta de bretxa simulada dins del mòdul RGPD |
| 13 | **📶 PWA** | Transversal | Service Worker autogenerat al build (precache + hash), manifest complet, instal·lable |

### Rol Actiu — implicacions
- **Visibilitat de mòduls**: cada rol veu només els mòduls permesos (`ROLE_ACCESS`).
- **Autorització de documents**: només els rols autoritzats poden signar cada plantilla (amb registre `failed_auth`).
- **Missions per rol**: certes missions requereixen un rol concret.

---

## 🛠️ Stack tecnològic

- **Frontend**: React 19 + TypeScript + Vite 8 (Rolldown) amb `manualChunks`
- **Estils**: Tailwind CSS v4 (`@tailwindcss/vite`, `@theme` a `src/index.css`); tipografies del **sistema** (sense Google Fonts)
- **Estat**: Zustand
- **BD local**: Dexie.js (IndexedDB) — 500 pacients, 1.200 episodis, 3.500 documents
- **Visualització**: Recharts (chunk `vendor-charts`)
- **Validació d'esquemes**: zod (`PortfolioExportV1Schema`, `LegacyStudentExportSchema`)
- **Gamificació**: canvas-confetti, 30 missions, 20 assoliments
- **Idioma**: català normatiu a la UI; selector bàsic CA/ES/EN (`UI_TRANSLATIONS`, 32 claus) — traducció integral pendent
- **PWA**: `vite.config.ts` → `sisDasServiceWorker()` genera `dist/sw.js`; `public/manifest.json` amb icones 192/512 `any`/`maskable`

---

## 🗒️ Historial de treball

Els Sprints 0–3 (neteja base, rigor normatiu, RGPD/zod/PIN, ESLint 0 + PWA + documentació honesta) es documenten a [`SESSION_LOG.md`](SESSION_LOG.md).

---

## 📋 Documents del projecte

| Document | Descripció |
|:---------|:-----------|
| [`TAD.md`](TAD.md) | 🏗️ Technical Architecture Document |
| [`PRD.md`](PRD.md) | 📋 Product Requirements Document |
| [`CHANGELOG.md`](CHANGELOG.md) | 📋 Historial de versions |
| [`WHITE_PAPER.md`](WHITE_PAPER.md) | 📑 Document tècnic de disseny |
| [`MANUAL_USUARI.md`](MANUAL_USUARI.md) | 👤 Manual per a estudiants DAS |
| [`GUIA_DOCENT.md`](GUIA_DOCENT.md) | 🎓 Guia pedagògica |
| [`RESUM_EXECUTIU.md`](RESUM_EXECUTIU.md) | 📊 Estat d'implementació i full de ruta |
| [`MAPA_COMPETENCIES.md`](MAPA_COMPETENCIES.md) | 🗺️ Relació mòduls ↔ MPs oficials |
| [`FAQS.md`](FAQS.md) | ❓ Preguntes freqüents |
| [`LICENSE-CONTINGUT.md`](LICENSE-CONTINGUT.md) | ⚖️ Llicència CC BY-SA 4.0 |
| [`../NOTICE.md`](../NOTICE.md) | ⚖️ Ús d'IA (art. 50 RIA), RGPD i art. 32 TRLPI |

---

## 📄 Llicència i crèdits

- **Codi**: GNU General Public License v3.0 (GPL-3.0) — `LICENSE`
- **Documentació i continguts**: CC BY-SA 4.0 — `LICENSE-CONTINGUT.md`
- **Autor**: Josep Montañà Piqué

Vegeu `NOTICE.md` per a la declaració d'ús d'IA (art. 50 RIA), les mesures RGPD i la política d'avaluació docent.
