// Gabungkan src/index.html + css + js jadi satu berkas: dist/label-qr-generator.html (tanpa dependensi).
// Pakai: node scripts/build-single.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), src = join(root, 'src');
let html = readFileSync(join(src, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, p) => `<style>\n${readFileSync(join(src, p), 'utf8')}\n</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, p) => `<script>\n${readFileSync(join(src, p), 'utf8').replace(/<\/script>/g, '<\\/script>')}\n</script>`);
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'label-qr-generator.html'), html);
console.log('dist/label-qr-generator.html', (html.length / 1024).toFixed(1) + ' KB');
