(function (root) {
  'use strict';

  var CT_PRESETS = {
    pulmon:     { label: 'Pulmón',     ww: 1500, wl: -600 },
    mediastino: { label: 'Mediastino', ww: 350,  wl: 50 },
    osea:       { label: 'Ósea',       ww: 1800, wl: 400 },
    cerebro:    { label: 'Cerebro',    ww: 80,   wl: 40 },
    subdural:   { label: 'Subdural',   ww: 200,  wl: 75 },
    abdomen:    { label: 'Abdomen',    ww: 400,  wl: 50 }
  };

  var RX_PRESETS = {
    rx_torax:   { label: 'RX Tórax',     ww: 1400, wl: 450 },
    rx_abdomen: { label: 'RX Abdomen',   ww: 900,  wl: 300 },
    rx_spn:     { label: 'RX SPN',       ww: 1200, wl: 500 },
    rx_craneo:  { label: 'RX Cráneo',    ww: 1600, wl: 650 },
    rx_osea:    { label: 'RX Ósea',      ww: 1800, wl: 700 },
    rx_partes:  { label: 'Partes Blandas', ww: 450, wl: 120 }
  };

  var ALL_PRESETS = {};
  var k;
  for (k in CT_PRESETS) {
    if (Object.prototype.hasOwnProperty.call(CT_PRESETS, k)) {
      ALL_PRESETS[k] = { label: CT_PRESETS[k].label, ww: CT_PRESETS[k].ww, wl: CT_PRESETS[k].wl };
    }
  }
  for (k in RX_PRESETS) {
    if (Object.prototype.hasOwnProperty.call(RX_PRESETS, k)) {
      ALL_PRESETS[k] = { label: RX_PRESETS[k].label, ww: RX_PRESETS[k].ww, wl: RX_PRESETS[k].wl };
    }
  }

  var PACS_CASES = [
    {
      id: 'tc_pulmon',
      title: 'TC Tórax: Parénquima Pulmonar',
      modality: 'TC',
      region: 'Tórax · Parénquima',
      sliceLabel: 'TC Axial · Tórax',
      imageUrl: './src/assets/images/ct_ventana_pulmonar_1797551591903.jpg',
      clinicalHistory: 'Varón de 58 años fumador con disnea progresiva y estudio para pesquisa de nódulo pulmonar y patrón intersticial fino.',
      mission: 'Ajusta el centro (WL) a valores negativos de aire alveolar y amplía el ancho (WW) para desplegar la trama broncovascular.',
      huHint: 'Aire ~ -1000 UH · Parénquima sano ~ -700 a -900 UH · Nódulo sólido ~ +20 a +60 UH',
      startPreset: 'mediastino',
      startWW: 350,
      startWL: 50,
      targetPreset: 'pulmon',
      idealWW: 1500,
      idealWL: -600,
      toleranceWW: 300,
      toleranceWL: 150,
      question: 'Con la ventana pulmonar óptima (WW 1500 / WL -600), ¿por qué el parénquima sano no aparece completamente negro?',
      options: [
        'Porque el nivel (WL -600) y el ancho amplio (WW 1500) reservan tonos de gris desde -1350 hasta +150 UH.',
        'Porque el aire puro tiene densidad +50 UH y se suma a la atenuación pleural.',
        'Porque la ventana estrecha satura las costillas y oscurece el mediastino.',
        'Porque el contraste yodado eleva de forma basal todo el pulmón a +200 UH.'
      ],
      answerIndex: 0,
      pearl: 'La ventana pulmonar abarca aproximadamente [-1350, +150] UH (WL -600 ± WW/2). Si usas mediastino (WL +50), todo el aire alveolar queda por debajo del límite inferior y se funde en negro uniforme, ocultando nódulos pequeños y enfisema.'
    },
    {
      id: 'tc_mediastino',
      title: 'TC Tórax: Evaluación Mediastínica',
      modality: 'TC',
      region: 'Tórax · Partes Blandas',
      sliceLabel: 'TC Axial · Mediastino',
      imageUrl: './src/assets/images/ct_ventana_mediastino_1797551591474.jpg',
      clinicalHistory: 'Mujer de 62 años con sospecha de adenopatías paratraqueales, derrame pleural bilateral y valoración de grandes vasos.',
      mission: 'Estrecha el ancho (WW) y lleva el nivel (WL) al rango de tejidos blandos para diferenciar grasa, músculo, líquido y vasos.',
      huHint: 'Grasa ~ -90 UH · Líquido ~ 0 a +15 UH · Tejido blando ~ +35 a +60 UH',
      startPreset: 'pulmon',
      startWW: 1500,
      startWL: -600,
      targetPreset: 'mediastino',
      idealWW: 350,
      idealWL: 50,
      toleranceWW: 100,
      toleranceWL: 35,
      question: '¿Qué hallazgo mediastínico se distingue con máxima claridad al cambiar de ventana pulmonar a mediastínica (WW 350 / WL +50)?',
      options: [
        'Los bronquiolos terminales periféricos y el atrapamiento aéreo en vidrio esmerilado.',
        'La diferencia entre adenopatías, grasa mediastínica, pericardio y líquido pleural.',
        'El patrón trabecular fino del cuerpo vertebral y las microfracturas costales.',
        'La hiperdensidad de microcalcificaciones intralobulares menores a 0.2 mm.'
      ],
      answerIndex: 1,
      pearl: 'En ventana mediastínica ([-125, +225] UH), la grasa (-90 UH) se vuelve oscura, el derrame (0–15 UH) gris intermedio y los ganglios/grandes vasos más claros, permitiendo separar estructuras contiguas de partes blandas.'
    },
    {
      id: 'tc_osea',
      title: 'TC Esquelética: Cortical y Trabecular',
      modality: 'TC',
      region: 'Columna · Esqueleto',
      sliceLabel: 'TC Axial · Ventana Ósea',
      imageUrl: './src/assets/images/ct_ventana_osea_1797551593782.jpg',
      clinicalHistory: 'Paciente politraumatizado con dolor axial intenso. Se requiere descartar trazos de fractura cortical y compromiso del canal.',
      mission: 'Eleva el nivel (WL) hacia valores positivos altos y utiliza un ancho (WW) amplio para desaturar el hueso compacto.',
      huHint: 'Hueso esponjoso ~ +250 a +500 UH · Cortical densa ~ +1000 a +1800 UH',
      startPreset: 'abdomen',
      startWW: 400,
      startWL: 50,
      targetPreset: 'osea',
      idealWW: 1800,
      idealWL: 400,
      toleranceWW: 400,
      toleranceWL: 150,
      question: '¿Qué ocurre con el hueso cortical cuando se intenta leer una fractura vertebral en ventana de partes blandas (WW 400 / WL +50)?',
      options: [
        'Se vuelve invisible y adquiere el mismo tono negro que el aire paravertebral.',
        'Satura a blanco puro sobre +250 UH, borrando fisuras corticales y trabéculas internas.',
        'Reduce la dosis de radiación efectiva recibida por la médula espinal.',
        'Aumenta la resolución temporal para suprimir el artefacto de movimiento respiratorio.'
      ],
      answerIndex: 1,
      pearl: 'Con WL +50 / WW 400, todo vóxel ≥ +250 UH se pinta blanco máximo (255). Una ventana ósea (WW 1800 / WL +400, rango [-500, +1300] UH) distribuye el gris sobre la cortical y el hueso esponjoso para detectar fracturas sutiles y lesiones líticas.'
    },
    {
      id: 'tc_cerebro',
      title: 'TC Cráneo: Parénquima Cerebral',
      modality: 'TC',
      region: 'Encéfalo · Parénquima',
      sliceLabel: 'TC Axial · Cerebro',
      imageUrl: './src/assets/images/ct_ventana_cerebro_1797551592523.jpg',
      clinicalHistory: 'Adulto de 69 años con déficit motor agudo de 2 horas. Se busca diferenciación sustancia gris/blanca y signos precoces de isquemia.',
      mission: 'Usa una ventana muy estrecha (WW ~80) centrada en la densidad media del encéfalo (WL ~40) para maximizar el contraste fino.',
      huHint: 'LCR ~ 0–15 UH · Sustancia blanca ~ +28 UH · Sustancia gris ~ +38 UH',
      startPreset: 'osea',
      startWW: 1800,
      startWL: 400,
      targetPreset: 'cerebro',
      idealWW: 80,
      idealWL: 40,
      toleranceWW: 25,
      toleranceWL: 15,
      question: '¿Por qué el parénquima cerebral exige un ancho de ventana tan estrecho (WW ~80 UH) en comparación con el pulmón o el hueso?',
      options: [
        'Porque la sustancia gris (+38 UH) y la blanca (+28 UH) difieren apenas en ~10 UH.',
        'Porque el LCR mide +900 UH y debe oscurecerse junto con la calota craneal.',
        'Porque las calcificaciones pineales sólo aparecen si WW es menor a 10 UH.',
        'Porque el aire de los senos paranasales reduce la resolución espacial en modo amplio.'
      ],
      answerIndex: 0,
      pearl: 'Solo ~8 a 12 UH separan la corteza cerebral (+38 UH) de la sustancia blanca (+28 UH). Una ventana estrecha (WW 80 / WL +40, rango [0, +80] UH) asigna ~3 niveles de gris por cada UH, haciendo visibles la pérdida de diferenciación corticosubcortical y el edema citotóxico precoz.'
    },
    {
      id: 'tc_subdural',
      title: 'TC Cráneo Trauma: Colección Subdural',
      modality: 'TC',
      region: 'Cráneo · Trauma TEC',
      sliceLabel: 'TC Axial · Subdural',
      imageUrl: './src/assets/images/ct_ventana_subdural_1797551593953.jpg',
      clinicalHistory: 'Varón de 46 años tras caída con golpe lateral y cefalea progresiva. Se busca una lámina sanguínea aguda adyacente a la tabla interna.',
      mission: 'Ajusta una ventana intermedia de sangre/cráneo (WL ~75, WW ~200) para separar el hematoma hiperdenso del blanco de la calota.',
      huHint: 'Parénquima ~ +35 UH · Sangre aguda ~ +65 a +80 UH · Hueso ~ +1000 UH',
      startPreset: 'osea',
      startWW: 1800,
      startWL: 400,
      targetPreset: 'subdural',
      idealWW: 200,
      idealWL: 75,
      toleranceWW: 60,
      toleranceWL: 25,
      question: '¿Qué ventaja clave ofrece la ventana subdural (WW 200 / WL +75) frente a la ventana cerebral estándar (WW 80 / WL +40) en el TEC?',
      options: [
        'Muestra el hueso trabecular diploico sin alterar el contraste del LCR ventricular.',
        'Evita que una delgada colección aguda (+75 UH) se confunda con el blanco de la tabla interna.',
        'Convierte el hematoma isodenso crónico en una lesión marcadamente hipodensa (-200 UH).',
        'Suprime por completo la presencia de vasos del polígono de Willis en fase basal.'
      ],
      answerIndex: 1,
      pearl: 'En ventana cerebral estándar ([0, +80] UH), la sangre aguda (+70–80 UH) roza la saturación blanca igual que la tabla interna del cráneo. Subir a WW 200 / WL +75 ([-25, +175] UH) separa claramente la lámina subdural del hueso y desenmascara hematomas delgados.'
    },
    {
      id: 'tc_abdomen',
      title: 'TC Abdomen: Vísceras y Retroperitoneo',
      modality: 'TC',
      region: 'Abdomen · Vísceras',
      sliceLabel: 'TC Axial · Abdomen',
      imageUrl: './src/assets/images/ct_ventana_abdomen_1797551594445.jpg',
      clinicalHistory: 'Mujer de 51 años con dolor abdominal en estudio por posible lesión focal hepática y evaluación de riñones, bazo y grasa peritoneal.',
      mission: 'Configura la ventana abdominal estándar (WW ~400, WL ~50) para balancear el contraste de vísceras sólidas, grasa y líquido libre.',
      huHint: 'Grasa retroperitoneal ~ -90 UH · Líquido ~ 0–15 UH · Hígado ~ +55 UH',
      startPreset: 'pulmon',
      startWW: 1500,
      startWL: -600,
      targetPreset: 'abdomen',
      idealWW: 400,
      idealWL: 50,
      toleranceWW: 100,
      toleranceWL: 35,
      question: 'En una TC abdominal sin contraste, ¿qué par de densidades guía la lectura en ventana abdominal (WW 400 / WL +50)?',
      options: [
        'Hígado (~+55 UH) ligeramente más hiperdenso que el bazo (~+45 UH) y grasa oscura (~-90 UH).',
        'Aire intestinal (+600 UH) brillando más que la cortical renal (+20 UH).',
        'Líquido ascítico (-800 UH) confundido con el aire subdiafragmático.',
        'Hueso vertebral (+40 UH) fusionado con el músculo psoas.'
      ],
      answerIndex: 0,
      pearl: 'La ventana abdominal ([-150, +250] UH) es ideal para comparar vísceras parenquimatosas (hígado ~10 UH sobre el bazo en basal), grasa retroperitoneal negativa que delinea los planos fasciales y líquido libre. Para buscar microlesiones hepáticas sutiles se suele estrechar aún más (ventana hepática WW 150 / WL +70).'
    },
    {
      id: 'rx_torax_pa',
      title: 'RX Tórax PA: Latitud Torácica Amplia',
      modality: 'RX',
      region: 'Tórax · Radiografía Digital',
      sliceLabel: 'RX Digital · Tórax PA',
      imageUrl: './src/assets/images/rx_torax_pa_1797550908198.jpg',
      clinicalHistory: 'Paciente de 34 años con tos febril. Se revisan simultáneamente campos pulmonares, área retrocardíaca, hilios y senos costofrénicos.',
      mission: 'Aplica una ventana amplia de tórax digital (RX Tórax) para evitar quemar los campos pulmonares o blanquear el mediastino.',
      huHint: 'DR usa valores de presentación relativos · Latitud amplia equilibra aire y mediastino',
      startPreset: 'rx_partes',
      startWW: 450,
      startWL: 120,
      targetPreset: 'rx_torax',
      idealWW: 1400,
      idealWL: 450,
      toleranceWW: 450,
      toleranceWL: 250,
      question: 'Al reducir excesivamente el ancho de ventana (WW muy estrecho) en una RX de tórax PA digital, ¿qué riesgo diagnóstico aumenta?',
      options: [
        'Ocultar condensaciones retrocardíacas o nódulos sobrepuestos al diafragma por falta de latitud.',
        'Duplicar artificialmente el tamaño del índice cardiotorácico en más de 50%.',
        'Convertir una proyección posteroanterior en anteroposterior por efecto geométrico.',
        'Aumentar el kilovoltaje efectivo del tubo después de haber adquirido el estudio.'
      ],
      answerIndex: 0,
      pearl: 'Una RX de tórax PA bien expuesta y ventaneada con latitud amplia permite ver la columna dorsal apenas esbozada tras la silueta cardíaca, sin perder la trama vascular periférica. Estrechar demasiado WW recorta extremos y oculta lesiones retrocardíacas o apicales.'
    },
    {
      id: 'rx_craneo_lat',
      title: 'RX Cráneo Lateral: Silla Turca y Bóveda',
      modality: 'RX',
      region: 'Cráneo · Perfil Estricto',
      sliceLabel: 'RX Digital · Cráneo Lateral',
      imageUrl: './src/assets/images/rx_craneo_lat_1797550908114.jpg',
      clinicalHistory: 'Control de cefalea crónica y sospecha de lesión ósea focal. Se inspeccionan silla turca, suturas craneales y seno esfenoidal.',
      mission: 'Ajusta el rango a RX Cráneo para conservar el detalle de la tabla craneal sin perder la neumatización del seno esfenoidal.',
      huHint: 'Latitud media-amplia separa díploe, tabla interna/externa y aire esfenoidal',
      startPreset: 'rx_partes',
      startWW: 450,
      startWL: 120,
      targetPreset: 'rx_craneo',
      idealWW: 1600,
      idealWL: 650,
      toleranceWW: 450,
      toleranceWL: 250,
      question: '¿Qué criterio técnico confirma que una proyección lateral de cráneo está bien alineada antes de interpretar la silla turca?',
      options: [
        'Superposición exacta de las clinoides anteriores, techos orbitarios y conductos auditivos externos.',
        'Visualización separada y simétrica de ambos senos maxilares por debajo de los peñascos.',
        'Aparecimiento de las clavículas equidistantes respecto de las apófisis espinosas.',
        'Inclinación caudal de 30° mostrando el agujero magno centrado.'
      ],
      answerIndex: 0,
      pearl: 'En el cráneo lateral estricto se superponen ambos peñascos, las ramas mandibulares y los techos orbitarios. Esto impide falsas imágenes de erosión o doble contorno en la silla turca; en sospecha de patología intracraneal aguda, la TC sin contraste sigue siendo el estudio de elección.'
    },
    {
      id: 'rx_abdomen_ap',
      title: 'RX Abdomen Simple AP: Gas y Líneas Grasas',
      modality: 'RX',
      region: 'Abdomen · Supino',
      sliceLabel: 'RX Digital · Abdomen AP',
      imageUrl: './src/assets/images/rx_abdomen_ap_1797550908837.jpg',
      clinicalHistory: 'Paciente de 49 años con dolor cólico lumbar y distensión abdominal. Se evalúa distribución de gas intestinal, psoas y calcificaciones.',
      mission: 'Utiliza la ventana intermedia de RX Abdomen para resaltar el contraste sutil entre gas, tejido blando y litiasis tenues.',
      huHint: 'Menor WW que hueso · Suficiente contraste para grasa del psoas y litiasis',
      startPreset: 'rx_osea',
      startWW: 1800,
      startWL: 700,
      targetPreset: 'rx_abdomen',
      idealWW: 900,
      idealWL: 300,
      toleranceWW: 350,
      toleranceWL: 200,
      question: '¿Por qué la ventana de abdomen en radiografía digital suele ser más estrecha que la de tórax o esqueleto denso?',
      options: [
        'Porque el abdomen presenta diferencias de atenuación mucho más sutiles entre vísceras, líquido y grasa.',
        'Porque la densidad radiográfica del gas colónico es idéntica a la de las crestas ilíacas.',
        'Porque la ventana ancha bloquea el registro digital de las apófisis transversas lumbares.',
        'Porque la radiación dispersa no afecta a las radiografías abdominales en decúbito.'
      ],
      answerIndex: 0,
      pearl: 'En abdomen simple coexisten tejidos de atenuación muy parecida (hígado, riñón, músculo psoas, líquido). Reducir moderadamente el WW incrementa el contraste local y ayuda a visualizar las líneas grasas preperitoneales, sombras renales y litiasis radiopacas tenues.'
    },
    {
      id: 'rx_mano_pa',
      title: 'RX Mano PA: Trabécula y Cortical Fina',
      modality: 'RX',
      region: 'Extremidad Superior · Mano',
      sliceLabel: 'RX Digital · Mano PA',
      imageUrl: './src/assets/images/rx_mano_pa_1797550907919.jpg',
      clinicalHistory: 'Mujer de 54 años con rigidez matutina y sospecha de erosiones marginales y edema de partes blandas periarticulares.',
      mission: 'Sube a la ventana RX Ósea (amplia y de nivel alto) para inspeccionar simultáneamente cortical, espacio articular y sombra blanda.',
      huHint: 'Alto WW conserva cortical fina y partes blandas periarticulares al mismo tiempo',
      startPreset: 'rx_partes',
      startWW: 450,
      startWL: 120,
      targetPreset: 'rx_osea',
      idealWW: 1800,
      idealWL: 700,
      toleranceWW: 450,
      toleranceWL: 250,
      question: 'Al ajustar la ventana en una RX de mano PA por sospecha de artritis inflamatoria, ¿qué combinación de elementos debe permanecer legible?',
      options: [
        'Cortical periarticular, patrón trabecular, espacio articular y contorno de partes blandas.',
        'Únicamente las diáfisis metacarpianas saturadas en blanco puro sin tejidos blandos.',
        'Solo los huesos del carpo ocultando completamente las falanges distales.',
        'El tejido celular subcutáneo negro absoluto para ocultar el aumento de volumen articular.'
      ],
      answerIndex: 0,
      pearl: 'La ventana ósea equilibrada evita perder el contorno de partes blandas (edema fusiforme) mientras mantiene nítidas la cortical fina y las erosiones marginales. El rayo central en Mano PA debe incidir perpendicular sobre la 3.ª articulación metacarpofalángica.'
    },
    {
      id: 'rx_hombro_ap',
      title: 'RX Hombro AP: Espacio Glenohumeral y Troquíter',
      modality: 'RX',
      region: 'Cintura Escapular · Hombro',
      sliceLabel: 'RX Digital · Hombro AP',
      imageUrl: './src/assets/images/rx_hombro_ap_1797550910400.jpg',
      clinicalHistory: 'Deportista de 29 años con traumatismo anterior. Se evalúa cabeza humeral, troquíter, espacio subacromial y calcificaciones tendinosas.',
      mission: 'Selecciona latitud RX Ósea para despejar la cabeza humeral sin sobreexponer la clavícula distal ni el borde acromial.',
      huHint: 'Compensa espesor variable entre cintura escapular gruesa y articulación acromioclavicular',
      startPreset: 'rx_abdomen',
      startWW: 900,
      startWL: 300,
      targetPreset: 'rx_osea',
      idealWW: 1800,
      idealWL: 700,
      toleranceWW: 450,
      toleranceWL: 250,
      question: 'En una proyección AP de hombro con sospecha de tendinopatía cálcica o fractura no desplazada, ¿qué beneficio aporta ampliar WW?',
      options: [
        'Permite leer en la misma toma la articulación acromioclavicular fina y la cabeza humeral densa.',
        'Elimina la necesidad de obtener una proyección lateral en Y escapular en trauma agudo.',
        'Aumenta la rotación externa del húmero de manera electrónica en el posproceso.',
        'Convierte cualquier calcificación pequeña en una imagen radiolúcida oscura.'
      ],
      answerIndex: 0,
      pearl: 'El hombro combina zonas de muy distinta atenuación (acromion/clavícula distal vs tórax/glenoides). Una latitud amplia (RX Ósea) evita quemar la articulación acromioclavicular mientras conserva detalle del troquíter. Nunca descartes una luxación posterior sin añadir una vista ortogonal (Y escapular o axilar).'
    },
    {
      id: 'rx_waters_spn',
      title: 'RX Proyección de Waters: Senos Maxilares',
      modality: 'RX',
      region: 'Senos Paranasales · Facial',
      sliceLabel: 'RX Digital · Waters (SPN)',
      imageUrl: './src/assets/images/rx_waters_spn_1797550908648.jpg',
      clinicalHistory: 'Paciente de 26 años con dolor facial unilateral y rinorrea. Se desean valorar niveles hidroaéreos y piso orbitario.',
      mission: 'Ajusta el nivel a RX SPN (latitud media-amplia) para contrastar el aire intrasinusal frente al engrosamiento mucoso y el reborde óseo.',
      huHint: 'Contraste equilibrado entre aire negro en senos maxilares y hueso del piso orbitario',
      startPreset: 'rx_partes',
      startWW: 450,
      startWL: 120,
      targetPreset: 'rx_spn',
      idealWW: 1200,
      idealWL: 500,
      toleranceWW: 400,
      toleranceWL: 250,
      question: '¿Qué referencia anatómica confirma una angulación óptima en la proyección de Waters (occipitomentoniana)?',
      options: [
        'Los bordes superiores de ambos peñascos quedan proyectados justo por debajo de los senos maxilares.',
        'Los peñascos cubren por completo la mitad inferior de ambas órbitas.',
        'El arco cigomático desaparece detrás de la columna cervical alta.',
        'Las apófisis mastoides se superponen exactamente sobre la línea media del tabique nasal.'
      ],
      answerIndex: 0,
      pearl: 'En la proyección de Waters (línea orbitomeatal a 37° del receptor), los peñascos descienden bajo los senos maxilares dejándolos libres de superposición. Si además hay sospecha de nivel hidroaéreo, la toma debe adquirirse en bipedestación con haz horizontal.'
    }
  ];

  function toFiniteNumber(value) {
    if (value === null || value === undefined || value === '') return NaN;
    var n = Number(value);
    return Number.isFinite(n) ? n : NaN;
  }

  function getCaseById(caseId) {
    for (var i = 0; i < PACS_CASES.length; i += 1) {
      if (PACS_CASES[i].id === caseId) return PACS_CASES[i];
    }
    return null;
  }

  function getPresetsForModality(modality) {
    var src = String(modality || '').toUpperCase() === 'RX' ? RX_PRESETS : CT_PRESETS;
    var copy = {};
    for (var key in src) {
      if (Object.prototype.hasOwnProperty.call(src, key)) {
        copy[key] = { label: src[key].label, ww: src[key].ww, wl: src[key].wl };
      }
    }
    return copy;
  }

  function buildDirectionHint(ww, wl, caseObj, wwInTol, wlInTol) {
    if (wwInTol && wlInTol) {
      return 'Ventana dentro del rango diagnóstico óptimo.';
    }
    var parts = [];
    if (!wwInTol) {
      parts.push(ww < caseObj.idealWW ? 'amplía WW' : 'estrecha WW');
    }
    if (!wlInTol) {
      parts.push(wl < caseObj.idealWL ? 'sube WL' : 'baja WL');
    }
    return 'Ajuste sugerido: ' + parts.join(' y ') + '.';
  }

  function evaluateWindowSetting(caseObj, ww, wl) {
    if (!caseObj || typeof caseObj !== 'object') {
      return {
        caseId: null,
        ww: NaN,
        wl: NaN,
        idealWW: NaN,
        idealWL: NaN,
        diffWW: Infinity,
        diffWL: Infinity,
        wwInTolerance: false,
        wlInTolerance: false,
        inTolerance: false,
        windowScore: 0,
        grade: 'invalid',
        feedback: 'Caso no válido.'
      };
    }

    var numWW = toFiniteNumber(ww);
    var numWL = toFiniteNumber(wl);
    var idealWW = toFiniteNumber(caseObj.idealWW);
    var idealWL = toFiniteNumber(caseObj.idealWL);
    var tolWW = Math.max(1, toFiniteNumber(caseObj.toleranceWW) || 1);
    var tolWL = Math.max(1, toFiniteNumber(caseObj.toleranceWL) || 1);

    if (!Number.isFinite(numWW) || !Number.isFinite(numWL) || !Number.isFinite(idealWW) || !Number.isFinite(idealWL)) {
      return {
        caseId: caseObj.id || null,
        ww: numWW,
        wl: numWL,
        idealWW: idealWW,
        idealWL: idealWL,
        diffWW: Infinity,
        diffWL: Infinity,
        wwInTolerance: false,
        wlInTolerance: false,
        inTolerance: false,
        windowScore: 0,
        grade: 'invalid',
        feedback: 'Valores WW/WL inválidos.'
      };
    }

    var diffWW = Math.abs(numWW - idealWW);
    var diffWL = Math.abs(numWL - idealWL);
    var ratioWW = diffWW / tolWW;
    var ratioWL = diffWL / tolWL;
    var wwInTolerance = diffWW <= tolWW;
    var wlInTolerance = diffWL <= tolWL;
    var inTolerance = wwInTolerance && wlInTolerance;

    var windowScore;
    if (inTolerance) {
      var avgRatio = (ratioWW + ratioWL) * 0.5;
      windowScore = Math.round(Math.max(70, 100 - avgRatio * 30));
    } else {
      var excess = Math.max(0, Math.max(ratioWW, ratioWL) - 1);
      windowScore = Math.round(Math.max(0, 69 * (1 - excess / 4)));
    }

    var grade;
    if (inTolerance && windowScore >= 90) {
      grade = 'optimal';
    } else if (inTolerance) {
      grade = 'acceptable';
    } else if (windowScore >= 40) {
      grade = 'close';
    } else {
      grade = 'poor';
    }

    return {
      caseId: caseObj.id || null,
      ww: Math.round(numWW),
      wl: Math.round(numWL),
      idealWW: idealWW,
      idealWL: idealWL,
      diffWW: Math.round(diffWW),
      diffWL: Math.round(diffWL),
      wwInTolerance: wwInTolerance,
      wlInTolerance: wlInTolerance,
      inTolerance: inTolerance,
      windowScore: windowScore,
      grade: grade,
      feedback: buildDirectionHint(numWW, numWL, caseObj, wwInTolerance, wlInTolerance)
    };
  }

  function evaluateCaseAnswer(caseObj, selectedIndex, ww, wl) {
    var winEval = evaluateWindowSetting(caseObj, ww, wl);
    var safeOptions = caseObj && Array.isArray(caseObj.options) ? caseObj.options : [];
    var correctIndex = caseObj && Number.isInteger(caseObj.answerIndex) ? caseObj.answerIndex : -1;
    var picked = Number.isInteger(selectedIndex) ? selectedIndex : -1;
    var answerCorrect = picked >= 0 && picked === correctIndex;
    var totalScore = Math.round(winEval.windowScore * 0.4) + (answerCorrect ? 60 : 0);
    var passed = answerCorrect && winEval.inTolerance;

    return {
      caseId: caseObj ? caseObj.id : null,
      title: caseObj ? caseObj.title : 'Caso desconocido',
      modality: caseObj ? caseObj.modality : '',
      selectedIndex: picked,
      correctIndex: correctIndex,
      selectedLabel: picked >= 0 && picked < safeOptions.length ? safeOptions[picked] : 'Sin respuesta',
      correctLabel: correctIndex >= 0 && correctIndex < safeOptions.length ? safeOptions[correctIndex] : '',
      answerCorrect: answerCorrect,
      windowInTolerance: winEval.inTolerance,
      windowScore: winEval.windowScore,
      windowEval: winEval,
      totalScore: Math.max(0, Math.min(100, totalScore)),
      passed: passed,
      pearl: caseObj ? caseObj.pearl : ''
    };
  }

  function computePacsSummary(results) {
    var list = Array.isArray(results) ? results.filter(function (item) {
      return item && typeof item === 'object';
    }) : [];

    var totalCases = list.length;
    if (totalCases === 0) {
      return {
        totalCases: 0,
        correctAnswers: 0,
        optimalWindows: 0,
        passedCases: 0,
        accuracyPct: 0,
        windowAccuracyPct: 0,
        avgScore: 0,
        avgWindowScore: 0,
        xpEarned: 0,
        missedItems: [],
        pearl: 'Completa al menos un caso ajustando WW/WL y respondiendo la pregunta diagnóstica para obtener tu resumen.'
      };
    }

    var correctAnswers = 0;
    var optimalWindows = 0;
    var passedCases = 0;
    var sumScore = 0;
    var sumWindowScore = 0;
    var missedItems = [];

    for (var i = 0; i < list.length; i += 1) {
      var r = list[i];
      if (r.answerCorrect) correctAnswers += 1;
      if (r.windowInTolerance) optimalWindows += 1;
      if (r.passed) passedCases += 1;
      sumScore += Number.isFinite(r.totalScore) ? r.totalScore : 0;
      sumWindowScore += Number.isFinite(r.windowScore) ? r.windowScore : 0;

      if (!r.passed) {
        var winInfo = r.windowEval
          ? 'WW ' + r.windowEval.ww + ' / WL ' + r.windowEval.wl
          : 'Sin ventana';
        var idealInfo = r.windowEval
          ? 'WW ' + r.windowEval.idealWW + ' / WL ' + r.windowEval.idealWL
          : '';
        var yourParts = [];
        var correctParts = [];
        if (!r.answerCorrect) {
          yourParts.push(r.selectedLabel || 'Sin respuesta');
          correctParts.push(r.correctLabel || '');
        }
        if (!r.windowInTolerance) {
          yourParts.push('Ventana ' + winInfo);
          if (idealInfo) correctParts.push('Objetivo ' + idealInfo);
        }
        missedItems.push({
          title: r.title || ('Caso #' + (i + 1)),
          yourAnswer: yourParts.join(' · '),
          correctAnswer: correctParts.join(' · '),
          note: r.pearl || ''
        });
      }
    }

    var accuracyPct = Math.round((correctAnswers / totalCases) * 100);
    var windowAccuracyPct = Math.round((optimalWindows / totalCases) * 100);
    var avgScore = Math.round(sumScore / totalCases);
    var avgWindowScore = Math.round(sumWindowScore / totalCases);
    var xpEarned = Math.min(250, Math.max(20, passedCases * 18 + correctAnswers * 6 + Math.round(avgWindowScore * 0.3)));

    var pearl;
    if (missedItems.length === 0) {
      pearl = 'Dominio completo de ventanas TC y latitud RX: recuerda ajustar siempre WW (contraste) y WL (centro) según la densidad del tejido objetivo antes de descartar hallazgos sutiles.';
    } else {
      pearl = missedItems[0].note || 'Ajusta el centro (WL) a la densidad UH del tejido objetivo y estrecha el ancho (WW) solo cuando necesites separar estructuras de densidad muy cercana.';
    }

    return {
      totalCases: totalCases,
      correctAnswers: correctAnswers,
      optimalWindows: optimalWindows,
      passedCases: passedCases,
      accuracyPct: accuracyPct,
      windowAccuracyPct: windowAccuracyPct,
      avgScore: avgScore,
      avgWindowScore: avgWindowScore,
      xpEarned: xpEarned,
      missedItems: missedItems,
      pearl: pearl
    };
  }

  var api = {
    CT_PRESETS: CT_PRESETS,
    RX_PRESETS: RX_PRESETS,
    ALL_PRESETS: ALL_PRESETS,
    PACS_CASES: PACS_CASES,
    getCaseById: getCaseById,
    getPresetsForModality: getPresetsForModality,
    evaluateWindowSetting: evaluateWindowSetting,
    evaluateCaseAnswer: evaluateCaseAnswer,
    computePacsSummary: computePacsSummary
  };

  root.PacsWindowLogic = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
