# 📋 Product Requirements Document (PRD) — SIS-DAS Simulator

## Visió del Producte i Full de Ruta

**Projecte:** SIS-DAS Simulator · Hospital Blanxart  
**Autor:** Josep Montañà Piqué  
**Llicència:** GPL-3.0 (Programari) / CC BY-SA 4.0 (Continguts)  
**Versió PRD:** 1.2.1 (desembre 2026)  
**Versió Producte:** v1.2.1 (desembre 2026) · 13 àrees funcionals

---

## 🚀 1. Elevator Pitch

> **SIS-DAS Simulator** és un hospital virtual interactiu que permet als estudiants de **CFGS en Documentació i Administració Sanitàries** aprendre fent: gestionar admissions, codificar diagnòstics CIM-10-ES, facturar al CatSalut i auditar CMBD — tot des del navegador, sense instal·lació, amb gamificació i feedback immediat.

---

## 🧠 2. Product Vision

Ser la plataforma de simulació sanitària de referència per a la Formació Professional a Espanya: un entorn **realista, gamificat i offline-first** on els estudiants DAS desenvolupin les competències tècniques del seu àmbit professional sense risc per a dades reals de pacients.

### Principis Directors

| Principi | Descripció |
|----------|------------|
| **Realisme professional** | Cada mòdul replica un sistema d'informació sanitari real (SIS) amb fluxos, formularis i restriccions autèntiques |
| **Seguretat pedagògica** | L'error no té conseqüències reals — l'aprenentatge es fa en un entorn simulat amb feedback normatiu |
| **Gamificació significativa** | Les missions i assoliments són eines de motivació, no un fi. Cada missió correspon a una competència curricular |
| **Accessibilitat total** | Funciona offline, en qualsevol aula d'informàtica, sense servidor ni connexió a Internet |
| **Millora contínua** | El producte evoluciona amb el currículum DAS i amb el feedback de docents i alumnes |

---

## 🎯 3. Objectius del Producte

### 3.1 Objectius Estratègics

| ID | Objectiu | Mètrica d'èxit |
|:---|:---------|:---------------|
| O1 | Cobrir el 100% dels mòduls professionals (MP) del CFGS DAS amb un mòdul de simulació corresponent | Mapa de competències complet (11/11 MPs) |
| O2 | Millorar la preparació pràctica dels alumnes per a les seves FCT i la incorporació laboral | Reducció del temps de formació inicial en 30% segons feedback d'empreses |
| O3 | Facilitar la tasca docent eliminant la correcció manual d'exercicis de codificació | Teacher Dashboard amb exportació automàtica d'avaluacions |
| O4 | Fomentar la competència digital i el pensament crític en entorns sanitaris | Missions de detecció d'errors + trap cases completades |

### 3.2 Objectius Funcionals per Versió

| Fase | Versió | Objectiu |
|:----|:-------|:---------|
| ✅ Complert | v1.0 | Nucli operatiu: Admissions, HCE, Codificació, CMBD bàsic |
| ✅ Complert | v1.1 | GRD Grouper, Export CatSalut, Trap Cases |
| ✅ Complert | v1.2.0 | Facturació MP1523, Sostenibilitat MP1708, Ciberseguretat MP1665, Rol actiu, Dashboard BI |
| 🚧 Previst | v2.0 | Farmàcia MP1524, Connexió amb serveis externs MCP, SNOMED CT, LOINC |
| 🔮 Futur | v3.0 | Mode multijugador, Intel·ligència artificial per generació automàtica de casos |

---

## 🧑‍🎓 4. Públic Objectiu i Persones d'Usuari

### 4.1 Perfils Primaris

| Perfil | Descripció | Necessitats clau |
|:-------|:-----------|:-----------------|
| **Estudiant DAS** | Alumne de 1r o 2n curs del CFGS DAS (16-30 anys). Nivell digital mitjà-alt | Practicar en un entorn segur, rebre feedback immediat, veure el progrés |
| **Docent DAS** | Professor/a de Formació Professional (especialitat en documentació sanitària) | Supervisar 30+ alumnes, detectar mancances grupals, avaluar competències |
| **Centre educatiu** | Direcció/coordinació de cicles formatius | Complir el currículum oficial, traçar l'aprenentatge, justificar la inversió |

### 4.2 Perfils Secundaris

