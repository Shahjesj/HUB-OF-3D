import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Film, AlertCircle, Save, Plus, X, Check, Zap, Play, User, Smile,
  Compass, Pencil, ChevronRight, Upload, FileText, Sparkles, Layers, Box, Volume2, Lock, Loader2,
  Search, Sliders, Eye
} from 'lucide-react';
import { QualityLevel, QUALITY_PROFILES, getDefaultQuality, getQualityProfile } from '../lib/qualityEngine';
import {
  ANIMATION_STYLES as OPUSCAR_STYLES,
  STYLE_CATEGORIES,
  getStyleById,
  AnimationStyleDefinition,
} from '../lib/styleEngine';
import {
  GEMINI_PRESET_VOICES,
  ELEVENLABS_PRESET_VOICES,
  VoiceOption,
  stageVoicePlayer,
  getVoicePreviewResult,
  fetchAndCacheVoicePreview,
} from '../lib/audioService';

export interface NewProjectSettings {
  name: string;
  aspectRatio: string;
  animationStyle: string;
  customStyleDescription?: string;
  styleParameters?: Record<string, any>;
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
  { value: '16:9', label: '16:9', sub: 'YouTube' },
  { value: '9:16', label: '9:16', sub: 'Shorts/Reels' },
  { value: '1:1', label: '1:1', sub: 'Square' },
  { value: '4:5', label: '4:5', sub: 'Portrait' },
  { value: '4:3', label: '4:3', sub: 'Classic' },
];

const ANIMATION_STYLES = [
  {
    value: '3d-cartoon' as const,
    icon: Box,
    label: '3D Cartoon Studio',
    desc: "Egg-body characters, warm stylized rooms (Rick's Clips style)",
    thumbnail: '/style-thumbnails/3d-cartoon.png',
    badge: 'POPULAR',
  },
  {
    value: '3d-informational' as const,
    icon: Layers,
    label: '3D Informational',
    desc: 'Infinite blue grid, hero object showcase (Zack D Films style)',
    thumbnail: '/style-thumbnails/3d-informational.png',
    badge: 'NEW',
  },
  {
    value: 'motion-graphic' as const,
    icon: Zap,
    label: 'Motion Graphic',
    desc: 'Kinetic typography, UI card reveals, clean corporate branding',
    thumbnail: '/style-thumbnails/motion-graphic.png',
    badge: null,
  },
  {
    value: 'animation-2d' as const,
    icon: Play,
    label: '2D Animation',
    desc: 'Full-body vector cartoon character narrative animation',
    thumbnail: '/style-thumbnails/2d-animation.png',
    badge: null,
  },
  {
    value: 'flat-vector' as const,
    icon: Smile,
    label: 'Flat Vector Chibi',
    desc: 'Chibi figures, flat pastel colors, clean edutainment visuals',
    thumbnail: '/style-thumbnails/flat-vector.png',
    badge: null,
  },
  {
    value: 'pixel-art' as const,
    icon: Sparkles,
    label: 'Pixel Art Retro',
    desc: 'Retro 8-bit & 16-bit arcade sprite aesthetic with CRT scanlines',
    thumbnail: '/style-thumbnails/pixel-art.png',
    badge: 'NEW',
  },
  {
    value: 'vox-collage' as const,
    icon: Layers,
    label: 'Vox Collage',
    desc: 'Kinetic typography, newspaper cutouts, data-driven journalism',
    thumbnail: '/style-thumbnails/vox-collage.png',
    badge: 'NEW',
  },
  {
    value: 'ms-paint' as const,
    icon: Pencil,
    label: 'MS Paint Explainer',
    desc: 'Quirky whiteboard sketch, rough hand-drawn explanatory diagrams',
    thumbnail: '/style-thumbnails/ms-paint.png',
    badge: 'NEW',
  },
  {
    value: 'stickman' as const,
    icon: User,
    label: 'Stickman Narrative',
    desc: 'Dynamic fluid joint silhouettes & action choreography',
    thumbnail: '/style-thumbnails/stickman.png',
    badge: null,
  },
  {
    value: 'map' as const,
    icon: Compass,
    label: 'Map Route Animation',
    desc: 'Satellite vector flight paths & telemetry coordinates',
    thumbnail: '/style-thumbnails/map.png',
    badge: null,
  },
  {
    value: 'custom' as const,
    icon: Pencil,
    label: 'Custom Style',
    desc: 'Define your own persistent art direction prompt',
    thumbnail: '/style-thumbnails/custom.png',
    badge: null,
  },
];

