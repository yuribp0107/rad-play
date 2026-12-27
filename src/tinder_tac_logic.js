export const GAME_DURATION_SECONDS = 60;
export const SWIPE_THRESHOLD_PX = 100;

export const CT_ITEMS = [
  // === 6 REAL LOCAL HD CT WINDOW IMAGES ===
  {
    id: 'ct_win_pulmon',
    deck: 'windows',
    name: 'Ventana Pulmonar',
    region: 'Tórax · Parénquima',
    params: 'WW 1500 · WL -600 UH',
    imageUrl: './src/assets/images/ct_ventana_pulmonar_1797551591903.jpg',
    imgFilter: '',
    distractors: [
      { label: 'Ventana Mediastino', detail: 'WW 350 · WL +40 UH' },
      { label: 'Ventana Ósea', detail: 'WW 2500 · WL +500 UH' },
    ],
  },
  {
    id: 'ct_win_mediastino',
    deck: 'windows',
    name: 'Ventana Mediastino',
    region: 'Tórax · Partes Blandas',
    params: 'WW 350 · WL +40 UH',
    imageUrl: './src/assets/images/ct_ventana_mediastino_1797551591474.jpg',
    imgFilter: '',
    distractors: [
      { label: 'Ventana Pulmonar', detail: 'WW 1500 · WL -600 UH' },
      { label: 'Ventana Abdominal', detail: 'WW 400 · WL +50 UH' },
    ],
  },
  {
    id: 'ct_win_osea',
    deck: 'windows',
    name: 'Ventana Ósea',
    region: 'Columna · Esqueleto',
    params: 'WW 2500 · WL +500 UH',
    imageUrl: './src/assets/images/ct_ventana_osea_1797551593782.jpg',
    imgFilter: '',
    distractors: [
      { label: 'Ventana Pulmonar', detail: 'WW 1500 · WL -600 UH' },
      { label: 'Ventana Subdural', detail: 'WW 200 · WL +75 UH' },
    ],
  },
  {
    id: 'ct_win_cerebro',
    deck: 'windows',
    name: 'Ventana Cerebral',
    region: 'Encéfalo · Parénquima',
    params: 'WW 80 · WL +40 UH',
    imageUrl: './src/assets/images/ct_ventana_cerebro_1797551592523.jpg',
    imgFilter: 'contrast(1.16) brightness(1.04)',
    distractors: [
      { label: 'Ventana Subdural', detail: 'WW 200 · WL +75 UH' },
      { label: 'Ventana Ósea', detail: 'WW 2500 · WL +500 UH' },
    ],
  },
  {
    id: 'ct_win_abdomen',
    deck: 'windows',
    name: 'Ventana Abdominal',
    region: 'Abdomen · Vísceras',
    params: 'WW 400 · WL +50 UH',
    imageUrl: './src/assets/images/ct_ventana_abdomen_1797551594445.jpg',
    imgFilter: '',
    distractors: [
      { label: 'Ventana Mediastino', detail: 'WW 350 · WL +40 UH' },
      { label: 'Ventana Cerebral', detail: 'WW 80 · WL +40 UH' },
    ],
  },
  {
    id: 'ct_win_subdural',
    deck: 'windows',
    name: 'Ventana Subdural',
    region: 'Cráneo · Trauma TEC',
    params: 'WW 200 · WL +75 UH',
    imageUrl: './src/assets/images/ct_ventana_subdural_1797551593953.jpg',
    imgFilter: 'brightness(0.72) contrast(0.84)',
    distractors: [
      { label: 'Ventana Cerebral', detail: 'WW 80 · WL +40 UH' },
      { label: 'Ventana Ósea', detail: 'WW 2500 · WL +500 UH' },
    ],
  },

  // === 6 PLANOS & RECONSTRUCCIONES MPR / 3D ===
  {
    id: 'ct_sec_axial',
    deck: 'sections',
    name: 'Corte Axial (Transversal)',
    region: 'Plano Transversal Z',
    params: 'Divide Superior ↔ Inferior · Vista podálica',
    svgType: 'sec_axial',
    distractors: [
      { label: 'Reconstrucción Coronal', detail: 'Plano Frontal Y · Anterior ↔ Posterior' },
      { label: 'Reconstrucción Sagital', detail: 'Plano Mediano X · Derecha ↔ Izquierda' },
    ],
  },
  {
    id: 'ct_sec_coronal',
    deck: 'sections',
    name: 'Reconstrucción Coronal',
    region: 'Plano Frontal Y',
    params: 'MPR Isotrópico · Anterior ↔ Posterior',
    svgType: 'sec_coronal',
    distractors: [
      { label: 'Corte Axial (Transversal)', detail: 'Plano Transversal Z · Vista podálica' },
      { label: 'Reconstrucción Sagital', detail: 'Perfil de columna · Plano Mediano X' },
    ],
  },
  {
    id: 'ct_sec_sagital',
    deck: 'sections',
    name: 'Reconstrucción Sagital',
    region: 'Plano Mediano X',
    params: 'MPR Isotrópico · Perfil espinal',
    svgType: 'sec_sagital',
    distractors: [
      { label: 'Reconstrucción Coronal', detail: 'Plano Frontal Y · Hilios y riñones' },
      { label: 'Volume Rendering (VR 3D)', detail: 'Mapa de color y opacidad 3D' },
    ],
  },
  {
    id: 'ct_sec_mip',
    deck: 'sections',
    name: 'Proyección MIP',
    region: 'Máxima Intensidad',
    params: 'Vóxel de mayor UH · Angio-TC vascular',
    svgType: 'sec_mip',
    distractors: [
      { label: 'Proyección MinIP', detail: 'Mínima Intensidad · Vía aérea (-1000 UH)' },
      { label: 'Volume Rendering (VR 3D)', detail: 'Volumen tridimensional sombreado' },
    ],
  },
  {
    id: 'ct_sec_minip',
    deck: 'sections',
    name: 'Proyección MinIP',
    region: 'Mínima Intensidad',
    params: 'Menor UH · Tráquea y bronquios (-1000 UH)',
    svgType: 'sec_minip',
    distractors: [
      { label: 'Proyección MIP', detail: 'Máxima Intensidad · Vasos contrastados' },
      { label: 'Reconstrucción Coronal', detail: 'MPR estándar toracoabdominal' },
    ],
  },
  {
    id: 'ct_sec_vr3d',
    deck: 'sections',
    name: 'Volume Rendering (VR 3D)',
    region: 'Volumen Tridimensional',
    params: 'Mapa de color + opacidad por rango UH',
    svgType: 'sec_vr3d',
    distractors: [
      { label: 'Proyección MIP', detail: 'Máxima Intensidad en escala de grises' },
      { label: 'Reconstrucción Sagital', detail: 'Plano Mediano 2D isotrópico' },
    ],
  },

  // === 6 FASES DE CONTRASTE YODADO EV ===
  {
    id: 'ct_fase_basal',
    deck: 'contrast',
    contrastTiming: 'early',
    name: 'Fase Basal (Sin Contraste)',
    region: '0 s · Pre-Inyección',
    params: 'Aorta ~45 UH · Sin yodo EV',
    svgType: 'fase_basal',
    distractors: [
      { label: 'Fase Venosa Portal', detail: '65–75 s · Hígado y porta brillantes' },
      { label: 'Fase Arterial Precoz', detail: '20–25 s · Aorta ~340 UH' },
    ],
  },
  {
    id: 'ct_fase_arterial',
    deck: 'contrast',
    contrastTiming: 'early',
    name: 'Fase Arterial Precoz',
    region: '20–25 s · Angio-TC',
    params: 'Aorta ~340 UH · Porta aún oscura',
    svgType: 'fase_arterial',
    distractors: [
      { label: 'Fase Venosa Portal', detail: '65–75 s · Realce hepático máximo' },
      { label: 'Fase Excretora (Uro-TC)', detail: '5–10 min · Contraste en pelvis renal' },
    ],
  },
  {
    id: 'ct_fase_corticomedular',
    deck: 'contrast',
    contrastTiming: 'early',
    name: 'Fase Corticomedular',
    region: '35–40 s · Arterial Tardía',
    params: 'Corteza brillante · Médula oscura · Bazo atigrado',
    svgType: 'fase_corticomedular',
    distractors: [
      { label: 'Fase Nefrográfica', detail: '90–100 s · Corteza = Médula homogénea' },
      { label: 'Fase Basal (Sin Contraste)', detail: '0 s · Atenuación nativa sin yodo' },
    ],
  },
  {
    id: 'ct_fase_portal',
    deck: 'contrast',
    contrastTiming: 'late',
    name: 'Fase Venosa Portal',
    region: '65–75 s · Estándar Abdominal',
    params: 'Porta ~180 UH · Máximo realce hepático homogéneo',
    svgType: 'fase_portal',
    distractors: [
      { label: 'Fase Arterial Precoz', detail: '20–25 s · Solo aorta hiperdensa' },
      { label: 'Fase Excretora (Uro-TC)', detail: '5–10 min · Cálices >600 UH' },
    ],
  },
  {
    id: 'ct_fase_nefrografica',
    deck: 'contrast',
    contrastTiming: 'late',
    name: 'Fase Nefrográfica',
    region: '90–100 s · Parénquima Renal',
    params: 'Corteza = Médula (~150 UH) · Sin excreción',
    svgType: 'fase_nefrografica',
    distractors: [
      { label: 'Fase Corticomedular', detail: '35–40 s · Corteza brillante y médula oscura' },
      { label: 'Fase Excretora (Uro-TC)', detail: '5–10 min · Contraste en uréteres' },
    ],
  },
  {
    id: 'ct_fase_excretora',
    deck: 'contrast',
    contrastTiming: 'late',
    name: 'Fase Excretora (Uro-TC)',
    region: '5–10 min · Tardía',
    params: 'Cálices y pelvis renal >600 UH · Lavado vascular',
    svgType: 'fase_excretora',
    distractors: [
      { label: 'Fase Nefrográfica', detail: '90–100 s · Sin contraste en pelvis renal' },
      { label: 'Fase Arterial Precoz', detail: '20–25 s · Aorta hiperdensa' },
    ],
  },
];