| Perfil | Descripció | Cas d'ús |
|:-------|:-----------|:---------|
| **Alumne en FCT** | Estudiant DAS en pràctiques en centre sanitari real | Familiarització prèvia amb sistemes SIS |
| **Professional DAS** | Tècnic/a DAS en exercici (actualització) | Repàs de normativa, nous codis CIM-10-ES |
| **Altres cicles** | Alumnes de TCAI, farmàcia o ciberseguretat | Mòduls específics corresponents als seus currículums |

---

## ❓ 5. Problema i Oportunitat

### 5.1 Problema Actual

1. **Bretxa teoria-pràctica**: Els alumnes DAS aprenen normativa de codificació i CMBD en paper, però no toquen un SIS real fins a les FCT
2. **Alt cost de l'error**: Els sistemes hospitalaris reals no admeten pràctiques d'alumnes sense supervisió constant
3. **Falta d'eines d'avaluació massiva**: Un docent amb 30 alumnes no pot revisar manualment 300 codis CIM-10-ES
4. **Desconnexió curricular**: Cada MP s'imparteix per separat; els alumnes no veuen com Admissions + HCE + Codificació + Facturació formen un flux continu
5. **Motivació decreixent**: Les metodologies tradicionals no aprofiten el potencial de gamificació per a matèries tècniques

### 5.2 Oportunitat

| Factor | Oportunitat |
|:-------|:------------|
| **Currículum DAS** | Els títols LOE (RD 768/2014, modificat pel RD 500/2024) requereixen pràctiques en entorns reals o simulats |
| **Competència digital docent** | Marc CDD (Competència Digital Docent) exigeix eines TAC al 100% |
| **Offline-first** | Moltes aules d'informàtica tenen connectivitat limitada — PWA resol el problema |
| **Codificació CIM-10-ES** | L'edició 2026 canvia anualment; eina actualitzable sense cost de llicències |
| **Gamificació** | Duolingo ha demostrat que la gamificació multiplica la retenció en àrees tècniques |

---

## 📐 6. Abast del Producte

### 6.1 Dins de l'Abast (In Scope)

| Àrea | Descripció |
|:-----|:-----------|
| Simulació SIS | Hospital comarcal amb 80 llits, 500 pacients sintètics, 4 plantes |
| 11 Mòduls Professionals | Admissions, HCE, Codificació, CMBD, Facturació, Atenció al Pacient, RGPD, Acadèmia, Sostenibilitat, Ciberseguretat, Rol Actiu |
| Codificació CIM-10-ES | Cercador, extractor, GRD grouper, trap cases, exportació CSB CatSalut |
| Gamificació | 30 missions, 20 assoliments, portfolio, XP, nivells, desbloquejos |
| Avaluació docent | Teacher Dashboard, mapa de calor, termòmetre d'aula, exportació d'informes |
| Offline-first | PWA amb IndexedDB, funcionament complet sense connexió |
| Rol actiu | 9 rols amb visibilitat de mòduls i permisos dinàmics |
| Català integral | Tota la interfície en català normatiu (opcionalment ES/EN) |

### 6.2 Fora de l'Abast (Out of Scope)

| Àrea | Raó |
|:-----|:----|
| HCE amb pacients reals | Dades sintètiques per seguretat i RGPD |
| Integració amb HIS reals (SAP, HP-HCIS) | Cost de llicència i complexitat tècnica |
| Intel·ligència Artificial generativa (v1.x) | Complexitat addicional, reservat per a v3.0 |
| Mode multijugador sincronitzat | Requereix servidor central (v3.0) |
| Mòdul de Farmàcia (MP1525) | No forma part del currículum DAS |
| App mòbil nativa | PWA és suficient per a l'ús educatiu |

---

## 👤 7. Històries d'Usuari

### 7.1 Històries Prioritaries (MVP)

| ID | Com a... | Vull... | Per a... | Prioritat |
|:---|:---------|:--------|:---------|:----------|
| US01 | Estudiants DAS | Ingressar un pacient amb les seves dades administratives | Practicar el flux d'admissions del MP1515 | P0 |
| US02 | Estudiants DAS | Buscar i seleccionar codis CIM-10-ES per a diagnòstics i procediments | Aprendre a navegar el diccionari CIM | P0 |
| US03 | Estudiants DAS | Extreure el diagnòstic principal, secundaris i POA d'un cas clínic | Practicar el perfil del document CMBD (MP1519) | P0 |
| US04 | Estudiants DAS | Rebre feedback immediat sobre si la codificació és correcta o no | Corregir errors a l'instant | P0 |
| US05 | Docents DAS | Veure un mapa de calor de l'activitat dels meus alumnes | Identificar qui necessita suport addicional | P0 |
| US06 | Estudiants DAS | Completar missions i guanyar XP | Mantenir la motivació al llarg del curs | P0 |

