import { test } from 'bun:test';
import assert from 'node:assert/strict';

interface MemoryStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  readonly length: number;
  key: (index: number) => string | null;
  dump: () => Record<string, string>;
}

function createMemoryStorage(initial: Record<string, string> = {}): MemoryStorage {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem(key: string) {
      return store.has(key) ? (store.get(key) as string) : null;
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    get length() {
      return store.size;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

function installStorage(storage: unknown) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage,
    configurable: true,
    writable: true,
  });
}

await import('./progress.js');
await import('./audio-zzfx.js');

const radPlay = (globalThis as any).RadPlay;
const progress = radPlay.progress;
const audio = radPlay.audio;

const ALL_LEGACY_KEYS = [
  'arcade_mole_best',
  'arcade_reaction_best',
  'arcade_snake_best',
  'arcade_total_pts',
  'aspects_mapper_best',
  'rad_arcade_exp',
  'rad_best_triage',
  'rad_galaga_high_score',
  'rad_ninja_highscore',
  'rad_pacman_high_score',
  'rad_pinball_high_score',
  'rad_racer_best_time',
  'rad_tycoon_save',
  'radcompare_pts',
  'radplay_vascular_pts_v1',
  'rad_poker_ranking_v1',
];

test('initializes default profile schema when storage is empty', () => {
  const storage = createMemoryStorage();
  installStorage(storage);

  const profile = progress.loadProfile();
  assert.equal(profile.version, 1);
  assert.equal(profile.playerName, 'Residente');
  assert.equal(profile.xp, 0);
  assert.equal(profile.level, 1);
  assert.equal(profile.elo, 1200);
  assert.equal(profile.streakDays, 0);
  assert.equal(profile.lastPlayedDate, null);
  assert.equal(profile.soundEnabled, true);
  assert.deepEqual(profile.games, {});
  assert.deepEqual(profile.eloHistory, []);
  assert.deepEqual(profile.migratedLegacyKeys, []);
  assert.ok(storage.getItem('radplay_profile_v1'));
});

test('non-destructively migrates all 16 legacy keys without mutating or deleting them', () => {
  const legacySeed: Record<string, string> = {
    arcade_mole_best: '42',
    arcade_reaction_best: '315',
    arcade_snake_best: '18',
    arcade_total_pts: '240',
    aspects_mapper_best: '95',
    rad_arcade_exp: '180',
    rad_best_triage: '9999', // sentinel value
    rad_galaga_high_score: '62000',
    rad_ninja_highscore: '850',
    rad_pacman_high_score: '34000',
    rad_pinball_high_score: '550000',
    rad_racer_best_time: '01:22.45',
    rad_tycoon_save: JSON.stringify({
      hospitalName: 'Hospital Clínico Sur',
      level: 3,
      reputation: 82,
      funds: 120000,
      patientsServed: 27,
    }),
    radcompare_pts: '{"score": 140}',
    radplay_vascular_pts_v1: '75',
    rad_poker_ranking_v1: JSON.stringify({
      ana: { name: 'Ana', elo: 1460, matches: 6, wins: 4, handsPlayed: 30 },
      benja: { name: 'Benja', elo: 1120, matches: 2, wins: 1, handsPlayed: 10 },
    }),
  };

  const storage = createMemoryStorage(legacySeed);
  installStorage(storage);

  const profile = progress.loadProfile();

  // All 16 legacy keys recorded as migrated
  assert.equal(profile.migratedLegacyKeys.length, 16);
  for (const key of ALL_LEGACY_KEYS) {
    assert.ok(profile.migratedLegacyKeys.includes(key), `missing migrated key: ${key}`);
    // Exact original legacy value untouched
    assert.equal(storage.getItem(key), legacySeed[key], `legacy key modified: ${key}`);
  }

  assert.equal(profile.games.mini_games_arcade_mole.bestScore, 42);
  assert.equal(profile.games.mini_games_arcade_reaction.bestScore, 315);
  assert.equal(profile.games.rad_racer_vascular_grand_prix.bestScore, 82.45);
  assert.equal(profile.games.rad_racer_vascular_grand_prix.bestTime, '01:22.45');
  assert.equal(profile.games.rad_comparativa_arcade.bestScore, 140);
  assert.equal(profile.games.radiology_tycoon_manager.legacyMeta.hospitalName, 'Hospital Clínico Sur');
  assert.equal(profile.games.rad_poker_duelo.elo, 1460);
  assert.equal(profile.games.rad_poker_duelo.plays, 8);
  assert.equal(profile.elo, 1460);
  assert.ok(profile.xp > 0);
  assert.ok(profile.level >= 2);

  // Calling loadProfile again must be idempotent (no double XP)
  const xpBefore = profile.xp;
  const secondLoad = progress.loadProfile();
  assert.equal(secondLoad.xp, xpBefore);
  assert.equal(secondLoad.migratedLegacyKeys.length, 16);
});

