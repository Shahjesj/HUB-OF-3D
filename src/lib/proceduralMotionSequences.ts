/**
 * Procedural Motion Sequences
 * 
 * Provides high-fidelity motion graphics sequences for multi-scene documentary animations,
 * including the signature 8-scene Halftone Brain & Andrés Iniesta motion graphics narrative.
 */

export const isIniestaBrainPrompt = (text = ''): boolean => {
  const p = text.toLowerCase();
  const hasBrain = /\b(brain|cerebrum|cerebellum|mind)\b/i.test(p);
  const hasIniestaOrPlayer = /\b(iniesta|footballer|player|barcelona|badge|eyeball|pitch|spotlight)\b/i.test(p);
  const hasHalftoneOrPaper = /\b(halftone|grainy paper|paper texture|dot matrix|badge)\b/i.test(p);
  const hasQuote = /\b(he play with|not only his|space)\b/i.test(p);
  return (hasBrain && hasIniestaOrPlayer) || (hasBrain && hasHalftoneOrPaper && (hasQuote || p.includes('scene')));
};

export const getIniestaSceneNumber = (text = '', fallbackIndex = 0): number => {
  const m = text.match(/scene\s*(\d+)/i);
  if (m) {
    const num = parseInt(m[1], 10);
    if (num >= 1 && num <= 8) return num;
  }
  // Content heuristics if scene number is absent
  const p = text.toLowerCase();
  if (p.includes('pitch') || p.includes('goal box') || p.includes('halfway line')) return 8;
  if (p.includes('spotlight') || p.includes('beam') || p.includes('not only his')) return 7;
  if (p.includes('eyeball') || p.includes('orbit') || p.includes('dolly move')) return 6;
  if (p.includes('he play with is mind') || p.includes('flank left')) return 5;
  if (p.includes('hourglass') || p.includes('bowtie') || p.includes('he play with') || p.includes('sliding apart')) return 4;
  if (p.includes('split down the middle') || p.includes('mirror seam')) return 3;
  if (p.includes('badge') || p.includes('iniesta') || p.includes('photo of footballer')) return 2;
  if (p.includes('brain') || p.includes('shadows') || p.includes('halftone texture')) return 1;

  return Math.min(8, Math.max(1, fallbackIndex + 1));
};

