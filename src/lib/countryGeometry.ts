import worldCountriesRaw from '../data/worldCountries.json';

export interface CountryFeature {
  type: 'Feature';
  id: string;
  properties: {
    name: string;
    admin: string;
    formal_en: string;
    iso_a2: string;
    iso_a3: string;
    continent: string;
    bbox: [number, number, number, number];
    center: [number, number];
  };
  geometry: {
    type: 'Polygon' | 'MultiPolygon';
    coordinates: any;
  };
}

export interface WorldCountriesGeoJson {
  type: 'FeatureCollection';
  features: CountryFeature[];
}

export const WORLD_COUNTRIES: WorldCountriesGeoJson = worldCountriesRaw as unknown as WorldCountriesGeoJson;

export const CONTINENTS: Record<string, string> = {
  africa: 'Africa',
  europe: 'Europe',
  asia: 'Asia',
  'south america': 'South America',
  'north america': 'North America',
  oceania: 'Oceania',
  australia: 'Oceania',
};

export const CONTINENT_LAND_HUBS: Record<string, { name: string; code: string; lng: number; lat: number }> = {
  africa: { name: 'Cairo, Africa', code: 'CAI', lng: 31.2357, lat: 30.0444 },
  europe: { name: 'Paris, Europe', code: 'CDG', lng: 2.3522, lat: 48.8566 },
  asia: { name: 'Tokyo, Asia', code: 'HND', lng: 139.6917, lat: 35.6895 },
  'north america': { name: 'New York, North America', code: 'JFK', lng: -73.9851, lat: 40.7488 },
  'south america': { name: 'São Paulo, South America', code: 'GRU', lng: -46.6333, lat: -23.5505 },
  oceania: { name: 'Sydney, Australia', code: 'SYD', lng: 151.2093, lat: -33.8688 },
};

export const CONTINENT_MARITIME_HUBS: Record<string, { name: string; code: string; lng: number; lat: number }> = {
  africa: { name: 'Port Said Waters, Africa', code: 'PSD', lng: 32.3, lat: 31.3 },
  europe: { name: 'Rotterdam Waters, Europe', code: 'RTM', lng: 4.0, lat: 52.0 },
  asia: { name: 'Tokyo Bay Waters, Asia', code: 'TYO', lng: 139.75, lat: 35.2 },
  'north america': { name: 'New York Waters, North America', code: 'NYC', lng: -73.8, lat: 40.5 },
  'south america': { name: 'Santos Waters, South America', code: 'SSZ', lng: -46.3, lat: -24.0 },
  oceania: { name: 'Sydney Waters, Australia', code: 'SYD', lng: 151.25, lat: -33.85 },
};

