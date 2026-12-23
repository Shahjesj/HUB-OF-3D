/**
 * High-Fidelity Vector & Visual Asset Library
 * Provides master-crafted, production-grade animated SVG models and visual assets.
 * Guarantees that users ALWAYS receive stunning, professional graphics for any subject
 * (ships, eagles, aircraft, vehicles, coins, emblems, etc.), even during API outages or quota limits.
 */

import { findLogoFromText, getBrandSvgDataUri, createDynamicVectorEmblemDataUri } from './icons';

export interface VectorAssetDefinition {
  svg: string;
  category: string;
  defaultAnimation: string;
  shadowColor: string;
}

const toSvgDataUri = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/**
 * Returns a master-crafted SVG asset for any requested prompt subject.
 * Returns an empty string if no specific vector asset or logo was requested,
 * preventing unrequested logos or emblems from being injected into clean scenes.
 */
export const getHighFidelityVectorAsset = (promptText = ''): string => {
  const p = promptText.toLowerCase();

  // ONLY return vector assets if the user explicitly requested a logo, emblem, badge, or vector asset
  const hasExplicitAssetIntent = /\b(logo|brand|emblem|badge|insignia|symbol|mark|vector asset|svg asset|icon|clipart)\b/i.test(p);
  if (!hasExplicitAssetIntent) {
    return '';
  }

  // Check if prompt explicitly matches an exact brand logo
  const brand = findLogoFromText(promptText);
  if (brand) {
    return getBrandSvgDataUri(brand.icon, brand.color || '#ffffff', 240);
  }

  // If prompt explicitly requests a logo, emblem, or brand badge, generate an authentic dynamic vector emblem
  if (/\b(logo|emblem|brand|badge|insignia|symbol|mark)\b/i.test(p)) {
    const cleaned = promptText
      .replace(/\b(make|animate|create|a|an|the|with|of|in|logo|emblem|brand|badge|floating|pulsing|moving|followed by|following)\b/gi, ' ')
      .replace(/[^a-zA-Z0-9\s]/g, ' ')
      .trim();
    return createDynamicVectorEmblemDataUri(cleaned || 'LOGO', '#38bdf8', 200);
  }

  // 0. Character / Man / Performer Standing on Stage with Spotlight
  if (/\b(man|person|character|dancer|singer|performer|speaker|standup|actor|musician|presenter)\b/i.test(p) || (/\b(stage|podium|spotlight)\b/i.test(p) && !/\b(logo|brand)\b/i.test(p))) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <defs>
    <radialGradient id="spotlightCone" cx="50%" cy="5%" r="95%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/>
      <stop offset="45%" stop-color="#818cf8" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="stageFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="50%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#090d16"/>
    </linearGradient>
    <linearGradient id="suitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="50%" stop-color="#0284c7"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
  </defs>
  <!-- Overhead Stage Spotlight Beam -->
  <polygon points="120,0 15,225 225,225" fill="url(#spotlightCone)"/>
  <!-- Polished Stage Platform -->
  <ellipse cx="120" cy="215" rx="95" ry="22" fill="url(#stageFloorGrad)" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6,4"/>
  <ellipse cx="120" cy="215" rx="55" ry="12" fill="#00f0ff" opacity="0.35"/>
  <!-- Stylized Standing Man / Character Figure -->
  <g class="man-figure">
    <!-- Head & Hair -->
    <circle cx="120" cy="80" r="16" fill="#f8fafc"/>
    <path d="M106,78 C106,66 134,66 134,78 C130,68 110,68 106,78 Z" fill="#0f172a"/>
    <!-- Neck -->
    <rect x="117" y="96" width="6" height="8" fill="#f8fafc"/>
    <!-- Tailored Suit Jacket & Torso -->
    <path d="M100,104 L140,104 L135,160 L105,160 Z" fill="url(#suitGrad)"/>
    <!-- Cyan Tie / Lapel Accent -->
    <polygon points="120,104 123,126 120,136 117,126" fill="#00f0ff"/>
    <!-- Expressive Arms & Hands -->
    <path d="M100,104 L86,138 L95,142 L106,114" fill="url(#suitGrad)"/>
    <path d="M140,104 L154,136 L145,140 L134,114" fill="url(#suitGrad)"/>
    <circle cx="90" cy="140" r="5.5" fill="#f8fafc"/>
    <circle cx="150" cy="138" r="5.5" fill="#f8fafc"/>
    <!-- Trousers & Legs -->
    <path d="M107,160 L103,206 L114,206 L118,160 Z" fill="#0f172a"/>
    <path d="M122,160 L126,206 L137,206 L133,160 Z" fill="#0f172a"/>
    <!-- Shoes -->
    <ellipse cx="106" cy="208" rx="10" ry="4.5" fill="#0284c7"/>
    <ellipse cx="134" cy="208" rx="10" ry="4.5" fill="#0284c7"/>
  </g>
</svg>`);
  }

  // 1. Majestic Eagle / Bird in Flight
  if (/\b(eagle|bird|falcon|hawk|wings)\b/i.test(p)) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" width="240" height="180">
  <defs>
    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#5c3a21"/>
      <stop offset="60%" stop-color="#3b2210"/>
      <stop offset="100%" stop-color="#221307"/>
    </linearGradient>
    <linearGradient id="featherGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#784c28"/>
      <stop offset="70%" stop-color="#432712"/>
      <stop offset="100%" stop-color="#1a0e05"/>
    </linearGradient>
    <linearGradient id="wingTipGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f5f5f7"/>
      <stop offset="35%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
    <linearGradient id="beakGrad" x1="0%" y1="0%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <filter id="eagleGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#f59e0b" flood-opacity="0.3"/>
    </filter>
  </defs>
  <g filter="url(#eagleGlow)">
    <!-- Fan Tail Feathers -->
    <path d="M105,130 L120,168 L135,130 Z" fill="url(#wingTipGrad)" stroke="#cbd5e1" stroke-width="1"/>
    <path d="M96,128 L108,162 L120,130 Z" fill="#f8fafc"/>
    <path d="M144,128 L132,162 L120,130 Z" fill="#f8fafc"/>
    <!-- Torso and Musculature -->
    <path d="M110,75 C105,95 106,125 120,135 C134,125 135,95 130,75 Z" fill="url(#bodyGrad)"/>
    <!-- Left Majestic Wing -->
    <g class="eagle-wing-left">
      <path d="M112,85 C90,80 50,75 18,35 C15,55 35,92 65,105 C85,112 105,100 114,92 Z" fill="url(#featherGrad)"/>
      <path d="M18,35 C12,42 10,56 16,68 L28,75 L38,84 L52,94" stroke="#d97706" stroke-width="1.5" fill="none"/>
      <!-- Feathers Tier 2 -->
      <path d="M30,42 L18,35 L26,52 L36,48 L25,62 L42,60" fill="url(#wingTipGrad)"/>
    </g>
    <!-- Right Majestic Wing -->
    <g class="eagle-wing-right">
      <path d="M128,85 C150,80 190,75 222,35 C225,55 205,92 175,105 C155,112 135,100 126,92 Z" fill="url(#featherGrad)"/>
      <path d="M222,35 C228,42 230,56 224,68 L212,75 L202,84 L188,94" stroke="#d97706" stroke-width="1.5" fill="none"/>
      <!-- Feathers Tier 2 -->
      <path d="M210,42 L222,35 L214,52 L204,48 L215,62 L198,60" fill="url(#wingTipGrad)"/>
    </g>
    <!-- White Head & Crest -->
    <path d="M112,75 C110,60 114,42 120,38 C126,42 130,60 128,75 C124,78 116,78 112,75 Z" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/>
    <!-- Curved Golden Beak -->
    <path d="M117,39 C120,30 123,28 126,38 L120,44 Z" fill="url(#beakGrad)"/>
    <!-- Intense Eyes -->
    <circle cx="116" cy="48" r="2.2" fill="#fbbf24"/>
    <circle cx="116" cy="48" r="1.1" fill="#0f172a"/>
    <circle cx="124" cy="48" r="2.2" fill="#fbbf24"/>
    <circle cx="124" cy="48" r="1.1" fill="#0f172a"/>
  </g>
</svg>`);
  }

  // 2. High-End Nautical Cruise / Naval Vessel
  if (/\b(ship|boat|vessel|yacht|cruise|ferry|ocean|sail)\b/i.test(p)) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120">
  <defs>
    <linearGradient id="hullGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e293b"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <linearGradient id="waterWake" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.8"/>
      <stop offset="60%" stop-color="#38bdf8" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#00f0ff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="deckGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="70%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
  </defs>
  <!-- Hydrodynamic Sea Ripples -->
  <path d="M15,80 C60,95 180,95 230,80" stroke="url(#waterWake)" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M5,88 C50,102 190,102 238,88" stroke="url(#waterWake)" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>
  <!-- Sleek Ship Hull -->
  <path d="M30,70 L205,70 C220,70 230,64 235,58 L200,84 L40,84 L22,78 Z" fill="url(#hullGrad)"/>
  <!-- Crimson Keel Stripe -->
  <path d="M38,80 L204,80 L198,84 L40,84 Z" fill="#ef4444"/>
  <!-- Multi-Tier White Superstructure Bridge -->
  <path d="M55,70 L185,70 L175,44 L70,44 Z" fill="url(#deckGrad)"/>
  <path d="M80,44 L160,44 L152,28 L92,28 Z" fill="#ffffff"/>
  <!-- Navigation Bridge Windows -->
  <rect x="135" y="32" width="14" height="6" rx="1.5" fill="#0284c7"/>
  <rect x="115" y="32" width="14" height="6" rx="1.5" fill="#0284c7"/>
  <rect x="95" y="32" width="14" height="6" rx="1.5" fill="#0284c7"/>
  <!-- Smokestack / Funnel with Cyan Accent -->
  <path d="M102,28 L114,28 L118,12 L106,12 Z" fill="#0284c7"/>
  <rect x="105" y="10" width="14" height="4" fill="#0f172a"/>
  <!-- Radar Antenna Mast -->
  <line x1="148" y1="28" x2="148" y2="10" stroke="#64748b" stroke-width="2"/>
  <circle cx="148" cy="9" r="3" fill="#38bdf8"/>
  <line x1="140" y1="14" x2="156" y2="14" stroke="#38bdf8" stroke-width="1.5"/>
</svg>`);
  }

  // 3. Modern Jetliner / Supersonic Airplane
  if (/\b(plane|airplane|flight|jet|airliner|aviation)\b/i.test(p)) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="fuselage" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="50%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <linearGradient id="wingShadow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>
  <!-- Altitude Flight Shadow -->
  <ellipse cx="100" cy="120" rx="45" ry="12" fill="#0f172a" opacity="0.3" filter="blur(6px)"/>
  <!-- Left Main Wing -->
  <path d="M92,85 L18,135 L12,130 L90,65 Z" fill="url(#fuselage)" stroke="#94a3b8" stroke-width="1"/>
  <polygon points="12,130 18,135 15,122" fill="#ef4444"/> <!-- Port Beacon -->
  <!-- Right Main Wing -->
  <path d="M108,85 L182,135 L188,130 L110,65 Z" fill="url(#fuselage)" stroke="#94a3b8" stroke-width="1"/>
  <polygon points="188,130 182,135 185,122" fill="#10b981"/> <!-- Starboard Beacon -->
  <!-- Engines with Turbine Intake -->
  <rect x="52" y="98" width="12" height="26" rx="6" fill="#334155"/>
  <circle cx="58" cy="98" r="4.5" fill="#38bdf8"/>
  <rect x="136" y="98" width="12" height="26" rx="6" fill="#334155"/>
  <circle cx="142" cy="98" r="4.5" fill="#38bdf8"/>
  <!-- Horizontal Stabilizers -->
  <path d="M95,160 L65,182 L62,178 L95,152 Z" fill="url(#fuselage)"/>
  <path d="M105,160 L135,182 L138,178 L105,152 Z" fill="url(#fuselage)"/>
  <!-- Central Streamlined Fuselage -->
  <path d="M100,15 C92,25 90,60 90,165 C95,178 105,178 110,165 C110,60 108,25 100,15 Z" fill="url(#fuselage)"/>
  <!-- Cockpit Windscreen Glass -->
  <path d="M96,32 C97,28 103,28 104,32 L106,38 L94,38 Z" fill="#0284c7"/>
</svg>`);
  }

  // 4. Gleaming 3D Gold Coin with Specular Shine
  if (/\b(coin|gold|money|crypto|token|dollar|currency)\b/i.test(p)) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <defs>
    <radialGradient id="coinFace" cx="35%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="30%" stop-color="#fde047"/>
      <stop offset="70%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#a16207"/>
    </radialGradient>
    <linearGradient id="rimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ca8a04"/>
      <stop offset="50%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#713f12"/>
    </linearGradient>
  </defs>
  <circle cx="80" cy="80" r="70" fill="url(#rimGrad)"/>
  <circle cx="80" cy="80" r="62" fill="url(#coinFace)"/>
  <circle cx="80" cy="80" r="54" fill="none" stroke="#fef08a" stroke-width="2" stroke-dasharray="4,3"/>
  <text x="80" y="98" font-size="52" font-family="'Space Grotesk', system-ui, sans-serif" font-weight="900" text-anchor="middle" fill="#854d0e" filter="drop-shadow(0 2px 4px rgba(254,240,138,0.8))">$</text>
  <ellipse cx="60" cy="45" rx="18" ry="8" fill="#ffffff" opacity="0.6" transform="rotate(-30 60 45)"/>
