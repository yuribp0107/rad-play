export function buildContrastPhaseSvg(phaseType, uid = 'ct') {
  const profiles = {
    fase_basal: {
      liver: '#575d66',
      spleen: '#50565f',
      spleenStripe: false,
      aorta: '#4e545d',
      ivc: '#444a52',
      portal: '#484e57',
      cortex: '#4a5059',
      medulla: '#434952',
      pelvis: '#252930',
      excretion: false,
      arterialBranches: '#4e545d',
      curveX: 16,
      curveColor: '#94a3b8',
    },
    fase_arterial: {
      liver: '#5c626b',
      spleen: '#646b75',
      spleenStripe: false,
      aorta: '#ffffff',
      ivc: '#484e57',
      portal: '#515861',
      cortex: '#7c838f',
      medulla: '#454b54',
      pelvis: '#242830',
      excretion: false,
      arterialBranches: '#f8fafc',
      curveX: 34,
      curveColor: '#f87171',
    },
    fase_corticomedular: {
      liver: '#757d88',
      spleen: '#8d96a3',
      spleenStripe: true,
      aorta: '#e2e8f0',
      ivc: '#6e7580',
      portal: '#9ba4b2',
      cortex: '#e5ebf2',
      medulla: '#434a54',
      pelvis: '#232830',
      excretion: false,
      arterialBranches: '#cbd5e1',
      curveX: 52,
      curveColor: '#fb923c',
    },
    fase_portal: {
      liver: '#b8c1cc',
      spleen: '#b4bdc9',
      spleenStripe: false,
      aorta: '#cbd4df',
      ivc: '#a4aebc',
      portal: '#f4f7fb',
      cortex: '#ced7e2',
      medulla: '#88929f',
      pelvis: '#252a33',
      excretion: false,
      arterialBranches: '#adb7c4',
      curveX: 74,
      curveColor: '#38bdf8',
    },
    fase_nefrografica: {
      liver: '#9aa3b0',
      spleen: '#949eab',
      spleenStripe: false,
      aorta: '#a6b0bd',
      ivc: '#909aa7',
      portal: '#b6c0cc',
      cortex: '#dce4ed',
      medulla: '#d4dce6',
      pelvis: '#222730',
      excretion: false,
      arterialBranches: '#8f99a6',
      curveX: 94,
      curveColor: '#2dd4bf',
    },
    fase_excretora: {
      liver: '#707782',
      spleen: '#69707a',
      spleenStripe: false,
      aorta: '#727985',
      ivc: '#686f7a',
      portal: '#767e8a',
      cortex: '#7d8591',
      medulla: '#767e8a',
      pelvis: '#ffffff',
      excretion: true,
      arterialBranches: '#6b727d',
      curveX: 122,
      curveColor: '#facc15',
    },
  };

  const p = profiles[phaseType] || profiles.fase_basal;

  return `
    <svg viewBox="0 0 140 140" class="w-full h-full pointer-events-none" role="img" aria-label="Corte TC abdominal de fase de contraste">
      <defs>
        <radialGradient id="fov_${uid}" cx="50%" cy="48%" r="48%">
          <stop offset="0%" stop-color="#141820"/>
          <stop offset="85%" stop-color="#05070a"/>
          <stop offset="100%" stop-color="#000000"/>
        </radialGradient>
        <pattern id="zebra_${uid}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <rect width="9" height="9" fill="#6b7380"/>
          <path d="M0 3 Q4.5 0 9 3 L9 6 Q4.5 9 0 6 Z" fill="#cfd8e3" opacity="0.72"/>
        </pattern>
        <filter id="glow_${uid}" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="1.6" result="blur"/>
          <feMerge>
            <feMergeNode in="blur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <rect width="140" height="140" fill="#000000"/>
      <circle cx="70" cy="64" r="59" fill="url(#fov_${uid})" stroke="#1e293b" stroke-width="0.8"/>
      <ellipse cx="70" cy="65" rx="52" ry="41" fill="#2c323b" stroke="#47505c" stroke-width="1.8"/>
      <ellipse cx="70" cy="65" rx="47" ry="36" fill="#0d1015" stroke="#363d47" stroke-width="2.2"/>
      <g fill="#e2e8f0" opacity="0.9">
        <ellipse cx="22" cy="56" rx="1.7" ry="4.5" transform="rotate(-12 22 56)"/>
        <ellipse cx="26" cy="76" rx="1.6" ry="4.2" transform="rotate(18 26 76)"/>
        <ellipse cx="118" cy="56" rx="1.7" ry="4.5" transform="rotate(12 118 56)"/>
        <ellipse cx="114" cy="76" rx="1.6" ry="4.2" transform="rotate(-18 114 76)"/>
      </g>
      <path d="M25 56 C25 38 45 31 67 34 C72 35 73 43 66 47 C58 51 56 62 52 72 C46 82 28 79 25 56 Z" fill="${p.liver}" stroke="rgba(255,255,255,0.12)" stroke-width="0.8"/>
      <path d="M40 54 Q52 51 60 54 Q53 57 46 61" fill="none" stroke="${p.portal}" stroke-width="3.6" stroke-linecap="round" ${phaseType === 'fase_portal' ? `filter="url(#glow_${uid})"` : ''}/>
      <circle cx="61" cy="55" r="3.4" fill="${p.portal}" ${phaseType === 'fase_portal' ? `filter="url(#glow_${uid})"` : ''}/>
      <path d="M74 35 C88 33 102 38 103 48 C103 55 88 57 76 53 C70 50 69 38 74 35 Z" fill="#2b3038" stroke="#47505c" stroke-width="0.9"/>
      <path d="M77 37 C87 35 97 38 98 44 L76 44 Z" fill="#030406"/>
      <path d="M107 49 C115 54 115 74 106 81 C99 84 96 76 98 66 C100 56 101 47 107 49 Z" fill="${p.spleenStripe ? `url(#zebra_${uid})` : p.spleen}" stroke="rgba(255,255,255,0.12)" stroke-width="0.8"/>
      <g transform="translate(46, 78) rotate(-14)">
        <ellipse cx="0" cy="0" rx="10.5" ry="12.5" fill="${p.cortex}" stroke="rgba(255,255,255,0.15)" stroke-width="0.7"/>
        <ellipse cx="-2.8" cy="-4.5" rx="3" ry="2.4" fill="${p.medulla}"/>
        <ellipse cx="-4.2" cy="0.5" rx="3.2" ry="2.4" fill="${p.medulla}"/>
        <ellipse cx="-2.4" cy="5.2" rx="3" ry="2.3" fill="${p.medulla}"/>
        <path d="M1 -4.5 Q6 0 1 4.5 Q3 0 1 -4.5 Z" fill="${p.pelvis}" ${p.excretion ? `filter="url(#glow_${uid})"` : ''}/>
        <circle cx="4.5" cy="0" r="${p.excretion ? '3.5' : '2.7'}" fill="${p.pelvis}" ${p.excretion ? `filter="url(#glow_${uid})"` : ''}/>
      </g>
      <g transform="translate(94, 78) rotate(14)">
        <ellipse cx="0" cy="0" rx="10.5" ry="12.5" fill="${p.cortex}" stroke="rgba(255,255,255,0.15)" stroke-width="0.7"/>
        <ellipse cx="2.8" cy="-4.5" rx="3" ry="2.4" fill="${p.medulla}"/>
        <ellipse cx="4.2" cy="0.5" rx="3.2" ry="2.4" fill="${p.medulla}"/>
        <ellipse cx="2.4" cy="5.2" rx="3" ry="2.3" fill="${p.medulla}"/>
        <path d="M-1 -4.5 Q-6 0 -1 4.5 Q-3 0 -1 -4.5 Z" fill="${p.pelvis}" ${p.excretion ? `filter="url(#glow_${uid})"` : ''}/>
        <circle cx="-4.5" cy="0" r="${p.excretion ? '3.5' : '2.7'}" fill="${p.pelvis}" ${p.excretion ? `filter="url(#glow_${uid})"` : ''}/>
      </g>
      <path d="M67 69 Q59 73 53 76 M77 69 Q84 73 88 76" fill="none" stroke="${p.arterialBranches}" stroke-width="1.9" stroke-linecap="round"/>
      <ellipse cx="61" cy="68" rx="4.4" ry="3.6" fill="${p.ivc}" stroke="rgba(255,255,255,0.15)" stroke-width="0.6"/>
      <circle cx="73" cy="68" r="5.3" fill="${p.aorta}" stroke="rgba(255,255,255,0.28)" stroke-width="0.8" ${phaseType === 'fase_arterial' ? `filter="url(#glow_${uid})"` : ''}/>
      <path d="M62 78 Q70 74 78 78 L79 89 Q70 92 61 89 Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.8"/>
      <circle cx="70" cy="91" r="3.8" fill="#181c24" stroke="#e2e8f0" stroke-width="1.5"/>
      <path d="M70 95 L70 101 M62 89 L56 92 M78 89 L84 92" stroke="#f8fafc" stroke-width="1.8" stroke-linecap="round"/>
      <g transform="translate(0, 121)">
        <rect x="10" y="3" width="120" height="12" rx="4" fill="#070b13" stroke="#1e293b" stroke-width="0.8"/>
        <path d="M16 12 Q28 12 34 5 Q44 9 62 7 Q88 8 124 11" fill="none" stroke="#334155" stroke-width="1.2"/>
        <line x1="${p.curveX}" y1="4.5" x2="${p.curveX}" y2="13.5" stroke="${p.curveColor}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="${p.curveX}" cy="9" r="2.4" fill="${p.curveColor}"/>
      </g>
    </svg>
  `;
}

export function buildSectionSvg(svgType, uid = 'ct') {
  switch (svgType) {
    case 'sec_axial':
      return `
        <svg viewBox="0 0 140 140" class="w-full h-full pointer-events-none" role="img" aria-label="Corte Axial TC">
          <rect width="140" height="140" fill="#000"/>
          <circle cx="70" cy="70" r="58" fill="#090d14" stroke="#1e293b" stroke-width="0.9"/>
          <ellipse cx="70" cy="72" rx="48" ry="37" fill="#3a424d" stroke="#7c8796" stroke-width="1.6"/>
          <path d="M32 68 C32 45 50 40 62 49 C64 60 61 84 52 94 C39 95 32 84 32 68 Z" fill="#06080b" stroke="#525c69" stroke-width="1"/>
          <path d="M108 68 C108 45 90 40 78 49 C76 60 79 84 88 94 C101 95 108 84 108 68 Z" fill="#06080b" stroke="#525c69" stroke-width="1"/>
          <path d="M58 66 L44 58 M56 72 L40 75 M82 66 L96 58 M84 72 L100 75" stroke="#64748b" stroke-width="1.2" opacity="0.6"/>
          <ellipse cx="73" cy="64" rx="13" ry="15" fill="#94a0b0" stroke="#cbd5e1" stroke-width="0.8"/>
          <circle cx="67" cy="56" r="5" fill="#cbd5e1"/>
          <circle cx="75" cy="76" r="4.5" fill="#cbd5e1"/>
          <rect x="65" y="36" width="10" height="4.5" rx="1.5" fill="#f8fafc"/>
          <rect x="63" y="83" width="14" height="11" rx="3" fill="#e2e8f0" stroke="#ffffff" stroke-width="1.2"/>
          <circle cx="70" cy="96" r="3" fill="#0f172a" stroke="#f8fafc" stroke-width="1.4"/>
          <g fill="#2dd4bf" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" text-anchor="middle">
            <text x="70" y="13">A</text>
            <text x="70" y="134">P</text>
            <text x="10" y="73">R</text>
            <text x="130" y="73">L</text>
          </g>
          <g transform="translate(106, 102)" opacity="0.9">
            <rect x="0" y="0" width="24" height="24" rx="4" fill="#070b13" stroke="#334155" stroke-width="0.9"/>
            <circle cx="12" cy="6" r="2.2" fill="#94a3b8"/>
            <rect x="8" y="9.5" width="8" height="11" rx="2.5" fill="#475569"/>
            <line x1="3" y1="14" x2="21" y2="14" stroke="#2dd4bf" stroke-width="1.8"/>
          </g>
        </svg>
      `;

    case 'sec_coronal':
      return `
        <svg viewBox="0 0 140 140" class="w-full h-full pointer-events-none" role="img" aria-label="Reconstrucción Coronal MPR">
          <rect width="140" height="140" fill="#000"/>
          <rect x="12" y="12" width="116" height="116" rx="8" fill="#090d14" stroke="#1e293b" stroke-width="0.9"/>
          <path d="M32 28 C34 18 106 18 108 28 L112 118 L28 118 Z" fill="#323943" stroke="#64748b" stroke-width="1.2"/>
          <path d="M67 20 L67 45 L56 54 M73 20 L73 45 L84 54" fill="none" stroke="#020305" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M38 76 C36 46 44 29 62 32 L63 72 C53 71 45 73 38 76 Z" fill="#06080c" stroke="#475569" stroke-width="1"/>
          <path d="M102 79 C104 46 96 29 78 32 L77 62 C88 64 96 71 102 79 Z" fill="#06080c" stroke="#475569" stroke-width="1"/>
          <path d="M64 48 C76 46 91 58 92 75 C82 78 67 77 62 72 Z" fill="#9ca8b8" stroke="#cbd5e1" stroke-width="0.9"/>
          <path d="M34 80 C46 74 62 77 68 85 C63 99 44 104 34 99 Z" fill="#828d9c"/>
          <path d="M96 84 C105 83 108 94 103 101 C96 102 93 93 96 84 Z" fill="#7d8796"/>
          <ellipse cx="52" cy="108" rx="7" ry="10" fill="#a5b0be" stroke="#e2e8f0" stroke-width="0.8"/>
          <ellipse cx="88" cy="106" rx="7" ry="10" fill="#a5b0be" stroke="#e2e8f0" stroke-width="0.8"/>
          <rect x="68" y="76" width="5" height="39" rx="2" fill="#cbd5e1"/>
          <g fill="#2dd4bf" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" text-anchor="middle">
            <text x="70" y="10">S</text>
            <text x="70" y="136">I</text>
            <text x="7" y="73">R</text>
            <text x="133" y="73">L</text>
          </g>
          <g transform="translate(106, 102)" opacity="0.9">
            <rect x="0" y="0" width="24" height="24" rx="4" fill="#070b13" stroke="#334155" stroke-width="0.9"/>
            <circle cx="12" cy="6" r="2.2" fill="#94a3b8"/>
            <rect x="9" y="9.5" width="6" height="11" rx="2" fill="#475569"/>
            <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#2dd4bf" stroke-width="1.8" stroke-dasharray="2.5 1.5"/>
          </g>
        </svg>
      `;

    case 'sec_sagital':
      return `
        <svg viewBox="0 0 140 140" class="w-full h-full pointer-events-none" role="img" aria-label="Reconstrucción Sagital MPR">
          <rect width="140" height="140" fill="#000"/>
          <rect x="12" y="12" width="116" height="116" rx="8" fill="#090d14" stroke="#1e293b" stroke-width="0.9"/>
          <path d="M40 20 C34 45 36 82 40 120 L104 120 C108 82 104 42 96 20 Z" fill="#2c333d" stroke="#64748b" stroke-width="1.1"/>
          <path d="M48 30 C64 28 74 44 74 72 C62 76 50 72 46 60 Z" fill="#070a0f"/>
          <path d="M43 32 L46 67" stroke="#f1f5f9" stroke-width="3.6" stroke-linecap="round"/>
          <ellipse cx="56" cy="64" rx="11" ry="13" fill="#8b96a6"/>
          <path d="M58 54 C60 36 74 36 74 54 L72 118" fill="none" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/>
          <g fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2">
            <rect x="77" y="24" width="12" height="9" rx="1.5"/>
            <rect x="79" y="36" width="12" height="9" rx="1.5"/>
            <rect x="81" y="48" width="12" height="9" rx="1.5"/>
            <rect x="81" y="60" width="12" height="10" rx="1.5"/>
            <rect x="79" y="73" width="13" height="10" rx="1.5"/>
            <rect x="76" y="86" width="14" height="11" rx="1.5"/>
            <rect x="75" y="100" width="14" height="11" rx="1.5"/>
          </g>
          <path d="M93 26 C97 48 97 74 92 111" fill="none" stroke="#11161f" stroke-width="4"/>
          <g stroke="#e2e8f0" stroke-width="2" stroke-linecap="round">
            <line x1="95" y1="30" x2="103" y2="34"/>
            <line x1="97" y1="42" x2="105" y2="47"/>
            <line x1="98" y1="54" x2="106" y2="60"/>
            <line x1="98" y1="67" x2="106" y2="73"/>
            <line x1="96" y1="80" x2="105" y2="85"/>
            <line x1="95" y1="93" x2="104" y2="97"/>
            <line x1="94" y1="106" x2="103" y2="109"/>
          </g>
          <g fill="#2dd4bf" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" text-anchor="middle">
            <text x="70" y="10">S</text>
            <text x="70" y="136">I</text>
            <text x="7" y="73">A</text>
            <text x="133" y="73">P</text>
          </g>
          <g transform="translate(106, 102)" opacity="0.9">
            <rect x="0" y="0" width="24" height="24" rx="4" fill="#070b13" stroke="#334155" stroke-width="0.9"/>
            <circle cx="12" cy="6" r="2.2" fill="#94a3b8"/>
            <rect x="8" y="9.5" width="8" height="11" rx="2.5" fill="#475569"/>
            <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#f59e0b" stroke-width="1.8"/>
          </g>
        </svg>
      `;

    case 'sec_mip':
      return `
        <svg viewBox="0 0 140 140" class="w-full h-full pointer-events-none" role="img" aria-label="Proyección de Máxima Intensidad MIP">
          <defs>
            <filter id="mipGlow_${uid}" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2" result="blur"/>
              <feMerge>
                <feMergeNode in="blur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <rect width="140" height="140" fill="#020305"/>
          <rect x="10" y="10" width="120" height="120" rx="8" fill="#05070b" stroke="#1e293b" stroke-width="0.9"/>
          <ellipse cx="70" cy="70" rx="46" ry="50" fill="#0c1017"/>
          <g fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round" filter="url(#mipGlow_${uid})">
            <path d="M68 18 C69 44 68 68 69 92" stroke-width="7.5"/>
            <path d="M68 38 C56 36 44 41 34 36 M68 38 C82 35 95 40 107 34" stroke-width="3.2"/>
            <path d="M44 39 L37 48 M92 38 L101 46" stroke-width="1.8"/>
            <path d="M68 58 C55 60 44 62 34 65" stroke-width="3.8"/>
            <path d="M36 64 L26 57 M35 65 L24 68 M36 66 L29 77" stroke-width="1.8"/>
            <path d="M69 57 C82 59 94 61 105 64" stroke-width="3.8"/>
            <path d="M103 63 L113 56 M104 64 L116 67 M103 65 L110 76" stroke-width="1.8"/>
            <path d="M69 78 C77 82 84 89 92 94" stroke-width="2"/>
            <path d="M69 91 C61 102 52 114 45 124" stroke-width="5.2"/>
            <path d="M69 91 C77 102 86 114 94 124" stroke-width="5.2"/>
            <path d="M58 106 L62 120 M80 106 L76 120" stroke-width="2.2"/>
          </g>
          <g transform="translate(106, 16)">
            <rect x="0" y="0" width="18" height="18" rx="3" fill="#0b111b" stroke="#334155" stroke-width="0.8"/>
            <path d="M9 14 L9 4 M5.5 7.5 L9 4 L12.5 7.5" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </svg>
      `;

    case 'sec_minip':
      return `
        <svg viewBox="0 0 140 140" class="w-full h-full pointer-events-none" role="img" aria-label="Proyección de Mínima Intensidad MinIP">
          <rect width="140" height="140" fill="#020305"/>
          <rect x="10" y="10" width="120" height="120" rx="8" fill="#181e27" stroke="#1e293b" stroke-width="0.9"/>
          <path d="M22 44 C26 24 52 18 70 20 C88 18 114 24 118 44 L116 112 C102 120 38 120 24 112 Z" fill="#46505e" opacity="0.68"/>
          <path d="M28 50 C31 31 50 26 62 32 L63 108 C45 112 31 105 28 88 Z" fill="#2c3440"/>
          <path d="M112 50 C109 31 90 26 78 32 L77 108 C95 112 109 105 112 88 Z" fill="#2c3440"/>
          <g fill="none" stroke="#000000" stroke-linecap="round" stroke-linejoin="round">
            <path d="M70 16 L70 54" stroke-width="10"/>
            <path d="M70 53 L50 66" stroke-width="7.5"/>
            <path d="M70 53 L92 69" stroke-width="7"/>
            <path d="M54 63 L38 50 M38 50 L30 40 M38 50 L44 37" stroke-width="4.2"/>
            <path d="M50 66 L36 78 M36 78 L27 88 M36 78 L42 94" stroke-width="4.2"/>
            <path d="M50 66 L54 88 M54 88 L49 104 M54 88 L60 102" stroke-width="3.4"/>
            <path d="M88 66 L104 51 M104 51 L111 41 M104 51 L97 38" stroke-width="4"/>
            <path d="M92 69 L106 82 M106 82 L113 94 M106 82 L98 96" stroke-width="4"/>
            <path d="M92 69 L86 90 M86 90 L82 105 M86 90 L93 105" stroke-width="3.2"/>
          </g>
          <path d="M65 18 L65 51 L48 62 M75 18 L75 51 L93 64" fill="none" stroke="rgba(226,232,240,0.32)" stroke-width="0.9"/>
          <g transform="translate(106, 16)">
            <rect x="0" y="0" width="18" height="18" rx="3" fill="#070b13" stroke="#475569" stroke-width="0.8"/>
            <path d="M9 4 L9 14 M5.5 10.5 L9 14 L12.5 10.5" fill="none" stroke="#2dd4bf" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </svg>
      `;

    case 'sec_vr3d':
      return `
        <svg viewBox="0 0 140 140" class="w-full h-full pointer-events-none" role="img" aria-label="Renderizado Volumétrico VR 3D">
          <defs>
            <linearGradient id="bone3d_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef3c7"/>
              <stop offset="45%" stop-color="#d6b482"/>
              <stop offset="100%" stop-color="#7c5b34"/>
            </linearGradient>
            <linearGradient id="vessel3d_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#fca5a5"/>
              <stop offset="42%" stop-color="#dc2626"/>
              <stop offset="100%" stop-color="#7f1d1d"/>
            </linearGradient>
            <radialGradient id="kidney3d_${uid}" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#f59e0b"/>
              <stop offset="60%" stop-color="#b45309"/>
              <stop offset="100%" stop-color="#451a03"/>
            </radialGradient>
          </defs>
          <rect width="140" height="140" fill="#020305"/>
          <rect x="10" y="10" width="120" height="120" rx="8" fill="#05070c" stroke="#1e293b" stroke-width="0.9"/>
          <g fill="url(#bone3d_${uid})" stroke="#451a03" stroke-width="0.6">
            <rect x="57" y="18" width="26" height="13" rx="3"/>
            <rect x="56" y="33" width="28" height="13" rx="3"/>
            <rect x="56" y="48" width="28" height="14" rx="3"/>
            <rect x="55" y="64" width="30" height="14" rx="3"/>
            <rect x="54" y="80" width="32" height="14" rx="3"/>
            <path d="M54 96 L86 96 L98 118 C82 122 58 122 42 118 Z"/>
          </g>
          <g fill="none" stroke="url(#bone3d_${uid})" stroke-width="4.2" stroke-linecap="round">
            <path d="M57 24 C40 28 29 38 24 50"/>
            <path d="M83 24 C100 28 111 38 116 50"/>
            <path d="M56 39 C41 44 33 52 29 61"/>
            <path d="M84 39 C99 44 107 52 111 61"/>
          </g>
          <ellipse cx="38" cy="74" rx="11" ry="15" transform="rotate(-12 38 74)" fill="url(#kidney3d_${uid})" opacity="0.92"/>
          <ellipse cx="102" cy="72" rx="11" ry="15" transform="rotate(12 102 72)" fill="url(#kidney3d_${uid})" opacity="0.92"/>
          <g fill="none" stroke="url(#vessel3d_${uid})" stroke-linecap="round">
            <path d="M72 16 L72 91" stroke-width="8.5"/>
            <path d="M72 68 L44 73 M72 67 L96 71" stroke-width="3.6"/>
            <path d="M72 90 L53 122 M72 90 L91 122" stroke-width="5.8"/>
          </g>
          <path d="M70 20 L70 88" stroke="rgba(255,255,255,0.45)" stroke-width="1.6" stroke-linecap="round"/>
          <g transform="translate(105, 16)" stroke="#fbbf24" stroke-width="1.1" fill="none">
            <polygon points="9,2 16,6 9,10 2,6" fill="rgba(251,191,36,0.18)"/>
            <polygon points="2,6 9,10 9,17 2,13"/>
            <polygon points="16,6 9,10 9,17 16,13"/>
          </g>
        </svg>
      `;

    default:
      return '';
  }
}

export function getCtCardSvgMarkup(card, uid) {
  if (card.deck === 'contrast') return buildContrastPhaseSvg(card.svgType, uid);
  return buildSectionSvg(card.svgType, uid);
}
