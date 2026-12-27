import { test, beforeAll } from 'bun:test';
import assert from 'node:assert/strict';

let logic: any;

beforeAll(async () => {
  await import('./commute_platformer_logic.js');
  logic = (globalThis as any).CommutePlatformerLogic;
  assert.ok(logic, 'CommutePlatformerLogic should attach to globalThis');
});

test('3 commute stages represent Bus -> Metro -> Hospital progression', () => {
  assert.equal(logic.STAGES.length, 3);
  assert.equal(logic.STAGES[0].id, 'bus');
  assert.equal(logic.STAGES[1].id, 'metro');
  assert.equal(logic.STAGES[2].id, 'hospital');
  assert.equal(logic.getStageConfig(1).shortName, 'Autobús');
  assert.equal(logic.getStageConfig(2).shortName, 'Metro');
  assert.equal(logic.getStageConfig(3).shortName, 'Hospital');
});

test('commute morning clock advances accurately across each leg toward deadline', () => {
  // Stage 1: 06:45 -> 07:00
  assert.equal(logic.formatCommuteClock(1, 75, 75), '06:45');
  assert.equal(logic.formatCommuteClock(1, 0, 75), '07:00');
  // Stage 2: 07:20 -> 07:35
  assert.equal(logic.formatCommuteClock(2, 75, 75), '07:20');
  assert.equal(logic.formatCommuteClock(2, 0, 75), '07:35');
  // Stage 3: 07:50 -> 08:00
  assert.equal(logic.formatCommuteClock(3, 80, 80), '07:50');
  assert.equal(logic.formatCommuteClock(3, 40, 80), '07:55');
  assert.equal(logic.formatCommuteClock(3, 0, 80), '08:00');
});

test('route progress maps 0%->100% smoothly across all 3 commute legs', () => {
  assert.equal(logic.computeRouteProgress(1, 80, 3620).percent, 0);
  assert.equal(logic.computeRouteProgress(1, 3620, 3620).percent, 33);
  assert.equal(logic.computeRouteProgress(2, 3840, 3840).percent, 67);
  assert.equal(logic.computeRouteProgress(3, 4040, 4040).percent, 100);
});

test('every stage builds safe spawn runway, jumpable gaps, coffees, and all 3 enemy AI policies', () => {
  for (const stageIdx of [1, 2, 3]) {
    const layout = logic.buildStageLayout(stageIdx, 720, 1);
    assert.ok(layout.platforms.length >= 10);
    assert.ok(layout.pickups.filter((p: any) => p.type === 'coffee').length >= 25);
    assert.ok(layout.pickups.filter((p: any) => p.type === 'badge').length >= 2);

    // Safe opening runway: no enemy closer than 450px to spawn (96px)
    for (const enemy of layout.enemies) {
      assert.ok(enemy.x >= 450, `Enemy spawned too close in stage ${stageIdx}: x=${enemy.x}`);
      assert.ok(typeof enemy.hazardPearl === 'string' && enemy.hazardPearl.length > 10);
    }

    // All 3 distinct enemy policies present
    const policies = new Set(layout.enemies.map((e: any) => e.policy));
    assert.ok(policies.has('commuter'));
    assert.ok(policies.has('scooter'));
    assert.ok(policies.has('drone'));

    // Every gap is well within jump reach (< 170px)
    for (const pit of layout.hazardsPits) {
      assert.ok(pit.width >= 120 && pit.width <= 170);
    }
  }
});

test('day progression scales rush-hour difficulty across multiple knobs', () => {
  const day1 = logic.getDayModifiers(1);
  const day3 = logic.getDayModifiers(3);
  assert.equal(day1.isRushHour, false);
  assert.equal(day3.isRushHour, true);
  assert.ok(day3.enemySpeedMult > day1.enemySpeedMult);
  assert.ok(day3.extraHazardCount > day1.extraHazardCount);
  assert.ok(logic.getStageTimeLimit(1, 3) < logic.getStageTimeLimit(1, 1));
  assert.match(logic.getDayLabel(1), /Día 1 · Lunes/);
  assert.match(logic.getDayLabel(2), /Día 2 · Martes/);
});

