import React, { useState, useRef } from 'react';
import {
  Film, AlertCircle, Save, Plus, X, Check, Zap, Play, User, Smile,
  Compass, Pencil, ChevronRight, Upload, FileText, Sparkles, Layers, Box, Volume2
} from 'lucide-react';
import { QualityLevel, QUALITY_PROFILES, getDefaultQuality } from '../lib/qualityEngine';
import {
  GEMINI_PRESET_VOICES,
  ELEVENLABS_PRESET_VOICES,
  VoiceOption,
  synthesizeVoiceover,
  stageVoicePlayer,
  getVoicePreviewResult,
} from '../lib/audioService';

export interface NewProjectSettings {
  name: string;
  aspectRatio: string;
  animationStyle: 'motion-graphic' | 'animation-2d' | 'stickman' | 'flat-vector' | 'map' | '3d-cartoon' | '3d-informational' | 'pixel-art' | 'vox-collage' | 'ms-paint' | 'custom';
  customStyleDescription?: string;
  mapMode?: boolean;
  map3D?: boolean;
  mapTheme?: string;
  initialMode?: 'blank' | 'scenes' | 'script';
  initialContent?: string;
  voiceProvider?: 'gemini' | 'elevenlabs' | 'google';
  voiceId?: string;
  qualityLevel?: QualityLevel;
}

interface NewProjectConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveAndCreate: (settings: NewProjectSettings) => void;
  onDiscardAndCreate: (settings: NewProjectSettings) => void;
  projectTitle: string;
  hasExistingProject?: boolean;
  nextProjectNumber?: number;
  geminiKey?: string;
  elevenLabsKey?: string;
  defaultVoiceProvider?: 'gemini' | 'elevenlabs' | 'google';
  defaultVoiceId?: string;
}

const ASPECT_RATIOS = [
  { value: '16:9', label: '16:9', sub: 'YouTube / Landscape' },
  { value: '9:16', label: '9:16', sub: 'TikTok / Reels' },
  { value: '1:1', label: '1:1', sub: 'Instagram Feed' },
  { value: '4:5', label: '4:5', sub: 'Instagram Portrait' },
  { value: '4:3', label: '4:3', sub: 'Classic / Presentation' },
];

const ANIMATION_STYLES = [
  {
    value: 'motion-graphic' as const,
    icon: Zap,
    label: 'Motion Graphic',
    desc: 'Sleek animated titles, UI reveals, infographics & brand animations',
    color: 'indigo',
    thumbnail: '/style-thumbnails/motion-graphic.png',
    badge: null,
  },
  {
    value: '3d-cartoon' as const,
    icon: Box,
    label: '3D Cartoon Studio',
    desc: "Egg-body characters, cel-shaded rooms, viral Shorts style (Rick's Clips & Ifology)",
    color: 'fuchsia',
    thumbnail: '/style-thumbnails/3d-cartoon.png',
    badge: '🔥 Viral',
  },
  {
    value: '3d-informational' as const,
    icon: Layers,
    label: '3D Informational',
    desc: 'Infinite grid, hero object showcase — Zagd Films educational documentary style',
    color: 'violet',
    thumbnail: '/style-thumbnails/3d-informational.png',
    badge: '✨ New',
  },
  {
    value: 'animation-2d' as const,
    icon: Play,
    label: '2D Animation',
    desc: 'Character animation, storytelling scenes & cartoon-style motion',
    color: 'sky',
    thumbnail: '/style-thumbnails/2d-animation.png',
    badge: null,
  },
  {
    value: 'flat-vector' as const,
    icon: Smile,
    label: 'Flat Vector Cartoon',
    desc: 'Chibi characters, flat illustration & edutainment YouTube style',
    color: 'emerald',
    thumbnail: '/style-thumbnails/flat-vector.png',
    badge: null,
  },
  {
    value: 'pixel-art' as const,
    icon: Sparkles,
    label: 'Pixel Art',
    desc: 'Retro 8-bit/16-bit pixel style animations and scenes',
    color: 'amber',
    thumbnail: '/style-thumbnails/pixel-art.png',
    badge: '✨ New',
  },
  {
    value: 'vox-collage' as const,
    icon: Layers,
    label: 'Vox Collage',
    desc: 'Bold kinetic typography & mixed-media collage explainer style',
    color: 'rose',
    thumbnail: '/style-thumbnails/vox-collage.png',
    badge: '✨ New',
  },
  {
    value: 'ms-paint' as const,
    icon: Pencil,
    label: 'MS Paint Explainer',
    desc: 'Hand-drawn MS Paint aesthetic — rough, charming, whiteboard style',
    color: 'orange',
    thumbnail: '/style-thumbnails/ms-paint.png',
    badge: '✨ New',
  },
  {
    value: 'stickman' as const,
    icon: User,
    label: 'Stickman / Silhouette',
    desc: 'Minimalist stick figure & silhouette narrative animations',
    color: 'slate',
    thumbnail: '/style-thumbnails/stickman.png',
    badge: null,
  },
  {
    value: 'map' as const,
    icon: Compass,
    label: 'Map Animation',
    desc: 'Live MapLibre GL maps with camera flights & route animations',
    color: 'cyan',
    thumbnail: '/style-thumbnails/map.png',
    badge: null,
  },
  {
    value: 'custom' as const,
    icon: Pencil,
    label: 'Custom Style',
    desc: 'Write your own art style — any look you can imagine',
    color: 'zinc',
    thumbnail: '/style-thumbnails/custom.png',
    badge: null,
  },
];

