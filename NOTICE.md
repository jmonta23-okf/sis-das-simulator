# NOTICE — SIS-DAS Simulator · Hospital Blanxart

**Autor i titular dels drets:** Josep Montañà Piqué
**Repositori:** <https://github.com/jmonta23-okf/sis-das-simulator>
**Llicència dual:** codi sota GNU GPL v3.0 (`LICENSE`) · documentació i continguts sota CC BY-SA 4.0 (`docs/LICENSE-CONTINGUT.md`)

---

## 1. Declaració transparent d'ús d'IA (art. 50 RIA)

> **Reglament (UE) 2024/1689 d'Intel·ligència Artificial (RIA / AI Act)** — obligacions de transparència per a sistemes d'IA (art. 50) i calendari d'aplicació establert amb el **Reglament (UE) 2026/1744** (*Digital Omnibus on AI*):
>
> - **Art. 5 (pràctiques prohibides) i art. 4 (alfabetització en IA) en la seva redacció inicial: 2 de febrer de 2025.** El **Reglament (UE) 2026/1744** en fixa la redacció aplicable des del **27 de juliol de 2026** (art. 4, alfabetització en IA).
> - **Art. 50 (obligacions de transparència): 2 d'agost de 2026.**
> - **2 de desembre de 2026:** entren en vigor les **noves pràctiques prohibides de l'art. 5(1)(ba)–(bb)** i finalitza la pròrroga de l'**art. 111(4)** pel que fa al **marcatge de l'art. 50.2**.
> - **Annex III (sistemes d'IA d'alt risc, inclosa l'educació): 2 de desembre de 2027.**
> - **Annex I (sistemes d'IA d'alt risc integrats en productes): 2 d'agost de 2028.**
>
> Aquesta aplicació no incorpora cap sistema d'IA en temps d'execució, per tant no hi concorre cap d'aquestes obligacions; es documenta per transparència.

### 1.1 Què passa en temps d'execució

**No hi ha cap sistema d'IA en temps d'execució.** El SIS-DAS Simulator és **100 % determinista i local**:

- Tota la lògica (validacions CMBD, codificació, facturació, gamificació, generació de dades sintètiques) és codi propi al mateix navegador.
- No es criden serveis externs d'IA, ni dades, ni per a respostes.
- El Service Worker, els dashboards i els càlculs funcionen sense connexió.
- Les dades de pacients **no surten mai** del navegador (IndexedDB local).

Per tant, l'aplicació no constitueix un «sistema d'IA» sotmès a obligacions del RIA: és programari tradicional. Aquesta nota el documenta explícitament.

### 1.2 Ús d'IA durant el desenvolupament

L'aplicació s'ha **dissenyat i programat amb assistència d'eines d'IA com a suport de desenvolupament** (generació i revisió de codi, redacció i revisió de documentació, enumeració de dades clíniques sintètiques). El procés ha estat **home-màquina (human-in-the-loop)**:

- **Decisió pedagògica, disseny curricular, validació normativa i revisió final:** responsabilitat exclusiva de **Josep Montañà Piqué**, que ha revisat tots els continguts.
- Les eines d'IA no són un component del producte lliurat; no s'executen quan l'alumne o el docent fan servir el simulador.

Per transparència, ho fem constar també dins l'aplicació (modal *Crèdits i llicència*).

### 1.3 Contingut clínic

Tota la casuística (codis CIM-10-ES, GRD, tarifes, garanties, casos, pacients, queixes) és **sintètica** o citació formativa de normativa pública. **No és consell clínic** i no ha de fer-se servir per a decisions assistencials.

---

## 1.4 Marc legal i referències del cicle

- **LO 3/2022**, de 31 de març — ordenació i integració de la Formació Professional (marc general vigent).
- **RD 659/2023**, de 18 de juliol — desplegament de l'ordenació del Sistema de Formació Professional.
- **Ordre EDU/10/2020**, de 31 de gener — currículum del CFGS de Documentació i Administració Sanitàries.
- **Node OKF:** `SAD-SIM-01` · **Protocol:** `SAD-TRANSVERSAL-PROTO-02` (V2.1-Segellada), Protocol d'Auditoria i Codificació Clínica CIE-10-ES (10 «Falsos Amics» EUA vs Espanya).

---

## 2. Protecció de dades personals (RGPD / LOPDGDD), SAGA i *Orientacions IA 2026*

El simulador tracta dades **sintètiques** de pacients ficticis i, pel que fa a l'alumnat, únicament **dades pseudonimitzades** (codi/àlies) que es queden al navegador. Mesures tècniques incorporades:

| Mesura | Implementació |
|:-------|:--------------|
| **Cap sortida de dades** | Tot en IndexedDB / memòria; el servidor opcional `scripts/optional/server_upload.py` escolta a `127.0.0.1` per defecte i requereix opt-in explícit per a xarxa d'aula. |
| **Pànic RGPD en 2 passos** | Diàleg accessible (no `window.confirm`) amb confirmació escrivint `ESBORRAR`. **Alumne:** esborra només les dades del codi actiu (la seva reflexió, l'àlies desat i els seus registres d'auditoria), sense tocar les dades d'altres alumnes, la sessió docent ni la caché app-shell del Service Worker. **Docent (només des del Teacher Dashboard, protegit pel PIN):** esborrat total del navegador (IndexedDB, `localStorage`, `sessionStorage` i dades d'usuari en caché), preservant igualment la caché app-shell `sis-das-*` per mantenir el funcionament offline. |
| **Exportació pseudonimitzada per defecte** | El portfolio surt només amb `studentId` (codi/àlies) i **omet el camp `alumne`**; la pseudonimització es pot desactivar expressament. El CSV agregat de classe neutralitza fórmules (CSV injection) i no mostra cap percentatge inventat quan no hi ha dades. |
| **Identificació de l'alumnat** | El camp d'accés demana «codi o àlies d'alumne (no escriguis nom i cognoms ni DNI)» i rebutja DNI/NIE (amb `-` o `_`), noms amb punts o espais i accents. |
| **Prohibició de pujar JSONs d'alumnes a IA externa** | Avís permanent a la zona d'importació del Teacher Dashboard: *«Dades sensibles: no pugis JSONs identificables d'alumnes a eines d'IA externes; processa'ls sempre localment»* (`[OIA-03]` / `[OIA-37]`). |
| **Sostenibilitat offline-first** | El funcionament local i l'estalvi de transferència/impressió són part del disseny (`[OIA-09]`). |
| **Sessions docents** | `sessionStorage` (caduca en tancar la pestanya) i botó «Tancar sessió docent»; les sessions importades també es desen a `sessionStorage` (sobreviuen a un F5). El PIN és un bloqueig d'UX, no seguretat, i es mostra un avís si `VITE_TEACHER_PIN` no està definit. |
| **Auditoria** | `auditLogs` locals amb accions CRUD/EXPORT/ANONYMIZE i IPs simulades. |

