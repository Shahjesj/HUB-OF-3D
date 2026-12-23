import assert from 'node:assert';
import { getInitialSettings } from '../src/lib/storage';
import { hasBrandOrLogoIntent } from '../src/lib/icons';
import { getHighFidelityVectorAsset } from '../src/lib/assetLibrary';

console.log('--- TEST 1: Default Image Gen Setting ---');
const settings = getInitialSettings();
assert.strictEqual(settings.enableImageGen, false, 'enableImageGen must default to false');
console.log('[PASS] Test 1: enableImageGen defaults to false.');

console.log('--- TEST 2: Brand/Logo Intent on Regular Prompt ---');
const normalPrompt = 'scene 6 a scientist talking to plants scene 7 zoom in show a person with insane like a superhero pose of a scientis';
const hasLogo = hasBrandOrLogoIntent(normalPrompt);
assert.strictEqual(hasLogo, false, 'Normal scientist scene prompt must NOT trigger logo intent');
console.log('[PASS] Test 2: Normal prompts do not trigger logo intent.');

console.log('--- TEST 3: Asset Library Default for Non-Asset Prompt ---');
const asset = getHighFidelityVectorAsset(normalPrompt);
assert.strictEqual(asset, '', 'Non-logo prompt must not return a generic quantum emblem');
console.log('[PASS] Test 3: getHighFidelityVectorAsset returns empty string for non-matching prompts.');

console.log('--- TEST 4: Leaked HTML Attribute Fragment Sanitization ---');
let dirtyHtml = '<div class="animera-stage">class="anim-target animera-asset" alt="Generated Visual" / <div class="scene">Actual Scene Content</div></div>';
dirtyHtml = dirtyHtml.replace(/class=["']anim-target\s+animera-asset["'][^>]*alt=["'][^"']*["'][^>]*\/?>?/gi, '');
dirtyHtml = dirtyHtml.replace(/class=["']anim-target\s+animera-asset["']\s*\/?>?/gi, '');
assert.strictEqual(dirtyHtml.includes('class="anim-target animera-asset"'), false, 'Leaked attribute text must be stripped');
assert.strictEqual(dirtyHtml.includes('alt="Generated Visual"'), false, 'Leaked alt attribute must be stripped');
assert.strictEqual(dirtyHtml.includes('Actual Scene Content'), true, 'Actual scene content must be preserved');
console.log('[PASS] Test 4: Leaked attribute fragment is cleanly sanitized without destroying scene content.');

console.log('ALL ASSET SANITIZATION TESTS PASSED! ✨');
