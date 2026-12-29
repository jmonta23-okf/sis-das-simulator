# 🎓 Guia Docent per a Professors · Hospital Blanxart

Guia pedagògica per a equips de professors del **CFGS Documentació i Administració Sanitàries (DAS)** de Catalunya. Ofereix directrius per utilitzar el **SIS-DAS Simulator** a l'aula, enfortint les competències tècniques de l'alumnat de forma gamificada.

El simulador cobreix **10 mòduls professionals** (MP1517–MP1524, MP1665, MP1708) i el **Projecte Intermodular (MP1524)**.

---

## 🎯 1. Enfocament Pedagògic

El simulador s'inscriu en l'**Aprenentatge Basat en Simulació (ABS)** i l'**Aprenentatge Basat en Projectes (ABP)**. Permet a l'estudiant equivocar-se de manera segura, oferint feedback instantani de les regles de validació del CMBD, errors de codificació CIM-10-ES i seguretat RGPD.

### Novetat: Sistema de Rol Actiu
Ara l'alumne pot canviar entre **9 rols actius** (administratiu, infermeria, metge, DAS, direcció, TCAI, laboratori, imatge i farmàcia). Cada rol té:
- **Visibilitat de mòduls diferent** (no tots els rols veuen totes les opcions)
- **Permisos d'autorització** per a documents clínics i altes hospitalàries
- **Requisits per completar missions** (certes missions només es completen amb el rol adequat)

Això permet **simular el treball en equip** d'un hospital real: l'alumne ha de saber quin rol ha d'activar segons la tasca que vol fer.

---

## 📖 2. Integració al Projecte Intermodular (MP1524)

L'aplicació actua com a eina central de suport per a les **4 línies temàtiques** del Projecte Intermodular (MP1524, 99h):

### 🏁 LÍNIA A: Optimització de la Codificació Clínica (MP1517, MP1519, MP1520)

- **Objectiu**: Auditar la qualitat de la codificació per maximitzar la casuística i el finançament del centre.
- **Novetat**: Ara hi ha **15 Trap Cases** (casos trampa) a més dels 3 casos clínics de l'Extractor (+2 de seqüència) i el **GRD Grouper** amb 51 GRDs (56 prefixos).
- **Activitat a l'App**:
  1. Els estudiants utilitzen l'**Extractor de Diagnòstics** per resoldre 3 casos d'alta complexitat (+2 de seqüència).
  2. Resolen els **15 Trap Cases** (Bronze → Plata → Or) identificant paranys de codificació reals: seqüenciació, gènere, edat, efectes adversos, neoplàsies amb metàstasi, COVID, diabetis, Z-codes i fractures patològiques.
  3. Utilitzen el **GRD Grouper** per calcular el pes, cost i estada mitjana de cada GRD.
  4. Utilitzen el **Validador de Seqüències** per avaluar l'impacte econòmic real en el GRD.
  5. **Lliurament**: Memòria comparativa explicant les directrius de codificació i l'esquema financer SISCAT + informe dels trap cases resolts.

### 🏁 LÍNIA B: Arxiu Clínic i Paper Zero (MP1518)

- **Objectiu**: Dissenyar un pla de transició cap a l'expedient clínic 100% digital.
- **Activitat a l'App**:
  1. Utilitzen el **Cercador de l'Arxiu Passiu** per sol·licitar préstecs d'expedients.
  2. Empleen el **Pla de Purgues** aplicant la **Llei 21/2000** (15 anys per a dades rellevants, 5 anys per a la resta) i la **Llei 41/2002** (mínim 5 anys).
  3. Practiquen amb el **Simulador d'Escaneig OCR**.
  4. **Lliurament**: PNT per a la purga i custòdia documental.

### 🏁 LÍNIA C: Explotació del CMBD i Dashboards BI (MP1522)

