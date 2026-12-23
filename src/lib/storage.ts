import { get, set } from 'idb-keyval';

export type AIProvider = 'gemini' | 'openai' | 'claude';
export type AudioProvider = 'gemini' | 'elevenlabs' | 'google';

export interface UserSettings {
  selectedProvider: AIProvider;
  selectedModel?: string;
  selectedGeminiModel?: string;
  geminiKey: string;
  openaiKey: string;
  claudeKey: string;
  enableImageGen: boolean;
  // Audio & Voiceover Engine
  audioEnabled?: boolean;
  audioProvider?: AudioProvider;
  geminiVoice?: string;
  elevenLabsKey?: string;
  elevenLabsVoiceId?: string;
  googleVoiceName?: string;
}

export interface ProjectData {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  aspectRatio: string;
  bgStyle: string;
  bgColor: string;
  playbackSpeed: number;
  animationData: any | null;
  historyEntries: any[];
  historyIndex: number;
  chatMessages: any[];
  projectMemory: { facts: string[]; summary: string };
  uploadedImage?: string | null;
  activeAssetUrl?: string | null;
  voiceProvider?: AudioProvider;
  voiceId?: string;
  // Quality & Style (set at project creation, changeable later)
  qualityLevel?: 'low' | 'standard' | 'verified' | 'ultra';
  animationStyle?: string;
  customStyleDescription?: string;
  // Multi-Track Timeline & SFX
  sfxClips?: any[];
  voiceoverOffset?: number;
  // Multi-scene script continuation (persists incomplete generation across app restarts)
  pendingScriptPlan?: {
    title?: string;
    summary?: string;
    scenes: any[];
    nextSceneIndex: number;
    totalScenes: number;
    style?: string;
    styleDesc?: string;
    masterAudioUrl?: string;
  } | null;
}

const SETTINGS_KEY = 'animera_user_settings';
const PROJECTS_KEY = 'animera_projects_list';
const ACTIVE_PROJECT_ID_KEY = 'animera_active_project_id';

export const isPlaceholderApiKey = (key?: string): boolean => {
  if (!key) return true;
  const trimmed = key.trim();
  if (!trimmed) return true;
  return (
    trimmed === 'MY_GEMINI_API_KEY' ||
    trimmed === 'YOUR_GEMINI_API_KEY' ||
    trimmed === 'YOUR_API_KEY' ||
    trimmed.startsWith('YOUR_') ||
    trimmed.startsWith('REPLACE_') ||
    trimmed === 'undefined' ||
    trimmed === 'null'
  );
};

export const sanitizeUserApiKey = (key?: string): string => {
  if (!key || isPlaceholderApiKey(key)) return '';
  return key.trim();
};

export const getInitialSettings = (): UserSettings => {
  try {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const geminiKey = sanitizeUserApiKey(parsed.geminiKey);
        const openaiKey = sanitizeUserApiKey(parsed.openaiKey);
        const claudeKey = sanitizeUserApiKey(parsed.claudeKey);
        let selectedProvider: AIProvider = parsed.selectedProvider || 'gemini';

        if (selectedProvider === 'gemini' && !geminiKey) {
          if (openaiKey) selectedProvider = 'openai';
          else if (claudeKey) selectedProvider = 'claude';
        } else if (selectedProvider === 'openai' && !openaiKey) {
          if (geminiKey) selectedProvider = 'gemini';
          else if (claudeKey) selectedProvider = 'claude';
        } else if (selectedProvider === 'claude' && !claudeKey) {
          if (geminiKey) selectedProvider = 'gemini';
          else if (openaiKey) selectedProvider = 'openai';
        }

        const chosenModel = parsed.selectedModel || parsed.selectedGeminiModel || (
          selectedProvider === 'gemini' ? 'gemini-2.5-pro' : selectedProvider === 'openai' ? 'gpt-4o' : 'claude-opus-4-5'
        );

        return {
          selectedProvider,
          selectedModel: chosenModel,
          selectedGeminiModel: chosenModel,
          geminiKey,
          openaiKey,
          claudeKey,
          enableImageGen: parsed.enableImageGen === true,
          audioEnabled: parsed.audioEnabled !== undefined ? Boolean(parsed.audioEnabled) : true,
          audioProvider: parsed.audioProvider || 'gemini',
          geminiVoice: parsed.geminiVoice || 'Charon',
          elevenLabsKey: sanitizeUserApiKey(parsed.elevenLabsKey),
          elevenLabsVoiceId: parsed.elevenLabsVoiceId || 'pNInz6obpgDQGcFmaJgB', // Adam by default
          googleVoiceName: parsed.googleVoiceName || 'default',
        };
      }
    }
  } catch (err) {
    console.warn('Failed to parse settings from localStorage', err);
  }
  return {
    selectedProvider: 'gemini',
    selectedModel: 'gemini-2.5-pro',
    selectedGeminiModel: 'gemini-2.5-pro',
    geminiKey: '',
    openaiKey: '',
    claudeKey: '',
    enableImageGen: false,
    audioEnabled: true,
    audioProvider: 'gemini',
    geminiVoice: 'Charon',
    elevenLabsKey: '',
    elevenLabsVoiceId: 'pNInz6obpgDQGcFmaJgB',
    googleVoiceName: 'default',
  };
};

