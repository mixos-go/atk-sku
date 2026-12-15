// Gabungkan src/index.html + css + js + font + seni jadi satu berkas: dist/label-qr-generator.html (tanpa dependensi).
// Pakai: node scripts/build-single.mjs   (bila perlu seni/gerak ulang: npm run art)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), src = join(root, 'src');
const mime = { '.woff': 'font/woff', '.otf': 'font/otf' };
let html = readFileSync(join(src, 'index.html'), 'utf8');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, p) => {
  let css = readFileSync(join(src, p), 'utf8');
  css = css.replace(/url\("(\.\.\/assets\/fonts\/[^"]+)"\)/g, (_m, u) => { const f = join(src, p, '..', u); return `url("data:${mime[extname(f)]};base64,${readFileSync(f).toString('base64')}")`; });
  return `<style>\n${css}\n</style>`;
});
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, p) => `<script>\n${readFileSync(join(src, p), 'utf8').replace(/<\/script>/g, '<\\/script>')}\n</script>`);
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'label-qr-generator.html'), html);
console.log('dist/label-qr-generator.html', (html.length / 1024).toFixed(1) + ' KB');
