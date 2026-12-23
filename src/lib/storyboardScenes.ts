/**
 * High-fidelity storyboard motion graphics generator for complex narrative scenes:
 * - 3D Brain profile with cerebral convolutions, shadows, and annotations
 * - Shield / badge card frame with footballer (Andrés Iniesta Barcelona kit) halftone treatment
 * - Vertical mirror seams and twin splitting badge cards
 * - 3D Brain emergence with hourglass / bowtie diagonal X connecting lines
 * - Kinetic mixed-weight typography ("he play with is mind", "not only his space")
 * - 3D halftone eyeball with orbital camera pan
 * - Spotlight disc on black background with sweeping lighthouse projector beam
 * - Football pitch diagram zooming in around center circle
 */

export interface StoryboardSceneOutput {
  title: string;
  html: string;
  css: string;
  duration: number;
  explanation: string;
}

export const generateStoryboardScene = (promptText: string): StoryboardSceneOutput | null => {
  const p = promptText.toLowerCase();

  // 1. Scene 1 / Brain + Halftone Paper + Curved Arrow Annotations + Blur Cloud Dissolve
  if (
    (p.includes('brain') && (p.includes('halftone') || p.includes('shadows') || p.includes('arrow') || p.includes('profile'))) ||
    (p.includes('scene 1') && p.includes('brain'))
  ) {
    return {
      title: 'Scene 1: 3D Brain Halftone Analysis',
      duration: 4.5,
      explanation: '3D side-profile brain with authentic halftone grain, annotations, and white blur cloud transition.',
      html: `
<div class="sc1-stage">
  <svg class="sc1-svg-filter" width="0" height="0">
    <filter id="sc1-paper-grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" result="noise"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.88  0 0 0 0 0.88  0 0 0 0 0.88  0 0 0 0.35 0"/>
      <feBlend in="SourceGraphic" in2="noise" mode="multiply"/>
    </filter>
    <pattern id="sc1-halftone-dots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1.8" fill="#52525b" opacity="0.45"/>
    </pattern>
  </svg>

  <div class="sc1-canvas">
    <!-- Halftone Paper Background -->
    <div class="sc1-bg-texture"></div>

    <!-- 3D Brain Object (Center-Left) -->
    <div class="sc1-brain-wrapper">
      <svg viewBox="0 0 280 240" class="sc1-brain-svg">
        <defs>
          <radialGradient id="sc1-brain-glow" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#cbd5e1"/>
            <stop offset="75%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#475569"/>
          </radialGradient>
          <linearGradient id="sc1-sulci-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#1e293b"/>
          </linearGradient>
        </defs>

        <!-- Brain Shadow Base -->
        <ellipse cx="140" cy="225" rx="80" ry="12" fill="rgba(0,0,0,0.18)" filter="blur(6px)"/>

        <!-- Cerebrum Main Profile Body -->
        <path d="M70,145 C50,130 45,95 65,70 C85,45 120,38 155,42 C190,46 225,65 235,95 C245,125 230,165 195,178 C175,185 155,182 145,175 C135,188 115,195 95,188 C75,180 70,160 70,145 Z" fill="url(#sc1-brain-glow)" stroke="#475569" stroke-width="2"/>
        <path d="M70,145 C50,130 45,95 65,70 C85,45 120,38 155,42 C190,46 225,65 235,95 C245,125 230,165 195,178 C175,185 155,182 145,175 C135,188 115,195 95,188 C75,180 70,160 70,145 Z" fill="url(#sc1-halftone-dots)" opacity="0.6"/>

        <!-- Cerebellum -->
        <path d="M80,165 C60,175 65,200 90,205 C115,210 135,195 130,175 Z" fill="#94a3b8" stroke="#475569" stroke-width="1.8"/>

        <!-- Brain Stem -->
        <path d="M125,185 C128,215 135,225 145,228 C155,225 150,205 142,180 Z" fill="#64748b"/>

        <!-- Complex Cerebral Sulci & Gyri (Brain Folds) -->
        <g stroke="url(#sc1-sulci-grad)" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.85">
          <path d="M90,75 C110,68 130,85 145,75 C160,65 180,72 195,85"/>
          <path d="M80,105 C105,95 125,115 150,105 C175,95 195,110 215,115"/>
          <path d="M75,135 C100,125 120,140 145,132 C170,125 190,142 205,138"/>
          <path d="M110,50 C125,75 115,100 130,125"/>
          <path d="M150,55 C165,80 155,105 170,130"/>
          <path d="M185,70 C200,95 190,120 205,145"/>
          <path d="M95,145 C115,155 135,148 155,158"/>
        </g>
      </svg>
    </div>

    <!-- Curved Arrow Annotations -->
    <div class="sc1-annotation sc1-ann-top">
      <span class="sc1-ann-label">Shadows</span>
      <svg viewBox="0 0 60 40" class="sc1-arrow-svg">
        <path d="M10,12 Q35,10 50,30" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/>
        <polygon points="50,30 42,26 48,22" fill="#1e293b"/>
      </svg>
    </div>

    <div class="sc1-annotation sc1-ann-bottom">
      <svg viewBox="0 0 60 40" class="sc1-arrow-svg">
        <path d="M50,30 Q25,28 12,12" fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round"/>
        <polygon points="12,12 20,16 14,20" fill="#1e293b"/>
      </svg>
      <span class="sc1-ann-label">Halftone texture</span>
    </div>

    <!-- White Blur Cloud Transition Out Overlay -->
    <div class="sc1-blur-cloud"></div>
  </div>
</div>`,
      css: `
.sc1-stage {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e2e8f0;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.sc1-canvas {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sc1-bg-texture {
  position: absolute;
  inset: 0;
  background-color: #f1f5f9;
  background-image: radial-gradient(#94a3b8 0.75px, transparent 0.75px);
  background-size: 8px 8px;
  opacity: 0.85;
}
.sc1-brain-wrapper {
  position: relative;
  width: 320px;
  height: 280px;
  transform: translateX(-40px);
  animation: sc1BrainEntrance 4.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.sc1-brain-svg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 12px 24px rgba(15, 23, 42, 0.16));
}
.sc1-annotation {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 5;
}
.sc1-ann-label {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #1e293b;
  text-transform: uppercase;
  background: rgba(255, 255, 255, 0.85);
  padding: 3px 8px;
  border-radius: 4px;
  border: 1px solid rgba(148, 163, 184, 0.4);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}
.sc1-arrow-svg {
  width: 50px;
  height: 35px;
}
.sc1-ann-top {
  top: 22%;
  left: 36%;
  animation: sc1FadeLabels 4.5s ease-in-out forwards;
}
.sc1-ann-bottom {
  bottom: 24%;
  left: 48%;
  animation: sc1FadeLabels 4.5s ease-in-out forwards;
}
.sc1-blur-cloud {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.85) 60%, rgba(255, 255, 255, 0) 100%);
  backdrop-filter: blur(28px);
  opacity: 0;
  pointer-events: none;
  z-index: 10;
  animation: sc1DissolveOut 4.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

@keyframes sc1BrainEntrance {
  0% { opacity: 0; transform: translateX(-70px) scale(0.92); filter: blur(4px); }
  15% { opacity: 1; transform: translateX(-40px) scale(1); filter: blur(0px); }
  75% { opacity: 1; transform: translateX(-35px) scale(1.02); filter: blur(0px); }
  100% { opacity: 0; transform: translateX(-30px) scale(1.06); filter: blur(16px); }
}

@keyframes sc1FadeLabels {
  0%, 10% { opacity: 0; transform: translateY(6px); }
  25%, 75% { opacity: 1; transform: translateY(0); }
  90%, 100% { opacity: 0; transform: scale(0.95); filter: blur(6px); }
}

@keyframes sc1DissolveOut {
  0%, 65% { opacity: 0; }
  85%, 100% { opacity: 1; }
}
`,
    };
  }

  // 2. Scene 2 / Andrés Iniesta Barcelona Badge Card Development
  if (
    (p.includes('iniesta') || p.includes('footballer') || p.includes('badge') || p.includes('shield')) &&
    !p.includes('split') && !p.includes('separate') && !p.includes('hourglass') && !p.includes('pitch')
  ) {
    return {
      title: 'Scene 2: Footballer Badge Development',
      duration: 4.5,
      explanation: 'Shield card frame resolving from blur into crisp halftone contrast with Andrés Iniesta Barcelona portrait.',
      html: `
<div class="sc2-stage">
  <div class="sc2-smoke-clearing"></div>
  
  <div class="sc2-badge-card">
    <div class="sc2-card-border"></div>
    <div class="sc2-card-inner">
      <!-- Player Halftone Silhouette (Andrés Iniesta Barcelona Kit) -->
      <svg viewBox="0 0 200 260" class="sc2-player-svg">
        <defs>
          <pattern id="sc2-ht-dots" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.5" fill="#0f172a"/>
          </pattern>
          <linearGradient id="sc2-barca-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#004d98"/>
            <stop offset="50%" stop-color="#a50044"/>
            <stop offset="100%" stop-color="#004d98"/>
          </linearGradient>
        </defs>

        <!-- Player Athletic Silhouette Silhouette -->
        <g class="sc2-player-group">
          <!-- Torso in Barcelona Jersey with Stripes -->
          <path d="M50,170 C40,195 30,240 30,260 L170,260 C170,240 160,195 150,170 C140,165 110,160 100,160 C90,160 60,165 50,170 Z" fill="#1e293b"/>
          <path d="M70,165 L65,260 L90,260 L92,162 Z" fill="#004d98" opacity="0.7"/>
          <path d="M92,162 L90,260 L115,260 L118,162 Z" fill="#a50044" opacity="0.7"/>
          <path d="M118,162 L115,260 L138,260 L132,165 Z" fill="#004d98" opacity="0.7"/>

          <!-- Athletic Neck & Jawline -->
          <polygon points="85,130 115,130 118,165 82,165" fill="#cbd5e1"/>
          
          <!-- Head / Andrés Iniesta Iconic Profile -->
          <ellipse cx="100" cy="100" rx="30" ry="38" fill="#e2e8f0"/>
          <!-- Shaved Hairline -->
          <path d="M72,90 C75,68 95,65 110,65 C125,65 130,85 128,95 C124,75 112,72 100,72 C88,72 76,82 72,90 Z" fill="#475569"/>
          
          <!-- Facial Halftone Shadow Accents -->
          <ellipse cx="90" cy="105" rx="5" ry="3" fill="#64748b"/>
          <ellipse cx="110" cy="105" rx="5" ry="3" fill="#64748b"/>
          <path d="M98,102 L102,118 L96,122 Z" fill="#94a3b8"/>
          <path d="M90,130 Q100,135 110,130" stroke="#475569" stroke-width="2" fill="none"/>

          <!-- Halftone dot screening overlay -->
          <rect x="0" y="0" width="200" height="260" fill="url(#sc2-ht-dots)" opacity="0.45" mix-blend-mode="multiply"/>
        </g>
      </svg>

      <!-- Badge Title Ribbon -->
      <div class="sc2-badge-ribbon">
        <span class="sc2-player-num">8</span>
        <span class="sc2-player-name">A. INIESTA</span>
        <span class="sc2-player-club">FC BARCELONA</span>
      </div>
    </div>
  </div>
</div>`,
      css: `
.sc2-stage {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.sc2-smoke-clearing {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.95) 0%, rgba(226, 232, 240, 0.7) 100%);
  backdrop-filter: blur(20px);
  animation: sc2ClearSmoke 2.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  pointer-events: none;
  z-index: 5;
}
.sc2-badge-card {
  position: relative;
  width: 240px;
  height: 330px;
  clip-path: polygon(18% 0%, 82% 0%, 100% 14%, 100% 86%, 82% 100%, 18% 100%, 0% 86%, 0% 14%);
  background: #0f172a;
  box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  animation: sc2DevelopPhoto 4.5s ease-out forwards;
}
.sc2-card-border {
  position: absolute;
  inset: 3px;
  clip-path: polygon(18% 0%, 82% 0%, 100% 14%, 100% 86%, 82% 100%, 18% 100%, 0% 86%, 0% 14%);
  border: 2px solid rgba(255, 255, 255, 0.65);
  pointer-events: none;
  z-index: 4;
}
.sc2-card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #f1f5f9 0%, #cbd5e1 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
}
.sc2-player-svg {
  width: 100%;
  height: 250px;
  margin-top: 10px;
}
.sc2-badge-ribbon {
  width: 100%;
  background: #0f172a;
  color: #ffffff;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  border-top: 2px solid #a50044;
}
.sc2-player-num {
  font-size: 16px;
  font-weight: 900;
  color: #fbbf24;
}
.sc2-player-name {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
}
.sc2-player-club {
  font-size: 9px;
  font-weight: 600;
  color: #94a3b8;
  letter-spacing: 0.06em;
}

@keyframes sc2ClearSmoke {
  0% { opacity: 1; backdrop-filter: blur(28px); }
  60% { opacity: 0.5; backdrop-filter: blur(8px); }
  100% { opacity: 0; backdrop-filter: blur(0px); display: none; }
}

@keyframes sc2DevelopPhoto {
  0% {
    filter: blur(14px) contrast(0.6) brightness(1.2);
    transform: scale(0.92);
  }
  45% {
    filter: blur(4px) contrast(0.85) brightness(1.08);
    transform: scale(0.98);
  }
  75%, 100% {
    filter: blur(0px) contrast(1.15) brightness(1.0);
    transform: scale(1);
  }
}
`,
    };
  }

  // 3. Scene 3 / Mirror Seam Split
  if (p.includes('scene 3') || (p.includes('mirror') && p.includes('seam') && !p.includes('sliding'))) {
    return {
      title: 'Scene 3: Center Mirror Seam',
      duration: 4.0,
      explanation: 'Badge card bisected vertically down the center face with glowing mirror seam.',
      html: `
<div class="sc3-stage">
  <div class="sc3-card-container">
    <div class="sc3-half sc3-left-half">
      <div class="sc3-badge-card sc3-card-l">
        <div class="sc3-player-graphic"></div>
      </div>
    </div>
    <div class="sc3-mirror-seam"></div>
    <div class="sc3-half sc3-right-half">
      <div class="sc3-badge-card sc3-card-r">
        <div class="sc3-player-graphic"></div>
      </div>
    </div>
  </div>
</div>`,
      css: `
.sc3-stage {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
}
.sc3-card-container {
  position: relative;
  width: 240px;
  height: 330px;
  display: flex;
  overflow: hidden;
  clip-path: polygon(18% 0%, 82% 0%, 100% 14%, 100% 86%, 82% 100%, 18% 100%, 0% 86%, 0% 14%);
  box-shadow: 0 25px 50px rgba(0,0,0,0.25);
}
.sc3-half {
  width: 50%;
  height: 100%;
  overflow: hidden;
  position: relative;
}
.sc3-badge-card {
  position: absolute;
  width: 240px;
  height: 330px;
  background: #0f172a;
}
.sc3-card-l { left: 0; }
.sc3-card-r { right: 0; }
.sc3-player-graphic {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1e293b 0%, #004d98 50%, #a50044 100%);
  opacity: 0.9;
}
.sc3-mirror-seam {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 3px;
  transform: translateX(-50%);
  background: #ffffff;
  box-shadow: 0 0 12px #38bdf8, 0 0 24px #38bdf8;
  z-index: 10;
  animation: sc3SeamPulse 2s ease-in-out infinite;
}
@keyframes sc3SeamPulse {
  0%, 100% { opacity: 0.6; width: 2px; }
  50% { opacity: 1; width: 4px; box-shadow: 0 0 18px #38bdf8, 0 0 32px #00f0ff; }
}
`,
    };
  }

  // 4 & 5. Scene 4 & 5 / Dual Cards Separating + Emerging Brain + Hourglass/X lines + "he play with is mind"
  if (
    p.includes('hourglass') ||
    p.includes('bowtie') ||
    p.includes('play with') ||
    (p.includes('split') && p.includes('brain')) ||
    p.includes('scene 4') ||
    p.includes('scene 5')
  ) {
    const isFullText = p.includes('mind') || p.includes('scene 5');
    return {
      title: isFullText ? 'Scene 5: Mind Hourglass Composition' : 'Scene 4: Card Split & Brain Emergence',
      duration: 5.0,
      explanation: 'Two badge cards slide apart left and right while a 3D brain emerges in center between hourglass X lines.',
      html: `
<div class="sc4-stage">
  <!-- Kinetic Mixed-Weight Typography -->
  <div class="sc4-typography">
    <span class="sc4-thin">he play with</span>
    ${isFullText ? '<span class="sc4-bold">is mind</span>' : ''}
  </div>

  <div class="sc4-composition">
    <!-- Left Separated Badge Card -->
    <div class="sc4-card sc4-card-left">
      <div class="sc4-card-inner">
        <div class="sc4-player-mini"></div>
      </div>
    </div>

    <!-- Diagonal X / Hourglass Bowtie Connecting Lines -->
    <svg viewBox="0 0 600 400" class="sc4-hourglass-svg">
      <defs>
        <linearGradient id="sc4-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="50%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#38bdf8"/>
        </linearGradient>
      </defs>
      <!-- Top-Left to Center to Bottom-Right -->
      <line x1="80" y1="80" x2="300" y2="200" stroke="url(#sc4-line-grad)" stroke-width="2.5" class="sc4-x-line"/>
      <line x1="300" y1="200" x2="520" y2="320" stroke="url(#sc4-line-grad)" stroke-width="2.5" class="sc4-x-line"/>
      <!-- Bottom-Left to Center to Top-Right -->
      <line x1="80" y1="320" x2="300" y2="200" stroke="url(#sc4-line-grad)" stroke-width="2.5" class="sc4-x-line"/>
      <line x1="300" y1="200" x2="520" y2="80" stroke="url(#sc4-line-grad)" stroke-width="2.5" class="sc4-x-line"/>
    </svg>

    <!-- Center Emerging 3D Brain -->
    <div class="sc4-brain-center">
      <svg viewBox="0 0 160 140" class="sc4-brain-svg">
        <path d="M40,80 C30,70 25,50 40,35 C55,20 80,18 100,22 C120,26 140,40 145,60 C150,80 140,105 120,112 C105,118 95,115 88,110 C80,118 68,122 55,118 C42,112 40,95 40,80 Z" fill="#e2e8f0" stroke="#334155" stroke-width="1.8"/>
        <path d="M55,42 C68,38 80,48 90,42 C100,36 112,40 122,50" stroke="#475569" stroke-width="1.6" fill="none"/>
        <path d="M48,62 C64,56 76,68 92,62 C108,56 120,65 132,68" stroke="#475569" stroke-width="1.6" fill="none"/>
        <path d="M45,82 C60,76 72,86 88,80 C102,76 115,86 125,82" stroke="#475569" stroke-width="1.6" fill="none"/>
      </svg>
    </div>

    <!-- Right Separated Badge Card -->
    <div class="sc4-card sc4-card-right">
      <div class="sc4-card-inner">
        <div class="sc4-player-mini"></div>
      </div>
    </div>
  </div>
</div>`,
      css: `
.sc4-stage {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #0f172a;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  color: #ffffff;
}
.sc4-typography {
  position: absolute;
  top: 14%;
  display: flex;
  align-items: baseline;
  gap: 10px;
  z-index: 10;
  animation: sc4TextReveal 4s ease-out forwards;
}
.sc4-thin {
  font-size: 24px;
  font-weight: 200;
  letter-spacing: 0.12em;
  color: #cbd5e1;
  text-transform: uppercase;
}
.sc4-bold {
  font-size: 28px;
  font-weight: 900;
  letter-spacing: 0.08em;
  color: #ffffff;
  text-transform: uppercase;
  text-shadow: 0 0 16px rgba(56, 189, 248, 0.7);
}
.sc4-composition {
  position: relative;
  width: 600px;
  height: 380px;
  display: flex;
  align-items: center;
  justify-content: center;
  ${isFullText ? 'animation: sc4MotionZoom 5s cubic-bezier(0.4, 0, 0.2, 1) forwards;' : ''}
}
.sc4-card {
  position: absolute;
  width: 140px;
  height: 200px;
  clip-path: polygon(18% 0%, 82% 0%, 100% 14%, 100% 86%, 82% 100%, 18% 100%, 0% 86%, 0% 14%);
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
}
.sc4-card-left {
  animation: sc4SlideLeft 5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.sc4-card-right {
  animation: sc4SlideRight 5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.sc4-card-inner {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1e293b 0%, #004d98 100%);
  opacity: 0.85;
}
.sc4-hourglass-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  filter: drop-shadow(0 0 8px rgba(56, 189, 248, 0.6));
}
.sc4-x-line {
  stroke-dasharray: 400;
  stroke-dashoffset: 400;
  animation: sc4DrawLine 2.5s ease-out forwards 0.4s;
}
.sc4-brain-center {
  position: absolute;
  width: 130px;
  height: 110px;
  z-index: 6;
  animation: sc4BrainGrow 5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.sc4-brain-svg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 0 18px rgba(255, 255, 255, 0.8));
}

@keyframes sc4SlideLeft {
  0% { transform: translateX(0); opacity: 0.9; }
  35%, 100% { transform: translateX(-160px); opacity: 1; }
}
@keyframes sc4SlideRight {
  0% { transform: translateX(0); opacity: 0.9; }
  35%, 100% { transform: translateX(160px); opacity: 1; }
}
@keyframes sc4BrainGrow {
  0% { transform: scale(0.2); opacity: 0; }
  25% { transform: scale(0.6); opacity: 0.5; }
  50%, 100% { transform: scale(1.08); opacity: 1; }
}
@keyframes sc4DrawLine {
  to { stroke-dashoffset: 0; }
}
@keyframes sc4TextReveal {
  0% { opacity: 0; transform: translateY(-8px); }
  25%, 100% { opacity: 1; transform: translateY(0); }
}
@keyframes sc4MotionZoom {
  0%, 75% { transform: scale(1); filter: blur(0px); }
  100% { transform: scale(1.3); filter: blur(12px); opacity: 0; }
}
`,
    };
  }

  // 6. Scene 6 / Eyeball Extreme Close-Up Orbit
  if (p.includes('eyeball') || (p.includes('eye') && (p.includes('orbit') || p.includes('close-up')))) {
    return {
      title: 'Scene 6: 3D Eyeball Orbit',
      duration: 4.5,
      explanation: 'Extreme close-up of 3D rendered eyeball with slow orbital camera pan and focus pull.',
      html: `
<div class="sc6-stage">
  <div class="sc6-paper-bg"></div>

  <div class="sc6-camera-orbit">
    <div class="sc6-eyeball">
      <!-- Sclera -->
      <div class="sc6-sclera">
        <!-- Colored Iris & Halftone Texture -->
        <div class="sc6-iris">
          <div class="sc6-pupil"></div>
          <div class="sc6-reflection"></div>
        </div>
        <div class="sc6-veins"></div>
      </div>
    </div>
  </div>
</div>`,
      css: `
.sc6-stage {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e2e8f0;
  overflow: hidden;
}
.sc6-paper-bg {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(#64748b 0.75px, transparent 0.75px);
  background-size: 7px 7px;
  opacity: 0.6;
}
.sc6-camera-orbit {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: sc6CameraOrbit 4.5s ease-in-out forwards;
}
.sc6-eyeball {
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #ffffff 0%, #e2e8f0 55%, #94a3b8 85%, #475569 100%);
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sc6-iris {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: radial-gradient(circle, #0284c7 0%, #0369a1 40%, #0c4a6e 80%, #082f49 100%);
  border: 3px solid rgba(15, 23, 42, 0.4);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.sc6-pupil {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #020617;
}
.sc6-reflection {
  position: absolute;
  top: 24px;
  left: 28px;
  width: 22px;
  height: 16px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.85);
  transform: rotate(-30deg);
  filter: blur(1px);
}
@keyframes sc6CameraOrbit {
  0% { transform: scale(1.1) rotate(-8deg); filter: blur(0px); }
  60% { transform: scale(1.22) rotate(6deg); filter: blur(0px); }
  100% { transform: scale(1.3) rotate(12deg); filter: blur(14px); opacity: 0.1; }
}
`,
    };
  }

  // 7. Scene 7 / Black BG + Spotlight Disc + Sweeping Lighthouse Beam + "not only his space"
  if (
    p.includes('beam') ||
    p.includes('spotlight') ||
    p.includes('lighthouse') ||
    p.includes('not only his') ||
    p.includes('scene 7')
  ) {
    return {
      title: 'Scene 7: Sweeping Projector Beam & Typography',
      duration: 5.0,
      explanation: '3D brain sitting on light-gray circle with a rotating lighthouse projector beam revealing text.',
      html: `
<div class="sc7-stage">
  <!-- Gray Spotlight Disc Stage -->
  <div class="sc7-disc-stage">
    <!-- Center 3D Brain -->
    <div class="sc7-brain">
      <svg viewBox="0 0 100 80" class="sc7-brain-svg">
        <path d="M25,50 C18,45 15,30 25,20 C35,10 50,8 65,12 C78,16 90,26 92,40 C95,52 88,68 75,72 C65,76 58,74 54,70 C50,75 42,78 34,75 C26,70 25,60 25,50 Z" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
        <path d="M35,26 C44,22 52,30 58,26" stroke="#475569" stroke-width="1.2" fill="none"/>
        <path d="M30,40 C40,36 48,44 58,40" stroke="#475569" stroke-width="1.2" fill="none"/>
      </svg>
    </div>

    <!-- Rotating Lighthouse Projector Beam -->
    <div class="sc7-beam-wrapper">
      <div class="sc7-light-cone">
        <!-- Text revealed inside the beam -->
        <div class="sc7-beam-text">
          <span class="sc7-thin">not only his</span>
          <span class="sc7-bold">space</span>
        </div>
      </div>
    </div>
  </div>
</div>`,
      css: `
.sc7-stage {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000000;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.sc7-disc-stage {
  position: relative;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, #cbd5e1 0%, #94a3b8 70%, #64748b 100%);
  box-shadow: 0 0 50px rgba(255, 255, 255, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
}
.sc7-brain {
  position: relative;
  width: 80px;
  height: 65px;
  z-index: 5;
}
.sc7-brain-svg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.4));
}
.sc7-beam-wrapper {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 450px;
  height: 450px;
  transform-origin: 0% 0%;
  animation: sc7BeamSweep 5s ease-in-out forwards;
  pointer-events: none;
  z-index: 6;
}
.sc7-light-cone {
  position: absolute;
  top: 0;
  left: 0;
  width: 380px;
  height: 160px;
  clip-path: polygon(0% 0%, 100% 25%, 100% 75%);
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.4) 60%, rgba(255, 255, 255, 0) 100%);
  display: flex;
  align-items: center;
  padding-left: 90px;
}
.sc7-beam-text {
  display: flex;
  flex-direction: column;
  color: #0f172a;
  animation: sc7TextReveal 5s ease-out forwards;
}
.sc7-thin {
  font-size: 15px;
  font-weight: 300;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.sc7-bold {
  font-size: 24px;
  font-weight: 900;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
@keyframes sc7BeamSweep {
  0% { transform: rotate(-55deg); opacity: 0; }
  15% { opacity: 1; }
  55% { transform: rotate(-15deg); }
  85% { transform: rotate(15deg); opacity: 0.9; }
  100% { transform: rotate(35deg) scale(0.6); opacity: 0; }
}
@keyframes sc7TextReveal {
  0%, 15% { opacity: 0; transform: translateY(-10px); }
  35%, 75% { opacity: 1; transform: translateY(0); }
  90%, 100% { opacity: 0; transform: translateY(15px); }
}
`,
    };
  }

  // 8. Scene 8 / Pitch Diagram Zoom Out around Center Circle
  if (
    p.includes('pitch') ||
    p.includes('penalty arc') ||
    p.includes('goal box') ||
    p.includes('scene 8') ||
    (p.includes('football') && p.includes('diagram'))
  ) {
    return {
      title: 'Scene 8: Football Pitch Diagram Zoom',
      duration: 5.0,
      explanation: 'Camera pulls back revealing football pitch line diagram scaling in around centered brain circle.',
      html: `
<div class="sc8-stage">
  <!-- Pitch Line Diagram (White on Black) -->
  <div class="sc8-pitch-wrapper">
    <svg viewBox="0 0 800 500" class="sc8-pitch-svg">
      <!-- Outer Pitch Boundary -->
      <rect x="40" y="30" width="720" height="440" fill="none" stroke="#ffffff" stroke-width="2.5"/>
      <!-- Halfway Line -->
      <line x1="400" y1="30" x2="400" y2="470" stroke="#ffffff" stroke-width="2.5"/>
      <!-- Center Circle -->
      <circle cx="400" cy="250" r="70" fill="none" stroke="#ffffff" stroke-width="2.5"/>
      <!-- Center Kickoff Spot -->
      <circle cx="400" cy="250" r="3.5" fill="#ffffff"/>

      <!-- Left Penalty Box & Goal Arc -->
      <rect x="40" y="130" width="120" height="240" fill="none" stroke="#ffffff" stroke-width="2.2"/>
      <rect x="40" y="190" width="45" height="120" fill="none" stroke="#ffffff" stroke-width="2.2"/>
      <path d="M160,210 A45,45 0 0,1 160,290" fill="none" stroke="#ffffff" stroke-width="2.2"/>

      <!-- Right Penalty Box & Goal Arc -->
      <rect x="640" y="130" width="120" height="240" fill="none" stroke="#ffffff" stroke-width="2.2"/>
      <rect x="715" y="190" width="45" height="120" fill="none" stroke="#ffffff" stroke-width="2.2"/>
      <path d="M640,210 A45,45 0 0,0 640,290" fill="none" stroke="#ffffff" stroke-width="2.2"/>
    </svg>
  </div>

  <!-- Centered Brain Spotlight Circle (Fixed in position) -->
  <div class="sc8-center-spotlight">
    <div class="sc8-brain-icon">
      <svg viewBox="0 0 100 80" class="sc8-brain-svg">
        <path d="M25,50 C18,45 15,30 25,20 C35,10 50,8 65,12 C78,16 90,26 92,40 C95,52 88,68 75,72 C65,76 58,74 54,70 C50,75 42,78 34,75 C26,70 25,60 25,50 Z" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
      </svg>
    </div>
  </div>

  <!-- Brief Reappearing Light Beam Flash -->
  <div class="sc8-flash-beam"></div>
</div>`,
      css: `
.sc8-stage {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000000;
  overflow: hidden;
}
.sc8-pitch-wrapper {
  position: absolute;
  width: 800px;
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: sc8PitchScaleIn 5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
.sc8-pitch-svg {
  width: 100%;
  height: 100%;
  opacity: 0.9;
  filter: drop-shadow(0 0 10px rgba(255, 255, 255, 0.4));
}
.sc8-center-spotlight {
  position: absolute;
  width: 65px;
  height: 65px;
  border-radius: 50%;
  background: radial-gradient(circle, #cbd5e1 0%, #94a3b8 75%, #475569 100%);
  box-shadow: 0 0 25px rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 5;
}
.sc8-brain-icon {
  width: 44px;
  height: 36px;
}
.sc8-brain-svg {
  width: 100%;
  height: 100%;
}
.sc8-flash-beam {
  position: absolute;
  width: 250px;
  height: 250px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, rgba(56, 189, 248, 0.4) 40%, transparent 70%);
  pointer-events: none;
  z-index: 7;
  animation: sc8FlashFade 5s ease-out forwards;
}

@keyframes sc8PitchScaleIn {
  0% { transform: scale(3.5); opacity: 0; }
  30% { opacity: 0.5; }
  75%, 100% { transform: scale(1); opacity: 1; }
}

@keyframes sc8FlashFade {
  0%, 70% { opacity: 0; }
  78% { opacity: 0.85; transform: scale(1.2); }
  92%, 100% { opacity: 0; transform: scale(1.6); }
}
`,
    };
  }

  return null;
};
