export const GAME_DURATION_SECONDS = 60;
export const SWIPE_THRESHOLD_PX = 100;

export const RAW_MRI_DATA = [
  { id: 't1_brain_ax', name: 'T1 Cerebro Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/09/MRI-T1-axial-image-of-the-brain-e1694777562521-768x705.jpg' },
  { id: 't1_cspine_sag', name: 'T1 Col Cervical Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-sagittal-image-of-the-cervical-spine-1024x687.jpg' },
  { id: 't1_lspine_sag', name: 'T1 Col Lumbar Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-sagittal-image-of-the-lumbar-spine-768x628.jpg' },
  { id: 't1_hips_cor', name: 'T1 Caderas Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/mri-hips-coronal-t1-image-2.jpg' },
  { id: 't1_knee_sag', name: 'T1 Rodilla Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/09/T1-MRI-sasirral-image-of-knee-in-3T-scanner-e1694778440934-768x576.jpg' },
  { id: 't1_shoulder_cor', name: 'T1 Hombro Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-coronal-image-of-the-shoulder-1024x709.jpg' },
  { id: 't1_wrist_cor', name: 'T1 Muñeca Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/MRI-wrist-coronal-t1-image-2.jpg' },
  { id: 't2_brain_ax', name: 'T2 Cerebro Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-axial-sequence-used-in-brain-imaging-e1693433516207-768x612.jpg' },
  { id: 't2_cspine_sag', name: 'T2 Col Cervical Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-Sagittal-sequence-used-in-c-spine-imaging-e1693434046956-1024x710.jpg' },
  { id: 't2_lspine_sag', name: 'T2 Col Lumbar Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-weighted-turbo-spin-echo-sagittal-image-of-spine-1024x598.jpg' },
  { id: 't2_abd_cor', name: 'T2 Abdomen Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-weighted-turbo-spin-echo-coronal-image-of-the-abdomen-and-pelvis-e1693433794580-1024x720.jpg' },
  { id: 't2_knee_ax', name: 'T2 Rodilla Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/t2-knee.jpg.webp' },
  { id: 't1_pediatric_brain_ax', name: 'T1 Cerebro Pediátrico Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/mri-pediatric-brain-t1-axial-image-3.jpg' },
  { id: 't1_brain_cor', name: 'T1 Cerebro Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-coronal-image-of-the-brain-1024x714.jpg' },
  { id: 't1_orbits_cor', name: 'T1 Órbitas Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/mri-orbits-coronal-t1-image-2.jpg' },
  { id: 't1_neck_ax', name: 'T1 Cuello Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/MRI-NECK-AXIAL-T1-TSE-IMAGE-5.jpg' },
  { id: 't1_tspine_sag', name: 'T1 Col Torácica Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/09/T1-MRI-image-of-thoracic-spine-e1694778710907.jpg' },
  { id: 't1_lspine_ax', name: 'T1 Col Lumbar Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-axial-image-of-the-lumbar-spine-1024x598.jpg' },
  { id: 't1_pelvis_ax', name: 'T1 Pelvis Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-axial-image-of-the-pelvis-1024x598.jpg' },
  { id: 't1_sij_cor', name: 'T1 Sacroilíacas Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-coronal-image-of-the-SIJ-1024x598.jpg' },
  { id: 't1_ankle_sag', name: 'T1 Tobillo Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-sagittal-image-of-the-ankle-e1694778529166.jpg' },
  { id: 't1_foot_cor', name: 'T1 Pie Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-coronal-image-of-the-foot.jpg' },
  { id: 't1_shoulder_ax', name: 'T1 Hombro Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T1-weighted-turbo-spin-echo-axial-image-of-the-shoulder.jpg' },
  { id: 't1_elbow_cor', name: 'T1 Codo Cor', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/mri-elbow-coronal-t1-image-2-400x400.jpg' },
  { id: 't1_gyne_pelvis_ax_fs', name: 'T1 Pelvis Gine Ax FS', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/gyne-pelvis-ca-endometrium-axial-sfov-t1-fs-2.jpg' },
  { id: 't1_cardiac_sa_fs', name: 'T1 Cardíaco Eje Corto FS', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/09/Cardiac-T1-FS-short-axis-view-image-e1694210990516.jpg' },
  { id: 't2_brain_sag', name: 'T2 Cerebro Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-sagittal-sequence-used-in-brain-imaging-e1693433638214.jpg' },
  { id: 't2_neck_ax', name: 'T2 Cuello Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/T2-AXIAL-NECK.jpg.webp' },
  { id: 't2_chest_ax', name: 'T2 Tórax Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/MRI-chest-axial-t2-image-3.jpg.webp' },
  { id: 't2_lspine_ax', name: 'T2 Col Lumbar Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-weighted-turbo-spin-echo-axial-image-of-l-spine-e1693433419793-1024x648.jpg' },
  { id: 't2_pelvis_ax', name: 'T2 Pelvis Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/t2-4.jpg.webp' },
  { id: 't2_abd_ax', name: 'T2 Abdomen Ax', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-weighted-turbo-spin-echo-axial-image-of-the-abdomen-e1693433245717-768x608.jpg' },
  { id: 't2_gyne_pelvis_sag', name: 'T2 Pelvis Gine Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/gyne-pelvis-ca-endometrium-sag-image-2.jpg' },
  { id: 't2_hip_sag', name: 'T2 Cadera Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-Sagittal-sequence-used-in-hip-imaging-1024x598.jpg' },
  { id: 't2_arm_sag', name: 'T2 Brazo Sag', imageUrl: 'https://mrimaster.com/wp-content/uploads/2023/08/T2-Sagittal-sequence-used-in-arm-imaging-e1693432987951-768x677.jpg' },
  { id: 't2_chest_ax_fs', name: 'T2 Tórax Ax FS', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/MRI-chest-axial-t2-fat-sat-image-3.jpg.webp' },
  { id: 't2_pancreas_ax_fs', name: 'T2 Páncreas Ax FS', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/MRI-PANCREAS-T2-TSE-AXIAL-FAT-SAT-2.jpg.webp' },
  { id: 't2_knee_sag_fs', name: 'T2 Rodilla Sag FS', imageUrl: 'https://mrimaster.com/wp-content/uploads/2022/11/t2-fs-knee.jpg' },
];

export function buildMriCards(rawList = RAW_MRI_DATA) {
  return rawList.map((item) => {
    const type = item.id.toLowerCase().startsWith('t1') ? 'T1' : 'T2';
    const displayTitle = item.name.replace(/^(T1|T2)\s+/i, '');
    const hasFatSat = /\bFS\b/i.test(item.name);
    return {
      ...item,
      type,
      displayTitle,
      hasFatSat,
    };
  });
}

export const MRI_CARDS = buildMriCards(RAW_MRI_DATA);

export function shuffleDeck(cards, rng = Math.random, avoidFirstId = null) {
  const deck = cards.slice();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (avoidFirstId && deck.length > 1 && deck[0].id === avoidFirstId) {
    const swapIdx = 1 + Math.floor(rng() * (deck.length - 1));
    [deck[0], deck[swapIdx]] = [deck[swapIdx], deck[0]];
  }
  return deck;
}

export function createRunState(
  cards = MRI_CARDS,
  durationSeconds = GAME_DURATION_SECONDS,
  rng = Math.random
) {
  const deck = shuffleDeck(cards, rng);
  return {
    phase: 'playing',
    durationSeconds,
    timeLeft: durationSeconds,
    score: 0,
    errors: 0,
    streak: 0,
    maxStreak: 0,
    deck,
    deckIndex: 0,
    missedCards: [],
  };
}

export function getCurrentCard(state) {
  if (!state.deck || state.deck.length === 0) return null;
  return state.deck[state.deckIndex] || null;
}

export function getUpcomingCards(state, count = 2) {
  if (!state.deck || state.deck.length === 0) return [];
  const upcoming = [];
  for (let offset = 1; offset <= count; offset++) {
    const idx = state.deckIndex + offset;
    if (idx < state.deck.length) {
      upcoming.push(state.deck[idx]);
    }
  }
  return upcoming;
}

export function evaluateDecision(state, decisionType, cards = MRI_CARDS, rng = Math.random) {
  const card = getCurrentCard(state);
  if (!card || state.phase !== 'playing') {
    return { nextState: state, outcome: null };
  }

  const normalizedDecision = decisionType === 'T1' ? 'T1' : 'T2';
  const isCorrect = normalizedDecision === card.type;
  const direction = normalizedDecision === 'T1' ? 'left' : 'right';

  const nextScore = isCorrect ? state.score + 1 : state.score;
  const nextErrors = isCorrect ? state.errors : state.errors + 1;
  const nextStreak = isCorrect ? state.streak + 1 : 0;
  const nextMaxStreak = Math.max(state.maxStreak, nextStreak);
  const nextMissed = isCorrect
    ? state.missedCards
    : [...state.missedCards, { ...card, chosen: normalizedDecision }];

  let nextDeck = state.deck;
  let nextIndex = state.deckIndex + 1;
  if (nextIndex >= nextDeck.length) {
    nextDeck = shuffleDeck(cards, rng, card.id);
    nextIndex = 0;
  }

  const nextState = {
    ...state,
    score: nextScore,
    errors: nextErrors,
    streak: nextStreak,
    maxStreak: nextMaxStreak,
    deck: nextDeck,
    deckIndex: nextIndex,
    missedCards: nextMissed,
  };

  return {
    nextState,
    outcome: {
      isCorrect,
      direction,
      chosenType: normalizedDecision,
      expectedType: card.type,
      card,
    },
  };
}

export function tickTimer(state) {
  if (state.phase !== 'playing') return state;
  if (state.timeLeft <= 1) {
    return {
      ...state,
      timeLeft: 0,
      phase: 'gameover',
    };
  }
  return {
    ...state,
    timeLeft: state.timeLeft - 1,
  };
}

export function evaluateDragRelease(offsetX, threshold = SWIPE_THRESHOLD_PX) {
  if (offsetX > threshold) return 'T2';
  if (offsetX < -threshold) return 'T1';
  return null;
}

export function getDragOverlayOpacity(offsetX, type, isDragging, threshold = SWIPE_THRESHOLD_PX) {
  if (!isDragging || threshold <= 0) return 0;
  if (type === 'T1' && offsetX < 0) {
    return Math.min(Math.abs(offsetX) / threshold, 0.85);
  }
  if (type === 'T2' && offsetX > 0) {
    return Math.min(offsetX / threshold, 0.85);
  }
  return 0;
}

export function computeResults(state) {
  const totalAnswered = state.score + state.errors;
  const accuracy = totalAnswered > 0 ? Math.round((state.score / totalAnswered) * 100) : 0;
  const elapsed = Math.max(1, state.durationSeconds - state.timeLeft);
  const cardsPerMinute = Math.round((totalAnswered / elapsed) * 60);

  let rankTitle = 'Ojo en Calentamiento';
  if (state.score >= 25 && accuracy >= 88) {
    rankTitle = 'Maestro de Resonancia';
  } else if (state.score >= 16 && accuracy >= 80) {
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
    cardsPerMinute,
    rankTitle,
  };
}

export function isNewBestRecord(prevBest, results) {
  if (!prevBest) return results.score > 0;
  if (results.score > prevBest.score) return true;
  if (results.score === prevBest.score && results.accuracy > prevBest.accuracy) return true;
  return false;
}
