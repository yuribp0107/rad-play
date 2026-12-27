/**
 * Pure domain logic, anatomical geometry, slice metadata, and clinical reports
 * for ASPECTS Report Mapper (ASPECTS + pc-ASPECTS).
 */

export function mirrorX(poly, sign) {
  return poly.map(([x, y]) => [x * sign, y]);
}

// Base polygons on screen RIGHT (x > 0 = patient LEFT hemisphere 'L')
// Pixel-calibrated directly to the 5 attached 1024x1024 brain CT PNGs.
export const BASE_ANT_S1 = {
  C: [
    [0.06, -0.30],
    [0.18, -0.41],
    [0.22, -0.38],
    [0.18, -0.27],
    [0.10, -0.18],
    [0.06, -0.22],
  ],
  CI: [
    [0.23, -0.38],
    [0.28, -0.35],
    [0.21, -0.15],
    [0.29, 0.08],
    [0.24, 0.13],
    [0.12, -0.07],
    [0.13, -0.17],
  ],
  L: [
    [0.28, -0.30],
    [0.35, -0.17],
    [0.37, -0.03],
    [0.33, 0.03],
    [0.23, -0.06],
    [0.22, -0.20],
  ],
  I: [
    [0.36, -0.42],
    [0.42, -0.42],
    [0.48, -0.12],
    [0.47, 0.03],
    [0.40, 0.04],
    [0.38, -0.20],
  ],
  M1: [
    [0.38, -0.68],
    [0.47, -0.74],
    [0.60, -0.54],
    [0.64, -0.40],
    [0.50, -0.35],
    [0.39, -0.53],
  ],
  M2: [
    [0.51, -0.34],
    [0.67, -0.35],
    [0.76, 0.18],
    [0.72, 0.31],
    [0.55, 0.25],
    [0.51, -0.19],
  ],
  M3: [
    [0.53, 0.30],
    [0.71, 0.36],
    [0.69, 0.48],
    [0.58, 0.63],
    [0.48, 0.58],
    [0.44, 0.45],
  ],
};

export const BASE_ANT_S2 = {
  M4: [
    [0.37, -0.56],
    [0.40, -0.74],
    [0.47, -0.80],
    [0.63, -0.58],
    [0.70, -0.46],
    [0.56, -0.38],
  ],
  M5: [
    [0.50, -0.31],
    [0.69, -0.38],
    [0.79, -0.08],
    [0.83, 0.20],
    [0.78, 0.29],
    [0.56, 0.22],
    [0.55, -0.08],
  ],
  M6: [
    [0.56, 0.28],
    [0.79, 0.35],
    [0.76, 0.47],
    [0.64, 0.64],
    [0.46, 0.52],
    [0.44, 0.44],
  ],
};

// The 5 attached real CT slice images with exact 1:1 square crops [sx, sy, sw, sh]
export const SLICE_IMAGE_SPECS = [
  {
    key: 'anterior-1',
    order: 1,
    title: '1. ASPECTS — Ganglios Basales',
    sub: 'C · L · CI · I · M1–M3',
    defaultFile: './public/assets/aistudio/image_ce1e27d6.png',
    matchTokens: ['ce1e27d6', '363dac3e', 'd05c22', 'ganglio', 'basal', 'ant1', 'corte1'],
    crop: [0.112, 0.119, 0.775, 0.775],
    cleanBase: true,
  },
  {
    key: 'anterior-2',
    order: 2,
    title: '2. ASPECTS — Corona Radiata',
    sub: 'M4 · M5 · M6',
    defaultFile: './public/assets/aistudio/image_150284bf.png',
    matchTokens: ['150284bf', 'a7dc745a', 'd05c24', 'corona', 'supra', 'ant2', 'corte2'],
    crop: [0.125, 0.117, 0.75, 0.75],
    cleanBase: true,
  },
  {
    key: 'posterior-1',
    order: 3,
    title: '3. pc-ASPECTS — Nivel Talámico',
    sub: 'Tálamo (T) · Occipital (OL)',
    defaultFile: './public/assets/aistudio/image_3901b681.png',
    matchTokens: ['3901b681', '02be1005', 'd05c27', 'talam', 'thalam', 'occip', 'post1', 'corte3'],
    crop: [0.139, 0.129, 0.723, 0.723],
    cleanBase: true,
  },
  {
    key: 'posterior-2',
    order: 4,
    title: '4. pc-ASPECTS — Mesencéfalo',
    sub: 'Mesencéfalo (M −2 pts)',
    defaultFile: './public/assets/aistudio/image_772facb1.png',
    matchTokens: ['772facb1', 'ffc511b0', 'd05c2b', 'mesenc', 'midbrain', 'post2', 'corte4'],
    crop: [0.135, 0.129, 0.73, 0.73],
    cleanBase: true,
  },
  {
    key: 'posterior-3',
    order: 5,
    title: '5. pc-ASPECTS — Puente y Cerebelo',
    sub: 'Puente (P −2) · Cerebelo (C −1)',
    defaultFile: './public/assets/aistudio/image_8f007702.png',
    matchTokens: ['8f007702', '845219ef', 'd05c43', 'puente', 'pons', 'cerebel', 'post3', 'corte5'],
    crop: [0.125, 0.135, 0.75, 0.75],
    cleanBase: true,
  },
];

