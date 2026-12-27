import { test } from 'bun:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

await import('./pacs_window_logic.js');

const logic = (globalThis as any).PacsWindowLogic;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

test('exposes classic browser-safe PacsWindowLogic API with >=12 unique cases', () => {
  assert.ok(logic, 'globalThis.PacsWindowLogic debe existir');
  assert.ok(Array.isArray(logic.PACS_CASES), 'PACS_CASES debe ser un arreglo');
  assert.ok(logic.PACS_CASES.length >= 12, `Se esperaban >=12 casos, se encontraron ${logic.PACS_CASES.length}`);

  const ids = new Set<string>();
  const images = new Set<string>();
  const modalities = new Set<string>();

  for (const c of logic.PACS_CASES) {
    assert.equal(typeof c.id, 'string');
    assert.ok(c.id.length > 0);
    assert.equal(ids.has(c.id), false, `ID duplicado: ${c.id}`);
    ids.add(c.id);

    assert.equal(typeof c.title, 'string');
    assert.ok(c.title.length > 0);
    assert.ok(c.modality === 'TC' || c.modality === 'RX', `Modalidad inválida en ${c.id}: ${c.modality}`);
    modalities.add(c.modality);

    assert.ok(c.imageUrl.startsWith('./src/assets/images/'), `Ruta debe ser relativa en ${c.id}: ${c.imageUrl}`);
    assert.equal(images.has(c.imageUrl), false, `Imagen duplicada: ${c.imageUrl}`);
    images.add(c.imageUrl);

    assert.equal(typeof c.clinicalHistory, 'string');
    assert.ok(c.clinicalHistory.length > 15);
    assert.equal(typeof c.targetPreset, 'string');
    assert.ok(logic.ALL_PRESETS[c.targetPreset], `Preset desconocido ${c.targetPreset} en ${c.id}`);
    assert.equal(logic.ALL_PRESETS[c.targetPreset].ww, c.idealWW, `idealWW debe coincidir con preset en ${c.id}`);
    assert.equal(logic.ALL_PRESETS[c.targetPreset].wl, c.idealWL, `idealWL debe coincidir con preset en ${c.id}`);

    assert.ok(Number.isFinite(c.toleranceWW) && c.toleranceWW > 0);
    assert.ok(Number.isFinite(c.toleranceWL) && c.toleranceWL > 0);
    assert.equal(typeof c.question, 'string');
    assert.ok(Array.isArray(c.options) && c.options.length === 4, `Se requieren 4 opciones en ${c.id}`);
    assert.equal(new Set(c.options).size, 4, `Opciones duplicadas en ${c.id}`);
    assert.ok(Number.isInteger(c.answerIndex) && c.answerIndex >= 0 && c.answerIndex < 4);
    assert.equal(typeof c.pearl, 'string');
    assert.ok(c.pearl.length > 20);
  }

  assert.ok(modalities.has('TC') && modalities.has('RX'), 'Debe cubrir tanto TC como RX');
});

test('all case imageUrl files exist on disk', () => {
  for (const c of logic.PACS_CASES) {
    const absPath = path.resolve(repoRoot, c.imageUrl);
    assert.equal(fs.existsSync(absPath), true, `Falta archivo de imagen: ${c.imageUrl} (${absPath})`);
    const stat = fs.statSync(absPath);
    assert.ok(stat.size > 1024, `Archivo demasiado pequeño: ${c.imageUrl}`);
  }
});

test('evaluateWindowSetting scores exact, boundary, out-of-tolerance, and invalid values', () => {
  const lung = logic.getCaseById('tc_pulmon');
  assert.ok(lung);

  // Exact match
  const exact = logic.evaluateWindowSetting(lung, lung.idealWW, lung.idealWL);
  assert.equal(exact.inTolerance, true);
  assert.equal(exact.wwInTolerance, true);
  assert.equal(exact.wlInTolerance, true);
  assert.equal(exact.windowScore, 100);
  assert.equal(exact.grade, 'optimal');
  assert.equal(exact.diffWW, 0);
  assert.equal(exact.diffWL, 0);

  // Exact tolerance boundary (still inside)
  const edge = logic.evaluateWindowSetting(
    lung,
    lung.idealWW - lung.toleranceWW,
    lung.idealWL + lung.toleranceWL
  );
  assert.equal(edge.inTolerance, true);
  assert.equal(edge.windowScore, 70);
  assert.equal(edge.grade, 'acceptable');

  // Just outside tolerance on WW
  const outWW = logic.evaluateWindowSetting(lung, lung.idealWW - lung.toleranceWW - 1, lung.idealWL);
  assert.equal(outWW.inTolerance, false);
  assert.equal(outWW.wwInTolerance, false);
  assert.equal(outWW.wlInTolerance, true);
  assert.ok(outWW.windowScore < 70 && outWW.windowScore >= 0);
  assert.ok(outWW.feedback.includes('amplía WW'));

  // Far outside (mediastinum window on lung case)
  const wrong = logic.evaluateWindowSetting(lung, 350, 50);
  assert.equal(wrong.inTolerance, false);
  assert.equal(wrong.grade, 'poor');
  assert.ok(wrong.windowScore < exact.windowScore);
  assert.ok(wrong.feedback.includes('amplía WW'));
  assert.ok(wrong.feedback.includes('baja WL'));

  // Invalid / non-finite values
  const invalid = logic.evaluateWindowSetting(lung, NaN, null);
  assert.equal(invalid.inTolerance, false);
  assert.equal(invalid.windowScore, 0);
  assert.equal(invalid.grade, 'invalid');
});