export const CT_MODES = {
  verify: {
    id: 'verify',
    name: 'Todo TAC (Match)',
    shortDesc: 'Ventanas HD, Planos MPR y Fases EV',
    leftChoice: { key: 'left', shortLabel: 'FALSO', fullLabel: 'No coincide', stamp: 'FALSO' },
    rightChoice: { key: 'right', shortLabel: 'MATCH', fullLabel: 'Sí coincide', stamp: 'MATCH' },
  },
  windows: {
    id: 'windows',
    name: 'Ventanas HD (WW/WL)',
    shortDesc: 'Solo 6 placas TC reales de ventanas',
    leftChoice: { key: 'left', shortLabel: 'FALSO', fullLabel: 'Ventana incorrecta', stamp: 'FALSO' },
    rightChoice: { key: 'right', shortLabel: 'MATCH', fullLabel: 'Ventana correcta', stamp: 'MATCH' },
  },
  contrast: {
    id: 'contrast',
    name: 'Fases: Precoz vs Tardía',
    shortDesc: 'Cronología del bolo yodado (0–40s vs ≥65s)',
    leftChoice: { key: 'left', shortLabel: '0–40 s', fullLabel: 'Basal / Arterial', stamp: '0–40 s' },
    rightChoice: { key: 'right', shortLabel: '≥ 65 s', fullLabel: 'Portal / Tardía', stamp: '≥ 65 s' },
  },
};

