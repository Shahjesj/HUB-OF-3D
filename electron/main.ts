import { app, BrowserWindow, shell, Menu, ipcMain, dialog } from 'electron';
import path from 'path';
import fs from 'fs';
import http from 'http';
import os from 'os';
import { spawn } from 'child_process';
import { startServer } from './server';

function resolveFfmpegPath(): string {
  const possiblePaths = [
    path.join(process.resourcesPath, 'ffmpeg', 'ffmpeg.exe'),
    path.join(__dirname, '../build/ffmpeg', 'ffmpeg.exe'),
    path.join(app.getAppPath(), 'build/ffmpeg', 'ffmpeg.exe'),
    'C:\\Python313\\Lib\\ffmpeg-N-119410-g33d0d1c672-win64-gpl-shared\\bin\\ffmpeg.exe',
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) return p;
  }
  return 'ffmpeg';
}

let mainWindow: BrowserWindow | null = null;
let embeddedServer: http.Server | null = null;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function resolveDistPath(): string {
  // Check typical packaged vs development layout (process.resourcesPath first for extraResources)
  const possiblePaths = [
    path.join(process.resourcesPath, 'dist'),
    path.join(__dirname, '../dist'),
    path.join(__dirname, 'dist'),
    path.join(app.getAppPath(), 'dist'),
    path.join(process.resourcesPath, 'app.asar/dist'),
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p) && fs.existsSync(path.join(p, 'index.html'))) {
      return p;
    }
  }

  // Fallback to app path dist
  return path.join(app.getAppPath(), 'dist');
}

function resolveIconPath(): string {
  const possibleIcons = [
    path.join(__dirname, '../build/icon.ico'),
    path.join(__dirname, '../build/icon.png'),
    path.join(__dirname, '../public/icon.png'),
    path.join(app.getAppPath(), 'build/icon.png'),
  ];
  for (const ic of possibleIcons) {
    if (fs.existsSync(ic)) return ic;
  }
  return '';
}