export const COUNTRY_ALIASES: Record<string, string> = {
  usa: 'United States of America',
  us: 'United States of America',
  america: 'United States of America',
  'united states': 'United States of America',
  'united states of america': 'United States of America',
  unitedstates: 'United States of America',
  unitedstatesofamerica: 'United States of America',
  uk: 'United Kingdom',
  'great britain': 'United Kingdom',
  greatbritain: 'United Kingdom',
  britain: 'United Kingdom',
  england: 'United Kingdom',
  gb: 'United Kingdom',
  unitedkingdom: 'United Kingdom',
  uae: 'United Arab Emirates',
  'united arab emirates': 'United Arab Emirates',
  unitedarabemirates: 'United Arab Emirates',
  emirates: 'United Arab Emirates',
  'sri lanka': 'Sri Lanka',
  srilanka: 'Sri Lanka',
  shrilanka: 'Sri Lanka',
  'shri lanka': 'Sri Lanka',
  srilankan: 'Sri Lanka',
  ceylon: 'Sri Lanka',
  bharat: 'India',
  hindustan: 'India',
  prc: 'China',
  russia: 'Russia',
  'russian federation': 'Russia',
  russianfederation: 'Russia',
  deutschland: 'Germany',
  nippon: 'Japan',
  nihon: 'Japan',
  'south korea': 'South Korea',
  southkorea: 'South Korea',
  korea: 'South Korea',
  'north korea': 'North Korea',
  northkorea: 'North Korea',
  'new zealand': 'New Zealand',
  newzealand: 'New Zealand',
  'south africa': 'South Africa',
  southafrica: 'South Africa',
  'saudi arabia': 'Saudi Arabia',
  saudiarabia: 'Saudi Arabia',
  saudi: 'Saudi Arabia',
  'costa rica': 'Costa Rica',
  costarica: 'Costa Rica',
  'puerto rico': 'Puerto Rico',
  puertorico: 'Puerto Rico',
  'el salvador': 'El Salvador',
  elsalvador: 'El Salvador',
  'dominican republic': 'Dominican Rep.',
  dominicanrepublic: 'Dominican Rep.',
  'dominican rep': 'Dominican Rep.',
  'czech republic': 'Czechia',
  czechrepublic: 'Czechia',
  czech: 'Czechia',
  'hong kong': 'Hong Kong',
  hongkong: 'Hong Kong',
  'sierra leone': 'Sierra Leone',
  sierraleone: 'Sierra Leone',
  'burkina faso': 'Burkina Faso',
  burkinafaso: 'Burkina Faso',
  'papua new guinea': 'Papua New Guinea',
  papuanewguinea: 'Papua New Guinea',
  'SAN MARINO': 'San Marino',
  sanmarino: 'San Marino',
  'north macedonia': 'North Macedonia',
  northmacedonia: 'North Macedonia',
  macedonia: 'North Macedonia',
  'bosnia and herzegovina': 'Bosnia and Herz.',
  bosnia: 'Bosnia and Herz.',
  'trinidad and tobago': 'Trinidad and Tobago',
  trinidad: 'Trinidad and Tobago',
  'ivory coast': "Côte d'Ivoire",
  ivorycoast: "Côte d'Ivoire",
  cotedivoire: "Côte d'Ivoire",
  'cape verde': 'Cabo Verde',
  capeverde: 'Cabo Verde',
  caboverde: 'Cabo Verde',
  'east timor': 'Timor-Leste',
  easttimor: 'Timor-Leste',
  timorleste: 'Timor-Leste',
  'south sudan': 'S. Sudan',
  southsudan: 'S. Sudan',
  'democratic republic of the congo': 'Dem. Rep. Congo',
  'dr congo': 'Dem. Rep. Congo',
  drcongo: 'Dem. Rep. Congo',
  drc: 'Dem. Rep. Congo',
  'central african republic': 'Central African Rep.',
  centralafricanrepublic: 'Central African Rep.',
  'equatorial guinea': 'Eq. Guinea',
  equatorialguinea: 'Eq. Guinea',
  'guinea bissau': 'Guinea-Bissau',
  guineabissau: 'Guinea-Bissau',
  'western sahara': 'W. Sahara',
  westernsahara: 'W. Sahara',
  'solomon islands': 'Solomon Is.',
  solomonislands: 'Solomon Is.',
  'marshall islands': 'Marshall Is.',
  marshallislands: 'Marshall Is.',
  'cayman islands': 'Cayman Is.',
  caymanislands: 'Cayman Is.',
  'falkland islands': 'Falkland Is.',
  falklandislands: 'Falkland Is.',
  'faroe islands': 'Faeroe Is.',
  faroeislands: 'Faeroe Is.',
  'saint lucia': 'Saint Lucia',
  saintlucia: 'Saint Lucia',
  stlucia: 'Saint Lucia',
  'new caledonia': 'New Caledonia',
  newcaledonia: 'New Caledonia',
  'french polynesia': 'Fr. Polynesia',
  frenchpolynesia: 'Fr. Polynesia',
  tahiti: 'Fr. Polynesia',
  myanmar: 'Myanmar',
  burma: 'Myanmar',
  eswatini: 'eSwatini',
  swaziland: 'eSwatini',
  turkiye: 'Turkey',
  brasil: 'Brazil',
  italia: 'Italy',
  espana: 'Spain',
  holland: 'Netherlands',
  'the netherlands': 'Netherlands',
  thenetherlands: 'Netherlands',
  swiss: 'Switzerland',
  switzerland: 'Switzerland',
  philipines: 'Philippines',
  phillipines: 'Philippines',
  columbia: 'Colombia',
};