export const SLICE_SPEC_MAP = Object.fromEntries(
  SLICE_IMAGE_SPECS.map((sp) => [sp.key, sp])
);

const ANT_META = {
  C: { code: 'C', name: 'Núcleo Caudado', slice: 1, color: '#3b82f6' },
  CI: { code: 'CI', name: 'Cápsula Interna', slice: 1, color: '#22c55e' },
  L: { code: 'L', name: 'Núcleo Lenticular', slice: 1, color: '#ef4444' },
  I: { code: 'I', name: 'Cinta Insular', slice: 1, color: '#a855f7' },
  M1: { code: 'M1', name: 'Corteza ACM Anterior', slice: 1, color: '#f97316' },
  M2: { code: 'M2', name: 'Corteza ACM Lateral', slice: 1, color: '#eab308' },
  M3: { code: 'M3', name: 'Corteza ACM Posterior', slice: 1, color: '#06b6d4' },
  M4: { code: 'M4', name: 'Corteza Ant. Sup. (M4)', slice: 2, color: '#fb7185' },
  M5: { code: 'M5', name: 'Corteza Lat. Sup. (M5)', slice: 2, color: '#c084fc' },
  M6: { code: 'M6', name: 'Corteza Post. Sup. (M6)', slice: 2, color: '#38bdf8' },
};

export const REGION_CATALOG = {};

Object.keys(ANT_META).forEach((code) => {
  const m = ANT_META[code];
  const basePoly = m.slice === 1 ? BASE_ANT_S1[code] : BASE_ANT_S2[code];
  REGION_CATALOG[`${code}-I`] = {
    id: `${code}-I`,
    scale: 'anterior',
    side: 'I',
    code: m.code,
    shortLabel: `${m.code} Izq`,
    fullName: `${m.name} Izquierdo`,
    slice: m.slice,
    points: 1,
    color: m.color,
    poly: mirrorX(basePoly, 1),
  };
  REGION_CATALOG[`${code}-D`] = {
    id: `${code}-D`,
    scale: 'anterior',
    side: 'D',
    code: m.code,
    shortLabel: `${m.code} Der`,
    fullName: `${m.name} Derecho`,
    slice: m.slice,
    points: 1,
    color: m.color,
    poly: mirrorX(basePoly, -1),
  };
});