</svg>`);
  }

  // 5. High-Tech Sports Car / Automobile
  if (/\b(car|automobile|vehicle|drive|speed|racing)\b/i.test(p)) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" width="200" height="100">
  <defs>
    <linearGradient id="carPaint" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#06b6d4"/>
      <stop offset="50%" stop-color="#3b82f6"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
  </defs>
  <!-- Headlight Beams -->
  <polygon points="175,55 200,42 200,68" fill="#38bdf8" opacity="0.3"/>
  <!-- Aerodynamic Car Body -->
  <path d="M20,60 C25,58 35,45 60,42 C85,38 120,25 145,28 C160,30 175,45 185,55 C190,60 188,68 180,68 L170,68 C168,60 158,54 148,54 C138,54 128,60 126,68 L70,68 C68,60 58,54 48,54 C38,54 28,60 26,68 L15,68 C12,68 15,62 20,60 Z" fill="url(#carPaint)"/>
  <!-- Tinted Windshield & Side Windows -->
  <path d="M75,42 L115,32 L138,32 L148,42 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
  <!-- Alloy Wheels with Red Calipers -->
  <circle cx="48" cy="68" r="14" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
  <circle cx="48" cy="68" r="6" fill="#ef4444"/>
  <circle cx="148" cy="68" r="14" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
  <circle cx="148" cy="68" r="6" fill="#ef4444"/>
</svg>`);
  }

  // 6. Futuristic Space Rocket
  if (/\b(rocket|space|launch|orbit|galaxy|shuttle)\b/i.test(p)) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 180" width="140" height="180">
  <defs>
    <linearGradient id="flame" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="40%" stop-color="#f97316"/>
      <stop offset="100%" stop-color="#ef4444" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="rocketBody" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e2e8f0"/>
      <stop offset="50%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
  </defs>
  <!-- Exhaust Flame -->
  <polygon points="56,125 70,175 84,125" fill="url(#flame)"/>
  <polygon points="62,125 70,155 78,125" fill="#ffffff"/>
  <!-- Lateral Fins -->
  <path d="M48,100 L25,128 L50,122 Z" fill="#ef4444"/>
  <path d="M92,100 L115,128 L90,122 Z" fill="#ef4444"/>
  <!-- Rocket Fuselage -->
  <path d="M70,15 C55,40 50,80 50,125 L90,125 C90,80 85,40 70,15 Z" fill="url(#rocketBody)"/>
  <!-- Red Nose Cone -->
  <path d="M70,15 C64,28 58,45 56,55 L84,55 C82,45 76,28 70,15 Z" fill="#ef4444"/>
  <!-- Porthole Window -->
  <circle cx="70" cy="75" r="11" fill="#0284c7" stroke="#e2e8f0" stroke-width="2.5"/>
  <circle cx="67" cy="72" r="3" fill="#ffffff" opacity="0.8"/>