const QUALITY_LEVELS_ARRAY: QualityLevel[] = ['low', 'standard', 'verified', 'ultra'];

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
  const [projectName, setProjectName] = useState(`Animation #${nextProjectNumber}`);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [animationStyle, setAnimationStyle] = useState<string>('motion-graphic');
  const [customStyleDescription, setCustomStyleDescription] = useState('');
  const [map3D, setMap3D] = useState(false);

  // 76+ Opuscar Film Style Browser state
  const [styleSearchQuery, setStyleSearchQuery] = useState('');
  const [selectedStyleCategory, setSelectedStyleCategory] = useState(STYLE_CATEGORIES[0] || 'All Styles (76)');
  const [styleKnobs, setStyleKnobs] = useState<Record<string, any>>({});

  const filteredOpuscarStyles = useMemo(() => {
    const q = styleSearchQuery.trim().toLowerCase();
    return OPUSCAR_STYLES.filter((style) => {
      const matchCat =
        selectedStyleCategory.startsWith('All Styles') ||
        (style.category && style.category.toLowerCase() === selectedStyleCategory.toLowerCase());
      const matchQuery =
        !q ||
        (style.name && style.name.toLowerCase().includes(q)) ||
        (style.nameCn && style.nameCn.toLowerCase().includes(q)) ||
        (style.description && style.description.toLowerCase().includes(q)) ||
        (style.id && style.id.toLowerCase().includes(q)) ||
        (style.category && style.category.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [styleSearchQuery, selectedStyleCategory]);

  useEffect(() => {
    try {
      const def = getStyleById(animationStyle);
      if (def && def.defaultValues) {
        setStyleKnobs(def.defaultValues);
      } else {
        setStyleKnobs({});
      }
    } catch (e) {
      console.warn('Failed to resolve style knobs:', e);
      setStyleKnobs({});
    }
  }, [animationStyle]);

  // Voice Narrator selection
  const [voiceProvider, setVoiceProvider] = useState<'gemini' | 'elevenlabs' | 'google'>(defaultVoiceProvider || 'gemini');
  const [voiceId, setVoiceId] = useState<string>(defaultVoiceId || 'Charon');
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [voiceLoadingId, setVoiceLoadingId] = useState<string | null>(null);
  const [voiceErrorMsg, setVoiceErrorMsg] = useState<string | null>(null);

  // Initial Content / Script Tabs
  const [inputTab, setInputTab] = useState<'blank' | 'scenes' | 'script'>('blank');
  const [scenesText, setScenesText] = useState('');
  const [scriptText, setScriptText] = useState('');
  const scenesFileInputRef = useRef<HTMLInputElement | null>(null);
  const scriptFileInputRef = useRef<HTMLInputElement | null>(null);

  // Quality Level (Discrete Smooth Slider)
  const [qualityLevel, setQualityLevel] = useState<QualityLevel>(getDefaultQuality());
  const qualityIndex = Math.max(0, QUALITY_LEVELS_ARRAY.indexOf(qualityLevel));

  useEffect(() => {
    if (isOpen) {
      setProjectName(`Animation #${nextProjectNumber}`);
      setAspectRatio('16:9');
      setAnimationStyle('motion-graphic');
      setCustomStyleDescription('');
      setMap3D(false);
      setVoiceProvider(defaultVoiceProvider || 'gemini');
      setVoiceId(defaultVoiceId || 'Charon');
      setPlayingVoiceId(null);
      setVoiceLoadingId(null);
      setVoiceErrorMsg(null);
      setInputTab('blank');
      setScenesText('');
      setScriptText('');
      setQualityLevel(getDefaultQuality());
    } else {
      try {
        stageVoicePlayer.stop();
      } catch {}
      setPlayingVoiceId(null);
    }
  }, [isOpen, nextProjectNumber, defaultVoiceProvider, defaultVoiceId]);

  const handleToggleVoiceSample = async (voice: VoiceOption, e: React.MouseEvent) => {
    e.stopPropagation();
    setVoiceErrorMsg(null);

    if (playingVoiceId === voice.id) {
      stageVoicePlayer.stop();
      setPlayingVoiceId(null);
      return;
    }

    stageVoicePlayer.stop();

    const keyToUse = voice.provider === 'gemini' ? (geminiKey || '').trim() : (elevenLabsKey || '').trim();

    // 1. Try instant embedded preview
    const offline = getVoicePreviewResult(voice);
    if (offline && offline.audioUrl && (offline.audioUrl.startsWith('data:') || offline.audioUrl.startsWith('blob:'))) {
      setPlayingVoiceId(voice.id);
      stageVoicePlayer.play(voice.sampleText, offline, undefined, () => {
        setPlayingVoiceId(null);
      });
      return;
    }

    // 2. Fetch on-demand and cache in localStorage
    setVoiceLoadingId(voice.id);
    try {
      const res = await fetchAndCacheVoicePreview(voice, keyToUse);
      setVoiceLoadingId(null);
      setPlayingVoiceId(voice.id);
      stageVoicePlayer.play(voice.sampleText, res, undefined, () => {
        setPlayingVoiceId(null);
      });
    } catch (err: any) {
      setVoiceLoadingId(null);
      setPlayingVoiceId(null);
      setVoiceErrorMsg(err?.message || `${voice.provider === 'gemini' ? 'Gemini' : 'ElevenLabs'} API key required`);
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

    // Format active parameter knobs into customStyleDescription or pass as styleParameters
    const knobSummary = Object.entries(styleKnobs)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');
    const effectiveDescription = [
      customStyleDescription,
      knobSummary ? `Style Controls [${knobSummary}]` : '',
    ]
      .filter(Boolean)
      .join(' — ');

    return {
      name: projectName.trim() || `Animation #${nextProjectNumber}`,
      aspectRatio,
      animationStyle,
      customStyleDescription: effectiveDescription || undefined,
      styleParameters: styleKnobs,
      mapMode: animationStyle === 'map' || animationStyle === 'satellite-briefing',
      map3D: animationStyle === 'map' ? map3D : false,
      initialMode,
      initialContent,
      voiceProvider,
      voiceId,
      qualityLevel,
    };
  };

  const handleCreate = () => {
    const settings = buildSettings();
    onSaveAndCreate(settings);
  };

  const activeQualityProfile = getQualityProfile(qualityLevel) || QUALITY_PROFILES.standard;
  const selectedStyleObj = getStyleById(animationStyle);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      {/* Neutral Carbon Dark Studio Container — Pure Black/Zinc, Zero Blue Tint */}
      <div className="w-full max-w-5xl bg-[#09090b] border border-zinc-800 rounded-2xl shadow-2xl shadow-black flex flex-col overflow-hidden animate-fade-in max-h-[95vh]">

        {/* Modal Header */}
        <div className="bg-[#121216] border-b border-zinc-800/90 px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700/80 flex items-center justify-center text-zinc-100 shadow-inner">
              <Film size={15} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2 font-typewriter">
                NEW PROJECT STUDIO
                <span className="text-[10px] font-normal text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded border border-zinc-700/60 font-mono-code">
                  STYLE LOCK ENABLED
                </span>
              </h2>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Configure story script, visual animation engine, and voiceover narrator.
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

        {/* Studio Setup Workspace */}
        <div className="p-4 sm:p-5 flex flex-col gap-4 overflow-y-auto">

            {/* TOP SECTION: Project Name & Spacious Story / Script Area */}
            <div className="p-4 rounded-xl bg-[#121216] border border-zinc-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5 font-typewriter tracking-wide uppercase">
                    <FileText size={13} className="text-zinc-300" />
                    Story Narration &amp; Script
                  </label>
                  <span className="text-[10px] text-zinc-500 font-mono-code">(Select mode &amp; write below)</span>
                </div>

                {/* Script Mode Tabs */}
                <div className="flex rounded-lg bg-[#09090b] p-0.5 border border-zinc-800 text-[11px] font-typewriter">
                  <button
                    type="button"
                    onClick={() => setInputTab('blank')}
                    className={`px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
                      inputTab === 'blank'
                        ? 'bg-zinc-800 text-white font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Sparkles size={11} /> Blank Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputTab('scenes')}
                    className={`px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
                      inputTab === 'scenes'
                        ? 'bg-zinc-800 text-white font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Layers size={11} /> @scenes (Timed Beats)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputTab('script')}
                    className={`px-3 py-1.5 rounded-md font-medium transition flex items-center gap-1.5 ${
                      inputTab === 'script'
                        ? 'bg-zinc-800 text-white font-bold shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <FileText size={11} /> @script (Full Story)
                  </button>
                </div>
              </div>

              {/* Project Title Bar */}
              <div className="flex items-center gap-3 pt-1 border-t border-zinc-800/60">
                <span className="text-[11px] text-zinc-400 font-typewriter shrink-0">Project Name:</span>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="flex-1 max-w-sm px-3 py-1.5 text-xs bg-[#09090b] border border-zinc-800 rounded-lg text-white font-typewriter focus:outline-none focus:border-zinc-500"
                  placeholder="e.g. Zack D Toothbrush Explained"
                />
              </div>

              {/* Mode-Specific Expanded Writing Workspace */}
              {inputTab === 'blank' ? (
                <div className="p-3 rounded-lg bg-[#09090b] border border-zinc-800/80 text-xs text-zinc-400 flex items-center justify-between">
                  <span className="font-typewriter text-[11px]">
                    Fresh canvas starting blank. You can direct scenes dynamically in the studio chat composer once created.
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono-code uppercase tracking-wider">Ready</span>
                </div>
              ) : inputTab === 'scenes' ? (
                <div className="space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 font-typewriter">
                    <span>Scene-by-scene script blocks (each block = one animated scene):</span>
                    <button
                      type="button"
                      onClick={() => scenesFileInputRef.current?.click()}
                      className="flex items-center gap-1 text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-700 px-2.5 py-1 rounded transition text-[10px]"
                    >
                      <Upload size={11} /> Upload .txt / .md
                    </button>
                    <input type="file" ref={scenesFileInputRef} accept=".txt,.md" className="hidden" onChange={(e) => handleFileUpload(e, 'scenes')} />
                  </div>
                  <textarea
                    value={scenesText}
                    onChange={(e) => setScenesText(e.target.value)}
                    rows={6}
                    placeholder={`Scene 1: Two cartographers secretly invent a fictional town in upstate New York to catch copycats...
Scene 2: Decades pass, and someone opens an actual general store at the exact intersection, naming it after the fake town...
Scene 3: When challenged in court, the mapmakers win because the town became real.`}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#09090b] border border-zinc-700 rounded-lg text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-400 transition resize-y font-mono-code leading-relaxed"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500 font-mono-code">
                    <span>{scenesText.split(/\n\s*\n/).filter(Boolean).length} scenes identified</span>
                    <span>{scenesText.length} characters</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 font-typewriter">
                    <span>Full story narration script (AI will segment &amp; time each scene automatically):</span>
                    <button
                      type="button"
                      onClick={() => scriptFileInputRef.current?.click()}
                      className="flex items-center gap-1 text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-700 px-2.5 py-1 rounded transition text-[10px]"
                    >
                      <Upload size={11} /> Upload Script File
                    </button>
                    <input type="file" ref={scriptFileInputRef} accept=".txt,.md" className="hidden" onChange={(e) => handleFileUpload(e, 'script')} />
                  </div>
                  <textarea
                    value={scriptText}
                    onChange={(e) => setScriptText(e.target.value)}
                    rows={6}
                    placeholder="In Italy, there is a legitimate bank that will accept giant wheels of real Parmigiano-Reggiano cheese as loan collateral. If the cheese maker defaults, the bank ages and sells the cheese to recover the balance. Here is how it works..."
                    className="w-full px-3.5 py-2.5 text-xs bg-[#09090b] border border-zinc-700 rounded-lg text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-400 transition resize-y font-typewriter leading-relaxed"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500 font-mono-code">
                    <span>{scriptText.split(/\s+/).filter(Boolean).length} words</span>
                    <span>~{Math.round((scriptText.split(/\s+/).filter(Boolean).length / 150) * 60)}s estimated runtime</span>
                  </div>
                </div>
              )}
            </div>

            {/* MIDDLE SECTION: Lemo-Opuscar 56+ Film Style Studio */}
            <div className="p-4 rounded-xl bg-[#121216] border border-zinc-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5 font-typewriter uppercase tracking-wide">
                    <Sparkles size={13} className="text-zinc-300" />
                    Lemo-Opuscar Studio Styles &amp; Engines (76 Styles)
                  </label>
                  <span className="text-[10px] text-zinc-400 flex items-center gap-1 font-mono-code bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                    <Lock size={10} /> Locked upon project creation
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-white font-bold font-typewriter bg-zinc-800 px-2.5 py-1 rounded border border-zinc-700 flex items-center gap-1.5">
                    <span>{selectedStyleObj?.iconEmoji || '✨'}</span>
                    <span>{selectedStyleObj?.name}</span>
                    {selectedStyleObj?.nameCn && (
                      <span className="text-[9px] text-zinc-400 font-normal">({selectedStyleObj.nameCn})</span>
                    )}
                  </span>
                </div>
              </div>

              {/* Search & Category Filter Toolbar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={styleSearchQuery}
                    onChange={(e) => setStyleSearchQuery(e.target.value)}
                    placeholder="Search 76+ film styles (e.g. watercolor, blueprint, teardown, pixel, ukiyoe, zack d)..."
                    className="w-full bg-[#09090b] border border-zinc-700/80 focus:border-zinc-400 rounded-lg pl-8 pr-7 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none transition font-typewriter"
                  />
                  {styleSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setStyleSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Category Dropdown/Selector */}
                <select
                  value={selectedStyleCategory}
                  onChange={(e) => setSelectedStyleCategory(e.target.value)}
                  className="bg-[#09090b] border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 font-mono-code focus:outline-none focus:border-zinc-400 shrink-0 cursor-pointer"
                >
                  {STYLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Horizontal Smooth Carousel / Grid for 68+ Styles */}
              <div className="flex gap-2.5 overflow-x-auto pb-2.5 pt-1 px-0.5 snap-x scrollbar-thin scrollbar-thumb-zinc-800">
                {filteredOpuscarStyles.map((style) => {
                  const isSelected = animationStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setAnimationStyle(style.id)}
                      className={`group relative shrink-0 w-48 rounded-xl border text-left overflow-hidden snap-start transition-all duration-150 p-2.5 flex flex-col justify-between ${
                        isSelected
                          ? 'border-white bg-zinc-900 ring-1 ring-white/60 shadow-lg scale-[1.01]'
                          : 'bg-[#09090b] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <span className="text-base">{style.iconEmoji}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded font-mono-code bg-zinc-800/80 border border-zinc-700/60 text-zinc-300">
                            {style.engine === '3d-threejs' ? 'Three.js 3D' : style.engine === 'map' ? 'Map 3D' : style.engine === '2d-canvas' ? 'Canvas' : 'Vector CSS'}
                          </span>
                        </div>

                        <div className="font-bold text-xs text-white font-typewriter truncate" title={style.name}>
                          {style.name}
                        </div>
                        {style.nameCn && (
                          <div className="text-[10px] text-zinc-400 font-mono-code truncate">
                            {style.nameCn}
                          </div>
                        )}
                      </div>

                      <div className="mt-2 pt-2 border-t border-zinc-800/80">
                        <p className="text-[9px] text-zinc-400 leading-snug line-clamp-2 font-mono-code">
                          {style.description}
                        </p>
                        {style.filmExample && (
                          <span className="inline-block mt-1 text-[8px] text-zinc-400 font-typewriter truncate">
                            &bull; {style.filmExample}
                          </span>
                        )}
                      </div>

                      {isSelected && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-white text-zinc-950 flex items-center justify-center shadow">
                          <Check size={10} className="stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}

                {filteredOpuscarStyles.length === 0 && (
                  <div className="w-full py-8 text-center text-xs text-zinc-500 font-mono-code">
                    No animation styles matching &quot;{styleSearchQuery}&quot; in this category.
                  </div>
                )}
              </div>

              {/* DIRECTING KNOBS & STYLE CONTROLS DRAWER */}
              {selectedStyleObj && selectedStyleObj.parameters && selectedStyleObj.parameters.length > 0 && (
                <div className="p-3 rounded-lg bg-[#09090b] border border-zinc-800 space-y-2.5 animate-fade-in font-mono-code">
                  <div className="flex items-center justify-between text-xs text-zinc-300 font-typewriter">
                    <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px] text-zinc-400">
                      <Sliders size={12} className="text-zinc-300" />
                      Directing Knobs &amp; Aesthetic Parameters &mdash; {selectedStyleObj.name}
                    </span>
                    <span className="text-[9px] text-zinc-500">Live parameter tuning</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                    {selectedStyleObj.parameters.map((param) => {
                      const val = styleKnobs[param.id] ?? param.default;
                      return (
                        <div key={param.id} className="p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-zinc-300">
                            <span className="truncate">{param.label}</span>
                            {param.type === 'range' && (
                              <span className="text-white font-bold">{val}{param.unit || ''}</span>
                            )}
                          </div>

                          {param.type === 'select' && param.options && (
                            <select
                              value={val}
                              onChange={(e) => setStyleKnobs((prev) => ({ ...prev, [param.id]: e.target.value }))}
                              className="w-full bg-[#09090b] border border-zinc-700 rounded px-2 py-1 text-[10px] text-zinc-200 focus:outline-none focus:border-zinc-400 cursor-pointer"
                            >
                              {param.options.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          )}

                          {param.type === 'range' && (
                            <input
                              type="range"
                              min={param.min ?? 0}
                              max={param.max ?? 100}
                              step={param.step ?? 1}
                              value={val}
                              onChange={(e) => setStyleKnobs((prev) => ({ ...prev, [param.id]: Number(e.target.value) }))}
                              className="w-full h-1.5 bg-zinc-800 rounded appearance-none cursor-pointer accent-white"
                            />
                          )}

                          {param.type === 'toggle' && (
                            <button
                              type="button"
                              onClick={() => setStyleKnobs((prev) => ({ ...prev, [param.id]: !val }))}
                              className={`w-full py-1 rounded text-[10px] font-bold border transition ${
                                val
                                  ? 'bg-zinc-200 text-black border-white'
                                  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                              }`}
                            >
                              {val ? 'ENABLED' : 'DISABLED'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* BOTTOM TWO-COLUMN CONTROLS: Left = Ratio & Quality | Right = Voiceover */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

              {/* LEFT 6 COLS: Aspect Ratio & Smooth Discrete Quality Slider */}
              <div className="lg:col-span-6 p-4 rounded-xl bg-[#121216] border border-zinc-800 space-y-4">
                {/* Aspect Ratio */}
                <div>
                  <label className="text-[11px] font-bold text-white block mb-1.5 font-typewriter uppercase tracking-wide">
                    Canvas Aspect Ratio
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {ASPECT_RATIOS.map((ar) => (
                      <button
                        key={ar.value}
                        type="button"
                        onClick={() => setAspectRatio(ar.value)}
                        className={`py-1.5 rounded-lg border text-center transition ${
                          aspectRatio === ar.value
                            ? 'bg-zinc-800 border-white text-white font-bold'
                            : 'bg-[#09090b] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        <div className="font-bold text-[11px] font-mono-code">{ar.label}</div>
                        <div className="text-[8px] opacity-70 font-mono-code truncate">{ar.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Smooth Discrete Quality Slider (Text Changes Only, Clean Monochrome) */}
                <div className="pt-3 border-t border-zinc-800">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-bold text-white flex items-center gap-1.5 font-typewriter uppercase tracking-wide">
                      <span>⚙️</span> Build Quality Ladder
                    </label>
                    {/* Text changes above, NO rainbow colors */}
                    <span className="text-[11px] font-bold font-typewriter px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-white">
                      {activeQualityProfile.icon} {activeQualityProfile.label} ({activeQualityProfile.tokenEstimate} tokens)
                    </span>
                  </div>

                  {/* Smooth Range Slider with Circular White Thumb */}
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={1}
                    value={qualityIndex}
                    onChange={(e) => setQualityLevel(QUALITY_LEVELS_ARRAY[Number(e.target.value)])}
                    className="custom-quality-slider w-full"
                  />

                  <div className="flex justify-between text-[9px] text-zinc-500 px-0.5 mt-1.5 font-mono-code">
                    <span>Low (Drafts)</span>
                    <span>Standard</span>
                    <span>Verified (QA)</span>
                    <span>Ultra (Multi-Pass)</span>
                  </div>
                </div>
              </div>

              {/* RIGHT 6 COLS: Voiceover Narrator Selection */}
              <div className="lg:col-span-6 p-4 rounded-xl bg-[#121216] border border-zinc-800 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-white flex items-center gap-1.5 font-typewriter uppercase tracking-wide">
                    <Volume2 size={13} className="text-zinc-300" />
                    Narrator Voice
                  </label>
                  {/* Provider Tabs */}
                  <div className="flex rounded-md bg-[#09090b] p-0.5 border border-zinc-800 text-[10px] font-typewriter">
                    <button
                      type="button"
                      onClick={() => { setVoiceProvider('gemini'); setVoiceId('Charon'); }}
                      className={`px-2.5 py-1 rounded transition ${voiceProvider === 'gemini' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400'}`}
                    >
                      Google Gemini
                    </button>
                    <button
                      type="button"
                      onClick={() => { setVoiceProvider('elevenlabs'); setVoiceId('pNInz6obpgDQGcFmaJgB'); }}
                      className={`px-2.5 py-1 rounded transition ${voiceProvider === 'elevenlabs' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-400'}`}
                    >
                      ElevenLabs AI
                    </button>
                  </div>
                </div>

                {/* Inline Voice Warning / Status if ElevenLabs key missing */}
                {voiceErrorMsg && (
                  <div className="p-2 rounded bg-zinc-900 border border-zinc-700 text-[10px] text-zinc-300 font-mono-code flex items-center gap-1.5">
                    <AlertCircle size={12} className="text-zinc-400 shrink-0" />
                    <span>{voiceErrorMsg}</span>
                  </div>
                )}

                {/* Voice Cards Grid */}
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                  {(voiceProvider === 'gemini' ? GEMINI_PRESET_VOICES : ELEVENLABS_PRESET_VOICES).map((voice) => {
                    const isSelected = voiceId === voice.id;
                    const isPlaying = playingVoiceId === voice.id;
                    const isLoading = voiceLoadingId === voice.id;
                    return (
                      <div
                        key={voice.id}
                        onClick={() => setVoiceId(voice.id)}
                        className={`p-2.5 rounded-lg border text-left cursor-pointer transition flex flex-col justify-between ${
                          isSelected
                            ? 'bg-zinc-900 border-white text-white shadow-sm'
                            : 'bg-[#09090b] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-white font-typewriter truncate">{voice.name}</span>
                          <span className="text-[8px] text-zinc-500 font-mono-code uppercase">{voice.gender}</span>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[8px] font-mono-code">
                          <span className="text-zinc-400 truncate">{voice.previewCategory}</span>
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={(e) => handleToggleVoiceSample(voice, e)}
                            className={`px-2 py-0.5 rounded transition font-medium ${
                              isPlaying
                                ? 'bg-white text-zinc-950 font-bold'
                                : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700'
                            }`}
                          >
                            {isLoading ? (
                              <Loader2 size={10} className="animate-spin" />
                            ) : isPlaying ? (
                              '⏹ Stop'
                            ) : (
                              '▶ Preview'
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Bottom Actions Bar */}
            <div className="flex items-center justify-between pt-3 border-t border-zinc-800 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-zinc-400 hover:text-white transition px-2 py-1 font-typewriter cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreate}
                className="flex items-center gap-2 px-6 py-2.5 bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl shadow-lg transition cursor-pointer font-typewriter tracking-wide uppercase"
              >
                <Film size={13} />
                Create Project
                <ChevronRight size={13} />
              </button>
            </div>

          </div>

      </div>
    </div>
  );
};
