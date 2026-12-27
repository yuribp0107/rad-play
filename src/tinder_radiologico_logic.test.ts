import { test } from 'bun:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  RAW_MRI_DATA,
  MRI_CARDS,
  GAME_DURATION_SECONDS,
  SWIPE_THRESHOLD_PX,
  shuffleDeck,
  createRunState,
  getCurrentCard,
  getUpcomingCards,
  evaluateDecision,
  tickTimer,
  evaluateDragRelease,
  getDragOverlayOpacity,
  computeResults,
  isNewBestRecord,
} from './tinder_radiologico_logic';

function seededRng(seed = 42) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

test('MRI_CARDS preserves all 38 entries and strips leading T1/T2 prefix', () => {
  assert.equal(MRI_CARDS.length, 38);
  assert.equal(RAW_MRI_DATA.length, 38);

  const t1Count = MRI_CARDS.filter((c) => c.type === 'T1').length;
  const t2Count = MRI_CARDS.filter((c) => c.type === 'T2').length;
  assert.equal(t1Count + t2Count, 38);
  assert.ok(t1Count > 10 && t2Count > 10);

  for (const card of MRI_CARDS) {
    assert.ok(!/^T[12]\s/i.test(card.displayTitle), `displayTitle should not spoil type: ${card.displayTitle}`);
    assert.ok(card.imageUrl.startsWith('./src/assets/images/mri/'), `Expected local MRI path: ${card.imageUrl}`);
    const diskPath = path.resolve(process.cwd(), card.imageUrl.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing localized MRI image file: ${diskPath}`);
  }
});

test('shuffleDeck avoids immediate repeat of avoidFirstId', () => {
  const subset = MRI_CARDS.slice(0, 4);
  for (let seed = 1; seed <= 25; seed++) {
    const shuffled = shuffleDeck(subset, seededRng(seed), subset[0].id);
    assert.equal(shuffled.length, 4);
    assert.notEqual(shuffled[0].id, subset[0].id);
  }
});

test('evaluateDecision updates score, streak, maxStreak, errors, and missedCards accurately', () => {
  let state = createRunState(MRI_CARDS.slice(0, 3), 60, seededRng(7));
  const firstCard = getCurrentCard(state);
  assert.ok(firstCard);

  // Correct decision
  const res1 = evaluateDecision(state, firstCard.type, MRI_CARDS.slice(0, 3), seededRng(7));
  assert.equal(res1.outcome?.isCorrect, true);
  assert.equal(res1.outcome?.direction, firstCard.type === 'T1' ? 'left' : 'right');
  assert.equal(res1.nextState.score, 1);
  assert.equal(res1.nextState.errors, 0);
  assert.equal(res1.nextState.streak, 1);
  assert.equal(res1.nextState.maxStreak, 1);
  assert.equal(res1.nextState.missedCards.length, 0);

  // Second correct decision
  state = res1.nextState;
  const secondCard = getCurrentCard(state);
  const res2 = evaluateDecision(state, secondCard.type, MRI_CARDS.slice(0, 3), seededRng(7));
  assert.equal(res2.nextState.score, 2);
  assert.equal(res2.nextState.streak, 2);
  assert.equal(res2.nextState.maxStreak, 2);

  // Incorrect decision resets streak but keeps maxStreak and logs missed card
  state = res2.nextState;
  const thirdCard = getCurrentCard(state);
  const wrongType = thirdCard.type === 'T1' ? 'T2' : 'T1';
  const res3 = evaluateDecision(state, wrongType, MRI_CARDS.slice(0, 3), seededRng(7));
  assert.equal(res3.outcome?.isCorrect, false);
  assert.equal(res3.outcome?.expectedType, thirdCard.type);
  assert.equal(res3.nextState.score, 2);
  assert.equal(res3.nextState.errors, 1);
  assert.equal(res3.nextState.streak, 0);
  assert.equal(res3.nextState.maxStreak, 2);
  assert.equal(res3.nextState.missedCards.length, 1);
  assert.equal(res3.nextState.missedCards[0].id, thirdCard.id);
  // Deck reshuffled seamlessly after reaching end
  assert.equal(res3.nextState.deckIndex, 0);
  assert.notEqual(getCurrentCard(res3.nextState).id, thirdCard.id);
});

test('tickTimer counts down to 0 and transitions phase to gameover', () => {
  let state = createRunState(MRI_CARDS, 2, seededRng(11));
  assert.equal(state.timeLeft, 2);
  assert.equal(state.phase, 'playing');

  state = tickTimer(state);
  assert.equal(state.timeLeft, 1);
  assert.equal(state.phase, 'playing');

  state = tickTimer(state);
  assert.equal(state.timeLeft, 0);
  assert.equal(state.phase, 'gameover');

  // Extra ticks after gameover are no-ops
  const after = tickTimer(state);
  assert.equal(after.timeLeft, 0);
  assert.equal(after.phase, 'gameover');
});

test('drag release thresholds and overlay opacity math', () => {
  assert.equal(evaluateDragRelease(SWIPE_THRESHOLD_PX + 1), 'T2');
  assert.equal(evaluateDragRelease(-SWIPE_THRESHOLD_PX - 1), 'T1');
  assert.equal(evaluateDragRelease(50), null);
  assert.equal(evaluateDragRelease(-50), null);
  assert.equal(evaluateDragRelease(0), null);

  assert.equal(getDragOverlayOpacity(-50, 'T1', true, 100), 0.5);
  assert.equal(getDragOverlayOpacity(-150, 'T1', true, 100), 0.85);
  assert.equal(getDragOverlayOpacity(50, 'T1', true, 100), 0);
  assert.equal(getDragOverlayOpacity(80, 'T2', true, 100), 0.8);
  assert.equal(getDragOverlayOpacity(80, 'T2', false, 100), 0);
});

test('computeResults and best record comparison', () => {
  const emptyResults = computeResults({
    score: 0,
    errors: 0,
    maxStreak: 0,
    durationSeconds: GAME_DURATION_SECONDS,
    timeLeft: 0,
  });
  assert.equal(emptyResults.accuracy, 0);
  assert.equal(emptyResults.totalAnswered, 0);
  assert.equal(isNewBestRecord(null, emptyResults), false);

  const highResults = computeResults({
    score: 27,
    errors: 3,
    maxStreak: 12,
    durationSeconds: 60,
    timeLeft: 0,
  });
  assert.equal(highResults.accuracy, 90);
  assert.equal(highResults.rankTitle, 'Maestro de Resonancia');
  assert.equal(isNewBestRecord(null, highResults), true);
  assert.equal(isNewBestRecord({ score: 27, accuracy: 85 }, highResults), true);
  assert.equal(isNewBestRecord({ score: 28, accuracy: 80 }, highResults), false);
});

test('getUpcomingCards returns next queued cards for preloading', () => {
  const state = createRunState(MRI_CARDS.slice(0, 5), 60, seededRng(3));
  const upcoming = getUpcomingCards(state, 2);
  assert.equal(upcoming.length, 2);
  assert.equal(upcoming[0].id, state.deck[1].id);
  assert.equal(upcoming[1].id, state.deck[2].id);
});
