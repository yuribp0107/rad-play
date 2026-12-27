(function (root) {
  'use strict';

  var radPlay = root.RadPlay || {};
  root.RadPlay = radPlay;

  var DEFAULT_PRESETS = {
    pulmon:     { label: 'Pulmón',     ww: 1500, wl: -600 },
    mediastino: { label: 'Mediastino', ww: 350,  wl: 50 },
    osea:       { label: 'Ósea',       ww: 1800, wl: 400 },
    cerebro:    { label: 'Cerebro',    ww: 80,   wl: 40 },
    subdural:   { label: 'Subdural',   ww: 200,  wl: 75 },
    abdomen:    { label: 'Abdomen',    ww: 400,  wl: 50 }
  };

  var HU_MIN = -1024;
  var HU_RANGE = 4096;

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function resolveContainer(container) {
    if (!container) return null;
    if (typeof container === 'string' && root.document) {
      return root.document.querySelector(container);
    }
    return container;
  }

  function el(tag, className, text) {
    var node = root.document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function buildSyntheticStack(count, width, height) {
    var total = Math.max(1, count || 8);
    var slices = [];
    for (var i = 0; i < total; i += 1) {
      slices.push({
        label: 'TC Sintética · Axial ' + (i + 1),
        modality: 'CT',
        synthetic: true,
        sliceNorm: total === 1 ? 0.5 : i / (total - 1),
        width: width,
        height: height
      });
    }
    return slices;
  }

  function generateSyntheticHUSlice(width, height, sliceNorm, kind) {
    var w = Math.max(64, Math.min(512, width || 256));
    var h = Math.max(64, Math.min(512, height || 256));
    var hu = new Int16Array(w * h);
    var cx = w * 0.5;
    var cy = h * 0.5;
    var rxBase = w * 0.36;
    var ryBase = h * 0.4;
    var t = clamp(Number.isFinite(sliceNorm) ? sliceNorm : 0.5, 0, 1);
    var isChest = kind === 'pulmon' || kind === 'mediastino';

    for (var y = 0; y < h; y += 1) {
      var dy = y - cy;
      for (var x = 0; x < w; x += 1) {
        var dx = x - cx;
        var idx = y * w + x;
        var val = -980; // Air background

        if (isChest) {
          var bodyNorm = (dx * dx) / Math.pow(rxBase * 1.08, 2) + (dy * dy) / Math.pow(ryBase * 0.86, 2);
          if (bodyNorm <= 1) {
            val = 42; // Soft tissue wall
            // Lung fields
            var lungL = Math.pow((dx + w * 0.145) / (w * 0.14), 2) + Math.pow((dy + h * 0.01) / (h * (0.2 + 0.06 * Math.sin(t * Math.PI))), 2);
            var lungR = Math.pow((dx - w * 0.145) / (w * 0.14), 2) + Math.pow((dy + h * 0.01) / (h * (0.2 + 0.06 * Math.sin(t * Math.PI))), 2);
            if (lungL <= 1 || lungR <= 1) {
              val = -760 + Math.round(Math.sin(x * 0.17 + t * 5) * 40 + Math.cos(y * 0.21) * 35);
            }
            // Heart / mediastinum
            var heart = Math.pow((dx - w * 0.03) / (w * (0.1 + 0.04 * (1 - t))), 2) + Math.pow((dy - h * 0.06) / (h * 0.12), 2);
            if (heart <= 1) {
              val = 52;
            }
            // Spine
            var spine = Math.pow(dx / (w * 0.055), 2) + Math.pow((dy - h * 0.19) / (h * 0.065), 2);
            if (spine <= 1) {
              val = 680;
            }
            // Subtle focal nodule on middle slice
            if (t >= 0.3 && t <= 0.7) {
              var nod = Math.pow((dx + w * 0.16) / (w * 0.025), 2) + Math.pow((dy + h * 0.04) / (h * 0.025), 2);
              if (nod <= 1) val = 65;
            }
            // Rib arc cortical rim
            if (bodyNorm >= 0.8 && bodyNorm <= 0.9) {
              val = 560;
            }
          }
        } else {
          // Synthetic axial head CT
          var scale = 0.72 + 0.28 * Math.sin(t * Math.PI);
          var outer = (dx * dx) / Math.pow(rxBase * 0.92 * scale, 2) + (dy * dy) / Math.pow(ryBase * 1.0 * scale, 2);
          var inner = (dx * dx) / Math.pow(rxBase * 0.82 * scale, 2) + (dy * dy) / Math.pow(ryBase * 0.9 * scale, 2);
          if (outer <= 1 && inner > 1) {
            val = 950; // Skull bone
          } else if (inner <= 1) {
            val = 34 + Math.round(Math.sin(dx * 0.08 + dy * 0.06) * 4); // Brain parenchyma
            // Ventricles near mid slices
            if (t >= 0.3 && t <= 0.72) {
              var vL = Math.pow((dx + w * 0.045) / (w * 0.032), 2) + Math.pow((dy + h * 0.01) / (h * 0.095), 2);
              var vR = Math.pow((dx - w * 0.045) / (w * 0.032), 2) + Math.pow((dy + h * 0.01) / (h * 0.095), 2);
              if (vL <= 1 || vR <= 1) val = 8; // CSF
            }
            // Falx / subtle hyperdense hematoma on upper-mid slices
            if (t >= 0.4 && t <= 0.82 && Math.abs(dx) < 2 && Math.abs(dy) < ryBase * 0.72 * scale) {
              val = 52;
            }
            if (t >= 0.35 && t <= 0.65) {
              var bleed = Math.pow((dx - w * 0.22 * scale) / (w * 0.045), 2) + Math.pow((dy + h * 0.03) / (h * 0.14), 2);
              if (bleed <= 1 && inner > 0.56) {
                val = 74; // Acute subdural hyperdensity
              }
            }
          }
        }

        hu[idx] = val;
      }
    }

    return { isHU: true, width: w, height: h, hu: hu };
  }

  function inferPresetFromLabel(text) {
    if (!text) return null;
    var s = String(text).toLowerCase();
    if (s.indexOf('pulmon') !== -1) return 'pulmon';
    if (s.indexOf('mediastin') !== -1) return 'mediastino';
    if (s.indexOf('osea') !== -1 || s.indexOf('ósea') !== -1 || s.indexOf('bone') !== -1) return 'osea';
    if (s.indexOf('subdural') !== -1) return 'subdural';
    if (s.indexOf('cerebr') !== -1 || s.indexOf('brain') !== -1) return 'cerebro';
    if (s.indexOf('abdom') !== -1) return 'abdomen';
    return null;
  }

  function normalizeSliceItem(item, index) {
    if (typeof item === 'string') {
      return {
        src: item,
        label: item.split('/').pop() || ('Corte ' + (index + 1)),
        refPreset: inferPresetFromLabel(item),
        modality: item.toLowerCase().indexOf('rx_') !== -1 ? 'RX' : 'CT'
      };
    }
    if (item && typeof item === 'object') {
      if (item.tagName === 'IMG' || item.tagName === 'CANVAS') {
        return {
          element: item,
          label: item.alt || item.title || ('Corte ' + (index + 1)),
          refPreset: null,
          modality: 'IMG'
        };
      }
      return {
        src: item.src || item.url || null,
        element: item.element || null,
        label: item.label || item.title || ('Corte ' + (index + 1)),
        modality: item.modality || 'CT',
        preset: item.preset || null,
        refPreset: item.refPreset || inferPresetFromLabel(item.preset || item.src || item.label),
        ww: Number.isFinite(item.ww) ? item.ww : null,
        wl: Number.isFinite(item.wl) ? item.wl : null,
        synthetic: Boolean(item.synthetic),
        syntheticType: item.syntheticType || null,
        sliceNorm: Number.isFinite(item.sliceNorm) ? item.sliceNorm : null,
        width: Number.isFinite(item.width) ? item.width : 256,
        height: Number.isFinite(item.height) ? item.height : 256
      };
    }
    return {
      label: 'Corte Sintético ' + (index + 1),
      modality: 'CT',
      synthetic: true,
      sliceNorm: 0.5
    };
  }

  function createViewer(container, options) {
    var host = resolveContainer(container);
    if (!host || typeof root.document === 'undefined') {
      throw new Error('RadPlay.dicom.createViewer requiere un contenedor DOM válido.');
    }

    var opts = options && typeof options === 'object' ? options : {};
    var presets = {};
    var pk;
    for (pk in DEFAULT_PRESETS) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_PRESETS, pk)) {
        presets[pk] = { label: DEFAULT_PRESETS[pk].label, ww: DEFAULT_PRESETS[pk].ww, wl: DEFAULT_PRESETS[pk].wl };
      }
    }
    if (opts.presets && typeof opts.presets === 'object') {
      for (pk in opts.presets) {
        if (Object.prototype.hasOwnProperty.call(opts.presets, pk)) {
          presets[pk] = opts.presets[pk];
        }
      }
    }

    var rawSlices = Array.isArray(opts.slices) && opts.slices.length > 0
      ? opts.slices
      : buildSyntheticStack(opts.syntheticCount || 8, opts.width || 256, opts.height || 256);

    var slices = rawSlices.map(normalizeSliceItem);
    var defaultPresetName = opts.preset && presets[opts.preset] ? opts.preset : 'cerebro';
    var basePreset = presets[defaultPresetName] || DEFAULT_PRESETS.cerebro;

    var state = {
      sliceIndex: clamp(Number.isFinite(opts.initialSlice) ? Math.floor(opts.initialSlice) : 0, 0, slices.length - 1),
      preset: defaultPresetName,
      ww: Number.isFinite(opts.ww) ? opts.ww : basePreset.ww,
      wl: Number.isFinite(opts.wl) ? opts.wl : basePreset.wl,
      zoom: 1,
      panX: 0,
      panY: 0,
      dragMode: 'pan',
      destroyed: false
    };

    var sliceCache = {};
    var currentImageData = null;

    // Build DOM
    var rootEl = el('div', 'rp-dicom');
    rootEl.tabIndex = 0;

    var viewport = el('div', 'rp-dicom-viewport');
    var canvas = el('canvas', 'rp-dicom-canvas');
    canvas.width = opts.width || 512;
    canvas.height = opts.height || 512;
    var ctx = canvas.getContext('2d');

    // Offscreen processed canvas for fast zoom/pan redraws
    var offCanvas = root.document.createElement('canvas');
    offCanvas.width = 256;
    offCanvas.height = 256;
    var offCtx = offCanvas.getContext('2d');

    var hudTL = el('div', 'rp-dicom-hud rp-dicom-hud-tl', '');
    var hudBL = el('div', 'rp-dicom-hud rp-dicom-hud-bl', '');
    var hudBR = el('div', 'rp-dicom-hud rp-dicom-hud-br', '');

    viewport.appendChild(canvas);
    viewport.appendChild(hudTL);
    viewport.appendChild(hudBL);
    viewport.appendChild(hudBR);
    rootEl.appendChild(viewport);

    var presetButtons = {};
    var modeBtn = null;
    var sliderEl = null;
    var sliceCountEl = null;

    if (opts.showControls !== false) {
      var toolbar = el('div', 'rp-dicom-toolbar');
      var names = Object.keys(presets);
      for (var i = 0; i < names.length; i += 1) {
        (function (name) {
          var p = presets[name];
          var b = el('button', 'rp-dicom-chip', p.label || name);
          b.type = 'button';
          b.setAttribute('data-rp-preset', name);
          b.addEventListener('click', function () {
            setPreset(name);
          });
          presetButtons[name] = b;
          toolbar.appendChild(b);
        })(names[i]);
      }

      modeBtn = el('button', 'rp-dicom-chip', 'Arrastre: Pan');
      modeBtn.type = 'button';
      modeBtn.addEventListener('click', function () {
        state.dragMode = state.dragMode === 'pan' ? 'window' : 'pan';
        modeBtn.textContent = state.dragMode === 'pan' ? 'Arrastre: Pan' : 'Arrastre: WW/WL';
        modeBtn.classList.toggle('is-active', state.dragMode === 'window');
      });
      toolbar.appendChild(modeBtn);

      var zoomOutBtn = el('button', 'rp-dicom-chip', '−');
      zoomOutBtn.type = 'button';
      zoomOutBtn.setAttribute('aria-label', 'Alejar');
      zoomOutBtn.addEventListener('click', function () { zoomBy(0.82); });
      toolbar.appendChild(zoomOutBtn);

      var zoomInBtn = el('button', 'rp-dicom-chip', '+');
      zoomInBtn.type = 'button';
      zoomInBtn.setAttribute('aria-label', 'Acercar');
      zoomInBtn.addEventListener('click', function () { zoomBy(1.22); });
      toolbar.appendChild(zoomInBtn);

      var resetBtn = el('button', 'rp-dicom-chip', 'Reset');
      resetBtn.type = 'button';
      resetBtn.addEventListener('click', resetView);
      toolbar.appendChild(resetBtn);

      rootEl.appendChild(toolbar);

      if (slices.length > 1) {
        var sliderRow = el('div', 'rp-dicom-slider-row');
        sliderRow.appendChild(el('span', '', 'Corte'));
        sliderEl = el('input', 'rp-dicom-slider');
        sliderEl.type = 'range';
        sliderEl.min = '0';
        sliderEl.max = String(slices.length - 1);
        sliderEl.value = String(state.sliceIndex);
        sliderEl.setAttribute('aria-label', 'Selector de corte axial');
        sliderEl.addEventListener('input', function () {
          setSlice(parseInt(sliderEl.value, 10));
        });
        sliceCountEl = el('span', '', (state.sliceIndex + 1) + '/' + slices.length);
        sliderRow.appendChild(sliderEl);
        sliderRow.appendChild(sliceCountEl);
        rootEl.appendChild(sliderRow);
      }
    }

    host.innerHTML = '';
    host.appendChild(rootEl);

    function syncPresetChips() {
      var keys = Object.keys(presetButtons);
      for (var i = 0; i < keys.length; i += 1) {
        presetButtons[keys[i]].classList.toggle('is-active', keys[i] === state.preset);
      }
    }

    function updateHUD() {
      var slice = slices[state.sliceIndex] || {};
      var label = slice.label || ('Corte ' + (state.sliceIndex + 1));
      var prefix = slice.modality ? slice.modality + ' · ' : '';
      hudTL.textContent = prefix + label;
      hudBL.textContent = 'WW: ' + Math.round(state.ww) + '  WL: ' + Math.round(state.wl);
      hudBR.textContent = 'Corte ' + (state.sliceIndex + 1) + '/' + slices.length + ' · ' + Math.round(state.zoom * 100) + '%';
      if (sliderEl) sliderEl.value = String(state.sliceIndex);
      if (sliceCountEl) sliceCountEl.textContent = (state.sliceIndex + 1) + '/' + slices.length;
      syncPresetChips();
    }

    function renderToDisplay(taintedImg) {
      if (state.destroyed || !ctx) return;
      var cw = canvas.width;
      var ch = canvas.height;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, cw, ch);
      ctx.filter = 'none';

      var srcObj = taintedImg || offCanvas;
      var sw = srcObj.naturalWidth || srcObj.width || cw;
      var sh = srcObj.naturalHeight || srcObj.height || ch;
      var fit = Math.min(cw / sw, ch / sh);
      var drawW = sw * fit * state.zoom;
      var drawH = sh * fit * state.zoom;
      var dx = (cw - drawW) * 0.5 + state.panX;
      var dy = (ch - drawH) * 0.5 + state.panY;

      if (taintedImg) {
        var slice = slices[state.sliceIndex] || {};
        var refP = slice.refPreset && presets[slice.refPreset] ? presets[slice.refPreset] : basePreset;
        var contrastPct = clamp((refP.ww / Math.max(1, state.ww)) * 100, 20, 400);
        var brightPct = clamp(100 + ((refP.wl - state.wl) / Math.max(1, refP.ww)) * 100, 20, 300);
        try {
          ctx.filter = 'grayscale(100%) contrast(' + Math.round(contrastPct) + '%) brightness(' + Math.round(brightPct) + '%)';
        } catch (_err) {
          ctx.filter = 'none';
        }
      }

      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(srcObj, dx, dy, drawW, drawH);
      ctx.restore();
      updateHUD();
    }

    function applyLutToSource(src) {
      if (!src || state.destroyed) return;
      if (src.taintedElement) {
        renderToDisplay(src.taintedElement);
        return;
      }

      var w = src.width;
      var h = src.height;
      if (offCanvas.width !== w || offCanvas.height !== h) {
        offCanvas.width = w;
        offCanvas.height = h;
        currentImageData = offCtx.createImageData(w, h);
      } else if (!currentImageData) {
        currentImageData = offCtx.createImageData(w, h);
      }

      var ww = Math.max(1, state.ww);
      var wl = state.wl;
      var low = wl - ww * 0.5;
      var out = currentImageData.data;
      var i;
      var g;
      var p;

      if (src.isHU && src.hu) {
        var huLut = new Uint8ClampedArray(HU_RANGE);
        for (i = 0; i < HU_RANGE; i += 1) {
          huLut[i] = Math.round(((i + HU_MIN - low) / ww) * 255);
        }
        var huData = src.hu;
        for (i = 0; i < huData.length; i += 1) {
          var huIdx = clamp(huData[i] - HU_MIN, 0, HU_RANGE - 1);
          g = huLut[huIdx];
          p = i * 4;
          out[p] = g;
          out[p + 1] = g;
          out[p + 2] = g;
          out[p + 3] = 255;
        }
      } else if (src.gray8) {
        var refWW = Math.max(1, src.refWW || basePreset.ww);
        var refWL = Number.isFinite(src.refWL) ? src.refWL : basePreset.wl;
        var refLow = refWL - refWW * 0.5;
        var lut8 = new Uint8ClampedArray(256);
        for (i = 0; i < 256; i += 1) {
          var approxHU = refLow + (i / 255) * refWW;
          lut8[i] = Math.round(((approxHU - low) / ww) * 255);
        }
        var grayData = src.gray8;
        for (i = 0; i < grayData.length; i += 1) {
          g = lut8[grayData[i]];
          p = i * 4;
          out[p] = g;
          out[p + 1] = g;
          out[p + 2] = g;
          out[p + 3] = 255;
        }
      }

      offCtx.putImageData(currentImageData, 0, 0);
      renderToDisplay(null);
    }

    function extractSourceFromElement(imgEl, slice) {
      var iw = imgEl.naturalWidth || imgEl.width || 256;
      var ih = imgEl.naturalHeight || imgEl.height || 256;
      var maxDim = 512;
      var scale = Math.min(1, maxDim / Math.max(iw, ih));
      var w = Math.max(1, Math.round(iw * scale));
      var h = Math.max(1, Math.round(ih * scale));

      var tmp = root.document.createElement('canvas');
      tmp.width = w;
      tmp.height = h;
      var tctx = tmp.getContext('2d');
      tctx.drawImage(imgEl, 0, 0, w, h);

      var refPresetObj = slice.refPreset && presets[slice.refPreset]
        ? presets[slice.refPreset]
        : { ww: state.ww, wl: state.wl };

      try {
        var pixels = tctx.getImageData(0, 0, w, h).data;
        var gray8 = new Uint8ClampedArray(w * h);
        for (var i = 0; i < gray8.length; i += 1) {
          var p = i * 4;
          gray8[i] = Math.round(0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2]);
        }
        return {
          isHU: false,
          width: w,
          height: h,
          gray8: gray8,
          refWW: slice.ww || refPresetObj.ww,
          refWL: Number.isFinite(slice.wl) ? slice.wl : refPresetObj.wl
        };
      } catch (_securityErr) {
        // Under file:// Chromium can taint canvas getImageData; degrade to CSS filter.
        return { taintedElement: imgEl };
      }
    }

    function getFallbackSource(index, slice) {
      var norm = Number.isFinite(slice.sliceNorm)
        ? slice.sliceNorm
        : (slices.length <= 1 ? 0.5 : index / (slices.length - 1));
      var synthKind = slice.syntheticType || slice.refPreset || state.preset;
      return generateSyntheticHUSlice(slice.width || 256, slice.height || 256, norm, synthKind);
    }

    function loadSliceSource(index) {
      if (state.destroyed) return;
      var slice = slices[index];
      if (!slice) return;

      if (sliceCache[index]) {
        applyLutToSource(sliceCache[index]);
        return;
      }

      if (slice.synthetic || (!slice.src && !slice.element)) {
        sliceCache[index] = getFallbackSource(index, slice);
        applyLutToSource(sliceCache[index]);
        return;
      }

      if (slice.element) {
        sliceCache[index] = extractSourceFromElement(slice.element, slice);
        applyLutToSource(sliceCache[index]);
        return;
      }

      var img = new root.Image();
      img.onload = function () {
        if (state.destroyed) return;
        sliceCache[index] = extractSourceFromElement(img, slice);
        if (state.sliceIndex === index) {
          applyLutToSource(sliceCache[index]);
        }
      };
      img.onerror = function () {
        if (state.destroyed) return;
        sliceCache[index] = getFallbackSource(index, slice);
        if (state.sliceIndex === index) {
          applyLutToSource(sliceCache[index]);
        }
      };
      img.src = slice.src;
      // Show subtle waiting HUD immediately
      updateHUD();
    }

    function applyWWWL(ww, wl) {
      if (state.destroyed) return;
      if (Number.isFinite(ww)) state.ww = clamp(ww, 10, 4000);
      if (Number.isFinite(wl)) state.wl = clamp(wl, -1024, 3071);
      var matchedPreset = null;
      var keys = Object.keys(presets);
      for (var i = 0; i < keys.length; i += 1) {
        var p = presets[keys[i]];
        if (Math.round(p.ww) === Math.round(state.ww) && Math.round(p.wl) === Math.round(state.wl)) {
          matchedPreset = keys[i];
          break;
        }
      }
      state.preset = matchedPreset;
      applyLutToSource(sliceCache[state.sliceIndex]);
      if (typeof opts.onWWWLChange === 'function') {
        opts.onWWWLChange(state.ww, state.wl, state.preset);
      }
    }

    function setPreset(name) {
      if (state.destroyed || !presets[name]) return;
      var p = presets[name];
      state.preset = name;
      state.ww = p.ww;
      state.wl = p.wl;
      applyLutToSource(sliceCache[state.sliceIndex]);
      if (typeof opts.onWWWLChange === 'function') {
        opts.onWWWLChange(state.ww, state.wl, name);
      }
    }

    function setSlice(index) {
      if (state.destroyed || !Number.isFinite(index)) return;
      var next = clamp(Math.floor(index), 0, slices.length - 1);
      state.sliceIndex = next;
      loadSliceSource(next);
      if (typeof opts.onSliceChange === 'function') {
        opts.onSliceChange(next, slices.length);
      }
    }

    function zoomBy(factor) {
      if (state.destroyed || !Number.isFinite(factor) || factor <= 0) return;
      state.zoom = clamp(state.zoom * factor, 0.5, 6);
      applyLutToSource(sliceCache[state.sliceIndex]);
    }

    function resetView() {
      if (state.destroyed) return;
      state.zoom = 1;
      state.panX = 0;
      state.panY = 0;
      var p = presets[defaultPresetName] || DEFAULT_PRESETS.cerebro;
      state.preset = defaultPresetName;
      state.ww = Number.isFinite(opts.ww) ? opts.ww : p.ww;
      state.wl = Number.isFinite(opts.wl) ? opts.wl : p.wl;
      applyLutToSource(sliceCache[state.sliceIndex]);
    }

    // Pointer drag (pan or WW/WL windowing)
    var dragging = false;
    var dragAction = 'pan';
    var startX = 0;
    var startY = 0;
    var startPanX = 0;
    var startPanY = 0;
    var startWW = state.ww;
    var startWL = state.wl;

    function onPointerDown(ev) {
      dragging = true;
      startX = ev.clientX;
      startY = ev.clientY;
      startPanX = state.panX;
      startPanY = state.panY;
      startWW = state.ww;
      startWL = state.wl;
      dragAction = (ev.button === 2 || ev.shiftKey || state.dragMode === 'window') ? 'window' : 'pan';
      if (viewport.setPointerCapture && ev.pointerId !== undefined) {
        try { viewport.setPointerCapture(ev.pointerId); } catch (_err) {}
      }
    }

    function onPointerMove(ev) {
      if (!dragging || state.destroyed) return;
      var dx = ev.clientX - startX;
      var dy = ev.clientY - startY;
      if (dragAction === 'window') {
        applyWWWL(startWW + dx * 4, startWL + dy * 2);
      } else {
        state.panX = startPanX + dx;
        state.panY = startPanY + dy;
        applyLutToSource(sliceCache[state.sliceIndex]);
      }
    }

    function onPointerUp(ev) {
      dragging = false;
      if (viewport.releasePointerCapture && ev.pointerId !== undefined) {
        try { viewport.releasePointerCapture(ev.pointerId); } catch (_err) {}
      }
    }

    function onWheel(ev) {
      if (state.destroyed) return;
      ev.preventDefault();
      if (ev.ctrlKey || ev.metaKey || slices.length <= 1) {
        zoomBy(ev.deltaY < 0 ? 1.12 : 0.89);
      } else {
        setSlice(state.sliceIndex + (ev.deltaY > 0 ? 1 : -1));
      }
    }

    function onContextMenu(ev) {
      ev.preventDefault();
    }

    function onKeyDown(ev) {
      if (state.destroyed) return;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        setSlice(state.sliceIndex + 1);
      } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        setSlice(state.sliceIndex - 1);
      } else if (ev.key === '+' || ev.key === '=') {
        ev.preventDefault();
        zoomBy(1.18);
      } else if (ev.key === '-') {
        ev.preventDefault();
        zoomBy(0.84);
      } else if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        resetView();
      }
    }

    viewport.addEventListener('pointerdown', onPointerDown);
    viewport.addEventListener('pointermove', onPointerMove);
    viewport.addEventListener('pointerup', onPointerUp);
    viewport.addEventListener('pointercancel', onPointerUp);
    viewport.addEventListener('wheel', onWheel, { passive: false });
    viewport.addEventListener('contextmenu', onContextMenu);
    rootEl.addEventListener('keydown', onKeyDown);

    function destroy() {
      if (state.destroyed) return;
      state.destroyed = true;
      viewport.removeEventListener('pointerdown', onPointerDown);
      viewport.removeEventListener('pointermove', onPointerMove);
      viewport.removeEventListener('pointerup', onPointerUp);
      viewport.removeEventListener('pointercancel', onPointerUp);
      viewport.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('contextmenu', onContextMenu);
      rootEl.removeEventListener('keydown', onKeyDown);
      sliceCache = {};
      currentImageData = null;
      if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
    }

    loadSliceSource(state.sliceIndex);

    return {
      setSlice: setSlice,
      setPreset: setPreset,
      applyWWWL: applyWWWL,
      resetView: resetView,
      zoomBy: zoomBy,
      getState: function () {
        return {
          sliceIndex: state.sliceIndex,
          totalSlices: slices.length,
          ww: state.ww,
          wl: state.wl,
          preset: state.preset,
          zoom: state.zoom,
          panX: state.panX,
          panY: state.panY
        };
      },
      destroy: destroy
    };
  }

  radPlay.dicom = {
    PRESETS: DEFAULT_PRESETS,
    createViewer: createViewer
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