const POST_DEFS = [
  {
    id: 'T-D',
    code: 'T',
    shortLabel: 'Tálamo Der',
    fullName: 'Tálamo Derecho',
    slice: 1,
    points: 1,
    color: '#3b82f6',
    poly: mirrorX(
      [
        [0.01, -0.12],
        [0.09, -0.16],
        [0.21, -0.06],
        [0.26, 0.14],
        [0.18, 0.18],
        [0.02, 0.05],
      ],
      -1
    ),
  },
  {
    id: 'T-I',
    code: 'T',
    shortLabel: 'Tálamo Izq',
    fullName: 'Tálamo Izquierdo',
    slice: 1,
    points: 1,
    color: '#3b82f6',
    poly: mirrorX(
      [
        [0.01, -0.12],
        [0.09, -0.16],
        [0.21, -0.06],
        [0.26, 0.14],
        [0.18, 0.18],
        [0.02, 0.05],
      ],
      1
    ),
  },
  {
    id: 'OL-D',
    code: 'OL',
    shortLabel: 'Occipital Der',
    fullName: 'Lóbulo Occipital / ACP Der',
    slice: 1,
    points: 1,
    color: '#84cc16',
    poly: mirrorX(
      [
        [0.07, 0.28],
        [0.28, 0.38],
        [0.56, 0.56],
        [0.53, 0.67],
        [0.30, 0.86],
        [0.11, 0.88],
        [0.02, 0.76],
        [0.03, 0.44],
      ],
      -1
    ),
  },
  {
    id: 'OL-I',
    code: 'OL',
    shortLabel: 'Occipital Izq',
    fullName: 'Lóbulo Occipital / ACP Izq',
    slice: 1,
    points: 1,
    color: '#84cc16',
    poly: mirrorX(
      [
        [0.07, 0.28],
        [0.28, 0.38],
        [0.56, 0.56],
        [0.53, 0.67],
        [0.30, 0.86],
        [0.11, 0.88],
        [0.02, 0.76],
        [0.03, 0.44],
      ],
      1
    ),
  },
  {
    id: 'M',
    code: 'M',
    shortLabel: 'Mesencéfalo',
    fullName: 'Mesencéfalo (Tronco)',
    slice: 2,
    points: 2,
    color: '#ef4444',
    poly: [
      [-0.19, 0.01],
      [-0.14, -0.09],
      [0.0, -0.02],
      [0.13, -0.1],
      [0.19, 0.0],
      [0.17, 0.1],
      [0.06, 0.21],
      [-0.07, 0.21],
      [-0.18, 0.1],
    ],
  },
  {
    id: 'P',
    code: 'P',
    shortLabel: 'Puente',
    fullName: 'Puente / Protuberancia',
    slice: 3,
    points: 2,
    color: '#3b82f6',
    poly: [
      [-0.24, -0.11],
      [-0.1, -0.24],
      [0.11, -0.22],
      [0.22, -0.11],
      [0.21, -0.02],
      [0.11, 0.09],
      [-0.14, 0.11],
      [-0.23, 0.0],
    ],
  },
  {
    id: 'CB-D',
    code: 'C',
    shortLabel: 'Cerebelo Der',
    fullName: 'Hemisferio Cerebeloso Der',
    slice: 3,
    points: 1,
    color: '#f97316',
    poly: mirrorX(
      [
        [0.18, 0.09],
        [0.55, 0.08],
        [0.84, 0.28],
        [0.78, 0.48],
        [0.46, 0.8],
        [0.15, 0.82],
        [0.1, 0.68],
        [0.13, 0.22],
      ],
      -1
    ),
  },
  {
    id: 'CB-I',
    code: 'C',
    shortLabel: 'Cerebelo Izq',
    fullName: 'Hemisferio Cerebeloso Izq',
    slice: 3,
    points: 1,
    color: '#f97316',
    poly: mirrorX(
      [
        [0.18, 0.09],
        [0.55, 0.08],
        [0.84, 0.28],
        [0.78, 0.48],
        [0.46, 0.8],
        [0.15, 0.82],
        [0.1, 0.68],
        [0.13, 0.22],
      ],
      1
    ),
  },
];

POST_DEFS.forEach((d) => {
  REGION_CATALOG[d.id] = { ...d, scale: 'posterior' };
});

