/**
 * Motion Man — 3D Cartoon Studio Engine (Three.js)
 * Faithfully recreates the Rick's Clips / Ifology viral 3D shorts style:
 *   - Egg/oval body characters (NOT capsule/pill)
 *   - Thin stick-like arms & legs with tiny ball hands/feet
 *   - Large round head with big circular eyes
 *   - Rich warm-toned cel-shaded 3D environments
 *   - Dynamic camera choreography & timed captions
 */

export interface CharacterConfig {
  id: string;
  name?: string;
  bodyType?: 'egg' | 'chibi' | 'tall' | 'stocky' | 'round';
  skinColor?: string;
  clothingColor?: string;
  pantsColor?: string;
  shoeColor?: string;
  outfit?: 'casual' | 'suit' | 'doctor' | 'clerk' | 'king' | 'armor' | 'hoodie' | 'pirate' | 'astronaut' | 'chef' | 'wizard' | 'ninja' | 'athlete';
  headwear?: 'none' | 'hair_slick' | 'hair_round' | 'hair_brown' | 'crown' | 'bucket_hat' | 'cap' | 'soldier_helmet' | 'glasses' | 'wizard_hat' | 'pirate_hat' | 'chef_hat' | 'afro' | 'mohawk';
  handProp?: 'none' | 'spear' | 'lottery_ticket' | 'hammer' | 'coffee_mug' | 'map_pin' | 'phone' | 'sword' | 'book' | 'torch' | 'briefcase';
  emotion?: 'neutral' | 'happy' | 'surprised' | 'angry' | 'sad' | 'thinking' | 'smug';
  facialHair?: 'none' | 'mustache' | 'beard';
  hasGlasses?: boolean;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  action?: 'idle' | 'walk' | 'talk' | 'point' | 'hold_prop' | 'wave' | 'jump' | 'dance' | 'celebrate' | 'think' | 'run' | 'react';
}

export interface EnvironmentConfig {
  preset:
    | 'convenience_store'
    | 'war_room'
    | 'battlefield_meadow'
    | 'doctor_clinic'
    | 'graveyard_church'
    | 'bank_cheese_vault'
    | 'office_cubicle'
    | 'city_rooftop'
    | 'ancient_temple'
    | 'space_station'
    | 'volcano_lair'
    | 'cozy_cafe'
    | 'sports_stadium'
    | 'forest_clearing'
    | 'neon_cyberpunk_alley'
    | 'royal_throne_room'
    | 'prison_cell'
    | 'courtroom'
    | 'kitchen'
    | 'custom';
  floorColor?: string;
  wallColor?: string;
  lightingMood?: 'daylight' | 'cozy_interior' | 'dramatic_night' | 'fluorescent' | 'sunset' | 'golden_hour' | 'neon_club' | 'underwater' | 'volcano';
  fogDensity?: number;
  fogColor?: string;
  customProps?: Array<{
    type: 'box' | 'cylinder' | 'sphere' | 'table' | 'chair' | 'monitor' | 'shelf';
    position: [number, number, number];
    size?: [number, number, number];
    color?: string;
  }>;
}

export interface CameraBeat {
  startTime: number;
  endTime: number;
  startPos: [number, number, number];
  endPos: [number, number, number];
  startLookAt: [number, number, number];
  endLookAt: [number, number, number];
  fov?: number;
  easing?: 'linear' | 'easeInOut' | 'snap' | 'overshoot';
  shake?: boolean;
}

export interface ThreeSceneDescriptor {
  duration: number;
  aspectRatio: string;
  styleId?: string;
  voiceoverText?: string;
  audioProvider?: 'google' | 'elevenlabs';
  characters: CharacterConfig[];
  environment: EnvironmentConfig;
  cameraPath: CameraBeat[];
  captionWords?: Array<{ word: string; start: number; end: number }>;
  transitionIn?: 'none' | 'fade' | 'zoom_in' | 'slide_up';
  particles?: Array<{ type: 'dust' | 'sparkles' | 'snow' | 'confetti' | 'fire_embers'; position: [number, number, number]; count: number }>;
}

const tuple3 = (value: unknown, fallback: [number, number, number]): [number, number, number] => {
  if (!Array.isArray(value) || value.length < 3) return fallback;
  const result = value.slice(0, 3).map(Number);
  return result.every(Number.isFinite) ? result as [number, number, number] : fallback;
};

/** Convert model output into a safe, animated scene contract used by the 3D renderer. */
export function normalizeThreeSceneDescriptor(
  input: any,
  options: { duration: number; aspectRatio: string; styleId: string; prompt: string }
): ThreeSceneDescriptor {
  const duration = Math.max(2, Math.min(60, Number(input?.duration) || options.duration || 6));
  const sourceCharacters = Array.isArray(input?.characters) ? input.characters.slice(0, 6) : [];
  const characters: CharacterConfig[] = sourceCharacters.map((character: any, index: number) => ({
    ...character,
    id: String(character?.id || `character-${index + 1}`).slice(0, 48),
    name: typeof character?.name === 'string' ? character.name.slice(0, 48) : undefined,
    position: tuple3(character?.position, [index * 1.4 - (sourceCharacters.length - 1) * 0.7, 0, 0]),
    action: ['walk', 'run', 'talk', 'point', 'wave', 'jump', 'dance', 'celebrate', 'think', 'react'].includes(character?.action)
      ? character.action
      : index === 0 ? 'walk' : 'react',
  }));

  if (characters.length === 0) {
    characters.push({
      id: 'story-protagonist',
      name: 'Story protagonist',
      bodyType: 'egg',
      emotion: 'thinking',
      action: 'walk',
      position: [0, 0, 0],
    });
  }

  const rawEnvironment = input?.environment && typeof input.environment === 'object' ? input.environment : {};
  const allowedPresets: EnvironmentConfig['preset'][] = [
    'convenience_store', 'war_room', 'battlefield_meadow', 'doctor_clinic', 'graveyard_church',
    'bank_cheese_vault', 'office_cubicle', 'city_rooftop', 'ancient_temple', 'space_station',
    'volcano_lair', 'cozy_cafe', 'sports_stadium', 'forest_clearing', 'neon_cyberpunk_alley',
    'royal_throne_room', 'prison_cell', 'courtroom', 'kitchen', 'custom',
  ];
  const environment: EnvironmentConfig = {
    ...rawEnvironment,
    preset: allowedPresets.includes(rawEnvironment.preset) ? rawEnvironment.preset : 'custom',
    customProps: Array.isArray(rawEnvironment.customProps) ? rawEnvironment.customProps.slice(0, 24).map((prop: any) => ({
      ...prop,
      position: tuple3(prop?.position, [0, 0, 0]),
      size: tuple3(prop?.size, [1, 1, 1]),
    })) : [],
  };

  const cameraPath: CameraBeat[] = Array.isArray(input?.cameraPath)
    ? input.cameraPath.slice(0, 8).map((beat: any, index: number) => ({
        startTime: Math.max(0, Number(beat?.startTime) || index * duration / 3),
        endTime: Math.max(0.1, Number(beat?.endTime) || (index + 1) * duration / 3),
        startPos: tuple3(beat?.startPos, [0, 2.8, 7]),
        endPos: tuple3(beat?.endPos, [0.25, 2.3, 5.8]),
        startLookAt: tuple3(beat?.startLookAt, [0, 1.4, 0]),
        endLookAt: tuple3(beat?.endLookAt, [0, 1.4, 0]),
        fov: Number.isFinite(Number(beat?.fov)) ? Number(beat.fov) : undefined,
        easing: beat?.easing === 'linear' || beat?.easing === 'snap' || beat?.easing === 'overshoot' ? beat.easing : 'easeInOut',
        shake: Boolean(beat?.shake),
      }))
    : [];

  const cameraHasTravel = cameraPath.some((beat) => {
    const positionTravel = Math.hypot(
      beat.endPos[0] - beat.startPos[0],
      beat.endPos[1] - beat.startPos[1],
      beat.endPos[2] - beat.startPos[2]
    );
    const framingTravel = Math.hypot(
      beat.endLookAt[0] - beat.startLookAt[0],
      beat.endLookAt[1] - beat.startLookAt[1],
      beat.endLookAt[2] - beat.startLookAt[2]
    );
    return positionTravel > 0.35 || framingTravel > 0.25;
  });

  if (cameraPath.length < 3 || !cameraHasTravel) {
    cameraPath.length = 0;
    const beats = 3;
    for (let index = 0; index < beats; index++) {
      const startTime = duration * index / beats;
      const endTime = duration * (index + 1) / beats;
      cameraPath.push({
        startTime,
        endTime,
        startPos: index === 0 ? [0, 2.8, 7] : [index % 2 ? 2.1 : -2.1, 2.2, 5.8],
        endPos: index === 2 ? [0.2, 1.9, 3.9] : [index % 2 ? -2.1 : 2.1, 2.0, 4.8],
        startLookAt: [0, 1.35, 0],
        endLookAt: index === 1 ? [0.6, 1.4, 0] : [0, 1.35, 0],
        fov: index === 2 ? 42 : 50,
        easing: 'easeInOut',
      });
    }
  }

  return {
    duration,
    aspectRatio: options.aspectRatio,
    styleId: options.styleId,
    voiceoverText: typeof input?.voiceoverText === 'string' ? input.voiceoverText : undefined,
    characters,
    environment,
    cameraPath,
    captionWords: [],
    transitionIn: 'none',
    particles: Array.isArray(input?.particles) ? input.particles.slice(0, 5).map((particle: any) => ({
      type: ['dust', 'sparkles', 'snow', 'confetti', 'fire_embers'].includes(particle?.type) ? particle.type : 'dust',
      position: tuple3(particle?.position, [0, 1, -1]),
      count: Math.max(1, Math.min(180, Number(particle?.count) || 40)),
    })) : [],
  };
}

