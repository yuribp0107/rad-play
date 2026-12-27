export const GAME_DURATION_SECONDS = 60;
export const SWIPE_THRESHOLD_PX = 100;

export const RX_ITEMS = [
  {
    id: 'rx_torax_pa',
    name: 'Tórax PA',
    region: 'Tórax',
    projection: 'Posteroanterior (PA)',
    centralRay: 'RC perpendicular a T7 · DFRI 180 cm',
    axisType: 'frontal',
    protocolType: 'standard',
    imageUrl: './src/assets/images/rx_torax_pa_1797550908198.jpg',
    distractors: [
      { label: 'Tórax Lateral Izq.', detail: 'Lateral estricto · espacio retroesternal' },
      { label: 'Abdomen Simple AP', detail: 'Supino · crestas ilíacas (L4)' },
    ],
  },
  {
    id: 'rx_mano_pa',
    name: 'Mano PA',
    region: 'Extremidad Superior',
    projection: 'Posteroanterior (PA)',
    centralRay: 'RC perpendicular a 3.ª articulación MCF',
    axisType: 'frontal',
    protocolType: 'standard',
    imageUrl: './src/assets/images/rx_mano_pa_1797550907919.jpg',
    distractors: [
      { label: 'Mano Oblicua 45°', detail: 'PA Oblicua 45° (en abanico)' },
      { label: 'Tobillo Mortaja', detail: 'AP Rot. Interna 15°–20°' },
    ],
  },
  {
    id: 'rx_craneo_lat',
    name: 'Cráneo Lateral',
    region: 'Cráneo',
    projection: 'Lateral estricto (Perfil)',
    centralRay: 'RC 5 cm superior al CAE',
    axisType: 'lateral_oblique',
    protocolType: 'standard',
    imageUrl: './src/assets/images/rx_craneo_lat_1797550908114.jpg',
    distractors: [
      { label: 'Proyección de Towne', detail: 'AP Axial · 30° Caudal' },
      { label: 'Proyección de Waters', detail: 'Occipitomentoniana · LOM 37°' },
    ],
  },
  {
    id: 'rx_abdomen_ap',
    name: 'Abdomen Simple AP',
    region: 'Abdomen',
    projection: 'Anteroposterior (Supino)',
    centralRay: 'RC perpendicular a crestas ilíacas (L4)',
    axisType: 'frontal',
    protocolType: 'standard',
    imageUrl: './src/assets/images/rx_abdomen_ap_1797550908837.jpg',
    distractors: [
      { label: 'Tórax PA', detail: 'Posteroanterior · DFRI 180 cm' },
      { label: 'Col. Cervical Lateral', detail: 'Lateral bipedestación · C1–T1' },
    ],
  },
  {
    id: 'rx_waters_spn',
    name: 'Proyección de Waters',
    region: 'Senos Paranasales',
    projection: 'Occipitomentoniana (PA)',
    centralRay: 'RC emergiendo en acantión · LOM 37°',
    axisType: 'frontal',
    protocolType: 'special',
    imageUrl: './src/assets/images/rx_waters_spn_1797550908648.jpg',
    distractors: [
      { label: 'Proyección de Towne', detail: 'AP Axial · 30° Caudal' },
      { label: 'Cráneo Lateral', detail: 'Lateral estricto · silla turca' },
    ],
  },
  {
    id: 'rx_hombro_ap',
    name: 'Hombro AP (Rot. Ext.)',
    region: 'Cintura Escapular',
    projection: 'AP Rotación Externa',
    centralRay: 'RC 2,5 cm bajo apófisis coracoides',
    axisType: 'frontal',
    protocolType: 'special',
    imageUrl: './src/assets/images/rx_hombro_ap_1797550910400.jpg',
    distractors: [
      { label: 'Hombro en Y Escapular', detail: 'Lateral escapular · Neer 45°–60° OAA' },
      { label: 'Tobillo Mortaja', detail: 'AP Rot. Interna 15°–20°' },
    ],
  },
  {
    id: 'proj_towne',
    name: 'Proyección de Towne',
    region: 'Cráneo / Occipital',
    projection: 'AP Axial · 30° Caudal',
    centralRay: 'RC 30° caudal a LOM · 6 cm sobre glabela',
    axisType: 'frontal',
    protocolType: 'special',
    imageUrl: './src/assets/images/proj_towne.jpg',
    distractors: [
      { label: 'Proyección de Waters', detail: 'Occipitomentoniana · senos maxilares' },
      { label: 'Cráneo Lateral', detail: 'Perfil estricto · silla turca' },
    ],
  },
  {
    id: 'proj_torax_lat',
    name: 'Tórax Lateral Izq.',
    region: 'Tórax',
    projection: 'Lateral Izquierdo · 180 cm',
    centralRay: 'RC perpendicular a T7 en línea medioaxilar',
    axisType: 'lateral_oblique',
    protocolType: 'standard',
    imageUrl: './src/assets/images/proj_torax_lat.jpg',
    distractors: [
      { label: 'Tórax PA', detail: 'Posteroanterior · clavículas equidistantes' },
      { label: 'Col. Cervical Lateral', detail: 'Lateral bipedestación · RC a C4' },
    ],
  },
  {
    id: 'proj_mano_oblicua',
    name: 'Mano Oblicua 45°',
    region: 'Extremidad Superior',
    projection: 'PA Oblicua 45° (Abanico)',
    centralRay: 'RC perpendicular a 3.ª articulación MCF',
    axisType: 'lateral_oblique',
    protocolType: 'special',
    imageUrl: './src/assets/images/proj_mano_oblicua.jpg',
    distractors: [
      { label: 'Mano PA', detail: 'Posteroanterior plana sin rotación' },
      { label: 'Hombro AP (Rot. Ext.)', detail: 'Troquíter de perfil lateral' },
    ],
  },
  {
    id: 'proj_cervical_lat',
    name: 'Col. Cervical Lateral',
    region: 'Columna Cervical',
    projection: 'Lateral Bipedestación · 180 cm',
    centralRay: 'RC horizontal dirigido a C4',
    axisType: 'lateral_oblique',
    protocolType: 'standard',
    imageUrl: './src/assets/images/proj_cervical_lat.jpg',
    distractors: [
      { label: 'Cráneo Lateral', detail: 'RC 5 cm superior al CAE' },
      { label: 'Tórax Lateral Izq.', detail: 'RC a T7 · espacio retroesternal' },
    ],
  },
  {
    id: 'proj_tobillo_mortaja',
    name: 'Tobillo Mortaja',
    region: 'Extremidad Inferior',
    projection: 'AP Rot. Interna 15°–20°',
    centralRay: 'RC equidistante entre ambos maléolos',
    axisType: 'lateral_oblique',
    protocolType: 'special',
    imageUrl: './src/assets/images/proj_tobillo_mortaja.jpg',
    distractors: [
      { label: 'Mano Oblicua 45°', detail: 'PA Oblicua 45° · metacarpianos' },
      { label: 'Hombro AP (Rot. Ext.)', detail: 'Cabeza humeral despejada' },
    ],
  },
  {
    id: 'proj_hombro_y',
    name: 'Hombro en Y Escapular',
    region: 'Cintura Escapular',
    projection: 'Lateral Escapular (Neer / Outlet)',
    centralRay: 'RC tangencial al cuerpo escapular (45°–60° OAA)',
    axisType: 'lateral_oblique',
    protocolType: 'special',
    imageUrl: './src/assets/images/proj_hombro_y.jpg',
    distractors: [
      { label: 'Hombro AP (Rot. Ext.)', detail: 'AP Rotación Externa · troquíter' },
      { label: 'Tórax Lateral Izq.', detail: 'Esternón de perfil · DFRI 180 cm' },
    ],
  },
];