export const REPORT_CASES = [
  // ---------- 8 CASOS DE ASPECTS ANTERIOR ----------
  {
    id: 'TC-ANT-01',
    scale: 'anterior',
    patient: 'Varón, 68 años',
    indication: 'Hemiparesia derecha + afasia motora (2h 20m)',
    impression: 'Isquemia temprana en territorio de ACM izquierda.',
    sentences: [
      { text: 'No se observan signos de hemorragia intra ni extraaxial.', targets: [] },
      {
        text: 'Se identifica pérdida de diferenciación sustancia gris-blanca con borramiento de la cinta insular izquierda.',
        targets: ['I-I'],
      },
      {
        text: 'Oscurecimiento e hipodensidad precoz del núcleo lenticular izquierdo.',
        targets: ['L-I'],
      },
      {
        text: 'Sutil hipodensidad cortical con borramiento de surcos en región opercular lateral izquierda (M2).',
        targets: ['M2-I'],
      },
      {
        text: 'Calcificación fisiológica de la glándula pineal y plexos coroideos sin significado patológico.',
        targets: [],
        distractor: true,
      },
      {
        text: 'Sin afectación visible a nivel de la corona radiata supraganglionar (M4–M6 preservados).',
        targets: [],
      },
    ],
    pearl:
      'Clásico patrón de oclusión proximal de ACM izquierda: ínsula (I), lenticular (L) y corteza lateral opercular (M2) en el lado DERECHO de la imagen TC. La calcificación pineal es fisiológica y NO resta puntos. ASPECTS real: 7/10.',
  },
  {
    id: 'TC-ANT-02',
    scale: 'anterior',
    patient: 'Mujer, 74 años',
    indication: 'Hemiparesia izquierda y heminegligencia espacial (3h 10m)',
    impression: 'Signos precoces de isquemia en división anterior de ACM derecha.',
    sentences: [
      { text: 'Ausencia de colecciones hemorrágicas agudas y línea media centrada.', targets: [] },
      {
        text: 'Hipodensidad cortical con pérdida del ribete cortical en el territorio frontal inferior derecho (M1).',
        targets: ['M1-D'],
      },
      {
        text: 'A nivel supraganglionar se extiende hacia la corteza frontal anterior superior derecha (M4).',
        targets: ['M4-D'],
      },
      { text: 'Pérdida de la cinta insular derecha.', targets: ['I-D'] },
      {
        text: 'Leve hipodensidad periventricular bilateral compatible con microangiopatía crónica (leucoaraiosis).',
        targets: [],
        distractor: true,
      },
      { text: 'Núcleos de la base (caudado y lenticular) de densidad conservada.', targets: [] },
    ],
    pearl:
      'Atención a la lateralidad: el hemisferio DERECHO del paciente está a la IZQUIERDA del visor (R). Se marcan M1 Der, I Der y M4 Der. La leucoaraiosis crónica NO se puntúa en ASPECTS. Score real: 7/10.',
  },
  {
    id: 'TC-ANT-03',
    scale: 'anterior',
    patient: 'Varón, 81 años',
    indication: 'Ictus del despertar — Hemiplejía derecha y afasia global',
    impression: 'Infarto isquémico extenso establecido de ACM izquierda.',
    sentences: [
      { text: 'No se aprecia transformación hemorrágica intraparenquimatosa.', targets: [] },
      {
        text: 'Extensa hipodensidad subcortical que compromete la cabeza del núcleo caudado, el núcleo lenticular y la cápsula interna izquierdos.',
        targets: ['C-I', 'L-I', 'CI-I'],
      },
      {
        text: 'Borramiento completo de la cinta insular izquierda y de las cortezas anterior y lateral a nivel ganglionar (M1 y M2).',
        targets: ['I-I', 'M1-I', 'M2-I'],
      },
      {
        text: 'En los cortes de corona radiata se observa afectación de M4 y M5 izquierdos.',
        targets: ['M4-I', 'M5-I'],
      },
      { text: 'Territorios posteriores M3 y M6 izquierdos aparentemente respetados.', targets: [] },
    ],
    pearl:
      'Infarto masivo de ACM izquierda con compromiso profundo (C, L, CI) y cortical extenso (I, M1, M2, M4, M5) = 8 regiones afectadas → ASPECTS 2/10. Indica alta carga de infarto establecido.',
  },
  {
    id: 'TC-ANT-04',
    scale: 'anterior',
    patient: 'Mujer, 59 años',
    indication: 'Disartria y paresia braquial izquierda súbita (50 min)',
    impression: 'TC cerebral sin evidencia de hemorragia ni signos precoces de isquemia.',
    sentences: [
      {
        text: 'Parénquima cerebral de atenuación homogénea con adecuada diferenciación cortico-subcortical bilateral.',
        targets: [],
      },
      {
        text: 'Núcleos caudados, lenticulares, cápsulas internas y cintas insulares simétricos y bien definidos.',
        targets: [],
      },
      {
        text: 'Se visualiza pequeña imagen lacunar hipodensa crónica en la corona radiata izquierda de aspecto antiguo, sin efecto de masa.',
        targets: [],
        distractor: true,
      },
      {
        text: 'Sistema ventricular simétrico y línea media centrada sin signos de isquemia aguda en territorio ACM.',
        targets: [],
      },
    ],
    pearl:
      '¡ASPECTS 10/10! No debes marcar ninguna región: el infarto lacunar antiguo contralateral es un hallazgo crónico distractor. En la primera hora la TC suele ser normal y habilita trombólisis/trombectomía.',
  },
  {
    id: 'TC-ANT-05',
    scale: 'anterior',
    patient: 'Varón, 65 años',
    indication: 'Afasia sensitiva (Wernicke) y hemianopsia homónima derecha',
    impression: 'Isquemia aguda en división inferior/posterior de ACM izquierda.',
    sentences: [
      { text: 'Sin signos de sangrado intracraneal.', targets: [] },
      {
        text: 'Hipodensidad cortical y pérdida de surcos en corteza temporal lateral (M2) y temporal posterior (M3) izquierdas.',
        targets: ['M2-I', 'M3-I'],
      },
      {
        text: 'Compromiso asociado de la corteza parietal lateral (M5) y parietal posterior (M6) izquierdas a nivel supraganglionar.',
        targets: ['M5-I', 'M6-I'],
      },
      {
        text: 'Ganglios basales, ínsula y territorios frontales anteriores (M1 y M4) sin alteraciones agudas.',
        targets: [],
      },
    ],
    pearl:
      'Patrón característico de oclusión de rama inferior (M2 inferior) izquierda: respeta ganglios basales y regiones anteriores, afectando M2, M3, M5 y M6 izquierdos → ASPECTS 6/10.',
  },
  {
    id: 'TC-ANT-06',
    scale: 'anterior',
    patient: 'Mujer, 62 años',
    indication: 'Hemiparesia motora pura izquierda proporcional (1h 55m)',
    impression: 'Isquemia profunda en territorio de arterias lenticuloestriadas derechas.',
    sentences: [
      { text: 'No se observan lesiones hemorrágicas agudas.', targets: [] },
      {
        text: 'Discreta hipodensidad y pérdida de definición de la cabeza del núcleo caudado derecho y del núcleo lenticular derecho.',
        targets: ['C-D', 'L-D'],
      },
      {
        text: 'Compromiso del brazo posterior de la cápsula interna derecha.',
        targets: ['CI-D'],
      },
      {
        text: 'Corteza insular y territorios corticales M1 a M6 bilaterales completamente preservados.',
        targets: [],
      },
    ],
    pearl:
      'Infarto estriatocapsular derecho puro (C Der, L Der, CI Der) con toda la corteza intacta. Recuerda marcarlos en el lado izquierdo del monitor (R). ASPECTS real: 7/10.',
  },
  {
    id: 'TC-ANT-07',
    scale: 'anterior',
    patient: 'Varón, 71 años',
    indication: 'Hemiparesia facio-braquial izquierda + desviación ocular derecha',
    impression: 'Isquemia aguda en territorio cortical superior y medio de ACM derecha.',
    sentences: [
      { text: 'Estudio negativo para hemorragia intracraneal.', targets: [] },
      {
        text: 'A nivel ganglionar se objetiva borramiento de la cinta insular derecha y de la corteza opercular lateral derecha (M2).',
        targets: ['I-D', 'M2-D'],
      },
      {
        text: 'En el corte de la corona radiata existe hipodensidad bien definida en la corteza lateral superior derecha (M5).',
        targets: ['M5-D'],
      },
      {
        text: 'Engrosamiento mucoso incidental en el seno maxilar derecho.',
        targets: [],
        distractor: true,
      },
      { text: 'Resto de territorios profundos y corticales sin cambios agudos.', targets: [] },
    ],
    pearl:
      'Tres regiones derechas afectadas (I Der, M2 Der, M5 Der) → ASPECTS 7/10. El engrosamiento mucoso sinusal es un hallazgo incidental sin valor neurológico.',
  },
  {
    id: 'TC-ANT-08',
    scale: 'anterior',
    patient: 'Mujer, 66 años',
    indication: 'Paresia crural y braquial derecha con disartria moderada',
    impression: 'Isquemia cortical focal superior izquierda.',
    sentences: [
      { text: 'Sin hemorragias intra ni extraaxiales ni desviación de línea media.', targets: [] },
      {
        text: 'Cortes a nivel de ganglios basales (C, L, CI, I y M1–M3) sin alteraciones de densidad.',
        targets: [],
      },
      {
        text: 'En el plano supraganglionar se identifica hipodensidad cortical con borramiento de surcos en M4 y M5 izquierdos.',
        targets: ['M4-I', 'M5-I'],
      },
      {
        text: 'Prominencia leve de surcos corticales acorde con involución senil.',
        targets: [],
        distractor: true,
      },
    ],
    pearl:
      'Solo el corte supraganglionar (Corona Radiata) presenta hallazgos agudos: M4 Izq y M5 Izq → ASPECTS 8/10. La atrofia cortical involutiva no se puntúa.',
  },

  // ---------- 6 CASOS DE pc-ASPECTS POSTERIOR ----------
  {
    id: 'TC-POST-01',
    scale: 'posterior',
    patient: 'Varón, 70 años',
    indication: 'Hemianopsia homónima derecha e hipoestesia derecha (3h 20m)',
    impression: 'Isquemia aguda en territorio de arteria cerebral posterior izquierda.',
    sentences: [
      { text: 'Ausencia de hemorragia intracraneal aguda.', targets: [] },
      {
        text: 'Se identifica hipodensidad focal aguda en el tálamo izquierdo.',
        targets: ['T-I'],
      },
      {
        text: 'Extensa pérdida de diferenciación gris-blanca en el lóbulo occipital izquierdo (territorio de ACP izquierda).',
        targets: ['OL-I'],
      },
      {
        text: 'Mesencéfalo, puente y ambos hemisferios cerebelosos sin signos de isquemia aguda.',
        targets: [],
      },
    ],
    pearl:
      'Oclusión de ACP izquierda: Tálamo Izq (−1) + Lóbulo Occipital Izq (−1) → pc-ASPECTS 8/10. Ambos se marcan en el Corte 1 (Nivel Talámico) al lado derecho de la pantalla (L).',
  },
  {
    id: 'TC-POST-02',
    scale: 'posterior',
    patient: 'Varón, 76 años',
    indication: 'Tetraparesia aguda, disartria severa y parálisis mirada horizontal',
    impression: 'Isquemia aguda vertebrobasilar con afectación pontina y cerebelosa.',
    sentences: [
      { text: 'Sin signos de sangrado en fosa posterior ni supratentorial.', targets: [] },
      {
        text: 'Hipodensidad mal definida en la protuberancia (puente) sugestiva de isquemia aguda de tronco.',
        targets: ['P'],
      },
      {
        text: 'Área hipodensa en el hemisferio cerebeloso derecho con discreto borramiento de folias.',
        targets: ['CB-D'],
      },
      { text: 'Tálamos, lóbulos occipitales y mesencéfalo sin hallazgos agudos.', targets: [] },
    ],
    pearl:
      '¡Regla de oro de pc-ASPECTS! El Puente resta −2 puntos y el Hemisferio Cerebeloso Derecho −1 punto → pc-ASPECTS 7/10. Recuerda que el cerebelo derecho está a la izquierda del Corte 3 (R).',
  },
  {
    id: 'TC-POST-03',
    scale: 'posterior',
    patient: 'Mujer, 69 años',
    indication: 'Somnolencia súbita y parálisis de la mirada vertical (Parinaud)',
    impression: 'Síndrome del tope de la arteria basilar.',
    sentences: [
      { text: 'No se observan hematomas intraparenquimatosos.', targets: [] },
      {
        text: 'Hipodensidad aguda en el mesencéfalo central y pedúnculos cerebrales.',
        targets: ['M'],
      },
      {
        text: 'Compromiso isquémico bilateral simétrico de ambos tálamos (derecho e izquierdo).',
        targets: ['T-D', 'T-I'],
      },
      {
        text: 'Lóbulos occipitales, puente y cerebelo sin alteraciones agudas evidentes.',
        targets: [],
      },
    ],
    pearl:
      'Clásico síndrome del "top de la basilar" (o arteria de Percheron + mesencéfalo): Mesencéfalo (−2), Tálamo Der (−1) y Tálamo Izq (−1) → pc-ASPECTS 6/10.',
  },
  {
    id: 'TC-POST-04',
    scale: 'posterior',
    patient: 'Varón, 58 años',
    indication: 'Vértigo central agudo, ataxia de marcha y dismetría izquierda',
    impression: 'Infarto cerebeloso izquierdo aislado.',
    sentences: [
      { text: 'Sin colecciones hemorrágicas en fosa posterior.', targets: [] },
      {
        text: 'Se observa zona hipodensa en el hemisferio cerebeloso izquierdo en territorio de PICA.',
        targets: ['CB-I'],
      },
      {
        text: 'Discreto artefacto lineal de endurecimiento del haz entre ambos peñascos proyectado sobre la fosa posterior.',
        targets: [],
        distractor: true,
      },
      {
        text: 'Puente, mesencéfalo, tálamos y territorio occipital bilateral sin lesiones agudas.',
        targets: [],
      },
    ],
    pearl:
      'Solo está afectado el Hemisferio Cerebeloso Izquierdo (−1) → pc-ASPECTS 9/10. El artefacto de endurecimiento del haz entre los peñascos es técnico y muy frecuente en TC de fosa posterior: ¡no lo confundas con infarto pontino!',
  },
  {
    id: 'TC-POST-05',
    scale: 'posterior',
    patient: 'Varón, 78 años',
    indication: 'Coma agudo (GCS 6) y pupilas puntiformes',
    impression: 'Oclusión basilar con isquemia extensa de tronco y ACP derecha.',
    sentences: [
      { text: 'No hay signos de hemorragia aguda.', targets: [] },
      {
        text: 'Hipodensidad extensa que afecta tanto al mesencéfalo como al puente.',
        targets: ['M', 'P'],
      },
      {
        text: 'Pérdida de diferenciación cortico-subcortical en el lóbulo occipital derecho.',
        targets: ['OL-D'],
      },
      { text: 'Hemisferios cerebelosos y tálamos sin lesiones delimitadas.', targets: [] },
    ],
    pearl:
      'Afectación grave de tronco completo: Mesencéfalo (−2) + Puente (−2) + Lóbulo Occipital Derecho (−1) = −5 puntos → pc-ASPECTS 5/10 (alto riesgo de mal pronóstico funcional).',
  },
  {
    id: 'TC-POST-06',
    scale: 'posterior',
    patient: 'Mujer, 64 años',
    indication: 'Diplopía, disartria y ataxia súbita (1h 10m)',
    impression: 'TC cerebral simple sin signos tempranos de isquemia en circulación posterior.',
    sentences: [
      { text: 'Sin hemorragia intra ni extraaxial.', targets: [] },
      { text: 'Tálamos y lóbulos occipitales bilaterales de densidad conservada.', targets: [] },
      {
        text: 'Mesencéfalo, protuberancia y ambos hemisferios cerebelosos sin áreas de hipodensidad aguda.',
        targets: [],
      },
      {
        text: 'Cuarto ventrículo de morfología y tamaño normal, centrado en la línea media.',
        targets: [],
      },
    ],
    pearl:
      '¡pc-ASPECTS 10/10! Ningún territorio afectado. Ante sospecha clínica de oclusión basilar con TC simple normal, se debe realizar AngioTC urgente de inmediato.',
  },
];

