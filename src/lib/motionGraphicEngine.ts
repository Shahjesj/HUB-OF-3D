/**
 * Motion Graphic Engine (Isolated & Modular)
 * Generates semantic CSS/SVG/HTML keyframe animations, UI mockups, kinetic typography,
 * logo reveals, and multi-scene timeline animations.
 *
 * COMPLETELY DECOUPLED FROM MAP ANIMATOR:
 * Edits to this engine do not alter or affect the map engine, and vice versa.
 */

import { UserSettings } from './storage';
import { fetchWithRetry, cleanAndParseJson, getAspectRatioProfile } from './utils';

export interface MotionGraphicPlan {
  requiresImageGeneration: boolean;
  imageGenPrompt: string;
  animationTitle: string;
  html: string;
  css: string;
  duration: number;
  soundEffect: 'whoosh' | 'chime' | 'pulse' | 'bounce' | 'laser' | 'none';
  explanation: string;
  directorBrief?: any;
}

export const buildMotionGraphicDirectorBrief = (
  userPrompt = '',
  aspectRatioValue = '16:9',
  libraryAssetName: string | null = null,
  hasUploadedImage = false,
  isLogoAnimatorMode: boolean = false
) => {
  const q = userPrompt.toLowerCase();
  const elements: any[] = [];
  const choreography: any[] = [];
  const textBehavior: any[] = [];
  let concept = 'semantic hero animation with a clear build, focal moment, and restrained loop';
  let assetStrategy = libraryAssetName
    ? `Use the exact ${libraryAssetName} library asset.`
    : hasUploadedImage && isLogoAnimatorMode
    ? 'CRITICAL: The logo is being drawn from scratch using SVG/HTML. Do not use ASSET_IMAGE_URL.'
    : hasUploadedImage
    ? 'CRITICAL: Must embed the uploaded asset with <img src="ASSET_IMAGE_URL" class="anim-target animera-asset" alt="Logo" />. Do NOT use placeholder shapes or random logos.'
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
    duration = 4.0;
  } else if (/search|search bar|magnifying glass|find/.test(q)) {
    concept = 'search interaction: magnifying-glass seed transforms into a search field, then the query is entered progressively';
    elements.push({ id: 'search_icon', type: 'icon', content: 'magnifying glass', role: 'seed element' });
    elements.push({ id: 'search_bar', type: 'ui-search', content: 'search field', role: 'main container' });
    const typed = userPrompt.match(/[“”"']([^“”"']+)[“”"']/)?.[1] || 'Search anything...';
    elements.push({ id: 'search_text', type: 'text', content: typed, role: 'typed query' });
    choreography.push(
      { beat: 1, time: '0.0-0.45s', action: 'Show only the magnifying glass with a tiny hero pop', target: 'search_icon', animation: 'scale-pop', reason: 'establish search' },
      { beat: 2, time: '0.35-1.05s', action: 'Expand the search icon horizontally into the rounded search field', target: 'search_bar', animation: 'morph-expand', reason: 'grow field' },
      { beat: 3, time: '0.95-2.2s', action: `Type “${typed}” one character at a time with caret`, target: 'search_text', animation: 'type-on', reason: 'input text' }
    );
    duration = 3.8;
  }

  return {
    concept,
    assetStrategy,
    composition: {
      safeArea: 'All primary action must stay within an 8% inset margin.',
      hierarchy: 'Clear focal point, restrained background support.',
      camera,
    },
    timing: { duration, loop },
    palette: { colors, guidance: 'High contrast, clean background, sharp visibility.' },
    elements,
    choreography,
    textBehavior,
  };
};

/**
 * Executes the Motion Graphic generation and refinement via Gemini or OpenAI.
 */