export const saveUserSettings = (settings: UserSettings) => {
  try {
    const cleaned: UserSettings = {
      ...settings,
      geminiKey: sanitizeUserApiKey(settings.geminiKey),
      openaiKey: sanitizeUserApiKey(settings.openaiKey),
      claudeKey: sanitizeUserApiKey(settings.claudeKey),
      elevenLabsKey: sanitizeUserApiKey(settings.elevenLabsKey),
      audioEnabled: settings.audioEnabled !== undefined ? settings.audioEnabled : true,
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(cleaned));
  } catch (err) {
    console.error('Failed to save settings to localStorage', err);
  }
};

export const getStoredProjects = async (): Promise<ProjectData[]> => {
  try {
    const list = await get(PROJECTS_KEY);
    if (Array.isArray(list)) {
      return list;
    }
    // Fallback to localStorage migration
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (raw) {
      const parsedList = JSON.parse(raw);
      if (Array.isArray(parsedList)) {
        await set(PROJECTS_KEY, parsedList); // Migrate
        localStorage.removeItem(PROJECTS_KEY); // Clear old
        return parsedList;
      }
    }
  } catch (err) {
    console.warn('Failed to parse projects list from idb/localStorage', err);
  }
  return [];
};

export const saveProjectToStorage = async (project: ProjectData) => {
  try {
    const projects = await getStoredProjects();
    const existingIndex = projects.findIndex((p) => p.id === project.id);
    const updatedProject = { ...project, updatedAt: Date.now() };

    let newProjects: ProjectData[];
    if (existingIndex >= 0) {
      newProjects = [...projects];
      newProjects[existingIndex] = updatedProject;
    } else {
      newProjects = [updatedProject, ...projects];
    }
    // Keep maximum 100 projects to avoid quota exhaustion (idb allows much more, but let's cap at 100)
    const trimmed = newProjects.slice(0, 100);
    await set(PROJECTS_KEY, trimmed);
  } catch (err) {
    console.error('Failed to save project to storage', err);
  }
};

export const deleteProjectFromStorage = async (id: string): Promise<ProjectData[]> => {
  try {
    const projects = await getStoredProjects();
    const filtered = projects.filter((p) => p.id !== id);
    await set(PROJECTS_KEY, filtered);
    return filtered;
  } catch (err) {
    console.error('Failed to delete project from storage', err);
    return [];
  }
};

export const renameProjectInStorage = async (id: string, newTitle: string): Promise<ProjectData[]> => {
  try {
    const projects = await getStoredProjects();
    const updated = projects.map((p) => (p.id === id ? { ...p, title: newTitle.trim(), updatedAt: Date.now() } : p));
    await set(PROJECTS_KEY, updated);
    return updated;
  } catch (err) {
    console.error('Failed to rename project in storage', err);
    return [];
  }
};

export const getActiveProjectId = (): string => {
  try {
    return localStorage.getItem(ACTIVE_PROJECT_ID_KEY) || '';
  } catch {
    return '';
  }
};

export const setActiveProjectId = (id: string) => {
  try {
    localStorage.setItem(ACTIVE_PROJECT_ID_KEY, id);
  } catch {}
};

export const createNewProjectTemplate = (title = 'Untitled Animation', style = 'motion-graphic'): ProjectData => {
  const id = `project-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    title,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    aspectRatio: '16:9',
    bgStyle: 'color',
    bgColor: '#0b0d16',
    playbackSpeed: 1,
    animationStyle: style,
    animationData: null,
    historyEntries: [],
    historyIndex: -1,
    chatMessages: [],
    projectMemory: { facts: [], summary: '' },
    uploadedImage: null,
  };
};
