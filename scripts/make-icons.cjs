/**
 * Animera Icon Generator — uses ffmpeg to resize PNG to proper ICO sizes
 * then builds a valid multi-resolution .ico file
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const pngToIco = require('png-to-ico');

const SRC = 'C:\\Users\\gzone\\.gemini\\antigravity\\brain\\6d7e65e7-e298-44e8-a32f-e84bb350112c\\.user_uploaded\\media_1791824977477_729b9099.png';

const FFMPEG = 'C:\\Python313\\Lib\\ffmpeg-N-119410-g33d0d1c672-win64-gpl-shared\\bin\\ffmpeg.exe';

const ROOT = path.join(__dirname, '..');
const buildDir = path.join(ROOT, 'build');
const publicDir = path.join(ROOT, 'public');
const tmpDir = path.join(ROOT, 'node_modules', '.icon-tmp');

if (!fs.existsSync(buildDir)) fs.mkdirSync(buildDir, { recursive: true });
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

// Copy full-res PNG for in-app use
fs.copyFileSync(SRC, path.join(buildDir, 'icon.png'));
fs.copyFileSync(SRC, path.join(publicDir, 'favicon.png'));
fs.copyFileSync(SRC, path.join(publicDir, 'logo.png'));
console.log('✓ Copied icon.png / logo.png / favicon.png');

// Resize to each standard ICO size using ffmpeg
const sizes = [16, 32, 48, 64, 128, 256];
const resizedPngs = [];

for (const size of sizes) {
  const outPath = path.join(tmpDir, `icon_${size}.png`);
  execFileSync(FFMPEG, [
    '-y', '-i', SRC,
    '-vf', `scale=${size}:${size}:flags=lanczos`,
    outPath
  ], { stdio: 'pipe' });
  resizedPngs.push(outPath);
  console.log(`✓ Resized → ${size}×${size}`);
}

// Build multi-resolution ICO from the resized PNGs
const convert = require('png-to-ico').default || require('png-to-ico').imagesToIco || require('png-to-ico');
convert(resizedPngs)
  .then(buf => {
    const icoPath = path.join(buildDir, 'icon.ico');
    fs.writeFileSync(icoPath, buf);
    console.log(`✓ Created ${icoPath} (${(buf.length / 1024).toFixed(1)} KB)`);

    // Clean up tmp
    resizedPngs.forEach(p => { try { fs.unlinkSync(p); } catch {} });

    console.log('\nAll done! Now run: npm run electron:dist');
  })
  .catch(err => {
    console.error('ICO conversion failed:', err.message);
    process.exit(1);
  });