export const generateMotionGraphicAnimation = async (
  userPrompt = '',
  settings: UserSettings,
  options: {
    refinement?: boolean;
    refinementContext?: any;
    refinementIntent?: 'append' | 'edit' | 'replace';
    uploadedImageUrl?: string | null;
    hasUploadedImage?: boolean;
    isLogoAnimatorMode?: boolean;
    libraryAssetName?: string | null;
    aspectRatioValue?: string;
    backgroundInfo?: any;
    projectMemory?: any;
  } = {}
): Promise<MotionGraphicPlan> => {
  const {
    refinement = false,
    refinementContext = {},
    refinementIntent = 'edit',
    uploadedImageUrl = null,
    hasUploadedImage = false,
    isLogoAnimatorMode = false,
    libraryAssetName = null,
    aspectRatioValue = '16:9',
    backgroundInfo = null,
    projectMemory = null,
  } = options;

  const directorBrief = buildMotionGraphicDirectorBrief(
    userPrompt,
    aspectRatioValue,
    libraryAssetName,
    hasUploadedImage,
    isLogoAnimatorMode
  );

  const systemPrompt = `You are Animera Motion Studio AI Director, an elite motion graphics engineer.
You build self-contained HTML/CSS/SVG animations with clean DOM structures, GPU-accelerated CSS keyframe animations, and stunning visual design.

GUIDELINES:
1. Wrap root elements in an enclosing .anim-stage or .anim-wrapper with width: 100%; height: 100%.
2. All CSS should be scoped and avoid clipping issues.
3. Use smooth cubic-bezier easing for high-end cinematic quality.
4. Output valid JSON only.

SCHEMA:
{
  "requiresImageGeneration": boolean,
  "imageGenPrompt": string,
  "animationTitle": string,
  "html": string,
  "css": string,
  "duration": number,
  "soundEffect": "whoosh" | "chime" | "pulse" | "bounce" | "laser" | "none",
  "explanation": string
}`;

  let imageMandate = hasUploadedImage ? 'YES (MANDATORY: Must use <img src="ASSET_IMAGE_URL" class="anim-target animera-asset" alt="Logo" />)' : 'NO';

  const context = refinement
    ? `CURRENT ANIMATION:
Title: ${refinementContext.animationTitle || 'Existing animation'}
Current Duration: ${refinementContext.duration || 4}s
Existing HTML:
${refinementContext.html || ''}
Existing CSS:
${refinementContext.css || ''}
Active Asset: ${refinementContext.hasAsset ? imageMandate : 'NO'}
Target aspect ratio: ${refinementContext.aspectRatio || aspectRatioValue}
${projectMemory ? `STORY/PROJECT MEMORY:\n${projectMemory.summary}\n` : ''}REFINEMENT INTENT: ${refinementIntent.toUpperCase()}
USER REQUEST: "${userPrompt}"`
    : `DIRECTOR BRIEF:
${JSON.stringify(directorBrief, null, 2)}
USER REQUEST: "${userPrompt}"
${projectMemory ? `STORY/PROJECT MEMORY:\n${projectMemory.summary}\n` : ''}User Provided Image: ${imageMandate}
Selected brand library logo: ${libraryAssetName || 'NONE'}
Target aspect ratio: ${aspectRatioValue}`;

  const sanitizeKey = (k?: string) => {
    if (!k) return '';
    const t = k.trim();
    if (!t || t === 'MY_GEMINI_API_KEY' || t === 'YOUR_GEMINI_API_KEY' || t === 'YOUR_API_KEY' || t.startsWith('YOUR_') || t === 'undefined' || t === 'null') return '';
    return t;
  };
  const userGeminiKey = sanitizeKey(settings.geminiKey);
  const envGeminiKey = sanitizeKey(
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    (typeof process !== 'undefined' && (process.env.GEMINI_API_KEY || process.env.API_KEY)) ||
    ''
  );
  const geminiKey = userGeminiKey || envGeminiKey;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nCONTEXT:\n${context}` }] }],
    generationConfig: { responseMimeType: 'application/json' },
  };

  const modelsToTry = [
    'gemini-3.8-flash',
    'gemini-3.1-pro-preview',
    'gemini-3.1-flash-lite',
    'gemini-flash-latest',
    'gemini-2.5-flash',
    'gemini-2.5-pro',
  ];

  let rawJson = '{}';
  for (const modelName of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const response = await res.json();
        const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          rawJson = text;
          break;
        }
      }
    } catch {
      // try next model
    }
  }
  const parsed = cleanAndParseJson(rawJson);

  return {
    requiresImageGeneration: false,
    imageGenPrompt: '',
    animationTitle: parsed.animationTitle || 'Motion Graphic Animation',
    html: parsed.html || '<div class="anim-wrapper"><div class="anim-target">Animated Scene</div></div>',
    css: parsed.css || '.anim-wrapper{display:flex;align-items:center;justify-content:center;width:100%;height:100%}',
    duration: parsed.duration || 4.5,
    soundEffect: parsed.soundEffect || 'whoosh',
    explanation: parsed.explanation || 'Created responsive motion graphic animation.',
    directorBrief,
  };
};
