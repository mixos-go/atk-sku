// Pakai: node scripts/gen-art.mjs  -> src/assets/art/*.svg, src/js/ui/art.generated.js, src/css/shapes.generated.css
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scenes } from './art/scenes.mjs';
import * as S from './art/shapes.mjs';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, 'src/assets/art');
mkdirSync(out, { recursive: true });
const all = {};
for (const [k, sc] of Object.entries(scenes)) { all[k] = S.svg(sc.w, sc.h, sc.build()); writeFileSync(join(out, `scene-${k}.svg`), all[k]); }
writeFileSync(join(root, 'src/js/ui/art.generated.js'), `/* GENERATED oleh scripts/gen-art.mjs dari scripts/art/*. Jangan diedit manual. */\n(function(){'use strict';var LQ=window.LQ=window.LQ||{};LQ.art={scenes:${JSON.stringify(all)},scene:function(k,cls){var s=LQ.art.scenes[k]||'';return cls?s.replace('<svg ','<svg class="'+cls+'" '):s}};})();\n`);
// mask bentuk sebagai data-URI untuk CSS mask-image (warna tidak penting, hanya alpha)
const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const mk = (w, h, body) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>${body}</svg>`;
const scallop = mk(100, 100, `<path d='${S.scallopPath(50, 50, 40, 14, .1)}' fill='#000'/>`);
const arch = mk(100, 120, `<path d='${S.archPath(0, 0, 100, 120)}' fill='#000'/>`);
const tail = mk(40, 28, `<path d='M0 0H40L6 28Z' fill='#000'/>`);
const tailL = mk(40, 28, `<path d='M0 0H40L34 28Z' fill='#000'/>`);
writeFileSync(join(root, 'src/css/shapes.generated.css'), `/* GENERATED oleh scripts/gen-art.mjs. Jangan diedit manual. Bentuk: scallop, arch, ekor panel (notch). */
:root{--mask-scallop:${uri(scallop)};--mask-arch:${uri(arch)};--mask-tail:${uri(tail)};--mask-tail-r:${uri(tailL)}}
.shape-scallop{-webkit-mask:var(--mask-scallop) center/100% 100% no-repeat;mask:var(--mask-scallop) center/100% 100% no-repeat}
.shape-arch{-webkit-mask:var(--mask-arch) center/100% 100% no-repeat;mask:var(--mask-arch) center/100% 100% no-repeat}
`);
console.log('art:', Object.keys(all).join(', '));
