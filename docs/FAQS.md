# ❓ Preguntes Freqüents (FAQs) · SIS-DAS Simulator
### Guia de Respostes sobre Aspectes Tècnics, Usabilitat i Gestió de l'Hospital Blanxart
**Autor:** Josep Montañà Piqué  
**Llicència:** GPL-3.0 (Programari) / CC BY-NC-SA 4.0 (Documentació)  
**Versió:** 1.2.0 (desembre 2026)

---

## 💻 1. Instal·lació i Requisits Tècnics

### 🚀 Com puc instal·lar i executar el simulador?

```bash
cd /opt/data/vault/sis-das-simulator
npm install
npm run dev              # Servidor de desenvolupament
# o per a producció:
npm run build
npx vite preview --port 8085 --host 0.0.0.0
```

Obre `http://localhost:8085` al navegador.

### 📶 Cal connexió a Internet?

**No.** El simulador és **offline-first (PWA)**. Totes les dades s'emmagatzemen a **IndexedDB** (local al navegador). Pot instal·lar-se com a aplicació d'escriptori via el manifest i el Service Worker.

### ⚠️ Què és el botó "Reset base de dades"?

Botó de pànic a la barra lateral. Esborra TOTES les dades locals (IndexedDB) i reinicia el seeder per tornar a carregar els 500 pacients i 1.200 episodis inicials.

### 🌐 Quins navegadors són recomanats?

Chrome, Firefox, Safari, Edge o Brave (versions actualitzades amb suport d'IndexedDB i Service Workers).

---

## 🎨 2. Usabilitat i Funcions de l'Aplicació

### 🎭 Què és el "Rol Actiu" i per què és important?

El **Rol Actiu** és un selector a la barra superior que et permet triar entre 9 rols (administratiu, infermeria, metge, DAS, direcció, TCAI, laboratori, imatge i farmàcia). Té **3 implicacions**:

1. **Visibilitat de mòduls**: No tots els rols veuen els mateixos mòduls. Ex: infermeria no veu Facturació; direcció només veu CMBD, Facturació i RGPD.
2. **Autorització de documents**: Per signar documents a l'HCE has de tenir el rol adequat. Ex: informes d'alta = només metge.
3. **Missions per rol**: Certes missions requereixen un rol específic per completar-se. Ex: missions de codificació = només DAS.

Si canvies de rol i el teu mòdul actual no hi és accessible, **el sistema et redirigeix al Dashboard automàticament**.

### 👥 Funcions clau del mapa de llits (BedMap)

El Mapa de Llits mostra 80 llits en 4 plantes:
- Clica sobre un llit ocupat per veure la fitxa del pacient
- Dona **alta** a un pacient (⚠️ només Metge o DAS)
- Canvia estats: neteja, reserva, aïllament, bloquejat

### 📋 Per què no puc signar notes clíniques?

L'editor de notes de l'HCE valida el teu rol actiu. Cada plantilla de document requereix rols específics:

| Document | Rol necessari |
|:---------|:-------------|
| Evolució Infermera | **Infermeria** |
| Informe d'Alta / Epícrisi | **Metge** |
| Consentiment Informat | Metge o Infermeria |
| Full d'Ingrés | Administratiu, Metge o DAS |

Si el teu rol no és compatible, el document es bloqueja i es genera un registre d'auditoria.

### 🔢 Quines novetats té el mòdul de Codificació?

A més del cercador bilingüe CIM-10-ES i l'extractor de diagnòstics, ara hi ha:

- **15 Trap Cases** (casos trampa): Escenaris clínics amb paranys reals de codificació. Resol-los Bronze → Plata → Or i guanya XP. Cada cas inclou la normativa oficial del manual CIE-10-ES.
- **GRD Grouper**: Selecciona un diagnòstic i obtín el GRD, pes, cost i estada mitjana.
- **Export CatSalut**: Valida el fitxer CMBD amb 44 regles i genera qualitat 0-100.

### 💰 Què inclou el mòdul de Facturació?

El mòdul de Facturació (MP1523) és **nou** i inclou:
- **Calculadora CatSalut**: Tarifes per GRD amb ajust per outlier
- **Mutualitats**: MUFACE, ISFAS, MUGEJU
- **Assegurances Privades**: 5 companyies amb co-pagament
- **Llista d'Espera**: Garanties d'Espera Màxima (45/90/180/365 dies; Decret 354/2002 i Ordre SLT/102/2015)
- **Derivacions**: PROA, CSMA, SEM

### 💬 Com funciona el validador de Lectura Fàcil?

A Atenció al Pacient, el validador calcula l'**índex de Flesch-Kincaid** adaptat al català (0-100). Un text accessible ha de superar el **75%**. Mostra alertes si s'utilitzen oracions massa llargues o vocabulari clínic complex.

---

## 🎓 3. Seguiment Acadèmic i Avaluació

### 📈 Com s'avalua el progrés?

El **Portfolio Digital DAS** (secció Acadèmia) genera una vista imprimible (PDF des del navegador) i un export JSON amb:
- Punts DAS acumulats
- 20 insígnies aconseguides
- Totes les missions completades (amb data i hora)
- Serveix com a justificant avaluable per al professor

### 🏆 Quantes missions hi ha?

**30 missions** en total: 10 Bronze, 10 Plata, 10 Or. Cada missió està vinculada a una de les 4 línies del Projecte Intermodular i algunes **requereixen un rol actiu específic**.

### 🛡️ Com es detecten errors de seguretat (RGPD)?

El sistema de **Logs d'Auditoria** registra TOTES les accions (lectura, creació, modificació, exportació). Si un alumne accedeix a una HCE sense autorització o exporta dades sense anonimitzar, es genera una **Alerta de Fuita** al dashboard RGPD.

### 🆕 Què són els 10 casos CMBD?

El mòdul CMBD inclou **10 casos d'hospitalització** per practicar la validació:
- **5 casos correctes** (validació CMBD, per aprendre el format)
- **5 casos amb errors intencionats** que l'alumne ha de detectar:
  - DP incorrecte (cardíac en lloc de respiratori)
  - Procedència PRESO en menor d'edat
  - Grau de dependència G3 inconsistent amb l'edat
  - Hospitalització a domicili amb G3
  - Codi ZBS inexistent al catàleg

---

## 🔒 4. Dades i Llicència

### 🔐 Les dades de salut són reals?

**No. Absolutament no.** Totes les dades demogràfiques, noms, CIPs, informes clínics i reclamacions són **100% fictícies**, generades proceduralment. L'aplicació té finalitats exclusivament educatives.

### 📄 Sota quina llicència està el projecte?

Llicència dual:
- **Codi Font i Programari**: GNU GPL v3.0
- **Documentació i Continguts Pedagògics**: CC BY-NC-SA 4.0
- **Autor**: Josep Montañà Piqué

### 🤖 Què significa "col·laboració home-màquina (IA)"?

Significa que aquest projecte ha estat cocreat amb l'assistència de models d'IA sota la tutela pedagògica de l'autor humà. La IA ha donat suport a l'escriptura del codi, optimització de validacions TypeScript i generació de dades sintètiques catalanes. L'autor humà ha dissenyat, validat i supervisat tots els continguts curriculars.