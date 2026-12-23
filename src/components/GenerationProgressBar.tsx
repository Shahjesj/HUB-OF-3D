import React from 'react';
import { Sparkles, Film, Wand2, CheckCircle2, Clock, Layers } from 'lucide-react';

interface GenerationProgressBarProps {
  progress: number;
  stage: string;
  statusStep?: string;
  isRefinement?: boolean;
  refinementIntent?: 'append' | 'edit' | 'replace' | null;
  elapsedSeconds: number;
  variant?: 'overlay' | 'inline' | 'top-bar';
}

const MILESTONES = [
  { label: 'Scene Logic', min: 0, max: 25 },
  { label: 'Keyframes', min: 25, max: 55 },
  { label: 'Transitions', min: 55, max: 85 },
  { label: 'Stage Render', min: 85, max: 100 },
];

export const GenerationProgressBar: React.FC<GenerationProgressBarProps> = ({
  progress,
  stage,
  statusStep,
  isRefinement = false,
  refinementIntent,
  elapsedSeconds,
  variant = 'overlay',
}) => {
  const roundedPercent = Math.min(100, Math.max(0, Math.round(progress)));
  const isComplete = roundedPercent >= 100;

  const title = isRefinement
    ? refinementIntent === 'append'
      ? 'Adding Scene to Timeline'
      : 'Refining Animation'
    : 'Synthesizing Animation';

  const subtitle =
    statusStep ||
    (isRefinement
      ? refinementIntent === 'append'
        ? 'Sequencing next motion chapter & transition curves'
        : 'Adjusting styles, timings and keyframe properties'
      : 'Generating CSS keyframes, SVG paths & easing');

  // Top Bar Variant (sleek header line)
  if (variant === 'top-bar') {
    return (
      <div className="w-full h-1 bg-slate-900 overflow-hidden relative">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-300 ease-out relative"
          style={{ width: `${roundedPercent}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-loading-shimmer" />
        </div>
      </div>
    );
  }

  // Inline Variant (for chat or composer)
  if (variant === 'inline') {
    return (
      <div className="w-full bg-slate-900/95 border border-indigo-500/30 rounded-xl p-3 shadow-lg">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-5 h-5 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shrink-0">
              {isComplete ? (
                <CheckCircle2 size={12} className="text-emerald-400" />
              ) : (
                <Wand2 size={11} className="text-indigo-400 animate-spin" />
              )}
            </div>
            <span className="text-xs font-semibold text-slate-200 truncate">{title}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-bold font-mono text-indigo-300">{roundedPercent}%</span>
          </div>
        </div>

        {/* Progress Track */}
        <div className="w-full h-2 bg-slate-950 rounded-full border border-slate-800 overflow-hidden relative mb-1.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-200 ease-out relative shadow-[0_0_8px_rgba(99,102,241,0.5)]"
            style={{ width: `${roundedPercent}%` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-loading-shimmer" />
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span className="truncate pr-2">{stage || subtitle}</span>
          <span className="shrink-0 font-mono text-slate-500">{elapsedSeconds.toFixed(1)}s</span>
        </div>
      </div>
    );
  }

  // Full Screen / Canvas Overlay Variant
  return (
    <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-md z-30 flex flex-col items-center justify-center p-4 sm:p-6 text-center animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl overflow-hidden text-left">
        {/* Ambient background glow */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600/30 to-purple-600/30 border border-indigo-500/40 flex items-center justify-center shadow-inner shrink-0">
              {isComplete ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : isRefinement && refinementIntent === 'append' ? (
                <Film className="w-5 h-5 text-indigo-400 animate-pulse" />
              ) : isRefinement ? (
                <Layers className="w-5 h-5 text-indigo-400 animate-pulse" />
              ) : (
                <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                {title}
                {isComplete && (
                  <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    Ready
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{subtitle}</p>
            </div>
          </div>

          {/* Percentage Indicator */}
          <div className="text-right shrink-0">
            <div className="text-2xl font-black font-mono tracking-tight bg-gradient-to-r from-indigo-300 via-purple-200 to-pink-300 bg-clip-text text-transparent">
              {roundedPercent}%
            </div>
            <div className="flex items-center justify-end gap-1 text-[10px] font-mono text-slate-400">
              <Clock size={10} />
              <span>{elapsedSeconds.toFixed(1)}s</span>
            </div>
          </div>
        </div>

        {/* The Main Loading Bar */}
        <div className="mb-4">
          <div className="w-full h-3.5 bg-slate-950 rounded-full border border-slate-700/80 p-0.5 shadow-inner overflow-hidden relative">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-200 ease-out relative shadow-[0_0_12px_rgba(99,102,241,0.6)]"
              style={{ width: `${Math.max(4, roundedPercent)}%` }}
            >
              {/* Shimmer light sweep */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-loading-shimmer" />
            </div>
          </div>
        </div>

        {/* Active Stage & Status Text */}
        <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800/80 rounded-xl px-3 py-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping shrink-0" />
          <span className="text-xs text-slate-200 font-medium truncate">{stage}</span>
        </div>

        {/* Milestone Steps */}
        <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-slate-800/80">
          {MILESTONES.map((milestone, idx) => {
            const isStepActive = roundedPercent >= milestone.min;
            const isStepFinished = roundedPercent >= milestone.max;

            return (
              <div key={idx} className="flex flex-col items-center text-center">
                <div
                  className={`w-full h-1 rounded-full mb-1.5 transition-colors duration-300 ${
                    isStepFinished
                      ? 'bg-indigo-500'
                      : isStepActive
                      ? 'bg-indigo-500/60 animate-pulse'
                      : 'bg-slate-800'
                  }`}
                />
                <span
                  className={`text-[10px] font-medium leading-tight truncate w-full ${
                    isStepActive ? 'text-indigo-200' : 'text-slate-500'
                  }`}
                >
                  {milestone.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
