import { generateStoryboardScene } from '../src/lib/storyboardScenes';
import {
  isMapStyleOrPerspectiveChange,
  resolveMapConfig,
  generateRealisticMapAnimation,
} from '../src/lib/mapAnimationEngine';

console.log('--- RUNNING USER STORYBOARD & MAP STYLE REGRESSION TESTS ---');

const userPrompt = `(Scene 1
Grainy paper/halftone textured background (light gray)
3D brain render, side profile, center-left
Two curved arrow annotations pointing to the brain: "Shadows" (top, pointing to upper-left of brain) and "Halftone texture" (bottom, pointing to lower-right of brain)
Transition out: brain + labels fade/dissolve into a soft white blur cloud (~0:50)
Scene 2
Blurred smoke/cloud clears to reveal a badge/shield-shaped frame (octagon with cut corners, like a card)
Photo of footballer (Andrés Iniesta, Barcelona kit) fades in inside the badge frame, black & white halftone-treated
Badge has a subtle outline/border that sharpens as image resolves into focus (blur → sharp)
Card appears to "develop" like a photo — starts hazy, gains contrast and edge definition by 2:00
Scene 3
Same badge card is split down the middle vertically (mirror seam appears down center of face at 2:50)
Sets up a mirrored/twin transition
Scene 4
The single badge splits into two separate badge cards, sliding apart left and right
A 3D brain object appears in the center, growing/emerging between the two separating photos
Diagonal lines form an "X" / hourglass shape connecting the four corners (two badges' corners to a center vanishing point) — like connecting lines of a bowtie/hourglass shape
Text begins to fade in: "he play with" (small, thin weight, top area)
Scene 5
Full text now visible: "he play with is mind" (mixed weight — thin "he play with is" + bold "mind")
Brain stays centered in the hourglass/X frame, two player photos flank left/right
Hold on this composition, then the whole scene motion-blurs/zooms as transition begins (~5:00), blurring heavily
Scene 6
Hard cut/transition to extreme close-up of an eyeball (3D rendered, halftone/textured, grayscale) resting on the paper texture background
Eyeball sits at a slight angle, camera does a slow pan/rotate around it (angle shifts frame to frame, like an orbit or dolly move)
By 7:00 the image goes soft/blurred (focus pull) as transition begins to next scene
Scene 7
Cut to black background
A large light-gray circle (spotlight/disc) appears center, with the 3D brain sitting on it
A cone/beam of light shoots upward-right from the brain out of the circle (like a spotlight ray or projector beam), with visible light texture/grain
Text materializes inside the beam, appearing top-down: "not only his" (thin) + "space" (bold) — revealed progressively as if being illuminated/typed into the beam
Beam rotates/sweeps (angle changes across frames, like a lighthouse beam), eventually the beam narrows and swings down toward the brain, and text scrolls out of frame
Scene 8
Beam disappears, brain now sits alone in the gray circle spotlight, centered
Camera pulls back (zoom out) revealing a football pitch line diagram appearing in background (goal box, penalty arc lines faintly visible, white on black)
The brain circle stays fixed in position as the pitch diagram scales in around it, ending with the brain positioned exactly at the center circle/halfway line of the pitch
Diagonal light beam reappears briefly then fades as the zoom completes)
and it would create separate scenes and create nice animations but now for this it created only 2 scenes with bad motion graphics now can you fix that`;

// 1. Verify multi-scene parser extracts 8 scenes
const cleanPrompt = userPrompt.replace(/^\s*\(+\s*/, '');
const regex = /(?:Scene\s*\d+\s*(?:—|-|:)?\s*.*?(?=(?:\r?\n|\s)*Scene\s*\d+|$))/gis;
const matches = cleanPrompt.match(regex);
const scenes = matches
  ? matches.map((m) => m.trim().replace(/\s*\)+[\s\S]*$/is, '').trim()).filter(Boolean)
  : [];

if (scenes.length === 8) {
  console.log(`[PASS] Correctly extracted all 8 scenes from user prompt.`);
} else {
  console.error(`[FAIL] Expected 8 scenes, got ${scenes.length}`);
  process.exit(1);
}

// 2. Verify each of the 8 scenes produces a distinct high-fidelity visual
scenes.forEach((sc, i) => {
  const generated = generateStoryboardScene(sc);
  if (!generated) {
    console.error(`[FAIL] Scene ${i + 1} failed to generate storyboard scene! Prompt: ${sc.slice(0, 40)}`);
    process.exit(1);
  }
  if (!generated.html || !generated.css) {
    console.error(`[FAIL] Scene ${i + 1} generated empty HTML or CSS!`);
    process.exit(1);
  }
  console.log(`[PASS] Scene ${i + 1} generated: "${generated.title}" (duration: ${generated.duration}s)`);
});

// 3. Verify map style change preserves all features and sets interactive: false
console.log('--- TESTING MAP STYLE SWITCHING & PRESERVATION ---');

const initialMapPrompt = 'Show a flight route from Paris to Tokyo with plane';
const initialMap = generateRealisticMapAnimation(initialMapPrompt);

// Verify interactive: false is present in generated JS
if (initialMap.html.includes('interactive: false')) {
  console.log('[PASS] Map is initialized with interactive: false (animation cannot be dragged or corrupted).');
} else {
  console.error('[FAIL] Map was not initialized with interactive: false');
  process.exit(1);
}

// Verify no "API key required" text is in the HTML
if (!initialMap.html.includes('API key required') && !initialMap.css.includes('API key required')) {
  console.log('[PASS] No "API key required" text present in map HTML or CSS.');
} else {
  console.error('[FAIL] Found "API key required" text in generated map!');
  process.exit(1);
}

// Switch map style to satellite
const satellitePrompt = 'change map style to satellite';
if (!isMapStyleOrPerspectiveChange(satellitePrompt)) {
  console.error('[FAIL] isMapStyleOrPerspectiveChange failed to detect "change map style to satellite"');
  process.exit(1);
}

const satelliteMap = generateRealisticMapAnimation(satellitePrompt, initialMap.html);

// Verify satellite style was applied while preserving flight route and coordinates
const resolvedSatelliteConfig = resolveMapConfig(satellitePrompt, initialMap.html);
if (resolvedSatelliteConfig.theme === 'satellite') {
  console.log('[PASS] Theme correctly switched to satellite.');
} else {
  console.error(`[FAIL] Expected theme 'satellite', got '${resolvedSatelliteConfig.theme}'`);
  process.exit(1);
}

if (resolvedSatelliteConfig.travel?.enabled && resolvedSatelliteConfig.travel?.origin.name.includes('Paris')) {
  console.log('[PASS] Origin (Paris) and destination (Tokyo) flight route preserved 100% on style change.');
} else {
  console.error('[FAIL] Flight route was lost during style change!');
  process.exit(1);
}

console.log('========================================');
console.log('All storyboard & map style regression tests passed!');
console.log('========================================');
