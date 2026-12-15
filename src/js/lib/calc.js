/* Perhitungan ukuran cetak. Cetak langsung TSPL sudah teruji di TSC DA210; jalur peramban belum diuji ulang.
   Angka adalah titik awal, dikoreksi lewat Geser kanan/bawah. */
(function () {
  'use strict';
  LQ.calc = function (cfg, P) {
    var C = Math.round(cfg.c), PW = C * cfg.w + (C - 1) * cfg.g, dpmm = cfg.dpi / 25.4, n = P ? P.items.length : 0, rows = Math.ceil(n / C);
    return { pw: PW, pwDots: Math.round(PW * dpmm), hDots: Math.round(cfg.h * dpmm), wDots: Math.round(cfg.w * dpmm), gDots: Math.round(cfg.g * dpmm),
      dpmm: dpmm, util: PW / cfg.maxw, over: PW > cfg.maxw, n: n, rows: rows, rollMm: rows * (cfg.h + cfg.gv),
      nQr: P ? P.nQr : 0, nBar: P ? P.nBar : 0, minMod: P ? P.minMod : 0, modMm: P && P.minMod ? P.minMod / dpmm : 0 };
  };
  LQ.calc.warnings = function (cfg, c, P) {
    var w = [];
    if (c.over) w.push({ l: 'bad', t: 'Lebar total ' + LQ.fmt(c.pw) + ' mm melewati lebar cetak maksimum ' + cfg.maxw + ' mm. Kurangi kolom, lebar, atau gap.' });
    if (P && P.fallback && P.fallback.length) w.push({ l: 'warn', t: P.fallback.length + ' SKU terlalu panjang untuk barcode batang di lebar label ini (No. ' + P.fallback.slice(0, 6).map(function (f) { return f.no; }).join(', ') + (P.fallback.length > 6 ? ', …' : '') + '), dicetak sebagai QR.' });
    if (P && P.nBar && P.barMin === 1) w.push({ l: 'warn', t: 'Barcode batang memakai 1 titik per modul (batang sangat tipis). Uji pindai dengan pemindaimu sebelum cetak banyak.' });
    if (c.n && c.nQr !== 0 && c.minMod && c.minMod < 3) w.push({ l: 'warn', t: 'QR hanya ' + c.minMod + ' titik per modul. Uji pindai dulu; tambah tinggi label atau matikan nomor urut.' });
    if (P && P.items.length && P.fs < 5.5) w.push({ l: 'warn', t: 'Teks SKU diperkecil sampai ' + LQ.fmt(P.fs, 2) + ' pt agar muat' + (P.cut ? ' dan sebagian SKU dipotong per huruf' : '') + '. Lebarkan label atau perkecil QR bila terlalu kecil.' });
    if (cfg.dpi !== 203) w.push({ l: 'warn', t: 'DA210 adalah 203 dpi. Ubah hanya jika printermu memang 300 dpi.' });
    return w;
  };
  /* TSPL ringkas untuk TSC Diagnostic Tool > Command Tool. Hanya pengaturan kertas, bukan isi label. */
  LQ.tspl = function (cfg) {
    var c = LQ.calc(cfg, null), d = c.dpmm;
    return ['SIZE ' + LQ.fmt(c.pw, 2) + ' mm,' + LQ.fmt(cfg.h, 2) + ' mm', 'GAP ' + LQ.fmt(cfg.gv, 2) + ' mm,0 mm', 'DIRECTION 1',
      'REFERENCE ' + Math.round(cfg.ox * d) + ',' + Math.round(cfg.oy * d), 'DENSITY ' + cfg.dens, 'SPEED ' + cfg.speed, 'GAPDETECT', 'CLS', 'PRINT 1,1'].join('\r\n');
  };
  /* Daftar printer. Peramban tidak boleh membaca driver terpasang (batasan keamanan), jadi daftar dibuat manual
     dan dicocokkan dengan nama di dialog cetak. Untuk daftar otomatis, ganti LQ.printers.list dengan provider
     agen lokal (mis. QZ Tray) yang mengembalikan [{id,name}]. */
  LQ.printers = {
    list: function () { return LQ.S.printers; },
    current: function () { var s = LQ.S; return s.printers.filter(function (p) { return p.id === s.printer; })[0] || s.printers[0]; },
    select: function (id) { LQ.S.printer = id; LQ.save(); },
    add: function (name) { name = name.trim(); if (!name) return null; var id = 'p' + Date.now().toString(36); LQ.S.printers.push({ id: id, name: name }); LQ.S.printer = id; LQ.save(); return id; },
    remove: function (id) { var S = LQ.S; if (S.printers.length < 2) return; S.printers = S.printers.filter(function (p) { return p.id !== id; }); if (S.printer === id) S.printer = S.printers[0].id; LQ.save(); }
  };
})();