const MAP_THEMES = ['🌙 Dark', '☀️ Light', '🛰️ Satellite', '🗺️ Voyager'];

const colorMap: Record<string, string> = {
  indigo: 'border-indigo-500 bg-indigo-500/10 text-indigo-300',
  violet: 'border-violet-500 bg-violet-500/10 text-violet-300',
  sky: 'border-sky-500 bg-sky-500/10 text-sky-300',
  emerald: 'border-emerald-500 bg-emerald-500/10 text-emerald-300',
  fuchsia: 'border-fuchsia-500 bg-fuchsia-500/10 text-fuchsia-300',
  cyan: 'border-cyan-500 bg-cyan-500/10 text-cyan-300',
  amber: 'border-amber-500 bg-amber-500/10 text-amber-300',
  rose: 'border-rose-500 bg-rose-500/10 text-rose-300',
  orange: 'border-orange-500 bg-orange-500/10 text-orange-300',
  slate: 'border-slate-500 bg-slate-500/10 text-slate-300',
  zinc: 'border-zinc-500 bg-zinc-500/10 text-zinc-300',
};

const iconColorMap: Record<string, string> = {
  indigo: 'text-indigo-400',
  violet: 'text-violet-400',
  sky: 'text-sky-400',
  emerald: 'text-emerald-400',
  fuchsia: 'text-fuchsia-400',
  cyan: 'text-cyan-400',
  amber: 'text-amber-400',
  rose: 'text-rose-400',
  orange: 'text-orange-400',
  slate: 'text-slate-400',
  zinc: 'text-zinc-400',
};

