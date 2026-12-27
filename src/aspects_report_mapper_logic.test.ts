import { test } from 'bun:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SLICE_IMAGE_SPECS,
  REGION_CATALOG,
  REPORT_CASES,
  getRegionsForSlice,
  polyCenter,
  hitTestSlice,
  getCaseTargets,
  computeScoreFromRegionIds,
  hasMixedHemispheres,
  evaluateSubmission,
  buildReportQueue,
  computeRank,
} from './aspects_report_mapper_logic';

test('all 5 slice specs point to existing attached PNG assets', () => {
  assert.equal(SLICE_IMAGE_SPECS.length, 5);
  for (const spec of SLICE_IMAGE_SPECS) {
    assert.ok(spec.defaultFile.startsWith('./public/assets/aistudio/'));
    const diskPath = path.resolve(process.cwd(), spec.defaultFile.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing image asset: ${diskPath}`);
    assert.equal(spec.crop.length, 4);
  }
});

test('region catalog contains 20 anterior (10 left + 10 right) and 8 posterior territories', () => {
  const anterior = Object.values(REGION_CATALOG).filter((r) => r.scale === 'anterior');
  const posterior = Object.values(REGION_CATALOG).filter((r) => r.scale === 'posterior');
  assert.equal(anterior.length, 20);
  assert.equal(posterior.length, 8);
  assert.equal(getRegionsForSlice('anterior', 1).length, 14);
  assert.equal(getRegionsForSlice('anterior', 2).length, 6);
  assert.equal(getRegionsForSlice('posterior', 1).length, 4);
  assert.equal(getRegionsForSlice('posterior', 2).length, 1);
  assert.equal(getRegionsForSlice('posterior', 3).length, 3);
});

test('hitTestSlice finds each region at its polygon centroid with R/L radiological convention', () => {
  const m2Left = REGION_CATALOG['M2-I'];
  const [lx, ly] = polyCenter(m2Left.poly);
  assert.ok(lx > 0, 'Left hemisphere (L) should be on screen right (x > 0)');
  assert.equal(hitTestSlice('anterior', 1, lx, ly)?.id, 'M2-I');

  const m2Right = REGION_CATALOG['M2-D'];
  const [rx, ry] = polyCenter(m2Right.poly);
  assert.ok(rx < 0, 'Right hemisphere (R) should be on screen left (x < 0)');
  assert.equal(hitTestSlice('anterior', 1, rx, ry)?.id, 'M2-D');

  const pons = REGION_CATALOG['P'];
  const [px, py] = polyCenter(pons.poly);
  assert.equal(hitTestSlice('posterior', 3, px, py)?.id, 'P');
});

test('every report case references valid region IDs and produces valid scores', () => {
  assert.equal(REPORT_CASES.length, 14);
  const antCount = REPORT_CASES.filter((c) => c.scale === 'anterior').length;
  const postCount = REPORT_CASES.filter((c) => c.scale === 'posterior').length;
  assert.equal(antCount, 8);
  assert.equal(postCount, 6);

  for (const c of REPORT_CASES) {
    const targets = getCaseTargets(c);
    for (const id of targets) {
      assert.ok(REGION_CATALOG[id], `Unknown target ${id} in case ${c.id}`);
      assert.equal(REGION_CATALOG[id].scale, c.scale);
    }
    const score = computeScoreFromRegionIds(Array.from(targets));
    assert.ok(score >= 0 && score <= 10);
  }
});

test('pc-ASPECTS weights brainstem (-2) and thalamus/occipital/cerebellum (-1)', () => {
  assert.equal(computeScoreFromRegionIds([]), 10);
  assert.equal(computeScoreFromRegionIds(['P', 'CB-D']), 7);
  assert.equal(computeScoreFromRegionIds(['M', 'P', 'OL-D']), 5);
  assert.equal(computeScoreFromRegionIds(['M', 'T-D', 'T-I']), 6);
});

test('hasMixedHemispheres detects bilateral marking in anterior ASPECTS only', () => {
  assert.equal(hasMixedHemispheres('anterior', ['I-I', 'L-I']), false);
  assert.equal(hasMixedHemispheres('anterior', ['I-I', 'M1-D']), true);
  assert.equal(hasMixedHemispheres('posterior', ['T-D', 'T-I']), false);
});

test('evaluateSubmission scores exact matches, streak bonuses, level multipliers, and normal 10/10 cases', () => {
  const ant01 = REPORT_CASES.find((c) => c.id === 'TC-ANT-01');
  const exactRes = evaluateSubmission({
    caseObj: ant01,
    markedIds: ['I-I', 'L-I', 'M2-I'],
    level: 'especialista',
    currentStreak: 1,
  });
  assert.equal(exactRes.exact, true);
  assert.equal(exactRes.caseAcc, 100);
  assert.equal(exactRes.trueScore, 7);
  assert.equal(exactRes.playerScore, 7);
  assert.equal(exactRes.nextStreak, 2);
  // 500 * 1.2 (streak 2) * 1.5 (especialista) = 900
  assert.equal(exactRes.earned, 900);

  const normalCase = REPORT_CASES.find((c) => c.id === 'TC-ANT-04');
  const normalExact = evaluateSubmission({
    caseObj: normalCase,
    markedIds: [],
    level: 'estudiante',
    currentStreak: 0,
  });
  assert.equal(normalExact.exact, true);
  assert.equal(normalExact.trueScore, 10);
  assert.equal(normalExact.caseAcc, 100);
  assert.equal(normalExact.earned, 500);

  const offByOne = evaluateSubmission({
    caseObj: ant01,
    markedIds: ['I-I', 'L-I'],
    level: 'estudiante',
    currentStreak: 3,
  });
  assert.equal(offByOne.exact, false);
  assert.equal(offByOne.fn, 1);
  assert.equal(offByOne.fp, 0);
  assert.equal(offByOne.nextStreak, 0);
  assert.equal(offByOne.earned, 260);
});

test('buildReportQueue respects scale filters and challenge cap', () => {
  const fixedRng = () => 0.42;
  assert.equal(buildReportQueue('MIXED', 'challenge', fixedRng).length, 6);
  assert.equal(buildReportQueue('MIXED', 'free', fixedRng).length, 14);
  const antQueue = buildReportQueue('ANTERIOR', 'free', fixedRng);
  assert.equal(antQueue.length, 8);
  assert.ok(antQueue.every((c) => c.scale === 'anterior'));
  const postQueue = buildReportQueue('POSTERIOR', 'challenge', fixedRng);
  assert.equal(postQueue.length, 6);
  assert.ok(postQueue.every((c) => c.scale === 'posterior'));
});

test('computeRank assigns S, A, B, C appropriately', () => {
  assert.equal(computeRank(95, 5, 6).rank, 'S');
  assert.equal(computeRank(84, 3, 6).rank, 'A');
  assert.equal(computeRank(70, 2, 6).rank, 'B');
  assert.equal(computeRank(45, 0, 6).rank, 'C');
});