export function buildThreeJsStageHtml(descriptor: ThreeSceneDescriptor): string {
  const descriptorJson = JSON.stringify(descriptor);
  const stageId = `three-${Math.random().toString(36).substring(2, 9)}`;
  const rootId = `three-stage-root-${stageId}`;
  const vendorBase = typeof window !== 'undefined' && window.location.origin !== 'null'
    ? `${window.location.origin}/vendor`
    : './vendor';

  return `
    <div id="${rootId}" data-three-id="${stageId}" style="width:100%; height:100%; position:relative; overflow:hidden; background:#1a0f07;">
      <canvas data-three-canvas="${stageId}" style="width:100%; height:100%; display:block; outline:none;"></canvas>

      <!-- Vignette overlay for cinematic depth -->
      <div id="vignette-overlay" style="
        position:absolute; inset:0; pointer-events:none; z-index:5;
        background: radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%);
      "></div>

      <!-- Subtitles / Captions disabled per user preference to prevent screen obstruction -->
      <div data-three-captions="${stageId}" style="display:none; pointer-events:none;">
        <span></span>
      </div>

      <!-- Transition overlay -->
      <div data-three-transition="${stageId}" style="
        position:absolute; inset:0; pointer-events:none; z-index:20;
        background:black; opacity:1; transition: opacity 0.5s ease;
      "></div>
    </div>

    <script src="${vendorBase}/three.global.js"></script>
    <script>
      (function() {
        const desc = ${descriptorJson};
        const root = document.getElementById('${rootId}');
        const canvas = root && root.querySelector('[data-three-canvas]');
        const captionEl = root && root.querySelector('[data-three-captions]');
        const transitionOverlay = root && root.querySelector('[data-three-transition]');

        if (!root || !canvas || !window.THREE) { console.error('Bundled Three.js stage failed to initialize'); return; }
        const THREE = window.THREE;

        // ── Scene Setup ─────────────────────────────────────────────────────
        const scene = new THREE.Scene();
        const env = desc.environment || {};
        const mood = env.lightingMood || 'cozy_interior';

        // Sky/background color by mood
        const skyColors = {
          daylight: '#87ceeb', cozy_interior: '#1a0f07', dramatic_night: '#060a14',
          fluorescent: '#e8f4f8', sunset: '#ff6b35', golden_hour: '#ff8c42',
          neon_club: '#0a0014', underwater: '#002244', volcano: '#1a0500'
        };
        scene.background = new THREE.Color(skyColors[mood] || '#1a0f07');

        // Fog
        if (env.fogDensity) {
          scene.fog = new THREE.FogExp2(env.fogColor || '#1a0f07', env.fogDensity);
        }

        // ── Camera ─────────────────────────────────────────────────────────
        const camera = new THREE.PerspectiveCamera(50, root.clientWidth / root.clientHeight, 0.1, 120);
        camera.position.set(0, 2.8, 7);
        camera.lookAt(0, 1.5, 0);

        // ── Renderer ───────────────────────────────────────────────────────
        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(root.clientWidth, root.clientHeight);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        // ── Material Helper ────────────────────────────────────────────────
        function toon(color, opts) {
          const Material = desc.styleId === 'zack-d-3d' ? THREE.MeshStandardMaterial : THREE.MeshToonMaterial;
          return new Material({ color: color, roughness: desc.styleId === 'zack-d-3d' ? 0.58 : undefined, ...(opts || {}) });
        }
        function std(color, opts) {
          return new THREE.MeshStandardMaterial({ color: color, roughness: 0.75, metalness: 0.0, ...(opts || {}) });
        }

        // ── Lighting by Mood ───────────────────────────────────────────────
        function setupLighting(mood) {
          const presets = {
            cozy_interior: () => {
              scene.add(new THREE.AmbientLight(0xfff3e0, 0.85));
              const sun = new THREE.DirectionalLight(0xffdd99, 1.6);
              sun.position.set(4, 9, 5); sun.castShadow = true;
              sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.near = 0.1; sun.shadow.camera.far = 40;
              sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
              sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
              scene.add(sun);
              const rim = new THREE.PointLight(0x88aaff, 0.9, 18);
              rim.position.set(-5, 5, -3); scene.add(rim);
              const fill = new THREE.PointLight(0xffeecc, 0.5, 12);
              fill.position.set(3, 2, 6); scene.add(fill);
            },
            daylight: () => {
              scene.add(new THREE.AmbientLight(0xd0e8ff, 0.9));
              const sun = new THREE.DirectionalLight(0xfffbeb, 2.0);
              sun.position.set(8, 14, 6); sun.castShadow = true;
              sun.shadow.mapSize.set(2048, 2048); scene.add(sun);
            },
            dramatic_night: () => {
              scene.add(new THREE.AmbientLight(0x080820, 0.4));
              const moon = new THREE.DirectionalLight(0x6688cc, 0.8);
              moon.position.set(-5, 10, 3); moon.castShadow = true; scene.add(moon);
              scene.add(Object.assign(new THREE.PointLight(0xaa44ff, 1.5, 16), { position: new THREE.Vector3(-4, 4, -2) }));
              scene.add(Object.assign(new THREE.PointLight(0xff6600, 1.2, 12), { position: new THREE.Vector3(4, 2, 2) }));
            },
            fluorescent: () => {
              scene.add(new THREE.AmbientLight(0xe0f0ff, 1.1));
              const fl = new THREE.DirectionalLight(0xffffff, 1.2);
              fl.position.set(0, 12, 0); fl.castShadow = true; scene.add(fl);
            },
            sunset: () => {
              scene.add(new THREE.AmbientLight(0xff7733, 0.7));
              const sun = new THREE.DirectionalLight(0xff4400, 1.8);
              sun.position.set(-8, 5, 4); sun.castShadow = true; scene.add(sun);
              scene.add(Object.assign(new THREE.PointLight(0xff8833, 0.8, 20), { position: new THREE.Vector3(0, 3, -8) }));
            },
            golden_hour: () => {
              scene.add(new THREE.AmbientLight(0xffcc88, 0.8));
              const sun = new THREE.DirectionalLight(0xff9933, 2.0);
              sun.position.set(-10, 4, 5); sun.castShadow = true; scene.add(sun);
            },
            neon_club: () => {
              scene.add(new THREE.AmbientLight(0x110022, 0.3));
              scene.add(Object.assign(new THREE.PointLight(0x00ffff, 2.0, 14), { position: new THREE.Vector3(-3, 4, 0) }));
              scene.add(Object.assign(new THREE.PointLight(0xff00ff, 2.0, 14), { position: new THREE.Vector3(3, 4, 0) }));
              scene.add(Object.assign(new THREE.PointLight(0xffff00, 1.0, 8), { position: new THREE.Vector3(0, 2, 3) }));
            },
            volcano: () => {
              scene.add(new THREE.AmbientLight(0xff2200, 0.5));
              const lava = new THREE.PointLight(0xff4400, 2.5, 20);
              lava.position.set(0, 0, 0); scene.add(lava);
              scene.add(Object.assign(new THREE.PointLight(0xff6600, 1.5, 12), { position: new THREE.Vector3(-4, 1, -3) }));
            },
          };
          (presets[mood] || presets.cozy_interior)();
        }
        setupLighting(mood);

        // ── Environment Builder ────────────────────────────────────────────
        function buildEnvironment(env) {
          const g = new THREE.Group();
          const floorMat = toon(env.floorColor || '#c8956a');
          const wallMat  = toon(env.wallColor  || '#e8c99a');

          // Shared: floor plane
          const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), floorMat);
          floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);

          const p = env.preset;

          if (p === 'doctor_clinic') {
            // Warm beige walls
            scene.background = new THREE.Color('#e8ddd0');
            floor.material = toon('#c8b89a');
            // Back wall
            const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.2), toon('#f0e8d8'));
            wall.position.set(0, 3, -5); wall.receiveShadow = true; g.add(wall);
            // Blue accent stripe
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 0.21), toon('#4a9ebe'));
            stripe.position.set(0, 1.8, -4.99); g.add(stripe);
            // Examination table
            const tableBody = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.15, 1.0), toon('#3a7a9a'));
            tableBody.position.set(2.0, 1.2, -1.5); tableBody.castShadow = true; g.add(tableBody);
            const tableLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), toon('#2a5a7a'));
            tableLeg1.position.set(1.0, 0.6, -1.1); g.add(tableLeg1);
            const tableLeg2 = tableLeg1.clone(); tableLeg2.position.set(3.0, 0.6, -1.1); g.add(tableLeg2);
            const tableLeg3 = tableLeg1.clone(); tableLeg3.position.set(1.0, 0.6, -1.9); g.add(tableLeg3);
            const tableLeg4 = tableLeg1.clone(); tableLeg4.position.set(3.0, 0.6, -1.9); g.add(tableLeg4);
            // Health poster
            const poster = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.05), toon('#e8f4e8'));
            poster.position.set(3.5, 3.2, -4.9); g.add(poster);
            const posterHeader = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.06), toon('#2e7d32'));
            posterHeader.position.set(3.5, 3.5, -4.88); g.add(posterHeader);
            // Window
            const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 0.1), toon('#8b6914'));
            winFrame.position.set(-3, 3.0, -4.9); g.add(winFrame);
            const winGlass = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.05), toon('#87ceeb'));
            winGlass.position.set(-3, 3.0, -4.87); g.add(winGlass);
            // Desk / cabinet
            const desk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 0.9), toon('#8b7355'));
            desk.position.set(-2.5, 0.5, -4.5); g.add(desk);

          } else if (p === 'convenience_store') {
            scene.background = new THREE.Color('#f5f0e8');
            floor.material = toon('#d4c9b0');
            // Back wall - green store color
            const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.2), toon('#4a7c3f'));
            wall.position.set(0, 3, -5); g.add(wall);
            // Store sign
            const sign = new THREE.Mesh(new THREE.BoxGeometry(5, 0.7, 0.25), toon('#cc2200'));
            sign.position.set(0, 5.2, -4.85); g.add(sign);
            // Counter (red/yellow)
            const counter = new THREE.Mesh(new THREE.BoxGeometry(4, 1.1, 1.0), toon('#cc2200'));
            counter.position.set(0, 0.55, -0.5); counter.castShadow = true; g.add(counter);
            const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.08, 1.05), toon('#f5a623'));
            counterTop.position.set(0, 1.14, -0.5); g.add(counterTop);
            // Register
            const reg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.35), toon('#111111'));
            reg.position.set(-1.2, 1.37, -0.5); g.add(reg);
            // Scratch cards display
            const cards = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.05), toon('#f5c518'));
            cards.position.set(0.6, 1.4, 0.02); g.add(cards);
            // Shelves behind
            for (let i = -3; i <= 3; i += 2) {
              const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 0.5), toon('#1a2a1a'));
              shelf.position.set(i, 1.4, -4.7); g.add(shelf);
              for (let row = 0; row < 3; row++) {
                const item = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 0.25), toon(['#e74c3c','#3498db','#f1c40f','#2ecc71'][Math.floor(Math.abs(i)*row)%4]));
                item.position.set(i + (row-1)*0.3, 0.6 + row * 0.7, -4.45); g.add(item);
              }
            }
            // Calendar on wall
            const cal = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.04), toon('#ffffff'));
            cal.position.set(3.5, 3.5, -4.88); g.add(cal);
            const calHeader = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.05), toon('#cc2200'));
            calHeader.position.set(3.5, 3.72, -4.86); g.add(calHeader);

          } else if (p === 'war_room') {
            scene.background = new THREE.Color('#2a1a0a');
            floor.material = toon('#8b1a1a');
            // Rich red carpet
            const carpet = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), toon('#9b2020'));
            carpet.rotation.x = -Math.PI/2; carpet.position.y = 0.01; g.add(carpet);
            // Ornate border
            const border = new THREE.Mesh(new THREE.PlaneGeometry(13, 11), toon('#c8941a'));
            border.rotation.x = -Math.PI/2; border.position.y = 0.005; g.add(border);
            // Strategy table
            const table = new THREE.Mesh(new THREE.BoxGeometry(5, 0.15, 3), toon('#5c3a21'));
            table.position.set(0, 0.9, 0); table.castShadow = true; g.add(table);
            const tableLegs = [[-2.2,0.45,-1.3],[2.2,0.45,-1.3],[-2.2,0.45,1.3],[2.2,0.45,1.3]];
            tableLegs.forEach(([x,y,z]) => {
              const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.9,8), toon('#4a2d14'));
              leg.position.set(x,y,z); g.add(leg);
            });
            // Map surface on table
            const mapSurface = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.6), toon('#f5e6a3'));
            mapSurface.rotation.x = -Math.PI/2; mapSurface.position.set(0, 1.0, 0); g.add(mapSurface);
            // Mini army pins
            for (let i = 0; i < 14; i++) {
              const pin = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 6), toon(i < 7 ? '#dc2626' : '#2563eb'));
              pin.position.set((Math.random()-0.5)*3.5, 1.12, (Math.random()-0.5)*2.0); g.add(pin);
            }
            // Tally marks on side wall
            const tallWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5, 5), toon('#3a2010'));
            tallWall.position.set(-7, 2.5, 0); g.add(tallWall);

          } else if (p === 'battlefield_meadow') {
            scene.background = new THREE.Color('#87ceeb');
            floor.material = toon('#4ade80');
            // Rolling green ground variation
            const hill = new THREE.Mesh(new THREE.SphereGeometry(8, 12, 8), toon('#3dbd6e'));
            hill.position.set(0, -6.5, -8); g.add(hill);
            // Clouds
            for (let c = 0; c < 5; c++) {
              const cloud = new THREE.Group();
              const cm = toon('#ffffff');
              [0,0.8,1.6,0.4].forEach((ox, i) => {
                const puff = new THREE.Mesh(new THREE.SphereGeometry(0.7+i*0.15, 8, 8), cm);
                puff.position.set(ox, (Math.random()-0.5)*0.3, 0); cloud.add(puff);
              });
              cloud.position.set((c-2)*7, 8+Math.random()*2, -12-Math.random()*4); g.add(cloud);
            }
            // Flowers
            for (let f = 0; f < 12; f++) {
              const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,0.3,6), toon('#22a63a'));
              const fx = (Math.random()-0.5)*10, fz = -Math.random()*4-1;
              stem.position.set(fx, 0.15, fz); g.add(stem);
              const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.1,6,6), toon(['#ff6b9d','#ff4757','#ffa502','#eccc68'][f%4]));
              bloom.position.set(fx, 0.35, fz); g.add(bloom);
            }
            // Railroad tracks in distance
            const rail1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 20), toon('#888888'));
            rail1.position.set(-0.7, 0.02, -6); g.add(rail1);
            const rail2 = rail1.clone(); rail2.position.set(0.7, 0.02, -6); g.add(rail2);
            // Army soldiers in background
            for (let r = 0; r < 24; r++) {
              const soldier = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.3, 4, 6), toon(r < 12 ? '#dc2626' : '#1e3a5f'));
              soldier.position.set((r%12)*0.7-4, 0.3, -4.5-Math.floor(r/12)*0.8); g.add(soldier);
            }

          } else if (p === 'bank_cheese_vault') {
            scene.background = new THREE.Color('#f0ece4');
            floor.material = toon('#d4cdc0');
            // Marble tile pattern
            for (let tx = -3; tx <= 3; tx++) for (let tz = -3; tz <= 3; tz++) {
              const tile = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), toon((tx+tz)%2===0?'#e8e0d8':'#d4ccc4'));
              tile.rotation.x = -Math.PI/2; tile.position.set(tx, 0.01, tz); g.add(tile);
            }
            // Vault door (golden circle)
            const vaultMat = toon('#d97706');
            const vaultDoor = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.5, 32), vaultMat);
            vaultDoor.rotation.x = Math.PI/2; vaultDoor.position.set(0, 2.6, -5); g.add(vaultDoor);
            const vaultHandle = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 8, 20), toon('#f59e0b'));
            vaultHandle.position.set(0, 2.6, -4.73); g.add(vaultHandle);
            // Cheese shelves
            for (let shelf = 0; shelf < 3; shelf++) {
              const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(8, 0.08, 0.6), toon('#8b6914'));
              shelfBoard.position.set(0, 0.5+shelf*1.0, -4.4); g.add(shelfBoard);
              for (let w = 0; w < 7; w++) {
                const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.26, 14), toon('#f5d020'));
                wheel.position.set((w-3)*1.1, 0.72+shelf*1.0, -4.4); wheel.castShadow = true; g.add(wheel);
              }
            }

          } else if (p === 'graveyard_church') {
            scene.background = new THREE.Color('#1a1040');
            floor.material = toon('#1a2a1a');
            // Church building
            const church = new THREE.Mesh(new THREE.BoxGeometry(3.5, 5, 4), toon('#4a5568'));
            church.position.set(4, 2.5, -6); church.castShadow = true; g.add(church);
            // Church roof (triangle prism shape via scaled box)
            const roof = new THREE.Mesh(new THREE.ConeGeometry(3.0, 2, 4), toon('#374151'));
            roof.position.set(4, 6.5, -6); roof.rotation.y = Math.PI/4; g.add(roof);
            // Clock tower
            const tower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 7.5, 1.5), toon('#374151'));
            tower.position.set(4, 3.75, -6); g.add(tower);
            const clock = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), toon('#f5d060'));
            clock.position.set(4, 6.2, -5.24); g.add(clock);
            // Fence
            for (let f = -5; f <= 5; f++) {
              const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), toon('#374151'));
              post.position.set(f, 0.6, -0.5); g.add(post);
              if (f > -5) {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.08), toon('#374151'));
                rail.position.set(f-0.5, 1.1, -0.5); g.add(rail);
              }
            }
            // Gravestones
            const gravePositions = [[-3,0.5,-2],[-1.5,0.5,-2.5],[1.5,0.5,-2],[-2.5,0.5,-3.5],[2.5,0.5,-3]];
            gravePositions.forEach(([x,y,z]) => {
              const stone = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.12), toon('#718096'));
              stone.position.set(x,y,z); stone.castShadow = true; g.add(stone);
              const top = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.12, 8, 1, false, 0, Math.PI), toon('#718096'));
              top.rotation.x = Math.PI/2; top.position.set(x, y+0.5, z); g.add(top);
            });
            // Trees (purple night)
            for (let t = -1; t <= 1; t+=2) {
              const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.8, 7), toon('#5a3a1a'));
              trunk.position.set(t*5, 0.9, -5.5); g.add(trunk);
              const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 8), toon('#1a2f1a'));
              canopy.position.set(t*5, 2.7, -5.5); g.add(canopy);
            }

          } else if (p === 'office_cubicle') {
            scene.background = new THREE.Color('#e8edf2');
            floor.material = toon('#b0b8c0');
            // Back wall with window
            const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 7, 0.2), toon('#d0d8e0'));
            wall.position.set(0, 3.5, -5); g.add(wall);
            // Motivational poster / notice board
            const board = new THREE.Mesh(new THREE.BoxGeometry(2, 1.5, 0.08), toon('#f5e6c8'));
            board.position.set(-3, 3.5, -4.9); g.add(board);
            const boardHeader = new THREE.Mesh(new THREE.BoxGeometry(2, 0.25, 0.09), toon('#cc4400'));
            boardHeader.position.set(-3, 4.25, -4.88); g.add(boardHeader);
            // Cubicle desks
            for (let d = -2; d <= 2; d += 2) {
              const desk = new THREE.Mesh(new THREE.BoxGeometry(2, 0.1, 1.2), toon('#8a9aaa'));
              desk.position.set(d, 0.85, -2); desk.castShadow = true; g.add(desk);
              const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.07), toon('#111827'));
              monitor.position.set(d, 1.45, -2.4); g.add(monitor);
              const screen = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.04), toon('#1e40af'));
              screen.position.set(d, 1.45, -2.36); g.add(screen);
              // Charts on screen
              for (let bar = 0; bar < 5; bar++) {
                const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05+bar*0.04, 0.01), toon('#22c55e'));
                b.position.set(d - 0.2 + bar*0.09, 1.3 + (0.05+bar*0.04)/2, -2.34); g.add(b);
              }
              const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.3, 8), toon('#374151'));
              monStand.position.set(d, 1.12, -2.4); g.add(monStand);
            }

          } else if (p === 'royal_throne_room') {
            scene.background = new THREE.Color('#1a0a00');
            floor.material = toon('#8b1a1a');
            const carpet2 = new THREE.Mesh(new THREE.PlaneGeometry(4, 10), toon('#cc2200'));
            carpet2.rotation.x = -Math.PI/2; carpet2.position.set(0,0.01,0); g.add(carpet2);
            // Throne
            const throne = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.5, 1.2), toon('#8b4513'));
            throne.position.set(0, 1.25, -4.5); throne.castShadow = true; g.add(throne);
            const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 1.0), toon('#c8a000'));
            throneSeat.position.set(0, 1.1, -4.5); g.add(throneSeat);
            const throneBack = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 0.15), toon('#8b4513'));
            throneBack.position.set(0, 2.1, -5.0); g.add(throneBack);
            // Crown detail on throne
            const crownTop = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.4, 8), toon('#f5d020'));
            crownTop.position.set(0, 3.2, -5.0); g.add(crownTop);
            // Pillars
            [-3.5, 3.5].forEach(x => {
              const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 6, 12), toon('#c8a070'));
              pillar.position.set(x, 3, -3); g.add(pillar);
              const capital = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.9), toon('#d4b080'));
              capital.position.set(x, 6.15, -3); g.add(capital);
            });

          } else if (p === 'city_rooftop') {
            scene.background = new THREE.Color('#060a14');
            floor.material = toon('#2a2a3a');
            // Rooftop concrete
            const rooftop = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 20), toon('#3a3a4a'));
            rooftop.position.set(0, -0.2, 0); g.add(rooftop);
            // HVAC units
            [[-3,0.4,0],[3,0.4,-2]].forEach(([x,y,z]) => {
              const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 1.0), toon('#404050'));
              hvac.position.set(x, y, z); g.add(hvac);
            });
            // City skyline in background
            const buildingColors = ['#0a1628','#0d1f3c','#12284a','#0f1e38'];
            for (let b = 0; b < 16; b++) {
              const h = 3 + Math.random()*6;
              const building = new THREE.Mesh(new THREE.BoxGeometry(0.8+Math.random()*1.2, h, 0.8+Math.random()*0.8), toon(buildingColors[b%4]));
              building.position.set((b-8)*1.8, h/2-0.5, -10-Math.random()*4); g.add(building);
              // Windows (yellow dots)
              for (let w = 0; w < Math.floor(h*1.5); w++) {
                if (Math.random() > 0.5) {
                  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.1), toon('#f5d060'));
                  win.position.set((b-8)*1.8 + (Math.random()-0.5)*0.5, w*0.5-0.3, -9.95-Math.random()*4);
                  g.add(win);
                }
              }
            }
            // Neon signs
            const neon1 = new THREE.Mesh(new THREE.BoxGeometry(2, 0.35, 0.1), toon('#ff0066'));
            neon1.position.set(-5, 3, -9); g.add(neon1);

          } else if (p === 'cozy_cafe') {
            scene.background = new THREE.Color('#2a1a0a');
            floor.material = toon('#8b6914');
            // Wooden plank floor
            for (let plank = -4; plank <= 4; plank++) {
              const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 20), toon(plank%2===0?'#7a5c10':'#8b6914'));
              p2.rotation.x = -Math.PI/2; p2.position.set(plank, 0.005, 0); g.add(p2);
            }
            // Back wall with warm wood panels
            const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.2), toon('#6b4c1e'));
            wall.position.set(0, 3, -5); g.add(wall);
            // Menu board
            const menu = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.5, 0.1), toon('#1a0f00'));
            menu.position.set(0, 4.2, -4.9); g.add(menu);
            const menuHeader = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, 0.11), toon('#f5c518'));
            menuHeader.position.set(0, 4.9, -4.88); g.add(menuHeader);
            // Counter
            const counter = new THREE.Mesh(new THREE.BoxGeometry(5, 1.0, 0.9), toon('#5c3a1e'));
            counter.position.set(0, 0.5, -3); counter.castShadow = true; g.add(counter);
            // Coffee machine
            const machine = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.5), toon('#1a1a1a'));
            machine.position.set(-0.8, 1.4, -3); g.add(machine);
            // Tables & chairs
            [[-3, 0, 1],[3, 0, 1]].forEach(([tx,,tz]) => {
              const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 16), toon('#8b6914'));
              tbl.position.set(tx, 0.85, tz); g.add(tbl);
              const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 8), toon('#6b4c1e'));
              tblLeg.position.set(tx, 0.42, tz); g.add(tblLeg);
            });

          } else if (p === 'forest_clearing') {
            scene.background = new THREE.Color('#0a1f0a');
            floor.material = toon('#2d5a1e');
            // Trees ring
            for (let t = 0; t < 10; t++) {
              const angle = (t/10)*Math.PI*2;
              const tx = Math.cos(angle)*8, tz = Math.sin(angle)*8-4;
              const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 2.5+Math.random()*2, 7), toon('#4a2c0a'));
              trunk.position.set(tx, 1.25+Math.random(), tz); g.add(trunk);
              const leaves = new THREE.Mesh(new THREE.SphereGeometry(1.4+Math.random()*0.6, 8, 8), toon(['#1a4d0a','#2d6b14','#0f3a0a'][t%3]));
              leaves.position.set(tx, 3.5+Math.random(), tz); g.add(leaves);
            }
            // Fireflies (yellow point lights)
            for (let ff = 0; ff < 5; ff++) {
              const ffLight = new THREE.PointLight(0xffff44, 0.4, 3);
              ffLight.position.set((Math.random()-0.5)*8, 1.5+Math.random()*2, (Math.random()-0.5)*6);
              g.add(ffLight);
            }

          } else if (p === 'neon_cyberpunk_alley') {
            scene.background = new THREE.Color('#050010');
            floor.material = toon('#0a0a1a');
            // Wet street reflection (dark floor)
            const wet = new THREE.Mesh(new THREE.PlaneGeometry(8, 20), toon('#0d0d20'));
            wet.rotation.x = -Math.PI/2; wet.position.y = 0.005; g.add(wet);
            // Buildings on sides
            [-4, 4].forEach(x => {
              const bld = new THREE.Mesh(new THREE.BoxGeometry(3, 12, 12), toon('#0a0015'));
              bld.position.set(x*1.8, 6, -6); g.add(bld);
              // Neon signs
              const colors = [0xff0066, 0x00ffcc, 0xff6600, 0x9900ff];
              for (let s = 0; s < 4; s++) {
                const sign = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.1), new THREE.MeshStandardMaterial({color: colors[s], emissive: colors[s], emissiveIntensity: 2.0}));
                sign.position.set(x*2.8, 2+s*2, -3); g.add(sign);
                g.add(Object.assign(new THREE.PointLight(colors[s], 1.5, 6), {position: new THREE.Vector3(x*2.8, 2+s*2, -2.5)}));
              }
            });

          } else {
            // Default / custom — simple studio room
            const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, 8, 0.2), toon(env.wallColor || '#d4c9b0'));
            backWall.position.set(0, 4, -6); g.add(backWall);
          }

          scene.add(g);
          return g;
        }

        buildEnvironment(env);

        // ── Character Builder — Egg Body (Rick's Clips Accurate Style) ─────
        const characterInstances = [];

        function createEggCharacter(cfg) {
          const grp = new THREE.Group();
          grp.position.set(...cfg.position);
          if (cfg.rotationY !== undefined) grp.rotation.y = cfg.rotationY;
          if (cfg.scale) grp.scale.setScalar(cfg.scale);

          const skin    = cfg.skinColor     || '#f5c8a0';
          const outfitColors = {
            casual: '#3b82f6', suit: '#1f2937', doctor: '#f5f5f4', clerk: '#2563eb', king: '#7f1d1d',
            armor: '#64748b', hoodie: '#7c3aed', pirate: '#7c2d12', astronaut: '#e2e8f0', chef: '#f8fafc',
            wizard: '#5b21b6', ninja: '#18181b', athlete: '#dc2626',
          };
          const cloth   = cfg.clothingColor || outfitColors[cfg.outfit] || '#f5a623';
          const pants   = cfg.pantsColor    || '#1e293b';
          const shoes   = cfg.shoeColor     || '#111111';
          const dark    = '#111111';

          const bt = cfg.bodyType || 'egg';

          // ── Body (egg/oval shape) ──
          // Simulate egg by using SphereGeometry scaled non-uniformly
          const bodyGeo = new THREE.SphereGeometry(0.42, 16, 16);
          const bodyMesh = new THREE.Mesh(bodyGeo, toon(cloth));
          // Scale to egg: wider bottom, narrower top
          bodyMesh.scale.set(
            bt === 'chibi' ? 0.85 : bt === 'stocky' ? 1.1 : bt === 'tall' ? 0.75 : 0.9,
            bt === 'chibi' ? 1.0  : bt === 'tall'   ? 1.5 : 1.25,
            bt === 'chibi' ? 0.85 : 0.88
          );
          bodyMesh.position.y = 0.95;
          bodyMesh.castShadow = true;
          grp.add(bodyMesh);

          // ── Head (large round) ──
          const headR = bt === 'chibi' ? 0.52 : bt === 'tall' ? 0.38 : 0.44;
          const headGeo = new THREE.SphereGeometry(headR, 16, 16);
          const headMesh = new THREE.Mesh(headGeo, toon(skin));
          headMesh.position.y = bt === 'chibi' ? 1.98 : bt === 'tall' ? 2.2 : 1.85;
          headMesh.castShadow = true;
          grp.add(headMesh);

          // ── Eyes ──
          const eyeR   = headR * 0.24;
          const eyeY   = headMesh.position.y + headR * 0.12;
          const eyeZ   = headR * 0.88;
          const eyeX   = headR * 0.38;
          const eyeGeo = new THREE.CircleGeometry(eyeR, 12);

          const emotion = cfg.emotion || 'neutral';
          const eyeScaleY = emotion==='happy'?0.6 : emotion==='surprised'?1.35 : emotion==='angry'?0.7 : emotion==='sad'?0.8 : 1.0;

          const lEye = new THREE.Mesh(eyeGeo, toon('#111111'));
          lEye.position.set(-eyeX, eyeY, eyeZ); lEye.scale.y = eyeScaleY; grp.add(lEye);
          const rEye = new THREE.Mesh(eyeGeo, toon('#111111'));
          rEye.position.set( eyeX, eyeY, eyeZ); rEye.scale.y = eyeScaleY; grp.add(rEye);

          // Eye whites
          const lWhite = new THREE.Mesh(new THREE.CircleGeometry(eyeR*1.4, 12), toon('#ffffff'));
          lWhite.position.set(-eyeX, eyeY, eyeZ-0.005); grp.add(lWhite);
          const rWhite = new THREE.Mesh(new THREE.CircleGeometry(eyeR*1.4, 12), toon('#ffffff'));
          rWhite.position.set( eyeX, eyeY, eyeZ-0.005); grp.add(rWhite);

          // Glasses
          if (cfg.hasGlasses || cfg.headwear === 'glasses') {
            const glassmat = toon('#111111');
            const gFrame1 = new THREE.Mesh(new THREE.TorusGeometry(eyeR*1.5, 0.018, 8, 16), glassmat);
            gFrame1.position.set(-eyeX, eyeY, eyeZ+0.01); grp.add(gFrame1);
            const gFrame2 = new THREE.Mesh(new THREE.TorusGeometry(eyeR*1.5, 0.018, 8, 16), glassmat);
            gFrame2.position.set( eyeX, eyeY, eyeZ+0.01); grp.add(gFrame2);
            const bridge = new THREE.Mesh(new THREE.BoxGeometry(eyeX*2 - eyeR*3, 0.018, 0.018), glassmat);
            bridge.position.set(0, eyeY, eyeZ+0.01); grp.add(bridge);
          }

          // Eyebrows (vary by emotion)
          const browRot = emotion==='angry'?0.5 : emotion==='sad'?-0.35 : emotion==='surprised'?0.2 : 0.1;
          const browGeo = new THREE.BoxGeometry(eyeR*2.2, 0.022, 0.022);
          const lBrow = new THREE.Mesh(browGeo, toon(dark));
          lBrow.position.set(-eyeX, eyeY+headR*0.35, eyeZ);
          lBrow.rotation.z = browRot * (emotion==='angry'?1:-1); grp.add(lBrow);
          const rBrow = new THREE.Mesh(browGeo, toon(dark));
          rBrow.position.set( eyeX, eyeY+headR*0.35, eyeZ);
          rBrow.rotation.z = -browRot; grp.add(rBrow);

          // Mouth
          if (emotion !== 'neutral') {
            const mouthR = headR * 0.14;
            const mouthGeo = emotion==='happy' || emotion==='smug'
              ? new THREE.TorusGeometry(mouthR, 0.015, 6, 12, Math.PI)
              : emotion==='surprised'
              ? new THREE.CircleGeometry(mouthR*0.6, 10)
              : new THREE.TorusGeometry(mouthR, 0.015, 6, 12, Math.PI);
            const mouthMesh = new THREE.Mesh(mouthGeo, toon(dark));
            const mouthY = headMesh.position.y - headR*0.38;
            mouthMesh.position.set(0, mouthY, eyeZ);
            if (emotion === 'happy' || emotion === 'smug') mouthMesh.rotation.z = Math.PI;
            if (emotion === 'sad') mouthMesh.rotation.z = 0;
            grp.add(mouthMesh);
          }

          // Facial hair
          if (cfg.facialHair === 'mustache') {
            const must = new THREE.Mesh(new THREE.BoxGeometry(headR*0.5, 0.04, 0.04), toon(dark));
            must.position.set(0, headMesh.position.y - headR*0.25, eyeZ); grp.add(must);
          }

          // ── Headwear ──
          const hw = cfg.headwear;
          const hTop = headMesh.position.y + headR;
          if (hw === 'crown') {
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(headR*0.7, headR*0.8, 0.22, 8), toon('#f5c518'));
            cyl.position.set(0, hTop+0.05, 0); grp.add(cyl);
            for (let p = 0; p < 5; p++) {
              const point = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 5), toon('#f5c518'));
              const a = (p/5)*Math.PI*2;
              point.position.set(Math.cos(a)*headR*0.65, hTop+0.26, Math.sin(a)*headR*0.65); grp.add(point);
            }
            const gem = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), toon('#dc2626'));
            gem.position.set(0, hTop+0.35, 0); grp.add(gem);
          } else if (hw === 'bucket_hat' || hw === 'cap') {
            const hatCol = hw === 'cap' ? '#dc2626' : '#4a7c2a';
            const hatCyl = new THREE.Mesh(new THREE.CylinderGeometry(headR*0.82, headR*0.9, 0.28, 14), toon(hatCol));
            hatCyl.position.set(0, hTop+0.04, 0); grp.add(hatCyl);
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(headR*1.1, headR*1.1, 0.05, 14), toon(hatCol));
            brim.position.set(0, hTop-0.08, 0); grp.add(brim);
          } else if (hw === 'soldier_helmet') {
            const helm = new THREE.Mesh(new THREE.SphereGeometry(headR+0.06, 14, 14, 0, Math.PI*2, 0, Math.PI*0.6), toon('#b8860b'));
            helm.position.set(0, headMesh.position.y-0.04, 0); grp.add(helm);
            const plume = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.75), toon('#dc2626'));
            plume.position.set(0, hTop+0.22, 0); grp.add(plume);
          } else if (hw === 'wizard_hat') {
            const base = new THREE.Mesh(new THREE.CylinderGeometry(headR*0.6, headR*1.0, 0.12, 12), toon('#4a0082'));
            base.position.set(0, hTop, 0); grp.add(base);
            const tall = new THREE.Mesh(new THREE.ConeGeometry(headR*0.6, 1.2, 12), toon('#4a0082'));
            tall.position.set(0, hTop+0.68, 0); grp.add(tall);
            const star = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), toon('#f5d020'));
            star.position.set(0, hTop+1.3, 0); grp.add(star);
          } else if (hw === 'chef_hat') {
            const base = new THREE.Mesh(new THREE.CylinderGeometry(headR*0.85, headR*0.9, 0.2, 12), toon('#ffffff'));
            base.position.set(0, hTop, 0); grp.add(base);
            const puff = new THREE.Mesh(new THREE.SphereGeometry(headR*0.75, 10, 8), toon('#f5f5f5'));
            puff.scale.y = 1.3; puff.position.set(0, hTop+0.4, 0); grp.add(puff);
          } else if (hw === 'hair_brown' || hw === 'hair_round') {
            const hair = new THREE.Mesh(new THREE.SphereGeometry(headR+0.04, 12, 8, 0, Math.PI*2, 0, Math.PI*0.52), toon('#5c3317'));
            hair.position.set(0, headMesh.position.y, 0); grp.add(hair);
          } else if (hw === 'hair_slick') {
            const hair = new THREE.Mesh(new THREE.SphereGeometry(headR+0.04, 12, 8, 0, Math.PI*2, 0, Math.PI*0.48), toon('#1a1a1a'));
            hair.position.set(0, headMesh.position.y+0.04, 0); grp.add(hair);
          } else if (hw === 'afro') {
            const afro = new THREE.Mesh(new THREE.SphereGeometry(headR*1.3, 10, 10), toon('#1a0a00'));
            afro.position.set(0, headMesh.position.y+0.08, 0); grp.add(afro);
          } else if (hw === 'pirate_hat') {
            const brim2 = new THREE.Mesh(new THREE.CylinderGeometry(headR*1.2, headR*1.2, 0.06, 12), toon('#111111'));
            brim2.position.set(0, hTop-0.04, 0); grp.add(brim2);
            const topHat = new THREE.Mesh(new THREE.CylinderGeometry(headR*0.7, headR*0.7, 0.55, 12), toon('#111111'));
            topHat.position.set(0, hTop+0.23, 0); grp.add(topHat);
            const skull = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), toon('#ffffff'));
            skull.position.set(0, hTop+0.35, headR*0.7+0.02); grp.add(skull);
          }

          // ── Arms (thin sticks with ball hands) ──
          const armLen   = bt === 'tall' ? 0.65 : 0.52;
          const armBodyY = bt === 'chibi' ? 1.6  : 1.45;
          const armX     = bt === 'stocky'? 0.55 : 0.48;
          const armGeo   = new THREE.CylinderGeometry(0.028, 0.028, armLen, 7);
          const handGeo  = new THREE.SphereGeometry(0.07, 8, 8);

          const lArmGrp = new THREE.Group();
          lArmGrp.position.set(-armX, armBodyY, 0);
          const lArm = new THREE.Mesh(armGeo, toon(cloth));
          lArm.position.y = -armLen/2; grp.add(lArmGrp); lArmGrp.add(lArm);
          const lHand = new THREE.Mesh(handGeo, toon(skin));
          lHand.position.y = -armLen; lArmGrp.add(lHand);

          const rArmGrp = new THREE.Group();
          rArmGrp.position.set( armX, armBodyY, 0);
          const rArm = new THREE.Mesh(armGeo, toon(cloth));
          rArm.position.y = -armLen/2; grp.add(rArmGrp); rArmGrp.add(rArm);
          const rHand = new THREE.Mesh(handGeo, toon(skin));
          rHand.position.y = -armLen; rArmGrp.add(rHand);

          // ── Legs (thin sticks with round feet) ──
          const legLen  = bt === 'tall' ? 1.0  : bt === 'chibi' ? 0.55 : 0.72;
          const legTopY = bt === 'chibi' ? 0.85 : 0.7;
          const legX    = bt === 'stocky'? 0.22 : 0.16;
          const legGeo  = new THREE.CylinderGeometry(0.034, 0.034, legLen, 7);
          const footGeo = new THREE.SphereGeometry(0.09, 8, 6);

          const lLegGrp = new THREE.Group();
          lLegGrp.position.set(-legX, legTopY, 0);
          const lLeg = new THREE.Mesh(legGeo, toon(pants));
          lLeg.position.y = -legLen/2; lLegGrp.add(lLeg); grp.add(lLegGrp);
          const lFoot = new THREE.Mesh(footGeo, toon(shoes));
          lFoot.position.set(0, -legLen-0.02, 0.04); lFoot.scale.z = 1.4; lLegGrp.add(lFoot);

          const rLegGrp = new THREE.Group();
          rLegGrp.position.set( legX, legTopY, 0);
          const rLeg = new THREE.Mesh(legGeo, toon(pants));
          rLeg.position.y = -legLen/2; rLegGrp.add(rLeg); grp.add(rLegGrp);
          const rFoot = new THREE.Mesh(footGeo, toon(shoes));
          rFoot.position.set(0, -legLen-0.02, 0.04); rFoot.scale.z = 1.4; rLegGrp.add(rFoot);

          // ── Hand Props ──
          const prop = cfg.handProp;
          if (prop === 'spear') {
            const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 7), toon('#7a5c1e'));
            spear.rotation.z = -0.25; spear.position.set(0.1, -armLen*0.4, 0.1); rArmGrp.add(spear);
          } else if (prop === 'lottery_ticket') {
            const ticket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.025), toon('#f5c518'));
            ticket.position.set(0, -armLen-0.05, 0.1); ticket.rotation.x = -0.4; rArmGrp.add(ticket);
            const strip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.03), toon('#9b59b6'));
            strip.position.set(0, -armLen+0.08, 0.12); rArmGrp.add(strip);
          } else if (prop === 'coffee_mug') {
            const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.18, 12), toon('#ffffff'));
            mug.position.set(0, -armLen+0.06, 0); rArmGrp.add(mug);
            const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 10, Math.PI), toon('#cccccc'));
            handle.rotation.y = Math.PI/2; handle.position.set(0.09, -armLen+0.06, 0); rArmGrp.add(handle);
          } else if (prop === 'phone') {
            const phone = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.02), toon('#111111'));
            phone.position.set(0, -armLen, 0.05); rArmGrp.add(phone);
            const screen = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.015), toon('#1e90ff'));
            screen.position.set(0, -armLen, 0.062); rArmGrp.add(screen);
          } else if (prop === 'sword') {
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.5, 0.012), toon('#c0c0c0'));
            blade.position.set(0, -armLen*0.3, 0); rArmGrp.add(blade);
            const guard = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.05), toon('#f5c518'));
            guard.position.set(0, -armLen*0.5, 0); rArmGrp.add(guard);
          } else if (prop === 'torch') {
            const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), toon('#5c3a1e'));
            stick.position.set(0, -armLen*0.5, 0); rArmGrp.add(stick);
            const flame = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), toon('#ff6600'));
            flame.position.set(0, -armLen*0.2, 0); rArmGrp.add(flame);
            const glow = new THREE.PointLight(0xff6600, 1.2, 4);
            glow.position.set(armX, armBodyY-armLen*0.15, 0.5); scene.add(glow);
          } else if (prop === 'hammer') {
            const handle2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 7), toon('#5c3a1e'));
            handle2.rotation.z = Math.PI/2; handle2.position.set(0, -armLen*0.3, 0); rArmGrp.add(handle2);
            const head2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.16, 0.16), toon('#777777'));
            head2.rotation.z = Math.PI/2; head2.position.set(0.35, -armLen*0.3, 0); rArmGrp.add(head2);
          }

          // Outfit accent — doctor coat stripe
          if (cfg.outfit === 'doctor') {
            const coat = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 16), toon('#f5f5f5'));
            coat.scale.set(0.92, 1.27, 0.9); coat.position.y = 0.95; grp.add(coat);
            // Stethoscope
            const stet = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 6, 12), toon('#555555'));
            stet.rotation.x = Math.PI/4; stet.position.set(0.1, 1.6, 0.38); grp.add(stet);
          } else if (cfg.outfit === 'king') {
            // Cape
            const cape = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 12, 1, true), toon('#8b0000'));
            cape.position.set(0, 1.1, -0.12); grp.add(cape);
          } else if (cfg.outfit === 'suit' || cfg.outfit === 'clerk') {
            const tie = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.42, 0.045), toon(cfg.outfit === 'suit' ? '#9f1239' : '#f8fafc'));
            tie.position.set(0, 1.18, 0.39); grp.add(tie);
            const collar = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 4), toon('#f8fafc'));
            collar.position.set(0, 1.42, 0.35); collar.rotation.x = Math.PI; grp.add(collar);
          } else if (cfg.outfit === 'armor') {
            const breastplate = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.65, roughness: 0.32 }));
            breastplate.scale.set(1.04, 1.22, 0.92); breastplate.position.set(0, 0.98, 0.06); grp.add(breastplate);
            [-0.38, 0.38].forEach((x) => {
              const pad = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), toon('#64748b'));
              pad.scale.set(1.35, 0.75, 1); pad.position.set(x, 1.35, 0); grp.add(pad);
            });
          } else if (cfg.outfit === 'astronaut') {
            const pack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.22), toon('#cbd5e1'));
            pack.position.set(0, 1.05, -0.42); grp.add(pack);
            const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 20), new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.45, roughness: 0.35 }));
            collar.position.set(0, 1.62, 0); grp.add(collar);
          } else if (cfg.outfit === 'hoodie' || cfg.outfit === 'wizard') {
            const hood = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), toon(cloth));
            hood.position.set(0, 1.88, -0.08); grp.add(hood);
            [-0.08, 0.08].forEach((x) => {
              const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 5), toon('#e5e7eb'));
              cord.position.set(x, 1.05, 0.36); grp.add(cord);
            });
          } else if (cfg.outfit === 'ninja') {
            const mask = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.12), toon('#111827'));
            mask.position.set(0, headMesh.position.y - 0.12, eyeZ + 0.04); grp.add(mask);
            const sash = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.52), toon('#dc2626'));
            sash.position.set(0, 0.92, 0); grp.add(sash);
          } else if (cfg.outfit === 'athlete') {
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.04), toon('#f8fafc'));
            stripe.position.set(0, 0.98, 0.37); grp.add(stripe);
          }

          scene.add(grp);

          const initialY = grp.position.y;

          const instance = {
            config: cfg, group: grp, head: headMesh,
            lArmGrp, rArmGrp, lLegGrp, rLegGrp,
            initialY,
            update: function(t) {
              const action = cfg.action || 'idle';
              if (action === 'walk') {
                const cycle = Math.sin(t * 6.5);
                lLegGrp.rotation.x =  cycle * 0.6; rLegGrp.rotation.x = -cycle * 0.6;
                lArmGrp.rotation.x = -cycle * 0.5; rArmGrp.rotation.x =  cycle * 0.5;
                grp.position.y = initialY + Math.abs(Math.sin(t * 6.5)) * 0.07;
              } else if (action === 'run') {
                const cycle = Math.sin(t * 10);
                lLegGrp.rotation.x =  cycle * 0.9; rLegGrp.rotation.x = -cycle * 0.9;
                lArmGrp.rotation.x = -cycle * 0.7; rArmGrp.rotation.x =  cycle * 0.7;
                grp.position.y = initialY + Math.abs(Math.sin(t * 10)) * 0.12;
              } else if (action === 'talk') {
                headMesh.rotation.y = Math.sin(t * 3.0) * 0.18;
                headMesh.rotation.x = Math.sin(t * 4.5) * 0.07;
                rArmGrp.rotation.x = -0.45 + Math.sin(t * 3.0) * 0.2;
                lArmGrp.rotation.x = -0.3 + Math.cos(t * 2.5) * 0.14;
              } else if (action === 'point') {
                rArmGrp.rotation.x = -1.4; rArmGrp.rotation.z = -0.25;
                headMesh.rotation.y = Math.sin(t * 1.5) * 0.12;
              } else if (action === 'wave') {
                rArmGrp.rotation.x = -1.2;
                rArmGrp.rotation.z = Math.sin(t * 5) * 0.55 - 0.3;
                headMesh.rotation.y = Math.sin(t * 1.5) * 0.1;
              } else if (action === 'jump') {
                const jump = Math.abs(Math.sin(t * 4));
                grp.position.y = initialY + jump * 0.9;
                lLegGrp.rotation.x = -jump * 0.4; rLegGrp.rotation.x = -jump * 0.4;
              } else if (action === 'dance') {
                grp.rotation.y = Math.sin(t * 2.5) * 0.25;
                grp.position.y = initialY + Math.abs(Math.sin(t * 5)) * 0.15;
                lArmGrp.rotation.z = Math.sin(t * 2.5) * 0.7;
                rArmGrp.rotation.z = -Math.sin(t * 2.5) * 0.7;
              } else if (action === 'celebrate') {
                lArmGrp.rotation.x = -1.8 + Math.sin(t*6)*0.2;
                rArmGrp.rotation.x = -1.8 + Math.cos(t*6)*0.2;
                grp.position.y = initialY + Math.abs(Math.sin(t*5))*0.25;
              } else if (action === 'think') {
                rArmGrp.rotation.x = -0.8; rArmGrp.rotation.z = -0.4;
                headMesh.rotation.y = -0.3; headMesh.rotation.x = 0.12;
                lArmGrp.rotation.x = -0.2;
              } else if (action === 'react') {
                grp.position.y = initialY + Math.sin(t * 8) * 0.05;
                headMesh.rotation.z = Math.sin(t * 4) * 0.15;
              } else {
                // idle
                grp.position.y = initialY + Math.sin(t * 2.2) * 0.03;
                headMesh.rotation.y = Math.sin(t * 1.2) * 0.07;
                headMesh.rotation.x = Math.sin(t * 0.9) * 0.03;
              }
            }
          };
          characterInstances.push(instance);
          return instance;
        }

        if (Array.isArray(desc.characters)) desc.characters.forEach(createEggCharacter);

        // ── Particle System ────────────────────────────────────────────────
        const particleSystems = [];
        if (Array.isArray(desc.particles)) {
          desc.particles.forEach(ps => {
            const count = ps.count || 40;
            const geo = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);
            const velocities = [];
            const origins = [];
            const basePos = ps.position || [0, 1, 0];
            for (let i = 0; i < count; i++) {
              positions[i*3]   = basePos[0] + (Math.random()-0.5)*2;
              positions[i*3+1] = basePos[1] + Math.random()*2;
              positions[i*3+2] = basePos[2] + (Math.random()-0.5)*2;
              velocities.push([(Math.random()-0.5)*0.02, 0.01+Math.random()*0.02, (Math.random()-0.5)*0.02]);
              origins.push([positions[i*3], positions[i*3+1], positions[i*3+2]]);
            }
            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            const colors3 = {
              sparkles:'#ffdd44', confetti:'#ff6688', snow:'#ffffff',
              dust:'#c8a87a', fire_embers:'#ff4400'
            };
            const mat = new THREE.PointsMaterial({ color: colors3[ps.type]||'#ffffff', size: ps.type==='snow'?0.08:0.12, transparent:true, opacity:0.85 });
            const points = new THREE.Points(geo, mat);
            scene.add(points);
            particleSystems.push({ points, geo, velocities, origins, count, basePos, type: ps.type });
          });
        }

        function updateParticles(t) {
          particleSystems.forEach(ps => {
            const pos = ps.geo.attributes.position.array;
            for (let i = 0; i < ps.count; i++) {
              const origin = ps.origins[i];
              const age = ((t * 0.55 + i * 0.173) % 4 + 4) % 4;
              pos[i*3] = origin[0] + ps.velocities[i][0] * age * 60 + Math.sin(t * 0.7 + i) * 0.08;
              pos[i*3+1] = ps.basePos[1] + ((origin[1] - ps.basePos[1] + ps.velocities[i][1] * age * 60) % 4 + 4) % 4;
              pos[i*3+2] = origin[2] + ps.velocities[i][2] * age * 60 + Math.cos(t * 0.55 + i) * 0.08;
            }
            ps.geo.attributes.position.needsUpdate = true;
          });
        }

        // ── Camera Choreography ────────────────────────────────────────────
        let shakeTime = 0;
        function updateCamera(t) {
          if (!desc.cameraPath || desc.cameraPath.length === 0) {
            // Automatic continuous push-in & gliding camera arc (never static hold)
            const dur = Math.max(0.1, desc.duration || 5);
            const progress = Math.min(1, Math.max(0, t / dur));
            const smoothP = progress * progress * (3 - 2 * progress);
            const camX = Math.sin(smoothP * 0.35) * 0.7;
            const camY = 1.55 - smoothP * 0.15;
            const camZ = 4.0 - smoothP * 1.1; // Smooth push-in
            camera.position.set(camX, camY, camZ);
            camera.lookAt(0, 1.15, 0);
            return;
          }
          let beat = desc.cameraPath[0];
          for (const b of desc.cameraPath) {
            if (t >= b.startTime && t <= b.endTime) { beat = b; break; }
          }
          const dur = Math.max(0.001, beat.endTime - beat.startTime);
          let p = Math.min(1, Math.max(0, (t - beat.startTime) / dur));
          if (beat.easing === 'easeInOut') p = p*p*(3-2*p);
          else if (beat.easing === 'overshoot') { p = p<0.85 ? p/0.85 : 1+(1-p)/0.15*0.08; }

          const [sx,sy,sz] = beat.startPos, [ex,ey,ez] = beat.endPos;
          const [stx,sty,stz] = beat.startLookAt, [etx,ety,etz] = beat.endLookAt;
          const beatProgress = p;
          const shake = beat.shake ? Math.sin(t * 55) * 0.025 * (1 - beatProgress) : 0;
          camera.position.set(sx+(ex-sx)*p+shake, sy+(ey-sy)*p, sz+(ez-sz)*p);
          camera.lookAt(stx+(etx-stx)*p, sty+(ety-sty)*p, stz+(etz-stz)*p);
          camera.rotation.z += Math.sin(t * 1.15) * 0.018;
          if (beat.fov) { camera.fov = beat.fov; camera.updateProjectionMatrix(); }
        }

        // ── Timed Captions (Disabled per user requirement) ─────────────────
        function updateCaptions(t) {
          if (captionEl) captionEl.innerHTML = '';
        }

        // ── Transition In ──────────────────────────────────────────────────
        if (transitionOverlay) {
          const ti = desc.transitionIn || 'fade';
          if (ti === 'fade') {
            transitionOverlay.style.opacity = '1';
            setTimeout(() => { transitionOverlay.style.opacity = '0'; }, 80);
            setTimeout(() => { transitionOverlay.style.display = 'none'; }, 620);
          } else if (ti === 'none') {
            transitionOverlay.style.opacity = '0'; transitionOverlay.style.display = 'none';
          } else {
            transitionOverlay.style.opacity = '1';
            setTimeout(() => { transitionOverlay.style.opacity = '0'; }, 80);
            setTimeout(() => { transitionOverlay.style.display = 'none'; }, 620);
          }
        }

        // ── Main Seek ──────────────────────────────────────────────────────
        function seek(timeSec) {
          updateCamera(timeSec);
          characterInstances.forEach(c => c.update(timeSec));
          updateCaptions(timeSec);
          updateParticles(timeSec);
          renderer.render(scene, camera);
        }

        function handleResize() {
          const w = root.clientWidth || window.innerWidth;
          const h = root.clientHeight || window.innerHeight;
          camera.aspect = w / h; camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          renderer.render(scene, camera);
        }

        window.addEventListener('resize', handleResize);
        setTimeout(handleResize, 60);

        window._animeraThreeControllers = window._animeraThreeControllers || {};
        window._animeraThreeControllers[stageId] = {
          seek,
          resize: handleResize,
          destroy: function() { window.removeEventListener('resize', handleResize); renderer.dispose(); }
        };

        seek(0);
      })();
    </script>
  `;
}