export function getRegionsForSlice(scale, sliceNum) {
  return Object.values(REGION_CATALOG).filter(
    (r) => r.scale === scale && r.slice === sliceNum
  );
}

export function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const inter =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (inter) inside = !inside;
  }
  return inside;
}

export function polyCenter(poly) {
  let sx = 0;
  let sy = 0;
  poly.forEach(([x, y]) => {
    sx += x;
    sy += y;
  });
  return [sx / poly.length, sy / poly.length];
}

export function hitTestSlice(scale, sliceNum, nx, ny) {
  const regs = getRegionsForSlice(scale, sliceNum);
  for (let i = 0; i < regs.length; i++) {
    if (pointInPoly(nx, ny, regs[i].poly)) return regs[i];
  }
  return null;
}

export function getCaseTargets(caseObj) {
  const set = new Set();
  if (!caseObj) return set;
  caseObj.sentences.forEach((s) => {
    (s.targets || []).forEach((id) => set.add(id));
  });
  return set;
}

export function computeScoreFromRegionIds(ids) {
  let lost = 0;
  ids.forEach((id) => {
    const r = REGION_CATALOG[id];
    if (r) lost += r.points;
  });
  return Math.max(0, 10 - lost);
}

export function hasMixedHemispheres(scale, regionIds) {
  if (scale !== 'anterior') return false;
  const sides = new Set(
    Array.from(regionIds)
      .map((id) => REGION_CATALOG[id]?.side)
      .filter(Boolean)
  );
  return sides.size > 1;
}

