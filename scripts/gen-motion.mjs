// Pegas teredam -> kurva CSS linear() + modul JS. Pakai: node scripts/gen-motion.mjs
// Tiap token: ζ (redaman), ω (kekakuan), dur (ms). ζ<1 = overshoot kecil lalu mengendap.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SPR = {
  settle: { z: 0.78, w: 11, dur: 520 },   // tenang: marker nav, segmen, panel
  snap:   { z: 0.62, w: 16, dur: 420 },   // lincah: toggle, tombol, chip
  thunk:  { z: 0.45, w: 20, dur: 640 }    // berat: stempel mendarat, toast
};
const step = (t, z, w) => { const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); };
// sampel langsung 0..T dengan T = waktu menuju mengendap (4/(zω))
const sample = ({ z, w }) => { const T = 4 / (z * w), N = 40, p = []; for (let i = 0; i <= N; i++) p.push(+step((i / N) * T, z, w).toFixed(4)); p[N] = 1; return { pts: p, T }; };
let css = '/* GENERATED oleh scripts/gen-motion.mjs. Jangan diedit manual. */\n:root{\n', js = {};
for (const [k, s] of Object.entries(SPR)) {
  const { pts, T } = sample(s), str = 'linear(' + pts.map((x, i) => i === 0 ? '0' : i === pts.length - 1 ? '1' : x).join(', ') + ')';
  css += `  --spring-${k}:${str};\n  --spring-${k}-dur:${s.dur}ms;\n`; js[k] = { easing: str, duration: s.dur };
}
css += '  --ease-out:cubic-bezier(.2,.8,.2,1);\n  --ease-in-out:cubic-bezier(.65,0,.35,1);\n  --dur-fast:140ms;\n  --dur-base:240ms;\n  --dur-slow:480ms;\n}\n';
writeFileSync(join(root, 'src/css/motion.generated.css'), css);
writeFileSync(join(root, 'src/js/motion/curves.generated.js'), `/* GENERATED oleh scripts/gen-motion.mjs. Jangan diedit manual. */\n(function(){'use strict';var LQ=window.LQ=window.LQ||{};LQ.curves=${JSON.stringify(js)};LQ.curves.out='cubic-bezier(.2,.8,.2,1)';})();\n`);
console.log('motion:', Object.keys(js).join(', '));
