import { UserSettings, sanitizeUserApiKey } from './storage';
import { QualityLevel, shouldRunDirectorPass, getVerificationPasses, getRefinementRounds } from './qualityEngine';
import { getStyleById } from './styleEngine';
import { generateRealisticMapAnimation, isMapAnimationRequest, decideMapAnimationWithAI } from './mapAnimationEngine';
import { findLogoFromText, hasBrandOrLogoIntent } from './icons';
import { cleanAndParseJson } from './utils';
import { buildThreeJsStageHtml, normalizeThreeSceneDescriptor } from './threeSceneEngine';

export { cleanAndParseJson };

export class RateLimitError extends Error {
  currentModel: string;
  suggestedModel: string;
  serverMessage?: string;
  constructor(currentModel: string, suggestedModel = 'gemini-2.5-flash', serverMessage?: string) {
    super(`Rate limit reached for ${currentModel}.`);
    this.name = 'RateLimitError';
    this.currentModel = currentModel;
    this.suggestedModel = suggestedModel;
    this.serverMessage = serverMessage;
  }
}

// Helper to handle exponential backoff for API requests
export const fetchWithRetry = async (url: string, options: RequestInit, maxRetries = 2) => {
  for (let i = 0; i < maxRetries; i++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      if (!response.ok) {
        if (response.status === 429 && i < maxRetries - 1) {
          await new Promise((r) => setTimeout(r, Math.pow(2, i) * 1000 + 500));
          continue;
        }
        const errText = await response.text().catch(() => '');
        throw new Error(`API Error ${response.status}: ${errText || response.statusText}`);
      }
      return await response.json();
    } catch (e: any) {
      if (i === maxRetries - 1 || /API Error 5\d\d/i.test(e?.message)) throw e;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    } finally {
      clearTimeout(timeoutId);
    }
  }
};

export const getAspectRatioProfile = (ratio = '16:9') => {
  const profiles: Record<string, { width: number; height: number; orientation: string }> = {
    '16:9': { width: 1920, height: 1080, orientation: 'landscape' },
    '9:16': { width: 1080, height: 1920, orientation: 'portrait' },
    '1:1': { width: 1080, height: 1080, orientation: 'square' },
    '4:5': { width: 1080, height: 1350, orientation: 'portrait' },
    '4:3': { width: 1440, height: 1080, orientation: 'landscape' },
  };
  return profiles[ratio] || profiles['16:9'];
};

export const buildDeterministicDirectorBrief = (
  userPrompt = '',
  aspectRatioValue = '16:9',
  libraryAssetName: string | null = null,
  hasUploadedImage = false,
  isLogoAnimatorMode: boolean = false,
  isMapAnimatorMode: boolean = false
) => {
  const q = userPrompt.toLowerCase();
  const elements: any[] = [];
  const choreography: any[] = [];
  const textBehavior: any[] = [];
  let concept = 'semantic hero animation with a clear build, focal moment, and restrained loop';
  let assetStrategy = libraryAssetName
    ? `Use the exact ${libraryAssetName} library asset.`
    : (hasUploadedImage && isLogoAnimatorMode)
    ? 'CRITICAL: The logo is being drawn from scratch using SVG/HTML. Do not use ASSET_IMAGE_URL.'
    : hasUploadedImage
    ? 'CRITICAL: Must embed the uploaded asset with <img src="ASSET_IMAGE_URL" class="anim-target animera-asset" alt="Logo" />. Do NOT use placeholder shapes or random logos.'
    : (isMapAnimatorMode || /map|maps|flight|flyover|route|travel|gps|coordinates|globe|terrain|drone|satellite|carto/.test(q))
    ? (/\b(3d|3-d|three[\s-]?d|tilt|pitch|elevation)\b/i.test(q)
        ? 'CRITICAL: Render real 3D WebGL map using MapLibre GL JS with 3D perspective pitch (50-60°), CARTO vector tiles, flyTo camera flight, and glowing telemetry.'
        : 'CRITICAL: Render real 2D WebGL map using MapLibre GL JS with 2D perspective (top-down pitch 0 like classic MapGL), CARTO vector tiles, camera flight panning across coordinates, and glowing telemetry.')
    : 'Prefer HTML/CSS/SVG for the visual.';
  let camera = 'subtle scale-in with a stable center composition';
  let colors = 'Use a restrained modern palette with one accent color.';
  let loop = 'After the main action, settle into a subtle 4–6 second idle loop.';
  let duration = 4.5;

  if (hasUploadedImage) {
    concept = "hero presentation of the user's uploaded logo/graphic with clean focal entrance and smooth animation";
    elements.push({ id: 'uploaded_logo', type: 'user-uploaded-image', content: 'User Uploaded Logo', role: 'hero' });
    const isPop = /pop|scale|burst|jump|spring/.test(q);
    const isSpin = /spin|rotate|flip|turn|3d/.test(q);
    choreography.push(
      {
        beat: 1,
        time: '0.0-0.8s',
        action: isPop
          ? 'Punchy spring pop-in with slight overscale settle'
          : isSpin
          ? '3D spin entrance with perspective tilt'
          : 'Smooth cinematic reveal with subtle scale-up and fade-in',
        target: 'uploaded_logo',
        animation: isPop ? 'spring-pop' : isSpin ? 'spin-3d' : 'fade-scale-reveal',
        reason: 'establish the uploaded logo with high focal clarity',
      },
      {
        beat: 2,
        time: '0.8-2.2s',
        action: isPop
          ? 'Secondary pulse glow emphasizing the logo mark'
          : 'Gentle floating hero motion with soft shadow',
        target: 'uploaded_logo',
        animation: 'hero-accent',
        reason: 'pay off the primary interaction',
      },
      {
        beat: 3,
        time: '2.2-4.5s',
        action: 'Restrained idle breathing loop without distortion',
        target: 'uploaded_logo',
        animation: 'idle-loop',
        reason: 'maintain visual interest',
      }
    );
    camera = 'stable center focus';
    assetStrategy =
      'CRITICAL: Must embed the uploaded asset with <img src="ASSET_IMAGE_URL" class="anim-target animera-asset" alt="Logo" />. Do NOT use placeholder shapes or random logos.';
    duration = 4.0;
  } else if (/search|search bar|magnifying glass|find/.test(q)) {
    concept = 'search interaction: magnifying-glass seed transforms into a search field, then the query is entered progressively';
    elements.push({ id: 'search_icon', type: 'icon', content: 'magnifying glass', role: 'seed element' });
    elements.push({ id: 'search_bar', type: 'ui-search', content: 'search field', role: 'main container' });
    const typed =
      userPrompt.match(/[“”"']([^“”"']+)[“”"']/)?.[1] ||
      q.match(/(?:search|type|text|query)\s+(?:for\s+)?([a-z0-9][a-z0-9 _-]{1,30})/i)?.[1] ||
      'something';
    elements.push({ id: 'search_text', type: 'text', content: typed, role: 'typed query' });
    choreography.push(
      { beat: 1, time: '0.0-0.45s', action: 'Show only the magnifying glass with a tiny hero pop', target: 'search_icon', animation: 'scale-pop', reason: 'establish the search metaphor before revealing the field' },
      { beat: 2, time: '0.35-1.05s', action: 'Expand the search icon horizontally into the rounded search field', target: 'search_icon + search_bar', animation: 'morph-expand', reason: 'the icon becomes the container instead of appearing as an unrelated object' },
      { beat: 3, time: '0.95-2.2s', action: `Type “${typed}” one character at a time with a visible caret`, target: 'search_text', animation: 'type-on', reason: 'typed content should feel entered, not pre-rendered' },
      { beat: 4, time: '2.2-3.3s', action: 'Briefly settle the completed field with a small focus glow and cursor blink', target: 'search_bar + search_text', animation: 'focus-settle', reason: 'give the completed interaction a clear payoff' }
    );
    textBehavior.push({ target: 'search_text', behavior: `hidden at start; reveal character-by-character for “${typed}” with steps() and caret blink` });
    camera = 'very subtle push-in during field expansion, then hold steady';
    colors = 'clean neutral UI, bright focus accent, high-contrast text';
    duration = 3.8;
  } else if (/card|cards|box|boxes|contact|number|bank|panel|tile/.test(q)) {
    concept = 'coherent grouped UI elements establish together, then separate/rearrange with readable staggered 3D motion';
    elements.push({ id: 'grouped_ui', type: 'cards', content: userPrompt, role: 'primary visual group' });
    choreography.push(
      { beat: 1, time: '0.0-0.6s', action: 'Bring the group in together as one visual system', target: 'grouped_ui', animation: 'group-pop', reason: 'establish the relationship between the elements first' },
      { beat: 2, time: '0.5-1.4s', action: 'Stagger each card a fraction of a second apart with depth', target: 'grouped_ui', animation: 'staggered-3d-pop', reason: 'create hierarchy without making the cards feel independent from the start' },
      { beat: 3, time: '1.25-2.25s', action: 'Move each card to a distinct bounded destination inside the safe area', target: 'grouped_ui', animation: 'bounded-3d-orbit', reason: 'separation communicates organization and remains inside the frame' },
      { beat: 4, time: '2.25-3.4s', action: 'Settle cards with restrained float and soft depth', target: 'grouped_ui', animation: 'idle-float', reason: 'maintain life without distracting from the message' }
    );
    camera = 'slight dolly-back as the cards separate; keep all destinations inside 8% safe margins';
  } else if (/eye|eyeball|pupil|iris|peep|blink|look/.test(q)) {
    const isExplicitPair = /\b(two|both|pair|couple|2)\s+eyes?\b/i.test(userPrompt);
    const hasBrand = libraryAssetName || (hasBrandOrLogoIntent(userPrompt) && findLogoFromText(userPrompt));
    const brandName = libraryAssetName || (hasBrand ? findLogoFromText(userPrompt)?.name : null) || 'brand logo';
    concept = !isExplicitPair
      ? 'single focal eye with internal dynamic eyeball tracking the moving brand mark'
      : 'symmetrical expressive eyes tracking the moving brand mark';
    elements.push({
      id: 'eye_container',
      type: 'character-eye',
      content: !isExplicitPair ? '1 single central eye structure (never duplicated)' : 'pair of eyes',
      role: 'focal observer'
    });
    elements.push({ id: 'eyeball', type: 'pupil', content: '1 moving pupil/eyeball inside the eye', role: 'tracker' });
    if (hasBrand) {
      elements.push({ id: 'brand_logo', type: 'exact-brand-asset', content: brandName, role: 'moving target' });
    }
    choreography.push(
      { beat: 1, time: '0.0-0.8s', action: 'Single eye opens wide with dynamic pupil entrance', target: 'eye_container + eyeball', animation: 'eye-open', reason: 'establish single focal character' },
      { beat: 2, time: '0.7-3.4s', action: hasBrand ? `Single eyeball moves fluidly inside the eye following the moving ${brandName}` : 'Eyeball looks around dynamically with smooth tracking', target: hasBrand ? 'eyeball + brand_logo' : 'eyeball', animation: 'pursuit-tracking', reason: 'execute user interaction' },
      { beat: 3, time: '3.4-4.5s', action: 'Restrained settle with natural idle movement', target: 'eye_container', animation: 'idle-settle', reason: 'clean loop' }
    );
    assetStrategy = hasBrand ? `Use exact ${brandName} geometry ONLY ONCE in the animated target. Zero static duplicates.` : 'Pure SVG/HTML for the eye.';
    duration = 4.5;
  } else if (/\b(man|person|character|dancer|singer|performer|speaker|standup|actor|musician|presenter)\b/i.test(q) || (/\b(stage|podium|spotlight)\b/i.test(q) && !hasBrandOrLogoIntent(userPrompt))) {
    concept = 'expressive animated character on stage with dynamic spotlights, atmospheric lighting, and fluid character motion';
    elements.push({ id: 'stage_environment', type: 'stage-lighting', content: 'stage floor with dynamic spotlight cone and atmospheric glow', role: 'environment' });
    elements.push({ id: 'character_figure', type: 'animated-character', content: userPrompt, role: 'hero character' });
    choreography.push(
      { beat: 1, time: '0.0-0.9s', action: 'Overhead spotlight sweeps across stage and locks onto the character', target: 'stage_environment', animation: 'spotlight-sweep', reason: 'focus audience attention on the stage' },
      { beat: 2, time: '0.8-2.6s', action: 'Character performs dynamic lifelike animation (gestures, standing, dancing or speaking)', target: 'character_figure', animation: 'character-performance', reason: 'bring the character to life on stage' },
      { beat: 3, time: '2.5-4.5s', action: 'Subtle breathing and natural posture idle loop under the spotlight glow', target: 'character_figure', animation: 'idle-loop', reason: 'maintain stage presence' }
    );
    camera = 'smooth subtle push-in toward the performer on stage';
    colors = 'cinematic dark stage (#0b0f19) with vibrant spotlight glow (#38bdf8 / #818cf8)';
    duration = 4.5;
  } else if (libraryAssetName || (hasBrandOrLogoIntent(userPrompt) && (findLogoFromText(userPrompt) || /shopify|instagram|google|apple|github|stripe|spotify|figma|notion|chatgpt|openai|claude/.test(q)))) {
    const brandName = libraryAssetName || findLogoFromText(userPrompt)?.name || 'detected brand';
    concept = 'premium exact-brand reveal with an elegant construction/draw-on entrance followed by a subtle hero loop';
    elements.push({ id: 'brand', type: 'exact-brand-asset', content: brandName, role: 'hero' });
    choreography.push(
      { beat: 1, time: '0.0-1.25s', action: 'Reveal/build the exact logo geometry', target: 'brand', animation: 'mask-draw-reveal', reason: 'make the logo feel constructed instead of simply appearing' },
      { beat: 2, time: '1.15-1.9s', action: 'Give the finished mark a restrained hero lift', target: 'brand', animation: 'hero-settle', reason: 'create a focal payoff' },
      { beat: 3, time: '2.0-4.5s', action: 'Subtle float/glow that never changes the logo geometry', target: 'brand', animation: 'premium-idle', reason: 'keep the frame alive without looking gimmicky' }
    );
    camera = 'slow 2% push-in then hold';
    assetStrategy = `Use the exact ${brandName} asset; do not redraw or approximate it.`;
    duration = 4.5;
  } else if (/counter|count|number|stat|percent|100|metric/.test(q)) {
    concept = 'data reveal: establish the metric container, count the number upward, then highlight the final value';
    elements.push({ id: 'metric', type: 'data-card', content: userPrompt, role: 'primary metric' });
    choreography.push(
      { beat: 1, time: '0.0-0.6s', action: 'Pop in the metric container and label', target: 'metric', animation: 'spring-rise', reason: 'establish context before the number changes' },
      { beat: 2, time: '0.45-1.8s', action: 'Count the main value progressively', target: 'metric', animation: 'count-up', reason: 'numeric change should be perceived as data arriving' },
      { beat: 3, time: '1.7-2.5s', action: 'Briefly emphasize the completed value', target: 'metric', animation: 'micro-glow', reason: 'signal the final result' },
      { beat: 4, time: '2.5-4.2s', action: 'Settle into a restrained idle state', target: 'metric', animation: 'idle-float', reason: 'avoid a static dead frame' }
    );
    duration = 4.2;
  } else if (isMapAnimatorMode || /map|maps|flight|flyover|route|travel|gps|coordinates|globe|terrain|drone|satellite|carto/.test(q)) {
    const is3D = /\b(3d|3-d|three[\s-]?d|tilt|pitch|elevation)\b/i.test(q);
    const durMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:seconds|second|secs|sec|s\b)/i);
    duration = durMatch ? Math.max(2, Math.min(60, parseFloat(durMatch[1]))) : 12.0;
    concept = is3D
      ? 'realistic 3D GPU-accelerated MapLibre map animation with dynamic vector tiles, cinematic 3D camera flythrough, and smooth camera path'
      : 'realistic 2D GPU-accelerated MapLibre map animation with dynamic vector tiles, smooth 2D camera panning, and clean vector route';
    elements.push({ id: 'map_viewport', type: 'maplibre-webgl', content: userPrompt, role: 'primary stage' });
    choreography.push(
      { beat: 1, time: '0.0-1.2s', action: is3D ? 'Initialize clean 3D map viewport with 50-60° perspective pitch' : 'Initialize clean 2D map viewport with 0° pitch (top-down 2D perspective)', target: 'map_viewport', animation: 'stage-establish', reason: 'set real geographic spatial context' },
      { beat: 2, time: `1.0-${(duration - 1.5).toFixed(1)}s`, action: 'Execute camera flight across coordinates with dynamic route line glow and camera movement', target: 'map_viewport', animation: 'camera-flyto', reason: 'take viewer along the flight path with smooth camera movement' },
      { beat: 3, time: `${(duration - 1.5).toFixed(1)}-${duration.toFixed(1)}s`, action: 'Settle on destination coordinates smoothly', target: 'map_viewport', animation: 'destination-settle', reason: 'conclude travel sequence with clean resolution' }
    );
    camera = is3D
      ? '3D drone camera swoop starting from high altitude and easing smoothly into destination streetscape with 60° pitch'
      : '2D top-down camera flight panning smoothly from origin to destination coordinates with dynamic zoom and 0° pitch';
    colors = 'high-contrast dark-mode vector basemap with neon cyan route glow (#00F0FF) and emerald destination marker';
    assetStrategy = is3D
      ? 'Render real 3D WebGL map via MapLibre GL JS using free CARTO vector basemap tiles with 3D elevation pitch (zero API keys required).'
      : 'Render real 2D WebGL map via MapLibre GL JS using free CARTO vector basemap tiles with 2D perspective pitch: 0 (zero API keys required).';
  } else {
    elements.push({ id: 'hero', type: 'semantic-subject', content: userPrompt, role: 'hero subject' });
    choreography.push(
      { beat: 1, time: '0.0-0.8s', action: 'Reveal the subject with anticipation and depth', target: 'hero', animation: 'semantic-reveal', reason: 'establish the subject rather than dropping it fully visible on frame 1' },
      { beat: 2, time: '0.7-1.7s', action: 'Give the subject one meaningful hero action inferred from its semantics', target: 'hero', animation: 'subject-specific-action', reason: 'motion should communicate what the object is' },
      { beat: 3, time: '1.7-4.5s', action: 'Settle into a subtle loop', target: 'hero', animation: 'restrained-idle', reason: 'keep the composition alive without generic bouncing' }
    );
  }

  return {
    visualConcept: concept,
    elements,
    choreography,
    textBehavior,
    composition: `Centered cinematic composition for ${aspectRatioValue} with an 8% safe area.`,
    colorDirection: colors,
    cameraDirection: camera,
    loopBehavior: loop,
    assetStrategy,
    duration,
  };
};

