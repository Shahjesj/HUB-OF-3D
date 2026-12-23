import {
  isTravelRouteRequest,
  isExplicitCountryBoundaryRequest,
  isCountryBoundaryOnlyRequest,
  resolveCountryFromPrompt,
} from '../src/lib/countryBoundaries';
import {
  isCountryBoundaryRequest,
  generateRealisticMapAnimation,
  resolveMapConfig,
  extractMapConfigFromHtml,
} from '../src/lib/mapAnimationEngine';
import { isPointInLand } from '../src/lib/countryGeometry';
import { isChatAppRequest } from '../src/lib/aiService';

type ExpectedResult = 'boundary' | 'travel' | 'neither';

interface TestCase {
  prompt: string;
  expected: ExpectedResult;
  description: string;
}

const testCases: TestCase[] = [
  // Explicit country boundary / highlight
  {
    prompt: 'Highlight India',
    expected: 'boundary',
    description: 'Explicit highlight keyword with country name',
  },
  {
    prompt: 'Outline Japan',
    expected: 'boundary',
    description: 'Explicit outline keyword with country name',
  },
  {
    prompt: 'Show the border of France',
    expected: 'boundary',
    description: 'Explicit border keyword with country name',
  },
  {
    prompt: 'Highlight India while showing its border',
    expected: 'boundary',
    description: 'Multiple explicit boundary keywords with country name',
  },

  // Travel / Route / Flight / Journey animations (MUST NOT route to boundary)
  {
    prompt: 'Travel map from India to Japan',
    expected: 'travel',
    description: 'Travel map from country to country',
  },
  {
    prompt: 'Animate a route from France to Italy',
    expected: 'travel',
    description: 'Route animation between countries',
  },
  {
    prompt: 'Show a flight path from Delhi to Tokyo',
    expected: 'travel',
    description: 'Flight path between cities',
  },
  {
    prompt: 'Create a journey through India',
    expected: 'travel',
    description: 'Journey across/through a country',
  },
  {
    prompt: 'Animate a path across Japan',
    expected: 'travel',
    description: 'Path across a country',
  },
  {
    prompt: 'Show India and animate a route to Nepal',
    expected: 'travel',
    description: 'Country mention with travel route to another country',
  },
  {
    prompt: 'Create a journey map across Europe',
    expected: 'travel',
    description: 'Journey across continent/region',
  },
  {
    prompt: 'Animate a travel route through India',
    expected: 'travel',
    description: 'Travel route through country',
  },
  {
    prompt: 'Show a plane traveling from New York to London',
    expected: 'travel',
    description: 'Plane traveling between locations',
  },

  // Country name alone (Must NEVER trigger country-boundary)
  {
    prompt: 'India',
    expected: 'neither',
    description: 'Country name alone must not trigger boundary highlight',
  },
  {
    prompt: 'Japan',
    expected: 'neither',
    description: 'Country name alone must not trigger boundary highlight',
  },
  {
    prompt: 'France',
    expected: 'neither',
    description: 'Country name alone must not trigger boundary highlight',
  },
];

console.log('--- RUNNING MAP INTENT & DISPATCH REGRESSION TESTS ---\n');

let failedCount = 0;
let passedCount = 0;

for (const tc of testCases) {
  const isTravel = isTravelRouteRequest(tc.prompt);
  const isExplicitBoundary = isExplicitCountryBoundaryRequest(tc.prompt);
  const isBoundaryOnly = isCountryBoundaryOnlyRequest(tc.prompt);
  const engineBoundary = isCountryBoundaryRequest(tc.prompt);

  // Dispatch through master animation generator
  const generated = generateRealisticMapAnimation(tc.prompt);
  const isGeneratedTravel = generated.animationTitle.includes('Flight Route') ||
    generated.animationTitle.includes('Travel Route') ||
    generated.animationTitle.includes('Travel Journey') ||
    generated.animationTitle.includes('Voyage Route') ||
    generated.animationTitle.includes('Flyover');
  const isGeneratedBoundary = generated.animationTitle.startsWith('Boundary:') ||
    generated.animationTitle.startsWith('Territory:') ||
    generated.animationTitle.startsWith('Country Highlight:');

  let actualResult: ExpectedResult = 'neither';
  if (isGeneratedBoundary && isBoundaryOnly) {
    actualResult = 'boundary';
  } else if (isGeneratedTravel) {
    actualResult = 'travel';
  }

  const passed =
    tc.expected === 'boundary'
      ? actualResult === 'boundary' && !isTravel
      : tc.expected === 'travel'
      ? actualResult === 'travel' && !engineBoundary && !isBoundaryOnly
      : !engineBoundary && !isBoundaryOnly;

  if (passed) {
    console.log(`[PASS] "${tc.prompt}" -> ${tc.expected.toUpperCase()} (Title: "${generated.animationTitle}")`);
    passedCount++;
  } else {
    console.error(`[FAIL] "${tc.prompt}"`);
    console.error(`       Expected: ${tc.expected}`);
    console.error(`       Actual:   ${actualResult} (Generated Title: "${generated.animationTitle}")`);
    console.error(`       Flags: isTravel=${isTravel}, isExplicitBoundary=${isExplicitBoundary}, isBoundaryOnly=${isBoundaryOnly}, engineBoundary=${engineBoundary}`);
    failedCount++;
  }
}