export const NewProjectConfirmModal: React.FC<NewProjectConfirmModalProps> = ({
  isOpen,
  onClose,
  onSaveAndCreate,
  onDiscardAndCreate,
  projectTitle,
  hasExistingProject = false,
  nextProjectNumber = 1,
  geminiKey = '',
  elevenLabsKey = '',
  defaultVoiceProvider = 'gemini',
  defaultVoiceId = 'Charon',
}) => {
  const [step, setStep] = useState<'confirm' | 'setup'>(hasExistingProject ? 'confirm' : 'setup');
  const [saveChoice, setSaveChoice] = useState<'save' | 'discard' | null>(null);

  const [projectName, setProjectName] = useState(`Animation #${nextProjectNumber}`);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [animationStyle, setAnimationStyle] = useState<NewProjectSettings['animationStyle']>('motion-graphic');
  const [customStyleDescription, setCustomStyleDescription] = useState('');
  const [map3D, setMap3D] = useState(false);
  const [mapTheme, setMapTheme] = useState('🌙 Dark');

  // Voice Narrator selection
  const [voiceProvider, setVoiceProvider] = useState<'gemini' | 'elevenlabs' | 'google'>(defaultVoiceProvider);
  const [voiceId, setVoiceId] = useState<string>(defaultVoiceId || 'Charon');
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [loadingVoiceId, setLoadingVoiceId] = useState<string | null>(null);

  // Initial Content / Script Tabs
  const [inputTab, setInputTab] = useState<'blank' | 'scenes' | 'script'>('blank');
  const [scenesText, setScenesText] = useState('');
  const [scriptText, setScriptText] = useState('');
  const scenesFileInputRef = useRef<HTMLInputElement | null>(null);
  const scriptFileInputRef = useRef<HTMLInputElement | null>(null);

  // Quality Level
  const [qualityLevel, setQualityLevel] = useState<QualityLevel>(getDefaultQuality());

  // Reset on open
  React.useEffect(() => {
    if (isOpen) {
      setStep(hasExistingProject ? 'confirm' : 'setup');
      setSaveChoice(null);
      setProjectName(`Animation #${nextProjectNumber}`);
      setAspectRatio('16:9');
      setAnimationStyle('motion-graphic');
      setCustomStyleDescription('');
      setMap3D(false);
      setMapTheme('🌙 Dark');
      setVoiceProvider(defaultVoiceProvider || 'gemini');
      setVoiceId(defaultVoiceId || 'Charon');
      setPlayingVoiceId(null);
      setLoadingVoiceId(null);
      setInputTab('blank');
      setScenesText('');
      setScriptText('');
      setQualityLevel(getDefaultQuality());
    } else {
      stageVoicePlayer.stop();
      setPlayingVoiceId(null);
      setLoadingVoiceId(null);
    }
  }, [isOpen, hasExistingProject, nextProjectNumber, defaultVoiceProvider, defaultVoiceId]);

  if (!isOpen) return null;

  const handleToggleVoiceSample = (voice: VoiceOption, e: React.MouseEvent) => {
    e.stopPropagation();
    if (playingVoiceId === voice.id) {
      stageVoicePlayer.stop();
      setPlayingVoiceId(null);
      return;
    }

    stageVoicePlayer.stop();
    setPlayingVoiceId(voice.id);
    try {
      const res = getVoicePreviewResult(voice);
      stageVoicePlayer.play(voice.sampleText, res, undefined, () => {
        setPlayingVoiceId(null);
      });
    } catch (err) {
      console.warn('Voice preview failed:', err);
      setPlayingVoiceId(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, targetMode: 'scenes' | 'script') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (typeof text === 'string') {
        if (targetMode === 'scenes') {
          setScenesText(text);
          setInputTab('scenes');
        } else {
          setScriptText(text);
          setInputTab('script');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const buildSettings = (): NewProjectSettings => {
    let initialMode: 'blank' | 'scenes' | 'script' = inputTab;
    let initialContent = '';

    if (inputTab === 'scenes' && scenesText.trim()) {
      initialMode = 'scenes';
      initialContent = scenesText.trim();
    } else if (inputTab === 'script' && scriptText.trim()) {
      initialMode = 'script';
      initialContent = scriptText.trim();
    } else {
      initialMode = 'blank';
    }

    return {
      name: projectName.trim() || `Animation #${nextProjectNumber}`,
      aspectRatio,
      animationStyle,
      customStyleDescription: animationStyle === 'custom' ? customStyleDescription : undefined,
      mapMode: animationStyle === 'map',
      map3D: animationStyle === 'map' ? map3D : false,
      mapTheme: animationStyle === 'map' ? mapTheme : undefined,
      initialMode,
      initialContent,
      voiceProvider,
      voiceId,
      qualityLevel,
    };
  };

  const handleCreate = () => {
    const settings = buildSettings();
    if (saveChoice === 'save') {
      onSaveAndCreate(settings);
    } else {
      onDiscardAndCreate(settings);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden">

        {/* Header */}
        <div className="relative bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center shadow-md">
              <Film size={18} className="text-zinc-200" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight">New Project</h2>
              <p className="text-[11px] text-zinc-400">
                {step === 'confirm' ? `You're editing "${projectTitle || 'Untitled'}"` : 'Configure aspect ratio, style, and script'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Step 1: Confirm save/discard */}
        {step === 'confirm' && (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <AlertCircle size={15} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs text-zinc-300 leading-relaxed">
                Would you like to save your current project before starting fresh?
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => { setSaveChoice('save'); setStep('setup'); }}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-100 text-xs font-semibold transition cursor-pointer"
              >
                <Save size={14} />
                Save &amp; Continue
              </button>
              <button
                onClick={() => { setSaveChoice('discard'); setStep('setup'); }}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-700/80 text-slate-300 text-xs font-medium transition"
              >
                <Plus size={14} />
                Discard &amp; Continue
              </button>
            </div>

            <button onClick={onClose} className="w-full py-2 text-xs text-slate-500 hover:text-slate-300 transition">
              Cancel
            </button>
          </div>
        )}

        {/* Step 2: Project setup */}
        {step === 'setup' && (
          <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">

            {/* Project Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Project Name</label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder={`Animation #${nextProjectNumber}`}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-700 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            {/* Aspect Ratio */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Aspect Ratio</label>
              <div className="flex gap-2 flex-wrap">
                {ASPECT_RATIOS.map((ar) => (
                  <button
                    key={ar.value}
                    type="button"
                    onClick={() => setAspectRatio(ar.value)}
                    className={`flex flex-col items-center px-3 py-2 rounded-xl border text-xs font-medium transition ${
                      aspectRatio === ar.value
                        ? 'bg-indigo-600/20 border-indigo-500 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <span className="font-bold text-[13px]">{ar.label}</span>
                    <span className="text-[9px] mt-0.5 opacity-70">{ar.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Animation Style Selector (Creatorize Visual Card Style) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-fuchsia-400" />
                  Animation Style &amp; Engine
                </label>
                <span className="text-[10px] text-slate-400">
                  {ANIMATION_STYLES.find(s => s.value === animationStyle)?.label}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[310px] overflow-y-auto pr-1">
                {ANIMATION_STYLES.map((style) => {
                  const Icon = style.icon;
                  const isSelected = animationStyle === style.value;
                  return (
                    <button
                      key={style.value}
                      type="button"
                      onClick={() => setAnimationStyle(style.value)}
                      className={`group relative flex flex-col rounded-xl border text-left overflow-hidden transition-all duration-150 ${
                        isSelected
                          ? `${colorMap[style.color]} ring-2 ring-offset-1 ring-offset-slate-900 shadow-lg scale-[1.01]`
                          : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200 hover:bg-slate-900/60'
                      }`}
                    >
                      {/* Visual Thumbnail Preview */}
                      <div className="relative w-full aspect-[16/9] bg-slate-900 overflow-hidden border-b border-slate-800/80">
                        {style.thumbnail ? (
                          <img
                            src={style.thumbnail}
                            alt={style.label}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              // Fallback gracefully if image hasn't loaded yet
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : null}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent pointer-events-none" />

                        {/* Style Badge */}
                        {style.badge && (
                          <span className="absolute top-1.5 left-1.5 text-[8px] font-bold px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-sm text-yellow-300 border border-yellow-500/30">
                            {style.badge}
                          </span>
                        )}

                        {/* Top-right Selected Checkmark */}
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-md">
                            <Check size={10} className="stroke-[3]" />
                          </div>
                        )}

                        {/* Style Icon */}
                        <div className="absolute bottom-1.5 left-2 flex items-center gap-1">
                          <Icon size={12} className={isSelected ? iconColorMap[style.color] : 'text-slate-300'} />
                          <span className="text-[10px] font-bold text-white drop-shadow-sm tracking-tight truncate">
                            {style.label}
                          </span>
                        </div>
                      </div>

                      {/* Card Description */}
                      <div className="p-2 flex flex-col justify-between flex-1">
                        <div className="text-[9px] text-slate-400 group-hover:text-slate-300 leading-snug line-clamp-2">
                          {style.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom style textarea */}
            {animationStyle === 'custom' && (
              <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                <label className="text-xs font-semibold text-slate-300">Describe Your Style</label>
                <textarea
                  value={customStyleDescription}
                  onChange={(e) => setCustomStyleDescription(e.target.value)}
                  rows={3}
                  placeholder="e.g. 2D flat vector cartoon illustration, minimalist chibi character design with round sphere head, floating detached hands, stickman legs, detailed historical costume outfit, clean flat background, educational history YouTube art style..."
                  className="w-full px-3 py-2.5 text-xs bg-slate-950 border border-amber-500/30 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 transition resize-none leading-relaxed"
                />
              </div>
            )}

            {/* Map sub-options */}
            {animationStyle === 'map' && (
              <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-150 p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/20">
                <p className="text-[10px] font-semibold text-cyan-400 uppercase tracking-wide">Map Options</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setMap3D(false)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold border transition ${!map3D ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'}`}
                  >
                    📐 2D Flat
                  </button>
                  <button
                    type="button"
                    onClick={() => setMap3D(true)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold border transition ${map3D ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-600'}`}
                  >
                    🌐 3D Tilt
                  </button>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {MAP_THEMES.map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      onClick={() => setMapTheme(theme)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] border transition ${mapTheme === theme ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-200' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'}`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quality Level Selector */}
            <div className="space-y-2 pt-1 border-t border-slate-800/80">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <span>⚙️</span> Build Quality
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.values(QUALITY_PROFILES)).map((profile) => (
                  <button
                    key={profile.level}
                    type="button"
                    onClick={() => setQualityLevel(profile.level)}
                    className={`relative flex flex-col items-center gap-1 p-2.5 rounded-xl border text-center transition-all duration-150 ${
                      qualityLevel === profile.level
                        ? 'bg-white/5 shadow-md'
                        : 'border-slate-700/60 hover:border-slate-500 bg-transparent'
                    }`}
                    style={qualityLevel === profile.level ? { borderColor: profile.color, boxShadow: `0 0 12px ${profile.color}22` } : {}}
                  >
                    <span className="text-base">{profile.icon}</span>
                    <span className="text-[11px] font-bold text-slate-100">{profile.label}</span>
                    <span className="text-[9px] text-slate-400 leading-tight">{profile.tokenEstimate}</span>
                    <span className="text-[9px] text-slate-500 leading-tight">{profile.timeEstimate}</span>
                    {qualityLevel === profile.level && (
                      <div className="absolute inset-0 rounded-xl opacity-10 pointer-events-none" style={{ background: profile.color }} />
                    )}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                {QUALITY_PROFILES[qualityLevel].description}
              </p>
            </div>

            {/* Voiceover Narrator Selection */}
            <div className="space-y-2 pt-1 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Volume2 size={13} className="text-indigo-400" />
                  Voiceover Narrator
                </label>
                <div className="flex rounded-lg bg-slate-950 p-0.5 border border-slate-800 text-[10px]">
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceProvider('gemini');
                      setVoiceId('Charon');
                    }}
                    className={`px-2 py-0.5 rounded-md font-medium transition ${
                      voiceProvider === 'gemini'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Gemini Audio (Default)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceProvider('elevenlabs');
                      setVoiceId('pNInz6obpgDQGcFmaJgB');
                    }}
                    className={`px-2 py-0.5 rounded-md font-medium transition ${
                      voiceProvider === 'elevenlabs'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ElevenLabs AI
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-0.5">
                {(voiceProvider === 'gemini' ? GEMINI_PRESET_VOICES : ELEVENLABS_PRESET_VOICES).map((voice) => {
                  const isSelected = voiceId === voice.id;
                  const isPlaying = playingVoiceId === voice.id;
                  const isLoading = loadingVoiceId === voice.id;
                  return (
                    <div
                      key={voice.id}
                      onClick={() => setVoiceId(voice.id)}
                      className={`group relative p-2.5 rounded-xl border text-left cursor-pointer transition flex flex-col justify-between ${
                        isSelected
                          ? 'bg-indigo-600/15 border-indigo-500 shadow-sm'
                          : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-white flex items-center gap-1">
                            {voice.name}
                            {isSelected && <Check size={11} className="text-indigo-400" />}
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-indigo-300 font-mono">
                            {voice.gender}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-400 line-clamp-1 leading-snug">
                          {voice.description}
                        </p>
                      </div>

                      <div className="mt-2 pt-1.5 border-t border-slate-800/60 flex items-center justify-between">
                        <span className="text-[8px] text-slate-500 font-medium">
                          {voice.previewCategory}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleToggleVoiceSample(voice, e)}
                          className={`px-2 py-0.5 rounded-md text-[9px] font-medium flex items-center gap-1 transition ${
                            isPlaying
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700'
                          }`}
                        >
                          {isLoading ? (
                            <span className="animate-spin text-[8px]">⏳</span>
                          ) : isPlaying ? (
                            <span>⏹ Stop</span>
                          ) : (
                            <span>▶ Listen</span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Story & Script Input Tabs */}
            <div className="space-y-2.5 pt-1 border-t border-slate-800/80">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <FileText size={13} className="text-indigo-400" />
                  Initial Script or Scenes <span className="text-[10px] font-normal text-slate-500">(Optional)</span>
                </label>
              </div>

              {/* Tag Tabs */}
              <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800 gap-1">
                <button
                  type="button"
                  onClick={() => setInputTab('blank')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-medium transition flex items-center justify-center gap-1.5 ${
                    inputTab === 'blank'
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles size={12} className={inputTab === 'blank' ? 'text-indigo-400' : 'text-slate-500'} />
                  Blank Studio
                </button>
                <button
                  type="button"
                  onClick={() => setInputTab('scenes')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-medium transition flex items-center justify-center gap-1.5 ${
                    inputTab === 'scenes'
                      ? 'bg-sky-600/20 border border-sky-500/40 text-sky-300 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Layers size={12} className={inputTab === 'scenes' ? 'text-sky-400' : 'text-slate-500'} />
                  @scenes (Scene by Scene)
                </button>
                <button
                  type="button"
                  onClick={() => setInputTab('script')}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-medium transition flex items-center justify-center gap-1.5 ${
                    inputTab === 'script'
                      ? 'bg-purple-600/20 border border-purple-500/40 text-purple-300 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileText size={12} className={inputTab === 'script' ? 'text-purple-400' : 'text-slate-500'} />
                  @script (AI Script Agent)
                </button>
              </div>

              {/* Blank description */}
              {inputTab === 'blank' && (
                <p className="text-[11px] text-slate-500 px-1 leading-relaxed">
                  Start with a fresh workspace. You can type prompts or use <span className="text-slate-400 font-mono">@scenes</span> and <span className="text-slate-400 font-mono">@script</span> directly in the chat composer at any time.
                </p>
              )}

              {/* @scenes Tab Content */}
              {inputTab === 'scenes' && (
                <div className="space-y-2 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Describe each scene sequentially:</span>
                    <button
                      type="button"
                      onClick={() => scenesFileInputRef.current?.click()}
                      className="flex items-center gap-1 text-[10px] text-sky-400 hover:text-sky-300 font-medium bg-sky-950/40 border border-sky-500/30 px-2 py-0.5 rounded-lg transition"
                    >
                      <Upload size={11} /> Upload Scenes File (.txt/.md)
                    </button>
                    <input
                      type="file"
                      ref={scenesFileInputRef}
                      accept=".txt,.md,.text"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'scenes')}
                    />
                  </div>
                  <textarea
                    value={scenesText}
                    onChange={(e) => setScenesText(e.target.value)}
                    rows={4}
                    placeholder={`Scene 1: A lone explorer walks across a vast desert as the sun rises...\nScene 2: He discovers a glowing ancient monolith half-buried in the dunes...\nScene 3: The monolith illuminates with glowing cyan glyphs and hums to life...`}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-sky-500/30 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500 transition resize-none leading-relaxed font-mono"
                  />
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Animera will parse your individual scenes and build an animated multi-scene timeline automatically.
                  </p>
                </div>
              )}

              {/* @script Tab Content */}
              {inputTab === 'script' && (
                <div className="space-y-2 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Paste complete voiceover or narrative script:</span>
                    <button
                      type="button"
                      onClick={() => scriptFileInputRef.current?.click()}
                      className="flex items-center gap-1 text-[10px] text-purple-400 hover:text-purple-300 font-medium bg-purple-950/40 border border-purple-500/30 px-2 py-0.5 rounded-lg transition"
                    >
                      <Upload size={11} /> Upload Script File (.txt/.md)
                    </button>
                    <input
                      type="file"
                      ref={scriptFileInputRef}
                      accept=".txt,.md,.text"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, 'script')}
                    />
                  </div>
                  <textarea
                    value={scriptText}
                    onChange={(e) => setScriptText(e.target.value)}
                    rows={4}
                    placeholder={`Paste your entire YouTube or commercial script here...\nExample:\nIn 1969, humanity took its first steps on the lunar surface. The world watched in breathless silence as Neil Armstrong stepped off the ladder and declared: 'One small step for man, one giant leap for mankind.' That moment changed our perception of the cosmos forever.`}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-purple-500/30 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 transition resize-none leading-relaxed"
                  />
                  <div className="p-2.5 rounded-xl bg-purple-950/25 border border-purple-500/20 text-[10px] text-purple-300 flex items-start gap-2">
                    <Sparkles size={13} className="text-purple-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-purple-200">Script Agent Enabled:</strong> Animera will dissect this script, break it down into scene beats, and determine whether each beat should smoothly continue the current scene or transition to a fresh one.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* CTA */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={hasExistingProject ? () => setStep('confirm') : onClose}
                className="text-xs text-slate-500 hover:text-slate-300 transition px-2 py-1"
              >
                {hasExistingProject ? '← Back' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleCreate}
                className="flex items-center gap-2 px-5 py-2.5 bg-zinc-700 hover:bg-zinc-600 text-white text-xs font-semibold rounded-xl shadow-lg transition cursor-pointer"
              >
                <Film size={13} />
                Create Project
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
