// Art kit ATK-sku: primitif SVG untuk domain label (label, gulungan, printer, QR, stempel, mask).
// Semua warna lewat var(--a-*) dengan cadangan hex, jadi ikut tema saat SVG dipasang inline.
export const C = {
  ink: ['--a-ink', '#14100E'], ink2: ['--a-ink2', '#2A2320'], paper: ['--a-paper', '#FBF8F1'], paper2: ['--a-paper2', '#E7E0D1'],
  red: ['--a-red', '#ED1E24'], blush: ['--a-blush', '#FBD3CE'], kraft: ['--a-kraft', '#E0A862'], kraft2: ['--a-kraft2', '#F1D6AE'],
  green: ['--a-green', '#1F6F5C'], green2: ['--a-green2', '#CFE6DA'], mute: ['--a-mute', '#8F847C'], white: ['--a-white', '#FFFFFF']
};
export const v = k => `var(${C[k][0]},${C[k][1]})`;
const n = x => Math.round(x * 100) / 100;
export const svg = (w, h, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" role="img" aria-hidden="true" ${extra}>${body}</svg>`;
export const g = (body, attrs = '') => `<g ${attrs}>${body}</g>`;
export const rect = (x, y, w, h, r, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" ${extra}/>`;
export const circle = (cx, cy, r, fill, extra = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
export const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const stroke = (d, color, w = 4, extra = '') => `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`;
export const rot = (a, cx, cy) => `transform="rotate(${a} ${cx} ${cy})"`;
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

// logo "A" merah (jalur dari logo asli, viewBox 805x691)
export const LOGO = 'M293 0H504L805 691H354L236 393 230 388H178L174 399 289 691H0L149 339 202 333 180 264Z';
export const mark = (x, y, w, fill = v('red')) => `<path transform="translate(${n(x)} ${n(y)}) scale(${n(w / 805)})" d="${LOGO}" fill="${fill}"/>`;

// QR semu (bukan QR sungguhan): 3 penanda sudut + modul acak deterministik
export function qr(x, y, s, seed = 7, fg = v('ink'), bg = 'none') {
  const N = 21, m = s / N, r = rng(seed); let d = '';
  const fin = (ox, oy) => { d += `M${n(x + ox * m)} ${n(y + oy * m)}h${7 * m}v${7 * m}h${-7 * m}zM${n(x + (ox + 1) * m)} ${n(y + (oy + 1) * m)}v${5 * m}h${5 * m}v${-5 * m}zM${n(x + (ox + 2) * m)} ${n(y + (oy + 2) * m)}h${3 * m}v${3 * m}h${-3 * m}z`; };
  fin(0, 0); fin(14, 0); fin(0, 14);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if ((i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12)) continue;
    if (r() > 0.52) d += `M${n(x + i * m)} ${n(y + j * m)}h${m}v${m}h${-m}z`;
  }
  return (bg !== 'none' ? rect(x, y, s, s, 0, bg) : '') + `<path d="${d}" fill="${fg}" fill-rule="evenodd"/>`;
}
export function bars(x, y, w, h, seed = 3, fg = v('ink')) {
  const r = rng(seed); let d = '', cx = x;
  while (cx < x + w - 2) { const bw = 1 + Math.floor(r() * 3) * 1.5; if (r() > .4) d += `M${n(cx)} ${y}h${bw}v${h}h${-bw}z`; cx += bw + 1 + r() * 1.5; }
  return `<path d="${d}" fill="${fg}"/>`;
}
// label stiker: kertas + QR + teks SKU (garis) + tanda A
export function label(x, y, w, h, { seed = 7, fill = v('white'), tilt = 0, lines = 2, shadow = true } = {}) {
  const q = h - 14, body =
    (shadow ? rect(x + 3, y + 5, w, h, 8, v('ink'), 'opacity=".16"') : '') +
    rect(x, y, w, h, 8, fill, `stroke="${v('ink')}" stroke-width="2"`) +
    qr(x + 7, y + 7, q, seed) +
    Array.from({ length: lines }, (_, i) => rect(x + q + 16, y + 12 + i * 11, (w - q - 26) * (i ? .6 : .9), 5, 2.5, v('ink'))).join('') +
    mark(x + w - 20, y + h - 17, 11, v('red'));
  return tilt ? g(body, rot(tilt, x + w / 2, y + h / 2)) : body;
}
// gulungan stiker dilihat dari samping, dengan ekor label
export function roll(cx, cy, r, { tail = 90, fill = v('paper2') } = {}) {
  return circle(cx, cy, r, fill, `stroke="${v('ink')}" stroke-width="2.5"`) + circle(cx, cy, r * .62, v('kraft2'), `stroke="${v('ink')}" stroke-width="2"`) +
    circle(cx, cy, r * .3, v('kraft'), `stroke="${v('ink')}" stroke-width="2"`) + circle(cx, cy, r * .1, v('paper'), `stroke="${v('ink')}" stroke-width="2"`) +
    `<path d="M${n(cx + r * .2)} ${n(cy + r)}H${n(cx + r * .2 + tail)}V${n(cy + r + 14)}H${n(cx + r * .2 - 4)}z" fill="${fill}" stroke="${v('ink')}" stroke-width="2.5" stroke-linejoin="round"/>`;
}
// siluet TSC DA210: badan, tutup, celah keluar, lampu
export function printer(x, y, w, { led = v('green'), slot = true } = {}) {
  const h = w * .62;
  return rect(x, y + h * .22, w, h * .78, 18, v('ink')) + rect(x + w * .06, y, w * .88, h * .36, 16, v('ink2'), `stroke="${v('ink')}" stroke-width="2"`) +
    rect(x + w * .12, y + h * .06, w * .76, h * .06, 3, v('mute'), 'opacity=".55"') +
    (slot ? rect(x + w * .1, y + h * .52, w * .8, h * .1, 5, v('paper'), 'opacity=".12"') : '') +
    circle(x + w * .86, y + h * .82, w * .022, led) + rect(x + w * .1, y + h * .78, w * .16, w * .02, 2, v('mute'), 'opacity=".6"');
}
export function stamp(cx, cy, r, { color = v('red'), tilt = -12, mark: m = 'check' } = {}) {
  const inner = m === 'check' ? stroke(`M${cx - r * .34} ${cy + r * .02}l${r * .22} ${r * .26}l${r * .46} ${-r * .5}`, color, r * .12) : stroke(`M${cx - r * .3} ${cy - r * .3}l${r * .6} ${r * .6}M${cx + r * .3} ${cy - r * .3}l${-r * .6} ${r * .6}`, color, r * .12);
  return g(circle(cx, cy, r, 'none', `stroke="${color}" stroke-width="${r * .08}"`) + circle(cx, cy, r * .8, 'none', `stroke="${color}" stroke-width="${r * .04}" stroke-dasharray="${r * .1} ${r * .08}"`) + inner, rot(tilt, cx, cy));
}
export function scallopPath(cx, cy, r, count = 12, amp = .09) {
  let d = ''; for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2, a1 = ((i + 1) / count) * Math.PI * 2, am = (a0 + a1) / 2, R = r * (1 + amp);
    const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)], c = [cx + R * 1.12 * Math.cos(am), cy + R * 1.12 * Math.sin(am)];
    d += (i ? '' : `M${n(p0[0])} ${n(p0[1])}`) + `Q${n(c[0])} ${n(c[1])} ${n(p1[0])} ${n(p1[1])}`;
  } return d + 'Z';
}
export const sticker = (cx, cy, r, fill = v('red'), inkc = v('paper')) => path(scallopPath(cx, cy, r, 12), fill) + stroke(`M${cx - r * .32} ${cy}l${r * .2} ${r * .24}l${r * .42} ${-r * .46}`, inkc, r * .13);
// jendela lengkung (arch) dan jendela scallop sebagai clip
export const archPath = (x, y, w, h) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;
// panel berekor (speech-tail): kotak membulat + takik segitiga di tepi bawah
export function bubble(x, y, w, h, r, tailX, tail = 26, fill = v('ink')) {
  return path(`M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${tailX + tail}L${tailX} ${y + h + tail * .9}L${tailX + 2} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`, fill);
}
export const dots = (x, y, cols, rows, gap, r, fill) => { let s = ''; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) s += circle(x + i * gap, y + j * gap, r, fill); return s; };
export const cut = (x, y, w, fill = v('mute')) => `<path d="M${x} ${y}h${w}" stroke="${fill}" stroke-width="2" stroke-dasharray="6 6" stroke-linecap="round"/>`;
export const plug = (x, y, color = v('ink')) => stroke(`M${x} ${y}h26M${x + 26} ${y - 9}v18M${x + 34} ${y - 6}h14M${x + 34} ${y + 6}h14`, color, 4);
export { n as round, rng };

