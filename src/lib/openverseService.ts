/**
 * Openverse Sound Effects (SFX) Service
 * Powers sound effect search via the official Openverse Creative Commons Audio API
 * and provides built-in curated sound effect presets for offline instant usage.
 */

export interface OpenverseSfxItem {
  id: string;
  title: string;
  creator: string;
  url: string;           // Playable MP3/WAV preview URL
  durationSec: number;   // Duration in seconds
  license: string;       // e.g. "CC0 1.0", "CC BY 3.0"
  licenseUrl?: string;
  tags: string[];
  category?: string;
  synthFallbackType?: string; // For instant zero-latency Web Audio fallback
}

// Curated built-in sound effect library with instant offline synthesis fallbacks
export const CURATED_BUILTIN_SFX: OpenverseSfxItem[] = [
  {
    id: 'whoosh-fast',
    title: 'Fast Wind Whoosh',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/60/60026_71257-hq.mp3',
    durationSec: 0.8,
    license: 'CC0 Public Domain',
    tags: ['whoosh', 'transition', 'fast', 'air', 'fly'],
    category: 'Whoosh',
    synthFallbackType: 'whoosh',
  },
  {
    id: 'whoosh-deep',
    title: 'Deep Cinematic Whoosh',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/351/351256_2247456-hq.mp3',
    durationSec: 1.5,
    license: 'CC0 Public Domain',
    tags: ['whoosh', 'cinematic', 'deep', 'transition', 'bass'],
    category: 'Whoosh',
    synthFallbackType: 'whoosh',
  },
  {
    id: 'pop-bubble',
    title: 'Pop / Bubble Accent',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/411/411642_5121236-hq.mp3',
    durationSec: 0.4,
    license: 'CC0 Public Domain',
    tags: ['pop', 'bubble', 'ui', 'click', 'cartoon'],
    category: 'Pop',
    synthFallbackType: 'coin',
  },
  {
    id: 'impact-heavy',
    title: 'Heavy Sub Impact',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/237/237375_285997-hq.mp3',
    durationSec: 1.8,
    license: 'CC0 Public Domain',
    tags: ['impact', 'hit', 'heavy', 'slam', 'bass', 'boom'],
    category: 'Impact',
    synthFallbackType: 'pulse',
  },
  {
    id: 'chime-bell',
    title: 'Bright Success Chime',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/320/320655_5260872-hq.mp3',
    durationSec: 1.2,
    license: 'CC0 Public Domain',
    tags: ['chime', 'bell', 'success', 'notification', 'ding'],
    category: 'Chime',
    synthFallbackType: 'chime',
  },
  {
    id: 'cartoon-boing',
    title: 'Cartoon Boing / Bounce',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/277/277021_4921277-hq.mp3',
    durationSec: 0.9,
    license: 'CC0 Public Domain',
    tags: ['boing', 'bounce', 'cartoon', 'jump', 'spring', 'funny'],
    category: 'Cartoon',
    synthFallbackType: 'coin',
  },
  {
    id: 'laser-zap',
    title: 'Sci-Fi Laser Zap',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/151/151022_1838182-hq.mp3',
    durationSec: 0.6,
    license: 'CC0 Public Domain',
    tags: ['laser', 'zap', 'sci-fi', 'beam', 'energy'],
    category: 'Sci-Fi',
    synthFallbackType: 'laser',
  },
  {
    id: 'cinematic-boom',
    title: 'Cinematic Sub Bass Boom',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/368/368514_4921277-hq.mp3',
    durationSec: 2.4,
    license: 'CC0 Public Domain',
    tags: ['boom', 'cinematic', 'bass', 'trailer', 'sub', 'explosion'],
    category: 'Boom',
    synthFallbackType: 'pulse',
  },
  {
    id: 'click-ui',
    title: 'Clean Mechanical UI Click',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/256/256116_3263906-hq.mp3',
    durationSec: 0.3,
    license: 'CC0 Public Domain',
    tags: ['click', 'ui', 'button', 'switch', 'tap'],
    category: 'Click',
    synthFallbackType: 'coin',
  },
  {
    id: 'swoosh-sword',
    title: 'Quick Swoosh Swish',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/19/19307_84709-hq.mp3',
    durationSec: 0.7,
    license: 'CC0 Public Domain',
    tags: ['swoosh', 'swish', 'swing', 'whip', 'speed'],
    category: 'Whoosh',
    synthFallbackType: 'whoosh',
  },
  {
    id: 'applause-cheer',
    title: 'Crowd Cheer & Applause',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/456/456966_5121236-hq.mp3',
    durationSec: 3.0,
    license: 'CC0 Public Domain',
    tags: ['applause', 'cheer', 'crowd', 'clap', 'celebrate'],
    category: 'Cartoon',
    synthFallbackType: 'chime',
  },
  {
    id: 'glitch-digital',
    title: 'Digital Tech Glitch',
    creator: 'Motion Studio FX',
    url: 'https://cdn.freesound.org/previews/344/344274_5865517-hq.mp3',
    durationSec: 0.8,
    license: 'CC0 Public Domain',
    tags: ['glitch', 'digital', 'cyber', 'error', 'noise', 'tech'],
    category: 'Sci-Fi',
    synthFallbackType: 'laser',
  },
];

