const { execFileSync } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const electronExe = path.join(rootDir, 'node_modules', 'electron', 'dist', 'electron.exe');
const env = { ...process.env, ELECTRON_RUN_AS_NODE: '1' };

console.log('===> 1. Building Vite Production Bundle...');
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
execFileSync(electronExe, [viteBin, 'build'], { cwd: rootDir, env, stdio: 'inherit' });

console.log('===> 2. Compiling Electron Main and Preload...');
const esbuildBin = path.join(rootDir, 'node_modules', 'esbuild', 'bin', 'esbuild');
execFileSync(electronExe, [
  esbuildBin,
  'electron/main.ts',
  '--bundle',
  '--platform=node',
  '--format=cjs',
  '--outfile=dist-electron/main.cjs',
  '--external:electron'
], { cwd: rootDir, env, stdio: 'inherit' });

execFileSync(electronExe, [
  esbuildBin,
  'electron/preload.ts',
  '--bundle',
  '--platform=node',
  '--format=cjs',
  '--outfile=dist-electron/preload.cjs',
  '--external:electron'
], { cwd: rootDir, env, stdio: 'inherit' });

console.log('===> 3. Packaging Windows Installer with electron-builder...');
process.argv = ['C:\\Program Files\\nodejs\\node.exe', 'electron-builder', '--win'];
require('../node_modules/electron-builder/out/cli/cli.js');