- **Objectiu**: Generar indicadors de qualitat assistencial per a la direcció mèdica.
- **Novetat**: Ara l'**Export CatSalut** valida el fitxer CMBD amb **44 regles oficials** (FMT, COH, DP, GEN, EDAT, COM, PRO, NEO, CMBD, KPI). A més, el **mòdul de Facturació** permet analitzar el cost real de cada ingrés.
- **Activitat a l'App**:
  1. Accedeixen a **CMBD & BI** per auditar el fitxer de sortida CatSalut.
  2. Executen el **Motor de Validació** (44 regles) per detectar errors demogràfics, edats impossibles, estades > 30 dies.
  3. Utilitzen l'**Export CatSalut** per generar el fitxer validat amb qualitat 0-100.
  4. Analitzen els dashboards **Recharts** (taxes d'ocupació, nosocomials, casuística).
  5. Al **mòdul de Facturació**, calculen el finançament per GRD, simulen factures a mútues privades i analitzen llistes d'espera.
  6. **Lliurament**: Quadre de comandament i informe BI amb recomanacions operatives + anàlisi de facturació.

### 🏁 LÍNIA D: Atenció al Pacient i Accessibilitat (MP1521)

- **Objectiu**: Humanitzar l'atenció i garantir l'accessibilitat de la informació de salut.
- **Activitat a l'App**:
  1. Gestionen incidències a l'**Armari de Queixes i Reclamacions**.
  2. Analitzen el sentiment de les **Enquestes PLIR**.
  3. Redacten consentiments en **Lectura Fàcil** i verifiquen l'accessibilitat (Flesch > 75%).
  4. **Lliurament**: Manual de drets del pacient simplificat i protocol de gestió de queixes.

---

## 🆕 3. Mòdul de Facturació Sanitària (MP1523)

El **mòdul de Facturació** és nou i es correspon amb el **MP1523 Gestió Administrativa Sanitària**. Inclou:

### 3.1 Calculadora CatSalut
L'alumne selecciona un GRD, introdueix l'estada real, i el sistema calcula:
- Tarifa base × pes del GRD
- Ajust per outlier (llindar superior/inferior)
- **Cost total estimat** de l'ingrés

### 3.2 Mutualitats (MUFACE/ISFAS/MUGEJU)
Cada règim té un multiplicador diferent sobre la tarifa base. L'alumne ha de seleccionar el règim correcte segons el perfil del pacient.

### 3.3 Llista d'Espera i Garanties
Simula les **Garanties d'Espera Màxima** catalanes (**Decret 354/2002** i **Ordre SLT/102/2015**; el RD 605/2003 només regula l'homogeneïtat d'informació de les llistes d'espera). Si se supera el termini de garantia:
- Cirurgia oncològica (45 dies) → prioritat urgent
- Cirurgia cardíaca (90 dies) → prioritat urgent
- Cataractes, pròtesis de genoll i de maluc, cirurgia general, columna i ginecologia (180 dies)
- Cirurgia dermatològica no oncològica (365 dies)

### 3.4 Derivacions (PROA/CSMA/SEM)
L'alumne ha de decidir el flux de derivació correcte segons el perfil del pacient (alta complexitat → PROA, sociosanitari → CSMA, emergent → SEM).

---

## 🌿 4. Sostenibilitat (MP1708)

El **mòdul de Sostenibilitat MP1708** mesura l'impacte ambiental de la transformació digital del centre sanitari. Apareix representat al simulador com la **pestanya verda** del Dashboard BI.

### 4.1 Com funciona

Cada vegada que l'alumne realitza una **digitalització** al mòdul **HCE (Història Clínica Electrònica)** — és a dir, cada OCR completat —, el sistema incrementa un comptador intern de digitalitzacions. Aquestes dades es reflecteixen en un dashboard específic dins del panell BI, accessible des de la pestanya 🌿 **Sostenibilitat**.

### 4.2 Mètriques disponibles

El dashboard mostra les següents mètriques (calculades en carregar les dades):

- **📄 Digitalitzacions realitzades**: Nombre total d'expedients digitalitzats per l'alumne/grup.
- **📄 Paper estalviat (kg)**: Càlcul estimat basat en el nombre de pàgines processades (cada expedient equival a ~0,5 kg de paper).
- **🌳 Arbres salvats**: Conversió del paper estalviat en arbres (1 arbre ≈ 50 kg de paper).
- **🌍 CO₂ evitat (kg)**: Emissió de CO₂ evitada gràcies a la reducció de fabricació i transport de paper.

### 4.3 Activitat proposada

