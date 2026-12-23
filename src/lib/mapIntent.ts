/**
 * Shared map intent detection.
 *
 * Travel/path intent and country-boundary/highlight intent are deliberately
 * independent so a single map scene can contain both layers at once.
 */

const TRAVEL_PATTERN = /\b(?:route|routes|multiroute|multi-route|travel|traveling|travelling|journey|trip|path|paths|pathway|route animation|travel map|flight|flightpath|flight path|fly|flying|flyover|airplane|plane|jet|drone|helicopter|ship|shipping|boat|yacht|sailing|cruise|submarine|drive|driving|car|bike|motorcycle|bicycle|scooter|bus|truck|road trip|train|rail|transit|person|human|walker|walking|runner|running|hiker|hiking|animal|horse|camel|elephant|lion|tiger|dog|cat|bird|eagle|whale|dolphin|shark|rocket|destination|origin|departure|arrival|moving marker|moving dot|moving|move|goes?\s+from|going\s+from|animate(?:d)?\s+(?:route|path|journey)|from\s+.{1,120}\s+to\s+.{1,120})\b|(?:→|->|=>)/i;

const BOUNDARY_PATTERN = /\b(?:highlight|highlighting|highlighted|outline|outlining|outlined|border|borders|boundary|boundaries|territory|territories|shade|shaded|flag inside|put .*? flag|with .*? flag|country outline|country border|state outline|state border|province border|show .*? borders?|show .*? boundary|country highlight|state highlight|province highlight|highlight .*? country|highlight .*? state|highlight .*? province|outline .*? country|outline .*? state|fill .*? country|fill .*? state|shade .*? country|color .*? country|colour .*? country|join .*? countr|combine .*? countr|unify .*? countr|merge .*? countr)\b/i;

/** True when the prompt clearly describes geographic movement/path animation. */
export const hasTravelMapIntent = (text = ''): boolean => TRAVEL_PATTERN.test(String(text || ''));

/** True when the prompt explicitly asks for highlighting/boundary treatment. */
export const hasExplicitBoundaryIntent = (text = '') => BOUNDARY_PATTERN.test(String(text || ''));

/**
 * "Map of India" remains a valid country-map request, but a country name by
 * itself is never treated as a highlight request. Travel intent always wins.
 */
export const hasCountryMapFallbackIntent = (text = '', hasCountries = false): boolean => {
  if (!hasCountries || hasTravelMapIntent(text)) return false;
  return /\b(?:country|countries|nation|nations|territory|territories|map)\b/i.test(text);
};

/** Combined scenes contain both travel movement and an explicit highlight/boundary request. */
export const hasCombinedMapIntent = (text = '') =>
  hasTravelMapIntent(text) && hasExplicitBoundaryIntent(text);
