# 🏥 White Paper · SIS-DAS Simulator
### Sistema d'Informació Sanitari de Simulació Educativa per al CFGS en Documentació i Administració Sanitàries (Hospital Blanxart)
**Autor:** Josep Montañà Piqué  
**Llicència:** GPL-3.0 (Programari) / CC BY-NC-SA 4.0 (Documentació)  
**Versió:** 1.2.0 (desembre 2026)

---

## 🎯 1. Resum Executiu

El **SIS-DAS Simulator** és una solució de software educatiu dissenyada per cobrir la bretxa existent entre el currículum teòric i la pràctica laboral real dels estudiants del **CFGS en Documentació i Administració Sanitàries (DAS)** a Catalunya. Recrea el Sistema d'Informació Sanitari (SIS) de l'**Hospital Comarcal Blanxart** amb **13 àrees funcionals**, funcionant de manera local, interactiva i gamificada.

L'aplicació es basa en una arquitectura **offline-first (PWA)** amb persistència a IndexedDB (Dexie.js), permetent la seva utilització en qualsevol aula d'informàtica sense servidor central.

---

## 🏛️ 2. Arquitectura de l'Aplicació

```mermaid
graph TD
    UI[Interfície React 19 + Tailwind CSS v4] --> State[Zustand]
    State --> DB[(Dexie.js IndexedDB local<br/>500 pacients, 1200 episodis)]
    DB --> Seed[Generador de Dades Clíniques Sintètiques]
    UI --> Modules[9 Mòduls del Currículum DAS]
    Modules --> MP1515[Admissions / Llits - MP1515]
    Modules --> MP1518[Arxiu i HCE - MP1518]
    Modules --> MP1517[Codificació CIM-10 - MP1517/19/20<br/>+ TrapCases + GRD Grouper]
    Modules --> MP1522[CMBD & BI Dashboards - MP1522<br/>+ Export CatSalut 44 regles]
    Modules --> MP1523[Facturació Sanitària - MP1523<br/>Tarifes SISCAT + Mútues]
    Modules --> MP1521[Atenció al Pacient - MP1521]
    Modules --> RGPD[RGPD i Auditoria - Transversal]
    Modules --> ACAD[Acadèmia i Gamificació]
    Modules --> ROL[Sistema de Rol Actiu<br/>9 rols amb visibilitat dinàmica]
```

### Stack Tecnològic Clau:
1. **Frontend Core**: React 19 amb TypeScript, Vite 8 i Rolldown
2. **Estils i UX/UI**: Tailwind CSS v4 amb mode Lectura Fàcil integrat
3. **Persistència**: Dexie.js (IndexedDB) — 500 pacients, 1.200 episodis, 3.500 documents HCE
4. **Visualització BI**: Recharts per a panells de control
5. **PWA**: Service Worker amb cache dinàmic per a funcionament offline

---

## 📖 3. Correspondència Curricular

| Mòdul del Simulador | MP Oficial | Novetats v1.2 |
|:--------------------|:----------|:--------------|
| **👥 Admissions** | MP1515 (Gestió de Pacients) | Mapa de 80 llits, altes per rol |
| **📋 HCE** | MP1518 (Documentació i Arxiu) | Editor amb 5 plantilles + OCR |
| **🔢 Codificació** | MP1517/19/20 (Codificació Clínica) | **15 Trap Cases + GRD Grouper (51 GRDs)** |
| **📊 CMBD** | MP1522 (Explotació CMBD/GRD) | **Export CatSalut (44 regles)** |
| **💰 Facturació** | **MP1523 (Gestió Administrativa Sanitària)** | **Mòdul NOU** — Tarifes SISCAT, mútues, garanties |
| **💬 Atenció Pacient** | MP1521 (Atenció Psicosocial) | Enquestes PLIR, Lectura Fàcil |
| **🔒 RGPD** | Transversal / MP1524 | Anonimitzador, logs, NDA |
| **🎓 Acadèmia** | MP1524 (Projecte Intermodular) | 30 missions, 20 assoliments, portfolio |
| **🏢 Rol Actiu** | Transversal | **NOU** — 9 rols amb visibilitat i permisos |

