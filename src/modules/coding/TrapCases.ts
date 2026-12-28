// ═══ 15 Trap Cases CIM-10-ES per al CodingModule ═══
// Cada cas conté un parany de codificació que els alumnes han de detectar

export interface TrapCase {
  id: number;
  titol: string;
  dificultat: 'bronze' | 'plata' | 'or';
  escenari: string;

  // Què ha fet el codificador (erroni)
  codiAssignatDP: string;
  codisAssignatsDS: string[];
  procedimentAssignat?: string;

  // Què hauria d'haver posat (correcte)
  codiCorrecteDP?: string;
  codisCorrectesDS?: string[];
  procedimentCorrecte?: string;

  // Tipus de parany
  tipus: 'sequenciacio' | 'genere' | 'edat' | 'sintoma' | 'complicacio' | 'neoplasia' | 'efecte_advers' | 'externes' | 'reingres' | 'covid' | 'diabetis' | 'nounat' | 'procediment' | 'z_codi';

  // Explicació
  explicacio: string;
  normativa: string;
  impacteGRD: string;
  puntsXP: number;
}

export const TRAP_CASES: TrapCase[] = [
  {
    id: 1,
    titol: "La diabetis que va robar el focus",
    dificultat: 'bronze',
    tipus: 'sequenciacio',
    escenari: `Pacient de 67 anys ingressat per Pneumònia bacteriana (J15.9) que requereix antibiòtics endovenosos durant 5 dies. Antecedents: Diabetis Mellitus tipus 2 (E11.9) ben controlada amb metformina.

El codificador ha posat com a DP: E11.9, i com a DS: J15.9.

Error: Prioritzar la malaltia crònica per sobre de la causa d'ingrés.`,
    codiAssignatDP: 'E11.9',
    codisAssignatsDS: ['J15.9'],
    codiCorrecteDP: 'J15.9',
    codisCorrectesDS: ['E11.9'],
    explicacio: `El Diagnòstic Principal és el motiu de l'ingrés hospitalari (Pneumònia aguda), NO la comorbiditat crònica. La diabetis és un Diagnòstic Secundari rellevant però no causal de l'ingrés.`,
    normativa: 'Seqüenciació CIM-10-ES: El DP és "la condició que, després de l\'estudi del pacient, es determina que va causar l\'ingrés". Guies CatSalut CMBD-HA.',
    impacteGRD: 'GRD 294 (Diabetis, pes 0.9456) → GRD 194 (Pneumònia, pes 1.1742). Diferència: +0.2286 punts. El centre perdria ~731€ per cas mal codificat.',
    puntsXP: 20
  },
  {
    id: 2,
    titol: "El nounat que no ha de ser al CMBD",
    dificultat: 'bronze',
    tipus: 'nounat',
    escenari: `Pacient de 34 anys (dona) que ingressa programadament per cesària (O82). El nadó neix sa, sense complicacions. El codificador posa:

DP: Z38.00 (Nounat únic nascut a l'hospital)
DS: O82

Error: al SNS espanyol Z38 NO s'assigna com a DP (Fals Amic #1 del Protocol V2.1).`,
    codiAssignatDP: 'Z38.00',
    codisAssignatsDS: ['O82'],
    codiCorrecteDP: 'O82',
    codisCorrectesDS: [],
    explicacio: `Al CMBD de la mare el DP és el part per cesària (O82). El nounat sa NO genera cap CMBD: els bressols no compten com a llits hospitalaris ni s'obre història separada al nounat sa. Si emmalalteix, el DPx és la patologia perinatal (P05-P96); si es tracta d'una observació per una sospita que es descarta, s'utilitza Z05.-. Z38 (nascut viu) és un codi americà: prohibit com a DP al SNS espanyol.`,
    normativa: 'Manual CIE-10-ES 2026, Cap. 16, §16.2 (Fals Amic #1, Protocol V2.1): "Prohibit assignar Z38 al SNS espanyol: els bressols no computen com a llits hospitalaris ni s\'obre història separada al nounat sa. Si emmalalteix, el DPx és la patologia perinatal (P05-P96); si s\'avalua per una sospita que es descarta, s\'usa Z05.-".',
    impacteGRD: 'GRD 373 (Cesària, pes 0.9421) → ERROR: GRD 795 (Nounat sa, pes 0.2345). Pèrdua de 0.7080 punts i rebuig total de l\'enviament.',
    puntsXP: 20
  },
  {
    id: 3,
    titol: "La complicació que no era principal",
    dificultat: 'plata',
    tipus: 'complicacio',
    escenari: `Pacient ingressat per ICTUS isquèmic (I63.9). Durant l'ingrés de 8 dies, desenvolupa una Infecció de vies urinàries (N39.0) per sondatge vesical, que es tracta amb antibiòtics.

El codificador assigna:
DP: N39.0 (IVU nosocomial)
DS: I63.9

Error: La complicació intrahospitalària (IVU) no és el motiu d'ingrés.`,
    codiAssignatDP: 'N39.0',
    codisAssignatsDS: ['I63.9'],
    codiCorrecteDP: 'I63.9',
    codisCorrectesDS: ['N39.0'],
    explicacio: `La IVU nosocomial és una complicació que va SUCCEIR durant l'ingrés, però no va ser la causa d'ingrés. L'ICTUS (I63.9) es manté com a DP. La IVU es codifica com a DS per documentar la càrrega assistencial.`,
    normativa: 'En CIM-10-ES, les condicions que apareixen durant l\'ingrés són secundàries (DS) a menys que l\'ingrés fos causat per tractar específicament aquesta condició.',
    impacteGRD: 'GRD 064 (ICTUS, pes 1.5247) → GRD 695 (IVU, pes 0.8345). Pèrdua de 0.6902 punts i infravaloració del cas.',
    puntsXP: 30
  },
  {
    id: 4,
    titol: "Quan un símptoma amaga un diagnòstic",
    dificultat: 'bronze',
    tipus: 'sintoma',
    escenari: `Pacient de 28 anys que acudeix a Urgències amb dolor abdominal sever localitzat a FID + febre. Es realitza ecografia que confirma apendicitis aguda. Es fa apendicectomia laparoscòpica.

El codificador posa:
DP: R10.31 (Dolor abdominal a FID)

Error: Utilitzar un codi de símptoma quan existeix un diagnòstic definitiu.`,
    codiAssignatDP: 'R10.31',
    codisAssignatsDS: [],
    procedimentAssignat: '0DTJ4ZZ',
    codiCorrecteDP: 'K35.80',
    codisCorrectesDS: [],
    procedimentCorrecte: '0DTJ4ZZ',
    explicacio: `R10.31 és un codi de símptomes (capítol XVIII) que només s'usa com a DP si NO s'ha pogut establir un diagnòstic definitiu. Si hi ha apendicitis confirmada, el DP és K35.80.`,
    normativa: 'Oficina Tècnica CIM-10-ES: "Els codis del capítol XVIII (signes i símptomes) no s\'utilitzen com a DP si existeix un codi diagnòstic definit del capítol I-XVII."',
    impacteGRD: 'GRD 200 (Signes/símptomes, pes 0.7234) → GRD 168 (Apendicitis, pes 1.2134). Diferència: +0.49 punts, ~1.570€ més.',
    puntsXP: 20
  },
  {
    id: 5,
    titol: "El gènere impossible",
    dificultat: 'bronze',
    tipus: 'genere',
    escenari: `Pacient de 31 anys, sexe MASCULÍ (M), intervé d'una cesària programada (O82).

El codificador posa:
DP: O82

Error: Un home no pot tenir un codi d'embaràs/part. El sistema de validació CatSalut rebutja automàticament.`,
    codiAssignatDP: 'O82',
    codisAssignatsDS: [],
    codiCorrecteDP: undefined, // Cas impossible de resoldre: error de registre
    codisCorrectesDS: [],
    explicacio: `El capítol XV (O00-O9A) és exclusiu de pacients amb capacitat reproductiva femenina. Aquest error sol ser un problema de registre o una confusió administrativa. Cal revisar la HCI del pacient i corregir el sexe o el codi. Si el pacient és realment home, no pot tenir cap O-codi.`,
    normativa: 'Regla bàsica de Cohorts CatSalut: "Verificar compatibilitat gènere-codi obstètric abans de lliurar CMBD". És la regla #1 del Motor de Validació.',
    impacteGRD: 'REBUIG TOTAL de l\'enviament. El CMBD no passa els controls de qualitat i retorna amb error crític.',
    puntsXP: 15
  },
  {
    id: 6,
    titol: "La metàstasi que va prendre el tron",
    dificultat: 'or',
    tipus: 'neoplasia',
    escenari: `Pacient de 65 anys amb antecedent de neoplàsia de còlon (C18.9) diagnosticada fa 2 anys. Ingressa per dolor ossi generalitzat i es detecten metàstasis hepàtiques múltiples. L'ingrés és EXCLUSIVAMENT per a tractament locorregional de les metàstasis hepàtiques (radiofreqüència).

El codificador posa:
DP: C18.9 (Neoplàsia primària de còlon)
DS: C78.7 (Neoplàsia secundària de fetge)

Error: Codificar el primari com a DP quan l'ingrés és exclusiu per tractar la metàstasi (excepció 2.10.4).`,
    codiAssignatDP: 'C18.9',
    codisAssignatsDS: ['C78.7'],
    codiCorrecteDP: 'C78.7',
    codisCorrectesDS: ['C18.9'],
    explicacio: `Segons la normativa (Cap 2, 2.10.4): "Cuando un paciente es admitido con una neoplasia maligna primaria con metástasis y el tratamiento se dirige EXCLUSIVAMENTE a la neoplasia secundaria, ésta se asignará como diagnóstico principal." Aquí l'ingrés és exclusiu per al tractament de la metàstasi hepàtica, per tant DP = C78.7 (secundària) i DS = C18.9 (primari). Si l'ingrés fos per control del dolor o per tractar la neoplàsia primària, llavors sí que seria DP = C18.9 i DS = C78.7.`,
    normativa: 'CIE-10-ES 6a Ed, Cap 2, 2.10.4: "INGRESO PARA TRATAMIENTO EXCLUSIVO DE LAS METÁSTASIS → metástasis como DP." 2.10.5: "Ingreso para QT/RT → Z51.0, Z51.1 como DP." L\'excepció només s\'aplica si l\'ingrés és EXCLUSIVAMENT per tractar les metàstasis, com en aquest cas.',
    impacteGRD: 'Si s\'assigna C18.9 com a DP, el cas s\'agrupa pel primari de còlon i s\'infravalora el tractament de la metàstasi; CatSalut pot retornar l\'enviament per incongruència entre el DP i el procediment (RNY / radiofreqüència).',
    puntsXP: 50
  },
  {
    id: 7,
    titol: "L'edat prohibida",
    dificultat: 'bronze',
    tipus: 'edat',
    escenari: `Pacient de 8 anys que ingressa per una cesària programada (O82). El codificador no detecta l'error i assigna el codi al CMBD.

El sistema de validació hauria de rebutjar-ho automàticament, però suposem que no ho fa.

Error: Edat incompatible amb un codi obstètric (O82).`,
    codiAssignatDP: 'O82',
    codisAssignatsDS: [],
    codiCorrecteDP: undefined, // Error impossible
    codisCorrectesDS: [],
    explicacio: `Edat impossible per a un codi obstètric. Menors de 10-12 anys no poden tenir un embaràs viable. Error de registre administratiu.`,
    normativa: 'Regla de validació avançada: Edat vs tipus de codi. Els codis O00-O9A només són vàlids per a pacients de 10-55 anys (rang estàndard).',
    impacteGRD: 'ERROR CRÍTIC. L\'enviament CMBD és rebutjat amb codi "EDAT-XV: Incompatibilitat edat-codi obstètric".',
    puntsXP: 15
  },
  {
    id: 8,
    titol: "L'al·lèrgia que va matar el pacient",
    dificultat: 'or',
    tipus: 'efecte_advers',
    escenari: `Pacient ingressat per pneumònia bacteriana (J15.9). Durant l'ingrés, rep penicil·lina EV correctament prescrita i administrada. Desenvolupa xoc anafilàctic i és traslladat a UCI 3 dies.

El codificador posa:
DP: T78.2 (Xoc anafilàctic, no especificat)
DS: J15.9

Error: L'anafilaxi per fàrmac correctament administrat es codifica com a efecte advers (T-codi), no amb T78.2. A més, T78.2 és "xoc anafilàctic NO especificat", que s'usa quan NO es coneix la causa.`,
    codiAssignatDP: 'T78.2',
    codisAssignatsDS: ['J15.9'],
    codiCorrecteDP: 'J15.9',
    codisCorrectesDS: ['T88.6XXA', 'T36.0X5A'],
    explicacio: `Segons la normativa CIE-10-ES 6a Ed (Cap 19, 19.7.2): "Debe codificarse en primer lugar la afección o manifestación (efecto adverso) seguido del código del fármaco que produjo el efecto adverso (T36-T50)." Per a una reacció anafilàctica per fàrmac correcte: primer T88.6XXA (Reacció anafilàctica per efecte advers de fàrmac), després T36.0X5A (Efecte advers de penicil·lines). El DP és el motiu d'ingrés (pneumònia J15.9). T78.2 és per a xoc anafilàctic de CAUSA DESCONEGUDA.`,
    normativa: 'NOTA Y83/Y84: T88.6XXA + T36.0X5A NO porten Y83/Y84 perquè és un efecte advers de fàrmac, no una complicació de procediment (T80-T88). CIE-10-ES 6a Ed (Cap 19, 19.7.1 i 19.7.2): "Efecto adverso, envenenamiento e infradosificación (T36-T50)". Exemple oficial: "Reacción anafiláctica por hipersensibilidad a medicación antidepresiva → T88.6XXA + T43.205A". NO s\'usa Z88.0 (al·lèrgia) com a substitut del codi de fàrmac.',
    impacteGRD: 'L\'error de codificació (T78.2 sense T36.0X5A) provoca pèrdua d\'informació sobre el fàrmac causal. L\'impacte econòmic al GRD és mínim (GRD 194), però l\'error conceptual és greu per a l\'anàlisi de RAM.',
    puntsXP: 50
  },
  {
    id: 9,
    titol: "L'accident de cotxe a l'hospital",
    dificultat: 'or',
    tipus: 'externes',
    escenari: `Pacient ingressat per fractura de fèmur esquerre (S72.002A) degut a un accident de trànsit (V43.52XA - Conductor de cotxe lesionat en col·lisió).

El codificador posa:
DP: V43.52XA (Causa externa - accident trànsit)
DS: S72.002A

Error: Utilitzar un codi de causa externa (V-capítol XX) com a Diagnòstic Principal.`,
    codiAssignatDP: 'V43.52XA',
    codisAssignatsDS: ['S72.002A'],
    codiCorrecteDP: 'S72.002A',
    codisCorrectesDS: ['V43.52XA'],
    explicacio: `Els codis del capítol XX (Causes externes: V, W, X, Y) MAI són DP. Són codis complementaris que descriuen l'origen de la lesió. El DP és la lesió en si (S72.002A) i la causa externa es col·loca com a DS.`,
    normativa: 'CIM-10-ES: "Els codis V, W, X, Y de causa externa són secundaris i mai poden ser diagnòstic principal." CatSalut rebutja CMBD amb V/W/X/Y com a DP.',
    impacteGRD: 'ERROR GREU DE VALIDACIÓ: Codi causa externa com a DP. Rebuig de l\'enviament al CatSalut.',
    puntsXP: 40
  },
  {
    id: 10,
    titol: "El reingrés que va heretar el codi vell",
    dificultat: 'plata',
    tipus: 'reingres',
    escenari: `Pacient ingressat fa 2 setmanes per MPOC aguditzat (J44.0). L'alta anterior va ser amb DP J44.0. 5 dies després de l'alta, reingressa per Cetoacidosi diabètica (E11.01). El codificador, per inèrcia, assigna DP: J44.0.

Error: No actualitzar el DP al nou motiu d'ingrés.`,
    codiAssignatDP: 'J44.0',
    codisAssignatsDS: ['E11.01'],
    codiCorrecteDP: 'E11.01',
    codisCorrectesDS: ['J44.0'],
    explicacio: `Cada episodi d'ingrés té el seu propi DP. Encara que el pacient tingui MPOC de base, si el motiu del NOU ingrés és una cetoacidosi, aquest és el DP. El MPOC (J44.0) es codifica com a DS perquè és una comorbiditat present.`,
    normativa: 'Art. 6 de la Guia de Seqüenciació: "Cada ingrés és independent. No es copia el DP de l\'ingrés anterior." Regla de reingrés vs nova condició.',
    impacteGRD: 'GRD 192 (MPOC, pes 1.2431) → GRD 295 (Diabetis tipus 1, pes 1.1245). Diferència petita però l\'error conceptual és greu.',
    puntsXP: 30
  },
  {
    id: 11,
    titol: "La COVID que no ho era tot",
    dificultat: 'or',
    tipus: 'covid',
    escenari: `Pacient de 72 anys que ingressa per fractura de fèmur (S72.002A) després d'una caiguda. El test d'antígens de rutina a Urgències dona positiu per COVID-19 (U07.1), però el pacient és asimptomàtic respiratoriament.

El codificador posa:
DP: U07.1 (COVID-19, virus identificat)
DS: S72.002A

Error: Codificar la COVID com a DP quan NO és el motiu d'ingrés.`,
    codiAssignatDP: 'U07.1',
    codisAssignatsDS: ['S72.002A'],
    codiCorrecteDP: 'S72.002A',
    codisCorrectesDS: ['U07.1'],
    explicacio: `La COVID-19 només és DP si l'ingrés és per complicacions respiratòries de la COVID. Si la troballa és incidental (pacient asimptomàtic que ingressa per una fractura), la COVID és DS. Això va ser una font massiva d'errors durant la pandèmia.`,
    normativa: 'Oficina Tècnica CIM-10-ES, Nota 2020: "La COVID-19 és DP si el motiu d\'ingrés és la malaltia. Si és troballa incidental, és DS." Resolució 2023: Mateix criteri.',
    impacteGRD: 'GRD 172 (Neoplàsia, pes 1.4582) assignat per U07.1 → GRD incorrecte. GRD correcte: 210 (Fractures fèmur, pes 2.1234). Pèrdua de 0.665 punts.',
    puntsXP: 40
  },
  {
    id: 12,
    titol: "El procediment que es va disfressar de diagnòstic",
    dificultat: 'plata',
    tipus: 'procediment',
    escenari: `Pacient ingressat per artrosi de genoll dret (M17.9) que es sotmet a una artroplàstia total de genoll dret (0SRC0J9). El codificador, confós, posa:

DP: 0SRC0J9 (Procediment: substitució de genoll dret)
DS: M17.9

Error: Col·locar un codi de procediment (CIM-10-SCP) al camp de diagnòstic.`,
    codiAssignatDP: '0SRC0J9',
    codisAssignatsDS: ['M17.9'],
    procedimentAssignat: undefined,
    codiCorrecteDP: 'M17.9',
    codisCorrectesDS: [],
    procedimentCorrecte: '0SRC0J9',
    explicacio: `Els codis de procediment (CIM-10-SCP, 7 caràcters alfanumèrics) MAI van al camp de diagnòstic: el DP ha de ser el diagnòstic (M17.9) i el procediment (0SRC0J9, genoll dret) va al camp de procediments. La lateralitat del codi és correcta (dret); l'error és de camp.`,
    normativa: 'Estructura del CMBD: camps separats per a diagnòstics (CIE-10-ES diagnòstic) i procediments (CIM-10-SCP, CIE-10-ES Procedimientos). No es barregen.',
    impacteGRD: 'ERROR de format: el camp DP no accepta codis de procediment. El sistema de validació rebutja automàticament.',
    puntsXP: 30
  },
  {
    id: 13,
    titol: "El codi de control que va suplantar la malaltia",
    dificultat: 'plata',
    tipus: 'z_codi',
    escenari: `Pacient de 34 anys que ingressa per asma greu (J45.909) que requereix ingrés a planta. Durant l'ingrés, el pacient demana un control rutinari de la seva condició de donant de sang (no urgent). El codificador posa:

DP: Z52.000 (Donant de sang)
DS: J45.909

Error: Utilitzar un Z-codi (factors que afecten l'estat de salut) com a DP.`,
    codiAssignatDP: 'Z52.000',
    codisAssignatsDS: ['J45.909'],
    codiCorrecteDP: 'J45.909',
    codisCorrectesDS: ['Z52.000'],
    explicacio: `Els Z-codis descriuen circumstàncies que NO constitueixen un trastorn o malaltia activa. El Z52.000 és rellevant per a la història del pacient però NO és el motiu de l'ingrés. Només s'usa Z-codi com a DP si l'ingrés és específicament per a aquesta circumstància (ex: Z38 per nounat).`,
    normativa: 'CIM-10-ES: "Z-codis (Z00-Z99) són per a troballes o circumstàncies que no són una malaltia o lesió actual. Només són DP quan no hi ha cap altre codi diagnòstic que descrigui el motiu d\'ingrés."',
    impacteGRD: 'Amb Z52.000 com a DP el cas no s\'agrupa correctament (error de validació: Z-codi com a DP) i es perd el GRD 202 (Asma, pes 0.8876). En corregir-lo a J45.909 com a DP, el cas es reubica al GRD respiratori 202.',
    puntsXP: 30
  },
  {
    id: 14,
    titol: "La fractura que no era accidental",
    dificultat: 'or',
    tipus: 'neoplasia',
    escenari: `Pacient de 78 anys amb antecedent de Càncer de pròstata (C61) amb metàstasis òssies conegudes. Ingressa per fractura patològica de fèmur dret (el motiu d'ingrés és la fractura). El codificador posa:

DP: S72.002A (Fractura part no especificada coll fèmur esquerre, contacte inicial)

Error: Utilitzar codi de fractura traumàtica (S72) per a una fractura patològica causada per neoplàsia. A més, el codi correcte per a fractura patològica és M84.5- (no S72-).`,
    codiAssignatDP: 'S72.002A',
    codisAssignatsDS: [],
    codiCorrecteDP: 'M84.552A',
    codisCorrectesDS: ['C61'],
    explicacio: `La normativa CIE-10-ES 6a Ed (Cap 2, línia 1232) diu: "Cuando el motivo de ingreso es el tratamiento de una fractura patológica debida a una neoplasia, se asignará como diagnóstico principal un código de la subcategoría M84.5- Fractura patológica en enfermedad neoplásica, y como diagnóstico secundario el código que identifique la neoplasia." Així doncs, DP = M84.552A (fractura patològica de fèmur) i DS = C61 (neoplàsia primària). Si l'ingrés fos per TRACTAR LA NEOPLÀSIA, llavors DP = C61 i DS = M84.552A.`,
    normativa: 'CIE-10-ES 6a Ed, Cap 2 (Neoplàsies): "Cuando el motivo de ingreso es el tratamiento de una fractura patológica debida a una neoplasia → DP = M84.5-, DS = neoplasia." Diferència crítica entre fractura per caiguda (S72) i fractura per malaltia neoplàsica (M84.5-).',
    impacteGRD: 'GRD 210 (Fractures fèmur, pes 2.1234) amb S72 (incorrecte). GRD correcte: el que correspongui a M84.552A. L\'error principal és conceptual: barrejar S72 (traumàtic) amb M84.5- (patològic).',
    puntsXP: 50
  },
  {
    id: 15,
    titol: "La diabetis que tenia secrets",
    dificultat: 'plata',
    tipus: 'diabetis',
    escenari: `Pacient ingressat per descompensació de la seva diabetis tipus 2. Presenta hiperglucèmia severa (glucosa 420 mg/dL) i deshidratació. No presenta signes de cetoacidosi. El metge diagnostica "Diabetis descompensada". El codificador posa:

DP: E11.9 (Diabetis mellitus tipus 2 sense complicacions)

Error: No codificar la complicació aguda. E11.9 no pot ser DP excepte en debut diabètic sense complicacions (Cap 4, 4.1.5).`,
    codiAssignatDP: 'E11.9',
    codisAssignatsDS: [],
    codiCorrecteDP: 'E11.65',
    codisCorrectesDS: ['Z79.4'],
    explicacio: `Segons la normativa (Cap 4, 4.1.5): "E11.9 no se deberá utilizar como diagnóstico principal excepto para debut diabético sin complicaciones." Per a un ingrés per hiperglucèmia sense cetoacidosi ni coma, el codi correcte és E11.65 (Diabetis tipus 2 amb hiperglucèmia). Exemple oficial del manual 6a Ed: "Paciente con diabetes mal controlada en tratamiento con insulina, que ingresa para control → E11.65 + Z79.4".`,
    normativa: 'CIE-10-ES 6a Ed, Cap 4, 4.1.5: "E11.9 no es DP excepto debut". Exemple oficial pàg 12: "E11.65 Diabetes mellitus tipo 2 con hiperglucemia" + Z79.4 si usa insulina.',
    impacteGRD: 'GRD 294 (Diabetis sense CC, pes 0.9456) amb E11.9 → Infravaloració. GRD correcte amb E11.65: 295 (Diabetis amb CC, pes 1.1245). Diferència: +0.1789 punts.',
    puntsXP: 35
  }
];