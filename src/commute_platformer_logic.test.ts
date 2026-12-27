import { test } from 'bun:test';
import assert from 'node:assert/strict';
import {
  STAGES,
  PHYSICS,
  getStageConfig,
  getDayLabel,
  getDayModifiers,
  getStageTimeLimit,
  formatCommuteClock,
  computeRouteProgress,
  createInitialPlayer,
  buildStageLayout,
  stepPlayerPhysics,
  updateEnemyPolicy,
  triggerEnemyKO,
  evaluateCommuteOutcome,
} from './commute_platformer_logic';

test('3 commute stages represent Bus -> Metro -> Hospital progression', () => {
  assert.equal(STAGES.length, 3);
  assert.equal(STAGES[0].id, 'bus');
  assert.equal(STAGES[1].id, 'metro');
  assert.equal(STAGES[2].id, 'hospital');
  assert.equal(getStageConfig(1).shortName, 'Autobús');
  assert.equal(getStageConfig(2).shortName, 'Metro');
  assert.equal(getStageConfig(3).shortName, 'Hospital');
});

test('commute morning clock advances accurately across each leg toward deadline', () => {
  // Stage 1: 06:45 -> 07:00
  assert.equal(formatCommuteClock(1, 75, 75), '06:45');
  assert.equal(formatCommuteClock(1, 0, 75), '07:00');
  // Stage 2: 07:20 -> 07:35
  assert.equal(formatCommuteClock(2, 75, 75), '07:20');
  assert.equal(formatCommuteClock(2, 0, 75), '07:35');
  // Stage 3: 07:50 -> 08:00
  assert.equal(formatCommuteClock(3, 80, 80), '07:50');
  assert.equal(formatCommuteClock(3, 40, 80), '07:55');
  assert.equal(formatCommuteClock(3, 0, 80), '08:00');
});

test('route progress maps 0%->100% smoothly across all 3 commute legs', () => {
  assert.equal(computeRouteProgress(1, 80, 3620).percent, 0);
  assert.equal(computeRouteProgress(1, 3620, 3620).percent, 33);
  assert.equal(computeRouteProgress(2, 3840, 3840).percent, 67);
  assert.equal(computeRouteProgress(3, 4040, 4040).percent, 100);
});

test('every stage builds safe spawn runway, jumpable gaps, coffees, and all 3 enemy AI policies', () => {
  for (const stageIdx of [1, 2, 3]) {
    const layout = buildStageLayout(stageIdx, 720, 1);
    assert.ok(layout.platforms.length >= 10);
    assert.ok(layout.pickups.filter((p) => p.type === 'coffee').length >= 25);
    assert.ok(layout.pickups.filter((p) => p.type === 'badge').length >= 2);

    // Safe opening runway: no enemy closer than 450px to spawn (96px)
    for (const enemy of layout.enemies) {
      assert.ok(enemy.x >= 450, `Enemy spawned too close in stage ${stageIdx}: x=${enemy.x}`);
    }

    // All 3 distinct enemy policies present
    const policies = new Set(layout.enemies.map((e) => e.policy));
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
  const day1 = getDayModifiers(1);
  const day3 = getDayModifiers(3);
  assert.equal(day1.isRushHour, false);
  assert.equal(day3.isRushHour, true);
  assert.ok(day3.enemySpeedMult > day1.enemySpeedMult);
  assert.ok(day3.extraHazardCount > day1.extraHazardCount);
  assert.ok(getStageTimeLimit(1, 3) < getStageTimeLimit(1, 1));
  assert.match(getDayLabel(1), /Día 1 · Lunes/);
  assert.match(getDayLabel(2), /Día 2 · Martes/);
});

test('player physics supports landing, jump, coyote time, double jump, and variable jump cut', () => {
  const layout = buildStageLayout(1, 720, 1);
  const player = createInitialPlayer(layout.groundY);

  // Settle onto ground
  for (let i = 0; i < 15; i++) {
    stepPlayerPhysics(player, {}, layout.platforms, 1 / 60);
  }
  assert.equal(player.isGrounded, true);

  // Jump takeoff
  const jumpEv = stepPlayerPhysics(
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
  stepPlayerPhysics(player, { jumpJustReleased: true }, layout.platforms, 1 / 60);
  assert.ok(player.vy > vyBeforeCut * 0.6);

  // Double jump mid-air
  const dblEv = stepPlayerPhysics(player, { jumpJustPressed: true }, layout.platforms, 1 / 60);
  assert.equal(dblEv.doubleJumped, true);
  assert.equal(player.canDoubleJump, false);

  // Coyote time works right after stepping off ledge
  const ledgePlayer = createInitialPlayer(layout.groundY);
  ledgePlayer.isGrounded = true;
  ledgePlayer.coyoteTimer = PHYSICS.coyoteDuration;
  ledgePlayer.x = 775; // right into gap
  ledgePlayer.y = layout.groundY - ledgePlayer.height;
  stepPlayerPhysics(ledgePlayer, { right: true }, layout.platforms, 0.04);
  assert.equal(ledgePlayer.isGrounded, false);
  assert.ok(ledgePlayer.coyoteTimer > 0);
  const coyoteJump = stepPlayerPhysics(
    ledgePlayer,
    { jumpJustPressed: true },
    layout.platforms,
    0.016
  );
  assert.equal(coyoteJump.jumped, true);
});

test('scooter charger displays telegraph windup before charging and KO topple runs cleanly', () => {
  const layout = buildStageLayout(1, 720, 1);
  const scooter = layout.enemies.find((e) => e.policy === 'scooter');
  const drone = layout.enemies.find((e) => e.policy === 'drone');
  const player = createInitialPlayer(layout.groundY);

  // Place player within sightline of scooter
  player.x = scooter.x - 160;
  player.y = scooter.y;

  const ev = updateEnemyPolicy(scooter, player, 0.016);
  assert.equal(ev.telegraphed, true);
  assert.equal(scooter.state, 'telegraph');
  assert.equal(scooter.vx, 0);

  // Advance past 0.42s telegraph -> enters charge
  for (let i = 0; i < 12; i++) {
    updateEnemyPolicy(scooter, player, 0.04);
  }
  assert.equal(scooter.state, 'charge');
  assert.ok(Math.abs(scooter.vx) >= 250);

  // Drone bobs vertically
  const initialDroneY = drone.y;
  updateEnemyPolicy(drone, player, 0.05);
  assert.notEqual(drone.y, initialDroneY);

  // KO topple transitions over time instead of instant splice
  triggerEnemyKO(scooter, 1);
  assert.equal(scooter.alive, false);
  assert.ok(scooter.koTimer > 0.3);
  const preKoY = scooter.y;
  updateEnemyPolicy(scooter, player, 0.05);
  assert.notEqual(scooter.y, preKoY);
});

test('evaluateCommuteOutcome computes stage transition and final day rollover', () => {
  const busClear = evaluateCommuteOutcome({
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

  const hospitalClear = evaluateCommuteOutcome({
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
