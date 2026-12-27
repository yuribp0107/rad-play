// Pure game logic, stage layouts, commute clock, physics, enemy AI & radiology
// clinical checkpoints for "Guardia Radiológica: Camino al Servicio" (Turno a Tiempo).
// Classic browser-safe IIFE (no import/export) compatible with file:// and bun test.

(function (root) {
  'use strict';

  var DAYS_OF_WEEK = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

  var STAGES = [
    {
      id: 'bus',
      index: 1,
      code: 'TRAMO 1/3',
      name: 'Rumbo al Autobús · ALARA',
      shortName: 'Autobús',
      location: 'Avenida · Pre-Guardia',
      startMinutes: 6 * 60 + 45, // 06:45
      deadlineMinutes: 7 * 60,   // 07:00
      baseTimeLimit: 75,
      length: 3920,
      goalX: 3620,
      goalLabel: 'PARADERO 104',
      goalTitle: '¡Alcanzaste el Autobús!',
      goalSubtitle: 'Repasaste ALARA y seguridad de contraste camino al paradero. Siguiente parada: estación de metro y seguridad RM.',
      nextActionLabel: 'Ir al Metro (RM)',
      missReason: 'Se escapó el autobús de las 07:00. ¡A correr más rápido en la próxima guardia!',
      platformStyles: ['awning', 'car_roof', 'bus_bench'],
      pitType: 'manhole',
    },
    {
      id: 'metro',
      index: 2,
      code: 'TRAMO 2/3',
      name: 'Conexión al Metro · RM / RX',
      shortName: 'Metro',
      location: 'Subterráneo · Zonas RM',
      startMinutes: 7 * 60 + 20, // 07:20
      deadlineMinutes: 7 * 60 + 35, // 07:35
      baseTimeLimit: 75,
      length: 4160,
      goalX: 3840,
      goalLabel: 'ANDÉN 2 · RM',
      goalTitle: '¡Subiste al Metro!',
      goalSubtitle: 'Superaste el cribado de Zonas RM y los hallazgos agudos de RX/TC. Último tramo: acceso al Servicio de Radiología.',
      nextActionLabel: 'Ir a Urgencias RX/TC',
      missReason: 'Cerraron las puertas del metro en hora punta. ¡No alcanzaste el trasbordo a Radiología!',
      platformStyles: ['mezzanine', 'escalator', 'ticket_booth'],
      pitType: 'tracks',
    },
    {
      id: 'hospital',
      index: 3,
      code: 'TRAMO 3/3',
      name: 'Servicio de Radiología · Urgencias',
      shortName: 'Hospital',
      location: 'Sala de Lectura · TC/RX',
      startMinutes: 7 * 60 + 50, // 07:50
      deadlineMinutes: 8 * 60,   // 08:00
      baseTimeLimit: 80,
      length: 4380,
      goalX: 4040,
      goalLabel: 'SALA RX/TC 08:00',
      goalTitle: '¡Guardia Radiológica a Tiempo!',
      goalSubtitle: 'Fichaste en Radiología antes de las 08:00 listo para Código Ictus, Angio-TC y urgencias críticas.',
      nextActionLabel: 'Siguiente Guardia',
      missReason: 'Sonaron las 08:00 antes de entrar a la Sala de Radiología. ¡Llegaste tarde al pase de turno!',
      platformStyles: ['scaffold', 'ambulance_roof', 'crosswalk_island'],
      pitType: 'roadwork',
    },
  ];

  var COMMUTE_QUIPS = [
    '¡Permiso, Código Ictus!',
    '¡Cuidado: Zona IV RM!',
    '¡ALARA: distancia y plomo!',
    '¡Sin metal junto al imán!',
    '¡Mi café antes del informe!',
    '¡Bolo arterial en curso!',
    '¡Quedan minutos para las 08:00!',
  ];

  // 12 distinct radiology clinical checkpoints (4 per stage)
  var RAD_CHECKPOINTS = [
    // Stage 1: ALARA & Contrast Safety
    {
      id: 'alara_shield',
      stageIndex: 1,
      shortTag: 'ALARA',
      category: 'Protección Radiológica',
      title: 'Principio ALARA en guardia',
      prompt: '¿Qué combinación minimiza la dosis ocupacional en fluoroscopia o portátil?',
      options: [
        'Menor tiempo, mayor distancia y blindaje plomado (0,5 mm Pb)',
        'Acercarse más al tubo y prolongar el tiempo de disparo'
      ],
      correctIndex: 0,
      pearl: 'La intensidad de radiación cae con el cuadrado de la distancia (ley inversa del cuadrado): alejarse 2x reduce la dosis 4x.',
    },
    {
      id: 'contrast_allergy',
      stageIndex: 1,
      shortTag: 'ALERGIA',
      category: 'Contraste Yodado',
      title: 'Triaje de alergia previa al yodo',
      prompt: 'Paciente con anafilaxia previa documentada a contraste yodado EV:',
      options: [
        'Evaluar estudio alternativo sin yodo o premedicación/manejo coordinado',
        'Administrar el mismo bolo EV sin cambios ni vigilancia'
      ],
      correctIndex: 0,
      pearl: 'Una reacción grave previa no se ignora: priorizar modalidad alternativa (RM/US) o protocolo de premedicación con equipo de urgencias.',
    },
    {
      id: 'egfr_renal',
      stageIndex: 1,
      shortTag: 'TFGe',
      category: 'Seguridad Contraste',
      title: 'Función renal antes de TC contrastada',
      prompt: 'Con TFGe < 30 mL/min/1,73 m² en estudio no vital, ¿qué conducta aplica?',
      options: [
        'Hidratación guiada y valorar alternativa sin contraste según riesgo/beneficio',
        'Duplicar la dosis de yodo para acortar el barrido'
      ],
      correctIndex: 0,
      pearl: 'En urgencias vitales (p. ej. Código Ictus o trauma mayor) no se retrasa la Angio-TC por esperar creatinina, pero en electivos se evalúa TFGe.',
    },
    {
      id: 'collimation_rx',
      stageIndex: 1,
      shortTag: 'COLIMAR',
      category: 'Calidad de Imagen',
      title: 'Colimación en RX digital',
      prompt: '¿Qué beneficio directo aporta colimar al área anatómica de interés?',
      options: [
        'Menor radiación dispersa, menor dosis y mejor contraste',
        'Aumentar el campo irradiado para evitar repetir nunca'
      ],
      correctIndex: 0,
      pearl: 'La colimación estrecha protege tejidos radiosensibles adyacentes y mejora la nitidez diagnóstica.',
    },

    // Stage 2: MRI Safety Zones & Acute RX/CT
    {
      id: 'mri_zone_4',
      stageIndex: 2,
      shortTag: 'RM Z-IV',
      category: 'Seguridad RM',
      title: 'Peligro ferromagnético en Zona IV',
      prompt: 'Un auxiliar intenta entrar a la sala del imán con un cilindro de O₂ de acero:',
      options: [
        'Detenerlo de inmediato: riesgo mortal de efecto proyectil',
        'Permitir el ingreso si el equipo no está escaneando'
      ],
      correctIndex: 0,
      pearl: 'El campo magnético estático de RM (1,5–3 T) permanece encendido 24/7 aunque no haya secuencia activa.',
    },
    {
      id: 'mri_zone_2',
      stageIndex: 2,
      shortTag: 'RM Z-II',
      category: 'Seguridad RM',
      title: 'Cribado obligatorio antes de Zona III',
      prompt: '¿En qué zona de seguridad RM se realiza el cuestionario y retiro metálico?',
      options: [
        'Zona II (interfaz controlada antes de cruzar a Zona III/IV)',
        'Dentro de la sala del imán (Zona IV) antes de cerrar la puerta'
      ],
      correctIndex: 0,
      pearl: 'Todo paciente, acompañante y personal debe ser cribado en Zona II antes de acceder al perímetro magnético.',
    },
    {
      id: 'pneumothorax_rx',
      stageIndex: 2,
      shortTag: 'NTX RX',
      category: 'RX Tórax Urgente',
      title: 'Neumotórax a tensión en portátil',
      prompt: 'Hiperclaridad pleural sin trama vascular y desviación contralateral mediastínica:',
      options: [
        'Comunicar urgencia inmediata para descompresión sin esperar informe',
        'Programar RX de control en 24 horas'
      ],
      correctIndex: 0,
      pearl: 'El neumotórax a tensión es una emergencia clínica: la radiografía no debe retrasar la descompresión torácica.',
    },
    {
      id: 'subdural_ct',
      stageIndex: 2,
      shortTag: 'HSD TC',
      category: 'Neuro TC',
      title: 'Hematoma subdural agudo',
      prompt: '¿Qué morfología distingue al hematoma subdural agudo en TC sin contraste?',
      options: [
        'Semiluna cóncava que cruza suturas pero no la hoz ni el tentorio',
        'Lente biconvexa limitada estrictamente por las suturas craneales'
      ],
      correctIndex: 0,
      pearl: 'El subdural (semiluna) suele originarse en venas puente; el epidural (lente biconvexa) en arteria meníngea media.',
    },

    // Stage 3: Stroke Code & Emergency CT
    {
      id: 'stroke_code',
      stageIndex: 3,
      shortTag: 'ICTUS',
      category: 'Código Ictus',
      title: 'Primera prueba en Código Ictus',
      prompt: 'Déficit neurológico focal súbito (<4,5 h): primera prueba de imagen:',
      options: [
        'TC de cráneo sin contraste para descartar hemorragia antes de trombólisis',
        'RM diferida con gadolinio al día siguiente'
      ],
      correctIndex: 0,
      pearl: 'La TC simple urgente descarta sangrado intracraneal en minutos y permite puntuar ASPECTS.',
    },
    {
      id: 'epidural_ct',
      stageIndex: 3,
      shortTag: 'HED TC',
      category: 'Neuro TC',
      title: 'Hematoma epidural temporal',
      prompt: 'Colección hiperdensa biconvexa que no cruza suturas tras trauma temporal:',
      options: [
        'Hematoma epidural (clásicamente arteria meníngea media)',
        'Hematoma subdural crónico venoso bilateral'
      ],
      correctIndex: 0,
      pearl: 'La duramadre se adhiere firmemente a las suturas, lo que confiere el aspecto lenticular biconvexo al hematoma epidural.',
    },
    {
      id: 'pneumoperitoneum',
      stageIndex: 3,
      shortTag: 'AIRE',
      category: 'Abdomen Urgente',
      title: 'Signo de neumoperitoneo libre',
      prompt: 'Semiluna aérea bajo ambos hemidiafragmas en RX de tórax en bipedestación:',
      options: [
        'Sospechar perforación de víscera hueca y alertar a cirugía urgente',
        'Interpretar siempre como burbuja gástrica benigna'
      ],
      correctIndex: 0,
      pearl: 'Si el paciente no tolera bipedestación, la RX en decúbito lateral izquierdo (rayo horizontal) detecta aire libre sobre el hígado.',
    },
    {
      id: 'tep_cta',
      stageIndex: 3,
      shortTag: 'TEP TC',
      category: 'Angio-TC Tórax',
      title: 'Sobrecarga ventricular en TEP',
      prompt: 'En Angio-TC positiva para TEP, ¿qué índice sugiere disfunción del VD?',
      options: [
        'Relación de diámetros VD/VI > 0,9 y abombamiento septal',
        'Relación de diámetros VD/VI < 0,5'
      ],
      correctIndex: 0,
      pearl: 'Evaluar la relación VD/VI en plano axial/4 cámaras ayuda a estratificar gravedad hemodinámica en TEP agudo.',
    },
  ];

  var PHYSICS = {
    gravity: 1680,            // px/s^2
    moveSpeed: 315,           // px/s
    accelGround: 2400,        // px/s^2
    accelAir: 1750,           // px/s^2
    frictionGround: 2300,     // px/s^2
    jumpVelocity: -640,       // px/s
    doubleJumpVelocity: -575,
    jumpCutMultiplier: 0.48,
    maxFallSpeed: 920,
    coyoteDuration: 0.11,     // s
    jumpBufferDuration: 0.12, // s
    shoutCooldown: 0.36,      // s
    shoutSpeed: 640,          // px/s
    shoutLife: 0.52,          // s
  };

  function getStageConfig(stageIndex) {
    var clamped = Math.max(1, Math.min(STAGES.length, Math.floor(stageIndex)));
    return STAGES[clamped - 1];
  }

  function getStageCheckpoints(stageIndex) {
    var clamped = Math.max(1, Math.min(STAGES.length, Math.floor(stageIndex)));
    return RAD_CHECKPOINTS.filter(function (cp) { return cp.stageIndex === clamped; }).map(function (cp) {
      return {
        id: cp.id,
        stageIndex: cp.stageIndex,
        shortTag: cp.shortTag,
        category: cp.category,
        title: cp.title,
        prompt: cp.prompt,
        options: cp.options.slice(),
        correctIndex: cp.correctIndex,
        pearl: cp.pearl,
      };
    });
  }

  function evaluateCheckpointAnswer(checkpoint, selectedIndex) {
    if (!checkpoint) {
      return { correct: false, pointsDelta: 0, timeBonusSec: 0, pearl: '', missedItem: null };
    }
    var ok = selectedIndex === checkpoint.correctIndex;
    if (ok) {
      return {
        correct: true,
        pointsDelta: 400,
        timeBonusSec: 5,
        pearl: checkpoint.pearl,
        missedItem: null,
      };
    }
    var chosen = (checkpoint.options && checkpoint.options[selectedIndex]) || 'Sin respuesta';
    var right = (checkpoint.options && checkpoint.options[checkpoint.correctIndex]) || '';
    return {
      correct: false,
      pointsDelta: 0,
      timeBonusSec: 0,
      pearl: checkpoint.pearl,
      missedItem: {
        title: checkpoint.category + ' · ' + checkpoint.title,
        yourAnswer: chosen,
        correctAnswer: right,
        note: checkpoint.pearl,
      },
    };
  }

  function getDayLabel(dayNumber) {
    var idx = (Math.max(1, Math.floor(dayNumber)) - 1) % DAYS_OF_WEEK.length;
    var week = Math.floor((Math.max(1, Math.floor(dayNumber)) - 1) / DAYS_OF_WEEK.length) + 1;
    var dayName = DAYS_OF_WEEK[idx];
    return week > 1 ? 'Día ' + dayNumber + ' (' + dayName + ' · Sem ' + week + ')' : 'Día ' + dayNumber + ' · ' + dayName;
  }

  function getDayModifiers(dayNumber) {
    var d = Math.max(1, Math.floor(dayNumber));
    var tier = Math.min(d - 1, 6);
    return {
      dayNumber: d,
      enemySpeedMult: Number((1 + tier * 0.08).toFixed(2)),
      timeReductionSec: Math.min(tier * 4, 18),
      extraHazardCount: Math.min(tier, 3),
      isRushHour: d >= 2,
      rushLabel: d === 1 ? 'Guardia Estándar' : d === 2 ? 'Alta Demanda' : d === 3 ? 'Lluvia y Urgencias' : 'Guardia Crítica',
    };
  }

  function getStageTimeLimit(stageIndex, dayNumber) {
    if (dayNumber === undefined) dayNumber = 1;
    var cfg = getStageConfig(stageIndex);
    var mods = getDayModifiers(dayNumber);
    return Math.max(45, cfg.baseTimeLimit - mods.timeReductionSec);
  }

  function formatMinutesToHHMM(totalMinutes) {
    var normalized = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
    var hh = String(Math.floor(normalized / 60)).padStart(2, '0');
    var mm = String(normalized % 60).padStart(2, '0');
    return hh + ':' + mm;
  }

  function formatCommuteClock(stageIndex, remainingSeconds, totalTimeLimit) {
    var cfg = getStageConfig(stageIndex);
    var safeTotal = Math.max(1, totalTimeLimit);
    var elapsedFraction = Math.max(0, Math.min(1, (safeTotal - remainingSeconds) / safeTotal));
    var spanMinutes = cfg.deadlineMinutes - cfg.startMinutes;
    var currentMinutes = cfg.startMinutes + Math.floor(elapsedFraction * spanMinutes);
    return formatMinutesToHHMM(currentMinutes);
  }

  function computeRouteProgress(stageIndex, playerX, goalX) {
    var safeGoal = Math.max(1, goalX);
    var legProgress = Math.max(0, Math.min(1, (playerX - 80) / (safeGoal - 80)));
    var clampedStage = Math.max(1, Math.min(STAGES.length, Math.floor(stageIndex)));
    var overallProgress = Math.max(
      0,
      Math.min(1, ((clampedStage - 1) + legProgress) / STAGES.length)
    );
    return {
      legProgress: legProgress,
      overallProgress: overallProgress,
      percent: Math.round(overallProgress * 100),
    };
  }

  function createInitialPlayer(groundY) {
    return {
      x: 96,
      y: groundY - 52,
      width: 30,
      height: 48,
      vx: 0,
      vy: 0,
      isGrounded: false,
      wasGrounded: false,
      canDoubleJump: true,
      facingRight: true,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      invincibleTimer: 0,
      shoutCooldown: 0,
      walkDist: 0,
      scaleX: 1,
      scaleY: 1,
      lastSafeX: 96,
      lastSafeY: groundY - 52,
    };
  }

  function buildStageLayout(stageIndex, canvasHeight, dayNumber) {
    if (dayNumber === undefined) dayNumber = 1;
    var cfg = getStageConfig(stageIndex);
    var mods = getDayModifiers(dayNumber);
    var groundY = Math.max(320, Math.round(canvasHeight - 76));

    var gapSets = {
      1: [
        { start: 780, width: 132 },
        { start: 1460, width: 144 },
        { start: 2180, width: 150 },
        { start: 2880, width: 148 },
      ],
      2: [
        { start: 740, width: 140 },
        { start: 1380, width: 152 },
        { start: 2040, width: 156 },
        { start: 2720, width: 150 },
        { start: 3310, width: 145 },
      ],
      3: [
        { start: 720, width: 142 },
        { start: 1360, width: 155 },
        { start: 1990, width: 152 },
        { start: 2630, width: 160 },
        { start: 3290, width: 152 },
      ],
    };

    var gaps = gapSets[cfg.index] || gapSets[1];
    var platforms = [];
    var hazardsPits = [];

    var cursor = 0;
    for (var g = 0; g < gaps.length; g++) {
      var gap = gaps[g];
      if (gap.start > cursor) {
        platforms.push({
          x: cursor,
          y: groundY,
          width: gap.start - cursor,
          height: 110,
          type: 'ground',
          style: cfg.id,
        });
      }
      hazardsPits.push({
        x: gap.start,
        y: groundY,
        width: gap.width,
        height: 110,
        type: cfg.pitType,
      });
      cursor = gap.start + gap.width;
    }
    if (cursor < cfg.length) {
      platforms.push({
        x: cursor,
        y: groundY,
        width: cfg.length - cursor,
        height: 110,
        type: 'ground',
        style: cfg.id,
      });
    }

    var elevatedDefs = {
      1: [
        { x: 340, dy: 98, w: 155, style: 'bus_bench' },
        { x: 600, dy: 158, w: 145, style: 'awning' },
        { x: 960, dy: 110, w: 175, style: 'car_roof' },
        { x: 1240, dy: 178, w: 150, style: 'awning', badge: true },
        { x: 1650, dy: 108, w: 175, style: 'car_roof' },
        { x: 1930, dy: 168, w: 160, style: 'awning' },
        { x: 2370, dy: 115, w: 185, style: 'bus_bench' },
        { x: 2640, dy: 185, w: 150, style: 'awning', badge: true },
        { x: 3080, dy: 115, w: 195, style: 'car_roof' },
        { x: 3340, dy: 165, w: 140, style: 'awning' },
      ],
      2: [
        { x: 320, dy: 102, w: 160, style: 'ticket_booth' },
        { x: 560, dy: 166, w: 145, style: 'mezzanine' },
        { x: 920, dy: 112, w: 170, style: 'escalator' },
        { x: 1170, dy: 182, w: 150, style: 'mezzanine', badge: true },
        { x: 1570, dy: 108, w: 180, style: 'ticket_booth' },
        { x: 1840, dy: 172, w: 155, style: 'mezzanine' },
        { x: 2240, dy: 115, w: 180, style: 'escalator' },
        { x: 2490, dy: 186, w: 150, style: 'mezzanine', badge: true },
        { x: 2910, dy: 115, w: 180, style: 'ticket_booth' },
        { x: 3140, dy: 172, w: 145, style: 'mezzanine' },
        { x: 3490, dy: 110, w: 175, style: 'escalator' },
      ],
      3: [
        { x: 320, dy: 100, w: 160, style: 'crosswalk_island' },
        { x: 550, dy: 168, w: 145, style: 'scaffold' },
        { x: 910, dy: 112, w: 180, style: 'ambulance_roof' },
        { x: 1160, dy: 188, w: 150, style: 'scaffold', badge: true },
        { x: 1560, dy: 110, w: 175, style: 'crosswalk_island' },
        { x: 1810, dy: 176, w: 150, style: 'scaffold' },
        { x: 2190, dy: 114, w: 185, style: 'ambulance_roof' },
        { x: 2440, dy: 186, w: 150, style: 'scaffold', badge: true },
        { x: 2840, dy: 116, w: 180, style: 'crosswalk_island' },
        { x: 3090, dy: 176, w: 150, style: 'scaffold' },
        { x: 3490, dy: 112, w: 185, style: 'ambulance_roof' },
        { x: 3730, dy: 166, w: 145, style: 'scaffold' },
      ],
    };

    var pickups = [];
    var floats = elevatedDefs[cfg.index] || elevatedDefs[1];
    for (var fi = 0; fi < floats.length; fi++) {
      var f = floats[fi];
      var py = groundY - f.dy;
      platforms.push({
        x: f.x,
        y: py,
        width: f.w,
        height: 22,
        type: 'elevated',
        style: f.style,
      });
      for (var cx = f.x + 26; cx <= f.x + f.w - 22; cx += 40) {
        pickups.push({
          x: cx,
          y: py - 24,
          type: 'coffee',
          collected: false,
          phase: cx * 0.02,
        });
      }
      if (f.badge) {
        pickups.push({
          x: f.x + f.w / 2,
          y: py - 62,
          type: 'badge',
          collected: false,
          phase: f.x * 0.01,
        });
      }
    }

    for (var gi = 0; gi < gaps.length; gi++) {
      var gp = gaps[gi];
      var mid = gp.start + gp.width / 2;
      pickups.push(
        { x: mid - 38, y: groundY - 72, type: 'coffee', collected: false, phase: 0.3 },
        { x: mid, y: groundY - 94, type: 'coffee', collected: false, phase: 0.6 },
        { x: mid + 38, y: groundY - 72, type: 'coffee', collected: false, phase: 0.9 }
      );
    }

    // 4 Radiology Clinical Checkpoints placed on safe ground segments per stage
    var checkpointCoords = {
      1: [650, 1270, 1980, 2670],
      2: [610, 1200, 1860, 2540],
      3: [590, 1180, 1820, 2460],
    };
    var stageCps = getStageCheckpoints(cfg.index);
    var coords = checkpointCoords[cfg.index] || checkpointCoords[1];
    var checkpoints = stageCps.map(function (cp, idx) {
      return {
        id: cp.id,
        stageIndex: cp.stageIndex,
        shortTag: cp.shortTag,
        category: cp.category,
        title: cp.title,
        prompt: cp.prompt,
        options: cp.options,
        correctIndex: cp.correctIndex,
        pearl: cp.pearl,
        x: coords[idx] || (700 + idx * 650),
        y: groundY - 46,
        triggered: false,
        resolved: false,
        correct: null,
        phase: idx * 1.1,
      };
    });

    var enemyDefs = {
      1: [
        { x: 560, minX: 490, maxX: 730, policy: 'commuter', label: 'Sin delantal', hazardPearl: 'ALARA: usa delantal plomado (0,5 mm Pb) y mantén distancia ante RX portátil.' },
        { x: 1120, minX: 960, maxX: 1400, policy: 'scooter', label: 'Extravasación', hazardPearl: 'Detén la inyección ante extravasación de contraste y eleva la extremidad.' },
        { x: 1525, minX: 1380, maxX: 1680, policy: 'drone', baseDy: 150, label: 'Dispersión', hazardPearl: 'La radiación dispersa aumenta sin colimación adecuada.' },
        { x: 1840, minX: 1660, maxX: 2120, policy: 'commuter', label: 'Alergia omitida', hazardPearl: 'Revisa siempre antecedentes de reacción previa al contraste yodado.' },
        { x: 2490, minX: 2370, maxX: 2820, policy: 'scooter', label: 'Bolo tardío', hazardPearl: 'Verifica calibre de vía venosa (18–20 G) para inyectora de Angio-TC.' },
        { x: 2945, minX: 2800, maxX: 3110, policy: 'drone', baseDy: 155, label: 'Artefacto', hazardPearl: 'Retira joyas y objetos metálicos antes de RX de tórax o columna cervical.' },
        { x: 3250, minX: 3080, maxX: 3480, policy: 'commuter', label: 'Sin cribado', hazardPearl: 'Pregunta por embarazo o lactancia según protocolo antes de radiación ionizante.' },
      ],
      2: [
        { x: 540, minX: 480, maxX: 700, policy: 'commuter', label: 'Sin checklist', hazardPearl: 'Completa siempre el cribado de implantes en RM Zona II.' },
        { x: 1080, minX: 930, maxX: 1330, policy: 'scooter', label: 'Proyectil O₂', hazardPearl: 'Un cilindro de O₂ ferromagnético en Zona IV es peligro mortal.' },
        { x: 1450, minX: 1310, maxX: 1600, policy: 'drone', baseDy: 152, label: 'Aliasing RM', hazardPearl: 'Un FOV insuficiente genera artefacto de plegamiento (wrap-around) en RM.' },
        { x: 1750, minX: 1580, maxX: 1990, policy: 'commuter', label: 'Clip ferro.', hazardPearl: 'Confirma compatibilidad RM de clips vasculares y marcapasos antes de entrar.' },
        { x: 2380, minX: 2240, maxX: 2670, policy: 'scooter', label: 'Metal Beam', hazardPearl: 'El metal provoca endurecimiento del haz (beam hardening) en TC.' },
        { x: 2790, minX: 2640, maxX: 2950, policy: 'drone', baseDy: 158, label: 'Blur cinético', hazardPearl: 'La borrosidad por movimiento exige instrucción respiratoria o repetir secuencia.' },
        { x: 3090, minX: 2920, maxX: 3260, policy: 'commuter', label: 'Lateralidad', hazardPearl: 'Verifica siempre marcador L/R en la radiografía para evitar errores de lado.' },
        { x: 3580, minX: 3490, maxX: 3740, policy: 'scooter', label: 'Proyectil RM', hazardPearl: 'El imán de RM permanece encendido 24/7 aunque no esté adquiriendo imagen.' },
      ],
      3: [
        { x: 530, minX: 470, maxX: 685, policy: 'commuter', label: 'Retraso Ictus', hazardPearl: 'En Código Ictus, la TC simple es prioridad absoluta para descartar hemorragia.' },
        { x: 1060, minX: 910, maxX: 1310, policy: 'scooter', label: 'NTX Tensión', hazardPearl: 'Neumotórax a tensión con desviación mediastínica exige aviso inmediato.' },
        { x: 1435, minX: 1290, maxX: 1580, policy: 'drone', baseDy: 152, label: 'Aire libre', hazardPearl: 'Busca neumoperitoneo subdiafragmático en todo abdomen agudo perforativo.' },
        { x: 1730, minX: 1560, maxX: 1940, policy: 'commuter', label: 'Ventana err.', hazardPearl: 'Revisa TC cráneo con ventana parénquima Y ventana subdural/ósea.' },
        { x: 2310, minX: 2180, maxX: 2580, policy: 'scooter', label: 'TEP Masivo', hazardPearl: 'Mide relación VD/VI >0,9 en Angio-TC de TEP para alertar sobrecarga derecha.' },
        { x: 2705, minX: 2550, maxX: 2860, policy: 'drone', baseDy: 156, label: 'Sin aviso', hazardPearl: 'Los hallazgos críticos se comunican verbalmente y se documentan con hora.' },
        { x: 3030, minX: 2850, maxX: 3240, policy: 'commuter', label: 'HED oculto', hazardPearl: 'Un hematoma epidural biconvexo puede deteriorarse tras intervalo lúcido.' },
        { x: 3620, minX: 3490, maxX: 3890, policy: 'scooter', label: 'Disección A', hazardPearl: 'Disección aórtica ascendente (Stanford A) es urgencia quirúrgica.' },
      ],
    };

    var baseEnemies = enemyDefs[cfg.index] || enemyDefs[1];
    var enemies = baseEnemies.map(function (def, i) {
      var isDrone = def.policy === 'drone';
      var isScooter = def.policy === 'scooter';
      var width = isScooter ? 38 : isDrone ? 32 : 30;
      var height = isScooter ? 34 : isDrone ? 24 : 42;
      var baseY = isDrone ? groundY - (def.baseDy || 150) : groundY - height;
      var baseSpeed = isScooter ? 90 : isDrone ? 95 : 78;
      return {
        id: cfg.id + '-e-' + i,
        x: def.x,
        y: baseY,
        baseY: baseY,
        width: width,
        height: height,
        minX: def.minX,
        maxX: def.maxX,
        vx: -baseSpeed * mods.enemySpeedMult,
        baseSpeed: baseSpeed * mods.enemySpeedMult,
        chargeSpeed: 295 * mods.enemySpeedMult,
        policy: def.policy,
        label: def.label,
        hazardPearl: def.hazardPearl || 'Revisa los protocolos de seguridad radiológica durante la guardia.',
        state: 'patrol',
        stateTimer: 0,
        bobPhase: i * 1.3,
        facingRight: false,
        alive: true,
        koTimer: 0,
        koVy: 0,
        koVx: 0,
        hitFlash: 0,
        stageTheme: cfg.id,
      };
    });

    if (mods.extraHazardCount > 0) {
      var extraSpots = [1010, 2290, 3170];
      for (var k = 0; k < Math.min(mods.extraHazardCount, extraSpots.length); k++) {
        var ex = extraSpots[k];
        enemies.push({
          id: cfg.id + '-rush-' + k,
          x: ex,
          y: groundY - 42,
          baseY: groundY - 42,
          width: 30,
          height: 42,
          minX: ex - 70,
          maxX: ex + 110,
          vx: -95 * mods.enemySpeedMult,
          baseSpeed: 95 * mods.enemySpeedMult,
          chargeSpeed: 295 * mods.enemySpeedMult,
          policy: 'commuter',
          label: 'Sobrecarga',
          hazardPearl: 'Prioriza estudios urgentes (ictus, trauma, TEP) en picos de demanda.',
          state: 'patrol',
          stateTimer: 0,
          bobPhase: k,
          facingRight: false,
          alive: true,
          koTimer: 0,
          koVy: 0,
          koVx: 0,
          hitFlash: 0,
          stageTheme: cfg.id,
        });
      }
    }

    return {
      stageConfig: cfg,
      groundY: groundY,
      platforms: platforms,
      hazardsPits: hazardsPits,
      pickups: pickups,
      checkpoints: checkpoints,
      enemies: enemies,
      goal: {
        x: cfg.goalX,
        y: groundY,
        width: 170,
        height: 120,
        type: cfg.id,
        label: cfg.goalLabel,
      },
      timeLimit: getStageTimeLimit(cfg.index, dayNumber),
    };
  }

  function stepPlayerPhysics(player, input, platforms, dt) {
    var safeDt = Math.min(Math.max(dt, 0), 0.05);
    var events = {
      jumped: false,
      doubleJumped: false,
      landed: false,
    };

    player.wasGrounded = player.isGrounded;

    if (player.invincibleTimer > 0) {
      player.invincibleTimer = Math.max(0, player.invincibleTimer - safeDt);
    }
    if (player.shoutCooldown > 0) {
      player.shoutCooldown = Math.max(0, player.shoutCooldown - safeDt);
    }

    if (player.isGrounded) {
      player.coyoteTimer = PHYSICS.coyoteDuration;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - safeDt);
    }

    if (input.jumpJustPressed) {
      player.jumpBufferTimer = PHYSICS.jumpBufferDuration;
    } else {
      player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - safeDt);
    }

    var dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    var accel = player.isGrounded ? PHYSICS.accelGround : PHYSICS.accelAir;

    if (dir !== 0) {
      player.vx += dir * accel * safeDt;
      if (Math.abs(player.vx) > PHYSICS.moveSpeed) {
        player.vx = dir * PHYSICS.moveSpeed;
      }
      player.facingRight = dir > 0;
    } else if (player.isGrounded) {
      var decel = PHYSICS.frictionGround * safeDt;
      if (Math.abs(player.vx) <= decel) {
        player.vx = 0;
      } else {
        player.vx -= Math.sign(player.vx) * decel;
      }
    } else {
      player.vx *= Math.pow(0.88, safeDt * 60);
      if (Math.abs(player.vx) < 8) player.vx = 0;
    }

    if (player.jumpBufferTimer > 0) {
      if (player.coyoteTimer > 0) {
        player.vy = PHYSICS.jumpVelocity;
        player.isGrounded = false;
        player.coyoteTimer = 0;
        player.jumpBufferTimer = 0;
        player.canDoubleJump = true;
        player.scaleX = 0.84;
        player.scaleY = 1.18;
        events.jumped = true;
      } else if (player.canDoubleJump) {
        player.vy = PHYSICS.doubleJumpVelocity;
        player.canDoubleJump = false;
        player.jumpBufferTimer = 0;
        player.scaleX = 0.82;
        player.scaleY = 1.2;
        events.doubleJumped = true;
      }
    }

    if (input.jumpJustReleased && player.vy < -180) {
      player.vy *= PHYSICS.jumpCutMultiplier;
    }

    player.vy = Math.min(PHYSICS.maxFallSpeed, player.vy + PHYSICS.gravity * safeDt);

    player.x = Math.max(0, player.x + player.vx * safeDt);
    for (var i = 0; i < platforms.length; i++) {
      var p = platforms[i];
      if (p.type !== 'ground') continue;
      if (player.y + player.height > p.y + 4 && player.y < p.y + p.height) {
        if (player.vx > 0 && player.x + player.width > p.x && player.x < p.x) {
          player.x = p.x - player.width;
          player.vx = 0;
        } else if (player.vx < 0 && player.x < p.x + p.width && player.x + player.width > p.x + p.width) {
          player.x = p.x + p.width;
          player.vx = 0;
        }
      }
    }

    var prevBottom = player.y + player.height;
    player.y += player.vy * safeDt;
    player.isGrounded = false;

    for (var j = 0; j < platforms.length; j++) {
      var pl = platforms[j];
      if (player.x + player.width - 3 > pl.x && player.x + 3 < pl.x + pl.width) {
        var currBottom = player.y + player.height;
        if (player.vy >= 0 && prevBottom <= pl.y + 12 && currBottom >= pl.y) {
          player.y = pl.y - player.height;
          player.vy = 0;
          player.isGrounded = true;
          player.canDoubleJump = true;
          if (pl.type === 'ground') {
            var margin = Math.min(76, Math.max(18, (pl.width - player.width) * 0.35));
            player.lastSafeX = Math.max(
              pl.x + margin,
              Math.min(pl.x + pl.width - player.width - margin, player.x)
            );
            player.lastSafeY = pl.y - player.height;
          }
        }
      }
    }

    if (!player.wasGrounded && player.isGrounded) {
      player.scaleX = 1.22;
      player.scaleY = 0.78;
      events.landed = true;
    }

    if (player.isGrounded && Math.abs(player.vx) > 12) {
      player.walkDist += Math.abs(player.vx) * safeDt;
    }
    var damp = 1 - Math.exp(-16 * safeDt);
    player.scaleX += (1 - player.scaleX) * damp;
    player.scaleY += (1 - player.scaleY) * damp;

    return events;
  }

  function updateEnemyPolicy(enemy, player, dt) {
    var safeDt = Math.min(Math.max(dt, 0), 0.05);
    var events = { telegraphed: false };

    if (enemy.hitFlash > 0) {
      enemy.hitFlash = Math.max(0, enemy.hitFlash - safeDt);
    }

    if (!enemy.alive) {
      if (enemy.koTimer > 0) {
        enemy.koTimer = Math.max(0, enemy.koTimer - safeDt);
        enemy.x += enemy.koVx * safeDt;
        enemy.y += enemy.koVy * safeDt;
        enemy.koVy += 1100 * safeDt;
      }
      return events;
    }

    if (enemy.policy === 'commuter') {
      enemy.x += enemy.vx * safeDt;
      if (enemy.x <= enemy.minX) {
        enemy.x = enemy.minX;
        enemy.vx = Math.abs(enemy.baseSpeed);
      } else if (enemy.x + enemy.width >= enemy.maxX) {
        enemy.x = enemy.maxX - enemy.width;
        enemy.vx = -Math.abs(enemy.baseSpeed);
      }
      enemy.facingRight = enemy.vx > 0;
      return events;
    }

    if (enemy.policy === 'drone') {
      enemy.bobPhase += safeDt * 3.4;
      enemy.x += enemy.vx * safeDt;
      if (enemy.x <= enemy.minX) {
        enemy.x = enemy.minX;
        enemy.vx = Math.abs(enemy.baseSpeed);
      } else if (enemy.x + enemy.width >= enemy.maxX) {
        enemy.x = enemy.maxX - enemy.width;
        enemy.vx = -Math.abs(enemy.baseSpeed);
      }
      enemy.y = enemy.baseY + Math.sin(enemy.bobPhase) * 26;
      enemy.facingRight = enemy.vx > 0;
      return events;
    }

    if (enemy.policy === 'scooter') {
      var dx = (player.x + player.width / 2) - (enemy.x + enemy.width / 2);
      var dy = Math.abs(player.y - enemy.y);

      if (enemy.state === 'patrol') {
        enemy.x += enemy.vx * safeDt;
        if (enemy.x <= enemy.minX) {
          enemy.x = enemy.minX;
          enemy.vx = Math.abs(enemy.baseSpeed);
        } else if (enemy.x + enemy.width >= enemy.maxX) {
          enemy.x = enemy.maxX - enemy.width;
          enemy.vx = -Math.abs(enemy.baseSpeed);
        }
        enemy.facingRight = enemy.vx > 0;

        if (Math.abs(dx) < 280 && dy < 72) {
          enemy.state = 'telegraph';
          enemy.stateTimer = 0.42;
          enemy.facingRight = dx > 0;
          enemy.vx = 0;
          events.telegraphed = true;
        }
      } else if (enemy.state === 'telegraph') {
        enemy.stateTimer -= safeDt;
        if (enemy.stateTimer <= 0) {
          enemy.state = 'charge';
          enemy.stateTimer = 0.95;
          enemy.vx = (enemy.facingRight ? 1 : -1) * enemy.chargeSpeed;
        }
      } else if (enemy.state === 'charge') {
        enemy.x += enemy.vx * safeDt;
        enemy.stateTimer -= safeDt;
        var hitEdge = enemy.x <= enemy.minX || enemy.x + enemy.width >= enemy.maxX;
        if (hitEdge) {
          enemy.x = Math.max(enemy.minX, Math.min(enemy.maxX - enemy.width, enemy.x));
        }
        if (enemy.stateTimer <= 0 || hitEdge) {
          enemy.state = 'cooldown';
          enemy.stateTimer = 0.65;
          enemy.vx = 0;
        }
      } else if (enemy.state === 'cooldown') {
        enemy.stateTimer -= safeDt;
        if (enemy.stateTimer <= 0) {
          enemy.state = 'patrol';
          enemy.vx = (enemy.facingRight ? -1 : 1) * enemy.baseSpeed;
        }
      }
      return events;
    }

    return events;
  }

  function triggerEnemyKO(enemy, knockDir) {
    if (knockDir === undefined) knockDir = 1;
    enemy.alive = false;
    enemy.koTimer = 0.42;
    enemy.koVx = knockDir * 140;
    enemy.koVy = -260;
    enemy.hitFlash = 0.08;
  }

  function evaluateCommuteOutcome(params) {
    var stageIndex = params.stageIndex;
    var dayNumber = params.dayNumber;
    var score = params.score;
    var coffees = params.coffees;
    var remainingSeconds = params.remainingSeconds;
    var totalTimeLimit = params.totalTimeLimit;
    var damageTaken = params.damageTaken;

    var cfg = getStageConfig(stageIndex);
    var punctualityBonus = Math.max(0, Math.round(remainingSeconds)) * 15;
    var cleanRunBonus = damageTaken === 0 ? 300 : 0;
    var totalScore = score + punctualityBonus + cleanRunBonus;
    var arrivalClock = formatCommuteClock(stageIndex, remainingSeconds, totalTimeLimit);
    var isFinalStage = stageIndex >= STAGES.length;

    var rank = 'Con lo Justo';
    if (remainingSeconds >= totalTimeLimit * 0.45 && damageTaken === 0) {
      rank = 'Puntual Élite';
    } else if (remainingSeconds >= totalTimeLimit * 0.25) {
      rank = 'Justo a Tiempo';
    }

    return {
      stageConfig: cfg,
      isFinalStage: isFinalStage,
      nextStageIndex: isFinalStage ? 1 : stageIndex + 1,
      nextDayNumber: isFinalStage ? dayNumber + 1 : dayNumber,
      punctualityBonus: punctualityBonus,
      cleanRunBonus: cleanRunBonus,
      totalScore: totalScore,
      coffees: coffees,
      arrivalClock: arrivalClock,
      rank: rank,
      remainingSeconds: Math.max(0, Math.round(remainingSeconds)),
    };
  }

  var api = {
    DAYS_OF_WEEK: DAYS_OF_WEEK,
    STAGES: STAGES,
    COMMUTE_QUIPS: COMMUTE_QUIPS,
    RAD_CHECKPOINTS: RAD_CHECKPOINTS,
    PHYSICS: PHYSICS,
    getStageConfig: getStageConfig,
    getStageCheckpoints: getStageCheckpoints,
    evaluateCheckpointAnswer: evaluateCheckpointAnswer,
    getDayLabel: getDayLabel,
    getDayModifiers: getDayModifiers,
    getStageTimeLimit: getStageTimeLimit,
    formatMinutesToHHMM: formatMinutesToHHMM,
    formatCommuteClock: formatCommuteClock,
    computeRouteProgress: computeRouteProgress,
    createInitialPlayer: createInitialPlayer,
    buildStageLayout: buildStageLayout,
    stepPlayerPhysics: stepPlayerPhysics,
    updateEnemyPolicy: updateEnemyPolicy,
    triggerEnemyKO: triggerEnemyKO,
    evaluateCommuteOutcome: evaluateCommuteOutcome,
  };

  root.CommutePlatformerLogic = api;
  if (typeof module === 'object' && module && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