**Referència oficial:** *Generalitat de Catalunya. Departament d'Educació i Formació Professional (2026, setembre). Orientacions per a l'ús de la intel·ligència artificial als centres educatius. CC BY 4.0.*

Aquesta aplicació s'alinea amb aquestes orientacions: cap decisió avaluativa automatitzada, revisió humana obligatòria i transparència sobre l'ús d'IA en el desenvolupament.

---

## 3. Propietat intel·lectual, normativa i dret de cita (art. 13 i art. 32 TRLPI)

- **Art. 13 TRLPI (exclusió de protecció):** les **disposicions legals o reglamentàries** i els seus actes, acords, deliberacions i resolucions oficials **no són objecte de propietat intel·lectual**. El text de la normativa citada (RGPD, LOPDGDD, LO 3/2022, RD 659/2023, Llei 21/2000, Llei 41/2002, LO 5/2000, RD 768/2014, RD 500/2024, RD 69/2015, Decret 354/2002, Ordre SLT/102/2015, RD 605/2003, manuals CMBD-HA, etc.) es cita per aquesta via, com a dret vigent.
- **Art. 32 TRLPI (cita i il·lustració docent):** per a la resta d'obres divulgades (manuals CIE-10-ES / CMBD, guies, articles), les cites literals breus es fan a títol de **cita docent** amb finalitat il·lustrativa o docent, indicant la font i l'autoria — que se citen per a il·lustració, no com a apropiació.
- La resta de continguts didàctics, escenaris, textos i dades sintètiques són originals de l'autor, sota CC BY-SA 4.0.

---

## 4. Avaluació docent

L'aplicació **no substitueix l'avaluació del professorat**. Les puntuacions, insígnies i percentatges de competència són **gamificació formativa**. Qualsevol qualificació oficial derivada de la seva utilització resta **pendent del vist-i-plau del docent DAS** del centre i ha d'atenir-se a la programació didàctica i a la normativa d'avaluació vigent.

---

## 5. Contacte i contribucions

- Issues: <https://github.com/jmonta23-okf/sis-das-simulator/issues>
- Discussions: <https://github.com/jmonta23-okf/sis-das-simulator/discussions>
- Política d'aportacions: vegeu `AGENTS.md` (revisió humana obligatòria; res no es fusiona sense validació docent).
