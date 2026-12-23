import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Film,
  Mic,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Scissors,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Clock,
  Layers,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { TimelineSfxClip, TimelineVoiceoverTrack } from '../lib/timelineTypes';

interface TimelineEditorProps {
  duration: number;
  currentTime: number;
  isPlaying: boolean;
  onSeek: (time: number) => void;
  onTogglePlay: () => void;
  onRestart: () => void;
  sceneDurations: number[];
  onChangeSceneDurations: (newDurations: number[]) => void;
  onSplitSceneAtPlayhead?: (sceneIndex: number, splitOffset: number) => void;
  onDeleteScene?: (sceneIndex: number) => void;
  voiceoverTrack?: TimelineVoiceoverTrack;
  onChangeVoiceoverOffset?: (newOffset: number) => void;
  onChangeVoiceoverVolume?: (newVolume: number) => void;
  onToggleVoiceoverMute?: () => void;
  sfxClips: TimelineSfxClip[];
  onUpdateSfxClips: (clips: TimelineSfxClip[]) => void;
  onOpenSfxModal: () => void;
}

export const TimelineEditor: React.FC<TimelineEditorProps> = ({
  duration,
  currentTime,
  isPlaying,
  onSeek,
  onTogglePlay,
  onRestart,
  sceneDurations,
  onChangeSceneDurations,
  onSplitSceneAtPlayhead,
  onDeleteScene,
  voiceoverTrack,
  onChangeVoiceoverOffset,
  onChangeVoiceoverVolume,
  onToggleVoiceoverMute,
  sfxClips,
  onUpdateSfxClips,
  onOpenSfxModal,
}) => {
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = standard, 2 = zoomed in
  const [selectedSceneIndex, setSelectedSceneIndex] = useState<number | null>(null);
  const [activeDrag, setActiveDrag] = useState<{
    type: 'playhead' | 'scene-resize' | 'voiceover' | 'sfx';
    index?: number;
    clipId?: string;
    startX: number;
    originalValue: any;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const trackAreaRef = useRef<HTMLDivElement>(null);

  // Normalize segments: ensure we have an array of valid positive numbers
  const safeDurations = useMemo(() => {
    if (Array.isArray(sceneDurations) && sceneDurations.length > 0) {
      return sceneDurations.map((d) => Math.max(0.2, Number(d) || 3));
    }
    if (duration > 0) {
      return [duration];
    }
    return [];
  }, [sceneDurations, duration]);

  const totalCalculatedDuration = useMemo(() => {
    return safeDurations.reduce((acc, d) => acc + d, 0);
  }, [safeDurations]);

  const safeTotalDuration = Math.max(0, totalCalculatedDuration || duration || 0);

  // Pixels per second based on zoom: default ~60px/s up to 180px/s
  const pixelsPerSecond = 55 * zoomLevel;
  const trackWidthPx = Math.max(600, Math.max(5, safeTotalDuration) * pixelsPerSecond);

  // Calculate start and end times for each scene
  const sceneTimeRanges = useMemo(() => {
    let accumulated = 0;
    return safeDurations.map((dur, i) => {
      const start = accumulated;
      const end = accumulated + dur;
      accumulated = end;
      return { index: i, start, end, duration: dur };
    });
  }, [safeDurations]);

  // Current active scene index based on playhead time
  const currentSceneIndex = useMemo(() => {
    if (sceneTimeRanges.length === 0) return -1;
    for (let i = 0; i < sceneTimeRanges.length; i++) {
      if (currentTime >= sceneTimeRanges[i].start && currentTime < sceneTimeRanges[i].end) {
        return i;
      }
    }
    return Math.max(0, sceneTimeRanges.length - 1);
  }, [currentTime, sceneTimeRanges]);

  // Format time display MM:SS.SS
  const formatTime = (sec: number) => {
    const s = Math.max(0, sec);
    const mins = Math.floor(s / 60);
    const secs = (s % 60).toFixed(2);
    return `${String(mins).padStart(2, '0')}:${secs.padStart(5, '0')}`;
  };

  // Convert pixel offset on track area to seconds
  const clientXToSeconds = (clientX: number): number => {
    if (!trackAreaRef.current) return 0;
    const rect = trackAreaRef.current.getBoundingClientRect();
    const offsetX = Math.max(0, clientX - rect.left);
    const sec = offsetX / pixelsPerSecond;
    return Math.max(0, Math.min(safeTotalDuration, sec));
  };

  // Global mouse move and mouse up listeners for smooth scrubbing & dragging
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!activeDrag) return;

      if (activeDrag.type === 'playhead') {
        const newTime = clientXToSeconds(e.clientX);
        onSeek(newTime);
      } else if (activeDrag.type === 'scene-resize') {
        const deltaSec = (e.clientX - activeDrag.startX) / pixelsPerSecond;
        const targetIdx = activeDrag.index!;
        const currentSceneDur = activeDrag.originalValue as number;
        const newDur = Math.max(0.4, Number((currentSceneDur + deltaSec).toFixed(2)));

        const nextDurations = [...safeDurations];
        nextDurations[targetIdx] = newDur;
        onChangeSceneDurations(nextDurations);
      } else if (activeDrag.type === 'voiceover') {
        const deltaSec = (e.clientX - activeDrag.startX) / pixelsPerSecond;
        const origOffset = activeDrag.originalValue as number;
        const nextOffset = Math.max(0, Number((origOffset + deltaSec).toFixed(2)));
        if (onChangeVoiceoverOffset) {
          onChangeVoiceoverOffset(nextOffset);
        }
      } else if (activeDrag.type === 'sfx') {
        const deltaSec = (e.clientX - activeDrag.startX) / pixelsPerSecond;
        const origStart = activeDrag.originalValue as number;
        const nextStart = Math.max(0, Number((origStart + deltaSec).toFixed(2)));

        const nextClips = sfxClips.map((clip) => {
          if (clip.id === activeDrag.clipId) {
            return { ...clip, startTime: nextStart };
          }
          return clip;
        });
        onUpdateSfxClips(nextClips);
      }
    };

    const handleMouseUp = () => {
      if (activeDrag) {
        setActiveDrag(null);
      }
    };

    if (activeDrag) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    activeDrag,
    pixelsPerSecond,
    safeDurations,
    sfxClips,
    onSeek,
    onChangeSceneDurations,
    onChangeVoiceoverOffset,
    onUpdateSfxClips,
  ]);

  // Adjust duration of a scene by delta (+0.5s / -0.5s)
  const adjustSceneDuration = (idx: number, delta: number) => {
    const next = [...safeDurations];
    next[idx] = Math.max(0.5, Number((next[idx] + delta).toFixed(1)));
    onChangeSceneDurations(next);
  };

  // Remove an SFX clip
  const handleDeleteSfx = (clipId: string) => {
    onUpdateSfxClips(sfxClips.filter((c) => c.id !== clipId));
  };

  // Split active scene at playhead
  const handleSplitScene = () => {
    if (!onSplitSceneAtPlayhead) return;
    const current = sceneTimeRanges[currentSceneIndex];
    if (!current) return;
    const offsetInScene = currentTime - current.start;
    if (offsetInScene > 0.4 && offsetInScene < current.duration - 0.4) {
      onSplitSceneAtPlayhead(currentSceneIndex, offsetInScene);
    }
  };

  // Generate ruler tick marks
  const rulerTicks = useMemo(() => {
    const ticks: { time: number; label?: string; isMajor: boolean }[] = [];
    const step = zoomLevel >= 2 ? 0.5 : 1.0;
    const maxTime = Math.ceil(safeTotalDuration + 2);

    for (let t = 0; t <= maxTime; t += step) {
      const isMajor = Math.floor(t) === t;
      ticks.push({
        time: t,
        label: isMajor ? `${t}s` : undefined,
        isMajor,
      });
    }
    return ticks;
  }, [safeTotalDuration, zoomLevel]);

  const playheadLeftPx = Math.min(trackWidthPx, currentTime * pixelsPerSecond);

  return (
    <div
      ref={containerRef}
      className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-3 shadow-xl select-none font-mono text-zinc-300"
    >
      {/* Top Controls & Stats Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-800/80 mb-3 text-xs">
        {/* Playback Transport Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-white text-black flex items-center justify-center transition shadow-md cursor-pointer shrink-0"
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          >
            {isPlaying ? (
              <Pause size={14} className="fill-black" />
            ) : (
              <Play size={14} className="fill-black ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSeek(Math.max(0, currentTime - 1))}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition cursor-pointer"
            title="Step back 1s"
          >
            <SkipBack size={14} />
          </button>

          <button
            type="button"
            onClick={() => onSeek(Math.min(safeTotalDuration, currentTime + 1))}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition cursor-pointer"
            title="Step forward 1s"
          >
            <SkipForward size={14} />
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition cursor-pointer"
            title="Restart playback"
          >
            <RotateCcw size={14} />
          </button>

          {/* Timecode Readout */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] tabular-nums">
            <Clock size={11} className="text-zinc-500" />
            <span className="font-bold text-white">{formatTime(currentTime)}</span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-400">{formatTime(safeTotalDuration)}</span>
          </div>
        </div>

        {/* Timeline Editing Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Split Scene Button */}
          {onSplitSceneAtPlayhead && (
            <button
              type="button"
              onClick={handleSplitScene}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-[11px] transition cursor-pointer"
              title="Split active scene at playhead position"
            >
              <Scissors size={12} className="text-zinc-400" />
              <span>Split Scene</span>
            </button>
          )}

          {/* Delete Selected Scene Button */}
          {onDeleteScene && selectedSceneIndex !== null && selectedSceneIndex >= 0 && selectedSceneIndex < safeDurations.length && (
            <button
              type="button"
              onClick={() => {
                onDeleteScene(selectedSceneIndex);
                setSelectedSceneIndex(null);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-200 border border-red-800 text-[11px] font-medium transition cursor-pointer shadow-sm"
              title={`Delete Scene ${selectedSceneIndex + 1} and renumber remaining scenes`}
            >
              <Trash2 size={12} className="text-red-400" />
              <span>Delete Scene {selectedSceneIndex + 1}</span>
            </button>
          )}

          {/* Add Openverse SFX Button */}
          <button
            type="button"
            onClick={onOpenSfxModal}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/80 text-[11px] font-semibold transition cursor-pointer shadow-sm"
            title="Search and drop sound effects from Openverse into SFX track"
          >
            <Sparkles size={12} className="text-emerald-400" />
            <span>+ Add SFX (Openverse)</span>
          </button>

          {/* Zoom In / Out */}
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.3))}
              className="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800 transition cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut size={12} />
            </button>
            <span className="text-[10px] text-zinc-400 px-1">{Math.round(zoomLevel * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.3))}
              className="p-1 text-zinc-400 hover:text-white rounded hover:bg-zinc-800 transition cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Multi-Track Scrollable Editor Area */}
      <div className="relative flex overflow-x-auto overflow-y-hidden border border-zinc-800/80 rounded-xl bg-zinc-950 scrollbar-thin scrollbar-thumb-zinc-800">
        {/* Left Track Headers (Sticky) */}
        <div className="sticky left-0 z-40 w-32 shrink-0 bg-zinc-900 border-r border-zinc-800 flex flex-col text-[11px] shadow-lg select-none">
          {/* Ruler Header Spacer */}
          <div className="h-7 border-b border-zinc-800 flex items-center px-2.5 text-[10px] text-zinc-500 font-semibold uppercase">
            Timeline
          </div>

          {/* Track 1 Header: SCENES */}
          <div className="h-16 border-b border-zinc-800/80 p-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-zinc-200 font-bold">
              <span className="flex items-center gap-1.5">
                <Film size={12} className="text-zinc-400" />
                Scenes
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300">
                {safeDurations.length}
              </span>
            </div>
            <span className="text-[9px] text-zinc-500 truncate">Drag edge to resize</span>
          </div>

          {/* Track 2 Header: VOICEOVER */}
          <div className="h-14 border-b border-zinc-800/80 p-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-zinc-200 font-bold">
              <span className="flex items-center gap-1.5">
                <Mic size={12} className="text-zinc-400" />
                Voiceover
              </span>
              {onToggleVoiceoverMute && (
                <button
                  type="button"
                  onClick={onToggleVoiceoverMute}
                  className="text-zinc-400 hover:text-white"
                  title={voiceoverTrack?.enabled === false ? 'Unmute' : 'Mute'}
                >
                  {voiceoverTrack?.enabled === false ? <VolumeX size={11} /> : <Volume2 size={11} />}
                </button>
              )}
            </div>
            <span className="text-[9px] text-zinc-500 truncate">Speech / TTS audio</span>
          </div>

          {/* Track 3 Header: SFX */}
          <div className="h-14 p-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-emerald-400 font-bold">
              <span className="flex items-center gap-1.5">
                <Sparkles size={12} className="text-emerald-400" />
                SFX Track
              </span>
              <button
                type="button"
                onClick={onOpenSfxModal}
                className="text-zinc-400 hover:text-emerald-300 cursor-pointer"
                title="Add SFX"
              >
                <Plus size={11} />
              </button>
            </div>
            <span className="text-[9px] text-zinc-500 truncate">{sfxClips.length} clips</span>
          </div>
        </div>

        {/* Right Track Canvas Area */}
        <div
          ref={trackAreaRef}
          style={{ width: `${trackWidthPx}px` }}
          className="relative shrink-0 flex flex-col min-w-full"
        >
          {/* Timecode Ruler */}
          <div
            className="h-7 border-b border-zinc-800 relative bg-zinc-900/40 cursor-pointer"
            onClick={(e) => {
              const sec = clientXToSeconds(e.clientX);
              onSeek(sec);
            }}
          >
            {rulerTicks.map((tick) => (
              <div
                key={tick.time}
                style={{ left: `${tick.time * pixelsPerSecond}px` }}
                className="absolute top-0 bottom-0 pointer-events-none flex flex-col justify-between"
              >
                <div
                  className={`w-[1px] ${
                    tick.isMajor ? 'h-3 bg-zinc-600' : 'h-1.5 bg-zinc-800'
                  }`}
                />
                {tick.label && (
                  <span className="text-[9px] text-zinc-500 -translate-x-1/2 leading-none pb-0.5">
                    {tick.label}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* TRACK 1: SCENES / VIDEO TRACK */}
          <div className="h-16 border-b border-zinc-800/80 relative flex items-center p-1.5 gap-1.5 bg-zinc-950">
            {sceneTimeRanges.length === 0 ? (
              <div className="text-[10px] text-zinc-500 px-3 flex items-center gap-2 select-none">
                <span>Blank Studio &bull; Direct your first scene via prompt, or load @scenes / @script</span>
              </div>
            ) : (
              sceneTimeRanges.map((range) => {
              const widthPx = Math.max(30, range.duration * pixelsPerSecond - 4);
              const isActive = currentSceneIndex === range.index;

              return (
                <div
                  key={range.index}
                  style={{ width: `${widthPx}px` }}
                  className={`relative h-full rounded-xl border flex flex-col justify-between p-1.5 transition-all group shrink-0 ${
                    selectedSceneIndex === range.index
                      ? 'bg-zinc-800 border-red-500/80 text-white shadow-md ring-2 ring-red-500/50'
                      : isActive
                      ? 'bg-zinc-800/95 border-zinc-400 text-white shadow-md ring-1 ring-zinc-400/30'
                      : 'bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:border-zinc-700'
                  }`}
                  onClick={() => {
                    onSeek(range.start);
                    setSelectedSceneIndex(range.index);
                  }}
                >
                  {/* Scene Title & Duration */}
                  <div className="flex items-center justify-between text-[11px] font-semibold leading-none truncate">
                    <span className="truncate flex items-center gap-1">
                      Scene {range.index + 1}
                    </span>
                    <div className="flex items-center gap-1 shrink-0 ml-1">
                      <span className="text-[9px] font-mono opacity-80">
                        {range.duration.toFixed(1)}s
                      </span>
                      {onDeleteScene && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteScene(range.index);
                            if (selectedSceneIndex === range.index) setSelectedSceneIndex(null);
                          }}
                          className="p-0.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-950/60 opacity-0 group-hover:opacity-100 transition cursor-pointer"
                          title={`Delete Scene ${range.index + 1}`}
                        >
                          <Trash2 size={10} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inline Duration Fine Adjust Controls */}
                  <div className="flex items-center justify-between text-[9px] opacity-70 group-hover:opacity-100 transition">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          adjustSceneDuration(range.index, -0.5);
                        }}
                        className="px-1 py-0.2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-[8px]"
                        title="Reduce duration by 0.5s"
                      >
                        -0.5s
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          adjustSceneDuration(range.index, 0.5);
                        }}
                        className="px-1 py-0.2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-[8px]"
                        title="Increase duration by 0.5s"
                      >
                        +0.5s
                      </button>
                    </div>

                    <span className="text-[8px] text-zinc-500">
                      {range.start.toFixed(1)}s-{range.end.toFixed(1)}s
                    </span>
                  </div>

                  {/* RIGHT DRAG RESIZE HANDLE */}
                  <div
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setActiveDrag({
                        type: 'scene-resize',
                        index: range.index,
                        startX: e.clientX,
                        originalValue: range.duration,
                      });
                    }}
                    className="absolute right-0 top-0 bottom-0 w-2.5 cursor-ew-resize hover:bg-zinc-400/40 rounded-r-xl transition flex items-center justify-center group-hover:opacity-100"
                    title="Drag left/right to adjust scene length"
                  >
                    <div className="w-[2px] h-4 bg-zinc-500 rounded-full" />
                  </div>
                </div>
              );
            }))}
          </div>

          {/* TRACK 2: VOICEOVER TRACK */}
          <div className="h-14 border-b border-zinc-800/80 relative flex items-center p-1 bg-zinc-950/60">
            {voiceoverTrack && voiceoverTrack.duration > 0 ? (
              <div
                style={{
                  left: `${(voiceoverTrack.offset || 0) * pixelsPerSecond}px`,
                  width: `${Math.max(40, voiceoverTrack.duration * pixelsPerSecond)}px`,
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  setActiveDrag({
                    type: 'voiceover',
                    startX: e.clientX,
                    originalValue: voiceoverTrack.offset || 0,
                  });
                }}
                className="absolute top-1 bottom-1 rounded-xl bg-purple-950/60 border border-purple-700/60 flex items-center justify-between px-2 cursor-grab active:cursor-grabbing hover:bg-purple-900/60 transition group shadow-sm text-purple-200"
                title="Drag to shift voiceover timing across timeline"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-semibold truncate">
                  <Mic size={11} className="text-purple-400 shrink-0" />
                  <span className="truncate">Voiceover Narration</span>
                </div>

                {/* Decorative Waveform Bars */}
                <div className="flex items-center gap-[2px] opacity-70">
                  <div className="w-[2px] h-2 bg-purple-400 rounded-full" />
                  <div className="w-[2px] h-4 bg-purple-300 rounded-full" />
                  <div className="w-[2px] h-3 bg-purple-400 rounded-full" />
                  <div className="w-[2px] h-5 bg-purple-200 rounded-full" />
                  <div className="w-[2px] h-3 bg-purple-300 rounded-full" />
                </div>

                <span className="text-[9px] font-mono text-purple-300">
                  {voiceoverTrack.duration.toFixed(1)}s
                </span>
              </div>
            ) : (
              <div className="text-[10px] text-zinc-600 px-3 flex items-center gap-2">
                <span>No voiceover audio generated yet (speak in script or generate TTS to see waveform)</span>
              </div>
            )}
          </div>

          {/* TRACK 3: SFX TRACK */}
          <div className="h-14 relative flex items-center p-1 bg-zinc-950">
            {sfxClips.map((clip) => {
              const leftPx = clip.startTime * pixelsPerSecond;
              const widthPx = Math.max(35, clip.duration * pixelsPerSecond);

              return (
                <div
                  key={clip.id}
                  style={{ left: `${leftPx}px`, width: `${widthPx}px` }}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    setActiveDrag({
                      type: 'sfx',
                      clipId: clip.id,
                      startX: e.clientX,
                      originalValue: clip.startTime,
                    });
                  }}
                  className="absolute top-1 bottom-1 rounded-xl bg-emerald-950/70 border border-emerald-700/70 hover:border-emerald-500 text-emerald-200 flex items-center justify-between px-2 cursor-grab active:cursor-grabbing transition shadow-sm group"
                  title={`${clip.name} (${clip.duration.toFixed(1)}s) — Drag to reposition`}
                >
                  <div className="flex items-center gap-1 text-[10px] font-semibold truncate min-w-0">
                    <Sparkles size={10} className="text-emerald-400 shrink-0" />
                    <span className="truncate">{clip.name}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSfx(clip.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-0.5 text-emerald-400 hover:text-red-400 rounded transition cursor-pointer"
                    title="Delete SFX clip"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              );
            })}

            {sfxClips.length === 0 && (
              <div className="text-[10px] text-zinc-600 px-3 flex items-center gap-2">
                <span>SFX Track empty &bull; Click &quot;+ Add SFX (Openverse)&quot; above to drop whooshes, impacts & boings</span>
              </div>
            )}
          </div>

          {/* DRAGGABLE PLAYHEAD NEEDLE */}
          <div
            style={{ left: `${playheadLeftPx}px` }}
            className="absolute top-0 bottom-0 w-[2px] bg-red-500 z-30 pointer-events-none"
          >
            {/* Playhead Scrubber Cap */}
            <div
              onMouseDown={(e) => {
                e.stopPropagation();
                setActiveDrag({
                  type: 'playhead',
                  startX: e.clientX,
                  originalValue: currentTime,
                });
              }}
              className="pointer-events-auto -translate-x-1/2 -top-1 w-3.5 h-3.5 bg-red-500 hover:bg-red-400 rounded-sm shadow-md cursor-ew-resize flex items-center justify-center transition"
              title={`Playhead: ${formatTime(currentTime)}`}
            >
              <div className="w-1 h-1 bg-white rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
