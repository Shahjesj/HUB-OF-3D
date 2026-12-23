const https = require('https');
const fs = require('fs');
const path = require('path');

const url = 'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_110m_admin_0_countries.geojson';

https.get(url, (res) => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    const geo = JSON.parse(data);

    function roundCoord(c) {
      if (typeof c[0] === 'number') {
        return [Math.round(c[0] * 1000) / 1000, Math.round(c[1] * 1000) / 1000];
      }
      return c.map(roundCoord);
    }

    function computeBBox(coords) {
      let minLng = 180, maxLng = -180, minLat = 90, maxLat = -90;
      function walk(pt) {
        if (typeof pt[0] === 'number') {
          if (pt[0] < minLng) minLng = pt[0];
          if (pt[0] > maxLng) maxLng = pt[0];
          if (pt[1] < minLat) minLat = pt[1];
          if (pt[1] > maxLat) maxLat = pt[1];
        } else {
          pt.forEach(walk);
        }
      }
      walk(coords);
      return [
        Math.round(minLng * 1000) / 1000,
        Math.round(minLat * 1000) / 1000,
        Math.round(maxLng * 1000) / 1000,
        Math.round(maxLat * 1000) / 1000
      ];
    }

    const countries = geo.features.map(f => {
      const p = f.properties;
      let iso2 = (p.iso_a2 || '').trim();
      if (iso2 === '-99' || !iso2) {
        if (p.name === 'Kosovo') iso2 = 'XK';
        else if (p.name === 'N. Cyprus') iso2 = 'CY';
        else if (p.name === 'Somaliland') iso2 = 'SO';
        else iso2 = (p.postal || p.abbrev || p.adm0_a3 || '').slice(0, 2).toUpperCase();
      }
      const coords = roundCoord(f.geometry.coordinates);
      const bbox = computeBBox(coords);
      const center = [
        Math.round(((bbox[0] + bbox[2]) / 2) * 1000) / 1000,
        Math.round(((bbox[1] + bbox[3]) / 2) * 1000) / 1000
      ];
      return {
        id: (p.name || p.admin || '').toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: p.name || p.admin,
        fullName: p.formal_en || p.name_long || p.admin,
        iso2: iso2.toUpperCase(),
        iso3: (p.iso_a3 || p.adm0_a3 || '').toUpperCase(),
        continent: p.continent || '',
        bbox,
        center,
        geometry: {
          type: f.geometry.type,
          coordinates: coords
        }
      };
    });

    const helpersCode = `
export interface CountryBoundaryFeature {
  id: string;
  name: string;
  fullName: string;
  iso2: string;
  iso3: string;
  continent: string;
  bbox: [number, number, number, number];
  center: [number, number];
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: any;
  };
}

export const ALL_COUNTRIES: CountryBoundaryFeature[] = \${JSON.stringify(countries)};

const ALIASES: Record<string, string> = {
  usa: 'United States',
  america: 'United States',
  us: 'United States',
  'united states of america': 'United States',
  uk: 'United Kingdom',
  britain: 'United Kingdom',
  england: 'United Kingdom',
  'great britain': 'United Kingdom',
  gb: 'United Kingdom',
  uae: 'United Arab Emirates',
  emirates: 'United Arab Emirates',
  russia: 'Russia',
  'russian federation': 'Russia',
  china: 'China',
  prc: 'China',
  india: 'India',
  bharat: 'India',
  hindustan: 'India',
  germany: 'Germany',
  deutschland: 'Germany',
  france: 'France',
  japan: 'Japan',
  nippon: 'Japan',
  'south korea': 'South Korea',
  korea: 'South Korea',
  'north korea': 'North Korea',
  saudi: 'Saudi Arabia',
  'saudi arabia': 'Saudi Arabia',
  netherlands: 'Netherlands',
  holland: 'Netherlands',
  switzerland: 'Switzerland',
  swiss: 'Switzerland',
  spain: 'Spain',
  espana: 'Spain',
  italy: 'Italy',
  italia: 'Italy',
  brazil: 'Brazil',
  brasil: 'Brazil',
  mexico: 'Mexico',
  canada: 'Canada',
  australia: 'Australia',
  egypt: 'Egypt',
  turkey: 'Turkey',
  turkiye: 'Turkey',
  greece: 'Greece',
  portugal: 'Portugal',
  argentina: 'Argentina',
  'south africa': 'South Africa',
  indonesia: 'Indonesia',
  philippines: 'Philippines',
  vietnam: 'Vietnam',
  thailand: 'Thailand',
  malaysia: 'Malaysia',
  singapore: 'Singapore',
  'new zealand': 'New Zealand',
  sweden: 'Sweden',
  norway: 'Norway',
  finland: 'Finland',
  denmark: 'Denmark',
  ireland: 'Ireland',
  poland: 'Poland',
  ukraine: 'Ukraine',
  austria: 'Austria',
  belgium: 'Belgium',
  czechia: 'Czech Rep.',
  'czech republic': 'Czech Rep.',
  morocco: 'Morocco',
  colombia: 'Colombia',
  chile: 'Chile',
  peru: 'Peru',
  pakistan: 'Pakistan',
  bangladesh: 'Bangladesh',
  iran: 'Iran',
  iraq: 'Iraq',
  israel: 'Israel',
  taiwan: 'Taiwan',
};

export const findCountry = (query: string): CountryBoundaryFeature | null => {
  if (!query) return null;
  const q = query.toLowerCase().trim();

  const aliasTarget = ALIASES[q];
  if (aliasTarget) {
    const found = ALL_COUNTRIES.find(c => c.name.toLowerCase() === aliasTarget.toLowerCase());
    if (found) return found;
  }

  // Exact name or ISO match
  const exact = ALL_COUNTRIES.find(
    c =>
      c.name.toLowerCase() === q ||
      c.fullName.toLowerCase() === q ||
      c.iso2.toLowerCase() === q ||
      c.iso3.toLowerCase() === q ||
      c.id === q
  );
  if (exact) return exact;

  // Substring match
  if (q.length >= 3) {
    const sub = ALL_COUNTRIES.find(
      c => c.name.toLowerCase().includes(q) || c.fullName.toLowerCase().includes(q)
    );
    if (sub) return sub;
  }

  return null;
};

export const findCountriesInText = (text: string): CountryBoundaryFeature[] => {
  if (!text) return [];
  const lower = text.toLowerCase();
  const matched: CountryBoundaryFeature[] = [];
  const addedIds = new Set<string>();

  // Check aliases first
  const sortedAliases = Object.keys(ALIASES).sort((a, b) => b.length - a.length);
  for (const alias of sortedAliases) {
    const regex = new RegExp(\`\\\\b\${alias.replace(/[-/\\\\^$*+?.()|[\\]{}]/g, '\\\\$&')}\\\\b\`, 'i');
    if (regex.test(lower)) {
      const c = findCountry(alias);
      if (c && !addedIds.has(c.id)) {
        matched.push(c);
        addedIds.add(c.id);
      }
    }
  }

  // Check ALL_COUNTRIES names
  const sortedCountries = [...ALL_COUNTRIES].sort((a, b) => b.name.length - a.name.length);
  for (const c of sortedCountries) {
    if (addedIds.has(c.id)) continue;
    const nameRegex = new RegExp(\`\\\\b\${c.name.replace(/[-/\\\\^$*+?.()|[\\]{}]/g, '\\\\$&')}\\\\b\`, 'i');
    if (nameRegex.test(lower)) {
      matched.push(c);
      addedIds.add(c.id);
    }
  }

  return matched;
};

export const mergeCountryBoundaries = (
  countries: CountryBoundaryFeature[]
): {
  geometry: { type: 'MultiPolygon'; coordinates: any };
  bbox: [number, number, number, number];
  center: [number, number];
  name: string;
  isoList: string[];
} => {
  if (!countries.length) {
    return {
      geometry: { type: 'MultiPolygon', coordinates: [] },
      bbox: [-180, -90, 180, 90],
      center: [0, 0],
      name: '',
      isoList: []
    };
  }

  const allPolygons: any[] = [];
  let minLng = 180, maxLng = -180, minLat = 90, maxLat = -90;

  for (const c of countries) {
    if (c.bbox[0] < minLng) minLng = c.bbox[0];
    if (c.bbox[1] < minLat) minLat = c.bbox[1];
    if (c.bbox[2] > maxLng) maxLng = c.bbox[2];
    if (c.bbox[3] > maxLat) maxLat = c.bbox[3];

    if (c.geometry.type === 'Polygon') {
      allPolygons.push(c.geometry.coordinates);
    } else if (c.geometry.type === 'MultiPolygon') {
      for (const poly of c.geometry.coordinates) {
        allPolygons.push(poly);
      }
    }
  }

  return {
    geometry: {
      type: 'MultiPolygon',
      coordinates: allPolygons
    },
    bbox: [minLng, minLat, maxLng, maxLat],
    center: [
      Math.round(((minLng + maxLng) / 2) * 1000) / 1000,
      Math.round(((minLat + maxLat) / 2) * 1000) / 1000
    ],
    name: countries.map(c => c.name).join(' + '),
    isoList: countries.map(c => c.iso2)
  };
};

export const getCountryFlagUrl = (iso2: string): string => {
  if (!iso2) return '';
  return \`https://flagcdn.com/w640/\${iso2.toLowerCase()}.png\`;
};

// Backward-compatibility wrapper for any legacy calls
export const getCountryGeoJson = (countryId: string): any => {
  const c = findCountry(countryId);
  if (!c) return null;
  return {
    type: 'Feature',
    properties: { name: c.name, iso_a2: c.iso2 },
    geometry: c.geometry
  };
};

/**
 * Detects explicit travel, flight, route, journey, path, or vehicular movement intent in prompts.
 */
export const isTravelRouteRequest = (text = ''): boolean => {
  if (!text) return false;
  const p = text.toLowerCase().trim();

  // Origin -> destination patterns: "from X to Y", "going from X to", "route from X to Y", etc.
  const hasOriginDestination = /\b(from\s+[\w\s.,'-]+\s+(?:to|towards?)\s+[\w\s.,'-]+|going\s+(?:from|to)\b|traveling\s+(?:from|to)\b|journey\s+(?:from|to)\b|path\s+(?:from|to)\b|route\s+(?:from|to)\b|route\s+to\b|heading\s+(?:to|towards?)\b|departing\s+from\b|flying\s+(?:from|to)\b|transit\s+(?:from|to)\b)\b/i.test(p);
  if (hasOriginDestination) return true;

  // Travel keywords & movement concepts
  const hasTravelKeywords = /\b(travel|travels|traveling|journey|journeys|route|routes|flight|flights|flightpath|flight\s+path|flying|fly|flyover|plane|airplane|aircraft|drone\s*shot|jet|road\s*trip|drive|driving|train\s*(?:journey|route|trip|ride)|cruise|ship|sailing|boat|vessel|transit\s*corridor|departure|destination|animated\s*route|moving\s*marker|progressive\s*path|path\s*drawing|across|through)\b/i.test(p);

  // Check if "path" is used for movement (excluding "clip-path")
  const hasPathMovement = /\bpath\b/i.test(p) && !/\bclip-path\b/i.test(p);

  return hasTravelKeywords || hasPathMovement;
};

/**
 * Detects explicit country boundary, border, outline, highlight, or territory intent.
 * Note: Country names alone do NOT constitute boundary intent.
 */
export const isExplicitCountryBoundaryRequest = (text = ''): boolean => {
  if (!text) return false;
  const p = text.toLowerCase().trim();

  // Actual boundary/highlight language
  const hasBoundaryWords = /\b(highlight|highlighted|highlighting|outline|outlined|outlines|border|borders|boundary|boundaries|territory|territories|frontier|frontiers)\b/i.test(p);

  const hasBoundaryPhrases = /\b(country\s+outline|country\s+border|country\s+boundary|country\s+highlight|national\s+border|border\s+of|boundary\s+of|outline\s+of|highlight\s+of|fill\s+(?:the\s+)?country|highlight\s+(?:the\s+)?country|shade\s+(?:the\s+)?country|color\s+(?:the\s+)?country|flag\s+inside|put.*flag|with.*flag|join.*countr|unify.*countr|combine.*countr|merge.*countr|color.*boundary|boundary.*color)\b/i.test(p);

  return hasBoundaryWords || hasBoundaryPhrases;
};

export const isCountryBoundaryOnlyRequest = (text = ''): boolean => {
  if (!text) return false;
  const hasTravel = isTravelRouteRequest(text);
  const hasBoundary = isExplicitCountryBoundaryRequest(text);

  // Priority: Clear travel intent without explicit boundary intent must NEVER be country boundary
  if (hasTravel && !hasBoundary) {
    return false;
  }

  // Explicit boundary intent is strictly required
  if (!hasBoundary) {
    return false;
  }

  // Must have resolvable country or country context
  const countries = findCountriesInText(text);
  const hasCountryContext = /\b(country|countries|nation|nations|territory|territories|world|map)\b/i.test(text);

  return countries.length > 0 || hasCountryContext;
};

export const resolveCountryFromPrompt = (text = ''): {
  isCountryRequest: boolean;
  country: CountryBoundaryFeature | null;
  countries: CountryBoundaryFeature[];
} => {
  const found = findCountriesInText(text);
  const isBoundary = isCountryBoundaryOnlyRequest(text);
  return {
    isCountryRequest: isBoundary && found.length > 0,
    country: found.length > 0 ? found[0] : null,
    countries: found
  };
};

export const isCountryBoundaryRequest = isCountryBoundaryOnlyRequest;
`;

    const fullContent = helpersCode.replace('\${JSON.stringify(countries)}', JSON.stringify(countries));
    fs.writeFileSync(path.join(__dirname, '../src/lib/countryBoundaries.ts'), fullContent);
    console.log('Successfully written src/lib/countryBoundaries.ts with', countries.length, 'countries.');
  });
});
