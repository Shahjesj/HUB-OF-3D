/**
 * Animera Audio & Voiceover Service
 * Supports Google Gemini TTS Models (Puck, Charon, Kore, Fenrir, Aoede)
 * and ElevenLabs Studio AI Voices (Adam, Rachel, Antoni, Josh, Arnold, Bella)
 * Features In-Memory and Persistent Audio Caching so preview playback never re-fetches.
 */

import { GEMINI_EMBEDDED_AUDIO } from './geminiAudioEmbeds';

export interface VoiceOption {
  id: string;
  name: string;
  provider: 'gemini' | 'elevenlabs';
  description: string;
  gender: 'male' | 'female' | 'neutral';
  previewCategory: string;
  sampleText: string;
  previewUrl?: string;
}

export const GEMINI_PRESET_VOICES: VoiceOption[] = [
  {
    id: 'Charon',
    name: 'Charon',
    provider: 'gemini',
    description: 'Deep, resonant, dramatic documentary narrator (Rick\'s Clips & Ifology style)',
    gender: 'male',
    previewCategory: 'Viral / Documentary',
    sampleText: 'In Italy, one bank will lend you money if you bring it a giant wheel of cheese.',
    previewUrl: '/audio-previews/gemini-Charon.mp3',
  },
  {
    id: 'Puck',
    name: 'Puck',
    provider: 'gemini',
    description: 'Energetic, animated, playful short-form storyteller',
    gender: 'male',
    previewCategory: 'Shorts / Dynamic',
    sampleText: 'Two map makers invented a town that didn\'t exist, and then someone opened a store in it.',
    previewUrl: '/audio-previews/gemini-Puck.mp3',
  },
  {
    id: 'Kore',
    name: 'Kore',
    provider: 'gemini',
    description: 'Warm, calm, captivating storytelling voice',
    gender: 'female',
    previewCategory: 'Storytelling / Calm',
    sampleText: 'Every wheel has to sit on a shelf for at least a year before you can sell it.',
    previewUrl: '/audio-previews/gemini-Kore.mp3',
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    provider: 'gemini',
    description: 'Authoritative, confident, crisp historical narrator',
    gender: 'male',
    previewCategory: 'History / Drama',
    sampleText: 'The bank keeps your wheels in its vault and ages them for you.',
    previewUrl: '/audio-previews/gemini-Fenrir.mp3',
  },
  {
    id: 'Aoede',
    name: 'Aoede',
    provider: 'gemini',
    description: 'Bright, articulate, engaging educational voice',
    gender: 'female',
    previewCategory: 'Edutainment / Clear',
    sampleText: 'Finally, a loan backed by something that gets better with age.',
    previewUrl: '/audio-previews/gemini-Aoede.mp3',
  },
];

export const ELEVENLABS_PRESET_VOICES: VoiceOption[] = [
  {
    id: 'pNInz6obpgDQGcFmaJgB',
    name: 'Adam',
    provider: 'elevenlabs',
    description: 'Deep, rich, captivating documentary narrator',
    gender: 'male',
    previewCategory: 'Narration / Shorts',
    sampleText: 'Hundreds of thousands of wheels. Every day, people walk the aisles, checking them for cracks.',
    previewUrl: '/audio-previews/elevenlabs-pNInz6obpgDQGcFmaJgB.mp3',
  },
  {
    id: '21m00Tcm4TlvDq8ikWAM',
    name: 'Rachel',
    provider: 'elevenlabs',
    description: 'Warm, clear, calm storytelling voice for explainers',
    gender: 'female',
    previewCategory: 'Explainer / Calm',
    sampleText: 'You see, this cheese gets more valuable the longer it ages.',
    previewUrl: '/audio-previews/elevenlabs-21m00Tcm4TlvDq8ikWAM.mp3',
  },
  {
    id: 'ErXwobaYiN019PkySvjV',
    name: 'Antoni',
    provider: 'elevenlabs',
    description: 'Energetic, punchy, engaging YouTube style',
    gender: 'male',
    previewCategory: 'YouTube / Viral',
    sampleText: 'The trap worked so well, it caught itself.',
    previewUrl: '/audio-previews/elevenlabs-ErXwobaYiN019PkySvjV.mp3',
  },
  {
    id: 'TxGEqnHWrfWFTfGW9XjX',
    name: 'Josh',
    provider: 'elevenlabs',
    description: 'Young, energetic, animated fast-paced storyteller',
    gender: 'male',
    previewCategory: 'Fast-paced / Reels',
    sampleText: 'At their map company, they were worried rivals would copy their work.',
    previewUrl: '/audio-previews/elevenlabs-TxGEqnHWrfWFTfGW9XjX.mp3',
  },
  {
    id: 'VR6AewLTigWG4xSOukaG',
    name: 'Arnold',
    provider: 'elevenlabs',
    description: 'Crisp, articulate, authoritative historical narrator',
    gender: 'male',
    previewCategory: 'History / Drama',
    sampleText: 'Years went by, and then a rival company printed its own map.',
    previewUrl: '/audio-previews/elevenlabs-VR6AewLTigWG4xSOukaG.mp3',
  },
  {
    id: 'EXAVITQu4vr4xnSDxMaL',
    name: 'Bella',
    provider: 'elevenlabs',
    description: 'Bright, expressive, friendly animated voice',
    gender: 'female',
    previewCategory: 'Animation / Friendly',
    sampleText: 'And sure enough, at that empty crossroads now stood a little general store.',
    previewUrl: '/audio-previews/elevenlabs-EXAVITQu4vr4xnSDxMaL.mp3',
  },
];

