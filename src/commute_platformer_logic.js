// Pure game logic, stage layouts, commute clock, physics & enemy AI for
// "Turno a Tiempo" — the daily healthcare worker commute platformer.

export const DAYS_OF_WEEK = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];

export const STAGES = [
  {
    id: 'bus',
    index: 1,
    code: 'TRAMO 1/3',
    name: 'Rumbo al Autobús',
    shortName: 'Autobús',
    location: 'Avenida al Paradero',
    startMinutes: 6 * 60 + 45, // 06:45
    deadlineMinutes: 7 * 60,   // 07:00
    baseTimeLimit: 75,
    length: 3920,
    goalX: 3620,
    goalLabel: 'PARADERO 104',
    goalTitle: '¡Alcanzaste el Autobús!',
    goalSubtitle: 'Subiste justo cuando cerraban las puertas. Ahora toca bajar en la estación para conectar con el metro.',
    nextActionLabel: 'Ir al Metro',
    missReason: 'Se escapó el autobús de las 07:00. ¡A correr más rápido mañana!',
    platformStyles: ['awning', 'car_roof', 'bus_bench'],
    pitType: 'manhole',
  },
  {
    id: 'metro',
    index: 2,
    code: 'TRAMO 2/3',
    name: 'Conexión al Metro',
    shortName: 'Metro',
    location: 'Estación Subterránea',
    startMinutes: 7 * 60 + 20, // 07:20
    deadlineMinutes: 7 * 60 + 35, // 07:35
    baseTimeLimit: 75,
    length: 4160,
    goalX: 3840,
    goalLabel: 'ANDÉN 2 · METRO',
    goalTitle: '¡Subiste al Metro!',
    goalSubtitle: 'Entraste en el último segundo antes del pitido de cierre. Al salir te esperan las últimas cuadras al hospital.',
    nextActionLabel: 'Correr al Hospital',
    missReason: 'Cerraron las puertas del metro en hora punta. ¡No alcanzaste el trasbordo!',
    platformStyles: ['mezzanine', 'escalator', 'ticket_booth'],
    pitType: 'tracks',
  },
  {
    id: 'hospital',
    index: 3,
    code: 'TRAMO 3/3',
    name: 'Llegada al Hospital',
    shortName: 'Hospital',
    location: 'Acceso Urgencias',
    startMinutes: 7 * 60 + 50, // 07:50
    deadlineMinutes: 8 * 60,   // 08:00
    baseTimeLimit: 80,
    length: 4380,
    goalX: 4040,
    goalLabel: 'HOSPITAL GENERAL',
    goalTitle: '¡Turno a Tiempo!',
    goalSubtitle: 'Fichaste en el reloj marcador antes de las 08:00 con el café en la mano. ¡Pero mañana vuelve la rutina!',
    nextActionLabel: 'Siguiente Día',
    missReason: 'Sonaron las 08:00 antes de marcar tarjeta en el hospital. ¡Llegaste tarde al turno!',
    platformStyles: ['scaffold', 'ambulance_roof', 'crosswalk_island'],
    pitType: 'roadwork',
  },
];

export const COMMUTE_QUIPS = [
  '¡Permiso, entro de turno!',
  '¡Se me va el bus!',
  '¡Casi me atropella!',
  '¡Mucha gente en hora punta!',
  '¡Mi café de la mañana!',
  '¡Otra vez obras en la vía!',
  '¡Quedan pocos minutos!',
];

export const PHYSICS = {
  gravity: 1680,          // px/s^2
  moveSpeed: 315,         // px/s
  accelGround: 2400,      // px/s^2
  accelAir: 1750,         // px/s^2
  frictionGround: 2300,   // px/s^2
  jumpVelocity: -640,     // px/s
  doubleJumpVelocity: -575,
  jumpCutMultiplier: 0.48,
  maxFallSpeed: 920,
  coyoteDuration: 0.11,   // s
  jumpBufferDuration: 0.12, // s
  shoutCooldown: 0.36,    // s
  shoutSpeed: 640,        // px/s
  shoutLife: 0.52,        // s
};

export function getStageConfig(stageIndex) {
  const clamped = Math.max(1, Math.min(STAGES.length, Math.floor(stageIndex)));
  return STAGES[clamped - 1];
}

export function getDayLabel(dayNumber) {
  const idx = (Math.max(1, Math.floor(dayNumber)) - 1) % DAYS_OF_WEEK.length;
  const week = Math.floor((Math.max(1, Math.floor(dayNumber)) - 1) / DAYS_OF_WEEK.length) + 1;
  const dayName = DAYS_OF_WEEK[idx];
  return week > 1 ? `Día ${dayNumber} (${dayName} · Sem ${week})` : `Día ${dayNumber} · ${dayName}`;
}