test('handles rad_poker_ranking_v1 array format and corrupt legacy values safely', () => {
  const storage = createMemoryStorage({
    rad_poker_ranking_v1: JSON.stringify([
      { name: 'R1', elo: 1050, matches: 3, wins: 1 },
      { name: 'Staff', elo: 1525, matches: 9, wins: 7 },
    ]),
    rad_tycoon_save: '{broken json',
  });
  installStorage(storage);

  const profile = progress.loadProfile();
  assert.equal(profile.games.rad_poker_duelo.elo, 1525);
  assert.equal(profile.elo, 1525);
  assert.ok(profile.migratedLegacyKeys.includes('rad_poker_ranking_v1'));
  assert.ok(profile.migratedLegacyKeys.includes('rad_tycoon_save'));
  assert.equal(storage.getItem('rad_tycoon_save'), '{broken json');
});

test('works gracefully when localStorage is absent or throws', () => {
  installStorage(undefined);
  const p1 = progress.loadProfile();
  assert.equal(p1.version, 1);

  const updated = progress.recordSession('offline_test', { score: 10, accuracy: 0.8, date: '2026-12-27' });
  assert.equal(updated.games.offline_test.plays, 1);
  assert.ok(updated.xp > 0);

  installStorage({
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('QuotaExceededError');
    },
  });
  const p2 = progress.loadProfile();
  assert.equal(p2.games.offline_test.plays, 1);
});

test('recordSession updates plays, bestScore, xp, level, and streakDays', () => {
  const storage = createMemoryStorage();
  installStorage(storage);

  let p = progress.recordSession('tinder_tac', { score: 8, total: 10, accuracy: 0.8, date: '2026-12-20' });
  assert.equal(p.games.tinder_tac.plays, 1);
  assert.equal(p.games.tinder_tac.bestScore, 8);
  assert.equal(p.streakDays, 1);
  assert.equal(p.lastPlayedDate, '2026-12-20');
  const xp1 = p.xp;

  // Same day, lower score: streak stays 1, bestScore remains 8
  p = progress.recordSession('tinder_tac', { score: 5, total: 10, accuracy: 0.5, date: '2026-12-20' });
  assert.equal(p.games.tinder_tac.plays, 2);
  assert.equal(p.games.tinder_tac.bestScore, 8);
  assert.equal(p.streakDays, 1);
  assert.ok(p.xp > xp1);

  // Next consecutive day: streak increments to 2
  p = progress.recordSession('tinder_tac', { score: 10, total: 10, accuracy: 1, xpEarned: 240, date: '2026-12-21' });
  assert.equal(p.games.tinder_tac.bestScore, 10);
  assert.equal(p.streakDays, 2);
  assert.equal(p.level, Math.floor(p.xp / 250) + 1);

  // Gap of 3 days: streak resets to 1
  p = progress.recordSession('tinder_tac', { score: 7, lowerIsBetter: false, date: '2026-12-24' });
  assert.equal(p.streakDays, 1);

  // Lower-is-better tracking (e.g. reaction ms)
  progress.recordSession('reaction_ms', { score: 420, lowerIsBetter: true, date: '2026-12-24' });
  p = progress.recordSession('reaction_ms', { score: 310, lowerIsBetter: true, date: '2026-12-24' });
  assert.equal(p.games.reaction_ms.bestScore, 310);
  p = progress.recordSession('reaction_ms', { score: 500, lowerIsBetter: true, date: '2026-12-24' });
  assert.equal(p.games.reaction_ms.bestScore, 310);
});

test('updateElo calculates standard rounded ratings and recordEloMatch logs history', () => {
  assert.equal(progress.updateElo(1200, 1200, 1), 1212);
  assert.equal(progress.updateElo(1200, 1200, 0), 1188);
  assert.equal(progress.updateElo(1200, 1200, 0.5), 1200);
  assert.equal(progress.updateElo(1200, 1200, 1, 32), 1216);
  assert.ok(progress.updateElo(1000, 1400, 1) > 1020);

  const storage = createMemoryStorage();
  installStorage(storage);
  const res = progress.recordEloMatch('rad_poker_duelo', 1200, 1, 24);
  assert.equal(res.before, 1200);
  assert.equal(res.elo, 1212);
  assert.equal(res.delta, 12);
  assert.equal(res.profile.eloHistory.length, 1);
  assert.equal(progress.loadProfile().elo, 1212);
});

