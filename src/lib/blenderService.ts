import { spawn } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Motion Man Blender Integration Service
 * Detects local or bundled Blender 4.4+ installation,
 * generates deterministic Python automation scripts,
 * and renders cinematic 3D scenes via background headless CLI.
 */

export interface BlenderRenderJob {
  sceneId: string;
  scriptContent: string;
  outputDirectory: string;
  startFrame?: number;
  endFrame?: number;
  fps?: number;
  resolution?: [number, number];
  renderEngine?: 'BLENDER_EEVEE_NEXT' | 'CYCLES';
}

export interface BlenderRenderResult {
  success: boolean;
  outputPath?: string;
  framesRendered?: number;
  error?: string;
  durationMs?: number;
}

export class BlenderService {
  private static cachedBlenderPath: string | null = null;

  /**
   * Find Blender executable across standard install paths and app bundle
   */
  public static findBlenderExecutable(): string | null {
    if (this.cachedBlenderPath && fs.existsSync(this.cachedBlenderPath)) {
      return this.cachedBlenderPath;
    }

    const possiblePaths: string[] = [
      // Standard Windows paths
      'C:\\Program Files\\Blender Foundation\\Blender 4.4\\blender.exe',
      'C:\\Program Files\\Blender Foundation\\Blender 4.3\\blender.exe',
      'C:\\Program Files\\Blender Foundation\\Blender 4.2\\blender.exe',
      'C:\\Program Files\\Blender Foundation\\Blender 4.1\\blender.exe',
      'C:\\Program Files\\Blender Foundation\\Blender 4.0\\blender.exe',
      // Bundled in build / extraResources directory
      path.join(process.cwd(), 'build', 'blender', 'blender.exe'),
      path.join(process.cwd(), 'blender', 'blender.exe'),
    ];

    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        this.cachedBlenderPath = p;
        return p;
      }
    }

    return null;
  }

  public static isAvailable(): boolean {
    return this.findBlenderExecutable() !== null;
  }

  /**
   * Generates a Python script tailored for Blender to build
   * Zagd-style 3D Informational or Rick's Clips 3D Cartoon scenes
   */
  public static generateZagdInformationalPythonScript(params: {
    heroObjectName: string;
    description: string;
    outputPath: string;
    totalFrames: number;
    fps: number;
    width: number;
    height: number;
  }): string {
    return `
import bpy
import math
import os

# Reset scene to clean slate
bpy.ops.wm.read_factory_settings(use_empty=True)

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT' if hasattr(bpy.types.RenderSettings, 'engine') else 'BLENDER_EEVEE'
scene.render.resolution_x = ${params.width}
scene.render.resolution_y = ${params.height}
scene.render.fps = ${params.fps}
scene.frame_start = 1
scene.frame_end = ${params.totalFrames}
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'HIGH'
scene.render.filepath = r"${params.outputPath}"

# World background: Deep Navy
world = bpy.data.worlds.new("ZagdWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.039, 0.086, 0.157, 1.0) # #0a1628
    bg.inputs[1].default_value = 0.5

# Infinite Grid Floor
bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0))
floor = bpy.context.active_object
floor.name = "GridFloor"
mat_floor = bpy.data.materials.new("FloorMat")
mat_floor.use_nodes = True
bsdf_floor = mat_floor.node_tree.nodes.get("Principled BSDF")
if bsdf_floor:
    bsdf_floor.inputs['Base Color'].default_value = (0.051, 0.118, 0.227, 1.0) # #0d1e3a
    bsdf_floor.inputs['Roughness'].default_value = 0.8
floor.data.materials.append(mat_floor)

# Hero Object in Center (Zagd Style)
bpy.ops.mesh.primitive_cylinder_add(radius=0.9, depth=2.4, location=(0, 0, 1.2))
hero = bpy.context.active_object
hero.name = "HeroObject"
mat_hero = bpy.data.materials.new("HeroMat")
mat_hero.use_nodes = True
bsdf_hero = mat_hero.node_tree.nodes.get("Principled BSDF")
if bsdf_hero:
    bsdf_hero.inputs['Base Color'].default_value = (0.055, 0.647, 0.914, 1.0) # Electric blue
    bsdf_hero.inputs['Roughness'].default_value = 0.25
hero.data.materials.append(mat_hero)

# Hero Assembly & Orbit Animation
hero.rotation_euler = (0, 0, 0)
hero.keyframe_insert(data_path="rotation_euler", frame=1)
hero.rotation_euler = (0, 0, math.radians(180))
hero.keyframe_insert(data_path="rotation_euler", frame=${params.totalFrames})

# 3-Point Studio Lighting
# Key Light
bpy.ops.object.light_add(type='SUN', location=(5, -5, 8))
key = bpy.context.active_object
key.data.energy = 3.5
key.data.color = (1.0, 0.98, 0.94)

# Blue Fill
bpy.ops.object.light_add(type='POINT', location=(-6, -4, 4))
fill = bpy.context.active_object
fill.data.energy = 180.0
fill.data.color = (0.3, 0.6, 1.0)

# Cyan Rim / Back Light
bpy.ops.object.light_add(type='POINT', location=(0, 6, 5))
rim = bpy.context.active_object
rim.data.energy = 220.0
rim.data.color = (0.0, 0.8, 1.0)

# Camera Setup
bpy.ops.object.camera_add(location=(3.5, -6.5, 3.8), rotation=(math.radians(65), 0, math.radians(28)))
cam = bpy.context.active_object
scene.camera = cam

# Render
bpy.ops.render.render(animation=True)
`;
  }

  /**
   * Execute headless Blender render pass
   */
  public static async executeHeadlessRender(
    scriptPath: string,
    onProgress?: (logLine: string) => void
  ): Promise<BlenderRenderResult> {
    const blenderExe = this.findBlenderExecutable();
    if (!blenderExe) {
      return {
        success: false,
        error: 'Blender executable not found on system. Please ensure Blender 4.x is installed.',
      };
    }

    const startTime = Date.now();

    return new Promise((resolve) => {
      // Run: blender.exe --background --python script.py
      const child = spawn(blenderExe, ['--background', '--python', scriptPath], {
        windowsHide: true,
      });

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        const str = data.toString();
        stdout += str;
        if (onProgress) {
          onProgress(str);
        }
      });

      child.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        const durationMs = Date.now() - startTime;
        if (code === 0) {
          resolve({
            success: true,
            durationMs,
          });
        } else {
          resolve({
            success: false,
            error: stderr || stdout || `Blender exited with code ${code}`,
            durationMs,
          });
        }
      });

      child.on('error', (err) => {
        resolve({
          success: false,
          error: err.message,
          durationMs: Date.now() - startTime,
        });
      });
    });
  }
}