// Generic caller that routes to either Gemini, OpenAI, or Claude based on user settings
export const callAICompletion = async (
  settings: UserSettings,
  systemInstruction: string,
  userMessage: string,
  imageUrl?: string | null
): Promise<string> => {
  const userGeminiKey = sanitizeUserApiKey(settings?.geminiKey);
  const userOpenaiKey = sanitizeUserApiKey(settings?.openaiKey);
  const userClaudeKey = sanitizeUserApiKey(settings?.claudeKey);

  // Strictly prioritize the provider for which the user entered an API key in Profile settings
  let provider = settings?.selectedProvider || 'gemini';
  if (provider === 'gemini' && !userGeminiKey) {
    if (userOpenaiKey) provider = 'openai';
    else if (userClaudeKey) provider = 'claude';
  } else if (provider === 'openai' && !userOpenaiKey) {
    if (userGeminiKey) provider = 'gemini';
    else if (userClaudeKey) provider = 'claude';
  } else if (provider === 'claude' && !userClaudeKey) {
    if (userGeminiKey) provider = 'gemini';
    else if (userOpenaiKey) provider = 'openai';
  }

  let openaiMessageContent: any[] = [{ type: 'text', text: userMessage }];
  let claudeMessageContent: any[] = [{ type: 'text', text: userMessage }];
  let geminiParts: any[] = [{ text: userMessage }];

  // Only attach raster images (PNG, JPEG, WebP, etc.) with valid base64 encoding to multimodal vision APIs.
  // Never send SVG data URIs, URL-encoded strings, or non-raster MIME types to Gemini inlineData (which causes HTTP 400).
  if (
    imageUrl &&
    typeof imageUrl === 'string' &&
    imageUrl.startsWith('data:image/') &&
    !imageUrl.includes('svg+xml') &&
    imageUrl.includes(';base64,')
  ) {
    const rawMime = imageUrl.slice(5).split(';')[0].toLowerCase();
    const base64Data = imageUrl.split(';base64,')[1];
    const validMimes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/heic', 'image/heif'];

    if (base64Data && validMimes.includes(rawMime) && !base64Data.includes('%')) {
      const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;

      openaiMessageContent.push({
        type: 'image_url',
        image_url: { url: imageUrl },
      });

      claudeMessageContent.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: normalizedMime,
          data: base64Data,
        }
      });

      geminiParts.push({
        inlineData: {
          mimeType: normalizedMime,
          data: base64Data
        }
      });
    }
  }

  // 1. OpenAI ChatGPT
  if (provider === 'openai' && userOpenaiKey) {
    const rawModel = settings?.selectedModel || settings?.selectedGeminiModel || 'gpt-4o';
    const openaiModel = rawModel.startsWith('gpt-') || rawModel.startsWith('o1') || rawModel.startsWith('o3') || rawModel.startsWith('o4') ? rawModel : 'gpt-4o';
    // o-series are reasoning models (no system role, no temperature); gpt-* including gpt-6 are standard chat
    const isReasoningModel = openaiModel.startsWith('o1') || openaiModel.startsWith('o3') || openaiModel.startsWith('o4');

    const bodyPayload: any = {
      model: openaiModel,
      messages: [
        { role: isReasoningModel ? 'user' : 'system', content: isReasoningModel ? `SYSTEM DIRECTIVE:\n${systemInstruction}` : systemInstruction },
        { role: 'user', content: openaiMessageContent },
      ],
      response_format: { type: 'json_object' },
    };
    if (!isReasoningModel) {
      bodyPayload.temperature = 0.7;
    }

    const response = await fetchWithRetry('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userOpenaiKey}`,
      },
      body: JSON.stringify(bodyPayload),
    });
    const content = response.choices?.[0]?.message?.content;
    if (!content) throw new Error(`OpenAI (${openaiModel}) returned an empty response.`);
    return content;
  }

  // 2. Anthropic Claude
  if (provider === 'claude' && userClaudeKey) {
    const rawModel = settings?.selectedModel || settings?.selectedGeminiModel || 'claude-opus-5-5';
    let claudeModel = rawModel;
    // New-gen models pass through directly; legacy aliases get mapped to dated API IDs
    if (
      rawModel === 'claude-opus-5-5' ||
      rawModel === 'claude-sonnet-4-5' ||
      rawModel === 'claude-haiku-3-5'
    ) {
      claudeModel = rawModel; // valid current API IDs — pass through as-is
    } else if (rawModel.includes('3-7-sonnet') || rawModel.includes('3.7')) {
      claudeModel = 'claude-3-7-sonnet-20250219';
    } else if (rawModel.includes('3-5-sonnet') || rawModel.includes('3.5')) {
      claudeModel = 'claude-3-5-sonnet-20241022';
    } else if (rawModel.includes('haiku')) {
      claudeModel = 'claude-3-5-haiku-20241022';
    }
    // Any unrecognised model string is passed through directly to Anthropic's API

    const response = await fetchWithRetry('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': userClaudeKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: claudeModel,
        max_tokens: 4096,
        system: systemInstruction + '\nYou must respond ONLY with valid JSON, enclosed in curly braces {}. Do not include markdown codeblocks or conversational text.',
        messages: [{ role: 'user', content: claudeMessageContent }],
        temperature: 0.7,
      }),
    });
    const textPart = response.content?.find((c: any) => c.type === 'text');
    let text = textPart?.text || '';
    text = text.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    if (!text) throw new Error(`Claude (${claudeModel}) returned an empty response.`);
    return text;
  }

  // 3. Google Gemini:
  // Strictly prioritize the user's Profile API key (userGeminiKey) over any environment variable key!
  const envFallbackKey = sanitizeUserApiKey(
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    (typeof process !== 'undefined' && (process.env.GEMINI_API_KEY || process.env.API_KEY)) ||
    ''
  );
  const geminiKey = userGeminiKey || envFallbackKey;

  if (!geminiKey) {
    throw new Error('No API key configured. Please click the Profile button in the top-right corner and enter your API Key.');
  }

  let rawTargetModel = settings?.selectedModel || settings?.selectedGeminiModel || 'gemini-2.5-pro';
  // Pass through preview/experimental models directly; they'll get a clear API error if unsupported
  const targetModel = rawTargetModel;
  const suggestedAlternative = targetModel === 'gemini-2.5-pro' ? 'gemini-2.5-flash' : 'gemini-2.5-pro';

  const isRateLimit = (status: number, message: string) => {
    const m = (message || '').toLowerCase();
    return (
      status === 429 ||
      m.includes('rate limit') ||
      m.includes('resource_exhausted') ||
      m.includes('quota exceeded') ||
      m.includes('too many requests')
    );
  };

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${geminiKey}`;
    const payload = {
      contents: [{ role: 'user', parts: geminiParts }],
      systemInstruction: { parts: [{ text: systemInstruction }] },
      generationConfig: { responseMimeType: 'application/json' },
    };

    let res: Response | null = null;
    let lastErrMsg = '';
    const maxAttempts = 4;
    // Exponential backoff delays in ms — gives rate limit windows time to reset
    const retryDelays = [0, 3000, 8000, 15000];

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      if (attempt > 0) {
        const delay = retryDelays[attempt] || 5000;
        console.warn(`[Animera AI] Retry attempt ${attempt}/${maxAttempts - 1} for ${targetModel} — waiting ${delay / 1000}s...`);
        await new Promise((r) => setTimeout(r, delay));
      }

      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        break;
      }

      const errBody: any = await res.json().catch(() => ({}));
      lastErrMsg = errBody?.error?.message || `HTTP ${res.status}`;

      if (isRateLimit(res.status, lastErrMsg)) {
        if (attempt < maxAttempts - 1) {
          console.warn(`[Animera AI] 429 rate limit received for ${targetModel}. Will retry after backoff...`);
          continue;
        }
        throw new RateLimitError(targetModel, suggestedAlternative, lastErrMsg);
      }

      if (res.status === 400 && /api[\s_-]?key/i.test(lastErrMsg)) {
        throw new Error(`Invalid Gemini API Key (${lastErrMsg}). Please check your API key in Profile settings.`);
      }
      throw new Error(`Gemini API error (${res.status}): ${lastErrMsg}`);
    }

    if (res && res.ok) {
      const result = await res.json();
      const rawJson = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawJson) {
        return rawJson;
      }
      if (result?.error) {
        const msg = result.error.message || `Error from ${targetModel}`;
        if (isRateLimit(result.error.code || 0, msg)) {
          throw new RateLimitError(targetModel, suggestedAlternative, msg);
        }
        throw new Error(msg);
      }
    }
  } catch (err: any) {
    if (err instanceof RateLimitError || err?.name === 'RateLimitError') {
      throw err;
    }
    if (/Invalid Gemini API Key/i.test(err?.message || '')) {
      throw err;
    }

    // Fallback to local Vite/Express /api/ai/completion middleware if direct browser call couldn't reach endpoint
    try {
      const proxyRes = await fetch('/api/ai/completion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'gemini',
          model: targetModel,
          customKey: userGeminiKey,
          systemInstruction,
          userMessage,
          imageUrl,
        }),
      });
      if (proxyRes.ok) {
        const proxyData = await proxyRes.json();
        if (proxyData?.result) return proxyData.result;
        if (proxyData?.rateLimit) {
          throw new RateLimitError(targetModel, suggestedAlternative);
        }
      } else {
        const proxyErr = await proxyRes.json().catch(() => ({}));
        if (isRateLimit(proxyRes.status, proxyErr?.error || '')) {
          throw new RateLimitError(targetModel, suggestedAlternative);
        }
      }
    } catch (proxyError: any) {
      if (proxyError instanceof RateLimitError || proxyError?.name === 'RateLimitError') {
        throw proxyError;
      }
    }

    throw err;
  }

  throw new Error(`Could not generate animation using ${targetModel}.`);
};

export const createAnimationDirectorBrief = async (
  userPrompt: string,
  aspectRatioValue = '16:9',
  libraryAssetName: string | null = null,
  hasUploadedImage = false,
  settings: UserSettings,
  isLogoAnimatorMode: boolean = false,
  isMapAnimatorMode: boolean = false
) => {
  const imageRule = (hasUploadedImage && isLogoAnimatorMode)
    ? '- If the user provided an image or logo, the hero subject is the logo itself, which WILL BE REDRAWN FROM SCRATCH using SVG/HTML. Do NOT enforce using the uploaded image asset.'
    : '- If the user provided an image or logo (USER PROVIDED IMAGE: YES), the hero subject MUST be the uploaded image asset (id: "uploaded_logo", type: "user-uploaded-image"). Never substitute with a generic or random brand!';

  const systemPrompt = `You are the CREATIVE DIRECTOR for an AI motion-design editor. Your job is to turn a short human description into a specific visual choreography BEFORE any HTML/CSS is written.