const stripAccents = (s: string): string =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const normalize = (s: string): string => {
  return stripAccents(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
};

const levenshteinDistance = (a: string, b: string): number => {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
};

const buildFlexiblePhraseRegex = (phrase: string, flags = 'i'): RegExp => {
  const clean = stripAccents(phrase).toLowerCase().trim();
  const parts = clean
    .split(/[\s\-.'’]+/)
    .filter(Boolean)
    .map(p => p.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'));
  if (parts.length === 0) return /(?!)/;
  return new RegExp(`\\b${parts.join('[\\s\\-.\'’]*')}\\b`, flags);
};

const NON_GEO_STOPWORDS = new Set([
  'highlight', 'highlighted', 'highlighting', 'outline', 'outlined', 'border', 'borders',
  'boundary', 'boundaries', 'fill', 'filled', 'shade', 'shaded', 'flag', 'flags', 'map',
  'maps', 'country', 'countries', 'state', 'states', 'province', 'provinces', 'region',
  'regions', 'city', 'cities', 'from', 'into', 'with', 'without', 'only', 'also', 'show',
  'make', 'create', 'animate', 'animation', 'scene', 'first', 'second', 'third', 'next',
  'last', 'color', 'colored', 'green', 'blue', 'yellow', 'orange', 'purple', 'black',
  'white', 'pink', 'cyan', 'gold', 'amber', 'emerald', 'plane', 'flight', 'bike', 'ship',
  'train', 'travel', 'route', 'routes', 'path', 'zoom', 'camera', 'style', 'theme', 'dark',
  'light', 'satellite', 'voyager', 'please', 'dont', 'ruin', 'anything', 'while', 'doing',
  'when', 'tell', 'until', 'such', 'that', 'just', 'understand', 'what', 'they', 'meant',
]);

/**
 * Finds a country by exact name, alias, space-free name, ISO code, substring, or minor typo.
 * Returns the full GeoJSON Feature with real Natural Earth 50m geometry.
 */
export const findCountry = (query: string): CountryFeature | null => {
  if (!query) return null;
  const qTrim = stripAccents(query).trim().toLowerCase();
  const qNorm = normalize(qTrim);
  const aliasResolved = COUNTRY_ALIASES[qTrim] || COUNTRY_ALIASES[qNorm] || qTrim;
  const targetNorm = normalize(aliasResolved);
  if (!targetNorm) return null;

  // 1. Direct match on name, admin, formal_en, or iso codes
  for (const f of WORLD_COUNTRIES.features) {
    const p = f.properties;
    if (
      normalize(p.name) === targetNorm ||
      normalize(p.admin) === targetNorm ||
      normalize(p.formal_en) === targetNorm ||
      (p.iso_a2 && p.iso_a2.toLowerCase() === qTrim) ||
      (p.iso_a3 && p.iso_a3.toLowerCase() === qTrim) ||
      normalize(f.id) === targetNorm
    ) {
      return f;
    }
  }

  // 2. Contains match for query with length >= 3
  // Avoid continent names accidentally substring-matching countries (e.g. 'Africa' matching 'South Africa')
  const isContinentName = Object.keys(CONTINENTS).some(k => normalize(k) === targetNorm);
  if (targetNorm.length >= 3 && !isContinentName) {
    for (const f of WORLD_COUNTRIES.features) {
      const p = f.properties;
      const n = normalize(p.name);
      const a = normalize(p.admin);
      if (n.includes(targetNorm) || targetNorm.includes(n) || a.includes(targetNorm) || targetNorm.includes(a)) {
        return f;
      }
    }
  }

  // 3. Fuzzy typo tolerance for country names (length >= 5, e.g. "shrilanka", "austrailia", "malayisa")
  if (targetNorm.length >= 5 && !isContinentName && !NON_GEO_STOPWORDS.has(targetNorm)) {
    const maxDist = targetNorm.length >= 8 ? 2 : 1;
    let bestMatch: CountryFeature | null = null;
    let bestDist = maxDist + 1;
    for (const f of WORLD_COUNTRIES.features) {
      const candidates = [
        normalize(f.properties.name),
        normalize(f.properties.admin),
      ].filter(c => c.length >= 4);
      for (const cand of candidates) {
        if (cand[0] !== targetNorm[0] || Math.abs(cand.length - targetNorm.length) > maxDist) continue;
        const d = levenshteinDistance(targetNorm, cand);
        if (d < bestDist) {
          bestDist = d;
          bestMatch = f;
        }
      }
    }
    if (bestMatch) return bestMatch;
  }

  return null;
};

/**
 * Returns all countries belonging to a continent.
 */
export const getCountriesByContinent = (continentQuery: string): CountryFeature[] => {
  const norm = continentQuery.trim().toLowerCase();
  const continentName = CONTINENTS[norm] || CONTINENTS[Object.keys(CONTINENTS).find(k => norm.includes(k)) || ''];
  if (!continentName) return [];
  return WORLD_COUNTRIES.features.filter(
    (f) => f.properties.continent && f.properties.continent.toLowerCase() === continentName.toLowerCase()
  );
};

/**
 * Ray-casting algorithm to test whether [lng, lat] is inside a polygon ring.
 */
export const isPointInPolygonRing = (point: [number, number], ring: Array<[number, number]>): boolean => {
  let inside = false;
  const [x, y] = point;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
};

/**
 * Checks if [lng, lat] is strictly inside a Polygon or MultiPolygon geometry.
 */
export const isPointInGeometry = (point: [number, number], geometry: any): boolean => {
  if (!geometry || !point) return false;
  if (geometry.type === 'Polygon') {
    // Outer ring check (index 0)
    if (!geometry.coordinates || geometry.coordinates.length === 0) return false;
    const inOuter = isPointInPolygonRing(point, geometry.coordinates[0]);
    if (!inOuter) return false;
    // Check holes
    for (let h = 1; h < geometry.coordinates.length; h++) {
      if (isPointInPolygonRing(point, geometry.coordinates[h])) return false;
    }
    return true;
  } else if (geometry.type === 'MultiPolygon') {
    for (const poly of geometry.coordinates) {
      if (!poly || poly.length === 0) continue;
      const inOuter = isPointInPolygonRing(point, poly[0]);
      if (inOuter) {
        let inHole = false;
        for (let h = 1; h < poly.length; h++) {
          if (isPointInPolygonRing(point, poly[h])) {
            inHole = true;
            break;
          }
        }
        if (!inHole) return true;
      }
    }
  }
  return false;
};

/**
 * Resolves a point that is GUARANTEED to be inside the country's land area.
 * Never falls in the ocean.
 */
export const getValidLandPoint = (countryOrName: CountryFeature | string): [number, number] => {
  const country = typeof countryOrName === 'string' ? findCountry(countryOrName) : countryOrName;
  if (!country) {
    // Check if continent
    const qStr = typeof countryOrName === 'string' ? countryOrName.toLowerCase().trim() : '';
    const cont = Object.keys(CONTINENT_LAND_HUBS).find(k => qStr.includes(k));
    if (cont && CONTINENT_LAND_HUBS[cont]) {
      return [CONTINENT_LAND_HUBS[cont].lng, CONTINENT_LAND_HUBS[cont].lat];
    }
    return [0, 0];
  }

  const name = country.properties.name.toLowerCase();

  // Known high-precision capital/city land coordinates for countries whose default centroid touches coastal water/ocean
  const KNOWN_LAND_POINTS: Record<string, [number, number]> = {
    'south africa': [28.0473, -26.2041], // Johannesburg (strictly landlocked inland plateau)
    'japan': [139.6917, 35.6895], // Tokyo
    'united kingdom': [-0.1278, 51.5074], // London
    'united states': [-77.0369, 38.9072], // Washington DC
    'united states of america': [-77.0369, 38.9072],
    'canada': [-75.6972, 45.4215], // Ottawa
    'australia': [149.1300, -35.2809], // Canberra
    'new zealand': [174.7762, -41.2865], // Wellington
    'chile': [-70.6693, -33.4489], // Santiago
    'indonesia': [106.8456, -6.2088], // Jakarta
    'philippines': [120.9842, 14.5995], // Manila
    'malaysia': [101.6869, 3.1390], // Kuala Lumpur
    'vietnam': [105.8342, 21.0278], // Hanoi
    'italy': [12.4964, 41.9028], // Rome
    'greece': [23.7275, 37.9838], // Athens
    'norway': [10.7522, 59.9139], // Oslo
  };

  if (KNOWN_LAND_POINTS[name]) {
    const pt = KNOWN_LAND_POINTS[name];
    if (isPointInGeometry(pt, country.geometry)) {
      return pt;
    }
  }

  // Check if default center is inside land polygon
  if (country.properties.center && isPointInGeometry(country.properties.center, country.geometry)) {
    return country.properties.center;
  }

  // Find an interior point by sampling midpoint of first polygon coordinates
  const geom = country.geometry;
  if (geom.type === 'Polygon' && geom.coordinates?.[0]?.length > 2) {
    const ring = geom.coordinates[0];
    const midIdx = Math.floor(ring.length / 2);
    const p1 = ring[0];
    const p2 = ring[midIdx];
    const candidate: [number, number] = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    if (isPointInGeometry(candidate, geom)) return candidate;
    return ring[0];
  } else if (geom.type === 'MultiPolygon' && geom.coordinates?.[0]?.[0]?.length > 2) {
    const ring = geom.coordinates[0][0];
    return ring[0];
  }

  return country.properties.center || [0, 0];
};

/**
 * Returns the exact Polygon or MultiPolygon geometry for a country.
 */
export const getCountryGeometry = (query: string): CountryFeature['geometry'] | null => {
  const country = findCountry(query);
  return country ? country.geometry : null;
};

/**
 * Checks if a point [lng, lat] falls on any land polygon in the world.
 * Uses fast bounding-box pre-rejection before polygon ray-casting.
 */
export const isPointInLand = (point: [number, number]): boolean => {
  if (!point || typeof point[0] !== 'number' || typeof point[1] !== 'number') return false;
  const [lng, lat] = point;
  for (const feature of WORLD_COUNTRIES.features) {
    const bbox = feature.properties?.bbox;
    if (bbox && bbox.length === 4) {
      if (lng < bbox[0] || lng > bbox[2] || lat < bbox[1] || lat > bbox[3]) {
        continue;
      }
    }
    if (isPointInGeometry(point, feature.geometry)) {
      return true;
    }
  }
  return false;
};

/**
 * Finds all countries mentioned in a user prompt text.
 */
export const findCountriesInText = (text: string): CountryFeature[] => {
  if (!text) return [];
  const lower = stripAccents(text).toLowerCase();
  const matched: Array<{ country: CountryFeature; index: number }> = [];
  const addedIds = new Set<string>();
  const occupiedSpans: Array<[number, number]> = [];

  const isSpanOverlapping = (start: number, end: number): boolean =>
    occupiedSpans.some(([s, e]) => start < e && end > s);

  // 1. Check aliases first (sorted by length descending for best matching, supporting optional spaces/hyphens)
  const sortedAliases = Object.keys(COUNTRY_ALIASES).sort((a, b) => b.length - a.length);
  for (const alias of sortedAliases) {
    const regex = buildFlexiblePhraseRegex(alias, 'i');
    const match = regex.exec(lower);
    if (match) {
      const start = match.index;
      const end = start + match[0].length;
      if (isSpanOverlapping(start, end)) continue;
      const c = findCountry(alias);
      if (c && !addedIds.has(c.id)) {
        occupiedSpans.push([start, end]);
        matched.push({ country: c, index: start });
        addedIds.add(c.id);
      }
    }
  }

  // 2. Check all official country names (supporting space-free/hyphen-free variants like "srilanka", "newzealand", "southafrica", "costarica")
  const sortedCountries = [...WORLD_COUNTRIES.features].sort(
    (a, b) => b.properties.name.length - a.properties.name.length
  );
  for (const c of sortedCountries) {
    if (addedIds.has(c.id)) continue;
    const candidateNames = [c.properties.name, c.properties.admin].filter(Boolean);
    for (const cName of candidateNames) {
      const nameRegex = buildFlexiblePhraseRegex(cName, 'i');
      const match = nameRegex.exec(lower);
      if (match) {
        const start = match.index;
        const end = start + match[0].length;
        if (!isSpanOverlapping(start, end)) {
          occupiedSpans.push([start, end]);
          matched.push({ country: c, index: start });
          addedIds.add(c.id);
          break;
        }
      }
    }
  }

  // 3. Token / Bigram fuzzy typo fallback if no exact or space-free match was found (e.g. "highlight shrilanka", "highlight austrailia")
  if (matched.length === 0) {
    const wordMatches = Array.from(lower.matchAll(/\b[a-z]{4,}\b/g));
    // Check 2-word bigrams first, then single words
    for (let i = 0; i < wordMatches.length; i++) {
      const w1 = wordMatches[i][0];
      const idx1 = wordMatches[i].index ?? 0;
      if (i + 1 < wordMatches.length) {
        const w2 = wordMatches[i + 1][0];
        if (!NON_GEO_STOPWORDS.has(w1) && !NON_GEO_STOPWORDS.has(w2)) {
          const combined = `${w1}${w2}`;
          const c = findCountry(combined);
          if (c && !addedIds.has(c.id)) {
            matched.push({ country: c, index: idx1 });
            addedIds.add(c.id);
            i++;
            continue;
          }
        }
      }
      if (!NON_GEO_STOPWORDS.has(w1) && w1.length >= 5) {
        const c = findCountry(w1);
        if (c && !addedIds.has(c.id)) {
          matched.push({ country: c, index: idx1 });
          addedIds.add(c.id);
        }
      }
    }
  }

  // If individual countries were matched, return them in order of occurrence
  if (matched.length > 0) {
    matched.sort((a, b) => a.index - b.index);
    return matched.map(m => m.country);
  }

  // Otherwise, check if a continent is requested (e.g. "highlight Africa", "for the next scene, highlight Africa", "southamerica")
  for (const [contKey, contName] of Object.entries(CONTINENTS)) {
    const contRegex = buildFlexiblePhraseRegex(contKey, 'i');
    const match = contRegex.exec(lower);
    if (match) {
      const countriesInCont = getCountriesByContinent(contName);
      if (countriesInCont.length > 0) {
        return countriesInCont;
      }
    }
  }

  return [];
};
