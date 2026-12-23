import { isTravelRouteRequest, isMapAnimationRequest } from '../src/lib/mapAnimationEngine';

// Testing multi-scene parser logic identical to App.tsx
function parseMultiScenePrompt(promptText: string): string[] | null {
  if (!promptText) return null;
  const p = promptText.trim();

  // 1. Check for 'Scene X' or 'Part X' anywhere in text
  const markerRegex = /\b(?:scene|part)\s*\d+[\s:—–-]*/gi;
  const markers: { index: number; length: number }[] = [];
  let match: RegExpExecArray | null;
  while ((match = markerRegex.exec(p)) !== null) {
    markers.push({ index: match.index, length: match[0].length });
  }

  if (markers.length > 1) {
    const scenes: string[] = [];
    for (let i = 0; i < markers.length; i++) {
      const start = markers[i].index;
      const end = i + 1 < markers.length ? markers[i + 1].index : p.length;
      const sceneText = p.slice(start, end).replace(/[,;]+$/, '').trim();
      if (sceneText) scenes.push(sceneText);
    }
    return scenes;
  }

  // 2. Check for numbered lines like '1. ...\n2. ...'
  const numberedLineRegex = /(?:^|\n)\s*\d+[\s.)\-–—]+[^\n]+/g;
  const numMatches = p.match(numberedLineRegex);
  if (numMatches && numMatches.length > 1) {
    return numMatches.map((m) => m.trim().replace(/^\d+[\s.)\-–—]+/, '').trim()).filter(Boolean);
  }

  return null;
}