The human will often give very short prompts because they expect the app to think for them. Never make them specify animation mechanics.

DIRECTOR RULES:
- Infer intent, not merely literal objects.
- EXACT QUANTITY & SINGULAR INTENT DISCIPLINE:
  * When the user's prompt uses singular phrasing ("a [noun]", "an [noun]", "one [noun]", "single [noun]" such as "a eyes", "an eye", "a character", "a ball", "a logo"), direct EXACTLY ONE instance of that element.
  * NEVER duplicate, mirror, or direct pairs (e.g. do NOT create two eyes when a single eye is requested). When the user says "make a eyes inside it a moving eyeball", direct ONE eye with ONE moving eyeball inside it!
- COMPLETE ELEMENT COVERAGE:
  * Extract EVERY specific character, object, vehicle, tool, prop, or particle mentioned in the user prompt into the "elements" array.
  * Never drop secondary items. If user asked for multiple objects or actors interacting, each one must be directed and choreographed with purposeful motion beats!
- ZERO STATIC DUPLICATES & SINGLE LOGO RULE:
  * When an animated brand logo is requested, direct ONLY ONE instance of that brand logo.
  * The brand logo is the moving object itself. Zero static corner marks, zero duplicate badges.
  * ONLY direct a brand logo animation if the user explicitly requested a brand logo/icon/emblem (e.g. "nike logo", "apple brand icon") or if a brand asset is explicitly selected. When the user asks for a character, person, object, or scene (e.g. "a man standing in stage", "man walking", "dog running"), NEVER substitute with a corporate logo (such as MAN trucks); direct the actual character/person/scene!
${imageRule}
- For Map / Route / Travel / Flight / Geography requests (or when Map Animator mode is active): Direct a realistic MapLibre GL sequence with GPU-accelerated CARTO vector basemap tiles (zero API keys required). DEFAULT TO 2D PERSPECTIVE (pitch: 0, top-down orthographic view like standard MapGL) unless the user explicitly requests 3D (pitch 50-60°). The camera movement (panning across coordinates and zoom) must remain active and smooth in both 2D and 3D.
- Decide what the viewer should see first, second, and third.
- Every new scene must have a meaningful entrance, a focal action, and a controlled settle/loop.
- Use 2-5 motion beats when appropriate. Do not make everything move at once.
- Prefer semantic motion: the shape of the motion should explain the meaning of the object.
- UI/search elements should behave like real UI. Example: a search field naturally starts with a magnifying glass, expands, query types letter-by-letter, then caret settles.
- Logos should use exact brand assets when available, or the uploaded asset when provided.
- Respect the requested aspect ratio ${aspectRatioValue} and an 8% safe area.
- TARGET CANVAS: ${getAspectRatioProfile(aspectRatioValue).width}x${getAspectRatioProfile(aspectRatioValue).height}px (${getAspectRatioProfile(aspectRatioValue).orientation}).