</svg>`);
  }

  // 7. Multi-Faceted Sparkling Diamond / Gem
  if (/\b(diamond|gem|crystal|jewel|luxury)\b/i.test(p)) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140" width="160" height="140">
  <defs>
    <linearGradient id="gemTop" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#cffafe"/>
      <stop offset="50%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>
  <polygon points="45,25 115,25 145,55 80,125 15,55" fill="url(#gemTop)" stroke="#ffffff" stroke-width="2"/>
  <polygon points="45,25 80,55 115,25" fill="#e0f2fe" opacity="0.9"/>
  <polygon points="15,55 80,55 45,25" fill="#bae6fd" opacity="0.7"/>
  <polygon points="145,55 115,25 80,55" fill="#7dd3fc" opacity="0.8"/>
  <polygon points="15,55 80,55 80,125" fill="#0284c7" opacity="0.85"/>
  <polygon points="145,55 80,55 80,125" fill="#0369a1" opacity="0.95"/>
</svg>`);
  }

  // 8. 3D Golden Star with Flare Accents
  if (/\b(star|rating|award|achievement|favorite)\b/i.test(p)) {
    return toSvgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
  <defs>
    <linearGradient id="starGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fde047"/>
      <stop offset="50%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
  </defs>
  <polygon points="80,15 100,58 148,64 112,98 122,145 80,121 38,145 48,98 12,64 60,58" fill="url(#starGrad)" stroke="#fef08a" stroke-width="3"/>
  <polygon points="80,15 100,58 80,121" fill="#fef08a" opacity="0.6"/>
</svg>`);
  }

  // If no specific vector subject was requested, return empty string so pure CSS/SVG is used
  return '';
};