L'alumnat ha de:
1. Digitalitzar un mínim de **20 expedients** al mòdul HCE.
2. Accedir al Dashboard BI → pestanya **Sostenibilitat**.
3. Calcular la petjada de carboni estalviada i comparar-la amb el consum anual d'un vehicle.
4. **Lliurament**: Infografia visual amb les dades d'estalvi ambiental del grup.

---

## 🔐 5. Ciberseguretat i Auditoria Forense (MP1665)

El **Mòdul de Ciberseguretat MP1665** se centra en la protecció de dades de salut (RGPD/LOPDGDD) i la detecció d'accessos no autoritzats al sistema d'informació sanitària.

### 5.1 Missió S6: Auditoria de Seguretat

El simulador inclou la **Missió S6 (Auditoria de Seguretat)**, on l'alumne ha de:
- Revisar els **logs d'accés** del sistema per identificar intents d'accés sospitosos a històries clíniques.
- Detectar possibles bretxes de seguretat segons patrons d'horari, IP i rol de l'usuari.
- Emetre un **informe d'auditoria** amb les anomalies trobades i les recomanacions de millora.

### 5.2 Anomalia d'accés al RGPD

El sistema detecta automàticament **anomalies d'accés** quan es donen circumstàncies com:
- Accés a una HCE fora de l'horari laboral (22:00–06:00).
- Accés d'un rol no autoritzat a un document clínic.
- Consulta repetitiva d'un mateix expedient (més de 5 visites en un dia).

Quan es detecta una anomalia, el sistema ho marca al **Dashboard RGPD** amb un indicador visual d'alerta.

### 5.3 Botó "Reportar Anomalia"

Cada alumne disposa del botó **"⚠️ Reportar Anomalia"** al panell de l'HCE. En prémer-lo:
1. El sistema genera un **tiquet d'incidència** amb la traça de l'accés.
2. S'envia una notificació al **rol de Direcció** (simulada) per a la seva revisió.
3. L'anomalia queda registrada al **log d'auditoria** per a posteriors avaluacions.

### 5.4 Activitat proposada

L'alumnat ha de:
1. Revisar el **Dashboard RGPD** i identificar un mínim de **3 anomalies**.
2. Utilitzar el botó **"Reportar Anomalia"** per a cada incident detectat.
3. Redactar un **informe d'auditoria forense** explicant l'impacte de cada bretxa i les mesures correctores.
4. **Lliurament**: Informe d'auditoria de seguretat (format PDF o memòria).

---

## 👨‍🏫 6. Teacher Dashboard

El **Teacher Dashboard** és un panell ocult dissenyat perquè el professor pugui supervisar el progrés de tots els alumnes a partir dels JSON importats, exportar dades i fer un seguiment personalitzat.

### 6.1 Accés al Teacher Dashboard

Hi ha dues maneres d'accedir-hi:

1. **Paràmetre d'URL**: Afegir `?teacher=true` al final de l'URL de l'aplicació.
2. **5 clics al logo**: Fer clic 5 vegades al logo de l'Hospital Blanxart (part superior esquerra). Apareixerà un modal de confirmació per accedir al panell.

Un cop dins, el professor pot veure un resum global de tots els portfolios actius.

### 6.2 Exportació JSON des del Portfolio

Des del Teacher Dashboard, el professor pot **exportar el portfolio de qualsevol alumne en format JSON**. Aquesta exportació conté:
- Dades demogràfiques de l'alumne
- Missions completades i puntuacions
- Assoliments i badges obtinguts
- Traces d'auditoria i registre d'errors
- Mètriques de sostenibilitat (digitalitzacions, CO₂ estalviat)

### 6.3 Mètodes de càrrega de dades

El Teacher Dashboard carrega els **portfolios JSON** que li fan arribar els alumnes (format v1 validat amb esquema zod; també accepta els JSON antics). El accés està protegit per un **PIN docent** (`VITE_TEACHER_PIN`, sessió a `sessionStorage`): és un bloqueig pedagògic d'interfície, no seguretat criptogràfica.

| Mètode | Descripció |
|:-------|:-----------|
| **📁 Fitxers** | Selecció o arrossegament de diversos JSON alhora; cada fitxer es valida i els errors es mostren per fitxer. |
| **🌐 Xarxa local** | `python3 scripts/optional/server_upload.py` (escolta només a `127.0.0.1` per defecte) exposa els JSON rebuts a `/fitxer/<nom>` perquè el dashboard els incorpori. |
| **✍️ Manual** | Enganxar el contingut d'un JSON individual. |