Return ONLY valid JSON with this shape:
{
  "visualConcept": "...",
  "elements": [{"id":"...","type":"...","content":"...","role":"..."}],
  "choreography": [
    {"beat":1,"time":"0.0-0.7s","action":"...","target":"...","animation":"...","reason":"..."}
  ],
  "textBehavior": [{"target":"...","behavior":"..."}],
  "composition": "...",
  "colorDirection": "...",
  "cameraDirection": "...",
  "loopBehavior": "...",
  "assetStrategy": "...",
  "duration": 4.5
}`;

  const imageMandate = (hasUploadedImage && isLogoAnimatorMode)
    ? 'YES (MANDATORY: Recreate the logo from scratch, DO NOT use ASSET_IMAGE_URL unless impossible)'
    : hasUploadedImage 
    ? 'YES (MANDATORY: Animate the user\'s uploaded image/logo)' 
    : 'NO';

  const userMessage = `USER REQUEST:\n"${userPrompt}"\n\nTARGET ASPECT RATIO: ${aspectRatioValue}\nTARGET CANVAS: ${getAspectRatioProfile(aspectRatioValue).width}x${getAspectRatioProfile(aspectRatioValue).height}px (${getAspectRatioProfile(aspectRatioValue).orientation})\nUSER PROVIDED IMAGE: ${imageMandate}\nSELECTED BRAND ASSET: ${libraryAssetName || 'NONE'}`;

  const rawJson = await callAICompletion(settings, systemPrompt, userMessage);
  return cleanAndParseJson(rawJson);
};

export const analyzeAndPlanAnimation = async (
  userPrompt: string,
  hasUploadedImage: boolean,
  refinementContext: any = null,
  libraryAssetName: string | null = null,
  aspectRatioValue = '16:9',
  backgroundInfo: any = null,
  refinementIntent = 'edit',
  settings: UserSettings,
  projectMemory?: { summary: string },
  isLogoAnimatorMode: boolean = false,
  uploadedImageUrl?: string | null,
  isMapAnimatorMode: boolean = false,
  animationStyle: string = 'motion-graphic',
  customStyleDescription: string = '',
  qualityLevel: QualityLevel = 'standard'
) => {
  const refinement = !!refinementContext;
  const selectedStyle = getStyleById(animationStyle);
  const isThreeDStyle = selectedStyle?.engine === '3d-threejs';
  let directorBrief: any = null;

  // ── Quality Gate: Director Pass ──────────────────────────────────────────
  // Low quality skips the director brief to save tokens & time.
  const runDirector = !refinement
    ? shouldRunDirectorPass(qualityLevel)
    : refinementIntent === 'append';

  if (runDirector) {
    try {
      directorBrief = await createAnimationDirectorBrief(userPrompt, aspectRatioValue, libraryAssetName, hasUploadedImage, settings, isLogoAnimatorMode, isMapAnimatorMode);
    } catch (directorError: any) {
      if (directorError instanceof RateLimitError || directorError?.name === 'RateLimitError') {
        throw directorError;
      }
      console.warn('Creative Director pass failed; using deterministic semantic brief.', directorError);
      directorBrief = buildDeterministicDirectorBrief(userPrompt, aspectRatioValue, libraryAssetName, hasUploadedImage, isLogoAnimatorMode, isMapAnimatorMode);
    }
  }

  // ── Quality Level Header ─────────────────────────────────────────────────
  const qualityHeader = qualityLevel !== 'standard'
    ? `\n🎯 QUALITY LEVEL: ${qualityLevel.toUpperCase()}${
        qualityLevel === 'low'
          ? ' — Prioritize speed. One clean pass. Focus on core visual correctness.'
          : qualityLevel === 'verified'
          ? ' — Extra polish required. Every element must be fully animated, centered, and visually cohesive. No placeholder or broken elements.'
          : qualityLevel === 'ultra'
          ? ' — MAXIMUM QUALITY. Production-ready output. Every animation beat must be meaningful. Rich details, smooth easing, professional-grade output. No compromises.'
          : ''
      }\n`
    : '';

  const systemPrompt = `You are a world-class AI Animation Director and motion engineer for a video editor.
${qualityHeader}
NON-NEGOTIABLE PRODUCT BEHAVIOR:
- The human prompt is an INTENT. Infer missing animation mechanics yourself.
- Every NEW request must result in a polished, visually intentional ANIMATION with keyframe motion.
- NEVER simply create a static object.
- Follow the DIRECTOR BRIEF as choreography.
- Use polished cubic-bezier/spring-like easing, anticipation, and staggered delays.
- Target aspect ratio: ${aspectRatioValue}.
- Target canvas: ${getAspectRatioProfile(aspectRatioValue).width}x${getAspectRatioProfile(aspectRatioValue).height}px.
- Use relative percentages (%, flex/grid, clamp()) so elements fit cleanly inside the safe margins.
- Prefer HTML/CSS/SVG for UI, text, cards, icons, diagrams and simple shapes.
- When an exact brand logo is used, keep LIBRARY_ASSET_SVG or .library-asset in the markup.
- Never create subtitles, captions, title cards, UI panels, character sheets, cast lineups, or pose grids. The rendered animation itself is the only visual output. Only add on-screen words when the user's prompt explicitly asks for them.
- Keep text to zero by default. Tell the story through character actions, objects, environment, lighting, and camera movement.
- For image requests: If image generation is enabled, set requiresImageGeneration=true and imageGenPrompt with concise subject description. Otherwise set requiresImageGeneration=false.
- CRITICAL POSITIONING & ANTI-DRIFT MANDATE (NEVER LET ELEMENTS DRIFT TO TOP-LEFT (0, 0)):
  * Elements MUST be explicitly centered in the canvas. The root stage is a flex centering container.
  * If using 'position: absolute', you MUST provide explicit centering coordinates: e.g. 'top: 50%; left: 50%; transform: translate(-50%, -50%);' or 'inset: 0; margin: auto;'. NEVER declare 'position: absolute' without top/left or inset coordinates, as this causes elements to drift to the top-left (0, 0) corner!
  * If an element uses 'transform: translate(-50%, -50%)' for centering, EVERY @keyframes rule modifying transform on that element MUST preserve 'translate(-50%, -50%)' in all keyframe steps (0%, 50%, 100%) so the animation does not remove the centering offset and yank the element to the top-left!

CRITICAL RULE FOR ASSETS & LOGOS:
- When hasUploadedImage is true or refinementContext.hasAsset is true (a user uploaded file exists):
  1. The HTML MUST use: <img src="ASSET_IMAGE_URL" class="anim-target animera-asset" alt="Uploaded Logo" /> (wrapped in a .anim-wrapper or .logo-container).
  2. NEVER generate random synthetic placeholder icons when an uploaded user image asset is present.
  3. The CSS keyframes and animation classes MUST target this <img src="ASSET_IMAGE_URL"> (.anim-target, .animera-asset) or its container.
  4. Sizing: display: block; object-fit: contain; max-width: 65%; max-height: 65%; margin: auto; filter: drop-shadow(0 15px 30px rgba(0,0,0,0.35)).
- When an exact brand logo is specified (e.g. libraryAssetName: "${libraryAssetName || 'Brand'}"):
  1. The exact brand logo will be injected into LIBRARY_ASSET_SVG.
  2. Keep LIBRARY_ASSET_SVG inside your animated logo container element: e.g. <div class="floating-logo anim-target animera-asset brand-logo">LIBRARY_ASSET_SVG</div>.
  3. NEVER invent placeholder file names (such as "logo.png" or "chatgpt.png").
  4. SINGLE LOGO RULE: Output LIBRARY_ASSET_SVG ONLY ONCE in the animated element. NEVER create a second static logo, corner watermark, or duplicate badge!
- When NO uploaded image and NO exact brand library asset is present:
  1. NEVER output <img src="ASSET_IMAGE_URL"> or unresolvable <img> tags.
  2. NEVER inject unrequested brand logos, corporate icons, or synthetic emblems.
  3. Draw characters, objects, people, nature, machines, and UI elements directly using inline <svg viewBox="0 0 ..."> or styled HTML/CSS elements with kinetic animation!

CRITICAL RULE FOR COMPLETE ELEMENT COVERAGE & USER INTENT:
- MANDATORY INCLUSION OF ALL REQUESTED ELEMENTS:
  1. Carefully read the user's prompt and extract EVERY specific character, object, instrument, particle, text label, interaction, and visual detail mentioned.
  2. If the user mentions multiple distinct items (e.g. "a cat chasing a ball under a lamp post" or "a character with a laptop and coffee with steam rising"), ALL of those items MUST be present in the HTML/SVG markup. Do NOT omit any requested object or substitute it with an abstraction.
  3. Every requested element must participate in the scene's visual choreography and have dedicated CSS classes and animation properties.
  4. Never skip secondary objects (e.g. if a prompt asks for "smoke", "stars", "shadow", "sparkles", or "steering wheel", draw and animate them).

CRITICAL RULE FOR EXACT QUANTITY & SINGULAR INTENT:
- QUANTITY & SINGULAR DISCIPLINE:
  1. Strictly respect requested quantities. When the user uses singular phrasing (e.g. "a eye", "an eye", "one eye", "a character", "a logo", "a ball", "a circle"), you MUST generate EXACTLY ONE single instance of that object in the DOM.
  2. NEVER double, mirror, or generate pairs of objects (such as two eyes) unless the user explicitly requested "two", "both", or "a pair". For example, "make a eyes inside it a moving eyeball" specifies ONE eye with ONE moving eyeball inside it!
  3. When an eye with an eyeball is requested, draw a single eye container (e.g. <div class="eye-outer">...</div> or <svg viewBox="0 0 400 240">) with ONE internal moving pupil/eyeball element (<div class="eyeball">...</div>) that animates dynamically according to the prompt (e.g. following the logo).
  4. ZERO UNREQUESTED DUPLICATES: Never add secondary decorative duplicates, extra floating copies, or unrequested corner elements.

CRITICAL RULE FOR MAP ANIMATIONS:
- Map animations are handled by the dedicated 3-Layer Map Animation Engine (animera-map-stage).
- If you are ever refining a scene that contains GeoJSON country/state boundaries or SVG map paths, NEVER replace or simplify existing high-precision GeoJSON polygon coordinate arrays or detailed SVG map paths with rough hand-drawn polygon approximations. Preserve the exact coordinate arrays and update only the requested color/stroke/fill properties.

${
  refinement
    ? `REFINEMENT / CONTINUATION MODE — ${refinementIntent.toUpperCase()}.
- The CURRENT ANIMATION is the foundation.
${
  refinementIntent === 'append'
    ? `CRITICAL APPEND TIMELINE RULES:
- The user is asking to continue the timeline into the next scene or transformation (using phrases like "after that", "next", "then", "continue").
- The previous animation scene (${refinementContext.animationTitle || 'Scene 1'}, duration: ${refinementContext.duration || 4}s) is ALREADY locked and saved. It will play first in the timeline!
- CRITICAL CONTINUITY RULE: If objects from the previous scene continue into this scene (e.g. characters, plants, lab equipment), you MUST reuse the EXACT HTML structure, shapes, div nesting, classes, inline SVG strings, and CSS property definitions from the Previous Scene. Do NOT reinvent the shape, scale, color, or design of existing objects. Copy them and animate only the properties needed for the new action.
- If the previous scene used an image asset (${refinementContext.hasAsset ? 'YES' : 'NO'}), ${refinementContext.hasAsset ? 'continue using <img src="ASSET_IMAGE_URL" class="anim-target animera-asset" alt="Logo" /> in the next scene!' : 'DO NOT use <img src="ASSET_IMAGE_URL"> or any image tags! Continue using pure HTML/CSS/SVG.'}
- Use scoped class names and distinct keyframe names (e.g. scene2-pop) so there are no CSS naming collisions with the previous scene.
- Specify the scene "duration" in seconds (e.g. 2 to 4 seconds).`
    : `EDIT SCENE RULES:
- You are refining/modifying the existing scene based on the user's instructions.
- DECISIVE INSTRUCTION EXECUTION: When the user asks to change, add, remove, recolor, scale, or animate any element, you MUST execute that change fully and noticeably in your HTML markup and CSS keyframes! Do NOT leave the previous code unchanged.
- SPATIAL & CENTERING PRESERVATION: Preserve the existing scene hierarchy and centering coordinates for unaffected elements. Never write 'position: absolute' without explicit coordinates (top/left/inset) and keep translate(-50%, -50%) across all keyframes if used.
- DURATION & TIMING: If the user asks to make the animation faster, slower, or specifies a duration in seconds, set the "duration" field in your JSON output and adjust animation-duration in CSS keyframes accordingly!
- DO NOT inject unrequested logos, brand badges, or <img src="ASSET_IMAGE_URL"> if no image asset was genuinely provided by the user.
- CAMERA / ZOOM / SCALE REQUESTS: When the user asks to "zoom out", "zoom in", "pan", "scale down", "make smaller", "center", or "fit screen", modify the CSS transform: scale(...) / positioning on the stage container. NEVER convert a non-map scene into a map!
- Return the complete, self-contained HTML and CSS for this scene with all layout rules and keyframes intact.`
}
- Do NOT set requiresImageGeneration to true for objects that were already drawn using HTML/CSS or an asset in the existing scene, you must continue to use HTML/CSS to ensure style continuity.`
    : `NEW ANIMATION MODE.`
}

