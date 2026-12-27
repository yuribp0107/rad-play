(function (root) {
  'use strict';

  var SHARED_IMAGES = {
    rm_cerebro: './src/assets/images/shared/rm_cerebro.png',
    rx_mano: './src/assets/images/shared/rx_mano.jpg',
    angio_vascular: './src/assets/images/shared/angio_vascular.jpg',
    eco_higado: './src/assets/images/shared/eco_higado.jpg',
    rm_columna: './src/assets/images/shared/rm_columna.jpg',
    tc_craneo: './src/assets/images/shared/tc_craneo.jpg',
    rx_torax: './src/assets/images/shared/rx_torax.png',
    tc_abdomen: './src/assets/images/shared/tc_abdomen.jpg',
    neumonia_caso: './src/assets/images/shared/neumonia_caso.jpg',
    scottie_dog: './src/assets/images/shared/scottie_dog.jpg',
    air_crescent: './src/assets/images/shared/air_crescent.jpg',
    dural_tail: './src/assets/images/shared/dural_tail.png',
    coffee_bean: './src/assets/images/shared/coffee_bean.jpg',
    silhouette: './src/assets/images/shared/silhouette.jpg'
  };

  var PLAYER_COLORS = ['#38bdf8', '#fb7185', '#34d399', '#fbbf24'];

  var AI_PROFILES = {
    R1: { level: 'R1', label: 'IA R1', elo: 1050, accuracy: 0.55, betChance: 0.35, stakeFactor: 0.5 },
    R3: { level: 'R3', label: 'IA R3', elo: 1220, accuracy: 0.72, betChance: 0.55, stakeFactor: 0.75 },
    Adjunto: { level: 'Adjunto', label: 'IA Adjunto', elo: 1420, accuracy: 0.88, betChance: 0.75, stakeFactor: 1.0 }
  };

  var BOARD_TILES = [
    { id: 0, name: 'SALIDA', type: 'start', modality: 'INICIO', price: 0, rent: 0, bonus: 200, color: '#fecdd3', label: '+$200' },
    { id: 1, name: 'RX Tórax', type: 'property', modality: 'RX', price: 100, rent: 50, color: '#60a5fa', label: '$100' },
    { id: 2, name: 'Ecografía', type: 'property', modality: 'ECO', price: 120, rent: 60, color: '#34d399', label: '$120' },
    { id: 3, name: 'Doppler Hepático', type: 'property', modality: 'ECO', price: 150, rent: 75, color: '#34d399', label: '$150' },
    { id: 4, name: 'RX Ósea', type: 'property', modality: 'RX', price: 160, rent: 80, color: '#60a5fa', label: '$160' },
    { id: 5, name: 'SALA ESPERA', type: 'rest', modality: 'PAUSA', price: 0, rent: 0, color: '#bfdbfe', label: 'Libre' },
    { id: 6, name: 'TC Cráneo', type: 'property', modality: 'TC', price: 200, rent: 100, color: '#a78bfa', label: '$200' },
    { id: 7, name: 'Contraste IV', type: 'property', modality: 'CONTRASTE', price: 210, rent: 105, color: '#f472b6', label: '$210' },
    { id: 8, name: 'TC Abdomen', type: 'property', modality: 'TC', price: 240, rent: 120, color: '#a78bfa', label: '$240' },
    { id: 9, name: 'Angiografía', type: 'property', modality: 'ANGIO', price: 260, rent: 130, color: '#f472b6', label: '$260' },
    { id: 10, name: 'URGENCIAS', type: 'emergency', modality: 'URGENCIAS', price: 0, rent: 0, fee: 90, color: '#fef08a', label: 'Reto' },
    { id: 11, name: 'RM Cerebro', type: 'property', modality: 'RM', price: 300, rent: 150, color: '#fbbf24', label: '$300' },
    { id: 12, name: 'Protección ALARA', type: 'property', modality: 'ALARA', price: 300, rent: 150, color: '#94a3b8', label: '$300' },
    { id: 13, name: 'RM Columna', type: 'property', modality: 'RM', price: 340, rent: 170, color: '#fbbf24', label: '$340' },
    { id: 14, name: 'Física Médica', type: 'property', modality: 'ALARA', price: 350, rent: 175, color: '#94a3b8', label: '$350' },
    { id: 15, name: 'CONGRESO', type: 'bonus', modality: 'BONUS', price: 0, rent: 0, bonus: 150, color: '#bbf7d0', label: '+$150' },
    { id: 16, name: 'Mamografía', type: 'property', modality: 'RX', price: 380, rent: 190, color: '#fb7185', label: '$380' },
    { id: 17, name: 'CHANCE CLÍNICA', type: 'chance', modality: 'CHANCE', price: 0, rent: 0, color: '#c4b5fd', label: 'Carta' },
    { id: 18, name: 'PET-CT', type: 'property', modality: 'PET', price: 440, rent: 220, color: '#38bdf8', label: '$440' },
    { id: 19, name: 'Med. Nuclear', type: 'property', modality: 'PET', price: 480, rent: 240, color: '#38bdf8', label: '$480' }
  ];

  var CLINICAL_CARDS = [
    {
      id: 'rx_neumonia',
      kind: 'property',
      modality: 'RX',
      title: 'Neumonía lobar (broncograma aéreo)',
      question: 'Radiografía de tórax con opacidad densa y homogénea limitada por cisura y broncograma aéreo evidente. ¿Diagnóstico más probable?',
      options: [
        'Neumonía lobar bacteriana',
        'Atelectasia obstructiva completa',
        'Neumotórax a tensión',
        'Edema pulmonar intersticial aislado'
      ],
      answerIndex: 0,
      pearl: 'El broncograma aéreo confirma ocupación alveolar con vía aérea permeable; la atelectasia obstructiva suele cursar con pérdida de volumen y sin broncograma.',
      stakeBonus: 80,
      imgKey: 'neumonia_caso',
      isReferenceImage: false
    },
    {
      id: 'rx_coffee_bean',
      kind: 'property',
      modality: 'RX',
      title: 'Signo del grano de café',
      question: 'RX abdominal en paciente con distensión y dolor severo: gran asa de colon dilatada en "U" invertida orientada hacia hipocondrio derecho. ¿Diagnóstico?',
      options: [
        'Vólvulo de ciego',
        'Vólvulo de sigma',
        'Invaginación íleo-cólica',
        'Íleo paralítico difuso'
      ],
      answerIndex: 1,
      pearl: 'El vólvulo de sigma produce un asa cerrada haustra-ausente ("grano de café") cuyo vértice apunta hacia el cuadrante superior derecho y emerge de la pelvis.',
      stakeBonus: 95,
      imgKey: 'coffee_bean',
      isReferenceImage: false
    },
    {
      id: 'rx_scottie_dog',
      kind: 'property',
      modality: 'RX',
      title: 'Perrito escocés (Scottie dog)',
      question: 'Proyección oblicua lumbar en atleta joven con lumbalgia mecánica. El trazo radiolúcido en el "cuello" del perrito escocés indica:',
      options: [
        'Espondilolistesis grado IV',
        'Hernia foraminal calcificada',
        'Espondilolisis (defecto de la pars interarticularis)',
        'Fractura por estallido vertebral'
      ],
      answerIndex: 2,
      pearl: 'En la oblicua lumbar, el "collar" del perrito escocés corresponde a fractura o defecto de la pars interarticularis (espondilolisis), más frecuente en L5.',
      stakeBonus: 90,
      imgKey: 'scottie_dog',
      isReferenceImage: false
    },
    {
      id: 'rx_silhouette',
      kind: 'property',
      modality: 'RX',
      title: 'Signo de la silueta de Felson',
      question: 'RX de tórax PA con opacidad basal derecha que borra el borde cardíaco derecho pero respeta el hemidiafragma. ¿Localización más probable?',
      options: [
        'Lóbulo inferior derecho (segmento posterior)',
        'Lóbulo superior derecho (segmento apical)',
        'Espacio pleural posterior libre',
        'Lóbulo medio (segmento medial)'
      ],
      answerIndex: 3,
      pearl: 'Cuando dos estructuras de densidad agua están en contacto anatómico se borra su interfaz: el borde cardíaco derecho se relaciona con el lóbulo medio.',
      stakeBonus: 85,
      imgKey: 'silhouette',
      isReferenceImage: false
    },
    {
      id: 'rx_colles',
      kind: 'property',
      modality: 'RX',
      title: 'Fractura de radio distal (Colles)',
      question: 'Tras caída con mano en extensión, ¿qué define a la fractura de Colles en la radiografía de muñeca?',
      options: [
        'Fractura metafisaria distal con angulación/desplazamiento dorsal',
        'Desplazamiento volar con carpo luxado anteriormente',
        'Fractura intraarticular aislada de la base del 1.er metacarpiano',
        'Avulsión dorsal del piramidal sin compromiso radial'
      ],
      answerIndex: 0,
      pearl: 'Colles = deformidad en "dorso de tenedor" por angulación dorsal del fragmento distal; Smith es su contraparte volar ("pala de jardinero").',
      stakeBonus: 75,
      imgKey: 'rx_mano',
      isReferenceImage: true
    },
    {
      id: 'rx_neumoperitoneo',
      kind: 'emergency',
      modality: 'RX',
      title: 'Aire libre subdiafragmático',
      question: 'RX de tórax en bipedestación con línea radiolúcida creciente bajo el hemidiafragma derecho en abdomen agudo. ¿Primera sospecha crítica?',
      options: [
        'Burbuja gástrica fisiológica',
        'Neumoperitoneo por perforación de víscera hueca',
        'Derrame pleural subpulmonar derecho',
        'Atelectasia lineal basal'
      ],
      answerIndex: 1,
      pearl: 'El aire libre intraperitoneal asciende en bipedestación y se observa bajo los hemidiafragmas. Descarta Chilaiditi buscando ausencia de haustras colónicas.',
      stakeBonus: 110,
      imgKey: 'rx_torax',
      isReferenceImage: true
    },
    {
      id: 'tc_air_crescent',
      kind: 'property',
      modality: 'TC',
      title: 'Signo del creciente aéreo',
      question: 'TC de tórax que muestra masa intracavitaria rodeada por una semiluna radiolúcida (air crescent sign). ¿Asociación clásica?',
      options: [
        'Hamartoma pulmonar periférico',
        'Edema cardiogénico en alas de mariposa',
        'Aspergiloma o aspergilosis angioinvasiva en recuperación',
        'Secuestro intralobar sin cavidad'
      ],
      answerIndex: 2,
      pearl: 'El creciente aéreo ocurre en micetoma (bola fúngica móvil en cavidad previa) o cuando neutropénicos recuperan leucocitos y retraen tejido necrótico.',
      stakeBonus: 100,
      imgKey: 'air_crescent',
      isReferenceImage: false
    },
    {
      id: 'tc_epidural',
      kind: 'emergency',
      modality: 'TC',
      title: 'Hematoma epidural vs subdural',
      question: 'TC craneal sin contraste post-TCE: colección hiperdensa biconvexa (lenticular) que no cruza suturas pero puede cruzar la hoz. ¿Diagnóstico?',
      options: [
        'Hematoma subdural agudo',
        'Hemorragia subaracnoidea traumática',
        'Higroma subdural crónico',
        'Hematoma epidural agudo'
      ],
      answerIndex: 3,
      pearl: 'El hematoma epidural suele ser arterial (meníngea media), forma biconvexa y se detiene en suturas craneales donde la duramadre se adhiere firmemente.',
      stakeBonus: 105,
      imgKey: 'tc_craneo',
      isReferenceImage: true
    },
    {
      id: 'tc_apendicitis',
      kind: 'property',
      modality: 'TC',
      title: 'Apendicitis aguda en TC',
      question: 'En TC abdominal, ¿qué conjunto de hallazgos confirma apendicitis aguda no perforada?',
      options: [
        'Diámetro > 6 mm, pared engrosada/realce y estriación grasa periapendicular',
        'Divertículos colónicos múltiples en sigma sin líquido',
        'Asa colónica invertida en pelvis mayor de 12 cm',
        'Aire en el sistema biliar intrahepático (aerobilia)'
      ],
      answerIndex: 0,
      pearl: 'Un apéndice > 6 mm con ingurgitación mural, cambio graso adyacente o apendicolito tiene alta especificidad; siempre evalúa signos de perforación.',
      stakeBonus: 95,
      imgKey: 'tc_abdomen',
      isReferenceImage: true
    },
    {
      id: 'tc_hsa',
      kind: 'emergency',
      modality: 'URGENCIAS',
      title: 'Cefalea en trueno',
      question: 'Paciente con cefalea súbita "la peor de su vida". En la primera hora, ¿cuál es el estudio de elección para descartar hemorragia subaracnoidea?',
      options: [
        'Radiografía de cráneo AP y lateral',
        'TC de cráneo sin contraste',
        'RM con espectroscopía sin urgencia',
        'Ecografía transcraneal Doppler'
      ],
      answerIndex: 1,
      pearl: 'La TC sin contraste tiene sensibilidad > 95% en las primeras 6 horas para HSA; la sangre aguda se ve hiperdensa en cisternas basales y valles silvianos.',
      stakeBonus: 110,
      imgKey: 'tc_craneo',
      isReferenceImage: true
    },
    {
      id: 'rm_dural_tail',
      kind: 'property',
      modality: 'RM',
      title: 'Signo de la cola dural',
      question: 'RM cerebral T1+gadolinio: lesión extraaxial de base ancha en la convexidad con engrosamiento lineal de la duramadre adyacente. ¿Tumor clásico?',
      options: [
        'Glioblastoma multiforme',
        'Oligodendroglioma frontal',
        'Meningioma',
        'Meduloblastoma de fosa posterior'
      ],
      answerIndex: 2,
      pearl: 'El meningioma es el tumor extraaxial más frecuente; suele mostrar realce intenso homogéneo, hendidura de LCR y "cola dural" reactiva.',
      stakeBonus: 115,
      imgKey: 'dural_tail',
      isReferenceImage: false
    },
    {
      id: 'rm_disco',
      kind: 'property',
      modality: 'RM',
      title: 'Extrusión discal lumbar',
      question: 'En RM lumbar sagital T2, la pérdida de señal discal con desplazamiento focal del núcleo pulposo que contacta la raíz en receso lateral corresponde a:',
      options: [
        'Mielomalacia traumática cervical',
        'Espondilodiscitis piógena avanzada',
        'Hemangioma vertebral benigno',
        'Discopatía degenerativa con hernia discal'
      ],
      answerIndex: 3,
      pearl: 'En T2 el disco sano es hiperintenso por hidratación; la desecación oscurece el disco. Recuerda: en L4-L5 una hernia paracentral suele afectar la raíz L5.',
      stakeBonus: 100,
      imgKey: 'rm_columna',
      isReferenceImage: true
    },
    {
      id: 'rm_dwi_ictus',
      kind: 'chance',
      modality: 'RM',
      title: 'Secuencia clave en ictus hiperagudo',
      question: 'Una vez descartada hemorragia en TC, ¿qué secuencia de RM detecta más precozmente (minutos) el infarto isquémico agudo?',
      options: [
        'Difusión (DWI) con mapa ADC bajo',
        'T1 simple sin contraste',
        'Secuencia T2* eco de gradiente únicamente',
        'FLAIR tardío a las 72 horas'
      ],
      answerIndex: 0,
      pearl: 'El edema citotóxico restringe la difusión del agua: brilla en DWI y cae en mapa ADC antes de que FLAIR o la TC muestren hipodensidad.',
      stakeBonus: 105,
      imgKey: 'rm_cerebro',
      isReferenceImage: true
    },
    {
      id: 'eco_colelitiasis',
      kind: 'property',
      modality: 'ECO',
      title: 'Colelitiasis en ecografía',
      question: 'En ecografía hepatobiliar, foco hiperecogénico móvil intravesicular con sombra acústica posterior nítida. ¿Cuál es el hallazgo?',
      options: [
        'Pólipo vesicular de colesterol',
        'Cálculo vesicular (colelitiasis)',
        'Barro biliar homogéneo',
        'Aire en porta (neumobilia)'
      ],
      answerIndex: 1,
      pearl: 'Los pólipos no son móviles ni dan sombra acústica; los cálculos cambian de posición con el decúbito y absorben el haz generando sombra posterior limpia.',
      stakeBonus: 80,
      imgKey: 'eco_higado',
      isReferenceImage: true
    },
    {
      id: 'eco_budd_chiari',
      kind: 'chance',
      modality: 'ECO',
      title: 'Doppler hepático crítico',
      question: 'Ausencia de flujo o trombosis en las venas suprahepáticas con alteración del flujo portal y congestión hepática. ¿Qué síndrome sugiere?',
      options: [
        'Síndrome de Mirizzi tipo I',
        'Colangitis esclerosante primaria',
        'Síndrome de Budd-Chiari',
        'Hemangioma cavernoso hepático'
      ],
      answerIndex: 2,
      pearl: 'Budd-Chiari corresponde a obstrucción del tracto de salida venoso hepático; el Doppler color y espectral es la primera herramienta no invasiva.',
      stakeBonus: 100,
      imgKey: 'eco_higado',
      isReferenceImage: true
    },
    {
      id: 'angio_oclusion',
      kind: 'property',
      modality: 'ANGIO',
      title: 'Defecto de repleción arterial',
      question: 'Angiografía con corte abrupto de la columna de contraste en la arteria descendente anterior (DA) sin opacificación distal. ¿Qué representa?',
      options: [
        'Fístula arteriovenosa de alto flujo',
        'Malformación cavernosa venosa',
        'Artefacto por calcio parietal mínimo',
        'Oclusión trombótica arterial aguda'
      ],
      answerIndex: 3,
      pearl: 'La interrupción súbita luminal con flujo distal ausente (TIMI 0) define oclusión aguda que requiere reperfusión urgente.',
      stakeBonus: 110,
      imgKey: 'angio_vascular',
      isReferenceImage: true
    },
    {
      id: 'pet_fdg_prep',
      kind: 'property',
      modality: 'PET',
      title: 'Preparación para PET-CT FDG',
      question: 'Antes de administrar 18F-FDG en un estudio oncológico, ¿qué condición es esencial para evitar falsos negativos?',
      options: [
        'Ayuno 4-6 h y glucemia controlada (< 150-200 mg/dL)',
        'Comida rica en carbohidratos 30 min antes',
        'Ejercicio aeróbico intenso justo tras inyectar FDG',
        'Insulina IV en bolo 5 minutos antes del barrido'
      ],
      answerIndex: 0,
      pearl: 'La hiperglucemia y la insulina compiten o desvían la 18F-FDG hacia músculo y miocardio; el reposo térmico evita captación en grasa parda.',
      stakeBonus: 120,
      imgKey: null,
      isReferenceImage: false
    },
    {
      id: 'alara_distancia',
      kind: 'property',
      modality: 'ALARA',
      title: 'Principio ALARA y distancia',
      question: 'Al duplicar la distancia respecto a una fuente puntual de radiación X, ¿cómo cambia la exposición ocupacional?',
      options: [
        'Se reduce a la mitad (50%)',
        'Se reduce a la cuarta parte (25%)',
        'Aumenta al doble (200%)',
        'Permanece exactamente igual'
      ],
      answerIndex: 1,
      pearl: 'Ley del cuadrado inverso: intensidad proporcional a 1/d². Tiempo mínimo, mayor distancia y blindaje plomado son los pilares de ALARA.',
      stakeBonus: 95,
      imgKey: null,
      isReferenceImage: false
    },
    {
      id: 'contraste_anafilaxia',
      kind: 'emergency',
      modality: 'CONTRASTE',
      title: 'Reacción anafilactoide grave',
      question: 'Paciente presenta estridor laríngeo, broncoespasmo e hipotensión 3 minutos tras contraste yodado IV. ¿Fármaco de primera línea inmediato?',
      options: [
        'Loratadina oral 10 mg y observación',
        'Hidrocortisona IV aislada esperando 20 min',
        'Adrenalina intramuscular (0.3-0.5 mg en muslo anterolateral)',
        'Furosemida IV para forzar diuresis'
      ],
      answerIndex: 2,
      pearl: 'En anafilaxia por contraste, la adrenalina IM inmediata salva vidas; antihistamínicos y corticoides son adyuvantes y nunca la reemplazan.',
      stakeBonus: 120,
      imgKey: null,
      isReferenceImage: false
    },
    {
      id: 'contraste_renal',
      kind: 'chance',
      modality: 'CONTRASTE',
      title: 'Prevención de lesión renal (PC-AKI)',
      question: 'En paciente con TFGe < 30 mL/min/1.73 m² que requiere AngioTC urgente vital por sospecha de disección aórtica, ¿qué conducta es correcta?',
      options: [
        'Rechazar definitivamente la AngioTC por creatinina',
        'Administrar contraste gadolinio a triple dosis',
        'Dar manitol IV sin hidratación salina',
        'No retrasar estudio vital; hidratar con SF 0.9% y minimizar volumen'
      ],
      answerIndex: 3,
      pearl: 'Ante riesgo vital inmediato el contraste IV no se difiere; la expansión con suero fisiológico 0.9% y mínima dosis efectiva reducen riesgo de PC-AKI.',
      stakeBonus: 105,
      imgKey: null,
      isReferenceImage: false
    },
    {
      id: 'alara_embarazo',
      kind: 'chance',
      modality: 'ALARA',
      title: 'Sospecha de TEP en gestante',
      question: 'Embarazada con sospecha alta de TEP, RX de tórax normal y sin TVP en Eco Doppler venoso. ¿Siguiente prueba con menor dosis mamaria/fetal según guías?',
      options: [
        'Gammagrafía V/Q (o fase de perfusión sola si es normal)',
        'TC de abdomen y pelvis trifásico',
        'Radiografía lateral de columna lumbar seriada',
        'PET-CT de cuerpo entero con 18F-FDG'
      ],
      answerIndex: 0,
      pearl: 'Con RX de tórax normal, la perfusión V/Q tiene excelente valor predictivo negativo y significativamente menor dosis glandular mamaria que la AngioTC.',
      stakeBonus: 110,
      imgKey: null,
      isReferenceImage: false
    },
    {
      id: 'tc_neumotorax',
      kind: 'emergency',
      modality: 'URGENCIAS',
      title: 'Neumotórax a tensión',
      question: 'Trauma torácico con desviación traqueal contralateral, hipotensión, ingurgitación yugular y timpanismo unilateral. ¿Qué se indica antes que la TC?',
      options: [
        'Programar RM torácica urgente',
        'Descompresión torácica inmediata (sin esperar imagen)',
        'Realizar espirometría forzada',
        'Esperar control con RX en 6 horas'
      ],
      answerIndex: 1,
      pearl: 'El neumotórax a tensión es una emergencia clínica: nunca retrases la descompresión torácica para obtener una radiografía o TC.',
      stakeBonus: 115,
      imgKey: null,
      isReferenceImage: false
    }
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function updateElo(currentElo, opponentElo, score01, k) {
    if (
      root.RadPlay &&
      root.RadPlay.progress &&
      typeof root.RadPlay.progress.updateElo === 'function'
    ) {
      return root.RadPlay.progress.updateElo(currentElo, opponentElo, score01, k);
    }
    var cur = Number.isFinite(currentElo) ? currentElo : 1200;
    var opp = Number.isFinite(opponentElo) ? opponentElo : 1200;
    var s = Number.isFinite(score01) ? Math.max(0, Math.min(1, score01)) : 0.5;
    var kVal = Number.isFinite(k) && k > 0 ? k : 24;
    var expected = 1 / (1 + Math.pow(10, (opp - cur) / 400));
    return Math.round(cur + kVal * (s - expected));
  }

  function getAiProfile(level) {
    if (level && Object.prototype.hasOwnProperty.call(AI_PROFILES, level)) {
      return AI_PROFILES[level];
    }
    return AI_PROFILES.R3;
  }

  function createGame(players, options) {
    if (!Array.isArray(players) || players.length < 2 || players.length > 4) {
      throw new Error('RadioPoly requiere entre 2 y 4 jugadores.');
    }
    var opts = options && typeof options === 'object' ? options : {};
    var startingCredits = Number.isFinite(opts.startingCredits) && opts.startingCredits >= 200
      ? Math.round(opts.startingCredits)
      : 1200;
    var maxRounds = Number.isFinite(opts.maxRounds) && opts.maxRounds >= 1
      ? Math.round(opts.maxRounds)
      : 12;
    var stakeEnabled = opts.stakeEnabled !== false;
    var defaultStake = Number.isFinite(opts.defaultStake) && opts.defaultStake >= 0
      ? Math.round(opts.defaultStake)
      : 100;

    var normalizedPlayers = players.map(function (p, idx) {
      var raw = p && typeof p === 'object' ? p : {};
      var isAI = Boolean(raw.isAI);
      var aiLevel = isAI ? (raw.aiLevel || 'R3') : null;
      var aiProf = isAI ? getAiProfile(aiLevel) : null;
      var name = typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim().slice(0, 24)
        : (isAI ? aiProf.label + ' #' + (idx + 1) : 'Residente ' + (idx + 1));
      var credits = Number.isFinite(raw.credits) && raw.credits > 0
        ? Math.round(raw.credits)
        : startingCredits;
      var elo = Number.isFinite(raw.elo) && raw.elo > 0
        ? Math.round(raw.elo)
        : (aiProf ? aiProf.elo : 1200);
      return {
        id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : 'p' + (idx + 1),
        name: name,
        color: typeof raw.color === 'string' && raw.color ? raw.color : PLAYER_COLORS[idx % PLAYER_COLORS.length],
        isAI: isAI,
        aiLevel: aiProf ? aiProf.level : null,
        elo: elo,
        credits: credits,
        position: 0,
        properties: [],
        bankrupt: false,
        correct: 0,
        wrong: 0,
        streak: 0,
        duelsWon: 0,
        duelsLost: 0
      };
    });

    return {
      players: normalizedPlayers,
      currentPlayerIndex: 0,
      round: 1,
      maxRounds: maxRounds,
      turnCount: 1,
      phase: 'await_roll',
      tiles: clone(BOARD_TILES),
      owners: {},
      pending: null,
      history: [],
      missedItems: [],
      usedCardIds: [],
      stakeEnabled: stakeEnabled,
      defaultStake: defaultStake,
      startingCredits: startingCredits,
      finished: false,
      winnerId: null
    };
  }

  function getActivePlayer(state) {
    return state.players[state.currentPlayerIndex] || null;
  }

  function getPlayerById(state, id) {
    for (var i = 0; i < state.players.length; i += 1) {
      if (state.players[i].id === id) return state.players[i];
    }
    return null;
  }

  function rollDice(state, forcedValue) {
    var next = clone(state);
    if (next.finished) {
      return { state: next, player: getActivePlayer(next), steps: 0, from: 0, to: 0, passedStart: false, tile: null };
    }
    var player = getActivePlayer(next);
    var steps;
    if (Number.isInteger(forcedValue) && forcedValue >= 1 && forcedValue <= 6) {
      steps = forcedValue;
    } else {
      steps = 1 + Math.floor(Math.random() * 6);
    }

    var from = player.position;
    var rawPos = from + steps;
    var passedStart = rawPos >= next.tiles.length;
    var to = rawPos % next.tiles.length;
    player.position = to;

    if (passedStart) {
      player.credits += 200;
      next.history.push(player.name + ' pasó por SALIDA (+$200).');
    }

    next.phase = 'landed';
    return {
      state: next,
      player: player,
      steps: steps,
      from: from,
      to: to,
      passedStart: passedStart,
      tile: next.tiles[to]
    };
  }

  function pickCard(state, tile, cardOrIndex) {
    if (cardOrIndex && typeof cardOrIndex === 'object' && cardOrIndex.id) {
      return clone(cardOrIndex);
    }
    if (Number.isInteger(cardOrIndex) && cardOrIndex >= 0 && cardOrIndex < CLINICAL_CARDS.length) {
      return clone(CLINICAL_CARDS[cardOrIndex]);
    }

    var usedMap = {};
    for (var i = 0; i < state.usedCardIds.length; i += 1) {
      usedMap[state.usedCardIds[i]] = true;
    }

    var pool = CLINICAL_CARDS.filter(function (c) {
      return !usedMap[c.id];
    });
    if (pool.length === 0) {
      state.usedCardIds = [];
      pool = CLINICAL_CARDS.slice();
    }

    var preferred = pool.filter(function (c) {
      if (tile.type === 'emergency') return c.kind === 'emergency' || c.modality === 'URGENCIAS' || c.modality === 'CONTRASTE';
      if (tile.type === 'chance') return c.kind === 'chance' || c.modality === 'ALARA' || c.modality === 'CONTRASTE';
      if (tile.modality) return c.modality === tile.modality;
      return false;
    });

    var source = preferred.length > 0 ? preferred : pool;
    var chosen = source[Math.floor(Math.random() * source.length)];
    state.usedCardIds.push(chosen.id);
    return clone(chosen);
  }

  function resolveTile(state, cardOrIndex) {
    var next = clone(state);
    var player = getActivePlayer(next);
    var tile = next.tiles[player.position];

    if (tile.type === 'start') {
      next.phase = 'ready_next';
      next.pending = null;
      next.history.push(player.name + ' descansó en SALIDA.');
      return { state: next, action: 'start', tile: tile, card: null, pending: null };
    }

    if (tile.type === 'rest') {
      next.phase = 'ready_next';
      next.pending = null;
      next.history.push(player.name + ' tuvo turno libre en ' + tile.name + '.');
      return { state: next, action: 'rest', tile: tile, card: null, pending: null };
    }

    if (tile.type === 'bonus') {
      var bonus = tile.bonus || 150;
      player.credits += bonus;
      next.phase = 'ready_next';
      next.pending = null;
      next.history.push(player.name + ' ganó beca en CONGRESO (+$' + bonus + ').');
      return { state: next, action: 'bonus', tile: tile, bonus: bonus, card: null, pending: null };
    }

    if (tile.type === 'emergency') {
      var emCard = pickCard(next, tile, cardOrIndex);
      next.pending = {
        mode: 'emergency',
        tileId: tile.id,
        ownerId: null,
        baseRent: tile.fee || 90,
        stake: 0,
        card: emCard,
        betAccepted: true
      };
      next.phase = 'challenge';
      return { state: next, action: 'emergency', tile: tile, card: emCard, pending: clone(next.pending) };
    }

    if (tile.type === 'chance') {
      var chCard = pickCard(next, tile, cardOrIndex);
      next.pending = {
        mode: 'chance',
        tileId: tile.id,
        ownerId: null,
        baseRent: Math.round((chCard.stakeBonus || 80) * 0.5),
        stake: 0,
        card: chCard,
        betAccepted: true
      };
      next.phase = 'challenge';
      return { state: next, action: 'chance', tile: tile, card: chCard, pending: clone(next.pending) };
    }

    // Property tile
    var ownerId = next.owners[tile.id] || null;
    if (!ownerId) {
      var acqCard = pickCard(next, tile, cardOrIndex);
      next.pending = {
        mode: 'acquire',
        tileId: tile.id,
        ownerId: null,
        baseRent: Math.round(tile.price * 0.4),
        stake: 0,
        card: acqCard,
        betAccepted: true
      };
      next.phase = 'challenge';
      return { state: next, action: 'acquire', tile: tile, card: acqCard, pending: clone(next.pending) };
    }

    if (ownerId === player.id) {
      var selfBonus = Math.round(tile.rent * 0.5);
      player.credits += selfBonus;
      next.phase = 'ready_next';
      next.pending = null;
      next.history.push(player.name + ' cobró bono docente en su sala ' + tile.name + ' (+$' + selfBonus + ').');
      return { state: next, action: 'own_property', tile: tile, bonus: selfBonus, card: null, pending: null };
    }

    var owner = getPlayerById(next, ownerId);
    if (!owner || owner.bankrupt) {
      var reclaimCard = pickCard(next, tile, cardOrIndex);
      next.pending = {
        mode: 'acquire',
        tileId: tile.id,
        ownerId: null,
        baseRent: Math.round(tile.price * 0.4),
        stake: 0,
        card: reclaimCard,
        betAccepted: true
      };
      next.phase = 'challenge';
      return { state: next, action: 'acquire', tile: tile, card: reclaimCard, pending: clone(next.pending) };
    }

    var duelCard = pickCard(next, tile, cardOrIndex);
    var defaultStake = next.stakeEnabled ? Math.min(next.defaultStake, Math.max(0, owner.credits), Math.max(0, player.credits)) : 0;
    next.pending = {
      mode: 'rival_duel',
      tileId: tile.id,
      ownerId: owner.id,
      baseRent: tile.rent,
      stake: defaultStake,
      card: duelCard,
      betAccepted: !next.stakeEnabled
    };
    next.phase = next.stakeEnabled ? 'duel_bet' : 'challenge';
    return { state: next, action: 'rival_duel', tile: tile, card: duelCard, pending: clone(next.pending) };
  }

  function applyBet(state, stakeAmount, acceptDuel) {
    var next = clone(state);
    if (!next.pending || next.pending.mode !== 'rival_duel') {
      throw new Error('No hay un duelo rival activo para apostar.');
    }
    var challenger = getActivePlayer(next);
    var owner = getPlayerById(next, next.pending.ownerId);
    var tile = next.tiles[next.pending.tileId];
    var baseRent = next.pending.baseRent;

    if (acceptDuel === false) {
      challenger.credits -= baseRent;
      if (owner) owner.credits += baseRent;
      if (challenger.credits <= 0) challenger.bankrupt = true;
      next.history.push(challenger.name + ' pagó renta directa de $' + baseRent + ' a ' + (owner ? owner.name : 'rival') + ' en ' + tile.name + '.');
      next.pending = null;
      next.phase = 'ready_next';
      checkSoloSurvivor(next);
      return { state: next, accepted: false, stake: 0, rentPaid: baseRent };
    }

    var numericStake = Number.isFinite(stakeAmount) ? Math.round(stakeAmount) : 0;
    var maxCap = Math.min(400, Math.max(0, baseRent * 2));
    var clamped = Math.max(0, Math.min(maxCap, numericStake));
    next.pending.stake = clamped;
    next.pending.betAccepted = true;
    next.phase = 'challenge';
    return { state: next, accepted: true, stake: clamped, rentPaid: 0 };
  }

  function checkSoloSurvivor(state) {
    var alive = state.players.filter(function (p) { return !p.bankrupt; });
    if (alive.length <= 1) {
      state.finished = true;
      state.phase = 'finished';
      var winner = getWinner(state);
      state.winnerId = winner ? winner.id : null;
    }
  }

  function answerChallenge(state, optionIndex) {
    var next = clone(state);
    if (!next.pending || !next.pending.card) {
      throw new Error('No hay un reto clínico pendiente.');
    }
    var player = getActivePlayer(next);
    var pending = next.pending;
    var card = pending.card;
    var tile = next.tiles[pending.tileId];
    var isCorrect = optionIndex === card.answerIndex;
    var delta = 0;
    var rentPaid = 0;
    var stakeTransferred = 0;
    var summary = '';

    if (isCorrect) {
      player.correct += 1;
      player.streak += 1;
    } else {
      player.wrong += 1;
      player.streak = 0;
      next.missedItems.push({
        playerId: player.id,
        playerName: player.name,
        title: card.title,
        modality: card.modality,
        yourAnswer: card.options[optionIndex] || 'Sin respuesta',
        correctAnswer: card.options[card.answerIndex],
        note: card.pearl
      });
    }

    if (pending.mode === 'acquire') {
      if (isCorrect) {
        next.owners[tile.id] = player.id;
        if (player.properties.indexOf(tile.id) === -1) {
          player.properties.push(tile.id);
        }
        delta = card.stakeBonus || 80;
        player.credits += delta;
        summary = player.name + ' adquirió ' + tile.name + ' (+$' + delta + ').';
      } else {
        delta = -pending.baseRent;
        player.credits += delta;
        summary = player.name + ' falló en ' + tile.name + ' y pagó multa de $' + pending.baseRent + '.';
      }
    } else if (pending.mode === 'rival_duel') {
      var owner = getPlayerById(next, pending.ownerId);
      var rent = pending.baseRent;
      var stake = pending.stake || 0;
      if (isCorrect) {
        player.duelsWon += 1;
        if (owner) owner.duelsLost += 1;
        stakeTransferred = stake;
        player.credits += stake;
        if (owner) owner.credits -= stake;
        delta = stake;
        rentPaid = 0;
        if (stake > 0) {
          summary = player.name + ' ganó el duelo en ' + tile.name + ': evitó renta ($' + rent + ') y ganó apuesta de $' + stake + '.';
        } else {
          summary = player.name + ' respondió bien en ' + tile.name + ': renta ($' + rent + ') anulada.';
        }
      } else {
        player.duelsLost += 1;
        if (owner) owner.duelsWon += 1;
        rentPaid = rent;
        stakeTransferred = -stake;
        var totalDue = rent + stake;
        player.credits -= totalDue;
        if (owner) owner.credits += totalDue;
        delta = -totalDue;
        summary = player.name + ' falló el duelo en ' + tile.name + ' y pagó $' + totalDue + ' (renta $' + rent + ' + apuesta $' + stake + ') a ' + (owner ? owner.name : 'rival') + '.';
      }
      if (owner && owner.credits <= 0) owner.bankrupt = true;
    } else if (pending.mode === 'emergency') {
      if (isCorrect) {
        delta = card.stakeBonus || 100;
        player.credits += delta;
        summary = player.name + ' resolvió la URGENCIA (+$' + delta + ').';
      } else {
        delta = -pending.baseRent;
        player.credits += delta;
        summary = player.name + ' falló la URGENCIA y pagó $' + pending.baseRent + '.';
      }
    } else if (pending.mode === 'chance') {
      if (isCorrect) {
        delta = card.stakeBonus || 90;
        player.credits += delta;
        summary = player.name + ' acertó Chance Clínica (+$' + delta + ').';
      } else {
        delta = -pending.baseRent;
        player.credits += delta;
        summary = player.name + ' falló Chance Clínica (-$' + pending.baseRent + ').';
      }
    }

    if (player.credits <= 0) {
      player.bankrupt = true;
    }

    next.history.push(summary);
    next.pending = null;
    next.phase = 'ready_next';
    checkSoloSurvivor(next);

    return {
      state: next,
      correct: isCorrect,
      delta: delta,
      rentPaid: rentPaid,
      stakeTransferred: stakeTransferred,
      card: card,
      pearl: card.pearl,
      summary: summary
    };
  }

  function calculateNetWorth(player, tiles) {
    var tileList = Array.isArray(tiles) ? tiles : BOARD_TILES;
    var propSum = 0;
    for (var i = 0; i < player.properties.length; i += 1) {
      var id = player.properties[i];
      for (var t = 0; t < tileList.length; t += 1) {
        if (tileList[t].id === id) {
          propSum += tileList[t].price || 0;
          break;
        }
      }
    }
    return player.credits + propSum;
  }

  function getStandings(state) {
    var tiles = state.tiles || BOARD_TILES;
    return state.players
      .map(function (p) {
        return Object.assign({}, p, {
          netWorth: calculateNetWorth(p, tiles)
        });
      })
      .sort(function (a, b) {
        if (Boolean(a.bankrupt) !== Boolean(b.bankrupt)) {
          return a.bankrupt ? 1 : -1;
        }
        if (b.netWorth !== a.netWorth) return b.netWorth - a.netWorth;
        if (b.credits !== a.credits) return b.credits - a.credits;
        return b.correct - a.correct;
      });
  }

  function getWinner(state) {
    var standings = getStandings(state);
    return standings.length > 0 ? standings[0] : null;
  }

  function nextTurn(state) {
    var next = clone(state);
    if (next.finished) {
      var doneWinner = getWinner(next);
      return { state: next, activePlayer: getActivePlayer(next), round: next.round, finished: true, winner: doneWinner };
    }

    var n = next.players.length;
    var alive = next.players.filter(function (p) { return !p.bankrupt; });
    if (alive.length <= 1) {
      next.finished = true;
      next.phase = 'finished';
      var soleWinner = getWinner(next);
      next.winnerId = soleWinner ? soleWinner.id : null;
      return { state: next, activePlayer: soleWinner, round: next.round, finished: true, winner: soleWinner };
    }

    var startIdx = next.currentPlayerIndex;
    var candidate = startIdx;
    var wrapped = false;
    for (var step = 1; step <= n; step += 1) {
      candidate = (startIdx + step) % n;
      if (candidate <= startIdx) wrapped = true;
      if (!next.players[candidate].bankrupt) {
        break;
      }
    }

    next.currentPlayerIndex = candidate;
    if (wrapped) {
      next.round += 1;
    }
    next.turnCount += 1;
    next.pending = null;

    if (next.round > next.maxRounds) {
      next.finished = true;
      next.phase = 'finished';
      var finalWinner = getWinner(next);
      next.winnerId = finalWinner ? finalWinner.id : null;
      return { state: next, activePlayer: finalWinner, round: next.maxRounds, finished: true, winner: finalWinner };
    }

    next.phase = 'await_roll';
    return {
      state: next,
      activePlayer: getActivePlayer(next),
      round: next.round,
      finished: false,
      winner: null
    };
  }

  function computeEloAdjustments(playersOrState, winnerId, k) {
    var kVal = Number.isFinite(k) && k > 0 ? k : 24;
    var isState = playersOrState && Array.isArray(playersOrState.players);
    var players = isState ? playersOrState.players : playersOrState;
    if (!Array.isArray(players) || players.length < 2) {
      return [];
    }

    var tiles = isState ? playersOrState.tiles : BOARD_TILES;
    var enriched = players.map(function (p, idx) {
      var nw = typeof p.netWorth === 'number'
        ? p.netWorth
        : (Array.isArray(p.properties) ? calculateNetWorth(p, tiles) : (p.credits || 0));
      return {
        id: p.id || 'p' + (idx + 1),
        name: p.name || 'Jugador ' + (idx + 1),
        elo: Number.isFinite(p.elo) ? Math.round(p.elo) : 1200,
        bankrupt: Boolean(p.bankrupt),
        netWorth: nw,
        isWinner: Boolean(winnerId && p.id === winnerId)
      };
    });

    var n = enriched.length;
    var denom = n - 1;
    return enriched.map(function (a, i) {
      var sumScore = 0;
      var sumExpected = 0;
      for (var j = 0; j < n; j += 1) {
        if (i === j) continue;
        var b = enriched[j];
        var s;
        if (winnerId) {
          if (a.isWinner && !b.isWinner) s = 1;
          else if (!a.isWinner && b.isWinner) s = 0;
          else if (a.bankrupt !== b.bankrupt) s = a.bankrupt ? 0 : 1;
          else if (a.netWorth > b.netWorth) s = 1;
          else if (a.netWorth < b.netWorth) s = 0;
          else s = 0.5;
        } else {
          if (a.bankrupt !== b.bankrupt) s = a.bankrupt ? 0 : 1;
          else if (a.netWorth > b.netWorth) s = 1;
          else if (a.netWorth < b.netWorth) s = 0;
          else s = 0.5;
        }
        var exp = 1 / (1 + Math.pow(10, (b.elo - a.elo) / 400));
        sumScore += s;
        sumExpected += exp;
      }
      var avgScore = sumScore / denom;
      var avgExpected = sumExpected / denom;
      var avgOppElo = enriched.reduce(function (acc, item, idx) {
        return idx === i ? acc : acc + item.elo;
      }, 0) / denom;
      var after = updateElo(a.elo, avgOppElo, avgScore, kVal);
      if (n > 2) {
        after = Math.round(a.elo + kVal * (avgScore - avgExpected));
      }
      return {
        id: a.id,
        name: a.name,
        before: a.elo,
        after: after,
        delta: after - a.elo
      };
    });
  }

  function pickAiBet(state, aiLevel, rng) {
    var prof = getAiProfile(aiLevel);
    var rand = typeof rng === 'function' ? rng : Math.random;
    var player = getActivePlayer(state);
    var pending = state.pending;
    if (!pending || pending.mode !== 'rival_duel') {
      return { accept: true, stake: 0 };
    }
    var canAffordRent = player.credits >= pending.baseRent;
    var accept = !canAffordRent || rand() < (prof.betChance + 0.25);
    if (!accept) {
      return { accept: false, stake: 0 };
    }
    var baseStake = state.defaultStake || 100;
    var stake = Math.round(baseStake * prof.stakeFactor);
    var maxAffordable = Math.max(0, Math.min(400, pending.baseRent * 2, player.credits));
    return {
      accept: true,
      stake: Math.min(stake, maxAffordable)
    };
  }

  function pickAiAnswer(card, aiLevel, rng) {
    var prof = getAiProfile(aiLevel);
    var rand = typeof rng === 'function' ? rng : Math.random;
    if (rand() < prof.accuracy) {
      return card.answerIndex;
    }
    var wrongIndices = [];
    for (var i = 0; i < card.options.length; i += 1) {
      if (i !== card.answerIndex) wrongIndices.push(i);
    }
    return wrongIndices[Math.floor(rand() * wrongIndices.length)];
  }

  var api = {
    SHARED_IMAGES: SHARED_IMAGES,
    PLAYER_COLORS: PLAYER_COLORS,
    AI_PROFILES: AI_PROFILES,
    BOARD_TILES: BOARD_TILES,
    CLINICAL_CARDS: CLINICAL_CARDS,
    createGame: createGame,
    getActivePlayer: getActivePlayer,
    getPlayerById: getPlayerById,
    rollDice: rollDice,
    resolveTile: resolveTile,
    applyBet: applyBet,
    answerChallenge: answerChallenge,
    calculateNetWorth: calculateNetWorth,
    getStandings: getStandings,
    getWinner: getWinner,
    nextTurn: nextTurn,
    updateElo: updateElo,
    computeEloAdjustments: computeEloAdjustments,
    pickAiBet: pickAiBet,
    pickAiAnswer: pickAiAnswer
  };

  root.RadioPolyLogic = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
