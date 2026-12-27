import { test } from 'bun:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const logicPath = path.resolve(import.meta.dir, 'radiopoly_logic.js');
await import('./radiopoly_logic.js');

const RadioPolyLogic = (globalThis as any).RadioPolyLogic;

test('radiopoly_logic.js is classic browser-safe IIFE with zero ES module syntax', () => {
  const src = fs.readFileSync(logicPath, 'utf8');
  assert.equal(/\bimport\s+/.test(src), false, 'Should not contain import statements');
  assert.equal(/\bexport\s+/.test(src), false, 'Should not contain export statements');
  assert.ok(RadioPolyLogic, 'globalThis.RadioPolyLogic must be defined');
});

test('has >= 16 distinct clinical cards with 4 unique options, valid answerIndex, pearl, and valid image paths', () => {
  const cards = RadioPolyLogic.CLINICAL_CARDS;
  assert.ok(Array.isArray(cards) && cards.length >= 16, `Expected >=16 cards, got ${cards?.length}`);

  const ids = new Set<string>();
  const modalities = new Set<string>();
  const ansCounts = [0, 0, 0, 0];

  for (const card of cards) {
    assert.ok(!ids.has(card.id), `Duplicate card id: ${card.id}`);
    ids.add(card.id);
    modalities.add(card.modality);

    assert.equal(typeof card.question, 'string');
    assert.ok(card.question.length > 20, `Question too short on ${card.id}`);
    assert.ok(Array.isArray(card.options) && card.options.length === 4, `Card ${card.id} must have 4 options`);
    assert.equal(new Set(card.options).size, 4, `Card ${card.id} has duplicate options`);
    assert.ok(Number.isInteger(card.answerIndex) && card.answerIndex >= 0 && card.answerIndex <= 3);
    ansCounts[card.answerIndex] += 1;
    assert.ok(typeof card.pearl === 'string' && card.pearl.length > 20, `Missing pearl on ${card.id}`);
    assert.ok(Number.isFinite(card.stakeBonus) && card.stakeBonus > 0);

    if (card.imgKey !== null) {
      const rel = RadioPolyLogic.SHARED_IMAGES[card.imgKey];
      assert.ok(rel, `Unknown imgKey ${card.imgKey} on ${card.id}`);
      const abs = path.resolve(import.meta.dir, '..', rel);
      assert.ok(fs.existsSync(abs), `Missing image asset on disk: ${abs}`);
    }
  }

  for (const requiredModality of ['RX', 'TC', 'RM', 'ECO', 'PET', 'ALARA', 'CONTRASTE', 'URGENCIAS']) {
    assert.ok(modalities.has(requiredModality), `Missing modality coverage: ${requiredModality}`);
  }
  for (let i = 0; i < 4; i += 1) {
    assert.ok(ansCounts[i] >= 4, `Unbalanced answerIndex ${i}: ${ansCounts[i]}`);
  }
});

test('createGame supports 2-4 players with Human/AI opponents and validates bounds', () => {
  assert.throws(() => RadioPolyLogic.createGame([{ name: 'Solo' }]));
  assert.throws(() =>
    RadioPolyLogic.createGame([
      { name: 'P1' },
      { name: 'P2' },
      { name: 'P3' },
      { name: 'P4' },
      { name: 'P5' },
    ])
  );

  const g2 = RadioPolyLogic.createGame([
    { name: 'Dra. Vega', isAI: false, elo: 1200 },
    { name: 'IA R1', isAI: true, aiLevel: 'R1' },
  ]);
  assert.equal(g2.players.length, 2);
  assert.equal(g2.players[1].isAI, true);
  assert.equal(g2.players[1].aiLevel, 'R1');
  assert.equal(g2.players[1].elo, RadioPolyLogic.AI_PROFILES.R1.elo);

  const g4 = RadioPolyLogic.createGame([
    { name: 'P1', isAI: false },
    { name: 'P2', isAI: true, aiLevel: 'R1' },
    { name: 'P3', isAI: true, aiLevel: 'R3' },
    { name: 'P4', isAI: true, aiLevel: 'Adjunto' },
  ], { startingCredits: 1500, maxRounds: 8, stakeEnabled: true });

  assert.equal(g4.players.length, 4);
  assert.equal(g4.players[0].credits, 1500);
  assert.equal(g4.maxRounds, 8);
  assert.equal(g4.phase, 'await_roll');
});