export const RX_MODES = {
  verify: {
    id: 'verify',
    name: 'Match Clínico',
    shortDesc: '¿Coincide la placa con la etiqueta?',
    leftChoice: { key: 'left', shortLabel: 'FALSO', fullLabel: 'No coincide', stamp: 'FALSO' },
    rightChoice: { key: 'right', shortLabel: 'MATCH', fullLabel: 'Sí coincide', stamp: 'MATCH' },
  },
  axis: {
    id: 'axis',
    name: 'Frontal vs Lateral/Obl',
    shortDesc: 'Identifica la incidencia radiográfica',
    leftChoice: { key: 'left', shortLabel: 'AP / PA', fullLabel: 'Frontal (AP/PA)', stamp: 'AP / PA' },
    rightChoice: { key: 'right', shortLabel: 'LAT / OBL', fullLabel: 'Lateral / Oblicua', stamp: 'LAT / OBL' },
  },
  protocol: {
    id: 'protocol',
    name: 'Estándar vs Especial',
    shortDesc: 'Rutina clásica o proyección especial',
    leftChoice: { key: 'left', shortLabel: 'ESTÁNDAR', fullLabel: 'Estándar', stamp: 'ESTÁNDAR' },
    rightChoice: { key: 'right', shortLabel: 'ESPECIAL', fullLabel: 'Especial / Angulada', stamp: 'ESPECIAL' },
  },
};