export function getDayModifiers(dayNumber) {
  const d = Math.max(1, Math.floor(dayNumber));
  const tier = Math.min(d - 1, 6);
  return {
    dayNumber: d,
    enemySpeedMult: Number((1 + tier * 0.08).toFixed(2)),
    timeReductionSec: Math.min(tier * 4, 18),
    extraHazardCount: Math.min(tier, 3),
    isRushHour: d >= 2,
    rushLabel: d === 1 ? 'Mañana Normal' : d === 2 ? 'Hora Punta' : d === 3 ? 'Lluvia y Tráfico' : 'Caos Matinal',
  };
}

export function getStageTimeLimit(stageIndex, dayNumber = 1) {
  const cfg = getStageConfig(stageIndex);
  const mods = getDayModifiers(dayNumber);
  return Math.max(45, cfg.baseTimeLimit - mods.timeReductionSec);
}

export function formatMinutesToHHMM(totalMinutes) {
  const normalized = ((Math.floor(totalMinutes) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(normalized / 60)).padStart(2, '0');
  const mm = String(normalized % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatCommuteClock(stageIndex, remainingSeconds, totalTimeLimit) {
  const cfg = getStageConfig(stageIndex);
  const safeTotal = Math.max(1, totalTimeLimit);
  const elapsedFraction = Math.max(0, Math.min(1, (safeTotal - remainingSeconds) / safeTotal));
  const spanMinutes = cfg.deadlineMinutes - cfg.startMinutes;
  const currentMinutes = cfg.startMinutes + Math.floor(elapsedFraction * spanMinutes);
  return formatMinutesToHHMM(currentMinutes);
}

export function computeRouteProgress(stageIndex, playerX, goalX) {
  const safeGoal = Math.max(1, goalX);
  const legProgress = Math.max(0, Math.min(1, (playerX - 80) / (safeGoal - 80)));
  const clampedStage = Math.max(1, Math.min(STAGES.length, Math.floor(stageIndex)));
  const overallProgress = Math.max(
    0,
    Math.min(1, ((clampedStage - 1) + legProgress) / STAGES.length)
  );
  return {
    legProgress,
    overallProgress,
    percent: Math.round(overallProgress * 100),
  };
}

export function createInitialPlayer(groundY) {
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

export function buildStageLayout(stageIndex, canvasHeight, dayNumber = 1) {
  const cfg = getStageConfig(stageIndex);
  const mods = getDayModifiers(dayNumber);
  const groundY = Math.max(320, Math.round(canvasHeight - 76));

  // Handcrafted gap positions per stage (well after opening safe zone >= 520px)
  const gapSets = {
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

  const gaps = gapSets[cfg.index] || gapSets[1];
  const platforms = [];
  const hazardsPits = [];

  // Build continuous ground segments broken by thematic pits/gaps
  let cursor = 0;
  for (const gap of gaps) {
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

  // Elevated platforms with varied rhythmic heights & thematic styles
  const elevatedDefs = {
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

  const pickups = [];
  const floats = elevatedDefs[cfg.index] || elevatedDefs[1];
  for (const f of floats) {
    const py = groundY - f.dy;
    platforms.push({
      x: f.x,
      y: py,
      width: f.w,
      height: 22,
      type: 'elevated',
      style: f.style,
    });
    // Place coffee cups along elevated platform
    const step = 40;
    for (let cx = f.x + 26; cx <= f.x + f.w - 22; cx += step) {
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

  // Arc of 3 coffee cups guiding jumps over each gap
  for (const gap of gaps) {
    const mid = gap.start + gap.width / 2;
    pickups.push(
      { x: mid - 38, y: groundY - 72, type: 'coffee', collected: false, phase: 0.3 },
      { x: mid, y: groundY - 94, type: 'coffee', collected: false, phase: 0.6 },
      { x: mid + 38, y: groundY - 72, type: 'coffee', collected: false, phase: 0.9 }
    );
  }

  // Enemies with 3 genuinely distinct AI policies:
  // 1) 'commuter': Distracted pedestrian / luggage commuter patrolling segment
  // 2) 'scooter': Rushing scooter / trolley with line-of-sight telegraph -> fast charge
  // 3) 'drone': Aerial pigeon / metro hanging drone / seagull bobbing in sine wave
  const enemyDefs = {
    1: [
      { x: 560, minX: 490, maxX: 730, policy: 'commuter', label: 'Celular' },
      { x: 1120, minX: 960, maxX: 1400, policy: 'scooter', label: 'Patinete' },
      { x: 1525, minX: 1380, maxX: 1680, policy: 'drone', baseDy: 150, label: 'Paloma' },
      { x: 1840, minX: 1660, maxX: 2120, policy: 'commuter', label: 'Transeúnte' },
      { x: 2490, minX: 2370, maxX: 2820, policy: 'scooter', label: 'Patinete' },
      { x: 2945, minX: 2800, maxX: 3110, policy: 'drone', baseDy: 155, label: 'Paloma' },
      { x: 3250, minX: 3080, maxX: 3480, policy: 'commuter', label: 'Apurado' },
    ],
    2: [
      { x: 540, minX: 480, maxX: 700, policy: 'commuter', label: 'Maleta' },
      { x: 1080, minX: 930, maxX: 1330, policy: 'scooter', label: 'Corredor' },
      { x: 1450, minX: 1310, maxX: 1600, policy: 'drone', baseDy: 152, label: 'Dron' },
      { x: 1750, minX: 1580, maxX: 1990, policy: 'commuter', label: 'Multitud' },
      { x: 2380, minX: 2240, maxX: 2670, policy: 'scooter', label: 'Maleta Turbo' },
      { x: 2790, minX: 2640, maxX: 2950, policy: 'drone', baseDy: 158, label: 'Dron' },
      { x: 3090, minX: 2920, maxX: 3260, policy: 'commuter', label: 'Torniquete' },
      { x: 3580, minX: 3490, maxX: 3740, policy: 'scooter', label: 'Corredor' },
    ],
    3: [
      { x: 530, minX: 470, maxX: 685, policy: 'commuter', label: 'Obra' },
      { x: 1060, minX: 910, maxX: 1310, policy: 'scooter', label: 'Scooter' },
      { x: 1435, minX: 1290, maxX: 1580, policy: 'drone', baseDy: 152, label: 'Gaviota' },
      { x: 1730, minX: 1560, maxX: 1940, policy: 'commuter', label: 'Tráfico' },
      { x: 2310, minX: 2180, maxX: 2580, policy: 'scooter', label: 'Repartidor' },
      { x: 2705, minX: 2550, maxX: 2860, policy: 'drone', baseDy: 156, label: 'Dron' },
      { x: 3030, minX: 2850, maxX: 3240, policy: 'commuter', label: 'Camilla' },
      { x: 3620, minX: 3490, maxX: 3890, policy: 'scooter', label: 'Scooter' },
    ],
  };

  const baseEnemies = enemyDefs[cfg.index] || enemyDefs[1];
  const enemies = baseEnemies.map((def, i) => {
    const isDrone = def.policy === 'drone';
    const isScooter = def.policy === 'scooter';
    const width = isScooter ? 38 : isDrone ? 32 : 30;
    const height = isScooter ? 34 : isDrone ? 24 : 42;
    const baseY = isDrone ? groundY - (def.baseDy || 150) : groundY - height;
    const baseSpeed = isScooter ? 90 : isDrone ? 95 : 78;
    return {
      id: `${cfg.id}-e-${i}`,
      x: def.x,
      y: baseY,
      baseY,
      width,
      height,
      minX: def.minX,
      maxX: def.maxX,
      vx: -baseSpeed * mods.enemySpeedMult,
      baseSpeed: baseSpeed * mods.enemySpeedMult,
      chargeSpeed: 295 * mods.enemySpeedMult,
      policy: def.policy,
      label: def.label,
      state: 'patrol', // patrol | telegraph | charge | cooldown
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

  // Add extra rush-hour commuter on Day 2+ on safe wide segments
  if (mods.extraHazardCount > 0) {
    const extraSpots = [1010, 2290, 3170];
    for (let k = 0; k < Math.min(mods.extraHazardCount, extraSpots.length); k++) {
      const ex = extraSpots[k];
      enemies.push({
        id: `${cfg.id}-rush-${k}`,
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
        label: 'Hora Punta',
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
    groundY,
    platforms,
    hazardsPits,
    pickups,
    enemies,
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

export function stepPlayerPhysics(player, input, platforms, dt) {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  const events = {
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

  // Coyote time & jump buffering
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

  // Horizontal acceleration with crisp deceleration
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const accel = player.isGrounded ? PHYSICS.accelGround : PHYSICS.accelAir;

  if (dir !== 0) {
    player.vx += dir * accel * safeDt;
    if (Math.abs(player.vx) > PHYSICS.moveSpeed) {
      player.vx = dir * PHYSICS.moveSpeed;
    }
    player.facingRight = dir > 0;
  } else if (player.isGrounded) {
    const decel = PHYSICS.frictionGround * safeDt;
    if (Math.abs(player.vx) <= decel) {
      player.vx = 0;
    } else {
      player.vx -= Math.sign(player.vx) * decel;
    }
  } else {
    // Gentle air drag
    player.vx *= Math.pow(0.88, safeDt * 60);
    if (Math.abs(player.vx) < 8) player.vx = 0;
  }

  // Execute buffered jump (ground / coyote) or double jump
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

  // Variable jump height cut when jump key released early while ascending
  if (input.jumpJustReleased && player.vy < -180) {
    player.vy *= PHYSICS.jumpCutMultiplier;
  }

  // Gravity
  player.vy = Math.min(PHYSICS.maxFallSpeed, player.vy + PHYSICS.gravity * safeDt);

  // Move X & resolve solid wall collisions (ground blocks only, one-way elevated platforms)
  player.x = Math.max(0, player.x + player.vx * safeDt);
  for (const p of platforms) {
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

  // Move Y & resolve landing collisions
  const prevBottom = player.y + player.height;
  player.y += player.vy * safeDt;
  player.isGrounded = false;

  for (const p of platforms) {
    if (player.x + player.width - 3 > p.x && player.x + 3 < p.x + p.width) {
      const currBottom = player.y + player.height;
      // Landing from above
      if (player.vy >= 0 && prevBottom <= p.y + 12 && currBottom >= p.y) {
        player.y = p.y - player.height;
        player.vy = 0;
        player.isGrounded = true;
        player.canDoubleJump = true;
        if (p.type === 'ground') {
          const margin = Math.min(76, Math.max(18, (p.width - player.width) * 0.35));
          player.lastSafeX = Math.max(
            p.x + margin,
            Math.min(p.x + p.width - player.width - margin, player.x)
          );
          player.lastSafeY = p.y - player.height;
        }
      }
    }
  }

  if (!player.wasGrounded && player.isGrounded) {
    player.scaleX = 1.22;
    player.scaleY = 0.78;
    events.landed = true;
  }

  // Distance-synced walk cycle & squash/stretch spring decay
  if (player.isGrounded && Math.abs(player.vx) > 12) {
    player.walkDist += Math.abs(player.vx) * safeDt;
  }
  const damp = 1 - Math.exp(-16 * safeDt);
  player.scaleX += (1 - player.scaleX) * damp;
  player.scaleY += (1 - player.scaleY) * damp;

  return events;
}

export function updateEnemyPolicy(enemy, player, dt) {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  const events = { telegraphed: false };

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
    const dx = (player.x + player.width / 2) - (enemy.x + enemy.width / 2);
    const dy = Math.abs(player.y - enemy.y);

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

      // Sightline detection -> enter visible/audible telegraph windup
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
      const hitEdge = enemy.x <= enemy.minX || enemy.x + enemy.width >= enemy.maxX;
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

export function triggerEnemyKO(enemy, knockDir = 1) {
  enemy.alive = false;
  enemy.koTimer = 0.42;
  enemy.koVx = knockDir * 140;
  enemy.koVy = -260;
  enemy.hitFlash = 0.08;
}

export function evaluateCommuteOutcome({
  stageIndex,
  dayNumber,
  score,
  coffees,
  remainingSeconds,
  totalTimeLimit,
  damageTaken,
}) {
  const cfg = getStageConfig(stageIndex);
  const punctualityBonus = Math.max(0, Math.round(remainingSeconds)) * 15;
  const cleanRunBonus = damageTaken === 0 ? 300 : 0;
  const totalScore = score + punctualityBonus + cleanRunBonus;
  const arrivalClock = formatCommuteClock(stageIndex, remainingSeconds, totalTimeLimit);
  const isFinalStage = stageIndex >= STAGES.length;

  let rank = 'Con lo Justo';
  if (remainingSeconds >= totalTimeLimit * 0.45 && damageTaken === 0) {
    rank = 'Puntual Élite';
  } else if (remainingSeconds >= totalTimeLimit * 0.25) {
    rank = 'Justo a Tiempo';
  }

  return {
    stageConfig: cfg,
    isFinalStage,
    nextStageIndex: isFinalStage ? 1 : stageIndex + 1,
    nextDayNumber: isFinalStage ? dayNumber + 1 : dayNumber,
    punctualityBonus,
    cleanRunBonus,
    totalScore,
    coffees,
    arrivalClock,
    rank,
    remainingSeconds: Math.max(0, Math.round(remainingSeconds)),
  };
}
