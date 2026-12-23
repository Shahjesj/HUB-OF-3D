import { ANIMATION_STYLES, STYLE_CATEGORIES, getStyleById, getStylesByCategory } from '../src/lib/styleEngine';

console.log('--- Testing Style Engine ---');
console.log(`Total styles registered: ${ANIMATION_STYLES.length}`);
ANIMATION_STYLES.forEach((s, idx) => {
  if (!s.id) throw new Error(`Missing id at index ${idx}`);
  if (!s.name) throw new Error(`Missing name at index ${idx}`);
  if (!s.category) throw new Error(`Missing category for style ${s.id}`);
  if (!s.description) throw new Error(`Missing description for style ${s.id}`);
});
console.log('All styles have valid id, name, category, and description!');
ANIMATION_STYLES.forEach((s) => {
  if (s.parameters) {
    s.parameters.forEach((p) => {
      if (p.default === undefined) {
        throw new Error(`Style ${s.id} param ${p.id} has undefined default!`);
      }
    });
  }
});
console.log('All parameters have defined defaults!');
console.log(`Total categories: ${STYLE_CATEGORIES.length}`);

if (ANIMATION_STYLES.length < 60) {
  throw new Error(`Expected at least 60 styles, got ${ANIMATION_STYLES.length}`);
}

// Test specific opuscar styles
const testStyles = ['blueprint', 'watercolor', 'claymation', 'pixel-rpg', 'cyberpunk-hud', 'risograph', 'ukiyo-e', '3d-informational'];
for (const styleId of testStyles) {
  const s = getStyleById(styleId);
  if (!s) {
    throw new Error(`Style ${styleId} not found!`);
  }
  if (!s.directingPrompt || s.directingPrompt.length < 50) {
    throw new Error(`Style ${styleId} has invalid directingPrompt`);
  }
  if (!s.parameters || s.parameters.length === 0) {
    throw new Error(`Style ${styleId} missing parameters`);
  }
  console.log(`[PASS] Style '${s.name}' (${s.id}) verified - ${s.parameters.length} parameters, ${s.directingPrompt.length} chars directing prompt.`);
}

// Test category grouping
for (const cat of STYLE_CATEGORIES) {
  const stylesInCat = getStylesByCategory(cat);
  console.log(`[CAT] ${cat}: ${stylesInCat.length} styles`);
  if (stylesInCat.length === 0) {
    throw new Error(`Category ${cat} has no styles!`);
  }
}

console.log('ALL STYLE ENGINE TESTS PASSED! 🎬✨');