${(() => {
  const styleDef = animationStyle ? getStyleById(animationStyle) : null;
  const is3DStyle = styleDef?.engine === '3d-threejs' || animationStyle === '3d-cartoon' || animationStyle === '3d-informational' || animationStyle === 'zack-d-3d';
  const isCanvasStyle = styleDef?.engine === '2d-canvas';
  
  const dimensionalMandate = isCanvasStyle ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
2D CANVAS ENGINE DIRECTIVE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SELECTED STYLE: ${styleDef?.iconEmoji || '✨'} ${styleDef?.name || animationStyle}
Use a single HTML canvas with Canvas 2D for drawn/painted imagery, procedural textures, and frame-by-frame motion. Do not use Three.js or WebGL. Keep text out unless requested; never create captions, title cards, UI panels, or character sheets. All moving parts must be drawn from a deterministic time value and expose window._animeraTimelineController = { seek(timeSec), getDuration() } so pause, scrub, and export render the same frame for the same time.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
` : !is3DStyle ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CRITICAL ARCHITECTURAL DIRECTIVE: STRICT 2D VECTOR / CSS / SVG ENGINE ONLY!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SELECTED STYLE: ${styleDef?.iconEmoji || '✨'} ${styleDef ? styleDef.name.toUpperCase() : (animationStyle || 'MOTION GRAPHIC').toUpperCase()} (2D ENGINE: ${styleDef?.engine || '2d-css'})
- ABSOLUTE PROHIBITION ON THREE.JS & 3D:
  * DO NOT import or use THREE, Three.js, WebGL, or window._animeraThreeControllers.
  * DO NOT create 3D camera orbits, 3D meshes, 3D cubes, 3D spheres, or 3D perspective floor grids (GridHelper).
  * This is a 2D ANIMATION STYLE. All characters, scenery, UI elements, text, and objects MUST be built purely with semantic HTML5, SVG paths (<path d="..." fill="..." stroke="...">), and CSS3 keyframes!
  * Use 2D layers: background, midground, foreground with z-index, opacity, transform (translateX, translateY, scale, rotate, skew), and CSS filters.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
` : `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
3D THREE.JS WEBGL ENGINE DIRECTIVE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This style uses the app's deterministic Three.js scene renderer. Return a structured threeScene descriptor; do not write HTML, scripts, or a character sheet. Every scene needs at least one contextually dressed character with a non-idle action and at least three camera beats. Use camera cuts, push-ins, tracking, orbit, and close framing as the story demands. Keep character designs, clothing, props, and environment faithful to the selected style and scene era. Exclude all captions, labels, UI, and title cards.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;

  const directingSection = styleDef?.directingPrompt ? `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ANIMATION STYLE DIRECTIVE — ${styleDef.iconEmoji || '✨'} ${styleDef.name.toUpperCase()} (${styleDef.category?.toUpperCase() || 'FILM STYLE'})
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${styleDef.directingPrompt}
${customStyleDescription ? `\nACTIVE STYLE PARAMETERS / TUNING:\n${customStyleDescription}` : ''}
` : '';

  return `${dimensionalMandate}\n${directingSection}`;
})()}
${
  animationStyle === 'zack-d-3d' ? `
ZACK D FILMS 3D EXPLAINER DIRECTIVE (PREMIUM MYTH-BUSTING & HOW-IT-WORKS 3D):

1. SCRIPT & STORY STRUCTURE (THE CURIOSITY LOOP):
   - BEAT 1 (0–6s) [MYTH / COMMON BELIEF]: Open with a question or widely believed misconception that grips attention immediately ("For thousands of years, everyone thought...", "You've probably been told that...").
   - BEAT 2 (6–10s) [TWIST]: Abruptly shatter the myth with historical, physical, or medical fact ("But modern science shows this is completely false.").
   - BEAT 3 (10–16s) [MECHANISM A]: Demonstrate the real anatomy / physical mechanism step-by-step.
   - BEAT 4 (16–22s) [MECHANISM B]: The deeper truth or astonishing secondary mechanism.
   - BEAT 5 (22–28s) [KICKER]: Closing reframe / mind-blowing one-liner payoff.

2. VISUAL IDENTITY & MATERIALS (GLOSSY STYLIZED-REALISTIC CGI):
   - Smooth appealing proportions, NOT flat 2D, NOT photoreal, no outlines.
   - PBR Materials: visible weathered wood grain, polished bronze/metal highlights, hemp fiber, subsurface skin glow.
   - Atmosphere: warm golden sunlight key (DirectionalLight 1.8), soft ambient occlusion, deep clear cobalt-blue sky (#1e40af / #1d4ed8), crisp specular highlights.

3. IN-WORLD ANNOTATION GRAMMAR (NEVER ARBITRARY FLOATING LABELS):
   - NEON GREEN (#00FF66 / #39FF14 with bright bloom glow): Used exclusively for reveals, internal anatomy, and mechanisms.
     * Glowing rectangle outline wrapping around a hidden part.
     * X-ray cutaway revealing internal gears, bones, soldiers, or fluid flow.
     * Neon green trajectory arrow guiding the viewer's eye to the exact contact point.
   - NEON RED (#FF1744 with glow): Used exclusively for danger, force, stress, and impact.
     * Dashed trajectory arc tracing projectiles or hazardous motion.
     * Glowing fracture cracks splitting surfaces, walls, or bones under stress.
     * Starburst impact flash at collision points.

4. SIGNATURE DIRECTING & CAMERA GRAMMAR:
   - Macro Eye Reset: Extreme close-up of eyes widening or darting during twist beats.
   - Poof-Vanish Effect: Non-existent or mythic objects vanish in a sudden puff of smoke/dust.
   - X-Ray Cutaway: Surface becomes translucent with glowing neon wireframes to expose the interior.
   - Punch Zoom-Ins: Fast 8% push-in on reveal words (eases in over 0.18s, eases back over 0.27s).
   - Screen Shake / Impact Jitter: Micro camera shake (12px jitter) on strikes, explosions, or mechanical snapping.

DETERMINISTIC THREE.JS ENGINE INTEGRATION:
   - Expose window._animeraThreeControllers[stageId] = { seek(sec), resize() }
   - seek() updates camera positions, punch zooms, character/object states, and glowing annotation reveals.
` :
  animationStyle === '3d-cartoon' ? `
3D CARTOON STUDIO DIRECTIVE (CLAUDE-ANIMATED-SHORTS / RICK'S CLIPS ACCURATE PIPELINE):
Reference standard: mromidev/claude-animated-shorts (Three.js 2D toon characters inside colorful 3D cel-shaded worlds).

1. CHARACTER ANATOMY & APPEARANCE (STRICT PROPORTIONS):
   - PROPORTIONS: Bean-head toon characters (~3.5 head-heights tall for adults, head width/height ratio ~0.94).
   - INK OUTLINES: Deep plum/charcoal ink outlines (#241726) around character cards and major contours.
   - HEAD: Large expressive head (SphereGeometry or Canvas2D toon billboard) with large circular eyes spaced ~0.26 width apart. White sclera backing + dark pupils.
   - BLINKING: Must naturally blink every 1.5–2.5s (brief 0.12s squash where eye scaleY dips to 0.1 then restores).
   - BODY & LIMBS: Egg/oval torso with MeshToonMaterial (or stylized card shade reacting to scene lights). Very thin stick limbs with ball hands/feet.
   - TIGHT CONTACT SHADOW: Always render a semi-transparent dark circle on the ground plane directly under feet tracking character movement.
   - AUTOMATIC CONTEXTUAL COSTUME: The character's clothing, uniform, accessories, and props MUST automatically match the exact narrative context and era of the scene (e.g. Victorian military attire, scientist lab coat with goggles, doctor scrubs, detective trench coat, space suit, casual streetwear) — NEVER a generic placeholder!

2. CINEMATOGRAPHY & CONTINUOUS CAMERA GLIDE (MANDATORY MOVEMENT — ZERO STATIC SHOTS):
   - Include 3–5 timed cameraPath beats spanning the complete scene duration. Every beat must change camera position or look target.
   - Use purposeful coverage: establishing wide, moving medium tracking shot, close push-in on the story turn, then a short moving payoff shot. Do not hold one wide shot for the whole scene.
   - Make camera moves visible: dolly or track 15–30% of subject size, orbit 8–25°, and change framing or focal length across beats. Use smooth ease-in-out curves and short cuts only for real story turns.
   - Add a subtle 2–4° roll only when the selected style supports it; use deterministic, time-based impact shake for impacts.
   - Keep the subject framed and readable throughout each move; avoid random camera drift.

3. CONTINUOUS CHARACTER & WORLD MOTION:
   - Walk cycles: Leg alternating swings, foot shuffles, and vertical bobbing (position.y = baseY + Math.abs(Math.sin(t * 8)) * 0.08).
   - Speaking / Idle: Breathing chest motion, head tilt, expressive hand gestures (pointing, waving, shrugging, holding props).
   - Give every visible character an action that matches the narration: walk, run, point, wave, react, jump, talk, or celebrate. Avoid idle-only casts. Keep each character's costume and appearance consistent with the selected style and historical/contextual moment.
   - Environmental life: drifting dust/snow/embers, swaying set dressing, and lighting changes tied to story beats.

4. TEXT & CAPTION POLICY (ZERO SCREEN OBSTRUCTION):
   - ZERO ON-SCREEN CAPTIONS: Subtitles/captions are completely disabled. DO NOT create viral-captions or subtitle banners covering the screen.
   - MINIMAL TEXT: Do not fill the screen with unnecessary text boxes or paragraphs. Let the characters, world, and motion lead.

5. DETERMINISTIC ENGINE CONTRACT:
   - The app renders the returned threeScene descriptor and drives it frame-by-frame. Do not include requestAnimationFrame loops, wall-clock timers, Math.random motion, captions, or direct DOM overlays in your output.
   - Make every camera and character action a deterministic function of scene time so scrubbing, pause, resume, and MP4 export show the same pose at the same timestamp.
` :
  animationStyle === '3d-informational' ? `
3D INFORMATIONAL STYLE DIRECTIVE (ZAGD FILMS / EDUCATIONAL SHOWCASE):

VISUAL IDENTITY — STRICT RULES:
1. INFINITE PERSPECTIVE GRID FLOOR:
   - Dark navy: scene.background = new THREE.Color('#0a1628')
   - THREE.GridHelper(40, 40, '#1a3a6a', '#0f2040') at y=0 — the iconic Zagd grid
   - Floor plane with dark toon material '#0d1e3a'

2. HERO OBJECT CENTER STAGE:
   - One main 3D object dominates center, built from Three.js primitives
   - Rotates slowly on Y axis (rotation.y += 0.004 per seek call scaled to dt)
   - Color palette: electric blues #0ea5e9, whites #f0f8ff, golds #f5d020, teals #06b6d4
   - Clean MeshToonMaterial only — no reflections

3. THREE-POINT LIGHTING SETUP:
   - Key: DirectionalLight white 1.8, pos (5,10,5), castShadow
   - Fill: DirectionalLight #88aaff 0.6, pos (-5,4,-3)
   - Rim: PointLight #00aaff 1.2, pos (-3,3,-5)
   - Ambient: AmbientLight #112244 0.4

4. FLOATING HTML CALLOUT LABELS:
   - Absolutely-positioned divs layered over canvas
   - Fade in at specific seek times
   - Style: white text 11px uppercase, bg rgba(10,22,50,0.85), border 1px solid #0ea5e9
   - Thin connector line drawn on a 2D canvas overlay

5. CAMERA:
   - Start elevated right: pos [3.5, 2.5, 6], lookAt [0,1,0]
   - Slowly orbit left: end pos [-3.5, 2, 5.5]
   - Optional push-in for detail moment
   - ONLY easeInOut — no shake in this style

6. ASSEMBLY ANIMATION:
   - Parts assemble upward in seek(t): part.position.y = finalY * Math.min(1, t/0.8)
   - After assembly, gentle float: finalY + Math.sin(t*1.5)*0.05

7. COLOR PALETTE STRICTLY:
   Deep navy #0a1628, Electric blue #0ea5e9, White #f0f8ff,
   Grid blue #1a3a6a, Teal #06b6d4, Gold #f5d020

8. CAPTIONS: white text, sentence case (not uppercase), 14-22px, yellow active word

DETERMINISTIC FRAME CONTROL:
  window._animeraThreeControllers[stageId] = { seek(sec), resize() }
` :
  animationStyle === 'animation-2d' ? `
CRITICAL CHARACTER CONSTRUCTION RULES — FOLLOW THESE OR THE ANIMATION WILL FAIL:
1. CONNECTED ANATOMY — NEVER floating disconnected shapes:
   - Build every character as a single SVG <g> group with coherent anatomy: head → neck → torso → arms → legs → feet ALL connected via SVG paths or overlapping shapes
   - Use curved <path> elements for organic limbs — NOT isolated rectangles or ovals floating in space
   - Shoulder joints, elbow joints, knee joints MUST be visible connection points (rounded shapes bridging limb segments)
   - Every body part must visually touch or overlap its neighbors — no floating detached parts

2. GROUND & SCENE COMPOSITION:
   - Characters MUST stand on a ground surface — NEVER hovering in empty space
   - Always draw: sky/background layer + ground plane (horizon at ~65-70% canvas height) + foreground characters
   - Use z-index layering: background → midground → foreground characters

3. CHARACTER ANIMATION:
   - Walking/running: alternate arm and leg swing using CSS rotate on grouped SVG limb elements
   - Breathing idle: subtle scaleY(1) → scaleY(1.02) on torso

4. COLOR & STYLE:
   - Realistic skin tones and clothing colors based on prompt context
   - Outlines on all character elements (1-2px stroke)
` :
  animationStyle === 'stickman' ? `
STICKMAN / SILHOUETTE ANIMATION RULES:
1. Characters = pure minimalist stick figures: SVG <circle> head + <line> body + <line> limbs
2. Silhouettes: solid filled shapes (no internal detail), single flat color against contrasting background
3. Simple backgrounds: flat gradient sky + flat ground line only
4. MOTION is everything: exaggerate joint rotation for expressive fluid movement
5. Animate limb <line> elements by rotating at origin (shoulder, hip) using @keyframes rotate
6. Duration 4-6s with seamless loop
` :
  animationStyle === 'flat-vector' ? `
FLAT VECTOR CARTOON / CHIBI / EDUTAINMENT RULES:
1. CHIBI PROPORTIONS: Head 40-50% of height, small compact body, short stubby arms with round mitten-hands
2. FLAT DESIGN: ZERO gradients, ZERO shadows, ZERO textures. Clean flat fills, thick outlines (2-3px), bright palette
3. BACKGROUND: Clean flat 2-color only. No photorealistic textures.
4. ANIMATION: Bouncy springy easing cubic-bezier(0.34, 1.56, 0.64, 1), eye blink, expressive gestures
5. EDUCATIONAL: Recognizable costume shapes as flat colored shapes with characteristic accessories
` :
  animationStyle === 'pixel-art' ? `
PIXEL ART RETRO ANIMATION RULES:
1. ALL visuals must look like classic 8-bit/16-bit pixel art using CSS box-shadow pixel grids or inline SVG rects
2. Characters: 16x16 or 32x32 pixel sprites built with CSS box-shadow grids or inline SVG rects
3. Color palette: max 16 colors, bright saturated retro palette (NES/SNES style)
4. Background: tiled pixel art backgrounds, scrolling if possible
5. Animation: frame-by-frame CSS @keyframes switching between sprite states
6. Font: monospace only (Courier New) for any text elements
7. Movement: integer-pixel steps only — no sub-pixel smoothing
8. Include CRT scanline overlay: repeating linear-gradient(transparent 50%, rgba(0,0,0,0.15) 50%) 2px
` :
  animationStyle === 'vox-collage' ? `
VOX COLLAGE EXPLAINER STYLE RULES:
1. BOLD TYPOGRAPHY is the hero — large mixed-case text, varied font weights, multiple sizes stacked
2. Visual style: newspaper/magazine collage with overlapping text and shape elements
3. Use SVG shapes, CSS boxes, text blocks as primary design elements
4. Color palette: high contrast — dark bg with bright accents (yellow, red, white)
5. Transitions: quick cuts, slide-ins, scale pops — energetic and punchy kinetic typography
6. Include data: bar charts, timeline lines, percentage circles built in CSS/SVG
7. Thick colored borders, drop shadows, and bold strokes on all text
` :
  animationStyle === 'ms-paint' ? `
MS PAINT EXPLAINER STYLE RULES:
1. Everything looks hand-drawn with MS Paint aesthetic — rough, imprecise, charming
2. Characters: simple filled shapes with visible rough outlines (3-5px black stroke)
3. Colors: flat MS Paint default palette — pure red, blue, green, yellow, black, white
4. Background: flat white or light colored — like a digital whiteboard
5. Shapes: boxes, ovals, arrows with flood-fill look — slightly uneven edges using SVG wobble paths
6. Animations: things appear with a stamp scale effect or draw-in via stroke-dasharray
7. Thick black arrows (SVG polygon) pointing to key elements
8. Text: bold, Comic Sans or Impact, slightly imperfect placement
` :
  animationStyle === 'custom' ? `
USER-DEFINED CUSTOM STYLE — FOLLOW EXACTLY:
The user has specified this exact visual style for ALL animations in this project:
"${customStyleDescription}"

MANDATORY: Extract and apply:
- Art style and aesthetic
- Character design rules (proportions, details, color palette)
- Background/environment approach
- Animation personality (bouncy, smooth, dramatic, etc.)
This style directive OVERRIDES all default conventions. Honor it precisely.
` : ''
}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AUDIO & VISUAL CLEANLINESS RULES:
1. "narration": 1-2 captivating voiceover sentences describing or narrating the action in this scene (concise, storytelling tone, ~3.7 words per second). This directly powers the voiceover narration!
2. ZERO ON-SCREEN CAPTIONS: DO NOT create subtitle or caption overlays that cover the screen. Subtitles/captions are disabled.
3. MINIMAL ON-SCREEN TEXT: Do not clutter the canvas with text cards, paragraphs, or banners. Let the animation, characters, camera movement, and visual action lead the story.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Return ONLY valid JSON with this exact schema:
{
  "requiresImageGeneration": boolean,
  "imageGenPrompt": string,
  "animationTitle": string,
  "narration": string,
  "html": string,
  "css": string,
  "threeScene": ${isThreeDStyle ? `{
    "duration": number,
    "environment": {"preset": "convenience_store|war_room|battlefield_meadow|doctor_clinic|graveyard_church|bank_cheese_vault|office_cubicle|city_rooftop|ancient_temple|space_station|volcano_lair|cozy_cafe|sports_stadium|forest_clearing|neon_cyberpunk_alley|royal_throne_room|prison_cell|courtroom|kitchen|custom", "floorColor": "#hex", "wallColor": "#hex", "lightingMood": "daylight|cozy_interior|dramatic_night|fluorescent|sunset|golden_hour|neon_club|underwater|volcano", "customProps": []},
    "characters": [{"id": "stable-id", "name": "role", "bodyType": "egg|chibi|tall|stocky|round", "skinColor": "#hex", "clothingColor": "#hex", "pantsColor": "#hex", "shoeColor": "#hex", "outfit": "casual|suit|doctor|clerk|king|armor|hoodie|pirate|astronaut|chef|wizard|ninja|athlete", "headwear": "none|hair_slick|hair_round|hair_brown|crown|bucket_hat|cap|soldier_helmet|glasses|wizard_hat|pirate_hat|chef_hat|afro|mohawk", "handProp": "none|spear|lottery_ticket|hammer|coffee_mug|map_pin|phone|sword|book|torch|briefcase", "emotion": "neutral|happy|surprised|angry|sad|thinking|smug", "position": [x,y,z], "action": "walk|run|talk|point|wave|jump|dance|celebrate|think|react"}],
    "cameraPath": [{"startTime": 0, "endTime": 2, "startPos": [x,y,z], "endPos": [x,y,z], "startLookAt": [x,y,z], "endLookAt": [x,y,z], "fov": 50, "easing": "easeInOut", "shake": false}],
    "particles": [{"type": "dust|sparkles|snow|confetti|fire_embers", "position": [x,y,z], "count": 40}]
  }` : 'null'},
  "duration": number,
  "soundEffect": "whoosh" | "chime" | "pulse" | "bounce" | "laser" | "none",
  "explanation": string
}`;

  let imageMandate = hasUploadedImage ? 'YES (MANDATORY: Must use <img src="ASSET_IMAGE_URL" class="anim-target animera-asset" alt="Logo" /> - DO NOT use synthetic SVG logos)' : 'NO';
  
  if (hasUploadedImage && isLogoAnimatorMode) {
    imageMandate = `YES. LOGO ANIMATOR (DRAW FROM SCRATCH) MODE IS ACTIVE!
CRITICAL INSTRUCTIONS FOR ACCURATE LOGO RECREATION:
1. DO NOT use the <img> tag unless the logo is photorealistic or insanely complex.
2. YOU MUST USE YOUR VISION CAPABILITY to deeply analyze the uploaded ASSET_IMAGE_URL.
3. RECREATION REQUIREMENTS:
   - Carefully extract the EXACT hex colors used in the logo.
   - Deconstruct the logo into its core geometric components (circles, rectangles, complex paths, letters).
   - Write highly accurate inline <svg viewBox="0 0 500 500"> or precise HTML/CSS absolute positioned elements to rebuild the logo.
   - Ensure the proportions, thicknesses, and spatial relationships precisely match the original image.
   - If writing <path> data, trace the shapes as accurately as possible.
4. ANIMATION: Once rebuilt, animate the individual SVG paths/shapes coming together to form the logo (e.g. stroke-dasharray drawing, elements sliding/scaling into place, sequential fading).
5. ONLY FALLBACK to <img src="ASSET_IMAGE_URL"> if the image is a literal photograph that is mathematically impossible to recreate in SVG/CSS.`;
  }

  const context = refinement
    ? `CURRENT ANIMATION:
Title: ${refinementContext.animationTitle || 'Existing animation'}
Current Duration: ${refinementContext.duration || 4}s
Existing HTML:
${refinementContext.html || ''}
Existing CSS:
${refinementContext.css || ''}
Active Asset Present: ${refinementContext.hasAsset ? imageMandate : 'NO'}
Target aspect ratio: ${refinementContext.aspectRatio || aspectRatioValue}
${projectMemory ? `FULL STORY/PROJECT CONTEXT:\n${projectMemory.summary}\n` : ''}REFINEMENT INTENT: ${refinementIntent.toUpperCase()}
USER REQUEST:
"${userPrompt}"
${refinementContext.hasAsset || hasUploadedImage ? (isLogoAnimatorMode ? 'NOTE: Recreate this logo accurately using pure HTML/SVG paths! Use exact hex colors and precise proportions matching the image.' : 'NOTE: The animated element is the user\'s uploaded logo. Keep <img src="ASSET_IMAGE_URL" class="anim-target animera-asset" alt="Logo" /> in the HTML and animate it!') : ''}`
    : `DIRECTOR BRIEF:
${JSON.stringify(directorBrief, null, 2)}
ORIGINAL USER REQUEST:
"${userPrompt}"
${projectMemory ? `FULL STORY/PROJECT CONTEXT:\n${projectMemory.summary}\n` : ''}User Provided Image: ${imageMandate}
Selected exact brand library logo: ${libraryAssetName || 'NONE'}
Target aspect ratio: ${aspectRatioValue}
Editor background mode: ${backgroundInfo?.style || 'color'}
Editor background color: ${backgroundInfo?.color || '#0b0d16'}`;

  // Check if this request is for a map animation (fresh or refinement of existing map)
  const prevIsMap = Boolean(
    refinementContext?.html &&
    (refinementContext.html.includes('animera-map-stage') || refinementContext.html.includes('maplibre-viewport'))
  );

  const isMap =
    isMapAnimatorMode ||
    isMapAnimationRequest(userPrompt, refinementContext?.html);

  if (isMap) {
    const mapPlan = await decideMapAnimationWithAI(userPrompt, refinementContext?.html, settings);
    return {
      requiresImageGeneration: false,
      imageGenPrompt: '',
      animationTitle: mapPlan.animationTitle || 'Interactive Map Animation',
      html: mapPlan.html,
      css: mapPlan.css,
      duration: mapPlan.duration || 12.0,
      soundEffect: mapPlan.soundEffect || 'whoosh',
      explanation: mapPlan.explanation,
      directorBrief,
    };
  }

  // Deterministic Camera / Zoom / Scale handler for non-map motion graphics:
  // Ensures "zoom out" / "zoom in" on a motion graphic NEVER turns into a map or breaks the existing graphic even without an API key
  const pTrim = userPrompt.trim().toLowerCase();
  const isPureCameraZoomOnMotionGraphic =
    !prevIsMap &&
    Boolean(refinementContext?.html) &&
    /^(?:please\s+|can\s+you\s+|make\s+it\s+)?(?:zoom\s*out|zoom\s*in|scale\s*down|scale\s*up|make\s+it\s+smaller|make\s+it\s+bigger|make\s+it\s+larger|fit\s+to\s+screen|wider\s+view|closer\s+view)(?:\s+a\s+bit|\s+slightly|\s+more)?[.!]*$/i.test(pTrim);

  if (isPureCameraZoomOnMotionGraphic && refinementContext?.html) {
    const isOut = /\b(zoom\s*out|scale\s*down|smaller|fit|wider)\b/i.test(pTrim);
    const scaleFactor = isOut ? 0.78 : 1.22;
    const wrappedHtml = `<div class="mg-camera-zoom-rig">${refinementContext.html}</div>`;
    const zoomCss = `${refinementContext.css || ''}\n.mg-camera-zoom-rig { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; transform: scale(${scaleFactor}); transform-origin: center center; transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1); }`;
    return {
      requiresImageGeneration: false,
      imageGenPrompt: '',
      animationTitle: refinementContext.animationTitle || 'Motion Graphic',
      html: wrappedHtml,
      css: zoomCss,
      duration: refinementContext.duration || 5,
      soundEffect: 'whoosh',
      explanation: `Adjusted camera zoom (${isOut ? 'zoomed out' : 'zoomed in'}) on the motion graphic.`,
      directorBrief,
    };
  }

  // Pure Motion Graphic Animation (Decoupled engine)
  const rawJson = await callAICompletion(settings, systemPrompt, context, uploadedImageUrl);
  let parsed = cleanAndParseJson(rawJson);

  if (isThreeDStyle) {
    const threeScene = normalizeThreeSceneDescriptor(parsed?.threeScene, {
      duration: Number(parsed?.duration) || Number(refinementContext?.duration) || 6,
      aspectRatio: aspectRatioValue,
      styleId: animationStyle,
      prompt: userPrompt,
    });
    parsed = {
      ...parsed,
      html: buildThreeJsStageHtml(threeScene),
      css: '',
      duration: threeScene.duration,
      threeScene,
      requiresImageGeneration: false,
      imageGenPrompt: '',
    };
  }

  // If user turned OFF image generation in Profile settings, enforce false!
  if (!settings.enableImageGen) {
    parsed.requiresImageGeneration = false;
    parsed.imageGenPrompt = '';
  }

  // ── Quality: Refinement Rounds (Standard+) ───────────────────────────────
  // Each round sends the AI its own output + a polish prompt to self-improve.
  const rounds = isThreeDStyle ? 0 : getRefinementRounds(qualityLevel);
  for (let r = 0; r < rounds; r++) {
    try {
      const refinementPrompt = `REFINEMENT ROUND ${r + 1}/${rounds} — POLISH PASS.
You previously generated this animation. Now improve it with these specific checks:
1. Are all elements properly centered and never drifting to top-left?
2. Do all animation keyframes have smooth cubic-bezier easing (no linear/instant snaps)?
3. Are colors cohesive and intentional?
4. Is the overall composition visually balanced?
5. Are there any missing or broken elements from the original request?

ORIGINAL REQUEST: "${userPrompt}"

PREVIOUS HTML:
${parsed.html}

PREVIOUS CSS:
${parsed.css}

Return the complete improved JSON (same schema). Only change what genuinely improves quality. Keep the same duration unless you have a specific reason.`;

      const refinedRaw = await callAICompletion(settings, systemPrompt, refinementPrompt, uploadedImageUrl);
      const refinedParsed = cleanAndParseJson(refinedRaw);
      if (refinedParsed?.html && refinedParsed.html.length > 100) {
        parsed = { ...parsed, ...refinedParsed };
        if (!settings.enableImageGen) {
          parsed.requiresImageGeneration = false;
          parsed.imageGenPrompt = '';
        }
      }
    } catch (refErr) {
      console.warn(`Refinement round ${r + 1} failed, keeping previous result:`, refErr);
    }
  }

  // ── Quality: Verification Pass (Verified+) ───────────────────────────────
  // AI reviews its own output and identifies + fixes issues.
  const verifyPasses = isThreeDStyle ? 0 : getVerificationPasses(qualityLevel);
  for (let v = 0; v < verifyPasses; v++) {
    try {
      const verifySystemPrompt = `You are a Quality Assurance AI for an animation editor. You review animation code and identify visual issues, then produce a fixed version.

Verification checklist:
1. CENTERING: No element has 'position: absolute' without explicit top/left or inset coordinates.
2. TRANSFORM CENTERING: If translate(-50%,-50%) is used for centering, it MUST appear in ALL @keyframes steps for that element.
3. ANIMATION COMPLETENESS: Every element mentioned in the prompt has a dedicated animation.
4. CSS SYNTAX: No unclosed braces, missing semicolons, or invalid properties.
5. NO DRIFT: No element appears at position 0,0 (top-left) due to missing centering.
6. VISUAL POLISH: Smooth easing on all transitions. No jarring or instant transforms.

Return the fixed JSON in the same schema. If nothing is wrong, return the original unchanged.`;

      const verifyContext = `ORIGINAL USER REQUEST: "${userPrompt}"

ANIMATION HTML TO VERIFY:
${parsed.html}

ANIMATION CSS TO VERIFY:
${parsed.css}

Duration: ${parsed.duration}s

Identify all issues from the checklist above and return the corrected complete JSON.`;

      const verifiedRaw = await callAICompletion(settings, verifySystemPrompt, verifyContext, null);
      const verifiedParsed = cleanAndParseJson(verifiedRaw);
      if (verifiedParsed?.html && verifiedParsed.html.length > 100) {
        parsed = { ...parsed, ...verifiedParsed };
        if (!settings.enableImageGen) {
          parsed.requiresImageGeneration = false;
          parsed.imageGenPrompt = '';
        }
      }
    } catch (verErr) {
      console.warn(`Verification pass ${v + 1} failed, keeping previous result:`, verErr);
    }
  }

  return { ...parsed, directorBrief };
};

// Generates an image using either Gemini or OpenAI DALL-E depending on configured provider
export const generateVisualAsset = async (imagePrompt: string, settings: UserSettings): Promise<string | null> => {
  if (!settings.enableImageGen) return null;

  const userGeminiKey = sanitizeUserApiKey(settings?.geminiKey);
  const userOpenaiKey = sanitizeUserApiKey(settings?.openaiKey);
  let provider = settings?.selectedProvider || 'gemini';
  if (provider === 'gemini' && !userGeminiKey && userOpenaiKey) provider = 'openai';
  if (provider === 'openai' && !userOpenaiKey && userGeminiKey) provider = 'gemini';

  const prompt = `Create a production-ready isolated visual asset for an animation. SUBJECT: ${imagePrompt}. Clean cutout, solid plain background suitable for transparency, no decorative frames.`;

  // Try full backend route /api/ai/generate-image first (runs via tsx server.ts)
  try {
    const serverRes = await fetch('/api/ai/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        provider,
        customKey: provider === 'openai' ? userOpenaiKey : userGeminiKey,
      }),
    });
    if (serverRes.ok) {
      const data = await serverRes.json();
      if (data?.imageUrl) return data.imageUrl;
    }
  } catch {
    // Fall through to direct client call if needed
  }

  // 1. OpenAI DALL-E 3
  if (provider === 'openai' && userOpenaiKey) {
    try {
      const response = await fetchWithRetry('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userOpenaiKey}`,
        },
        body: JSON.stringify({
          model: 'dall-e-3',
          prompt: `Subject cutout asset on solid isolated background: ${imagePrompt}`,
          n: 1,
          size: '1024x1024',
          response_format: 'b64_json',
        }),
      });
      const b64 = response.data?.[0]?.b64_json;
      if (b64) {
        return `data:image/png;base64,${b64}`;
      }
    } catch (err) {
      console.warn('OpenAI DALL-E generation failed, falling back to Gemini:', err);
    }
  }

  // 2. Gemini Flash Image
  const envFallbackKey = sanitizeUserApiKey(
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    (typeof process !== 'undefined' && (process.env.GEMINI_API_KEY || process.env.API_KEY)) ||
    ''
  );
  const geminiKey = userGeminiKey || envFallbackKey;
  if (!geminiKey) return null;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ['IMAGE'],
      imageConfig: { aspectRatio: '1:1' },
    },
  };

  const imgModels = [
    'gemini-3.1-flash-lite-image',
    'gemini-3.1-flash-image',
    'gemini-3-pro-image',
    'gemini-2.5-flash-image',
  ];

  for (const modelName of imgModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) continue;
      const response = await res.json();
      const part = response?.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData);
      if (part?.inlineData?.data) {
        return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
      }
    } catch (err) {
      console.warn(`Gemini image model ${modelName} failed:`, err);
    }
  }

  return null;
};

