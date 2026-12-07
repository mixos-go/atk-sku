/* Layar 2: Pengaturan. Kartu perhitungan hidup (diperbarui tiap input), preset, ukuran, koreksi posisi, QR & logo, printer, tampilan. */
(function () {
  'use strict';
  var PRESETS = [
    { n: '3 × 33×15 (referensi foto)', v: { w: 33, h: 15, c: 3, g: 3, gv: 3 } },
    { n: '2 × 50×25', v: { w: 50, h: 25, c: 2, g: 3, gv: 3 } },
    { n: '1 × 40×30', v: { w: 40, h: 30, c: 1, g: 0, gv: 3 } }
  ];
  function calcHTML() {
    var cfg = LQ.S.cfg, P = LQ.label.prep(LQ.S.skus, cfg), c = LQ.calc(cfg, P), w = LQ.calc.warnings(cfg, c, P), pct = Math.min(100, Math.round(c.util * 100));
    return '<div class="row sp"><b>Hasil perhitungan</b><span class="pill-st" style="--c:var(--warn)">Belum diuji</span></div>' +
      '<div style="margin-top:8px"><div class="kv"><span class="mut">Lebar kertas di driver</span><b>' + LQ.fmt(c.pw, 2) + ' mm · ' + c.pwDots + ' titik</b></div>' +
      '<div class="kv"><span class="mut">Tinggi label</span><b>' + LQ.fmt(cfg.h, 2) + ' mm · ' + c.hDots + ' titik</b></div>' +
      '<div class="kv"><span class="mut">1 label / celah samping</span><b>' + c.wDots + ' / ' + c.gDots + ' titik</b></div>' +
      '<div class="kv"><span class="mut">QR terkecil</span><b>' + (c.n ? c.minMod + ' titik/modul · ' + LQ.fmt(c.modMm, 2) + ' mm' : 'belum ada SKU') + '</b></div></div>' +
      '<div class="bar' + (c.util > .95 ? ' is-low' : '') + '"><i style="width:' + pct + '%' + (c.over ? ';background:var(--bad)' : '') + '"></i></div>' +
      '<div class="sm mut" style="margin-top:8px">Terpakai ' + Math.round(c.util * 100) + '% dari lebar cetak ' + cfg.maxw + ' mm</div>' +
      w.map(function (x) { return '<div class="note" style="--c:var(--' + x.l + ');margin-top:12px">' + LQ.icon('wr') + '<span>' + LQ.esc(x.t) + '</span></div>'; }).join('');
  }
  LQ.screens.settings = function (el) {
    var S = LQ.S, ui = LQ.ui;
    el.innerHTML = ui.head('Pengaturan', 'Angka di sini jadi dasar pratinjau, cetak, dan Excel. Simpan otomatis di perangkat ini.') +
      '<div class="gcols"><div class="card" id="calc"></div>' +
      '<div class="sec">Preset ukuran</div><div class="chips" id="pre">' + PRESETS.map(function (p, i) { return '<button class="chip" data-p="' + i + '">' + p.n + '</button>'; }).join('') + '</div>' +
      '<div class="sec" style="margin-top:0">Ukuran label</div><div class="card"><div class="fgrid">' +
      ui.fld('w', 'Lebar label', 'mm', 15, 100, 0.5) + ui.fld('h', 'Tinggi label', 'mm', 8, 60, 0.5) +
      ui.fld('c', 'Label ke samping', 'kolom', 1, 8, 1) + ui.fld('g', 'Celah samping', 'mm', 0, 10, 0.5) +
      ui.fld('gv', 'Celah antar baris', 'mm', 0, 10, 0.5) + '</div></div>' +
      '<div class="sec">Koreksi posisi</div><div class="card"><div class="fgrid">' + ui.fld('ox', 'Geser kanan', 'mm', -10, 10, 0.5) + ui.fld('oy', 'Geser bawah', 'mm', -10, 10, 0.5) + '</div>' +
      '<p class="sm mut" style="margin-top:12px">Cetak uji 1 baris, ukur dengan penggaris, lalu geser per 0,5 mm. Lihat Panduan &gt; Kalibrasi.</p></div>' +
      '<div class="sec">QR dan teks</div><div class="card"><label class="fld"><span class="fl">Teks logo di tengah QR (wajib)</span><span class="inw"><input type="text" data-k="logo" maxlength="5" value="' + LQ.esc(S.cfg.logo) + '" autocapitalize="characters" spellcheck="false"></span></label>' +
      '<p class="sm mut" style="margin-top:8px">Ukuran huruf otomatis mengecil (sampai 5 pt) agar semua SKU muat, sama untuk semua label. Nilai ini adalah batas atasnya.</p><div class="fgrid" style="margin-top:12px">' + ui.fld('fmx', 'Huruf SKU maks.', 'pt', 5, 14, 0.5) + '</div>' +
      '<div class="list" style="margin-top:8px">' + ui.sw('num', 'Nomor urut di atas QR', 'Memudahkan mengurutkan label setelah dicetak. Mengambil 2,2 mm tinggi.') +
      ui.sw('dup', 'Teks SKU dua baris', 'Seperti cetakan lama (SKU tercetak dua kali di samping QR).') + '</div></div>' +
      '<div class="sec">Printer dan kertas</div><div class="card"><div class="fgrid">' +
      ui.sel('dpi', 'Resolusi', [[203, '203 dpi (DA210)'], [300, '300 dpi']]) + ui.sel('mode', 'Kertas', [['roll', 'Gulungan stiker'], ['a4', 'Lembar A4']]) +
      ui.sel('meth', 'Metode cetak', [['tspl', 'TSPL langsung'], ['browser', 'Peramban atau driver']]) + ui.sel('pgm', 'Kertas (peramban)', [['drv', 'Ikut driver'], ['css', 'Dari aplikasi']]) + ui.sel('rot', 'Putar (peramban)', [[0, '0°'], [90, '90° kanan'], [180, '180°'], [270, '270° (kiri)']]) + ui.fld('maxw', 'Lebar cetak maks.', 'mm', 20, 220, 1) + ui.sel('dir', 'Arah TSPL', [[1, '1 (umum)'], [0, '0 (balik)']]) + ui.fld('port', 'Port agen cetak', '', 1024, 65535, 1) + ui.fld('speed', 'Kecepatan (TSPL)', 'ips', 1, 6, 1) + ui.fld('dens', 'Kepekatan (TSPL)', '0-15', 0, 15, 1) + '</div>' +
      '<p class="sm mut" style="margin-top:12px">Kalau cetakan keluar miring/lanskap: biarkan <b>Ikut driver</b>, pilih kertas 105×15 mm di dialog cetak, lalu cetak uji (layar Cetak). Bila masih terputar, ubah <b>Putar isi cetak</b>. Lebar cetak maks. 108 mm adalah angka DA210 yang saya ketahui; cocokkan dengan manual printermu.</p></div>' +
      '<div class="sec">Tampilan</div><div class="card list" style="padding:4px 16px"><div class="item"><div class="grow"><div class="t">Mode gelap</div></div><span class="sw"><input type="checkbox" id="dark" aria-label="Mode gelap"' + (S.theme === 'dark' ? ' checked' : '') + '><i class="knob"></i></span></div></div>' +
      '<button type="button" class="btn btn--block" id="lck" style="margin-top:20px">' + LQ.icon('cp') + 'Simpan pengaturan ini sebagai bawaan</button><p class="sm mut" style="margin-top:8px">Termasuk geser kanan/bawah hasil kalibrasi. Tombol di bawah mengembalikan pengaturan ke bawaan ini.</p>' +
      '<button type="button" class="btn btn--sec btn--block" id="rst" style="margin-top:12px">' + LQ.icon('trs') + 'Kembalikan ke bawaan</button></div>';

    function refresh() { LQ.$('#calc').innerHTML = calcHTML(); }
    ui.bind(el, refresh); refresh();
    LQ.$('#dark').onchange = function (e) { LQ.theme(e.target.checked ? 'dark' : 'light'); };
    LQ.$('#pre').onclick = function (e) { var b = e.target.closest('[data-p]'); if (!b) return; Object.assign(S.cfg, PRESETS[+b.dataset.p].v); LQ.save(); LQ.route(); LQ.toast('Preset diterapkan'); };
    LQ.$('#lck').onclick = function () { LQ.toast(LQ.lock() ? 'Disimpan sebagai bawaan' : 'Gagal menyimpan'); };
    LQ.$('#rst').onclick = function () { var sk = S.skus; LQ.reset(); LQ.S.skus = sk; LQ.save(); LQ.theme(); LQ.route(); LQ.toast('Pengaturan dikembalikan (daftar SKU tetap)'); };
  };
})();
