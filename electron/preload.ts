import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('desktopApp', {
  isElectron: true,
  platform: process.platform,
  version: '1.0.0',

  // Legacy capture (kept for backward compat, no longer used by renderer)
  capturePageRect: (rect?: any) => ipcRenderer.invoke('capture-page-rect', rect),

  // TRUE offscreen renderer — pass animation HTML, get back file path
  renderAnimationOffscreen: (params: any) => ipcRenderer.invoke('render-animation-offscreen', params),

  // Cancel any active offscreen rendering job immediately
  cancelRender: () => ipcRenderer.invoke('cancel-render'),

  // Subscribe to per-frame progress updates from the main process
  onRenderProgress: (callback: (data: { frameIndex: number; totalFrames: number; percent: number }) => void) => {
    const handler = (_: any, data: any) => callback(data);
    ipcRenderer.on('render-progress', handler);
    // Return an unsubscribe function
    return () => ipcRenderer.removeListener('render-progress', handler);
  },

  // ── Blender EEVEE Render ──────────────────────────────────────────────────
  blenderCheck: () => ipcRenderer.invoke('blender-check'),
  blenderRender: (params: any) => ipcRenderer.invoke('blender-render', params),
  onBlenderProgress: (callback: (data: { log: string }) => void) => {
    const handler = (_: any, data: any) => callback(data);
    ipcRenderer.on('blender-render-progress', handler);
    return () => ipcRenderer.removeListener('blender-render-progress', handler);
  },
});
