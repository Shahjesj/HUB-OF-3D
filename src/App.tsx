import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Code2,
  Image as ImageIcon,
  Wand2,
  Upload,
  X,
  Copy,
  Check,
  Download,
  Volume2,
  VolumeX,
  Eye,
  Send,
  RefreshCw,
  Grid,
  Sun,
  Moon,
  SkipBack,
  SkipForward,
  Undo2,
  Redo2,
  MessageCircle,
  History,
  Brain,
  Film,
  User,
  Plus,
  Scissors,
  FolderOpen,
  ChevronDown,
  Edit3,
  Compass,
  MapPin,
  Repeat,
  FileText,
  Layers,
  Music,
  Mic,
  Lock,
  AlertCircle,
  Clock,
} from 'lucide-react';

import {
  UserSettings,
  ProjectData,
  getInitialSettings,
  saveUserSettings,
  getStoredProjects,
  saveProjectToStorage,
  deleteProjectFromStorage,
  renameProjectInStorage,
  getActiveProjectId,
  setActiveProjectId,
  createNewProjectTemplate,
} from './lib/storage';
import {
  analyzeAndPlanAnimation,
  generateVisualAsset,
  getAspectRatioProfile,
  RateLimitError,
  planScriptScenesWithAgent,
  ScriptAgentPlan,
  ScriptPlannedScene,
} from './lib/aiService';
import {
  ICON_LIBRARY,
  findLogoFromText,
  renderIconToSvgString,
  getBrandSvgDataUri,
  createDynamicVectorEmblem,
  createDynamicVectorEmblemDataUri,
  hasBrandOrLogoIntent
} from './lib/icons';
import { removeImageBackground, readAndProcessImageFile } from './lib/bgRemover';
import { ProfileModal } from './components/ProfileModal';
import { NewProjectConfirmModal, NewProjectSettings } from './components/NewProjectConfirmModal';
import { AssetLibraryModal } from './components/AssetLibraryModal';
import { CharacterLibraryModal } from './components/CharacterLibraryModal';
import { GenerationProgressBar } from './components/GenerationProgressBar';
import { RateLimitModal } from './components/RateLimitModal';
import { VideoExportModal } from './components/VideoExportModal';
import { TimelineEditor } from './components/TimelineEditor';
import { OpenverseSfxModal } from './components/OpenverseSfxModal';
import { TimelineSfxClip, TimelineVoiceoverTrack } from './lib/timelineTypes';
import {
  stageVoicePlayer,
  synthesizeVoiceover,
  transcribeAndSegmentAudio,
  AudioTranscriptionResult,
  TranscribedScene,
} from './lib/audioService';
import {
  isMapAnimationRequest,
  generateRealisticMapAnimation,
} from './lib/mapAnimationEngine';
import { getHighFidelityVectorAsset } from './lib/assetLibrary';
import { getStyleById } from './lib/styleEngine';
import { getStarterAnimationForStyle } from './lib/starterTemplates';

// Web Audio sound synthesizer for realistic animation audio effects
const playAnimationSound = (soundType: string) => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (soundType === 'chime' || soundType === 'coin') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.exponentialRampToValueAtTime(1318.51, now + 0.15);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (soundType === 'whoosh' || soundType === 'fly') {
      const bufferSize = ctx.sampleRate * 0.4;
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
      filter.frequency.exponentialRampToValueAtTime(1200, now + 0.2);
      filter.frequency.exponentialRampToValueAtTime(100, now + 0.4);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } else if (soundType === 'pulse' || soundType === 'laser') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.3);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (soundType === 'bounce') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.25);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  } catch (e) {
    console.debug('Audio context play error:', e);
  }
};

const normalizeSearchText = (value = '') => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const detectGeneratedVisualRequest = (promptText = '', enableImageGen = false) => {
  if (!enableImageGen) return false;
  const raw = String(promptText || '');
  const p = normalizeSearchText(raw);
  if (!p) return false;
  return /\b(generate\s+(?:an?\s+)?image|generate\s+(?:a\s+)?photo|realistic\s+photo|photorealistic\s+image|generate\s+picture|ai\s+image)\b/i.test(p);
};

const ensureGeneratedAssetSlot = (html = '') => {
  return html;
};

const generateFallbackStudioAnimation = (
  promptText: string,
  uploadedImage: string | null,
  activeAssetUrl: string | null = null,
  isMapMode = false
) => {
  if (isMapMode || isMapAnimationRequest(promptText)) {
    return generateRealisticMapAnimation(promptText);
  }
  const p = (promptText || '').toLowerCase();
  const hasAsset = !!uploadedImage || !!activeAssetUrl;
  let asset = uploadedImage || activeAssetUrl;

  if (!asset) {
    asset = getHighFidelityVectorAsset(promptText);
  }

  let css = '';
  if (p.includes('pop') || p.includes('burst') || p.includes('scale') || p.includes('spring')) {
    css = `
.anim-wrapper {
  perspective: 1000px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}
.anim-target {
  max-width: 260px;
  max-height: 260px;
  width: auto;
  height: auto;
  object-fit: contain;
  animation: animeraPopMotion 2.4s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
  filter: drop-shadow(0 20px 40px rgba(99, 102, 241, 0.5));
}
@keyframes animeraPopMotion {
  0% { transform: scale(0.65) translateY(20px); opacity: 0; }
  22% { transform: scale(1.22) translateY(-10px); opacity: 1; filter: drop-shadow(0 25px 45px rgba(129, 140, 248, 0.75)); }
  45% { transform: scale(0.95) translateY(0); }
  60% { transform: scale(1.04) translateY(-3px); }
  75%, 100% { transform: scale(1) translateY(0); opacity: 1; }
}`;
  } else if (p.includes('flip') || p.includes('spin') || p.includes('3d') || p.includes('coin')) {
    css = `
.anim-wrapper {
  perspective: 1000px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}
.anim-target {
  max-width: 240px;
  max-height: 240px;
  width: auto;
  height: auto;
  object-fit: contain;
  animation: spin3DFull 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  filter: drop-shadow(0 20px 30px rgba(99, 102, 241, 0.5));
}
@keyframes spin3DFull {
  0% { transform: rotateY(0deg) rotateX(10deg) scale(1); }
  50% { transform: rotateY(180deg) rotateX(-10deg) scale(1.15); }
  100% { transform: rotateY(360deg) rotateX(10deg) scale(1); }
}`;
  } else if (p.includes('pulse') || p.includes('glow') || p.includes('heart')) {
    css = `
.anim-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}
.anim-target {
  max-width: 240px;
  max-height: 240px;
  width: auto;
  height: auto;
  object-fit: contain;
  animation: pulseNeon 2s ease-in-out infinite;
}
@keyframes pulseNeon {
  0%, 100% { 
    transform: scale(1); 
    filter: drop-shadow(0 0 10px rgba(236, 72, 153, 0.4));
  }
  50% { 
    transform: scale(1.25) rotate(3deg); 
    filter: drop-shadow(0 0 35px rgba(236, 72, 153, 0.9)) drop-shadow(0 0 55px rgba(99, 102, 241, 0.7));
  }
}`;
  } else {
    css = `
.anim-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
}
.anim-target {
  max-width: 240px;
  max-height: 240px;
  width: auto;
  height: auto;
  object-fit: contain;
  animation: floatingBounce 2.5s cubic-bezier(0.28, 0.84, 0.42, 1) infinite;
  filter: drop-shadow(0 15px 25px rgba(0, 0, 0, 0.4));
}
@keyframes floatingBounce {
  0%, 100% { transform: translateY(0) rotate(-4deg); }
  50% { transform: translateY(-35px) rotate(4deg) scale(1.08); }
}`;
  }

  const html = `<div class="anim-wrapper">\n  <div class="anim-aura"></div>\n  <img src="${asset}" class="anim-target animera-asset" alt="Animated Asset" />\n</div>`;

  return {
    animationTitle: hasAsset ? 'Animated Logo Motion' : 'Dynamic Studio Motion',
    html,
    css,
    soundEffect: p.includes('pop') ? 'bounce' : 'whoosh',
    explanation: hasAsset ? 'Animated your logo asset with high-fidelity keyframe motion and depth.' : 'Generated smooth keyframe transforms with responsive perspective and lighting filters.',
  };
};