async function createWindow() {
  const iconPath = resolveIconPath();

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'Animera Motion Studio',
    icon: iconPath || undefined,
    backgroundColor: '#09090b',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      spellcheck: false,
    },
    show: false,
  });

  mainWindow.webContents.on('console-message', (_event, level, message, line, sourceId) => {
    console.log(`[RENDERER CONSOLE ${level}]: ${message} (${sourceId}:${line})`);
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    console.error(`[DID FAIL LOAD]: ${errorCode} - ${errorDescription} at ${validatedURL}`);
  });

  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    console.error(`[RENDER PROCESS GONE]:`, details);
  });

  // Once ready, show window smoothly
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  // Handle external links (open in system default browser)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Determine target URL
  if (isDev && process.env.ELECTRON_DEV_URL) {
    console.log(`Connecting to dev server at ${process.env.ELECTRON_DEV_URL}`);
    await mainWindow.loadURL(process.env.ELECTRON_DEV_URL);
  } else {
    try {
      const distPath = resolveDistPath();
      console.log(`Starting embedded server for dist: ${distPath}`);
      const { port, server } = await startServer(distPath, 3000);
      embeddedServer = server;
      await mainWindow.loadURL(`http://127.0.0.1:${port}`);
    } catch (err) {
      console.error('Failed to start embedded server:', err);
      // Fallback: try loading file directly if server failed
      const distPath = resolveDistPath();
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        await mainWindow.loadFile(indexPath);
      }
    }
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Single instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    ipcMain.handle('capture-page-rect', async (_event, rect) => {
      if (!mainWindow) return null;
      try {
        const img = await mainWindow.webContents.capturePage(rect || undefined);
        return img.toDataURL();
      } catch {
        return null;
      }
    });

    // ─── ACTIVE RENDER JOB & CANCELLATION STATE ──────────────────────────────
    interface ActiveRenderJob {
      renderWin: BrowserWindow | null;
      ffmpegProc: any | null;
      tempDir: string | null;
      isAborted: boolean;
    }

    let activeRenderJob: ActiveRenderJob | null = null;

    ipcMain.handle('cancel-render', async () => {
      console.log('[Animera Renderer] cancel-render invoked by client');
      if (activeRenderJob) {
        activeRenderJob.isAborted = true;
        if (activeRenderJob.ffmpegProc) {
          try {
            activeRenderJob.ffmpegProc.kill('SIGKILL');
          } catch {}
          activeRenderJob.ffmpegProc = null;
        }
        if (activeRenderJob.renderWin && !activeRenderJob.renderWin.isDestroyed()) {
          try {
            activeRenderJob.renderWin.webContents.debugger.detach();
          } catch {}
          try {
            activeRenderJob.renderWin.destroy();
          } catch {}
          activeRenderJob.renderWin = null;
        }
        if (activeRenderJob.tempDir) {
          try {
            fs.rmSync(activeRenderJob.tempDir, { recursive: true, force: true });
          } catch {}
          activeRenderJob.tempDir = null;
        }
        activeRenderJob = null;
        return { canceled: true };
      }
      return { canceled: true };
    });

    // ─── TRUE OFFSCREEN RENDERER (Hardware Accelerated, Fast & Accurate) ───────
    ipcMain.handle('render-animation-offscreen', async (_event, params: {
      animationHtml: string;   // Full self-contained HTML document string
      fps: number;
      totalFrames: number;
      renderWidth?: number;
      renderHeight?: number;
      outputWidth?: number;
      outputHeight?: number;
      width?: number;
      height?: number;
      transparent: boolean;
      format: 'mp4' | 'webm';
      filename?: string;
      audioDataUrl?: string;
    }) => {
      const {
        animationHtml,
        fps = 30,
        totalFrames,
        renderWidth,
        renderHeight,
        outputWidth,
        outputHeight,
        width,
        height,
        transparent,
        format = 'mp4',
        filename,
        audioDataUrl,
      } = params;

      // Exact render dimensions matching the requested aspect ratio without OS clipping
      const captureW = renderWidth || width || 1280;
      const captureH = renderHeight || height || 720;
      const finalW = outputWidth || 1920;
      const finalH = outputHeight || 1080;

      const ffmpegBin = resolveFfmpegPath();
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'animera-render-'));

      // Register active job for instant cancellation
      activeRenderJob = {
        renderWin: null,
        ffmpegProc: null,
        tempDir,
        isAborted: false,
      };

      // Determine default extension based on transparent flag and requested format
      let defaultExt = format;
      if (transparent) {
        defaultExt = format === 'webm' ? 'webm' : 'mov';
      }
      const outFileName = filename || `animera-motion-${Date.now()}.${defaultExt}`;
      const defaultSavePath = path.join(app.getPath('downloads'), outFileName);
      let finalOutputPath = defaultSavePath;

      if (mainWindow) {
        const saveResult = await dialog.showSaveDialog(mainWindow, {
          title: 'Save Rendered Video',
          defaultPath: defaultSavePath,
          filters: transparent
            ? [
                { name: 'Transparent QuickTime MOV (ProRes 4444 / Premiere / DaVinci)', extensions: ['mov'] },
                { name: 'Transparent WebM Video (VP9 with Alpha)', extensions: ['webm'] },
                { name: 'Standard MP4 Video (No Alpha)', extensions: ['mp4'] }
              ]
            : [
                { name: 'MP4 Video (H.264 High Quality)', extensions: ['mp4'] },
                { name: 'WebM Video', extensions: ['webm'] },
                { name: 'QuickTime Video', extensions: ['mov'] }
              ]
        });
        if (saveResult.canceled || !saveResult.filePath) {
          activeRenderJob = null;
          try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
          return { canceled: true };
        }
        finalOutputPath = saveResult.filePath;
      }

      if (activeRenderJob.isAborted) {
        activeRenderJob = null;
        try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
        return { canceled: true };
      }

      // Write animation HTML to a temp file so the offscreen window can load it via file://
      const htmlTempFile = path.join(tempDir, 'animation.html');
      let audioTempFile: string | null = null;
      if (typeof audioDataUrl === 'string' && audioDataUrl.startsWith('data:audio/wav;base64,')) {
        audioTempFile = path.join(tempDir, 'mix.wav');
        fs.writeFileSync(audioTempFile, Buffer.from(audioDataUrl.slice('data:audio/wav;base64,'.length), 'base64'));
      }

      // CRITICAL: Patch the HTML so the offscreen window starts paused at time 0
      // The animation HTML from getIframeDoc() contains the preview's play state.
      // We need to override it to start paused so we can seek frame-by-frame.
      let patchedHtml = animationHtml;

      // Force animation-play-state to paused everywhere
      patchedHtml = patchedHtml
        .replace(/animation-play-state:\s*running/gi, 'animation-play-state: paused');

      // Force the embedded timeline controller to start paused
      // Replace the isPlaying initialization to always be false for rendering
      patchedHtml = patchedHtml
        .replace(/let isPlaying = true;/g, 'let isPlaying = false;');

      // Inject a render-mode flag the embedded script can detect
      patchedHtml = patchedHtml.replace(
        '<script>',
        '<script>window.__ANIMERA_RENDER_MODE__ = true;</script>\n<script>',
      );

      fs.writeFileSync(htmlTempFile, patchedHtml, 'utf8');

      // Create render window at EXACT capture resolution matching the target aspect ratio
      const renderWin = new BrowserWindow({
        width: captureW,
        height: captureH,
        useContentSize: true,
        enableLargerThanScreen: true,
        show: false,
        frame: false,
        transparent,
        backgroundColor: transparent ? '#00000000' : '#030712',
        webPreferences: {
          offscreen: true,                // TRUE offscreen rendering — fast & isolated
          backgroundThrottling: false,    // CRITICAL: prevents Chromium from throttling
          nodeIntegration: false,
          contextIsolation: true,
          webSecurity: false,
        },
      });

      activeRenderJob.renderWin = renderWin;

      // Set the frame rate for offscreen painting
      renderWin.webContents.setFrameRate(fps);

      try {
        await renderWin.loadFile(htmlTempFile);

        if (activeRenderJob.isAborted) return { canceled: true };

        // Wait for the page to fully load and settle (fonts, layout, etc.) with timeout fallback
        await renderWin.webContents.executeJavaScript(`
          new Promise((resolve) => {
            const timer = setTimeout(resolve, 400);
            Promise.all([
              document.fonts ? document.fonts.ready : Promise.resolve(),
              new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))),
            ]).then(() => {
              clearTimeout(timer);
              resolve();
            }).catch(() => {
              clearTimeout(timer);
              resolve();
            });
          });
        `);

        if (activeRenderJob.isAborted) return { canceled: true };

        // Detect if this is a map animation scene
        const hasMapController = await renderWin.webContents.executeJavaScript(`
          !!(window._animeraTimelineController || window._animeraMap || window._animeraMapControllers)
        `);

        // If map animation, wait for map tiles and style to fully settle
        if (hasMapController) {
          console.log('[Animera Renderer] Map animation detected — waiting for map style and initial tiles...');
          await renderWin.webContents.executeJavaScript(`
            new Promise((resolve) => {
              // Immediately resize map to fill the exact render viewport
              if (window._animeraMap && typeof window._animeraMap.resize === 'function') {
                try { window._animeraMap.resize(); } catch(e) {}
              }
              if (window._animeraMapControllers) {
                for (const id of Object.keys(window._animeraMapControllers)) {
                  if (window._animeraMapControllers[id]?.resize) {
                    try { window._animeraMapControllers[id].resize(); } catch(e) {}
                  }
                }
              }
              if (typeof window.__animeraSeek === 'function') {
                try { window.__animeraSeek(0); } catch (e) {}
              }

              const start = Date.now();
              const checkMaps = () => {
                let allLoaded = true;
                if (window._animeraMap && !window._animeraMap.loaded()) {
                  allLoaded = false;
                }
                if (allLoaded || Date.now() - start > 4000) {
                  if (window._animeraMap && typeof window._animeraMap.resize === 'function') {
                    try { window._animeraMap.resize(); } catch(e) {}
                  }
                  if (typeof window.__animeraSeek === 'function') {
                    try { window.__animeraSeek(0); } catch (e) {}
                  }
                  resolve();
                } else {
                  setTimeout(checkMaps, 60);
                }
              };
              checkMaps();
            });
          `);
        }

        // Calculate the total duration from the embedded timeline
        const reportedDuration = await renderWin.webContents.executeJavaScript(`
          (() => {
            const anims = document.getAnimations({ subtree: true });
            let maxDur = 0;
            for (const a of anims) {
              try {
                const t = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
                if (!t || t.iterations === Infinity) continue;
                const d = Number(t.duration) || 0;
                const delay = Number(t.delay) || 0;
                const iterations = Number(t.iterations || 1);
                if (Number.isFinite(d) && d > 0) {
                  maxDur = Math.max(maxDur, (delay + d * iterations) / 1000);
                }
              } catch {}
            }
            return maxDur;
          })();
        `);

        const effectiveDuration = totalFrames / fps;
        console.log(`[Animera Renderer] Starting frame capture: ${totalFrames} frames @ ${fps}fps → ${captureW}×${captureH} (duration: ${effectiveDuration}s, CSS anim duration: ${reportedDuration}s)`);

        // ─── FRAME CAPTURE LOOP ────────────────────────────────────────────────
        for (let frameIndex = 0; frameIndex < totalFrames; frameIndex++) {
          if (activeRenderJob?.isAborted) {
            console.log('[Animera Renderer] Capture aborted at frame ' + frameIndex);
            return { canceled: true };
          }

          const frameSec = frameIndex / fps;

          // Use window.__animeraSeek to drive the embedded timeline controller synchronously.
          // This properly handles multi-scene animations, map controllers, and CSS animations.
          await renderWin.webContents.executeJavaScript(`
            new Promise((resolve) => {
              const targetSec = ${frameSec};

              // 1) Direct synchronous seek if available
              if (typeof window.__animeraSeek === 'function') {
                try { window.__animeraSeek(targetSec); } catch (e) {}
              } else {
                window.postMessage({ type: 'ANIMERA_SEEK', time: targetSec }, '*');
              }

              // 2) Directly seek all CSS animations as a safety net
              try {
                const anims = document.getAnimations({ subtree: true });
                const targetMs = targetSec * 1000;
                anims.forEach(a => {
                  try {
                    a.pause();
                    a.currentTime = targetMs;
                  } catch(e) {}
                });
              } catch(e) {}

              // 3) Timeout fallback so RAF never hangs indefinitely (e.g. background throttling)
              const timer = setTimeout(resolve, 16);
              requestAnimationFrame(() => {
                clearTimeout(timer);
                resolve();
              });
            });
          `);

          if (activeRenderJob?.isAborted) return { canceled: true };

          // Capture the frame using capturePage() at exact capture resolution
          const nativeImage = await renderWin.webContents.capturePage({
            x: 0,
            y: 0,
            width: captureW,
            height: captureH,
          });

          const pngBuffer = nativeImage.toPNG();
          const framePath = path.join(tempDir, `frame_${String(frameIndex).padStart(6, '0')}.png`);
          fs.writeFileSync(framePath, pngBuffer);

          // Report progress back to renderer
          const percent = Math.round(((frameIndex + 1) / totalFrames) * 85);
          _event.sender.send('render-progress', {
            frameIndex,
            totalFrames,
            percent,
          });
        }

        if (activeRenderJob?.isAborted) return { canceled: true };

        console.log(`[Animera Renderer] All ${totalFrames} frames captured. Running fast FFmpeg encode to ${finalW}x${finalH}...`);
        _event.sender.send('render-progress', { frameIndex: totalFrames, totalFrames, percent: 88 });

        const inputPattern = path.join(tempDir, 'frame_%06d.png');
        const chosenExt = path.extname(finalOutputPath).toLowerCase();
        let ffmpegArgs: string[];

        const safeOutW = finalW % 2 === 0 ? finalW : finalW - 1;
        const safeOutH = finalH % 2 === 0 ? finalH : finalH - 1;
        const scaleFilter = `scale=${safeOutW}:${safeOutH}:flags=lanczos`;

        if (transparent && chosenExt === '.mov') {
          // Apple ProRes 4444 with full 10-bit alpha channel scaled to target output
          ffmpegArgs = [
            '-y',
            '-framerate', String(fps),
            '-i', inputPattern,
            '-vf', scaleFilter,
            '-c:v', 'prores_ks',
            '-profile:v', '4',
            '-pix_fmt', 'yuva444p10le',
            ...(audioTempFile ? ['-i', audioTempFile, '-af', 'apad', '-c:a', 'pcm_s16le', '-shortest'] : []),
            finalOutputPath,
          ];
        } else if (transparent && chosenExt === '.webm') {
          // Fast VP9 with alpha channel using multi-threading & realtime deadline
          ffmpegArgs = [
            '-y',
            '-framerate', String(fps),
            '-i', inputPattern,
            '-vf', scaleFilter,
            '-c:v', 'libvpx-vp9',
            '-pix_fmt', 'yuva420p',
            '-auto-alt-ref', '0',
            '-b:v', '0',
            '-crf', '20',
            '-deadline', 'realtime',
            '-cpu-used', '4',
            '-row-mt', '1',
            ...(audioTempFile ? ['-i', audioTempFile, '-af', 'apad', '-c:a', 'libopus', '-b:a', '192k', '-shortest'] : []),
            finalOutputPath,
          ];
        } else if (chosenExt === '.webm') {
          ffmpegArgs = [
            '-y',
            '-framerate', String(fps),
            '-i', inputPattern,
            '-vf', scaleFilter,
            '-c:v', 'libvpx-vp9',
            '-pix_fmt', 'yuv420p',
            '-deadline', 'realtime',
            '-cpu-used', '4',
            '-row-mt', '1',
            ...(audioTempFile ? ['-i', audioTempFile, '-af', 'apad', '-c:a', 'libopus', '-b:a', '192k', '-shortest'] : []),
            finalOutputPath,
          ];
        } else {
          // Fast H.264 MP4 with preset 'ultrafast' — crisp 1080p output matching preview
          ffmpegArgs = [
            '-y',
            '-framerate', String(fps),
            '-i', inputPattern,
            '-vf', scaleFilter,
            '-c:v', 'libx264',
            '-preset', 'ultrafast',
            '-tune', 'animation',
            '-crf', '18',
            '-pix_fmt', 'yuv420p',
            '-movflags', '+faststart',
            ...(audioTempFile ? ['-i', audioTempFile, '-af', 'apad', '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []),
            finalOutputPath,
          ];
        }

        console.log(`[Animera Renderer] FFmpeg: ${ffmpegBin} ${ffmpegArgs.join(' ')}`);

        await new Promise<void>((resolve, reject) => {
          if (activeRenderJob?.isAborted) {
            reject(new Error('Render canceled'));
            return;
          }
          const proc = spawn(ffmpegBin, ffmpegArgs, { windowsHide: true });
          if (activeRenderJob) activeRenderJob.ffmpegProc = proc;

          let stderr = '';
          proc.stderr.on('data', (d: Buffer) => { stderr += d.toString(); });
          proc.on('close', (code: number | null) => {
            if (activeRenderJob?.isAborted) {
              reject(new Error('Render canceled'));
            } else if (code === 0) {
              resolve();
            } else {
              reject(new Error(`FFmpeg error (code ${code}): ${stderr.slice(-800)}`));
            }
          });
          proc.on('error', reject);
        });

        _event.sender.send('render-progress', { frameIndex: totalFrames, totalFrames, percent: 100 });
        console.log(`[Animera Renderer] Complete → ${finalOutputPath}`);
        return { success: true, filePath: finalOutputPath };

      } catch (err: any) {
        console.error('[Animera Renderer FATAL ERROR]:', err);
        return { success: false, error: err?.message || String(err) };
      } finally {
        if (renderWin && !renderWin.isDestroyed()) {
          try { renderWin.destroy(); } catch {}
        }
        try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
        activeRenderJob = null;
      }
    });

    // Custom application menu or subtle native menu
    Menu.setApplicationMenu(null);
    await createWindow();

    // ── Blender Headless Render IPC ─────────────────────────────────────────
    ipcMain.handle('blender-render', async (_event, params: {
      heroObjectName: string;
      description: string;
      fps: number;
      width: number;
      height: number;
      totalFrames: number;
    }) => {
      const blenderPaths = [
        'C:\\Program Files\\Blender Foundation\\Blender 4.4\\blender.exe',
        'C:\\Program Files\\Blender Foundation\\Blender 4.3\\blender.exe',
        'C:\\Program Files\\Blender Foundation\\Blender 4.2\\blender.exe',
        'C:\\Program Files\\Blender Foundation\\Blender 4.1\\blender.exe',
        'C:\\Program Files\\Blender Foundation\\Blender 4.0\\blender.exe',
        path.join(process.resourcesPath, 'blender', 'blender.exe'),
      ];

      let blenderExe: string | null = null;
      for (const p of blenderPaths) {
        if (fs.existsSync(p)) { blenderExe = p; break; }
      }

      if (!blenderExe) {
        return { success: false, error: 'Blender 4.x not found. Install Blender from blender.org to use EEVEE renders.' };
      }

      // Show save dialog for output video
      const saveResult = await dialog.showSaveDialog(mainWindow, {
        title: 'Save Blender EEVEE Render',
        defaultPath: path.join(app.getPath('videos'), 'animera-blender-render.mp4'),
        filters: [{ name: 'MP4 Video', extensions: ['mp4'] }],
      });

      if (saveResult.canceled || !saveResult.filePath) {
        return { success: false, canceled: true };
      }

      const outputPath = saveResult.filePath;
      const tempDir = fs.mkdtempSync(path.join(app.getPath('temp'), 'animera-blender-'));
      const scriptPath = path.join(tempDir, 'scene.py');

      // Generate Blender Python script
      const pythonScript = `
import bpy
import math

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.render.resolution_x = ${params.width}
scene.render.resolution_y = ${params.height}
scene.render.fps = ${params.fps}
scene.frame_start = 1
scene.frame_end = ${params.totalFrames}
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'HIGH'
scene.render.filepath = r"${outputPath.replace(/\\/g, '\\\\')}"

world = bpy.data.worlds.new("AnimWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.039, 0.086, 0.157, 1.0)
    bg.inputs[1].default_value = 0.5

bpy.ops.mesh.primitive_plane_add(size=80, location=(0,0,0))
floor = bpy.context.active_object
floor.name = "GridFloor"

bpy.ops.mesh.primitive_cylinder_add(radius=0.9, depth=2.4, location=(0,0,1.2))
hero = bpy.context.active_object
hero.name = "HeroObject"
mat = bpy.data.materials.new("HeroMat")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs['Base Color'].default_value = (0.055, 0.647, 0.914, 1.0)
    bsdf.inputs['Roughness'].default_value = 0.25
hero.data.materials.append(mat)

hero.rotation_euler = (0,0,0)
hero.keyframe_insert(data_path="rotation_euler", frame=1)
hero.rotation_euler = (0,0,math.radians(180))
hero.keyframe_insert(data_path="rotation_euler", frame=${params.totalFrames})

bpy.ops.object.light_add(type='SUN', location=(5,-5,8))
bpy.context.active_object.data.energy = 3.5
bpy.ops.object.light_add(type='POINT', location=(-6,-4,4))
bpy.context.active_object.data.energy = 180.0
bpy.context.active_object.data.color = (0.3, 0.6, 1.0)
bpy.ops.object.light_add(type='POINT', location=(0,6,5))
bpy.context.active_object.data.energy = 220.0
bpy.context.active_object.data.color = (0.0, 0.8, 1.0)

bpy.ops.object.camera_add(location=(3.5,-6.5,3.8), rotation=(math.radians(65),0,math.radians(28)))
scene.camera = bpy.context.active_object

bpy.ops.render.render(animation=True)
print("ANIMERA_BLENDER_DONE")
`;

      fs.writeFileSync(scriptPath, pythonScript);

      return new Promise((resolve) => {
        const child = spawn(blenderExe!, ['--background', '--python', scriptPath], { windowsHide: true });
        let log = '';
        child.stdout.on('data', (d) => {
          log += d.toString();
          _event.sender.send('blender-render-progress', { log: d.toString() });
        });
        child.stderr.on('data', (d) => {
          _event.sender.send('blender-render-progress', { log: d.toString() });
        });
        child.on('close', (code) => {
          try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
          if (code === 0 && fs.existsSync(outputPath)) {
            resolve({ success: true, filePath: outputPath });
          } else {
            resolve({ success: false, error: `Blender exited with code ${code}` });
          }
        });
        child.on('error', (err) => {
          resolve({ success: false, error: err.message });
        });
      });
    });

    ipcMain.handle('blender-check', async () => {
      const blenderPaths = [
        'C:\\Program Files\\Blender Foundation\\Blender 4.4\\blender.exe',
        'C:\\Program Files\\Blender Foundation\\Blender 4.3\\blender.exe',
        'C:\\Program Files\\Blender Foundation\\Blender 4.2\\blender.exe',
      ];
      for (const p of blenderPaths) {
        if (fs.existsSync(p)) return { available: true, path: p };
      }
      return { available: false };
    });

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });
}

app.on('window-all-closed', () => {
  if (embeddedServer) {
    try {
      embeddedServer.close();
    } catch {
      // Ignore
    }
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (embeddedServer) {
    try {
      embeddedServer.close();
    } catch {
      // Ignore
    }
  }
});