export interface CaptionWord {
  word: string;
  start: number; // in seconds
  end: number;   // in seconds
}

export interface SpeechResult {
  audioUrl?: string;
  duration: number;
  words: CaptionWord[];
  providerUsed: 'gemini' | 'elevenlabs' | 'google';
  voiceId?: string;
}

export interface SceneAudioTrack {
  sceneIndex: number;
  startTime: number;
  duration: number;
  narration?: string;
  audioResult?: SpeechResult;
}

export interface TranscribedScene {
  sceneNumber: number;
  startTime: number;
  endTime: number;
  duration: number;
  narration: string;
  visualPrompt: string;
  actionType: 'new_scene' | 'continue';
}

export interface AudioTranscriptionResult {
  transcript: string;
  duration: number;
  audioUrl: string;
  scenes: TranscribedScene[];
  audioFile?: File;
}

/**
 * Returns pre-downloaded offline audio preview for zero API key consumption
 */
export function getVoicePreviewResult(voice: VoiceOption): SpeechResult {
  let url = voice.previewUrl || '';

  // 1. If Gemini voice, prioritize 100% reliable embedded base64 audio
  if (voice.provider === 'gemini') {
    const embedded = GEMINI_EMBEDDED_AUDIO[`gemini-${voice.id}`];
    if (embedded) {
      url = embedded;
    }
  }

  // 2. If ElevenLabs voice, check persistent localStorage cache
  if (voice.provider === 'elevenlabs' && typeof window !== 'undefined' && window.localStorage) {
    const cachedDataUrl = localStorage.getItem(`animera_el_voice_${voice.id}`);
    if (cachedDataUrl) {
      url = cachedDataUrl;
    }
  }

  if (!url) {
    const fileKey =
      voice.provider === 'gemini'
        ? `gemini-${voice.id}.mp3`
        : `elevenlabs-${voice.id}.mp3`;
    url = `/audio-previews/${fileKey}`;
    if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
      url = `./audio-previews/${fileKey}`;
    }
  }

  return {
    audioUrl: url,
    duration: 3.5,
    words: estimateWordTimings(voice.sampleText, 3.5),
    providerUsed: voice.provider,
    voiceId: voice.id,
  };
}

/**
 * Fetch and cache a voice sample on-demand when user clicks preview.
 * Supports both Google Gemini TTS and ElevenLabs AI models.
 * Persists in localStorage as a data URL so future previews cost 0 API calls.
 */
