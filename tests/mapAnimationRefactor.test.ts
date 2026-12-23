import {
  generateRealisticMapAnimation,
  resolveMapConfig,
  extractMapConfigFromHtml,
} from '../src/lib/mapAnimationEngine';
import {
  findCountry,
  isPointInCountry,
  getContinentFeature,
} from '../src/lib/countryGeometry';

console.log('========================================================');
console.log('RUNNING REGRESSION TEST SUITE FOR MAP ANIMATION SYSTEM');
console.log('========================================================\n');

let passedTests = 0;
let failedTests = 0;

const assert = (condition: boolean, testName: string, details?: string) => {
  if (condition) {
    console.log(`[PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${testName}`);
    if (details) console.error(`       Details: ${details}`);
    failedTests++;
  }
};

// ============================================================================
// TEST 1 — Japan flag
// Prompt: "make a 2d map highlighting Japan, make the highlight filled with the Japanese flag"
// ============================================================================
console.log('--- Test 1: Japan Flag Highlight ---');
const test1Prompt = 'make a 2d map highlighting Japan, make the highlight filled with the Japanese flag';
const test1Res = generateRealisticMapAnimation(test1Prompt);
const test1Config = test1Res.config;

assert(
  test1Config.highlightCountries.some((c) => c.properties.name.toLowerCase().includes('japan')),
  'Test 1: highlightCountries includes Japan',
  `highlightCountries: ${JSON.stringify(test1Config.highlightCountries.map(c => c.properties.name))}`
);
assert(
  test1Config.fillType === 'flag',
  'Test 1: fillType is "flag"',
  `fillType: ${test1Config.fillType}`
);
assert(
  test1Config.flagCountryCode === 'JPN',
  'Test 1: flagCountryCode is "JPN"',
  `flagCountryCode: ${test1Config.flagCountryCode}`
);
assert(
  test1Config.is3D === false,
  'Test 1: is3D is false (2D map)',
  `is3D: ${test1Config.is3D}`
);
assert(
  test1Config.showCountryMarker === false,
  'Test 1: showCountryMarker is false by default',
  `showCountryMarker: ${test1Config.showCountryMarker}`
);
assert(
  test1Config.showCountryLabel === false,
  'Test 1: showCountryLabel is false by default',
  `showCountryLabel: ${test1Config.showCountryLabel}`
);
assert(
  test1Res.html.includes('country-flag-pattern'),
  'Test 1: Generated HTML contains country-flag-pattern fill'
);
assert(
  !test1Res.html.includes('country-pill'),
  'Test 1: Generated HTML does NOT contain country-pill marker elements'
);

// ============================================================================
// TEST 2 — Remove marker and label
// Start from Test 1.
// Prompt: "remove the marker and the japan text"
// ============================================================================
console.log('\n--- Test 2: Refinement - Remove Marker and Japan Text ---');
const test2Prompt = 'remove the marker and the japan text';
const test2Res = generateRealisticMapAnimation(test2Prompt, test1Res.html);
const test2Config = test2Res.config;

assert(
  test2Config.showCountryMarker === false,
  'Test 2: showCountryMarker is false',
  `showCountryMarker: ${test2Config.showCountryMarker}`
);
assert(
  test2Config.showCountryLabel === false,
  'Test 2: showCountryLabel is false',
  `showCountryLabel: ${test2Config.showCountryLabel}`
);
assert(
  test2Config.highlightCountries.some((c) => c.properties.name.toLowerCase().includes('japan')),
  'Test 2: Preserved Japan highlight',
  `highlightCountries: ${JSON.stringify(test2Config.highlightCountries.map(c => c.properties.name))}`
);
assert(
  test2Config.fillType === 'flag',
  'Test 2: Preserved fillType as "flag"',
  `fillType: ${test2Config.fillType}`
);
assert(
  test2Config.flagCountryCode === 'JPN',
  'Test 2: Preserved flagCountryCode as "JPN"',
  `flagCountryCode: ${test2Config.flagCountryCode}`
);
assert(
  test2Config.is3D === false,
  'Test 2: Preserved is3D as false',
  `is3D: ${test2Config.is3D}`
);
assert(
  test2Config.theme === test1Config.theme,
  'Test 2: Preserved theme',
  `theme: ${test2Config.theme}`
);
assert(
  !test2Res.html.includes('country-pill'),
  'Test 2: Resulting HTML contains no marker or country label'
);