### 7.2 Històries Secundàries

| ID | Com a... | Vull... | Per a... | Prioritat |
|:---|:---------|:--------|:---------|:----------|
| US07 | Estudiants DAS | Canviar de rol (administratiu/metge/DAS) | Entendre les responsabilitats de cada perfil | P1 |
| US08 | Estudiants DAS | Fer un reset de la base de dades i començar de zero | Repetir exercicis sense contaminació de dades | P1 |
| US09 | Docents DAS | Exportar les notes i el progrés dels alumnes en JSON/CSV | Incorporar-ho al meu sistema d'avaluació | P1 |
| US10 | Estudiants DAS | Accedir al portfolio amb totes les missions completades | Mostrar el meu progrés al docent | P1 |
| US11 | Docents DAS | Configurar el nivell de dificultat dels casos clínics | Adaptar el simulador al nivell del meu grup | P2 |
| US12 | Estudiants DAS | Veure la factura associada a un GRD | Entendre la connexió codificació-facturació (MP1523) | P1 |

---

## ⚙️ 8. Requisits Funcionals per Mòdul

| Mòdul | ID | Requisit | Prioritat |
|:------|:---|:---------|:----------|
| **Admissions** | RF01 | Formulari d'ingrés amb validació DNI/NIE/CIP | P0 |
| | RF02 | Mapa interactiu de 80 llits (BedMap) en 4 plantes | P0 |
| **HCE** | RF03 | Timeline clínic cronològic amb multi-document | P0 |
| | RF04 | Editor de notes clíniques amb 5 plantilles per rol | P0 |
| **Codificació** | RF05 | Cercador CIM-10-ES amb jerarquies (capítols, blocs) | P0 |
| | RF06 | Extractor de codis de 3 casos clínics d'alta complexitat (+2 de seqüència) | P0 |
| | RF07 | GRD Grouper amb 50+ GRDs, pesos i càlcul de cost | P1 |
| | RF08 | 15 Trap Cases amb normativa oficial referenciada | P1 |
| **CMBD** | RF09 | Formulari CMBD-HA 2026 amb camps oficials | P0 |
| | RF10 | Exportació CSV format CatSalut amb validació (44 regles) | P1 |
| | RF11 | 10 casos CMBD (5 correctes + 5 amb errors) per a auditoria | P1 |
| **Facturació** | RF12 | Calculadora de tarifes GRD per règim d'assegurança | P1 |
| | RF13 | Simulació de llista d'espera amb garanties SISCAT | P1 |
| **Atenció al Pacient** | RF14 | Armari d'incidències amb registre de queixes | P1 |
| | RF15 | Validador d'accessibilitat (Flesch-Kincaid català) | P2 |
| **RGPD** | RF16 | Anonimitzador de dades amb ofuscació per camp | P0 |
| | RF17 | Logs d'auditoria amb alertes de bretxa de seguretat | P1 |
| **Acadèmia** | RF18 | 30 missions gamificades amb desbloquejos en cadena | P0 |
| | RF19 | 20 assoliments/insígnies amb criteris de desbloqueig | P1 |
| | RF20 | Portfolio digital exportable amb progrés acumulat | P1 |
| **Rol Actiu** | RF21 | Selecció de 9 rols amb visibilitat dinàmica de mòduls | P1 |
| **Dashboard BI** | RF22 | Gràfics de rendibilitat GRD, ocupació, nosocomials | P1 |
| **Sostenibilitat** | RF23 | Comptador OCR amb càlcul d'impacte ambiental | P2 |
| **Ciberseguretat** | RF24 | Missió S6 amb detecció d'anomalia de seguretat | P2 |
| **Teacher Dashboard** | RF25 | Mode docent ocult amb mapa de calor i termòmetre d'aula | P1 |
| | RF26 | 3 vies de càrrega d'alumnes (fitxers JSON, enganxat manual, servidor local) | P1 |

---

## 🛡️ 9. Requisits No Funcionals

