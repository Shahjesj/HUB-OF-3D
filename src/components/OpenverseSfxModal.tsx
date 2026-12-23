import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Search,
  Volume2,
  VolumeX,
  Play,
  Square,
  Plus,
  Sparkles,
  Loader2,
  ExternalLink,
  Layers,
  Music,
} from 'lucide-react';
import {
  OpenverseSfxItem,
  searchOpenverseSfx,
  playAudioPreview,
  stopAudioPreview,
  CURATED_BUILTIN_SFX,
} from '../lib/openverseService';
import { TimelineSfxClip } from '../lib/timelineTypes';

interface OpenverseSfxModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlayheadTime: number;
  onAddSfxToTimeline: (clip: TimelineSfxClip) => void;
}

const SFX_CATEGORIES = [
  'All',
  'Whoosh',
  'Impact',
  'Cartoon',
  'Pop',
  'Chime',
  'Boom',
  'Sci-Fi',
  'Click',
];

export const OpenverseSfxModal: React.FC<OpenverseSfxModalProps> = ({
  isOpen,
  onClose,
  currentPlayheadTime,
  onAddSfxToTimeline,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [results, setResults] = useState<OpenverseSfxItem[]>(CURATED_BUILTIN_SFX);
  const [isLoading, setIsLoading] = useState(false);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const [insertTime, setInsertTime] = useState(currentPlayheadTime);
  const stopPreviewRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setInsertTime(currentPlayheadTime);
  }, [currentPlayheadTime]);

  useEffect(() => {
    if (!isOpen) {
      stopAudioPreview();
      if (stopPreviewRef.current) {
        stopPreviewRef.current();
        stopPreviewRef.current = null;
      }
      setActivePreviewId(null);
      return;
    }

    const timer = setTimeout(() => {
      fetchSfx();
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, isOpen]);

  const fetchSfx = async () => {
    setIsLoading(true);
    try {
      const data = await searchOpenverseSfx(searchQuery, selectedCategory);
      setResults(data.results);
    } catch (err) {
      console.warn('Error fetching SFX:', err);
      setResults(CURATED_BUILTIN_SFX);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePreview = (item: OpenverseSfxItem) => {
    if (activePreviewId === item.id) {
      stopAudioPreview();
      if (stopPreviewRef.current) {
        stopPreviewRef.current();
        stopPreviewRef.current = null;
      }
      setActivePreviewId(null);
    } else {
      stopAudioPreview();
      setActivePreviewId(item.id);
      stopPreviewRef.current = playAudioPreview(
        item.url,
        item.synthFallbackType,
        () => {
          setActivePreviewId(null);
          stopPreviewRef.current = null;
        }
      );
    }
  };

  const handleAddClip = (item: OpenverseSfxItem) => {
    const clip: TimelineSfxClip = {
      id: `sfx-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      name: item.title,
      startTime: Math.max(0, Number(insertTime) || 0),
      duration: Math.max(0.3, item.durationSec || 1.0),
      audioUrl: item.url,
      volume: 0.8,
      source: item.id.startsWith('ov-') ? 'openverse' : 'synth',
      creator: item.creator,
      license: item.license,
    };

    onAddSfxToTimeline(clip);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fadeIn font-mono">
      <div className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col max-h-[88vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 px-6 border-b border-zinc-800 bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
              <Music size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                Openverse SFX Library
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 font-normal">
                  Creative Commons Audio
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400">
                Search & drop real sound effects directly into your video timeline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition cursor-pointer"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-zinc-800/80 bg-zinc-900/30 space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search whoosh, explosion, pop, boing, laser, rain, applause..."
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-zinc-500 rounded-xl pl-9 pr-8 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Insertion Time Setting */}
            <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-300 shrink-0">
              <span className="text-[10px] text-zinc-400 uppercase">Insert at:</span>
              <input
                type="number"
                step="0.1"
                min="0"
                value={Number(insertTime).toFixed(1)}
                onChange={(e) => setInsertTime(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-14 bg-zinc-950 border border-zinc-700 rounded px-1.5 py-0.5 text-center text-xs text-white focus:outline-none focus:border-zinc-400"
              />
              <span className="text-[10px] text-zinc-400">sec</span>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            {SFX_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg border transition shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-zinc-200 text-black border-zinc-300 font-semibold'
                      : 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 min-h-[300px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-zinc-500 gap-2">
              <Loader2 size={24} className="animate-spin text-zinc-400" />
              <span className="text-xs">Searching Openverse audio repository...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-zinc-500 gap-2">
              <VolumeX size={24} className="text-zinc-600" />
              <span className="text-xs">No sound effects found for &quot;{searchQuery}&quot;</span>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="text-xs text-zinc-300 hover:underline mt-1"
              >
                Reset search to curated library
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {results.map((item) => {
                const isPlaying = activePreviewId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                      isPlaying
                        ? 'bg-zinc-900/90 border-zinc-500 shadow-md ring-1 ring-zinc-500/30'
                        : 'bg-zinc-900/40 border-zinc-800/80 hover:bg-zinc-900/70 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {/* Play / Stop Preview Button */}
                      <button
                        type="button"
                        onClick={() => handleTogglePreview(item)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition cursor-pointer ${
                          isPlaying
                            ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
                            : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700 border border-zinc-700'
                        }`}
                        title={isPlaying ? 'Stop Preview' : 'Play Preview'}
                      >
                        {isPlaying ? <Square size={12} className="fill-current" /> : <Play size={12} className="ml-0.5" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-zinc-200 truncate" title={item.title}>
                            {item.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                          <span className="text-zinc-300 font-mono">{item.durationSec.toFixed(1)}s</span>
                          <span>•</span>
                          <span className="truncate max-w-[110px]" title={item.creator}>
                            {item.creator}
                          </span>
                          <span>•</span>
                          <span className="text-[9px] text-zinc-400 truncate">{item.license}</span>
                        </div>
                      </div>
                    </div>

                    {/* Add to Timeline Action */}
                    <button
                      type="button"
                      onClick={() => handleAddClip(item)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-200 hover:text-black text-zinc-200 border border-zinc-700 text-[11px] font-medium transition shrink-0 cursor-pointer"
                      title={`Add to Timeline at ${Number(insertTime).toFixed(1)}s`}
                    >
                      <Plus size={12} />
                      <span>Add</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 px-6 border-t border-zinc-800 bg-zinc-900/60 flex items-center justify-between text-[11px] text-zinc-400">
          <div className="flex items-center gap-1.5">
            <Sparkles size={12} className="text-zinc-300" />
            <span>Openverse CC audio &bull; Audio clips are cached locally once added.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
