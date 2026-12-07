import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const electronDir = path.join(root, 'node_modules', 'electron');
const pathFile = path.join(electronDir, 'path.txt');

if (!fs.existsSync(pathFile)) {
  throw new Error(
    'Binary Electron tidak ditemukan. Jalankan "npm run repair-electron" lalu ulangi "npm start".'
  );
}

const relativeBinary = fs.readFileSync(pathFile, 'utf8').trim();
let binary = path.resolve(electronDir, 'dist', relativeBinary);
if (process.platform === 'win32' && !binary.toLowerCase().endsWith('.exe')) {
  binary = `${binary}.exe`;
}
if (!relativeBinary || !fs.existsSync(binary)) {
  throw new Error(
    `Binary Electron tidak lengkap (${binary}). Jalankan "npm run repair-electron".`
  );
}

console.log(`Electron siap: ${binary}`);