export async function fetchAndCacheVoicePreview(
  voice: VoiceOption,
  apiKey?: string
): Promise<SpeechResult> {
  const cacheKey = `animera_preview_${voice.provider}_${voice.id}`;

  // 1. Check persistent localStorage cache first
  if (typeof window !== 'undefined' && window.localStorage) {
    const existing = localStorage.getItem(cacheKey) || (voice.provider === 'elevenlabs' ? localStorage.getItem(`animera_el_voice_${voice.id}`) : null);
    if (existing) {
      return {
        audioUrl: existing,
        duration: 3.5,
        words: estimateWordTimings(voice.sampleText, 3.5),
        providerUsed: voice.provider,
        voiceId: voice.id,
      };
    }
  }

  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    const providerName = voice.provider === 'gemini' ? 'Google Gemini' : 'ElevenLabs';
    throw new Error(`${providerName} API Key required to download and cache this voice preview. Enter your key in Settings ⚙️.`);
  }

  // 2. Generate speech via respective provider
  const res = voice.provider === 'gemini'
    ? await generateGeminiSpeech(voice.sampleText, cleanKey, voice.id)
    : await generateElevenLabsSpeech(voice.sampleText, cleanKey, voice.id);

  // 3. Convert blob URL to Base64 data URL for persistent localStorage
  if (res.audioUrl && typeof window !== 'undefined' && window.localStorage) {
    try {
      const blobRes = await fetch(res.audioUrl);
      const blob = await blobRes.blob();
      const reader = new FileReader();
      const base64DataUrl = await new Promise<string>((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      localStorage.setItem(cacheKey, base64DataUrl);
      if (voice.provider === 'elevenlabs') {
        localStorage.setItem(`animera_el_voice_${voice.id}`, base64DataUrl);
      }
      res.audioUrl = base64DataUrl;
    } catch (e) {
      console.warn('Failed to persist voice sample to localStorage:', e);
    }
  }

  return res;
}

export const fetchAndCacheElevenLabsVoicePreview = fetchAndCacheVoicePreview;

// Global In-Memory Audio Cache to prevent repeated API calls
const audioCache = new Map<string, SpeechResult>();

export function getCachedAudio(cacheKey: string): SpeechResult | undefined {
  return audioCache.get(cacheKey);
}

export function setCachedAudio(cacheKey: string, result: SpeechResult): void {
  audioCache.set(cacheKey, result);
}

/**
 * Generate timed caption words from a script sentence
 */
export function estimateWordTimings(text: string, totalDuration: number): CaptionWord[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  let totalWeights = 0;
  const weights = words.map((w) => {
    let weight = Math.max(1, w.length * 0.2);
    if (/[.!?,;:—-]/.test(w)) weight += 1.2;
    totalWeights += weight;
    return weight;
  });

  const wordsWithTiming: CaptionWord[] = [];
  let currentTime = 0;

  for (let i = 0; i < words.length; i++) {
    const fraction = weights[i] / totalWeights;
    const duration = fraction * totalDuration;
    wordsWithTiming.push({
      word: words[i],
      start: currentTime,
      end: currentTime + duration,
    });
    currentTime += duration;
  }

  return wordsWithTiming;
}

/**
 * Convert base64 string to Blob URL
 */
function base64ToBlobUrl(base64Data: string, mimeType: string = 'audio/mp3'): string {
  const byteCharacters = atob(base64Data);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });
  return URL.createObjectURL(blob);
}

/**
 * Convert raw PCM 16-bit to WAV Blob URL (used by Gemini audio)
 */
function pcmToWavBlobUrl(pcmData: Uint8Array, sampleRate: number = 24000): string {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmData.length;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF identifier
  view.setUint32(0, 0x52494646, false); // "RIFF"
  view.setUint32(4, 36 + dataSize, true); // file size - 8
  view.setUint32(8, 0x57415645, false); // "WAVE"

  // format chunk identifier
  view.setUint32(12, 0x666d7420, false); // "fmt "
  view.setUint32(16, 16, true); // format chunk size
  view.setUint16(20, 1, true); // PCM format code
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);

  // data chunk identifier
  view.setUint32(36, 0x64617461, false); // "data"
  view.setUint32(40, dataSize, true);

  // copy PCM samples
  new Uint8Array(buffer, 44).set(pcmData);

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

/**
 * Synthesize speech via Google Gemini Audio / TTS Model
 */