Els alumnes exporten el portfolio **pseudonimitzat per defecte** (només codi o àlies) i hi poden afegir una **reflexió** opcional de fins a 1.000 caràcters. Les càrregues repetides d'un mateix codi es **dedupliquen** conservant sempre l'exportació més recent. El dashboard permet exportar un **resum agregat en CSV** (BOM UTF-8, separador `;`) i un informe JSON.

### 6.4 Mapa de calor per competències

El Teacher Dashboard inclou un **mapa de calor** (heatmap) que visualitza el nivell de competència assolit per cada alumne en els diferents àmbits, calculat a partir dels JSON carregats. El codi de colors permet identificar ràpidament:
- 🟢 **Verd**: Competència assolida (≥ 70%)
- 🟡 **Àmbar**: En progrés (40–69%)
- 🔴 **Vermell**: Necessita reforç (< 40%)

Aquesta eina és especialment útil per detectar alumnes amb dificultats en àrees concretes i adaptar la intervenció docent.

### 6.5 Termòmetre d'aula

El **termòmetre d'aula** ofereix una vista agregada del grup a partir dels JSON carregats:
- Mitjana per competència i nombre d'alumnes per sota del 40 %
- Latència mitjana de resolució (quan el JSON la porta)
- Errors de permisos acumulats

Es recalcula quan s'incorporen dades noves (no és una connexió en temps real).

### 6.6 Reflexions i revisió humana

Si l'alumne ha escrit una reflexió de procés, el dashboard la mostra en un desplegable discret (**«Reflexió de l'alumne — per a revisió docent humana»**) perquè el professorat la pugui llegir sense barrejar-la amb les mètriques.

---

## 📈 7. Avaluació Docent

El simulador incorpora un **Mode Avaluació**:
- **Sense ajudes**: Oculta botons de pistes i explicacions.
- **Temps controlat**: Cronòmetre que mesura la celeritat en admissions i codificació.
- **Portfolio DAS**: Genera una vista imprimible (PDF des del navegador) amb el progrés de l'alumne, missions completades, assoliments i punts DAS, a més de l'exportació JSON (pseudonimitzada per defecte).

### Criteris d'avaluació suggerits:

| Activitat | % | Instrument |
|:----------|:-:|:-----------|
| Trap Cases resolts (mínim 10/15) | 15% | Portfolio DAS |
| Casos CMBD (5 errors detectats) | 10% | Captura de pantalla |
| Facturació (3 càlculs correctes) | 10% | Export JSON |
| Missions completades (mínim 5) | 10% | Portfolio DAS |
| Lectura Fàcil (Flesch > 75%) | 5% | Validador integrat |
| Logs d'auditoria (0 alertes crítiques) | 10% | Dashboard RGPD |
| Digitalitzacions al mòdul HCE (mínim 20) | 10% | Dashboard Sostenibilitat |
| Informe d'auditoria de seguretat (3 anomalies reportades) | 10% | Portfolio DAS (imprès des del navegador) |
| Mapa de calor (competències > 80%) | 5% | Teacher Dashboard |
| Informe de sostenibilitat (infografia d'estalvi ambiental) | 5% | Portfolio DAS |
| Participació en sessions asíncrones (0 expulsions) | 5% | Teacher Dashboard |
| Portfolio DAS complet (entrega final) | 5% | Portfolio DAS |

---

## 📄 8. Llicència i Crèdits

- **Codi de l'Aplicació**: GNU General Public License v3.0 (GPL-3.0)
- **Documentació i Continguts Associats**: CC BY-SA 4.0
- **Autor**: Josep Montañà Piqué

**Nota de Desenvolupament Co-creatiu (IA)**: El simulador és fruit d'un procés de col·laboració home-màquina, on s'han aprofitat tecnologies de modelatge de llenguatge per al disseny de la base de dades Dexie, dades clíniques simulades i escriptura de codi. L'autor humà ha validat tots els mòduls per mantenir el rigor acadèmic i metodològic del títol oficial de CFGS DAS.