test('dice roll, wrapping past SALIDA (+200), acquire property, and turn progression', () => {
  let state = RadioPolyLogic.createGame([
    { id: 'p1', name: 'P1' },
    { id: 'p2', name: 'P2' },
  ]);

  const roll1 = RadioPolyLogic.rollDice(state, 1); // Land on tile 1 (RX Tórax)
  state = roll1.state;
  assert.equal(roll1.to, 1);
  assert.equal(roll1.passedStart, false);

  const res1 = RadioPolyLogic.resolveTile(state, 0);
  state = res1.state;
  assert.equal(res1.action, 'acquire');
  assert.equal(state.phase, 'challenge');

  const ans1 = RadioPolyLogic.answerChallenge(state, res1.card.answerIndex);
  state = ans1.state;
  assert.equal(ans1.correct, true);
  assert.equal(state.owners[1], 'p1');
  assert.equal(state.players[0].credits, 1200 + res1.card.stakeBonus);

  const turn1 = RadioPolyLogic.nextTurn(state);
  state = turn1.state;
  assert.equal(state.currentPlayerIndex, 1);
  assert.equal(state.round, 1);

  // Move P2 near end then wrap past SALIDA
  state.players[1].position = 18;
  const wrapRoll = RadioPolyLogic.rollDice(state, 4);
  state = wrapRoll.state;
  assert.equal(wrapRoll.passedStart, true);
  assert.equal(wrapRoll.to, 2);
  assert.equal(state.players[1].credits, 1400);

  const turn2 = RadioPolyLogic.nextTurn(state);
  assert.equal(turn2.state.currentPlayerIndex, 0);
  assert.equal(turn2.state.round, 2);
});

test('rival duel betting math: win waives rent and steals stake; loss pays rent + stake', () => {
  const base = RadioPolyLogic.createGame([
    { id: 'p1', name: 'P1', credits: 1000 },
    { id: 'p2', name: 'P2', credits: 1000 },
  ], { stakeEnabled: true, defaultStake: 100 });

  // P2 owns tile 6 (TC Cráneo, rent = 100)
  base.owners[6] = 'p2';
  base.players[1].properties.push(6);
  base.players[0].position = 6;

  // Scenario A: P1 accepts $150 stake and ANSWERS CORRECTLY
  const resolvedA = RadioPolyLogic.resolveTile(base, 6);
  assert.equal(resolvedA.action, 'rival_duel');
  assert.equal(resolvedA.state.phase, 'duel_bet');
  const betA = RadioPolyLogic.applyBet(resolvedA.state, 150, true);
  assert.equal(betA.stake, 150);
  const winAns = RadioPolyLogic.answerChallenge(betA.state, resolvedA.card.answerIndex);
  assert.equal(winAns.correct, true);
  assert.equal(winAns.rentPaid, 0);
  assert.equal(winAns.stakeTransferred, 150);
  assert.equal(winAns.state.players[0].credits, 1150);
  assert.equal(winAns.state.players[1].credits, 850);

  // Scenario B: P1 accepts $150 stake and ANSWERS WRONG
  const resolvedB = RadioPolyLogic.resolveTile(base, 6);
  const betB = RadioPolyLogic.applyBet(resolvedB.state, 150, true);
  const wrongIdx = (resolvedB.card.answerIndex + 1) % 4;
  const loseAns = RadioPolyLogic.answerChallenge(betB.state, wrongIdx);
  assert.equal(loseAns.correct, false);
  assert.equal(loseAns.rentPaid, 100);
  assert.equal(loseAns.stakeTransferred, -150);
  assert.equal(loseAns.state.players[0].credits, 750);
  assert.equal(loseAns.state.players[1].credits, 1250);
  assert.equal(loseAns.state.missedItems.length, 1);

  // Scenario C: P1 declines duel -> pays base rent only ($100)
  const resolvedC = RadioPolyLogic.resolveTile(base, 6);
  const declC = RadioPolyLogic.applyBet(resolvedC.state, 150, false);
  assert.equal(declC.accepted, false);
  assert.equal(declC.rentPaid, 100);
  assert.equal(declC.state.players[0].credits, 900);
  assert.equal(declC.state.players[1].credits, 1100);
});

