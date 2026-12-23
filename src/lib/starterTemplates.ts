/**
 * Animera Motion Studio - Starter Animation Templates
 * Provides instant, high-fidelity starter animations so a new project is NEVER blank.
 */

import { getStyleById } from './styleEngine';

export interface StarterAnimation {
  title: string;
  duration: number;
  timelineSegments: number[];
  html: string;
  css: string;
  narration?: string;
}

export function getStarterAnimationForStyle(
  styleId: string = '3d-informational',
  title: string = 'New Studio Scene',
  aspectRatio: string = '16:9'
): StarterAnimation {
  const styleDef = getStyleById(styleId);
  const engine = styleDef?.engine || '2d-css';
  const styleName = styleDef?.name || 'Studio Motion';
  const emoji = styleDef?.iconEmoji || '✨';

  if (engine === '3d-threejs' || styleId === '3d-informational' || styleId === '3d-cartoon') {
    return {
      title,
      duration: 6,
      timelineSegments: [6],
      html: `
<div id="threejs-container" style="width:100%; height:100%; position:relative; overflow:hidden;"></div>
<script>
(function() {
  const container = document.getElementById('threejs-container');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1628);

  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(4, 3, 6);
  camera.lookAt(0, 0.8, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Perspective floor grid
  const grid = new THREE.GridHelper(30, 30, 0x0ea5e9, 0x1a3a6a);
  grid.position.y = 0;
  scene.add(grid);

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
  dirLight.position.set(5, 10, 7);
  scene.add(dirLight);
  const rimLight = new THREE.PointLight(0xf5d020, 1.5, 20);
  rimLight.position.set(-5, 4, -4);
  scene.add(rimLight);

  // Hero stylized centerpiece
  const group = new THREE.Group();
  scene.add(group);

  const mat1 = new THREE.MeshToonMaterial({ color: 0x0284c7 });
  const mat2 = new THREE.MeshToonMaterial({ color: 0x38bdf8 });
  const matGold = new THREE.MeshToonMaterial({ color: 0xfacc15 });

  const coreGeo = new THREE.DodecahedronGeometry(1.2, 0);
  const coreMesh = new THREE.Mesh(coreGeo, mat1);
  coreMesh.position.y = 1.3;
  group.add(coreMesh);

  const ringGeo = new THREE.TorusGeometry(1.8, 0.08, 16, 64);
  const ringMesh = new THREE.Mesh(ringGeo, mat2);
  ringMesh.rotation.x = Math.PI / 3;
  ringMesh.position.y = 1.3;
  group.add(ringMesh);

  const satGeo = new THREE.SphereGeometry(0.25, 16, 16);
  const satMesh = new THREE.Mesh(satGeo, matGold);
  satMesh.position.set(1.9, 1.3, 0);
  group.add(satMesh);

  let startTime = performance.now();
  function animate() {
    requestAnimationFrame(animate);
    const elapsed = (performance.now() - startTime) / 1000;
    // Smooth camera glide & push-in
    camera.position.x = 4.2 * Math.cos(elapsed * 0.25);
    camera.position.z = 5.2 + Math.sin(elapsed * 0.25) * 1.5;
    camera.position.y = 2.4 + Math.sin(elapsed * 0.3) * 0.4;
    camera.lookAt(0, 1.1, 0);

    coreMesh.rotation.y = elapsed * 0.6;
    coreMesh.rotation.x = elapsed * 0.3;
    ringMesh.rotation.z = elapsed * 0.4;
    satMesh.position.x = Math.cos(elapsed * 1.5) * 2.0;
    satMesh.position.z = Math.sin(elapsed * 1.5) * 2.0;
    satMesh.position.y = 1.3 + Math.sin(elapsed * 3) * 0.2;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
})();
</script>
      `,
      css: `/* Clean 3D Stage - zero text obstruction */`,
    };
  }

  if (engine === 'map' || styleId === 'map') {
    return {
      title,
      duration: 6,
      timelineSegments: [6],
      html: `
<div class="map-globe-wrapper">
  <div class="globe-sphere">
    <div class="globe-grid"></div>
    <div class="globe-glow"></div>
    <div class="waypoint-pin pin-a">
      <div class="pin-ring"></div>
      <div class="pin-dot"></div>
      <div class="pin-label">WAYPOINT ALPHA</div>
    </div>
    <div class="waypoint-pin pin-b">
      <div class="pin-ring"></div>
      <div class="pin-dot"></div>
      <div class="pin-label">DESTINATION OMEGA</div>
    </div>
    <svg class="flight-arc" viewBox="0 0 400 300">
      <path d="M 120 180 Q 200 60 300 130" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="6,6" class="pulsing-line"/>
    </svg>
  </div>
  <div class="map-hud">
    <div class="hud-badge">${emoji} ${styleName}</div>
    <div class="hud-title">${title}</div>
    <div class="hud-sub">3D Flight Path &amp; Topographic Journey Ready</div>
  </div>
</div>
      `,
      css: `
.map-globe-wrapper {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, #111827 0%, #030712 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.globe-sphere {
  position: relative;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #1e293b 0%, #0f172a 60%, #020617 100%);
  box-shadow: 0 0 60px rgba(14, 165, 233, 0.25), inset -20px -20px 50px rgba(0,0,0,0.8);
  border: 1px solid rgba(56, 189, 248, 0.2);
}
.globe-grid {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background-image: 
    radial-gradient(circle, rgba(56, 189, 248, 0.25) 1px, transparent 1px),
    linear-gradient(to right, rgba(56, 189, 248, 0.08) 1px, transparent 1px);
  background-size: 24px 24px, 40px 40px;
  animation: globeRotate 20s linear infinite;
}
@keyframes globeRotate {
  from { background-position: 0 0; }
  to { background-position: 240px 0; }
}
.waypoint-pin {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.pin-a { top: 160px; left: 100px; }
.pin-b { top: 110px; left: 280px; }
.pin-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #f59e0b;
  box-shadow: 0 0 12px #f59e0b;
}
.pin-ring {
  position: absolute;
  top: 0;
  left: calc(50% - 10px);
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #f59e0b;
  animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
}
@keyframes ping {
  75%, 100% { transform: scale(2.2); opacity: 0; }
}
.pin-label {
  font-size: 9px;
  font-weight: 700;
  color: #f8fafc;
  background: rgba(15, 23, 42, 0.85);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid rgba(255,255,255,0.1);
  white-space: nowrap;
}
.flight-arc {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.pulsing-line {
  animation: dash 1.5s linear infinite;
}
@keyframes dash {
  to { stroke-dashoffset: -24; }
}
.map-hud {
  position: absolute;
  bottom: 24px;
  left: 28px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.hud-badge {
  font-size: 10px;
  font-weight: 700;
  color: #38bdf8;
  background: rgba(14, 165, 233, 0.15);
  border: 1px solid rgba(56, 189, 248, 0.3);
  padding: 3px 8px;
  border-radius: 6px;
  width: fit-content;
}
.hud-title {
  font-size: 20px;
  font-weight: 800;
  color: #ffffff;
}
.hud-sub {
  font-size: 11px;
  color: #94a3b8;
}
      `,
    };
  }

  // Default Cinematic 2D / Graphic / Kinetic Starter
  return {
    title,
    duration: 5,
    timelineSegments: [5],
    html: `
<div class="motion-starter-stage">
  <div class="bg-kinetic-lines"></div>
  <div class="hero-card">
    <div class="badge-row">
      <span class="style-pill">${emoji} ${styleName}</span>
      <span class="aspect-pill">${aspectRatio}</span>
    </div>
    <h1 class="main-title">${title}</h1>
    <p class="subtitle">Directing Studio Active &bull; Ready for Scene Narration</p>
    <div class="soundwave-bar">
      <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
    </div>
  </div>
</div>
    `,
    css: `
.motion-starter-stage {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, #18181b 0%, #09090b 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.bg-kinetic-lines {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
  background-size: 32px 32px;
  animation: panGrid 15s linear infinite;
}
@keyframes panGrid {
  from { background-position: 0 0; }
  to { background-position: 64px 64px; }
}
.hero-card {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: 32px 40px;
  border-radius: 20px;
  background: rgba(24, 24, 27, 0.65);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(16px);
  animation: cardFloat 4s ease-in-out infinite alternate;
}
@keyframes cardFloat {
  0% { transform: translateY(0px); }
  100% { transform: translateY(-8px); }
}
.badge-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 14px;
}
.style-pill {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  font-weight: 700;
  color: #fafafa;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 4px 12px;
  border-radius: 9999px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.aspect-pill {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 10px;
  font-weight: 600;
  color: #a1a1aa;
  background: rgba(0, 0, 0, 0.4);
  padding: 4px 10px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.main-title {
  font-size: 28px;
  font-weight: 800;
  color: #ffffff;
  margin: 0 0 8px 0;
  letter-spacing: -0.03em;
  background: linear-gradient(180deg, #ffffff 0%, #d4d4d8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.subtitle {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12px;
  color: #71717a;
  margin: 0 0 20px 0;
}
.soundwave-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 20px;
}
.soundwave-bar span {
  display: block;
  width: 3px;
  height: 6px;
  background: #e4e4e7;
  border-radius: 2px;
  animation: wave 1.2s ease-in-out infinite alternate;
}
.soundwave-bar span:nth-child(2) { animation-delay: 0.15s; }
.soundwave-bar span:nth-child(3) { animation-delay: 0.3s; }
.soundwave-bar span:nth-child(4) { animation-delay: 0.45s; }
.soundwave-bar span:nth-child(5) { animation-delay: 0.6s; }
.soundwave-bar span:nth-child(6) { animation-delay: 0.75s; }
.soundwave-bar span:nth-child(7) { animation-delay: 0.9s; }
.soundwave-bar span:nth-child(8) { animation-delay: 1.05s; }
@keyframes wave {
  0% { height: 4px; opacity: 0.3; }
  100% { height: 18px; opacity: 1; }
}
    `,
  };
}