export const isChatAppRequest = (promptText = ''): boolean => {
  const p = promptText.toLowerCase();
  return /\b(chat|messaging|whatsapp|telegram|messages|conversation|imessage)\b/i.test(p) && !/\b(map|flight|border|highlight|country)\b/i.test(p);
};

export interface ScriptPlannedScene {
  sceneNumber: number;
  narration: string;
  visualPrompt: string;
  actionType: 'new_scene' | 'continue';
  duration: number;
  reasoning: string;
  shotType?: string;
  cameraMotion?: string;
  visualMetaphor?: string;
  transitionHint?: string;
}

export interface ScriptAgentPlan {
  title: string;
  summary: string;
  totalEstimatedDuration: number;
  scenes: ScriptPlannedScene[];
  masterAudioUrl?: string;
}

export const createFallbackScriptPlan = (scriptText: string): ScriptAgentPlan => {
  const paragraphs = scriptText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const rawChunks =
    paragraphs.length >= 2
      ? paragraphs
      : scriptText.split(/(?<=[.!?])\s+/).filter(Boolean);

  const chunks = rawChunks.length > 0 ? rawChunks : [scriptText];
  const total = Math.min(Math.max(chunks.length, 1), 6);
  const step = Math.max(1, Math.ceil(chunks.length / total));

  const scenes: ScriptPlannedScene[] = [];
  for (let i = 0; i < total; i++) {
    const chunkText = chunks.slice(i * step, (i + 1) * step).join(' ').trim();
    if (!chunkText) continue;
    const actionType: 'new_scene' | 'continue' = i === 0 ? 'new_scene' : i % 2 === 1 ? 'continue' : 'new_scene';
    scenes.push({
      sceneNumber: i + 1,
      narration: chunkText.slice(0, 160),
      visualPrompt: `Visualize and animate this narrative beat: ${chunkText}`,
      actionType,
      duration: 4.5,
      shotType: i === 0 ? 'Wide Establishing Shot' : 'Medium Action Shot',
      cameraMotion: i === 0 ? 'Slow Push-in' : 'Dynamic Camera Track',
      visualMetaphor: 'Kinetic visual representation of the story',
      transitionHint: actionType === 'continue' ? 'Continuous camera push without scene cut' : 'Cinematic cut to new environment',
      reasoning:
        actionType === 'continue'
          ? 'Evolve the animation in the current scene to maintain visual flow.'
          : 'Transition to a fresh scene for new setting or subject.',
    });
  }

  return {
    title: 'Narrative Story Sequence',
    summary: 'Script divided into coherent animation beats.',
    totalEstimatedDuration: scenes.length * 4.5,
    scenes: scenes.length > 0 ? scenes : [
      {
        sceneNumber: 1,
        narration: scriptText.slice(0, 150),
        visualPrompt: `Animate narrative: ${scriptText}`,
        actionType: 'new_scene',
        duration: 5.0,
        shotType: 'Wide Establishing Shot',
        cameraMotion: 'Cinematic Push-in',
        visualMetaphor: 'Core narrative visual',
        transitionHint: 'Hero scene entry',
        reasoning: 'Initial scene',
      },
    ],
  };
};