export function buildRxDeck(modeId = 'verify', items = RX_ITEMS) {
  if (modeId === 'axis') {
    return items.map((item) => ({
      id: `${item.id}__axis`,
      sourceId: item.id,
      imageUrl: item.imageUrl,
      cardTitle: item.region,
      cardSubtitle: '¿Incidencia frontal (AP/PA) o lateral/oblicua?',
      expectedDirection: item.axisType === 'frontal' ? 'left' : 'right',
      expectedLabel: item.axisType === 'frontal' ? 'AP / PA' : 'LAT / OBL',
      reviewTitle: item.name,
      reviewDetail: item.projection,
    }));
  }

  if (modeId === 'protocol') {
    return items.map((item) => ({
      id: `${item.id}__protocol`,
      sourceId: item.id,
      imageUrl: item.imageUrl,
      cardTitle: item.region,
      cardSubtitle: '¿Proyección estándar o especial/angulada?',
      expectedDirection: item.protocolType === 'standard' ? 'left' : 'right',
      expectedLabel: item.protocolType === 'standard' ? 'Estándar' : 'Especial',
      reviewTitle: item.name,
      reviewDetail: item.centralRay,
    }));
  }

  // Default: 'verify' mode (balanced 1:1 true vs false — 24 cards using both distractors or 1 true + 1 distractor per item? Let's emit 2 true variants + 2 distractors = 48? No, 1 true + 1 distractor per item = 24, OR 2 true (projection & centralRay) + 2 distractors = 48 — wait: 2 true + 2 distractors gives exact 50/50 balance AND uses every curated distractor!)
  const cards = [];
  items.forEach((item) => {
    // True card A: Name + Projection
    cards.push({
      id: `${item.id}__true_proj`,
      sourceId: item.id,
      imageUrl: item.imageUrl,
      cardTitle: item.name,
      cardSubtitle: item.projection,
      expectedDirection: 'right',
      expectedLabel: `Match · ${item.name}`,
      reviewTitle: item.name,
      reviewDetail: `Sí era ${item.name}`,
    });
    // True card B: Name + Central Ray
    cards.push({
      id: `${item.id}__true_rc`,
      sourceId: item.id,
      imageUrl: item.imageUrl,
      cardTitle: item.name,
      cardSubtitle: item.centralRay,
      expectedDirection: 'right',
      expectedLabel: `Match · ${item.name}`,
      reviewTitle: item.name,
      reviewDetail: `Sí era ${item.name}`,
    });
    // Two plausible false distractors
    item.distractors.forEach((dist, idx) => {
      cards.push({
        id: `${item.id}__false_${idx}`,
        sourceId: item.id,
        imageUrl: item.imageUrl,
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

export function shuffleDeck(cards, rng = Math.random, avoidSourceId = null) {
  const deck = cards.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  // Avoid consecutive identical source image if possible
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
  const safeMode = RX_MODES[modeId] ? modeId : 'verify';
  const baseCards = buildRxDeck(safeMode);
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
    rankTitle = 'Maestro de Proyecciones RX';
  } else if (state.score >= 15 && accuracy >= 80) {
    rankTitle = 'Tecnólogo Destacado';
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
