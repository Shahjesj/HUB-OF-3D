/**
 * Realistic Multi-Point Trail & Country/State Highlight Map Animation Engine
 *
 * ARCHITECTURE:
 * 1. Multi-Leg & Multi-Point Journey Parser (decideMapAnimationWithAI & parseMultiLegJourney)
 * 2. Country & State Administrative Boundary Parser (Highlights, Multi-Region Colors, Flag Fills)
 * 3. 3-Layer Synchronized Viewport:
 *    - Layer 1: MapLibre GL WebGL Viewport (Vector Tiles + GeoJSON Polygon Layers)
 *    - Layer 2: High-DPI 2D HTML5 Canvas Overlay (Pixel-Locked Progressive Route Trails & SVG Flag Fills)
 *    - Layer 3: DOM Overlay (Pulsing Markers, Region Badges, Comic Text Boxes, Rotating Top-Down Vehicles)
 * 4. Sub-Segment Frame Interpolation & Combined Mode (Highlights + Dynamic Vehicle Motion)
 */

import {
  GeoJsonFeature,
  findHighlightsInText,
  hasCountryOrStateHighlightIntent,
  HighlightMatch,
  extractRequestedHighlightColor,
  ensureHighPrecisionHighlights,
} from './countryBoundaries';
import { getCountryFlagSvg, getCountryFlagDataUrl } from './countryFlags';
import { isPointInLand } from './countryGeometry';
import { cleanAndParseJson } from './utils';
import {
  tryResolveGeographicPlace,
  cleanLocationQuery,
  GeographicEntry,
} from './geographicDatabase';
import {
  generateDynamicTopDownSvg,
  hasBuiltInGenericVehicleTemplate,
  researchAndSynthesizeTopDownVehicleWithAI,
} from './customVehicleEngine';
import { synthesizeMarkerStyle } from './mapStyleEngine';
import { findMultipleLogosFromText, ResolvedLogoItem } from './icons';

// Intent check functions
export const isCountryBoundaryRequest = (promptText = ''): boolean => {
  return hasCountryOrStateHighlightIntent(promptText);
};

export const isCountryBoundaryOnlyRequest = (promptText = ''): boolean => {
  const p = promptText.toLowerCase();
  const mentionsBoundary = hasCountryOrStateHighlightIntent(p);
  const mentionsTravel = isTravelRouteRequest(p);
  return mentionsBoundary && !mentionsTravel;
};

export const isExplicitCountryBoundaryRequest = isCountryBoundaryRequest;

