(function (root) {
  'use strict';

  var radPlay = root.RadPlay || {};
  root.RadPlay = radPlay;

  var STORAGE_KEY = 'radplay_profile_v1';
  var SCHEMA_VERSION = 1;
  var DEFAULT_PLAYER_NAME = 'Residente';
  var DEFAULT_ELO = 1200;
  var XP_PER_LEVEL = 250;
  var MAX_ELO_HISTORY = 100;

  var LEGACY_SPECS = [
    { key: 'arcade_mole_best',        gameId: 'mini_games_arcade_mole',        kind: 'number',       xpScale: 1,     xpCap: 150 },
    { key: 'arcade_reaction_best',    gameId: 'mini_games_arcade_reaction',    kind: 'lowNumber',    sentinel: 9999, xpFlat: 50 },
    { key: 'arcade_snake_best',       gameId: 'mini_games_arcade_snake',       kind: 'number',       xpScale: 1,     xpCap: 150 },
    { key: 'arcade_total_pts',        gameId: 'mini_games_arcade',             kind: 'number',       xpScale: 2,     xpCap: 300 },
    { key: 'aspects_mapper_best',     gameId: 'aspects_report_mapper',         kind: 'number',       xpScale: 1,     xpCap: 250 },
    { key: 'rad_arcade_exp',          gameId: 'rad_anatomia_arcade',           kind: 'number',       xpScale: 1,     xpCap: 300 },
    { key: 'rad_best_triage',         gameId: 'rad_anatomia_triage',           kind: 'lowNumber',    sentinel: 9999, xpFlat: 60 },
    { key: 'rad_galaga_high_score',   gameId: 'rad_galaga_photon_defender',    kind: 'number',       xpScale: 1000,  xpCap: 200 },
    { key: 'rad_ninja_highscore',     gameId: 'rad_ninja_anatomy_slicer',      kind: 'number',       xpScale: 10,    xpCap: 200 },
    { key: 'rad_pacman_high_score',   gameId: 'rad_pacman_pacs_maze',          kind: 'number',       xpScale: 1000,  xpCap: 200 },
    { key: 'rad_pinball_high_score',  gameId: 'radiology_pinball_wizard',      kind: 'number',       xpScale: 10000, xpCap: 200 },
    { key: 'rad_racer_best_time',     gameId: 'rad_racer_vascular_grand_prix', kind: 'time',         xpFlat: 50 },
    { key: 'rad_tycoon_save',         gameId: 'radiology_tycoon_manager',      kind: 'tycoonJson' },
    { key: 'radcompare_pts',          gameId: 'rad_comparativa_arcade',        kind: 'number',       xpScale: 1,     xpCap: 250 },
    { key: 'radplay_vascular_pts_v1', gameId: 'rad_games_lab_vascular',        kind: 'number',       xpScale: 1,     xpCap: 250 },
    { key: 'rad_poker_ranking_v1',    gameId: 'rad_poker_duelo',               kind: 'pokerRanking' }
  ];

  var LEGACY_KEYS = LEGACY_SPECS.map(function (spec) { return spec.key; });
  var memoryProfile = null;

  function isPlainObject(val) {
    return val !== null && typeof val === 'object' && !Array.isArray(val);
  }

  function levelFromXp(xp) {
    var safeXp = Number.isFinite(xp) && xp > 0 ? xp : 0;
    return Math.floor(safeXp / XP_PER_LEVEL) + 1;
  }

  function createDefaultProfile() {
    return {
      version: SCHEMA_VERSION,
      playerName: DEFAULT_PLAYER_NAME,
      xp: 0,
      level: 1,
      elo: DEFAULT_ELO,
      streakDays: 0,
      lastPlayedDate: null,
      soundEnabled: true,
      games: {},
      eloHistory: [],
      migratedLegacyKeys: []
    };
  }

  function cloneProfile(p) {
    try {
      return JSON.parse(JSON.stringify(p));
    } catch (_err) {
      return createDefaultProfile();
    }
  }

  function getSafeStorage() {
    try {
      return root.localStorage || null;
    } catch (_err) {
      return null;
    }
  }

  function normalizeProfile(raw) {
    var base = createDefaultProfile();
    if (!isPlainObject(raw)) return base;

    base.version = SCHEMA_VERSION;
    if (typeof raw.playerName === 'string' && raw.playerName.trim()) {
      base.playerName = raw.playerName.trim().slice(0, 60);
    }
    if (Number.isFinite(raw.xp) && raw.xp >= 0) {
      base.xp = Math.round(raw.xp);
    }
    if (Number.isFinite(raw.level) && raw.level >= 1) {
      base.level = Math.max(1, Math.round(raw.level));
    } else {
      base.level = levelFromXp(base.xp);
    }
    if (Number.isFinite(raw.elo) && raw.elo >= 0) {
      base.elo = Math.round(raw.elo);
    }
    if (Number.isFinite(raw.streakDays) && raw.streakDays >= 0) {
      base.streakDays = Math.round(raw.streakDays);
    }
    base.lastPlayedDate = typeof raw.lastPlayedDate === 'string' && raw.lastPlayedDate.trim()
      ? raw.lastPlayedDate.trim()
      : null;
    base.soundEnabled = typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true;
    base.games = isPlainObject(raw.games) ? cloneProfile(raw.games) : {};
    base.eloHistory = Array.isArray(raw.eloHistory)
      ? raw.eloHistory.slice(-MAX_ELO_HISTORY)
      : [];
    base.migratedLegacyKeys = Array.isArray(raw.migratedLegacyKeys)
      ? uniqueStrings(raw.migratedLegacyKeys)
      : [];
    return base;
  }

  function uniqueStrings(arr) {
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length; i += 1) {
      if (typeof arr[i] === 'string' && !seen[arr[i]]) {
        seen[arr[i]] = true;
        out.push(arr[i]);
      }
    }
    return out;
  }

  function parseMaybeJson(raw) {
    if (typeof raw !== 'string') return raw;
    var trimmed = raw.trim();
    if (!trimmed) return null;
    try {
      return JSON.parse(trimmed);
    } catch (_err) {
      return trimmed;
    }
  }

  function extractNumericScore(parsed) {
    if (typeof parsed === 'number' && Number.isFinite(parsed)) return parsed;
    if (typeof parsed === 'string') {
      var n = Number(parsed);
      if (Number.isFinite(n)) return n;
    }
    if (isPlainObject(parsed)) {
      var candidates = ['bestScore', 'highScore', 'score', 'best', 'pts', 'points', 'xp', 'exp', 'value'];
      for (var i = 0; i < candidates.length; i += 1) {
        var val = parsed[candidates[i]];
        if (typeof val === 'number' && Number.isFinite(val)) return val;
        if (typeof val === 'string' && val.trim() !== '' && Number.isFinite(Number(val))) {
          return Number(val);
        }
      }
    }
    return null;
  }

  function parseTimeSeconds(parsed) {
    if (typeof parsed === 'number' && Number.isFinite(parsed) && parsed > 0) return parsed;
    if (typeof parsed === 'string') {
      var trimmed = parsed.trim();
      var mmss = /^(\d{1,3}):(\d{1,2}(?:\.\d+)?)$/.exec(trimmed);
      if (mmss) {
        return Number(mmss[1]) * 60 + Number(mmss[2]);
      }
      var num = Number(trimmed);
      if (Number.isFinite(num) && num > 0) return num;
    }
    if (isPlainObject(parsed)) {
      if (parsed.bestTime !== undefined) return parseTimeSeconds(parsed.bestTime);
      if (parsed.time !== undefined) return parseTimeSeconds(parsed.time);
    }
    return null;
  }

  function formatDateYMD(input) {
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
      return input;
    }
    var d = input instanceof Date ? input : (typeof input === 'string' ? new Date(input) : new Date());
    if (Number.isNaN(d.getTime())) d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function diffDaysYMD(prevYMD, nextYMD) {
    if (!prevYMD || !nextYMD) return null;
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(prevYMD);
    var n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nextYMD);
    if (!p || !n) return null;
    var t1 = Date.UTC(Number(p[1]), Number(p[2]) - 1, Number(p[3]));
    var t2 = Date.UTC(Number(n[1]), Number(n[2]) - 1, Number(n[3]));
    return Math.round((t2 - t1) / 86400000);
  }

  function ensureGameEntry(profile, gameId) {
    if (!isPlainObject(profile.games[gameId])) {
      profile.games[gameId] = {
        plays: 0,
        bestScore: null,
        lastPlayed: null
      };
    }
    return profile.games[gameId];
  }

  function migrateSingleKey(profile, spec, rawValue) {
    var parsed = parseMaybeJson(rawValue);
    if (parsed === null || parsed === undefined || parsed === '') {
      return false;
    }

    var entry = ensureGameEntry(profile, spec.gameId);
    entry.legacyKey = spec.key;

    if (spec.kind === 'number') {
      var num = extractNumericScore(parsed);
      if (num === null || num < 0) return false;
      if (entry.bestScore === null || num > entry.bestScore) {
        entry.bestScore = num;
      }
      entry.plays = Math.max(entry.plays || 0, num > 0 ? 1 : 0);
      if (num > 0) {
        var scale = spec.xpScale || 1;
        var cap = spec.xpCap || 200;
        profile.xp += Math.min(cap, Math.max(10, Math.round(num / scale)));
      }
      return true;
    }

    if (spec.kind === 'lowNumber') {
      var low = extractNumericScore(parsed);
      if (low === null || low <= 0) return false;
      if (spec.sentinel && low >= spec.sentinel) {
        if (entry.bestScore === null) entry.bestScore = low;
        return true;
      }
      if (entry.bestScore === null || low < entry.bestScore) {
        entry.bestScore = low;
      }
      entry.plays = Math.max(entry.plays || 0, 1);
      profile.xp += spec.xpFlat || 50;
      return true;
    }

    if (spec.kind === 'time') {
      var secs = parseTimeSeconds(parsed);
      if (secs === null || secs <= 0) return false;
      if (entry.bestScore === null || secs < entry.bestScore) {
        entry.bestScore = Number(secs.toFixed(2));
      }
      if (typeof parsed === 'string') {
        entry.bestTime = parsed.trim();
      }
      entry.plays = Math.max(entry.plays || 0, 1);
      profile.xp += spec.xpFlat || 50;
      return true;
    }

    if (spec.kind === 'tycoonJson') {
      if (!isPlainObject(parsed)) return false;
      var tyLevel = Number.isFinite(Number(parsed.level)) ? Number(parsed.level) : 1;
      var tyFunds = Number.isFinite(Number(parsed.funds)) ? Number(parsed.funds) : 0;
      var tyPatients = Number.isFinite(Number(parsed.patientsServed)) ? Number(parsed.patientsServed) : 0;
      var tyRep = Number.isFinite(Number(parsed.reputation)) ? Number(parsed.reputation) : null;
      var score = Math.max(0, Math.round(tyPatients > 0 ? tyPatients : (tyLevel * 100 + Math.floor(tyFunds / 1000))));
      if (entry.bestScore === null || score > entry.bestScore) {
        entry.bestScore = score;
      }
      entry.plays = Math.max(entry.plays || 0, 1);
      entry.legacyMeta = {
        hospitalName: typeof parsed.hospitalName === 'string' ? parsed.hospitalName : null,
        level: tyLevel,
        funds: tyFunds,
        patientsServed: tyPatients,
        reputation: tyRep
      };
      profile.xp += Math.min(400, Math.max(20, tyPatients * 10 + tyLevel * 20));
      return true;
    }

    if (spec.kind === 'pokerRanking') {
      var players = [];
      if (Array.isArray(parsed)) {
        players = parsed.filter(isPlainObject);
      } else if (isPlainObject(parsed)) {
        if (Number.isFinite(Number(parsed.elo))) {
          players = [parsed];
        } else {
          var mapKeys = Object.keys(parsed);
          for (var k = 0; k < mapKeys.length; k += 1) {
            if (isPlainObject(parsed[mapKeys[k]])) {
              players.push(parsed[mapKeys[k]]);
            }
          }
        }
      }
      if (players.length === 0) return false;

      var bestElo = null;
      var bestPlayerName = null;
      var totalMatches = 0;
      var totalWins = 0;
      var totalHands = 0;

      for (var i = 0; i < players.length; i += 1) {
        var pl = players[i];
        var plElo = Number(pl.elo);
        if (Number.isFinite(plElo) && plElo > 0) {
          if (bestElo === null || plElo > bestElo) {
            bestElo = Math.round(plElo);
            if (typeof pl.name === 'string' && pl.name.trim()) {
              bestPlayerName = pl.name.trim();
            }
          }
        }
        var m = Number(pl.matches);
        var w = Number(pl.wins);
        var h = Number(pl.handsPlayed);
        if (Number.isFinite(m) && m > 0) totalMatches += Math.round(m);
        if (Number.isFinite(w) && w > 0) totalWins += Math.round(w);
        if (Number.isFinite(h) && h > 0) totalHands += Math.round(h);
      }

      if (bestElo !== null) {
        if (entry.bestScore === null || bestElo > entry.bestScore) {
          entry.bestScore = bestElo;
        }
        entry.elo = bestElo;
        if (bestElo > profile.elo) {
          profile.elo = bestElo;
        }
      }
      if (bestPlayerName) {
        entry.legacyPlayerName = bestPlayerName;
      }
      entry.plays = Math.max(entry.plays || 0, totalMatches || 1);
      entry.wins = totalWins;
      entry.handsPlayed = totalHands;
      entry.playerCount = players.length;
      profile.xp += Math.min(500, Math.max(20, totalMatches * 25 + totalWins * 15));
      return true;
    }

    return false;
  }

  function runLegacyMigration(profile, storage) {
    if (!storage) return false;
    var migratedMap = {};
    for (var i = 0; i < profile.migratedLegacyKeys.length; i += 1) {
      migratedMap[profile.migratedLegacyKeys[i]] = true;
    }

    var changed = false;
    for (var s = 0; s < LEGACY_SPECS.length; s += 1) {
      var spec = LEGACY_SPECS[s];
      if (migratedMap[spec.key]) continue;

      var raw = null;
      try {
        // Read-only access: NEVER delete or overwrite legacy keys.
        raw = storage.getItem(spec.key);
      } catch (_err) {
        continue;
      }
      if (raw === null || raw === undefined) continue;

      try {
        migrateSingleKey(profile, spec, raw);
      } catch (_err2) {
        // Ignore malformed legacy values while still marking key checked.
      }
      profile.migratedLegacyKeys.push(spec.key);
      migratedMap[spec.key] = true;
      changed = true;
    }

    if (changed) {
      profile.migratedLegacyKeys = uniqueStrings(profile.migratedLegacyKeys);
      profile.level = Math.max(profile.level || 1, levelFromXp(profile.xp));
    }
    return changed;
  }

  function emitProfileUpdated(profile) {
    try {
      if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('radplay:profile-updated', { detail: cloneProfile(profile) }));
      }
    } catch (_err) {
      // Ignore event dispatch failures in non-DOM environments.
    }
  }

  function saveProfile(profile) {
    var normalized = normalizeProfile(profile);
    memoryProfile = cloneProfile(normalized);

    var storage = getSafeStorage();
    if (storage) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      } catch (_err) {
        // Keep in-memory copy when storage is unavailable/full.
      }
    }

    emitProfileUpdated(normalized);
    return cloneProfile(normalized);
  }

  function loadProfile() {
    var storage = getSafeStorage();
    var hasStored = false;
    var storageReadable = false;
    var loaded = null;

    if (storage) {
      try {
        var raw = storage.getItem(STORAGE_KEY);
        storageReadable = true;
        if (typeof raw === 'string' && raw.trim()) {
          loaded = normalizeProfile(JSON.parse(raw));
          hasStored = true;
        }
      } catch (_err) {
        loaded = null;
      }
    }

    if (!loaded) {
      loaded = (!storageReadable && memoryProfile)
        ? normalizeProfile(memoryProfile)
        : createDefaultProfile();
    }

    var migrated = runLegacyMigration(loaded, storage);
    memoryProfile = cloneProfile(loaded);

    if (migrated && storage) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(loaded));
      } catch (_err2) {
        // Keep migrated profile in memory if write fails.
      }
    } else if (!hasStored && storage) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(loaded));
      } catch (_err3) {
        // Ignore read-only storage.
      }
    }

    return cloneProfile(loaded);
  }

  function recordSession(gameId, stats) {
    var profile = loadProfile();
    var id = typeof gameId === 'string' && gameId.trim() ? gameId.trim() : 'unknown';
    var data = isPlainObject(stats) ? stats : {};
    var now = data.date ? new Date(data.date) : new Date();
    if (Number.isNaN(now.getTime())) now = new Date();
    var isoNow = now.toISOString();
    var todayYMD = formatDateYMD(data.date || now);

    var entry = ensureGameEntry(profile, id);
    entry.plays = (Number.isFinite(entry.plays) ? entry.plays : 0) + 1;
    entry.lastPlayed = isoNow;

    if (Number.isFinite(data.score)) {
      entry.lastScore = data.score;
      if (data.lowerIsBetter) {
        if (entry.bestScore === null || data.score < entry.bestScore) {
          entry.bestScore = data.score;
        }
      } else {
        if (entry.bestScore === null || data.score > entry.bestScore) {
          entry.bestScore = data.score;
        }
      }
    }

    if (Number.isFinite(data.total)) {
      entry.lastTotal = data.total;
    }

    var normalizedAcc = null;
    if (Number.isFinite(data.accuracy)) {
      normalizedAcc = data.accuracy > 1 && data.accuracy <= 100 ? data.accuracy / 100 : data.accuracy;
      normalizedAcc = Math.max(0, Math.min(1, normalizedAcc));
      entry.lastAccuracy = Number(normalizedAcc.toFixed(4));
    }

    var xpGain = 0;
    if (Number.isFinite(data.xpEarned)) {
      xpGain = Math.max(0, Math.round(data.xpEarned));
    } else {
      xpGain = 20;
      if (normalizedAcc !== null) {
        xpGain += Math.round(normalizedAcc * 30);
      }
      if (Number.isFinite(data.score) && data.score > 0) {
        xpGain += Math.min(100, Math.round(data.score));
      }
      xpGain = Math.min(250, xpGain);
    }

    profile.xp = Math.max(0, (Number.isFinite(profile.xp) ? profile.xp : 0) + xpGain);
    profile.level = levelFromXp(profile.xp);

    if (!profile.lastPlayedDate) {
      profile.streakDays = 1;
      profile.lastPlayedDate = todayYMD;
    } else {
      var delta = diffDaysYMD(profile.lastPlayedDate, todayYMD);
      if (delta === 0) {
        profile.streakDays = Math.max(1, profile.streakDays || 1);
      } else if (delta === 1) {
        profile.streakDays = Math.max(1, profile.streakDays || 0) + 1;
        profile.lastPlayedDate = todayYMD;
      } else if (delta !== null && delta > 1) {
        profile.streakDays = 1;
        profile.lastPlayedDate = todayYMD;
      }
    }

    return saveProfile(profile);
  }

  function updateElo(currentElo, opponentElo, score01, k) {
    var cur = Number.isFinite(currentElo) ? currentElo : DEFAULT_ELO;
    var opp = Number.isFinite(opponentElo) ? opponentElo : DEFAULT_ELO;
    var s = Number.isFinite(score01) ? Math.max(0, Math.min(1, score01)) : 0.5;
    var kVal = Number.isFinite(k) && k > 0 ? k : 24;
    var expected = 1 / (1 + Math.pow(10, (opp - cur) / 400));
    return Math.round(cur + kVal * (s - expected));
  }

  function recordEloMatch(gameId, opponentElo, score01, k) {
    var profile = loadProfile();
    var before = profile.elo;
    var after = updateElo(before, opponentElo, score01, k);
    var delta = after - before;
    profile.elo = after;
    profile.eloHistory.push({
      date: new Date().toISOString(),
      gameId: typeof gameId === 'string' && gameId.trim() ? gameId.trim() : 'unknown',
      before: before,
      after: after,
      delta: delta,
      opponentElo: Number.isFinite(opponentElo) ? Math.round(opponentElo) : DEFAULT_ELO,
      score: Number.isFinite(score01) ? Math.max(0, Math.min(1, score01)) : 0.5
    });
    if (profile.eloHistory.length > MAX_ELO_HISTORY) {
      profile.eloHistory = profile.eloHistory.slice(-MAX_ELO_HISTORY);
    }
    var saved = saveProfile(profile);
    return {
      before: before,
      elo: after,
      delta: delta,
      profile: saved
    };
  }

  function exportJSON() {
    return JSON.stringify(loadProfile(), null, 2);
  }

  function validateProfileSchema(obj) {
    if (!isPlainObject(obj)) return 'El JSON debe representar un objeto de perfil válido.';
    if (obj.version !== SCHEMA_VERSION) return 'Versión de esquema incompatible (se esperaba version: 1).';
    if (typeof obj.playerName !== 'string' || !obj.playerName.trim()) {
      return 'playerName debe ser una cadena no vacía.';
    }
    if (!Number.isFinite(obj.xp) || obj.xp < 0) return 'xp debe ser un número mayor o igual a 0.';
    if (!Number.isFinite(obj.level) || obj.level < 1) return 'level debe ser un número mayor o igual a 1.';
    if (!Number.isFinite(obj.elo) || obj.elo < 0) return 'elo debe ser un número mayor o igual a 0.';
    if (!Number.isFinite(obj.streakDays) || obj.streakDays < 0) {
      return 'streakDays debe ser un número mayor o igual a 0.';
    }
    if (obj.lastPlayedDate !== null && obj.lastPlayedDate !== undefined && typeof obj.lastPlayedDate !== 'string') {
      return 'lastPlayedDate debe ser string o null.';
    }
    if (typeof obj.soundEnabled !== 'boolean') return 'soundEnabled debe ser booleano.';
    if (!isPlainObject(obj.games)) return 'games debe ser un objeto.';
    if (!Array.isArray(obj.eloHistory)) return 'eloHistory debe ser un arreglo.';
    if (!Array.isArray(obj.migratedLegacyKeys)) return 'migratedLegacyKeys debe ser un arreglo.';
    return null;
  }

  function importJSON(str) {
    if (typeof str !== 'string' || !str.trim()) {
      return { ok: false, profile: null, error: 'Entrada vacía o no es texto JSON.' };
    }
    var parsed;
    try {
      parsed = JSON.parse(str);
    } catch (err) {
      return { ok: false, profile: null, error: 'JSON inválido: ' + (err && err.message ? err.message : String(err)) };
    }
    var validationError = validateProfileSchema(parsed);
    if (validationError) {
      return { ok: false, profile: null, error: validationError };
    }
    var saved = saveProfile(parsed);
    return { ok: true, profile: saved };
  }

  function utf8ToBase64(text) {
    var bytes;
    if (typeof TextEncoder === 'function') {
      bytes = new TextEncoder().encode(text);
    } else {
      bytes = [];
      for (var i = 0; i < text.length; i += 1) {
        bytes.push(text.charCodeAt(i) & 0xff);
      }
    }
    if (typeof root.btoa === 'function') {
      var bin = '';
      for (var j = 0; j < bytes.length; j += 1) {
        bin += String.fromCharCode(bytes[j]);
      }
      return root.btoa(bin);
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(bytes).toString('base64');
    }
    throw new Error('Base64 encoder unavailable');
  }

  function base64ToUtf8(b64) {
    var bytes;
    if (typeof root.atob === 'function') {
      var bin = root.atob(b64);
      bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i += 1) {
        bytes[i] = bin.charCodeAt(i);
      }
    } else if (typeof Buffer !== 'undefined') {
      var buf = Buffer.from(b64, 'base64');
      bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    } else {
      throw new Error('Base64 decoder unavailable');
    }
    if (typeof TextDecoder === 'function') {
      return new TextDecoder().decode(bytes);
    }
    var out = '';
    for (var j = 0; j < bytes.length; j += 1) {
      out += String.fromCharCode(bytes[j]);
    }
    return out;
  }

  function encodeChallenge(payload) {
    if (payload === undefined) {
      throw new Error('Challenge payload cannot be undefined');
    }
    var json = JSON.stringify(payload);
    return utf8ToBase64(json)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  function decodeChallenge(hash) {
    if (typeof hash !== 'string') return null;
    var token = hash.trim();
    if (!token) return null;

    var hashIdx = token.indexOf('#');
    if (hashIdx !== -1) {
      token = token.slice(hashIdx + 1);
    }
    if (token.indexOf('reto=') !== -1) {
      var match = /(?:^|&)reto=([^&]+)/.exec(token);
      if (!match) return null;
      token = match[1];
    }

    try {
      token = decodeURIComponent(token);
    } catch (_err) {
      return null;
    }

    if (!token || !/^[A-Za-z0-9\-_]+={0,2}$/.test(token)) {
      return null;
    }

    var b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) {
      b64 += '=';
    }

    try {
      var decoded = JSON.parse(base64ToUtf8(b64));
      return isPlainObject(decoded) ? decoded : null;
    } catch (_err2) {
      return null;
    }
  }

  function getSummary() {
    var p = loadProfile();
    var gameIds = Object.keys(p.games);
    var totalSessions = 0;
    for (var i = 0; i < gameIds.length; i += 1) {
      var g = p.games[gameIds[i]];
      if (isPlainObject(g) && Number.isFinite(g.plays) && g.plays > 0) {
        totalSessions += g.plays;
      }
    }
    var nextLevelFloor = p.level * XP_PER_LEVEL;
    return {
      playerName: p.playerName,
      xp: p.xp,
      level: p.level,
      elo: p.elo,
      streakDays: p.streakDays,
      lastPlayedDate: p.lastPlayedDate,
      soundEnabled: p.soundEnabled,
      gamesPlayed: gameIds.length,
      totalSessions: totalSessions,
      migratedCount: p.migratedLegacyKeys.length,
      xpToNextLevel: Math.max(0, nextLevelFloor - p.xp)
    };
  }

  radPlay.progress = {
    STORAGE_KEY: STORAGE_KEY,
    LEGACY_KEYS: LEGACY_KEYS.slice(),
    loadProfile: loadProfile,
    saveProfile: saveProfile,
    recordSession: recordSession,
    updateElo: updateElo,
    recordEloMatch: recordEloMatch,
    exportJSON: exportJSON,
    importJSON: importJSON,
    encodeChallenge: encodeChallenge,
    decodeChallenge: decodeChallenge,
    getSummary: getSummary
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