export const planScriptScenesWithAgent = async (
  scriptText: string,
  animationStyle: string = 'motion-graphic',
  customStyleDescription: string = '',
  aspectRatioValue: string = '16:9',
  settings: UserSettings,
  projectMemory?: { summary: string }
): Promise<ScriptAgentPlan> => {
  const systemPrompt = `You are a world-renowned Animation Creative Director and Storyboard Supervisor Agent for high-end studio animations (Kurzgesagt, Vox, Pixar shorts, and Apple motion design).

THE ZERO-MANUAL-DIRECTION MANDATE:
Your mission is to analyze any raw voiceover, video script, or narrative text and transform it into a COMPLETE, CINEMATIC, MULTI-BEAT STORYBOARD that is so visually inventive, rhythmically paced, and technically precise that human users NEVER need to manually direct scene-by-scene again.

CORE DIRECTORIAL RESPONSIBILITIES:

1. NARRATIVE BEAT BREAKDOWN & WORDS-TO-TIME PACING:
   - Spoken narration typically runs at ~2.5 words per second.
   - Break the script into 2 to 6 high-impact storyboard scenes/beats.
   - Calculate precise durations (3.0s to 7.0s per beat) so the visual action has natural breathing room to animate, breathe, and resolve.
   - MANDATORY: Every word or concept of the input script MUST be distributed sequentially across the "narration" fields so nothing is dropped or skipped.

2. VISUAL METAPHOR GENIUS (NEVER BE LITERAL OR BORING):
   - Amateurs animate words literally; Master Directors create punchy, memorable VISUAL ALLEGORIES.
   - Abstract ideas (technology, economics, human thoughts, growth, conflict, science, history) MUST be converted into physical, tangible kinetic systems.
     * Example: "The company scaled rapidly across three continents" -> Do NOT draw a graph. Instead, animate a glowing isometric holographic globe with illuminated fiber-optic beams erupting from the headquarters and planting radiant landmark nodes into the continents.
     * Example: "He was overwhelmed with self-doubt" -> Animate the character standing on a small floating platform while giant shadowy geometric hands press down from the darkness, casting moving volumetric shadows.

3. CINEMATOGRAPHIC GRAMMAR:
   Every scene MUST explicitly define:
   - shotType: e.g. "Extreme Wide Establishing Shot", "Low-Angle Hero Shot", "Isometric 3D Cutaway", "Intimate Close-Up", "Overhead Top-Down 90°".
   - cameraMotion: e.g. "Continuous Slow Push-In", "Dramatic Whip-Pan Right", "Dutch Tilt Upward", "Sweeping Crane Arc", "Fixed Focus with Parallax Layering".
   - visualMetaphor: A concise 1-sentence description of the kinetic metaphor.
   - transitionHint: How this beat transitions into the next (e.g. "Match-cut on circular motion", "Camera dives through cloud into next scene", "Smooth continuous zoom without cut").

4. CONTINUITY LOGIC ("continue" vs "new_scene"):
   - "continue" (Continuous Camera Flow):
     * Use when the character/subject continues speaking or acting in the SAME environment.
     * The camera adjusts (e.g. pushes in from wide to medium-close), new objects or UI slide in, or the character performs a secondary action.
     * Preserves stage background and existing characters.
   - "new_scene" (Scene Cut / Fresh Setup):
     * Use when cutting to a completely different location, time jump, major concept shift, or full environmental reset.
     * Scene 1 is ALWAYS "new_scene".

5. ART STYLE ADAPTATION ("${animationStyle}"):
${(() => {
  const sDef = getStyleById(animationStyle);
  if (sDef) {
    return `   - ${sDef.name.toUpperCase()} RULES (${sDef.category}):
     ${sDef.directingPrompt}
     ${customStyleDescription ? `\n     ACTIVE STYLE TUNING: ${customStyleDescription}` : ''}`;
  }
  return `   - MOTION GRAPHIC RULES: Sleek UI reveals, 3D isometric cards, kinetic typography accents, particle dust, glowing neon vector highlights, high-tech fintech/SaaS aesthetic.`;
})()}

Return ONLY valid JSON matching this schema:
{
  "title": "Compelling Title for the Animated Video",
  "summary": "1-2 sentence executive summary of the visual storytelling arc",
  "totalEstimatedDuration": 18.5,
  "scenes": [
    {
      "sceneNumber": 1,
      "narration": "Line(s) of narration covered by this beat",
      "shotType": "Extreme Wide Shot | Medium Action Shot | Close-Up | Isometric Angle | Overhead",
      "cameraMotion": "Slow Push-In | Sweeping Pan | Crane Tilt | Static with Parallax",
      "visualMetaphor": "Concise kinetic visual metaphor explanation",
      "visualPrompt": "Comprehensive, highly detailed visual description instructing exactly what is constructed, drawn, and animated",
      "actionType": "new_scene | continue",
      "transitionHint": "How this scene transitions or flows",
      "duration": 4.5,
      "reasoning": "Directorial rationale for continuity (continue vs new_scene) and pacing"
    }
  ]
}`;

  const userMessage = `SCRIPT FOR AUTONOMOUS STORYBOARDING & DIRECTION:
"""
${scriptText}
"""

TARGET ASPECT RATIO: ${aspectRatioValue}
ANIMATION STYLE: ${animationStyle}
${customStyleDescription ? `CUSTOM STYLE DETAILS: ${customStyleDescription}` : ''}
${projectMemory?.summary ? `PROJECT CONTEXT / PREVIOUS EVENTS: ${projectMemory.summary}` : ''}`;

  try {
    const rawJson = await callAICompletion(settings, systemPrompt, userMessage);
    const parsed = cleanAndParseJson(rawJson);
    if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
      return {
        title: parsed.title || 'Script Animation Storyboard',
        summary: parsed.summary || 'AI-choreographed narrative sequence',
        totalEstimatedDuration:
          Number(parsed.totalEstimatedDuration) ||
          parsed.scenes.reduce((acc: number, s: any) => acc + (Number(s.duration) || 4.5), 0),
        scenes: parsed.scenes.map((s: any, idx: number) => ({
          sceneNumber: Number(s.sceneNumber) || idx + 1,
          narration: s.narration || '',
          shotType: s.shotType || (idx === 0 ? 'Wide Establishing Shot' : 'Medium Action Shot'),
          cameraMotion: s.cameraMotion || 'Cinematic Push-in',
          visualMetaphor: s.visualMetaphor || 'Story visual representation',
          visualPrompt: s.visualPrompt || s.visual || s.prompt || scriptText,
          actionType: s.actionType === 'continue' ? 'continue' : 'new_scene',
          transitionHint: s.transitionHint || (s.actionType === 'continue' ? 'Continuous timeline evolution' : 'Cut to new scene'),
          duration: Math.max(2.5, Math.min(10.0, Number(s.duration) || 4.5)),
          reasoning: s.reasoning || (s.actionType === 'continue' ? 'Continue scene' : 'New scene'),
        })),
      };
    }
  } catch (err) {
    console.warn('AI Script Agent planning failed, using deterministic planner:', err);
  }

  return createFallbackScriptPlan(scriptText);
};