test('player physics supports landing, jump, coyote time, double jump, and variable jump cut', () => {
  const layout = logic.buildStageLayout(1, 720, 1);
  const player = logic.createInitialPlayer(layout.groundY);

  // Settle onto ground
  for (let i = 0; i < 15; i++) {
    logic.stepPlayerPhysics(player, {}, layout.platforms, 1 / 60);
  }
  assert.equal(player.isGrounded, true);

  // Jump takeoff
  const jumpEv = logic.stepPlayerPhysics(
    player,
    { jumpJustPressed: true, right: true },
    layout.platforms,
    1 / 60
  );
  assert.equal(jumpEv.jumped, true);
  assert.equal(player.isGrounded, false);
  assert.ok(player.vy < -500);

  // Variable jump cut on early release
  const vyBeforeCut = player.vy;
  logic.stepPlayerPhysics(player, { jumpJustReleased: true }, layout.platforms, 1 / 60);
  assert.ok(player.vy > vyBeforeCut * 0.6);

  // Double jump mid-air
  const dblEv = logic.stepPlayerPhysics(player, { jumpJustPressed: true }, layout.platforms, 1 / 60);
  assert.equal(dblEv.doubleJumped, true);
  assert.equal(player.canDoubleJump, false);

  // Coyote time works right after stepping off ledge
  const ledgePlayer = logic.createInitialPlayer(layout.groundY);
  ledgePlayer.isGrounded = true;
  ledgePlayer.coyoteTimer = logic.PHYSICS.coyoteDuration;
  ledgePlayer.x = 775; // right into gap
  ledgePlayer.y = layout.groundY - ledgePlayer.height;
  logic.stepPlayerPhysics(ledgePlayer, { right: true }, layout.platforms, 0.04);
  assert.equal(ledgePlayer.isGrounded, false);
  assert.ok(ledgePlayer.coyoteTimer > 0);
  const coyoteJump = logic.stepPlayerPhysics(
    ledgePlayer,
    { jumpJustPressed: true },
    layout.platforms,
    0.016
  );
  assert.equal(coyoteJump.jumped, true);
});

test('scooter charger displays telegraph windup before charging and KO topple runs cleanly', () => {
  const layout = logic.buildStageLayout(1, 720, 1);
  const scooter = layout.enemies.find((e: any) => e.policy === 'scooter');
  const drone = layout.enemies.find((e: any) => e.policy === 'drone');
  const player = logic.createInitialPlayer(layout.groundY);

  // Place player within sightline of scooter
  player.x = scooter.x - 160;
  player.y = scooter.y;

  const ev = logic.updateEnemyPolicy(scooter, player, 0.016);
  assert.equal(ev.telegraphed, true);
  assert.equal(scooter.state, 'telegraph');
  assert.equal(scooter.vx, 0);

  // Advance past 0.42s telegraph -> enters charge
  for (let i = 0; i < 12; i++) {
    logic.updateEnemyPolicy(scooter, player, 0.04);
  }
  assert.equal(scooter.state, 'charge');
  assert.ok(Math.abs(scooter.vx) >= 250);

  // Drone bobs vertically
  const initialDroneY = drone.y;
  logic.updateEnemyPolicy(drone, player, 0.05);
  assert.notEqual(drone.y, initialDroneY);

  // KO topple transitions over time instead of instant splice
  logic.triggerEnemyKO(scooter, 1);
  assert.equal(scooter.alive, false);
  assert.ok(scooter.koTimer > 0.3);
  const preKoY = scooter.y;
  logic.updateEnemyPolicy(scooter, player, 0.05);
  assert.notEqual(scooter.y, preKoY);
});