| ID | Categoria | Requisit | Acceptació |
|:---|:----------|:---------|:-----------|
| RNF01 | Rendiment | Càrrega inicial < 3s en connexió 4G | Lighthouse Performance > 80 |
| RNF02 | Rendiment | Cerca CIM-10-ES < 500ms sobre 39 codis locals | Timer de cerca al cercador |
| RNF03 | Offline | Funcionalitat completa sense connexió a Internet | PWA amb Service Worker |
| RNF04 | Persistència | 500 pacients, 1200 episodis, 3500 documents HCE a IndexedDB | Seed amb dades sintètiques |
| RNF05 | Compatibilitat | Chrome, Firefox, Edge, Safari (versions darrers 2 anys) | Testing cross-browser |
| RNF06 | Seguretat | Zero dades reals de pacients (totes sintètiques) | Audit d'origen de dades |
| RNF07 | Accessibilitat | Mode Lectura Fàcil (lletra gran, alt contrast) | Validador Flesch-Kincaid |
| RNF08 | Mantenibilitat | Codi modular amb tipat TypeScript estricte | `noUnusedLocals: true` al tsconfig |
| RNF09 | Internacionalització | UI principal en català normatiu; selector bàsic CA/ES/EN (32 claus) | Traducció integral pendent |
| RNF10 | Actualització de dades | Codis CIM-10-ES actualitzables sense rebuild complet | Fitxers de dades separats de la UI |

---

## 🗺️ 10. Mapa de Mòduls vs Mòduls Professionals (MP)

| Mòdul Simulador | MP | Curs | Hores | Estat |
|:----------------|:---|:----|:------|:------|
| Admissions | MP1515 Gestió de Pacients | 1r | 165h | ✅ Complert |
| HCE | MP1518 Documentació i Arxiu | 1r | 132h | ✅ Complert |
| Codificació | MP1517 Extr. Diagnòstics | 1r | 99h | ✅ Complert |
| Codificació | MP1519 Sist. Informació | 1r | 132h | ✅ Complert |
| Codificació | MP1520 Val. CMBD | 2n | 132h | ✅ Complert |
| CMBD | MP1522 Explot. CMBD | 2n | 99h | ✅ Complert |
| Facturació | MP1523 Gest. Admin. Sanitària | 2n | 132h | ✅ Complert |
| Atenció al Pacient | MP1521 Atenció Psicosocial | 1r | 99h | ✅ Complert |
| RGPD | Transversal / MP1524 | 1r/2n | 66h | ✅ Complert |
| Acadèmia | MP1524 Projecte Intermodular | 2n | 99h | ✅ Complert |
| Sostenibilitat | MP1708 Sostenibilitat | 1r/2n | 33h | ✅ Complert |
| Ciberseguretat | MP1665 Ciberseguretat | 2n | 66h | ✅ Complert |

---

## 🧩 11. Arquitectura del Producte

### 11.1 Stack Tecnològic

| Capa | Tecnologia | Versió |
|:-----|:-----------|:-------|
| Framework | React | 19.x |
| Llenguatge | TypeScript | 5.x |
| Build | Vite + Rolldown | 8.x |
| Estils | Tailwind CSS | 4.x |
| Estat | Zustand | 5.x |
| Base de dades | Dexie.js (IndexedDB) | 4.x |
| Gràfics BI | Recharts | 2.x |
| PWA | Service Worker nadiu | MDN |
| Icones | lucide-react | 0.x |
| Gestor de paquets | npm | 10.x |

### 11.2 Flux de Dades

```
Usuari (navegador)
    │
    ▼
App.tsx (Routing + Sidebar + Rol Actiu)
    │
    ├── Zustand Store (userRole, XP, missions, idioma)
    │
    └── Mòduls →
        │
        └── Dexie.js (IndexedDB) ← Seed (dades sintètiques)
                │
                ├── patients (500)
                ├── beds (80)
                ├── appointments
                ├── clinicalDocuments (3500)
                ├── cmbdRecords (800)
                ├── complaints
                ├── auditLogs
                ├── missions (30)
                └── achievements (20)
```

### 11.3 Flux d'Autenticació

No cal servidor: el mode docent s'activa via `?teacher=true` a la URL + un click de 5 tocs al logo. No hi ha contrasenyes ni sessions persistents.

---

## 📈 12. Mètriques d'Èxit i KPIs

