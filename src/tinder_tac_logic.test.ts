import { test } from 'bun:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CT_ITEMS,
  CT_MODES,
  SWIPE_THRESHOLD_PX,
  buildCtDeck,
  createRunState,
  getCurrentCard,
  evaluateDecision,
  tickTimer,
  evaluateDragRelease,
  computeResults,
  isNewBestRecord,
} from './tinder_tac_logic';

function seededRng(seed = 23) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

test('CT_ITEMS has 18 studies and all 6 local CT HD window images exist on disk', () => {
  assert.equal(CT_ITEMS.length, 18);
  const windows = CT_ITEMS.filter((i) => i.deck === 'windows');
  const sections = CT_ITEMS.filter((i) => i.deck === 'sections');
  const contrast = CT_ITEMS.filter((i) => i.deck === 'contrast');
  assert.equal(windows.length, 6);
  assert.equal(sections.length, 6);
  assert.equal(contrast.length, 6);

  for (const w of windows) {
    assert.ok(w.imageUrl?.startsWith('./src/assets/images/ct_ventana_'));
    const diskPath = path.resolve(process.cwd(), w.imageUrl.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing CT HD image file: ${diskPath}`);
  }
  for (const item of CT_ITEMS) {
    for (const dist of item.distractors) {
      assert.notEqual(dist.label, item.name, 'Distractor must differ from true CT name');
    }
  }
});

test('all three CT modes produce balanced decks', () => {
  assert.equal(Object.keys(CT_MODES).length, 3);

  const verifyDeck = buildCtDeck('verify');
  assert.equal(verifyDeck.length, 72);
  assert.equal(verifyDeck.filter((c) => c.expectedDirection === 'right').length, 36);
  assert.equal(verifyDeck.filter((c) => c.expectedDirection === 'left').length, 36);

  const windowsDeck = buildCtDeck('windows');
  assert.equal(windowsDeck.length, 24);
  assert.equal(windowsDeck.filter((c) => c.expectedDirection === 'right').length, 12);
  assert.equal(windowsDeck.filter((c) => c.expectedDirection === 'left').length, 12);
  assert.ok(windowsDeck.every((c) => Boolean(c.imageUrl)));

  const contrastDeck = buildCtDeck('contrast');
  assert.equal(contrastDeck.length, 6);
  assert.equal(contrastDeck.filter((c) => c.expectedDirection === 'left').length, 3);
  assert.equal(contrastDeck.filter((c) => c.expectedDirection === 'right').length, 3);
});

test('CT evaluateDecision, timer, drag release, and scoring work cleanly', () => {
  let state = createRunState('windows', 2, seededRng(9));
  const card = getCurrentCard(state);
  assert.ok(card?.imageUrl);

  const ok = evaluateDecision(state, card.expectedDirection, seededRng(9));
  assert.equal(ok.outcome?.isCorrect, true);
  assert.equal(ok.nextState.score, 1);
  assert.equal(ok.nextState.streak, 1);

  const nextCard = getCurrentCard(ok.nextState);
  const wrongDir = nextCard.expectedDirection === 'left' ? 'right' : 'left';
  const miss = evaluateDecision(ok.nextState, wrongDir, seededRng(9));
  assert.equal(miss.outcome?.isCorrect, false);
  assert.equal(miss.nextState.errors, 1);
  assert.equal(miss.nextState.missedCards.length, 1);

  state = tickTimer(tickTimer(miss.nextState));
  assert.equal(state.phase, 'gameover');
  assert.equal(state.timeLeft, 0);

  assert.equal(evaluateDragRelease(SWIPE_THRESHOLD_PX + 1), 'right');
  assert.equal(evaluateDragRelease(-SWIPE_THRESHOLD_PX - 1), 'left');

  const res = computeResults({ score: 25, errors: 2, maxStreak: 14 });
  assert.equal(res.accuracy, 93);
  assert.equal(res.rankTitle, 'Maestro de Tomografía');
  assert.equal(isNewBestRecord(null, res), true);
});
