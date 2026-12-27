(function (root) {
  'use strict';

  var radPlay = root.RadPlay || {};
  root.RadPlay = radPlay;

  var MUTE_FALLBACK_KEY = 'radplay_muted_v1';
  var memoryMuted = false;
  var audioCtx = null;

  var ZZFX_PRESETS = {
    click:   [0.5, 0.05, 520, 0.005, 0.02, 0.04, 0, 1.0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6],
    correct: [0.65, 0.02, 587, 0.01, 0.08, 0.14, 0, 1.1, 0, 0, 294, 0.06, 0, 0, 0, 0, 0, 0.7],
    wrong:   [0.6, 0.05, 190, 0.01, 0.1, 0.18, 2, 1.3, -4, 0, 0, 0, 0, 0.2, 0, 0, 0, 0.6],
    win:     [0.75, 0.02, 523, 0.01, 0.18, 0.32, 0, 1.2, 0, 0, 261, 0.09, 0.09, 0, 0, 0, 0, 0.75],
    lose:    [0.7, 0.03, 280, 0.01, 0.16, 0.36, 2, 1.2, -5, 0, -90, 0.1, 0, 0, 0, 0, 0, 0.6],
    bet:     [0.55, 0.04, 780, 0.005, 0.04, 0.09, 1, 1.0, 6, 0, 160, 0.03, 0, 0, 0, 0, 0, 0.65],
    alarm:   [0.7, 0.02, 880, 0.01, 0.12, 0.1, 2, 1.5, 0, 0, -220, 0.07, 0.16, 0, 0, 0, 0, 0.7],
    tick:    [0.35, 0.02, 1100, 0.002, 0.012, 0.025, 0, 1.0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.5]
  };

  var OSC_PRESETS = {
    click:   [{ f: 520, d: 0.045, type: 'triangle', gain: 0.08 }],
    correct: [{ f: 587, d: 0.09, type: 'sine', gain: 0.12 }, { f: 880, d: 0.15, type: 'sine', gain: 0.12, delay: 0.07 }],
    wrong:   [{ f: 220, d: 0.14, type: 'sawtooth', gain: 0.08 }, { f: 165, d: 0.18, type: 'sawtooth', gain: 0.08, delay: 0.09 }],
    win:     [
      { f: 523.25, d: 0.11, type: 'triangle', gain: 0.12 },
      { f: 659.25, d: 0.11, type: 'triangle', gain: 0.12, delay: 0.09 },
      { f: 783.99, d: 0.14, type: 'triangle', gain: 0.12, delay: 0.18 },
      { f: 1046.5, d: 0.28, type: 'triangle', gain: 0.13, delay: 0.27 }
    ],
    lose:    [
      { f: 330, d: 0.14, type: 'sawtooth', gain: 0.08 },
      { f: 262, d: 0.16, type: 'sawtooth', gain: 0.08, delay: 0.12 },
      { f: 196, d: 0.28, type: 'sawtooth', gain: 0.07, delay: 0.24 }
    ],
    bet:     [{ f: 740, d: 0.055, type: 'triangle', gain: 0.1 }, { f: 988, d: 0.08, type: 'triangle', gain: 0.09, delay: 0.04 }],
    alarm:   [
      { f: 880, d: 0.11, type: 'square', gain: 0.07 },
      { f: 660, d: 0.11, type: 'square', gain: 0.07, delay: 0.13 },
      { f: 880, d: 0.12, type: 'square', gain: 0.07, delay: 0.26 }
    ],
    tick:    [{ f: 1120, d: 0.028, type: 'sine', gain: 0.05 }]
  };

  function getSafeStorage() {
    try {
      return root.localStorage || null;
    } catch (_err) {
      return null;
    }
  }

  function getProgress() {
    return radPlay.progress && typeof radPlay.progress.loadProfile === 'function'
      ? radPlay.progress
      : null;
  }

  function isMuted() {
    var progress = getProgress();
    if (progress) {
      try {
        var profile = progress.loadProfile();
        if (profile && typeof profile.soundEnabled === 'boolean') {
          return !profile.soundEnabled;
        }
      } catch (_err) {
        // Fall through to localStorage/in-memory flag.
      }
    }
    var storage = getSafeStorage();
    if (storage) {
      try {
        var raw = storage.getItem(MUTE_FALLBACK_KEY);
        if (raw === '1' || raw === 'true') return true;
        if (raw === '0' || raw === 'false') return false;
      } catch (_err2) {
        // Ignore storage errors.
      }
    }
    return memoryMuted;
  }

  function setMuted(muted) {
    var nextMuted = Boolean(muted);
    memoryMuted = nextMuted;

    var progress = getProgress();
    if (progress && typeof progress.saveProfile === 'function') {
      try {
        var profile = progress.loadProfile();
        profile.soundEnabled = !nextMuted;
        progress.saveProfile(profile);
      } catch (_err) {
        // Continue to fallback persistence.
      }
    }

    var storage = getSafeStorage();
    if (storage) {
      try {
        storage.setItem(MUTE_FALLBACK_KEY, nextMuted ? '1' : '0');
      } catch (_err2) {
        // Ignore quota/security errors.
      }
    }

    return nextMuted;
  }

  function toggleMute() {
    return setMuted(!isMuted());
  }

  function getAudioContext() {
    if (audioCtx) return audioCtx;
    var Ctor = root.AudioContext || root.webkitAudioContext;
    if (typeof Ctor !== 'function') return null;
    try {
      audioCtx = new Ctor();
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  function playWithWebAudio(notes) {
    var ctx = getAudioContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        var res = ctx.resume();
        if (res && typeof res.catch === 'function') res.catch(function () {});
      }
      var now = ctx.currentTime || 0;
      for (var i = 0; i < notes.length; i += 1) {
        var note = notes[i];
        var start = now + (note.delay || 0);
        var duration = note.d || 0.08;
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = note.type || 'sine';
        osc.frequency.setValueAtTime(note.f || 440, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(note.gain || 0.08, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      }
      return true;
    } catch (_err) {
      return false;
    }
  }

  function play(preset) {
    if (isMuted()) return false;
    var key = typeof preset === 'string' && Object.prototype.hasOwnProperty.call(OSC_PRESETS, preset)
      ? preset
      : 'click';

    if (typeof root.zzfx === 'function' && ZZFX_PRESETS[key]) {
      try {
        root.zzfx.apply(null, ZZFX_PRESETS[key]);
        return true;
      } catch (_err) {
        // Fall through to WebAudio fallback.
      }
    }

    return playWithWebAudio(OSC_PRESETS[key]);
  }

  radPlay.audio = {
    PRESETS: Object.keys(OSC_PRESETS),
    play: play,
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMute: toggleMute
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