export function evaluateSubmission({ caseObj, markedIds, level, currentStreak }) {
  const truthSet = getCaseTargets(caseObj);
  const playerSet = new Set(markedIds);

  let tp = 0;
  let fn = 0;
  let fp = 0;

  truthSet.forEach((id) => {
    if (playerSet.has(id)) tp++;
    else fn++;
  });
  playerSet.forEach((id) => {
    if (!truthSet.has(id)) fp++;
  });

  const exact = fn === 0 && fp === 0;
  const trueScore = computeScoreFromRegionIds(Array.from(truthSet));
  const playerScore = computeScoreFromRegionIds(Array.from(playerSet));

  const denom = truthSet.size + fp;
  const caseAcc = denom === 0 ? 100 : Math.round((tp / denom) * 100);

  const lvlMult =
    level === 'especialista' ? 1.5 : level === 'residente' ? 1.2 : 1.0;

  let baseEarned = 0;
  let nextStreak = 0;
  if (exact) {
    baseEarned = 500;
    nextStreak = currentStreak + 1;
  } else if (fn + fp === 1) {
    baseEarned = 260;
    nextStreak = 0;
  } else if (caseAcc >= 50) {
    baseEarned = 120;
    nextStreak = 0;
  }

  let earned = baseEarned;
  if (nextStreak >= 2) {
    earned = Math.round(earned * (1 + Math.min(0.6, (nextStreak - 1) * 0.2)));
  }
  earned = Math.round(earned * lvlMult);

  return {
    tp,
    fn,
    fp,
    exact,
    trueScore,
    playerScore,
    caseAcc,
    earned,
    nextStreak,
    truthSet,
  };
}