function buildVerifyCardsFrom(items) {
  const cards = [];
  items.forEach((item) => {
    cards.push({
      id: `${item.id}__true_main`,
      sourceId: item.id,
      deck: item.deck,
      imageUrl: item.imageUrl || null,
      imgFilter: item.imgFilter || '',
      svgType: item.svgType || null,
      cardTitle: item.name,
      cardSubtitle: item.params,
      expectedDirection: 'right',
      expectedLabel: `Match · ${item.name}`,
      reviewTitle: item.name,
      reviewDetail: `Sí era ${item.name}`,
    });
    cards.push({
      id: `${item.id}__true_region`,
      sourceId: item.id,
      deck: item.deck,
      imageUrl: item.imageUrl || null,
      imgFilter: item.imgFilter || '',
      svgType: item.svgType || null,
      cardTitle: item.name,
      cardSubtitle: item.region,
      expectedDirection: 'right',
      expectedLabel: `Match · ${item.name}`,
      reviewTitle: item.name,
      reviewDetail: `Sí era ${item.name}`,
    });
    item.distractors.forEach((dist, idx) => {
      cards.push({
        id: `${item.id}__false_${idx}`,
        sourceId: item.id,
        deck: item.deck,
        imageUrl: item.imageUrl || null,
        imgFilter: item.imgFilter || '',
        svgType: item.svgType || null,
        cardTitle: dist.label,
        cardSubtitle: dist.detail,
        expectedDirection: 'left',
        expectedLabel: `Falso · Era ${item.name}`,
        reviewTitle: `${item.name} (decía "${dist.label}")`,
        reviewDetail: `Era ${item.name}`,
      });
    });
  });
  return cards;
}

