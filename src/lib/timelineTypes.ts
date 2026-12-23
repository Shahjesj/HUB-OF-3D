export interface TimelineSfxClip {
  id: string;
  name: string;
  startTime: number;    // Start time in seconds on timeline
  duration: number;     // Duration in seconds
  audioUrl: string;     // URL or data URL
  volume: number;       // 0 to 1
  source: 'openverse' | 'synth' | 'custom';
  creator?: string;
  license?: string;
}

export interface TimelineVoiceoverTrack {
  enabled: boolean;
  offset: number;       // Start time offset in seconds (can be dragged!)
  duration: number;     // Audio duration in seconds
  volume: number;       // 0 to 1
  audioUrl?: string;
  label?: string;
}

export interface TimelineSceneItem {
  index: number;
  duration: number;     // In seconds
  startTime: number;    // Accumulated start time
  endTime: number;      // Accumulated end time
  name: string;
  html?: string;
}