export const isTravelRouteRequest = (promptText = ''): boolean => {
  const p = promptText.toLowerCase().trim();

  // Exclude non-travel property transitions: colors, vehicles, positions, directions, numbers, scenes
  if (
    /\bfrom\s+(?:left|right|top|bottom|start|scratch|beginning|inside|outside|here|center|0%?|100%?|zero|one|small|big|large|tiny|red|crimson|scarlet|ruby|maroon|burgundy|blue|navy|sky|azure|cyan|aqua|teal|turquoise|green|emerald|lime|olive|mint|yellow|amber|gold|golden|orange|coral|saffron|pink|magenta|rose|purple|violet|indigo|lavender|brown|bronze|black|white|silver|gray|grey|transparent|dark|light|fast|slow|scene\s*\d+)\s+to\s+(?:left|right|top|bottom|end|finish|outside|inside|there|center|100%?|0%?|small|big|large|tiny|red|crimson|scarlet|ruby|maroon|burgundy|blue|navy|sky|azure|cyan|aqua|teal|turquoise|green|emerald|lime|olive|mint|yellow|amber|gold|golden|orange|coral|saffron|pink|magenta|rose|purple|violet|indigo|lavender|brown|bronze|black|white|silver|gray|grey|transparent|dark|light|fast|slow|scene\s*\d+)\b/i.test(p)
  ) {
    return false;
  }

  // Exclude vehicle/color/highlight replacement instructions that don't specify a geographic origin & destination
  if (
    /\b(?:change|replace|switch|swap|turn|convert|make|update|set)\s+(?:the\s+)?(?:current\s+|existing\s+)?(?:vehicle|plane|aircraft|jet|car|bike|motorcycle|ship|boat|train|highlight|color|colour|border|boundary|fill)\s+(?:color\s+|colour\s+)?(?:from\s+[a-z0-9\s#-]+?\s+)?(?:to|into|with|for|as)\b/i.test(p) &&
    !/\bfrom\s+[a-z0-9\s.,'-]+?\s+to\s+[a-z0-9\s.,'-]+\b/i.test(
      p.replace(/\b(?:change|replace|switch|swap|turn|convert|make|update|set)\s+(?:the\s+)?(?:current\s+|existing\s+)?(?:vehicle|plane|aircraft|jet|car|bike|motorcycle|ship|boat|train|highlight|color|colour|border|boundary|fill)\s+(?:color\s+|colour\s+)?from\s+[a-z0-9\s#-]+?\s+to\s+[a-z0-9\s#-]+/gi, '')
    )
  ) {
    return false;
  }

  // Arrow notation "A -> B" or "A → B" where at least one side resolves to a geographic place
  if (/(?:→|->|-->|=>)/.test(p)) {
    const arrowParts = p.split(/\s*(?:→|->|-->|=>)\s*/).map(s => cleanLocationQuery(s)).filter(Boolean);
    if (arrowParts.some(part => Boolean(tryResolveGeographicPlace(part)))) {
      return true;
    }
  }

  // Explicit travel phrases with vehicles, people, animals, soldiers, characters (e.g. witch, wizard, superhero, dragon, santa), or transit words
  // Verify that the "from A to B" or "to B" target is an actual geographic place or generic place phrase (not "change plane to a 1990 fighter plane")
  const travelVerbMatch = p.match(
    /\b(?:flight|route|routes|multiroute|multi-route|travel|fly|flyover|road\s*trip|journey|bike|bicycle|motorcycle|scooter|royal\s*enfield|enfield|harley|jeep|wrangler|thar|suv|ship|train|plane|jet|fighter\s*plane|fighter\s*jet|helicopter|drone|car|bus|truck|boat|yacht|submarine|cruise|pirate\s*ship|sailboat|kayak|canoe|surfboard|witch|broom|broomstick|wizard|sorcerer|santa|sleigh|superhero|superman|magic\s*carpet|balloon|ufo|alien|ghost|robot|ninja|dinosaur|skateboard|tank|ambulance|drive|driving|sail|sailing|ride|riding|walk|walking|walker|march|marching|run|running|runner|hike|hiking|hiker|person|people|human|man|men|woman|soldier|soldiers|soilder|soilders|army|troops|battalion|infantry|commando|squad|animal|horse|camel|elephant|lion|tiger|dog|cat|bird|eagle|dragon|whale|dolphin|shark|rocket)\s+(?:moving\s+|going\s+|traveling\s+|travelling\s+|flying\s+|driving\s+|walking\s+|marching\s+|running\s+|sailing\s+)?(?:from\s+([a-z0-9\s.,'-]+?)\s+to\s+([a-z0-9\s.,'-]+)|(?:across|between)\s+([a-z0-9\s.,'-]+))/i
  );
  if (travelVerbMatch) {
    const placeA = cleanLocationQuery(travelVerbMatch[1] || travelVerbMatch[3] || '');
    const placeB = cleanLocationQuery(travelVerbMatch[2] || '');
    if (
      (placeA && tryResolveGeographicPlace(placeA)) ||
      (placeB && tryResolveGeographicPlace(placeB)) ||
      /\b(here|there|one\s+place|another)\b/i.test(`${placeA} ${placeB}`)
    ) {
      return true;
    }
  }

  if (
    /\b(?:going|traveling|travelling|flying|driving|sailing|riding|walking|marching|running|moving|move|goes|head|heading|soaring|gliding|swimming)\s+from\s+[a-z0-9\s.,'-]+?\s+to\s+[a-z0-9\s.,'-]+/i.test(p) ||
    /\b(?:instead\s+of\s+(?:a\s+|an\s+|the\s+)?[a-z0-9\s-]+?\s+)?(?:make|have|let|show|want)\s+(?:a\s+|an\s+|the\s+|multiple\s+)?[a-z0-9\s-]{2,32}?\s+(?:to\s+)?(?:fly|flying|go|going|travel|traveling|move|moving|drive|driving|sail|sailing|ride|riding|walk|walking|march|marching|run|running|swim|swimming)\s+(?:from\s+[a-z0-9\s.,'-]+?\s+to\s+[a-z0-9\s.,'-]+|to\s+[a-z0-9\s.,'-]+)/i.test(p) ||
    /\b(?:map\s+(?:animation|route|travel|flyover|trail)|flight\s+path|gps\s+route|travel\s+map|multi\s*vehicle|multivehicle)\b/i.test(p)
  ) {
    return true;
  }

  // Generic phrases like "one country to another", "one state to another", "one place to another", "one point to another", "from here to there"
  if (
    /\b(?:one\s+(?:country|state|province|city|place|point|location|spot)\s+(?:of\s+a\s+country\s+)?to\s+another(?:\s+(?:country|state|province|city|place|point|location|spot))?|from\s+here\s+to\s+there)\b/i.test(p)
  ) {
    return true;
  }

  // Geographic 'from A to B' or 'A to B' pattern: verify at least one end is a recognized geographic place
  const fromToMatch = p.match(/\bfrom\s+([a-z0-9\s.,'-]+?)\s+to\s+([a-z0-9\s.,'-]+?)(?:$|[.,;!?\n]|\busing\b|\bwith\b|\bvia\b|\bby\b|\bon\b|\band\b|\bthen\b)/i);
  if (fromToMatch) {
    const orig = fromToMatch[1].trim();
    const dest = fromToMatch[2].trim();
    if (tryResolveGeographicPlace(orig) || tryResolveGeographicPlace(dest)) {
      return true;
    }
  }

  // Check "<Place A> to <Place B>" without "from" when both resolve to real geographic places
  const bareToMatch = p.match(/\b([a-z][a-z\s.,'-]{2,35}?)\s+to\s+([a-z][a-z\s.,'-]{2,35}?)(?:$|[.,;!?\n]|\bby\b|\bvia\b|\bwith\b|\busing\b|\band\b|\bthen\b)/i);
  if (bareToMatch) {
    const orig = cleanLocationQuery(bareToMatch[1]);
    const dest = cleanLocationQuery(bareToMatch[2]);
    if (orig && dest && tryResolveGeographicPlace(orig) && tryResolveGeographicPlace(dest)) {
      return true;
    }
  }

  return false;
};

export const isMapAnimationRequest = (promptText = '', previousHtml = ''): boolean => {
  const p = (promptText || '').toLowerCase().trim();

  // If previous scene was a map, check if this prompt explicitly wants a non-map scene or character
  if (previousHtml && (previousHtml.includes('animera-map-stage') || previousHtml.includes('maplibre-viewport'))) {
    const isRemoveOrStyleMapCards = hasHideStopLabelsIntent(p) || hasShowStopLabelsIntent(p) || hasOverviewCameraIntent(p);
    const isExplicitNonMap =
      !isRemoveOrStyleMapCards &&
      /\b(dashboard|chart|stats|statistic|table|button|form|mockup|interface|logo intro|title card|character|stage|dancer|dancers|dancing|dance|robot|robots|performer|avatar|scientist|hero|plant|plants|story|narrative)\b/i.test(p) &&
      !isTravelRouteRequest(p) &&
      !hasCountryOrStateHighlightIntent(p);
    if (isExplicitNonMap) return false;

    // Stay in map mode for any refinement of the current map (routes, highlights, colors, vehicles, makes/models, zoom/pan, style, labels, etc.)
    const hasMapContinuation =
      isRemoveOrStyleMapCards ||
      isTravelRouteRequest(p) ||
      hasCountryOrStateHighlightIntent(p) ||
      Boolean(extractRequestedHighlightColor(p)) ||
      hasNoRouteLineIntent(p) ||
      /\b(map|maps|route|routes|path|fly|flying|flyover|travel|highlight|highlights|highlighted|border|boundary|fill|shade|zoom|pan|tilt|pitch|2d|3d|satellite|globe|terrain|osm|carto|dark|light|voyager|pins?|stops?|vehicle|vehicles|current\s+vehicle|object|aircraft|vessel|instead\s+of|replace|change|switch|swap|convert|turn|bike|bikes|motorcycle|motorbike|scooter|vespa|royal\s*enfield|enfield|bullet|harley|cruiser|jeep|jeeps|wrangler|thar|4x4|offroad|off-road|suv|defender|hummer|car|cars|sedan|pickup|cybertruck|f1|formula|ferrari|lamborghini|porsche|supercar|sports\s*car|tuk\s*tuk|rickshaw|plane|planes|jet|jets|fighter|fighters|biplane|bomber|concorde|helicopter|helicopters|chopper|drone|drones|ship|ships|boat|boats|yacht|cruise|ferry|train|trains|witch|broom|broomstick|wizard|santa|sleigh|superhero|superman|dragon|ufo|rocket|rockets|missile|missiles|bomb|bombs|boom|explode|explosion|blast|strike|firework|fireworks|balloon|carpet|person|people|walker|runner|soldier|soldiers|soilder|soilders|army|troops|battalion|infantry|commando|squad|animal|horse|camel|elephant|lion|tiger|dog|bird|eagle|whale|shark|color|colour|red|crimson|scarlet|maroon|blue|navy|sky|cyan|aqua|teal|turquoise|green|emerald|lime|olive|mint|yellow|amber|gold|golden|orange|coral|saffron|pink|magenta|rose|purple|violet|indigo|lavender|brown|bronze|black|white|silver|grey|gray|faster|slower|speed|comic|label|labels|cards?|pop\s*ups?|camera|follow|line|trail|flag|write|text|logo|logos|icon|icons|inside|within|reach|arrive)\b/i.test(p);
    if (hasMapContinuation) return true;
    return false;
  }

  // Camera commands on a non-map scene must NEVER trigger a map!
  if (/\b(?:zoom\s*out|zoom\s*in|pan\s*left|pan\s*right|pan\s*up|pan\s*down|scale\s*down|scale\s*up|fit\s*screen|camera\s*zoom)\b/i.test(p)) {
    const mentionsMap = /\b(map|maps|flight\s*route|travel\s*route|globe|terrain)\b/i.test(p);
    if (!mentionsMap) return false;
  }

  return (
    isTravelRouteRequest(p) ||
    hasCountryOrStateHighlightIntent(p) ||
    /\b(map|maps|flight\s+route|travel\s+route|world\s+map|city\s+map|country\s+map|state\s+map|flight\s+flyover|flyover\s+animation|gps\s+coordinates|globe\s+view|terrain\s+map|carto\s+map|satellite\s+map)\b/i.test(p)
  );
};

export interface MapPlace {
  name: string;
  code: string;
  lng: number;
  lat: number;
}

export type MapVehicleType =
  | 'bike'
  | 'cycle'
  | 'plane'
  | 'flight'
  | 'car'
  | 'train'
  | 'ship'
  | 'boat'
  | 'bird'
  | 'eagle'
  | 'drone'
  | 'jet'
  | 'helicopter'
  | 'custom';

export type TravelDomain = 'air' | 'water' | 'road';

export interface MapTravelLeg {
  id: string;
  origin: MapPlace;
  destination: MapPlace;
  vehicle: string;
  travelDomain?: TravelDomain;
  routeColor: string;
  waypoints: Array<[number, number]>;
  label?: string;
  legThreshold?: number;
}

export type MapLabelStyle = 'standard' | 'comic' | 'neon' | 'badge' | 'minimal';
export type MapLabelAnimation = 'pop' | 'spring' | 'fade' | 'pulse';

export interface MapHighlightRegion {
  name: string;
  type: 'country' | 'state';
  feature: GeoJsonFeature;
  color?: string;
  fillColor?: string;
  fillOpacity?: number;
  fillType?: 'color' | 'flag' | 'stripes' | 'grid' | 'pulse-waves';
  flagName?: string;
  innerText?: string;
  innerLogos?: Array<{ id: string; name: string; color: string; dataUri: string; svgString?: string }>;
}

export interface MapArrivalEffect {
  type: 'explosion' | 'firework' | 'target-lock' | 'pulse';
  targetName?: string;
  lng: number;
  lat: number;
  zoomIn?: boolean;
  label?: string;
  color?: string;
}

export interface MapSceneConfig {
  title: string;
  subtitle: string;
  theme: 'dark' | 'light' | 'voyager' | 'satellite';
  is3D: boolean;
  duration: number; // in seconds
  cameraFollowsPath: boolean;
  showRouteLine?: boolean;
  showStopLabels?: boolean;
  zoomOffset?: number;
  legs: MapTravelLeg[];
  allStops: Array<MapPlace & { legThreshold: number }>;
  highlightRegions?: MapHighlightRegion[];
  highlightCountries?: GeoJsonFeature[];
  highlightColor?: string;
  fillType?: 'color' | 'flag' | 'stripes' | 'scanline' | 'grid' | 'pulse-waves';
  fillColor?: string;
  fillOpacity?: number;
  labelStyle?: MapLabelStyle;
  labelAnimation?: MapLabelAnimation;
  customVehicleTemplates?: Record<string, string>;
  arrivalEffect?: MapArrivalEffect | null;
  initialCamera: { lng: number; lat: number; zoom: number; pitch: number; bearing: number };
  targetCamera: { lng: number; lat: number; zoom: number; pitch: number; bearing: number };
  fitBounds?: [number, number, number, number];
}

export const extractMapArrivalEffect = (
  promptText = '',
  legs: MapTravelLeg[] = [],
  prevEffect?: MapArrivalEffect | null
): MapArrivalEffect | null => {
  const p = (promptText || '').toLowerCase().trim();
  if (/\b(?:remove|no|without|clear|delete|hide)\s+(?:the\s+)?(?:bomb|explosion|boom|blast|strike|effect|fireworks?)\b/i.test(p)) {
    return null;
  }

  const hasExplosionIntent =
    /\b(?:bomb|bombs|bo+m+|explosion|explosions|explode|explodes|exploding|blast|detonate|detonation|nuke|nuclear|airstrike|air\s*strike|missile\s*strike|strike|kaboom|impact|hit\s+target)\b/i.test(p);
  const hasFireworkIntent =
    /\b(?:fireworks?|celebration|celebrate|confetti|sparkles|party\s+burst)\b/i.test(p);
  const hasTargetLockIntent =
    /\b(?:target\s*lock|crosshair|radar\s*lock|lock\s+on)\b/i.test(p);

  const wantsArrivalZoom =
    /\b(?:zoom\s*in\s+(?:there|on\s+it|at\s+the\s+end|when\s+they\s+reach|after\s+they\s+reach|on\s+[a-z]+)|after\s+they\s+reach.*?\bzoom\s*in|reach.*?\bzoom\s*in)\b/i.test(p) ||
    ((hasExplosionIntent || hasFireworkIntent || hasTargetLockIntent) && /\bzoom\s*in\b/i.test(p));

  if (!hasExplosionIntent && !hasFireworkIntent && !hasTargetLockIntent) {
    if (prevEffect) {
      return {
        ...prevEffect,
        zoomIn: wantsArrivalZoom ? true : prevEffect.zoomIn,
      };
    }
    if (wantsArrivalZoom && legs.length > 0) {
      const lastDest = legs[legs.length - 1].destination;
      return {
        type: 'pulse',
        targetName: lastDest.name,
        lng: lastDest.lng,
        lat: lastDest.lat,
        zoomIn: true,
      };
    }
    return null;
  }

  const lastDest = legs.length > 0 ? legs[legs.length - 1].destination : null;
  let targetLng = lastDest?.lng ?? prevEffect?.lng ?? 69.3451;
  let targetLat = lastDest?.lat ?? prevEffect?.lat ?? 30.3753;
  let targetName = lastDest?.name ?? prevEffect?.targetName ?? 'Target';

  // Check if user specified "in <Place>" or "at <Place>" or "on <Place>" for the explosion/effect
  const placeMatch = p.match(/\b(?:boom|bomb|explode|explosion|blast|strike|fireworks?|zoom\s+in)\s+(?:going\s+boom\s+)?(?:in|at|on|over|inside)\s+([a-z][a-z\s.'-]{1,24}?)(?=$|[.,;!?\n]|\s+(?:and|then|make|with|while|too|also|zoom)\b)/i) ||
    p.match(/\bafter\s+(?:they|it|planes?|jets?|vehicles?|soldiers?)\s+(?:reach|reaches|arrive\s+in|arrive\s+at|get\s+to|hit)\s+([a-z][a-z\s.'-]{1,24}?)\s+(?:show|make|do|trigger)\b/i);
  if (placeMatch && placeMatch[1]) {
    const resolved = tryResolveGeographicPlace(cleanLocationQuery(placeMatch[1]));
    if (resolved && isValidGeoCoord(resolved.lng, resolved.lat)) {
      targetLng = resolved.lng;
      targetLat = resolved.lat;
      targetName = resolved.name;
    }
  }

  const effectType: MapArrivalEffect['type'] = hasExplosionIntent
    ? 'explosion'
    : hasFireworkIntent
    ? 'firework'
    : 'target-lock';

  return {
    type: effectType,
    targetName,
    lng: targetLng,
    lat: targetLat,
    zoomIn: wantsArrivalZoom || hasExplosionIntent,
    label: hasExplosionIntent ? 'BOOM!' : hasFireworkIntent ? 'ARRIVED!' : 'TARGET LOCKED',
    color: hasExplosionIntent ? '#ff4500' : hasFireworkIntent ? '#fbbf24' : '#ef4444',
  };
};

const DEFAULT_ROUTE_COLORS = [
  '#00F0FF', // Cyan
  '#38BDF8', // Sky Blue
  '#F59E0B', // Amber
  '#10B981', // Emerald
  '#EC4899', // Pink
  '#8B5CF6', // Purple
];

/**
 * Strips trailing modifiers (camera, 2D/3D, theme, speed, line styling)
 */
export const stripTrailingModifiers = (text: string): string => {
  return text
    .replace(/\b(?:in\s+)?(?:2d|3d|three[\s-]?d)\b/gi, '')
    .replace(/\b(?:without|no|dont\s+move|static|fixed)\s+camera(?:\s+movement)?\b/gi, '')
    .replace(/\b(?:with\s+)?camera\s+(?:movement|follow|zoom)\b/gi, '')
    .replace(/\b(?:in\s+)?(?:satellite|dark|light|voyager)(?:\s+mode|\s+theme|\s+style)?\b/gi, '')
    .replace(/\b(?:faster|slower|speed\s+up|slow\s+down)\b/gi, '')
    .replace(/\b(?:show\s+dots|dashed\s+line|dotted\s+line)\b/gi, '')
    .replace(/\b(?:no\s+route(?:\s+line)?|without\s+(?:a\s+)?route(?:\s+line)?|hide\s+(?:the\s+)?route(?:\s+line)?|no\s+path(?:\s+line)?|without\s+path|no\s+highlight|without\s+highlight)\b/gi, '')
    .replace(/\b(?:and\s+)?highlight(?:ing)?\s+[a-z0-9\s,&'-]+$/gi, '')
    .replace(/\b(?:red|blue|cyan|green|yellow|orange|pink|purple)\s+color\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Detects if the user explicitly wants no visible route line (only vehicle/object/person/animal/soldiers moving)
 */
export const hasNoRouteLineIntent = (promptText = ''): boolean => {
  const p = (promptText || '').toLowerCase();
  return (
    /\b(?:no|without|hide|remove|disable|dont\s+show|don't\s+show|delete|clear)\s+(?:the\s+|a\s+|any\s+)?(?:route\s+line|route\s+path|path\s+line|trail\s+line|route|path|trail|line)\b/i.test(p) ||
    /\b(?:route|path|trail|line)\s+(?:hidden|off|removed|none)\b/i.test(p) ||
    /\bonly\s+(?:want\s+)?(?:a\s+|an\s+|the\s+)?(?:object|vehicle|traveler|character|asset|icon|token|car|jeep|suv|bike|motorcycle|enfield|harley|plane|fighter|jet|ship|boat|train|person|people|human|walker|runner|soldier|soldiers|soilder|soilders|army|troops|animal|horse|camel|elephant|lion|tiger|dog|bird|eagle|witch|dragon)\b/i.test(p)
  );
};

export const hasShowRouteLineIntent = (promptText = ''): boolean => {
  const p = (promptText || '').toLowerCase();
  return /\b(?:show|add|enable|with|restore)\s+(?:the\s+|a\s+)?(?:route\s+line|route\s+path|path\s+line|trail|route|path)\b/i.test(p) && !hasNoRouteLineIntent(p);
};

/**
 * Extracts custom text that the user wants written inside a highlighted country/state boundary
 * (e.g. 'write "SUPERPOWER" inside India', 'write text Wakanda Forever inside the boundary of Kerala', 'write this text HELLO inside India').
 */
export const extractBoundaryInnerText = (promptText = '', regionName = ''): string | null => {
  if (!promptText) return null;
  const raw = promptText.trim();
  const lower = raw.toLowerCase();

  // Do not mistake "show logos inside" for text unless "write" or "text" is also present
  const hasWriteOrTextIntent =
    /\b(?:write|type|display\s+text|show\s+text|put\s+text|place\s+text|add\s+text|text\s+inside|label\s+inside|written\s+inside)\b/i.test(lower) ||
    (/\b(?:inside|within)\b/i.test(lower) && /["“”'‘’]/.test(raw));
  if (!hasWriteOrTextIntent) return null;

  // 1. Check quoted string first: write "HELLO WORLD" inside ...
  const quotedMatch = raw.match(/["“”'‘’]([^"“”'‘’]{1,60})["“”'‘’]/);
  if (quotedMatch && quotedMatch[1]) {
    return quotedMatch[1].trim();
  }

  // 2. Pattern: write (this text)? <TEXT> inside/within/in (the boundary/border of)? <region>
  const writeInsideMatch = raw.match(
    /\b(?:write|type|put|place|show|add|display)\s+(?:this\s+text\s+|the\s+text\s+|text\s+|word\s+|words\s+)?([a-zA-Z0-9][a-zA-Z0-9\s!&.,+#-]{0,42}?)\s+\b(?:inside|within|in\s+the\s+(?:middle|center|boundary|border)\s+of)\b/i
  );
  if (writeInsideMatch && writeInsideMatch[1]) {
    const candidate = writeInsideMatch[1]
      .replace(/\b(?:this\s+text|the\s+text|text|inside|boundary|border)\b/gi, '')
      .trim();
    if (candidate && !/\b(logo|logos|icon|icons|flag)\b/i.test(candidate)) {
      return candidate;
    }
  }

  // 3. Pattern: inside (the boundary of <region>)? write (this text)? <TEXT>
  const insideWriteMatch = raw.match(
    /\b(?:inside|within)\s+(?:the\s+)?(?:boundary\s+of\s+|border\s+of\s+)?(?:[a-zA-Z\s]+?\s+)?(?:write|type|put\s+text|show\s+text|display\s+text)\s+(?:this\s+text\s+|the\s+text\s+|text\s+)?([a-zA-Z0-9][a-zA-Z0-9\s!&.,+#-]{0,42}?)(?=$|[.,;!?\n]|\s+(?:and|with|in\s+red|in\s+blue|in\s+green)\b)/i
  );
  if (insideWriteMatch && insideWriteMatch[1]) {
    const candidate = insideWriteMatch[1].trim();
    if (candidate) return candidate;
  }

  // 4. If user literally said "write this text inside this boundary of country or state" without specifying the literal string, default to the region's uppercase name or "THIS TEXT"
  if (/\bwrite\s+this\s+text\s+inside\b/i.test(lower)) {
    return regionName ? regionName.toUpperCase() : 'TEXT';
  }

  return null;
};

/**
 * Extracts one or multiple logos/icons to display inside a highlighted country/state boundary
 * (e.g. "show Google, Apple, and Microsoft logos inside USA", "show these multiple logos inside India").
 */
export const extractBoundaryInnerLogos = (
  promptText = ''
): Array<{ id: string; name: string; color: string; dataUri: string; svgString?: string }> => {
  if (!promptText) return [];
  const lower = promptText.toLowerCase();
  const hasLogoInsideIntent =
    /\b(logo|logos|icon|icons|brand|brands|emblem|emblems|symbol|symbols)\b/i.test(lower) &&
    /\b(inside|within|in|on|highlight|boundary|border|country|state|map)\b/i.test(lower);
  if (!hasLogoInsideIntent) return [];

  const found = findMultipleLogosFromText(promptText, 64);
  return found.map(item => ({
    id: item.id,
    name: item.name,
    color: item.color,
    dataUri: item.dataUri,
    svgString: item.svgString,
  }));
};

export const hasHideStopLabelsIntent = (promptText = ''): boolean => {
  const p = (promptText || '').toLowerCase();
  return (
    /\b(?:remove|hide|delete|clear|no|without|disable|stop|dont\s+show|don't\s+show)\s+(?:all\s+)?(?:the\s+)?(?:name\s*cards?|cards?\s+that\s+pop\s*up|pop\s*up\s+cards?|text\s*cards?|location\s+cards?|place\s+names?|labels?|name\s+tags?|callouts?|text\s+boxes?|speech\s+boxes?|bubbles?|markers?|pins?)\b/i.test(p) ||
    /\b(?:name\s*cards?|labels?|text\s*boxes?|pop\s*ups?)\s+(?:removed|hidden|off)\b/i.test(p)
  );
};

export const hasShowStopLabelsIntent = (promptText = ''): boolean => {
  const p = (promptText || '').toLowerCase();
  return /\b(?:show|add|enable|restore|with)\s+(?:all\s+)?(?:the\s+)?(?:name\s*cards?|labels?|place\s+names?|callouts?|text\s+boxes?)\b/i.test(p) && !hasHideStopLabelsIntent(p);
};

export const hasOverviewCameraIntent = (promptText = ''): boolean => {
  const p = (promptText || '').toLowerCase();
  return /\b(?:zoom\s*out|wider\s*view|full\s*map|entire\s*map|whole\s*map|show\s+full\s+map|no\s+camera\s+movement|without\s+camera\s+movement|static\s+camera|fixed\s+camera|dont\s+move\s+camera|don't\s+move\s+camera|keep\s+camera\s+still|center\s+the\s+map)\b/i.test(p);
};

export const hasFollowCameraIntent = (promptText = ''): boolean => {
  const p = (promptText || '').toLowerCase();
  return /\b(?:follow\s+(?:the\s+)?(?:path|route|vehicles?|travelers?|characters?|assets?|icons?|tokens?|bikes?|motorcycles?|enfields?|harleys?|planes?|fighters?|jets?|aircraft|cars?|jeeps?|suvs?|ships?|boats?|trains?|buses?|trucks?|helicopters?|drones?|witch|dragon|person|people|soldiers?|soilders?|army|troops?|it|them)|camera\s+follow|move\s+camera\s+with|track\s+the\s+(?:vehicles?|planes?|jets?|bikes?|cars?|ships?|route|them))\b/i.test(p);
};

export const detectExplicitMapThemeIntent = (
  promptText = ''
): 'dark' | 'light' | 'voyager' | 'satellite' | null => {
  const p = (promptText || '').toLowerCase();
  if (/\b(?:satellite|aerial\s+map|earth\s+imagery|satellite\s+view|satellite\s+map|satellite\s+style|satellite\s+mode|satellite\s+theme)\b/i.test(p)) {
    return 'satellite';
  }
  if (/\b(?:voyager|carto\s*voyager|street\s+map|roadmap\s+style|voyager\s+map|voyager\s+style|voyager\s+theme|colorful\s+map\s+style)\b/i.test(p)) {
    return 'voyager';
  }
  if (
    /\b(?:positron|light\s+map|light\s+mode|light\s+theme|light\s+style|white\s+map|bright\s+map|day\s+map|daylight\s+map)\b/i.test(p) ||
    /\b(?:map\s+(?:style|theme|mode)\s+(?:to\s+)?(?:light|white|bright|positron))\b/i.test(p) ||
    /\b(?:change|switch|set|make)\s+(?:the\s+)?(?:map\s+)?(?:style|theme|mode)\s+(?:to\s+)?(?:light|white|bright|positron)\b/i.test(p)
  ) {
    return 'light';
  }
  if (
    /\b(?:dark\s*matter|dark\s+map|dark\s+mode|dark\s+theme|dark\s+style|night\s+map|black\s+map)\b/i.test(p) ||
    /\b(?:map\s+(?:style|theme|mode)\s+(?:to\s+)?(?:dark|night|black))\b/i.test(p) ||
    /\b(?:change|switch|set|make)\s+(?:the\s+)?(?:map\s+)?(?:style|theme|mode)\s+(?:to\s+)?(?:dark|night|black)\b/i.test(p)
  ) {
    return 'dark';
  }
  return null;
};

export const detectExplicitPerspectiveIntent = (promptText = ''): boolean | null => {
  const p = (promptText || '').toLowerCase();
  if (/\b(3d|3-d|three[\s-]?d|tilt|pitch|elevation)\b/i.test(p)) return true;
  if (/\b(2d|flat\s+map|overhead\s+map|top[\s-]?down\s+map)\b/i.test(p)) return false;
  return null;
};

export const detectExplicitLabelStyleIntent = (promptText = ''): MapLabelStyle | null => {
  const p = (promptText || '').toLowerCase();
  if (/\b(comic|cartoon|speech\s*box|bubble|comic\s*text\s*box|manga)\b/i.test(p)) return 'comic';
  if (/\b(neon\s+label|cyber\s+label|hud\s+label|cyberpunk\s+label)\b/i.test(p)) return 'neon';
  if (/\b(minimal\s+label|clean\s+label|editorial\s+label)\b/i.test(p)) return 'minimal';
  if (/\b(standard\s+label|default\s+label|normal\s+label)\b/i.test(p)) return 'standard';
  return null;
};

/**
 * Extracts serialized MapSceneConfig from previous HTML data-map-config attribute.
 */
export const extractMapConfigFromHtml = (html = ''): MapSceneConfig | null => {
  if (!html) return null;
  const match = html.match(/data-map-config=["']([^"']+)["']/i);
  if (match && match[1]) {
    try {
      return JSON.parse(decodeURIComponent(match[1]));
    } catch (e) {
      try {
        return JSON.parse(match[1]);
      } catch {}
    }
  }
  return null;
};

/**
 * Zero-Coordinate Reject Guard: Rejects coordinates near (0, 0) ("Null Island").
 */
export const isValidGeoCoord = (lng: number, lat: number): boolean => {
  if (typeof lng !== 'number' || typeof lat !== 'number') return false;
  if (isNaN(lng) || isNaN(lat)) return false;
  if (Math.abs(lng) < 0.05 && Math.abs(lat) < 0.05) return false;
  return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
};

/**
 * Refinement State Machine: Detects if prompt is styling/camera/color/label/vehicle swap/arrival effect
 * without introducing a new specific destination or route extension (Preserve Mode).
 */
export const isPreservingExistingTravelRoute = (promptText = '', prevConfig?: MapSceneConfig | null): boolean => {
  if (!prevConfig) return false;
  const p = promptText.toLowerCase().trim();

  const isCameraOrStyleOrHighlightOrVehicleRefinement =
    hasHideStopLabelsIntent(p) ||
    hasShowStopLabelsIntent(p) ||
    hasOverviewCameraIntent(p) ||
    hasFollowCameraIntent(p) ||
    hasNoRouteLineIntent(p) ||
    hasShowRouteLineIntent(p) ||
    Boolean(extractMapArrivalEffect(promptText, prevConfig.legs, prevConfig.arrivalEffect)) ||
    Boolean(extractRequestedHighlightColor(p)) ||
    Boolean(extractBoundaryInnerText(promptText)) ||
    extractBoundaryInnerLogos(promptText).length > 0 ||
    /\b(comic|cartoon|speech\s*box|bubble|text\s*box|callout|pop|label|labels|name\s*cards?|cards?|pop\s*ups?|text|write|font|logo|logos|icon|icons|inside|within|camera|zoom|zoom\s*out|zoom\s*in|tilt|pitch|pan|no camera|static camera|dont move camera|fixed camera|2d|3d|satellite|dark|light|voyager|color|colour|red|crimson|scarlet|maroon|blue|navy|sky|cyan|aqua|teal|turquoise|green|emerald|lime|olive|mint|yellow|amber|gold|golden|orange|coral|saffron|pink|magenta|rose|purple|violet|indigo|lavender|brown|bronze|black|white|silver|grey|gray|speed|faster|slower|dashed|glow|vignette|theme|highlight|highlights|highlighted|highlighting|outline|border|boundary|fill|shade|flag|remove\s+highlight|clear\s+highlight|no\s+highlight|delete\s+highlight|no\s+route|without\s+route|hide\s+route|show\s+route|no\s+path|without\s+path|hide\s+path|bomb|bombs|boom|explode|explosion|blast|strike|firework|fireworks|only\s+(?:want\s+)?(?:a\s+|an\s+|the\s+)?[a-z0-9\s-]+|change\s+(?:the\s+)?(?:current\s+|existing\s+)?(?:vehicle|plane|aircraft|jet|car|bike|motorcycle|ship|boat|train|highlight|color|colour)|change\s+the\s+[a-z0-9\s-]+|instead\s+of|replace\s+(?:the\s+)?[a-z0-9\s-]+|switch\s+(?:the\s+)?[a-z0-9\s-]+|swap\s+(?:the\s+)?[a-z0-9\s-]+|convert\s+(?:the\s+)?[a-z0-9\s-]+|use\s+(?:a|an|the)\s+[a-z0-9\s-]+|make\s+it\s+(?:a|an|the)?\s*[a-z0-9\s-]+|want\s+(?:a|an|the)\s+[a-z0-9\s-]+\s+to\s+(?:fly|go|move|travel|sail|drive|ride)|royal\s*enfield|enfield|bullet|harley|jeep|wrangler|thar|4x4|suv|defender|hummer|fighter\s*plane|fighter\s*jet|biplane|bomber|concorde|ferrari|lamborghini|porsche|f1|formula|tuk\s*tuk|rickshaw|pickup|cybertruck|army|soldier|soldiers|soilder|soilders|troops|battalion)\b/i.test(p);

  const isExtensionPhrase =
    /\b(after\s+that\s+(?:go|fly|drive|travel|move|sail)|and\s+then\s+(?:go|fly|drive|travel|move|sail)|then\s+go|than\s+go|then\s+fly|than\s+fly|then\s+drive|than\s+drive|then\s+travel|than\s+travel|then\s+make|than\s+make|next\s+stop|next\s+go|next\s+make|now\s+go|now\s+fly|now\s+drive|now\s+make\s+(?:the\s+|it\s+)?[a-z0-9\s-]*?(?:go|fly|drive|travel|ride|sail|move|walk)|continue\s+(?:the\s+scene|the\s+route|the\s+journey|from|to|and)|extend\s+to|extend\s+the\s+route|add\s+stop|add\s+route|add\s+leg)\b/i.test(p);
  if (isExtensionPhrase) return false;

  // Also check if user asked to travel/go/fly/drive to a new geographic destination without "from X" (e.g. "now make the plane go to oman and highlight oman in orange")
  const singleDestMatch = p.match(/\b(?:make\s+(?:it|the\s+[a-z0-9\s-]+)\s+|now\s+|then\s+|than\s+)?(?:go|going|travel|traveling|travelling|fly|flying|drive|driving|bike|biking|ride|riding|sail|sailing|walk|walking|move|moving)\s+to\s+([a-z0-9\s.,'-]+?)(?:$|[.,;!?\n]|\band\b|\bwith\b|\bhighlight\b)/i);
  if (singleDestMatch && singleDestMatch[1]) {
    const candDest = cleanLocationQuery(singleDestMatch[1]);
    if (candDest && !Boolean(extractRequestedHighlightColor(candDest)) && Boolean(tryResolveGeographicPlace(candDest))) {
      return false;
    }
  }

  // Ignore generic placeholder phrases like "from one place to another" or "from one point to another" when checking for new specific places
  const isGenericPlaceholderFromTo =
    /\bfrom\s+one\s+(?:place|point|country|state|city|location|spot)\s+to\s+another\b/i.test(p);

  // Only treat "from X to Y" as a new route if X or Y is an actual geographic place (NOT "from blue to red" or "from plane to a 1990 fighter plane")
  let isNewGeographicFromTo = false;
  if (!isGenericPlaceholderFromTo) {
    if (/→|->|-->|=>/.test(p)) {
      const parts = p.split(/\s*(?:→|->|-->|=>)\s*/).map(s => cleanLocationQuery(s)).filter(Boolean);
      if (parts.some(part => Boolean(tryResolveGeographicPlace(part)))) {
        isNewGeographicFromTo = true;
      }
    } else {
      const fromToMatch = p.match(/\bfrom\s+([a-z0-9\s.,'-]+?)\s+to\s+([a-z0-9\s.,'-]+?)(?:$|[.,;!?\n]|\busing\b|\bwith\b|\bvia\b|\bby\b|\bon\b|\band\b|\bthen\b)/i);
      if (fromToMatch) {
        const orig = cleanLocationQuery(fromToMatch[1]);
        const dest = cleanLocationQuery(fromToMatch[2]);
        const isColorOrVehicleWord = (w: string) =>
          Boolean(extractRequestedHighlightColor(w)) ||
          /\b(vehicle|plane|aircraft|jet|fighter|car|jeep|suv|bike|motorcycle|enfield|harley|ship|boat|train|bus|truck|color|colour|highlight)\b/i.test(w);
        if (
          !isColorOrVehicleWord(orig) &&
          !isColorOrVehicleWord(dest) &&
          (Boolean(tryResolveGeographicPlace(orig)) || Boolean(tryResolveGeographicPlace(dest)))
        ) {
          isNewGeographicFromTo = true;
        }
      }
    }
  }
  if (isNewGeographicFromTo && !p.includes('text') && !p.includes('box')) return false;

  // If the previous map had NO legs (highlight-only) and user now asks for a travel route, do not treat as style-only
  if ((!prevConfig.legs || prevConfig.legs.length === 0) && isTravelRouteRequest(p)) {
    return false;
  }

  return isCameraOrStyleOrHighlightOrVehicleRefinement;
};

export const isExtendingExistingRoute = (promptText = '', prevConfig?: MapSceneConfig | null): boolean => {
  if (!prevConfig || !prevConfig.legs || prevConfig.legs.length === 0) return false;
  const p = promptText.toLowerCase().trim();

  if (isPreservingExistingTravelRoute(p, prevConfig)) return false;

  // Do NOT treat "after they reach <existing_destination> show bomb/zoom/..." as extending the route!
  if (/\bafter\s+(?:they|it|the\s+[a-z\s]+?)\s+(?:reach|reaches|arrive|arrives|get\s+to|hit)\b/i.test(p)) {
    return false;
  }

  // Do NOT extend if user explicitly asked to start over or replace the whole route
  if (/\b(?:instead\s+of|replace\s+(?:the\s+)?route|start\s+over|from\s+scratch|new\s+map)\b/i.test(p)) {
    return false;
  }

  // 1. Check explicit sequential/extension keywords
  const hasExplicitFromTo = /\bfrom\s+[a-z0-9\s.,'-]+?\s+to\s+[a-z0-9\s.,'-]+/i.test(p) || /→|->|-->|=>/i.test(p);
  const hasExtensionKeyword =
    /\b(after\s+that|afterwards|and\s+then|and\s+than|then\s+go|than\s+go|then\s+fly|than\s+fly|then\s+drive|than\s+drive|then\s+travel|than\s+travel|then\s+make|than\s+make|next\s+go|next\s+make|now\s+go|now\s+fly|now\s+drive|now\s+make\s+(?:the\s+|it\s+)?[a-z0-9\s-]*?(?:go|fly|drive|travel|ride|sail|move|walk)|continue\s+(?:the\s+scene|the\s+route|the\s+journey|from|to|and)|extend\s+to|extend\s+the\s+route|add\s+stop|add\s+leg|add\s+route|another\s+route|also\s+go)\b/i.test(p);

  if (hasExtensionKeyword) return true;

  // 2. If the user specifies "from X to Y" where X matches the last destination (or any existing stop) of the current journey
  // (e.g. previous journey ended at Karnataka, and user refines with "now make the plane go from karnataka to sri lanka" or "make the plane go from karnataka to sri lanka"),
  // treat it as continuing/extending the existing multi-leg journey rather than ditching previous legs!
  const fromToMatch = p.match(/\bfrom\s+([a-z0-9\s.,'-]+?)\s+to\s+([a-z0-9\s.,'-]+?)(?:$|[.,;!?\n]|\busing\b|\bwith\b|\bvia\b|\bby\b|\bon\b|\band\b|\bthen\b)/i);
  if (fromToMatch) {
    const newOrigPlace = tryResolveGeographicPlace(cleanLocationQuery(fromToMatch[1]));
    const newDestPlace = tryResolveGeographicPlace(cleanLocationQuery(fromToMatch[2]));
    if (newOrigPlace && newDestPlace) {
      const lastDest = prevConfig.legs[prevConfig.legs.length - 1].destination;
      const matchesLastDest =
        lastDest.name.toLowerCase() === newOrigPlace.name.toLowerCase() ||
        Math.hypot(lastDest.lng - newOrigPlace.lng, lastDest.lat - newOrigPlace.lat) < 0.8;
      if (matchesLastDest) {
        return true;
      }
    }
  }

  // 3. Single destination "to Y" without a new "from X" origin
  if (!hasExplicitFromTo && /\b(?:make\s+(?:it|the\s+[a-z0-9\s-]+)\s+|now\s+)?(?:go|travel|fly|drive|bike|sail|walk|run|move)\s+to\s+[a-z]{3,}/i.test(p)) {
    return true;
  }
  return false;
};

/**
 * Classifies any vehicle, creature, character, or custom object into one of the 3 travel domains:
 * - 'air': Planes, fighter jets, helicopters, birds, dragons, witches on broomsticks, rockets, UFOs, superheroes, balloons, magic carpets
 * - 'water': Ships, boats, yachts, submarines, pirate ships, kayaks, whales, sharks, dolphins, swimmers
 * - 'road': Cars, jeeps, Royal Enfields, bikes, buses, trucks, trains, walkers/runners, horses, elephants, lions, tigers, skateboards, tanks
 */
export const classifyTravelDomain = (vehicle = '', promptText = ''): TravelDomain => {
  const v = (vehicle || '').toLowerCase().trim();
  const p = (promptText || '').toLowerCase().trim();

  // Check explicit vehicle/entity domain first
  if (
    /\b(ship|boat|vessel|ferry|cruise|yacht|sail|sailboat|sailing|submarine|sub|pirate\s*ship|galleon|destroyer|carrier|frigate|battleship|kayak|canoe|raft|speedboat|jetski|jet\s*ski|surfboard|surfer|swimmer|whale|dolphin|shark|orca|fish|turtle|octopus|squid|mermaid)\b/i.test(v)
  ) {
    return 'water';
  }

  if (
    /\b(plane|flight|fly|flying|airplane|aircraft|jet|airliner|fighter|biplane|bomber|stealth|concorde|spitfire|mustang\s*p51|f-?14|f-?15|f-?16|f-?18|f-?22|f-?35|mig|sukhoi|rafale|mirage|typhoon|glider|helicopter|chopper|apache|chinook|blackhawk|drone|quadcopter|uav|rocket|missile|spaceship|spacecraft|shuttle|ufo|alien|saucer|bird|eagle|hawk|falcon|owl|dove|pigeon|swan|dragon|wyvern|phoenix|griffin|pegasus|witch|broom|broomstick|wizard|sorcerer|warlock|mage|magic\s*carpet|flying\s*carpet|carpet|balloon|hot\s*air\s*balloon|blimp|zeppelin|airship|parachute|superhero|superman|iron\s*man|angel|fairy|santa|sleigh|bee|butterfly|bat|ghost)\b/i.test(v)
  ) {
    return 'air';
  }

  if (
    /\b(bike|cycle|bicycle|motorcycle|motorbike|scooter|vespa|royal\s*enfield|enfield|bullet|harley|davidson|cruiser|chopper\s*bike|ducati|kawasaki|yamaha|hayabusa|ktm|triumph|scrambler|cafe\s*racer|moped|skateboard|hoverboard|jeep|wrangler|thar|4x4|offroad|off-road|suv|defender|land\s*rover|hummer|g-?wagon|bronco|safari|car|cab|taxi|automobile|sedan|convertible|coupe|supercar|sports\s*car|sportscar|race\s*car|racecar|f1|formula|ferrari|lamborghini|porsche|bugatti|mclaren|mustang|camaro|corvette|tesla|rolls\s*royce|bentley|tuk\s*tuk|tuktuk|rickshaw|auto\s*rickshaw|pickup|cybertruck|bus|truck|van|lorry|semi|tractor|ambulance|police|tank|chariot|carriage|train|rail|railway|metro|locomotive|person|human|man|woman|walker|walking|runner|running|hiker|hiking|tourist|traveler|boy|girl|soldier|ninja|knight|robot|horse|camel|elephant|lion|tiger|leopard|cheetah|dog|wolf|cat|bear|deer|bull|cow|dinosaur|trex)\b/i.test(v)
  ) {
    return 'road';
  }

  // Fallback to prompt context clues for arbitrary custom entities
  if (/\b(by\s+sea|by\s+water|by\s+ocean|water\s+path|sea\s+route|maritime|sailing|sail|swim|swimming)\b/i.test(p)) {
    return 'water';
  }
  if (/\b(by\s+air|air\s+path|flight\s+path|flying|fly|soar|soaring|glide|gliding)\b/i.test(p)) {
    return 'air';
  }
  return 'road';
};

// ============================================================================
// 2. DOMAIN-AWARE PATH GENERATION ENGINE (AIR vs WATER vs ROAD)
// ============================================================================

/**
 * AIR PATH: Smooth high-altitude geodesic / great-circle flight curve.
 * Can fly freely over both landmasses and oceans.
 */
export const generateFlightPath = (
  origin: [number, number],
  dest: [number, number],
  pointCount = 80
): Array<[number, number]> => {
  const points: Array<[number, number]> = [];
  const dx = dest[0] - origin[0];
  const dy = dest[1] - origin[1];
  const dist = Math.sqrt(dx * dx + dy * dy);

  const perpX = -dy / (dist || 1);
  const perpY = dx / (dist || 1);
  const arcLift = Math.min(dist * 0.18, 12.0);

  const midX = (origin[0] + dest[0]) / 2 + perpX * arcLift;
  const midY = (origin[1] + dest[1]) / 2 + perpY * arcLift;

  for (let i = 0; i <= pointCount; i++) {
    const t = i / pointCount;
    const inv = 1 - t;
    const lng = inv * inv * origin[0] + 2 * inv * t * midX + t * t * dest[0];
    const lat = inv * inv * origin[1] + 2 * inv * t * midY + t * t * dest[1];
    points.push([lng, lat]);
  }
  return points;
};

/**
 * Helper: Checks if a point is inside a narrow navigable international canal/strait
 * (Suez Canal, Panama Canal, Strait of Gibraltar, Bosphorus, Malacca/Singapore)
 * where 50m country polygons may touch slightly.
 */
const isNavigableCanalOrStrait = (pt: [number, number]): boolean => {
  const [lng, lat] = pt;
  // Suez Canal corridor
  if (lng >= 32.1 && lng <= 32.85 && lat >= 29.7 && lat <= 31.5) return true;
  // Panama Canal corridor
  if (lng >= -80.15 && lng <= -79.4 && lat >= 8.6 && lat <= 9.6) return true;
  // Strait of Gibraltar
  if (lng >= -6.0 && lng <= -5.1 && lat >= 35.75 && lat <= 36.18) return true;
  // Singapore / Malacca narrowest channel
  if (lng >= 103.5 && lng <= 104.5 && lat >= 1.0 && lat <= 1.45) return true;
  // Bosphorus / Dardanelles
  if (lng >= 26.0 && lng <= 29.3 && lat >= 39.9 && lat <= 41.3) return true;
  return false;
};

const isWaterPoint = (pt: [number, number]): boolean => {
  if (isNavigableCanalOrStrait(pt)) return true;
  return !isPointInLand(pt);
};

/**
 * Snaps any inland or coastal coordinate to the nearest open sea/ocean water point
 * so ships and marine creatures start and finish in water rather than on land.
 */
export const snapPointToCoastalWater = (
  pt: [number, number],
  towardsPt?: [number, number]
): [number, number] => {
  if (isWaterPoint(pt)) return pt;

  const radii = [0.18, 0.35, 0.6, 0.95, 1.4, 2.0, 2.8, 3.8, 5.2, 7.0, 9.5, 12.5];
  const angles = 28;

  for (const r of radii) {
    const candidates: Array<[number, number]> = [];
    for (let a = 0; a < angles; a++) {
      const theta = (a / angles) * Math.PI * 2;
      const cand: [number, number] = [
        pt[0] + Math.cos(theta) * r,
        Math.max(-84, Math.min(84, pt[1] + Math.sin(theta) * r)),
      ];
      // Verify candidate and a small buffer further outward are in water
      const outerCand: [number, number] = [
        pt[0] + Math.cos(theta) * (r + 0.25),
        Math.max(-84, Math.min(84, pt[1] + Math.sin(theta) * (r + 0.25))),
      ];
      if (isWaterPoint(cand) && isWaterPoint(outerCand)) {
        candidates.push(cand);
      }
    }
    if (candidates.length > 0) {
      if (towardsPt) {
        candidates.sort(
          (a, b) =>
            Math.hypot(a[0] - towardsPt[0], a[1] - towardsPt[1]) -
            Math.hypot(b[0] - towardsPt[0], b[1] - towardsPt[1])
        );
      }
      return candidates[0];
    }
  }
  return pt;
};

/**
 * Tests whether the straight segment between pA and pB crosses any landmass.
 */
const segmentCrossesLand = (pA: [number, number], pB: [number, number]): { crosses: boolean; hitPoint: [number, number] | null } => {
  const dist = Math.hypot(pB[0] - pA[0], pB[1] - pA[1]);
  const steps = Math.min(40, Math.max(12, Math.ceil(dist / 0.65)));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const pt: [number, number] = [
      pA[0] + (pB[0] - pA[0]) * t,
      pA[1] + (pB[1] - pA[1]) * t,
    ];
    if (!isWaterPoint(pt)) {
      return { crosses: true, hitPoint: pt };
    }
  }
  return { crosses: false, hitPoint: null };
};

/**
 * Global Maritime Sea-Lane Graph Nodes (all situated in navigable ocean/sea water)
 * Enables realistic routing around continents, peninsulas (India, Arabia, Europe, Africa, Americas, SE Asia), and through canals/straits.
 */
interface MaritimeNode {
  id: string;
  coord: [number, number];
  neighbors: string[];
}

const MARITIME_SEA_NODES: Record<string, MaritimeNode> = {
  // Arabian Sea, Indian Coast, Sri Lanka & Bay of Bengal
  arabian_north: { id: 'arabian_north', coord: [66.5, 22.0], neighbors: ['gulf_oman', 'arabian_mumbai', 'arabian_mid'] },
  arabian_mumbai: { id: 'arabian_mumbai', coord: [71.4, 18.8], neighbors: ['arabian_north', 'arabian_goa', 'arabian_mid'] },
  arabian_goa: { id: 'arabian_goa', coord: [72.5, 14.8], neighbors: ['arabian_mumbai', 'arabian_kerala', 'arabian_mid'] },
  arabian_kerala: { id: 'arabian_kerala', coord: [74.8, 9.6], neighbors: ['arabian_goa', 'cape_comorin', 'arabian_mid'] },
  cape_comorin: { id: 'cape_comorin', coord: [77.3, 6.6], neighbors: ['arabian_kerala', 'sri_lanka_south', 'indian_ocean_mid'] },
  sri_lanka_south: { id: 'sri_lanka_south', coord: [80.8, 5.1], neighbors: ['cape_comorin', 'bay_bengal_south', 'andaman_south', 'indian_ocean_mid'] },
  bay_bengal_south: { id: 'bay_bengal_south', coord: [82.5, 9.5], neighbors: ['sri_lanka_south', 'bay_bengal_chennai', 'andaman_south'] },
  bay_bengal_chennai: { id: 'bay_bengal_chennai', coord: [81.6, 13.1], neighbors: ['bay_bengal_south', 'bay_bengal_vizag'] },
  bay_bengal_vizag: { id: 'bay_bengal_vizag', coord: [84.8, 17.2], neighbors: ['bay_bengal_chennai', 'bay_bengal_north', 'andaman_south'] },
  bay_bengal_north: { id: 'bay_bengal_north', coord: [88.5, 20.4], neighbors: ['bay_bengal_vizag', 'andaman_south'] },

  // Middle East, Red Sea & Suez
  gulf_oman: { id: 'gulf_oman', coord: [59.0, 23.5], neighbors: ['persian_gulf', 'arabian_north', 'arabian_mid', 'gulf_aden'] },
  persian_gulf: { id: 'persian_gulf', coord: [52.0, 26.5], neighbors: ['gulf_oman'] },
  arabian_mid: { id: 'arabian_mid', coord: [63.0, 14.5], neighbors: ['arabian_north', 'arabian_mumbai', 'arabian_goa', 'arabian_kerala', 'gulf_oman', 'gulf_aden', 'indian_ocean_mid'] },
  gulf_aden: { id: 'gulf_aden', coord: [48.0, 12.2], neighbors: ['gulf_oman', 'arabian_mid', 'bab_el_mandeb', 'east_africa'] },
  bab_el_mandeb: { id: 'bab_el_mandeb', coord: [43.4, 12.6], neighbors: ['gulf_aden', 'red_sea_mid'] },
  red_sea_mid: { id: 'red_sea_mid', coord: [38.5, 20.5], neighbors: ['bab_el_mandeb', 'suez_south'] },
  suez_south: { id: 'suez_south', coord: [32.6, 29.8], neighbors: ['red_sea_mid', 'suez_north'] },
  suez_north: { id: 'suez_north', coord: [32.3, 31.5], neighbors: ['suez_south', 'med_east'] },

  // Mediterranean & European Waters
  med_east: { id: 'med_east', coord: [28.0, 34.0], neighbors: ['suez_north', 'med_central'] },
  med_central: { id: 'med_central', coord: [15.5, 36.2], neighbors: ['med_east', 'sicily_strait', 'adriatic_south'] },
  adriatic_south: { id: 'adriatic_south', coord: [18.8, 40.2], neighbors: ['med_central', 'adriatic_north'] },
  adriatic_north: { id: 'adriatic_north', coord: [13.5, 44.5], neighbors: ['adriatic_south'] },
  sicily_strait: { id: 'sicily_strait', coord: [11.2, 37.3], neighbors: ['med_central', 'tyrrhenian_sea', 'med_west'] },
  tyrrhenian_sea: { id: 'tyrrhenian_sea', coord: [11.5, 40.5], neighbors: ['sicily_strait', 'med_west'] },
  med_west: { id: 'med_west', coord: [4.0, 38.2], neighbors: ['sicily_strait', 'tyrrhenian_sea', 'gibraltar'] },
  gibraltar: { id: 'gibraltar', coord: [-5.6, 35.95], neighbors: ['med_west', 'portugal_west', 'canary_sea', 'atlantic_mid_east'] },
  portugal_west: { id: 'portugal_west', coord: [-10.8, 39.5], neighbors: ['gibraltar', 'biscay_bay', 'atlantic_north_east'] },
  biscay_bay: { id: 'biscay_bay', coord: [-6.5, 46.2], neighbors: ['portugal_west', 'english_channel_west', 'atlantic_north_east'] },
  english_channel_west: { id: 'english_channel_west', coord: [-5.2, 49.4], neighbors: ['biscay_bay', 'english_channel_east', 'irish_sea', 'atlantic_north_east'] },
  english_channel_east: { id: 'english_channel_east', coord: [1.3, 50.9], neighbors: ['english_channel_west', 'north_sea'] },
  irish_sea: { id: 'irish_sea', coord: [-5.5, 53.5], neighbors: ['english_channel_west', 'uk_north'] },
  uk_north: { id: 'uk_north', coord: [-4.0, 59.5], neighbors: ['irish_sea', 'north_sea', 'norwegian_sea', 'atlantic_north_east'] },
  north_sea: { id: 'north_sea', coord: [3.2, 54.0], neighbors: ['english_channel_east', 'uk_north', 'skagerrak', 'norwegian_sea'] },
  skagerrak: { id: 'skagerrak', coord: [9.0, 57.8], neighbors: ['north_sea', 'baltic_sea'] },
  baltic_sea: { id: 'baltic_sea', coord: [17.5, 56.5], neighbors: ['skagerrak'] },
  norwegian_sea: { id: 'norwegian_sea', coord: [4.0, 64.0], neighbors: ['uk_north', 'north_sea'] },

  // Africa & Indian Ocean
  canary_sea: { id: 'canary_sea', coord: [-17.5, 28.0], neighbors: ['gibraltar', 'dakar_west', 'atlantic_mid_east'] },
  dakar_west: { id: 'dakar_west', coord: [-19.0, 14.5], neighbors: ['canary_sea', 'guinea_gulf', 'atlantic_south_west', 'atlantic_mid_east'] },
  guinea_gulf: { id: 'guinea_gulf', coord: [0.0, 2.5], neighbors: ['dakar_west', 'angola_west'] },
  angola_west: { id: 'angola_west', coord: [9.5, -12.0], neighbors: ['guinea_gulf', 'cape_good_hope', 'atlantic_south_mid'] },
  cape_good_hope: { id: 'cape_good_hope', coord: [18.0, -35.8], neighbors: ['angola_west', 'durban_east', 'atlantic_south_mid'] },
  durban_east: { id: 'durban_east', coord: [33.0, -30.0], neighbors: ['cape_good_hope', 'mozambique_channel', 'indian_ocean_mid'] },
  mozambique_channel: { id: 'mozambique_channel', coord: [41.0, -17.0], neighbors: ['durban_east', 'east_africa', 'indian_ocean_mid'] },
  east_africa: { id: 'east_africa', coord: [44.0, -3.0], neighbors: ['mozambique_channel', 'gulf_aden', 'indian_ocean_mid'] },
  indian_ocean_mid: { id: 'indian_ocean_mid', coord: [75.0, -6.0], neighbors: ['arabian_mid', 'cape_comorin', 'sri_lanka_south', 'east_africa', 'durban_east', 'sunda_west', 'perth_west'] },

  // Southeast Asia, East Asia & Oceania
  andaman_south: { id: 'andaman_south', coord: [95.0, 6.8], neighbors: ['sri_lanka_south', 'bay_bengal_south', 'bay_bengal_vizag', 'bay_bengal_north', 'malacca_strait', 'sunda_west'] },
  malacca_strait: { id: 'malacca_strait', coord: [100.6, 2.9], neighbors: ['andaman_south', 'singapore_strait'] },
  singapore_strait: { id: 'singapore_strait', coord: [104.4, 1.2], neighbors: ['malacca_strait', 'south_china_south', 'sunda_west'] },
  sunda_west: { id: 'sunda_west', coord: [102.0, -7.5], neighbors: ['indian_ocean_mid', 'andaman_south', 'singapore_strait', 'perth_west', 'timor_sea'] },
  south_china_south: { id: 'south_china_south', coord: [109.0, 7.5], neighbors: ['singapore_strait', 'south_china_north', 'celebes_sea'] },
  south_china_north: { id: 'south_china_north', coord: [115.5, 18.5], neighbors: ['south_china_south', 'taiwan_strait', 'philippine_sea'] },
  taiwan_strait: { id: 'taiwan_strait', coord: [119.5, 24.5], neighbors: ['south_china_north', 'east_china_sea', 'philippine_sea'] },
  east_china_sea: { id: 'east_china_sea', coord: [125.0, 30.0], neighbors: ['taiwan_strait', 'yellow_sea', 'korea_strait', 'tokyo_south', 'philippine_sea'] },
  yellow_sea: { id: 'yellow_sea', coord: [123.0, 35.5], neighbors: ['east_china_sea', 'korea_strait'] },
  korea_strait: { id: 'korea_strait', coord: [129.5, 34.5], neighbors: ['east_china_sea', 'yellow_sea', 'sea_of_japan'] },
  sea_of_japan: { id: 'sea_of_japan', coord: [135.0, 39.0], neighbors: ['korea_strait', 'japan_north'] },
  tokyo_south: { id: 'tokyo_south', coord: [140.5, 34.2], neighbors: ['east_china_sea', 'philippine_sea', 'japan_north', 'pacific_north_west'] },
  japan_north: { id: 'japan_north', coord: [143.5, 41.8], neighbors: ['sea_of_japan', 'tokyo_south', 'pacific_north_west'] },
  philippine_sea: { id: 'philippine_sea', coord: [130.0, 17.0], neighbors: ['south_china_north', 'taiwan_strait', 'east_china_sea', 'tokyo_south', 'celebes_sea', 'pacific_west_equator'] },
  celebes_sea: { id: 'celebes_sea', coord: [122.0, 3.0], neighbors: ['south_china_south', 'philippine_sea', 'timor_sea'] },
  timor_sea: { id: 'timor_sea', coord: [128.0, -11.0], neighbors: ['sunda_west', 'celebes_sea', 'perth_west', 'coral_sea'] },
  perth_west: { id: 'perth_west', coord: [113.5, -31.5], neighbors: ['indian_ocean_mid', 'sunda_west', 'timor_sea', 'bight_south'] },
  bight_south: { id: 'bight_south', coord: [132.0, -36.5], neighbors: ['perth_west', 'bass_strait'] },
  bass_strait: { id: 'bass_strait', coord: [146.5, -39.5], neighbors: ['bight_south', 'sydney_east', 'tasman_sea'] },
  sydney_east: { id: 'sydney_east', coord: [152.5, -33.8], neighbors: ['bass_strait', 'coral_sea', 'tasman_sea'] },
  coral_sea: { id: 'coral_sea', coord: [154.0, -19.0], neighbors: ['timor_sea', 'sydney_east', 'tasman_sea', 'pacific_west_equator', 'pacific_south_west'] },
  tasman_sea: { id: 'tasman_sea', coord: [163.0, -37.0], neighbors: ['bass_strait', 'sydney_east', 'coral_sea', 'nz_north'] },
  nz_north: { id: 'nz_north', coord: [175.5, -35.0], neighbors: ['tasman_sea', 'pacific_south_west'] },

  // Atlantic & Americas
  atlantic_north_east: { id: 'atlantic_north_east', coord: [-22.0, 47.0], neighbors: ['portugal_west', 'biscay_bay', 'english_channel_west', 'uk_north', 'atlantic_north_west', 'atlantic_mid_east'] },
  atlantic_mid_east: { id: 'atlantic_mid_east', coord: [-28.0, 30.0], neighbors: ['gibraltar', 'canary_sea', 'dakar_west', 'atlantic_north_east', 'atlantic_north_west', 'caribbean_east'] },
  atlantic_north_west: { id: 'atlantic_north_west', coord: [-52.0, 41.0], neighbors: ['atlantic_north_east', 'atlantic_mid_east', 'ny_offshore', 'halifax_offshore', 'caribbean_east'] },
  halifax_offshore: { id: 'halifax_offshore', coord: [-62.0, 43.5], neighbors: ['atlantic_north_west', 'ny_offshore'] },
  ny_offshore: { id: 'ny_offshore', coord: [-72.5, 40.0], neighbors: ['halifax_offshore', 'atlantic_north_west', 'miami_offshore', 'caribbean_east'] },
  miami_offshore: { id: 'miami_offshore', coord: [-79.2, 25.5], neighbors: ['ny_offshore', 'florida_straits', 'caribbean_east', 'caribbean_west'] },
  florida_straits: { id: 'florida_straits', coord: [-82.5, 23.8], neighbors: ['miami_offshore', 'gulf_mexico', 'caribbean_west'] },
  gulf_mexico: { id: 'gulf_mexico', coord: [-91.0, 26.0], neighbors: ['florida_straits'] },
  caribbean_east: { id: 'caribbean_east', coord: [-64.0, 16.0], neighbors: ['atlantic_mid_east', 'atlantic_north_west', 'ny_offshore', 'miami_offshore', 'caribbean_west', 'atlantic_south_west'] },
  caribbean_west: { id: 'caribbean_west', coord: [-78.5, 14.0], neighbors: ['miami_offshore', 'florida_straits', 'caribbean_east', 'panama_north'] },
  panama_north: { id: 'panama_north', coord: [-79.9, 9.6], neighbors: ['caribbean_west', 'panama_south'] },
  panama_south: { id: 'panama_south', coord: [-79.5, 8.2], neighbors: ['panama_north', 'peru_west', 'acapulco_west'] },
  atlantic_south_west: { id: 'atlantic_south_west', coord: [-32.0, -6.0], neighbors: ['dakar_west', 'caribbean_east', 'rio_east', 'atlantic_south_mid'] },
  atlantic_south_mid: { id: 'atlantic_south_mid', coord: [-15.0, -25.0], neighbors: ['atlantic_south_west', 'angola_west', 'cape_good_hope', 'rio_east'] },
  rio_east: { id: 'rio_east', coord: [-40.5, -23.5], neighbors: ['atlantic_south_west', 'atlantic_south_mid', 'buenos_aires_east'] },
  buenos_aires_east: { id: 'buenos_aires_east', coord: [-54.0, -36.5], neighbors: ['rio_east', 'cape_horn'] },
  cape_horn: { id: 'cape_horn', coord: [-67.0, -56.5], neighbors: ['buenos_aires_east', 'chile_west'] },
  chile_west: { id: 'chile_west', coord: [-74.0, -33.0], neighbors: ['cape_horn', 'peru_west', 'pacific_south_east'] },
  peru_west: { id: 'peru_west', coord: [-80.5, -12.0], neighbors: ['panama_south', 'chile_west', 'pacific_east_equator'] },
  acapulco_west: { id: 'acapulco_west', coord: [-102.0, 16.0], neighbors: ['panama_south', 'la_west', 'pacific_east_equator'] },
  la_west: { id: 'la_west', coord: [-120.5, 33.2], neighbors: ['acapulco_west', 'sf_west', 'hawaii_sea'] },
  sf_west: { id: 'sf_west', coord: [-124.2, 37.6], neighbors: ['la_west', 'seattle_west', 'hawaii_sea', 'pacific_north_east'] },
  seattle_west: { id: 'seattle_west', coord: [-126.0, 48.0], neighbors: ['sf_west', 'pacific_north_east'] },

  // Pacific Ocean Crossings
  pacific_north_west: { id: 'pacific_north_west', coord: [160.0, 38.0], neighbors: ['tokyo_south', 'japan_north', 'hawaii_sea'] },
  pacific_west_equator: { id: 'pacific_west_equator', coord: [155.0, 5.0], neighbors: ['philippine_sea', 'coral_sea', 'hawaii_sea'] },
  pacific_south_west: { id: 'pacific_south_west', coord: [175.0, -22.0], neighbors: ['coral_sea', 'nz_north'] },
  hawaii_sea: { id: 'hawaii_sea', coord: [-157.0, 21.0], neighbors: ['la_west', 'sf_west', 'pacific_north_east', 'pacific_east_equator', 'pacific_north_west', 'pacific_west_equator'] },
  pacific_north_east: { id: 'pacific_north_east', coord: [-145.0, 42.0], neighbors: ['sf_west', 'seattle_west', 'hawaii_sea'] },
  pacific_east_equator: { id: 'pacific_east_equator', coord: [-120.0, 0.0], neighbors: ['acapulco_west', 'peru_west', 'hawaii_sea', 'pacific_south_east'] },
  pacific_south_east: { id: 'pacific_south_east', coord: [-110.0, -28.0], neighbors: ['chile_west', 'pacific_east_equator'] },
};

/**
 * Recursively deflects any segment [pA, pB] that touches land outward into open water.
 */
const deflectSegmentToWater = (
  pA: [number, number],
  pB: [number, number],
  depth = 0
): Array<[number, number]> => {
  if (depth > 4) return [pA, pB];
  const check = segmentCrossesLand(pA, pB);
  if (!check.crosses) return [pA, pB];

  const dx = pB[0] - pA[0];
  const dy = pB[1] - pA[1];
  const dist = Math.hypot(dx, dy) || 1;
  const perpX = -dy / dist;
  const perpY = dx / dist;

  const basePt = check.hitPoint || [(pA[0] + pB[0]) / 2, (pA[1] + pB[1]) / 2];
  let bestDetour: [number, number] | null = null;

  const offsets = [0.4, 0.8, 1.4, 2.2, 3.2, 4.5, 6.5, 9.0, 12.0];
  for (const off of offsets) {
    const cand1: [number, number] = [basePt[0] + perpX * off, Math.max(-84, Math.min(84, basePt[1] + perpY * off))];
    const cand2: [number, number] = [basePt[0] - perpX * off, Math.max(-84, Math.min(84, basePt[1] - perpY * off))];

    const c1Valid = isWaterPoint(cand1);
    const c2Valid = isWaterPoint(cand2);

    if (c1Valid && c2Valid) {
      const c1Cross = (segmentCrossesLand(pA, cand1).crosses ? 1 : 0) + (segmentCrossesLand(cand1, pB).crosses ? 1 : 0);
      const c2Cross = (segmentCrossesLand(pA, cand2).crosses ? 1 : 0) + (segmentCrossesLand(cand2, pB).crosses ? 1 : 0);
      bestDetour = c1Cross <= c2Cross ? cand1 : cand2;
      if (Math.min(c1Cross, c2Cross) === 0) break;
    } else if (c1Valid) {
      bestDetour = cand1;
      if (!segmentCrossesLand(pA, cand1).crosses && !segmentCrossesLand(cand1, pB).crosses) break;
    } else if (c2Valid) {
      bestDetour = cand2;
      if (!segmentCrossesLand(pA, cand2).crosses && !segmentCrossesLand(cand2, pB).crosses) break;
    }
  }

  if (!bestDetour) {
    bestDetour = snapPointToCoastalWater(basePt);
  }

  const left = deflectSegmentToWater(pA, bestDetour, depth + 1);
  const right = deflectSegmentToWater(bestDetour, pB, depth + 1);
  return [...left.slice(0, -1), ...right];
};

/**
 * Finds shortest maritime sea-lane path using A* over MARITIME_SEA_NODES + coastal water deflection.
 */
const solveMaritimeGraphRoute = (
  startWater: [number, number],
  endWater: [number, number]
): Array<[number, number]> => {
  // If direct water path doesn't cross any land, just curve slightly in open water
  if (!segmentCrossesLand(startWater, endWater).crosses) {
    const dx = endWater[0] - startWater[0];
    const dy = endWater[1] - startWater[1];
    const dist = Math.hypot(dx, dy) || 1;
    const perpX = -dy / dist;
    const perpY = dx / dist;
    const curve = Math.min(dist * 0.1, 3.0);
    const mid1: [number, number] = [(startWater[0] + endWater[0]) / 2 + perpX * curve, (startWater[1] + endWater[1]) / 2 + perpY * curve];
    const mid2: [number, number] = [(startWater[0] + endWater[0]) / 2 - perpX * curve, (startWater[1] + endWater[1]) / 2 - perpY * curve];
    if (isWaterPoint(mid1) && !segmentCrossesLand(startWater, mid1).crosses && !segmentCrossesLand(mid1, endWater).crosses) {
      return [startWater, mid1, endWater];
    }
    if (isWaterPoint(mid2) && !segmentCrossesLand(startWater, mid2).crosses && !segmentCrossesLand(mid2, endWater).crosses) {
      return [startWater, mid2, endWater];
    }
    return [startWater, endWater];
  }

  const nodeList = Object.values(MARITIME_SEA_NODES);

  // Find candidate entry and exit nodes
  const scoreNodeConnection = (pt: [number, number], node: MaritimeNode) => {
    const d = Math.hypot(pt[0] - node.coord[0], pt[1] - node.coord[1]);
    const crosses = segmentCrossesLand(pt, node.coord).crosses;
    return d + (crosses ? 45 : 0);
  };

  const startCandidates = [...nodeList]
    .sort((a, b) => scoreNodeConnection(startWater, a) - scoreNodeConnection(startWater, b))
    .slice(0, 5);
  const endCandidates = [...nodeList]
    .sort((a, b) => scoreNodeConnection(endWater, a) - scoreNodeConnection(endWater, b))
    .slice(0, 5);
  const endSet = new Set(endCandidates.map(n => n.id));

  // Dijkstra over maritime graph
  const distMap: Record<string, number> = {};
  const prevMap: Record<string, string | null> = {};
  const visited = new Set<string>();

  for (const n of nodeList) {
    distMap[n.id] = Infinity;
    prevMap[n.id] = null;
  }

  for (const sc of startCandidates) {
    distMap[sc.id] = scoreNodeConnection(startWater, sc);
  }

  while (visited.size < nodeList.length) {
    let u: string | null = null;
    let bestD = Infinity;
    for (const id of Object.keys(distMap)) {
      if (!visited.has(id) && distMap[id] < bestD) {
        bestD = distMap[id];
        u = id;
      }
    }
    if (!u || bestD === Infinity) break;
    visited.add(u);

    const uNode = MARITIME_SEA_NODES[u];
    for (const nbId of uNode.neighbors) {
      const nbNode = MARITIME_SEA_NODES[nbId];
      if (!nbNode || visited.has(nbId)) continue;
      // Avoid antimeridian wrap artifacts if longitudinal jump > 170
      const dLng = Math.abs(uNode.coord[0] - nbNode.coord[0]);
      if (dLng > 170) continue;
      const w = Math.hypot(uNode.coord[0] - nbNode.coord[0], uNode.coord[1] - nbNode.coord[1]);
      if (distMap[u] + w < distMap[nbId]) {
        distMap[nbId] = distMap[u] + w;
        prevMap[nbId] = u;
      }
    }
  }

  let bestEndId: string | null = null;
  let bestTotalCost = Infinity;
  for (const ec of endCandidates) {
    if ( endSet.has(ec.id) ) {
      const total = distMap[ec.id] + scoreNodeConnection(endWater, ec);
      if (total < bestTotalCost) {
        bestTotalCost = total;
        bestEndId = ec.id;
      }
    }
  }

  const rawControlPoints: Array<[number, number]> = [startWater];
  if (bestEndId && bestTotalCost < Infinity) {
    const chain: Array<[number, number]> = [];
    let cur: string | null = bestEndId;
    while (cur) {
      chain.unshift(MARITIME_SEA_NODES[cur].coord);
      cur = prevMap[cur];
    }
    rawControlPoints.push(...chain);
  }
  rawControlPoints.push(endWater);

  // Refine every consecutive segment so zero segments cross land
  const refinedWaypoints: Array<[number, number]> = [rawControlPoints[0]];
  for (let i = 0; i < rawControlPoints.length - 1; i++) {
    const seg = deflectSegmentToWater(rawControlPoints[i], rawControlPoints[i + 1], 0);
    refinedWaypoints.push(...seg.slice(1));
  }
  return refinedWaypoints;
};

/**
 * WATER / MARITIME PATH: Routes ships, boats, submarines, and marine creatures
 * strictly through oceans, seas, straits, and coastal waters—NEVER over land!
 */
export const findMaritimePath = (
  origin: [number, number],
  dest: [number, number],
  pointCount = 90
): Array<[number, number]> => {
  const startWater = snapPointToCoastalWater(origin, dest);
  const endWater = snapPointToCoastalWater(dest, origin);

  const controlPts = solveMaritimeGraphRoute(startWater, endWater);

  // Smooth the polyline using corner-cutting (Chaikin's algorithm) while rejecting any point on land
  let smoothed = controlPts;
  for (let pass = 0; pass < 2; pass++) {
    if (smoothed.length < 3) break;
    const next: Array<[number, number]> = [smoothed[0]];
    for (let i = 0; i < smoothed.length - 1; i++) {
      const p0 = smoothed[i];
      const p1 = smoothed[i + 1];
      const q: [number, number] = [0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]];
      const r: [number, number] = [0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]];
      next.push(isWaterPoint(q) ? q : p0);
      next.push(isWaterPoint(r) ? r : p1);
    }
    next.push(smoothed[smoothed.length - 1]);
    smoothed = next;
  }

  // Resample evenly to pointCount points along cumulative arc length, ensuring every point stays in water
  const cumLengths: number[] = [0];
  for (let i = 1; i < smoothed.length; i++) {
    const segLen = Math.hypot(smoothed[i][0] - smoothed[i - 1][0], smoothed[i][1] - smoothed[i - 1][1]);
    cumLengths.push(cumLengths[i - 1] + segLen);
  }
  const totalLen = cumLengths[cumLengths.length - 1] || 1;

  const result: Array<[number, number]> = [];
  for (let i = 0; i <= pointCount; i++) {
    const targetDist = (i / pointCount) * totalLen;
    let idx = 0;
    while (idx < cumLengths.length - 2 && cumLengths[idx + 1] < targetDist) {
      idx++;
    }
    const segStart = cumLengths[idx];
    const segEnd = cumLengths[idx + 1];
    const localT = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0;
    const pA = smoothed[idx];
    const pB = smoothed[idx + 1] || pA;
    let pt: [number, number] = [
      pA[0] + (pB[0] - pA[0]) * localT,
      pA[1] + (pB[1] - pA[1]) * localT,
    ];
    if (!isWaterPoint(pt)) {
      pt = snapPointToCoastalWater(pt);
    }
    result.push(pt);
  }

  return result;
};

/**
 * ROAD / OVERLAND PATH: Routes cars, bikes, buses, trains, people, and land animals
 * along realistic winding overland highway corridors that stay on land and detour around bays/gulfs.
 */
export const generateOverlandPath = (
  origin: [number, number],
  dest: [number, number],
  pointCount = 80
): Array<[number, number]> => {
  const dx = dest[0] - origin[0];
  const dy = dest[1] - origin[1];
  const dist = Math.hypot(dx, dy) || 1;
  const perpX = -dy / dist;
  const perpY = dx / dist;

  // Build 7 intermediate highway control nodes between origin and dest
  const numNodes = 7;
  const controlNodes: Array<[number, number]> = [origin];

  for (let k = 1; k < numNodes; k++) {
    const t = k / numNodes;
    const baseLng = origin[0] + dx * t;
    const baseLat = origin[1] + dy * t;

    // Realistic highway S-bend sinuosity (distinct from a parabolic flight arc)
    const bendAmplitude = Math.min(dist * 0.045, 1.4);
    const wave = Math.sin(t * Math.PI * 2) * 0.7 + Math.sin(t * Math.PI * 3) * 0.3;
    let cand: [number, number] = [
      baseLng + perpX * bendAmplitude * wave,
      baseLat + perpY * bendAmplitude * wave,
    ];

    // If candidate falls in water (e.g. bay, gulf, coastal indentation), search perpendicular inland to stay on land
    if (!isPointInLand(cand)) {
      const mirrorCand: [number, number] = [
        baseLng - perpX * bendAmplitude * wave,
        baseLat - perpY * bendAmplitude * wave,
      ];
      if (isPointInLand(mirrorCand)) {
        cand = mirrorCand;
      } else if (isPointInLand([baseLng, baseLat])) {
        cand = [baseLng, baseLat];
      } else {
        const inlandOffsets = [0.3, 0.7, 1.2, 2.0, 3.2, 4.8, 6.5];
        for (const off of inlandOffsets) {
          const p1: [number, number] = [baseLng + perpX * off, baseLat + perpY * off];
          const p2: [number, number] = [baseLng - perpX * off, baseLat - perpY * off];
          if (isPointInLand(p1)) {
            cand = p1;
            break;
          }
          if (isPointInLand(p2)) {
            cand = p2;
            break;
          }
        }
      }
    }
    controlNodes.push(cand);
  }
  controlNodes.push(dest);

  // Smooth the highway control nodes via Chaikin corner-cutting while keeping points on land
  let smoothed = controlNodes;
  for (let pass = 0; pass < 2; pass++) {
    const next: Array<[number, number]> = [smoothed[0]];
    for (let i = 0; i < smoothed.length - 1; i++) {
      const p0 = smoothed[i];
      const p1 = smoothed[i + 1];
      const q: [number, number] = [0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]];
      const r: [number, number] = [0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]];
      next.push(isPointInLand(q) || !isPointInLand(p0) ? q : p0);
      next.push(isPointInLand(r) || !isPointInLand(p1) ? r : p1);
    }
    next.push(smoothed[smoothed.length - 1]);
    smoothed = next;
  }

  // Resample to pointCount points
  const cumLengths: number[] = [0];
  for (let i = 1; i < smoothed.length; i++) {
    cumLengths.push(
      cumLengths[i - 1] + Math.hypot(smoothed[i][0] - smoothed[i - 1][0], smoothed[i][1] - smoothed[i - 1][1])
    );
  }
  const totalLen = cumLengths[cumLengths.length - 1] || 1;
  const points: Array<[number, number]> = [];
  for (let i = 0; i <= pointCount; i++) {
    const targetDist = (i / pointCount) * totalLen;
    let idx = 0;
    while (idx < cumLengths.length - 2 && cumLengths[idx + 1] < targetDist) {
      idx++;
    }
    const segStart = cumLengths[idx];
    const segEnd = cumLengths[idx + 1];
    const localT = segEnd > segStart ? (targetDist - segStart) / (segEnd - segStart) : 0;
    const pA = smoothed[idx];
    const pB = smoothed[idx + 1] || pA;
    points.push([
      pA[0] + (pB[0] - pA[0]) * localT,
      pA[1] + (pB[1] - pA[1]) * localT,
    ]);
  }
  return points;
};

export const generateWaypointsForLeg = (
  origin: MapPlace,
  dest: MapPlace,
  vehicle: string,
  promptText = ''
): Array<[number, number]> => {
  const domain = classifyTravelDomain(vehicle, promptText);
  const oPt: [number, number] = [origin.lng, origin.lat];
  const dPt: [number, number] = [dest.lng, dest.lat];

  if (domain === 'air') {
    return generateFlightPath(oPt, dPt, 80);
  } else if (domain === 'water') {
    return findMaritimePath(oPt, dPt, 90);
  } else {
    return generateOverlandPath(oPt, dPt, 80);
  }
};

export const detectEntityVehicleFromText = (text = '', fallback = ''): string => {
  const rawLower = (text || '').toLowerCase().trim();
  if (!rawLower) return fallback;

  const ignoreTargetWords = new Set([
    'map', 'animation', 'route', 'routes', 'path', 'line', 'trail', 'camera', 'style', 'theme',
    'color', 'colour', 'highlight', 'highlights', 'border', 'boundary', 'fill', 'shade',
    'scene', 'one', 'place', 'point', 'country', 'state', 'city', 'location', 'something',
    'anything', 'someone', 'they', 'user', 'that', 'this', 'what', 'which', 'red', 'blue',
    'green', 'yellow', 'cyan', 'pink', 'purple', 'orange', 'black', 'white', 'gold', 'amber',
    'emerald', 'crimson', 'navy', 'violet', 'magenta', 'teal', 'turquoise', 'silver', 'grey', 'gray',
    '2d', '3d', 'dark', 'light', 'satellite', 'voyager', 'faster', 'slower'
  ]);

  // 1. Check explicit vehicle replacement / swap patterns FIRST:
  // e.g. "change the current vehicle, to a royal enfield", "change plane to a 1990 fighter plane",
  // "replace the bike with a jeep", "switch to a 1969 mustang", "instead of a plane make it a royal enfield"
  const explicitSwapPatterns = [
    /\b(?:change|replace|switch|swap|convert|turn|update|set)\s+(?:the\s+)?(?:current\s+|existing\s+|present\s+)?(?:vehicle|traveler|character|asset|icon|token|plane|aircraft|jet|car|bike|bicycle|motorcycle|scooter|ship|boat|train|bus|truck|helicopter|drone|[a-z]+)\s*,?\s*(?:to|with|into|for|as)\s+(?:a\s+|an\s+|the\s+)?([a-z0-9][a-z0-9\s-]{1,34}?)(?=$|[.,;!?\n]|\s+(?:going|flying|moving|traveling|travelling|driving|riding|sailing|from|to|in\s+top|on\s+the\s+map|on\s+map|instead|and\s+highlight|with\s+route|without\s+route)\b)/i,
    /\b(?:instead\s+of\s+(?:a\s+|an\s+|the\s+)?[a-z0-9\s-]+?\s*,?\s*)(?:make\s+it|use|show|put|have|change\s+to|switch\s+to)\s+(?:a\s+|an\s+|the\s+)?([a-z0-9][a-z0-9\s-]{1,34}?)(?=$|[.,;!?\n]|\s+(?:going|flying|moving|traveling|travelling|driving|riding|sailing|from|to|on\s+the\s+map)\b)/i,
    /\b(?:change|switch|swap)\s*,?\s*(?:to|into)\s+(?:a\s+|an\s+|the\s+)?([a-z0-9][a-z0-9\s-]{1,34}?)(?=$|[.,;!?\n]|\s+(?:going|flying|moving|traveling|travelling|driving|riding|sailing|from|to|on\s+the\s+map)\b)/i,
    /\b(?:use|ride|drive|fly)\s+(?:a\s+|an\s+|the\s+)((?:19\d\d|20\d\d|vintage|classic|modern|military|stealth|royal\s*enfield|harley|jeep|wrangler|thar|defender|hummer|ferrari|lamborghini|porsche|bugatti|mclaren|mustang|f1|formula\s*1|tuk\s*tuk|rickshaw|cybertruck|pickup|fighter|biplane|bomber|concorde)[a-z0-9\s-]{0,24}?)(?=$|[.,;!?\n]|\s+(?:going|flying|moving|traveling|travelling|driving|riding|sailing|from|to|instead)\b)/i,
  ];

  for (const pat of explicitSwapPatterns) {
    const m = rawLower.match(pat);
    if (m && m[1]) {
      const candidate = m[1]
        .trim()
        .replace(/\s+(?:please|now|instead|in\s+map|on\s+map|in\s+the\s+map)$/i, '')
        .replace(/^(?:a|an|the)\s+/i, '')
        .trim();
      if (
        candidate &&
        candidate.length >= 2 &&
        !ignoreTargetWords.has(candidate) &&
        !tryResolveGeographicPlace(candidate)
      ) {
        return candidate;
      }
    }
  }

  // Strip "instead of a <old_vehicle> [flying/going...]" or "replace/change <old_vehicle> with/to"
  // so the old vehicle in the negative clause is never picked over the newly requested vehicle!
  // Also strip vehicle nouns that appear only as targets of camera/speed/visibility instructions
  // (e.g. "make the camera follow the plane", "zoom in on the bike", "make the car faster", "keep the vehicle")
  // so refining camera or style NEVER resets a custom vehicle (like "1990 fighter plane" or "royal enfield") back to generic "plane" or "bike"!
  // Strip scene/part/segment/step numbers (e.g. "scene 2", "part 2", "2nd scene") and 2d/3d tokens
  // BEFORE checking for quantity modifiers so "scene 2 ... make the plane go..." NEVER triggers "multiple planes"!
  const cleaned = rawLower
    .replace(/\b(?:scene|part|segment|chapter|stage|step|leg|route)\s*#?\s*\d+\b/gi, ' ')
    .replace(/\b\d+(?:st|nd|rd|th)\s+(?:scene|part|segment|chapter|stage|step|leg|route)\b/gi, ' ')
    .replace(/\b(?:2d|3d|4x4|f1|f-?\d+|mig-?\d+|su-?\d+|b-?2)\b/gi, (m) => m.replace(/\d/g, (d) => ({ '1': 'I', '2': 'II', '3': 'III', '4': 'IV', '5': 'V', '6': 'VI' }[d] || d)))
    .replace(/\binstead\s+of\s+(?:a\s+|an\s+|the\s+|multiple\s+)?[a-z0-9_-]+(?:\s+(?:flying|going|moving|driving|sailing|riding|walking|running))?\b/gi, ' ')
    .replace(/\b(?:replace|change|switch|turn|swap|convert)\s+(?:the\s+|a\s+|an\s+)?(?:current\s+|existing\s+)?[a-z0-9_-]+\s*,?\s*(?:with|to|into|for)\b/gi, ' ')
    .replace(/\b(?:follow|following|follows|track|tracking|tracks|focus\s+on|zoom\s+(?:in\s+|out\s+)?(?:on|to)|center\s+on|look\s+at|watch|behind|around|near)\s+(?:the\s+|a\s+|an\s+|all\s+the\s+|both\s+)?(?:current\s+|existing\s+|moving\s+)?(?:vehicles?|planes?|aircrafts?|jets?|fighters?|fighter\s*jets?|fighter\s*planes?|bikes?|bicycles?|motorcycles?|scooters?|cars?|jeeps?|suvs?|ships?|boats?|trains?|buses?|trucks?|helicopters?|drones?|soldiers?|soilders?|troops?)\b/gi, ' ')
    .replace(/\b(?:after|when|once|as\s+soon\s+as|until)\s+(?:the\s+|all\s+the\s+)?(?:current\s+|existing\s+|moving\s+)?(?:vehicles?|planes?|aircrafts?|jets?|fighters?|fighter\s*jets?|fighter\s*planes?|bikes?|bicycles?|motorcycles?|scooters?|cars?|jeeps?|suvs?|ships?|boats?|trains?|buses?|trucks?|helicopters?|drones?|soldiers?|soilders?|troops?)\s+(?:reach|reaches|arrive|arrives|get\s+to|hit|land)\b/gi, ' ')
    .replace(/\b(?:make|keep|set)\s+(?:the\s+)?(?:current\s+|existing\s+|moving\s+)?(?:vehicles?|planes?|aircrafts?|jets?|fighters?|bikes?|bicycles?|motorcycles?|scooters?|cars?|jeeps?|suvs?|ships?|boats?|trains?|buses?|trucks?|helicopters?|drones?)\s+(?:move\s+|go\s+|fly\s+|drive\s+)?(?:faster|slower|bigger|smaller|larger|visible|centered|smooth|smoothly)\b/gi, ' ')
    .replace(/\bonly\s+(?:the\s+|a\s+|an\s+)?(?:vehicles?|planes?|aircrafts?|jets?|fighters?|bikes?|bicycles?|motorcycles?|scooters?|cars?|jeeps?|suvs?|ships?|boats?|trains?|buses?|trucks?|helicopters?|drones?)\s+moving\b/gi, ' ');

  const t = cleaned;
  // Only match quantity words when they directly precede or modify the vehicle/entity (not an unrelated number elsewhere in the sentence)
  const hasMultipleModifier =
    /\b(?:multiple|many|several|squadron\s+of|squad\s+of|fleet\s+of|convoy\s+of|swarm\s+of|pack\s+of|group\s+of)\b/i.test(t) ||
    /\b(?:two|three|four|five|six|2|3|4|5)\s+(?:[a-z0-9_-]+\s+)?(?:vehicles?|planes?|airplanes?|aircrafts?|jets?|fighters?|helicopters?|choppers?|drones?|bikes?|motorcycles?|cars?|jeeps?|ships?|boats?|trains?|buses?|trucks?|soldiers?|soilders?|troops?|people|men|women|horses?|elephants?|lions?|tigers?|birds?|eagles?|rockets?|tanks?)\b/i.test(t);

  // 2. Check specific iconic multi-word makes/models/eras BEFORE generic single-word buckets
  const eraFighterMatch = t.match(/\b((?:19\d\d|20\d\d|ww2|wwii|vintage|retro|modern|stealth|supersonic)\s*(?:s\s*)?(?:fighter\s*(?:planes?|jets?|aircraft)|jet\s*fighters?|bombers?|biplanes?))\b/i);
  if (eraFighterMatch?.[1]) {
    const matched = eraFighterMatch[1].trim();
    return hasMultipleModifier || /\b(planes|jets|fighters|bombers)\b/i.test(matched)
      ? `multiple ${matched}`
      : matched;
  }
  if (
    /\b(fighter\s*planes?|fighter\s*jets?|jet\s*fighters?|f-?14s?|f-?15s?|f-?16s?|f-?18s?|f-?22s?|f-?35s?|mig-?\d*s?|sukhois?|rafales?|mirages?|eurofighters?|spitfires?|b-?2\s*stealth|stealth\s*bombers?)\b/i.test(t)
  ) {
    return hasMultipleModifier || /\b(fighter\s*jets|fighter\s*planes|jet\s*fighters|fighters|squadron)\b/i.test(t)
      ? 'multiple fighter jets'
      : 'fighter plane';
  }
  if (/\b(biplane|red\s*baron|wright\s*flyer|propeller\s*plane)\b/i.test(t)) return 'biplane';
  if (/\b(royal\s*enfield|enfield|bullet\s*350|bullet\s*500|classic\s*350|himalayan|interceptor\s*650)\b/i.test(t)) return 'royal enfield';
  if (/\b(harley\s*davidson|harley|cruiser\s*bike|chopper\s*bike|cafe\s*racer|ducati|kawasaki|hayabusa|yamaha|ktm)\b/i.test(t)) return t.match(/\b(harley\s*davidson|harley|cruiser\s*bike|chopper\s*bike|cafe\s*racer|ducati|kawasaki|hayabusa|yamaha|ktm)\b/i)?.[1] || 'royal enfield';
  if (/\b(suzuki|maruti|toyota|honda|nissan|hyundai|kia|tata|volkswagen|bmw|audi|mercedes|benz|volvo|mazda|subaru|mitsubishi|lexus|tesla|chevrolet|ford|skoda)\b/i.test(t)) return 'car';
  if (/\b(jeep\s*wrangler|jeep|wrangler|mahindra\s*thar|thar|land\s*rover\s*defender|defender|land\s*rover|hummer|g-?wagon|gwagon|ford\s*bronco|bronco|4x4|off-?road(?:er)?)\b/i.test(t)) return 'jeep';
  if (/\b(tuk\s*tuk|tuktuk|auto\s*rickshaw|autorickshaw|rickshaw)\b/i.test(t)) return 'tuk tuk';
  if (/\b(f1|formula\s*1|formula\s*one)\b/i.test(t)) return 'f1';
  if (/\b(ferrari|lamborghini|porsche|bugatti|mclaren|supercar|sports\s*car|sportscar|race\s*car|racecar|mustang|corvette|camaro)\b/i.test(t)) return 'supercar';
  if (/\b(cybertruck|pickup\s*truck|pickup)\b/i.test(t)) return t.includes('cybertruck') ? 'cybertruck' : 'pickup';

  if (
    /\b(?:multiple\s+|many\s+|group\s+of\s+|squad\s+of\s+|battalion\s+of\s+|two\s+|three\s+|four\s+|five\s+)?(?:army\s+)?(?:soldiers|soilders|troops|commandos|infantry|army\s+squad|battalion)\b/i.test(t) ||
    /\b(?:multiple|many|group\s+of)\s+(?:army\s+)?(?:soldier|soilder|soldiers|soilders|troops)\b/i.test(t)
  ) {
    return 'multiple army soldiers';
  }
  if (/\b(?:army\s+soldier|army\s+soilder|soldier|soilder|commando|army)\b/i.test(t)) {
    return /\b(multiple|soldiers|soilders|troops|walking\s+together|squad)\b/i.test(t)
      ? 'multiple army soldiers'
      : 'army soldier';
  }
  if (/\b(?:multiple\s+people|group\s+of\s+people|crowd|people\s+walking|men\s+walking)\b/i.test(t)) {
    return 'multiple people';
  }

  if (/🧙‍♀️|🧙|🧹|\b(witch|broomstick|broom|wizard|sorcerer|warlock|mage)\b/i.test(t)) return 'witch';
  if (/🎅|🛷|🦌|\b(santa|sleigh|reindeer)\b/i.test(t)) return 'santa';
  if (/🦸|🦸‍♂️|🦸‍♀️|\b(superhero|superman|iron\s*man|hero|angel|fairy)\b/i.test(t)) return 'superhero';
  if (/\b(magic\s*carpet|flying\s*carpet|carpet|aladdin)\b/i.test(t)) return 'magic carpet';
  if (/🎈|\b(hot\s*air\s*balloon|balloon|blimp|zeppelin|airship)\b/i.test(t)) return 'balloon';
  if (/🛸|👽|\b(ufo|alien|flying\s*saucer|saucer)\b/i.test(t)) return 'ufo';
  if (/🐉|🐲|\b(dragon|wyvern|phoenix|pegasus)\b/i.test(t)) return 'dragon';
  if (/👻|\b(ghost|spirit|phantom)\b/i.test(t)) return 'ghost';
  if (/🤖|\b(robot|cyborg|android|mech)\b/i.test(t)) return 'robot';
  if (/🥷|\b(ninja|samurai|knight)\b/i.test(t)) return 'ninja';
  if (/🦖|🦕|\b(dinosaur|trex|t-rex|raptor)\b/i.test(t)) return 'dinosaur';
  if (/🛹|\b(skateboard|skateboarder|hoverboard)\b/i.test(t)) return 'skateboard';
  if (/\b(pirate\s*ship|galleon)\b/i.test(t)) return 'pirate ship';
  if (/⛵|\b(sailboat)\b/i.test(t)) return 'sailboat';
  if (/\b(submarine|sub)\b/i.test(t)) return 'submarine';
  if (/🛶|🏄|\b(kayak|canoe|surfboard|surfer)\b/i.test(t)) return 'kayak';
  if (/🚑|\b(ambulance)\b/i.test(t)) return 'ambulance';
  if (/🚓|🚒|\b(police\s*car|police|fire\s*truck)\b/i.test(t)) return 'police';
  if (/\b(tanks?)\b/i.test(t)) return 'tank';
  if (/🏍️|🛵|🚲|\b(bikes?|cycles?|bicycles?|motorcycles?|motorbikes?|scooters?|vespas?)\b/i.test(t)) return 'bike';
  if (/✈️|🛫|🛬|\b(planes?|flights?|fly|flying|airplanes?|jets?|airliners?|fighters?|gliders?|concorde)\b/i.test(t)) {
    if (/\bfighters?\b/i.test(t)) {
      return hasMultipleModifier || /\b(fighters|jets|planes)\b/i.test(t) ? 'multiple fighter jets' : 'fighter plane';
    }
    if (hasMultipleModifier || /\b(planes|jets|airplanes|airliners)\b/i.test(t)) {
      return 'multiple planes';
    }
    return 'plane';
  }
  if (/🚁|\b(helicopters?|choppers?|drones?)\b/i.test(t)) {
    if (hasMultipleModifier || /\b(helicopters|choppers|drones)\b/i.test(t)) {
      return /\bdrones?\b/i.test(t) ? 'multiple drones' : 'multiple helicopters';
    }
    return /\bdrones?\b/i.test(t) ? 'drone' : 'helicopter';
  }
  if (/🚗|🚙|🚕|\b(cars?|cabs?|taxis?|automobiles?|drive|driving|suvs?|convertibles?|sedans?)\b/i.test(t)) return 'car';
  if (/🚌|🚚|\b(bus|buses|trucks?|vans?|lorry|lorries)\b/i.test(t)) return 'bus';
  if (/🚂|🚆|🚄|\b(trains?|rail|railway|metro|locomotives?|bullet\s*trains?)\b/i.test(t)) return 'train';
  if (/🚢|⛴️|🛥️|\b(ships?|boats?|vessels?|ferry|ferries|cruises?|yachts?|sail|sailing)\b/i.test(t)) return 'ship';
  if (/🦅|🕊️|🦉|🦋|🐝|\b(birds?|eagles?|hawks?|falcons?|owls?|butterfly|bee|bat)\b/i.test(t)) return 'bird';
  if (/🚶|🏃|🧗|\b(person|human|man|woman|walker|walking|walk|runner|running|run|hiker|hiking|hike|tourist|traveler|boy|girl|soldier)\b/i.test(t)) return 'person';
  if (/🐋|🐬|🦈|🐢|🐙|\b(whale|dolphin|shark|orca|fish|turtle|octopus|mermaid)\b/i.test(t)) return 'whale';
  if (/🐘|\b(elephant)\b/i.test(t)) return 'elephant';
  if (/🦁|\b(lion)\b/i.test(t)) return 'lion';
  if (/🐅|🐯|\b(tiger|leopard|cheetah)\b/i.test(t)) return 'tiger';
  if (/🐎|🏇|🐪|🐕|🐈|\b(horse|camel|animal|dog|wolf|cat|bear|deer|bull)\b/i.test(t)) return 'horse';
  if (/🚀|\b(rockets?|missiles?|spaceships?)\b/i.test(t)) return 'rocket';

  // Extract any arbitrary custom multi-word or single-word subject from patterns like:
  // "a <custom> going/flying/moving/sailing/driving from ..." or "want the <custom> to fly/go..."
  const customPatterns = [
    /\b(?:want|make|have|let|show)\s+(?:a|an|the)\s+([a-z0-9][a-z0-9\s-]{2,28}?)\s+(?:to\s+)?(?:fly|flying|go|going|move|moving|travel|traveling|sail|sailing|drive|driving|ride|riding|walk|walking|run|running|swim|swimming)\b/i,
    /\b(?:a|an|the)\s+([a-z0-9][a-z0-9\s-]{2,28}?)\s+(?:going|flying|moving|traveling|travelling|sailing|driving|riding|walking|running|swimming)\s+(?:from|to|between|across)\b/i,
    /\b([a-z0-9][a-z0-9\s-]{2,28}?)\s+(?:going|flying|moving|traveling|travelling|sailing|driving|riding)\s+from\s+/i,
  ];
  for (const pat of customPatterns) {
    const m = t.match(pat);
    if (m && m[1]) {
      const cleanedCandidate = m[1]
        .replace(/^(?:map\s+(?:animation\s+|route\s+|trip\s+)?|travel\s+animation\s+|animation\s+)?(?:a\s+|an\s+|the\s+)?/i, '')
        .trim();
      if (cleanedCandidate && !ignoreTargetWords.has(cleanedCandidate)) {
        return cleanedCandidate;
      }
    }
  }

  return fallback;
};

/**
 * 1. Multi-Leg Journey Parser
 * Supports structured lines, arrow notation (→, ->, =>), emojis (🏍️, ✈️, 🚗, 🚢),
 * colon prefixes (Bike: A → B), multi-route & multi-vehicle clauses, and natural language.
 */
export const parseMultiLegJourney = (
  promptText = '',
  prevConfig?: MapSceneConfig | null
): MapTravelLeg[] => {
  // Remove highlight-only clauses at start/end so they don't pollute origin/destination names
  const cleanedPrompt = promptText
    .replace(/\b(?:with\s+|and\s+)?(?:no|without)\s+(?:highlight|highlights|route|route\s+line|path)\b/gi, ' ')
    .replace(/\b(?:also\s+)?highlight(?:ing|ed)?\s+[a-z0-9\s,]+?(?=\s+(?:and|then|while|with|from|multiple|bike|plane|fighter|car|ship|train|person|soldier|soilder|army|animal|walk|fly|drive|travel)\b|$)/gi, ' ')
    .replace(/\b[a-z][a-z\s.'-]{1,22}?\s+(?:in|colored|coloured)\s+(?:black|white|red|green|blue|yellow|gold|orange|purple|pink|cyan|teal|amber|emerald|crimson|scarlet|navy|maroon|grey|gray)\b(?:\s+and\b)?/gi, ' ')
    .trim();

  const p = cleanedPrompt || promptText.trim();
  const legs: MapTravelLeg[] = [];

  // Split by newlines, semicolons, sequential connectors, or commas preceding transitions
  const rawLines = p
    .split(
      /[\r\n;]+|\s*,\s*(?=(?:and\s+)?(?:then|than|after\s+that|next|again|afterwards)\b)|,\s*(?=(?:by\s+|in\s+|on\s+|with\s+)?(?:a\s+)?(?:bike|plane|flight|car|train|ship|boat|bus|truck|helicopter|drone|person|walker|runner|hiker|animal|horse|camel|elephant|lion|tiger|dog|bird|eagle|whale|rocket|from\b))|\b(?:then|than|after\s+that|next|and\s+then|and\s+than|followed\s+by|while\s+at\s+the\s+same\s+time|meanwhile|simultaneously)\b|,?\s*\band\b\s+(?=(?:from\s+)?[a-z][a-z\s.,'-]{1,25}?\s+(?:to|towards|into|→|->)\s+[a-z])/i
    )
    .map(s => s.replace(/^[\s,;]+|[\s,;]+$/g, ''))
    .filter(Boolean);

  let currentOrigin: MapPlace | null =
    prevConfig && prevConfig.legs && prevConfig.legs.length > 0 && isExtendingExistingRoute(promptText, prevConfig)
      ? prevConfig.legs[prevConfig.legs.length - 1].destination
      : null;

  const firstClauseVeh = rawLines.length > 0 ? detectEntityVehicleFromText(rawLines[0], '') : '';
  let defaultVehicle = firstClauseVeh || detectEntityVehicleFromText(p, '') || detectEntityVehicleFromText(promptText, '');
  if (!defaultVehicle) {
    if (prevConfig && prevConfig.legs && prevConfig.legs.length > 0) {
      defaultVehicle = prevConfig.legs[prevConfig.legs.length - 1].vehicle || 'bike';
    } else {
      defaultVehicle = 'plane';
    }
  }

  for (let i = 0; i < rawLines.length; i++) {
    const rawClause = rawLines[i].trim();
    if (!rawClause) continue;

    // Detect leg vehicle/person/animal from emoji or keywords in this specific clause, falling back to the running defaultVehicle from the previous leg
    let legVehicle = detectEntityVehicleFromText(rawClause, defaultVehicle);

    // Clean clause: remove emojis, scene/part prefixes, and vehicle prefixes like "Bike:", "Plane:", "Flight 1:", "Leg 1:", "Route 1:"
    let cleanClause = rawClause
      .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
      .replace(/^(?:(?:create|generate|make|show|build|animate|play)?\s*(?:a\s+|an\s+|the\s+)?(?:travel\s+map\s+animation|map\s+animation|map\s+journey|map\s+route|travel\s+animation|map|animation|flight\s+route|route\s*\d*|journey|travel|path\s*\d*)\s*(?:of|for|from|to|with|:)?\s*)+/i, '')
      .replace(/^(?:(?:bike|plane|car|train|ship|boat|bus|truck|helicopter|drone|person|walker|runner|animal|horse|camel|elephant|lion|tiger|bird|eagle|flight|leg\s*\d*|step\s*\d*)\s*:\s*)?/i, '')
      .trim();

    cleanClause = stripTrailingModifiers(cleanClause);
    cleanClause = cleanClause
      .replace(/^.*?\b(?:going|traveling|travelling|flying|driving|riding|sailing|walking|running|hiking|swimming|headed|heading)\s+(?=from\b)/i, '')
      .replace(/^.*?\b(?:make|let|have)\s+(?:the\s+|a\s+|an\s+|it\s+)?[a-z0-9\s-]{1,28}?\s+(?:go|going|fly|flying|drive|driving|ride|riding|sail|sailing|travel|traveling|travelling|move|moving|walk|walking)\s+(?=from\b|to\b)/i, '')
      .replace(/^(?:after\s+that|and\s+then|and\s+than|then|than|next|continue|now|only|just|a|an|the|multiple|many|several)?\s*(?:(?:royal\s*enfield|enfield|bullet|harley|jeep|wrangler|thar|suv|witch|broomstick|broom|wizard|santa|sleigh|superhero|superman|dragon|ufo|balloon|magic\s*carpet|pirate\s*ship|sailboat|submarine|kayak|tank|ambulance|skateboard|ghost|robot|ninja|dinosaur|bike|bicycle|motorcycle|scooter|fighter\s*jets?|fighter\s*planes?|planes?|flights?|airplanes?|jets?|helicopters?|drones?|cars?|bus|trucks?|trains?|ships?|boats?|yachts?|cruises?|army\s*soldiers?|army\s*soilders?|soldiers?|soilders?|troops?|person|people|human|man|woman|walker|runner|hiker|animal|horse|camel|elephant|lion|tiger|dog|cat|bird|eagle|whale|dolphin|rockets?)(?:\s+(?:bike|bicycle|motorcycle|scooter|car|boat|ship|plane|flight|jet|vehicle|entity))?\s+)?(?:moving|going|traveling|travelling|flying|driving|riding|sailing|walking|running|hiking|headed|heading)?\s*/i, '')
      .replace(/^(?:make\s+it\s+go|make\s+it|go|head|travel|ride|fly|drive|walk|run|sail|move|and)\s+/gi, '')
      .replace(/\b(?:by|using|via|on|in|with)\s+(?:a\s+|an\s+|the\s+|multiple\s+)?(?:royal\s*enfield|enfield|bullet|harley|jeep|wrangler|thar|suv|witch|broomstick|broom|wizard|santa|sleigh|superhero|superman|dragon|ufo|balloon|magic\s*carpet|pirate\s*ship|sailboat|submarine|kayak|tank|ambulance|skateboard|ghost|robot|ninja|dinosaur|bike|bicycle|motorcycle|scooter|fighter\s*jets?|fighter\s*planes?|planes?|flights?|airplanes?|jets?|helicopters?|drones?|cars?|bus|trucks?|trains?|ships?|boats?|yachts?|cruises?|army\s*soldiers?|army\s*soilders?|soldiers?|soilders?|person|human|walker|runner|hiker|animal|horse|camel|elephant|lion|tiger|dog|cat|bird|eagle|whale|rockets?)(?:\s+(?:bike|bicycle|motorcycle|scooter|car|boat|ship|plane|flight|jet|vehicle|entity))?\b/gi, '')
      .trim();

    const adjustDefaultModeForSpan = (orig: MapPlace, dest: MapPlace, explicitClause: string): string => {
      const explicit = detectEntityVehicleFromText(explicitClause, '');
      if (explicit) return explicit;
      if (legVehicle) return legVehicle;
      if (defaultVehicle) return defaultVehicle;
      if (prevConfig && prevConfig.legs && prevConfig.legs.length > 0) {
        return prevConfig.legs[prevConfig.legs.length - 1].vehicle || 'bike';
      }
      const dist = Math.hypot(dest.lng - orig.lng, dest.lat - orig.lat);
      return dist > 18 ? 'plane' : 'car';
    };

    // Pattern 1: Multi-Arrow chain "A → B → C → D" or "A -> B -> C"
    const arrowDelim = /\s*(?:→|->|-->|=>|–>|—>)\s*/;
    if (arrowDelim.test(cleanClause)) {
      const parts = cleanClause.split(arrowDelim).map(s => cleanLocationQuery(s)).filter(Boolean);
      if (parts.length >= 2) {
        let chainOrigin = tryResolveGeographicPlace(parts[0], legVehicle) || currentOrigin;
        for (let k = 1; k < parts.length; k++) {
          const chainDest = tryResolveGeographicPlace(parts[k], legVehicle);
          if (chainOrigin && chainDest && isValidGeoCoord(chainOrigin.lng, chainOrigin.lat) && isValidGeoCoord(chainDest.lng, chainDest.lat)) {
            if (chainOrigin.name !== chainDest.name || chainOrigin.lng !== chainDest.lng) {
              const mode = adjustDefaultModeForSpan(chainOrigin, chainDest, rawClause);
              legs.push({
                id: `leg_${legs.length + 1}`,
                origin: chainOrigin,
                destination: chainDest,
                vehicle: mode,
                routeColor: DEFAULT_ROUTE_COLORS[legs.length % DEFAULT_ROUTE_COLORS.length],
                waypoints: generateWaypointsForLeg(chainOrigin, chainDest, mode),
                label: `${chainOrigin.name} → ${chainDest.name}`,
              });
              chainOrigin = chainDest;
              currentOrigin = chainDest;
            }
          }
        }
        if (chainOrigin) {
          defaultVehicle = legVehicle;
          continue;
        }
      }
    }

    // Pattern 2: Multi-step "from A to B to C" or "A to B to C"
    if (/\b(?:from\s+)?[a-z0-9\s.,'-]+\s+(?:to|towards|into)\s+[a-z0-9\s.,'-]+/i.test(cleanClause)) {
      const strippedClause = cleanClause.replace(/^.*?\bfrom\s+/i, '');
      const toParts = strippedClause.split(/\s+\b(?:to|towards|into)\b\s+/i).map(s => cleanLocationQuery(s)).filter(Boolean);
      if (toParts.length >= 2) {
        let chainOrigin = tryResolveGeographicPlace(toParts[0], legVehicle) || currentOrigin;
        let chainPushed = false;
        for (let k = 1; k < toParts.length; k++) {
          const chainDest = tryResolveGeographicPlace(toParts[k], legVehicle);
          if (chainOrigin && chainDest && isValidGeoCoord(chainOrigin.lng, chainOrigin.lat) && isValidGeoCoord(chainDest.lng, chainDest.lat)) {
            if (chainOrigin.name !== chainDest.name || chainOrigin.lng !== chainDest.lng) {
              const mode = adjustDefaultModeForSpan(chainOrigin, chainDest, rawClause);
              legs.push({
                id: `leg_${legs.length + 1}`,
                origin: chainOrigin,
                destination: chainDest,
                vehicle: mode,
                routeColor: DEFAULT_ROUTE_COLORS[legs.length % DEFAULT_ROUTE_COLORS.length],
                waypoints: generateWaypointsForLeg(chainOrigin, chainDest, mode),
                label: `${chainOrigin.name} → ${chainDest.name}`,
              });
              chainOrigin = chainDest;
              currentOrigin = chainDest;
              chainPushed = true;
            }
          }
        }
        if (chainPushed) {
          defaultVehicle = legVehicle;
          continue;
        }
      }
    }

    // Pattern 3: Single destination if currentOrigin is already established: "to Z", "-> Z", "→ Z"
    const singleToMatch = cleanClause.match(/(?:to|towards|into|→|->)\s+([a-z0-9\s.,'-]+)/i);
    if (singleToMatch && currentOrigin) {
      const destStr = cleanLocationQuery(singleToMatch[1]);
      const destPlace = tryResolveGeographicPlace(destStr, legVehicle);
      if (destPlace && isValidGeoCoord(destPlace.lng, destPlace.lat) && destPlace.name !== currentOrigin.name) {
        const mode = adjustDefaultModeForSpan(currentOrigin, destPlace, rawClause);
        legs.push({
          id: `leg_${legs.length + 1}`,
          origin: currentOrigin,
          destination: destPlace,
          vehicle: mode,
          routeColor: DEFAULT_ROUTE_COLORS[legs.length % DEFAULT_ROUTE_COLORS.length],
          waypoints: generateWaypointsForLeg(currentOrigin, destPlace, mode),
          label: `${currentOrigin.name} → ${destPlace.name}`,
        });
        currentOrigin = destPlace;
      }
    }
  }

  // Fallback for generic placeholder prompts ("one country to another", "one state to another", "one state of a country to another state of another country")
  if (legs.length === 0) {
    if (prevConfig && prevConfig.legs && prevConfig.legs.length > 0 && !isTravelRouteRequest(promptText)) {
      return prevConfig.legs;
    }
    if (isTravelRouteRequest(promptText)) {
      const pLower = promptText.toLowerCase();
      const mode = detectEntityVehicleFromText(promptText, '');
      if (/\bone\s+state\s+of\s+a\s+country\s+to\s+another\s+state\s+of\s+another\s+country\b/i.test(pLower)) {
        const texas = tryResolveGeographicPlace('texas', mode || 'plane') || { name: 'Texas', code: 'USA', lng: -99.9018, lat: 31.9686 };
        const ontario = tryResolveGeographicPlace('ontario', mode || 'plane') || { name: 'Ontario', code: 'CAN', lng: -85.3232, lat: 51.2538 };
        const v = mode || 'plane';
        legs.push({
          id: 'leg_1',
          origin: texas,
          destination: ontario,
          vehicle: v,
          routeColor: DEFAULT_ROUTE_COLORS[0],
          waypoints: generateWaypointsForLeg(texas, ontario, v),
          label: `${texas.name} → ${ontario.name}`,
        });
      } else if (/\bone\s+country\s+to\s+another\b/i.test(pLower)) {
        const india = tryResolveGeographicPlace('india', mode || 'plane') || { name: 'India', code: 'IND', lng: 78.9629, lat: 20.5937 };
        const japan = tryResolveGeographicPlace('japan', mode || 'plane') || { name: 'Japan', code: 'JPN', lng: 138.2529, lat: 36.2048 };
        const v = mode || 'plane';
        legs.push({
          id: 'leg_1',
          origin: india,
          destination: japan,
          vehicle: v,
          routeColor: DEFAULT_ROUTE_COLORS[0],
          waypoints: generateWaypointsForLeg(india, japan, v),
          label: `${india.name} → ${japan.name}`,
        });
      } else if (/\bfrom\s+here\s+to\s+there\b/i.test(pLower)) {
        const delhi = tryResolveGeographicPlace('delhi', mode || 'multiple army soldiers') || { name: 'New Delhi', code: 'DEL', lng: 77.2090, lat: 28.6139 };
        const mumbai = tryResolveGeographicPlace('mumbai', mode || 'multiple army soldiers') || { name: 'Mumbai', code: 'BOM', lng: 72.8777, lat: 19.0760 };
        const v = mode || 'multiple army soldiers';
        legs.push({
          id: 'leg_1',
          origin: delhi,
          destination: mumbai,
          vehicle: v,
          routeColor: DEFAULT_ROUTE_COLORS[0],
          waypoints: generateWaypointsForLeg(delhi, mumbai, v),
          label: `${delhi.name} → ${mumbai.name}`,
        });
      } else {
        const mumbai = tryResolveGeographicPlace('mumbai', mode || 'bike') || { name: 'Mumbai', code: 'BOM', lng: 72.8777, lat: 19.0760 };
        const kerala = tryResolveGeographicPlace('kerala', mode || 'bike') || { name: 'Kerala', code: 'KER', lng: 76.2711, lat: 10.8505 };
        const v = mode || 'bike';
        legs.push({
          id: 'leg_1',
          origin: mumbai,
          destination: kerala,
          vehicle: v,
          routeColor: DEFAULT_ROUTE_COLORS[0],
          waypoints: generateWaypointsForLeg(mumbai, kerala, v),
          label: 'Mumbai → Kerala',
        });
      }
    }
  }

  const numLegs = legs.length;
  legs.forEach((leg, idx) => {
    leg.legThreshold = idx / (numLegs || 1);
  });

  return legs;
};

/**
 * Determines whether a newly detected vehicle token should replace an existing leg's vehicle during refinement.
 * Prevents a generic reference like "plane" (in "make the camera follow the plane") from downgrading
 * a specific existing vehicle in the same family (like "1990 fighter plane" or "royal enfield" or "multiple fighter jets") unless the user
 * explicitly asked to change/replace the vehicle.
 */
const resolveRefinedVehicle = (
  promptText: string,
  detectedVehicle: string,
  existingVehicle: string
): string => {
  if (!detectedVehicle) return existingVehicle;
  if (!existingVehicle) return detectedVehicle;
  const det = detectedVehicle.toLowerCase().trim();
  const cur = existingVehicle.toLowerCase().trim();
  if (det === cur) return existingVehicle;

  const isExplicitVehicleSwap =
    /\b(?:change|replace|switch|swap|convert|turn|update|set|use|instead\s+of)\b/i.test(promptText) &&
    !/\b(?:change|set|switch|update|make)\s+(?:the\s+)?(?:map\s+)?(?:style|theme|mode|color|colour|camera|view|perspective|label|labels|speed)\b/i.test(promptText);

  if (!isExplicitVehicleSwap) {
    if (
      (det === 'plane' || det === 'multiple planes' || det === 'fighter plane') &&
      (cur.includes('plane') || cur.includes('fighter') || cur.includes('jet') || cur.includes('biplane') || cur.includes('bomber') || cur.includes('concorde') || cur.includes('multiple'))
    ) {
      return existingVehicle;
    }
    if (
      (det === 'helicopter' || det === 'multiple helicopters' || det === 'drone' || det === 'multiple drones') &&
      (cur.includes('multiple') || cur.includes('helicopter') || cur.includes('drone'))
    ) {
      return existingVehicle;
    }
    if (det === 'bike' && (cur.includes('enfield') || cur.includes('bullet') || cur.includes('harley') || cur.includes('cruiser') || cur.includes('ducati') || cur.includes('kawasaki') || cur.includes('bike') || cur.includes('motorcycle'))) {
      return existingVehicle;
    }
    if (det === 'car' && (cur.includes('jeep') || cur.includes('wrangler') || cur.includes('thar') || cur.includes('defender') || cur.includes('hummer') || cur.includes('f1') || cur.includes('formula') || cur.includes('supercar') || cur.includes('ferrari') || cur.includes('lamborghini') || cur.includes('porsche') || cur.includes('pickup') || cur.includes('cybertruck') || cur.includes('tuk') || cur.includes('rickshaw'))) {
      return existingVehicle;
    }
    if (det === 'ship' && (cur.includes('pirate') || cur.includes('sailboat') || cur.includes('submarine') || cur.includes('yacht') || cur.includes('kayak'))) {
      return existingVehicle;
    }
    if ((det === 'person' || det === 'army soldier') && (cur.includes('soldier') || cur.includes('soilder') || cur.includes('army') || cur.includes('troop') || cur.includes('multiple'))) {
      return existingVehicle;
    }
  }

  return detectedVehicle;
};

export const getTopDownVehicleSvg = (vehicleType = 'bike'): string => {
  return generateDynamicTopDownSvg(vehicleType);
};

export const resolveMapConfig = (promptText = '', previousHtml = ''): MapSceneConfig => {
  const result = generateRealisticMapAnimation(promptText, previousHtml);
  return (
    extractMapConfigFromHtml(result.html) || {
      title: '',
      subtitle: '',
      theme: 'dark',
      is3D: false,
      duration: 12,
      cameraFollowsPath: true,
      legs: [],
      allStops: [],
      highlightRegions: [],
      highlightCountries: [],
      initialCamera: { lng: 0, lat: 20, zoom: 2, pitch: 0, bearing: 0 },
      targetCamera: { lng: 0, lat: 20, zoom: 2, pitch: 0, bearing: 0 },
    }
  );
};

/**
 * Generates the full HTML/CSS/JS runtime package using the 3-Layer Synchronized Viewport.
 */
export const generateRealisticMapAnimation = (
  promptText = '',
  previousHtml = '',
  aiOverrides?: Partial<MapSceneConfig>
) => {
  const prevConfig = extractMapConfigFromHtml(previousHtml);
  const hasExplicitHighlight = hasCountryOrStateHighlightIntent(promptText);
  const rawHighlights = hasExplicitHighlight ? findHighlightsInText(promptText) : [];
  const isRemoveHighlight = /\b(remove|clear|delete|no|disable|without|stop)\s+(?:the\s+)?(?:country\s+)?(?:state\s+)?(?:highlights?|boundaries|borders?|flag\s+fill)\b/i.test(promptText);
  const requestedColor = extractRequestedHighlightColor(promptText);
  const isRouteOnlyColorRequest =
    /\b(route|line|path|trail)\s+(?:color|colour)\b/i.test(promptText) &&
    !/\b(highlight|highlighted|border|boundary|country|state|fill|shade)\b/i.test(promptText);
  const isFlagFillRequested = /\b(?:flag|flags|national\s+flag|flag\s+fill|filled\s+with.*?flag|with\s+flag)\b/i.test(promptText);

  // Determine Highlight Regions:
  // Support BOTH highlight + route simultaneously, and ALWAYS preserve existing highlights and their colors when adding a new highlight or updating a specific region's color!
  const mergeHighlightsPreservingExisting = (
    existing: MapHighlightRegion[] = [],
    incoming: HighlightMatch[] = [],
    promptStr = ''
  ): MapHighlightRegion[] => {
    const pLow = promptStr.toLowerCase();
    // Only discard non-mentioned existing highlights if user explicitly asked for "only" or "instead of" or "replace highlight"
    const wantsExclusiveOnly =
      /\b(?:highlight\s+only|only\s+highlight|instead\s+of|replace\s+(?:the\s+)?highlights?)\b/i.test(pLow);
    const removeSpecificMatch = pLow.match(/\b(?:remove|delete|clear|unhighlight)\s+(?:the\s+)?(?:highlight\s+(?:of|for|on)\s+)?([a-z\s]+?)(?:\s+highlight)?(?:$|\s+and\b|[.,;])/i);
    const removedRegionName = removeSpecificMatch?.[1]?.trim().toLowerCase() || '';

    const filteredExisting = existing.filter(r => {
      if (!removedRegionName) return true;
      return r.name.toLowerCase() !== removedRegionName;
    });

    if (incoming.length === 0) return filteredExisting;
    if (filteredExisting.length === 0 || wantsExclusiveOnly) {
      return incoming;
    }

    // Merge incoming with filteredExisting:
    // - If an incoming region already exists in filteredExisting, update its color/fill in-place
    // - If an incoming region is new (e.g. "highlight oman in orange" when India is already highlighted in blue), APPEND it while keeping all existing highlights untouched!
    const incomingByName = new Map(incoming.map(r => [r.name.toLowerCase(), r]));
    const merged: MapHighlightRegion[] = filteredExisting.map(existingReg => {
      const updated = incomingByName.get(existingReg.name.toLowerCase());
      if (updated) {
        incomingByName.delete(existingReg.name.toLowerCase());
        return {
          ...existingReg,
          ...updated,
          innerText: updated.innerText || existingReg.innerText,
          innerLogos: (updated.innerLogos && updated.innerLogos.length > 0) ? updated.innerLogos : existingReg.innerLogos,
        };
      }
      return existingReg;
    });

    for (const newReg of incomingByName.values()) {
      merged.push(newReg);
    }
    return merged;
  };

  let highlightRegions: MapHighlightRegion[] = [];
  if (isRemoveHighlight) {
    highlightRegions = [];
  } else if (aiOverrides?.highlightRegions !== undefined && aiOverrides.highlightRegions.length > 0) {
    highlightRegions = mergeHighlightsPreservingExisting(prevConfig?.highlightRegions || [], aiOverrides.highlightRegions as HighlightMatch[], promptText);
  } else if (rawHighlights.length > 0) {
    highlightRegions = mergeHighlightsPreservingExisting(prevConfig?.highlightRegions || [], rawHighlights, promptText);
  } else if (prevConfig?.highlightRegions && prevConfig.highlightRegions.length > 0) {
    highlightRegions = prevConfig.highlightRegions.map(r => {
      if (requestedColor && !isRouteOnlyColorRequest) {
        return {
          ...r,
          color: requestedColor,
          fillColor: requestedColor,
          fillType: isFlagFillRequested ? 'flag' : 'color',
        };
      }
      if (isFlagFillRequested) {
        return {
          ...r,
          fillType: 'flag',
          fillOpacity: 0.9,
        };
      }
      return r;
    });
  } else if (!isTravelRouteRequest(promptText)) {
    // If not a travel route request and user just typed a country/state name ("Map of Kerala", "Japan"), highlight it
    const fallbackHighlights = findHighlightsInText(promptText);
    if (fallbackHighlights.length > 0) {
      highlightRegions = fallbackHighlights;
    }
  }

  // Always guarantee every highlight region uses its full high-precision polygon geometry (never a rough or degraded boundary)
  // and apply requested color override, innerText, or innerLogos when requested
  const requestedInnerText = extractBoundaryInnerText(promptText, highlightRegions[0]?.name || '');
  const requestedInnerLogos = extractBoundaryInnerLogos(promptText);
  const isRemoveInnerTextOrLogos = /\b(remove|clear|delete|hide)\s+(?:the\s+)?(?:inner\s+)?(?:text|logos?|icons?)\s+(?:inside|from)\b/i.test(promptText);

  if (highlightRegions.length > 0) {
    highlightRegions = ensureHighPrecisionHighlights(highlightRegions as HighlightMatch[]).map((r, idx) => {
      let updated: MapHighlightRegion = { ...r };
      // Preserve existing innerText and innerLogos from prevConfig for matching region unless removed or replaced
      const prevMatch = prevConfig?.highlightRegions?.find(pr => pr.name.toLowerCase() === r.name.toLowerCase()) ||
        (prevConfig?.highlightRegions?.length === 1 && highlightRegions.length === 1 ? prevConfig.highlightRegions[0] : undefined);

      if (!isRemoveInnerTextOrLogos) {
        if (requestedInnerText) {
          updated.innerText = requestedInnerText;
        } else if (!updated.innerText && prevMatch?.innerText) {
          updated.innerText = prevMatch.innerText;
        }
        if (requestedInnerLogos.length > 0) {
          updated.innerLogos = requestedInnerLogos;
        } else if ((!updated.innerLogos || updated.innerLogos.length === 0) && prevMatch?.innerLogos) {
          updated.innerLogos = prevMatch.innerLogos;
        }
      } else {
        updated.innerText = undefined;
        updated.innerLogos = undefined;
      }

      if (
        requestedColor &&
        !isRouteOnlyColorRequest &&
        rawHighlights.length === 0 &&
        (!aiOverrides?.highlightRegions || aiOverrides.highlightRegions.length === 0)
      ) {
        updated = {
          ...updated,
          color: requestedColor,
          fillColor: requestedColor,
          fillType: isFlagFillRequested ? 'flag' : (r.fillType === 'flag' && !/\b(color|colour|solid)\b/i.test(promptText) ? 'flag' : 'color'),
        };
      }
      return updated;
    });
  }

  // Determine Travel Legs:
  // Support BOTH highlight + route simultaneously, and NEVER drop existing route/vehicle when refining style, theme, camera, or highlights
  let legs: MapTravelLeg[] = [];
  const isRemoveRouteAll = /\b(remove|clear|delete)\s+(?:the\s+)?(?:travel\s+)?(?:route|routes|journey|vehicles?)\s+completely\b/i.test(promptText);
  if (isRemoveRouteAll) {
    legs = [];
  } else if (prevConfig && isPreservingExistingTravelRoute(promptText, prevConfig)) {
    const newVehicle = detectEntityVehicleFromText(promptText, '');
    const isRouteColorUpdate =
      (!hasExplicitHighlight && (!prevConfig.highlightRegions || prevConfig.highlightRegions.length === 0) && Boolean(requestedColor)) ||
      /\b(route|line|path|trail)\s*(?:color|colour)?\b/i.test(promptText);
    legs = (aiOverrides?.legs && aiOverrides.legs.length > 0 ? aiOverrides.legs : prevConfig.legs).map(l => {
      let routeColor = l.routeColor;
      if (isRouteColorUpdate && requestedColor) {
        routeColor = requestedColor;
      }
      const v = resolveRefinedVehicle(promptText, newVehicle, l.vehicle);
      const prevVeh = l.vehicle;
      const vehChanged = Boolean(v && v !== prevVeh);
      const wps = !vehChanged && Array.isArray(l.waypoints) && l.waypoints.length >= 2
        ? l.waypoints
        : generateWaypointsForLeg(l.origin, l.destination, v, promptText);
      return { ...l, routeColor, vehicle: v, travelDomain: classifyTravelDomain(v, promptText), waypoints: wps };
    });
  } else if (prevConfig && isExtendingExistingRoute(promptText, prevConfig)) {
    const newLegs = parseMultiLegJourney(promptText, prevConfig);
    const isNewScenePrompt =
      /\b(?:scene|part|segment|chapter)\s*#?\s*(?:[2-9]|\d{2,}|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(promptText) ||
      /\b(?:2nd|3rd|4th|5th|second|third|fourth|fifth|next|new|another)\s+(?:scene|part|segment|chapter)\b/i.test(promptText);
    const combined =
      aiOverrides?.legs && aiOverrides.legs.length > 0
        ? [...aiOverrides.legs]
        : isNewScenePrompt && newLegs.length > 0
        ? [...newLegs]
        : [...prevConfig.legs, ...newLegs];
    combined.forEach((leg, idx) => {
      leg.legThreshold = idx / (combined.length || 1);
      if (!Array.isArray(leg.waypoints) || leg.waypoints.length < 2) {
        leg.waypoints = generateWaypointsForLeg(leg.origin, leg.destination, leg.vehicle || 'bike');
      }
    });
    legs = combined;
  } else if (aiOverrides?.legs !== undefined && aiOverrides.legs.length > 0) {
    legs = aiOverrides.legs.map((leg, idx) => ({
      ...leg,
      legThreshold: leg.legThreshold ?? (idx / (aiOverrides.legs!.length || 1)),
      waypoints: Array.isArray(leg.waypoints) && leg.waypoints.length >= 2
        ? leg.waypoints
        : generateWaypointsForLeg(leg.origin, leg.destination, leg.vehicle || 'bike'),
    }));
  } else if (isTravelRouteRequest(promptText)) {
    const parsedLegs = parseMultiLegJourney(promptText, prevConfig);
    legs = parsedLegs.length > 0 ? parsedLegs : (prevConfig?.legs || []);
  } else if (prevConfig?.legs && prevConfig.legs.length > 0) {
    legs = prevConfig.legs;
  }

  // Guarantee every leg has valid domain-aware waypoints and a valid vehicle so the moving asset never disappears
  legs = legs.map((leg, idx) => {
    const veh = leg.vehicle || prevConfig?.legs?.[idx]?.vehicle || prevConfig?.legs?.[0]?.vehicle || 'bike';
    const prevVeh = prevConfig?.legs?.[idx]?.vehicle;
    const vehChanged = Boolean(prevVeh && prevVeh !== veh);
    const wps = !vehChanged && Array.isArray(leg.waypoints) && leg.waypoints.length >= 2
      ? leg.waypoints
      : generateWaypointsForLeg(leg.origin, leg.destination, veh, promptText);
    return {
      ...leg,
      vehicle: veh,
      travelDomain: classifyTravelDomain(veh, promptText),
      waypoints: wps,
      legThreshold: idx / (legs.length || 1),
    };
  });

  // Determine whether route line is visible (e.g., "no route only a vehicle/person/animal moving from one place to another")
  let showRouteLine = true;
  if (hasNoRouteLineIntent(promptText)) {
    showRouteLine = false;
  } else if (hasShowRouteLineIntent(promptText)) {
    showRouteLine = true;
  } else if (aiOverrides?.showRouteLine !== undefined) {
    showRouteLine = aiOverrides.showRouteLine;
  } else if (prevConfig?.showRouteLine !== undefined) {
    showRouteLine = prevConfig.showRouteLine;
  }

  // Determine whether stop name cards / labels pop up
  // If user requested object-only with no path/route ("only the object on screen and no path"), also hide stop cards unless explicitly requested
  let showStopLabels = true;
  if (hasHideStopLabelsIntent(promptText) || (hasNoRouteLineIntent(promptText) && !hasShowStopLabelsIntent(promptText))) {
    showStopLabels = false;
  } else if (hasShowStopLabelsIntent(promptText)) {
    showStopLabels = true;
  } else if (aiOverrides?.showStopLabels !== undefined) {
    showStopLabels = aiOverrides.showStopLabels;
  } else if (prevConfig?.showStopLabels !== undefined) {
    showStopLabels = prevConfig.showStopLabels;
  }

  const allStops: Array<MapPlace & { legThreshold: number }> = [];
  const seenStops = new Set<string>();

  legs.forEach((leg, idx) => {
    const startPt = Array.isArray(leg.waypoints) && leg.waypoints.length > 0
      ? leg.waypoints[0]
      : [leg.origin.lng, leg.origin.lat];
    const endPt = Array.isArray(leg.waypoints) && leg.waypoints.length > 0
      ? leg.waypoints[leg.waypoints.length - 1]
      : [leg.destination.lng, leg.destination.lat];
    if (!seenStops.has(leg.origin.name)) {
      seenStops.add(leg.origin.name);
      allStops.push({
        ...leg.origin,
        lng: startPt[0],
        lat: startPt[1],
        legThreshold: leg.legThreshold ?? (idx / (legs.length || 1)),
      });
    }
    if (!seenStops.has(leg.destination.name)) {
      seenStops.add(leg.destination.name);
      allStops.push({
        ...leg.destination,
        lng: endPt[0],
        lat: endPt[1],
        legThreshold: (idx + 1) / (legs.length || 1),
      });
    }
  });

  const pLower = promptText.toLowerCase();

  // Perspective (2D Flat vs 3D Tilt) - Strictly lock to prevConfig.is3D unless user explicitly changes it
  const explicit3D = detectExplicitPerspectiveIntent(promptText);
  let is3D = false;
  if (explicit3D !== null) {
    is3D = explicit3D;
  } else if (prevConfig?.is3D !== undefined) {
    is3D = prevConfig.is3D;
  } else if (aiOverrides?.is3D !== undefined) {
    is3D = aiOverrides.is3D;
  }

  // Theme resolution (Satellite, Dark, Light, Voyager) - Strictly lock to prevConfig.theme unless user explicitly changes it
  const explicitTheme = detectExplicitMapThemeIntent(promptText);
  let theme: 'dark' | 'light' | 'voyager' | 'satellite' = 'dark';
  if (explicitTheme !== null) {
    theme = explicitTheme;
  } else if (prevConfig?.theme) {
    theme = prevConfig.theme;
  } else if (aiOverrides?.theme) {
    theme = aiOverrides.theme;
  }

  const arrivalEffect: MapArrivalEffect | null =
    aiOverrides?.arrivalEffect !== undefined
      ? aiOverrides.arrivalEffect
      : extractMapArrivalEffect(promptText, legs, prevConfig?.arrivalEffect);

  const duration =
    aiOverrides?.duration !== undefined && Number(aiOverrides.duration) > 0
      ? Number(aiOverrides.duration)
      : legs.length > 0
      ? Math.max(8, legs.length * 4.5 + (arrivalEffect ? 2.5 : 0))
      : (prevConfig?.duration || 8.0);

  // Label style resolution - Strictly lock to prevConfig.labelStyle unless user explicitly changes it
  const explicitLabelStyle = detectExplicitLabelStyleIntent(promptText);
  const labelStyle: MapLabelStyle =
    explicitLabelStyle ||
    prevConfig?.labelStyle ||
    aiOverrides?.labelStyle ||
    'standard';

  const labelAnimation: MapLabelAnimation =
    labelStyle === 'comic'
      ? 'pop'
      : (prevConfig?.labelAnimation || aiOverrides?.labelAnimation || 'pop');

  // Camera Framing & Centering Calculation
  let centerLng = prevConfig?.initialCamera && isValidGeoCoord(prevConfig.initialCamera.lng, prevConfig.initialCamera.lat)
    ? prevConfig.initialCamera.lng
    : 80.7718;
  let centerLat = prevConfig?.initialCamera && isValidGeoCoord(prevConfig.initialCamera.lng, prevConfig.initialCamera.lat)
    ? prevConfig.initialCamera.lat
    : 7.8731;
  let autoZoom = is3D ? 5.8 : 5.0;

  const isZoomOut = /\b(zoom\s*out|zoom\s*out\s*a\s*bit|wider\s*view|scale\s*down|full\s*map|entire\s*map|whole\s*map)\b/i.test(pLower);
  // Only treat "zoom in" as a global camera zoom offset if it's NOT an arrival-phase zoom ("zoom in there", "after they reach ... zoom in")
  const isArrivalPhaseZoom =
    Boolean(arrivalEffect?.zoomIn) &&
    /\b(?:zoom\s*in\s+(?:there|on\s+it|at\s+the\s+end|when\s+they\s+reach|after\s+they\s+reach|on\s+[a-z]+)|after\s+they\s+reach.*?\bzoom\s*in|reach.*?\bzoom\s*in)\b/i.test(pLower);
  const isZoomIn =
    !isArrivalPhaseZoom &&
    /\b(zoom\s*in|zoom\s*in\s*a\s*bit|closer\s*view|scale\s*up)\b/i.test(pLower);
  const wantsOverview = hasOverviewCameraIntent(promptText);
  const wantsFollow = hasFollowCameraIntent(promptText);

  const cameraFollowsPath = wantsFollow
    ? true
    : wantsOverview
    ? false
    : (aiOverrides?.cameraFollowsPath ?? (prevConfig?.cameraFollowsPath ?? (legs.length > 0)));

  let zoomOffset = prevConfig?.zoomOffset ?? 0;
  if (isZoomOut) {
    // If switching from close-up follow mode to full-map overview for the first time, frame the entire route/map cleanly at zoomOffset 0
    if (prevConfig?.cameraFollowsPath && !cameraFollowsPath && zoomOffset === 0) {
      zoomOffset = -0.35;
    } else {
      zoomOffset -= 0.75;
    }
  }
  if (isZoomIn) zoomOffset += 0.75;

  // Compute combined geographic bounding box of highlights and/or travel legs
  let minLng = 180, minLat = 90, maxLng = -180, maxLat = -90;
  if (highlightRegions.length > 0) {
    highlightRegions.forEach(r => {
      const geom = r.feature.geometry;
      const coords = geom.type === 'Polygon' ? geom.coordinates.flat(1) : geom.coordinates.flat(2);
      coords.forEach((pt: any) => {
        if (Array.isArray(pt) && typeof pt[0] === 'number') {
          if (pt[0] < minLng) minLng = pt[0];
          if (pt[1] < minLat) minLat = pt[1];
          if (pt[0] > maxLng) maxLng = pt[0];
          if (pt[1] > maxLat) maxLat = pt[1];
        }
      });
    });
  }
  if (legs.length > 0) {
    legs.forEach(l => {
      [l.origin, l.destination].forEach(pt => {
        if (pt.lng < minLng) minLng = pt.lng;
        if (pt.lat < minLat) minLat = pt.lat;
        if (pt.lng > maxLng) maxLng = pt.lng;
        if (pt.lat > maxLat) maxLat = pt.lat;
      });
      if (Array.isArray(l.waypoints)) {
        l.waypoints.forEach(wp => {
          if (wp[0] < minLng) minLng = wp[0];
          if (wp[1] < minLat) minLat = wp[1];
          if (wp[0] > maxLng) maxLng = wp[0];
          if (wp[1] > maxLat) maxLat = wp[1];
        });
      }
    });
  }

  let spanZoom = is3D ? 5.2 : 4.8;
  if (minLng < maxLng && minLat < maxLat) {
    const span = Math.max(Math.abs(maxLng - minLng), Math.abs(maxLat - minLat));
    spanZoom =
      span > 90 ? 2.0 :
      span > 55 ? 2.5 :
      span > 35 ? 3.1 :
      span > 24 ? 3.55 :
      span > 16 ? 4.0 :
      span > 10 ? 4.6 :
      span > 5 ? 5.5 :
      span > 2 ? 6.5 : 7.4;
  }

  if (minLng < maxLng && minLat < maxLat && (!cameraFollowsPath || legs.length === 0)) {
    // Center the full bounding box of the route + highlights so the entire animation is visible in the center
    centerLng = (minLng + maxLng) / 2;
    centerLat = (minLat + maxLat) / 2;
  } else if (legs.length > 0) {
    centerLng = legs[0].origin.lng;
    centerLat = legs[0].origin.lat;
  }

  autoZoom = Math.max(1.5, Math.min(16.0, spanZoom + zoomOffset));
  const followStartZoom = Math.max(2.2, Math.min(13.0, spanZoom + 0.35 + zoomOffset));

  const initialCamera = {
    lng: !cameraFollowsPath ? centerLng : (aiOverrides?.initialCamera && isValidGeoCoord(aiOverrides.initialCamera.lng, aiOverrides.initialCamera.lat) ? aiOverrides.initialCamera.lng : centerLng),
    lat: !cameraFollowsPath ? centerLat : (aiOverrides?.initialCamera && isValidGeoCoord(aiOverrides.initialCamera.lng, aiOverrides.initialCamera.lat) ? aiOverrides.initialCamera.lat : centerLat),
    zoom: cameraFollowsPath && legs.length > 0 ? followStartZoom : autoZoom,
    pitch: is3D ? 50 : 0,
    bearing: 0,
  };

  const targetLng = (!cameraFollowsPath || legs.length === 0) ? centerLng : legs[legs.length - 1].destination.lng;
  const targetLat = (!cameraFollowsPath || legs.length === 0) ? centerLat : legs[legs.length - 1].destination.lat;

  const targetCamera = {
    lng: !cameraFollowsPath ? centerLng : (aiOverrides?.targetCamera && isValidGeoCoord(aiOverrides.targetCamera.lng, aiOverrides.targetCamera.lat) ? aiOverrides.targetCamera.lng : targetLng),
    lat: !cameraFollowsPath ? centerLat : (aiOverrides?.targetCamera && isValidGeoCoord(aiOverrides.targetCamera.lng, aiOverrides.targetCamera.lat) ? aiOverrides.targetCamera.lat : targetLat),
    zoom: autoZoom + (legs.length > 0 ? (cameraFollowsPath ? 0.6 : 0) : 0.35) + (arrivalEffect?.zoomIn ? 1.5 : 0),
    pitch: is3D ? 50 : 0,
    bearing: 0,
  };

  const sceneTitle = highlightRegions.length > 0
    ? (legs.length > 0
        ? `Map: ${highlightRegions.map(r => r.name).join(', ')} (${legs.map(l => l.origin.name).join(' → ')} → ${legs[legs.length - 1].destination.name})`
        : `Map Highlight: ${highlightRegions.map(r => r.name).join(', ')}`)
    : `Travel Map: ${legs.map(l => l.origin.name).join(' → ')} → ${legs[legs.length - 1]?.destination.name || 'End'}`;

  const customVehicleTemplates: Record<string, string> = {
    ...(prevConfig?.customVehicleTemplates || {}),
    ...(aiOverrides?.customVehicleTemplates || {}),
  };

  const config: MapSceneConfig = {
    ...aiOverrides,
    title: sceneTitle,
    subtitle: highlightRegions.length > 0 ? `${highlightRegions.map(r => r.name).join(' & ')} Highlight` : `${legs.length} Leg Journey`,
    theme,
    is3D,
    duration,
    cameraFollowsPath,
    showRouteLine,
    showStopLabels,
    zoomOffset,
    legs,
    allStops,
    highlightRegions,
    highlightCountries: highlightRegions.map(r => r.feature),
    highlightColor: highlightRegions[0]?.color || '#00F0FF',
    labelStyle,
    labelAnimation,
    customVehicleTemplates,
    arrivalEffect,
    initialCamera,
    targetCamera,
  };

  const mapUniqueId = 'animera_map_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36).slice(-4);
  const stageId = 'stage_' + mapUniqueId;
  const canvasId = 'canvas_' + mapUniqueId;
  const overlayId = 'overlay_' + mapUniqueId;

  const dynamicMarker = synthesizeMarkerStyle(promptText, config.theme, config.labelStyle);

  const vehicleTemplates: Record<string, string> = { ...customVehicleTemplates };
  if (config.legs.length > 0) {
    config.legs.forEach(leg => {
      vehicleTemplates[leg.vehicle] = generateDynamicTopDownSvg(leg.vehicle, customVehicleTemplates);
    });
    if (!vehicleTemplates[config.legs[0]?.vehicle || 'bike']) {
      vehicleTemplates[config.legs[0]?.vehicle || 'bike'] = generateDynamicTopDownSvg(
        config.legs[0]?.vehicle || 'bike',
        customVehicleTemplates
      );
    }
  }

  // Pre-generate Flag Data URLs for any flag-filled regions
  const flagDataUrls: Record<string, string> = {};
  highlightRegions.forEach(r => {
    if (r.fillType === 'flag' || r.flagName) {
      const key = r.flagName || r.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      flagDataUrls[key] = getCountryFlagDataUrl(key);
    }
  });

  const encodedConfig = encodeURIComponent(JSON.stringify(config));
  const serializedLegs = JSON.stringify(config.legs);
  const serializedStops = JSON.stringify(config.allStops);
  const serializedRegions = JSON.stringify(config.highlightRegions || []);
  const serializedFlagDataUrls = JSON.stringify(flagDataUrls);
  const serializedArrivalEffect = JSON.stringify(config.arrivalEffect || null);
  const stopMarkerHtmlList = JSON.stringify(
    config.allStops.map((stop, idx) => dynamicMarker.bubbleHtml(stop.name, idx))
  );

  const hasVehicle = config.legs.length > 0;

  const html = `
<div class="animera-map-stage" id="${stageId}" data-map-id="${mapUniqueId}" data-map-config="${encodedConfig}">
  <!-- Layer 1: MapLibre WebGL Viewport -->
  <div id="${mapUniqueId}" class="maplibre-viewport"></div>

  <!-- Layer 2: High-DPI 2D HTML5 Canvas Overlay for Pixel-Locked Progressive Route Trails & SVG Flag Fills -->
  <canvas id="${canvasId}" class="animera-route-canvas"></canvas>

  <!-- Layer 3: DOM Overlay for Pulsing Markers, Region Badges and Rotating Top-Down Vehicle -->
  <div id="${overlayId}" class="animera-map-overlay">
    ${hasVehicle ? `
    <!-- Moving Top-Down Vehicle Marker -->
    <div id="veh_${mapUniqueId}" class="animera-topdown-vehicle">
      ${generateDynamicTopDownSvg(config.legs[0]?.vehicle || 'bike', customVehicleTemplates)}
    </div>
    ` : ''}

    ${highlightRegions.length > 0 ? `
    <!-- Region Title Card Badge -->
    <div class="animera-highlight-badge-container">
      ${highlightRegions.map(r => `
        <div class="animera-region-pill" style="border-color: ${r.color || '#00F0FF'}; box-shadow: 0 0 15px ${r.color || '#00F0FF'}40;">
          <span class="region-dot" style="background: ${r.color || '#00F0FF'};"></span>
          <span class="region-name">${r.name}</span>
          ${r.fillType === 'flag' ? '<span class="region-tag">Flag Fill</span>' : ''}
        </div>
      `).join('')}
    </div>
    ` : ''}
  </div>
</div>

<script>
(() => {
  const mapId = "${mapUniqueId}";
  const stageId = "${stageId}";
  const canvasId = "${canvasId}";
  const overlayId = "${overlayId}";
  const vehElId = "veh_" + mapId;

  const totalDuration = ${config.duration || 8.0};
  const legs = ${serializedLegs};
  const stops = ${serializedStops};
  const regions = ${serializedRegions};
  const flagDataUrls = ${serializedFlagDataUrls};
  const arrivalEffect = ${serializedArrivalEffect};
  const stopMarkerHtmlList = ${stopMarkerHtmlList};
  const numLegs = legs.length;
  const cameraFollowsPath = ${config.cameraFollowsPath};
  const showRouteLine = ${config.showRouteLine !== false};
  const showStopLabels = ${config.showStopLabels !== false};
  const baseFollowZoom = ${config.initialCamera.zoom};
  const overviewZoom = ${autoZoom};
  const is3D = ${config.is3D};
  const hasLegs = numLegs > 0;
  const markerClassName = "${dynamicMarker.className}";
  const isComicStyle = markerClassName.includes('comic');

  const vehicleTemplates = ${JSON.stringify(vehicleTemplates)};

  let mapInstance = null;
  let canvas = null;
  let ctx = null;
  let vehEl = null;
  let overlayEl = null;
  let activeFrameSeeker = null;
  let cachedSeekTime = 0;
  let currentLegVehicle = legs[0]?.vehicle || 'bike';

  // Loaded flag and inner logo Image objects
  const flagImages = {};
  Object.keys(flagDataUrls).forEach(key => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      flagImages[key] = img;
      if (typeof drawCanvasOnly === 'function') drawCanvasOnly();
    };
    img.src = flagDataUrls[key];
  });

  const innerLogoImages = {};
  if (Array.isArray(regions)) {
    regions.forEach(r => {
      if (Array.isArray(r.innerLogos)) {
        r.innerLogos.forEach(logo => {
          if (logo && logo.id && logo.dataUri && !innerLogoImages[logo.id]) {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              innerLogoImages[logo.id] = img;
              if (typeof drawCanvasOnly === 'function') drawCanvasOnly();
            };
            img.src = logo.dataUri;
          }
        });
      }
    });
  }

  window._animeraDuration = totalDuration;
  window._animeraMapControllers = window._animeraMapControllers || {};

  const sceneController = {
    mapId: mapId,
    duration: totalDuration,
    getDuration: () => totalDuration,
    seek: (t) => {
      cachedSeekTime = t;
      if (typeof activeFrameSeeker === 'function') activeFrameSeeker(t);
    },
    resize: () => {
      if (mapInstance && typeof mapInstance.resize === 'function') mapInstance.resize();
      resizeCanvas();
      if (typeof drawCanvasOnly === 'function') drawCanvasOnly();
    },
    play: () => {},
    pause: () => {},
    captureFrame: () => {
      try {
        const containerEl = document.getElementById(mapId);
        if (!containerEl) return null;
        const rect = containerEl.getBoundingClientRect();
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = w;
        exportCanvas.height = h;
        const ectx = exportCanvas.getContext('2d');
        if (!ectx) return null;

        // Layer 1: MapLibre WebGL canvas
        if (mapInstance) {
          const mapCanvas = mapInstance.getCanvas();
          if (mapCanvas) {
            ectx.drawImage(mapCanvas, 0, 0, w, h);
          }
        }

        // Layer 2: Route overlay canvas (drawn lines, dashed trails, etc.)
        if (canvas) {
          ectx.drawImage(canvas, 0, 0, w, h);
        }

        // Layer 3: DOM overlay elements (stop markers, vehicle)
        // We use html2canvas-like manual rendering for positioned DOM elements
        const overlayContainer = document.getElementById(overlayId);
        if (overlayContainer) {
          // Capture the overlay div as SVG foreignObject for accurate rendering
          const svgData = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' +
            '<foreignObject width="100%" height="100%">' +
            '<div xmlns="http://www.w3.org/1999/xhtml" style="width:' + w + 'px;height:' + h + 'px;position:relative;">' +
            overlayContainer.innerHTML +
            '</div></foreignObject></svg>';
          // We can't do synchronous SVG render, so we do it via a data URL approach
          // Instead, iterate child elements and draw them at their positions
          const children = overlayContainer.children;
          for (let i = 0; i < children.length; i++) {
            const child = children[i];
            const childRect = child.getBoundingClientRect();
            const offsetX = childRect.left - rect.left;
            const offsetY = childRect.top - rect.top;
            const childW = childRect.width;
            const childH = childRect.height;

            // For each DOM element, we try to render it on canvas
            // SVG elements and images can be drawn, text we'll approximate
            const svgs = child.querySelectorAll('svg');
            if (svgs.length > 0) {
              svgs.forEach(svg => {
                const svgRect = svg.getBoundingClientRect();
                const svgX = svgRect.left - rect.left;
                const svgY = svgRect.top - rect.top;
                const serializer = new XMLSerializer();
                const svgStr = serializer.serializeToString(svg);
                const img = new Image();
                img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
                // Since this is sync, we can only draw if already loaded (cached)
                if (img.complete && img.naturalWidth > 0) {
                  ectx.drawImage(img, svgX, svgY, svgRect.width, svgRect.height);
                }
              });
            }

            // Draw text labels
            const labels = child.querySelectorAll('.stop-label');
            labels.forEach(label => {
              const labelRect = label.getBoundingClientRect();
              const labelX = labelRect.left - rect.left;
              const labelY = labelRect.top - rect.top;
              const style = window.getComputedStyle(label);
              ectx.font = style.fontSize + ' ' + style.fontFamily;
              ectx.fillStyle = style.color || '#fff';
              ectx.textAlign = 'center';
              ectx.fillText(label.textContent || '', labelX + labelRect.width / 2, labelY + labelRect.height * 0.8);
            });

            // Draw stop dots
            const dots = child.querySelectorAll('.stop-dot');
            dots.forEach(dot => {
              const dotRect = dot.getBoundingClientRect();
              const dotX = dotRect.left - rect.left + dotRect.width / 2;
              const dotY = dotRect.top - rect.top + dotRect.height / 2;
              const style = window.getComputedStyle(dot);
              ectx.beginPath();
              ectx.arc(dotX, dotY, Math.max(dotRect.width, dotRect.height) / 2, 0, Math.PI * 2);
              ectx.fillStyle = style.backgroundColor || '#00F0FF';
              ectx.fill();
            });
          }
        }

        return exportCanvas.toDataURL('image/png');
      } catch (e) {
        console.error('[Animera captureFrame] Error:', e);
        return null;
      }
    },
    waitForTiles: () => {
      return new Promise((resolve) => {
        if (!mapInstance) { resolve(); return; }
        const check = () => {
          if (mapInstance.loaded() && mapInstance.areTilesLoaded()) {
            resolve();
          } else {
            mapInstance.once('idle', () => resolve());
            mapInstance.triggerRepaint();
            setTimeout(() => resolve(), 2000);
          }
        };
        check();
      });
    },
  };

  window._animeraMapControllers[mapId] = sceneController;
  window._animeraTimelineController = sceneController;

  const checkAndRun = () => {
    if (typeof maplibregl === 'undefined') {
      setTimeout(checkAndRun, 60);
      return;
    }

    const containerEl = document.getElementById(mapId);
    canvas = document.getElementById(canvasId);
    overlayEl = document.getElementById(overlayId);
    vehEl = document.getElementById(vehElId);

    if (!containerEl || !canvas || !overlayEl) {
      setTimeout(checkAndRun, 60);
      return;
    }

    ctx = canvas.getContext('2d');

    const resizeCanvas = () => {
      if (!canvas || !containerEl) return;
      const rect = containerEl.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const resizeObserver = new ResizeObserver(() => {
      if (mapInstance && typeof mapInstance.resize === 'function') {
        mapInstance.resize();
      }
      resizeCanvas();
      if (typeof drawCanvasOnly === 'function') drawCanvasOnly();
    });
    resizeObserver.observe(containerEl);

    const themeChoice = ${JSON.stringify(config.theme)};
    const cartoDark = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
    const cartoLight = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
    const cartoVoyager = 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';

    const satelliteStyle = {
      version: 8,
      sources: {
        'esri-satellite': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
          ],
          tileSize: 256,
          attribution: 'Esri, Maxar, Earthstar Geographics'
        }
      },
      layers: [
        {
          id: 'esri-satellite-layer',
          type: 'raster',
          source: 'esri-satellite',
          minzoom: 0,
          maxzoom: 19
        }
      ]
    };

    let mapStyle = cartoDark;
    if (themeChoice === 'satellite') mapStyle = satelliteStyle;
    else if (themeChoice === 'light') mapStyle = cartoLight;
    else if (themeChoice === 'voyager') mapStyle = cartoVoyager;

    const startPos = [${config.initialCamera.lng}, ${config.initialCamera.lat}];

    const map = new maplibregl.Map({
      container: mapId,
      style: mapStyle,
      center: startPos,
      zoom: ${config.initialCamera.zoom},
      pitch: ${config.initialCamera.pitch},
      bearing: ${config.initialCamera.bearing},
      interactive: false,
      attributionControl: false,
      preserveDrawingBuffer: true
    });

    mapInstance = map;
    window._animeraMap = map;

    const markerDomMap = new Map();
    stops.forEach((stop, idx) => {
      const stopEl = document.createElement('div');
      stopEl.className = 'animera-stop-marker ' + markerClassName;
      stopEl.id = 'stop_' + mapId + '_' + idx;
      stopEl.innerHTML = stopMarkerHtmlList[idx] || ('<span class="stop-dot"></span><span class="stop-label">' + stop.name + '</span>');
      overlayEl.appendChild(stopEl);
      markerDomMap.set(idx, stopEl);
    });

    let mapReady = false;
    let geoJsonLayersAdded = false;

    const addRegionLayersToMap = () => {
      if (geoJsonLayersAdded) return;
      if (!regions || regions.length === 0) return;
      try {
        const featureCollection = {
          type: 'FeatureCollection',
          features: regions.map((r, i) => ({
            type: 'Feature',
            properties: {
              id: 'region_' + i,
              name: r.name,
              color: r.color || '#00F0FF',
              fillColor: r.fillColor || r.color || '#00F0FF',
              fillOpacity: r.fillType === 'flag' ? 0.15 : (r.fillOpacity || 0.42)
            },
            geometry: r.feature.geometry
          }))
        };

        if (!map.getSource('animera-regions-src')) {
          map.addSource('animera-regions-src', {
            type: 'geojson',
            data: featureCollection
          });

          map.addLayer({
            id: 'animera-regions-fill',
            type: 'fill',
            source: 'animera-regions-src',
            paint: {
              'fill-color': ['get', 'fillColor'],
              'fill-opacity': ['get', 'fillOpacity']
            }
          });

          map.addLayer({
            id: 'animera-regions-glow',
            type: 'line',
            source: 'animera-regions-src',
            paint: {
              'line-color': ['get', 'color'],
              'line-width': 7,
              'line-opacity': 0.6,
              'line-blur': 4
            }
          });

          map.addLayer({
            id: 'animera-regions-stroke',
            type: 'line',
            source: 'animera-regions-src',
            paint: {
              'line-color': ['get', 'color'],
              'line-width': 2.8,
              'line-opacity': 1.0
            }
          });
          geoJsonLayersAdded = true;
        }
      } catch (err) {
        // Style might still be loading; onMapStyleLoaded will retry when style finishes
      }
    };

    const onMapStyleLoaded = () => {
      mapReady = true;
      addRegionLayersToMap();
      if (mapInstance && typeof mapInstance.resize === 'function') mapInstance.resize();
      resizeCanvas();
      activeFrameSeeker = applyTimelineFrame;
      applyTimelineFrame(cachedSeekTime || 0);
    };

    // Run initial frame setup immediately so vehicle/route AND canvas highlights render without waiting on tile servers
    mapReady = true;
    activeFrameSeeker = applyTimelineFrame;
    setTimeout(() => {
      if (mapInstance && typeof mapInstance.resize === 'function') mapInstance.resize();
      resizeCanvas();
      applyTimelineFrame(cachedSeekTime || 0);
    }, 60);

    if (map.loaded()) {
      onMapStyleLoaded();
    } else {
      map.on('load', onMapStyleLoaded);
      map.on('style.load', onMapStyleLoaded);
    }

    map.on('move', () => {
      drawCanvasOnly();
    });

    let lastCalculatedState = null;

    function drawCanvasOnly() {
      if (!ctx || !canvas || !mapReady) return;

      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      // A. Draw High-DPI Region Highlights (both Flag Fills AND Color/Border Highlights) onto Canvas
      if (regions && regions.length > 0) {
        regions.forEach((region, rIdx) => {
          const geom = region.feature?.geometry;
          if (!geom || !geom.coordinates) return;

          const flagKey = region.flagName || region.name.toLowerCase().replace(/[^a-z0-9]/g, '');
          const flagImg = flagImages[flagKey];
          const strokeColor = region.color || '#00F0FF';
          const fillColor = region.fillColor || region.color || '#00F0FF';

          // Normalize rings
          const rings = geom.type === 'Polygon'
            ? geom.coordinates
            : geom.coordinates.flat(1);

          if (region.fillType === 'flag' && flagImg) {
            ctx.save();
            ctx.beginPath();
            rings.forEach(ring => {
              if (!Array.isArray(ring) || ring.length < 3) return;
              const p0 = map.project(ring[0]);
              ctx.moveTo(p0.x, p0.y);
              for (let k = 1; k < ring.length; k++) {
                const pt = map.project(ring[k]);
                ctx.lineTo(pt.x, pt.y);
              }
              ctx.closePath();
            });
            ctx.clip();

            // Calculate screen bounds of polygon
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            rings.forEach(ring => {
              ring.forEach(c => {
                const pt = map.project(c);
                if (pt.x < minX) minX = pt.x;
                if (pt.y < minY) minY = pt.y;
                if (pt.x > maxX) maxX = pt.x;
                if (pt.y > maxY) maxY = pt.y;
              });
            });

            const polyW = maxX - minX;
            const polyH = maxY - minY;
            const padX = polyW * 0.05;
            const padY = polyH * 0.05;

            ctx.globalAlpha = 0.95;
            ctx.drawImage(
              flagImg,
              minX - padX,
              minY - padY,
              polyW + padX * 2,
              polyH + padY * 2
            );
            ctx.restore();

            // High-DPI Animated Glowing Outline over the Flag
            ctx.save();
            rings.forEach(ring => {
              if (!Array.isArray(ring) || ring.length < 3) return;
              ctx.beginPath();
              const p0 = map.project(ring[0]);
              ctx.moveTo(p0.x, p0.y);
              for (let k = 1; k < ring.length; k++) {
                const pt = map.project(ring[k]);
                ctx.lineTo(pt.x, pt.y);
              }
              ctx.closePath();
              ctx.strokeStyle = region.color || '#bc002d';
              ctx.lineWidth = 3.5;
              ctx.shadowColor = region.color || '#bc002d';
              ctx.shadowBlur = 12;
              ctx.stroke();
            });
            ctx.restore();
          } else {
            // Color & Border Highlight on High-DPI Canvas (guarantees instant, crisp visibility)
            ctx.save();
            ctx.beginPath();
            rings.forEach(ring => {
              if (!Array.isArray(ring) || ring.length < 3) return;
              const p0 = map.project(ring[0]);
              ctx.moveTo(p0.x, p0.y);
              for (let k = 1; k < ring.length; k++) {
                const pt = map.project(ring[k]);
                ctx.lineTo(pt.x, pt.y);
              }
              ctx.closePath();
            });
            ctx.fillStyle = fillColor;
            ctx.globalAlpha = geoJsonLayersAdded ? 0.18 : (region.fillOpacity || 0.42);
            ctx.fill('evenodd');
            ctx.restore();

            ctx.save();
            rings.forEach(ring => {
              if (!Array.isArray(ring) || ring.length < 3) return;
              ctx.beginPath();
              const p0 = map.project(ring[0]);
              ctx.moveTo(p0.x, p0.y);
              for (let k = 1; k < ring.length; k++) {
                const pt = map.project(ring[k]);
                ctx.lineTo(pt.x, pt.y);
              }
              ctx.closePath();
              ctx.strokeStyle = strokeColor;
              ctx.lineWidth = 2.8;
              ctx.shadowColor = strokeColor;
              ctx.shadowBlur = 10;
              ctx.stroke();
            });
            ctx.restore();
          }

          // Render custom innerText and/or innerLogos inside the boundary of this highlighted country/state
          if (region.innerText || (Array.isArray(region.innerLogos) && region.innerLogos.length > 0)) {
            // Find the largest polygon ring (mainland landmass) so text/logos are centered inside the primary territory
            let bestRing = rings[0];
            let bestAreaScore = -1;
            rings.forEach(ring => {
              if (!Array.isArray(ring) || ring.length < 3) return;
              let rMinX = Infinity, rMinY = Infinity, rMaxX = -Infinity, rMaxY = -Infinity;
              for (let k = 0; k < ring.length; k++) {
                const pt = map.project(ring[k]);
                if (pt.x < rMinX) rMinX = pt.x;
                if (pt.y < rMinY) rMinY = pt.y;
                if (pt.x > rMaxX) rMaxX = pt.x;
                if (pt.y > rMaxY) rMaxY = pt.y;
              }
              const score = (rMaxX - rMinX) * (rMaxY - rMinY);
              if (score > bestAreaScore) {
                bestAreaScore = score;
                bestRing = ring;
              }
            });

            if (bestRing && bestRing.length >= 3) {
              let bMinX = Infinity, bMinY = Infinity, bMaxX = -Infinity, bMaxY = -Infinity;
              let sumX = 0, sumY = 0;
              bestRing.forEach(c => {
                const pt = map.project(c);
                if (pt.x < bMinX) bMinX = pt.x;
                if (pt.y < bMinY) bMinY = pt.y;
                if (pt.x > bMaxX) bMaxX = pt.x;
                if (pt.y > bMaxY) bMaxY = pt.y;
                sumX += pt.x;
                sumY += pt.y;
              });
              const boxW = Math.max(40, bMaxX - bMinX);
              const boxH = Math.max(40, bMaxY - bMinY);
              const cx = (bMinX + bMaxX) * 0.5 * 0.6 + (sumX / bestRing.length) * 0.4;
              const cy = (bMinY + bMaxY) * 0.5 * 0.6 + (sumY / bestRing.length) * 0.4;

              ctx.save();
              // Clip to the region polygon rings so text/logos stay cleanly inside the country/state boundary
              ctx.beginPath();
              rings.forEach(ring => {
                if (!Array.isArray(ring) || ring.length < 3) return;
                const p0 = map.project(ring[0]);
                ctx.moveTo(p0.x, p0.y);
                for (let k = 1; k < ring.length; k++) {
                  const pt = map.project(ring[k]);
                  ctx.lineTo(pt.x, pt.y);
                }
                ctx.closePath();
              });
              ctx.clip('evenodd');

              const hasLogos = Array.isArray(region.innerLogos) && region.innerLogos.length > 0;
              const hasText = Boolean(region.innerText);

              if (hasLogos) {
                const logos = region.innerLogos;
                const count = logos.length;
                const cols = count <= 3 ? count : Math.ceil(Math.sqrt(count));
                const rows = Math.ceil(count / cols);
                const maxIconSize = Math.min(
                  boxW / (cols * 1.45),
                  (hasText ? boxH * 0.52 : boxH * 0.68) / (rows * 1.35),
                  68
                );
                const iconSize = Math.max(18, maxIconSize);
                const gapX = iconSize * 0.42;
                const gapY = iconSize * 0.45;
                const totalGridW = cols * iconSize + (cols - 1) * gapX;
                const totalGridH = rows * iconSize + (rows - 1) * gapY;
                const startX = cx - totalGridW / 2;
                const startY = (hasText ? cy - boxH * 0.14 : cy) - totalGridH / 2;

                logos.forEach((logo, lIdx) => {
                  const col = lIdx % cols;
                  const row = Math.floor(lIdx / cols);
                  const lx = startX + col * (iconSize + gapX);
                  const ly = startY + row * (iconSize + gapY);

                  // Circular glass badge behind each logo
                  ctx.save();
                  ctx.beginPath();
                  ctx.arc(lx + iconSize / 2, ly + iconSize / 2, iconSize * 0.62, 0, Math.PI * 2);
                  ctx.fillStyle = 'rgba(11, 15, 25, 0.85)';
                  ctx.shadowColor = logo.color || strokeColor;
                  ctx.shadowBlur = 12;
                  ctx.fill();
                  ctx.lineWidth = 1.8;
                  ctx.strokeStyle = logo.color || strokeColor;
                  ctx.stroke();
                  ctx.restore();

                  const img = innerLogoImages[logo.id];
                  if (img) {
                    ctx.drawImage(img, lx + iconSize * 0.12, ly + iconSize * 0.12, iconSize * 0.76, iconSize * 0.76);
                  } else {
                    ctx.save();
                    ctx.fillStyle = '#ffffff';
                    ctx.font = 'bold ' + Math.max(10, Math.round(iconSize * 0.34)) + 'px "Space Grotesk", sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText((logo.name || '').slice(0, 4).toUpperCase(), lx + iconSize / 2, ly + iconSize / 2);
                    ctx.restore();
                  }
                });
              }

              if (hasText) {
                const textStr = String(region.innerText);
                const fontSize = Math.max(
                  13,
                  Math.min(44, Math.floor((boxW * 0.78) / Math.max(4, textStr.length * 0.62)), Math.floor(boxH * 0.28))
                );
                const textY = hasLogos ? cy + boxH * 0.22 : cy;
                ctx.save();
                ctx.font = '800 ' + fontSize + 'px "Space Grotesk", system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
                ctx.shadowBlur = 10;
                ctx.lineWidth = Math.max(3, fontSize * 0.16);
                ctx.strokeStyle = 'rgba(9, 13, 22, 0.92)';
                ctx.strokeText(textStr, cx, textY);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(textStr, cx, textY);
                ctx.restore();
              }

              ctx.restore();
            }
          }
        });
      }

      // B. Draw Travel Route Trails (if legs exist)
      if (hasLegs && lastCalculatedState) {
        const {
          legIdx,
          curVehLng,
          curVehLat,
          bearingDeg,
          easeCam,
          activeLeg,
          legWps,
          lowerIdx,
        } = lastCalculatedState;

        // 1. Draw completed preceding legs in full (if showRouteLine is enabled)
        if (showRouteLine) {
          for (let l = 0; l < legIdx; l++) {
            const completedLeg = legs[l];
            const wps = completedLeg.waypoints;
            if (!wps || wps.length < 2) continue;

            const color = completedLeg.routeColor || '#00f0ff';

            ctx.beginPath();
            const p0 = map.project(wps[0]);
            ctx.moveTo(p0.x, p0.y);
            for (let j = 1; j < wps.length; j++) {
              const pt = map.project(wps[j]);
              ctx.lineTo(pt.x, pt.y);
            }

            ctx.strokeStyle = color;
            ctx.lineWidth = isComicStyle ? 5.5 : 4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowColor = color;
            ctx.shadowBlur = isComicStyle ? 8 : 12;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            for (let j = 1; j < wps.length; j++) {
              const pt = map.project(wps[j]);
              ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.shadowBlur = 0;
            ctx.stroke();
          }

          // 2. Draw active leg progressively up to current vehicle coordinate
          if (activeLeg && legWps && legWps.length > 0) {
            const color = activeLeg.routeColor || '#00f0ff';
            const p0 = map.project(legWps[0]);

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            for (let j = 1; j <= lowerIdx; j++) {
              const pt = map.project(legWps[j]);
              ctx.lineTo(pt.x, pt.y);
            }

            const tipPt = map.project([curVehLng, curVehLat]);
            ctx.lineTo(tipPt.x, tipPt.y);

            ctx.strokeStyle = color;
            ctx.lineWidth = isComicStyle ? 5.5 : 4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowColor = color;
            ctx.shadowBlur = isComicStyle ? 8 : 12;
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            for (let j = 1; j <= lowerIdx; j++) {
              const pt = map.project(legWps[j]);
              ctx.lineTo(pt.x, pt.y);
            }
            ctx.lineTo(tipPt.x, tipPt.y);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.shadowBlur = 0;
            ctx.stroke();
          }
        }

        // 3. Update Stop Markers DOM positions & visibility
        stops.forEach((stop, idx) => {
          const stopEl = markerDomMap.get(idx);
          if (!stopEl) return;

          if (!showStopLabels) {
            stopEl.style.display = 'none';
            stopEl.style.opacity = '0';
            return;
          }

          const screenPt = map.project([stop.lng, stop.lat]);
          const isReached = easeCam >= (stop.legThreshold || 0);

          if (isReached) {
            stopEl.style.display = 'flex';
            stopEl.style.transform = 'translate(' + Math.round(screenPt.x) + 'px, ' + Math.round(screenPt.y) + 'px) scale(1)';
            stopEl.style.opacity = '1';
          } else {
            stopEl.style.display = 'flex';
            stopEl.style.transform = 'translate(' + Math.round(screenPt.x) + 'px, ' + Math.round(screenPt.y) + 'px) scale(0.2)';
            stopEl.style.opacity = '0';
          }
        });

        // 4. Update Vehicle DOM Marker position, size & heading
        if (vehEl) {
          const vehScreenPt = map.project([curVehLng, curVehLat]);
          const isMultiUnit = /\\b(multiple|many|several|squadron|squad|fleet|convoy|troops|soldiers|soilders|jets|planes|helicopters|drones|people)\\b/i.test(currentLegVehicle || '');
          const vehSize = isMultiUnit ? 86 : 48;
          const halfSize = vehSize / 2;
          vehEl.style.width = vehSize + 'px';
          vehEl.style.height = vehSize + 'px';
          vehEl.style.display = 'block';
          vehEl.style.transform =
            'translate(' + (vehScreenPt.x - halfSize) + 'px, ' + (vehScreenPt.y - halfSize) + 'px) rotate(' + Math.round(bearingDeg) + 'deg)';
        }

        // 5. Render Arrival Impact Effect (Bomb Explosion / Firework / Target Lock / Pulse) when vehicle reaches destination
        const arrivalProg = lastCalculatedState.arrivalProg || 0;
        if (arrivalEffect && arrivalProg > 0.01) {
          const effLng = typeof arrivalEffect.lng === 'number' ? arrivalEffect.lng : curVehLng;
          const effLat = typeof arrivalEffect.lat === 'number' ? arrivalEffect.lat : curVehLat;
          const effPt = map.project([effLng, effLat]);
          const ex = effPt.x;
          const ey = effPt.y;

          if (arrivalEffect.type === 'explosion') {
            ctx.save();
            // Screen flash at initial detonation
            if (arrivalProg < 0.25) {
              const flashAlpha = (1 - arrivalProg / 0.25) * 0.48;
              ctx.fillStyle = 'rgba(255, 160, 40, ' + flashAlpha.toFixed(3) + ')';
              ctx.fillRect(0, 0, rect.width, rect.height);
            }

            // Outer supersonic shockwave ring
            const shockRadius = 18 + arrivalProg * 195;
            const shockAlpha = Math.max(0, 1 - arrivalProg * 0.92);
            ctx.beginPath();
            ctx.arc(ex, ey, shockRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 220, 130, ' + shockAlpha.toFixed(3) + ')';
            ctx.lineWidth = Math.max(2, 8 * (1 - arrivalProg));
            ctx.shadowColor = '#ff5500';
            ctx.shadowBlur = 24;
            ctx.stroke();

            // Secondary blast pressure wave
            if (arrivalProg > 0.12) {
              const p2 = Math.min(1, (arrivalProg - 0.12) / 0.88);
              ctx.beginPath();
              ctx.arc(ex, ey, 12 + p2 * 135, 0, Math.PI * 2);
              ctx.strokeStyle = 'rgba(255, 69, 0, ' + Math.max(0, (1 - p2) * 0.85).toFixed(3) + ')';
              ctx.lineWidth = Math.max(1.5, 5 * (1 - p2));
              ctx.stroke();
            }

            // Multi-layered thermal fireball core
            const coreScale = arrivalProg < 0.35
              ? (arrivalProg / 0.35)
              : Math.max(0.25, 1 - (arrivalProg - 0.35) * 0.85);
            const fireballRadius = Math.max(10, 74 * coreScale);
            const grad = ctx.createRadialGradient(ex, ey, 2, ex, ey, fireballRadius);
            grad.addColorStop(0, 'rgba(255, 255, 240, ' + Math.min(1, coreScale * 1.15).toFixed(3) + ')');
            grad.addColorStop(0.32, 'rgba(255, 200, 30, ' + Math.min(1, coreScale * 1.05).toFixed(3) + ')');
            grad.addColorStop(0.68, 'rgba(255, 60, 0, ' + (coreScale * 0.9).toFixed(3) + ')');
            grad.addColorStop(1, 'rgba(120, 10, 0, 0)');
            ctx.beginPath();
            ctx.arc(ex, ey, fireballRadius, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();

            // Radial debris sparks & smoke plumes
            const numSparks = 16;
            for (let s = 0; s < numSparks; s++) {
              const angle = (s / numSparks) * Math.PI * 2 + (s % 2) * 0.18;
              const speedFactor = 0.65 + (s % 4) * 0.22;
              const dist = (14 + arrivalProg * 145) * speedFactor;
              const sx = ex + Math.cos(angle) * dist;
              const sy = ey + Math.sin(angle) * dist;
              const sparkR = Math.max(2, (1 - arrivalProg * 0.75) * (s % 2 === 0 ? 7 : 4.5));

              ctx.beginPath();
              ctx.arc(sx, sy, sparkR, 0, Math.PI * 2);
              ctx.fillStyle = s % 3 === 0
                ? 'rgba(30, 30, 35, ' + Math.max(0, 0.75 - arrivalProg * 0.6).toFixed(3) + ')'
                : 'rgba(255, ' + (120 + (s % 3) * 45) + ', 20, ' + Math.max(0, 1 - arrivalProg * 0.85).toFixed(3) + ')';
              ctx.fill();
            }

            // Comic / HUD "BOOM!" impact callout text
            const textScale = arrivalProg < 0.28
              ? (0.4 + (arrivalProg / 0.28) * 0.85)
              : (1.25 - Math.min(0.25, (arrivalProg - 0.28) * 0.35));
            const textAlpha = arrivalProg < 0.82 ? 1 : Math.max(0, 1 - (arrivalProg - 0.82) / 0.18);
            ctx.save();
            ctx.translate(ex, ey - 36 - arrivalProg * 22);
            ctx.scale(textScale, textScale);
            ctx.font = '900 32px "Space Grotesk", Impact, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = 'rgba(255, 50, 0, 0.95)';
            ctx.shadowBlur = 16;
            ctx.lineWidth = 6;
            ctx.strokeStyle = 'rgba(15, 10, 5, ' + textAlpha.toFixed(3) + ')';
            const labelText = arrivalEffect.label || 'BOOM!';
            ctx.strokeText(labelText, 0, 0);
            ctx.fillStyle = 'rgba(255, 230, 60, ' + textAlpha.toFixed(3) + ')';
            ctx.fillText(labelText, 0, 0);
            ctx.restore();

            ctx.restore();
          } else if (arrivalEffect.type === 'firework') {
            ctx.save();
            const numRays = 20;
            for (let r = 0; r < numRays; r++) {
              const angle = (r / numRays) * Math.PI * 2;
              const dist = 10 + arrivalProg * 120 * (0.7 + (r % 3) * 0.2);
              const rx = ex + Math.cos(angle) * dist;
              const ry = ey + Math.sin(angle) * dist;
              ctx.beginPath();
              ctx.arc(rx, ry, Math.max(2, 5 * (1 - arrivalProg * 0.7)), 0, Math.PI * 2);
              const colors = ['#fbbf24', '#38bdf8', '#f43f5e', '#22c55e', '#a855f7'];
              ctx.fillStyle = colors[r % colors.length];
              ctx.shadowColor = colors[r % colors.length];
              ctx.shadowBlur = 10;
              ctx.fill();
            }
            ctx.restore();
          } else {
            // Target Lock / Pulse ring
            ctx.save();
            const r1 = 16 + arrivalProg * 90;
            ctx.beginPath();
            ctx.arc(ex, ey, r1, 0, Math.PI * 2);
            ctx.strokeStyle = arrivalEffect.color || '#ef4444';
            ctx.lineWidth = 3;
            ctx.shadowColor = arrivalEffect.color || '#ef4444';
            ctx.shadowBlur = 14;
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (vehEl) {
        vehEl.style.display = 'none';
      }
    }

    function applyTimelineFrame(timeSec) {
      if (!mapReady || !map) return;

      const normTime = Math.max(0, Math.min(1, timeSec / totalDuration));

      if (hasLegs) {
        const hasArrivalPhase = Boolean(arrivalEffect);
        const travelSplit = hasArrivalPhase ? 0.72 : 1.0;
        const travelNorm = Math.max(0, Math.min(1, normTime / travelSplit));
        const arrivalProg = hasArrivalPhase && normTime > travelSplit
          ? Math.max(0, Math.min(1, (normTime - travelSplit) / (1 - travelSplit)))
          : 0;

        const easeCam = travelNorm < 0.5 ? 2 * travelNorm * travelNorm : -1 + (4 - 2 * travelNorm) * travelNorm;
        const scaledProg = easeCam * numLegs;
        const legIdx = Math.min(numLegs - 1, Math.floor(scaledProg));
        const legLocalProg = travelNorm >= 0.999 ? 1 : Math.max(0, Math.min(1, scaledProg - legIdx));

        const activeLeg = legs[legIdx];
        const legWps = activeLeg.waypoints;

        if (activeLeg.vehicle && activeLeg.vehicle !== currentLegVehicle) {
          currentLegVehicle = activeLeg.vehicle;
          const template = vehicleTemplates[currentLegVehicle] || Object.values(vehicleTemplates)[0] || '';
          if (vehEl && template) {
            vehEl.innerHTML = template;
          }
        }

        const floatIdx = legLocalProg * (legWps.length - 1);
        const lowerIdx = Math.floor(floatIdx);
        const upperIdx = Math.min(legWps.length - 1, lowerIdx + 1);
        const subT = floatIdx - lowerIdx;

        const pA = legWps[lowerIdx];
        const pB = legWps[upperIdx];

        const curVehLng = pA[0] + (pB[0] - pA[0]) * subT;
        const curVehLat = pA[1] + (pB[1] - pA[1]) * subT;

        const prevIdx = Math.max(0, lowerIdx - 1);
        const nextIdx = Math.min(legWps.length - 1, lowerIdx + 2);
        const headingFrom = lowerIdx >= legWps.length - 2 ? legWps[prevIdx] : [curVehLng, curVehLat];
        const headingTarget = legWps[nextIdx] || pB;
        const dLng = headingTarget[0] - headingFrom[0];
        const dLat = headingTarget[1] - headingFrom[1];
        const angleRad = Math.atan2(dLng, dLat);
        const bearingDeg = (angleRad * 180) / Math.PI;

        lastCalculatedState = {
          legIdx,
          curVehLng,
          curVehLat,
          bearingDeg,
          easeCam,
          activeLeg,
          legWps,
          lowerIdx,
          arrivalProg,
        };

        if (cameraFollowsPath) {
          let camZoom = baseFollowZoom + easeCam * 0.45;
          let camLng = curVehLng;
          let camLat = curVehLat;
          if (arrivalProg > 0 && arrivalEffect) {
            const easeArr = arrivalProg < 0.5
              ? 2 * arrivalProg * arrivalProg
              : -1 + (4 - 2 * arrivalProg) * arrivalProg;
            if (arrivalEffect.zoomIn) {
              camZoom += easeArr * 1.45;
            }
            if (arrivalEffect.type === 'explosion' && arrivalProg < 0.45) {
              const shake = Math.sin(arrivalProg * 55) * 0.14 * (1 - arrivalProg / 0.45);
              camLng += shake;
              camLat += Math.cos(arrivalProg * 48) * 0.11 * (1 - arrivalProg / 0.45);
            }
          }
          map.jumpTo({
            center: [camLng, camLat],
            zoom: camZoom,
            pitch: is3D ? 50 : 0,
            bearing: is3D ? (bearingDeg * 0.4) : 0,
          });
        } else if (arrivalProg > 0 && arrivalEffect && arrivalEffect.zoomIn) {
          const easeArr = arrivalProg < 0.5
            ? 2 * arrivalProg * arrivalProg
            : -1 + (4 - 2 * arrivalProg) * arrivalProg;
          const startLng = ${config.initialCamera.lng};
          const startLat = ${config.initialCamera.lat};
          const destLng = typeof arrivalEffect.lng === 'number' ? arrivalEffect.lng : curVehLng;
          const destLat = typeof arrivalEffect.lat === 'number' ? arrivalEffect.lat : curVehLat;
          let camLng = startLng + (destLng - startLng) * easeArr;
          let camLat = startLat + (destLat - startLat) * easeArr;
          if (arrivalEffect.type === 'explosion' && arrivalProg < 0.45) {
            camLng += Math.sin(arrivalProg * 55) * 0.14 * (1 - arrivalProg / 0.45);
            camLat += Math.cos(arrivalProg * 48) * 0.11 * (1 - arrivalProg / 0.45);
          }
          map.jumpTo({
            center: [camLng, camLat],
            zoom: overviewZoom + easeArr * 1.65,
            pitch: is3D ? 50 : 0,
            bearing: 0,
          });
        }
      } else {
        // Pure Highlight Mode: Smooth cinematic drift
        const ease = normTime < 0.5 ? 2 * normTime * normTime : -1 + (4 - 2 * normTime) * normTime;
        const startLng = ${config.initialCamera.lng};
        const startLat = ${config.initialCamera.lat};
        const endLng = ${config.targetCamera.lng};
        const endLat = ${config.targetCamera.lat};
        const curLng = startLng + (endLng - startLng) * ease;
        const curLat = startLat + (endLat - startLat) * ease;
        const startZoom = ${config.initialCamera.zoom};
        const endZoom = ${config.targetCamera.zoom};
        const curZoom = startZoom + (endZoom - startZoom) * ease;

        map.jumpTo({
          center: [curLng, curLat],
          zoom: curZoom,
          pitch: ${config.initialCamera.pitch},
          bearing: 0
        });
      }

      drawCanvasOnly();
    }
  };

  checkAndRun();
})();
</script>
`;

  const css = `
.animera-map-stage {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #080a0f;
  font-family: 'Space Grotesk', system-ui, -apple-system, sans-serif;
  user-select: none;
}

.maplibre-viewport {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.animera-route-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}

.animera-map-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 3;
}

.animera-topdown-vehicle {
  position: absolute;
  top: 0;
  left: 0;
  width: 44px;
  height: 44px;
  pointer-events: none;
  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.7));
  will-change: transform;
}

.animera-highlight-badge-container {
  position: absolute;
  top: 24px;
  left: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
  z-index: 10;
}

.animera-region-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(11, 15, 25, 0.82);
  backdrop-filter: blur(12px);
  border: 1.5px solid #00F0FF;
  border-radius: 9999px;
  padding: 6px 14px;
  color: #ffffff;
  font-weight: 600;
  font-size: 13px;
  letter-spacing: 0.5px;
  animation: animeraPillFadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.region-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 8px currentColor;
}

.region-tag {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

@keyframes animeraPillFadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.topdown-token {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.topdown-svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}

/* Dynamically Synthesized Marker & Text Bubble CSS */
${dynamicMarker.css}
`;

  return {
    animationTitle: config.title,
    html,
    css,
    duration: config.duration,
    soundEffect: 'whoosh' as const,
    explanation: highlightRegions.length > 0
      ? `Rendered map highlighting ${highlightRegions.map(r => r.name).join(', ')}${legs.length > 0 ? ` with ${legs.length} travel legs` : ''}.`
      : `Rendered multi-point travel map: ${config.legs.map(l => `${l.origin.name} → ${l.destination.name} (${l.vehicle})`).join(', ')}.`,
  };
};

/**
 * AI Decision & Natural Language Dispatcher for Map Animations.
 */
export const decideMapAnimationWithAI = async (
  promptText = '',
  previousHtml = '',
  settings?: any
) => {
  const prevConfig = extractMapConfigFromHtml(previousHtml);
  const hasExplicitHighlight = hasCountryOrStateHighlightIntent(promptText);
  const rawHighlights = hasExplicitHighlight ? findHighlightsInText(promptText) : [];
  const requestedColor = extractRequestedHighlightColor(promptText);
  const isRouteOnlyColorRequest =
    /\b(route|line|path|trail)\s+(?:color|colour)\b/i.test(promptText) &&
    !/\b(highlight|highlighted|border|boundary|country|state|fill|shade)\b/i.test(promptText);
  const isFlagFillRequested = /\b(?:flag|flags|national\s+flag|flag\s+fill|filled\s+with.*?flag|with\s+flag)\b/i.test(promptText);

  const sanitizeKey = (k?: string) => {
    if (!k) return '';
    const t = k.trim();
    if (!t || t === 'MY_GEMINI_API_KEY' || t === 'YOUR_GEMINI_API_KEY' || t === 'YOUR_API_KEY' || t.startsWith('YOUR_') || t === 'undefined' || t === 'null') return '';
    return t;
  };
  const userGeminiKey = sanitizeKey(settings?.geminiKey);
  const userOpenaiKey = sanitizeKey(settings?.openaiKey);
  const userClaudeKey = sanitizeKey(settings?.claudeKey);
  const envGeminiKey = sanitizeKey(
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    (typeof process !== 'undefined' && (process.env.GEMINI_API_KEY || process.env.API_KEY)) ||
    ''
  );
  const geminiKey = userGeminiKey || envGeminiKey;
  let activeProvider = settings?.selectedProvider || 'gemini';
  if (activeProvider === 'gemini' && !geminiKey) {
    if (userOpenaiKey) activeProvider = 'openai';
    else if (userClaudeKey) activeProvider = 'claude';
  } else if (activeProvider === 'openai' && !userOpenaiKey) {
    if (geminiKey) activeProvider = 'gemini';
    else if (userClaudeKey) activeProvider = 'claude';
  } else if (activeProvider === 'claude' && !userClaudeKey) {
    if (geminiKey) activeProvider = 'gemini';
    else if (userOpenaiKey) activeProvider = 'openai';
  }

  const hasAnyAiKey = Boolean(
    (activeProvider === 'gemini' && geminiKey) ||
    (activeProvider === 'openai' && userOpenaiKey) ||
    (activeProvider === 'claude' && userClaudeKey)
  );

  // Helper: Research & synthesize top-down SVG asset for any specific or unknown vehicle/model/era
  const ensureResearchedVehicleTemplates = async (
    legsToInspect: MapTravelLeg[],
    existingTemplates: Record<string, string>
  ): Promise<{ legs: MapTravelLeg[]; templates: Record<string, string> }> => {
    const templates = { ...existingTemplates };
    const updatedLegs = [...legsToInspect];
    if (!geminiKey) return { legs: updatedLegs, templates };

    for (let i = 0; i < updatedLegs.length; i++) {
      const veh = (updatedLegs[i].vehicle || '').trim();
      if (!veh) continue;
      if (templates[veh] || templates[veh.toLowerCase()]) continue;
      if (!hasBuiltInGenericVehicleTemplate(veh)) {
        const researched = await researchAndSynthesizeTopDownVehicleWithAI(veh, promptText, geminiKey);
        if (researched && researched.svgHtml) {
          templates[veh] = researched.svgHtml;
          templates[veh.toLowerCase()] = researched.svgHtml;
          const domain = researched.travelDomain || classifyTravelDomain(veh, promptText);
          if (domain !== updatedLegs[i].travelDomain) {
            updatedLegs[i] = {
              ...updatedLegs[i],
              travelDomain: domain,
              waypoints: generateWaypointsForLeg(updatedLegs[i].origin, updatedLegs[i].destination, veh, `${promptText} by ${domain}`),
            };
          }
        }
      }
    }
    return { legs: updatedLegs, templates };
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. AI-FIRST PLANNING PASS: Whenever an API key is available, consult the AI!
  // The AI receives the FULL PREVIOUS MAP CONFIGURATION so it can accurately apply
  // vehicle changes, route extensions, speed/duration tweaks, and styling requests.
  // ─────────────────────────────────────────────────────────────────────────────
  if (hasAnyAiKey) {
    try {
      const systemInstruction = `You are the Map Studio AI Director.
Analyze the user's prompt and extract map parameters (highlight regions, travel journey legs, camera style, speed/duration).

CRITICAL DIRECTING & REFINEMENT RULES:
1. DECISIVE REFINEMENT EXECUTION: If a PREVIOUS MAP exists, the user is refining or extending it. Apply ALL requested modifications decisively (e.g. changing a specific vehicle, changing route/vehicle color, adding stops, removing legs, changing map theme or 2D/3D perspective, adjusting speed or duration). Preserve existing legs and settings that the user did NOT ask to change.
2. Vehicle/Traveler Extraction: Extract each leg with its exact vehicle/character/creature name (e.g. "royal enfield bike", "suzuki", "car", "boat", "luxury yacht", "plane", "fighter jet", "train", "soldier", etc.). If user says "change the boat to a yacht", update only that leg's vehicle. If user mentions a specific color for the vehicle (e.g. "red car"), include it or set routeColor.
3. Multi-Leg Journeys: When travel is described, include ALL sequential legs in order. Keep exact origin and destination place names. If user describes multiple legs (e.g. "A to B, then B to C, then C to D"), keep EVERY single leg in sequence!
4. Real-World Geographic Coordinates: For EVERY leg, provide accurate real-world coordinates [longitude, latitude] for "originCoords" and "destCoords" (e.g. Sapporo: [141.35, 43.06], Hakodate: [140.73, 41.77], Aomori: [140.74, 40.82], Akita: [140.10, 39.72]).
5. Custom SVG Synthesis: If user asks for an unusual entity (e.g. "witch", "custom character"), you may provide "customVehicleSvg" inside the leg: \`<div class="topdown-token"><svg viewBox="0 0 80 80" class="topdown-svg">...</svg></div>\`.
6. Theme & Perspective: "dark", "light", "voyager", or "satellite". Default 2D (is3D: false) unless "3D", "tilt", "perspective" requested.
7. Route Line & Stop Labels: "showRouteLine": false if user asks for no route/path. "showStopLabels": false if user asks to hide labels.
8. Speed & Duration: If user asks to make the animation faster, slower, or specifies a duration in seconds, set "duration" in seconds (e.g. 5 to 25 seconds). If faster, reduce duration by ~35%. If slower, increase duration by ~40%.
9. Highlighting: Populate highlightRegions with country/state/province names, color, and fillType ("color" or "flag").

JSON SCHEMA:
{
  "is3D": boolean,
  "cameraFollowsPath": boolean,
  "showRouteLine": boolean,
  "showStopLabels": boolean,
  "theme": "dark" | "light" | "voyager" | "satellite",
  "labelStyle": "standard" | "comic" | "neon" | "badge",
  "duration": number,
  "highlightRegions": [
    {
      "name": string,
      "color": string,
      "fillType": "color" | "flag"
    }
  ],
  "legs": [
    {
      "origin": string,
      "originCoords": [number, number],
      "destination": string,
      "destCoords": [number, number],
      "vehicle": string,
      "travelDomain": "air" | "water" | "road",
      "routeColor": string,
      "customVehicleSvg": string
    }
  ]
}`;

      let prevSummary = 'NEW MAP ANIMATION (no previous map exists)';
      if (prevConfig) {
        prevSummary = `CURRENT MAP CONFIGURATION:
- Theme: ${prevConfig.theme}
- 3D Perspective: ${prevConfig.is3D ? 'true (3D tilt)' : 'false (2D flat)'}
- Camera Follows Path: ${prevConfig.cameraFollowsPath}
- Show Route Line: ${prevConfig.showRouteLine !== false}
- Show Stop Labels: ${prevConfig.showStopLabels !== false}
- Label Style: ${prevConfig.labelStyle || 'standard'}
- Current Duration: ${prevConfig.duration || 12}s
- Current Legs:
${(prevConfig.legs || []).map((l, i) => `  Leg ${i + 1}: ${l.origin.name} -> ${l.destination.name} | Vehicle: "${l.vehicle}" | Domain: ${l.travelDomain || 'road'} | Color: ${l.routeColor || '#00F0FF'}`).join('\n') || '  None'}
- Highlighted Regions: ${(prevConfig.highlightRegions || []).map(r => `${r.name} (${r.fillType === 'flag' ? 'flag fill' : r.color || 'color'})`).join(', ') || 'None'}`;
      }

      const userMessage = `USER PROMPT / REFINEMENT INSTRUCTION:
"${promptText}"

${prevSummary}

TASK: Return the updated map scene JSON fulfilling the user's instructions while preserving all unchanged parameters.`;

      let rawJson: string | null = null;

      // 1. OpenAI Caller
      if (activeProvider === 'openai' && userOpenaiKey) {
        try {
          const resp = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${userOpenaiKey}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o',
              messages: [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: userMessage },
              ],
              response_format: { type: 'json_object' },
              temperature: 0.2,
            }),
          });
          if (resp.ok) {
            const data = await resp.json();
            rawJson = data.choices?.[0]?.message?.content || null;
          }
        } catch (e) {
          console.warn('OpenAI map planning error:', e);
        }
      }

      // 2. Claude Caller
      if (!rawJson && activeProvider === 'claude' && userClaudeKey) {
        try {
          const resp = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': userClaudeKey,
              'anthropic-version': '2023-06-01',
              'anthropic-dangerous-direct-browser-access': 'true',
            },
            body: JSON.stringify({
              model: 'claude-3-7-sonnet-latest',
              max_tokens: 4096,
              system: systemInstruction + '\nRespond ONLY with valid JSON.',
              messages: [{ role: 'user', content: userMessage }],
              temperature: 0.2,
            }),
          });
          if (resp.ok) {
            const data = await resp.json();
            const textPart = data.content?.find((c: any) => c.type === 'text');
            rawJson = textPart?.text || null;
          }
        } catch (e) {
          console.warn('Claude map planning error:', e);
        }
      }

      // 3. Gemini Caller
      if (!rawJson && geminiKey) {
        const payload = {
          contents: [{ role: 'user', parts: [{ text: userMessage }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
        };
        const selectedModel = settings?.selectedGeminiModel || 'gemini-3.8-flash';
        const modelsToTry = [selectedModel, 'gemini-2.5-flash', 'gemini-2.5-pro'].filter(
          (v, i, a) => a.indexOf(v) === i
        );
        for (const modelName of modelsToTry) {
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiKey}`;
            const res = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            if (res.ok) {
              const data = await res.json();
              rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
              if (rawJson) break;
            }
          } catch {}
        }
      }

      if (rawJson) {
        const parsed = cleanAndParseJson(rawJson);
        const mappedLegs: MapTravelLeg[] = [];

        const explicitTheme = detectExplicitMapThemeIntent(promptText);
        const explicit3D = detectExplicitPerspectiveIntent(promptText);
        const explicitLabel = detectExplicitLabelStyleIntent(promptText);
        const defaultInheritedVehicle =
          detectEntityVehicleFromText(promptText, '') ||
          prevConfig?.legs?.[0]?.vehicle ||
          'plane';

        const customVehicleTemplates: Record<string, string> = {
          ...(prevConfig?.customVehicleTemplates || {}),
        };

        // Process AI legs whenever returned
        if (Array.isArray(parsed.legs) && parsed.legs.length > 0) {
          const explicitPromptVehicle = detectEntityVehicleFromText(promptText, '');
          for (let i = 0; i < parsed.legs.length; i++) {
            const l = parsed.legs[i];
            const legSpecificVeh = detectEntityVehicleFromText(
              l.vehicle || '',
              (l.vehicle && String(l.vehicle).trim().toLowerCase()) || ''
            );
            const veh = legSpecificVeh || l.vehicle || explicitPromptVehicle || prevConfig?.legs?.[i]?.vehicle || defaultInheritedVehicle;

            // If AI synthesized a custom SVG for an uncommon entity, store it
            const hasBuiltInTemplate = hasBuiltInGenericVehicleTemplate(veh);
            if (!hasBuiltInTemplate && l.customVehicleSvg && typeof l.customVehicleSvg === 'string' && l.customVehicleSvg.includes('<svg')) {
              customVehicleTemplates[veh] = l.customVehicleSvg.includes('topdown-token')
                ? l.customVehicleSvg
                : `<div class="topdown-token topdown-custom" data-vehicle="${encodeURIComponent(veh)}">${l.customVehicleSvg}</div>`;
            }

            const cleanOrig = stripTrailingModifiers(l.origin || '');
            const cleanDest = stripTrailingModifiers(l.destination || '');
            let orig = tryResolveGeographicPlace(cleanOrig, veh);
            let dest = tryResolveGeographicPlace(cleanDest, veh);

            // AI Fallback: If place was not in local database, use AI-supplied pinpoint coordinates
            if (!orig && Array.isArray(l.originCoords) && l.originCoords.length === 2) {
              const [aiLng, aiLat] = l.originCoords;
              if (isValidGeoCoord(aiLng, aiLat)) {
                orig = { name: cleanOrig || 'Origin', code: (cleanOrig.slice(0, 3) || 'LOC').toUpperCase(), lng: aiLng, lat: aiLat };
              }
            }
            if (!dest && Array.isArray(l.destCoords) && l.destCoords.length === 2) {
              const [aiLng, aiLat] = l.destCoords;
              if (isValidGeoCoord(aiLng, aiLat)) {
                dest = { name: cleanDest || 'Destination', code: (cleanDest.slice(0, 3) || 'LOC').toUpperCase(), lng: aiLng, lat: aiLat };
              }
            }

            if (!orig && dest) {
              orig = { name: cleanOrig || 'Origin', code: 'LOC', lng: dest.lng - 0.8, lat: dest.lat - 0.5 };
            }
            if (!dest && orig) {
              dest = { name: cleanDest || 'Destination', code: 'LOC', lng: orig.lng + 0.8, lat: orig.lat + 0.5 };
            }

            // Coordinate collision safeguard
            if (orig && dest && Math.abs(orig.lng - dest.lng) < 0.001 && Math.abs(orig.lat - dest.lat) < 0.001) {
              if (Array.isArray(l.originCoords) && l.originCoords.length === 2 && isValidGeoCoord(l.originCoords[0], l.originCoords[1])) {
                orig = { name: cleanOrig || orig.name, code: orig.code, lng: l.originCoords[0], lat: l.originCoords[1] };
              }
              if (Array.isArray(l.destCoords) && l.destCoords.length === 2 && isValidGeoCoord(l.destCoords[0], l.destCoords[1])) {
                dest = { name: cleanDest || dest.name, code: dest.code, lng: l.destCoords[0], lat: l.destCoords[1] };
              }
            }

            if (orig && dest && isValidGeoCoord(orig.lng, orig.lat) && isValidGeoCoord(dest.lng, dest.lat)) {
              mappedLegs.push({
                id: `leg_${i + 1}`,
                origin: orig,
                destination: dest,
                vehicle: veh,
                travelDomain: l.travelDomain || classifyTravelDomain(veh, promptText),
                routeColor: l.routeColor || prevConfig?.legs?.[i]?.routeColor || DEFAULT_ROUTE_COLORS[i % DEFAULT_ROUTE_COLORS.length],
                waypoints: generateWaypointsForLeg(orig, dest, veh, promptText),
                label: `${orig.name} → ${dest.name}`,
                legThreshold: i / parsed.legs.length,
              });
            }
          }
        }

        let extractedHighlights = rawHighlights;
        if (
          hasExplicitHighlight &&
          extractedHighlights.length === 0 &&
          Array.isArray(parsed.highlightRegions) &&
          parsed.highlightRegions.length > 0 &&
          !/\b(remove|clear|delete|no|without|disable)\s+(?:the\s+)?(?:country\s+|state\s+)?highlights?\b/i.test(promptText)
        ) {
          const aiHighlightQuery = parsed.highlightRegions
            .map((r: any) => `${r.name}${r.color ? ` in ${r.color}` : ''} ${r.fillType === 'flag' ? 'flag' : ''}`)
            .join(' and ');
          const aiMatched = findHighlightsInText(aiHighlightQuery);
          if (aiMatched.length > 0) {
            extractedHighlights = aiMatched;
          }
        }

        // Prioritize the AI's resolved legs whenever mapped
        let resolvedLegs: MapTravelLeg[] = mappedLegs.length > 0 ? mappedLegs : (prevConfig?.legs || []);
        const researchedResult = await ensureResearchedVehicleTemplates(resolvedLegs, customVehicleTemplates);
        resolvedLegs = researchedResult.legs;
        const finalTemplates = researchedResult.templates;

        let resolvedHighlights: MapHighlightRegion[] = prevConfig?.highlightRegions || [];
        if (extractedHighlights.length > 0) {
          const wantsExclusiveOnly =
            /\b(?:highlight\s+only|only\s+highlight|instead\s+of|replace\s+(?:the\s+)?highlights?)\b/i.test(promptText);
          if (resolvedHighlights.length === 0 || wantsExclusiveOnly) {
            resolvedHighlights = extractedHighlights;
          } else {
            const byName = new Map(resolvedHighlights.map(r => [r.name.toLowerCase(), r]));
            for (const eh of extractedHighlights) {
              const k = eh.name.toLowerCase();
              byName.set(k, byName.has(k) ? { ...byName.get(k)!, ...eh } : eh);
            }
            resolvedHighlights = Array.from(byName.values());
          }
        }
        if (resolvedHighlights.length > 0 && requestedColor && !isRouteOnlyColorRequest && extractedHighlights.length === 0) {
          resolvedHighlights = resolvedHighlights.map(r => ({
            ...r,
            color: requestedColor,
            fillColor: requestedColor,
            fillType: isFlagFillRequested ? 'flag' : 'color',
          }));
        }
        resolvedHighlights = ensureHighPrecisionHighlights(resolvedHighlights as HighlightMatch[]);

        const arrivalEffect = extractMapArrivalEffect(promptText, resolvedLegs, prevConfig?.arrivalEffect);

        const aiPlan: Partial<MapSceneConfig> = {
          is3D: explicit3D !== null ? explicit3D : (parsed.is3D !== undefined ? !!parsed.is3D : (prevConfig ? prevConfig.is3D : false)),
          cameraFollowsPath: hasFollowCameraIntent(promptText)
            ? true
            : hasOverviewCameraIntent(promptText)
            ? false
            : (parsed.cameraFollowsPath !== undefined ? !!parsed.cameraFollowsPath : (prevConfig ? prevConfig.cameraFollowsPath : true)),
          showRouteLine: hasNoRouteLineIntent(promptText)
            ? false
            : hasShowRouteLineIntent(promptText)
            ? true
            : (parsed.showRouteLine !== undefined ? !!parsed.showRouteLine : (prevConfig?.showRouteLine !== undefined ? prevConfig.showRouteLine : true)),
          showStopLabels: hasHideStopLabelsIntent(promptText)
            ? false
            : hasShowStopLabelsIntent(promptText)
            ? true
            : (parsed.showStopLabels !== undefined ? !!parsed.showStopLabels : (prevConfig?.showStopLabels !== undefined ? prevConfig.showStopLabels : true)),
          theme: explicitTheme || parsed.theme || (prevConfig ? prevConfig.theme : 'dark'),
          labelStyle: explicitLabel || parsed.labelStyle || (prevConfig ? prevConfig.labelStyle : 'standard'),
          duration: parsed.duration && Number(parsed.duration) > 0 ? Number(parsed.duration) : undefined,
          customVehicleTemplates: finalTemplates,
          arrivalEffect,
          highlightRegions: resolvedHighlights,
          legs: resolvedLegs,
        };

        return generateRealisticMapAnimation(promptText, previousHtml, aiPlan);
      }
    } catch (err) {
      console.warn('AI map planning failed; falling back to deterministic parser:', err);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. DETERMINISTIC PARSER FALLBACK (offline mode or AI unavailable)
  // ─────────────────────────────────────────────────────────────────────────────

  // Fallback A: Preserve Mode (style, camera, label, vehicle, duration without new places)
  if (prevConfig && isPreservingExistingTravelRoute(promptText, prevConfig)) {
    const p = promptText.toLowerCase();

    const explicitTheme = detectExplicitMapThemeIntent(promptText);
    const theme = explicitTheme || prevConfig.theme || 'dark';

    const explicitLabel = detectExplicitLabelStyleIntent(promptText);
    const labelStyle: MapLabelStyle = explicitLabel || prevConfig.labelStyle || 'standard';
    const labelAnimation: MapLabelAnimation = labelStyle === 'comic' ? 'pop' : (prevConfig.labelAnimation || 'pop');

    const newVehicle = detectEntityVehicleFromText(promptText, '');
    const isRouteColorUpdate =
      (!hasExplicitHighlight && (!prevConfig.highlightRegions || prevConfig.highlightRegions.length === 0) && Boolean(requestedColor)) ||
      /\b(route|line|path|trail)\s*(?:color|colour)?\b/i.test(p);

    let updatedLegs: MapTravelLeg[] = prevConfig.legs.map(l => {
      let routeColor = l.routeColor;
      if (isRouteColorUpdate && requestedColor) {
        routeColor = requestedColor;
      }

      const v = resolveRefinedVehicle(promptText, newVehicle, l.vehicle);
      const prevVeh = l.vehicle;
      const vehChanged = Boolean(v && v !== prevVeh);
      const wps = !vehChanged && Array.isArray(l.waypoints) && l.waypoints.length >= 2
        ? l.waypoints
        : generateWaypointsForLeg(l.origin, l.destination, v, promptText);
      return { ...l, routeColor, vehicle: v, travelDomain: classifyTravelDomain(v, promptText), waypoints: wps };
    });

    const researchedResult = await ensureResearchedVehicleTemplates(
      updatedLegs,
      prevConfig.customVehicleTemplates || {}
    );
    updatedLegs = researchedResult.legs;
    const customVehicleTemplates = researchedResult.templates;

    const explicit3D = detectExplicitPerspectiveIntent(promptText);
    const is3D = explicit3D !== null ? explicit3D : prevConfig.is3D;

    const cameraFollowsPath = hasFollowCameraIntent(promptText)
      ? true
      : hasOverviewCameraIntent(promptText)
      ? false
      : prevConfig.cameraFollowsPath;

    let showRouteLine = prevConfig.showRouteLine !== false;
    if (hasNoRouteLineIntent(promptText)) showRouteLine = false;
    else if (hasShowRouteLineIntent(promptText)) showRouteLine = true;

    let showStopLabels = prevConfig.showStopLabels !== false;
    if (hasHideStopLabelsIntent(promptText) || (hasNoRouteLineIntent(promptText) && !hasShowStopLabelsIntent(promptText))) {
      showStopLabels = false;
    } else if (hasShowStopLabelsIntent(promptText)) {
      showStopLabels = true;
    }

    // Speed & Duration adjustment in Preserve Mode
    let duration = prevConfig.duration || 12;
    const durMatch = promptText.match(/\b(\d+(?:\.\d+)?)\s*(?:s|sec|secs|seconds?)\b/i);
    if (durMatch) {
      duration = Math.max(3, Math.min(60, parseFloat(durMatch[1])));
    } else if (/\b(faster|speed\s*up|quick|quicker)\b/i.test(p)) {
      duration = Math.max(4, Math.round(duration * 0.65));
    } else if (/\b(slower|slow\s*down)\b/i.test(p)) {
      duration = Math.min(35, Math.round(duration * 1.45));
    }

    const mergeHighlightsHelper = (
      existing: MapHighlightRegion[] = [],
      incoming: HighlightMatch[] = []
    ): MapHighlightRegion[] => {
      const pLow = promptText.toLowerCase();
      const wantsExclusiveOnly =
        /\b(?:highlight\s+only|only\s+highlight|instead\s+of|replace\s+(?:the\s+)?highlights?)\b/i.test(pLow);
      const removeSpecificMatch = pLow.match(/\b(?:remove|delete|clear|unhighlight)\s+(?:the\s+)?(?:highlight\s+(?:of|for|on)\s+)?([a-z\s]+?)(?:\s+highlight)?(?:$|\s+and\b|[.,;])/i);
      const removedRegionName = removeSpecificMatch?.[1]?.trim().toLowerCase() || '';

      const filteredExisting = existing.filter(r => {
        if (!removedRegionName) return true;
        return r.name.toLowerCase() !== removedRegionName;
      });

      if (incoming.length === 0) return filteredExisting;
      if (filteredExisting.length === 0 || wantsExclusiveOnly) {
        return incoming;
      }

      const incomingByName = new Map(incoming.map(r => [r.name.toLowerCase(), r]));
      const merged: MapHighlightRegion[] = filteredExisting.map(existingReg => {
        const updated = incomingByName.get(existingReg.name.toLowerCase());
        if (updated) {
          incomingByName.delete(existingReg.name.toLowerCase());
          return {
            ...existingReg,
            ...updated,
            innerText: updated.innerText || existingReg.innerText,
            innerLogos: (updated.innerLogos && updated.innerLogos.length > 0) ? updated.innerLogos : existingReg.innerLogos,
          };
        }
        return existingReg;
      });

      for (const newReg of incomingByName.values()) {
        merged.push(newReg);
      }
      return merged;
    };

    const isRemoveHighlight = /\b(remove|clear|delete|no|disable|without|stop)\s+(?:the\s+)?(?:country\s+)?(?:state\s+)?(?:highlights?|boundaries|borders?|flag\s+fill)\b/i.test(p);
    let highlightRegions = prevConfig.highlightRegions || [];
    if (isRemoveHighlight) {
      highlightRegions = [];
    } else if (rawHighlights.length > 0) {
      highlightRegions = mergeHighlightsHelper(highlightRegions, rawHighlights);
    } else if (highlightRegions.length > 0) {
      highlightRegions = highlightRegions.map(r => {
        if (requestedColor && !isRouteOnlyColorRequest) {
          return {
            ...r,
            color: requestedColor,
            fillColor: requestedColor,
            fillType: isFlagFillRequested ? 'flag' : 'color',
          };
        }
        if (isFlagFillRequested) {
          return {
            ...r,
            fillType: 'flag',
            fillOpacity: 0.9,
          };
        }
        return r;
      });
    }

    if (highlightRegions.length > 0) {
      highlightRegions = ensureHighPrecisionHighlights(highlightRegions as HighlightMatch[]);
    }

    const arrivalEffect = extractMapArrivalEffect(promptText, updatedLegs, prevConfig.arrivalEffect);

    return generateRealisticMapAnimation(promptText, previousHtml, {
      ...prevConfig,
      theme,
      is3D,
      cameraFollowsPath,
      showRouteLine,
      showStopLabels,
      labelStyle,
      labelAnimation,
      duration,
      customVehicleTemplates,
      arrivalEffect,
      highlightRegions,
      legs: updatedLegs,
    });
  }

  // Fallback B: Route Extension Mode
  const isNewTimelineSceneRequest =
    /\b(?:scene|part|segment|chapter)\s*#?\s*(?:[2-9]|\d{2,}|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(promptText) ||
    /\b(?:2nd|3rd|4th|5th|second|third|fourth|fifth|next|new|another)\s+(?:scene|part|segment|chapter)\b/i.test(promptText);

  if (prevConfig && isExtendingExistingRoute(promptText, prevConfig)) {
    const newLegs = parseMultiLegJourney(promptText, prevConfig);
    const combinedLegs = isNewTimelineSceneRequest && newLegs.length > 0
      ? newLegs
      : [...prevConfig.legs, ...newLegs];
    const researchedResult = await ensureResearchedVehicleTemplates(
      combinedLegs,
      prevConfig.customVehicleTemplates || {}
    );
    const existingByName = new Map((prevConfig.highlightRegions || []).map(r => [r.name.toLowerCase(), r]));
    for (const rh of rawHighlights) {
      const k = rh.name.toLowerCase();
      existingByName.set(k, existingByName.has(k) ? { ...existingByName.get(k)!, ...rh } : rh);
    }
    const updatedHighlights = Array.from(existingByName.values());
    const arrivalEffect = extractMapArrivalEffect(promptText, researchedResult.legs, prevConfig.arrivalEffect);
    return generateRealisticMapAnimation(promptText, previousHtml, {
      ...prevConfig,
      customVehicleTemplates: researchedResult.templates,
      arrivalEffect,
      highlightRegions: ensureHighPrecisionHighlights(updatedHighlights as HighlightMatch[]),
      legs: researchedResult.legs,
    });
  }

  // Fallback C: Highlight-only
  const isHighlightOnly = hasCountryOrStateHighlightIntent(promptText) && !isTravelRouteRequest(promptText) && (!prevConfig?.legs || prevConfig.legs.length === 0);
  if (isHighlightOnly && rawHighlights.length > 0) {
    const is3D = /\b(3d|tilt|pitch)\b/i.test(promptText);
    return generateRealisticMapAnimation(promptText, previousHtml, {
      is3D,
      legs: [],
      highlightRegions: ensureHighPrecisionHighlights(rawHighlights),
    });
  }

  // Fallback D: Pure deterministic parse
  const deterministicLegs = isTravelRouteRequest(promptText)
    ? parseMultiLegJourney(promptText, prevConfig)
    : (prevConfig?.legs || []);
  return generateRealisticMapAnimation(promptText, previousHtml, {
    legs: deterministicLegs,
    highlightRegions: ensureHighPrecisionHighlights(rawHighlights),
  });
};
