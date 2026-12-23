import React, { useState, useEffect } from 'react';
import { Video, Film, Download, X, Check, Loader2, Sparkles, Layers, Cpu, ChevronDown, ChevronRight, Terminal } from 'lucide-react';
import { renderAnimationToVideo, cancelVideoRender } from '../lib/videoRenderer';

interface VideoExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Full standalone HTML document string from getIframeDoc() — used by the offscreen renderer */
  animationHtml: string;
  duration: number;
  aspectRatio: string;
  defaultTransparent?: boolean;
  animationStyle?: string;
  audioTracks?: Array<{ audioUrl: string; startTime: number; volume: number }>;
}

export const VideoExportModal: React.FC<VideoExportModalProps> = ({
  isOpen,
  onClose,
  animationHtml,
  duration,
  aspectRatio,
  defaultTransparent = false,
  animationStyle = 'motion-graphic',
  audioTracks = [],
}) => {
  const [transparent, setTransparent] = useState(defaultTransparent);
  const [resolution, setResolution] = useState<'1080p' | '4k'>('1080p');
  const [fps, setFps] = useState<number>(30);
  const [isRendering, setIsRendering] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [completed, setCompleted] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  // Blender EEVEE render state
  const [showBlender, setShowBlender] = useState(false);
  const [blenderAvailable, setBlenderAvailable] = useState<boolean | null>(null);
  const [blenderPath, setBlenderPath] = useState<string>('');
  const [isBlenderRendering, setIsBlenderRendering] = useState(false);
  const [blenderCompleted, setBlenderCompleted] = useState(false);
  const [blenderError, setBlenderError] = useState<string | null>(null);
  const [blenderLog, setBlenderLog] = useState<string[]>([]);
  const [blenderFilePath, setBlenderFilePath] = useState<string>('');

  const totalFrames = Math.max(1, Math.ceil(duration * fps));
  const isElectron = typeof window !== 'undefined' && !!(window as any).desktopApp?.isElectron;
  const is3dStyle = animationStyle === '3d-cartoon' || animationStyle === '3d-informational';

  useEffect(() => {
    if (isOpen) {
      setTransparent(defaultTransparent);
      setFps(30);
      setIsRendering(false);
      setIsCancelling(false);
      setProgress(0);
      setStatusText('');
      setCompleted(false);
      setRenderError(null);
      setBlenderCompleted(false);
      setBlenderError(null);
      setBlenderLog([]);
      setBlenderFilePath('');
      setShowBlender(false);

      // Check if Blender is available (Electron only)
      if (isElectron && (window as any).desktopApp?.blenderCheck) {
        (window as any).desktopApp.blenderCheck().then((res: any) => {
          setBlenderAvailable(res.available);
          setBlenderPath(res.path || '');
        }).catch(() => setBlenderAvailable(false));
      }
    }
  }, [isOpen, defaultTransparent, isElectron]);

  if (!isOpen) return null;

  const handleStartRender = async () => {
    setRenderError(null);
    if (!animationHtml || animationHtml.trim().length === 0) {
      setRenderError('No animation content available to render. Please generate or preview an animation first.');
      return;
    }

    try {
      setIsRendering(true);
      setCompleted(false);
      setProgress(0);
      setStatusText('Preparing render pipeline...');

      const result = await renderAnimationToVideo({
        animationHtml,
        duration: Math.max(0.5, duration),
        aspectRatio,
        fps,
        transparent,
        resolution,
        audioTracks,
        onProgress: (p, status) => {
          setProgress(p);
          setStatusText(status);
        },
      });

      if (result.canceled) {
        setIsRendering(false);
        setStatusText('Export canceled by user (no save location chosen).');
        return;
      }

      if (result.filePath) {
        setCompleted(true);
        setStatusText(`Video successfully rendered with FFmpeg!\nSaved to: ${result.filePath}`);
      } else if (result.blob) {
        const url = URL.createObjectURL(result.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = result.filename || 'animera-video.mp4';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setCompleted(true);
        setStatusText('Download started! Video saved to your system.');
      }
    } catch (err: any) {
      console.error('Video rendering failure:', err);
      const msg = err?.message || 'Failed to encode video.';
      setRenderError(msg);
      setStatusText(`Render error: ${msg}`);
    } finally {
      setIsRendering(false);
    }
  };

  const handleCancel = async () => {
    if (isRendering) {
      setIsCancelling(true);
      setStatusText('Cancelling render and cleaning up...');
      try {
        await cancelVideoRender();
      } catch (e) {
        console.warn('Cancel error:', e);
      } finally {
        setIsRendering(false);
        setIsCancelling(false);
        setStatusText('Render canceled by user.');
      }
    } else {
      onClose();
    }
  };

  const handleBlenderRender = async () => {
    if (!isElectron || !(window as any).desktopApp?.blenderRender) return;
    setBlenderError(null);
    setBlenderLog([]);
    setBlenderFilePath('');
    setBlenderCompleted(false);
    setIsBlenderRendering(true);

    // Subscribe to live log updates
    const unsubscribe = (window as any).desktopApp?.onBlenderProgress?.((data: { log: string }) => {
      setBlenderLog(prev => [...prev.slice(-60), data.log.trim()].filter(Boolean));
    });

    try {
      const [w, h] = aspectRatio === '9:16' ? [1080, 1920] : aspectRatio === '1:1' ? [1080, 1080] : [1920, 1080];
      const result = await (window as any).desktopApp.blenderRender({
        heroObjectName: 'HeroObject',
        description: 'Animera 3D Scene',
        fps,
        width: w,
        height: h,
        totalFrames,
      });

      if (result.canceled) {
        setStatusText('Blender render canceled.');
      } else if (result.success) {
        setBlenderCompleted(true);
        setBlenderFilePath(result.filePath || '');
        setBlenderLog(prev => [...prev, `✅ Blender render complete → ${result.filePath}`]);
      } else {
        setBlenderError(result.error || 'Blender render failed.');
      }
    } catch (err: any) {
      setBlenderError(err?.message || 'Blender IPC error.');
    } finally {
      setIsBlenderRendering(false);
      if (unsubscribe) unsubscribe();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl shadow-indigo-500/10 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/60 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
              <Film size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Render &amp; Export Video</h3>
              <p className="text-[11px] text-slate-400 font-medium">
                {duration.toFixed(1)}s &middot; {aspectRatio} &middot; <span className="text-indigo-400 font-semibold">{totalFrames} frames @ {fps} FPS</span>
              </p>
            </div>
          </div>
          <button
            onClick={handleCancel}
            disabled={isCancelling}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition disabled:opacity-40"
            title={isRendering ? 'Cancel Render' : 'Close'}
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Format / Transparency Settings */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-300">
              Export Video Type
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isRendering}
                onClick={() => setTransparent(false)}
                className={`p-3 rounded-xl border text-left transition ${
                  !transparent
                    ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-100">Standard MP4</span>
                  {!transparent && <Check size={14} className="text-indigo-400" />}
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  With studio background. Ready for YouTube, Instagram, X, or web playback.
                </p>
              </button>

              <button
                type="button"
                disabled={isRendering}
                onClick={() => setTransparent(true)}
                className={`p-3 rounded-xl border text-left transition ${
                  transparent
                    ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-100 flex items-center gap-1">
                    <Layers size={12} className="text-indigo-400" /> Transparent Video
                  </span>
                  {transparent && <Check size={14} className="text-indigo-400" />}
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Alpha channel enabled (.mov ProRes 4444 or .webm). Drag directly into Premiere, After Effects, DaVinci &amp; CapCut.
                </p>
              </button>
            </div>
          </div>

          {/* Resolution: 1080p vs 4K Ultra HD */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-300 font-typewriter uppercase tracking-wide">
                Resolution &amp; Quality
              </label>
              <span className="text-[10px] font-mono-code text-zinc-400">
                {resolution === '4k' ? '3840×2160 (4K Master)' : '1920×1080 (Full HD)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isRendering}
                onClick={() => setResolution('1080p')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  resolution === '1080p'
                    ? 'bg-zinc-800 border-white text-white shadow-sm'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold font-typewriter">1080p Full HD</span>
                  {resolution === '1080p' && <Check size={12} className="text-white" />}
                </div>
                <p className="text-[9px] text-zinc-400 leading-tight font-mono-code">
                  Fast rendering, optimal for YouTube Shorts, Reels &amp; TikTok.
                </p>
              </button>

              <button
                type="button"
                disabled={isRendering}
                onClick={() => setResolution('4k')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  resolution === '4k'
                    ? 'bg-zinc-800 border-white text-white shadow-sm'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold font-typewriter">4K Ultra HD ✨</span>
                  {resolution === '4k' && <Check size={12} className="text-white" />}
                </div>
                <p className="text-[9px] text-zinc-400 leading-tight font-mono-code">
                  Cinematic 3840×2160 master quality. Crisp vector lines on high-DPI displays.
                </p>
              </button>
            </div>
          </div>

          {/* Frame Rate / FPS Settings */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-300">
                Frame Rate
              </label>
              <span className="text-[11px] font-mono text-indigo-400 font-semibold">
                {totalFrames} frames ({fps} FPS)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 24, label: '24 FPS', desc: 'Cinematic / Fastest' },
                { value: 30, label: '30 FPS', desc: 'Standard Smooth' },
                { value: 60, label: '60 FPS', desc: 'Ultra 60fps Pro' },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  disabled={isRendering}
                  onClick={() => setFps(item.value)}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    fps === item.value
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-slate-100">{item.label}</span>
                    {fps === item.value && <Check size={12} className="text-indigo-400" />}
                  </div>
                  <p className="text-[9px] text-slate-400 leading-tight">
                    {item.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Resolution: 1080p vs 4K Ultra HD */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-300 font-typewriter uppercase tracking-wide">
                Resolution &amp; Quality
              </label>
              <span className="text-[10px] font-mono-code text-zinc-400">
                {resolution === '4k' ? '3840×2160 (4K Master)' : '1920×1080 (Full HD)'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isRendering}
                onClick={() => setResolution('1080p')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  resolution === '1080p'
                    ? 'bg-zinc-800 border-white text-white shadow-sm'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold font-typewriter">1080p Full HD</span>
                  {resolution === '1080p' && <Check size={12} className="text-white" />}
                </div>
                <p className="text-[9px] text-zinc-400 leading-tight font-mono-code">
                  Fast rendering, optimal for YouTube Shorts, Reels &amp; TikTok.
                </p>
              </button>

              <button
                type="button"
                disabled={isRendering}
                onClick={() => setResolution('4k')}
                className={`p-2.5 rounded-xl border text-left transition ${
                  resolution === '4k'
                    ? 'bg-zinc-800 border-white text-white shadow-sm'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-xs font-bold font-typewriter">4K Ultra HD ✨</span>
                  {resolution === '4k' && <Check size={12} className="text-white" />}
                </div>
                <p className="text-[9px] text-zinc-400 leading-tight font-mono-code">
                  Cinematic 3840×2160 master quality. Crisp vector lines on high-DPI displays.
                </p>
              </button>
            </div>
          </div>

          {/* Render Error Banner */}
          {renderError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-rose-200">
                <X size={14} className="text-rose-400 shrink-0" />
                <span>Export Error</span>
              </div>
              <p className="text-[11px] text-rose-300/90 whitespace-pre-wrap leading-relaxed">
                {renderError}
              </p>
            </div>
          )}

          {/* Render progress / info */}
          {isRendering || completed || (!renderError && statusText) ? (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium whitespace-pre-line">{statusText}</span>
                <span className="font-mono text-indigo-400 font-bold">{progress}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : !renderError ? (
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 text-[11px] text-slate-400 flex items-start gap-2.5">
              <Sparkles size={15} className="text-indigo-400 shrink-0 mt-0.5" />
              <span>
                Animera&apos;s rendering engine will seek through the timeline frame-by-frame at {fps} FPS ({totalFrames} total frames) to ensure smooth vector motion graphics with zero dropped frames.
              </span>
            </div>
          ) : null}

          {/* ── Blender EEVEE Render Section ── */}
          {isElectron && (
            <div className="border border-slate-800 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowBlender(v => !v)}
                className="w-full flex items-center justify-between p-3 bg-slate-950/70 hover:bg-slate-800/50 transition text-left"
              >
                <div className="flex items-center gap-2">
                  <Cpu size={14} className="text-violet-400" />
                  <span className="text-xs font-semibold text-slate-200">Blender EEVEE 3D Render</span>
                  {blenderAvailable === true && (
                    <span className="text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md px-1.5 py-0.5">AVAILABLE</span>
                  )}
                  {blenderAvailable === false && (
                    <span className="text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-md px-1.5 py-0.5">NOT FOUND</span>
                  )}
                </div>
                {showBlender ? <ChevronDown size={14} className="text-slate-400" /> : <ChevronRight size={14} className="text-slate-400" />}
              </button>

              {showBlender && (
                <div className="p-3 bg-slate-950/40 space-y-3 border-t border-slate-800">
                  {blenderAvailable === false ? (
                    <div className="text-[11px] text-slate-400 leading-relaxed">
                      <p className="text-rose-300 font-semibold mb-1">Blender not detected on your system.</p>
                      <p>Download and install <strong>Blender 4.x</strong> from <span className="text-indigo-400">blender.org</span>, then reopen this panel. Blender EEVEE produces cinematic 3D renders with ray-traced lighting — ideal for 3D Informational &amp; 3D Cartoon styles.</p>
                    </div>
                  ) : blenderAvailable === true ? (
                    <>
                      <div className="text-[10px] text-slate-400 bg-slate-900/60 rounded-lg p-2 border border-slate-800">
                        <span className="text-slate-500">Engine:</span>{' '}
                        <span className="text-violet-300 font-mono">{blenderPath}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Renders a Zagd-style 3D informational scene via Blender EEVEE (headless background render). Best for <strong className="text-slate-200">3D Informational</strong> &amp; <strong className="text-slate-200">3D Cartoon</strong> styles. A save dialog will appear to choose output path.
                      </p>

                      {blenderError && (
                        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-300">
                          {blenderError}
                        </div>
                      )}

                      {blenderLog.length > 0 && (
                        <div className="rounded-lg bg-black/60 border border-slate-800 p-2.5 max-h-28 overflow-y-auto">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <Terminal size={11} className="text-slate-500" />
                            <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">Blender Log</span>
                          </div>
                          {blenderLog.map((line, i) => (
                            <p key={i} className="text-[9px] font-mono text-slate-400 leading-relaxed">{line}</p>
                          ))}
                        </div>
                      )}

                      {blenderCompleted && blenderFilePath && (
                        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300">
                          <Check size={12} className="inline mr-1" />
                          Blender render complete! Saved to:{' '}
                          <span className="font-mono text-emerald-200 break-all">{blenderFilePath}</span>
                        </div>
                      )}

                      {!blenderCompleted && (
                        <button
                          type="button"
                          disabled={isBlenderRendering}
                          onClick={handleBlenderRender}
                          className="w-full flex items-center justify-center gap-2 py-2 px-4 text-xs font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-xl shadow-lg shadow-violet-600/20 transition disabled:opacity-50"
                        >
                          {isBlenderRendering ? (
                            <>
                              <Loader2 size={13} className="animate-spin" />
                              <span>Rendering in Blender...</span>
                            </>
                          ) : (
                            <>
                              <Cpu size={13} />
                              <span>Render with Blender EEVEE</span>
                            </>
                          )}
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <Loader2 size={13} className="animate-spin text-slate-500" />
                      <span>Checking for Blender installation...</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <button
            type="button"
            disabled={isCancelling}
            onClick={handleCancel}
            className={`px-4 py-2 text-xs font-medium rounded-xl transition ${
              isRendering
                ? 'bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {isCancelling ? 'Cancelling...' : isRendering ? 'Cancel Render' : completed ? 'Done' : 'Cancel'}
          </button>

          {!completed ? (
            <button
              type="button"
              disabled={isRendering}
              onClick={handleStartRender}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 transition disabled:opacity-50"
            >
              {isRendering ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Rendering...</span>
                </>
              ) : (
                <>
                  <Download size={13} />
                  <span>{transparent ? 'Render Transparent Video' : 'Render MP4 Video'}</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition"
            >
              <Check size={14} />
              <span>Finished</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
