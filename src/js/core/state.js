/* Satu objek state (LQ.S), disimpan ke localStorage. Layar membaca/menulis LQ.S lalu memanggil LQ.save(). */
(function () {
  'use strict';
  var KEY = 'lq.v1';
  var DEF = {
    skus: [],
    cfg: {
      w: 33, h: 15, c: 3,        // lebar label, tinggi label (mm), label ke samping
      g: 3, gv: 3,               // gap samping, gap vertikal antar baris (mm)
      ox: 0, oy: 0,              // koreksi geser kanan / bawah (mm)
      dpi: 203, mode: 'roll',    // resolusi TSC DA210, roll | a4
      maxw: 108,                 // lebar cetak maksimum kepala printer (mm)
      code: 'mix',               // bentuk kode saat cetak: qr (semua QR) | bar (semua batang) | mix (per SKU)
      fmx: 8, num: true, dup: false, logo: 'ATK',
      meth: 'tspl', pgm: 'drv', rot: 0, dir: 1,        // cara ukuran kertas cetak (drv = ikut driver/dialog, css = dari @page), putar isi cetak (derajat)
      speed: 4, dens: 8, port: 9101          // speed/dens: TSPL; port: agen cetak lokal (agen-cetak.ps1)
    },
    bar: {},                      // SKU -> true bila SKU itu dicetak sebagai barcode batang (mode mix)
    printers: [{ id: 'tsc', name: 'TSC DA210' }],
    printer: 'tsc',
    theme: 'dark'
  };
  function merge(a, b) { for (var k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = merge(a[k] || {}, b[k]); } else a[k] = b[k]; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  LQ.DEF = DEF;
  LQ.S = clone(DEF);
  try { var raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw) merge(LQ.S, raw); } catch (e) { /* kosong */ }
  LQ.save = function () { try { localStorage.setItem(KEY, JSON.stringify(LQ.S)); } catch (e) { /* abaikan */ } };
  LQ.lock = function () { try { localStorage.setItem('lq.def', JSON.stringify(LQ.S.cfg)); return true; } catch (e) { return false; } };
  LQ.reset = function () { LQ.S = clone(DEF); try { var d = JSON.parse(localStorage.getItem('lq.def') || 'null'); if (d) merge(LQ.S.cfg, d); } catch (e) { /* abaikan */ } LQ.save(); };
  LQ.theme = function (t) { if (t) { LQ.S.theme = t; LQ.save(); } document.documentElement.setAttribute('data-theme', LQ.S.theme); };
})();
