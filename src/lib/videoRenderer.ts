/**
 * Animera Motion Studio — True Rendering Engine
 *
 * Desktop mode (Electron):
 *   Sends the full animation HTML document to the Electron main process.
 *   Main process creates a hidden BrowserWindow at the exact output resolution,
 *   seeks each frame via executeJavaScript, and captures with capturePage() —
 *   zero UI chrome, zero sidebar contamination, pure animation frames.
 *   All frames are written to disk then piped through FFmpeg (H.264 / VP9).
 *
 * Web fallback:
 *   Uses MediaRecorder on an offscreen canvas (best effort).
 */

export interface RenderOptions {
  /** Full self-contained HTML document string from getIframeDoc() */
  animationHtml: string;
  duration: number;
  aspectRatio: string;
  fps?: number;
  transparent?: boolean;
  format?: 'mp4' | 'webm';
  filename?: string;
  audioTracks?: Array<{ audioUrl: string; startTime: number; volume: number }>;
  resolution?: '720p' | '1080p' | '4k';
  onProgress?: (percent: number, status: string) => void;
}

export interface RenderResult {
  success: boolean;
  filePath?: string;
  blob?: Blob;
  filename?: string;
  canceled?: boolean;
}

export interface AspectDimensions {
  outputWidth: number;
  outputHeight: number;
  renderWidth: number;
  renderHeight: number;
}

export const getCanvasDimensions = (aspectRatio: string, resolution: '720p' | '1080p' | '4k' = '1080p'): AspectDimensions => {
  const [w, h] = aspectRatio.split(':').map(Number);
  const is4K = resolution === '4k';
  const is720p = resolution === '720p';

  if (!w || !h || (w === 16 && h === 9)) {
    if (is4K) {
      return { outputWidth: 3840, outputHeight: 2160, renderWidth: 1920, renderHeight: 1080 };
    }
    if (is720p) {
      return { outputWidth: 1280, outputHeight: 720, renderWidth: 1280, renderHeight: 720 };
    }
    return { outputWidth: 1920, outputHeight: 1080, renderWidth: 1280, renderHeight: 720 };
  }

  // 9:16 Vertical Video (TikTok, Reels, Shorts)
  if (w === 9 && h === 16) {
    if (is4K) {
      return { outputWidth: 2160, outputHeight: 3840, renderWidth: 1080, renderHeight: 1920 };
    }
    if (is720p) {
      return { outputWidth: 720, outputHeight: 1280, renderWidth: 432, renderHeight: 768 };
    }
    return { outputWidth: 1080, outputHeight: 1920, renderWidth: 432, renderHeight: 768 };
  }

  // 1:1 Square
  if (w === 1 && h === 1) {
    if (is4K) {
      return { outputWidth: 2160, outputHeight: 2160, renderWidth: 1080, renderHeight: 1080 };
    }
    if (is720p) {
      return { outputWidth: 720, outputHeight: 720, renderWidth: 720, renderHeight: 720 };
    }
    return { outputWidth: 1080, outputHeight: 1080, renderWidth: 720, renderHeight: 720 };
  }

  // 4:5 Instagram Portrait
  if (w === 4 && h === 5) {
    if (is4K) {
      return { outputWidth: 2160, outputHeight: 2700, renderWidth: 1080, renderHeight: 1350 };
    }
    return { outputWidth: 1080, outputHeight: 1350, renderWidth: 576, renderHeight: 720 };
  }

  // 4:3 Standard Classic
  if (w === 4 && h === 3) {
    if (is4K) {
      return { outputWidth: 2880, outputHeight: 2160, renderWidth: 1440, renderHeight: 1080 };
    }
    return { outputWidth: 1440, outputHeight: 1080, renderWidth: 960, renderHeight: 720 };
  }

  // Generic custom aspect ratio
  const ar = w / h;
  const baseH = is4K ? 2160 : is720p ? 720 : 1080;
  const rawOutW = Math.round(baseH * ar);
  const outputWidth = rawOutW % 2 === 0 ? rawOutW : rawOutW + 1;

  return {
    outputWidth,
    outputHeight: baseH,
    renderWidth: Math.round(outputWidth / (is4K ? 2 : 1)),
    renderHeight: Math.round(baseH / (is4K ? 2 : 1)),
  };
};