// Test country-alone non-boundary rule
console.log('\n--- VERIFYING COUNTRY-ALONE NON-BOUNDARY ISOLATION ---');
const aloneCountries = ['Germany', 'Brazil', 'Canada', 'Australia', 'United Kingdom', 'China'];
for (const country of aloneCountries) {
  const isBoundary = isCountryBoundaryOnlyRequest(country);
  const res = resolveCountryFromPrompt(country);
  if (isBoundary || res.isCountryRequest) {
    console.error(`[FAIL] Country "${country}" alone triggered isCountryRequest!`);
    failedCount++;
  } else {
    console.log(`[PASS] Country "${country}" alone correctly did NOT trigger country boundary.`);
    passedCount++;
  }
}

// Test Chat App Intent Isolation
console.log('\n--- VERIFYING CHAT APP INTENT & MAP ISOLATION ---');
const chatPrompts = [
  'Chat app',
  'Make a chat app',
  'Animate a messaging app with dynamic bubbles',
  'WhatsApp conversation interface',
  'Telegram chat screen with typing indicator',
];
for (const cp of chatPrompts) {
  const isChat = isChatAppRequest(cp);
  const isBoundary = isCountryBoundaryOnlyRequest(cp);
  if (isChat && !isBoundary) {
    console.log(`[PASS] "${cp}" correctly detected as chat app.`);
    passedCount++;
  } else {
    console.error(`[FAIL] "${cp}" failed chat app detection (isChat=${isChat}, isBoundary=${isBoundary})`);
    failedCount++;
  }
}

// -------------------------------------------------------------
// USER REQUEST REGRESSION TESTS
// -------------------------------------------------------------

// Test 1: Japan flag fill
console.log('\n--- VERIFYING TEST 1: JAPAN FLAG FILL ---');
{
  const p1 = 'Make a 2D map highlighting Japan, with the highlight filled with the Japanese flag.';
  const conf1 = resolveMapConfig(p1);
  const gen1 = generateRealisticMapAnimation(p1);

  const hasJapan = conf1.highlightCountries.some((c) => c.properties.name === 'Japan');
  const is2D = conf1.is3D === false;
  const isFlag = conf1.fillType === 'flag';
  const isLight = conf1.theme === 'light';
  const noUnwantedMarkers = conf1.showMarker === false && conf1.showLabel === false;
  const hasSunGeoJson = conf1.flagClippedGeoJson !== null;
  const hasSunLayers = gen1.html.includes('country-flag-sun') && gen1.html.includes('country-flag-sun-fill');

  if (hasJapan && is2D && isFlag && isLight && noUnwantedMarkers && hasSunGeoJson && hasSunLayers) {
    console.log('[PASS] Test 1: Japan highlighted, 2D light map, flag fill clipped with no unwanted markers.');
    passedCount++;
  } else {
    console.error(`[FAIL] Test 1: hasJapan=${hasJapan}, is2D=${is2D}, isFlag=${isFlag}, isLight=${isLight}, noUnwantedMarkers=${noUnwantedMarkers}, hasSunGeoJson=${hasSunGeoJson}, hasSunLayers=${hasSunLayers}`);
    failedCount++;
  }
}

// Test 2: Context preservation on refinement
console.log('\n--- VERIFYING TEST 2: CONTEXT PRESERVATION ON REFINEMENT ---');
{
  // Step 1: Initial map
  const p1 = 'Make a 2D map highlighting Japan, with the highlight filled with the Japanese flag.';
  const res1 = generateRealisticMapAnimation(p1);
  const conf1 = extractMapConfigFromHtml(res1.html)!;

  // Step 2: Fill inside outline with flag (refinement on existing outline)
  const p2 = 'Fill the inside of the outline with the Japanese flag.';
  const conf2 = resolveMapConfig(p2, res1.html);
  const res2 = generateRealisticMapAnimation(p2, res1.html);

  const p2PreservedJapan = conf2.highlightCountries.some((c) => c.properties.name === 'Japan');
  const p2PreservedTheme = conf2.theme === conf1.theme;
  const p2Preserved2D = conf2.is3D === conf1.is3D;
  const p2PreservedCamera = conf2.initialCamera.lng === conf1.initialCamera.lng && conf2.initialCamera.lat === conf1.initialCamera.lat;
  const p2HasFlag = conf2.fillType === 'flag';

  // Step 3: Remove marker and label
  const p3 = 'Remove the marker and the Japan text.';
  const conf3 = resolveMapConfig(p3, res2.html);
  const res3 = generateRealisticMapAnimation(p3, res2.html);

  const p3NoMarker = conf3.showMarker === false;
  const p3NoLabel = conf3.showLabel === false;
  const p3PreservedJapan = conf3.highlightCountries.some((c) => c.properties.name === 'Japan');
  const p3PreservedTheme = conf3.theme === conf1.theme;
  const p3Preserved2D = conf3.is3D === conf1.is3D;
  const p3PreservedFlag = conf3.fillType === 'flag';
  const p3PreservedCamera = conf3.initialCamera.lng === conf1.initialCamera.lng;

  if (
    p2PreservedJapan && p2PreservedTheme && p2Preserved2D && p2PreservedCamera && p2HasFlag &&
    p3NoMarker && p3NoLabel && p3PreservedJapan && p3PreservedTheme && p3Preserved2D && p3PreservedFlag && p3PreservedCamera
  ) {
    console.log('[PASS] Test 2: Context strictly preserved across multi-step refinements without resetting properties.');
    passedCount++;
  } else {
    console.error(`[FAIL] Test 2: p2PreservedJapan=${p2PreservedJapan}, p2PreservedTheme=${p2PreservedTheme}, p2Preserved2D=${p2Preserved2D}, p3NoMarker=${p3NoMarker}, p3NoLabel=${p3NoLabel}`);
    failedCount++;
  }
}

