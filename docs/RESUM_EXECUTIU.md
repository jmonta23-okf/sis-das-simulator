# 📊 Resum Executiu · SIS-DAS Simulator
### Estat d'Implementació de les Funcionalitats i Full de Ruta
**Autor:** Josep Montañà Piqué  
**Llicència:** GPL-3.0 (Programari) / CC BY-NC-SA 4.0 (Documentació)  
**Versió:** 1.2.0 (desembre 2026)

---

## 🎯 1. Introducció i Propòsit

El **SIS-DAS Simulator** és un entorn web educatiu d'alta fidelitat per a l'aprenentatge del **CFGS en Documentació i Administració Sanitàries (DAS)** a Catalunya. Recrea un Sistema d'Informació Sanitari (SIS) de nivell d'hospital comarcal (l'**Hospital Blanxart**) amb **13 mòduls integrats**, funcionament offline-first i gamificació completa.

---

## ✅ 2. Funcionalitats Implementades (v1.2.0 — desembre 2026)

L'aplicació compila amb **0 errors** i compta amb les següents àrees completes:

### 👥 A. Admissions i Llits (MP1515)
- Directori de 500 pacients amb CIP CatSalut generats proceduralment
- Formulari de Nous Ingressos amb validació de DNI/NIE i CIP
- Mapa Interactiu de 80 llits (BedMap) en 4 plantes
- Agendes ambulatòries i derivacions
- Impressió de polsera de pacient amb codi de barres simulat (impressió des del navegador)

### 📋 B. Història Clínica Electrònica (MP1518)
- Timeline clínic amb tots els documents del pacient
- Editor de notes amb 5 plantilles i validació per rol
- Pla de Purgues (Llei 21/2000 i Llei 41/2002): auditoria d'arxiu passiu
- Simulador OCR: càrrega fictícia de documents escanejats

### 🔢 C. Codificació Clínica (MP1517, MP1519, MP1520)
- Cercador bilingüe CIM-10-ES (català/anglès)
- Extractor de 3 casos clínics d'alta complexitat (+ 2 exercicis de seqüència)
- **15 Trap Cases** (5 Bronze + 5 Plata + 5 Or) amb normativa oficial referenciada
- **GRD Grouper** amb 51 GRDs (56 prefixos), pesos, estades i càlcul de cost
- Validador de seqüència amb impacte econòmic real

### 📊 D. CMBD i BI (MP1522)
- Formulari CMBD amb camps CMBD-HA 2026
- **Export CatSalut** amb 44 regles de validació (10 categories)
- 10 casos CMBD (5 correctes + 5 amb errors intencionats)
- Dashboards BI (Recharts): rendibilitat GRD, piràmides d'edat, ocupació, nosocomials

### 💰 E. Facturació Sanitària (MP1523) 🆕
- Calculadora CatSalut: 25 GRD amb tarifes base reals
- Mutualitats: MUFACE, ISFAS, MUGEJU (multiplicadors i requisits)
- Assegurances Privades: 5 companyies amb co-pagament
- Llista d'Espera: Garanties d'Espera Màxima (45/90/180/365 dies; Decret 354/2002 i Ordre SLT/102/2015)
- Derivacions: PROA, CSMA, SEM

### 💬 F. Atenció al Pacient (MP1521)
- Armari d'Incidències: queixes i reclamacions
- Enquestes PLIR: anàlisi de sentiment
- Validador d'Accessibilitat: Flesch-Kincaid adaptat al català

### 🔒 G. RGPD i Seguretat (Transversal / MP1524)
- Anonimitzador de dades (ofuscar nom, DNI, telèfons, dates)
- Logs d'Auditoria amb alertes crítiques de bretxes
- Generador de documents NDA (convenis de seguretat)

### 🎓 H. Acadèmia i Gamificació (MP1524)
- 30 missions (Bronze → Plata → Or) en 4 línies
- 20 assoliments/insígnies desbloquejables
- Portfolio Digital imprimible (PDF des del navegador) i export JSON
- **Sistema de missions per rol**: certes missions requereixen rol específic

### 🏢 I. Sistema de Rol Actiu 🆕
- 9 rols seleccionables: administratiu, infermeria, metge, DAS, direcció, TCAI, laboratori, imatge i farmàcia
- Visibilitat dinàmica de mòduls per rol
- Autorització de documents per rol
- Dashboard personalitzat per rol

### 📶 J. PWA i Mode Offline
- Instal·labilitat amb manifest.json
- Service Worker autogenerat al build (precache de tots els fitxers de `dist/` i hash de versió)

### ♻️ K. Sostenibilitat (MP1708)
- Pestanya verda al BI amb indicadors de consum estimat i petjada de carboni
- Comptador OCR de fulls escanejats vs. àrbre estalviat
- Càlcul d'impacte ambiental: paper estalviat, arbres equivalents i CO₂ evitat
- Recomanacions d'eficiència segons volum de documentació digitalitzada

### 🔐 L. Ciberseguretat (MP1665)
- Missió S6: ciberseguretat aplicada a l'entorn sanitari
- Anomalia de RGPD: detecció i notificació simulada de bretxa de dades
- Report d'incidències de seguretat exportable
- Bàner informatiu de bones pràctiques de ciberseguretat

### 🏫 M. Teacher Dashboard
- Accés docent protegit amb PIN (`VITE_TEACHER_PIN`, sessió a `sessionStorage`; bloqueig pedagògic d'UX, no seguretat criptogràfica)
- 3 vies de càrrega d'alumnes: fitxers JSON, enganxat manual i servidor local (`server_upload.py`)
- Mapa de calor d'activitat dels alumnes (a partir dels JSON importats)
- Termòmetre de progrés per alumne i per mòdul
- Export agregat de notes i progrés en CSV (i JSON)

---

## 🚀 3. Possibles Ampliacions per a Futures Versions

### 1. 🤖 Integració d'IA Local (AI-on-the-Edge)
Integrar WebLLM perquè la IA corre al navegador de l'estudiant, permetent generació automàtica de casos clínics a partir de text lliure o suport interactiu de preguntes/respostes sobre terminologia mèdica i legislació sanitària.

### 2. 🌐 Interoperabilitat HL7 / FHIR
Desenvolupar un importador/exportador de missatgeria en format HL7 v2 o recursos FHIR (JSON) perquè els estudiants aprenguin a verificar la transferència electrònica d'expedients entre hospitals simulats.

### 3. 📊 Mòdul d'Estadístiques Avançades
Ampliar els dashboards BI amb prediccions de tendències, anàlisi de variància de GRD i comparatives interhospitalàries.

### 4. 🧪 Generador de Casos Personalitzats
Permetre al docent crear traps cases i casos CMBD personalitzats des d'un formulari, sense tocar codi.

---

## 📄 4. Dades de Llicència i Autoria

- **Autor i Propietari dels Drets**: Josep Montañà Piqué
- **Llicència Dual**:
  - **Codi de l'Aplicació**: GNU General Public License v3.0 (GPL-3.0)
  - **Documentació i Continguts**: CC BY-NC-SA 4.0
- **Avís Co-creatiu IA**: Desenvolupament sota model d'aliança home-màquina, utilitzant IA com a assistent tècnic i generador de dades clíniques sintètiques sota la supervisió pedagògica de l'autor humà.