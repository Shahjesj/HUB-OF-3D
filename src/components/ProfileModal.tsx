import React, { useState } from 'react';
import {
  X,
  Key,
  FolderOpen,
  Eye,
  EyeOff,
  Check,
  Sparkles,
  Layers,
  Edit2,
  Trash2,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Film,
  Plus,
  Volume2,
  VolumeX,
  Mic,
  Play
} from 'lucide-react';
import { UserSettings, ProjectData, AIProvider, AudioProvider } from '../lib/storage';
import {
  GEMINI_PRESET_VOICES,
  ELEVENLABS_PRESET_VOICES,
  VoiceOption,
  stageVoicePlayer,
  synthesizeVoiceover,
  getVoicePreviewResult,
  fetchAndCacheVoicePreview,
} from '../lib/audioService';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSaveSettings: (newSettings: UserSettings) => void;
  projects: ProjectData[];
  activeProjectId: string;
  onSwitchProject: (projectId: string) => void;
  onRenameProject: (projectId: string, newTitle: string) => void;
  onDeleteProject: (projectId: string) => void;
  onNewProjectRequest: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  projects,
  activeProjectId,
  onSwitchProject,
  onRenameProject,
  onDeleteProject,
  onNewProjectRequest,
}) => {
  const [activeTab, setActiveTab] = useState<'keys' | 'audio' | 'projects'>('keys');

  // Local settings state
  const [provider, setProvider] = useState<AIProvider>(settings.selectedProvider || 'gemini');
  const [selectedGeminiModel, setSelectedGeminiModel] = useState<string>(settings.selectedGeminiModel || 'gemini-2.5-pro-preview-06-05');
  const [geminiKey, setGeminiKey] = useState(settings.geminiKey || '');
  const [openaiKey, setOpenaiKey] = useState(settings.openaiKey || '');
  const [claudeKey, setClaudeKey] = useState(settings.claudeKey || '');
  const [enableImageGen, setEnableImageGen] = useState(settings.enableImageGen ?? true);

  // Audio & Voiceover state
  const [audioEnabled, setAudioEnabled] = useState<boolean>(settings.audioEnabled !== false);
  const [audioProvider, setAudioProvider] = useState<AudioProvider>(settings.audioProvider || 'gemini');
  const [geminiVoice, setGeminiVoice] = useState<string>(settings.geminiVoice || 'Charon');
  const [elevenLabsKey, setElevenLabsKey] = useState(settings.elevenLabsKey || '');
  const [elevenLabsVoiceId, setElevenLabsVoiceId] = useState(settings.elevenLabsVoiceId || 'pNInz6obpgDQGcFmaJgB');
  const [showElevenLabs, setShowElevenLabs] = useState(false);
  const [playingSampleId, setPlayingSampleId] = useState<string | null>(null);
  const [testVoiceStatus, setTestVoiceStatus] = useState<string | null>(null);

  // Key visibility toggles
  const [showGemini, setShowGemini] = useState(false);
  const [showOpenai, setShowOpenai] = useState(false);
  const [showClaude, setShowClaude] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Inline rename state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Sync settings when modal opens/closes — ALL hooks must be above this effect
  React.useEffect(() => {
    if (isOpen) {
      setProvider(settings.selectedProvider || 'gemini');
      setSelectedGeminiModel(settings.selectedGeminiModel || 'gemini-2.5-pro-preview-06-05');
      setGeminiKey(settings.geminiKey || '');
      setOpenaiKey(settings.openaiKey || '');
      setClaudeKey(settings.claudeKey || '');
      setEnableImageGen(settings.enableImageGen ?? true);
      setAudioEnabled(settings.audioEnabled !== false);
      setAudioProvider(settings.audioProvider || 'gemini');
      setGeminiVoice(settings.geminiVoice || 'Charon');
      setElevenLabsKey(settings.elevenLabsKey || '');
      setElevenLabsVoiceId(settings.elevenLabsVoiceId || 'pNInz6obpgDQGcFmaJgB');
      setPlayingSampleId(null);
    } else {
      stageVoicePlayer.stop();
      setPlayingSampleId(null);
    }
  }, [isOpen, settings]);

  // Early return MUST come after all hooks
  if (!isOpen) return null;

  const handleToggleVoiceSample = async (voice: VoiceOption) => {
    if (playingSampleId === voice.id) {
      stageVoicePlayer.stop();
      setPlayingSampleId(null);
      setTestVoiceStatus(null);
      return;
    }

    stageVoicePlayer.stop();
    setPlayingSampleId(voice.id);
    setTestVoiceStatus(`Loading voice preview for ${voice.name}...`);

    try {
      // 1. Try instant offline/embedded preview
      const offline = getVoicePreviewResult(voice);
      if (offline && offline.audioUrl && (offline.audioUrl.startsWith('data:') || offline.audioUrl.startsWith('blob:'))) {
        setTestVoiceStatus(`Playing ${voice.name} (${voice.provider === 'gemini' ? 'Google Gemini' : 'ElevenLabs'}) [Cached]...`);
        stageVoicePlayer.play(voice.sampleText, offline, undefined, () => {
          setPlayingSampleId(null);
          setTestVoiceStatus(null);
        });
        return;
      }

      // 2. Fetch on-demand and cache in localStorage using user's API key
      const keyToUse = voice.provider === 'gemini' ? geminiKey.trim() : elevenLabsKey.trim();
      setTestVoiceStatus(`Downloading & caching preview for ${voice.name}...`);
      const res = await fetchAndCacheVoicePreview(voice, keyToUse);
      
      setTestVoiceStatus(`Playing ${voice.name} (${voice.provider === 'gemini' ? 'Google Gemini' : 'ElevenLabs'})...`);
      stageVoicePlayer.play(voice.sampleText, res, undefined, () => {
        setPlayingSampleId(null);
        setTestVoiceStatus(null);
      });
    } catch (err: any) {
      setTestVoiceStatus(`Voice error: ${err.message || 'Sample failed'}`);
      setPlayingSampleId(null);
      setTimeout(() => setTestVoiceStatus(null), 4000);
    }
  };

  const handleSave = () => {
    const cleanGemini = geminiKey.trim();
    const cleanOpenai = openaiKey.trim();
    const cleanClaude = claudeKey.trim();
    const cleanElevenLabs = elevenLabsKey.trim();

    let nextProvider = provider;
    if (nextProvider === 'gemini' && !cleanGemini) {
      if (cleanOpenai) nextProvider = 'openai';
      else if (cleanClaude) nextProvider = 'claude';
    } else if (nextProvider === 'openai' && !cleanOpenai) {
      if (cleanGemini) nextProvider = 'gemini';
      else if (cleanClaude) nextProvider = 'claude';
    } else if (nextProvider === 'claude' && !cleanClaude) {
      if (cleanGemini) nextProvider = 'gemini';
      else if (cleanOpenai) nextProvider = 'openai';
    }
    setProvider(nextProvider);

    onSaveSettings({
      selectedProvider: nextProvider,
      selectedModel: selectedGeminiModel,
      selectedGeminiModel,
      geminiKey: cleanGemini,
      openaiKey: cleanOpenai,
      claudeKey: cleanClaude,
      enableImageGen,
      audioEnabled,
      audioProvider,
      geminiVoice,
      elevenLabsKey: cleanElevenLabs,
      elevenLabsVoiceId,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleStartRename = (project: ProjectData) => {
    setEditingProjectId(project.id);
    setEditingTitle(project.title);
  };

  const handleCommitRename = (id: string) => {
    if (editingTitle.trim()) {
      onRenameProject(id, editingTitle.trim());
    }
    setEditingProjectId(null);
  };

  return (
    <div className="fixed inset-0 z-[140] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[85vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 p-0.5">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-zinc-300 font-bold text-sm">
                AI
              </div>
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Profile &amp; AI Engine Settings</h2>
              <p className="text-xs text-slate-400">Configure your custom API keys, image toggles &amp; video projects</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/30">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('keys')}
              className={`px-4 py-2 text-xs font-semibold rounded-t-xl flex items-center gap-2 border-b-2 transition ${
                activeTab === 'keys'
                  ? 'border-zinc-600 text-zinc-300 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Key size={14} /> AI Providers &amp; Keys
            </button>
            <button
              onClick={() => setActiveTab('audio')}
              className={`px-4 py-2 text-xs font-semibold rounded-t-xl flex items-center gap-2 border-b-2 transition ${
                activeTab === 'audio'
                  ? 'border-zinc-600 text-zinc-300 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Volume2 size={14} /> Voiceover &amp; Audio
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`px-4 py-2 text-xs font-semibold rounded-t-xl flex items-center gap-2 border-b-2 transition ${
                activeTab === 'projects'
                  ? 'border-zinc-600 text-zinc-300 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <FolderOpen size={14} /> My Projects ({projects.length})
            </button>
          </div>

          {activeTab === 'projects' && (
            <button
              onClick={() => {
                onClose();
                onNewProjectRequest();
              }}
              className="mb-1 text-xs font-semibold text-zinc-300 hover:text-zinc-200 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900/60 border border-zinc-600/30 transition"
            >
              <Plus size={13} /> New Video
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'keys' ? (
            <div className="space-y-6">
              {/* Privacy Badge */}
              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-start gap-3">
                <ShieldCheck size={18} className="text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-300/90 leading-relaxed">
                  <span className="font-semibold text-emerald-200">100% Client-Side Privacy:</span> All API keys are saved strictly inside your browser&apos;s local storage and used directly from your client to craft animations. No third-party keys are ever stored on a remote server.
                </div>
              </div>

              {/* Provider Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Active AI Engine
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'gemini', name: 'Google Gemini', desc: 'Gemini 2.5 Pro / Flash' },
                    { id: 'openai', name: 'OpenAI (ChatGPT)', desc: 'GPT-4o & Reasoning' },
                    { id: 'claude', name: 'Anthropic Claude', desc: 'Claude Opus & Sonnet' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setProvider(p.id as AIProvider);
                        // Auto-select best model when switching provider
                        if (p.id === 'gemini') setSelectedGeminiModel('gemini-2.5-pro-preview-06-05');
                        else if (p.id === 'openai') setSelectedGeminiModel('gpt-4o');
                        else if (p.id === 'claude') setSelectedGeminiModel('claude-opus-4-5');
                      }}
                      className={`p-3 rounded-xl border text-left transition ${
                        provider === p.id
                          ? 'bg-zinc-700/30 border-zinc-500 text-white shadow-sm ring-1 ring-zinc-500/30'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-100">{p.name}</span>
                        {provider === p.id && <CheckCircle2 size={14} className="text-zinc-300" />}
                      </div>
                      <span className="text-[10px] text-zinc-400 mt-1 block">{p.desc}</span>
                    </button>
                  ))}
                </div>

                {/* Model dropdown for selected provider */}
                <div className="mt-3.5 p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                      <Sparkles size={13} className="text-zinc-400" />
                      {provider === 'gemini' ? 'Gemini AI Model' : provider === 'openai' ? 'OpenAI ChatGPT Model' : 'Anthropic Claude Model'}
                    </label>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      Active: <span className="text-zinc-200 font-semibold">{selectedGeminiModel}</span>
                    </span>
                  </div>
                  <select
                    value={selectedGeminiModel}
                    onChange={(e) => setSelectedGeminiModel(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-100 focus:outline-none focus:border-zinc-500 cursor-pointer"
                  >
                    {provider === 'gemini' && (
                      <>
                        <option value="gemini-2.5-pro-preview-06-05">Gemini 2.5 Pro (Best ⭐ Recommended)</option>
                        <option value="gemini-2.5-flash-preview-05-20">Gemini 2.5 Flash (Fast &amp; Smart)</option>
                        <option value="gemini-2.5-flash-lite-preview-06-17">Gemini 2.5 Flash Lite (Fastest)</option>
                        <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                        <option value="gemini-3-flash-preview-04-17">Gemini 3 Flash Preview (Experimental)</option>
                        <option value="gemini-3.8-flash">Gemini 3.8 Flash ⚡</option>
                        <option value="gemini-4-argon">Gemini 4 Argon 🔬 (Preview)</option>
                      </>
                    )}
                    {provider === 'openai' && (
                      <>
                        <option value="gpt-4o">GPT-4o (Best ⭐ Recommended)</option>
                        <option value="gpt-4o-mini">GPT-4o Mini (Fast)</option>
                        <option value="gpt-6">GPT-6 Astra 🌟 (Preview)</option>
                        <option value="o3">o3 (Advanced Reasoning)</option>
                        <option value="o4-mini">o4-mini (Fast Reasoning)</option>
                        <option value="o3-mini">o3-mini (Reasoning Light)</option>
                      </>
                    )}
                    {provider === 'claude' && (
                      <>
                        <option value="claude-opus-5-5">Claude Opus 5.5 (Best ⭐ Recommended)</option>
                        <option value="claude-sonnet-4-5">Claude Sonnet 4.5 (Balanced)</option>
                        <option value="claude-haiku-3-5">Claude Haiku 3.5 (Ultra-Fast)</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* API Keys Inputs */}
              <div className="space-y-4 pt-2 border-t border-slate-800/80">
                {/* Gemini Key */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">
                      Gemini API Key {provider === 'gemini' && <span className="text-zinc-300 font-bold">(Active)</span>}
                    </label>
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-zinc-300 hover:underline flex items-center gap-1"
                    >
                      Get Gemini Key <ExternalLink size={10} />
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type={showGemini ? 'text' : 'password'}
                      value={geminiKey}
                      onChange={(e) => setGeminiKey(e.target.value)}
                      placeholder="AIzaSy... (leave blank to use default built-in key)"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 pr-10 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-zinc-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGemini(!showGemini)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                    >
                      {showGemini ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* OpenAI Key */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">
                      OpenAI (ChatGPT) API Key {provider === 'openai' && <span className="text-zinc-300 font-bold">(Active)</span>}
                    </label>
                    <a
                      href="https://platform.openai.com/api-keys"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-zinc-300 hover:underline flex items-center gap-1"
                    >
                      Get OpenAI Key <ExternalLink size={10} />
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type={showOpenai ? 'text' : 'password'}
                      value={openaiKey}
                      onChange={(e) => setOpenaiKey(e.target.value)}
                      placeholder="sk-proj-..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 pr-10 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-zinc-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOpenai(!showOpenai)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                    >
                      {showOpenai ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Claude Key */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">
                      Anthropic Claude API Key {provider === 'claude' && <span className="text-zinc-300 font-bold">(Active)</span>}
                    </label>
                    <a
                      href="https://console.anthropic.com/settings/keys"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-zinc-300 hover:underline flex items-center gap-1"
                    >
                      Get Claude Key <ExternalLink size={10} />
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type={showClaude ? 'text' : 'password'}
                      value={claudeKey}
                      onChange={(e) => setClaudeKey(e.target.value)}
                      placeholder="sk-ant-..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 pr-10 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-zinc-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowClaude(!showClaude)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                    >
                      {showClaude ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Image Generation Toggle (Requirement 6) */}
              <div className="pt-3 border-t border-slate-800">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="space-y-1 max-w-[80%]">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-zinc-300" />
                      <span className="text-xs font-semibold text-white">AI Image Generation (Rich Visuals)</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      When turned <span className="font-semibold text-slate-300">OFF</span>, animations use normal CSS &amp; vector SVG animations only. When enabled, visual prompts trigger the AI image generation model for rich visual cutouts.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnableImageGen(!enableImageGen)}
                    className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${
                      enableImageGen ? 'bg-zinc-700 justify-end' : 'bg-slate-800 justify-start'
                    }`}
                  >
                    <div className="bg-white w-4 h-4 rounded-full shadow-md transform transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          ) : activeTab === 'audio' ? (
            /* Voiceover & Audio Engine Tab */
            <div className="space-y-6">
              {/* Info banner */}
              <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-600/30 flex items-start gap-3">
                <Mic size={18} className="text-zinc-300 shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-200/90 leading-relaxed">
                  <span className="font-semibold text-white">Automated Voiceover &amp; Timed Captions:</span> Audio drives scene pacing, viral subtitles, and 3D character lip-sync. Google Voice works out-of-the-box for free, or connect your ElevenLabs account for studio narrator quality.
                </div>
              </div>

              {/* Voiceover Master Toggle */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    {audioEnabled ? <Volume2 size={16} className="text-emerald-400" /> : <VolumeX size={16} className="text-zinc-500" />}
                    <span>Enable Voiceover Audio</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {audioEnabled
                      ? 'Voiceover audio will be generated when a narrative script is provided.'
                      : 'Audio generation is disabled. Pure visual scenes will be rendered without sound.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                    audioEnabled ? 'bg-emerald-600 justify-end' : 'bg-zinc-700 justify-start'
                  }`}
                  title={audioEnabled ? "Disable audio" : "Enable audio"}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-md transform transition-transform" />
                </button>
              </div>

              {/* Provider Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Voiceover Engine
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAudioProvider('gemini')}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      audioProvider === 'gemini'
                        ? 'bg-zinc-700/30 border-zinc-600 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Volume2 size={16} className={audioProvider === 'gemini' ? 'text-zinc-300' : 'text-slate-500'} />
                        <span className="text-xs font-bold text-slate-100">Google Gemini Audio (Default)</span>
                      </div>
                      {audioProvider === 'gemini' && <CheckCircle2 size={14} className="text-zinc-300" />}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">Free, built-in Gemini TTS models (Charon, Puck, Kore, Fenrir, Aoede).</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAudioProvider('elevenlabs')}
                    className={`p-3.5 rounded-xl border text-left transition ${
                      audioProvider === 'elevenlabs'
                        ? 'bg-zinc-700/30 border-zinc-600 text-white shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles size={16} className={audioProvider === 'elevenlabs' ? 'text-zinc-300' : 'text-slate-500'} />
                        <span className="text-xs font-bold text-slate-100">ElevenLabs AI Studio</span>
                      </div>
                      {audioProvider === 'elevenlabs' && <CheckCircle2 size={14} className="text-zinc-300" />}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">Hyper-realistic studio voices (Adam, Rachel, Antoni) for viral channels.</span>
                  </button>
                </div>
              </div>

              {/* Gemini Audio TTS Voices */}
              {audioProvider === 'gemini' && (
                <div className="space-y-3 pt-2 border-t border-slate-800/80">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-slate-300">
                      Select Gemini TTS Narrator Model
                    </label>
                    <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                      ✓ Zero Extra Cost
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 max-h-52 overflow-y-auto pr-1">
                    {GEMINI_PRESET_VOICES.map((v) => {
                      const isSelected = geminiVoice === v.id;
                      const isPlaying = playingSampleId === v.id;
                      return (
                        <div
                          key={v.id}
                          onClick={() => setGeminiVoice(v.id)}
                          className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex flex-col justify-between ${
                            isSelected
                              ? 'bg-zinc-700/30 border-zinc-600 text-white'
                              : 'bg-slate-950/70 border-slate-800/80 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-bold text-slate-200 flex items-center gap-1">
                                {v.name}
                                {isSelected && <Check size={12} className="text-zinc-300" />}
                              </span>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-zinc-200">{v.gender}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 line-clamp-2">{v.description}</span>
                          </div>
                          <div className="mt-2 pt-1.5 border-t border-slate-800/60 flex items-center justify-between">
                            <span className="text-[8px] text-slate-500">{v.previewCategory}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleVoiceSample(v);
                              }}
                              className={`px-2 py-0.5 rounded-md text-[9px] font-medium flex items-center gap-1 transition ${
                                isPlaying
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                  : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700'
                              }`}
                            >
                              {isPlaying ? '⏹ Stop' : '▶ Listen'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ElevenLabs Configuration */}
              {audioProvider === 'elevenlabs' && (
                <div className="space-y-4 pt-2 border-t border-slate-800/80">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300">
                        ElevenLabs API Key
                      </label>
                      <a
                        href="https://elevenlabs.io/app/settings/api-keys"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-zinc-300 hover:underline flex items-center gap-1"
                      >
                        Get ElevenLabs Key <ExternalLink size={10} />
                      </a>
                    </div>
                    <div className="relative">
                      <input
                        type={showElevenLabs ? 'text' : 'password'}
                        value={elevenLabsKey}
                        onChange={(e) => setElevenLabsKey(e.target.value)}
                        placeholder="sk_..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 pr-10 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-zinc-600"
                      />
                      <button
                        type="button"
                        onClick={() => setShowElevenLabs(!showElevenLabs)}
                        className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                      >
                        {showElevenLabs ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Preset Voices */}
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-slate-300">
                      Select Narrator Voice
                    </label>
                    <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
                      {ELEVENLABS_PRESET_VOICES.map((v) => {
                        const isSelected = elevenLabsVoiceId === v.id;
                        const isPlaying = playingSampleId === v.id;
                        return (
                          <div
                            key={v.id}
                            onClick={() => setElevenLabsVoiceId(v.id)}
                            className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex flex-col justify-between ${
                              isSelected
                                ? 'bg-zinc-700/30 border-zinc-600 text-white'
                                : 'bg-slate-950/70 border-slate-800/80 text-slate-400 hover:border-slate-700'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs font-bold text-slate-200 flex items-center gap-1">
                                  {v.name}
                                  {isSelected && <Check size={12} className="text-zinc-300" />}
                                </span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-zinc-200">{v.gender}</span>
                              </div>
                              <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{v.description}</span>
                            </div>
                            <div className="mt-2 pt-1.5 border-t border-slate-800/60 flex items-center justify-between">
                              <span className="text-[8px] text-slate-500">{v.previewCategory}</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleVoiceSample(v);
                                }}
                                className={`px-2 py-0.5 rounded-md text-[9px] font-medium flex items-center gap-1 transition ${
                                  isPlaying
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700'
                                }`}
                              >
                                {isPlaying ? '⏹ Stop' : '▶ Listen'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Voice ID input */}
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-400">Custom Voice ID (Optional)</label>
                    <input
                      type="text"
                      value={elevenLabsVoiceId}
                      onChange={(e) => setElevenLabsVoiceId(e.target.value.trim())}
                      placeholder="e.g. pNInz6obpgDQGcFmaJgB"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-zinc-600 font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Status bar */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>{testVoiceStatus || `Active Engine: ${audioProvider === 'elevenlabs' ? 'ElevenLabs' : 'Google Gemini Audio TTS'} (${audioProvider === 'elevenlabs' ? elevenLabsVoiceId : geminiVoice})`}</span>
                <span className="text-[10px] text-zinc-300 font-mono">⚡ Preloaded &amp; Cached</span>
              </div>
            </div>
          ) : (
            /* My Projects Tab */
            <div className="space-y-3">
              <div className="text-xs text-slate-400 mb-2">
                All created videos and animation instances are preserved locally. You can access or rename them anytime:
              </div>

              {projects.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-500">No previous projects yet.</div>
              ) : (
                projects.map((p) => {
                  const isActive = p.id === activeProjectId;
                  const isEditing = editingProjectId === p.id;

                  return (
                    <div
                      key={p.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                        isActive
                          ? 'bg-zinc-900/50 border-zinc-600/60'
                          : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                          <Film size={16} className={isActive ? 'text-zinc-300' : 'text-slate-500'} />
                        </div>
                        <div className="min-w-0 flex-1">
                          {isEditing ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={editingTitle}
                                onChange={(e) => setEditingTitle(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleCommitRename(p.id);
                                  if (e.key === 'Escape') setEditingProjectId(null);
                                }}
                                autoFocus
                                className="bg-slate-900 border border-zinc-600 text-white text-xs px-2 py-1 rounded focus:outline-none w-full"
                              />
                              <button
                                onClick={() => handleCommitRename(p.id)}
                                className="px-2 py-1 bg-zinc-700 text-white text-[11px] rounded font-medium"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-semibold text-slate-100 truncate">{p.title}</span>
                              {isActive && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-500/20 text-zinc-300 border border-zinc-600/30">
                                  Current
                                </span>
                              )}
                            </div>
                          )}
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {new Date(p.updatedAt).toLocaleDateString()} · {p.aspectRatio} ·{' '}
                            {p.animationData?.duration ? `${p.animationData.duration}s` : 'Draft'}
                          </div>
                        </div>
                      </div>

                      {/* Project Actions */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isEditing && (
                          <button
                            onClick={() => handleStartRename(p)}
                            className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition"
                            title="Rename Project"
                          >
                            <Edit2 size={13} />
                          </button>
                        )}
                        {!isActive && (
                          <button
                            onClick={() => {
                              onSwitchProject(p.id);
                              onClose();
                            }}
                            className="px-2.5 py-1 text-xs font-semibold rounded bg-slate-800 hover:bg-zinc-700 text-slate-200 hover:text-white transition"
                          >
                            Open
                          </button>
                        )}
                        <button
                          onClick={() => onDeleteProject(p.id)}
                          className="p-1.5 text-slate-500 hover:text-red-400 rounded hover:bg-slate-800 transition"
                          title="Delete Project"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            {saveSuccess && (
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <Check size={14} /> Settings saved to local storage!
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white transition"
            >
              Close
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 text-xs font-semibold bg-zinc-700 hover:bg-zinc-600 text-white rounded-xl shadow-lg shadow-indigo-600/20 transition"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
