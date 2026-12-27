/**
 * Rad-Play — Catálogo maestro de los 80 módulos.
 * Script clásico compatible con file://, localhost y GitHub Pages (sin import/export).
 * Expone GAMES_DATABASE, window.GAMES_DATABASE y window.RADPLAY_CATALOG.
 *
 * Valores de maturity:
 *   - "destacado": 24 módulos Tier A
 *   - "estandar": 48 módulos estándar
 *   - "clasico": 5 módulos v1 archivados (se preservan en disco)
 *   - "herramienta": 3 utilidades de descarga/exportación
 */
var GAMES_DATABASE = [
  {
    "title": "Rad-Poker",
    "subtitle": "Duelo de Ateneo & Certeza Diagnóstica",
    "file": "rad_poker_duelo.html",
    "category": "arcade",
    "modality": "MULTIJUGADOR • APUESTAS & ELO",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-700",
    "icon": "🃏",
    "desc": "Poker diagnóstico multijugador (vs. Staff IA, Hot-Seat 2–4J y Reto por Código sin servidor). Apuesta fichas según tu certeza clínica, compra pistas en el visor DICOM, lee la perla radiológica y sincroniza ELO con tu perfil Rad-Play (preserva rad_poker_ranking_v1).",
    "target": "Calibración, Apuestas & Multijugador",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": true,
    "modalities": [
      "TC",
      "RM",
      "RX",
      "ECO"
    ]
  },
  {
    "title": "Shields vs. Scatters v2.0",
    "subtitle": "Defensa Radiológica por Carriles • Salas RX (ALARA), TC y RM Zona IV",
    "file": "rad_defense_alara_v2.html",
    "category": "arcade",
    "modality": "DEFENSA ALARA / RX-TC-RM",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-700",
    "icon": "🛡️",
    "desc": "Defensa táctica por carriles en 3 salas con física real: Rayos X (efecto Compton, Rejilla Potter-Bucky de suelo, Ley 1/d²), Tomografía TC (algoritmo MAR anti-metal, Gating ECG, Dual-Energy) y Resonancia RM Zona IV (proyectiles ferromagnéticos acelerados por dB/dx, aliasing y picos de SAR). Incluye Almanaque Clínico, retiro con reembolso, modo 2× y medallas ALARA.",
    "target": "Física Radiológica / Protección ALARA / Estrategia",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RX",
      "TC",
      "RM"
    ]
  },
  {
    "title": "ContrastCode: Crisis de Contraste (RAM)",
    "subtitle": "Manual ACR • Anafilaxia vs Vasovagal, Carro de Paro y Telemetría ECG",
    "file": "contrastcode_crisis_contraste_ram.html",
    "category": "urgency",
    "modality": "URGENCIAS / CONTRASTE RAM",
    "badgeColor": "bg-rose-950 text-rose-300 border-rose-700",
    "icon": "🚨",
    "desc": "Responde a reacciones adversas agudas a medios de contraste (Yodo y Gadolinio) en TAC-1, TAC-2, RM-1, RM-2 y TAC-URG. Diferencia Anafilaxia/Shock (taquicardia) de Reacción Vasovagal (bradicardia), aplica Adrenalina IM, O₂, Suero 0.9%, Atropina, Salbutamol, Clorfenamina o Trendelenburg en 3 niveles progresivos.",
    "target": "Urgencias / Radiólogos / Tecnólogos / Enfermería",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM"
    ]
  },
  {
    "title": "Arco-C Rush: Pabellón y Escopia ALARA",
    "subtitle": "Fluoroscopia Quirúrgica • AP/OBL/LAT, Blindaje Pb y Campo Estéril",
    "file": "arco_c_rush_pabellon_alara.html",
    "category": "arcade",
    "modality": "PABELLÓN / ARCO EN C",
    "badgeColor": "bg-teal-950 text-teal-300 border-teal-700",
    "icon": "🦾",
    "desc": "Opera el Arco en C en pabellón a través de 3 turnos progresivos (Trauma, Urgencia/Columna y Politrauma/CPRE). Equipa Delantal Plomado y Protector Tiroideo al personal, coloca Funda Estéril para proyecciones LAT 90°, rota entre AP 0°, OBL 30° y LAT 90° sin invadir el Campo Estéril y cuida el indicador ALARA.",
    "target": "Pabellón / Tecnólogos / Fluoroscopia ALARA",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RX"
    ]
  },
  {
    "title": "HotLab Rush: Medicina Nuclear & PET/CT",
    "subtitle": "Cuarto Caliente • Decaimiento T½, Activímetro, Blindaje Pb & ALARA",
    "file": "hotlab_rush_medicina_nuclear.html",
    "category": "arcade",
    "modality": "MEDICINA NUCLEAR / ARCADE",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-700",
    "icon": "☢️",
    "desc": "Prepara 18F-FDG, 68Ga-PSMA, 99mTc-MDP y 13N-NH3 en el Cuarto Caliente, calibra en el Activímetro, blinda en contenedor Pb, inyecta en los Boxes de Reposo y escolta al paciente a PET/CT, SPECT/CT, GAMMA o PET-CARD antes de que decaiga el radiofármaco, limpiando derrames y cuidando tu dosímetro (µSv).",
    "target": "Medicina Nuclear / Radiofarmacia / Tecnólogos",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "PET",
      "ALARA"
    ]
  },
  {
    "title": "Rad-Swipe: Triage Clínico",
    "subtitle": "Desliza Decisiones · ¿Quirúrgico o Médico? / ¿Benigno o Maligno?",
    "file": "rad_swipe.html",
    "category": "arcade",
    "modality": "TRIAGE / SWIPE",
    "badgeColor": "bg-rose-950 text-rose-300 border-rose-700",
    "icon": "🃏",
    "desc": "Evalúa 29 casos clínicos (24 pares espejo Médico vs Quirúrgico con signo clave y guías clínicas + 5 Benigno vs Maligno) deslizando tarjetas con ratón, táctil o flechas. Compatible offline vía file:// con respaldo local embebido.",
    "target": "Estudiantes / Residentes / Triage Clínico",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "RX",
      "ECO"
    ]
  },
  {
    "title": "Salva al Paciente",
    "subtitle": "Monitor ECG en Vivo & Ahorcado de Signos Radiológicos",
    "file": "salva_al_paciente.html",
    "category": "urgency",
    "modality": "MONITOR ECG / SIGNOS",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-700",
    "icon": "🫀",
    "desc": "Descifra 15 signos radiológicos y conceptos diagnósticos antes de que caiga la saturación SpO2 y el monitor ECG entre en paro cardíaco. Incluye pistas clínicas, teclado físico/virtual y reporte de estabilización.",
    "target": "Estudiantes / Residentes / Urgencias",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC"
    ]
  },
  {
    "title": "Rad-Wordle",
    "subtitle": "Wordle Anatómico & Radiológico de 5 Letras",
    "file": "rad_wordle.html",
    "category": "arcade",
    "modality": "WORDLE ANATÓMICO",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-700",
    "icon": "🟩",
    "desc": "Adivina 18 estructuras anatómicas y conceptos clave de imagenología de 5 letras en 6 intentos, con pista clínica opcional, teclado QWERTY completo, estadísticas de racha y definición médica al resolver.",
    "target": "Estudiantes / Anatomía / Todos los niveles",
    "isNew": true,
    "maturity": "clasico",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM"
    ]
  },
  {
    "title": "MR SafeZone: Filtro de Seguridad RM",
    "subtitle": "Zonas I a IV • Estándar ACR, Arco FMD y Efecto Proyectil",
    "file": "mr_safezone_filtro_seguridad_rm.html",
    "category": "arcade",
    "modality": "SEGURIDAD RM / ARCADE",
    "badgeColor": "bg-indigo-950 text-indigo-300 border-indigo-700",
    "icon": "🛡️",
    "desc": "Controla el Filtro de Seguridad RM (Zonas I a IV) en 3 turnos progresivos (1.5T, 3.0T y Urgencia). Realiza la Encuesta ACR, retira metales en Locker, valida implantes Condicionales, deriva casos MR Unsafe a TAC y detén intrusos ferromagnéticos antes de la Línea de 5 Gauss.",
    "target": "Tecnólogos / MRSO / Seguridad RM",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "RM",
      "ALARA"
    ]
  },
  {
    "title": "OverStocked: Controlador de Insumos de Radiología",
    "subtitle": "Logística Clínica • Bodega Central, Calentador 37°C y Código ACV",
    "file": "overstocked_insumos_radiologia.html",
    "category": "arcade",
    "modality": "LOGÍSTICA CLÍNICA / ARCADE",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-700",
    "icon": "💉",
    "desc": "Gestiona la Bodega Central abasteciendo a TAC, RM, ECO, RX y Urgencia en 3 turnos progresivos. Calienta Yodo a 37°C para AngioTAC y Código ACV, evita contrastes cruzados y alertas magnéticas en Zona IV, repón estantes desde el Pallet y esquiva camillas y colegas conversadores.",
    "target": "Logística / Tecnólogos / TENS / Imagenología",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "ECO",
      "RX"
    ]
  },
  {
    "title": "OverScanned: Recepción de Imagenología",
    "subtitle": "3 Ventanillas • Gestión Estilo Overcooked en 4 Niveles",
    "file": "overscanned_recepcion_imagenologia.html",
    "category": "arcade",
    "modality": "RECEPCIÓN / ARCADE",
    "badgeColor": "bg-sky-950 text-sky-300 border-sky-700",
    "icon": "🏥",
    "desc": "Coordina 2 recepcionistas TENS en 3 ventanillas (V1: RM/TC, V2: ECO/RX, V3: HOSP/URG) procesando RIS, Prep, Seguridad y Brazalete a través de 4 grados de complejidad: flujo base, alertas clínicas para reagendar, bandeja mixta con atascos y caos Código ACV en mapa dividido.",
    "target": "Recepción / TENS / Gestión Clínica",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "ECO",
      "RX"
    ]
  },
  {
    "title": "Guardia RM: Comando de Turnos",
    "subtitle": "19 Tickets en 4 Niveles + Sandbox • Iconos SVG Offline",
    "file": "guardia_rm_comando_turnos.html",
    "category": "simulators",
    "modality": "RESONANCIA MAGNÉTICA / GESTIÓN",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-700",
    "icon": "🧲",
    "desc": "Coordina rotativas de Resonancia Magnética en 4 niveles progresivos (19 tickets + Sandbox libre, 4 áreas o 7 flujos Amb/Hosp/Urg, staff de 9 o 18 radiólogos). Resuelve licencias, vacaciones, congresos y permutas con perlas por nivel, exportación CSV y revisión de errores 100% offline.",
    "target": "Coordinación RM / Jefatura / Radiólogos",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RM"
    ]
  },
  {
    "title": "ASPECTS Report Mapper",
    "subtitle": "Del Informe de TC Cerebral al Mapa ASPECTS & pc-ASPECTS",
    "file": "aspects_report_mapper.html",
    "category": "simulators",
    "modality": "NEURORRADIOLOGÍA / TAC",
    "badgeColor": "bg-sky-950 text-sky-300 border-sky-700",
    "icon": "🧠",
    "desc": "Lee 14 informes reales de TC cerebral simple, descarta distractores crónicos y marca territorios ASPECTS (Ganglios Basales y Corona Radiata) y pc-ASPECTS (Talámico, Mesencéfalo y Puente/Cerebelo) sobre los 5 cortes axiales reales.",
    "target": "Estudiantes / Residentes / Neurorradiología",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "Tinder de RM",
    "subtitle": "Swipe Contrarreloj (60s) · Potenciación T1 vs T2",
    "file": "tinder_rm.html",
    "category": "arcade",
    "modality": "RESONANCIA MAGNÉTICA / SWIPE",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-700",
    "icon": "⚡",
    "desc": "Decisiones rápidas en 60 segundos sobre 38 cortes reales de Resonancia Magnética almacenados localmente (100% offline). Desliza a la izquierda (T1) o a la derecha (T2), usa las flechas del teclado, encadena rachas y repasa tus errores al finalizar.",
    "target": "Estudiantes / Residentes / Agilidad RM",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RM"
    ]
  },
  {
    "title": "Tinder de Radiografías",
    "subtitle": "Swipe Contrarreloj (60s) · Proyecciones & Incidencias RX",
    "file": "tinder_radiografia.html",
    "category": "arcade",
    "modality": "RADIOGRAFÍA / SWIPE",
    "badgeColor": "bg-sky-950 text-sky-300 border-sky-700",
    "icon": "🩻",
    "desc": "Entrenamiento veloz de 60 segundos con las 12 placas HD y proyecciones especiales (Tórax, Mano, Waters, Towne, Mortaja, Y Escapular) en 3 modos: Match Clínico, Frontal vs Lateral/Oblicua y Estándar vs Especial.",
    "target": "Estudiantes / Tecnólogos / Proyecciones RX",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX"
    ]
  },
  {
    "title": "Tinder de TAC",
    "subtitle": "Swipe Contrarreloj (60s) · Ventanas WW/WL, MPR & Fases EV",
    "file": "tinder_tac.html",
    "category": "arcade",
    "modality": "TOMOGRAFÍA / SWIPE",
    "badgeColor": "bg-teal-950 text-teal-300 border-teal-700",
    "icon": "🌀",
    "desc": "Desliza en 60 segundos sobre las 6 placas HD de ventanas TC (Pulmonar, Mediastino, Ósea, Cerebral, Abdominal, Subdural), planos MPR/MIP/MinIP/VR 3D y las 6 fases del bolo de contraste yodado.",
    "target": "Estudiantes / Tecnólogos / Residentes TC",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "Bolus Tracking 4-ROI: Desafío Clínico",
    "subtitle": "Juego de 8 Casos Clínicos · Puntos, Estrellas & Modo Libre",
    "file": "bolus_tracking_4rois.html",
    "category": "simulators",
    "modality": "ANGIO-TC / JUEGO CLÍNICO",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-700",
    "icon": "📈",
    "desc": "Resuelve 8 casos clínicos de Angio-TC (TEP, Disección Aórtica, IRC, Catéter 20G, HTP Severa, Bajo Gasto, IMC Elevado y Triple Descarte) optimizando ROI Trigger, kV, contraste, flush y presión PSI para ganar puntos y estrellas, más Modo Libre.",
    "target": "Tecnólogos / Residentes / Hemodinámica TC",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "Memorice de Tomografía Computarizada",
    "subtitle": "Ventanas UH, Planos MPR/3D & Fases de Contraste",
    "file": "memorice_tomografia.html",
    "category": "arcade",
    "modality": "TOMOGRAFÍA COMPUTARIZADA / TC",
    "badgeColor": "bg-teal-950 text-teal-300 border-teal-700",
    "icon": "🌀",
    "desc": "Empareja ventanas diagnósticas (Pulmonar, Mediastino, Ósea, Cerebral, Abdominal y Subdural), planos y reconstrucciones (Axial, Coronal, Sagital, MIP, MinIP y VR 3D) y fases de contraste yodado (Basal, Arterial, Corticomedular, Portal, Nefrográfica y Excretora) en modo Clásico o Desafío.",
    "target": "Estudiantes / Tecnólogos / Residentes TC",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "Memorice de Radiografías & Proyecciones",
    "subtitle": "Tórax, Mano, Cráneo, Abdomen & Incidencias RX",
    "file": "memorice_radiografia.html",
    "category": "arcade",
    "modality": "RADIOGRAFÍA / PROYECCIONES",
    "badgeColor": "bg-sky-950 text-sky-300 border-sky-700",
    "icon": "🩻",
    "desc": "Empareja placas HD (Tórax PA, Mano PA, Cráneo Lateral, Abdomen AP, Waters, Hombro AP) y proyecciones especiales (Towne, Tórax Lateral, Mano Oblicua 45°, Cervical Lateral, Mortaja y Y Escapular) en modo Clásico o Desafío Placa ↔ Proyección.",
    "target": "Estudiantes / Tecnólogos / Proyecciones",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX"
    ]
  },
  {
    "title": "Memorice de Resonancia (T1 & T2)",
    "subtitle": "Desafío Contrarreloj · 5 Niveles (Básico a Profecerda)",
    "file": "memorice_resonancia.html",
    "category": "arcade",
    "modality": "RESONANCIA MAGNÉTICA / MEMORICE",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-700",
    "icon": "🧲",
    "desc": "Encuentra los 12 pares de potenciaciones T1 y T2 en cerebro, columna, caderas, rodilla, hombro, muñeca y abdomen en 5 niveles contrarreloj (Básico, Medio, Difícil, Experto y Profecerda) con imágenes locales offline.",
    "target": "Estudiantes / Reconocimiento RM",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RM"
    ]
  },
  {
    "title": "MRI Pulse Architect",
    "subtitle": "Completa y Arma tu Secuencia (Preparación ⊕ Adquisición)",
    "file": "mri_pulse_architect.html",
    "category": "simulators",
    "modality": "SECUENCIAS RM & FÍSICA",
    "badgeColor": "bg-purple-950 text-purple-300 border-purple-800",
    "icon": "🧩",
    "desc": "Constructor y desafío interactivo de diagramas de pulsos de RM con 8 niveles (IR, SR, T1ρ, T2-Prep, SE, GRE, bSSFP y FLAIR) más laboratorio libre Preparación ⊕ Adquisición con curvas Mz/M0 y reconstrucción cerebral según TI, TR, TE y ángulo α.",
    "target": "Pulsos RF, Gradientes & Contraste RM",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "RM"
    ]
  },
  {
    "title": "Rad-X Lab (ex Rad-Pinball)",
    "subtitle": "Formación de Rayos X · kVp, mA y Tiempo",
    "file": "rad_pinball_cyclotron.html",
    "category": "simulators",
    "modality": "FÍSICA DE RAYOS X & ESPECTRO",
    "badgeColor": "bg-orange-950 text-orange-300 border-orange-800",
    "icon": "⚡",
    "desc": "Simulador y misiones clínicas sobre la generación de rayos X en ánodo de tungsteno (Bremsstrahlung y picos característicos Kα/Kβ), ajuste real de kVp, mA, tiempo y filtración, gráfico espectral en vivo e interacción con la materia (fotoeléctrico y Compton).",
    "target": "kVp, mA, Tiempo, Espectro & Materia",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "RX",
      "ALARA"
    ]
  },
  {
    "title": "Rad-Pool Diagnóstico",
    "subtitle": "Salón Multijugador · Casos RX & Chat Clínico",
    "file": "rad_pool_billiards.html",
    "category": "arcade",
    "modality": "MULTIJUGADOR RX & BILLAR",
    "badgeColor": "bg-teal-950 text-teal-300 border-teal-800",
    "icon": "🎱",
    "desc": "Espacio de encuentro multijugador con visor PACS, chat de discusión en vivo y 10 casos radiográficos que rotan en cada sala. Juega por turnos con haz láser colimador, ajusta kVp (40–120) y cuenta con respaldo local si Firebase no está disponible offline.",
    "target": "Multijugador, Discusión Clínica & kVp",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": true,
    "modalities": [
      "RX"
    ]
  },
  {
    "title": "Metal Lead Solid: Operación ALARA",
    "subtitle": "Infiltración Táctica & Protección Radiológica",
    "file": "metal_lead_solid_stealth.html",
    "category": "arcade",
    "modality": "RADIOPROTECCIÓN & ALARA",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-800",
    "icon": "☢️",
    "desc": "Infiltración táctica en 3 sectores hospitalarios aplicando Tiempo (balizas rojas), Distancia (ley 1/d²) y Blindaje (muros plomados vs tabiques y delantal 0.5 mm Pb). Incluye dosímetro en µSv con contador Geiger, Colimador/Interlock remoto y radio CODEC (140.85) con el OPR.",
    "target": "ALARA, Dosimetría & Blindaje",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RX"
    ]
  },
  {
    "title": "PACS-Man: Radiology Maze",
    "subtitle": "Simulador Clínico: Modo Estudio & Modo Guardia",
    "file": "pacsman_arcade_labyrinth.html",
    "category": "arcade",
    "modality": "ALARA, WILLIS, RM & DICOM",
    "badgeColor": "bg-yellow-950 text-yellow-300 border-yellow-800",
    "icon": "ᗧ",
    "desc": "Simulador arcade CRT con progresión cronológica, compuertas láser de pausa táctica sin pánico y Sala de Evaluación clínica. Elige Modo Estudio (repaso guiado) o Modo Guardia (contrarreloj) en 4 misiones: ALARA RX/TC, Polígono de Willis, resolución de artefactos de RM en vivo y flujo DICOM.",
    "target": "Cronología, Decisiones Clínicas & Artefactos",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RM",
      "TC",
      "RX"
    ]
  },
  {
    "title": "Rad-Beat Hero",
    "subtitle": "Ritmo Musical estilo Guitar Hero",
    "file": "rad_beat_hero_rhythm.html",
    "category": "arcade",
    "modality": "RITMO & RESONANCIA",
    "badgeColor": "bg-fuchsia-950 text-fuchsia-300 border-fuchsia-800",
    "icon": "🎸",
    "desc": "Juego de ritmo musical en perspectiva 3D estilo Guitar Hero. Pulsa pulsos de RF 90°, gradientes Gx, Gy y ecos Gz en sincronía con ritmos sintetizados para evitar el Magnet Quench y desatar el Hyper-Resonance Overdrive.",
    "target": "Ritmo, Reflejos & Audio Procedural",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "RM"
    ]
  },
  {
    "title": "Angry Photons",
    "subtitle": "Catapulta de Física estilo Angry Birds",
    "file": "angry_photons_catapult.html",
    "category": "arcade",
    "modality": "FÍSICA & DESTRUCCIÓN",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-800",
    "icon": "☢️",
    "desc": "Catapulta de colimación con física de proyectiles. Arrastra la honda elástica, calcula parábolas balísticas y dispara fotones Alfa, haces triples y bombas de contraste contra fortalezas y artefactos parásitos.",
    "target": "Física Balística, Destreza & Destrucción",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "RX",
      "ALARA"
    ]
  },
  {
    "title": "Shields vs. Scatters",
    "subtitle": "Estrategia por Carriles estilo Plants vs. Zombies",
    "file": "rad_defense_plants_vs_photons.html",
    "category": "arcade",
    "modality": "DEFENSA POR CARRILES",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-800",
    "icon": "🌻",
    "desc": "Juego de estrategia en 5 carriles estilo Plants vs. Zombies. Recolecta energía mAs, planta dosímetros, colimadores láser y muros de plomo para frenar oleadas masivas de fotones invasores.",
    "target": "Estrategia, Gestión & Defensa",
    "isNew": true,
    "maturity": "clasico",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RX"
    ]
  },
  {
    "title": "Rad-Ninja Anatomía",
    "subtitle": "14 Misiones de Corte & Signos Radiológicos",
    "file": "rad_ninja_anatomy_slicer.html",
    "category": "arcade",
    "modality": "DESTREZA / SLICER",
    "badgeColor": "bg-teal-950 text-teal-300 border-teal-800",
    "icon": "🗡️",
    "desc": "Juego de corte de precisión con bisturí láser en 14 misiones anatómicas y de signos radiológicos. Rebana hallazgos clave, evita artefactos o riesgos incompatibles y revisa tus errores con perlas clínicas.",
    "target": "Reflejos, Precisión & Combos",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM"
    ]
  },
  {
    "title": "Guardia Radiológica",
    "subtitle": "Turno a Tiempo • 12 Checkpoints Clínicos",
    "file": "rad_platformer_adventure.html",
    "category": "arcade",
    "modality": "PLATAFORMAS 2D",
    "badgeColor": "bg-teal-950 text-teal-300 border-teal-800",
    "icon": "🩺",
    "desc": "Aventura de plataformas 2D camino al servicio: corre al autobús, alcanza el metro y ficha antes de las 08:00 superando 12 checkpoints clínicos de ALARA, seguridad RM y TC con perlas y revisión.",
    "target": "Saltos, Reflejos & Hora Punta",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RM",
      "TC"
    ]
  },
  {
    "title": "Rad-Kart Grand Prix",
    "subtitle": "3 Vueltas • 12 Pit-Stops Clínicos",
    "file": "rad_kart_grand_prix.html",
    "category": "arcade",
    "modality": "CARRERAS KART",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-800",
    "icon": "🏎️",
    "desc": "Carreras arcade de urgencias radiológicas: conduce en 3 vueltas por el pabellón, derrapa en curvas cerradas y responde 12 Pit-Stops clínicos de RX, TC, RM y ECO para obtener turbo y repasar tus fallos.",
    "target": "Velocidad, Derrapes & Adrenalina",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM",
      "ECO"
    ]
  },
  {
    "title": "Rad-Fighter Versus (PvP + ELO)",
    "subtitle": "PvP Local 2J + IA • 18 Preguntas & Apuestas",
    "file": "rad_fighter_versus.html",
    "category": "arcade",
    "modality": "MULTIJUGADOR • PELEAS 2D & ELO",
    "badgeColor": "bg-rose-950 text-rose-300 border-rose-800",
    "icon": "🥊",
    "desc": "Peleas arcade 2D en modo PvP Local 2J (teclado compartido WASD vs Flechas) o contra IA (Residente/Especialista/Jefe). Incluye 18 preguntas clínicas de combo, apuestas de combate (BOTE), ranking ELO y enlaces #reto=.",
    "target": "Peleas Arcade, Reflejos & Combos",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": true,
    "modalities": [
      "RM",
      "TC",
      "ECO",
      "RX"
    ]
  },
  {
    "title": "Rad-RPG Chronicles (rot.js)",
    "subtitle": "Roguelike Clínico Procedural • 3 Pisos",
    "file": "rad_rpg_chronicles.html",
    "category": "arcade",
    "modality": "ROGUELIKE CLÍNICO / ROT.JS",
    "badgeColor": "bg-purple-950 text-purple-300 border-purple-800",
    "icon": "⚔️",
    "desc": "Explorador de mazmorras procedurales de 3 pisos impulsado por rot.js (niebla de guerra FOV y respaldo determinista offline). Enfrenta 15 encuentros, jefes y altares clínicos (ALARA, seguridad RM y diagnóstico) con perlas y revisión.",
    "target": "Estrategia, Rol & Aventura JRPG",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "ALARA"
    ]
  },
  {
    "title": "Rad-Survivors",
    "subtitle": "Bullet Hell & Protección Radiológica",
    "file": "rad_survivors_bullet_hell.html",
    "category": "arcade",
    "modality": "FÍSICA MÉDICA",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-800",
    "icon": "☢️",
    "desc": "Juego estilo Vampire Survivors. Sobrevive a oleadas de fotones Compton y radiación dispersa, recoge cristales de dosimetría y equipa blindajes plomados orbitales.",
    "target": "Reflejos, Física & Acción Arcade",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RX"
    ]
  },
  {
    "title": "DICOM Detective",
    "subtitle": "10 Casos Periciales • Arte Canvas & Perlas",
    "file": "dicom_detective_case_files.html",
    "category": "urgency",
    "modality": "AUDITORÍA CLÍNICA",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-800",
    "icon": "⚖️",
    "desc": "Aventura pericial estilo Ace Attorney con 10 casos clínicos ilustrados en canvas. Interroga testimonios, examina estudios DICOM, detecta contradicciones y revisa perlas diagnósticas al cierre.",
    "target": "Peritaje & Diagnóstico Diferencial",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "RX"
    ]
  },
  {
    "title": "Radiology Tycoon",
    "subtitle": "12 Diagnósticos + 6 Eventos de Seguridad",
    "file": "radiology_tycoon_manager.html",
    "category": "simulators",
    "modality": "GESTIÓN CLÍNICA",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-800",
    "icon": "🏥",
    "desc": "Construye y administra tu centro de imagenología: equipa resonadores 3T y TC, gestiona 12 diagnósticos con perlas clínicas y responde 6 eventos de seguridad y Código ACV (preserva rad_tycoon_save).",
    "target": "Estrategia & Dirección Médica",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "RX",
      "ECO"
    ]
  },
  {
    "title": "BI-RADS Detective",
    "subtitle": "10 Casos Mamográficos • Criterios ACR",
    "file": "birads_detective_mammo.html",
    "category": "simulators",
    "modality": "MAMOGRAFÍA",
    "badgeColor": "bg-rose-950 text-rose-300 border-rose-800",
    "icon": "🎀",
    "desc": "Workstation mamográfica con lupa 3X, modo tomosíntesis 3D, caliper y 10 casos estructurados BI-RADS 0–5 con perlas clínicas y revisión de errores offline.",
    "target": "Especialista / Residente",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "Mamografía"
    ]
  },
  {
    "title": "MRI Zone IV: Safety Guard",
    "subtitle": "10 Sujetos • Oficial RM & ASTM F2503",
    "file": "mri_zone4_safety_guard.html",
    "category": "simulators",
    "modality": "RESONANCIA MAGNÉTICA",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-800",
    "icon": "🧲",
    "desc": "Inspección de frontera en Zona IV con 10 sujetos clínicos: detector Ferroguard, validación de implantes ASTM F2503, control de Quench y revisión de errores con perlas.",
    "target": "Tecnólogo / MRSO",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RM",
      "ALARA"
    ]
  },
  {
    "title": "ALARA Master",
    "subtitle": "10 Casos TC • CTDIvol, DLP & mSv",
    "file": "alara_dose_optimizer.html",
    "category": "simulators",
    "modality": "TOMOGRAFÍA COMPUTADA",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-800",
    "icon": "☢️",
    "desc": "Cálculo en vivo de CTDIvol, DLP y dosis efectiva (mSv) en 10 escenarios TC. Simula ruido cuántico, modulación AEC y reconstrucción Deep Learning con perlas y revisión final.",
    "target": "Tecnólogo / Físico Médico",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "ALARA"
    ]
  },
  {
    "title": "Doppler Flow Clinic",
    "subtitle": "10 Casos Dúplex • Espectral & Modo B",
    "file": "doppler_spectral_flow.html",
    "category": "simulators",
    "modality": "ECOGRAFÍA VASCULAR",
    "badgeColor": "bg-blue-950 text-blue-300 border-blue-800",
    "icon": "🌊",
    "desc": "Simulador vascular con 10 escenarios (incluye torsión testicular, flujo portal hepatofugal, FAV y pseudoaneurisma), ángulo θ ≤ 60°, control Nyquist/aliasing, audio pulsátil y revisión clínica.",
    "target": "Ecografista / Residente",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "ECO"
    ]
  },
  {
    "title": "PET-CT SUV Blaster",
    "subtitle": "10 Casos 18F-FDG • Escala Deauville",
    "file": "pet_ct_suv_blaster.html",
    "category": "simulators",
    "modality": "MEDICINA NUCLEAR",
    "badgeColor": "bg-purple-950 text-purple-300 border-purple-800",
    "icon": "✨",
    "desc": "Workstation de fusión TC anatómico + PET metabólico con 10 escenarios (Deauville 2–3, inflamación hiliar y progresión), medición SUVmax por ROI, sonido Geiger y revisión.",
    "target": "Oncología / Medicina Nuclear",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "PET",
      "TC"
    ]
  },
  {
    "title": "Pediatric Rad Patrol",
    "subtitle": "10 Urgencias Infantiles • RX & Triage",
    "file": "pediatric_rad_patrol.html",
    "category": "urgency",
    "modality": "PEDIATRÍA / RX",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-800",
    "icon": "👶",
    "desc": "Triage pediátrico en 10 casos (pila de botón vs moneda, intususcepción, epiglotitis, crup, fractura en tallo verde y signo de doble burbuja) con ilustraciones canvas, perlas y revisión.",
    "target": "Urgencias / Pediatría",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "ECO",
      "ALARA"
    ]
  },
  {
    "title": "Rad-Detective: Medical Clue",
    "subtitle": "Deducción & Diagnóstico Diferencial",
    "file": "rad_clue_akinator.html",
    "category": "arcade",
    "modality": "MULTIMODALIDAD",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-800",
    "icon": "🕵️‍♂️",
    "desc": "Pizarra de detective estilo Clue/Akinator. Interroga fases dinámicas, secuencias de RM y formula acusaciones diagnósticas.",
    "target": "Residentes / Médicos",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "RX",
      "ECO"
    ]
  },
  {
    "title": "Stroke Rush",
    "subtitle": "Código ACV & ASPECTS Master",
    "file": "stroke_aspects_rush.html",
    "category": "urgency",
    "modality": "NEURORADIOLOGÍA",
    "badgeColor": "bg-red-950 text-red-300 border-red-700",
    "icon": "🧠",
    "desc": "Protocolo de Código Ictus contrarreloj. Descarte de hemorragia, cálculo interactivo de las 10 regiones ASPECTS y angio-TC para LVO.",
    "target": "Urgencias / Neurorradiología",
    "isNew": true,
    "maturity": "clasico",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "K-Space Puzzle",
    "subtitle": "10 Desafíos FFT • Espacio K en RM",
    "file": "kspace_mri_puzzle.html",
    "category": "simulators",
    "modality": "FÍSICA RM / FFT",
    "badgeColor": "bg-purple-950 text-purple-300 border-purple-700",
    "icon": "🧩",
    "desc": "Laboratorio de reconstrucción 2D-IFFT con 10 desafíos progresivos (centro vs periferia, SENSE/GRAPPA R=2, spike, Half-Fourier y modo edges_only) con validación inline y revisión.",
    "target": "Física Médica / Tecnólogos",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RM"
    ]
  },
  {
    "title": "Bolus Tracking Master",
    "subtitle": "10 Escenarios • Inyectora Dual & Curvas HU",
    "file": "contrast_bolus_tracker.html",
    "category": "simulators",
    "modality": "TOMOGRAFÍA CONTRASTADA",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-700",
    "icon": "💉",
    "desc": "Simulador de bomba bicabezal (yodo + salino) con 10 protocolos clínicos (disección, portal, páncreas, periférico, ictus y HDB), ROI trigger y revisión de errores.",
    "target": "Tecnólogos / Radiología",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "Chest Silhouette Solver",
    "subtitle": "10 Casos RX Tórax • Felson & Atelectasias",
    "file": "chest_silhouette_solver.html",
    "category": "simulators",
    "modality": "RADIOGRAFÍA DE TÓRAX",
    "badgeColor": "bg-blue-950 text-blue-300 border-blue-700",
    "icon": "🫁",
    "desc": "Consola de lectura de tórax AP y Lateral con 10 casos: signo de la silueta de Felson, colapso lobar (Golden), retroalimentación por los 4 bordes y revisión con perlas.",
    "target": "Medicina Interna / Neumología / Residencia",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX"
    ]
  },
  {
    "title": "MSK Ultrasound Clinic",
    "subtitle": "Tendones & Anisotropía Dinámica",
    "file": "msk_ultrasound_clinic.html",
    "category": "simulators",
    "modality": "ECOGRAFÍA MSK",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-700",
    "icon": "🦴",
    "desc": "Simulador de ecografía musculoesquelética de 18 MHz. Corrección de anisotropía con báscula (Heel-Toe), roturas PASTA, transfixiantes y Power Doppler.",
    "target": "Traumatología / Fisiatría / Radiología",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "ECO"
    ]
  },
  {
    "title": "Cardio-SPECT Polar Map",
    "subtitle": "10 Casos AHA 17 Segmentos • 99mTc-MIBI",
    "file": "cardio_spect_polar_map.html",
    "category": "simulators",
    "modality": "CARDIOLOGÍA NUCLEAR",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-700",
    "icon": "☢️",
    "desc": "Workstation de perfusión miocárdica con 10 casos (DA, LCx, RCA fija, multivaso TID y normal), mapas polares esfuerzo/reposo, SSS/SRS/SDS, Ciné Gated y revisión final.",
    "target": "Cardiología / Medicina Nuclear / Residentes",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "PET"
    ]
  },
  {
    "title": "C-Arm Scatter Shield",
    "subtitle": "Radioprotección Quirúrgica & Simulación Dosimétrica",
    "file": "c_arm_scatter_shield.html",
    "category": "simulators",
    "modality": "FLUOROSCOPÍA / ARCO EN C",
    "badgeColor": "bg-yellow-950 text-yellow-300 border-yellow-700",
    "icon": "🛡️",
    "desc": "Simulador de quirófano en vivo con cálculo de dispersión Compton (1/d²). Tubo bajo vs sobre camilla, faldón plomado, biombo acrílico y dosímetros en tiempo real para todo el equipo.",
    "target": "Cirujanos / Anestesistas / Tecnólogos / Enfermería",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RX"
    ]
  },
  {
    "title": "Don't Call It A Tumor!",
    "subtitle": "Variantes Anatómicas & Lesiones 'No Tocar'",
    "file": "dont_call_it_a_tumor.html",
    "category": "arcade",
    "modality": "MULTIMODALIDAD / ONCOLOGÍA",
    "badgeColor": "bg-purple-950 text-purple-300 border-purple-700",
    "icon": "🛑",
    "desc": "Comité de Tumores interactivo. Identifica y desestima biopsias iatrogénicas en defectos de Stafne, enostosis, lóbulo de la ácigos, miositis osificante y tumores fantasma.",
    "target": "Comité Oncológico / Cirugía / Traumatología / Radiología",
    "isNew": true,
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM"
    ]
  },
  {
    "title": "Rad-Galaga: Photon Defender",
    "subtitle": "Arcade de Física de Rayos X & Artefactos",
    "file": "rad_galaga_photon_defender.html",
    "category": "arcade",
    "modality": "FÍSICA MÉDICA / RETRO ARCADE",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-700",
    "icon": "👾",
    "desc": "Shooter vertical clásico estilo Galaga. Pilota el cañón de ánodo giratorio, modula 50 vs 120 keV, recolecta filtros de aluminio y destruye enjambres de Spikes de K-Space, Aliasing y Quenches magnéticos.",
    "target": "Tecnólogos / Físicos Médicos / Gamers",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "RX",
      "ALARA"
    ]
  },
  {
    "title": "Rad-Racer: Vascular Grand Prix",
    "subtitle": "Carreras de Contraste Yodado & Código Ictus",
    "file": "rad_racer_vascular_grand_prix.html",
    "category": "arcade",
    "modality": "ANGIOGRAFÍA / RETRO RACER",
    "badgeColor": "bg-red-950 text-red-300 border-red-700",
    "icon": "🏎️",
    "desc": "Juego de carreras pseudo-3D estilo OutRun/Rad Racer. Conduce el bólido de contraste por la autopista aórtica a 300 PSI, esquiva placas de ateroma calcificadas y activa el nitro salino para llegar a tiempo a la bifurcación ilíaca.",
    "target": "Hemodinamistas / Urgencias / Gamers",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "Rad-Pinball: The Gantry Wizard",
    "subtitle": "Pinball Electromecánico de Radiología",
    "file": "radiology_pinball_wizard.html",
    "category": "arcade",
    "modality": "FÍSICA MÉDICA / RETRO PINBALL",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-700",
    "icon": "⚡",
    "desc": "Mesa de pinball electromecánica a 60 FPS con física realista. Bumpers de ánodo giratorio de tungsteno, drop targets A-L-A-R-A, pozo de quench magnético 3.0T, rampa de gantry helicoidal y Multi-Ball de 511 keV.",
    "target": "Gamers / Estudiantes / Especialistas",
    "isNew": true,
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "RX",
      "ALARA"
    ]
  },
  {
    "title": "Rad-Man: The PACS Maze",
    "subtitle": "El Pac-Man Clásico de Radiología",
    "file": "rad_pacman_pacs_maze.html",
    "category": "arcade",
    "modality": "SISTEMAS PACS / RETRO ARCADE",
    "badgeColor": "bg-yellow-950 text-yellow-300 border-yellow-700",
    "icon": "🟡",
    "desc": "El clásico juego arcade Pac-Man a 60 FPS. Come todos los paquetes de señal DICOM en el laberinto del servidor PACS, huye de los 4 fantasmas (Ruido Cuántico, Aliasing, Movimiento y Endurecimiento del Haz) y activa los Filtros de Reconstrucción Iterativa (Energizers) para cazarlos.",
    "target": "Gamers / Todo Público / Informática Médica",
    "isNew": true,
    "maturity": "clasico",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "RX"
    ]
  },
  {
    "title": "POCUS Master",
    "subtitle": "10 Casos eFAST • Ventanas de Shock Room",
    "file": "pocus_fast_simulator.html",
    "category": "urgency",
    "modality": "ULTRASONIDO POCUS",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-800",
    "icon": "📡",
    "desc": "Simulador con transductor interactivo en 10 escenarios eFAST (incluye fluido esplenorrenal en cuadrante superior izquierdo), ayuda integrada, perlas y revisión al cierre del turno.",
    "target": "Urgenciólogos / Residentes",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "ECO"
    ]
  },
  {
    "title": "Angio Navigator",
    "subtitle": "Radiología Intervencionista & Hemodinamia",
    "file": "angio_navigator.html",
    "category": "simulators",
    "modality": "INTERVENCIONISMO",
    "badgeColor": "bg-rose-950 text-rose-300 border-rose-800",
    "icon": "🩸",
    "desc": "Navegación de guías y catéteres en árbol vascular coronario y aórtico bajo control fluoroscópico simulado.",
    "target": "Hemodinamistas / Tecnólogos",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC"
    ]
  },
  {
    "title": "Cardio-CT (10 escenarios)",
    "subtitle": "Gating ECG Prospectivo & Retrospectivo",
    "file": "cardio_ct_rhythm.html",
    "category": "simulators",
    "modality": "TOMOGRAFÍA CARDÍACA",
    "badgeColor": "bg-red-950 text-red-300 border-red-800",
    "icon": "❤️",
    "desc": "10 escenarios de TC cardíaca (bradicardia, taquicardia, FA, PVC, bloqueo AV, Triple Rule-Out, Score de Calcio, TAVR, raíz aórtica y stents/CABG) con ondas ECG en vivo, decisión de protocolo, betabloqueo/apnea y perlas.",
    "target": "Cardioradiología / Tecnólogos",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "Artifact Buster",
    "subtitle": "10 Casos TC & RM • Consola de Artefactos",
    "file": "artifact_buster_console.html",
    "category": "simulators",
    "modality": "TC & RM CONSOLA",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-800",
    "icon": "🛠️",
    "desc": "Identifica y corrige 10 artefactos técnicos de RM y TC (aliasing, movimiento, endurecimiento de haz y susceptibilidad) con precisión al primer intento, perlas clínicas y revisión.",
    "target": "Tecnólogos Médicos",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM"
    ]
  },
  {
    "title": "CT Slice Scroller (12 estudios)",
    "subtitle": "12 Estudios Axiales • 168 Cortes & Atlas Real",
    "file": "ct_slice_scroller.html",
    "category": "simulators",
    "modality": "TOMOGRAFÍA COMPUTADA",
    "badgeColor": "bg-blue-950 text-blue-300 border-blue-800",
    "icon": "📑",
    "desc": "Explora 12 estudios axiales de TC (168 cortes procedurales calibrados en UH vía RadPlay.dicom) con atlas comparativo de 6 placas reales, presets WW/WL (teclas 1–6), Scout Z-rail, MCQ balanceado y perlas.",
    "target": "Residentes / Tecnólogos",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC"
    ]
  },
  {
    "title": "Simulador PACS WW/WL (12 casos)",
    "subtitle": "Visor DICOM Offline • 6 TC + 6 RX",
    "file": "simulador_pacs_radiologia.html",
    "category": "simulators",
    "modality": "TOMOGRAFÍA COMPUTADA",
    "badgeColor": "bg-slate-900 text-slate-300 border-slate-700",
    "icon": "🖥️",
    "desc": "Ajusta Window Width (WW) y Window Level (WL) en 12 casos clínicos reales locales (6 TC + 6 RX) con RadPlay.dicom, presets HU, filtros por modalidad, atajos de teclado, perlas y revisión final.",
    "target": "Estudiantes / Tecnólogos",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RX"
    ]
  },
  {
    "title": "Trauma Room",
    "subtitle": "10 Casos Trauma • Lupa & Contrarreloj",
    "file": "trauma_room_spot_the_finding.html",
    "category": "urgency",
    "modality": "URGENCIAS / TRAUMA",
    "badgeColor": "bg-red-950 text-red-300 border-red-800",
    "icon": "🚑",
    "desc": "Detección rápida de hallazgos críticos en 10 casos de trauma (RX y TC) con lupa calibrada, control de falsos positivos/timeouts, guía interactiva y revisión de errores.",
    "target": "Urgencias / Residentes",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC"
    ]
  },
  {
    "title": "Radiology Triage Rush",
    "subtitle": "10 Casos • Protocolo, Contraste & Creatinina",
    "file": "radiology_triage_rush.html",
    "category": "urgency",
    "modality": "GESTIÓN CLÍNICA",
    "badgeColor": "bg-orange-950 text-orange-300 border-orange-800",
    "icon": "⏱️",
    "desc": "Priorización clínica ágil en 10 solicitudes de imagen evaluando urgencia, creatinina, compatibilidad de contraste yodado y seguridad, con perlas y revisión final.",
    "target": "Recepción / Triage",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "ALARA"
    ]
  },
  {
    "title": "RadioPoly Duelo (2–4J + IA + ELO)",
    "subtitle": "Monopoly Clínico • 22 Tarjetas & Apuestas",
    "file": "radiology_monopoly.html",
    "category": "arcade",
    "modality": "MULTIJUGADOR • TABLERO & ELO",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-800",
    "icon": "🎲",
    "desc": "Tablero multijugador para 2–4 jugadores (Hot-Seat o IA R1/R3/Adjunto) con 22 tarjetas clínicas (RX/TC/RM/ECO/PET/ALARA/Contraste), duelos con apuestas, ELO K=24, enlaces #reto= y assets locales offline.",
    "target": "Todos los niveles",
    "maturity": "estandar",
    "multiplayer": true,
    "modalities": [
      "RX",
      "TC",
      "RM",
      "ECO",
      "PET",
      "ALARA"
    ]
  },
  {
    "title": "Radiology Millionaire (45 preg + Duelo 2J)",
    "subtitle": "Escalera 15 Niveles • Duelo 2J/IA & ELO",
    "file": "radiology_millionaire.html",
    "category": "arcade",
    "modality": "MULTIJUGADOR • TRIVIA & ELO",
    "badgeColor": "bg-yellow-950 text-yellow-300 border-yellow-800",
    "icon": "💰",
    "desc": "Banco de 45 preguntas escalonadas (15 Básico / 15 Residente / 15 Adjunto) con 3 comodines (50:50, Público, Adjunto), modo Duelo 2J Hot-Seat o vs IA con apuestas, ranking ELO K=24 y enlaces #reto=.",
    "target": "Estudiantes / Residentes",
    "maturity": "estandar",
    "multiplayer": true,
    "modalities": [
      "RX",
      "TC",
      "RM",
      "ECO",
      "PET",
      "Mamografía",
      "ALARA"
    ]
  },
  {
    "title": "Radiordle (30 términos)",
    "subtitle": "12 Signos Visuales + 18 Términos de 5 Letras",
    "file": "radiordle.html",
    "category": "arcade",
    "modality": "WORDLE MÉDICO",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-800",
    "icon": "🟩",
    "desc": "Juego unificado con 30 términos curados: 12 signos radiológicos visuales (negatoscopio con desenfoque progresivo y pistas) más 18 términos anatómicos de 5 letras fusionados de Rad-Wordle, cada uno con perla clínica.",
    "target": "Todos los niveles",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM"
    ]
  },
  {
    "title": "Imaging TD ALARA",
    "subtitle": "Tower Defense • 8 Olas & Seguridad RM",
    "file": "imaging_tower_defense.html",
    "category": "arcade",
    "modality": "ESTRATEGIA",
    "badgeColor": "bg-indigo-950 text-indigo-300 border-indigo-800",
    "icon": "🏰",
    "desc": "Defiende el servicio a través de 8 olas progresivas (Rayos X, Compton, Pediatría, Movimiento, Endurecimiento, Zipper RF, Proyectil Ferromagnético y Crisis ALARA/Quench) con 23 preguntas y perlas de radioprotección.",
    "target": "Arcade / Estrategia",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "ALARA",
      "RX",
      "TC",
      "RM"
    ]
  },
  {
    "title": "Rad-Sweeper",
    "subtitle": "Zonas RM I–IV • 15 Pistas & Check RM",
    "file": "rad_sweeper_buscaminas.html",
    "category": "arcade",
    "modality": "BUSCAMINAS",
    "badgeColor": "bg-amber-950 text-amber-300 border-amber-800",
    "icon": "💣",
    "desc": "Buscaminas táctico de artefactos y riesgos ferromagnéticos (Zonas RM I–IV) con chording, 15 perlas clínicas integradas, quiz interactivo Check RM y revisión final de errores.",
    "target": "Arcade / Lógica",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RM",
      "ALARA"
    ]
  },
  {
    "title": "Radiology Orders Chef",
    "subtitle": "18 Órdenes Clínicas • 6 Modalidades",
    "file": "radiology_orders_chef.html",
    "category": "arcade",
    "modality": "TIME MANAGEMENT",
    "badgeColor": "bg-rose-950 text-rose-300 border-rose-800",
    "icon": "👨‍🍳",
    "desc": "Prepara 18 órdenes clínicas contrarreloj (RX, TC, RM, ECO, Mamografía y Angio) validando contraste y chequeos de seguridad (ALARA, renal, alergia y metal) con imágenes locales offline y perlas.",
    "target": "Arcade / Agilidad",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM",
      "ECO",
      "Mamografía"
    ]
  },
  {
    "title": "Radiology Tile Match",
    "subtitle": "18 Pares Reales • Parejas Clínicas & Bandeja ×3",
    "file": "radiology_tile_match_medica.html",
    "category": "arcade",
    "modality": "PUZZLE",
    "badgeColor": "bg-purple-950 text-purple-300 border-purple-800",
    "icon": "🧩",
    "desc": "Empareja 18 imágenes radiológicas reales locales offline en modo Parejas Clínicas (6/9/12) o Bandeja ×3 clásica. Incluye Atlas de 18 hallazgos, perlas inmediatas, revisión de fallos y enlaces #reto=.",
    "target": "Arcade / Casual",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM",
      "ECO"
    ]
  },
  {
    "title": "Rad-Bubble",
    "subtitle": "Bubble Shooter • TC, RM, RX, ECO & PET",
    "file": "rad_puzzle_bobble.html",
    "category": "arcade",
    "modality": "BUBBLE SHOOTER",
    "badgeColor": "bg-cyan-950 text-cyan-300 border-cyan-800",
    "icon": "🫧",
    "desc": "Dispara burbujas de modalidades médicas reales (TC, RM T2, RX, ECO y PET) emparejando grupos de colores, 100% offline con assets locales y kit Rad-Play.",
    "target": "Arcade / Casual",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RM",
      "RX",
      "ECO",
      "PET"
    ]
  },
  {
    "title": "Memorice de Resonancia",
    "subtitle": "Pares de Secuencias T1, T2 & FLAIR",
    "file": "memory_game.html",
    "category": "arcade",
    "modality": "MEMORICE",
    "badgeColor": "bg-slate-900 text-slate-300 border-slate-700",
    "icon": "🧠",
    "desc": "Encuentra las parejas de secuencias de resonancia magnética correlacionando contraste de líquidos y grasa.",
    "target": "Estudiantes / Principiantes",
    "maturity": "clasico",
    "multiplayer": false,
    "modalities": [
      "RM"
    ]
  },
  {
    "title": "Sopa de Letras Radiológica",
    "subtitle": "Grilla 12×12 • 24 Términos & Mini-Quiz",
    "file": "sopa_letras_radiologia.html",
    "category": "arcade",
    "modality": "SOPA DE LETRAS",
    "badgeColor": "bg-slate-900 text-slate-300 border-slate-700",
    "icon": "🔤",
    "desc": "Sopa de letras 12×12 con selección por arrastre o doble clic y 24 términos curados en 4 categorías (más Mix de Guardia de 8), definición y perla clínica por término y mini-quiz final de 3 preguntas.",
    "target": "Estudiantes",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM",
      "ECO"
    ]
  },
  {
    "title": "RadAnatomía Arcade",
    "subtitle": "Mini Juegos Anatómicos",
    "file": "rad_anatomia_arcade.html",
    "category": "arcade",
    "modality": "ANATOMÍA",
    "badgeColor": "bg-emerald-950 text-emerald-300 border-emerald-800",
    "icon": "🦴",
    "desc": "Identificación anatómica veloz de estructuras óseas y viscerales con acceso directo al Hub Rad-Play (preserva rad_arcade_exp y rad_best_triage).",
    "target": "Estudiantes",
    "maturity": "destacado",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM"
    ]
  },
  {
    "title": "RadCompare Arcade",
    "subtitle": "Comparación de Exámenes Médicos",
    "file": "rad_comparativa_arcade.html",
    "category": "arcade",
    "modality": "COMPARATIVA",
    "badgeColor": "bg-blue-950 text-blue-300 border-blue-800",
    "icon": "⚖️",
    "desc": "Detecta diferencias entre estudios previos y actuales de control.",
    "target": "Residentes",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC"
    ]
  },
  {
    "title": "Árbol Vascular (12 circuitos)",
    "subtitle": "Perfusión Arterial & Angiograma SVG • 12 Circuitos",
    "file": "rad_games_lab.html",
    "category": "arcade",
    "modality": "ANATOMÍA VASCULAR / PUZZLE",
    "badgeColor": "bg-rose-950 text-rose-300 border-rose-800",
    "icon": "🩸",
    "desc": "Rota segmentos y diagnostica ramas clave en 12 circuitos vasculares interactivos (Arco Aórtico, Willis, Celíaco, Coronarias, Renales, AMS, Iliofemoral, Carótidas, Vertebrobasilar, Porto-Espleno-Mesentérico, Pulmonares y Miembro Superior) con perlas clínicas.",
    "target": "Estudiantes / Anatomía Vascular",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "TC",
      "RX"
    ]
  },
  {
    "title": "Arcade de Guardia",
    "subtitle": "Micro-Drills de Radiología • 24 Perlas",
    "file": "mini_games_arcade.html",
    "category": "arcade",
    "modality": "COLECCIÓN",
    "badgeColor": "bg-slate-900 text-slate-300 border-slate-700",
    "icon": "🕹️",
    "desc": "Colección arcade de micro-drills clínicos (Serpiente del Catéter Vascular, Triage de Artefactos y Bolus Tracking/reacción) con 24 perlas radiológicas y revisión integrada.",
    "target": "Todos los niveles",
    "maturity": "estandar",
    "multiplayer": false,
    "modalities": [
      "RX",
      "TC",
      "RM",
      "ECO"
    ]
  },
  {
    "title": "Radiopaedia Downloader (MD)",
    "subtitle": "Reporte de Casos en Markdown",
    "file": "radiopaedia_downloader_tool.html",
    "category": "tools",
    "modality": "UTILIDAD WEB",
    "badgeColor": "bg-slate-900 text-slate-400 border-slate-800",
    "icon": "📥",
    "desc": "Extractor de casos clínicos de Radiopaedia para generar documentación de estudio en formato Markdown (interfaz 100% offline con kit Rad-Play).",
    "target": "Docencia / Estudio",
    "maturity": "herramienta",
    "multiplayer": false,
    "modalities": []
  },
  {
    "title": "Radiopaedia Downloader (JSON)",
    "subtitle": "Exportador de Casos en JSON",
    "file": "radiopaedia_downloader_tool_json.html",
    "category": "tools",
    "modality": "UTILIDAD DATOS",
    "badgeColor": "bg-slate-900 text-slate-400 border-slate-800",
    "icon": "📊",
    "desc": "Herramienta técnica para exportar casos estructurados de Radiopaedia en esquemas JSON (interfaz 100% offline con kit Rad-Play).",
    "target": "Desarrollo / Datos",
    "maturity": "herramienta",
    "multiplayer": false,
    "modalities": []
  },
  {
    "title": "MRIMaster Downloader",
    "subtitle": "Extractor de Protocolos RM (JSON)",
    "file": "mrimaster_downloader_tool_json.html",
    "category": "tools",
    "modality": "UTILIDAD DATOS",
    "badgeColor": "bg-slate-900 text-slate-400 border-slate-800",
    "icon": "💾",
    "desc": "Descarga protocolos y secuencias de resonancia magnética organizadas desde MRIMaster (interfaz 100% offline con kit Rad-Play).",
    "target": "Protocolos / Tecnólogos",
    "maturity": "herramienta",
    "multiplayer": false,
    "modalities": [
      "RM"
    ]
  }
];

if (typeof window !== "undefined") {
  window.GAMES_DATABASE = GAMES_DATABASE;
  window.RADPLAY_CATALOG = GAMES_DATABASE;
}
if (typeof globalThis !== "undefined") {
  globalThis.GAMES_DATABASE = GAMES_DATABASE;
  globalThis.RADPLAY_CATALOG = GAMES_DATABASE;
}