async function runTests() {
  console.log('--- TEST 1: User multi-scene prompt with space delimiter ---');
  const userPrompt = 'scene 6 a scientist talking to plants scene 7 zoom in show a person with insane like a superhero pose of a scientis';
  const parsed = parseMultiScenePrompt(userPrompt);
  console.log('Parsed scenes:', parsed);
  if (!parsed || parsed.length !== 2) {
    throw new Error(`Expected 2 scenes, got: ${JSON.stringify(parsed)}`);
  }
  if (!parsed[0].includes('scientist talking to plants')) {
    throw new Error(`Scene 1 incorrect: ${parsed[0]}`);
  }
  if (!parsed[1].includes('superhero pose')) {
    throw new Error(`Scene 2 incorrect: ${parsed[1]}`);
  }
  console.log('[PASS] Test 1: User prompt cleanly split into Scene 6 and Scene 7.');

  console.log('--- TEST 2: Numbered multi-scene prompt ---');
  const numberedPrompt = '1. A scientist talking to plants\n2. Zoom in show a superhero pose';
  const numParsed = parseMultiScenePrompt(numberedPrompt);
  if (!numParsed || numParsed.length !== 2) {
    throw new Error(`Expected 2 scenes from numbered prompt, got: ${JSON.stringify(numParsed)}`);
  }
  console.log('[PASS] Test 2: Numbered list cleanly parsed into 2 scenes.');

  console.log('--- TEST 3: Travel route non-geographic isolation ---');
  const nonTravelPrompts = [
    'change color from blue to red',
    'zoom from 0 to 1',
    'transition from scene 1 to scene 2',
    'move from left to right',
    'scale from small to large'
  ];
  for (const p of nonTravelPrompts) {
    const isTravel = isTravelRouteRequest(p);
    if (isTravel) {
      throw new Error(`Prompt "${p}" was incorrectly classified as a travel route!`);
    }
  }
  console.log('[PASS] Test 3: Non-travel property transitions correctly rejected by isTravelRouteRequest.');

  console.log('--- TEST 4: Real travel routes detection ---');
  const travelPrompts = [
    'flight from London to Paris',
    'bike from Colombo to Kandy',
    'route from Tokyo to Osaka'
  ];
  for (const p of travelPrompts) {
    const isTravel = isTravelRouteRequest(p);
    if (!isTravel) {
      throw new Error(`Real travel prompt "${p}" was NOT classified as travel route!`);
    }
  }
  console.log('[PASS] Test 4: Real travel routes correctly detected.');

  console.log('--- TEST 5: Non-map scene preservation ---');
  const nonMapPrompts = [
    'scene 6 a scientist talking to plants',
    'zoom in show a person with superhero pose of a scientist',
    'a robot dancing under neon lights'
  ];
  for (const p of nonMapPrompts) {
    const isMap = isMapAnimationRequest(p, '<div class="animera-map-stage"></div>');
    if (isMap) {
      throw new Error(`Prompt "${p}" was incorrectly hijacked as a map animation!`);
    }
  }
  console.log('[PASS] Test 5: Non-map scene prompts correctly preserved without map hijacking.');

  console.log('--- TEST 6: User multi-leg map prompt (Hokkaido -> Sapporo -> Hakodate -> Akita) ---');
  const multiLegPrompt = 'a map animation of hakkaido to sapporo using royal enfield bike, than going from sapporo to hakodate using car, than going from hokadate to akita using boat';
  const { generateRealisticMapAnimation, extractMapConfigFromHtml } = await import('../src/lib/mapAnimationEngine');
  const generatedMap = generateRealisticMapAnimation(multiLegPrompt);
  const cfg = extractMapConfigFromHtml(generatedMap.html);
  if (!cfg) throw new Error('Failed to extract map config from generated map HTML');
  if (cfg.legs.length !== 3) {
    throw new Error(`Expected exactly 3 legs, but got ${cfg.legs.length}: ${JSON.stringify(cfg.legs.map(l => `${l.origin.name} -> ${l.destination.name} (${l.vehicle})`))}`);
  }
  const leg1 = cfg.legs[0];
  const leg2 = cfg.legs[1];
  const leg3 = cfg.legs[2];

  if (!leg1.origin.name.toLowerCase().includes('hokkaido')) {
    throw new Error(`Leg 1 origin should be Hokkaido, got: ${leg1.origin.name}`);
  }
  if (!leg1.destination.name.toLowerCase().includes('sapporo')) {
    throw new Error(`Leg 1 destination should be Sapporo, got: ${leg1.destination.name}`);
  }
  if (!leg1.vehicle.toLowerCase().includes('bike') && !leg1.vehicle.toLowerCase().includes('enfield')) {
    throw new Error(`Leg 1 vehicle should be bike/enfield, got: ${leg1.vehicle}`);
  }

  if (!leg2.origin.name.toLowerCase().includes('sapporo') || !leg2.destination.name.toLowerCase().includes('hakodate')) {
    throw new Error(`Leg 2 should be Sapporo -> Hakodate, got: ${leg2.origin.name} -> ${leg2.destination.name}`);
  }
  if (!leg2.vehicle.toLowerCase().includes('car')) {
    throw new Error(`Leg 2 vehicle should be car, got: ${leg2.vehicle}`);
  }

  if (!leg3.origin.name.toLowerCase().includes('hakodate') || !leg3.destination.name.toLowerCase().includes('akita')) {
    throw new Error(`Leg 3 should be Hakodate -> Akita, got: ${leg3.origin.name} -> ${leg3.destination.name}`);
  }
  if (!leg3.vehicle.toLowerCase().includes('boat') && !leg3.vehicle.toLowerCase().includes('ship')) {
    throw new Error(`Leg 3 vehicle should be boat, got: ${leg3.vehicle}`);
  }

  console.log(`[PASS] Test 6: All 3 legs correctly parsed:`);
  console.log(`  Leg 1: ${leg1.origin.name} -> ${leg1.destination.name} (${leg1.vehicle})`);
  console.log(`  Leg 2: ${leg2.origin.name} -> ${leg2.destination.name} (${leg2.vehicle})`);
  console.log(`  Leg 3: ${leg3.origin.name} -> ${leg3.destination.name} (${leg3.vehicle})`);

  console.log('\nALL TESTS PASSED SUCCESSFULLY! ✨');
}

runTests();
