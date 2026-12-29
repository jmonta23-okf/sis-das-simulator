# 📖 Manual d'Usuari · SIS-DAS Simulator

Aquest manual t'ajudarà a comprendre els fluxos operatius i interactius de l'aplicació **Hospital Blanxart** durant les teves pràctiques o projectes intermodulars del CFGS DAS.

---

## 🏠 1. L'Escriptori de Treball

L'Escriptori és el teu tauler de comandament. El contingut del banner de benvinguda **canvia segons el teu rol actiu**:

| Rol | Títol del Dashboard |
|:----|:--------------------|
| 📋 Administratiu | Gestió d'Admissions i Arxiu Clínic |
| 🩺 Infermeria | Control d'Evolució Infermera i Cures |
| ⚕️ Metge | Diagnòstic Clínic i Codificació CIM-10-ES |
| 📊 DAS | Documentació Sanitària Integral |
| 🏢 Direcció | Supervisió de KPIs, Facturació i Qualitat CMBD |

Des del dashboard pots veure els **logs de traçabilitat** (últimes accions), els **indicadors hospitalaris** i la **missió activa**.

---

## 🎭 2. Sistema de Rol Actiu

A la barra superior (dreta del nom d'usuari), trobaràs el selector de **Rol Actiu**. Pots triar entre 9 rols:

### Implicacions del Rol

**A. Visibilitat de mòduls**: La barra lateral només mostra els mòduls accessibles per al teu rol:

| Rol | Mòduls visibles |
|:----|:---------------|
| Administratiu | Admissions, HCE, Atenció al Pacient, RGPD |
| Infermeria | HCE, Atenció al Pacient |
| Metge | HCE, Codificació, Atenció al Pacient |
| DAS | **Tots** (accés complet) |
| Direcció | CMBD, Facturació, Atenció al Pacient, RGPD |
| TCAI | Admissions, HCE, Atenció al Pacient, RGPD, Agenda |
| Laboratori | HCE, Laboratori |
| Imatge | HCE |
| Farmàcia | HCE, Atenció al Pacient, Farmàcia |

Si canvies a un rol que no té accés al mòdul on ets, **el sistema et redirigeix automàticament al Dashboard**.

**B. Autorització de documents**: A l'editor de notes de l'HCE, cada plantilla de document requereix un rol específic:

| Document | Rols autoritzats |
|:---------|:----------------|
| Full d'Ingrés | Administratiu, Metge, DAS |
| Evolució Infermera | **Només** Infermeria |
| Informe d'Alta | **Només** Metge |
| Consentiment Informat | Metge, Infermeria |
| Epícrisi Mèdica | **Només** Metge |

Si intentes signar amb un rol no autoritzat, **el document es bloqueja** i es genera un registre d'auditoria d'intent fallit.

**C. Missions per rol**: Certes missions només es completen si tens el rol adequat actiu:

| Línia | Exemples | Rol requerit |
|:------|:---------|:------------|
| A — Codificació | B4, S1, S4, G3 | DAS |
| B — Arxiu HCE | B6, B7, S2, S9 | Administratiu o DAS |
| C — CMBD | S7, S8, G2, G6 | DAS o Direcció |
| Urgències | G1 | Metge o DAS |

Pots veure el teu rol actual i la seva descripció a la **barra lateral**, on hi ha una badge informativa.

---

## 👥 3. Gestió d'Admissions (MP1515)

- **Directori**: Cerca qualsevol dels 500 pacients pre-carregats o afegeix-ne un de nou.
- **Fitxa demogràfica**: Visualitza dades de contacte, mútua, adreça i al·lèrgies.
- **Polsera Identificativa**: Genera la polsera oficial (codi de barres simulat) i imprimeix-la des del navegador (PDF).
- **Mapa de Llits**: Mapa interactiu de 4 plantes x 20 llits. Pots canviar estats (ocupat, neteja, reserva, aïllament) o donar altes. ⚠️ **Només Metge o DAS poden signar altes**.

---

## 📋 4. Història Clínica Electrònica (MP1518)

- **Timeline d'Evolució**: Mostra cronològicament tots els documents del pacient.
- **Editor de Notes**: Editor amb 5 plantilles integrades. Recorda tenir el **Rol compatible** actiu!
- **Digitalització OCR**: Puja fitxers de paper simulats, executa l'escàner OCR, i indexa'ls a l'expedient.

---

## 🔢 5. Codificació Clínica (MP1517/19/20)

El mòdul de codificació té **6 sub-pestanyes**:

### 5.1 Extractor de Diagnòstics
Resol **3 casos clínics d'alta complexitat** (i 2 exercicis de seqüenciació). Extreu el Diagnòstic Principal (DP), Secundaris (DS) i Procediment Principal (PP) de la història clínica.

### 5.2 Cercador CIM-10-ES
Cerca per paraula clau o codi en **català o anglès**. Mostra:
- Codi alfanumèric i terme bilingüe
- Arbre jeràrquic (Capítol, Bloc, Codi)
- Advertències de seqüenciació CatSalut

### 5.3 Validador de Seqüències
Exercicis que posen a prova la teva capacitat de detectar errors de seqüenciació amb **impacte econòmic real** en el GRD.

### 5.4 🆕 GRD Grouper (Grupador GRD)
Selecciona un diagnòstic principal i obtín el GRD assignat amb:
- **Pes del GRD** (complexitat)
- **Estada mitjana** (anys de referència)
- **Cost estimat** (tarifa base × pes)
- **MDC** (Categoria Major Diagnòstica)

### 5.5 🆕 Trap Cases (Casos Trampa)
**15 casos clínics** amb paranys de codificació CIM-10-ES. Identifica l'error i selecciona la correcció. Cada cas inclou:
- Escenari clínic detallat
- Codi erroni que va posar el codificador
- Solució correcta amb explicació
- **Normativa oficial** referenciada (capítol i línia del manual)
- **Impacte GRD** en euros/punts

Dificultats: **5 Bronze** → **5 Plata** → **5 Or**. Cada encert suma XP al teu portfolio.

### 5.6 🆕 Export CatSalut
Genera i valida el fitxer CMBD amb **44 regles de qualitat oficials**:
- FMT: Format NHC, centre, procedència
- COH: Cohorts edat/gènere/codi
- DP: Diagnòstic Principal vàlid
- NEO: Neoplàsies compatibles
- COM: Complexitat clínica

Puntuació de qualitat 0-100 amb informe detallat d'errors.

---

## 📊 6. CMBD i BI (MP1522)

- **Registre CMBD**: Camps complets segons normativa CMBD-HA 2026 (procedència, grau dependència, ZBS, situació especial).
- **Motor de Validació**: 44 regles que detecten errors de gènere, edat, codis impossibles.
- **Dashboards BI**: Gràfics Recharts de rendibilitat GRD, piràmides d'edat, ocupació de planta, infeccions nosocomials.
- **🌿 Sostenibilitat (MP1708)**: Nova pestanya verda al Dashboard BI que mesura l'impacte ambiental de les teves digitalitzacions. Com més OCR facis al mòdul HCE, més puja el comptador de **paper estalviat**, **arbres salvats** i **CO₂ evitat**.
- **10 casos CMBD**: 5 correctes + 5 amb errors intencionats per detectar (DP incorrecte, PRESO+menor, G3 inconsistent, etc.)

---

## 💰 7. 🆕 Facturació Sanitària (MP1523)

Mòdul de gestió econòmica amb **5 sub-pestanyes**:

### 7.1 Calculadora CatSalut
Calcula el finançament d'un ingrés segons el **GRD**, l'estada i el **factor d'outlier**.
- 25 GRD amb tarifes base (750 € – 7.861 €)
- Càlcul d'outliers per altes i baixes
- Pes del GRD vs cost real

### 7.2 Mutualitats
Simula la facturació per als 3 règims especials:
- **MUFACE** (Funcionaris de l'Estat)
- **ISFAS** (Funcionaris de l'Exèrcit)
- **MUGEJU** (Funcionaris de Justícia)

Cada règim té multiplicadors i requisits administratius propis.

### 7.3 Assegurances Privades
Selecciona entre 5 companyies (Sanitas, Adeslas, etc.) i obtín la factura amb el co-pagament aplicable.

### 7.4 Llista d'Espera
Simula les **Garanties d'Espera Màxima** catalanes (Decret 354/2002 i Ordre SLT/102/2015):
- Cirurgia oncològica: 45 dies
- Cirurgia cardíaca: 90 dies
- Cataractes, pròtesis de genoll i de maluc, cirurgia general, columna i ginecologia: 180 dies
- Cirurgia dermatològica no oncològica: 365 dies

Si se supera el límit, el centre ha de derivar el pacient a un **centre concertat** o pagar una penalització.

### 7.5 Derivacions (PROA/CSMA/SEM)
Simula els fluxos de derivació entre hospitals:
- **PROA**: Pla de Reducció d'Outliers d'Alt Cost
- **CSMA**: Centre Sociosanitari
- **SEM**: Sistema d'Emergències

---

## 💬 8. Atenció al Pacient (MP1521)

- **Gestió de Queixes**: Respon formalment a reclamacions per delays o incidències.
- **Enquestes PLIR**: Simulador de sentiment de satisfacció dels pacients.
- **Lectura Fàcil**: Tradueix documents a llenguatge accessible. El validador Flesch-Kincaid mesura la llegibilitat (objectiu > 75%).
- **Accessibility Checker**: Verifica que els teus documents compleixin criteris d'accessibilitat.

---

## 🔒 9. RGPD, Seguretat i Auditoria

- **Anonimitzador**: Ofusca NHC, nom, DNI, telèfons i dates. Genera certificat de destrucció imprimible (PDF des del navegador).
- **Logs d'Auditoria**: Monitoratge de TOTES les accions (READ, CREATE, UPDATE, DELETE, EXPORT). Inclou **alerta d'anomalia** simulada (accés no autoritzat a HCE de Pediatria) per a la missió d'auditoria forense S6.
- **Convenis NDA**: Signatura electrònica de convenis de seguretat RGPD.
- **Panic Button**: Botó de pànic que esborra totes les dades del navegador.

---

## 🎓 10. Acadèmia i Gamificació

- **30 missions**: 10 Bronze → 10 Plata → 10 Or, vinculades a les 4 línies del Projecte Intermodular.
- **20 assoliments**: Insígnies desbloquejables (ex: "Guardià del RGPD", "Mestre de la Codificació").
- **Portfolio Digital**: Genera una vista imprimible (PDF des del navegador) amb el teu progrés, missions completades i punts totals, i un export JSON (pseudonimitzat per defecte) per a FCT/Dual.
- **📤 Exportació JSON Docent**: Des del Portfolio pots generar un fitxer JSON amb totes les teves dades de progrés. Aquest fitxer (3-8 KB) el pots enviar al teu professor perquè l'analitzi al **Teacher Dashboard**.

---

## 👨‍🏫 11. Teacher Dashboard (Mode Docent)

El **Teacher Dashboard** és un panell de control exclusiu per al professorat. Permet visualitzar les mètriques de tota la classe sense necessitat de PDFs individuals.

### Accés (protegit amb PIN)
- **URL directa**: afegeix `?teacher=true` a l'URL del simulador (ex. `http://localhost:8085/?teacher=true`), o fes 5 clics ràpids al logo de l'Hospital Blanxart de la barra lateral.
- **PIN docent**: el panell demana el PIN definit a `VITE_TEACHER_PIN` (per defecte `1234`). És un **bloqueig pedagògic d'UX (client-side)**, no una mesura de seguretat criptogràfica.
- **Sessió**: es guarda a `sessionStorage` (es tanca en tancar la pestanya); el botó «Tancar sessió docent» la revoca.

### Exportació de dades (per a alumnes)
Des del **Portfolio → Exportar JSON (Docent)**, l'alumne genera un fitxer JSON lleuger (3-8 KB). El professor pot recollir aquests fitxers per:
1. Arrossegar-los directament al navegador (mètode fitxers)
2. Rebre'ls per xarxa local amb `python3 scripts/optional/server_upload.py` (mètode xarxa). Per seguretat escolta només a `127.0.0.1`; per servir-lo a una aula cal afegir `--host 0.0.0.0 --allow-origin http://IP_PROFE:8085` (només en xarxa local de confiança; sense autenticació)
3. Enganxar el contingut manualment (mètode manual)

Els JSON es validen amb esquema (zod) i es **dedupliquen per codi d'alumne** conservant sempre l'exportació més recent. El botó **«Exportar resum agregat CSV»** descarrega mitjanes per competència i una fila per alumne; les **reflexions** dels alumnes es mostren en un desplegable discret per a revisió docent humana.

### Visualitzacions
- **Mapa de calor**: Gràfic de barres amb mitjanes de classe + taula detallada alumne per alumne amb codi de colors (verd ≥70%, ambre 40-69%, vermell <40%)
- **Termòmetre d'aula**: Indicadors per a cada competència (CIM-10, Seq., Adm., HCE, CMBD, RGPD, Fact., Qual., Sost.) amb alertes i accions docents suggerides

### Sessions asíncrones
Si un alumne exporta en dies diferents, el sistema **substitueix automàticament** les dades antigues per les noves (comparant per timestamp). La columna "Export" del mapa de calor mostra la data de l'última exportació de cada alumne.

---

## 📄 Llicència i Crèdits

Llicència dual:
- **Codi de l'Aplicació**: GNU General Public License v3.0 (GPL-3.0)
- **Documentació i Continguts**: CC BY-SA 4.0
- **Autor**: Josep Montañà Piqué

**Avís IA**: Programari desenvolupat en col·laboració home-màquina. La IA ha col·laborat en el codi, generació de dades sintètiques i estructura tècnica. L'autor humà ha validat acadèmicament tots els continguts.