export async function generateGeminiSpeech(
  text: string,
  apiKey: string,
  voiceName: string = 'Charon'
): Promise<SpeechResult> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('Gemini API key is missing.');
  }

  const cacheKey = `gemini_${voiceName}_${text.trim()}`;
  const cached = audioCache.get(cacheKey);
  if (cached) return cached;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${trimmedKey}`;

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `You are an elite, natural human documentary narrator with broadcast-grade studio diction and warm inflection. Speak the following narration aloud with natural pacing, lifelike pauses, and expressive human cadence. Avoid all robotic, flat, or monotone delivery. Text:\n\n${text.trim()}`,
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: voiceName || 'Charon',
          },
        },
      },
    },
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini Audio TTS error (${response.status}): ${errText}`);
  }

  const json = await response.json();
  const part = json?.candidates?.[0]?.content?.parts?.[0];
  const inlineData = part?.inlineData;

  if (!inlineData?.data) {
    throw new Error('Gemini did not return audio data.');
  }

  const mime = inlineData.mimeType || 'audio/mp3';
  let audioUrl: string;

  if (mime.includes('pcm') || mime.includes('raw')) {
    const binary = atob(inlineData.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    audioUrl = pcmToWavBlobUrl(bytes, 24000);
  } else {
    audioUrl = base64ToBlobUrl(inlineData.data, mime);
  }

  // Calculate duration
  let duration = Math.max(2, (text.split(/\s+/).length / 140) * 60);
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (AudioCtx) {
    try {
      const ctx = new AudioCtx();
      const binary = atob(inlineData.data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));
      duration = decoded.duration;
      ctx.close();
    } catch (e) {
      console.debug('Could not decode audio buffer for duration calculation:', e);
    }
  }

  const result: SpeechResult = {
    audioUrl,
    duration,
    words: estimateWordTimings(text, duration),
    providerUsed: 'gemini',
    voiceId: voiceName,
  };

  audioCache.set(cacheKey, result);
  return result;
}

/**
 * Synthesize speech via ElevenLabs API
 */
