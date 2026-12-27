# Rad-Play — Hub de Simulación y Gamificación en Imagenología

Suite interactiva **100% offline-first** de **80 módulos** HTML5 enfocados en radiología, imagenología clínica y protección radiológica (ALARA).

- **Sitio publicado (GitHub Pages):** https://yuribp0107.github.io/rad-play/

## Resumen del catálogo (80 módulos)

| Clasificación | Cantidad | Descripción |
| --- | ---: | --- |
| **Destacados** | **24** | Módulos Tier A de alta profundidad clínica o arcade. |
| **Estándar** | **48** | Simuladores, juegos de mesa, quizzes y arcades formativos. |
| **Clásicos archivados** | **5** | Versiones v1 preservadas en disco (pestaña *Clásicos* del Hub). |
| **Herramientas** | **3** | Utilidades de extracción/exportación (Radiopaedia y MRIMaster). |
| **Multijugador / ELO** | **5** | *Rad-Poker*, *Rad-Pool Diagnóstico*, *Rad-Fighter Versus*, *RadioPoly Duelo* y *Radiology Millionaire* (Duelo 2J). |

Categorías en el Hub (`index.html`): **Simuladores & Consolas Clínicas (22)**, **Arcade & Juegos de Mesa (47)**, **Urgencias & Triage Vital (8)**, **Herramientas & Scrapers (3)**, además de filtros por **Clásicos (5)**, **Multijugador (5)** y **Modalidad** (`TC`, `RM`, `RX`, `ECO`, `PET`, `ALARA`, `Mamografía`).

## Arquitectura

- **`index.html`**: Portal principal (*Rad-Play Launcher / Resident Metagame Hub*) con barra de perfil del residente (nombre editable, Nivel, XP con barra de progreso, ELO, racha en días y juegos jugados), modal unificado de **Ranking / ELO** (incluye historial `eloHistory`, mejores puntajes y tabla legacy `rad_poker_ranking_v1`) y **Backup JSON** (exportar/importar `radplay-perfil.json`), lanzador automático de retos compartibles (`#reto=`), búsqueda, filtros combinables por categoría y modalidad, y badges de finalización (`✓`) por tarjeta.
- **`src/radplay-catalog.js`**: Fuente única de verdad del catálogo de los 80 módulos (script clásico sin `import`/`export`, expone `GAMES_DATABASE`, `window.GAMES_DATABASE` y `window.RADPLAY_CATALOG`).
- **`src/radplay-kit/`**: Kit transversal reutilizable en scripts clásicos IIFE (`window.RadPlay`), compatible con `file://`, `localhost` y GitHub Pages:
  - `base.css`: Variables del tema clínico oscuro, barra superior `.rp-topbar`, modales de revisión y estilos del visor DICOM.
  - `progress.js`: Perfil unificado (`radplay_profile_v1`), migración no destructiva de 16 claves `localStorage` legacy, sesiones/XP/racha, cálculo ELO (`K=24`), exportación/importación JSON validada y codificación/decodificación de retos `#reto=`.
  - `audio-zzfx.js`: Presets de sonido usando `zzfx.min.js` con respaldo WebAudio y control de silencio persistente.
  - `shell.js`: Inyección de barra superior con enlace al Hub, favicon SVG inline automático (`ensureFavicon()`), badges XP/ELO y modal de revisión clínica (`showReviewModal`).
  - `dicom-canvas.js`: Visor Canvas WW/WL con presets UH, zoom/pan, scroll axial multi-corte y respaldo procedural.
  - `progress.test.ts`: Pruebas unitarias de `progress.js` en `bun:test`.
- **`src/vendor/`**: Dependencias locales minificadas y documentadas en `src/vendor/LICENSES.md`:
  - `tailwind-bundle.css` (compilado localmente con **Tailwind CSS `3.4.17`** offline).
  - `zzfx.min.js` (síntesis de audio procedural).
  - `matter.min.js` (motor de física 2D).
  - `rot.min.js` (generación procedural de mazmorras y FOV para *Rad-RPG Chronicles*).
- **`src/assets/`**: Imágenes médicas reales locales (`images/`, `images/mri/`, `images/shared/`, `images/bobble/`) y respaldos de datos JS para modo `file://`.
- **80 archivos `.html` en la raíz**: Módulos autónomos con rutas relativas (`./`) para mantener portabilidad total.

## Portabilidad `file://` y ejecución local

1. **Windows (`file://` directo):** Haz doble clic en **`Iniciar_Juegos.bat`** (o abre `index.html` directamente). Todos los módulos y el kit utilizan scripts clásicos sin `import`/`export` y rutas relativas (`./`), evitando errores CORS en `file://`.
2. **Servidor local (recomendado para desarrollo):**
   ```bash
   python3 -m http.server 8000
   ```
   O mediante Express:
   ```bash
   npm start
   ```

## Scripts disponibles

| Comando | Acción |
| --- | --- |
| `npm run build` | Verifica `server.js` y reconstruye `src/vendor/tailwind-bundle.css` offline. |
| `npm run build:css` | Regenera `src/vendor/tailwind-bundle.css` con Tailwind `3.4.17` (`scripts/build_tailwind_offline.mjs`). |
| `npm run test` | Ejecuta las pruebas unitarias con `bun test src/`. |
| `npm run audit` | Audita paridad 1:1 del catálogo (80/80), rutas relativas, enlaces locales, encoding UTF-8/mojibake, sintaxis JS y métricas offline. |
| `npm run audit -- --strict-offline` | Ejecuta la misma auditoría fallando si quedan referencias CDN (`tailwindcss`, `cdnjs`), hotlinks `mrimaster.com`, módulos sin enlace de retorno o imágenes base64 `>50 KB`. |

## Cómo agregar nuevos módulos

1. Coloca el archivo `<nombre_del_juego>.html` en la raíz del repositorio usando rutas relativas (`./src/...`) y `RadPlay.shell.mount(...)`.
2. Registra su entrada dentro de `GAMES_DATABASE` en `src/radplay-catalog.js` (con `title`, `subtitle`, `file`, `category`, `modality`, `modalities`, `badgeColor`, `icon`, `desc`, `target`, `maturity` y `multiplayer`).
3. Ejecuta `npm run build:css` si añadiste nuevas clases Tailwind y valida con `npm run audit`.