// ============================================================================
// TEST 3 — Scene 2 Africa
// Scene 1: "make a travel map from Japan to Africa using a plane"
// Scene 2: "for the next scene highlight Africa"
// ============================================================================
console.log('\n--- Test 3: Multi-Scene Continuity (Scene 2 Highlight Africa) ---');
const scene1Prompt = 'make a travel map from Japan to Africa using a plane';
const scene1Res = generateRealisticMapAnimation(scene1Prompt);
const scene2Prompt = 'for the next scene highlight Africa';
const scene2Res = generateRealisticMapAnimation(scene2Prompt, scene1Res.html);
const scene2Config = scene2Res.config;

assert(
  scene2Res.html.length > 200 && scene2Res.html.includes('maplibre-viewport'),
  'Test 3: Scene 2 is not blank and is a valid MapLibre map'
);
assert(
  scene2Config.theme === scene1Res.config.theme,
  'Test 3: Scene 2 inherits visual/map style from Scene 1',
  `scene1 theme: ${scene1Res.config.theme}, scene2 theme: ${scene2Config.theme}`
);
assert(
  scene2Config.is3D === scene1Res.config.config?.is3D || scene2Config.is3D === scene1Res.config.is3D,
  'Test 3: Scene 2 inherits 2D/3D mode from Scene 1'
);
assert(
  scene2Config.highlightCountries.some((c) => c.properties.name.toLowerCase().includes('africa')),
  'Test 3: Africa is highlighted in Scene 2',
  `highlightCountries: ${JSON.stringify(scene2Config.highlightCountries.map(c => c.properties.name))}`
);
assert(
  !scene2Config.travel || scene2Config.travel.enabled === false,
  'Test 3: Request did not automatically create an unwanted travel route continuation',
  `travel: ${JSON.stringify(scene2Config.travel)}`
);

// ============================================================================
// TEST 4 — Japan → Africa by plane
// Prompt: "create a travel map from Japan to Africa using a plane"
// ============================================================================
console.log('\n--- Test 4: Japan to Africa by Plane (Airborne Land Destination) ---');
const test4Prompt = 'create a travel map from Japan to Africa using a plane';
const test4Res = generateRealisticMapAnimation(test4Prompt);
const test4Config = test4Res.config;

assert(
  !!test4Config.travel && test4Config.travel.enabled === true,
  'Test 4: Travel is enabled'
);
assert(
  test4Config.travel?.vehicle === 'plane',
  'Test 4: Vehicle is plane',
  `vehicle: ${test4Config.travel?.vehicle}`
);

const t4Origin = test4Config.travel?.origin;
const t4Dest = test4Config.travel?.destination;
const japanCountry = findCountry('Japan');
const africaContinent = getContinentFeature('africa');

assert(
  japanCountry ? isPointInCountry([t4Origin!.lng, t4Origin!.lat], japanCountry) : true,
  'Test 4: Origin is in Japan',
  `origin: ${JSON.stringify(t4Origin)}`
);
assert(
  africaContinent ? isPointInCountry([t4Dest!.lng, t4Dest!.lat], africaContinent) : true,
  'Test 4: Destination is geographically over African land polygon (NOT in the ocean)',
  `destination: ${JSON.stringify(t4Dest)}`
);
assert(
  (test4Config.travel?.waypoints?.length || 0) >= 50,
  'Test 4: Route is aerial arc with waypoints',
  `waypoints count: ${test4Config.travel?.waypoints?.length}`
);

// ============================================================================
// TEST 5 — Japan → Africa by ship
// Prompt: "create a travel map from Japan to Africa using a ship"
// ============================================================================
console.log('\n--- Test 5: Japan to Africa by Ship (Maritime Sea Route) ---');
const test5Prompt = 'create a travel map from Japan to Africa using a ship';
const test5Res = generateRealisticMapAnimation(test5Prompt);
const test5Config = test5Res.config;

assert(
  test5Config.travel?.vehicle === 'ship',
  'Test 5: Vehicle is ship',
  `vehicle: ${test5Config.travel?.vehicle}`
);

const t5Dest = test5Config.travel?.destination;
// Must be coastal water / port area (e.g. Mombasa Port or Suez/Port Said), NOT deep inland
const isCoastalOrPort =
  t5Dest?.name.toLowerCase().includes('port') ||
  t5Dest?.name.toLowerCase().includes('coast') ||
  t5Dest?.name.toLowerCase().includes('mombasa') ||
  t5Dest?.name.toLowerCase().includes('suez');

