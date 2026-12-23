const fs = require('fs');
const path = require('path');

const stylesDir = path.join(__dirname, '..', 'temp_opuscar', 'styles');
const outPath = path.join(__dirname, '..', 'src', 'lib', 'styleEngine.ts');

const CATEGORY_EMOJIS = {
  'Hand-drawn & Painting': '🎨',
  'Evidence Films': '🔬',
  'East Asian Traditions': '📜',
  'Print & Printmaking': '🖨️',
  'Graphic & Type': '📐',
  'Information & Keynote': '📊',
  'Cartoon & Anime': '🎬',
  'Games': '👾',
  'Cinema & Eras': '🎞️',
  'Materials & 3D': '🧸',
  'Edit & Documentary': '📰',
};

const entries = fs.readdirSync(stylesDir).filter((name) => {
  const jsonPath = path.join(stylesDir, name, 'style.json');
  return fs.existsSync(jsonPath) && name !== '_template';
});

console.log(`Found ${entries.length} styles to process...`);

const parsedStyles = [];

entries.forEach((slug) => {
  const jsonPath = path.join(stylesDir, slug, 'style.json');
  const styleMdPath = path.join(stylesDir, slug, 'STYLE.md');

  const meta = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  let styleMd = '';
  if (fs.existsSync(styleMdPath)) {
    styleMd = fs.readFileSync(styleMdPath, 'utf8');
  }

  // Extract blockquote
  let quote = '';
  const quoteMatch = styleMd.match(/^>\s+([^\n]+(?:\n>\s+[^\n]+)*)/m);
  if (quoteMatch) {
    quote = quoteMatch[1].replace(/\n>\s+/g, ' ').trim();
  }

  // Extract section 1 Essence
  let essence = '';
  const essenceMatch = styleMd.match(/## 1\.\s+Essence[^\n]*\n([\s\S]*?)(?=\n## 2\.|\n##\s|$)/i);
  if (essenceMatch) {
    essence = essenceMatch[1]
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('-'))
      .map((l) => l.replace(/^-\s*\*\*/, '').replace(/\*\*:\s*/, ': ').replace(/^-\s*/, ''))
      .slice(0, 4)
      .join('; ');
  }

  // Extract section 3 Colour logic
  let colourLogic = '';
  const colorMatch = styleMd.match(/## 3\.\s+Colou?r logic[^\n]*\n([\s\S]*?)(?=\n## 4\.|\n##\s|$)/i);
  if (colorMatch) {
    colourLogic = colorMatch[1]
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('-'))
      .slice(0, 3)
      .join(' ')
      .replace(/[*#]/g, '');
  }

  const category = meta.category_en || 'Graphic & Type';
  const emoji = CATEGORY_EMOJIS[category] || '✨';

  // Determine engine
  let engine = '2d-css';
  if (category === 'Materials & 3D' || slug.includes('lowpoly') || slug.includes('iso')) {
    engine = '3d-threejs';
  } else if (slug.includes('map') || slug === 'transit-map' || slug === 'satellite-briefing') {
    engine = 'map';
  } else if (category === 'Hand-drawn & Painting' || category === 'Print & Printmaking' || slug.includes('ascii')) {
    engine = '2d-canvas';
  }

  // Build high-density directing prompt
  const directingPrompt = [
    `STYLE: ${meta.en} (${meta.cn || ''}) - ${category}.`,
    quote ? `ESSENCE: ${quote}` : '',
    meta.line ? `DIRECTOR VISION: "${meta.line}"` : '',
    essence ? `RULES & GRAMMAR: ${essence}` : '',
    colourLogic ? `COLOR LOGIC: ${colourLogic}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  // Generate sensible parameter knobs based on category & slug
  const parameters = [
    {
      id: 'pacing',
      label: 'Directing Pacing',
      type: 'select',
      default: 'balanced',
      options: [
        { value: 'calm', label: 'Calm & Deliberate' },
        { value: 'balanced', label: 'Balanced Cinematic' },
        { value: 'energetic', label: 'Energetic / Fast Beats' },
      ],
    },
    {
      id: 'textureIntensity',
      label: 'Texture & Material Detail',
      type: 'range',
      min: 0,
      max: 100,
      step: 5,
      unit: '%',
      default: 70,
    },
    {
      id: 'cameraMovement',
      label: 'Dynamic Camera Framing',
      type: 'select',
      default: 'cinematic',
      options: [
        { value: 'static', label: 'Locked Grid' },
        { value: 'cinematic', label: 'Smooth Push / Parallax' },
        { value: 'handheld', label: 'Subtle Handheld Drift' },
      ],
    },
    {
      id: 'subtitlesInStyle',
      label: 'Style-Integrated Subtitles',
      type: 'toggle',
      default: true,
    },
  ];

  parsedStyles.push({
    id: meta.slug || slug,
    name: meta.en,
    nameCn: meta.cn,
    num: meta.num,
    category,
    engine,
    description: meta.line || quote || `Cinematic ${meta.en} animation.`,
    recommendedUses: meta.uses || ['Storytelling', 'Explainer'],
    filmExample: meta.film,
    directingPrompt,
    iconEmoji: emoji,
    parameters,
    defaultValues: {
      pacing: 'balanced',
      textureIntensity: 70,
      cameraMovement: 'cinematic',
      subtitlesInStyle: true,
    },
  });
});

// Sort by category then name
parsedStyles.sort((a, b) => {
  if (a.category !== b.category) return a.category.localeCompare(b.category);
  return a.name.localeCompare(b.name);
});

// Add our custom Zack D Informational and Map Animation styles
parsedStyles.unshift(
  {
    id: '3d-informational',
    name: '3D Informational (Zack D Films)',
    nameCn: '3D 解说风格',
    category: '3D Informational & Maps',
    engine: '3d-threejs',
    description: 'Hero object center stage, perspective grid floor, clean studio lighting, floating 3D labels & orbit.',
    recommendedUses: ['Science Explainer', 'Medical Curiosity', 'Viral Factoids'],
    filmExample: 'Zack D Films Factoid',
    directingPrompt: `STYLE: 3D Informational (Zagd / Zack D Films style).
ESSENCE: Clean infinite perspective floor (#0a1628 dark blue grid). Single hero object or stylized 3D character center stage. Three-point lighting (key + fill + rim spotlight). Camera slowly orbits 15° around hero. Text callouts extrude from object in 3D. Smooth transitions with grid ripple.
COLOR LOGIC: Deep navy, electric blue accent, clean white callout text.`,
    iconEmoji: '🔬',
    parameters: [
      {
        id: 'gridColor',
        label: 'Perspective Grid Color',
        type: 'select',
        default: 'blue',
        options: [
          { value: 'blue', label: 'Dark Navy & Electric Blue' },
          { value: 'carbon', label: 'Carbon & Neon Cyan' },
          { value: 'amber', label: 'Dark Slate & Amber' },
        ],
      },
      {
        id: 'cameraOrbit',
        label: 'Camera Orbit Speed',
        type: 'range',
        min: 0,
        max: 100,
        step: 5,
        unit: '%',
        default: 50,
      },
      {
        id: 'calloutExtrusion',
        label: '3D Text Callouts',
        type: 'toggle',
        default: true,
      },
    ],
    defaultValues: {
      gridColor: 'blue',
      cameraOrbit: 50,
      calloutExtrusion: true,
    },
  },
  {
    id: 'map',
    name: 'Realistic Map Journey',
    nameCn: '写实地图航线',
    category: '3D Informational & Maps',
    engine: 'map',
    description: 'Realistic MapLibre GL 3D globe and terrain with camera flight paths, custom vehicles, waypoints and pulsing route lines.',
    recommendedUses: ['Travel Documentary', 'Logistics', 'Historical Expeditions'],
    filmExample: 'The Silk Road Journey',
    directingPrompt: `STYLE: Realistic Map Journey with MapLibre GL 3D camera transitions.
ESSENCE: High-resolution satellite / dark topo tiles with extruded 3D terrain. Smooth bezier camera pitch & bearing flyovers along routes. Animated pulse lines, glowing city pins, and vehicle markers.
COLOR LOGIC: Dark topo (#0b0f19), vibrant amber / cyan route paths (#f59e0b, #06b6d4).`,
    iconEmoji: '🌍',
    parameters: [
      {
        id: 'mapTheme',
        label: 'Map Terrain Theme',
        type: 'select',
        default: 'dark',
        options: [
          { value: 'dark', label: 'Midnight Dark Topo' },
          { value: 'satellite', label: 'Photorealistic Satellite' },
          { value: 'vintage', label: 'Vintage Antique Parchment' },
        ],
      },
      {
        id: 'cameraPitch',
        label: 'Camera 3D Pitch Angle',
        type: 'range',
        min: 0,
        max: 60,
        step: 5,
        unit: '°',
        default: 45,
      },
    ],
    defaultValues: {
      mapTheme: 'dark',
      cameraPitch: 45,
    },
  }
);

const fileContent = `/**
 * Animera Studio & Lemo-Opuscar 56+ Film Styles Registry
 * Contains 67+ meticulously documented styles with master directing prompts,
 * aesthetic grammar, color logic, and interactive user controls.
 */

export interface StyleOption {
  value: string;
  label: string;
}

export interface StyleParameter {
  id: string;
  label: string;
  type: 'range' | 'select' | 'color' | 'toggle';
  default: any;
  options?: StyleOption[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export interface AnimationStyleDefinition {
  id: string;
  name: string;
  nameCn?: string;
  num?: string;
  category: string;
  engine: '2d-css' | '2d-canvas' | '3d-threejs' | 'map';
  description: string;
  recommendedUses: string[];
  filmExample?: string;
  directingPrompt: string;
  iconEmoji: string;
  parameters: StyleParameter[];
  defaultValues: Record<string, any>;
}

export const ANIMATION_STYLES: AnimationStyleDefinition[] = ${JSON.stringify(parsedStyles, null, 2)};

export const STYLE_CATEGORIES: string[] = [
  'All Styles (${parsedStyles.length})',
  '3D Informational & Maps',
  'Hand-drawn & Painting',
  'Evidence Films',
  'East Asian Traditions',
  'Print & Printmaking',
  'Graphic & Type',
  'Information & Keynote',
  'Cartoon & Anime',
  'Games',
  'Cinema & Eras',
  'Materials & 3D',
  'Edit & Documentary',
];

export const getStyleById = (id: string): AnimationStyleDefinition => {
  return (
    ANIMATION_STYLES.find((s) => s.id === id) ||
    ANIMATION_STYLES.find((s) => s.id === '3d-informational') ||
    ANIMATION_STYLES[0]
  );
};

export const getStylesByCategory = (cat: string): AnimationStyleDefinition[] => {
  if (!cat || cat.startsWith('All Styles')) return ANIMATION_STYLES;
  return ANIMATION_STYLES.filter((s) => s.category.toLowerCase() === cat.toLowerCase());
};
`;

fs.writeFileSync(outPath, fileContent, 'utf8');
console.log(`Successfully generated ${parsedStyles.length} animation styles to ${outPath}!`);
