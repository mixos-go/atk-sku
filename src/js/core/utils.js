/* LQ = namespace tunggal. Semua modul menempel ke window.LQ (tanpa ES module, agar jalan dari file://). */
(function (w) {
  'use strict';
  var LQ = w.LQ = w.LQ || {};
  LQ.$ = function (s, r) { return (r || document).querySelector(s); };
  LQ.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  LQ.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  LQ.clamp = function (v, lo, hi, d) { v = parseFloat(v); if (!(v >= lo)) v = (d === undefined ? lo : d); return v > hi ? hi : v; };
  LQ.isMobile = function () { if (window.lqDesktop) return false; return matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); };
  /* Pecah teks tempelan (baris, tab dari kolom Excel, koma, titik koma) jadi daftar SKU. */
  LQ.parseSku = function (t) { return String(t).split(/\r?\n|\t|;|,/).map(function (s) { return s.trim(); }).filter(Boolean); };
  LQ.bytes = function (s) { return new TextEncoder().encode(s).length; };
  LQ.pad2 = function (n) { return n < 10 ? '0' + n : '' + n; };
  LQ.stamp = function () { var d = new Date(); return d.getFullYear() + LQ.pad2(d.getMonth() + 1) + LQ.pad2(d.getDate()) + '-' + LQ.pad2(d.getHours()) + LQ.pad2(d.getMinutes()); };
  LQ.fmt = function (n, d) { return (Math.round(n * Math.pow(10, d || 1)) / Math.pow(10, d || 1)).toString(); };
})(window);
