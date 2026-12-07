import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const electronDir = path.join(root, 'node_modules', 'electron');

// Hapus hanya paket Electron yang rusak; dependency aplikasi lain tetap dipertahankan.
fs.rmSync(electronDir, { recursive: true, force: true });

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const result = spawnSync(npm, ['install', '--save-dev', '--save-exact', 'electron@33.4.11', '--force'], {
  cwd: root,
  stdio: 'inherit',
  shell: false
});

if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

console.log('Electron berhasil dipulihkan. Jalankan: npm start');