test('evaluateCommuteOutcome computes stage transition and final day rollover', () => {
  const busClear = logic.evaluateCommuteOutcome({
    stageIndex: 1,
    dayNumber: 1,
    score: 1200,
    coffees: 10,
    remainingSeconds: 40,
    totalTimeLimit: 75,
    damageTaken: 0,
  });
  assert.equal(busClear.isFinalStage, false);
  assert.equal(busClear.nextStageIndex, 2);
  assert.equal(busClear.nextDayNumber, 1);
  assert.equal(busClear.rank, 'Puntual Élite');
  assert.equal(busClear.totalScore, 1200 + 40 * 15 + 300);

  const hospitalClear = logic.evaluateCommuteOutcome({
    stageIndex: 3,
    dayNumber: 1,
    score: 4200,
    coffees: 32,
    remainingSeconds: 25,
    totalTimeLimit: 80,
    damageTaken: 1,
  });
  assert.equal(hospitalClear.isFinalStage, true);
  assert.equal(hospitalClear.nextStageIndex, 1);
  assert.equal(hospitalClear.nextDayNumber, 2);
  assert.equal(hospitalClear.rank, 'Justo a Tiempo');
});

test('radiology checkpoints expose >=12 distinct clinical items positioned safely off gaps', () => {
  assert.ok(Array.isArray(logic.RAD_CHECKPOINTS));
  assert.ok(logic.RAD_CHECKPOINTS.length >= 12);

  const ids = new Set(logic.RAD_CHECKPOINTS.map((cp: any) => cp.id));
  assert.equal(ids.size, logic.RAD_CHECKPOINTS.length);

  for (const stageIdx of [1, 2, 3]) {
    const cps = logic.getStageCheckpoints(stageIdx);
    assert.equal(cps.length, 4, `Stage ${stageIdx} should have 4 radiology checkpoints`);

    const layout = logic.buildStageLayout(stageIdx, 720, 1);
    assert.equal(layout.checkpoints.length, 4);
    for (const cp of layout.checkpoints) {
      assert.ok(cp.x >= 450, `Checkpoint spawned too close to start: ${cp.id} at ${cp.x}`);
      assert.ok(cp.options.length === 2);
      assert.ok(typeof cp.pearl === 'string' && cp.pearl.length > 20);
      for (const pit of layout.hazardsPits) {
        const overlaps = cp.x >= pit.x - 16 && cp.x <= pit.x + pit.width + 16;
        assert.equal(overlaps, false, `Checkpoint ${cp.id} overlaps pit [${pit.x}, ${pit.x + pit.width}]`);
      }
    }
  }
});

test('evaluateCheckpointAnswer awards bonus on right choice and builds missedItem on wrong choice', () => {
  const cp = logic.getStageCheckpoints(2).find((item: any) => item.id === 'mri_zone_4');
  assert.ok(cp, 'Expected mri_zone_4 checkpoint in Stage 2');

  const okRes = logic.evaluateCheckpointAnswer(cp, cp.correctIndex);
  assert.equal(okRes.correct, true);
  assert.ok(okRes.pointsDelta > 0);
  assert.ok(okRes.timeBonusSec > 0);
  assert.equal(okRes.missedItem, null);

  const wrongIdx = cp.correctIndex === 0 ? 1 : 0;
  const errRes = logic.evaluateCheckpointAnswer(cp, wrongIdx);
  assert.equal(errRes.correct, false);
  assert.equal(errRes.pointsDelta, 0);
  assert.equal(errRes.timeBonusSec, 0);
  assert.ok(errRes.missedItem);
  assert.equal(errRes.missedItem.yourAnswer, cp.options[wrongIdx]);
  assert.equal(errRes.missedItem.correctAnswer, cp.options[cp.correctIndex]);
  assert.equal(errRes.missedItem.note, cp.pearl);
});
