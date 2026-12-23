import { getStarterAnimationForStyle } from '../src/lib/starterTemplates';
import { ANIMATION_STYLES } from '../src/lib/styleEngine';

console.log('--- Testing Starter Animation Templates ---');

const testStyleKeys = [
  '3d-informational',
  '3d-cartoon',
  'map',
  'motion-graphic',
  'watercolor',
  'blueprint',
  'pixel-art',
  'vox-collage',
  'ms-paint',
  'swiss-motion',
];

for (const sId of testStyleKeys) {
  const anim = getStarterAnimationForStyle(sId, `Test ${sId}`);
  if (!anim.html || anim.html.length < 20) {
    throw new Error(`Starter animation for ${sId} has missing or empty HTML!`);
  }
  if (!anim.css || anim.css.length < 20) {
    throw new Error(`Starter animation for ${sId} has missing or empty CSS!`);
  }
  if (!anim.duration || anim.duration <= 0) {
    throw new Error(`Starter animation for ${sId} has invalid duration!`);
  }
  if (!Array.isArray(anim.timelineSegments) || anim.timelineSegments.length === 0) {
    throw new Error(`Starter animation for ${sId} has missing timelineSegments!`);
  }
  console.log(`[PASS] Style '${sId}' starter generated: ${anim.duration}s duration, ${anim.html.length} chars HTML, ${anim.css.length} chars CSS.`);
}

console.log('ALL STARTER TEMPLATE TESTS PASSED! 🎬✨');