test('exportJSON and importJSON round-trip valid profiles and reject corrupt inputs', () => {
  const storage = createMemoryStorage();
  installStorage(storage);

  progress.recordSession('aspects_mapper', { score: 9, total: 10, xpEarned: 120, date: '2026-12-27' });
  const exported = progress.exportJSON();

  // Wipe and re-import
  const freshStorage = createMemoryStorage();
  installStorage(freshStorage);
  const okRes = progress.importJSON(exported);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.profile.games.aspects_mapper.bestScore, 9);
  assert.equal(okRes.profile.xp, 120);

  // Reject corrupt payloads without overwriting valid profile
  const badInputs = [
    '',
    'not json',
    '[]',
    '{}',
    JSON.stringify({ version: 2, playerName: 'X', xp: 0, level: 1, elo: 1200, streakDays: 0, soundEnabled: true, games: {}, eloHistory: [], migratedLegacyKeys: [] }),
    JSON.stringify({ version: 1, playerName: 'X', xp: -5, level: 1, elo: 1200, streakDays: 0, soundEnabled: true, games: {}, eloHistory: [], migratedLegacyKeys: [] }),
    JSON.stringify({ version: 1, playerName: 'X', xp: 0, level: 1, elo: 1200, streakDays: 0, soundEnabled: true, games: [], eloHistory: [], migratedLegacyKeys: [] }),
  ];

  for (const bad of badInputs) {
    const res = progress.importJSON(bad);
    assert.equal(res.ok, false);
    assert.ok(typeof res.error === 'string' && res.error.length > 0);
  }
  assert.equal(progress.loadProfile().xp, 120);
});

test('encodeChallenge and decodeChallenge handle URL-safe UTF-8 payloads and #reto= prefixes', () => {
  const payload = {
    gameId: 'rad_poker_duelo',
    seed: 'guardia-2026',
    title: 'Neumotórax a tensión — Niño 8 años',
    cases: ['tx-neumotorax', 'neuro-evc'],
  };

  const token = progress.encodeChallenge(payload);
  assert.ok(/^[A-Za-z0-9\-_]+$/.test(token));

  assert.deepEqual(progress.decodeChallenge(token), payload);
  assert.deepEqual(progress.decodeChallenge(`#reto=${token}`), payload);
  assert.deepEqual(progress.decodeChallenge(`reto=${token}`), payload);
  assert.deepEqual(progress.decodeChallenge(`https://rad-play.local/rad_poker_duelo.html#reto=${token}`), payload);

  assert.equal(progress.decodeChallenge(''), null);
  assert.equal(progress.decodeChallenge('#reto=!!!invalid!!!'), null);
  assert.equal(progress.decodeChallenge(progress.encodeChallenge([1, 2, 3])), null);
  assert.equal(progress.decodeChallenge(null), null);
});

test('getSummary returns accurate aggregate metrics and audio mute persists safely', () => {
  const storage = createMemoryStorage({ arcade_mole_best: '15' });
  installStorage(storage);

  progress.recordSession('game_a', { score: 10, xpEarned: 60, date: '2026-12-27' });
  progress.recordSession('game_a', { score: 20, xpEarned: 40, date: '2026-12-27' });

  const summary = progress.getSummary();
  assert.equal(summary.playerName, 'Residente');
  assert.equal(summary.migratedCount, 1);
  assert.equal(summary.gamesPlayed, 2);
  assert.equal(summary.totalSessions, 3);
  assert.equal(summary.elo, 1200);
  assert.equal(summary.soundEnabled, true);
  assert.ok(summary.xpToNextLevel >= 0 && summary.xpToNextLevel <= 250);

  // Audio safely handles headless Bun without AudioContext and persists mute in profile
  assert.equal(audio.isMuted(), false);
  assert.equal(audio.toggleMute(), true);
  assert.equal(progress.loadProfile().soundEnabled, false);
  assert.equal(audio.play('win'), false);
  assert.equal(audio.toggleMute(), false);
  assert.equal(progress.loadProfile().soundEnabled, true);
  for (const preset of ['click', 'correct', 'wrong', 'win', 'lose', 'bet', 'alarm', 'tick']) {
    assert.equal(typeof audio.play(preset), 'boolean');
  }
});