// Test 3: Scene inheritance
console.log('\n--- VERIFYING TEST 3: SCENE INHERITANCE ---');
{
  // Scene 1: Travel from Japan to Africa
  const s1Prompt = 'Create a travel map from Japan to Africa using a plane.';
  const s1Res = generateRealisticMapAnimation(s1Prompt);
  const s1Conf = extractMapConfigFromHtml(s1Res.html)!;

  // Scene 2: For the next scene, highlight Africa
  const s2Prompt = 'For the next scene, highlight Africa.';
  const s2Conf = resolveMapConfig(s2Prompt, s1Res.html);
  const s2Res = generateRealisticMapAnimation(s2Prompt, s1Res.html);

  const s2InheritedTheme = s2Conf.theme === s1Conf.theme;
  const s2Inherited2D = s2Conf.is3D === s1Conf.is3D;
  const s2IsHighlight = s2Conf.highlightCountries.length > 0;
  const s2NoTravel = !s2Conf.travel?.enabled;
  const s2ValidHtml = s2Res.html.includes('animera-map-stage') && s2Res.html.includes('maplibre-viewport');
  // Check no syntax error in generated script
  const scriptMatch = s2Res.html.match(/<script>([\s\S]*?)<\/script>/i);
  let scriptValid = false;
  if (scriptMatch) {
    try {
      new Function(scriptMatch[1]);
      scriptValid = true;
    } catch (e: any) {
      console.error('Syntax error in Scene 2 script:', e.message);
      scriptValid = false;
    }
  }

  if (s2InheritedTheme && s2Inherited2D && s2IsHighlight && s2NoTravel && s2ValidHtml && scriptValid) {
    console.log('[PASS] Test 3: Scene 2 successfully inherits visual settings and renders Africa highlight without blank screen.');
    passedCount++;
  } else {
    console.error(`[FAIL] Test 3: inheritedTheme=${s2InheritedTheme}, inherited2D=${s2Inherited2D}, isHighlight=${s2IsHighlight}, noTravel=${s2NoTravel}, validHtml=${s2ValidHtml}, scriptValid=${scriptValid}`);
    failedCount++;
  }
}

// Test 4: Travel route destination accuracy
console.log('\n--- VERIFYING TEST 4: TRAVEL ROUTE DESTINATION ACCURACY ---');
{
  const airPrompt = 'Create a travel map from Japan to Africa using a plane.';
  const airConf = resolveMapConfig(airPrompt);

  const dest = airConf.travel?.destination;
  const isAirEnabled = airConf.travel?.enabled === true;
  const isNotSouthOcean = dest ? dest.lat > -34 : false;
  const isDestOnLand = dest ? isPointInLand([dest.lng, dest.lat]) : false;

  // Sea travel test
  const seaPrompt = 'Create a travel map from Japan to Africa using a ship.';
  const seaConf = resolveMapConfig(seaPrompt);
  const isSeaEnabled = seaConf.travel?.enabled === true;
  const isShipVehicle = seaConf.travel?.vehicle === 'ship';
  const hasSeaWaypoints = (seaConf.travel?.waypoints?.length || 0) > 5;

  if (isAirEnabled && isNotSouthOcean && isDestOnLand && isSeaEnabled && isShipVehicle && hasSeaWaypoints) {
    console.log(`[PASS] Test 4: Travel route accurately ends on land for flight (Dest: ${dest?.name} at [${dest?.lng}, ${dest?.lat}]) and follows maritime sea corridor for ship.`);
    passedCount++;
  } else {
    console.error(`[FAIL] Test 4: isAirEnabled=${isAirEnabled}, isNotSouthOcean=${isNotSouthOcean}, isDestOnLand=${isDestOnLand}, isSeaEnabled=${isSeaEnabled}, hasSeaWaypoints=${hasSeaWaypoints}`);
    failedCount++;
  }
}

console.log(`\n========================================`);
console.log(`Total tests: ${passedCount + failedCount}`);
console.log(`Passed:      ${passedCount}`);
console.log(`Failed:      ${failedCount}`);
console.log(`========================================\n`);

if (failedCount > 0) {
  process.exit(1);
} else {
  console.log('All regression tests passed successfully!');
}
