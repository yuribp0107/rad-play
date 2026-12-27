# Vendor Libraries — Licenses & Provenance

This directory contains offline, classic browser-compatible vendor assets bundled so Rad-Play works without CDNs under `file://`, `localhost`, and static hosting (e.g., GitHub Pages).

## 1. ZzFX (`zzfx.min.js`)
- **Version:** `1.4.0`
- **License:** MIT License
- **Copyright:** Copyright (c) 2019 Frank Force
- **Upstream Repository:** https://github.com/KilledByAPixel/ZzFX
- **Source URL:** https://cdn.jsdelivr.net/npm/zzfx@1.4.0/ZzFX.js
- **Notes:** Upstream `ZzFX.js` uses ES module `export` syntax and initializes `new AudioContext` eagerly at load time. `zzfx.min.js` is built from the exact `zzfx@1.4.0` source wrapped in a classic IIFE (`(function (root) { ... })(typeof globalThis !== "undefined" ? globalThis : window)`) with no `export`/`import` statements, lazy `AudioContext` creation with resume and `StereoPannerNode` feature-guard, exposing `window.zzfx`, `window.ZZFX`, and `window.ZZFXSound`, then minified with `bun build --minify --target=browser`.
- **File Size:** 2,515 bytes

## 2. Matter.js (`matter.min.js`)
- **Version:** `0.20.0`
- **License:** MIT License
- **Copyright:** Copyright (c) Liam Brummitt and contributors
- **Upstream Repository:** https://github.com/liabru/matter-js
- **Source URL:** https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js
- **Notes:** Unmodified official UMD minified build exposing global `window.Matter`.
- **File Size:** 83,476 bytes

## 3. ROT.js (`rot.min.js`)
- **Version:** `2.2.0`
- **License:** BSD-3-Clause
- **Copyright:** Copyright (c) 2012-now(), Ondrej Zara
- **Upstream Repository:** https://github.com/ondras/rot.js
- **Source URL:** https://cdn.jsdelivr.net/npm/rot-js@2.2.0/dist/rot.min.js
- **Notes:** Unmodified official UMD minified build exposing global `window.ROT`.
- **File Size:** 71,725 bytes

## 4. Tailwind CSS Offline Bundle (`tailwind-bundle.css`)
- **Generator:** `tailwindcss@3.4.17` (MIT License, https://github.com/tailwindlabs/tailwindcss)
- **Input:** `src/vendor/tailwind-input.css`
- **Config:** `tailwind.config.cjs`
- **Build Command:** `npm run build:css` (`node scripts/build_tailwind_offline.mjs`)
- **Notes:** Generated offline CSS bundle replacing the external Tailwind v3 CDN script. Rebuild after editing root `*.html` or `src/**/*.js` files.