assert(
  isCoastalOrPort,
  'Test 5: Ship destination is coastal water / port area, NOT deep inland',
  `destination: ${JSON.stringify(t5Dest)}`
);

// Check waypoints follow maritime nodes
assert(
  (test5Config.travel?.waypoints?.length || 0) >= 20,
  'Test 5: Maritime route generated along sea corridor nodes',
  `waypoints count: ${test5Config.travel?.waypoints?.length}`
);

// ============================================================================
// TEST 6 — City destination
// Prompt: "fly from Tokyo to Nairobi"
// ============================================================================
console.log('\n--- Test 6: City Destination Preserved ---');
const test6Prompt = 'fly from Tokyo to Nairobi';
const test6Res = generateRealisticMapAnimation(test6Prompt);
const test6Config = test6Res.config;

assert(
  test6Config.travel?.origin.name.toLowerCase().includes('tokyo'),
  'Test 6: Origin is Tokyo',
  `origin: ${test6Config.travel?.origin.name}`
);
assert(
  test6Config.travel?.destination.name.toLowerCase().includes('nairobi'),
  'Test 6: Destination is Nairobi (preserved exact city, not Kenya centroid)',
  `destination: ${test6Config.travel?.destination.name} [${test6Config.travel?.destination.lng}, ${test6Config.travel?.destination.lat}]`
);
assert(
  Math.abs((test6Config.travel?.destination.lng || 0) - 36.8219) < 0.1 &&
  Math.abs((test6Config.travel?.destination.lat || 0) - (-1.2921)) < 0.1,
  'Test 6: Destination coordinates match Nairobi coordinates exactly'
);

// ============================================================================
// TEST 7 — Style-only refinement
// Initial: "highlight Japan with the Japanese flag"
// Refinement: "make the map light"
// ============================================================================
console.log('\n--- Test 7: Style-Only Refinement ---');
const init7 = generateRealisticMapAnimation('highlight Japan with the Japanese flag');
const refine7 = generateRealisticMapAnimation('make the map light', init7.html);
const config7 = refine7.config;

assert(
  config7.theme === 'light',
  'Test 7: Theme updated to light',
  `theme: ${config7.theme}`
);
assert(
  config7.highlightCountries.some((c) => c.properties.name.toLowerCase().includes('japan')),
  'Test 7: Japan remains highlighted',
  `highlightCountries: ${JSON.stringify(config7.highlightCountries.map(c => c.properties.name))}`
);
assert(
  config7.fillType === 'flag',
  'Test 7: Japanese flag fill remains',
  `fillType: ${config7.fillType}`
);
assert(
  config7.showCountryMarker === false,
  'Test 7: No country marker added',
  `showCountryMarker: ${config7.showCountryMarker}`
);
assert(
  config7.showCountryLabel === false,
  'Test 7: No country label added',
  `showCountryLabel: ${config7.showCountryLabel}`
);

// ============================================================================
// TEST 8 — Explicit marker request
// Prompt: "highlight Japan and add a marker with the label Japan"
// ============================================================================
console.log('\n--- Test 8: Explicit Marker and Label Opt-in ---');
const test8Prompt = 'highlight Japan and add a marker with the label Japan';
const test8Res = generateRealisticMapAnimation(test8Prompt);
const test8Config = test8Res.config;

assert(
  test8Config.showCountryMarker === true,
  'Test 8: showCountryMarker is true when explicitly requested',
  `showCountryMarker: ${test8Config.showCountryMarker}`
);
assert(
  test8Config.showCountryLabel === true,
  'Test 8: showCountryLabel is true when explicitly requested',
  `showCountryLabel: ${test8Config.showCountryLabel}`
);
assert(
  test8Res.html.includes('marker-dot'),
  'Test 8: HTML contains marker-dot'
);
assert(
  test8Res.html.includes('marker-label'),
  'Test 8: HTML contains marker-label'
);

// ============================================================================
// SUMMARY
// ============================================================================
console.log('\n========================================================');
console.log(`TOTAL TESTS: ${passedTests + failedTests}`);
console.log(`PASSED:      ${passedTests}`);
console.log(`FAILED:      ${failedTests}`);
console.log('========================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('All 8 regression test suites passed successfully!\n');
}