test('winner detection and ELO delta symmetry (K=24)', () => {
  const state = RadioPolyLogic.createGame([
    { id: 'p1', name: 'P1', credits: 1600, elo: 1200 },
    { id: 'p2', name: 'P2', credits: 800, elo: 1200 },
  ], { maxRounds: 1 });
  state.owners[18] = 'p1';
  state.players[0].properties.push(18);

  const winner = RadioPolyLogic.getWinner(state);
  assert.equal(winner.id, 'p1');
  assert.equal(winner.netWorth, 2040);

  const elo2 = RadioPolyLogic.computeEloAdjustments(state, 'p1', 24);
  assert.equal(elo2.length, 2);
  assert.equal(elo2[0].delta, 12);
  assert.equal(elo2[1].delta, -12);
  assert.equal(elo2[0].delta + elo2[1].delta, 0);

  // Equal 4-player match with distinct net worths sums to 0
  const state4 = RadioPolyLogic.createGame([
    { id: 'p1', name: 'P1', credits: 2000, elo: 1200 },
    { id: 'p2', name: 'P2', credits: 1500, elo: 1200 },
    { id: 'p3', name: 'P3', credits: 1000, elo: 1200 },
    { id: 'p4', name: 'P4', credits: 500, elo: 1200 },
  ]);
  const elo4 = RadioPolyLogic.computeEloAdjustments(state4, 'p1', 24);
  const totalDelta = elo4.reduce((acc: number, row: any) => acc + row.delta, 0);
  assert.equal(totalDelta, 0);
  assert.ok(elo4[0].delta > elo4[1].delta);
  assert.ok(elo4[1].delta > elo4[2].delta);
  assert.ok(elo4[2].delta > elo4[3].delta);

  // Ending rounds triggers finished state
  state.currentPlayerIndex = 1;
  const end = RadioPolyLogic.nextTurn(state);
  assert.equal(end.finished, true);
  assert.equal(end.winner.id, 'p1');
});

test('AI decision helpers return valid option indices and bets', () => {
  const card = RadioPolyLogic.CLINICAL_CARDS[0];
  const ansCorrect = RadioPolyLogic.pickAiAnswer(card, 'Adjunto', () => 0.1);
  assert.equal(ansCorrect, card.answerIndex);
  const ansWrong = RadioPolyLogic.pickAiAnswer(card, 'R1', () => 0.99);
  assert.notEqual(ansWrong, card.answerIndex);
  assert.ok(ansWrong >= 0 && ansWrong <= 3);

  const state = RadioPolyLogic.createGame([
    { id: 'p1', name: 'IA R3', isAI: true, aiLevel: 'R3', credits: 1000 },
    { id: 'p2', name: 'P2', credits: 1000 },
  ]);
  state.owners[6] = 'p2';
  state.players[0].position = 6;
  const res = RadioPolyLogic.resolveTile(state, 6);
  const bet = RadioPolyLogic.pickAiBet(res.state, 'R3', () => 0.1);
  assert.equal(bet.accept, true);
  assert.ok(bet.stake >= 0 && bet.stake <= 200);
});