export async function generateElevenLabsSpeech(
  text: string,
  apiKey: string,
  voiceId: string = 'pNInz6obpgDQGcFmaJgB'
): Promise<SpeechResult> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    throw new Error('ElevenLabs API key is missing.');
  }

  const cacheKey = `elevenlabs_${voiceId}_${text.trim()}`;
  const cached = audioCache.get(cacheKey);
  if (cached) return cached;

  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'xi-api-key': trimmedKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_turbo_v2_5',
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.82,
        style: 0.40,
        use_speaker_boost: true,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`ElevenLabs error (${response.status}): ${errText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const blob = new Blob([arrayBuffer], { type: 'audio/mpeg' });
  const audioUrl = URL.createObjectURL(blob);

  let duration = Math.max(2, (text.split(/\s+/).length / 150) * 60);
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (AudioCtx) {
    try {
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      duration = decoded.duration;
      ctx.close();
    } catch {
      // fallback calculated duration
    }
  }

  const result: SpeechResult = {
    audioUrl,
    duration,
    words: estimateWordTimings(text, duration),
    providerUsed: 'elevenlabs',
    voiceId,
  };

  audioCache.set(cacheKey, result);
  return result;
}

/**
 * Web Speech API Fallback
 */
export function generateGoogleSpeechFallback(text: string): SpeechResult {
  const wordCount = text.trim().split(/\s+/).length;
  const duration = Math.max(2.5, (wordCount / 140) * 60);
  return {
    duration,
    words: estimateWordTimings(text, duration),
    providerUsed: 'google',
  };
}

/**
 * Universal voice synthesis router with caching
 */
export async function synthesizeVoiceover(options: {
  text: string;
  provider: 'gemini' | 'elevenlabs' | 'google';
  geminiKey?: string;
  geminiVoice?: string;
  elevenLabsKey?: string;
  elevenLabsVoiceId?: string;
  skipAudio?: boolean;
  enabled?: boolean;
}): Promise<SpeechResult> {
  const { text, provider, geminiKey, geminiVoice, elevenLabsKey, elevenLabsVoiceId, skipAudio, enabled } = options;
  if (skipAudio || enabled === false) {
    return generateGoogleSpeechFallback('');
  }
  const cleanText = text.trim();
  if (!cleanText) return generateGoogleSpeechFallback('');

  const cacheKey = `${provider}_${geminiVoice || elevenLabsVoiceId || 'default'}_${cleanText}`;
  const existing = audioCache.get(cacheKey);
  if (existing) return existing;

  const makePersistent = async (result: SpeechResult): Promise<SpeechResult> => {
    if (!result.audioUrl?.startsWith('blob:')) return result;
    const blob = await fetch(result.audioUrl).then((response) => response.blob());
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read synthesized audio'));
      reader.onerror = () => reject(reader.error || new Error('Could not read synthesized audio'));
      reader.readAsDataURL(blob);
    });
    return { ...result, audioUrl: dataUrl };
  };

  // 1. ElevenLabs AI
  if (provider === 'elevenlabs' && elevenLabsKey && elevenLabsKey.trim().length > 5) {
    try {
      const res = await makePersistent(await generateElevenLabsSpeech(cleanText, elevenLabsKey, elevenLabsVoiceId));
      audioCache.set(cacheKey, res);
      return res;
    } catch (err) {
      console.warn('ElevenLabs TTS failed, attempting Gemini audio fallback:', err);
    }
  }

  // 2. Google Gemini Audio TTS Model (Default)
  const effectiveGeminiKey =
    geminiKey ||
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    '';

  if (effectiveGeminiKey && effectiveGeminiKey.trim().length > 5) {
    try {
      const res = await makePersistent(await generateGeminiSpeech(cleanText, effectiveGeminiKey, geminiVoice || 'Charon'));
      audioCache.set(cacheKey, res);
      return res;
    } catch (err) {
      console.warn('Gemini Audio TTS generation failed, using web speech fallback:', err);
    }
  }

  // 3. Built-in Web Speech fallback
  const fallback = generateGoogleSpeechFallback(cleanText);
  audioCache.set(cacheKey, fallback);
  return fallback;
}

/**
 * Transcribes user uploaded audio using Gemini Multimodal Audio
 * and segments the audio into timed scene beats with visual prompts.
 */
export async function transcribeAndSegmentAudio(
  file: File,
  apiKey?: string,
  preferredStyle: string = 'motion-graphic'
): Promise<AudioTranscriptionResult> {
  const audioUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Could not read uploaded audio'));
    reader.onerror = () => reject(reader.error || new Error('Could not read uploaded audio'));
    reader.readAsDataURL(file);
  });

  // Measure audio duration using Web Audio API
  let totalDuration = 10;
  try {
    const arrayBuffer = await file.arrayBuffer();
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      totalDuration = Math.max(1, decoded.duration);
      ctx.close();
    }
  } catch (err) {
    console.debug('Failed to decode audio duration via AudioContext, defaulting to 10s', err);
  }

  const effectiveKey =
    (apiKey || '').trim() ||
    (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
    '';

  // If Gemini API Key is available, transcribe with Gemini 2.0 Flash Audio
  if (effectiveKey && effectiveKey.length > 5) {
    try {
      // Convert file to base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const res = reader.result as string;
          const commaIdx = res.indexOf(',');
          resolve(commaIdx !== -1 ? res.slice(commaIdx + 1) : res);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${effectiveKey}`;
      const payload = {
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: file.type || 'audio/mp3',
                  data: base64Data,
                },
              },
              {
                text: `You are an expert film director, motion designer, and audio transcriber.
Listen to this audio track carefully and perform these tasks:
1. Provide the complete and accurate verbatim transcript of all spoken words in the audio.
2. Segment the narration into coherent sequential storyboard scenes based on natural speech pauses, sentences, and narrative beats. Total audio duration is ${totalDuration.toFixed(1)} seconds.
3. For each scene, supply:
   - "sceneNumber": 1, 2, 3...
   - "startTime": start time in seconds (start at 0.0)
   - "endTime": end time in seconds (up to ${totalDuration.toFixed(1)})
   - "duration": length in seconds (endTime - startTime)
   - "narration": the exact spoken words in this audio segment
   - "visualPrompt": highly detailed kinetic animation description for the ${preferredStyle} style explaining what 2D/3D elements, typography, geometry, camera motions, and color themes appear and animate during this segment.
   - "actionType": "new_scene" (or "continue" if it smoothly evolves the previous scene's visuals).

Respond strictly in valid JSON format:
{
  "transcript": "Exact full verbatim spoken transcript...",
  "scenes": [
    {
      "sceneNumber": 1,
      "startTime": 0.0,
      "endTime": 4.5,
      "duration": 4.5,
      "narration": "First spoken segment...",
      "visualPrompt": "Detailed visual animation choreography...",
      "actionType": "new_scene"
    }
  ]
}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const json = await response.json();
        const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
            const scenes: TranscribedScene[] = parsed.scenes.map((sc: any, idx: number) => {
              const start = Number(sc.startTime) || 0;
              const dur = Math.max(1.5, Number(sc.duration) || 4);
              const end = Number(sc.endTime) || start + dur;
              return {
                sceneNumber: Number(sc.sceneNumber) || idx + 1,
                startTime: Number(start.toFixed(2)),
                endTime: Number(end.toFixed(2)),
                duration: Number(dur.toFixed(2)),
                narration: String(sc.narration || '').trim(),
                visualPrompt: String(sc.visualPrompt || `Visualize audio beat ${idx + 1}`).trim(),
                actionType: sc.actionType === 'continue' ? 'continue' : 'new_scene',
              };
            });

            return {
              transcript: parsed.transcript || scenes.map((s) => s.narration).filter(Boolean).join(' '),
              duration: totalDuration,
              audioUrl,
              scenes,
              audioFile: file,
            };
          }
        }
      }
    } catch (err) {
      console.warn('Gemini audio transcription failed, using fallback segmentation:', err);
    }
  }

  // Fallback: Segment audio duration evenly into 3-4 storyboard scenes
  const sceneCount = Math.min(5, Math.max(2, Math.round(totalDuration / 4.5)));
  const sceneDur = totalDuration / sceneCount;
  const scenes: TranscribedScene[] = [];
  for (let i = 0; i < sceneCount; i++) {
    const start = i * sceneDur;
    const end = (i + 1) * sceneDur;
    scenes.push({
      sceneNumber: i + 1,
      startTime: Number(start.toFixed(2)),
      endTime: Number(end.toFixed(2)),
      duration: Number(sceneDur.toFixed(2)),
      narration: `Audio segment ${i + 1} (${start.toFixed(1)}s - ${end.toFixed(1)}s)`,
      visualPrompt: `Kinetic ${preferredStyle} sequence choreographed to audio beat ${i + 1} (${start.toFixed(1)}s to ${end.toFixed(1)}s)`,
      actionType: i === 0 ? 'new_scene' : i % 2 === 1 ? 'continue' : 'new_scene',
    });
  }

  return {
    transcript: `Custom audio track (${totalDuration.toFixed(1)}s, ${file.name})`,
    duration: totalDuration,
    audioUrl,
    scenes,
    audioFile: file,
  };
}

/**
 * Voice Audio Player for stage preview (Supports preloaded & cached audio, master tracks, and timeline sync)
 */
class StageVoicePlayer {
  private currentAudio: HTMLAudioElement | null = null;
  private masterAudio: HTMLAudioElement | null = null;
  private masterAudioUrl: string | null = null;
  private sceneTracks: SceneAudioTrack[] = [];
  private wordCallback?: (word: string, index: number) => void;
  private isMuted: boolean = false;
  private activeTrackIndex: number = -1;

  public setEnabled(enabled: boolean) {
    this.isMuted = !enabled;
    if (!enabled) {
      this.pause();
    }
  }

  public isEnabled(): boolean {
    return !this.isMuted;
  }

  public setMasterAudio(url: string | null) {
    if (this.masterAudioUrl === url && this.masterAudio) return;
    if (this.masterAudio) {
      this.masterAudio.pause();
      this.masterAudio = null;
    }
    this.masterAudioUrl = url;
    if (url && typeof Audio !== 'undefined') {
      const audio = new Audio(url);
      audio.preload = 'auto';
      this.masterAudio = audio;
    }
  }

  public setSceneTracks(tracks: SceneAudioTrack[]) {
    this.sceneTracks = tracks || [];
    this.activeTrackIndex = -1;
  }

  public play(
    text: string,
    speechResult: SpeechResult,
    onWord?: (word: string, index: number) => void,
    onEnd?: () => void
  ) {
    if (this.isMuted) return;
    this.stop();
    this.wordCallback = onWord;

    if (speechResult.audioUrl) {
      const audio = new Audio();
      this.currentAudio = audio;

      audio.ontimeupdate = () => {
        if (!this.wordCallback) return;
        const currentSec = audio.currentTime;
        const wordMatch = speechResult.words.findIndex(
          (w) => currentSec >= w.start && currentSec <= w.end
        );
        if (wordMatch !== -1) {
          this.wordCallback(speechResult.words[wordMatch].word, wordMatch);
        }
      };

      audio.onended = () => {
        if (onEnd) onEnd();
      };

      audio.onerror = (e) => {
        console.warn('Real TTS audio failed to load from:', speechResult.audioUrl, e);
        if (onEnd) onEnd();
      };

      audio.src = speechResult.audioUrl;
      audio.play().catch((err) => {
        console.warn('Playback play() call failed:', err);
        // Fallback to Web Speech Synthesis if audio tag playback failed
        if (text && text.trim() && typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(text.trim());
            utter.rate = 1.05;
            utter.onend = () => { if (onEnd) onEnd(); };
            utter.onerror = () => { if (onEnd) onEnd(); };
            window.speechSynthesis.speak(utter);
            return;
          } catch {}
        }
        if (onEnd) onEnd();
      });
    } else if (text && text.trim() && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Direct Web Speech playback when no audioUrl blob exists
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text.trim());
        utter.rate = 1.05;
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Online')));
        if (preferred) utter.voice = preferred;
        utter.onend = () => { if (onEnd) onEnd(); };
        utter.onerror = () => { if (onEnd) onEnd(); };
        window.speechSynthesis.speak(utter);
      } catch {
        if (onEnd) onEnd();
      }
    } else {
      if (onEnd) onEnd();
    }
  }

  public playMaster(startTime: number = 0, onEnd?: () => void) {
    if (this.isMuted || !this.masterAudio) return;
    this.masterAudio.currentTime = Math.max(0, startTime);
    if (onEnd) {
      this.masterAudio.onended = onEnd;
    }
    this.masterAudio.play().catch((e) => console.warn('Master audio playback error:', e));
  }

  public playAtTimelineTime(currentTime: number) {
    if (this.isMuted) return;
    // 1. If master audio exists, sync and play it
    if (this.masterAudio) {
      this.masterAudio.currentTime = Math.max(0, currentTime);
      this.masterAudio.play().catch(() => {});
      return;
    }

    // 2. If scene tracks exist, sync to matching scene
    if (this.sceneTracks && this.sceneTracks.length > 0) {
      const trackIdx = this.sceneTracks.findIndex(
        (t) => currentTime >= t.startTime && currentTime < t.startTime + t.duration
      );
      if (trackIdx !== -1 && trackIdx !== this.activeTrackIndex) {
        this.activeTrackIndex = trackIdx;
        const track = this.sceneTracks[trackIdx];
        if (track.audioResult) {
          this.play(track.narration || '', track.audioResult);
          if (this.currentAudio) {
            this.currentAudio.currentTime = Math.max(0, currentTime - track.startTime);
          }
        }
      } else if (trackIdx !== -1 && this.currentAudio && this.currentAudio.paused) {
        this.currentAudio.play().catch(() => {});
      }
    }
  }

  public seek(seconds: number) {
    if (this.masterAudio) {
      this.masterAudio.currentTime = Math.max(0, seconds);
    }
    if (this.sceneTracks && this.sceneTracks.length > 0) {
      const trackIdx = this.sceneTracks.findIndex(
        (t) => seconds >= t.startTime && seconds < t.startTime + t.duration
      );
      if (trackIdx !== -1) {
        this.activeTrackIndex = trackIdx;
        const track = this.sceneTracks[trackIdx];
        if (track.audioResult) {
          this.play(track.narration || '', track.audioResult);
          if (this.currentAudio) {
            this.currentAudio.currentTime = Math.max(0, seconds - track.startTime);
          }
        }
      } else {
        this.stop();
      }
    } else if (this.currentAudio) {
      this.currentAudio.currentTime = Math.max(0, seconds);
    }
  }

  public pause() {
    if (this.masterAudio) {
      this.masterAudio.pause();
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
    }
  }

  public resume() {
    if (this.isMuted) return;
    if (this.masterAudio) {
      this.masterAudio.play().catch(() => {});
    }
    if (this.currentAudio) {
      this.currentAudio.play().catch(() => {});
    }
  }

  public stop() {
    this.activeTrackIndex = -1;
    if (this.masterAudio) {
      this.masterAudio.pause();
      this.masterAudio.currentTime = 0;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }

  public isPlaying(): boolean {
    if (this.masterAudio && !this.masterAudio.paused) return true;
    return !!(this.currentAudio && !this.currentAudio.paused);
  }
}

export const stageVoicePlayer = new StageVoicePlayer();
