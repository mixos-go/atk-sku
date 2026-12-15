// Adegan: tiap adegan = {w,h,svg}. Grup bernama class art-* dipakai mesin gerak (js/motion) untuk animasi.
import * as S from './shapes.mjs';
const { v } = S;

export const scenes = {
  // Daftar SKU kosong: gulungan + label menyembul keluar dari jendela lengkung
  empty: { w: 440, h: 300, build: () =>
    S.rect(8, 40, 424, 236, 40, v('blush')) +
    S.g(S.path(S.archPath(268, 60, 132, 200), v('paper')) + S.g(S.label(284, 96, 100, 54, { seed: 11, tilt: -6 }) + S.label(292, 162, 100, 54, { seed: 5, tilt: 4 }), 'class="art-labels"') , 'class="art-arch"') +
    S.g(S.roll(120, 170, 78), 'class="art-roll"') +
    S.g(S.sticker(70, 70, 30, v('red')), 'class="art-sticker"') },
  // Mencetak: printer + label keluar (hanya digeser saat status sending)
  printing: { w: 440, h: 280, build: () =>
    S.rect(8, 30, 424, 232, 40, v('blush')) +
    S.g(S.cut(150, 214, 150) + S.label(158, 176, 140, 64, { seed: 21 }), 'class="art-feed"') +
    S.g(S.printer(80, 64, 280), 'class="art-printer"') +
    S.g(S.label(172, 150, 112, 52, { seed: 9, shadow: false }), 'class="art-out"') +
    S.rect(100, 232, 240, 10, 5, v('ink'), 'opacity=".12"') },
  // Selesai: tumpukan label + stempel menghantam
  done: { w: 440, h: 280, build: () =>
    S.rect(8, 30, 424, 232, 40, v('green2')) +
    S.label(96, 128, 160, 80, { seed: 3, tilt: -8 }) + S.label(110, 112, 160, 80, { seed: 14, tilt: 3 }) + S.label(130, 92, 160, 80, { seed: 8, tilt: -2 }) +
    S.g(S.stamp(318, 120, 62, { color: v('green'), tilt: -14 }), 'class="art-stamp"') +
    S.dots(60, 60, 4, 2, 14, 2.5, v('green')) },
  // Printer tidak terdeteksi
  offline: { w: 440, h: 260, build: () =>
    S.rect(8, 30, 424, 212, 40, v('kraft2')) +
    S.g(S.printer(110, 62, 250, { led: v('red'), slot: false }), 'class="art-printer"') +
    S.g(S.plug(48, 196) + S.circle(48, 196, 5, v('red')), 'class="art-plug"') +
    S.g(S.stroke('M356 62l16-16M372 78l16-16M388 94l12-12', v('red'), 4), 'class="art-sparks"') },
  // Kepala Panduan: label + gulungan + barcode + scallop
  guide: { w: 460, h: 300, build: () =>
    S.path(S.scallopPath(300, 150, 128, 14), v('kraft')) +
    S.g(S.label(210, 90, 172, 86, { seed: 17, tilt: -7 }), 'class="art-label"') +
    S.g(S.roll(104, 188, 64), 'class="art-roll"') +
    S.rect(206, 204, 150, 58, 12, v('paper')) + S.bars(218, 214, 126, 34, 9) +
    S.g(S.stamp(380, 64, 38, { color: v('red'), tilt: 12 }), 'class="art-stamp"') },
  // Update siap
  update: { w: 120, h: 96, build: () => S.path(S.scallopPath(60, 48, 38, 10), v('kraft')) + S.stroke('M60 30v28M48 48l12 12 12-12', v('ink'), 6) },
  // Kartu fitur Cetak: label + QR besar
  qrcard: { w: 200, h: 200, build: () => S.rect(10, 10, 180, 180, 20, v('white'), `stroke="${v('ink')}" stroke-width="3"`) + S.qr(32, 32, 136, 31) + S.mark(86, 86, 28, v('red')) },
  // aset tenang untuk area kosong
  rail: { w: 176, h: 150, build: () => S.quietRoll(128, 92, 44) + `<path d="M84 92H8" stroke="${v('mute')}" stroke-width="2" stroke-dasharray="3 6" stroke-linecap="round"/>` + S.g(S.quietLabel(14, 30, 74, 34, 5), 'class="art-rlabel"') + S.g(S.quietLabel(30, 74, 74, 34, 9), 'class="art-rlabel2"') + S.stroke('M124 138v-6', v('mute'), 2) },
  strip: { w: 420, h: 96, build: () => S.quietRoll(52, 48, 36) + S.rect(84, 24, 320, 48, 8, v('paper'), `stroke="${v('mute')}" stroke-width="2"`) + [0, 1, 2].map(i => S.quietLabel(92 + i * 104, 30, 96, 36, 3 + i * 4)).join('') + S.cut(404, 18, 0) + `<path d="M404 14v68" stroke="${v('mute')}" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round"/>` },
  flow: { w: 420, h: 84, build: () => S.clipboard(18, 16) + S.dashArrow(76, 44, 64) + S.quietLabel(154, 26, 80, 36, 11) + S.dashArrow(246, 44, 64) + S.g(S.printer(324, 22, 78, { led: v('mute'), slot: false }), 'opacity=".55" stroke="' + v('mute') + '" stroke-width="1.5"') },
  pmok: { w: 48, h: 38, build: () => S.pmini('ok') },
  pmwarn: { w: 48, h: 38, build: () => S.pmini('warn') },
  pmidle: { w: 48, h: 38, build: () => S.pmini('idle') }
};