---

## 🆕 4. Noves Funcionalitats v1.2

### 4.1 Trap Cases (15 casos de codificació)
Conjunt de 15 casos clínics amb paranys de codificació CIM-10-ES:
- **Bronze** (5): seqüenciació, nounats, reingrés, símptomes, diabetis
- **Plata** (5): gènere, neoplàsies amb metàstasi, edat, efectes adversos, COVID
- **Or** (5): causes externes, complicacions, Z-codes, fractures patològiques, barreja procediment/diagnòstic
- Cada cas referencia la **normativa oficial** del manual CIE-10-ES (capítol i línia exacta)

### 4.2 GRD Grouper (51 GRDs, 56 prefixos)
Grupador de 51 GRDs amb:
- Pes de complexitat, estada mitjana, llindars outlier
- Càlcul econòmic: cost = tarifa base × pes
- 19 MDC (Categories Majors Diagnòstiques)
- Enllaç directe amb els codis CIM-10-ES del cercador

### 4.3 Export CatSalut (44 regles de validació)
Motor de validació complet del fitxer CMBD:
- **10 categories**: FMT (format), COH (cohort), DP (diagnòstic), GEN (gènere), EDAT, COM (complexitat), PRO (procediment), NEO (neoplàsia), CMBD (estructura), KPI (rendiment)
- Puntuació de qualitat 0-100 amb informe detallat
- Format de sortida CSV compatible amb CatSalut

### 4.4 Mòdul de Facturació (MP1523)
Nou mòdul amb 5 sub-pestanyes:
- **Calculadora CatSalut**: 25 GRD amb tarifes base reals
- **Mutualitats**: MUFACE, ISFAS, MUGEJU
- **Assegurances Privades**: 5 companyies amb co-pagament
- **Llista d'Espera**: Garanties d'Espera Màxima del CatSalut
- **Derivacions**: PROA, CSMA, SEM

### 4.5 Sistema de Rol Actiu
Selector de 9 rols amb implicacions funcionals:
- **Visibilitat dinàmica**: Cada rol veu mòduls diferents a la barra lateral
- **Autorització per documents**: Cada document requereix rols específics
- **Missions per rol**: Certes missions requereixen un rol concret

---

## 🤖 5. Declaració de Desenvolupament Co-creatiu (IA)

> [!IMPORTANT]
> Aquest producte de programari és el resultat d'un procés de desenvolupament col·laboratiu entre l'intel·lecte de l'autor i models d'Intel·ligència Artificial d'última generació.
>
> La IA ha actuat com a eina d'enginyeria: generació de codi de base, estructuració del motor de dades IndexedDB, configuració de gràfics Recharts i creació procedimental de dades sintètiques (CIPs catalans, noms, adreces, historials clínics). L'autor humà ha dissenyat la seqüenciació pedagògica, definit els controls legals del CMBD i RGPD, i realitzat la validació funcional i la supervisió tècnica per alinear el simulador amb el decret oficial d'educació de la Generalitat de Catalunya.

---

## 📄 6. Llicència

- **Codi Font i Programari**: GNU General Public License v3.0 (GPL-3.0)
- **Continguts, Guies i Documentació**: CC BY-NC-SA 4.0
- **Autor**: Josep Montañà Piqué

---

## 🔬 7. Validació Tècnica

- **Zero Errors de Compilació**: TypeScript compila net (`tsc -b`)
- **Accessibilitat**: Mode Lectura Fàcil, indicador de focus visible, contrastos i marcadors de color; **auditoria formal pendent** (axe/Lighthouse)
- **Seguretat de Dades Locals**: Totes les dades romanen al navegador de l'alumne (compliment RGPD)