/**
 * Searches Openverse Audio API with fallback to curated library
 */
export const searchOpenverseSfx = async (
  query = '',
  category = 'all',
  page = 1
): Promise<{ results: OpenverseSfxItem[]; total: number; source: 'openverse' | 'preset' }> => {
  const cleanQuery = query.trim().toLowerCase();

  // If query is empty or category matches built-in, filter curated presets first
  if (!cleanQuery && category === 'all') {
    return { results: CURATED_BUILTIN_SFX, total: CURATED_BUILTIN_SFX.length, source: 'preset' };
  }

  try {
    const encodedQ = encodeURIComponent(cleanQuery || category || 'sound effect');
    const apiUrl = `https://api.openverse.org/v1/audio/?q=${encodedQ}&category=sound_effect&page_size=24&page=${page}`;

    const res = await fetch(apiUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.results) && data.results.length > 0) {
        const mapped: OpenverseSfxItem[] = data.results
          .filter((item: any) => item.url)
          .map((item: any) => ({
            id: `ov-${item.id}`,
            title: cleanAudioTitle(item.title || 'Sound Effect'),
            creator: item.creator || 'Openverse Contributor',
            url: item.url,
            durationSec: Math.max(0.2, (Number(item.duration) || 1000) / 1000),
            license: item.license ? `CC ${item.license.toUpperCase()} ${item.license_version || ''}`.trim() : 'CC License',
            licenseUrl: item.license_url,
            tags: Array.isArray(item.tags) ? item.tags.map((t: any) => t.name).filter(Boolean) : [],
            category: item.audio_set?.title || 'Sound Effect',
          }));

        return {
          results: mapped,
          total: data.result_count || mapped.length,
          source: 'openverse',
        };
      }
    }
  } catch (err) {
    console.warn('[Openverse] API query failed, falling back to built-in SFX library:', err);
  }

  // Fallback: search in local curated presets
  const filtered = CURATED_BUILTIN_SFX.filter((sfx) => {
    const matchesQ =
      !cleanQuery ||
      sfx.title.toLowerCase().includes(cleanQuery) ||
      sfx.tags.some((t) => t.toLowerCase().includes(cleanQuery)) ||
      (sfx.category && sfx.category.toLowerCase().includes(cleanQuery));

    const matchesCategory =
      category === 'all' ||
      (sfx.category && sfx.category.toLowerCase() === category.toLowerCase());

    return matchesQ && matchesCategory;
  });

  return {
    results: filtered.length > 0 ? filtered : CURATED_BUILTIN_SFX,
    total: filtered.length > 0 ? filtered.length : CURATED_BUILTIN_SFX.length,
    source: 'preset',
  };
};

function cleanAudioTitle(raw: string): string {
  return raw
    .replace(/\.(mp3|wav|ogg|flac|aac)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Active preview player singleton
let activePreviewAudio: HTMLAudioElement | null = null;

export const playAudioPreview = (
  url: string,
  synthFallbackType?: string,
  onEnd?: () => void
): (() => void) => {
  stopAudioPreview();

  try {
    const audio = new Audio(url);
    activePreviewAudio = audio;

    audio.onended = () => {
      activePreviewAudio = null;
      if (onEnd) onEnd();
    };

    audio.onerror = () => {
      console.warn('[SFX Preview] URL playback failed, playing synthesized audio fallback:', url);
      activePreviewAudio = null;
      if (synthFallbackType) {
        synthesizeAudioTone(synthFallbackType);
      }
      if (onEnd) onEnd();
    };

    audio.play().catch(() => {
      if (synthFallbackType) {
        synthesizeAudioTone(synthFallbackType);
      }
      if (onEnd) onEnd();
    });

    return () => {
      audio.pause();
      audio.src = '';
      if (activePreviewAudio === audio) {
        activePreviewAudio = null;
      }
    };
  } catch {
    if (synthFallbackType) {
      synthesizeAudioTone(synthFallbackType);
    }
    if (onEnd) onEnd();
    return () => {};
  }
};

export const stopAudioPreview = () => {
  if (activePreviewAudio) {
    try {
      activePreviewAudio.pause();
      activePreviewAudio.src = '';
    } catch {}
    activePreviewAudio = null;
  }
};

/**
 * Web Audio Synthesizer for instant zero-latency SFX
 */
export const synthesizeAudioTone = (soundType: string, volume = 0.3) => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const safeVolume = Math.max(0.01, Math.min(1, volume));

    if (soundType === 'chime' || soundType === 'coin') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.15);
      gain.gain.setValueAtTime(safeVolume * 0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (soundType === 'whoosh') {
      const bufferSize = ctx.sampleRate * 0.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(200, now);
      filter.frequency.exponentialRampToValueAtTime(1200, now + 0.25);
      filter.frequency.exponentialRampToValueAtTime(100, now + 0.5);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(safeVolume * 0.6, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } else if (soundType === 'pulse') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.4);
      gain.gain.setValueAtTime(safeVolume * 0.8, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (soundType === 'laser') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.25);
      gain.gain.setValueAtTime(safeVolume * 0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch {}
};
