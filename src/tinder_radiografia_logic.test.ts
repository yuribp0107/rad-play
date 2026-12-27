import { test } from 'bun:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  RX_ITEMS,
  RX_MODES,
  SWIPE_THRESHOLD_PX,
  buildRxDeck,
  createRunState,
  getCurrentCard,
  evaluateDecision,
  tickTimer,
  evaluateDragRelease,
  computeResults,
  isNewBestRecord,
} from './tinder_radiografia_logic';

function seededRng(seed = 19) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

test('RX_ITEMS uses all 12 existing local radiographic images on disk', () => {
  assert.equal(RX_ITEMS.length, 12);
  for (const item of RX_ITEMS) {
    assert.ok(item.imageUrl.startsWith('./src/assets/images/'));
    const diskPath = path.resolve(process.cwd(), item.imageUrl.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing RX image file: ${diskPath}`);
    for (const dist of item.distractors) {
      assert.notEqual(dist.label, item.name, 'Distractor label must differ from true RX name');
    }
  }
});

test('all three RX modes produce balanced decks', () => {
  const verifyDeck = buildRxDeck('verify');
  assert.equal(verifyDeck.length, 48);
  assert.equal(verifyDeck.filter((c) => c.expectedDirection === 'right').length, 24);
  assert.equal(verifyDeck.filter((c) => c.expectedDirection === 'left').length, 24);

  const axisDeck = buildRxDeck('axis');
  assert.equal(axisDeck.length, 12);
  assert.equal(axisDeck.filter((c) => c.expectedDirection === 'left').length, 6);
  assert.equal(axisDeck.filter((c) => c.expectedDirection === 'right').length, 6);

  const protocolDeck = buildRxDeck('protocol');
  assert.equal(protocolDeck.length, 12);
  assert.equal(protocolDeck.filter((c) => c.expectedDirection === 'left').length, 6);
  assert.equal(protocolDeck.filter((c) => c.expectedDirection === 'right').length, 6);
});

test('RX evaluateDecision tracks score, streak, errors, and missed cards', () => {
  let state = createRunState('verify', 60, seededRng(10));
  assert.equal(Object.keys(RX_MODES).length, 3);

  const c1 = getCurrentCard(state);
  const r1 = evaluateDecision(state, c1.expectedDirection, seededRng(10));
  assert.equal(r1.outcome?.isCorrect, true);
  assert.equal(r1.nextState.score, 1);
  assert.equal(r1.nextState.streak, 1);

  state = r1.nextState;
  const c2 = getCurrentCard(state);
  const wrongDir = c2.expectedDirection === 'left' ? 'right' : 'left';
  const r2 = evaluateDecision(state, wrongDir, seededRng(10));
  assert.equal(r2.outcome?.isCorrect, false);
  assert.equal(r2.nextState.errors, 1);
  assert.equal(r2.nextState.streak, 0);
  assert.equal(r2.nextState.maxStreak, 1);
  assert.equal(r2.nextState.missedCards.length, 1);
});

test('RX timer, drag threshold, and results calculation', () => {
  let state = createRunState('axis', 2, seededRng(5));
  state = tickTimer(state);
  assert.equal(state.timeLeft, 1);
  state = tickTimer(state);
  assert.equal(state.timeLeft, 0);
  assert.equal(state.phase, 'gameover');

  assert.equal(evaluateDragRelease(SWIPE_THRESHOLD_PX + 10), 'right');
  assert.equal(evaluateDragRelease(-SWIPE_THRESHOLD_PX - 10), 'left');
  assert.equal(evaluateDragRelease(20), null);

  const res = computeResults({ score: 16, errors: 4, maxStreak: 7 });
  assert.equal(res.accuracy, 80);
  assert.equal(res.rankTitle, 'Tecnólogo Destacado');
  assert.equal(isNewBestRecord({ score: 15, accuracy: 90 }, res), true);
});