export function buildReportQueue(scaleFilter, mode, rng = Math.random) {
  const pool = REPORT_CASES.filter(
    (c) =>
      scaleFilter === 'MIXED' ||
      (scaleFilter === 'ANTERIOR' && c.scale === 'anterior') ||
      (scaleFilter === 'POSTERIOR' && c.scale === 'posterior')
  );
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return mode === 'challenge'
    ? shuffled.slice(0, Math.min(6, shuffled.length))
    : shuffled;
}

export function computeRank(avgAcc, exactCount, completedCount) {
  if (avgAcc >= 92 && exactCount >= Math.max(4, completedCount - 1)) {
    return {
      rank: 'S',
      title: 'NEURORRADIÓLOGO EXPERTO',
      colorClass: 'text-amber-400',
    };
  }
  if (avgAcc >= 80) {
    return {
      rank: 'A',
      title: 'RESIDENTE DESTACADO',
      colorClass: 'text-emerald-400',
    };
  }
  if (avgAcc >= 65) {
    return {
      rank: 'B',
      title: 'BUENA LECTURA DE INFORMES',
      colorClass: 'text-sky-300',
    };
  }
  return {
    rank: 'C',
    title: 'ESTUDIANTE EN PROGRESO',
    colorClass: 'text-sky-400',
  };
}

export function hexToRgba(hex, alpha) {
  const c = hex.replace('#', '');
  const n = parseInt(c, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