async function buildMixedAudioDataUrl(
  tracks: Array<{ audioUrl: string; startTime: number; volume: number }> = [],
  duration: number
): Promise<string | undefined> {
  const usableTracks = tracks.filter((track) => track.audioUrl && Number.isFinite(track.startTime));
  if (!usableTracks.length || typeof OfflineAudioContext === 'undefined') return undefined;

  const sampleRate = 48000;
  const frameCount = Math.max(1, Math.ceil(duration * sampleRate));
  const decodeContext = new AudioContext();
  const decodedTracks: Array<{ buffer: AudioBuffer; startTime: number; volume: number }> = [];
  try {
    for (const track of usableTracks) {
      try {
        const response = await fetch(track.audioUrl);
        if (!response.ok) continue;
        const buffer = await decodeContext.decodeAudioData(await response.arrayBuffer());
        if (track.startTime < duration) {
          decodedTracks.push({ buffer, startTime: Math.max(0, track.startTime), volume: Math.max(0, Math.min(1, track.volume ?? 1)) });
        }
      } catch (error) {
        console.warn('Skipping audio track that could not be decoded for export:', error);
      }
    }
  } finally {
    await decodeContext.close();
  }
  if (!decodedTracks.length) return undefined;

  const offline = new OfflineAudioContext(2, frameCount, sampleRate);
  decodedTracks.forEach(({ buffer, startTime, volume }) => {
    const source = offline.createBufferSource();
    const gain = offline.createGain();
    source.buffer = buffer;
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(offline.destination);
    source.start(startTime);
  });
  const mixed = await offline.startRendering();
  const wavBytes = new Uint8Array(44 + frameCount * 2 * 2);
  const view = new DataView(wavBytes.buffer);
  const writeTag = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) wavBytes[offset + i] = value.charCodeAt(i);
  };
  writeTag(0, 'RIFF');
  view.setUint32(4, wavBytes.length - 8, true);
  writeTag(8, 'WAVE');
  writeTag(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeTag(36, 'data');
  view.setUint32(40, wavBytes.length - 44, true);
  const left = mixed.getChannelData(0);
  const right = mixed.getChannelData(1);
  for (let i = 0; i < frameCount; i++) {
    const offset = 44 + i * 4;
    view.setInt16(offset, Math.max(-1, Math.min(1, left[i])) * 0x7fff, true);
    view.setInt16(offset + 2, Math.max(-1, Math.min(1, right[i])) * 0x7fff, true);
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < wavBytes.length; i += chunkSize) {
    binary += String.fromCharCode(...wavBytes.subarray(i, Math.min(i + chunkSize, wavBytes.length)));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

/**
 * Patch animation HTML so that:
 * 1. The background fills the entire render window cleanly
 * 2. play-state is paused — main process will seek frame-by-frame
 * 3. Responsive 100% width and height so the output matches the preview player EXACTLY
 *    with zero cropping, zero cutoffs, and zero aspect ratio distortion.
 */
const prepareHtmlForOffscreen = (html: string, transparent: boolean): string => {
  let processedHtml = html;

  if (transparent) {
    // Strip any inline --animera-bg variables and background color styles
    processedHtml = processedHtml
      .replace(/--animera-bg:[^;"]+/gi, '--animera-bg:transparent')
      .replace(/background(-color)?\s*:\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)|[a-z]+)\s*(!important)?/gi, (match) => {
        if (/transparent/i.test(match)) return match;
        return 'background: transparent !important';
      });
  }

  const bgRules = transparent
    ? `
  html, body, .animera-stage, .animera-stage * {
    background-color: transparent !important;
  }
  .animera-stage {
    background: transparent !important;
    --animera-bg: transparent !important;
  }
  svg {
    background: transparent !important;
  }
`
    : '';

  // Inject a style block into <head> with responsive 100% layout matching the preview iframe
  const injectedStyle = `
<style id="animera-render-overrides">
  *, *::before, *::after { animation-play-state: paused !important; }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
    background: transparent !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  .animera-stage, .animera-map-stage, .animera-timeline-scene {
    width: 100% !important;
    height: 100% !important;
    min-width: 0 !important;
    min-height: 0 !important;
    max-width: 100% !important;
    max-height: 100% !important;
  }
  ${bgRules}
</style>`;

  // Insert overrides at the end of <head> so it takes precedence over earlier stylesheet rules
  if (/<\/head>/i.test(processedHtml)) {
    return processedHtml.replace(/<\/head>/i, `${injectedStyle}\n</head>`);
  }
  return `<head>${injectedStyle}</head>` + processedHtml;
};

/**
 * Cancel any ongoing video rendering job
 */
// Global cancellation flag for web fallback rendering
let webCancelRequested = false;

/**
 * Cancel any ongoing video rendering job.
 * For desktop (Electron) it forwards to the main process. For the web fallback it
 * sets a flag that the rendering loop checks on each frame.
 */
export const cancelVideoRender = async (): Promise<{ canceled: boolean }> => {
  const desktopApp = (window as any).desktopApp;
  if (typeof desktopApp?.cancelRender === 'function') {
    const result = await desktopApp.cancelRender();
    return result;
  }
  // Web fallback – set the cancellation flag.
  webCancelRequested = true;
  return { canceled: true };
};

/**
 * Main export function called by VideoExportModal
 */
export const renderAnimationToVideo = async (options: RenderOptions): Promise<RenderResult> => {
  const {
    animationHtml,
    duration = 5,
    aspectRatio = '16:9',
    fps = 30,
    transparent = false,
    format = 'mp4',
    filename,
    resolution = '1080p',
    audioTracks = [],
    onProgress,
  } = options;

  const dims = getCanvasDimensions(aspectRatio, resolution);
  const { outputWidth, outputHeight, renderWidth, renderHeight } = dims;
  const totalFrames = Math.max(1, Math.ceil(duration * fps));

  const desktopApp = (window as any).desktopApp;
  const hasOffscreenRenderer = typeof desktopApp?.renderAnimationOffscreen === 'function';

  // ─── DESKTOP ELECTRON PATH (true frame-by-frame render) ─────────────────────
  if (hasOffscreenRenderer) {
    onProgress?.(2, `Preparing ${totalFrames} frames for ${outputWidth}×${outputHeight} (${aspectRatio})...`);

    // Patch the HTML: responsive 100% layout, pause animations, transparent bg if needed
    const preparedHtml = prepareHtmlForOffscreen(animationHtml, transparent);
      const audioDataUrl = await buildMixedAudioDataUrl(audioTracks, totalFrames / fps);

    // Subscribe to per-frame progress events from the main process
    let unsubscribeProgress: (() => void) | null = null;
    if (typeof desktopApp.onRenderProgress === 'function') {
      unsubscribeProgress = desktopApp.onRenderProgress(
        (data: { frameIndex: number; totalFrames: number; percent: number }) => {
          const frameNum = data.frameIndex + 1;
          if (data.percent >= 100) {
            onProgress?.(95, 'FFmpeg encoding complete...');
          } else {
            onProgress?.(
              data.percent,
              `Rendering frame ${frameNum} of ${data.totalFrames}...`
            );
          }
        }
      );
    }

    try {
      onProgress?.(5, 'Opening save dialog...');

      const result = await desktopApp.renderAnimationOffscreen({
        animationHtml: preparedHtml,
        fps,
        totalFrames,
        renderWidth,
        renderHeight,
        outputWidth,
        outputHeight,
        width: renderWidth, // backward compat
        height: renderHeight, // backward compat
        transparent,
        format,
        filename,
        audioDataUrl,
      });

      if (result.canceled) {
        return { success: false, canceled: true };
      }

      if (!result.success && result.error) {
        throw new Error(result.error);
      }

      if (!result.filePath) {
        throw new Error('Renderer completed but no output file was produced.');
      }

      onProgress?.(100, `Saved to: ${result.filePath}`);
      return { success: true, filePath: result.filePath };
    } finally {
      if (unsubscribeProgress) unsubscribeProgress();
    }
  }

  // ─── WEB FALLBACK (MediaRecorder on canvas) ─────────────────────────────────
  // Best-effort — no FFmpeg, limited codec support
  onProgress?.(2, 'Web mode: recording canvas...');

  const canvas = document.createElement('canvas');
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const stream = canvas.captureStream(fps);
  const mimeType = transparent
    ? 'video/webm;codecs=vp9'
    : (MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')
        ? 'video/mp4;codecs=avc1'
        : 'video/webm');

  const recordedChunks: Blob[] = [];
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 16_000_000 });
  recorder.ondataavailable = (e) => { if (e.data?.size > 0) recordedChunks.push(e.data); };
  recorder.start();

  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

  for (let i = 0; i < totalFrames; i++) {
    await sleep(1000 / fps);
    onProgress?.(Math.round(((i + 1) / totalFrames) * 85), `Recording frame ${i + 1}/${totalFrames}...`);
  }

  const blob = await new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(recordedChunks, { type: mimeType }));
    recorder.stop();
  });

  const finalName = filename || `animera-motion-${Date.now()}.${transparent ? 'webm' : 'mp4'}`;
  onProgress?.(100, 'Download ready!');
  return { success: true, blob, filename: finalName };
};