test('evaluateCaseAnswer combines diagnostic MCQ and window tolerance accurately', () => {
  const brain = logic.getCaseById('tc_cerebro');
  assert.ok(brain);

  const perfect = logic.evaluateCaseAnswer(brain, brain.answerIndex, brain.idealWW, brain.idealWL);
  assert.equal(perfect.passed, true);
  assert.equal(perfect.answerCorrect, true);
  assert.equal(perfect.windowInTolerance, true);
  assert.equal(perfect.totalScore, 100);
  assert.equal(perfect.correctLabel, brain.options[brain.answerIndex]);

  const rightMcqBadWin = logic.evaluateCaseAnswer(brain, brain.answerIndex, 1800, 400);
  assert.equal(rightMcqBadWin.passed, false);
  assert.equal(rightMcqBadWin.answerCorrect, true);
  assert.equal(rightMcqBadWin.windowInTolerance, false);
  assert.ok(rightMcqBadWin.totalScore >= 60 && rightMcqBadWin.totalScore < 100);

  const wrongIdx = (brain.answerIndex + 1) % 4;
  const wrongMcqGoodWin = logic.evaluateCaseAnswer(brain, wrongIdx, brain.idealWW, brain.idealWL);
  assert.equal(wrongMcqGoodWin.passed, false);
  assert.equal(wrongMcqGoodWin.answerCorrect, false);
  assert.equal(wrongMcqGoodWin.windowInTolerance, true);
  assert.equal(wrongMcqGoodWin.totalScore, 40);

  const outOfRange = logic.evaluateCaseAnswer(brain, 99, brain.idealWW, brain.idealWL);
  assert.equal(outOfRange.answerCorrect, false);
  assert.equal(outOfRange.selectedLabel, 'Sin respuesta');
});

test('computePacsSummary handles empty, clean, and mixed sessions', () => {
  const empty = logic.computePacsSummary([]);
  assert.equal(empty.totalCases, 0);
  assert.equal(empty.accuracyPct, 0);
  assert.equal(empty.windowAccuracyPct, 0);
  assert.equal(empty.xpEarned, 0);
  assert.equal(empty.missedItems.length, 0);

  const c1 = logic.PACS_CASES[0];
  const c2 = logic.PACS_CASES[1];
  const c3 = logic.PACS_CASES[6]; // RX
  const c4 = logic.PACS_CASES[9]; // RX

  const allPass = logic.computePacsSummary([
    logic.evaluateCaseAnswer(c1, c1.answerIndex, c1.idealWW, c1.idealWL),
    logic.evaluateCaseAnswer(c2, c2.answerIndex, c2.idealWW, c2.idealWL),
  ]);
  assert.equal(allPass.totalCases, 2);
  assert.equal(allPass.correctAnswers, 2);
  assert.equal(allPass.optimalWindows, 2);
  assert.equal(allPass.passedCases, 2);
  assert.equal(allPass.accuracyPct, 100);
  assert.equal(allPass.windowAccuracyPct, 100);
  assert.equal(allPass.avgScore, 100);
  assert.equal(allPass.missedItems.length, 0);
  assert.ok(allPass.xpEarned >= 20 && allPass.xpEarned <= 250);

  const mixed = logic.computePacsSummary([
    logic.evaluateCaseAnswer(c1, c1.answerIndex, c1.idealWW, c1.idealWL), // pass
    logic.evaluateCaseAnswer(c2, (c2.answerIndex + 1) % 4, c2.idealWW, c2.idealWL), // wrong MCQ
    logic.evaluateCaseAnswer(c3, c3.answerIndex, 450, 120), // wrong window
    logic.evaluateCaseAnswer(c4, (c4.answerIndex + 2) % 4, 450, 120), // both wrong
  ]);
  assert.equal(mixed.totalCases, 4);
  assert.equal(mixed.correctAnswers, 2);
  assert.equal(mixed.optimalWindows, 2);
  assert.equal(mixed.passedCases, 1);
  assert.equal(mixed.accuracyPct, 50);
  assert.equal(mixed.windowAccuracyPct, 50);
  assert.equal(mixed.missedItems.length, 3);
  for (const item of mixed.missedItems) {
    assert.ok(item.title.length > 0);
    assert.ok(item.yourAnswer.length > 0);
    assert.ok(item.correctAnswer.length > 0);
    assert.ok(item.note.length > 0);
  }
  assert.equal(mixed.pearl, mixed.missedItems[0].note);
});

test('getPresetsForModality separates CT and RX presets cleanly', () => {
  const ct = logic.getPresetsForModality('TC');
  const rx = logic.getPresetsForModality('RX');
  assert.ok(ct.pulmon && ct.mediastino && ct.osea && ct.cerebro && ct.subdural && ct.abdomen);
  assert.ok(rx.rx_torax && rx.rx_abdomen && rx.rx_osea && rx.rx_craneo && rx.rx_spn && rx.rx_partes);
});

test('pacs_window_logic.js contains no ESM import or export statements', () => {
  const src = fs.readFileSync(path.join(__dirname, 'pacs_window_logic.js'), 'utf8');
  assert.equal(/^\s*(import|export)\s/m.test(src), false, 'No debe contener import/export ESM');
});