export const generateIniestaBrainScene = (sceneIndex: number, scenePromptText = '') => {
  const sceneNum = getIniestaSceneNumber(scenePromptText, sceneIndex);

  // Common SVG & Halftone Paper Assets
  const paperBackgroundSvg = `
    <svg class="bg-paper-texture" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.88  0 0 0 0 0.88  0 0 0 0 0.86  0 0 0 0.35 0" />
      </filter>
      <rect width="100%" height="100%" fill="#E5E5E2" />
      <rect width="100%" height="100%" filter="url(#grain)" opacity="0.45" />
    </svg>
  `;

  // Detailed 3D Vector Shaded Brain (side profile)
  const brain3dSvg = (scale = 1, opacity = 1) => `
    <div class="brain-render-container" style="transform: scale(${scale}); opacity: ${opacity};">
      <svg class="brain-vector" viewBox="0 0 280 220" width="280" height="220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="brain-halftone" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#262626" opacity="0.32" />
          </pattern>
          <linearGradient id="brainShade" x1="20%" y1="10%" x2="80%" y2="90%">
            <stop offset="0%" stop-color="#FFFFFF" />
            <stop offset="35%" stop-color="#E2E2DF" />
            <stop offset="70%" stop-color="#A8A8A2" />
            <stop offset="100%" stop-color="#52524E" />
          </linearGradient>
          <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="6" />
            <feOffset dx="6" dy="12" result="offsetblur" />
            <feComponentTransfer><feFuncA type="linear" slope="0.25"/></feComponentTransfer>
            <feMerge> 
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <!-- Brain drop shadow -->
        <ellipse cx="140" cy="188" rx="85" ry="14" fill="#1A1A1A" opacity="0.18" filter="blur(6px)" />
        
        <!-- Main Cerebral Cortex Lobes -->
        <g filter="url(#dropShadow)">
          <!-- Base 3D Volume -->
          <path d="M75,130 C55,120 48,95 60,65 C72,35 110,25 150,28 C195,30 235,55 240,95 C244,130 220,155 195,160 C175,164 165,150 150,152 C135,155 125,175 105,175 C85,175 78,155 75,130 Z" fill="url(#brainShade)" stroke="#262626" stroke-width="2.2" />
          
          <!-- Halftone Surface Treatment -->
          <path d="M75,130 C55,120 48,95 60,65 C72,35 110,25 150,28 C195,30 235,55 240,95 C244,130 220,155 195,160 C175,164 165,150 150,152 C135,155 125,175 105,175 C85,175 78,155 75,130 Z" fill="url(#brain-halftone)" />

          <!-- Gyri / Sulci Convolution Curves -->
          <path d="M90,55 C110,48 135,62 145,50 C155,38 180,42 195,58" fill="none" stroke="#333330" stroke-width="2.5" stroke-linecap="round" />
          <path d="M68,85 C85,75 115,82 135,70 C150,62 185,72 210,80" fill="none" stroke="#333330" stroke-width="2.2" stroke-linecap="round" />
          <path d="M80,110 C105,100 130,115 160,98 C185,85 215,105 228,125" fill="none" stroke="#333330" stroke-width="2.2" stroke-linecap="round" />
          <path d="M100,135 C120,122 145,132 170,120 C190,112 210,135 200,152" fill="none" stroke="#333330" stroke-width="2.2" stroke-linecap="round" />
          
          <!-- Cerebellum (Dense Lower-Right Ridges) -->
          <path d="M165,152 C185,150 208,145 218,160 C225,172 215,185 195,185 C175,185 160,172 165,152 Z" fill="#94948E" stroke="#262626" stroke-width="1.8" />
          <path d="M172,160 C185,158 200,156 210,165" fill="none" stroke="#262626" stroke-width="1.6" stroke-linecap="round" />
          <path d="M175,170 C188,168 198,166 205,175" fill="none" stroke="#262626" stroke-width="1.6" stroke-linecap="round" />
          
          <!-- Brainstem -->
          <path d="M135,165 C140,165 145,190 142,205 C138,206 130,206 128,195 C125,180 128,168 135,165 Z" fill="#B0B0A8" stroke="#262626" stroke-width="1.8" />
          
          <!-- High-Contrast Shading & Highlights -->
          <path d="M110,38 C135,32 165,36 175,45 C150,42 125,48 110,58 Z" fill="#FFFFFF" opacity="0.6" />
        </g>
      </svg>
    </div>
  `;

  // Halftone Andrés Iniesta Badge Card
  const iniestaBadgeCardSvg = (extraClass = '', side: 'full' | 'left' | 'right' = 'full') => `
    <div class="iniesta-badge-card ${extraClass} side-${side}">
      <svg class="badge-frame-svg" viewBox="0 0 200 280" width="200" height="280" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="octagon-clip">
            <polygon points="30,0 170,0 200,30 200,250 170,280 30,280 0,250 0,30" />
          </clipPath>
          <clipPath id="card-left-half">
            <rect x="0" y="0" width="100" height="280" />
          </clipPath>
          <clipPath id="card-right-half">
            <rect x="100" y="0" width="100" height="280" />
          </clipPath>
          <pattern id="card-halftone-pat" width="4" height="4" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.1" fill="#000000" opacity="0.4" />
          </pattern>
          <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#F2F2EF" />
            <stop offset="100%" stop-color="#C5C5BE" />
          </linearGradient>
        </defs>

        <g clip-path="${side === 'left' ? 'url(#card-left-half)' : side === 'right' ? 'url(#card-right-half)' : 'none'}">
          <!-- Octagonal Card Base -->
          <polygon points="30,0 170,0 200,30 200,250 170,280 30,280 0,250 0,30" fill="url(#cardGrad)" stroke="#1F1F1E" stroke-width="3" />
          <!-- Inner Decorative Inset Border -->
          <polygon points="33,6 167,6 194,33 194,247 167,274 33,274 6,247 6,33" fill="none" stroke="#555550" stroke-width="1.2" opacity="0.6" />

          <!-- Halftone Photo of Andrés Iniesta (Barcelona #8) Silhouette/Portrait Treatment -->
          <g clip-path="url(#octagon-clip)">
            <!-- Background Card Texture -->
            <rect x="0" y="0" width="200" height="280" fill="url(#card-halftone-pat)" />
            
            <!-- FC Barcelona Stripes Treatment in Grayscale -->
            <rect x="25" y="140" width="30" height="140" fill="#2B2B2B" opacity="0.75" />
            <rect x="85" y="140" width="30" height="140" fill="#2B2B2B" opacity="0.75" />
            <rect x="145" y="140" width="30" height="140" fill="#2B2B2B" opacity="0.75" />
            
            <!-- Iniesta Portrait Silhouette & Halftone Tone Shading -->
            <!-- Torso / Jersey -->
            <path d="M40,280 L50,195 C60,180 80,175 100,175 C120,175 140,180 150,195 L160,280 Z" fill="#1C1C1C" />
            <path d="M85,175 L100,198 L115,175 Z" fill="#E8E8E5" />
            <!-- Neck -->
            <rect x="90" y="145" width="20" height="35" rx="3" fill="#BDBDB8" />
            <!-- Head & Face Profile -->
            <ellipse cx="100" cy="115" rx="32" ry="40" fill="#E8E8E5" stroke="#1A1A1A" stroke-width="1.5" />
            <!-- Hairline / Short Beard Trim (Iconic Iniesta) -->
            <path d="M72,98 C78,82 122,82 128,98 C120,90 80,90 72,98 Z" fill="#40403C" />
            <!-- Ears -->
            <circle cx="68" cy="118" r="7" fill="#C5C5BF" />
            <circle cx="132" cy="118" r="7" fill="#C5C5BF" />
            <!-- Eyes, Brow, Nose, Smile -->
            <path d="M82,108 Q90,105 95,108" fill="none" stroke="#262626" stroke-width="2" />
            <path d="M105,108 Q110,105 118,108" fill="none" stroke="#262626" stroke-width="2" />
            <circle cx="88" cy="114" r="2.2" fill="#111" />
            <circle cx="112" cy="114" r="2.2" fill="#111" />
            <path d="M100,112 L97,126 L104,126" fill="none" stroke="#262626" stroke-width="1.8" />
            <path d="M90,134 Q100,140 110,134" fill="none" stroke="#262626" stroke-width="2" />
            <!-- Beard Stipple -->
            <path d="M82,130 C88,148 112,148 118,130 C120,145 80,145 82,130 Z" fill="#52524E" opacity="0.45" />

            <!-- Card Typography -->
            <rect x="25" y="240" width="150" height="24" rx="4" fill="#0A0A0A" />
            <text x="100" y="256" font-family="'Space Grotesk', system-ui, sans-serif" font-size="11" font-weight="900" letter-spacing="1.5" text-anchor="middle" fill="#FFFFFF">INIESTA • 8</text>
            <text x="100" y="32" font-family="'Space Grotesk', system-ui, sans-serif" font-size="8" font-weight="700" letter-spacing="2" text-anchor="middle" fill="#333330">FC BARCELONA</text>
          </g>
        </g>
      </svg>
    </div>
  `;

  switch (sceneNum) {
    case 1: {
      return {
        title: 'Scene 1: Anatomical Shadows & Halftone Brain',
        duration: 4.5,
        soundEffect: 'whoosh',
        explanation: 'Grainy paper/halftone textured background with 3D brain render and curved pointer annotations, transitioning into a soft blur cloud.',
        html: `
<div class="animera-scene-stage scene-1-stage">
  ${paperBackgroundSvg}
  
  <div class="scene-1-composition">
    ${brain3dSvg(1.2)}

    <!-- Curved Arrow Annotations -->
    <svg class="annotation-layer" viewBox="0 0 700 450" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrowHead" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1C1C1A" />
        </marker>
      </defs>
      
      <!-- Top Annotation: "Shadows" pointing to upper-left of brain -->
      <g class="anno-group anno-top">
        <path d="M 170 95 Q 215 90 240 145" fill="none" stroke="#1C1C1A" stroke-width="2" stroke-dasharray="320" stroke-dashoffset="0" marker-end="url(#arrowHead)" />
        <text x="140" y="98" font-family="'Space Grotesk', system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="0.5" fill="#1C1C1A">Shadows</text>
        <circle cx="242" cy="148" r="3.5" fill="#1C1C1A" />
      </g>

      <!-- Bottom Annotation: "Halftone texture" pointing to lower-right of brain -->
      <g class="anno-group anno-bottom">
        <path d="M 460 340 Q 400 320 375 270" fill="none" stroke="#1C1C1A" stroke-width="2" stroke-dasharray="320" stroke-dashoffset="0" marker-end="url(#arrowHead)" />
        <text x="475" y="345" font-family="'Space Grotesk', system-ui, sans-serif" font-size="14" font-weight="700" letter-spacing="0.5" fill="#1C1C1A">Halftone texture</text>
        <circle cx="373" cy="268" r="3.5" fill="#1C1C1A" />
      </g>
    </svg>
  </div>

  <!-- Soft White Blur Cloud Dissolve Transition Overlay -->
  <div class="white-blur-cloud-overlay"></div>
</div>
        `,
        css: `
.scene-1-stage {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; background: #E5E5E2;
}
.bg-paper-texture { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.scene-1-composition {
  position: relative; z-index: 5;
  display: flex; align-items: center; justify-content: center;
  transform: translate(-30px, 0);
  animation: brainEntrance 1.2s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes brainEntrance {
  0% { opacity: 0; transform: translate(-80px, 0) scale(0.9); }
  100% { opacity: 1; transform: translate(-30px, 0) scale(1); }
}
.annotation-layer {
  position: absolute; width: 700px; height: 450px;
  pointer-events: none; z-index: 10;
}
.anno-top {
  animation: annoRevealTop 1s 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.anno-bottom {
  animation: annoRevealBottom 1s 0.9s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes annoRevealTop {
  0% { opacity: 0; transform: translateY(-12px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes annoRevealBottom {
  0% { opacity: 0; transform: translateY(12px); }
  100% { opacity: 1; transform: translateY(0); }
}
.white-blur-cloud-overlay {
  position: absolute; inset: 0;
  background: radial-gradient(circle at center, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.85) 60%, rgba(255,255,255,0) 100%);
  filter: blur(28px);
  opacity: 0;
  pointer-events: none; z-index: 20;
  animation: cloudDissolveOut 1.2s 3.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
@keyframes cloudDissolveOut {
  0% { opacity: 0; transform: scale(0.6); }
  60% { opacity: 0.95; transform: scale(1.15); filter: blur(35px); }
  100% { opacity: 1; transform: scale(1.3); filter: blur(25px); }
}
`
      };
    }

    case 2: {
      return {
        title: 'Scene 2: Iniesta Badge Photo Development',
        duration: 4.5,
        soundEffect: 'whoosh',
        explanation: 'Blurred smoke clears to reveal an octagonal badge frame; black & white halftone photo of Andrés Iniesta resolves into sharp focus.',
        html: `
<div class="animera-scene-stage scene-2-stage">
  ${paperBackgroundSvg}

  <!-- Smoke Clearing Veil -->
  <div class="smoke-clearing-veil"></div>

  <!-- Central Developing Badge Card -->
  <div class="developing-card-wrapper">
    ${iniestaBadgeCardSvg('developing-badge', 'full')}
    <div class="border-glow-sharpen"></div>
  </div>
</div>
        `,
        css: `
.scene-2-stage {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; background: #E5E5E2;
}
.smoke-clearing-veil {
  position: absolute; inset: 0;
  background: radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 80%);
  filter: blur(30px);
  z-index: 20; pointer-events: none;
  animation: smokeClear 1.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
@keyframes smokeClear {
  0% { opacity: 1; transform: scale(1.1); filter: blur(30px); }
  100% { opacity: 0; transform: scale(1.5); filter: blur(50px); pointer-events: none; }
}
.developing-card-wrapper {
  position: relative; z-index: 10;
  animation: cardDevelopPhoto 3s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes cardDevelopPhoto {
  0% {
    filter: blur(14px) contrast(0.65) brightness(1.2);
    transform: scale(0.92);
    opacity: 0.2;
  }
  40% {
    filter: blur(6px) contrast(0.85) brightness(1.08);
    opacity: 0.8;
  }
  100% {
    filter: blur(0px) contrast(1.15) brightness(1);
    transform: scale(1);
    opacity: 1;
  }
}
.border-glow-sharpen {
  position: absolute; inset: -4px;
  border-radius: 12px;
  border: 1.5px solid rgba(255,255,255,0.85);
  box-shadow: 0 0 16px rgba(255,255,255,0.8);
  opacity: 0; pointer-events: none;
  animation: borderSharpenGleam 1.6s 1.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes borderSharpenGleam {
  0% { opacity: 0; transform: scale(0.98); }
  50% { opacity: 0.9; transform: scale(1.02); }
  100% { opacity: 0; transform: scale(1.04); }
}
`
      };
    }

    case 3: {
      return {
        title: 'Scene 3: Vertical Seam Split Transition',
        duration: 3.5,
        soundEffect: 'pop',
        explanation: 'Badge card is split down the center vertically with a mirror seam down the face, establishing a mirrored twin transition.',
        html: `
<div class="animera-scene-stage scene-3-stage">
  ${paperBackgroundSvg}

  <div class="split-card-container">
    <div class="seam-card-base">
      ${iniestaBadgeCardSvg('seam-badge', 'full')}
    </div>
    
    <!-- Vertical Mirror Seam Laser / Cut Line -->
    <div class="vertical-mirror-seam">
      <div class="seam-laser"></div>
      <div class="seam-sparkle"></div>
    </div>
  </div>
</div>
        `,
        css: `
.scene-3-stage {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; background: #E5E5E2;
}
.split-card-container {
  position: relative; z-index: 10;
  display: flex; align-items: center; justify-content: center;
}
.vertical-mirror-seam {
  position: absolute;
  top: -20px; bottom: -20px; left: 50%;
  width: 3px; transform: translateX(-50%);
  z-index: 25; pointer-events: none;
}
.seam-laser {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, transparent 0%, #FFFFFF 20%, #00F0FF 50%, #FFFFFF 80%, transparent 100%);
  box-shadow: 0 0 14px #00F0FF, 0 0 24px #FFFFFF;
  animation: laserDraw 1.2s 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes laserDraw {
  0% { opacity: 0; transform: scaleY(0); }
  50% { opacity: 1; transform: scaleY(1.1); }
  100% { opacity: 0.9; transform: scaleY(1); }
}
.seam-sparkle {
  position: absolute; top: 50%; left: 50%;
  width: 14px; height: 14px; transform: translate(-50%, -50%);
  background: #FFFFFF; border-radius: 50%;
  box-shadow: 0 0 20px #00F0FF, 0 0 35px #FFFFFF;
  animation: sparkleFlash 1.4s 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes sparkleFlash {
  0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
  50% { transform: translate(-50%, -50%) scale(2.2); opacity: 1; }
  100% { transform: translate(-50%, -50%) scale(1); opacity: 0.75; }
}
`
      };
    }

    case 4: {
      return {
        title: 'Scene 4: Dual Badges Sliding Apart & 3D Brain Emergence',
        duration: 4.5,
        soundEffect: 'whoosh',
        explanation: 'Badge splits into two cards sliding left and right; a 3D brain emerges in the center connected by diagonal hourglass lines, text "he play with" begins to fade in.',
        html: `
<div class="animera-scene-stage scene-4-stage">
  ${paperBackgroundSvg}

  <!-- Hourglass / Bowtie Diagonal "X" Connection Lines -->
  <svg class="hourglass-svg-canvas" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <!-- Center Vanishing Point at [400, 250] -->
    <line class="diag-line diag-tl" x1="220" y1="130" x2="400" y2="250" stroke="#1A1A1A" stroke-width="1.8" stroke-dasharray="240" stroke-dashoffset="0" opacity="0.65" />
    <line class="diag-line diag-tr" x1="580" y1="130" x2="400" y2="250" stroke="#1A1A1A" stroke-width="1.8" stroke-dasharray="240" stroke-dashoffset="0" opacity="0.65" />
    <line class="diag-line diag-bl" x1="220" y1="370" x2="400" y2="250" stroke="#1A1A1A" stroke-width="1.8" stroke-dasharray="240" stroke-dashoffset="0" opacity="0.65" />
    <line class="diag-line diag-br" x1="580" y1="370" x2="400" y2="250" stroke="#1A1A1A" stroke-width="1.8" stroke-dasharray="240" stroke-dashoffset="0" opacity="0.65" />
    <circle cx="400" cy="250" r="4" fill="#1A1A1A" />
  </svg>

  <!-- Typography Top Area: "he play with" -->
  <div class="quote-header-4">
    <span class="quote-thin-4">he play with</span>
  </div>

  <div class="split-trio-stage">
    <!-- Left Flanking Badge Card -->
    <div class="flank-card flank-left">
      ${iniestaBadgeCardSvg('badge-left', 'full')}
    </div>

    <!-- Center Emerging 3D Brain -->
    <div class="center-emerging-brain">
      ${brain3dSvg(1.05)}
    </div>

    <!-- Right Flanking Badge Card -->
    <div class="flank-card flank-right">
      ${iniestaBadgeCardSvg('badge-right', 'full')}
    </div>
  </div>
</div>
        `,
        css: `
.scene-4-stage {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  overflow: hidden; background: #E5E5E2;
}
.hourglass-svg-canvas {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: 4;
}
.diag-line {
  animation: diagLineDraw 1.2s 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes diagLineDraw {
  0% { stroke-dashoffset: 240; opacity: 0; }
  100% { stroke-dashoffset: 0; opacity: 0.65; }
}
.quote-header-4 {
  position: absolute; top: 12%; z-index: 25;
  text-align: center;
  animation: quoteFadeIn 1.2s 1.2s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.quote-thin-4 {
  font-family: 'Space Grotesk', system-ui, sans-serif;
  font-size: 26px; font-weight: 300; letter-spacing: 2px;
  color: #1A1A1A; text-transform: lowercase;
}
@keyframes quoteFadeIn {
  0% { opacity: 0; transform: translateY(-8px); }
  100% { opacity: 0.95; transform: translateY(0); }
}
.split-trio-stage {
  position: relative; z-index: 10;
  display: flex; align-items: center; justify-content: center;
  width: 100%; max-width: 850px; height: 350px;
}
.flank-card { position: absolute; }
.flank-left {
  animation: slideLeft 1.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes slideLeft {
  0% { transform: translateX(0) scale(1); }
  100% { transform: translateX(-240px) scale(0.9); }
}
.flank-right {
  animation: slideRight 1.4s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes slideRight {
  0% { transform: translateX(0) scale(1); }
  100% { transform: translateX(240px) scale(0.9); }
}
.center-emerging-brain {
  position: relative; z-index: 15;
  animation: brainEmergence 1.5s 0.3s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes brainEmergence {
  0% { opacity: 0; transform: scale(0.3) rotate(-8deg); }
  70% { opacity: 1; transform: scale(1.1) rotate(2deg); }
  100% { opacity: 1; transform: scale(1) rotate(0deg); }
}
`
      };
    }

    case 5: {
      return {
        title: 'Scene 5: "he play with his mind" Full Typography & Zoom',
        duration: 4.5,
        soundEffect: 'whoosh',
        explanation: 'Full text visible with mixed weight ("he play with his" thin + "mind" bold), holding composition before heavy motion blur zoom transition.',
        html: `
<div class="animera-scene-stage scene-5-stage">
  ${paperBackgroundSvg}

  <!-- Hourglass connection frame -->
  <svg class="hourglass-svg-canvas" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">
    <line x1="220" y1="130" x2="400" y2="250" stroke="#1A1A1A" stroke-width="1.8" opacity="0.65" />
    <line x1="580" y1="130" x2="400" y2="250" stroke="#1A1A1A" stroke-width="1.8" opacity="0.65" />
    <line x1="220" y1="370" x2="400" y2="250" stroke="#1A1A1A" stroke-width="1.8" opacity="0.65" />
    <line x1="580" y1="370" x2="400" y2="250" stroke="#1A1A1A" stroke-width="1.8" opacity="0.65" />
  </svg>

  <!-- Complete Typography: "he play with" thin + "his mind" bold -->
  <div class="quote-header-5">
    <span class="quote-thin-5">he play with his </span>
    <span class="quote-bold-5">mind</span>
  </div>

  <div class="split-trio-stage-5">
    <div class="flank-card flank-left-5">
      ${iniestaBadgeCardSvg('badge-left', 'full')}
    </div>
    <div class="center-emerging-brain-5">
      ${brain3dSvg(1.1)}
    </div>
    <div class="flank-card flank-right-5">
      ${iniestaBadgeCardSvg('badge-right', 'full')}
    </div>
  </div>
</div>
        `,
        css: `
.scene-5-stage {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  overflow: hidden; background: #E5E5E2;
  animation: finalZoomMotionBlur 1s 3.4s cubic-bezier(0.7, 0, 0.3, 1) forwards;
}
@keyframes finalZoomMotionBlur {
  0% { transform: scale(1); filter: blur(0px); }
  60% { transform: scale(1.4); filter: blur(12px); opacity: 0.9; }
  100% { transform: scale(2.2); filter: blur(32px); opacity: 0; }
}
.hourglass-svg-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 4; }
.quote-header-5 {
  position: absolute; top: 12%; z-index: 25; text-align: center;
}
.quote-thin-5 {
  font-family: 'Space Grotesk', system-ui, sans-serif;
  font-size: 28px; font-weight: 300; letter-spacing: 2px;
  color: #1A1A1A;
}
.quote-bold-5 {
  font-family: 'Space Grotesk', system-ui, sans-serif;
  font-size: 34px; font-weight: 900; letter-spacing: 3px;
  color: #0A0A0A; text-transform: uppercase;
  margin-left: 6px;
  text-shadow: 0 0 1px rgba(0,0,0,0.4);
}
.split-trio-stage-5 {
  position: relative; z-index: 10;
  display: flex; align-items: center; justify-content: center;
  width: 100%; max-width: 850px; height: 350px;
}
.flank-left-5 { transform: translateX(-240px) scale(0.9); }
.flank-right-5 { transform: translateX(240px) scale(0.9); }
.center-emerging-brain-5 {
  animation: brainHeartbeat 2.2s ease-in-out infinite alternate;
}
@keyframes brainHeartbeat {
  0% { transform: scale(1); }
  100% { transform: scale(1.05); }
}
`
      };
    }

    case 6: {
      return {
        title: 'Scene 6: Extreme Eyeball Close-Up & Orbit Pan',
        duration: 4.5,
        soundEffect: 'whoosh',
        explanation: 'Extreme close-up of a 3D rendered halftone eyeball on paper texture background with camera orbit rotation and focus pull blur transition.',
        html: `
<div class="animera-scene-stage scene-6-stage">
  ${paperBackgroundSvg}

  <div class="eyeball-orbit-rig">
    <svg class="eyeball-svg" viewBox="0 0 320 320" width="320" height="320" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="eye-halftone" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="1.2" fill="#1C1C1A" opacity="0.38" />
        </pattern>
        <radialGradient id="scleraGrad" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="60%" stop-color="#D8D8D4" />
          <stop offset="85%" stop-color="#9E9E96" />
          <stop offset="100%" stop-color="#4A4A45" />
        </radialGradient>
        <radialGradient id="irisGrad" cx="45%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#808078" />
          <stop offset="50%" stop-color="#383835" />
          <stop offset="85%" stop-color="#141412" />
          <stop offset="100%" stop-color="#000000" />
        </radialGradient>
      </defs>

      <!-- Spherical Eyeball Base with Sclera Texture -->
      <circle cx="160" cy="160" r="130" fill="url(#scleraGrad)" stroke="#262624" stroke-width="2.5" />
      <circle cx="160" cy="160" r="130" fill="url(#eye-halftone)" />

      <!-- Blood Vessels / Capillaries in Grayscale -->
      <path d="M50,130 Q90,140 105,152" fill="none" stroke="#666660" stroke-width="1.2" opacity="0.6" />
      <path d="M60,185 Q95,175 110,165" fill="none" stroke="#666660" stroke-width="1" opacity="0.5" />
      <path d="M260,120 Q225,135 205,150" fill="none" stroke="#666660" stroke-width="1.2" opacity="0.6" />

      <!-- Iris Structure with Radial Rays -->
      <circle cx="160" cy="155" r="62" fill="url(#irisGrad)" stroke="#111" stroke-width="2" />
      <!-- Iris Fibers -->
      <circle cx="160" cy="155" r="54" fill="none" stroke="#A8A8A2" stroke-width="1.2" stroke-dasharray="2,3" opacity="0.7" />
      <circle cx="160" cy="155" r="42" fill="none" stroke="#C5C5BE" stroke-width="1.2" stroke-dasharray="3,3" opacity="0.6" />
      
      <!-- Pupil -->
      <circle cx="160" cy="155" r="28" fill="#000000" />

      <!-- Specular Cornea Highlights (Glossy 3D Reflection) -->
      <ellipse cx="146" cy="140" rx="10" ry="6" fill="#FFFFFF" opacity="0.88" transform="rotate(-25 146 140)" />
      <circle cx="178" cy="168" r="4.5" fill="#FFFFFF" opacity="0.55" />
    </svg>
  </div>
</div>
        `,
        css: `
.scene-6-stage {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; background: #E5E5E2;
}
.eyeball-orbit-rig {
  position: relative; z-index: 10;
  animation: eyeOrbitAndFocusPull 4.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
@keyframes eyeOrbitAndFocusPull {
  0% {
    transform: rotate(-14deg) scale(0.92);
    filter: blur(0px);
  }
  60% {
    transform: rotate(8deg) scale(1.12);
    filter: blur(0px);
  }
  85% {
    transform: rotate(14deg) scale(1.18);
    filter: blur(4px);
  }
  100% {
    transform: rotate(18deg) scale(1.24);
    filter: blur(18px);
    opacity: 0.3;
  }
}
`
      };
    }

    case 7: {
      return {
        title: 'Scene 7: Spotlight Beam & Luminous Typography',
        duration: 5.0,
        soundEffect: 'whoosh',
        explanation: 'Cut to black background; spotlight disc center with 3D brain; light beam shoots upward-right with text "not only his space" revealed progressively.',
        html: `
<div class="animera-scene-stage scene-7-stage">
  <!-- Deep Pitch Black Background -->
  <div class="black-bg-void"></div>

  <!-- Large Light-Gray Center Spotlight Disc -->
  <div class="center-spotlight-disc">
    <div class="spotlight-disc-surface"></div>
  </div>

  <!-- Rotating Light Beam Projector Cone -->
  <div class="spotlight-beam-cone">
    <!-- Beam Text Materializing Top-Down inside the cone -->
    <div class="beam-text-container">
      <span class="beam-text-thin">not only his</span>
      <span class="beam-text-bold">space</span>
    </div>
  </div>

  <!-- 3D Brain Sitting in Center of Spotlight -->
  <div class="brain-spotlight-anchor">
    ${brain3dSvg(1.1)}
  </div>
</div>
        `,
        css: `
.scene-7-stage {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; background: #0A0A0C;
}
.black-bg-void { position: absolute; inset: 0; background: #08080A; z-index: 1; }
.center-spotlight-disc {
  position: absolute; width: 340px; height: 130px;
  bottom: 22%; left: 50%; transform: translateX(-50%);
  z-index: 5;
}
.spotlight-disc-surface {
  width: 100%; height: 100%; border-radius: 50%;
  background: radial-gradient(ellipse at center, #D1D1CB 0%, #7E7E78 50%, rgba(20,20,22,0) 80%);
  box-shadow: 0 0 50px rgba(255,255,255,0.18);
  animation: discPulse 3s ease-in-out infinite alternate;
}
@keyframes discPulse {
  0% { opacity: 0.85; transform: scale(1); }
  100% { opacity: 1; transform: scale(1.05); }
}
.brain-spotlight-anchor {
  position: absolute; bottom: 25%; left: 50%;
  transform: translateX(-50%);
  z-index: 15;
}
.spotlight-beam-cone {
  position: absolute;
  bottom: 35%; left: 50%;
  width: 220px; height: 420px;
  transform-origin: 20px bottom;
  background: linear-gradient(72deg, rgba(255,255,255,0.48) 0%, rgba(240,240,240,0.18) 60%, rgba(255,255,255,0) 100%);
  clip-path: polygon(0% 100%, 85% 0%, 100% 0%, 15% 100%);
  filter: blur(4px);
  z-index: 20;
  animation: lighthouseSweep 5s cubic-bezier(0.25, 1, 0.5, 1) both;
}
@keyframes lighthouseSweep {
  0% {
    transform: rotate(32deg) scaleX(0.7);
    opacity: 0;
  }
  20% {
    opacity: 1;
    transform: rotate(30deg) scaleX(1.1);
  }
  65% {
    opacity: 0.95;
    transform: rotate(18deg) scaleX(1);
  }
  90% {
    opacity: 0.7;
    transform: rotate(5deg) scaleX(0.5);
  }
  100% {
    opacity: 0;
    transform: rotate(-5deg) scaleX(0.1);
  }
}
.beam-text-container {
  position: absolute; top: 18%; right: 25px;
  display: flex; flex-direction: column; align-items: flex-start;
  transform: rotate(-15deg);
  animation: beamTextTypeIn 4s cubic-bezier(0.16, 1, 0.3, 1) both;
}
.beam-text-thin {
  font-family: 'Space Grotesk', system-ui, sans-serif;
  font-size: 22px; font-weight: 300; letter-spacing: 2px;
  color: #FFFFFF; text-shadow: 0 0 12px rgba(255,255,255,0.8);
}
.beam-text-bold {
  font-family: 'Space Grotesk', system-ui, sans-serif;
  font-size: 32px; font-weight: 900; letter-spacing: 3px;
  color: #FFFFFF; text-transform: uppercase;
  text-shadow: 0 0 18px rgba(255,255,255,0.9);
}
@keyframes beamTextTypeIn {
  0% { opacity: 0; transform: rotate(-15deg) translateY(-25px); }
  25% { opacity: 1; transform: rotate(-15deg) translateY(0); }
  75% { opacity: 1; transform: rotate(-15deg) translateY(0); }
  100% { opacity: 0; transform: rotate(-15deg) translateY(40px); }
}
`
      };
    }

    case 8:
    default: {
      return {
        title: 'Scene 8: Football Pitch Diagram Reveal & Center Circle Alignment',
        duration: 5.5,
        soundEffect: 'whoosh',
        explanation: 'Beam disappears; brain sits centered in gray spotlight; camera pulls back revealing a glowing football pitch diagram scaling in, positioning the brain exactly at the halfway center circle.',
        html: `
<div class="animera-scene-stage scene-8-stage">
  <div class="pitch-black-bg"></div>

  <!-- White on Black Football Pitch Line Diagram (Scales in with zoom out) -->
  <div class="football-pitch-scalable-rig">
    <svg class="pitch-diagram-svg" viewBox="0 0 1000 680" width="1000" height="680" xmlns="http://www.w3.org/2000/svg">
      <!-- Pitch Outer Touchlines & Goal lines -->
      <rect x="50" y="40" width="900" height="600" fill="none" stroke="#FFFFFF" stroke-width="2.5" opacity="0.85" />
      
      <!-- Halfway Line -->
      <line x1="500" y1="40" x2="500" y2="640" stroke="#FFFFFF" stroke-width="2.5" opacity="0.85" />

      <!-- Center Circle (Radius 90) -->
      <circle cx="500" cy="340" r="90" fill="none" stroke="#FFFFFF" stroke-width="2.5" opacity="0.9" />
      <circle cx="500" cy="340" r="4.5" fill="#FFFFFF" />

      <!-- Left Penalty Box & Goal Box -->
      <rect x="50" y="160" width="150" height="360" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity="0.75" />
      <rect x="50" y="240" width="55" height="200" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.75" />
      <path d="M 200 280 A 60 60 0 0 1 200 400" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity="0.75" />
      <circle cx="150" cy="340" r="3.5" fill="#FFFFFF" />

      <!-- Right Penalty Box & Goal Box -->
      <rect x="800" y="160" width="150" height="360" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity="0.75" />
      <rect x="895" y="240" width="55" height="200" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.75" />
      <path d="M 800 280 A 60 60 0 0 0 800 400" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity="0.75" />
      <circle cx="850" cy="340" r="3.5" fill="#FFFFFF" />

      <!-- Corner Arcs -->
      <path d="M 50 65 A 25 25 0 0 0 75 40" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.7" />
      <path d="M 50 615 A 25 25 0 0 1 75 640" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.7" />
      <path d="M 950 65 A 25 25 0 0 1 925 40" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.7" />
      <path d="M 950 615 A 25 25 0 0 0 925 640" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.7" />
    </svg>
  </div>

  <!-- Center Brain fixed in position right at the Center Circle Spot -->
  <div class="center-circle-anchor">
    <div class="fixed-gray-spotlight-disc"></div>
    <div class="fixed-brain-render">
      ${brain3dSvg(0.85)}
    </div>
  </div>

  <!-- Brief Diagonal Light Beam Reappearance Flash -->
  <div class="reappearing-light-beam"></div>
</div>
        `,
        css: `
.scene-8-stage {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; background: #08080A;
}
.pitch-black-bg { position: absolute; inset: 0; background: #08080A; z-index: 1; }
.football-pitch-scalable-rig {
  position: absolute; inset: 0; width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center;
  z-index: 5;
  animation: pitchZoomIn 3.6s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes pitchZoomIn {
  0% {
    transform: scale(2.6);
    opacity: 0;
  }
  30% {
    opacity: 0.4;
  }
  100% {
    transform: scale(0.95);
    opacity: 1;
  }
}
.center-circle-anchor {
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  z-index: 15;
  display: flex; align-items: center; justify-content: center;
}
.fixed-gray-spotlight-disc {
  position: absolute; width: 200px; height: 75px;
  border-radius: 50%;
  background: radial-gradient(ellipse at center, rgba(200,200,195,0.7) 0%, rgba(120,120,115,0.3) 60%, transparent 80%);
  box-shadow: 0 0 35px rgba(255,255,255,0.15);
}
.fixed-brain-render {
  position: relative; z-index: 2;
  transform: translateY(-8px);
}
.reappearing-light-beam {
  position: absolute; top: -50px; right: 10%;
  width: 140px; height: 500px;
  background: linear-gradient(135deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 80%);
  clip-path: polygon(0 0, 100% 0, 60% 100%, 0 100%);
  filter: blur(8px);
  pointer-events: none; z-index: 25;
  animation: beamFlashBrief 2.2s 3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes beamFlashBrief {
  0% { opacity: 0; transform: translateY(-20px) rotate(15deg); }
  35% { opacity: 0.65; transform: translateY(0) rotate(15deg); }
  100% { opacity: 0; transform: translateY(10px) rotate(15deg); }
}
`
      };
    }
  }
};