// ---- aset tenang (garis tipis, warna redup) untuk area kosong ----
const q = (k, w = 2) => `stroke="${v(k)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
export const quietLabel = (x, y, w, h, seed = 3, cls = '') => g(rect(x, y, w, h, 6, v('paper'), q('mute')) + qr(x + 5, y + 5, h - 10, seed, v('mute')) + rect(x + h, y + 9, (w - h - 8) * .9, 4, 2, v('mute'), 'opacity=".7"') + rect(x + h, y + 18, (w - h - 8) * .55, 4, 2, v('mute'), 'opacity=".45"'), cls ? `class="${cls}"` : '');
export const quietRoll = (cx, cy, r) => circle(cx, cy, r, v('paper2'), q('mute')) + circle(cx, cy, r * .6, v('kraft2'), q('mute')) + circle(cx, cy, r * .26, v('paper'), q('mute'));
export const clipboard = (x, y, w = 44, h = 56) => rect(x, y, w, h, 8, v('paper'), q('mute')) + rect(x + w * .3, y - 5, w * .4, 11, 4, v('kraft'), q('mute')) + [0, 1, 2].map(i => rect(x + 9, y + 18 + i * 11, w - 18 - (i === 2 ? 12 : 0), 4, 2, v('mute'), `opacity="${.7 - i * .15}"`)).join('');
export const dashArrow = (x, y, w) => `<path d="M${x} ${y}h${w}" stroke="${v('mute')}" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>` + stroke(`M${x + w - 7} ${y - 6}l8 6l-8 6`, v('mute'), 2.5);
// printer mini untuk status: state = ok | warn | idle
export function pmini(state) {
  const led = state === 'ok' ? v('green') : state === 'warn' ? v('red') : v('mute');
  return `<g class="pm-label">${rect(13, 20, 22, 14, 3, v('white'), q('ink', 1.5))}${rect(16, 24, 9, 2.5, 1, v('ink'))}${rect(16, 28, 14, 2.5, 1, v('mute'))}</g>` +
    rect(3, 12, 42, 20, 6, v('ink'), q('mute', 1.2)) + rect(8, 5, 32, 12, 5, v('ink2'), q('mute', 1.2)) + rect(9, 24, 30, 3, 1.5, v('paper'), 'opacity=".18"') +
    `<g class="pm-led">${circle(38, 28, 2.6, led)}</g>` +
    (state === 'warn' ? stroke('M41 2l3 3M45 6l-3 -1', v('red'), 2) : '') +
    (state === 'idle' ? `<g class="pm-scan">${rect(6, 7, 3, 9, 1.5, v('mute'), 'opacity=".9"')}</g>` : '');
}