const ensureAssetInHtml = (
  html = '',
  assetUrl: string | null = null,
  isLogoMode: boolean = false,
  fallbackContext: string = '',
  userHadUploadedFile: boolean = false
) => {
  let out = html || '';
  let effectiveAsset = assetUrl;

  // If no asset URL was supplied but the HTML contains ASSET_IMAGE_URL, resolve it or clean it up
  if (!effectiveAsset && out.includes('ASSET_IMAGE_URL')) {
    if (fallbackContext) {
      const detected = findLogoFromText(fallbackContext);
      if (detected) {
        effectiveAsset = getBrandSvgDataUri(detected.icon, detected.color || '#ffffff', 240);
        out = out.replace(/ASSET_IMAGE_URL/g, effectiveAsset);
      } else {
        // No asset was requested by user -> cleanly strip the rogue <img> tag so no broken text/emblem appears
        out = out.replace(/<img\b[^>]*src=["']ASSET_IMAGE_URL["'][^>]*>/gi, '');
      }
    } else {
      out = out.replace(/<img\b[^>]*src=["']ASSET_IMAGE_URL["'][^>]*>/gi, '');
    }
  }

  // 1. Substitute ASSET_IMAGE_URL if explicitly in the markup
  if (effectiveAsset && out.includes('ASSET_IMAGE_URL')) {
    out = out.replace(/ASSET_IMAGE_URL/g, effectiveAsset);
  }

  if (!effectiveAsset) return out;

  // 2. If the asset, or a brand logo element, or LIBRARY_ASSET_SVG is ALREADY present, NEVER add another!
  if (
    out.includes(effectiveAsset) ||
    out.includes('LIBRARY_ASSET_SVG') ||
    out.includes('brand-logo') ||
    out.includes('library-asset') ||
    /<(?:div|span|svg|img)[^>]*class=["'][^"']*(?:brand-logo|library-asset|logo-container|logo-wrapper|floating-logo)[^"']*["'][^>]*>/i.test(out)
  ) {
    return out;
  }
  
  // 3. If user did NOT upload an actual image file (e.g. text prompt mentioning a brand),
  // NEVER force-inject an unrequested static <img> tag at the side!
  if (!userHadUploadedFile || isLogoMode || out.includes('animera-map-stage') || out.includes('maplibre-viewport')) {
    return out;
  }
  
  // 4. ONLY for user-uploaded custom files where the AI completely omitted the image:
  if (out.includes('animera-timeline-scene')) {
    const lastSceneIdx = out.lastIndexOf('animera-timeline-scene');
    const divEndMatch = out.substring(lastSceneIdx).match(/class=["'][^"']*["'][^>]*>/i);
    if (divEndMatch) {
      const splitIdx = lastSceneIdx + divEndMatch.index! + divEndMatch[0].length;
      return out.substring(0, splitIdx) + `\n  <img src="${effectiveAsset}" class="anim-target animera-asset" alt="Uploaded Logo" />` + out.substring(splitIdx);
    }
  }

  if (/<div\b[^>]*class=["'][^"']*(?:anim-wrapper|anim-target|animera-stage|stage)[^"']*["'][^>]*>/i.test(out)) {
    return out.replace(
      /(<div\b[^>]*class=["'][^"']*(?:anim-wrapper|anim-target|animera-stage|stage)[^"']*["'][^>]*>)/i,
      `$1\n  <img src="${effectiveAsset}" class="anim-target animera-asset" alt="Uploaded Logo" />`
    );
  }
  return `<div class="anim-wrapper">\n  <img src="${effectiveAsset}" class="anim-target animera-asset" alt="Uploaded Logo" />\n</div>\n${out}`;
};

export default function App() {
  // 1. Settings & Persistence
  const [settings, setSettings] = useState<UserSettings>(() => getInitialSettings());
  const [projectsList, setProjectsList] = useState<ProjectData[]>([]);
  const [activeProjectId, setActiveId] = useState<string>('');
  const [isStorageLoaded, setIsStorageLoaded] = useState(false);

  useEffect(() => {
    getStoredProjects().then((list) => {
      if (list.length > 0) {
        setProjectsList(list);
        const stored = getActiveProjectId();
        if (stored && list.some((p) => p.id === stored)) {
          setActiveId(stored);
        } else {
          setActiveId(list[0].id);
        }
      } else {
        const initial = createNewProjectTemplate('Welcome Animation');
        saveProjectToStorage(initial).then(() => {
          setProjectsList([initial]);
          setActiveId(initial.id);
        });
      }
      setIsStorageLoaded(true);
    });
  }, []);

  // Current active project reference
  const currentProject = useMemo(() => {
    return projectsList.find((p) => p.id === activeProjectId) || projectsList[0] || createNewProjectTemplate();
  }, [projectsList, activeProjectId]);

  // Project-level state
  const [prompt, setPrompt] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedImageName, setUploadedImageName] = useState<string>('Uploaded Logo');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const [isLogoAnimatorMode, setIsLogoAnimatorMode] = useState(false);
  const [isMapAnimatorMode, setIsMapAnimatorMode] = useState(false);
  const [animationStyle, setAnimationStyle] = useState<string>('motion-graphic');
  const [customStyleDescription, setCustomStyleDescription] = useState<string>('');
  const [qualityLevel, setQualityLevel] = useState<'low' | 'standard' | 'verified' | 'ultra'>('standard');
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(false);
  // Multi-scene continuation state (persists paused / incomplete script generations)
  const [pendingScriptPlan, setPendingScriptPlan] = useState<any | null>(null);

  // Multi-Track Timeline & Openverse SFX States
  const [sfxClips, setSfxClips] = useState<TimelineSfxClip[]>([]);
  const [voiceoverOffset, setVoiceoverOffset] = useState<number>(0);
  const [isOpenverseModalOpen, setIsOpenverseModalOpen] = useState(false);
  const sfxAudioInstancesRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const lastSfxTriggerTimeRef = useRef<number>(-1);

  // Audio & Voiceover States
  const [audioEnabled, setAudioEnabled] = useState<boolean>(settings.audioEnabled !== false);
  const [uploadedAudioFile, setUploadedAudioFile] = useState<File | null>(null);
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState<string | null>(null);
  const [uploadedAudioName, setUploadedAudioName] = useState<string | null>(null);
  const [uploadedAudioDuration, setUploadedAudioDuration] = useState<number>(0);
  const [isTranscribingAudio, setIsTranscribingAudio] = useState<boolean>(false);

  // App Processing States
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusStep, setStatusStep] = useState('');
  const [generatedAssetUrl, setGeneratedAssetUrl] = useState<string | null>(null);
  const [animationData, setAnimationData] = useState<any | null>(null);
  const animationDataRef = useRef<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [videoExportProgress, setVideoExportProgress] = useState(0);

  // Generation & Refinement Progress Bar Tracking
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationElapsed, setGenerationElapsed] = useState(0);
  const [isCurrentRefinement, setIsCurrentRefinement] = useState(false);
  const [currentGenIntent, setCurrentGenIntent] = useState<'append' | 'edit' | 'replace' | null>(null);
  const [generationSteps, setGenerationSteps] = useState<{label: string; done: boolean; active: boolean}[]>([]);

  // Helper to determine stage status text dynamically
  const getGenerationStage = (
    progress: number,
    isRefinement: boolean,
    refinementIntent: string | null,
    customStep?: string
  ) => {
    if (customStep && customStep.startsWith('Generating visual asset')) {
      return customStep;
    }
    if (progress >= 100) {
      return 'Animation rendered & ready!';
    }
    if (isRefinement) {
      if (refinementIntent === 'append') {
        if (progress < 25) return 'Planning next scene timing & narrative beat...';
        if (progress < 55) return 'Constructing new scene keyframes & DOM targets...';
        if (progress < 85) return 'Chaining timeline transitions & keyframe offsets...';
        return 'Merging timeline chapters & previewing stage...';
      } else {
        if (progress < 25) return 'Parsing refinement prompt & target properties...';
        if (progress < 55) return 'Modifying CSS keyframes, easing & transforms...';
        if (progress < 85) return 'Aligning motion physics & spatial hierarchy...';
        return 'Compiling refined styles & updating player...';
      }
    } else {
      if (progress < 25) return 'Analyzing prompt & planning scene structure...';
      if (progress < 55) return 'Generating CSS keyframes & SVG vectors...';
      if (progress < 85) return 'Synthesizing motion paths & spatial depth...';
      return 'Finalizing stage composition & DOM render...';
    }
  };

  // Generation progress ticker for smooth loading bar progression
  useEffect(() => {
    if (!isProcessing) {
      return;
    }

    const startTime = Date.now();
    setGenerationProgress(8);
    setGenerationElapsed(0);

    const interval = setInterval(() => {
      const elapsedMs = Date.now() - startTime;
      const elapsedSec = elapsedMs / 1000;
      setGenerationElapsed(elapsedSec);

      setGenerationProgress((prev) => {
        if (prev >= 94) {
          return Math.min(97, prev + 0.12);
        }
        if (prev < 25) {
          return prev + 3.0;
        }
        if (prev < 55) {
          return prev + 2.2;
        }
        if (prev < 80) {
          return prev + 1.4;
        }
        return prev + 0.6;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [isProcessing]);

  // Project Chat & History
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [projectMemory, setProjectMemory] = useState<{ facts: string[]; summary: string }>({ facts: [], summary: '' });
  const [historyEntries, setHistoryEntries] = useState<any[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const historyEntriesRef = useRef<any[]>([]);
  const historyIndexRef = useRef(historyIndex);
  const processingRef = useRef(false);
  const cancelGenerationRef = useRef(false);

  // Modals & Drawers
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [showAssetLibrary, setShowAssetLibrary] = useState(false);
  const [showRateLimitModal, setShowRateLimitModal] = useState(false);
  const [rateLimitInfo, setRateLimitInfo] = useState<{ currentModel: string; suggestedModel: string; lastPrompt?: string; options?: any; serverMessage?: string } | null>(null);
  const [isRetryingRateLimit, setIsRetryingRateLimit] = useState(false);
  const [showVideoExportModal, setShowVideoExportModal] = useState(false);

  // Header Project Switcher & Quick Rename
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isRenamingCurrentProject, setIsRenamingCurrentProject] = useState(false);
  const [renameInputVal, setRenameInputVal] = useState('');
  const projectDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (projectDropdownRef.current && !projectDropdownRef.current.contains(e.target as Node)) {
        setIsProjectDropdownOpen(false);
        setIsRenamingCurrentProject(false);
      }
    };
    if (isProjectDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProjectDropdownOpen]);

  const [chatTab, setChatTab] = useState<'chat' | 'history'>('chat');

  // Studio Interactive Canvas Controls
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLooping, setIsLooping] = useState(false); // Video mode: play to end, do not loop
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [bgStyle, setBgStyle] = useState('color');
  const [bgColor, setBgColor] = useState('#0b0d16');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [viewTab, setViewTab] = useState<'preview' | 'css' | 'html'>('preview');

  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [playerDuration, setPlayerDuration] = useState(0);
  const isDraggingRef = useRef(false);
  const wasPlayingBeforeDragRef = useRef(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  // Refinement input & Asset references
  const [refinementInput, setRefinementInput] = useState('');
  const [selectedLibraryAsset, setSelectedLibraryAsset] = useState<any | null>(null);
  const [activeAssetUrl, setActiveAssetUrl] = useState<string | null>(null);
  const [activeInlineSvg, setActiveInlineSvg] = useState<string | null>(null);
  const [activeAssetType, setActiveAssetType] = useState('none');

  // Tagging & @ Mention state
  const [showMentionMenu, setShowMentionMenu] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [mentionCursorPos, setMentionCursorPos] = useState<number | null>(null);
  const [mentionSelectedIndex, setMentionSelectedIndex] = useState(0);
  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const TAG_OPTIONS = [
    {
      tag: '@scenes',
      label: 'Scene-by-Scene Mode',
      desc: 'Describe each scene sequentially (e.g. Scene 1: ... Scene 2: ...)',
      color: 'sky',
    },
    {
      tag: '@script',
      label: 'Script Agent Mode',
      desc: 'Full narrative or voiceover. AI Agent divides into beats and decides continue vs new scene.',
      color: 'purple',
    },
  ];

  const handleInsertTag = (tag: '@scenes' | '@script') => {
    const currentVal = animationData ? refinementInput : prompt;
    let newVal = '';

    if (currentVal.includes('@scenes')) {
      newVal = currentVal.replace(/@scenes\b/gi, tag);
    } else if (currentVal.includes('@script')) {
      newVal = currentVal.replace(/@script\b/gi, tag);
    } else {
      newVal = `${tag} ${currentVal}`.trimStart();
    }

    if (animationData) {
      setRefinementInput(newVal);
    } else {
      setPrompt(newVal);
    }
    setShowMentionMenu(false);
    setMentionCursorPos(null);
    composerTextareaRef.current?.focus();
  };

  const handleSelectMentionTag = (tag: '@scenes' | '@script') => {
    const currentVal = animationData ? refinementInput : prompt;
    let newVal = '';

    if (mentionCursorPos !== null) {
      const beforeCursor = currentVal.slice(0, mentionCursorPos);
      const afterCursor = currentVal.slice(mentionCursorPos);
      const replacedBefore = beforeCursor.replace(/@([a-z0-9_-]*)$/i, `${tag} `);
      newVal = replacedBefore + afterCursor;
    } else {
      newVal = `${tag} ${currentVal}`.trim();
    }

    if (animationData) {
      setRefinementInput(newVal);
    } else {
      setPrompt(newVal);
    }
    setShowMentionMenu(false);
    setMentionCursorPos(null);
    composerTextareaRef.current?.focus();
  };

  const handleComposerTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (animationData) {
      setRefinementInput(val);
    } else {
      setPrompt(val);
    }

    const pos = e.target.selectionStart || 0;
    const beforeCursor = val.slice(0, pos);
    const match = beforeCursor.match(/@([a-z0-9_-]*)$/i);
    if (match) {
      setShowMentionMenu(true);
      setMentionFilter(match[1].toLowerCase());
      setMentionCursorPos(pos);
      setMentionSelectedIndex(0);
    } else {
      setShowMentionMenu(false);
    }
  };

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentionMenu) {
      const filtered = TAG_OPTIONS.filter(
        (o) =>
          o.tag.toLowerCase().includes(mentionFilter) ||
          o.label.toLowerCase().includes(mentionFilter)
      );
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const selected = filtered[mentionSelectedIndex] || filtered[0];
        if (selected) {
          handleSelectMentionTag(selected.tag as '@scenes' | '@script');
        }
        return;
      }
      if (e.key === 'Escape') {
        setShowMentionMenu(false);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  };

  useEffect(() => {
    if (!currentProject) return;
    // Only load animationData from project if it is non-null.
    // When creating a new project we set animationDataRef.current BEFORE triggering
    // this effect (via setProjectsList + setActiveId), so if the project in-memory
    // already has the starterAnim, this will use it. If for any reason the stored
    // project has null animationData, keep whatever the ref already holds so the
    // canvas never goes blank.
    const incomingAnim = currentProject.animationData ?? animationDataRef.current;
    animationDataRef.current = incomingAnim;
    setAnimationData(incomingAnim);
    const loadedEntries = Array.isArray(currentProject.historyEntries) ? currentProject.historyEntries : [];
    const loadedIndex =
      typeof currentProject.historyIndex === 'number' &&
      currentProject.historyIndex >= 0 &&
      currentProject.historyIndex < loadedEntries.length
        ? currentProject.historyIndex
        : loadedEntries.length - 1;
    historyEntriesRef.current = loadedEntries;
    historyIndexRef.current = loadedIndex;
    setHistoryEntries(loadedEntries);
    setHistoryIndex(loadedIndex);
    setChatMessages(currentProject.chatMessages || []);
    setProjectMemory(currentProject.projectMemory || { facts: [], summary: '' });
    setUploadedImage(currentProject.uploadedImage || null);
    setActiveAssetUrl(currentProject.activeAssetUrl || currentProject.uploadedImage || null);
    setAspectRatio(currentProject.aspectRatio || '16:9');
    setBgStyle(currentProject.bgStyle || 'color');
    setBgColor(currentProject.bgColor || '#0b0d16');
    setPlaybackSpeed(currentProject.playbackSpeed || 1);
    setSfxClips(Array.isArray(currentProject.sfxClips) ? currentProject.sfxClips : []);
    setVoiceoverOffset(typeof currentProject.voiceoverOffset === 'number' ? currentProject.voiceoverOffset : 0);
    setPendingScriptPlan(currentProject.pendingScriptPlan || null);
    setCurrentTime(0);
    setIsPlaying(true);
    setActiveProjectId(currentProject.id);
  }, [currentProject?.id]);

  // Synchronize history refs
  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  useEffect(() => {
    historyEntriesRef.current = historyEntries;
  }, [historyEntries]);

  // Persist current project state to localStorage on changes
  const saveCurrentProjectSnapshot = async (updatedFields: Partial<ProjectData> = {}) => {
    if (!currentProject) return;
    const updated: ProjectData = {
      ...currentProject,
      aspectRatio,
      bgStyle,
      bgColor,
      playbackSpeed,
      animationData: animationDataRef.current ?? animationData,
      historyEntries: historyEntriesRef.current,
      historyIndex: historyIndexRef.current,
      chatMessages,
      projectMemory,
      uploadedImage,
      activeAssetUrl,
      qualityLevel,
      animationStyle,
      sfxClips,
      voiceoverOffset,
      pendingScriptPlan: updatedFields.pendingScriptPlan !== undefined ? updatedFields.pendingScriptPlan : pendingScriptPlan,
      ...updatedFields,
      updatedAt: Date.now(),
    };
    await saveProjectToStorage(updated);
    setProjectsList((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  useEffect(() => {
    if (animationData || chatMessages.length > 0) {
      saveCurrentProjectSnapshot();
    }
  }, [animationData, historyEntries, historyIndex, chatMessages.length, aspectRatio, bgStyle, bgColor, playbackSpeed, uploadedImage, activeAssetUrl, sfxClips, voiceoverOffset]);

  // Handle Settings Save
  const handleSaveSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    saveUserSettings(newSettings);
  };

  const handleStopGeneration = () => {
    cancelGenerationRef.current = true;
  };

  // Switch project handler
  const handleSwitchProject = async (targetId: string) => {
    if (targetId === activeProjectId) return;
    await saveCurrentProjectSnapshot();
    setActiveId(targetId);
  };

  // Rename project handler
  const handleRenameProject = async (id: string, newTitle: string) => {
    const updatedList = await renameProjectInStorage(id, newTitle);
    setProjectsList(updatedList);
  };

  const handleHeaderRenameSubmit = () => {
    if (renameInputVal.trim() && currentProject) {
      handleRenameProject(currentProject.id, renameInputVal.trim());
    }
    setIsRenamingCurrentProject(false);
  };

  // Delete project handler
  const handleDeleteProject = async (id: string) => {
    const updatedList = await deleteProjectFromStorage(id);
    setProjectsList(updatedList);
    if (id === activeProjectId) {
      if (updatedList.length > 0) {
        setActiveId(updatedList[0].id);
      } else {
        const fresh = createNewProjectTemplate();
        await saveProjectToStorage(fresh);
        setProjectsList([fresh]);
        setActiveId(fresh.id);
      }
    }
  };

  // Start New Project confirmation handlers
  const handleSaveAndCreateNew = async (settings: NewProjectSettings) => {
    await saveCurrentProjectSnapshot();
    const projTitle = settings.name || `Animation #${projectsList.length + 1}`;
    const fresh = createNewProjectTemplate(projTitle, settings.animationStyle);

    // Apply project settings — new project starts EMPTY (no starter animation)
    fresh.aspectRatio = settings.aspectRatio || '16:9';
    fresh.animationStyle = settings.animationStyle;
    fresh.customStyleDescription = settings.customStyleDescription || '';
    fresh.qualityLevel = settings.qualityLevel || 'standard';
    fresh.animationData = null;
    fresh.historyEntries = [];
    fresh.historyIndex = -1;

    // Set refs to null BEFORE state updates so the project-load useEffect
    // sees null (clean canvas), not a stale animation from the previous project.
    animationDataRef.current = null;
    historyEntriesRef.current = [];
    historyIndexRef.current = -1;

    // Inject fresh project in-memory so currentProject.animationData === null when useEffect fires.
    await saveProjectToStorage(fresh);
    setProjectsList((prev) => [fresh, ...prev.filter((p) => p.id !== fresh.id)]);
    setActiveId(fresh.id);

    // Clear all state immediately
    setAnimationData(null);
    setHistoryEntries([]);
    setHistoryIndex(-1);
    setChatMessages([]);
    setPrompt('');
    setRefinementInput('');
    setUploadedImage(null);
    setActiveAssetUrl(null);
    setSfxClips([]);
    setVoiceoverOffset(0);
    setCurrentTime(0);
    setIsPlaying(true);
    stageVoicePlayer.stop();

    setAnimationStyle(settings.animationStyle);
    setCustomStyleDescription(settings.customStyleDescription || '');
    if (settings.qualityLevel) setQualityLevel(settings.qualityLevel);
    if (settings.animationStyle === 'map' || settings.animationStyle === 'satellite-briefing') {
      setIsMapAnimatorMode(true);
      setIsLogoAnimatorMode(false);
    } else {
      setIsMapAnimatorMode(false);
    }
    if (settings.aspectRatio) {
      setAspectRatio(settings.aspectRatio);
    }
    if (settings.voiceProvider) {
      setSettings((prev) => ({
        ...prev,
        audioProvider: settings.voiceProvider,
        geminiVoice: settings.voiceProvider === 'gemini' ? (settings.voiceId || 'Charon') : prev.geminiVoice,
        elevenLabsVoiceId: settings.voiceProvider === 'elevenlabs' ? (settings.voiceId || prev.elevenLabsVoiceId) : prev.elevenLabsVoiceId,
      }));
    }
    setIsNewProjectModalOpen(false);

    if (settings.initialContent && settings.initialContent.trim()) {
      setTimeout(() => {
        executeInitialProjectContent(settings);
      }, 200);
    }
  };

  const handleDiscardAndCreateNew = async (settings: NewProjectSettings) => {
    const projTitle = settings.name || `Animation #${projectsList.length + 1}`;
    const fresh = createNewProjectTemplate(projTitle, settings.animationStyle);

    // Apply project settings — new project starts EMPTY (no starter animation)
    fresh.aspectRatio = settings.aspectRatio || '16:9';
    fresh.animationStyle = settings.animationStyle;
    fresh.customStyleDescription = settings.customStyleDescription || '';
    fresh.qualityLevel = settings.qualityLevel || 'standard';
    fresh.animationData = null;
    fresh.historyEntries = [];
    fresh.historyIndex = -1;

    // Set refs to null BEFORE state updates
    animationDataRef.current = null;
    historyEntriesRef.current = [];
    historyIndexRef.current = -1;

    // Inject fresh project in-memory so currentProject.animationData === null when useEffect fires.
    await saveProjectToStorage(fresh);
    setProjectsList((prev) => [fresh, ...prev.filter((p) => p.id !== fresh.id)]);
    setActiveId(fresh.id);

    // Clear all state immediately
    setAnimationData(null);
    setHistoryEntries([]);
    setHistoryIndex(-1);
    setChatMessages([]);
    setPrompt('');
    setRefinementInput('');
    setUploadedImage(null);
    setActiveAssetUrl(null);
    setSfxClips([]);
    setVoiceoverOffset(0);
    setCurrentTime(0);
    setIsPlaying(true);
    stageVoicePlayer.stop();

    setAnimationStyle(settings.animationStyle);
    setCustomStyleDescription(settings.customStyleDescription || '');
    if (settings.qualityLevel) setQualityLevel(settings.qualityLevel);
    if (settings.animationStyle === 'map' || settings.animationStyle === 'satellite-briefing') {
      setIsMapAnimatorMode(true);
      setIsLogoAnimatorMode(false);
    } else {
      setIsMapAnimatorMode(false);
    }
    if (settings.aspectRatio) {
      setAspectRatio(settings.aspectRatio);
    }
    if (settings.voiceProvider) {
      setSettings((prev) => ({
        ...prev,
        audioProvider: settings.voiceProvider,
        geminiVoice: settings.voiceProvider === 'gemini' ? (settings.voiceId || 'Charon') : prev.geminiVoice,
        elevenLabsVoiceId: settings.voiceProvider === 'elevenlabs' ? (settings.voiceId || prev.elevenLabsVoiceId) : prev.elevenLabsVoiceId,
      }));
    }
    setIsNewProjectModalOpen(false);

    if (settings.initialContent && settings.initialContent.trim()) {
      setTimeout(() => {
        executeInitialProjectContent(settings);
      }, 200);
    }
  };

  // Helper to detect if a prompt text requests background removal
  const isBgRemovalRequest = (text: string): boolean => {
    const p = String(text || '').trim().toLowerCase();
    if (!p) return false;

    const removeVerb = /\b(remove|delete|cut\s*out|strip|clear|erase|drop|get\s*rid\s*of)\b/i.test(p);
    const bgNoun = /\b(bg|background)\b/i.test(p);
    const transparentTerm = /\b(transparent|transparency|alpha\s*channel|no\s+bg|no\s+background|without\s+bg|without\s+background)\b/i.test(p);
    const imageTerm = /\b(image|logo|asset|graphic|photo|picture|icon|this)\b/i.test(p);

    if (removeVerb && bgNoun) return true;
    if (transparentTerm && (bgNoun || imageTerm || /\b(make|turn|set|want|need|please)\b/i.test(p))) return true;
    if (/\bbg\s*removal\b/i.test(p)) return true;

    return false;
  };

  // Helper to detect if prompt has other instructions beyond background removal
  const hasAdditionalAnimationChanges = (text: string): boolean => {
    const p = String(text || '').trim().toLowerCase();
    const stripped = p
      .replace(/\b(please|plz|can\s+you|could\s+you|kindly|i\s+need|i\s+want|help\s+me|thanks|thank\s+you)\b/gi, '')
      .replace(/\b(remove|delete|cut\s*out|strip|clear|erase|drop|get\s*rid\s*of)\s+(?:the\s+)?(?:white\s+|black\s+|dark\s+|light\s+)?(?:image\s+|logo\s+|asset\s+|graphic\s+)?(?:bg|background)\b/gi, '')
      .replace(/\b(of|from|for|on)\s+(?:this\s+|the\s+)?(?:image|logo|asset|graphic|photo|picture)\b/gi, '')
      .replace(/\b(?:make|turn|set)\s+(?:the\s+)?(?:image\s+|logo\s+|asset\s+)?(?:bg|background)\s+transparent\b/gi, '')
      .replace(/\b(?:make|turn|set)\s+(?:this\s+)?(?:image|logo|graphic|asset)\s+transparent\b/gi, '')
      .replace(/\b(?:transparent|no)\s+(?:bg|background)\b/gi, '')
      .replace(/\bbg\s*removal\b/gi, '')
      .replace(/\b(this\s+image|this\s+logo|the\s+image|the\s+logo|this|it)\b/gi, '')
      .replace(/[.,!?;:]/g, '')
      .replace(/\b(and|also|with|too|now|then)\b/gi, '')
      .trim();

    return stripped.length > 3;
  };

  // Finds the active image asset ONLY if an image is genuinely attached/uploaded
  const findActiveImageAsset = (): string | null => {
    if (uploadedImage && typeof uploadedImage === 'string' && uploadedImage.length > 20) {
      return uploadedImage;
    }
    if (activeAssetUrl && typeof activeAssetUrl === 'string' && activeAssetUrl.length > 20 && activeAssetType === 'user-image') {
      return activeAssetUrl;
    }
    if (currentProject?.uploadedImage && currentProject.uploadedImage.length > 20) {
      return currentProject.uploadedImage;
    }
    return null;
  };

  // Background removal trigger for uploaded image
  const handleRemoveBackground = async () => {
    if (!uploadedImage || isRemovingBg) return;
    setIsRemovingBg(true);
    try {
      const transparentPng = await removeImageBackground(uploadedImage, { tolerance: 35 });
      setUploadedImage(transparentPng);
      setActiveAssetUrl(transparentPng);
    } catch (err) {
      console.error('BG removal failed:', err);
    } finally {
      setIsRemovingBg(false);
    }
  };

  // Background removal trigger for the active animation's image
  const handleRemoveActiveAssetBg = async () => {
    if (processingRef.current || isRemovingBg) return;
    const target = findActiveImageAsset();
    if (!target) return;

    setIsRemovingBg(true);
    processingRef.current = true;
    setIsProcessing(true);
    setIsCurrentRefinement(true);
    setCurrentGenIntent('edit');
    setGenerationProgress(15);
    setGenerationElapsed(0);
    setErrorMsg(null);
    setStatusStep('Removing image background & creating transparent graphic...');

    try {
      const transparentPng = await removeImageBackground(target, { tolerance: 35 });
      setGenerationProgress(75);
      setStatusStep('Applying transparent asset to animation...');

      setActiveAssetUrl(transparentPng);
      setUploadedImage(transparentPng);
      setActiveAssetType('user-image');

      if (animationData) {
        let updatedHtml = animationData.html || '';
        if (target.startsWith('data:image')) {
          updatedHtml = updatedHtml.split(target).join(transparentPng);
        } else {
          updatedHtml = ensureAssetInHtml(updatedHtml, transparentPng);
        }

        let updatedCss = animationData.css || '';
        updatedCss = updatedCss.replace(/(?:background|background-color)\s*:\s*(?:#fff(?:fff)?|white|rgb\s*\(\s*255\s*,\s*255\s*,\s*255\s*\))\s*;?/gi, 'background: transparent !important;');
        if (!updatedCss.includes('animera-bg-transparent')) {
          updatedCss += '\n\n/* Transparent Asset Clean Fix */\n.animera-bg-transparent,\n.animera-asset,\n.anim-target,\n.animera-stage img {\n  background: transparent !important;\n  background-color: transparent !important;\n  box-shadow: none !important;\n}\n';
        }

        const updatedPlan = {
          ...animationData,
          html: updatedHtml,
          css: updatedCss,
          assetUrl: transparentPng,
          explanation: 'Removed image background, rendering transparent PNG while preserving animation keyframes.',
        };

        setGenerationProgress(100);
        await new Promise((r) => setTimeout(r, 260));

        commitAnimationState(updatedPlan, 'Removed image background', 'Remove background', transparentPng);
        addChatMessage(
          'assistant',
          'I have removed the background from your image and made it transparent! All your existing animation keyframes and timing are preserved.',
          {
            type: 'refinement',
            historyLabel: 'Removed image background',
            assets: [{ name: 'Transparent Logo', type: 'active', url: transparentPng }],
          }
        );
        setIsPlaying(true);
        setViewTab('preview');
        if (soundEnabled) {
          playAnimationSound('pop');
        }
      }
    } catch (err) {
      console.error('BG removal failed:', err);
      setErrorMsg('Failed to remove image background.');
    } finally {
      processingRef.current = false;
      setIsProcessing(false);
      setIsRemovingBg(false);
      setStatusStep('');
      setGenerationProgress(0);
    }
  };

  // Clipboard Paste Listener (for pasting images directly into the app)
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            try {
              const dataUrl = await readAndProcessImageFile(file);
              setUploadedImage(dataUrl);
              setUploadedImageName('Pasted Graphic');
              e.preventDefault();
            } catch (err) {
              console.warn('Paste error:', err);
            }
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  // Update Duration & Time
  useEffect(() => {
    const duration = Number(animationData?.duration) || 5;
    setPlayerDuration(duration);
    setCurrentTime(0);
  }, [animationData]);

  // Iframe player sync loop
  useEffect(() => {
    const timer = window.setInterval(() => {
      try {
        previewIframeRef.current?.contentWindow?.postMessage({ type: 'ANIMERA_SYNC' }, '*');
      } catch {}
    }, 150);
    return () => window.clearInterval(timer);
  }, [animationData]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data) return;

      if (data.type === 'ANIMERA_ENDED') {
        setIsPlaying(false);
        stageVoicePlayer.stop();
        if (typeof data.duration === 'number' && Number.isFinite(data.duration) && data.duration > 0) {
          setPlayerDuration(data.duration);
          setCurrentTime(data.duration);
        }
        return;
      }

      if (data.type !== 'ANIMERA_TIME') return;
      if (typeof data.duration === 'number' && Number.isFinite(data.duration) && data.duration > 0)
        setPlayerDuration(data.duration);
      if (isDraggingRef.current) return;
      if (typeof data.currentTime === 'number' && Number.isFinite(data.currentTime)) {
        setCurrentTime(data.currentTime);
        if (audioEnabled && isPlaying) {
          stageVoicePlayer.playAtTimelineTime(Math.max(0, data.currentTime - voiceoverOffset));
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [audioEnabled, isPlaying, voiceoverOffset]);

  // Synchronize multi-track SFX playback with timeline playhead
  useEffect(() => {
    if (!isPlaying) {
      sfxAudioInstancesRef.current.forEach((a) => {
        try { a.pause(); } catch {}
      });
      lastSfxTriggerTimeRef.current = currentTime;
      return;
    }

    const prev = lastSfxTriggerTimeRef.current;
    lastSfxTriggerTimeRef.current = currentTime;

    if (currentTime < prev || Math.abs(currentTime - prev) > 0.6) {
      // Playhead jumped/seeked or restarted
      sfxAudioInstancesRef.current.forEach((a) => {
        try { a.pause(); } catch {}
      });
    }

    // Trigger any SFX clip that starts in this window
    sfxClips.forEach((clip) => {
      const isStartWindow = clip.startTime >= prev - 0.05 && clip.startTime <= currentTime + 0.05;
      if (isStartWindow) {
        try {
          const audio = new Audio(clip.audioUrl);
          audio.volume = Math.max(0, Math.min(1, clip.volume || 0.8));
          audio.play().catch(() => {});
          sfxAudioInstancesRef.current.set(clip.id, audio);
          audio.onended = () => {
            sfxAudioInstancesRef.current.delete(clip.id);
          };
        } catch {}
      }
    });
  }, [currentTime, isPlaying, sfxClips]);

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        if (previewIframeRef.current) {
          previewIframeRef.current.style.pointerEvents = 'auto';
        }
        if (wasPlayingBeforeDragRef.current) {
          sendPlayerCommand({ type: 'ANIMERA_PLAY' });
        }
      }
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, []);

  const sendPlayerCommand = (message: any) => {
    try {
      previewIframeRef.current?.contentWindow?.postMessage(message, '*');
    } catch {}
  };

  const toggleLoop = () => {
    const next = !isLooping;
    setIsLooping(next);
    sendPlayerCommand({ type: 'ANIMERA_SET_LOOP', loop: next });
  };

  const togglePlayback = () => {
    const d = Math.max(0.1, playerDuration || Number(animationData?.duration) || 5);
    // If video ended at the end, restart from beginning
    if (!isPlaying && currentTime >= d - 0.08) {
      restartPlayer();
      return;
    }
    const next = !isPlaying;
    setIsPlaying(next);
    sendPlayerCommand({ type: next ? 'ANIMERA_PLAY' : 'ANIMERA_PAUSE' });

    // Synchronize Audio (Master uploaded audio or preloaded voiceovers)
    if (audioEnabled) {
      if (next) {
        if (animationData?.masterAudioUrl) {
          stageVoicePlayer.playMaster(currentTime);
        } else if (animationData?.sceneAudioTracks && animationData.sceneAudioTracks.length > 0) {
          stageVoicePlayer.playAtTimelineTime(currentTime);
        } else if (animationData?.audioResult) {
          if (stageVoicePlayer.isPlaying()) {
            stageVoicePlayer.resume();
          } else {
            stageVoicePlayer.play(
              animationData.narration || '',
              animationData.audioResult
            );
          }
        }
      } else {
        stageVoicePlayer.pause();
      }
    } else {
      stageVoicePlayer.stop();
    }
  };

  const handleDragStart = () => {
    isDraggingRef.current = true;
    wasPlayingBeforeDragRef.current = isPlaying;
    if (isPlaying) {
      sendPlayerCommand({ type: 'ANIMERA_PAUSE' });
    }
    if (previewIframeRef.current) {
      previewIframeRef.current.style.pointerEvents = 'none';
    }
  };

  const seekPlayer = (seconds: number) => {
    const d = Math.max(0.1, playerDuration || Number(animationData?.duration) || 5);
    const t = Math.max(0, Math.min(d, Number(seconds) || 0));
    setCurrentTime(t);
    sendPlayerCommand({ type: 'ANIMERA_SEEK', time: t });
    if (audioEnabled) {
      stageVoicePlayer.seek(Math.max(0, t - voiceoverOffset));
    }
  };

  const restartPlayer = () => {
    setCurrentTime(0);
    setIsPlaying(true);
    sendPlayerCommand({ type: 'ANIMERA_SEEK', time: 0 });
    sendPlayerCommand({ type: 'ANIMERA_PLAY' });

    stageVoicePlayer.stop();
    if (audioEnabled) {
      if (animationData?.masterAudioUrl) {
        stageVoicePlayer.playMaster(0);
      } else if (animationData?.sceneAudioTracks && animationData.sceneAudioTracks.length > 0) {
        stageVoicePlayer.playAtTimelineTime(Math.max(0, 0 - voiceoverOffset));
      } else if (animationData?.audioResult) {
        stageVoicePlayer.play(
          animationData.narration || '',
          animationData.audioResult
        );
      }
    }
  };

  // Real-time timeline scene length adjustment
  const handleUpdateSceneDurations = (newDurations: number[]) => {
    if (!animationData) return;
    const newTotalDuration = Number(newDurations.reduce((sum, d) => sum + d, 0).toFixed(2));
    const updatedAnim = {
      ...animationData,
      timelineSegments: newDurations,
      duration: newTotalDuration,
    };
    setAnimationData(updatedAnim);
    animationDataRef.current = updatedAnim;
    setPlayerDuration(newTotalDuration);
    sendPlayerCommand({
      type: 'ANIMERA_UPDATE_DURATIONS',
      timelineSegments: newDurations,
      duration: newTotalDuration,
    });
    saveCurrentProjectSnapshot({ animationData: updatedAnim });
  };

  // Split active scene at playhead position
  const handleSplitSceneAtPlayhead = (sceneIndex: number, splitOffset: number) => {
    if (!animationData || !Array.isArray(animationData.timelineSegments)) return;
    const oldSegments = [...animationData.timelineSegments];
    const oldDur = Number(oldSegments[sceneIndex]) || 4;
    const part1 = Math.max(0.4, Number(splitOffset.toFixed(2)));
    const part2 = Math.max(0.4, Number((oldDur - splitOffset).toFixed(2)));

    const newSegments = [
      ...oldSegments.slice(0, sceneIndex),
      part1,
      part2,
      ...oldSegments.slice(sceneIndex + 1),
    ];

    const scenes = extractDirectTimelineScenes(animationData.html || '');
    if (scenes.length === oldSegments.length) {
      const targetScene = scenes[sceneIndex];
      const newScenes = [
        ...scenes.slice(0, sceneIndex),
        targetScene,
        targetScene,
        ...scenes.slice(sceneIndex + 1),
      ];
      const nextHtml = newScenes
        .map((s, idx) => `<div class="animera-timeline-scene" data-scene-index="${idx}">\n${unwrapTimelineScene(s.html)}\n</div>`)
        .join('\n');

      const nextAnim = {
        ...animationData,
        html: nextHtml,
        timelineSegments: newSegments,
        duration: Number(newSegments.reduce((sum, d) => sum + d, 0).toFixed(2)),
      };
      setAnimationData(nextAnim);
      animationDataRef.current = nextAnim;
      setPlayerDuration(nextAnim.duration);
      saveCurrentProjectSnapshot({ animationData: nextAnim });
    } else {
      handleUpdateSceneDurations(newSegments);
    }
  };

  // Delete a scene by index — renumbers all scenes after it, supports undo
  const handleDeleteScene = (sceneIndex: number) => {
    if (!animationData || !Array.isArray(animationData.timelineSegments)) return;
    const oldSegments = [...animationData.timelineSegments];
    if (oldSegments.length <= 1) {
      addChatMessage('system', 'Cannot delete the only remaining scene.', { type: 'warning' });
      return;
    }

    const newSegments = oldSegments.filter((_, i) => i !== sceneIndex);
    const scenes = extractDirectTimelineScenes(animationData.html || '');

    let nextHtml = animationData.html || '';
    if (scenes.length === oldSegments.length) {
      // Remove the target scene HTML block and renumber all remaining scenes
      const remaining = scenes.filter((_, i) => i !== sceneIndex);
      nextHtml = remaining
        .map((s, idx) => `<div class="animera-timeline-scene" data-scene-index="${idx}">\n${unwrapTimelineScene(s.html)}\n</div>`)
        .join('\n');
    }

    const newTotalDuration = Number(newSegments.reduce((sum, d) => sum + d, 0).toFixed(2));
    const nextAnim = {
      ...animationData,
      html: nextHtml,
      timelineSegments: newSegments,
      duration: newTotalDuration,
    };

    // Push undo history entry BEFORE mutating state so user can undo with Ctrl+Z
    commitAnimationState(
      nextAnim,
      `Deleted Scene ${sceneIndex + 1}`,
      `delete-scene-${sceneIndex}`,
    );
    setPlayerDuration(newTotalDuration);
    sendPlayerCommand({ type: 'ANIMERA_UPDATE_DURATIONS', timelineSegments: newSegments, duration: newTotalDuration });
    saveCurrentProjectSnapshot({ animationData: nextAnim });

    addChatMessage('system', `🗑️ Scene ${sceneIndex + 1} deleted. ${newSegments.length} scene${newSegments.length !== 1 ? 's' : ''} remaining. Press **Ctrl+Z** to undo.`, { type: 'delete-scene' });
  };

  const getAspectRatioCss = (ratio = aspectRatio) => {
    const [w, h] = String(ratio).split(':').map(Number);
    return w > 0 && h > 0 ? `${w}/${h}` : '16/9';
  };

  const getAspectRatioNumber = (ratio = aspectRatio) => {
    const [w, h] = String(ratio).split(':').map(Number);
    return w > 0 && h > 0 ? w / h : 16 / 9;
  };

  const getViewerFrameStyle = (ratio = aspectRatio) => {
    const num = getAspectRatioNumber(ratio);
    return {
      aspectRatio: getAspectRatioCss(ratio),
      width: '100%',
      maxWidth: `min(100%, calc(58vh * ${num}), 980px)`,
      maxHeight: 'calc(100vh - 300px)',
    };
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const dataUrl = await readAndProcessImageFile(file);
        setUploadedImage(dataUrl);
        setUploadedImageName(file.name.replace(/\.[^/.]+$/, '') || 'Uploaded Logo');
      } catch (err) {
        console.warn('Error reading image file:', err);
      }
    }
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDraggingFile) setIsDraggingFile(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(false);
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const dataUrl = await readAndProcessImageFile(file);
        setUploadedImage(dataUrl);
        setUploadedImageName(file.name.replace(/\.[^/.]+$/, '') || 'Dropped Logo');
      } catch (err) {
        console.warn('Drop error:', err);
      }
    } else if (file && (file.type.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg|webm)$/i.test(file.name))) {
      try {
        const url = URL.createObjectURL(file);
        setUploadedAudioFile(file);
        setUploadedAudioUrl(url);
        setUploadedAudioName(file.name);
        stageVoicePlayer.setMasterAudio(url);
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const buf = await file.arrayBuffer();
          const decoded = await ctx.decodeAudioData(buf);
          setUploadedAudioDuration(decoded.duration);
          ctx.close();
        }
      } catch (err) {
        console.debug('Error processing dropped audio file:', err);
      }
    }
  };

  const handleAudioFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = URL.createObjectURL(file);
      setUploadedAudioFile(file);
      setUploadedAudioUrl(url);
      setUploadedAudioName(file.name);
      stageVoicePlayer.setMasterAudio(url);

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const buf = await file.arrayBuffer();
        const decoded = await ctx.decodeAudioData(buf);
        setUploadedAudioDuration(decoded.duration);
        ctx.close();
      }
    } catch (err) {
      console.debug('Error reading audio file:', err);
    }
    e.target.value = '';
  };

  const handleRemoveUploadedAudio = () => {
    setUploadedAudioFile(null);
    setUploadedAudioUrl(null);
    setUploadedAudioName(null);
    setUploadedAudioDuration(0);
    stageVoicePlayer.setMasterAudio(null);
  };

  const addChatMessage = (role: string, content: string, meta: any = {}) => {
    const msg = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      role,
      content,
      time: Date.now(),
      ...meta,
    };
    setChatMessages((prev) => [...prev, msg]);
    return msg;
  };

  const computeNextProjectMemory = (
    text = '',
    result: any = null,
    baseMemory: { facts: string[]; summary: string } = projectMemory
  ) => {
    const clean = text.trim();
    if (!clean) return baseMemory;
    const facts = Array.from(new Set([...(baseMemory?.facts || []), clean])).slice(-30);
    const summary = result?.animationTitle
      ? `${baseMemory?.summary ? baseMemory.summary + ' ' : ''}Project includes ${result.animationTitle}. Last intent: ${clean}`
      : baseMemory?.summary || `Project intent: ${clean}`;
    return { facts, summary };
  };

  const updateProjectMemoryFromPrompt = (text = '', result: any = null) => {
    const clean = text.trim();
    if (!clean) return;
    setProjectMemory((prev) => computeNextProjectMemory(clean, result, prev));
  };

  const commitAnimationState = (
    nextData: any,
    label = 'Animation update',
    sourcePrompt = '',
    assetUrlOverride?: string | null,
    memoryOverride?: { facts: string[]; summary: string }
  ) => {
    if (!nextData) return;
    const snapshot = JSON.parse(JSON.stringify(nextData));
    if (assetUrlOverride !== undefined) {
      snapshot.activeAssetUrl = assetUrlOverride;
    } else if (activeAssetUrl) {
      snapshot.activeAssetUrl = activeAssetUrl;
    }
    snapshot.activeAssetType = activeAssetType;
    snapshot.activeInlineSvg = activeInlineSvg;
    const effectiveMemory = memoryOverride || projectMemory;
    if (effectiveMemory) {
      snapshot.projectMemory = JSON.parse(JSON.stringify(effectiveMemory));
    }

    animationDataRef.current = snapshot;
    setAnimationData(snapshot);
    setCurrentTime(0);

    const currentEntries = historyEntriesRef.current;
    const currentIndex = historyIndexRef.current;
    // Slice history up to currentIndex + 1 so any previously undone scene vanishes completely when a new step is committed
    const base =
      currentIndex >= 0 && currentIndex < currentEntries.length
        ? currentEntries.slice(0, currentIndex + 1)
        : currentIndex >= currentEntries.length
        ? currentEntries.slice()
        : [];

    const entry = {
      id: `v-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      label,
      prompt: sourcePrompt,
      time: Date.now(),
      snapshot,
    };

    const nextEntries = [...base, entry].slice(-25);
    const nextIndex = nextEntries.length - 1;

    historyEntriesRef.current = nextEntries;
    historyIndexRef.current = nextIndex;
    setHistoryEntries(nextEntries);
    setHistoryIndex(nextIndex);
  };

  const restoreHistoryIndex = (index: number) => {
    if (processingRef.current) return;
    const entries = historyEntriesRef.current;
    if (index < 0 || index >= entries.length) return;

    const entry = entries[index];
    if (!entry?.snapshot) return;

    const snapshot = JSON.parse(JSON.stringify(entry.snapshot));
    historyIndexRef.current = index;
    animationDataRef.current = snapshot;
    setAnimationData(snapshot);
    setActiveAssetUrl(snapshot.activeAssetUrl ?? null);
    if (snapshot.activeAssetType !== undefined) {
      setActiveAssetType(snapshot.activeAssetType);
    }
    if (snapshot.activeInlineSvg !== undefined) {
      setActiveInlineSvg(snapshot.activeInlineSvg);
    }
    if (snapshot.projectMemory) {
      setProjectMemory(snapshot.projectMemory);
    }
    setHistoryIndex(index);
    setCurrentTime(0);
    setIsPlaying(true);
    setViewTab('preview');
    addChatMessage('system', `Restored version ${index + 1}: ${entry.label}`, {
      type: 'history-restore',
      historyIndex: index,
    });
  };

  const undoAnimation = () => restoreHistoryIndex(historyIndexRef.current - 1);
  const redoAnimation = () => restoreHistoryIndex(historyIndexRef.current + 1);

  const extractDirectTimelineScenes = (html = '') => {
    if (!html) return [];
    const sceneRegex =
      /<div\b(?=[^>]*\banimera-timeline-scene\b)(?=[^>]*\bdata-scene-index=["'](\d+)["'])[^>]*>/gi;
    const matches: Array<{ index: number; startPos: number; contentStart: number }> = [];
    let m;
    while ((m = sceneRegex.exec(html)) !== null) {
      matches.push({
        index: Number(m[1]),
        startPos: m.index,
        contentStart: m.index + m[0].length,
      });
    }
    if (matches.length === 0) return [];

    const scenes: { index: number; html: string }[] = [];
    for (let i = 0; i < matches.length; i++) {
      const cur = matches[i];
      const nextStart = i + 1 < matches.length ? matches[i + 1].startPos : html.length;
      let rawChunk = html.slice(cur.contentStart, nextStart).trim();
      if (rawChunk.endsWith('</div>')) {
        rawChunk = rawChunk.slice(0, -6).trim();
      }
      scenes.push({
        index: cur.index,
        html: rawChunk,
      });
    }
    return scenes;
  };

  const unwrapTimelineScene = (content = ''): string => {
    let c = (content || '').trim();
    const openMatch = c.match(/^<div\b[^>]*\banimera-timeline-scene\b[^>]*>/i);
    if (openMatch && c.endsWith('</div>')) {
      c = c.substring(openMatch[0].length, c.length - 6).trim();
    }
    return c;
  };

  const buildTimelineHtml = (segments: { html: string; duration: number }[] = []) => {
    return segments
      .map((segment, index) => {
        const cleanHtml = unwrapTimelineScene(segment.html || '');
        return `<div class="animera-timeline-scene" data-scene-index="${index}">\n${cleanHtml}\n</div>`;
      })
      .join('\n');
  };

  const unscopeSceneCssAndHtml = (cssText = '', htmlText = ''): { cleanCss: string; cleanHtml: string } => {
    let cleanCss = (cssText || '')
      .replace(/\/\*\s*Stage Bounds\s*\*\/(?:\s*\.animera-stage[^{]*\{[^}]*\})+/gi, '')
      .replace(/\/\*\s*Animera timeline composition[^*]*\*\/\s*\.animera-timeline-scene\s*\{[^}]*\}/gi, '')
      .trim();

    // 1. Strip .animera-timeline-scene[data-scene-index="X"] prefix before descendant selectors
    cleanCss = cleanCss.replace(/\.animera-timeline-scene\[data-scene-index=["']\d+["']\]\s+(?=[^{,\s])/g, '');
    // 2. Replace standalone .animera-timeline-scene[data-scene-index="X"] with .animera-stage
    cleanCss = cleanCss.replace(/\.animera-timeline-scene\[data-scene-index=["']\d+["']\](?=\s*[{,])/g, '.animera-stage');

    // 3. Strip _sX suffixes from @keyframes and animation properties
    cleanCss = cleanCss.replace(/(@(?:-webkit-)?keyframes\s+[a-zA-Z0-9_-]+?)_s\d+\b/g, '$1');
    cleanCss = cleanCss.replace(/(animation(?:-name)?\s*:\s*[^;{}]+?)\b([a-zA-Z0-9_-]+?)_s\d+\b/g, (m) =>
      m.replace(/([a-zA-Z0-9_-]+?)_s\d+\b/g, '$1')
    );

    let cleanHtml = (htmlText || '').replace(
      /(style=["'][^"']*?animation(?:-name)?\s*:[^"']*?)\b([a-zA-Z0-9_-]+?)_s\d+\b/gi,
      (m) => m.replace(/([a-zA-Z0-9_-]+?)_s\d+\b/g, '$1')
    );

    return { cleanCss, cleanHtml };
  };

  const scopeCssToScene = (
    cssText = '',
    htmlText = '',
    sceneIndex = 0
  ): { scopedCss: string; scopedHtml: string; keyframeMap: Map<string, string> } => {
    if (sceneIndex < 0) return { scopedCss: cssText, scopedHtml: htmlText, keyframeMap: new Map() };
    const { cleanCss, cleanHtml } = unscopeSceneCssAndHtml(cssText, htmlText);
    if (!cleanCss) return { scopedCss: '', scopedHtml: cleanHtml, keyframeMap: new Map() };

    const scopePrefix = `.animera-timeline-scene[data-scene-index="${sceneIndex}"]`;
    const keyframeMap = new Map<string, string>();

    // Check if the scene HTML itself contains an explicit <div class="animera-stage"> inner wrapper
    const hasInnerAnimeraStage = /\bclass=["'][^"']*\banimera-stage\b[^"']*["']/i.test(cleanHtml);

    // 1. Collect and rename @keyframes definitions so they never collide with other scenes
    let out = cleanCss.replace(/@(-webkit-)?keyframes\s+([a-zA-Z0-9_-]+)/g, (_match, webkit, kfName) => {
      const baseName = kfName.replace(/_s\d+$/, '');
      const newName = `${baseName}_s${sceneIndex}`;
      keyframeMap.set(baseName, newName);
      keyframeMap.set(kfName, newName);
      return `@${webkit || ''}keyframes ${newName}`;
    });

    const replaceKeyframeRefs = (str: string) => {
      if (keyframeMap.size === 0 || !str) return str;
      return str.replace(/(animation(?:-name)?\s*:\s*)([^;{}"]+)/gi, (_full, prop, val) => {
        let updatedVal = val;
        keyframeMap.forEach((newName, oldName) => {
          if (oldName === newName) return;
          const escaped = oldName.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
          updatedVal = updatedVal.replace(new RegExp(`\\b${escaped}\\b`, 'g'), newName);
        });
        return prop + updatedVal;
      });
    };

    // 2. Replace references to renamed keyframes inside CSS and inline HTML styles
    out = replaceKeyframeRefs(out);
    let scopedHtml = replaceKeyframeRefs(cleanHtml);

    // 3. Prefix standard CSS selectors with .animera-timeline-scene[data-scene-index="X"]
    let result = '';
    let i = 0;
    const len = out.length;
    let inAtBlock = false;
    let atBlockDepth = 0;

    while (i < len) {
      while (i < len && /\s/.test(out[i])) {
        result += out[i];
        i++;
      }
      if (i >= len) break;

      // Skip comments
      if (out[i] === '/' && out[i + 1] === '*') {
        const endComment = out.indexOf('*/', i + 2);
        if (endComment === -1) {
          result += out.slice(i);
          break;
        }
        result += out.slice(i, endComment + 2);
        i = endComment + 2;
        continue;
      }

      if (inAtBlock) {
        if (out[i] === '{') atBlockDepth++;
        else if (out[i] === '}') {
          atBlockDepth--;
          if (atBlockDepth <= 0) inAtBlock = false;
        }
        result += out[i];
        i++;
        continue;
      }

      // Handle closing brace of @media / @supports / @container blocks
      if (out[i] === '}') {
        result += '}';
        i++;
        continue;
      }

      // Handle statement at-rules (@import, @charset, @namespace)
      if (/^@(?:import|charset|namespace)\b/i.test(out.slice(i, i + 20))) {
        const semiIdx = out.indexOf(';', i);
        if (semiIdx !== -1) {
          result += out.slice(i, semiIdx + 1);
          i = semiIdx + 1;
          continue;
        }
      }

      const braceIdx = out.indexOf('{', i);
      if (braceIdx === -1) {
        result += out.slice(i);
        break;
      }

      const rawSelector = out.slice(i, braceIdx);
      const trimmedSelector = rawSelector.trim();

      if (/^@(-webkit-)?keyframes\b/i.test(trimmedSelector) || /^@(?:font-face|property)\b/i.test(trimmedSelector)) {
        inAtBlock = true;
        atBlockDepth = 1;
        result += rawSelector + '{';
        i = braceIdx + 1;
        continue;
      }

      if (/^@(?:media|supports|container)\b/i.test(trimmedSelector)) {
        result += rawSelector + '{';
        i = braceIdx + 1;
        continue;
      }

      // Standard rule selector(s)
      const scopedSelectors = trimmedSelector
        .split(',')
        .map((sel) => {
          const s = sel.trim();
          if (!s) return s;
          if (s.includes('animera-timeline-scene')) return s;
          if (s === ':root' || s === 'html' || s === 'body') {
            return scopePrefix;
          }
          if (s === '.animera-stage') {
            return hasInnerAnimeraStage ? `${scopePrefix}, ${scopePrefix} .animera-stage` : scopePrefix;
          }
          if (/^(?:html\s+body|body|html)(?=[.\s>+~#:\[])/i.test(s)) {
            return s.replace(/^(?:html\s+body|body|html)\b/i, scopePrefix);
          }
          if (/^\.animera-stage(?=[.\s>+~#:\[])/i.test(s)) {
            const replaced = s.replace(/^\.animera-stage\b/i, scopePrefix);
            return hasInnerAnimeraStage ? `${replaced}, ${scopePrefix} ${s}` : replaced;
          }
          return `${scopePrefix} ${s}`;
        })
        .join(', ');

      result += `${scopedSelectors} {`;

      // Copy declaration block until matching '}'
      let ruleDepth = 1;
      let j = braceIdx + 1;
      while (j < len && ruleDepth > 0) {
        if (out[j] === '{') ruleDepth++;
        else if (out[j] === '}') ruleDepth--;
        j++;
      }
      result += out.slice(braceIdx + 1, j);
      i = j;
    }

    // Also scope any inline <style> tags inside the scene HTML
    if (/<style\b[^>]*>[\s\S]*?<\/style>/i.test(scopedHtml)) {
      scopedHtml = scopedHtml.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_m, attrs, innerCss) => {
        const innerScoped = scopeCssToScene(innerCss, '', sceneIndex).scopedCss;
        return `<style${attrs}>${innerScoped}</style>`;
      });
    }

    return { scopedCss: result, scopedHtml, keyframeMap };
  };

  const extractTimelineSceneCssList = (
    oldAnimation: any,
    sceneCount: number,
    historyForTimeline: any[] = []
  ): string[] => {
    if (!oldAnimation || sceneCount <= 0) return [];

    // 1. If explicit per-scene CSS array is stored and matches sceneCount, use it directly
    if (
      Array.isArray(oldAnimation.timelineSceneCss) &&
      oldAnimation.timelineSceneCss.length === sceneCount &&
      oldAnimation.timelineSceneCss.every((c: any) => typeof c === 'string' && c.trim().length > 0)
    ) {
      return oldAnimation.timelineSceneCss.map((c: string) => unscopeSceneCssAndHtml(c, '').cleanCss);
    }

    // 2. Split combined CSS on /* Scene X Continuation */ markers
    const rawCss = oldAnimation.css || '';
    const continuationRegex = /\/\*\s*Scene\s+\d+\s+Continuation\s*\*\//i;
    const chunks = rawCss
      .split(continuationRegex)
      .map((c: string) => unscopeSceneCssAndHtml(c, '').cleanCss)
      .filter((c: string) => c.length > 0);

    if (chunks.length === sceneCount) {
      return chunks;
    }
    if (chunks.length > sceneCount) {
      return [
        ...chunks.slice(0, sceneCount - 1),
        chunks.slice(sceneCount - 1).join('\n\n'),
      ];
    }

    // 3. If chunks were fewer than sceneCount (e.g. from an earlier unsplit save), check history snapshots
    for (let h = historyForTimeline.length - 1; h >= 0; h--) {
      const snap = historyForTimeline[h]?.snapshot;
      if (!snap) continue;
      if (Array.isArray(snap.timelineSceneCss) && snap.timelineSceneCss.length === sceneCount) {
        return snap.timelineSceneCss.map((c: string) => unscopeSceneCssAndHtml(c, '').cleanCss);
      }
      const snapChunks = (snap.css || '')
        .split(continuationRegex)
        .map((c: string) => unscopeSceneCssAndHtml(c, '').cleanCss)
        .filter((c: string) => c.length > 0);
      if (snapChunks.length === sceneCount) {
        return snapChunks;
      }
    }

    // 4. Reconstruct per-scene CSS from incremental history entries if available, else preserve full CSS
    const fallbackClean = unscopeSceneCssAndHtml(rawCss, '').cleanCss;
    const result: string[] = [];
    for (let s = 0; s < sceneCount; s++) {
      if (s < chunks.length && chunks[s]) {
        result.push(chunks[s]);
      } else {
        result.push(fallbackClean);
      }
    }
    return result;
  };

  const buildScopedTimelineComposition = (
    segments: { html: string; duration: number }[],
    sceneCssList: string[]
  ): { html: string; css: string; timelineSceneCss: string[] } => {
    const cleanSceneCssList: string[] = [];
    const scopedHtmlBlocks: string[] = [];
    const scopedCssBlocks: string[] = [];

    for (let i = 0; i < segments.length; i++) {
      const rawHtml = unwrapTimelineScene(segments[i]?.html || '');
      const rawCss = sceneCssList[i] ?? sceneCssList[sceneCssList.length - 1] ?? '';
      const { cleanCss, cleanHtml } = unscopeSceneCssAndHtml(rawCss, rawHtml);
      cleanSceneCssList.push(cleanCss);

      const { scopedCss, scopedHtml } = scopeCssToScene(cleanCss, cleanHtml, i);
      scopedHtmlBlocks.push(
        `<div class="animera-timeline-scene" data-scene-index="${i}">\n${scopedHtml}\n</div>`
      );
      scopedCssBlocks.push(
        i === 0 ? scopedCss : `/* Scene ${i + 1} Continuation */\n${scopedCss}`
      );
    }

    const combinedCss = `
/* Animera timeline composition: each committed scene is a flat, immutable segment. */
.animera-timeline-scene {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
${scopedCssBlocks.join('\n\n')}
`;

    return {
      html: scopedHtmlBlocks.join('\n'),
      css: combinedCss,
      timelineSceneCss: cleanSceneCssList,
    };
  };

  const flattenTimelineAnimation = (
    oldAnimation: any,
    _historyForTimeline: any[] = [],
    _currentHistoryIndex = -1
  ): { html: string; duration: number }[] => {
    if (!oldAnimation) return [];

    if (Array.isArray(oldAnimation.timelineSegments) && oldAnimation.timelineSegments.length > 0) {
      const directScenes = extractDirectTimelineScenes(oldAnimation.html);
      if (directScenes.length === oldAnimation.timelineSegments.length) {
        return directScenes.map((scene, i) => ({
          html: scene.html,
          duration: Math.max(0.1, Number(oldAnimation.timelineSegments[i]) || 4),
        }));
      }
    }

    return [
      {
        html: oldAnimation.html || '',
        duration: Math.max(0.1, Number(oldAnimation.duration) || 4),
      },
    ];
  };

  const appendAnimationScene = (
    oldAnimation: any,
    nextPlan: any,
    historyForTimeline: any[] = [],
    currentHistoryIndex = -1
  ) => {
    const nextDuration = Math.max(0.1, Number(nextPlan?.duration) || 4);
    const existingSegments = flattenTimelineAnimation(oldAnimation, historyForTimeline, currentHistoryIndex);
    const existingCssList = extractTimelineSceneCssList(oldAnimation, existingSegments.length, historyForTimeline);

    const segments = [
      ...existingSegments,
      { html: nextPlan?.html || '', duration: nextDuration },
    ];
    const sceneCssList = [
      ...existingCssList,
      nextPlan?.css || '',
    ];

    const composed = buildScopedTimelineComposition(segments, sceneCssList);

    const totalDuration = segments.reduce(
      (sum, segment) => sum + Math.max(0.1, Number(segment.duration) || 0.1),
      0
    );
    const timelineStart = Math.max(0.1, totalDuration - nextDuration);

    return {
      ...nextPlan,
      html: composed.html,
      css: `${composed.css}\n/* Stage Bounds */\n${hardStageCss}`,
      timelineSceneCss: composed.timelineSceneCss,
      duration: totalDuration,
      timelineMode: 'append',
      timelineSegments: segments.map((segment) => Math.max(0.1, Number(segment.duration) || 0.1)),
      timelineStart,
      timelineDuration: nextDuration,
      previousDuration: timelineStart,
      explanation:
        nextPlan?.explanation || `Added Scene ${segments.length} continuing after ${timelineStart.toFixed(1)}s.`,
    };
  };

  const extractRefinementStructure = (html = '') => {
    const ids = Array.from(html.matchAll(/\bid=["']([^"']+)["']/gi)).map((m) => m[1]);
    const classes = Array.from(html.matchAll(/\bclass=["']([^"']+)["']/gi))
      .flatMap((m) => m[1].split(/\s+/))
      .filter(Boolean);
    return { ids: new Set(ids), classes: new Set(classes) };
  };

  const refinementHtmlPreservesExistingStructure = (oldHtml = '', newHtml = '') => {
    if (!oldHtml || !newHtml) return false;
    const oldStruct = extractRefinementStructure(oldHtml);
    if (oldStruct.ids.size === 0 && oldStruct.classes.size === 0) return true;

    const newStruct = extractRefinementStructure(newHtml);
    let matchedIds = 0;
    oldStruct.ids.forEach((id) => {
      if (newStruct.ids.has(id)) matchedIds++;
    });
    let matchedClasses = 0;
    oldStruct.classes.forEach((c) => {
      if (newStruct.classes.has(c)) matchedClasses++;
    });

    const idRatio = oldStruct.ids.size > 0 ? matchedIds / oldStruct.ids.size : 1;
    const classRatio = oldStruct.classes.size > 0 ? matchedClasses / oldStruct.classes.size : 1;
    return idRatio >= 0.5 || classRatio >= 0.4;
  };

  const extractKeyframesFromCss = (css = ''): Map<string, string> => {
    const map = new Map<string, string>();
    if (!css) return map;
    const kfRegex = /@(?:-webkit-)?keyframes\s+([a-zA-Z0-9_-]+)\s*\{/gi;
    let m: RegExpExecArray | null;
    while ((m = kfRegex.exec(css)) !== null) {
      const name = m[1];
      const start = m.index;
      let depth = 1;
      let i = m.index + m[0].length;
      while (i < css.length && depth > 0) {
        if (css[i] === '{') depth++;
        else if (css[i] === '}') depth--;
        i++;
      }
      map.set(name, css.slice(start, i));
    }
    return map;
  };

  const extractTopLevelCssRules = (css = ''): Array<{ selector: string; block: string }> => {
    const rules: Array<{ selector: string; block: string }> = [];
    if (!css) return rules;
    let i = 0;
    const len = css.length;
    while (i < len) {
      while (i < len && /\s/.test(css[i])) i++;
      if (i >= len) break;
      if (css[i] === '/' && css[i + 1] === '*') {
        const end = css.indexOf('*/', i + 2);
        if (end === -1) break;
        i = end + 2;
        continue;
      }
      const braceIdx = css.indexOf('{', i);
      if (braceIdx === -1) break;
      const selector = css.slice(i, braceIdx).trim();
      let depth = 1;
      let j = braceIdx + 1;
      while (j < len && depth > 0) {
        if (css[j] === '{') depth++;
        else if (css[j] === '}') depth--;
        j++;
      }
      const fullBlock = css.slice(i, j);
      if (selector && !selector.startsWith('@')) {
        rules.push({ selector, block: fullBlock });
      }
      i = j;
    }
    return rules;
  };

  const refineCssWithoutChangingScene = (oldHtml = '', oldCss = '', newHtml = '', newCss = '') => {
    const cleanOld = (oldCss || '').trim();
    const cleanNew = (newCss || '').trim();
    const resolvedHtml = newHtml || oldHtml;

    if (!cleanNew) {
      return { html: resolvedHtml, css: cleanOld };
    }
    if (!cleanOld || cleanNew === cleanOld) {
      return { html: resolvedHtml, css: cleanNew };
    }

    const oldRules = extractTopLevelCssRules(cleanOld);
    const newRules = extractTopLevelCssRules(cleanNew);

    // Determine if the AI returned a complete scene stylesheet (>= 60% of rule count or HTML structure changed)
    // vs. a small partial override snippet (only 1-2 rules).
    // When the AI returns a complete scene stylesheet, using cleanNew as primary prevents old `top: 0; left: 0; position: absolute`
    // rules from lingering and pulling elements to the top-left corner!
    const isCompleteStylesheet =
      newRules.length >= Math.max(2, Math.floor(oldRules.length * 0.6)) ||
      cleanNew.length >= cleanOld.length * 0.55;

    if (isCompleteStylesheet) {
      // Preserve any CSS rules or @keyframes from oldCss whose selectors/names are still referenced in resolvedHtml
      // but were accidentally omitted by the AI
      const newSelectors = new Set(newRules.map((r) => r.selector));
      const preservedRules: string[] = [];

      for (const r of oldRules) {
        if (newSelectors.has(r.selector)) continue;
        // Check if selector is a simple class or id still present in the HTML
        const classMatch = r.selector.match(/^\.([a-zA-Z0-9_-]+)$/);
        const idMatch = r.selector.match(/^#([a-zA-Z0-9_-]+)$/);
        if (classMatch && new RegExp(`\\b${classMatch[1]}\\b`).test(resolvedHtml)) {
          preservedRules.push(r.block);
        } else if (idMatch && new RegExp(`\\bid=["']${idMatch[1]}["']`).test(resolvedHtml)) {
          preservedRules.push(r.block);
        }
      }

      const oldKf = extractKeyframesFromCss(cleanOld);
      const newKf = extractKeyframesFromCss(cleanNew);
      const preservedKf: string[] = [];
      oldKf.forEach((block, name) => {
        if (!newKf.has(name) && (cleanNew.includes(name) || resolvedHtml.includes(name))) {
          preservedKf.push(block);
        }
      });

      const extras = [...preservedRules, ...preservedKf].join('\n\n');
      return {
        html: resolvedHtml,
        css: extras ? `${extras}\n\n${cleanNew}` : cleanNew,
      };
    }

    // Partial override snippet: keep oldCss and append newCss overrides
    return {
      html: resolvedHtml,
      css: `${cleanOld}\n\n/* Refined Scene Overrides */\n${cleanNew}`,
    };
  };

  const resolveExplicitSceneIndex = (promptText = '', totalScenes = 0): number => {
    const p = String(promptText || '').trim().toLowerCase();
    if (!p) return -1;

    // 1. Numeric scene reference: "scene 3", "scene #3", "part 3", "segment 3", "3rd scene"
    const numMatch =
      p.match(/\b(?:scene|part|segment|chapter)\s*#?\s*(\d+)\b/i) ||
      p.match(/\b(\d+)(?:st|nd|rd|th)\s+(?:scene|part|segment|chapter)\b/i);
    if (numMatch) {
      return parseInt(numMatch[1], 10) - 1;
    }

    // 2. Word-number or ordinal scene reference: "scene three", "third scene", "scene two", "second scene", etc.
    const wordMap: Array<{ regex: RegExp; idx: number }> = [
      { regex: /\b(?:(?:first|opening|initial)\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+one)\b/i, idx: 0 },
      { regex: /\b(?:second\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+two)\b/i, idx: 1 },
      { regex: /\b(?:third\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+three)\b/i, idx: 2 },
      { regex: /\b(?:fourth\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+four)\b/i, idx: 3 },
      { regex: /\b(?:fifth\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+five)\b/i, idx: 4 },
      { regex: /\b(?:sixth\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+six)\b/i, idx: 5 },
      { regex: /\b(?:seventh\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+seven)\b/i, idx: 6 },
      { regex: /\b(?:eighth\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+eight)\b/i, idx: 7 },
      { regex: /\b(?:ninth\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+nine)\b/i, idx: 8 },
      { regex: /\b(?:tenth\s+(?:scene|part|segment|chapter)|(?:scene|part|segment|chapter)\s+ten)\b/i, idx: 9 },
    ];
    for (const item of wordMap) {
      if (item.regex.test(p)) return item.idx;
    }

    if (/\b(?:last|final|latest)\s+(?:scene|part|segment|chapter)\b/i.test(p) && totalScenes > 0) {
      return totalScenes - 1;
    }

    return -1;
  };

  const detectRefinementIntent = (promptText = '', hasNewUploadedAsset = false) => {
    const p = String(promptText || '').trim().toLowerCase();
    if (isBgRemovalRequest(p)) return 'edit';

    const currentAnim = animationDataRef.current || animationData;
    const currentIsMap = (currentAnim?.html || '').includes('animera-map-stage') || (currentAnim?.html || '').includes('maplibre-viewport');
    const isMapReq = isMapAnimationRequest(p, currentAnim?.html || '');

    const existingSegments = currentAnim
      ? flattenTimelineAnimation(currentAnim, historyEntriesRef.current, historyIndexRef.current)
      : [];
    const existingSegmentCount = Math.max(
      existingSegments.length,
      Array.isArray(currentAnim?.timelineSegments) ? currentAnim.timelineSegments.length : (currentAnim?.html ? 1 : 0)
    );

    // 1. Check FIRST if user is referencing a specific existing scene (e.g., "improve scene 3", "edit scene 3", "in the third scene", "scene 3")
    const explicitSceneIdx = resolveExplicitSceneIndex(p, existingSegmentCount);
    const hasExplicitEditVerb =
      /\b(edit|modify|change|fix|update|refine|improve|enhance|polish|tweak|adjust|rework|redesign|replace\s+scene|in\s+scene|for\s+scene|on\s+scene)\b/i.test(p);
    const isPureAppendSceneRequest =
      !hasExplicitEditVerb &&
      /\b(?:add|append|insert|create)\s+(?:a\s+)?(?:new\s+|another\s+|next\s+)?(?:scene|part|segment)\b/i.test(p);

    if (explicitSceneIdx >= 0) {
      // If that scene already exists in the timeline (or user used an edit/improve verb), ALWAYS edit that scene in-place!
      if ((explicitSceneIdx < existingSegmentCount && !isPureAppendSceneRequest) || hasExplicitEditVerb) {
        return 'edit';
      }
      if (explicitSceneIdx >= existingSegmentCount) {
        return 'append';
      }
    }

    // If the current project is already a map animation and the user is refining the map
    // (changing map style, adding highlights, extending routes, changing vehicle/color/labels/zoom),
    // ALWAYS keep 'edit' intent unless they explicitly ask to start over from scratch!
    const replacePattern =
      /\b(start\s+over|restart\s+from\s+scratch|start\s+from\s+scratch|redo\s+(?:the\s+)?(?:whole|entire)\s+(?:animation|video|project)|rebuild\s+(?:the\s+)?(?:whole|entire)\s+(?:animation|video|project)|rewrite\s+(?:the\s+)?(?:whole|entire)\s+(?:animation|video|project)|delete\s+(?:the\s+)?(?:whole|entire)\s+(?:animation|video)|from\s+scratch|brand\s+new\s+animation|clear\s+and\s+start)\b/i;

    if (replacePattern.test(p)) return 'replace';

    if (currentIsMap && isMapReq && !/\b(scene|segment|stage\s+2|part\s+2)\b/i.test(p)) {
      return 'edit';
    }

    // Explicit creation commands when switching a single-scene non-map project to a brand new animation
    const isExplicitCreation = /^(?:make|create|generate|build|animate|render)\s+(?:a|an)\s+(?:brand\s+new|new\s+animation)/i.test(p);
    if (isExplicitCreation || (isMapReq && !currentIsMap && existingSegmentCount <= 1)) {
      return 'replace';
    }

    // If the current project is a map animation, journey continuations like "after that make it go to Canada"
    // or "and then go from X to Y" are ROUTE EXTENSIONS on the map, NOT creating a separate video scene!
    if (currentIsMap && !/\b(scene|segment|stage\s+2|part\s+2)\b/i.test(p)) {
      return 'edit';
    }

    const appendPattern =
      /\b(next\s+scene|add\s*(?:a\s*)?scene|append\s*(?:a\s*)?scene|new\s*scene|another\s*scene|next\s+part|next\s+section|following\s+(?:scene|part|section)|subsequent\s+(?:scene|part|section)|after\s+(?:that\s+scene|this\s+scene|the\s+current\s+scene|the\s+previous\s+scene)|for\s+the\s+next\s+scene|in\s+the\s+next\s+scene)\b/i;
    if (appendPattern.test(p)) return 'append';

    // If user uploaded a new logo and says "animate this logo" or similar on a single-scene project, treat as a clean animation targeting this logo
    if (hasNewUploadedAsset && existingSegmentCount <= 1 && (p.includes('animate') || p.includes('make') || p.includes('this') || p.includes('logo') || p.includes('it') || !p)) {
      return 'replace';
    }
    return 'edit';
  };

  const collectVisibleAssets = (customUpload: string | null = uploadedImage) => {
    const assets: any[] = [];
    if (selectedLibraryAsset)
      assets.push({ name: selectedLibraryAsset.name, type: 'library', url: selectedLibraryAsset.iconUrl });
    if (customUpload) assets.push({ name: uploadedImageName || 'Uploaded logo', type: 'upload', url: customUpload });
    else if (activeAssetUrl) assets.push({ name: 'Active logo asset', type: 'active', url: activeAssetUrl });
    if (generatedAssetUrl) assets.push({ name: 'Generated visual', type: 'generated', url: generatedAssetUrl });
    return assets;
  };

  const hardStageCss = `
.animera-stage{position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;contain:layout paint style;display:flex;align-items:center;justify-content:center;background:var(--animera-bg,transparent)}
.animera-stage img,.animera-stage svg,.animera-stage video,.animera-stage canvas{max-width:100%;max-height:100%}
.animera-stage > .animera-background{position:absolute;inset:0;z-index:-1;pointer-events:none}
`;

  const getBackgroundCssValue = () => {
    if (bgStyle === 'color') return bgColor;
    if (bgStyle === 'neon')
      return 'radial-gradient(ellipse at center, rgba(67,56,202,.55) 0%, rgba(15,23,42,.96) 55%, #020617 100%)';
    if (bgStyle === 'grid') return 'radial-gradient(#334155 1px, transparent 1px) 0 0 / 24px 24px, #0b0d16';
    return 'transparent';
  };

  const getBackgroundPreviewStyle = () => {
    if (bgStyle === 'color') return { background: bgColor };
    if (bgStyle === 'neon')
      return {
        background:
          'radial-gradient(ellipse at center, rgba(67,56,202,.55) 0%, rgba(15,23,42,.96) 55%, #020617 100%)',
      };
    if (bgStyle === 'grid')
      return {
        backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        backgroundColor: '#0b0d16',
      };
    if (bgStyle === 'transparent')
      return {
        backgroundImage: 'repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%)',
        backgroundPosition: '0 0',
        backgroundSize: '24px 24px',
        backgroundColor: '#020617',
      };
    return { background: 'transparent' };
  };

  // Main Animation Pipeline
  const runAnimationEngine = async (customPromptText: string | null = null, options: any = {}): Promise<boolean> => {
    if (processingRef.current) return false;
    const targetAsset = options.uploadedAsset || uploadedImage;
    const targetPrompt = customPromptText !== null ? customPromptText : prompt;
    const currentMemory = options.projectMemoryOverride || projectMemory;
    const isLogoMode = options.isLogoAnimatorMode !== undefined ? options.isLogoAnimatorMode : isLogoAnimatorMode;
    const isMapMode = options.isMapAnimatorMode !== undefined ? options.isMapAnimatorMode : isMapAnimatorMode;
    const currentAnimationStyle = options.animationStyle !== undefined ? options.animationStyle : animationStyle;
    const currentCustomStyleDescription = options.customStyleDescription !== undefined ? options.customStyleDescription : customStyleDescription;

    const baseAnimation = options.forceReplace ? null : (animationDataRef.current || animationData);
    const detectedIntent = baseAnimation ? detectRefinementIntent(targetPrompt, !!targetAsset) : null;
    let isRefinement = options.forceReplace ? false : (options.forceAppend ? true : (options.refinement !== undefined ? Boolean(options.refinement) : (!!baseAnimation && detectedIntent !== 'replace')));
    let refinementIntent = options.forceReplace ? null : (options.forceAppend ? 'append' : (isRefinement ? (options.refinementIntent || detectedIntent || 'edit') : null));

    const existingSegmentsList = baseAnimation
      ? flattenTimelineAnimation(baseAnimation, historyEntriesRef.current, historyIndexRef.current)
      : [];
    const currentSegmentCount = Math.max(
      existingSegmentsList.length,
      Array.isArray(baseAnimation?.timelineSegments) ? baseAnimation.timelineSegments.length : 1
    );

    let targetSceneIndex = resolveExplicitSceneIndex(targetPrompt, currentSegmentCount);
    const hasExplicitEditVerb =
      /\b(edit|modify|change|fix|update|refine|improve|enhance|polish|tweak|adjust|rework|redesign|replace\s+scene|in\s+scene|for\s+scene|on\s+scene)\b/i.test(targetPrompt);
    const isPureAppendSceneRequest =
      !hasExplicitEditVerb &&
      /\b(?:add|append|insert|create)\s+(?:a\s+)?(?:new\s+|another\s+|next\s+)?(?:scene|part|segment)\b/i.test(targetPrompt);

    if (!options.forceAppend && isRefinement && targetSceneIndex >= 0 && baseAnimation) {
      if ((targetSceneIndex < currentSegmentCount && !isPureAppendSceneRequest) || hasExplicitEditVerb) {
        refinementIntent = 'edit';
        if (targetSceneIndex >= currentSegmentCount) {
          targetSceneIndex = currentSegmentCount - 1;
        }
      } else if (targetSceneIndex >= currentSegmentCount) {
        refinementIntent = 'append';
      }
    }

    let activeAsset = targetAsset || (isRefinement && activeAssetType === 'user-image' ? (activeAssetUrl || findActiveImageAsset()) : null);
    const hasImage = Boolean(targetAsset || (isRefinement && activeAsset && activeAssetType === 'user-image'));

    if (targetAsset) {
      setActiveAssetUrl(targetAsset);
      setActiveAssetType('user-image');
      setUploadedImage(null);
    }

    if (targetPrompt.trim() && !options.fromChatMessage) {
      addChatMessage('user', targetPrompt, {
        type: isRefinement ? 'refinement' : 'prompt',
        attachedImage: targetAsset || undefined,
        attachedAssetName: targetAsset ? uploadedImageName : undefined,
        assets: collectVisibleAssets(targetAsset),
      });
    }

    // Background removal detection & execution
    const isBgRemoval = isBgRemovalRequest(targetPrompt);
    if (isBgRemoval) {
      const targetImage = activeAsset || findActiveImageAsset();
      const hasOther = hasAdditionalAnimationChanges(targetPrompt);

      if (targetImage) {
        processingRef.current = true;
        setIsProcessing(true);
        setIsCurrentRefinement(true);
        setCurrentGenIntent('edit');
        setGenerationProgress(15);
        setGenerationElapsed(0);
        setErrorMsg(null);
        setStatusStep('Removing image background & creating transparent PNG...');

        try {
          let customColor: { r: number; g: number; b: number } | null = null;
          if (/\bwhite\b/i.test(targetPrompt)) {
            customColor = { r: 255, g: 255, b: 255 };
          } else if (/\bblack\b/i.test(targetPrompt)) {
            customColor = { r: 0, g: 0, b: 0 };
          }

          const transparentPng = await removeImageBackground(targetImage, { tolerance: 35, customColor });
          setGenerationProgress(70);

          setActiveAssetUrl(transparentPng);
          setUploadedImage(transparentPng);
          setActiveAssetType('user-image');
          activeAsset = transparentPng;

          if (!hasOther && animationData) {
            setStatusStep('Updating animation canvas with transparent graphic...');
            setGenerationProgress(90);

            let updatedHtml = animationData.html || '';
            if (targetImage.startsWith('data:image')) {
              updatedHtml = updatedHtml.split(targetImage).join(transparentPng);
            } else {
              updatedHtml = ensureAssetInHtml(updatedHtml, transparentPng, isLogoMode);
            }

            let updatedCss = animationData.css || '';
            updatedCss = updatedCss.replace(/(?:background|background-color)\s*:\s*(?:#fff(?:fff)?|white|rgb\s*\(\s*255\s*,\s*255\s*,\s*255\s*\))\s*;?/gi, 'background: transparent !important;');
            if (!updatedCss.includes('animera-bg-transparent')) {
              updatedCss += '\n\n/* Transparent Asset Clean Fix */\n.animera-bg-transparent,\n.animera-asset,\n.anim-target,\n.animera-stage img {\n  background: transparent !important;\n  background-color: transparent !important;\n  box-shadow: none !important;\n}\n';
            }

            const updatedPlan = {
              ...animationData,
              html: updatedHtml,
              css: updatedCss,
              assetUrl: transparentPng,
              explanation: 'Removed image background, rendering transparent PNG while preserving all existing animation keyframes and timing.',
            };

            setGenerationProgress(100);
            await new Promise((r) => setTimeout(r, 280));

            commitAnimationState(updatedPlan, 'Removed image background', targetPrompt, transparentPng);
            updateProjectMemoryFromPrompt(targetPrompt, updatedPlan);

            addChatMessage(
              'assistant',
              'I have removed the background from your image and made it transparent! All your existing animation keyframes, timing, and motion curves have been preserved.',
              {
                type: 'refinement',
                historyLabel: 'Removed image background',
                assets: [{ name: 'Transparent Image', type: 'active', url: transparentPng }],
              }
            );

            setIsPlaying(true);
            setViewTab('preview');
            if (soundEnabled) {
              playAnimationSound('pop');
            }
            return;
          } else {
            // Compound request (e.g. "remove bg and spin faster")
            setStatusStep('Background removed. Applying additional animation changes...');
            setGenerationProgress(35);
          }
        } catch (bgErr) {
          console.error('Pipeline background removal failed:', bgErr);
        } finally {
          if (!hasOther && animationData) {
            processingRef.current = false;
            setIsProcessing(false);
            setStatusStep('');
            setGenerationProgress(0);
          }
        }
      } else if (!hasOther && animationData) {
        // No image asset found, treat as canvas stage transparency
        setBgStyle('transparent');
        addChatMessage('assistant', 'Made the studio canvas background transparent.', {
          type: 'refinement',
        });
        processingRef.current = false;
        setIsProcessing(false);
        setStatusStep('');
        setGenerationProgress(0);
        return;
      }
    }

    const needsGeneratedVisual = detectGeneratedVisualRequest(targetPrompt, settings.enableImageGen);

    // Smart logo detection from prompt - ONLY if user explicitly asked for a logo or brand
    const hasExplicitLogoIntent = hasBrandOrLogoIntent(targetPrompt);
    const detectedFromPrompt =
      !isRefinement && !selectedLibraryAsset && !targetAsset && !activeAssetUrl && hasExplicitLogoIntent
        ? findLogoFromText(targetPrompt)
        : null;

    let effectiveLibrarySvg = activeInlineSvg;
    let effectiveLibraryName: string | null = selectedLibraryAsset?.name || null;

    if (detectedFromPrompt && !selectedLibraryAsset) {
      effectiveLibrarySvg = renderIconToSvgString(detectedFromPrompt.icon, detectedFromPrompt.color || '#ffffff', 240);
      effectiveLibraryName = detectedFromPrompt.name;
      const logoUri = getBrandSvgDataUri(detectedFromPrompt.icon, detectedFromPrompt.color || '#ffffff', 240);
      activeAsset = logoUri;
      setActiveAssetUrl(logoUri);
      setActiveAssetType('library-svg');
    } else if (selectedLibraryAsset && !activeAsset) {
      effectiveLibrarySvg = selectedLibraryAsset.svgString || (selectedLibraryAsset.icon ? renderIconToSvgString(selectedLibraryAsset.icon, selectedLibraryAsset.color || '#ffffff', 240) : activeInlineSvg);
      effectiveLibraryName = selectedLibraryAsset.name;
      const logoUri = selectedLibraryAsset.dataUri || (selectedLibraryAsset.icon ? getBrandSvgDataUri(selectedLibraryAsset.icon, selectedLibraryAsset.color || '#ffffff', 240) : (effectiveLibrarySvg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(effectiveLibrarySvg)}` : ''));
      activeAsset = logoUri;
      setActiveAssetUrl(logoUri);
      setActiveAssetType('library-svg');
    }

    if (!targetPrompt.trim() && !targetAsset && !activeAsset && !effectiveLibrarySvg) {
      setErrorMsg('Please enter an animation description, choose a logo, or upload an image!');
      return false;
    }

    processingRef.current = true;
    setIsProcessing(true);
    cancelGenerationRef.current = false;
    setIsCurrentRefinement(isRefinement);
    setCurrentGenIntent(refinementIntent);
    setGenerationProgress(8);
    setGenerationElapsed(0);
    setErrorMsg(null);
    if (!options.fromChatMessage) {
      setGenerationSteps([
        { label: 'Prompt parsed & analyzed', done: true, active: false },
        { label: isRefinement ? (refinementIntent === 'append' ? 'Planning scene addition' : 'Planning visual refinement') : 'Planning animation choreography', done: false, active: true },
        { label: 'Compiling DOM structure & CSS keyframes', done: false, active: false },
        { label: 'Synthesizing voiceover audio', done: false, active: false },
        { label: 'Render stage & commit timeline', done: false, active: false },
      ]);
    }

    setStatusStep(
      isRefinement
        ? refinementIntent === 'append'
          ? 'Adding next scene to timeline...'
          : 'Refining animation...'
        : targetAsset || (activeAsset && activeAssetType !== 'library-svg')
        ? 'Animating your uploaded logo asset...'
        : effectiveLibraryName
        ? `Animating exact ${effectiveLibraryName} logo geometry...`
        : `Generating animation using ${settings.selectedProvider.toUpperCase()}...`
    );

    try {
      let plan: any;
      const imageMap = new Map<string, string>();
      let imageCounter = 0;

      const existingSegments = baseAnimation
        ? flattenTimelineAnimation(baseAnimation, historyEntriesRef.current, historyIndexRef.current)
        : [];
      const existingCssList = baseAnimation
        ? extractTimelineSceneCssList(baseAnimation, existingSegments.length, historyEntriesRef.current)
        : [];

      let isTargetingSpecificScene = false;
      let targetedSceneInnerHtml = '';
      let targetedSceneCss = '';
      let targetedSceneDuration = 4;

      if (isRefinement && refinementIntent === 'edit' && existingSegments.length > 1) {
        if (targetSceneIndex < 0 || targetSceneIndex >= existingSegments.length) {
          // Determine which scene the user is refining
          const promptMentionsMapOrHighlight =
            isMapAnimationRequest(targetPrompt) ||
            /\b(map|highlight|highlights|border|boundary|route|path|trail|flag)\b/i.test(targetPrompt);
          if (promptMentionsMapOrHighlight) {
            const mapSceneIdx = existingSegments.findIndex(
              (s) => s.html.includes('animera-map-stage') || s.html.includes('maplibre-viewport') || s.html.includes('data-map-config')
            );
            if (mapSceneIdx >= 0) targetSceneIndex = mapSceneIdx;
          }

          if (targetSceneIndex < 0) {
            // Match prompt keywords against each scene's HTML/CSS
            const stopWords = new Set([
              'make', 'change', 'edit', 'modify', 'update', 'refine', 'fix', 'the', 'and', 'with',
              'into', 'from', 'that', 'this', 'scene', 'animation', 'color', 'background', 'faster',
              'slower', 'bigger', 'smaller', 'more', 'less', 'please', 'can', 'you', 'add', 'remove',
            ]);
            const words = targetPrompt
              .toLowerCase()
              .replace(/[^a-z0-9\s]/g, ' ')
              .split(/\s+/)
              .filter((w) => w.length >= 3 && !stopWords.has(w));

            if (words.length > 0) {
              let bestScore = 0;
              let bestIdx = -1;
              existingSegments.forEach((seg, idx) => {
                const hay = `${seg.html || ''} ${existingCssList[idx] || ''}`.toLowerCase();
                let score = 0;
                for (const w of words) {
                  if (hay.includes(w)) score++;
                }
                if (score > bestScore) {
                  bestScore = score;
                  bestIdx = idx;
                }
              });
              if (bestIdx >= 0 && bestScore > 0) {
                targetSceneIndex = bestIdx;
              }
            }
          }

          if (targetSceneIndex < 0 && !isPlaying && currentTime > 0.05 && currentTime < (playerDuration || 0) - 0.1) {
            let acc = 0;
            for (let i = 0; i < existingSegments.length; i++) {
              const d = Math.max(0.1, Number(existingSegments[i].duration) || 4);
              if (currentTime < acc + d || i === existingSegments.length - 1) {
                targetSceneIndex = i;
                break;
              }
              acc += d;
            }
          }

          if (targetSceneIndex < 0 || targetSceneIndex >= existingSegments.length) {
            targetSceneIndex = existingSegments.length - 1;
          }
        }

        if (existingSegments[targetSceneIndex]) {
          isTargetingSpecificScene = true;
          const unscopedTarget = unscopeSceneCssAndHtml(
            existingCssList[targetSceneIndex] || '',
            existingSegments[targetSceneIndex].html || ''
          );
          targetedSceneCss = unscopedTarget.cleanCss;
          targetedSceneDuration = Math.max(0.1, Number(existingSegments[targetSceneIndex].duration) || 4);
          targetedSceneInnerHtml = unscopedTarget.cleanHtml.replace(
            /src=["'](data:[^"']+)["']/gi,
            (_match: string, p1: string) => {
              const token = `ASSET_IMAGE_URL_${imageCounter++}`;
              imageMap.set(token, p1);
              return `src="${token}"`;
            }
          );
        }
      }

      try {
        const mappedHtml = !isTargetingSpecificScene
          ? (baseAnimation?.html || animationData?.html)?.replace(
              /src=["'](data:[^"']+)["']/gi,
              (_match: string, p1: string) => {
                const token = `ASSET_IMAGE_URL_${imageCounter++}`;
                imageMap.set(token, p1);
                return `src="${token}"`;
              }
            )
          : targetedSceneInnerHtml;

        const ctx =
          isRefinement && baseAnimation
            ? {
                ...baseAnimation,
                duration: isTargetingSpecificScene
                  ? targetedSceneDuration
                  : Math.max(0.1, Number(baseAnimation.duration) || 4),
                html: isTargetingSpecificScene ? targetedSceneInnerHtml : mappedHtml,
                css: isTargetingSpecificScene ? targetedSceneCss : baseAnimation.css,
                hasAsset: !!activeAsset || activeAssetType === 'library-svg',
                assetUrl: activeAsset,
                aspectRatio,
              }
            : null;

        plan = await analyzeAndPlanAnimation(
          targetPrompt,
          hasImage,
          ctx,
          effectiveLibraryName,
          aspectRatio,
          { style: bgStyle, color: bgColor },
          refinementIntent || 'edit',
          settings,
          currentMemory,
          isLogoMode,
          targetAsset || (activeAsset && activeAssetType !== 'library-svg' ? activeAsset : null),
          isMapMode,
          currentAnimationStyle,
          currentCustomStyleDescription,
          qualityLevel
        );

        // Restore any tokenized data: image URLs back into plan.html
        if (plan?.html && imageMap.size > 0) {
          imageMap.forEach((dataUri, token) => {
            plan.html = plan.html.split(token).join(dataUri);
          });
        }
      } catch (err: any) {
        console.error('AI planning failed:', err);
        throw err;
      }

      // Check if image generation is needed and permitted by user profile toggle
      if (settings.enableImageGen && (needsGeneratedVisual || plan.requiresImageGeneration) && !targetAsset) {
        plan.requiresImageGeneration = true;
        plan.imageGenPrompt = plan.imageGenPrompt || targetPrompt;
      } else {
        // Do not trigger random AI visual generation
        plan.requiresImageGeneration = false;
        plan.imageGenPrompt = '';
      }

      plan.aspectRatio = aspectRatio;

      // Handle Image Generation ONLY if enabled and requested
      if (plan.requiresImageGeneration && plan.imageGenPrompt && settings.enableImageGen) {
        setStatusStep(`Generating visual asset: "${plan.imageGenPrompt.slice(0, 40)}..."`);
        try {
          const rawImg = await generateVisualAsset(plan.imageGenPrompt, settings);
          if (rawImg) {
            const finalImg = rawImg;
            if ((plan.html || '').includes('NEW_GENERATED_ASSET_URL')) {
              plan.html = (plan.html || '').replace(/NEW_GENERATED_ASSET_URL/g, finalImg);
            } else if ((plan.html || '').includes('ASSET_IMAGE_URL')) {
              plan.html = (plan.html || '').replace(/ASSET_IMAGE_URL/g, finalImg);
            }
            activeAsset = finalImg;
            setGeneratedAssetUrl(finalImg);
            setActiveAssetUrl(finalImg);
            setActiveAssetType('generated-image');
          }
        } catch (e) {
          console.warn('Image generation error:', e);
        }
      }

      // 1. Replace LIBRARY_ASSET_SVG first so effectiveLibrarySvg is in the markup before any asset checks
      if (effectiveLibrarySvg) {
        plan.html = (plan.html || '').replace(/LIBRARY_ASSET_SVG/g, effectiveLibrarySvg);
        plan.html = (plan.html || '').replace(
          /<img\b[^>]*src=["']LIBRARY_ASSET_SVG["'][^>]*>/gi,
          `<div class="anim-target animera-asset brand-logo">${effectiveLibrarySvg}</div>`
        );
        plan.html = (plan.html || '').replace(
          /<img\b[^>]*class=["'][^"']*\blibrary-asset\b[^"']*["'][^>]*>/gi,
          `<div class="anim-target animera-asset brand-logo">${effectiveLibrarySvg}</div>`
        );
      }

      // 2. Ensure assets in HTML without duplicating or adding unrequested static images
      const userHadUploadedFile = Boolean(targetAsset || (activeAsset && activeAssetType !== 'library-svg' && activeAssetType !== 'generated-image'));
      if (activeAsset) {
        setActiveAssetUrl(activeAsset);
        plan.html = ensureAssetInHtml(plan.html || '', activeAsset, isLogoMode, targetPrompt, userHadUploadedFile);
      } else {
        plan.html = ensureAssetInHtml(plan.html || '', null, isLogoMode, targetPrompt, false);
      }

      // 3. Deduplication pass: if the HTML contains multiple identical brand-logo containers or redundant unstyled <img> tags, prune duplicates
      if (effectiveLibrarySvg && plan.html) {
        const logoMatches = plan.html.match(/<div\b[^>]*class=["'][^"']*brand-logo[^"']*["'][^>]*>[\s\S]*?<\/div>/gi);
        if (logoMatches && logoMatches.length > 1) {
          const wantsMultiple = /\b(two|both|pair|multiple|duplicate|many|2)\s+logos?\b/i.test(targetPrompt);
          if (!wantsMultiple) {
            let keepCount = 0;
            plan.html = plan.html.replace(/<div\b[^>]*class=["'][^"']*brand-logo[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, (match) => {
              keepCount++;
              return keepCount === 1 ? match : '';
            });
          }
        }
      }

      if (refinementIntent === 'append' && baseAnimation) {
        plan = appendAnimationScene(baseAnimation, plan, historyEntriesRef.current, historyIndexRef.current);
      } else if (isRefinement && refinementIntent === 'edit' && baseAnimation) {
        if (isTargetingSpecificScene && existingSegments.length > 1) {
          const isTargetSceneMap =
            (plan.html || '').includes('maplibre-viewport') ||
            (plan.html || '').includes('animera-map-stage') ||
            (targetedSceneInnerHtml || '').includes('maplibre-viewport') ||
            (targetedSceneInnerHtml || '').includes('animera-map-stage') ||
            isMapMode;

          let refinedSceneHtml = unwrapTimelineScene(plan.html || existingSegments[targetSceneIndex].html);
          let refinedSceneCss = unscopeSceneCssAndHtml(plan.css || targetedSceneCss, '').cleanCss;

          if (!isTargetSceneMap) {
            const refined = refineCssWithoutChangingScene(
              existingSegments[targetSceneIndex].html,
              targetedSceneCss,
              refinedSceneHtml,
              refinedSceneCss
            );
            refinedSceneHtml = ensureAssetInHtml(refined.html, activeAsset, isLogoMode, targetPrompt, userHadUploadedFile);
            refinedSceneCss = refined.css;
          }

          const updatedSegments = existingSegments.map((seg, idx) =>
            idx === targetSceneIndex
              ? {
                  html: refinedSceneHtml,
                  duration:
                    isTargetSceneMap && plan.duration
                      ? Math.max(0.1, Number(plan.duration) || seg.duration)
                      : seg.duration,
                }
              : seg
          );
          const updatedCssList = existingCssList.map((cssItem, idx) =>
            idx === targetSceneIndex ? refinedSceneCss : cssItem
          );

          const composed = buildScopedTimelineComposition(updatedSegments, updatedCssList);
          const nextSegmentDurations = updatedSegments.map((s) => Math.max(0.1, Number(s.duration) || 4));
          const nextTotalDuration = nextSegmentDurations.reduce((sum, d) => sum + d, 0);

          plan.html = composed.html;
          plan.css = `${composed.css}\n/* Stage Bounds */\n${hardStageCss}`;
          plan.timelineSceneCss = composed.timelineSceneCss;
          plan.timelineSegments = nextSegmentDurations;
          plan.timelineMode = baseAnimation.timelineMode || 'append';
          plan.timelineStart = baseAnimation.timelineStart;
          plan.timelineDuration = baseAnimation.timelineDuration;
          plan.previousDuration = baseAnimation.previousDuration;
          plan.duration = nextTotalDuration;
        } else {
          const isMapAnimation =
            (plan.html || '').includes('maplibre-viewport') ||
            (baseAnimation.html || '').includes('maplibre-viewport') ||
            (plan.html || '').includes('animera-map-stage') ||
            (baseAnimation.html || '').includes('animera-map-stage') ||
            isMapMode;

          if (isMapAnimation) {
            // Map animations maintain persistent structured scene state: plan.html is the updated deterministic map
            plan.html = plan.html || baseAnimation.html;
            const cleanMapCss = unscopeSceneCssAndHtml(plan.css || baseAnimation.css, '').cleanCss;
            plan.css = `${cleanMapCss}\n/* Stage Bounds */\n${hardStageCss}`;
            plan.timelineSceneCss = [cleanMapCss];
          } else {
            const baseCleanCss = unscopeSceneCssAndHtml(baseAnimation.css || '', '').cleanCss;
            const planCleanCss = unscopeSceneCssAndHtml(plan.css || '', '').cleanCss;
            const refined = refineCssWithoutChangingScene(
              baseAnimation.html,
              baseCleanCss,
              plan.html || baseAnimation.html,
              planCleanCss || baseCleanCss
            );
            plan.html = ensureAssetInHtml(refined.html, activeAsset, isLogoMode, targetPrompt, userHadUploadedFile);
            plan.css = `${refined.css}\n/* Stage Bounds */\n${hardStageCss}`;
            plan.timelineSceneCss = [refined.css];
          }

          if (Array.isArray(baseAnimation.timelineSegments)) {
            plan.timelineSegments = baseAnimation.timelineSegments;
            plan.timelineMode = baseAnimation.timelineMode;
            plan.timelineStart = baseAnimation.timelineStart;
            plan.timelineDuration = baseAnimation.timelineDuration;
            plan.previousDuration = baseAnimation.previousDuration;
            if (!isMapAnimation) {
              const wantsSpeedOrDurationChange = /\b(faster|slower|speed|duration|seconds?|\d+\s*s\b)\b/i.test(targetPrompt);
              if (wantsSpeedOrDurationChange && plan.duration && plan.duration !== baseAnimation.duration) {
                // Respect the updated duration from AI!
              } else {
                plan.duration = baseAnimation.duration;
              }
            }
          }
        }
      } else {
        const cleanInitialCss = unscopeSceneCssAndHtml(plan.css || '', '').cleanCss;
        plan.css = `${cleanInitialCss}\n/* Stage Bounds */\n${hardStageCss}`;
        plan.timelineSceneCss = [cleanInitialCss];
      }

      const actionLabel = isRefinement
        ? refinementIntent === 'append'
          ? `Added scene ${Array.isArray(plan.timelineSegments) ? plan.timelineSegments.length : 2} to timeline`
          : isTargetingSpecificScene && targetSceneIndex >= 0
          ? `Refined scene ${targetSceneIndex + 1}`
          : 'Refined animation'
        : 'Created animation';

      const nextMemory = computeNextProjectMemory(
        targetPrompt,
        plan,
        baseAnimation?.projectMemory || currentMemory
      );
      setProjectMemory(nextMemory);

      if (options.masterAudioUrlOverride) {
        plan.masterAudioUrl = options.masterAudioUrlOverride;
      } else if (baseAnimation?.masterAudioUrl) {
        plan.masterAudioUrl = baseAnimation.masterAudioUrl;
      }

      // Voiceover Audio Policy:
      // 1. Audio toggle MUST be active (audioEnabled).
      // 2. Pure scenes without script (skipAudio) MUST NOT generate audio.
      // 3. If a script/narration line is provided, synthesize audio for this scene!
      const isAudioActive = audioEnabled && settings.audioEnabled !== false && !options.skipAudio && !plan.masterAudioUrl;
      const narrationMatch = targetPrompt.match(/Narration line:\s*["']([^"']+)["']/i);
      let narrationText = plan.narration || (narrationMatch ? narrationMatch[1] : null);

      if (isAudioActive && (!narrationText || !narrationText.trim())) {
        // Automatically derive narrative voiceover sentence from plan explanation or prompt
        const candidate = (plan.explanation || plan.animationTitle || targetPrompt || '')
          .replace(/^animate\s+/i, '')
          .replace(/^visualize\s+/i, '')
          .replace(/\[.*?\]/g, '')
          .trim();
        if (candidate) {
          const firstSentence = candidate.split(/[.!?]\s+/)[0];
          narrationText = firstSentence.length > 8 ? firstSentence : candidate.slice(0, 120);
        }
      }

      if (isAudioActive && narrationText && narrationText.trim()) {
        try {
          const audioRes = await synthesizeVoiceover({
            text: narrationText,
            provider: settings.audioProvider || 'gemini',
            geminiKey: settings.geminiKey,
            geminiVoice: settings.geminiVoice || 'Charon',
            elevenLabsKey: settings.elevenLabsKey,
            elevenLabsVoiceId: settings.elevenLabsVoiceId,
            enabled: audioEnabled,
          });
          plan.audioResult = audioRes;
          plan.narration = narrationText;
          if (!audioRes.audioUrl && (options.batchSceneIndex === undefined || options.batchSceneIndex === 0)) {
            addChatMessage(
              'assistant',
              'Voice preview is available, but this TTS provider returned no audio file for export. Add a Gemini or ElevenLabs key in Profile to include voiceover in MP4/WebM.',
              { type: 'warning' }
            );
          }
        } catch (e) {
          console.debug('Voiceover preload skipped:', e);
        }
      } else {
        if (options.skipAudio || !isAudioActive || !narrationText) {
          delete plan.audioResult;
          delete plan.narration;
        }
      }

      // Let the active scene finish. The batch workflow checks the pause flag
      // before starting the next scene and persists that exact continuation point.
      commitAnimationState(plan, actionLabel, targetPrompt, undefined, nextMemory);
      addChatMessage(
        'assistant',
        isRefinement
          ? refinementIntent === 'append'
            ? `Added scene ${Array.isArray(plan.timelineSegments) ? plan.timelineSegments.length : 2} to the timeline (total ${Number(plan.duration || 8).toFixed(1)}s).`
            : `${actionLabel}.`
          : activeAsset
          ? 'Animated your uploaded logo asset with keyframe motion and spatial depth.'
          : 'Created animation.',
        {
          type: 'animation',
          historyLabel: actionLabel,
          assets: collectVisibleAssets(targetAsset),
        }
      );

      if (options.batchSceneIndex === undefined) {
        setGenerationProgress(100);
        setGenerationSteps((prev) => prev.map((s) => ({ ...s, done: true, active: false })));
      }
      await new Promise((r) => setTimeout(r, 320));

      setIsPlaying(true);
      if (audioEnabled) {
        if (plan.masterAudioUrl) {
          stageVoicePlayer.playMaster(0);
        } else if (plan.audioResult) {
          stageVoicePlayer.play(plan.narration || '', plan.audioResult);
        }
      } else {
        stageVoicePlayer.stop();
      }
      setViewTab('preview');
      if (soundEnabled && plan.soundEffect && plan.soundEffect !== 'none') {
        playAnimationSound(plan.soundEffect);
      }
      return true;
    } catch (err: any) {
      if (err instanceof RateLimitError || err?.name === 'RateLimitError') {
        const curModel = err.currentModel || settings.selectedGeminiModel || 'gemini-3.8-flash';
        const suggModel = err.suggestedModel || (curModel === 'gemini-3.8-flash' ? 'gemini-2.5-flash' : 'gemini-3.8-flash');
        setRateLimitInfo({
          currentModel: curModel,
          suggestedModel: suggModel,
          lastPrompt: targetPrompt,
          options,
          serverMessage: err.serverMessage,
        });
        setShowRateLimitModal(true);
        setErrorMsg(`Rate limit reached for ${curModel}. Choose whether to switch models or wait for quota reset.`);
        return false;
      }
      console.error('Animation generation error:', err);
      const friendlyMsg = err?.message || 'An error occurred during animation generation.';
      setErrorMsg(`AI generation failed: ${friendlyMsg}. Your current canvas was preserved.`);
      addChatMessage(
        'assistant',
        `⚠️ Could not generate animation: ${friendlyMsg}. Your previous animation has been preserved intact without changes. Please try your prompt again.`,
        { type: 'refinement' }
      );
      return false;
    } finally {
      processingRef.current = false;
      if (options.batchSceneIndex === undefined) {
        setIsProcessing(false);
        setStatusStep('');
        setGenerationProgress(0);
      }
    }
  };

  const handleRateLimitSwitch = async (newModel: string) => {
    setShowRateLimitModal(false);
    const updatedSettings = {
      ...settings,
      selectedGeminiModel: newModel,
    };
    setSettings(updatedSettings);
    saveUserSettings(updatedSettings);
    addChatMessage(
      'assistant',
      `Switched AI Model to ${newModel} due to rate limit on ${rateLimitInfo?.currentModel || 'previous model'}. Retrying your animation request now...`,
      { type: 'refinement' }
    );
    if (rateLimitInfo?.lastPrompt) {
      const p = rateLimitInfo.lastPrompt;
      const opts = rateLimitInfo.options || {};
      setTimeout(() => {
        runAnimationEngine(p, opts);
      }, 100);
    }
  };

  const handleRateLimitWaitAndRetry = async () => {
    setIsRetryingRateLimit(true);
    const model = rateLimitInfo?.currentModel || settings.selectedGeminiModel || 'gemini-3.8-flash';
    addChatMessage(
      'assistant',
      `Waiting a few seconds for ${model} quota to reset before retrying...`,
      { type: 'refinement' }
    );

    // Wait 5 seconds before retrying — Google rate limits typically reset in 60s,
    // but the internal retry loop in aiService.ts now has exponential backoff (3s, 8s, 15s)
    // so this 5s delay plus the internal backoff gives ~30s total retry window.
    await new Promise((r) => setTimeout(r, 5000));

    if (rateLimitInfo?.lastPrompt) {
      const p = rateLimitInfo.lastPrompt;
      const opts = rateLimitInfo.options || {};
      try {
        addChatMessage(
          'assistant',
          `Contacting Google Gemini API now... checking if ${model} quota has reset.`,
          { type: 'refinement' }
        );
        await runAnimationEngine(p, opts);
        setShowRateLimitModal(false);
      } catch (err: any) {
        // If it's still RateLimitError, rateLimitInfo was updated with server message and modal remains displayed with explanation
      } finally {
        setIsRetryingRateLimit(false);
      }
    } else {
      setIsRetryingRateLimit(false);
      setShowRateLimitModal(false);
    }
  };

  const handleRateLimitDecline = () => {
    setShowRateLimitModal(false);
    const model = rateLimitInfo?.currentModel || settings.selectedGeminiModel || 'Gemini 3.8 Flash';
    setErrorMsg(`Rate limit reached for ${model}. Generation was stopped to maintain high animation quality.`);
    addChatMessage(
      'assistant',
      `Rate limit reached for ${model}. As requested, the app did not downgrade to lower models to keep motion and SVG quality intact. You can try again once your quota resets or switch models in Profile settings.`,
      { type: 'refinement' }
    );
  };

  const handleRateLimitDismiss = () => {
    setShowRateLimitModal(false);
    const model = rateLimitInfo?.currentModel || settings.selectedGeminiModel || 'Gemini 3.8 Flash';
    setErrorMsg(`Rate limit reached for ${model}. Generation stopped.`);
    addChatMessage(
      'assistant',
      `Generation was stopped because ${model} reached its rate limit. No low-quality fallback animation was generated.`,
      { type: 'refinement' }
    );
  };

  const parseMultiScenePrompt = (promptText: string, isRefinement = false): string[] | null => {
    if (!promptText) return null;
    const p = promptText.trim();

    // 1. Check for distinct 'Scene X' or 'Part X' markers in text (handles 'scene 2 ... scene 3 ...')
    const markerRegex = /\b(?:scene|part)\s*(\d+)[\s:—–-]*/gi;
    const markers: { index: number; length: number; sceneNum: number }[] = [];
    let match: RegExpExecArray | null;
    while ((match = markerRegex.exec(p)) !== null) {
      markers.push({
        index: match.index,
        length: match[0].length,
        sceneNum: parseInt(match[1], 10),
      });
    }

    const distinctSceneNumbers = new Set(markers.map((m) => m.sceneNum));
    // Only split into a multi-scene batch if at least 2 DIFFERENT scene numbers are mentioned!
    // (If the user says "improve scene 3 ... make scene 3 have...", that is a single refinement of Scene 3)
    if (markers.length > 1 && distinctSceneNumbers.size > 1) {
      const scenes: string[] = [];
      for (let i = 0; i < markers.length; i++) {
        const start = markers[i].index;
        const end = i + 1 < markers.length ? markers[i + 1].index : p.length;
        const sceneText = p.slice(start, end).replace(/[,;]+$/, '').trim();
        if (sceneText) scenes.push(sceneText);
      }
      return scenes;
    }

    // 2. Check for numbered lines like '1. ...\n2. ...'
    // ONLY for fresh creation! When refining an existing animation, a numbered list is a list of refinement steps for the current scene, NOT new scenes to append!
    if (!isRefinement) {
      const numberedLineRegex = /(?:^|\n)\s*\d+[\s.)\-–—]+[^\n]+/g;
      const numMatches = p.match(numberedLineRegex);
      if (numMatches && numMatches.length > 1) {
        return numMatches.map((m) => m.trim().replace(/^\d+[\s.)\-–—]+/, '').trim()).filter(Boolean);
      }
    }

    return null;
  };

  const runMultiSceneSequence = async (
    scenes: string[],
    isRefinement: boolean,
    uploadedAsset: string | null = null,
    memoryOverride: any = null,
    overrideStyle?: string,
    overrideStyleDesc?: string
  ) => {
    cancelGenerationRef.current = false;
    setIsProcessing(true);
    setGenerationProgress(0);
    setGenerationSteps([
      { label: `Batch script parsed into ${scenes.length} scene descriptions`, done: true, active: false },
      ...scenes.map((sc, sIdx) => ({
        label: `Scene ${sIdx + 1}: ${sc.slice(0, 38).trim()}...`,
        done: false,
        active: sIdx === 0,
      })),
    ]);
    const makePendingPlan = (nextSceneIndex: number) => ({
      title: 'Multi-scene video',
      summary: 'User-provided scene sequence',
      scenes: scenes.map((visualPrompt, index) => ({
        sceneNumber: index + 1,
        narration: '',
        visualPrompt,
        actionType: 'new_scene',
        duration: 4.5,
      })),
      nextSceneIndex,
      totalScenes: scenes.length,
      style: overrideStyle || animationStyle,
      styleDesc: overrideStyleDesc !== undefined ? overrideStyleDesc : customStyleDescription,
    });
    let allScenesSucceeded = true;

    for (let i = 0; i < scenes.length; i++) {
      if (cancelGenerationRef.current) {
        allScenesSucceeded = false;
        const pending = makePendingPlan(i);
        setPendingScriptPlan(pending);
        await saveCurrentProjectSnapshot({ pendingScriptPlan: pending });
        setStatusStep('Generation stopped. Preserved created scenes.');
        break;
      }
      const scenePrompt = scenes[i];
      const isFirstScene = i === 0;
      const baseData = animationDataRef.current || animationData;
      const existingList = baseData
        ? flattenTimelineAnimation(baseData, historyEntriesRef.current, historyIndexRef.current)
        : [];
      const currentCount = Math.max(
        existingList.length,
        Array.isArray(baseData?.timelineSegments) ? baseData.timelineSegments.length : (baseData?.html ? 1 : 0)
      );
      const explicitIdx = resolveExplicitSceneIndex(scenePrompt, currentCount);

      // If this prompt explicitly targets an existing scene (e.g. "Scene 2..." when 3 scenes exist)
      // and doesn't ask for a "next scene" / "add scene", edit that scene in-place instead of appending!
      const isEditingExistingScene =
        isRefinement &&
        Boolean(baseData) &&
        explicitIdx >= 0 &&
        explicitIdx < currentCount &&
        !/\b(next\s+scene|add\s+scene|append\s+scene|new\s+scene)\b/i.test(scenePrompt);

      const shouldAppend = !isEditingExistingScene && (!isFirstScene || (isRefinement && Boolean(baseData)));

      const sceneSucceeded = await runAnimationEngine(scenePrompt, {
        refinement: shouldAppend || isEditingExistingScene,
        refinementIntent: isEditingExistingScene ? 'edit' : (shouldAppend ? 'append' : undefined),
        forceAppend: shouldAppend,
        skipAudio: true, // User provided scenes without script: DO NOT generate audio!
        fromChatMessage: true,
        uploadedAsset: isFirstScene ? uploadedAsset : null,
        projectMemoryOverride: memoryOverride,
        batchSceneIndex: i,
        batchTotalScenes: scenes.length,
        animationStyle: overrideStyle || animationStyle,
        customStyleDescription: overrideStyleDesc !== undefined ? overrideStyleDesc : customStyleDescription,
      });

      if (!sceneSucceeded) {
        allScenesSucceeded = false;
        const pending = makePendingPlan(i);
        setPendingScriptPlan(pending);
        await saveCurrentProjectSnapshot({ pendingScriptPlan: pending });
        setStatusStep(`Stopped before scene ${i + 1}/${scenes.length}. Completed scenes remain in the timeline.`);
        break;
      }

      setGenerationSteps((prev) =>
        prev.map((step, idx) =>
          idx === i + 1 ? { ...step, done: true, active: false } : idx === i + 2 ? { ...step, active: true } : step
        )
      );
    }
    if (allScenesSucceeded) {
      setPendingScriptPlan(null);
      await saveCurrentProjectSnapshot({ pendingScriptPlan: null });
    }
    setIsProcessing(false);
    setGenerationProgress(0);
    if (allScenesSucceeded && !cancelGenerationRef.current) setStatusStep('');
  };

  const runScriptAgentWorkflow = async (
    scriptText: string,
    isRefinement: boolean,
    uploadedAsset: string | null = null,
    memoryOverride: any = null,
    overrideStyle?: string,
    overrideStyleDesc?: string,
    planOverride?: any,
    startFromSceneIndex: number = 0
  ) => {
    if (!scriptText || !scriptText.trim()) return;
    setIsProcessing(true);
    setStatusStep('Script Agent: Analyzing script & designing scene breakdown...');
    setGenerationProgress(8);
    setGenerationElapsed(0);

    let plan: ScriptAgentPlan;
    if (planOverride && Array.isArray(planOverride.scenes) && planOverride.scenes.length > 0) {
      plan = planOverride;
      if (planOverride.masterAudioUrl) stageVoicePlayer.setMasterAudio(planOverride.masterAudioUrl);
    } else {
      try {
        plan = await planScriptScenesWithAgent(
          scriptText,
          overrideStyle || animationStyle,
          overrideStyleDesc !== undefined ? overrideStyleDesc : customStyleDescription,
          aspectRatio,
          settings,
          memoryOverride || projectMemory
        );
      } catch (err: any) {
        console.warn('Script Agent plan error:', err);
        plan = {
          title: 'Script Animation Plan',
          summary: 'Parsed narrative script beats',
          totalEstimatedDuration: 18,
          scenes: [
            {
              sceneNumber: 1,
              narration: scriptText.slice(0, 160),
              visualPrompt: `Visualize and animate: ${scriptText}`,
              actionType: 'new_scene',
              duration: 4.5,
              reasoning: 'Initial scene established from script',
            },
          ],
        };
      }

      addChatMessage('assistant', `Planned ${plan.scenes.length} beats for “${plan.title || 'your video'}”. Rendering the scenes now.`, { type: 'prompt' });
    }

    cancelGenerationRef.current = false;
    setGenerationSteps([
      { label: 'Script parsed & analyzed', done: true, active: false },
      { label: 'Scene segmentation & beat breakdown', done: true, active: false },
      ...plan.scenes.map((s, i) => ({
        label: `Beat ${i + 1} (${s.actionType === 'continue' ? 'Flow' : 'Cut'}): ${s.narration ? `"${s.narration.slice(0, 36).trim()}..."` : 'Visual beat'}`,
        done: i < startFromSceneIndex,
        active: i === startFromSceneIndex,
      })),
    ]);

    const total = plan.scenes.length;
    let completedAll = true;
    for (let i = startFromSceneIndex; i < total; i++) {
      if (cancelGenerationRef.current) {
        completedAll = false;
        const pending = {
          title: plan.title,
          summary: plan.summary,
          scenes: plan.scenes,
          nextSceneIndex: i,
          totalScenes: total,
          style: overrideStyle || animationStyle,
          styleDesc: overrideStyleDesc !== undefined ? overrideStyleDesc : customStyleDescription,
          masterAudioUrl: plan.masterAudioUrl,
        };
        setPendingScriptPlan(pending);
        await saveCurrentProjectSnapshot({ pendingScriptPlan: pending });
        setStatusStep(`Generation paused at Scene ${i + 1}/${total}. Preserved all created scenes.`);
        addChatMessage('assistant', `⏸️ Generation paused at Scene ${i + 1} of ${total}. All completed scenes are safely saved! Click "Continue Generation" anytime to resume.`, { type: 'refinement' });
        break;
      }
      const scene = plan.scenes[i];
      const baseData = animationDataRef.current || animationData;
      const isFirst = i === 0 && !isRefinement && startFromSceneIndex === 0;
      const isContinue = scene.actionType === 'continue' && !isFirst && Boolean(baseData);

      setStatusStep(
        `Script Director: Rendering beat ${i + 1}/${total} [${
          isContinue ? 'Continuing current scene' : 'New scene'
        }]...`
      );
      setGenerationProgress(Math.round(((i + 1) / (total + 1)) * 85));

      let scenePrompt = '';
      if (isContinue) {
        scenePrompt = `CONTINUE CURRENT SCENE — DO NOT RESET STAGE (${scene.shotType || 'Dynamic Shot'}, Camera: ${scene.cameraMotion || 'Smooth Dolly'}):
Smoothly continue the narrative and evolve the animation in the current scene:
${scene.visualPrompt}
${scene.visualMetaphor ? `Visual Metaphor: ${scene.visualMetaphor}` : ''}
Narration line: "${scene.narration}"`;
      } else {
        scenePrompt = `NEW SCENE ${i + 1} (${scene.shotType || 'Cinematic Shot'}, Camera: ${scene.cameraMotion || 'Dynamic Track'}):
${scene.visualPrompt}
${scene.visualMetaphor ? `Visual Metaphor: ${scene.visualMetaphor}` : ''}
${scene.transitionHint ? `Transition: ${scene.transitionHint}` : ''}
Narration line: "${scene.narration}"`;
      }

      const shouldAppend = !isContinue && !isFirst;

      try {
        const sceneSucceeded = await runAnimationEngine(scenePrompt, {
          refinement: isContinue ? true : (shouldAppend ? true : false),
          refinementIntent: isContinue ? 'edit' : shouldAppend ? 'append' : undefined,
          forceAppend: shouldAppend,
          forceReplace: isFirst,
          skipAudio: plan.masterAudioUrl ? true : !audioEnabled,
          fromChatMessage: true,
          uploadedAsset: isFirst ? uploadedAsset : null,
          projectMemoryOverride: memoryOverride,
          masterAudioUrlOverride: plan.masterAudioUrl,
          batchSceneIndex: i,
          batchTotalScenes: total,
          animationStyle: overrideStyle || animationStyle,
          customStyleDescription: overrideStyleDesc !== undefined ? overrideStyleDesc : customStyleDescription,
        });
        if (!sceneSucceeded) {
          throw new Error(cancelGenerationRef.current ? 'Paused by user' : 'Scene generation did not complete');
        }
      } catch (sceneErr: any) {
        console.warn(`Error generating scene ${i + 1}:`, sceneErr);
        completedAll = false;
        const pending = {
          title: plan.title,
          summary: plan.summary,
          scenes: plan.scenes,
          nextSceneIndex: i,
          totalScenes: total,
          style: overrideStyle || animationStyle,
          styleDesc: overrideStyleDesc !== undefined ? overrideStyleDesc : customStyleDescription,
          masterAudioUrl: plan.masterAudioUrl,
        };
        setPendingScriptPlan(pending);
        await saveCurrentProjectSnapshot({ pendingScriptPlan: pending });
        setStatusStep(`Paused before beat ${i + 1}/${total}. Completed scenes are saved; continue when ready.`);
        if (sceneErr.message !== 'Paused by user') {
          addChatMessage('assistant', `⚠️ Beat ${i + 1} of ${total} stopped (${sceneErr.message || 'generation error'}). Completed scenes are saved; continue when ready.`, { type: 'warning' });
        }
        break;
      }

      // Synchronize multi-scene audio tracks
      const curData = animationDataRef.current || animationData;
      if (curData && curData.audioResult && audioEnabled) {
        const existingTracks = Array.isArray(curData.sceneAudioTracks) ? [...curData.sceneAudioTracks] : [];
        let accStart = 0;
        for (let k = 0; k < i; k++) {
          accStart += Number(curData.timelineSegments?.[k] || plan.scenes[k]?.duration || 4.5);
        }
        existingTracks[i] = {
          sceneIndex: i,
          startTime: accStart,
          duration: curData.audioResult.duration || scene.duration || 4.5,
          narration: scene.narration,
          audioResult: curData.audioResult,
        };
        curData.sceneAudioTracks = existingTracks;
        stageVoicePlayer.setSceneTracks(existingTracks);
      }

      setGenerationSteps((prev) =>
        prev.map((step, idx) =>
          idx === i + 2 ? { ...step, done: true, active: false } : idx === i + 3 ? { ...step, active: true } : step
        )
      );
    }

    if (completedAll) {
      setPendingScriptPlan(null);
      await saveCurrentProjectSnapshot({ pendingScriptPlan: null });
      setGenerationProgress(100);
      setGenerationSteps((prev) => prev.map((step) => ({ ...step, done: true, active: false })));
      setStatusStep('Script video timeline successfully generated!');
    }
    setIsProcessing(false);
  };

  const handleResumeScriptPlan = async () => {
    if (!pendingScriptPlan) return;
    const plan = pendingScriptPlan;
    await runScriptAgentWorkflow(
      plan.scenes.map((s: any) => s.narration || s.visualPrompt).join('\n'),
      true,
      null,
      null,
      plan.style || animationStyle,
      plan.styleDesc !== undefined ? plan.styleDesc : customStyleDescription,
      plan,
      plan.nextSceneIndex || 0
    );
  };

  const handleDismissPendingPlan = () => {
    setPendingScriptPlan(null);
    saveCurrentProjectSnapshot({ pendingScriptPlan: null });
  };

  const runUploadedAudioWorkflow = async (audioFile: File) => {
    setIsProcessing(true);
    setIsTranscribingAudio(true);
    setStatusStep('Transcribing audio with Speech-to-Text & segmenting scenes...');
    setGenerationProgress(8);
    setGenerationElapsed(0);

    try {
      const res = await transcribeAndSegmentAudio(audioFile, settings.geminiKey, animationStyle);
      setIsTranscribingAudio(false);

      addChatMessage(
        'user',
        `🎙️ Uploaded master audio track: "${audioFile.name}" (${res.duration.toFixed(1)}s)`,
        { type: 'prompt' }
      );

      addChatMessage('assistant', `Audio mapped to ${res.scenes.length} scenes. Rendering visuals in sync.`, { type: 'prompt' });

      const audioPlan = {
        title: audioFile.name,
        summary: res.transcript,
        scenes: res.scenes,
        totalEstimatedDuration: res.duration,
        masterAudioUrl: res.audioUrl,
        style: animationStyle,
        styleDesc: customStyleDescription,
      };

      // Set master audio on stage player
      stageVoicePlayer.setMasterAudio(res.audioUrl);
      setUploadedAudioFile(null);
      setUploadedAudioName(null);

      cancelGenerationRef.current = false;
      setGenerationSteps([
        { label: 'Audio transcribed & scenes segmented', done: true, active: false },
        ...res.scenes.map((s, i) => ({
          label: `Scene ${i + 1}: ${s.narration ? `"${s.narration.slice(0, 36).trim()}..."` : 'Visual beat'}`,
          done: false,
          active: i === 0,
        })),
      ]);

      const total = res.scenes.length;
      let completedAll = true;
      for (let i = 0; i < total; i++) {
        if (cancelGenerationRef.current) {
          completedAll = false;
          const pending = { ...audioPlan, nextSceneIndex: i, totalScenes: total };
          setPendingScriptPlan(pending);
          await saveCurrentProjectSnapshot({ pendingScriptPlan: pending });
          setStatusStep(`Paused before scene ${i + 1}/${total}. Completed scenes are saved.`);
          addChatMessage('assistant', `Generation paused at scene ${i + 1} of ${total}. You can continue later from Production.`, { type: 'refinement' });
          break;
        }
        const scene = res.scenes[i];
        const baseData = animationDataRef.current || animationData;
        const isFirst = i === 0 && !baseData;
        const isContinue = scene.actionType === 'continue' && !isFirst && Boolean(baseData);

        setStatusStep(`Audio Director: Rendering Scene ${i + 1}/${total} [${isContinue ? 'Flow' : 'New scene'}]...`);
        setGenerationProgress(Math.round(((i + 1) / (total + 1)) * 85));

        const scenePrompt = `${isContinue ? 'CONTINUE CURRENT SCENE' : `NEW SCENE ${i + 1}`}: ${scene.visualPrompt}\nNarration line: "${scene.narration}"`;
        const shouldAppend = !isContinue && (!isFirst || Boolean(baseData));

        const sceneSucceeded = await runAnimationEngine(scenePrompt, {
          refinement: shouldAppend || isContinue,
          refinementIntent: isContinue ? 'edit' : shouldAppend ? 'append' : undefined,
          forceAppend: shouldAppend,
          skipAudio: true, // Master audio is already attached; don't synthesize duplicate voice!
          masterAudioUrlOverride: res.audioUrl,
          fromChatMessage: true,
          batchSceneIndex: i,
          batchTotalScenes: total,
        });

        if (!sceneSucceeded) {
          completedAll = false;
          const pending = { ...audioPlan, nextSceneIndex: i, totalScenes: total };
          setPendingScriptPlan(pending);
          await saveCurrentProjectSnapshot({ pendingScriptPlan: pending });
          setStatusStep(`Paused before scene ${i + 1}/${total}. Completed scenes are saved; continue when ready.`);
          break;
        }

        if (animationDataRef.current) {
          animationDataRef.current.masterAudioUrl = res.audioUrl;
        }

        setGenerationSteps((prev) =>
          prev.map((step, idx) =>
            idx === i + 1 ? { ...step, done: true, active: false } : idx === i + 2 ? { ...step, active: true } : step
          )
        );
      }

      if (completedAll) {
        setPendingScriptPlan(null);
        await saveCurrentProjectSnapshot({ pendingScriptPlan: null });
        setGenerationProgress(100);
        setGenerationSteps((prev) => prev.map((step) => ({ ...step, done: true, active: false })));
        setStatusStep('Audio synchronized animation successfully generated!');
      }
      setIsProcessing(false);
    } catch (err: any) {
      console.error('Audio transcription workflow error:', err);
      setErrorMsg(`Audio transcription failed: ${err.message || 'Unknown error'}`);
      setIsProcessing(false);
      setIsTranscribingAudio(false);
    }
  };

  const executeInitialProjectContent = async (settings: NewProjectSettings) => {
    const content = (settings.initialContent || '').trim();
    if (!content) return;

    if (settings.initialMode === 'script' || /@script\b/i.test(content)) {
      const cleanScript = content.replace(/@script\b/i, '').trim();
      addChatMessage('user', `@script ${cleanScript}`, { type: 'prompt' });
      await runScriptAgentWorkflow(
        cleanScript,
        false,
        null,
        null,
        settings.animationStyle,
        settings.customStyleDescription
      );
    } else if (settings.initialMode === 'scenes' || /@scenes\b/i.test(content)) {
      const cleanScenes = content.replace(/@scenes\b/i, '').trim();
      addChatMessage('user', `@scenes ${cleanScenes}`, { type: 'prompt' });
      const parsedScenes = parseMultiScenePrompt(cleanScenes, false) || cleanScenes.split(/\n\s*\n/).filter(Boolean);
      if (parsedScenes && parsedScenes.length > 1) {
        await runMultiSceneSequence(parsedScenes, false, null, null, settings.animationStyle, settings.customStyleDescription);
      } else {
        await runAnimationEngine(cleanScenes, {
          refinement: false,
          forceReplace: true,
          fromChatMessage: true,
          animationStyle: settings.animationStyle,
          customStyleDescription: settings.customStyleDescription,
        });
      }
    } else {
      addChatMessage('user', content, { type: 'prompt' });
      const parsedScenes = parseMultiScenePrompt(content, false) || content.split(/\n\s*\n/).filter(Boolean);
      if (parsedScenes && parsedScenes.length > 1) {
        await runMultiSceneSequence(parsedScenes, false, null, null, settings.animationStyle, settings.customStyleDescription);
      } else {
        await runAnimationEngine(content, {
          refinement: false,
          forceReplace: true,
          fromChatMessage: true,
          animationStyle: settings.animationStyle,
          customStyleDescription: settings.customStyleDescription,
        });
      }
    }
  };

  const handleComposerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    if (uploadedAudioFile) {
      const audioToProcess = uploadedAudioFile;
      await runUploadedAudioWorkflow(audioToProcess);
      return;
    }
    if (animationData) {
      await handleRefineAnimation(e);
      return;
    }
    const currentUpload = uploadedImage;
    const currentName = uploadedImageName;
    const req = prompt.trim() || (currentUpload ? 'Animate this logo' : '');
    if (!req && !currentUpload && !activeInlineSvg) return;
    const userText = req || 'Animate this logo';
    setPrompt('');
    setShowMentionMenu(false);
    if (currentUpload) {
      setUploadedImage(null);
    }
    addChatMessage('user', userText, {
      type: 'prompt',
      attachedImage: currentUpload || undefined,
      attachedAssetName: currentUpload ? currentName : undefined,
      assets: collectVisibleAssets(currentUpload),
    });
    updateProjectMemoryFromPrompt(userText);

    const newMemory = {
      facts: Array.from(new Set([...(projectMemory.facts || []), userText])).slice(-30),
      summary: `${projectMemory.summary ? projectMemory.summary + ' ' : ''}Project intent: ${userText}`
    };

    const isScriptTag = /@script\b/i.test(userText);
    const isScenesTag = /@scenes\b/i.test(userText);

    if (isScriptTag) {
      const cleanScript = userText.replace(/@script\b/i, '').trim();
      await runScriptAgentWorkflow(cleanScript, false, currentUpload, newMemory);
      return;
    }

    if (isScenesTag) {
      const cleanScenes = userText.replace(/@scenes\b/i, '').trim();
      const scenes = parseMultiScenePrompt(cleanScenes) || cleanScenes.split(/\n\s*\n/).filter(Boolean);
      if (scenes && scenes.length > 1) {
        await runMultiSceneSequence(scenes, false, currentUpload, newMemory);
      } else {
        await runAnimationEngine(cleanScenes, {
          refinement: false,
          fromChatMessage: true,
          uploadedAsset: currentUpload,
          projectMemoryOverride: newMemory
        });
      }
      return;
    }
    
    const scenes = parseMultiScenePrompt(userText);
    if (scenes && scenes.length > 1) {
      await runMultiSceneSequence(scenes, false, currentUpload, newMemory);
    } else {
      await runAnimationEngine(userText, {
        refinement: false,
        fromChatMessage: true,
        uploadedAsset: currentUpload,
        projectMemoryOverride: newMemory
      });
    }
  };

  const handleRefineAnimation = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (processingRef.current || !animationData) return;
    if (uploadedAudioFile) {
      const audioToProcess = uploadedAudioFile;
      await runUploadedAudioWorkflow(audioToProcess);
      return;
    }
    const currentUpload = uploadedImage;
    const currentName = uploadedImageName;
    const req = refinementInput.trim() || (currentUpload ? 'Animate this logo' : '');
    if (!req && !currentUpload) return;
    const userText = req || 'Animate this logo';
    setRefinementInput('');
    setShowMentionMenu(false);
    if (currentUpload) {
      setUploadedImage(null);
    }
    addChatMessage('user', userText, {
      type: 'refinement',
      attachedImage: currentUpload || undefined,
      attachedAssetName: currentUpload ? currentName : undefined,
      assets: collectVisibleAssets(currentUpload),
    });
    updateProjectMemoryFromPrompt(userText);

    const newMemory = {
      facts: Array.from(new Set([...(projectMemory.facts || []), userText])).slice(-30),
      summary: `${projectMemory.summary ? projectMemory.summary + ' ' : ''}Project intent: ${userText}`
    };

    const isScriptTag = /@script\b/i.test(userText);
    const isScenesTag = /@scenes\b/i.test(userText);

    if (isScriptTag) {
      const cleanScript = userText.replace(/@script\b/i, '').trim();
      await runScriptAgentWorkflow(cleanScript, true, currentUpload, newMemory);
      return;
    }

    if (isScenesTag) {
      const cleanScenes = userText.replace(/@scenes\b/i, '').trim();
      const scenes = parseMultiScenePrompt(cleanScenes, true) || cleanScenes.split(/\n\s*\n/).filter(Boolean);
      if (scenes && scenes.length > 1) {
        await runMultiSceneSequence(scenes, true, currentUpload, newMemory);
      } else {
        await runAnimationEngine(cleanScenes, {
          refinement: true,
          fromChatMessage: true,
          uploadedAsset: currentUpload,
          projectMemoryOverride: newMemory
        });
      }
      return;
    }

    const scenes = parseMultiScenePrompt(userText, true);
    if (scenes && scenes.length > 1) {
      await runMultiSceneSequence(scenes, true, currentUpload, newMemory);
    } else {
      await runAnimationEngine(userText, {
        refinement: true,
        fromChatMessage: true,
        uploadedAsset: currentUpload,
        projectMemoryOverride: newMemory
      });
    }
  };

  const getIframeDoc = () => {
    const runtimeVendorBase = `${window.location.origin}/vendor`;
    if (!animationData) {
      return `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body {
                margin: 0; padding: 0; width: 100vw; height: 100vh;
                display: flex; flex-direction: column; align-items: center; justify-content: center;
                background: #09090b; color: #a1a1aa; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                overflow: hidden;
              }
              .grid {
                position: absolute; inset: 0;
                background-image: radial-gradient(circle, #27272a 1px, transparent 1px);
                background-size: 24px 24px;
                opacity: 0.6;
              }
              .badge {
                position: relative; z-index: 2;
                padding: 8px 18px; border-radius: 9999px;
                background: rgba(24, 24, 27, 0.85); border: 1px solid #3f3f46;
                font-size: 11px; font-weight: 700; color: #f4f4f5;
                display: flex; align-items: center; gap: 8px;
                animation: pulse 2s ease-in-out infinite;
                letter-spacing: 0.05em; text-transform: uppercase;
                font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
              }
              @keyframes pulse { 0%, 100% { opacity: 0.75; transform: scale(1); } 50% { opacity: 1; transform: scale(1.02); } }
            </style>
          </head>
          <body>
            <div class="grid"></div>
            <div class="badge">
              <span>🎬</span> Studio Canvas Ready
            </div>
          </body>
        </html>
      `;
    }
    const playStateCss = isPlaying ? 'running' : 'paused';
    const speedRate = playbackSpeed;

    let cleanHtml = animationData.html || '';

    // 1. Resolve or strip lingering ASSET_IMAGE_URL
    if (cleanHtml.includes('ASSET_IMAGE_URL')) {
      const fallbackAsset =
        activeAssetUrl ||
        (selectedLibraryAsset
          ? selectedLibraryAsset.dataUri ||
            selectedLibraryAsset.svgString ||
            (selectedLibraryAsset.icon ? renderIconToSvgString(selectedLibraryAsset.icon, selectedLibraryAsset.color || '#ffffff', 240) : null)
          : null);
      if (fallbackAsset) {
        const uri = fallbackAsset.startsWith('data:') ? fallbackAsset : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fallbackAsset)}`;
        cleanHtml = cleanHtml.replace(/ASSET_IMAGE_URL/g, uri);
      } else {
        const hasLogoIntent = hasBrandOrLogoIntent(prompt || '');
        const brandMatch = hasLogoIntent ? findLogoFromText(prompt || '') : null;
        if (brandMatch) {
          const uri = getBrandSvgDataUri(brandMatch.icon, brandMatch.color || '#ffffff', 240);
          cleanHtml = cleanHtml.replace(/ASSET_IMAGE_URL/g, uri);
        } else {
          // If no image uploaded and no logo requested, cleanly remove unrequested img tags
          cleanHtml = cleanHtml.replace(/<img\b[^>]*src=["']ASSET_IMAGE_URL["'][^>]*\/?>(?:<\/img>)?/gi, '');
          cleanHtml = cleanHtml.replace(/ASSET_IMAGE_URL/g, '');
        }
      }
    }

    // 2. Resolve any lingering LIBRARY_ASSET_SVG
    if (cleanHtml.includes('LIBRARY_ASSET_SVG')) {
      const hasLogoIntent = hasBrandOrLogoIntent(prompt || '');
      const brandMatch = (hasLogoIntent ? findLogoFromText(prompt || '') : null) || selectedLibraryAsset;
      if (brandMatch || activeInlineSvg) {
        const svg =
          activeInlineSvg ||
          (brandMatch?.svgString) ||
          (brandMatch?.icon ? renderIconToSvgString(brandMatch.icon, brandMatch.color || '#ffffff', 240) : '');
        cleanHtml = cleanHtml.replace(/<img\b[^>]*src=["']LIBRARY_ASSET_SVG["'][^>]*>/gi, `<div class="anim-target animera-asset brand-logo">${svg}</div>`);
        cleanHtml = cleanHtml.replace(/LIBRARY_ASSET_SVG/g, svg);
      } else {
        // Strip out unrequested logo container completely
        cleanHtml = cleanHtml.replace(/<div\b[^>]*class=["'][^"']*brand-logo[^"']*["'][^>]*>\s*LIBRARY_ASSET_SVG\s*<\/div>/gi, '');
        cleanHtml = cleanHtml.replace(/<img\b[^>]*src=["']LIBRARY_ASSET_SVG["'][^>]*\/?>(?:<\/img>)?/gi, '');
        cleanHtml = cleanHtml.replace(/LIBRARY_ASSET_SVG/g, '');
      }
    }

    // 3. Fix any raw <img src="<svg..." where raw SVG string got inserted into src
    cleanHtml = cleanHtml.replace(/<img\b([^>]*)\bsrc=["'](<svg[\s\S]*?<\/svg>)["']([^>]*)>/gi, (_m, _pre, svg) => {
      return `<div class="anim-target animera-asset">${svg}</div>`;
    });

    // 4. Remove any broken/empty <img src="" or <img src="#"> tags (do NOT inject random emblems)
    cleanHtml = cleanHtml.replace(/<img\b[^>]*src=["'](?:#|about:blank|undefined|null)?["'][^>]*\/?>(?:<\/img>)?/gi, '');

    // 5. Clean up any literal leaked attribute text fragments (e.g. class="anim-target animera-asset" alt="Generated Visual" /)
    cleanHtml = cleanHtml.replace(/class=["']anim-target\s+animera-asset["'][^>]*alt=["'][^"']*["'][^>]*\/?>?/gi, '');
    cleanHtml = cleanHtml.replace(/alt=["'][^"']*["']\s+class=["']anim-target\s+animera-asset["'][^>]*\/?>?/gi, '');
    cleanHtml = cleanHtml.replace(/class=["']anim-target\s+animera-asset["']\s*\/?>?/gi, '');

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <link rel="stylesheet" href="${runtimeVendorBase}/maplibre-gl.css" />
          <script src="${runtimeVendorBase}/maplibre-gl.js"></script>
          <style>
            * { box-sizing: border-box; }
            html, body {
              margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: transparent;
            }
            body { display: flex; align-items: center; justify-content: center; font-family: system-ui, sans-serif; }
            .animera-stage {
              position: relative; width: 100%; height: 100%;
              min-width: 0; min-height: 0; overflow: hidden; isolation: isolate; contain: layout paint;
              display: flex; align-items: center; justify-content: center;
            }
            /* Failsafe: Prevent unanchored absolute elements from jumping to top-left corner (0, 0) */
            .animera-stage > *:not(.animera-timeline-scene):not([style*="top"]):not([style*="left"]):not([style*="inset"]) {
              margin: auto;
            }
            .animera-stage svg, .animera-stage .anim-target, .animera-stage .brand-logo, .animera-stage .logo-container {
              display: block;
              margin: auto;
            }
            * { animation-play-state: ${playStateCss} !important; }
            :root { --speed-multiplier: ${speedRate}; }
            body { --animera-playback-speed: ${speedRate}; }
            .animera-timeline-scene {
              position: absolute; inset: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden;
            }
            /* Completely suppress giant caption overlays per user mandate */
            #viral-captions, .viral-captions, .hud-overlay, .caption-overlay, .scene-caption, .caption, .captions,
            [id*="caption" i], [class*="caption" i], [id*="subtitle" i], [class*="subtitle" i],
            [data-caption], [data-subtitle], ::cue, track {
              display: none !important;
              visibility: hidden !important;
              opacity: 0 !important;
              pointer-events: none !important;
            }
          </style>
          <style>
            ${animationData.css || ''}
          </style>
        </head>
        <body>
          <div class="animera-stage" data-aspect="${aspectRatio}" style="--animera-bg:${getBackgroundCssValue()};">
            ${cleanHtml}
          </div>
          <script>
            window.addEventListener('error', function(e) {
              if (e.target && e.target.tagName === 'IMG') {
                e.target.style.display = 'none';
              }
            }, true);
          </script>
          <script>
            (() => {
              const speed = ${speedRate};
              const getAnimations = () => {
                const anims = Array.from(document.getAnimations({subtree:true}));
                anims.forEach(a => {
                  try {
                    if (a.playbackRate !== speed) a.playbackRate = speed;
                  } catch {}
                });
                return anims;
              };
              let timelineSegments = ${JSON.stringify(Array.isArray(animationData.timelineSegments) ? animationData.timelineSegments : [])};
              const isFlatTimeline = timelineSegments.length > 0;
              const scenes = isFlatTimeline
                ? Array.from(document.querySelectorAll('.animera-stage > .animera-timeline-scene'))
                : [];
              let activeSceneIndex = -1;

              let plannedDuration = Math.max(0.1, Number(${JSON.stringify(animationData.duration)}) || 5);
              let totalDuration = isFlatTimeline
                ? timelineSegments.reduce((sum, d) => sum + (Number(d) || 0), 0)
                : plannedDuration;

              let playheadTime = 0;
              let isPlaying = ${isPlaying ? 'true' : 'false'};
              let isLooping = ${isLooping ? 'true' : 'false'};
              let lastTick = performance.now();

              const setSceneVisibility = (time) => {
                if (isFlatTimeline && scenes.length > 0) {
                  let accumulated = 0;
                  let targetIndex = scenes.length - 1;
                  for (let i = 0; i < timelineSegments.length; i += 1) {
                    const dur = Number(timelineSegments[i]) || 4;
                    if (time < accumulated + dur || i === timelineSegments.length - 1) {
                      targetIndex = i;
                      break;
                    }
                    accumulated += dur;
                  }

                  if (targetIndex !== activeSceneIndex) {
                    activeSceneIndex = targetIndex;
                    scenes.forEach((el, i) => {
                      const isVisible = i === targetIndex;
                      const hasMap = !!el.querySelector('.animera-map-stage');
                      el.style.display = isVisible || hasMap ? 'flex' : 'none';
                      el.style.visibility = isVisible ? 'visible' : 'hidden';
                      el.style.opacity = isVisible ? '1' : '0';
                      el.style.pointerEvents = isVisible ? 'auto' : 'none';
                      el.style.zIndex = isVisible ? '2' : '1';
                      if (!isVisible) {
                        const inactiveAnims = Array.from(el.getAnimations({ subtree: true }));
                        inactiveAnims.forEach(a => {
                          try {
                            a.pause();
                            a.currentTime = 0;
                          } catch {}
                        });
                      } else {
                        const activeAnims = Array.from(el.getAnimations({ subtree: true }));
                        activeAnims.forEach(a => {
                          try {
                            a.currentTime = 0;
                            if (isPlaying) a.play();
                          } catch {}
                        });
                      }
                    });

                    // Activate new scene and immediately trigger MapLibre GL resize
                    const activeSceneEl = scenes[targetIndex];
                    if (activeSceneEl) {
                      window.dispatchEvent(new CustomEvent('animera-scene-activated', {
                        detail: { sceneIndex: targetIndex, element: activeSceneEl }
                      }));
                      const mapStage = activeSceneEl.querySelector('.animera-map-stage');
                      if (mapStage) {
                        const mId = mapStage.getAttribute('data-map-id');
                        if (mId && window._animeraMapControllers && window._animeraMapControllers[mId]) {
                          setTimeout(() => {
                            if (window._animeraMapControllers[mId]?.resize) {
                              window._animeraMapControllers[mId].resize();
                            }
                          }, 15);
                        }
                      }

                      // Three.js 3D Stage resize
                      const threeStage = activeSceneEl.querySelector('#three-stage-root, [data-three-id]');
                      if (threeStage) {
                        const tId = threeStage.getAttribute('data-three-id');
                        if (tId && window._animeraThreeControllers && window._animeraThreeControllers[tId]) {
                          setTimeout(() => {
                            if (window._animeraThreeControllers[tId]?.resize) {
                              window._animeraThreeControllers[tId].resize();
                            }
                          }, 15);
                        }
                      }
                    }
                  }

                  let sceneStart = 0;
                  for (let i = 0; i < targetIndex; i += 1) {
                    sceneStart += Number(timelineSegments[i]) || 4;
                  }
                  const relativeMs = Math.max(0, (time - sceneStart) * 1000);
                  const activeSceneDur = Number(timelineSegments[targetIndex]) || 4;
                  const relativeSec = Math.max(0, Math.min(activeSceneDur, time - sceneStart));

                  if (scenes[targetIndex]) {
                    const sAnims = Array.from(scenes[targetIndex].getAnimations({subtree:true}));
                    sAnims.forEach(a => {
                      try {
                        const timing = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
                        const endTime = timing && typeof timing.endTime === 'number' ? timing.endTime : Infinity;
                        const expectedMs = Number.isFinite(endTime) ? Math.min(relativeMs, Math.max(0, endTime)) : relativeMs;
                        if (Math.abs((a.currentTime || 0) - expectedMs) > 100) {
                          a.currentTime = expectedMs;
                        }
                        if (isPlaying && a.playState === 'paused') {
                          a.play();
                        } else if (!isPlaying && a.playState === 'running') {
                          a.pause();
                        }
                      } catch {}
                    });
                  }

                  // Precise multi-scene map scrubbing
                  if (window._animeraMapControllers) {
                    let segAcc = 0;
                    for (let i = 0; i < timelineSegments.length; i += 1) {
                      const sDur = Number(timelineSegments[i]) || 4;
                      const sEl = scenes[i];
                      if (sEl) {
                        const mStage = sEl.querySelector('.animera-map-stage');
                        if (mStage) {
                          const mId = mStage.getAttribute('data-map-id');
                          if (mId && window._animeraMapControllers[mId]) {
                            const ctrl = window._animeraMapControllers[mId];
                            if (i === targetIndex) {
                              ctrl.seek(relativeSec, sDur, isPlaying);
                            } else if (i < targetIndex) {
                              ctrl.seek(sDur, sDur, false);
                            } else {
                              ctrl.seek(0, sDur, false);
                            }
                          }
                        }
                      }
                      segAcc += sDur;
                    }
                  }

                  // Precise multi-scene Three.js 3D scrubbing
                  if (window._animeraThreeControllers) {
                    window.__animeraExternalTimeControlled = true;
                    const ctrlKeys = Object.keys(window._animeraThreeControllers);
                    for (let i = 0; i < timelineSegments.length; i += 1) {
                      const sDur = Number(timelineSegments[i]) || 4;
                      const sEl = scenes[i];
                      if (sEl) {
                        const tStage = sEl.querySelector('#three-stage-root, [data-three-id], canvas, #threejs-container');
                        let ctrl = null;
                        if (tStage) {
                          const tId = tStage.getAttribute('data-three-id') || tStage.id;
                          if (tId && window._animeraThreeControllers[tId]) {
                            ctrl = window._animeraThreeControllers[tId];
                          }
                        }
                        if (!ctrl && ctrlKeys.length > 0) {
                          if (window._animeraThreeControllers[ctrlKeys[i]]) {
                            ctrl = window._animeraThreeControllers[ctrlKeys[i]];
                          } else if (ctrlKeys.length === 1 && i === targetIndex) {
                            ctrl = window._animeraThreeControllers[ctrlKeys[0]];
                          }
                        }
                        if (ctrl && typeof ctrl.seek === 'function') {
                          if (i === targetIndex) {
                            ctrl.seek(relativeSec, sDur, isPlaying);
                          } else if (i < targetIndex) {
                            ctrl.seek(sDur, sDur, false);
                          } else {
                            ctrl.seek(0, sDur, false);
                          }
                        }
                      }
                    }
                  }
                }
              };

              const maxAnimationTime = () => {
                if (isFlatTimeline) return totalDuration;
                if (window._animeraTimelineController && typeof window._animeraTimelineController.getDuration === 'function') {
                  const d = Number(window._animeraTimelineController.getDuration());
                  if (d > 0) return d;
                }
                if (typeof window._animeraDuration === 'number' && window._animeraDuration > 0) {
                  return window._animeraDuration;
                }
                const anims = getAnimations();
                let finiteDuration = 0;
                for (const a of anims) {
                  const t = a.effect?.getComputedTiming?.();
                  if (!t || t.iterations === Infinity) continue; // NEVER use infinite loop pulses/radars
                  const d = Number(t.duration);
                  const delay = Number(t.delay) || 0;
                  const iterations = Number(t.iterations || 1);
                  if (Number.isFinite(d) && d > 0) {
                    finiteDuration = Math.max(finiteDuration, (delay + d * iterations) / 1000);
                  }
                }
                return Math.max(totalDuration, finiteDuration);
              };

              const sync = () => {
                const duration = maxAnimationTime();
                if (!isFlatTimeline && window._animeraTimelineController && typeof window._animeraTimelineController.seek === 'function') {
                  window._animeraTimelineController.seek(playheadTime, duration, isPlaying);
                }
                if (!isFlatTimeline && window._animeraThreeControllers) {
                  window.__animeraExternalTimeControlled = true;
                  Object.values(window._animeraThreeControllers).forEach(ctrl => {
                    if (ctrl && ctrl.seek) ctrl.seek(playheadTime, duration, isPlaying);
                  });
                }
                if (isFlatTimeline) {
                  setSceneVisibility(playheadTime);
                }
                parent.postMessage({ type:'ANIMERA_TIME', currentTime: Math.min(playheadTime, duration), duration }, '*');
              };

              const loop = (now) => {
                const dt = (now - lastTick) / 1000;
                lastTick = now;

                if (isPlaying) {
                  const duration = maxAnimationTime();
                  playheadTime += dt * speed;
                  if (playheadTime >= duration) {
                    if (isLooping) {
                      playheadTime = 0;
                    } else {
                      // Behave like a video: pause at the end
                      playheadTime = duration;
                      isPlaying = false;
                      if (!isFlatTimeline && window._animeraTimelineController && typeof window._animeraTimelineController.pause === 'function') {
                        window._animeraTimelineController.pause();
                      }
                      getAnimations().forEach(a => { try { a.pause(); } catch {} });
                      parent.postMessage({ type: 'ANIMERA_ENDED', currentTime: duration, duration }, '*');
                    }
                  }
                  if (!isFlatTimeline && window._animeraTimelineController && typeof window._animeraTimelineController.seek === 'function') {
                    window._animeraTimelineController.seek(playheadTime, duration, isPlaying);
                  }
                  if (!isFlatTimeline && window._animeraThreeControllers) {
                    window.__animeraExternalTimeControlled = true;
                    Object.values(window._animeraThreeControllers).forEach(ctrl => {
                      if (ctrl && ctrl.seek) ctrl.seek(playheadTime, duration, isPlaying);
                    });
                  }
                  if (isFlatTimeline) {
                    setSceneVisibility(playheadTime);
                  }
                  parent.postMessage({ type:'ANIMERA_TIME', currentTime: Math.min(playheadTime, duration), duration }, '*');
                } else {
                  sync();
                }

                requestAnimationFrame(loop);
              };
              requestAnimationFrame(loop);

              window.addEventListener('message', (event) => {
                const type = event.data?.type;
                if (type === 'ANIMERA_PLAY') {
                  const dur = maxAnimationTime();
                  if (playheadTime >= dur - 0.05) {
                    playheadTime = 0;
                  }
                  isPlaying = true;
                  lastTick = performance.now();
                  if (window._animeraTimelineController && typeof window._animeraTimelineController.play === 'function') {
                    window._animeraTimelineController.play();
                  }
                  getAnimations().forEach(a => { try { a.play(); } catch {} });
                }
                if (type === 'ANIMERA_PAUSE') {
                  isPlaying = false;
                  if (window._animeraTimelineController && typeof window._animeraTimelineController.pause === 'function') {
                    window._animeraTimelineController.pause();
                  }
                  getAnimations().forEach(a => { try { a.pause(); } catch {} });
                }
                if (type === 'ANIMERA_SET_LOOP') {
                  isLooping = !!event.data?.loop;
                }
                if (type === 'ANIMERA_UPDATE_DURATIONS') {
                  if (Array.isArray(event.data?.timelineSegments)) {
                    timelineSegments = event.data.timelineSegments;
                    totalDuration = timelineSegments.reduce((sum, d) => sum + (Number(d) || 0), 0);
                  }
                  if (typeof event.data?.duration === 'number') {
                    plannedDuration = event.data.duration;
                  }
                  sync();
                }
                if (type === 'ANIMERA_SEEK') {
                  const dur = maxAnimationTime();
                  const targetSec = Math.max(0, Math.min(dur, Number(event.data?.time) || 0));
                  playheadTime = targetSec;
                  if (isFlatTimeline) {
                    setSceneVisibility(playheadTime);
                  } else {
                    const ms = targetSec * 1000;
                    getAnimations().forEach(a => { try { a.currentTime = ms; } catch {} });
                  }
                  if (window._animeraTimelineController && typeof window._animeraTimelineController.seek === 'function') {
                    window._animeraTimelineController.seek(playheadTime, dur, isPlaying);
                  }
                  sync();
                }
                if (type === 'ANIMERA_SYNC') sync();
              });

              // Expose direct synchronous seek for the high-speed video rendering engine
              window.__animeraSeek = (targetSec) => {
                const dur = maxAnimationTime();
                const clampedSec = Math.max(0, Math.min(dur, Number(targetSec) || 0));
                playheadTime = clampedSec;
                if (isFlatTimeline) {
                  setSceneVisibility(playheadTime);
                } else {
                  const ms = clampedSec * 1000;
                  getAnimations().forEach(a => { try { a.currentTime = ms; } catch {} });
                }
                if (window._animeraTimelineController && typeof window._animeraTimelineController.seek === 'function') {
                  window._animeraTimelineController.seek(playheadTime, dur, false);
                }
                sync();
              };

              setSceneVisibility(0);
              setTimeout(sync, 80);
            })();
          </script>
        </body>
      </html>
    `;
  };

  const getExportAudioTracks = (): Array<{ audioUrl: string; startTime: number; volume: number }> => {
    const tracks: Array<{ audioUrl: string; startTime: number; volume: number }> = [];
    if (audioEnabled && animationData?.masterAudioUrl) {
      tracks.push({ audioUrl: animationData.masterAudioUrl, startTime: voiceoverOffset, volume: 1 });
    } else if (audioEnabled && Array.isArray(animationData?.sceneAudioTracks) && animationData.sceneAudioTracks.length > 0) {
      animationData.sceneAudioTracks.forEach((track: any) => {
        const audioUrl = track?.audioResult?.audioUrl;
        if (audioUrl) tracks.push({ audioUrl, startTime: Number(track.startTime || 0) + voiceoverOffset, volume: 1 });
      });
    } else if (audioEnabled && animationData?.audioResult?.audioUrl) {
      tracks.push({ audioUrl: animationData.audioResult.audioUrl, startTime: voiceoverOffset, volume: 1 });
    }
    if (soundEnabled) {
      sfxClips.forEach((clip: any) => {
        if (clip?.audioUrl) tracks.push({ audioUrl: clip.audioUrl, startTime: Number(clip.startTime || 0), volume: Number(clip.volume ?? 1) });
      });
    }
    return tracks;
  };

  const copyToClipboard = (text: string, tabName: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedTab(tabName);
      setTimeout(() => setCopiedTab(null), 2000);
    });
  };

  const downloadFullHtml = () => {
    if (!animationData) return;
    const runtimeVendorBase = `${window.location.origin}/vendor`;

    let cleanHtml = animationData.html || '';
    if (cleanHtml.includes('ASSET_IMAGE_URL')) {
      const fallbackAsset =
        activeAssetUrl ||
        (selectedLibraryAsset
          ? selectedLibraryAsset.dataUri ||
            selectedLibraryAsset.svgString ||
            ''
          : '');
      cleanHtml = cleanHtml.replace(/ASSET_IMAGE_URL/g, fallbackAsset);
    }

    const timelineSegments = Array.isArray(animationData.timelineSegments)
      ? animationData.timelineSegments
      : [];
    const isFlatTimeline = timelineSegments.length > 0;
    const plannedDuration = Math.max(0.1, Number(animationData.duration) || 8);

    const timelineScript = `
  <script>
    (() => {
      const timelineSegments = ${JSON.stringify(timelineSegments)};
      const isFlatTimeline = ${isFlatTimeline ? 'true' : 'false'};
      const plannedDuration = ${plannedDuration};
      const scenes = isFlatTimeline
        ? Array.from(document.querySelectorAll('.animera-stage > .animera-timeline-scene'))
        : [];
      let activeSceneIndex = -1;

      const setSceneVisibility = (time) => {
        if (!isFlatTimeline || scenes.length === 0) return;
        let accumulated = 0;
        let targetIndex = scenes.length - 1;
        for (let i = 0; i < timelineSegments.length; i += 1) {
          const dur = Number(timelineSegments[i]) || 4;
          if (time < accumulated + dur || i === timelineSegments.length - 1) {
            targetIndex = i;
            break;
          }
          accumulated += dur;
        }

        if (targetIndex !== activeSceneIndex) {
          activeSceneIndex = targetIndex;
          scenes.forEach((el, i) => {
            const isVisible = i === targetIndex;
            const hasMap = !!el.querySelector('.animera-map-stage');
            el.style.display = isVisible || hasMap ? 'flex' : 'none';
            el.style.visibility = isVisible ? 'visible' : 'hidden';
            el.style.opacity = isVisible ? '1' : '0';
            el.style.pointerEvents = isVisible ? 'auto' : 'none';
            el.style.zIndex = isVisible ? '2' : '1';
            if (!isVisible) {
              const inactiveAnims = Array.from(el.getAnimations({ subtree: true }));
              inactiveAnims.forEach(a => {
                try {
                  a.pause();
                  a.currentTime = 0;
                } catch {}
              });
            } else {
              const activeAnims = Array.from(el.getAnimations({ subtree: true }));
              activeAnims.forEach(a => {
                try {
                  a.currentTime = 0;
                  a.play();
                } catch {}
              });
            }
          });

          const activeSceneEl = scenes[targetIndex];
          if (activeSceneEl) {
            window.dispatchEvent(new CustomEvent('animera-scene-activated', {
              detail: { sceneIndex: targetIndex, element: activeSceneEl }
            }));
            const mapStage = activeSceneEl.querySelector('.animera-map-stage');
            if (mapStage) {
              const mId = mapStage.getAttribute('data-map-id');
              if (mId && window._animeraMapControllers && window._animeraMapControllers[mId]) {
                setTimeout(() => {
                  if (window._animeraMapControllers[mId]?.resize) {
                    window._animeraMapControllers[mId].resize();
                  }
                }, 20);
              }
            }
          }
        }

        let sceneStart = 0;
        for (let i = 0; i < targetIndex; i += 1) {
          sceneStart += Number(timelineSegments[i]) || 4;
        }
        const relativeMs = Math.max(0, (time - sceneStart) * 1000);
        const activeSceneDur = Number(timelineSegments[targetIndex]) || 4;
        const relativeSec = Math.max(0, Math.min(activeSceneDur, time - sceneStart));

        if (scenes[targetIndex]) {
          const sAnims = Array.from(scenes[targetIndex].getAnimations({ subtree: true }));
          sAnims.forEach(a => {
            try {
              const timing = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
              const endTime = timing && typeof timing.endTime === 'number' ? timing.endTime : Infinity;
              const expectedMs = Number.isFinite(endTime) ? Math.min(relativeMs, Math.max(0, endTime)) : relativeMs;
              if (Math.abs((a.currentTime || 0) - expectedMs) > 100) {
                a.currentTime = expectedMs;
              }
              if (a.playState === 'paused') {
                a.play();
              }
            } catch {}
          });
        }

        if (window._animeraMapControllers) {
          for (let i = 0; i < timelineSegments.length; i += 1) {
            const sDur = Number(timelineSegments[i]) || 4;
            const sEl = scenes[i];
            if (sEl) {
              const mStage = sEl.querySelector('.animera-map-stage');
              if (mStage) {
                const mId = mStage.getAttribute('data-map-id');
                if (mId && window._animeraMapControllers[mId]) {
                  const ctrl = window._animeraMapControllers[mId];
                  if (i === targetIndex) {
                    ctrl.seek(relativeSec, sDur, true);
                  } else if (i < targetIndex) {
                    ctrl.seek(sDur, sDur, false);
                  } else {
                    ctrl.seek(0, sDur, false);
                  }
                }
              }
            }
          }
        }
      };

      const getDuration = () => {
        if (isFlatTimeline && scenes.length > 0) {
          return timelineSegments.reduce((sum, d) => sum + (Number(d) || 0), 0);
        }
        if (window._animeraTimelineController && typeof window._animeraTimelineController.getDuration === 'function') {
          const d = Number(window._animeraTimelineController.getDuration());
          if (d > 0) return d;
        }
        if (typeof window._animeraDuration === 'number' && window._animeraDuration > 0) {
          return window._animeraDuration;
        }
        return plannedDuration;
      };

      let startTime = performance.now();

      const loop = () => {
        const now = performance.now();
        const totalDuration = Math.max(0.5, getDuration());
        let elapsed = (now - startTime) / 1000;
        if (elapsed > totalDuration) {
          startTime = now;
          elapsed = 0;
          const animations = document.getAnimations({ subtree: true });
          animations.forEach(a => {
            try {
              a.cancel();
              a.play();
            } catch {}
          });
        }

        if (isFlatTimeline && scenes.length > 0) {
          setSceneVisibility(elapsed);
        } else {
          if (window._animeraTimelineController && typeof window._animeraTimelineController.seek === 'function') {
            window._animeraTimelineController.seek(elapsed, totalDuration, true);
          } else if (window._animeraMapControllers) {
            Object.values(window._animeraMapControllers).forEach((ctrl) => {
              if (ctrl && typeof ctrl.seek === 'function') {
                ctrl.seek(elapsed, totalDuration, true);
              }
            });
          }
        }

        requestAnimationFrame(loop);
      };

      if (isFlatTimeline && scenes.length > 0) {
        setSceneVisibility(0);
      } else if (window._animeraTimelineController && typeof window._animeraTimelineController.seek === 'function') {
        window._animeraTimelineController.seek(0, getDuration(), true);
      }
      requestAnimationFrame(loop);
    })();
  </script>`;

    const fullCode = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${animationData.animationTitle || 'Animera Animation'}</title>
  <link rel="stylesheet" href="${runtimeVendorBase}/maplibre-gl.css" />
  <script src="${runtimeVendorBase}/maplibre-gl.js"></script>
  <style>
    * { box-sizing: border-box; }
    html, body { margin:0; padding:0; width:100%; height:100%; overflow:hidden; background:#05070e; display:grid; place-items:center; font-family: system-ui, -apple-system, sans-serif; }
    .animera-stage { position:relative; width:min(100vw, calc(100vh * ${getAspectRatioNumber(aspectRatio)})); height:min(100vh, calc(100vw / ${getAspectRatioNumber(aspectRatio)})); aspect-ratio:${getAspectRatioCss(aspectRatio)}; overflow:hidden; display:flex; align-items:center; justify-content:center; background:var(--animera-bg,transparent); }
    .animera-timeline-scene { position:absolute; inset:0; width:100%; height:100%; display:flex; align-items:center; justify-content:center; overflow:hidden; }
    ${animationData.css || ''}
  </style>
</head>
<body>
  <div class="animera-stage" style="--animera-bg:${getBackgroundCssValue()};">
    ${cleanHtml}
  </div>${timelineScript}
</body>
</html>`;

    const blob = new Blob([fullCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animera-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatPlayerTime = (seconds: number) => {
    const total = Math.max(0, Number(seconds) || 0);
    const m = Math.floor(total / 60);
    const s = Math.floor(total % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="h-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans flex flex-col antialiased selection:bg-zinc-600 selection:text-white">
      {/* 
        HEADER:
        1) Removed "ai hera-engine" text completely
        2) Clean header with "+ New Video" button, Sound toggle, and Profile button
      */}
      <header className="h-14 shrink-0 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between z-40">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full overflow-hidden shadow-lg shadow-zinc-500/20 ring-2 ring-zinc-500/40 shrink-0">
            <img src="/logo.png" alt="Animera Studio" className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-white tracking-tight">Animera Studio</h1>
          </div>
        </div>

        {/* Header Right: Project Switcher next to New Video Button, Sound FX, Profile Button */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Project Switcher / Indicator placed next to New Video text */}
          <div className="relative" ref={projectDropdownRef}>
            <button
              type="button"
              id="header-project-button"
              onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                isProjectDropdownOpen
                  ? 'bg-zinc-900 border-zinc-600 text-white shadow-sm ring-1 ring-zinc-500/30'
                  : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 text-zinc-200 hover:text-white'
              }`}
              title="Active project - click to switch or rename"
            >
              <FolderOpen size={14} className="text-zinc-300 shrink-0" />
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[11px] text-zinc-400 font-medium hidden md:inline">Project:</span>
                <span className="font-semibold text-zinc-200 truncate max-w-[90px] xs:max-w-[130px] sm:max-w-[170px] lg:max-w-[220px]">
                  {currentProject?.title || 'Untitled Animation'}
                </span>
              </div>
              <ChevronDown
                size={13}
                className={`text-zinc-400 transition-transform duration-200 ${
                  isProjectDropdownOpen ? 'rotate-180 text-zinc-300' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {isProjectDropdownOpen && (
              <div
                id="header-project-dropdown"
                className="absolute right-0 sm:right-auto sm:left-0 mt-2 w-72 sm:w-80 rounded-2xl bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 shadow-2xl p-2.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150"
              >
                {/* Header & Quick Rename */}
                <div className="px-2 py-1.5 border-b border-zinc-800/80 mb-2">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1.5">
                    <span className="font-semibold uppercase tracking-wider text-[10px]">Active Project</span>
                    <button
                      type="button"
                      onClick={() => {
                        setRenameInputVal(currentProject?.title || '');
                        setIsRenamingCurrentProject(true);
                      }}
                      className="text-zinc-300 hover:text-white flex items-center gap-1 text-[11px] transition-colors cursor-pointer"
                    >
                      <Edit3 size={11} /> Rename
                    </button>
                  </div>

                  {isRenamingCurrentProject ? (
                    <div className="flex items-center gap-1.5 mt-1">
                      <input
                        type="text"
                        value={renameInputVal}
                        onChange={(e) => setRenameInputVal(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleHeaderRenameSubmit();
                          if (e.key === 'Escape') setIsRenamingCurrentProject(false);
                        }}
                        autoFocus
                        className="flex-1 bg-zinc-950 border border-zinc-600 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-zinc-400"
                        placeholder="Project title..."
                      />
                      <button
                        type="button"
                        onClick={handleHeaderRenameSubmit}
                        className="px-2 py-1 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsRenamingCurrentProject(false)}
                        className="px-1.5 py-1 rounded-lg text-zinc-400 hover:text-zinc-200 text-[11px] transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs font-semibold text-white truncate py-0.5">
                      {currentProject?.title || 'Untitled Animation'}
                    </div>
                  )}
                </div>

                {/* Projects List */}
                <div className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider px-2 py-1 flex items-center justify-between">
                  <span>Switch Project ({projectsList.length})</span>
                </div>
                <div className="max-h-48 overflow-y-auto space-y-1 my-1 pr-1 custom-scrollbar">
                  {projectsList.map((proj) => {
                    const isCurrent = proj.id === activeProjectId;
                    return (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => {
                          handleSwitchProject(proj.id);
                          setIsProjectDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs transition cursor-pointer ${
                          isCurrent
                            ? 'bg-zinc-800 text-white font-semibold border border-zinc-700'
                            : 'text-zinc-300 hover:bg-zinc-800/80 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FolderOpen size={13} className={isCurrent ? 'text-zinc-200' : 'text-zinc-400'} />
                          <span className="truncate">{proj.title}</span>
                        </div>
                        {isCurrent && <Check size={13} className="text-zinc-200 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Footer Quick Actions */}
                <div className="pt-2 border-t border-zinc-800/80 mt-1.5 flex items-center justify-between gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProjectDropdownOpen(false);
                      setIsNewProjectModalOpen(true);
                    }}
                    className="flex items-center gap-1 text-[11px] font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <Plus size={12} /> New Project
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProjectDropdownOpen(false);
                      setIsProfileOpen(true);
                    }}
                    className="text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
                  >
                    Manage all &rarr;
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Active Style Indicator (Locked to Project) */}
          {(() => {
            const activeStyleObj = getStyleById(animationStyle);
            const styleLabel = activeStyleObj ? `${activeStyleObj.iconEmoji} ${activeStyleObj.name}` : (animationStyle || '⚡ Motion Graphic');
            return (
              <div
                className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-typewriter"
                title={`Animation style: ${activeStyleObj?.name || animationStyle} (${activeStyleObj?.category || 'Standard'}) - Locked to project`}
              >
                <Lock size={11} className="text-zinc-400" />
                <span className="text-zinc-500 text-[10px]">Style:</span>
                <span className="font-semibold text-zinc-200">
                  {styleLabel}
                </span>
              </div>
            );
          })()}

          {/* Build Quality Indicator & Cycle Toggle */}
          <button
            type="button"
            onClick={() => {
              const levels: ('low' | 'standard' | 'verified' | 'ultra')[] = ['low', 'standard', 'verified', 'ultra'];
              const nextIdx = (levels.indexOf(qualityLevel) + 1) % levels.length;
              setQualityLevel(levels[nextIdx]);
            }}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-xs font-typewriter cursor-pointer transition"
            title="Click to cycle quality: Low → Standard → Verified → Ultra"
          >
            <span className="text-zinc-500 text-[10px]">Quality:</span>
            <span className="font-semibold text-zinc-200">
              {qualityLevel === 'low' && '⚡ Low'}
              {qualityLevel === 'standard' && '⚖️ Standard'}
              {qualityLevel === 'verified' && '✅ Verified'}
              {qualityLevel === 'ultra' && '🔥 Ultra'}
            </span>
          </button>

          {/* New Video Button */}
          <button
            type="button"
            id="header-new-video-button"
            onClick={() => setIsNewProjectModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 text-xs font-semibold shadow-sm transition-all cursor-pointer"
            title="Start a new video session"
          >
            <Plus size={14} className="text-zinc-300" />
            <span className="inline">New Video</span>
          </button>

          {/* Sound toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all cursor-pointer ${
              soundEnabled
                ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300'
            }`}
            title={soundEnabled ? 'Sound Effects Active' : 'Sound Effects Muted'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* Profile Icon Button */}
          <button
            type="button"
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-600 text-zinc-200 transition-all group cursor-pointer"
            title="Profile & AI API Key Settings"
          >
            <div className="w-6 h-6 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center font-bold text-xs">
              <User size={14} />
            </div>
            <div className="hidden sm:flex flex-col items-start leading-none pr-1">
              <span className="text-[11px] font-semibold text-zinc-200 group-hover:text-white">Profile</span>
              <span className="text-[9px] text-zinc-400 uppercase font-mono tracking-wider font-semibold">
                {settings.selectedProvider}
              </span>
            </div>
          </button>
        </div>
      </header>

      {/* Top Bar Progress */}
      {isProcessing && (
        <GenerationProgressBar
          progress={generationProgress}
          stage=""
          elapsedSeconds={generationElapsed}
          variant="top-bar"
        />
      )}

      {/* Main Workspace Layout */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        {/* Left: Chat Panel - narrower */}
        <div className="lg:col-span-3 min-w-0 h-full min-h-0 border-r border-zinc-800 bg-[#09090b] flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-800 bg-[#121216] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded-xl bg-zinc-800 border border-zinc-700/80 flex items-center justify-center">
                <MessageCircle size={15} className="text-zinc-300" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate font-typewriter">
                  {currentProject?.title || 'New Animation Project'}
                </div>
                <div className="text-[10px] text-zinc-500 font-mono-code">
                  {animationData ? 'Refining current animation' : 'Project prompt composer'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-black border border-zinc-800 rounded-xl p-1 font-typewriter text-[10px]">
              <button
                type="button"
                onClick={() => setChatTab('chat')}
                className={`px-2.5 py-1 rounded-lg font-medium transition ${
                  chatTab === 'chat' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Chat
              </button>
              <button
                type="button"
                onClick={() => setChatTab('history')}
                className={`px-2.5 py-1 rounded-lg font-medium transition ${
                  chatTab === 'history' ? 'bg-zinc-800 text-white font-bold' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                History
              </button>
            </div>
          </div>

          {chatTab === 'history' ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-[#09090b]">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500 px-1 mb-2 font-mono-code">Project versions</div>
              {historyEntries.length === 0 && (
                <div className="text-center py-12 text-xs text-zinc-500 font-typewriter">No saved versions yet.</div>
              )}
              {historyEntries.map((entry, i) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => restoreHistoryIndex(i)}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    i === historyIndex
                      ? 'bg-zinc-900 border-zinc-600'
                      : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 font-typewriter">
                    <span className="text-[11px] font-semibold text-zinc-200">Version {i + 1}</span>
                    <span className="text-[9px] text-zinc-500 font-mono-code">
                      {new Date(entry.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-[10px] text-zinc-200 mt-1 font-mono-code">{entry.label}</div>
                  <div className="text-[10px] text-zinc-500 mt-1 line-clamp-2">{entry.prompt || 'Manual restore'}</div>
                </button>
              ))}
            </div>
          ) : (
            <div
              className="flex-1 min-h-0 flex flex-col overflow-hidden relative bg-[#09090b]"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleFileDrop}
            >
              {isDraggingFile && (
                <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-sm border-2 border-dashed border-zinc-500 m-3 rounded-2xl flex flex-col items-center justify-center text-center p-6 pointer-events-none">
                  <Upload size={32} className="text-zinc-300 mb-2 animate-bounce" />
                  <div className="text-sm font-semibold text-white font-typewriter">Drop your logo or graphic here</div>
                  <div className="text-xs text-zinc-400 mt-1">We'll attach it and animate it directly</div>
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-5 py-4 space-y-3 bg-[#09090b]">
                {chatMessages.length === 0 ? (
                  <div className="h-full min-h-[300px] flex items-center justify-center">
                    <div className="max-w-sm text-center">
                      <div className="w-12 h-12 mx-auto rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-3">
                        <Wand2 size={20} className="text-zinc-300" />
                      </div>
                      <h3 className="text-xs font-semibold text-zinc-200 mb-1 font-typewriter">Start your animation</h3>
                      <p className="text-[11px] text-zinc-500 leading-relaxed font-mono-code">
                        Describe what you want to animate, choose an exact brand like ChatGPT or Claude, or upload and drop your own logo.
                      </p>
                    </div>
                  </div>
                ) : (
                  chatMessages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 ${
                          msg.role === 'user'
                            ? 'bg-zinc-800 text-white rounded-br-sm border border-zinc-700/60'
                            : 'bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-bl-sm'
                        }`}
                      >
                        <div className="text-[9px] uppercase tracking-wider opacity-60 mb-1 font-mono-code">
                          {msg.role === 'user' ? (msg.type === 'refinement' ? 'Refinement' : 'Composer') : 'Animera'}
                        </div>
                        {msg.attachedImage && (
                          <div className="mb-2 p-2 rounded-xl bg-black/50 border border-white/10 flex items-center gap-2.5">
                            <img
                              src={msg.attachedImage}
                              alt="Attached logo asset"
                              className="w-11 h-11 rounded-lg object-contain bg-zinc-950 border border-white/10 shrink-0 p-0.5"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold text-white truncate font-typewriter">
                                {msg.attachedAssetName || 'Uploaded Logo'}
                              </div>
                              <div className="text-[9px] text-zinc-400 flex items-center gap-1 mt-0.5 font-mono-code">
                                <Sparkles size={10} /> Target graphic for animation
                              </div>
                            </div>
                          </div>
                        )}
                        <div className="text-[11px] leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                      </div>
                    </div>
                  ))
                )}

                {/* Inline Generation / Refinement Progress in Chat Stream */}
                {isProcessing && (
                  <div className="flex justify-start animate-fade-in my-1">
                    <div className="w-full max-w-[92%]">
                      <GenerationProgressBar
                        progress={generationProgress}
                        stage={getGenerationStage(generationProgress, isCurrentRefinement, currentGenIntent, statusStep)}
                        statusStep={statusStep}
                        isRefinement={isCurrentRefinement}
                        refinementIntent={currentGenIntent}
                        elapsedSeconds={generationElapsed}
                        variant="inline"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Chat / Composer Input */}
              <div className="border-t border-zinc-800/80 bg-zinc-900/80 p-3.5 backdrop-blur">
                <div className="flex items-center gap-3 mb-2 px-1 flex-wrap">
                  {/* Active Style Badge (Locked to Project) */}
                  {(() => {
                    const activeStyleObj = getStyleById(animationStyle);
                    const styleLabel = activeStyleObj ? `${activeStyleObj.iconEmoji} ${activeStyleObj.name}` : (animationStyle || '⚡ Motion Graphic');
                    return (
                      <div
                        className="flex items-center gap-1.5 text-[10px] text-zinc-300 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1 font-typewriter"
                        title={`Animation style: ${activeStyleObj?.name || animationStyle} (${activeStyleObj?.category || 'Standard'}) - Locked to project`}
                      >
                        <Lock size={10} className="text-zinc-500" />
                        <span className="text-zinc-500">Style:</span>
                        <span className="font-semibold text-white">
                          {styleLabel}
                        </span>
                      </div>
                    );
                  })()}
                  {/* Quality Level Badge (Click to Cycle) */}
                  <button
                    type="button"
                    onClick={() => {
                      const levels: ('low' | 'standard' | 'verified' | 'ultra')[] = ['low', 'standard', 'verified', 'ultra'];
                      const nextIdx = (levels.indexOf(qualityLevel) + 1) % levels.length;
                      setQualityLevel(levels[nextIdx]);
                    }}
                    className="flex items-center gap-1 text-[10px] font-semibold rounded-lg px-2.5 py-1 border bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-200 cursor-pointer transition font-typewriter"
                    title="Click to cycle quality: Low → Standard → Verified → Ultra"
                  >
                    <span className="text-zinc-500">Quality:</span>
                    <span>{qualityLevel === 'low' ? '⚡ Low' : qualityLevel === 'verified' ? '✅ Verified' : qualityLevel === 'ultra' ? '🔥 Ultra' : '⚖️ Standard'}</span>
                  </button>
                  {/* Logo Animator toggle — only when not map mode */}
                  {animationStyle !== 'map' && !isMapAnimatorMode && (
                    <label className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400 cursor-pointer hover:text-zinc-200 transition">
                      <input
                        type="checkbox"
                        checked={isLogoAnimatorMode}
                        onChange={(e) => {
                          setIsLogoAnimatorMode(e.target.checked);
                          if (e.target.checked) setIsMapAnimatorMode(false);
                        }}
                        className="rounded border-zinc-700 bg-zinc-800 text-zinc-400 focus:ring-zinc-500/30 w-3.5 h-3.5"
                      />
                      Logo Animator (Draw from scratch)
                    </label>
                  )}
                </div>

                {/* Tag Selection Badges & Mode Indicators */}
                <div className="flex items-center gap-1.5 mb-2 px-1 flex-wrap">
                  <span className="text-[10px] text-zinc-500 font-medium">Mode:</span>
                  <button
                    type="button"
                    onClick={() => handleInsertTag('@scenes')}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium border transition cursor-pointer ${
                      (animationData ? refinementInput : prompt).includes('@scenes')
                        ? 'bg-zinc-800 border-zinc-500 text-zinc-100 shadow-sm'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                    title="Switch to Scene-by-Scene Description Mode (Visual only, no audio)"
                  >
                    @scenes
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertTag('@script')}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium border transition cursor-pointer ${
                      (animationData ? refinementInput : prompt).includes('@script')
                        ? 'bg-zinc-800 border-zinc-500 text-zinc-100 shadow-sm'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                    title="Switch to Full Script Agent Planning Mode (Generates scene voiceover audio)"
                  >
                    @script
                  </button>

                  {/* Audio Master Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      const next = !audioEnabled;
                      setAudioEnabled(next);
                      stageVoicePlayer.setEnabled(next);
                      const updated = { ...settings, audioEnabled: next };
                      setSettings(updated);
                      saveUserSettings(updated);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium border transition cursor-pointer flex items-center gap-1 ${
                      audioEnabled
                        ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300 shadow-sm'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-300'
                    }`}
                    title={audioEnabled ? "Voiceover Audio is ON (Click to toggle off)" : "Voiceover Audio is OFF (Click to toggle on)"}
                  >
                    {audioEnabled ? <Volume2 size={11} className="text-emerald-400" /> : <VolumeX size={11} className="text-zinc-500" />}
                    <span>{audioEnabled ? 'Audio ON' : 'Audio OFF'}</span>
                  </button>

                  {/* Upload Audio Button */}
                  <label
                    className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium border border-cyan-800/60 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-300 hover:text-cyan-200 transition cursor-pointer flex items-center gap-1"
                    title="Upload custom audio track (AI will transcribe and segment into storyboard scenes)"
                  >
                    <Mic size={11} className="text-cyan-400" />
                    <span>Upload Audio</span>
                    <input
                      type="file"
                      accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.webm"
                      className="hidden"
                      onChange={handleAudioFileUpload}
                    />
                  </label>

                  {(animationData ? refinementInput : prompt).includes('@script') && (
                    <span className="text-[10px] text-zinc-200 flex items-center gap-1 font-medium bg-zinc-800/80 border border-zinc-600 px-2 py-0.5 rounded-md animate-fade-in">
                      <Sparkles size={11} className="text-zinc-300" /> Script Agent Active
                    </span>
                  )}
                  {(animationData ? refinementInput : prompt).includes('@scenes') && (
                    <span className="text-[10px] text-zinc-200 flex items-center gap-1 font-medium bg-zinc-800/80 border border-zinc-600 px-2 py-0.5 rounded-md animate-fade-in">
                      <Layers size={11} className="text-zinc-300" /> Scene-by-Scene Mode
                    </span>
                  )}
                </div>

                {(isMapAnimatorMode || animationData?.html?.includes('animera-map-stage')) && (
                  <div className="mb-2 px-1 flex flex-col gap-1.5">
                    {/* Quick Theme & Perspective Controls when map is active */}
                    <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
                      <span className="text-[10px] text-cyan-400 font-semibold shrink-0">Style:</span>
                      {[
                        { label: '🛰️ Satellite', action: 'change map style to satellite' },
                        { label: '🌙 Dark', action: 'change theme to dark' },
                        { label: '☀️ Light', action: 'change theme to light' },
                        { label: '🗺️ Voyager', action: 'change theme to voyager' },
                        { label: '📐 2D Flat', action: 'make it 2D' },
                        { label: '🌐 3D Tilt', action: 'make it 3D' },
                      ].map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          disabled={isProcessing}
                          onClick={() => {
                            if (animationData) {
                              runAnimationEngine(chip.action);
                            } else {
                              setPrompt(chip.action);
                            }
                          }}
                          className="text-[10px] bg-slate-900/90 hover:bg-cyan-950/70 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-200 px-2 py-0.5 rounded-md border border-slate-800 whitespace-nowrap transition cursor-pointer disabled:opacity-50"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    {/* Interior Boundary & Vehicle Refinements */}
                    <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
                      <span className="text-[10px] text-emerald-400 font-semibold shrink-0">Interior & Vehicle:</span>
                      {[
                        { label: '🎌 Flag Inside', action: 'fill the country with flag' },
                        { label: '🔴 Red Inside', action: 'make the inside red' },
                        { label: '🌊 Wave Boundary', action: 'wave animation inside boundary' },
                        { label: '📡 Radar Scan', action: 'radar sweep animation inside boundary' },
                        { label: '🦅 Eagle Flight', action: 'make an eagle flying along the path with animated wings' },
                        { label: '🚢 Ship Vessel', action: 'make a detailed ship travelling along the path' },
                      ].map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          disabled={isProcessing}
                          onClick={() => {
                            if (animationData) {
                              runAnimationEngine(chip.action);
                            } else {
                              setPrompt(chip.action);
                            }
                          }}
                          className="text-[10px] bg-slate-900/90 hover:bg-emerald-950/70 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-200 px-2 py-0.5 rounded-md border border-slate-800 whitespace-nowrap transition cursor-pointer disabled:opacity-50"
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    {/* Presets */}
                    <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
                      <span className="text-[10px] text-slate-500 font-medium shrink-0">Presets:</span>
                      {[
                        { label: '🎬 Multi-Scene Eagle (Tokyo ➔ Mumbai ➔ Cairo)', prompt: 'Scene 1: 2D map with eagle flying from Tokyo to Mumbai. Scene 2: The eagle continues flying to Cairo' },
                        { label: '🎬 Multi-Scene Ship (Japan ➔ India ➔ Egypt)', prompt: 'Scene 1: Satellite map with ship travelling from Japan to India. Scene 2: Continue the voyage to Egypt' },
                        { label: '➕ Next Scene: Eagle to Cairo', prompt: 'Next scene: continue flying to Cairo, carry the eagle and style from the first scene' },
                        { label: '🗾 2D Japan Highlight', prompt: 'make a 2d map highlighting japan' },
                        { label: '🎌 Japan with National Flag', prompt: 'make a 2d map highlighting japan and fill the inside with japan flag' },
                        { label: '🚢 Thailand ➔ Japan (3D Satellite Ship)', prompt: 'a 3d satellite map animation of a ship going from thailand to japan' },
                        { label: '🦅 Japan ➔ India (Eagle Flight)', prompt: 'keep the map highlight of japan and make an eagle flying from japan to india' },
                        { label: '🇯🇵 + 🚢 Keep Japan & Ship to India', prompt: 'keep the map highlight of japan and make a ship travelling from japan to india' },
                        { label: '✈️ NY ➔ London (2D Flight)', prompt: 'flight route from new york to london with smooth 2d camera travel and glowing route' },
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            if (animationData) {
                              setRefinementInput(preset.prompt);
                            } else {
                              setPrompt(preset.prompt);
                            }
                          }}
                          className="text-[10px] bg-slate-800/90 hover:bg-cyan-950/60 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-200 px-2 py-1 rounded-lg border border-slate-700/60 whitespace-nowrap transition cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <form
                  onSubmit={handleComposerSubmit}
                  className="relative rounded-2xl border border-slate-700 bg-slate-950/90 shadow-xl focus-within:border-zinc-600/50 transition-colors"
                >
                  {/* Mention Autocomplete Popover */}
                  {showMentionMenu && (
                    <div className="absolute bottom-full left-2 mb-2 w-80 bg-slate-900 border border-zinc-600/50 rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 duration-150">
                      <div className="text-[10px] font-semibold text-slate-400 px-2 py-1 flex items-center justify-between border-b border-slate-800 mb-1">
                        <span>Tag Mode (@)</span>
                        <span className="text-[9px] text-zinc-300">Tab / Enter to select</span>
                      </div>
                      {TAG_OPTIONS.filter((o) =>
                        o.tag.toLowerCase().includes(mentionFilter) || o.label.toLowerCase().includes(mentionFilter)
                      ).map((opt, idx) => {
                        const isSelected = idx === mentionSelectedIndex;
                        return (
                          <button
                            key={opt.tag}
                            type="button"
                            onClick={() => handleSelectMentionTag(opt.tag as '@scenes' | '@script')}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg transition flex items-start gap-2.5 cursor-pointer ${
                              isSelected
                                ? 'bg-zinc-800 text-white border border-zinc-600'
                                : 'text-zinc-300 hover:bg-zinc-800/80 hover:text-white'
                            }`}
                          >
                            <span
                              className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                                opt.color === 'sky'
                                  ? 'bg-zinc-800 text-zinc-200 border border-zinc-600'
                                  : 'bg-zinc-800 text-zinc-200 border border-zinc-600'
                              }`}
                            >
                              {opt.tag}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold leading-tight">{opt.label}</div>
                              <div className="text-[9px] text-zinc-400 leading-snug mt-0.5 line-clamp-1">{opt.desc}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Uploaded Image & Background Remover Chip */}
                  {uploadedImage && (
                    <div className="m-2.5 p-2 rounded-xl bg-zinc-900/90 border border-zinc-700 flex items-center gap-3 shadow-inner">
                      <img
                        src={uploadedImage}
                        alt="Current asset"
                        className="w-11 h-11 rounded-lg object-contain bg-zinc-950 border border-zinc-800 shrink-0 p-1"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[11px] font-medium text-zinc-200 truncate flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                          {uploadedImageName}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <button
                            type="button"
                            onClick={handleRemoveBackground}
                            disabled={isRemovingBg}
                            className="text-[10px] font-semibold text-zinc-200 hover:text-white flex items-center gap-1 bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 px-2 py-0.5 rounded-md transition disabled:opacity-50 cursor-pointer"
                            title="Automatically detect and remove image background"
                          >
                            <Scissors size={10} /> {isRemovingBg ? 'Removing BG...' : 'Remove BG'}
                          </button>
                          <span className="text-[9px] text-zinc-400">Logo attached</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setUploadedImage(null)}
                        className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
                        title="Remove attached image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}

                  {/* Uploaded Audio Track Chip */}
                  {uploadedAudioName && (
                    <div className="m-2.5 p-2 rounded-xl bg-cyan-950/40 border border-cyan-500/40 flex items-center justify-between gap-3 shadow-inner">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-cyan-900/60 border border-cyan-500/40 flex items-center justify-center shrink-0">
                          <Music size={15} className="text-cyan-300" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-cyan-200 truncate flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                            {uploadedAudioName}
                          </div>
                          <div className="text-[10px] text-cyan-400/80">
                            Custom Master Audio • {uploadedAudioDuration > 0 ? `${uploadedAudioDuration.toFixed(1)}s` : 'Ready'} • Press Send to Transcribe &amp; Generate Scenes
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveUploadedAudio}
                        className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
                        title="Remove attached audio"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}

                  <textarea
                    ref={composerTextareaRef}
                    value={animationData ? refinementInput : prompt}
                    onChange={handleComposerTextareaChange}
                    onKeyDown={handleComposerKeyDown}
                    placeholder={
                      uploadedAudioName
                        ? 'Master audio attached! Press Enter or click Send to transcribe speech and generate scenes...'
                        : uploadedImage
                        ? 'How would you like to animate this logo? (or press Enter to animate)...'
                        : (animationData ? refinementInput : prompt).includes('@script')
                        ? 'Paste or write your full voiceover/story script... (Script Agent will divide into scenes & plan continuity)'
                        : (animationData ? refinementInput : prompt).includes('@scenes')
                        ? 'Describe your scenes (e.g. Scene 1: An explorer in a desert... Scene 2: Finding a temple...)'
                        : animationData
                        ? 'Tell me what to change or what should happen next... (type @scenes or @script to specify mode)'
                        : 'Describe your animation... (or type @scenes for multi-scene, @script for voiceover agent)'
                    }
                    className="w-full min-h-[64px] max-h-36 bg-transparent px-3.5 pt-2.5 pb-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none resize-none overflow-y-auto"
                  />
                  <div className="px-3 pb-2.5 flex items-center gap-2">
                    <label
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-850 cursor-pointer"
                      title="Upload Image"
                    >
                      <Upload size={15} />
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                    </label>
                    <label
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-850 cursor-pointer"
                      title="Upload Audio Track"
                    >
                      <Mic size={15} />
                      <input
                        type="file"
                        accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.webm"
                        className="hidden"
                        onChange={handleAudioFileUpload}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowAssetLibrary(true)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
                      title="Browse Logo Library"
                    >
                      <Grid size={15} />
                    </button>
                    <div className="flex-1 text-[9px] text-slate-600">
                      Using {settings.selectedProvider.toUpperCase()} &middot;{' '}
                      {settings.enableImageGen ? 'Visuals ON' : 'CSS Mode'}
                    </div>
                    <button
                      type="submit"
                      disabled={isProcessing || (!(animationData ? refinementInput.trim() : prompt.trim()) && !uploadedImage && !uploadedAudioFile)}
                      className="w-8 h-8 rounded-xl bg-zinc-700 hover:bg-zinc-600 disabled:opacity-40 text-white flex items-center justify-center transition"
                    >
                      {isProcessing ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Center: Live Canvas, Player & Code View */}
        <div className="lg:col-span-7 min-w-0 h-full min-h-0 bg-zinc-950 flex flex-col overflow-hidden relative">
          {/* Studio Toolbar */}
          <div className="h-14 shrink-0 min-w-0 border-b border-zinc-800/80 bg-zinc-900/60 px-3 flex items-center justify-between gap-2 backdrop-blur z-20 overflow-hidden">
            {/* View Mode Tabs */}
            <div className="flex items-center gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-800">
              <button
                onClick={() => setViewTab('preview')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewTab === 'preview' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Eye size={14} /> Live Canvas
              </button>
              <button
                onClick={() => setViewTab('css')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewTab === 'css' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Code2 size={14} /> CSS Code
              </button>
              <button
                onClick={() => setViewTab('html')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewTab === 'html' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Code2 size={14} /> HTML
              </button>
            </div>

            {activeAssetUrl && (
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-zinc-900/90 border border-zinc-700 text-xs text-zinc-200 shrink-0" title="Active logo graphic being animated">
                <img src={activeAssetUrl} alt="Active logo" className="w-4 h-4 object-contain rounded shrink-0" />
                <span className="text-[11px] font-medium truncate max-w-[90px] hidden md:inline">Logo Active</span>
                <button
                  type="button"
                  onClick={handleRemoveActiveAssetBg}
                  disabled={isRemovingBg || isProcessing}
                  className="text-[10px] font-semibold text-zinc-200 hover:text-white flex items-center gap-1 bg-zinc-800 hover:bg-zinc-700 border border-zinc-600 px-2 py-0.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
                  title="Remove image background and make it transparent"
                >
                  <Scissors size={11} />
                  <span>{isRemovingBg ? 'Removing...' : 'Remove BG'}</span>
                </button>
              </div>
            )}

            {/* Canvas Environment Controls */}
            {viewTab === 'preview' && (
              <div className="flex items-center gap-2 min-w-0 overflow-hidden">
                {/* Background Selector */}
                <div className="flex items-center gap-1 bg-zinc-950 rounded-lg p-1 border border-zinc-800 text-xs">
                  <button
                    type="button"
                    onClick={() => setBgStyle('color')}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      bgStyle === 'color' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                    title="Solid background"
                  >
                    Color
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgStyle('grid')}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      bgStyle === 'grid' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                    title="Grid background"
                  >
                    <Grid size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgStyle('neon')}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      bgStyle === 'neon' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                    title="Neon background"
                  >
                    <Moon size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgStyle('transparent')}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      bgStyle === 'transparent' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                    title="Transparent background"
                  >
                    <Sun size={13} />
                  </button>
                  {bgStyle === 'color' && (
                    <label
                      className="ml-1 flex items-center px-1.5 py-1 rounded bg-zinc-900 border border-zinc-800 cursor-pointer"
                      title="Choose background color"
                    >
                      <input
                        aria-label="Background color"
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-4 h-4 cursor-pointer bg-transparent border-0 p-0"
                      />
                    </label>
                  )}
                </div>

                {/* Undo / Redo */}
                <div className="flex items-center gap-1 bg-zinc-950 rounded-xl p-1 border border-zinc-800 shrink-0">
                  <button
                    type="button"
                    onClick={undoAnimation}
                    disabled={isProcessing || historyIndex <= 0}
                    className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg disabled:opacity-30 cursor-pointer"
                    title="Undo"
                  >
                    <Undo2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={redoAnimation}
                    disabled={isProcessing || historyIndex < 0 || historyIndex >= historyEntries.length - 1}
                    className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg disabled:opacity-30 cursor-pointer"
                    title="Redo"
                  >
                    <Redo2 size={14} />
                  </button>
                </div>

                {/* Aspect Ratio */}
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  className="bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs rounded-lg px-2 py-1 focus:outline-none cursor-pointer"
                  title="Aspect Ratio"
                >
                  <option value="16:9">16:9 Landscape</option>
                  <option value="9:16">9:16 Portrait</option>
                  <option value="1:1">1:1 Square</option>
                  <option value="4:5">4:5 Portrait</option>
                  <option value="4:3">4:3 Classic</option>
                </select>
              </div>
            )}

            {/* Export HTML */}
            {animationData && (
              <button
                onClick={downloadFullHtml}
                className="flex shrink-0 items-center gap-1.5 text-xs font-semibold bg-zinc-700 hover:bg-zinc-600 text-white px-3 py-1.5 rounded-lg shadow transition cursor-pointer"
              >
                <Download size={13} /> Export HTML
              </button>
            )}
          </div>

          {/* Canvas Display Body */}
          <div className="flex-1 min-h-0 relative overflow-y-auto overflow-x-hidden flex items-start justify-center p-4 lg:p-6">
            {/* Loading Overlay with Progress Bar */}
            {isProcessing && (
              <GenerationProgressBar
                progress={generationProgress}
                stage={getGenerationStage(generationProgress, isCurrentRefinement, currentGenIntent, statusStep)}
                statusStep={statusStep}
                isRefinement={isCurrentRefinement}
                refinementIntent={currentGenIntent}
                elapsedSeconds={generationElapsed}
                variant="overlay"
              />
            )}

            {/* Empty State — shown inside iframe via getIframeDoc() null path */}

            {/* Live Video Player Preview — always rendered so canvas never goes black */}
            {viewTab === 'preview' && (
              <div
                ref={previewContainerRef}
                className="w-full min-h-full flex items-center justify-center overflow-visible py-2"
                style={getBackgroundPreviewStyle()}
              >
                {(() => {
                  const hasActiveAnimation = !!(animationData && (animationData.html || (Array.isArray(animationData.timelineSegments) && animationData.timelineSegments.length > 0)));
                  const duration = hasActiveAnimation ? Math.max(0.1, playerDuration || Number(animationData?.duration) || 5) : 0;
                  const safeTime = hasActiveAnimation ? Math.max(0, Math.min(currentTime, duration)) : 0;

                  return (
                    <div className="w-full flex flex-col items-center justify-center min-w-0">
                      <div
                        className={`relative overflow-hidden rounded-2xl border border-zinc-800 shadow-2xl ring-1 ring-black/50 ${bgStyle === 'transparent' ? 'bg-transparent' : 'bg-[#09090b]'}`}
                        style={{
                          ...getViewerFrameStyle(aspectRatio),
                          boxSizing: 'border-box',
                          flex: '0 0 auto',
                        }}
                      >
                        <div className={`absolute inset-0 ${bgStyle === 'transparent' ? 'bg-transparent' : 'bg-[#09090b]'}`}>
                          <iframe
                            ref={previewIframeRef}
                            title="Animera Video Player"
                            srcDoc={getIframeDoc()}
                            onLoad={() => {
                              window.setTimeout(() => {
                                sendPlayerCommand({ type: 'ANIMERA_SEEK', time: currentTime });
                                if (isPlaying) sendPlayerCommand({ type: 'ANIMERA_PLAY' });
                              }, 50);
                            }}
                            className="absolute inset-0 w-full h-full border-0 block"
                            sandbox="allow-scripts"
                          />
                        </div>

                        <div className="absolute top-3 left-3 z-20 bg-black/65 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded-lg text-[9px] font-mono text-white/75">
                          {isPlaying ? 'PLAYING' : 'PAUSED'} &middot; {aspectRatio}
                        </div>
                      </div>

                      {/* Professional NLE Multi-Track Timeline Editor */}
                      <div className="w-full max-w-4xl mt-3 mb-1 shrink-0 space-y-2">
                        <TimelineEditor
                          duration={duration}
                          currentTime={safeTime}
                          isPlaying={isPlaying}
                          onSeek={seekPlayer}
                          onTogglePlay={togglePlayback}
                          onRestart={restartPlayer}
                          sceneDurations={
                            hasActiveAnimation
                              ? (Array.isArray(animationData?.timelineSegments) && animationData.timelineSegments.length > 0
                                  ? animationData.timelineSegments
                                  : [duration])
                              : []
                          }
                          onChangeSceneDurations={handleUpdateSceneDurations}
                          onSplitSceneAtPlayhead={handleSplitSceneAtPlayhead}
                          onDeleteScene={handleDeleteScene}
                          voiceoverTrack={{
                            enabled: audioEnabled,
                            offset: voiceoverOffset,
                            duration: uploadedAudioDuration || (animationData?.audioResult ? duration : (animationData?.masterAudioUrl ? duration : 0)),
                            volume: 1,
                          }}
                          onChangeVoiceoverOffset={(off) => {
                            setVoiceoverOffset(off);
                            saveCurrentProjectSnapshot({ voiceoverOffset: off });
                          }}
                          onToggleVoiceoverMute={() => {
                            const next = !audioEnabled;
                            setAudioEnabled(next);
                            stageVoicePlayer.setEnabled(next);
                          }}
                          sfxClips={sfxClips}
                          onUpdateSfxClips={(clips) => {
                            setSfxClips(clips);
                            saveCurrentProjectSnapshot({ sfxClips: clips });
                          }}
                          onOpenSfxModal={() => setIsOpenverseModalOpen(true)}
                        />

                        <div className="flex items-center justify-between pt-1 px-1 text-xs">
                          <span className="text-[10px] text-zinc-400">Drag scene edge handles to adjust duration &bull; Drag audio/SFX clips to align</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowVideoExportModal(true)}
                              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-white font-medium text-[11px] shadow-sm transition cursor-pointer"
                              title="Render & Export Video"
                            >
                              <Film size={12} />
                              <span>{bgStyle === 'transparent' ? 'Export Transparent Video' : 'Export MP4 Video'}</span>
                            </button>

                            <select
                              value={playbackSpeed}
                              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                              className="bg-zinc-950 border border-zinc-700 text-zinc-200 text-[10px] rounded px-2 py-1 cursor-pointer"
                              title="Speed"
                            >
                              <option value={0.5}>0.5x</option>
                              <option value={1}>1.0x</option>
                              <option value={1.5}>1.5x</option>
                              <option value={2}>2.0x</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* CSS View */}
            {animationData && viewTab === 'css' && (
              <div className="absolute inset-0 bg-zinc-950 overflow-auto p-4 font-mono text-xs text-zinc-300">
                <div className="flex justify-between items-center mb-2 pb-2 border-b border-zinc-800 text-zinc-400">
                  <span>/* CSS Keyframes */</span>
                  <button
                    onClick={() => copyToClipboard(animationData.css, 'css')}
                    className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 px-2.5 py-1 rounded border border-zinc-800 text-[11px] cursor-pointer"
                  >
                    {copiedTab === 'css' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    {copiedTab === 'css' ? 'Copied' : 'Copy CSS'}
                  </button>
                </div>
                <pre className="text-zinc-200 whitespace-pre-wrap leading-relaxed">{animationData.css}</pre>
              </div>
            )}

            {/* HTML View */}
            {animationData && viewTab === 'html' && (
              <div className="absolute inset-0 bg-zinc-950 overflow-auto p-4 font-mono text-xs text-zinc-300">
                <div className="flex justify-between items-center mb-2 pb-2 border-b border-zinc-800 text-zinc-400">
                  <span>&lt;!-- HTML Markup --&gt;</span>
                  <button
                    onClick={() => copyToClipboard(animationData.html, 'html')}
                    className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 px-2.5 py-1 rounded border border-zinc-800 text-[11px] cursor-pointer"
                  >
                    {copiedTab === 'html' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    {copiedTab === 'html' ? 'Copied' : 'Copy HTML'}
                  </button>
                </div>
                <pre className="text-emerald-300 whitespace-pre-wrap leading-relaxed">{animationData.html}</pre>
              </div>
            )}
          </div>
        </div>

        {/* Right: Generation Progress Panel */}
        <div className="lg:col-span-2 min-w-0 h-full min-h-0 border-l border-zinc-800/80 bg-zinc-900/50 flex flex-col overflow-hidden">
          <div className="px-3 py-3 border-b border-zinc-800/80 flex items-center gap-2">
            <Film size={13} className="text-zinc-400" />
            <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-wider">Production</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
            {/* Stop button when processing */}
            {isProcessing && (
              <button
                type="button"
                onClick={handleStopGeneration}
                className="w-full flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-[10px] font-semibold hover:bg-red-900/70 transition mb-3 cursor-pointer"
              >
                <X size={12} /> Pause After Current Scene
              </button>
            )}

            {/* Incomplete / Paused Generation Resume Banner (persisted across app restarts) */}
            {!isProcessing && pendingScriptPlan && pendingScriptPlan.nextSceneIndex < pendingScriptPlan.totalScenes && (
              <div className="mb-3 p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/50 space-y-2">
                <div className="flex items-center gap-1.5 text-amber-300 font-semibold text-[10px]">
                  <AlertCircle size={12} />
                  <span>Incomplete Video ({pendingScriptPlan.nextSceneIndex}/{pendingScriptPlan.totalScenes} beats)</span>
                </div>
                <p className="text-[9px] text-zinc-300 leading-tight">
                  Paused before beat {pendingScriptPlan.nextSceneIndex + 1}. The timeline currently contains {animationData?.timelineSegments?.length || (animationData?.html ? 1 : 0)} rendered scene(s).
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleResumeScriptPlan}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] transition shadow cursor-pointer"
                  >
                    <Play size={10} /> Continue Generation
                  </button>
                  <button
                    type="button"
                    onClick={handleDismissPendingPlan}
                    className="py-1.5 px-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 text-[10px] transition cursor-pointer"
                    title="Dismiss remaining scenes and keep current video"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Active processing steps */}
            {isProcessing && generationSteps.length > 0 ? (
              generationSteps.map((step, i) => (
                <div key={i} className={`flex items-start gap-2 p-2 rounded-lg border text-[10px] transition ${step.done ? 'border-emerald-500/30 bg-emerald-950/20' : step.active ? 'border-zinc-500/40 bg-zinc-800/40' : 'border-zinc-800/50 bg-zinc-900/30'}`}>
                  <div className={`shrink-0 w-4 h-4 rounded-full flex items-center justify-center mt-0.5 ${step.done ? 'bg-emerald-500' : step.active ? 'bg-zinc-500 animate-pulse' : 'bg-zinc-700'}`}>
                    {step.done && <Check size={9} className="text-white" />}
                    {step.active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className={`leading-snug ${step.done ? 'text-emerald-300' : step.active ? 'text-zinc-200' : 'text-zinc-500'}`}>{step.label}</span>
                </div>
              ))
            ) : pendingScriptPlan && pendingScriptPlan.scenes ? (
              /* A storyboard beat can continue an existing timeline scene, so show beat status separately. */
              <div className="space-y-1.5">
                {pendingScriptPlan.scenes.map((sc: any, idx: number) => {
                  const isRendered = idx < pendingScriptPlan.nextSceneIndex;
                  const isCurrentPaused = idx === pendingScriptPlan.nextSceneIndex;
                  return (
                    <div
                      key={idx}
                      className={`flex items-start gap-2 p-2 rounded-lg border text-[10px] ${
                        isRendered
                          ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'
                          : isCurrentPaused
                          ? 'border-amber-500/40 bg-amber-950/20 text-amber-200'
                          : 'border-zinc-800/50 bg-zinc-900/20 text-zinc-500'
                      }`}
                    >
                      <div className={`shrink-0 w-4 h-4 rounded-full flex items-center justify-center mt-0.5 ${isRendered ? 'bg-emerald-500' : isCurrentPaused ? 'bg-amber-500' : 'bg-zinc-700'}`}>
                        {isRendered && <Check size={9} className="text-white" />}
                        {isCurrentPaused && <Clock size={9} className="text-zinc-950" />}
                      </div>
                      <span className="leading-snug">
                        Beat {idx + 1}: {sc.narration ? `"${sc.narration.slice(0, 36).trim()}..."` : 'Visual beat'} {isRendered ? '(Applied)' : isCurrentPaused ? '(Next)' : '(Pending)'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : animationData && Array.isArray(animationData?.timelineSegments) && animationData.timelineSegments.length > 0 ? (
              /* Actual rendered scenes accurately reflecting the real timeline */
              <div className="space-y-1.5">
                <div className="flex items-start gap-2 p-2 rounded-lg border border-emerald-500/30 bg-emerald-950/20 text-[10px]">
                  <div className="shrink-0 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center mt-0.5"><Check size={9} className="text-white" /></div>
                  <span className="text-emerald-300 leading-snug font-medium">Timeline ready ({animationData.timelineSegments.length} scene{animationData.timelineSegments.length !== 1 ? 's' : ''})</span>
                </div>
                {animationData.timelineSegments.map((dur: number, i: number) => (
                  <div key={i} className="flex items-start gap-2 p-2 rounded-lg border border-zinc-800/80 bg-zinc-900/40 text-[10px]">
                    <div className="shrink-0 w-4 h-4 rounded-full bg-emerald-600/80 flex items-center justify-center mt-0.5"><Check size={9} className="text-white" /></div>
                    <span className="text-zinc-300 leading-snug font-medium">Scene {i + 1} ({Number(dur).toFixed(1)}s)</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-zinc-600 text-[10px]">
                <Film size={20} className="mx-auto mb-2 opacity-30" />
                Generation steps will appear here
              </div>
            )}
          </div>
          {/* Timeline mini view */}
          {animationData && Array.isArray(animationData?.timelineSegments) && animationData.timelineSegments.length > 0 && (
            <div className="border-t border-zinc-800/80 p-2.5">
              <div className="text-[9px] text-zinc-500 uppercase tracking-wider mb-2 font-semibold">Timeline</div>
              <div className="space-y-1">
                {animationData.timelineSegments.map((dur: number, i: number) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      let acc = 0;
                      for (let j = 0; j < i; j++) acc += Number(animationData.timelineSegments[j]);
                      seekPlayer(acc);
                    }}
                    className="w-full flex items-center gap-1.5 p-1.5 rounded-lg bg-zinc-800/60 hover:bg-zinc-700/60 border border-zinc-700/40 transition text-[9px] text-zinc-300 text-left"
                  >
                    <Film size={9} className="text-zinc-400 shrink-0" />
                    <span className="truncate">Scene {i+1}</span>
                    <span className="ml-auto text-zinc-500 shrink-0">{Number(dur).toFixed(1)}s</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Asset Library Modal */}
      <AssetLibraryModal
        isOpen={showAssetLibrary}
        onClose={() => setShowAssetLibrary(false)}
        onSelectAsset={(asset) => {
          setSelectedLibraryAsset({
            name: asset.name,
            iconUrl: asset.dataUri || '',
            svgString: asset.svgString,
            color: asset.color,
            dataUri: asset.dataUri,
            icon: asset.icon,
          });
          setActiveInlineSvg(asset.svgString);
          if (asset.dataUri) {
            setActiveAssetUrl(asset.dataUri);
          }
          setActiveAssetType('library-svg');
          setPrompt((prev) => (prev.trim() ? `${prev} using the ${asset.name} logo` : `Animate the ${asset.name} logo`));
        }}
      />

      {/* Character Library Modal */}
      <CharacterLibraryModal
        isOpen={isCharacterModalOpen}
        onClose={() => setIsCharacterModalOpen(false)}
        onSelectCharacter={(charPrompt) => {
          setPrompt((prev) => (prev ? `${prev} ${charPrompt}` : charPrompt));
        }}
        currentStyle={animationStyle}
      />

      {/* Profile & API Key Settings Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        projects={projectsList}
        activeProjectId={activeProjectId}
        onSwitchProject={handleSwitchProject}
        onRenameProject={handleRenameProject}
        onDeleteProject={handleDeleteProject}
        onNewProjectRequest={() => {
          setIsNewProjectModalOpen(true);
        }}
      />

      {/* New Project / Video Confirmation Dialog */}
      <NewProjectConfirmModal
        isOpen={isNewProjectModalOpen}
        onClose={() => setIsNewProjectModalOpen(false)}
        onSaveAndCreate={handleSaveAndCreateNew}
        onDiscardAndCreate={handleDiscardAndCreateNew}
        projectTitle={currentProject?.title || 'Untitled'}
        hasExistingProject={!!(animationData?.html)}
        nextProjectNumber={projectsList.length + 1}
        geminiKey={settings.geminiKey}
        elevenLabsKey={settings.elevenLabsKey}
        defaultVoiceProvider={settings.audioProvider || 'gemini'}
        defaultVoiceId={settings.audioProvider === 'elevenlabs' ? settings.elevenLabsVoiceId : (settings.geminiVoice || 'Charon')}
      />

      {/* Rate Limit Alert & Interactive Switch Modal */}
      <RateLimitModal
        isOpen={showRateLimitModal}
        currentModel={rateLimitInfo?.currentModel || settings.selectedGeminiModel || 'gemini-3.8-flash'}
        suggestedModel={rateLimitInfo?.suggestedModel || 'gemini-2.5-flash'}
        isRetrying={isRetryingRateLimit}
        retryFailedMessage={rateLimitInfo?.serverMessage || null}
        onConfirmSwitch={handleRateLimitSwitch}
        onWaitAndRetry={handleRateLimitWaitAndRetry}
        onDecline={handleRateLimitDecline}
        onDismiss={handleRateLimitDismiss}
      />

      {/* Video Rendering Engine & MP4 / Transparent WebM Export Modal */}
      <VideoExportModal
        isOpen={showVideoExportModal}
        onClose={() => setShowVideoExportModal(false)}
        animationHtml={getIframeDoc()}
        duration={playerDuration || Number(animationData?.duration) || 5}
        aspectRatio={aspectRatio}
        defaultTransparent={bgStyle === 'transparent'}
        animationStyle={animationStyle}
        audioTracks={getExportAudioTracks()}
      />

      {/* Openverse Sound Effects (SFX) Library Modal */}
      <OpenverseSfxModal
        isOpen={isOpenverseModalOpen}
        onClose={() => setIsOpenverseModalOpen(false)}
        currentPlayheadTime={currentTime}
        onAddSfxToTimeline={(clip) => {
          const next = [...sfxClips, clip];
          setSfxClips(next);
          saveCurrentProjectSnapshot({ sfxClips: next });
        }}
      />
    </div>
  );
}
