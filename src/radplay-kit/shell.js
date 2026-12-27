(function (root) {
  'use strict';

  var radPlay = root.RadPlay || {};
  root.RadPlay = radPlay;

  var mountedOptions = null;

  var DEFAULT_FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23082f49'/%3E%3Ccircle cx='32' cy='32' r='22' fill='none' stroke='%2338bdf8' stroke-width='4'/%3E%3Ccircle cx='32' cy='32' r='5' fill='%23fbbf24'/%3E%3Cpath d='M32 23 L22 9 A22 22 0 0 1 42 9 Z M39.8 36.5 L51 44 A22 22 0 0 1 41 53 Z M24.2 36.5 L13 44 A22 22 0 0 1 23 53 Z' fill='%23fbbf24'/%3E%3C/svg%3E";

  function hasDom() {
    return typeof root.document !== 'undefined' && root.document !== null;
  }

  function ensureFavicon() {
    if (!hasDom() || !root.document.head) return null;
    try {
      var existingIcon = root.document.querySelector('link[rel*="icon"]');
      if (existingIcon) return existingIcon;
      var link = root.document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/svg+xml';
      link.href = DEFAULT_FAVICON;
      root.document.head.appendChild(link);
      return link;
    } catch (_err) {
      return null;
    }
  }

  function el(tag, className, text) {
    var node = root.document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function getSummarySafe() {
    if (radPlay.progress && typeof radPlay.progress.getSummary === 'function') {
      try {
        return radPlay.progress.getSummary();
      } catch (_err) {
        // Fallback below.
      }
    }
    return {
      playerName: 'Residente',
      xp: 0,
      level: 1,
      elo: 1200,
      streakDays: 0,
      soundEnabled: true
    };
  }

  function isMutedSafe() {
    if (radPlay.audio && typeof radPlay.audio.isMuted === 'function') {
      try {
        return Boolean(radPlay.audio.isMuted());
      } catch (_err) {
        return false;
      }
    }
    return !getSummarySafe().soundEnabled;
  }

  function playClick() {
    if (radPlay.audio && typeof radPlay.audio.play === 'function') {
      try {
        radPlay.audio.play('click');
      } catch (_err) {
        // Ignore audio errors.
      }
    }
  }

  function updateMuteButton(btn) {
    if (!btn) return;
    var muted = isMutedSafe();
    btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    btn.setAttribute('aria-label', muted ? 'Activar sonido' : 'Silenciar sonido');
    btn.title = muted ? 'Sonido silenciado (clic para activar)' : 'Sonido activo (clic para silenciar)';
    btn.textContent = muted ? '🔇' : '🔊';
  }

  function refresh() {
    if (!hasDom()) return;
    var bar = root.document.querySelector('[data-rp-topbar="true"]');
    if (!bar) return;

    var summary = getSummarySafe();
    var xpBadge = bar.querySelector('[data-rp-xp-badge]');
    if (xpBadge) {
      xpBadge.textContent = 'NV ' + summary.level + ' · ' + summary.xp + ' XP';
    }
    var eloBadge = bar.querySelector('[data-rp-elo-badge]');
    if (eloBadge) {
      eloBadge.textContent = 'ELO ' + summary.elo;
    }
    var muteBtn = bar.querySelector('[data-rp-mute-btn]');
    updateMuteButton(muteBtn);
  }

  function mount(options) {
    if (!hasDom() || !root.document.body) return null;
    ensureFavicon();
    var opts = options && typeof options === 'object' ? options : {};
    mountedOptions = opts;

    var existing = root.document.querySelector('[data-rp-topbar="true"]');
    if (existing) {
      var titleEl = existing.querySelector('[data-rp-title]');
      if (titleEl && opts.title) titleEl.textContent = String(opts.title);

      var pillEl = existing.querySelector('[data-rp-modality]');
      if (opts.modality) {
        if (pillEl) {
          pillEl.textContent = String(opts.modality);
          pillEl.style.display = '';
        }
      } else if (pillEl) {
        pillEl.style.display = 'none';
      }

      var eloEl = existing.querySelector('[data-rp-elo-badge]');
      if (eloEl) {
        eloEl.style.display = opts.showElo ? '' : 'none';
      }

      refresh();
      return existing;
    }

    var bar = el('header', 'rp-topbar');
    bar.setAttribute('data-rp-topbar', 'true');
    bar.setAttribute('role', 'banner');
    if (opts.gameId) bar.setAttribute('data-rp-game-id', String(opts.gameId));

    var left = el('div', 'rp-topbar-left');
    var hubLink = el('a', 'rp-hub-link', '← Rad-Play');
    hubLink.href = typeof opts.hubHref === 'string' && opts.hubHref ? opts.hubHref : './index.html';
    hubLink.setAttribute('aria-label', 'Volver al Hub Rad-Play');
    left.appendChild(hubLink);

    var title = el('span', 'rp-title', opts.title || root.document.title || 'Rad-Play');
    title.setAttribute('data-rp-title', '');
    left.appendChild(title);

    var modality = el('span', 'rp-pill', opts.modality || '');
    modality.setAttribute('data-rp-modality', '');
    if (!opts.modality) modality.style.display = 'none';
    left.appendChild(modality);

    var right = el('div', 'rp-topbar-right');
    var summary = getSummarySafe();

    var xpBadge = el('span', 'rp-badge rp-badge-xp', 'NV ' + summary.level + ' · ' + summary.xp + ' XP');
    xpBadge.setAttribute('data-rp-xp-badge', '');
    xpBadge.title = 'Progreso acumulado Rad-Play';
    right.appendChild(xpBadge);

    var eloBadge = el('span', 'rp-badge rp-badge-elo', 'ELO ' + summary.elo);
    eloBadge.setAttribute('data-rp-elo-badge', '');
    eloBadge.title = 'Rating competitivo ELO';
    if (!opts.showElo) eloBadge.style.display = 'none';
    right.appendChild(eloBadge);

    var muteBtn = el('button', 'rp-icon-btn');
    muteBtn.type = 'button';
    muteBtn.setAttribute('data-rp-mute-btn', '');
    updateMuteButton(muteBtn);
    muteBtn.addEventListener('click', function () {
      if (radPlay.audio && typeof radPlay.audio.toggleMute === 'function') {
        var nowMuted = radPlay.audio.toggleMute();
        updateMuteButton(muteBtn);
        if (!nowMuted) playClick();
      } else if (radPlay.progress && typeof radPlay.progress.loadProfile === 'function') {
        var p = radPlay.progress.loadProfile();
        p.soundEnabled = !p.soundEnabled;
        radPlay.progress.saveProfile(p);
        updateMuteButton(muteBtn);
      }
    });
    right.appendChild(muteBtn);

    bar.appendChild(left);
    bar.appendChild(right);
    root.document.body.insertBefore(bar, root.document.body.firstChild);

    if (typeof root.addEventListener === 'function' && !mount._listenerBound) {
      root.addEventListener('radplay:profile-updated', refresh);
      root.addEventListener('storage', function (ev) {
        if (!ev || !ev.key || ev.key === 'radplay_profile_v1') refresh();
      });
      mount._listenerBound = true;
    }

    return bar;
  }

  function formatAccuracy(accuracy, score, total) {
    if (Number.isFinite(accuracy)) {
      var pct = accuracy > 0 && accuracy <= 1 ? accuracy * 100 : accuracy;
      return Math.max(0, Math.min(100, Math.round(pct)));
    }
    if (Number.isFinite(score) && Number.isFinite(total) && total > 0) {
      return Math.max(0, Math.min(100, Math.round((score / total) * 100)));
    }
    return null;
  }

  function buildChallengeUrl(payload) {
    if (!payload || !radPlay.progress || typeof radPlay.progress.encodeChallenge !== 'function') {
      return null;
    }
    try {
      var token = radPlay.progress.encodeChallenge(payload);
      var loc = root.location;
      var base = loc && loc.href ? loc.href.split('#')[0] : './index.html';
      return base + '#reto=' + token;
    } catch (_err) {
      return null;
    }
  }

  function copyText(text, inputEl, btnEl) {
    function markCopied() {
      if (!btnEl) return;
      var original = btnEl.getAttribute('data-orig-label') || 'Copiar reto';
      btnEl.textContent = '¡Copiado!';
      btnEl.classList.add('rp-btn-ok');
      setTimeout(function () {
        btnEl.textContent = original;
        btnEl.classList.remove('rp-btn-ok');
      }, 1800);
    }

    if (root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
      root.navigator.clipboard.writeText(text).then(markCopied).catch(function () {
        fallbackCopy();
      });
      return;
    }
    fallbackCopy();

    function fallbackCopy() {
      try {
        if (inputEl && typeof inputEl.select === 'function') {
          inputEl.focus();
          inputEl.select();
        }
        if (hasDom() && typeof root.document.execCommand === 'function') {
          root.document.execCommand('copy');
        }
        markCopied();
      } catch (_err) {
        // Leave input selected for manual copy.
      }
    }
  }

  function showReviewModal(options) {
    if (!hasDom() || !root.document.body) return null;
    var opts = options && typeof options === 'object' ? options : {};

    var prev = root.document.querySelector('[data-rp-review-modal="true"]');
    if (prev && prev.parentNode) prev.parentNode.removeChild(prev);

    var backdrop = el('div', 'rp-modal-backdrop');
    backdrop.setAttribute('data-rp-review-modal', 'true');

    var dialog = el('div', 'rp-modal');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    var titleId = 'rp-modal-title-' + Date.now();
    dialog.setAttribute('aria-labelledby', titleId);

    var closed = false;
    function onKeyDown(ev) {
      if (ev.key === 'Escape') {
        close();
      }
    }
    function close() {
      if (closed) return;
      closed = true;
      if (typeof root.removeEventListener === 'function') {
        root.removeEventListener('keydown', onKeyDown);
      }
      if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    }

    // Header
    var header = el('div', 'rp-modal-header');
    var headerText = el('div');
    var titleEl = el('h2', 'rp-modal-title', opts.title || 'Revisión de la sesión');
    titleEl.id = titleId;
    headerText.appendChild(titleEl);
    if (mountedOptions && mountedOptions.modality) {
      headerText.appendChild(el('p', 'rp-modal-subtitle', mountedOptions.modality));
    }
    var closeBtn = el('button', 'rp-icon-btn', '✕');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Cerrar modal');
    closeBtn.addEventListener('click', close);
    header.appendChild(headerText);
    header.appendChild(closeBtn);
    dialog.appendChild(header);

    // KPI grid
    var grid = el('div', 'rp-stats-grid');
    if (Number.isFinite(opts.score)) {
      var scoreCard = el('div', 'rp-stat-card');
      scoreCard.appendChild(el('span', 'rp-stat-label', 'Puntaje'));
      var scoreText = Number.isFinite(opts.total) && opts.total > 0
        ? opts.score + ' / ' + opts.total
        : String(opts.score);
      scoreCard.appendChild(el('span', 'rp-stat-value', scoreText));
      grid.appendChild(scoreCard);
    }

    var pct = formatAccuracy(opts.accuracy, opts.score, opts.total);
    if (pct !== null) {
      var accCard = el('div', 'rp-stat-card');
      accCard.appendChild(el('span', 'rp-stat-label', 'Precisión'));
      var accVal = el('span', 'rp-stat-value', pct + '%');
      accVal.classList.add(pct >= 80 ? 'is-ok' : (pct >= 50 ? 'is-warn' : 'is-err'));
      accCard.appendChild(accVal);
      grid.appendChild(accCard);
    }

    var summary = getSummarySafe();
    var eloCard = el('div', 'rp-stat-card');
    eloCard.appendChild(el('span', 'rp-stat-label', 'Perfil'));
    eloCard.appendChild(el('span', 'rp-stat-value', 'NV ' + summary.level));
    grid.appendChild(eloCard);

    dialog.appendChild(grid);

    // Missed items review
    var missed = Array.isArray(opts.missedItems) ? opts.missedItems : [];
    var missedSection = el('section');
    missedSection.appendChild(el('h3', 'rp-section-title', 'Revisión de errores (' + missed.length + ')'));

    if (missed.length === 0) {
      missedSection.appendChild(el('div', 'rp-empty-ok', 'Ronda limpia: no hay errores registrados.'));
    } else {
      var list = el('ul', 'rp-missed-list');
      for (var i = 0; i < missed.length; i += 1) {
        var item = missed[i];
        var li = el('li', 'rp-missed-item');
        if (typeof item === 'string') {
          li.textContent = item;
        } else if (item && typeof item === 'object') {
          var label = item.title || item.label || item.caseTitle || ('Caso #' + (i + 1));
          li.appendChild(el('strong', '', label));

          var chosen = item.yourAnswer || item.chosen;
          var correct = item.correctAnswer || item.correct;
          if (chosen || correct) {
            var meta = el('div', 'rp-missed-meta');
            if (chosen) {
              meta.appendChild(documentText('Tu respuesta: '));
              meta.appendChild(el('span', 'rp-missed-wrong', chosen));
            }
            if (chosen && correct) {
              meta.appendChild(documentText(' · '));
            }
            if (correct) {
              meta.appendChild(documentText('Correcta: '));
              meta.appendChild(el('span', 'rp-missed-correct', correct));
            }
            li.appendChild(meta);
          }

          var note = item.note || item.explanation;
          if (note) {
            li.appendChild(el('div', 'rp-missed-meta', note));
          }
        }
        list.appendChild(li);
      }
      missedSection.appendChild(list);
    }
    dialog.appendChild(missedSection);

    // Clinical pearl
    if (opts.pearl) {
      var pearlSection = el('section');
      pearlSection.appendChild(el('h3', 'rp-section-title', 'Perla radiológica'));
      pearlSection.appendChild(el('div', 'rp-pearl-box', opts.pearl));
      dialog.appendChild(pearlSection);
    }

    // Optional #reto= shareable URL
    var shareUrl = buildChallengeUrl(opts.challengePayload);
    if (shareUrl) {
      var shareSection = el('section');
      shareSection.appendChild(el('h3', 'rp-section-title', 'Reto compartible (#reto=)'));
      var shareRow = el('div', 'rp-share-row');
      var shareInput = el('input', 'rp-share-input');
      shareInput.type = 'text';
      shareInput.readOnly = true;
      shareInput.value = shareUrl;
      shareInput.setAttribute('aria-label', 'Enlace del reto');
      var copyBtn = el('button', 'rp-btn', 'Copiar reto');
      copyBtn.type = 'button';
      copyBtn.setAttribute('data-orig-label', 'Copiar reto');
      copyBtn.addEventListener('click', function () {
        playClick();
        copyText(shareUrl, shareInput, copyBtn);
      });
      shareRow.appendChild(shareInput);
      shareRow.appendChild(copyBtn);
      shareSection.appendChild(shareRow);
      dialog.appendChild(shareSection);
    }

    // Actions
    var actions = el('div', 'rp-modal-actions');
    var hubBtn = el('a', 'rp-btn', '← Volver al Hub');
    hubBtn.href = typeof opts.hubHref === 'string' && opts.hubHref ? opts.hubHref : './index.html';
    actions.appendChild(hubBtn);

    var replayBtn = el('button', 'rp-btn rp-btn-primary', 'Reintentar');
    replayBtn.type = 'button';
    replayBtn.addEventListener('click', function () {
      playClick();
      close();
      if (typeof opts.onReplay === 'function') {
        opts.onReplay();
      }
    });
    actions.appendChild(replayBtn);
    dialog.appendChild(actions);

    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) close();
    });

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('keydown', onKeyDown);
    }
    root.document.body.appendChild(backdrop);
    refresh();
    replayBtn.focus();

    return {
      element: backdrop,
      close: close
    };
  }

  function documentText(str) {
    return root.document.createTextNode(String(str));
  }

  radPlay.shell = {
    mount: mount,
    refresh: refresh,
    showReviewModal: showReviewModal
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