| KPI | Target | Freqüència | Mètode de mesura |
|:----|:-------|:-----------|:-----------------|
| Mòduls implementats | 11/11 MPs | Trimestral | Mapa de competències |
| Errors de compilació | 0 | Cada commit | `npm run build` |
| Missions completades per alumne/mes | >15 | Mensual | DB missions (IndexedDB) |
| Temps mitjà per cas de codificació | <15 min | Mensual | Logs d'auditoria |
| Casos Trap resolts correctament | >80% | Per avaluació | TrapCase score |
| Alumnes actius per setmana | >80% del grup | Setmanal | Teacher Dashboard |
| Puntuació de qualitat CMBD exportada | >85/100 | Per alumne | Export CatSalut |
| Temps de càrrega inicial | <3s | Per release | Lighthouse |
| Cobertura de codis CIM-10-ES | 39 codis (19 diag + 4 proc + 16 soroll) | Per release | Comptador de seed.ts |
| Retenció d'alumnes (gamificació) | >90% curs complert | Anual | Missions completades vs inscrits |

---

## 🗓️ 13. Roadmap

### Fase 1 — Nucli (Complert) ✅

| Lliurament | Data | Contingut |
|:-----------|:-----|:----------|
| v1.0-alpha | Oct 2025 | Admissions + HCE + Codificació bàsica |
| v1.0-beta | Gen 2026 | CMBD + RGPD + Acadèmia |
| v1.0 | Mar 2026 | Primer desplegable estable a aules |

### Fase 2 — Expansió Curricular (Complert) ✅

| Lliurament | Data | Contingut |
|:-----------|:-----|:----------|
| v1.1 | Abr 2026 | GRD Grouper (51 GRDs), 15 Trap Cases, Export CatSalut (44 regles) |
| v1.2.0-rc.1 | Jun 2026 | Facturació MP1523, Sostenibilitat MP1708, Ciberseguretat MP1665, Rol actiu (9 rols), Dashboard BI, Teacher Dashboard |
| **v1.2.0** | **Des 2026** | **Versió publicada**: enduriment (pànic RGPD, exportació zod anonimitzada, PIN docent), ESLint 0, PWA offline pura i documentació honesta |

### Fase 3 — Maduració (En curs)

| Lliurament | Data prevista | Contingut |
|:-----------|:--------------|:----------|
| v1.3 | Curs 2026-27 (previst) | Millores UX/UI basades en feedback de docents, nous casos clínics per a curs 2026-27, actualització CIM-10-ES edició 2026 |
| v1.4 | 2027 (previst) | 50+ Trap Cases, simulació de sessions clíniques completes (admissió→codificació→facturació), gamificació avançada amb rànquings |

### Fase 4 — Innovació (Futur)

| Lliurament | Data prevista | Contingut |
|:-----------|:--------------|:----------|
| v2.0 | 2027-2028 | Farmàcia hospitalària, connexió amb serveis MCP externs, SNOMED CT, LOINC |
| v3.0 | 2028-2029 | Mode multijugador, IA generativa per a casos adaptatius, sincronització entre alumnes |

---

## ⚠️ 14. Riscos i Mitigacions

| Risc | Probabilitat | Impacte | Mitigació |
|:-----|:-------------|:--------|:----------|
| Canvis al currículum DAS | Mitjana | Alt | Arquitectura modular; afegir treure mòduls és canviar un component |
| IndexedDB quota (5-10MB) per alumne | Baixa | Mig | Seed optimitzat (500 pacients, dades comprimides); si cal, paginació a HCE |
| Errors de compilació per canvis TypeScript | Mitjana | Alt | CI/CD amb `npm run build` automàtic; tests unitaris |
| Falta d'adopció docent | Mitjana | Alt | Teacher Dashboard, guia docent, formació presencial |
| Baixa motivació alumne (gamificació) | Baixa | Mig | 30 missions, 20 assoliments, rànquings, XP, feedback immediat |

---

## 🔍 15. Competència i Alternatives

| Alternativa | Tipus | Avantatge SIS-DAS | Debilitat SIS-DAS |
|:------------|:------|:------------------|:------------------|
| **eCIEMaps** (Ministeri) | Cercador oficial CIM-10-ES | Gamificació, simulació completa, offline | eCIEMaps és font de verificació, no competidor directe |
| **SAP IS-H** | HIS real | Real absolut, integració amb hospitals | Cost prohibit, no educatiu, necessita servidor |
| **HP-HCIS** | HIS real | Estàndard a Catalunya (CatSalut) | No accessible per a formació, llicència milionària |
| **HCE en paper** | Mètode tradicional | Cost zero | Sense interactivitat, correcció manual, sense feedback |
| **Google Sheets** | Eina genèrica | Gratuïta, col·laborativa | No té CIM-10-ES, GRD, gamificació ni CMBD |
| **Qliniq** (Startup) | Simulador clínic | Entorn mèdic complert | No específic DAS, en anglès, cost per alumne |