export function buildCtDeck(modeId = 'verify', items = CT_ITEMS) {
  if (modeId === 'windows') {
    const windowItems = items.filter((item) => item.deck === 'windows');
    return buildVerifyCardsFrom(windowItems);
  }

  if (modeId === 'contrast') {
    const contrastItems = items.filter((item) => item.deck === 'contrast');
    return contrastItems.map((item) => ({
      id: `${item.id}__timing`,
      sourceId: item.id,
      deck: item.deck,
      imageUrl: null,
      imgFilter: '',
      svgType: item.svgType,
      cardTitle: 'Corte Abdominal Contrastado',
      cardSubtitle: '¿Fase temprana (0–40 s) o venosa/tardía (≥65 s)?',
      expectedDirection: item.contrastTiming === 'early' ? 'left' : 'right',
      expectedLabel: item.contrastTiming === 'early' ? `0–40 s · ${item.name}` : `≥ 65 s · ${item.name}`,
      reviewTitle: item.name,
      reviewDetail: item.region,
    }));
  }

  return buildVerifyCardsFrom(items);
}

export function shuffleDeck(cards, rng = Math.random, avoidSourceId = null) {
  const deck = cards.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  for (let i = 1; i < deck.length; i++) {
    if (deck[i].sourceId === deck[i - 1].sourceId) {
      const swapIdx = deck.findIndex(
        (c, idx) => idx > i && c.sourceId !== deck[i - 1].sourceId
      );
      if (swapIdx !== -1) {
        [deck[i], deck[swapIdx]] = [deck[swapIdx], deck[i]];
      }
    }
  }
  if (avoidSourceId && deck.length > 1 && deck[0].sourceId === avoidSourceId) {
    const swapIdx = deck.findIndex((c, idx) => idx > 0 && c.sourceId !== avoidSourceId);
    if (swapIdx !== -1) {
      [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
    }
  }
  return deck;
}

export function createRunState(modeId = 'verify', durationSeconds = GAME_DURATION_SECONDS, rng = Math.random) {
  const safeMode = CT_MODES[modeId] ? modeId : 'verify';
  const baseCards = buildCtDeck(safeMode);
  const deck = shuffleDeck(baseCards, rng);
  return {
    phase: 'playing',
    modeId: safeMode,
    durationSeconds,
    timeLeft: durationSeconds,
    score: 0,
    errors: 0,
    streak: 0,
    maxStreak: 0,
    baseCards,
    deck,
    deckIndex: 0,
    missedCards: [],
  };
}

export function getCurrentCard(state) {
  if (!state || !state.deck || state.deck.length === 0) return null;
  return state.deck[state.deckIndex] || null;
}

export function getUpcomingCards(state, count = 2) {
  if (!state || !state.deck) return [];
  const list = [];
  for (let offset = 1; offset <= count; offset++) {
    const idx = state.deckIndex + offset;
    if (idx < state.deck.length) list.push(state.deck[idx]);
  }
  return list;
}

export function evaluateDecision(state, direction, rng = Math.random) {
  const card = getCurrentCard(state);
  if (!card || state.phase !== 'playing') {
    return { nextState: state, outcome: null };
  }

  const chosenDir = direction === 'left' ? 'left' : 'right';
  const isCorrect = chosenDir === card.expectedDirection;

  const nextScore = isCorrect ? state.score + 1 : state.score;
  const nextErrors = isCorrect ? state.errors : state.errors + 1;
  const nextStreak = isCorrect ? state.streak + 1 : 0;
  const nextMaxStreak = Math.max(state.maxStreak, nextStreak);
  const nextMissed = isCorrect
    ? state.missedCards
    : [...state.missedCards, { ...card, chosenDir }];

  let nextDeck = state.deck;
  let nextIndex = state.deckIndex + 1;
  if (nextIndex >= nextDeck.length) {
    nextDeck = shuffleDeck(state.baseCards, rng, card.sourceId);
    nextIndex = 0;
  }

  return {
    nextState: {
      ...state,
      score: nextScore,
      errors: nextErrors,
      streak: nextStreak,
      maxStreak: nextMaxStreak,
      deck: nextDeck,
      deckIndex: nextIndex,
      missedCards: nextMissed,
    },
    outcome: {
      isCorrect,
      direction: chosenDir,
      expectedDirection: card.expectedDirection,
      expectedLabel: card.expectedLabel,
      card,
    },
  };
}

export function tickTimer(state) {
  if (state.phase !== 'playing') return state;
  if (state.timeLeft <= 1) {
    return { ...state, timeLeft: 0, phase: 'gameover' };
  }
  return { ...state, timeLeft: state.timeLeft - 1 };
}

export function evaluateDragRelease(offsetX, threshold = SWIPE_THRESHOLD_PX) {
  if (offsetX > threshold) return 'right';
  if (offsetX < -threshold) return 'left';
  return null;
}

export function getDragOverlayOpacity(offsetX, side, isDragging, threshold = SWIPE_THRESHOLD_PX) {
  if (!isDragging || threshold <= 0) return 0;
  if (side === 'left' && offsetX < 0) return Math.min(Math.abs(offsetX) / threshold, 0.85);
  if (side === 'right' && offsetX > 0) return Math.min(offsetX / threshold, 0.85);
  return 0;
}

export function computeResults(state) {
  const totalAnswered = state.score + state.errors;
  const accuracy = totalAnswered > 0 ? Math.round((state.score / totalAnswered) * 100) : 0;

  let rankTitle = 'Ojo en Calentamiento';
  if (state.score >= 24 && accuracy >= 88) {
    rankTitle = 'Maestro de Tomografía';
  } else if (state.score >= 15 && accuracy >= 80) {
    rankTitle = 'Residente Destacado';
  } else if (state.score >= 8 && accuracy >= 65) {
    rankTitle = 'Lectura Ágil';
  }

  return {
    score: state.score,
    errors: state.errors,
    totalAnswered,
    accuracy,
    maxStreak: state.maxStreak,
    rankTitle,
  };
}

export function isNewBestRecord(prevBest, results) {
  if (!prevBest) return results.score > 0;
  if (results.score > prevBest.score) return true;
  if (results.score === prevBest.score && results.accuracy > prevBest.accuracy) return true;
  return false;
}