---

## 📚 16. Referències

| Document | Ruta |
|:---------|:-----|
| README del projecte | `docs/README.md` |
| Manual d'usuari (alumnes) | `docs/MANUAL_USUARI.md` |
| Guia docent | `docs/GUIA_DOCENT.md` |
| White paper tècnic | `docs/WHITE_PAPER.md` |
| Resum executiu | `docs/RESUM_EXECUTIU.md` |
| Mapa de competències | `docs/MAPA_COMPETENCIES.md` |
| FAQS | `docs/FAQS.md` |
| Llicència de continguts | `docs/LICENSE-CONTINGUT.md` |
| Skills del projecte | `skills/software-development/sis-das-simulator/SKILL.md` |

### Normativa de Referència

- **LO 3/2022**, de 31 de març — ordenació i integració de la Formació Professional (marc general vigent)
- **RD 659/2023**, de 18 de juliol — desplegament de l'ordenació del Sistema de Formació Professional
- **Ordre EDU/10/2020**, de 31 de gener — currículum del CFGS de Documentació i Administració Sanitàries
- **RD 768/2014**, de 12 de setembre — títols de Formació Professional del sistema educatiu (CFGS DAS); modificat pel **RD 500/2024** (mòduls 1665 i 1708)
- **LOE 2006** (modificada per LOMLOE) — marc general del currículum
- **RD 69/2015** — Registre d'Alta Complexitat i RAE-CMBD (conjunt mínim bàsic de dades)
- **CIE-10-ES 6a Edició** (gener 2026) — Ministeri de Sanitat: diagnòstics CIE-10-ES i procediments CIM-10-SCP
- **Manual CMBD-HA 2026** — CatSalut (referència operativa; la *Instrucció 02/2020* fixa criteris com el CMBD propi del nounat)
- **Llei 21/2000**, de 29 de desembre (modificada per la Llei 16/2010) — drets d'informació i documentació clínica: 15 anys mínim per a dades rellevants i 5 anys per a la resta
- **Llei 41/2002**, de 14 de novembre — autonomia del pacient; conservació mínima de 5 anys
- **Decret 354/2002** i **Ordre SLT/102/2015** — garanties i terminis d'espera a Catalunya
- **RD 605/2003** — homogeneïtat de la informació sobre llistes d'espera al SNS (no fixa el termini de garantia català)
- **LO 5/2000** — responsabilitat penal dels menors (procedència en centres penitenciaris d'adults)
- **RGPD 2016/679** — Reglament General de Protecció de Dades
- **SAD-TRANSVERSAL-PROTO-02** (V2.1-Segellada) — Protocol d'Auditoria i Codificació Clínica CIE-10-ES (node OKF del graf SAD-GRAF); node del simulador: **SAD-SIM-01**

---

## 📝 17. Glossari

| Terme | Definició |
|:------|:----------|
| **CMBD** | Conjunt Mínim Bàsic de Dades — registre estandarditzat d'episodis d'hospitalització |
| **CIM-10-ES** | Classificació Internacional de Malalties, 10a edició, adaptació espanyola |
| **CIM-10-SCP** | Classificació de Procediments de la CIE-10-ES (procediments) |
| **CIP** | Codi d'Identificació Personal (CatSalut) |
| **GRD** | Grups Relacionats pel Diagnòstic — sistema de classificació de pacients |
| **HCE** | Història Clínica Electrònica |
| **MDC** | Major Diagnostic Category — Categoria Major Diagnòstica |
| **MP** | Mòdul Professional (del currículum DAS) |
| **SCP** | Sistema de Classificació de Procediments (CIE-10-ES Procedimientos) |
| **POA** | Present on Admission — indicador de presència a l'admissió |
| **PWA** | Progressive Web Application — aplicació web instal·lable |
| **SIS** | Sistema d'Informació Sanitari |
| **SISCAT** | Sistema sanitari integral d'utilització pública de Catalunya |