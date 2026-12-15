/* Render label: SKU -> {no, sku, qr, geometri} -> HTML (satu sumber untuk layar preview dan cetak).
   Satuan mm. QR digambar SVG, 1 modul = bilangan bulat dot printer (mod) supaya tepi tajam di 203 dpi. */
(function () {
  'use strict';
  var STRIP = 2.2, MARGIN = 1;           // tinggi strip nomor urut (mm), sisa tinggi vertikal QR (mm)
  function geo(cfg, n) {
    var dpmm = cfg.dpi / 25.4, strip = cfg.num ? STRIP : 0, avail = cfg.h - strip - MARGIN;
    var mod = Math.max(1, Math.floor(avail * dpmm / (n + 2)));       // quiet zone 1 modul tiap sisi
    return { mod: mod, side: (n + 2) * mod / dpmm, strip: strip };
  }
  /* ---- Barcode batang (Code 128) ----
     Satu label = teks SKU di atas, batang di bawah, tanpa nomor urut. Geometri dalam dot printer; modul 1-3 dot (bilangan bulat).
     Quiet zone 10 modul + 3 dot tiap sisi. Bila tidak muat di lebar label, SKU jatuh kembali ke QR (dicatat di P.fallback). */
  var QZ = 10, QPAD = 3, BMAX = 10.5;
  function barGeo(cfg, n) {
    var d = cfg.dpi / 25.4, W = Math.round(cfg.w * d), H = Math.round(cfg.h * d), mod;
    for (mod = 3; mod >= 1; mod--) if (n * mod + 2 * (QZ * mod + QPAD) <= W) {
      var top = Math.round(H * 0.43), bot = Math.round(H * 0.1);
      return { mod: mod, W: W, H: H, x: Math.round((W - n * mod) / 2), top: top, bh: H - top - bot };
    }
    return null;
  }
  function wantKind(sku, cfg) {
    var m = cfg.code || 'mix';
    return m === 'bar' ? 'bar' : m === 'qr' ? 'qr' : (LQ.S.bar && LQ.S.bar[sku] ? 'bar' : 'qr');
  }
  function barFor(sku, cfg) { var e = LQ.code128(sku), g = e && barGeo(cfg, e.n); return g ? { e: e, g: g } : null; }
  function fitBar(P, cfg) {                       // satu ukuran huruf untuk semua label batang: terbesar yang muat satu baris
    var items = P.items.filter(function (it) { return it.kind === 'bar'; });
    if (!items.length) return;
    var c = document.createElement('canvas').getContext('2d'), g = items[0].b.g, maxPt = Math.min(BMAX, (g.top - 10) * 72 / cfg.dpi), fs, px;
    for (fs = maxPt; fs >= 5; fs -= FSTEP) {
      px = fs / 72 * cfg.dpi; c.font = 'bold ' + px + 'px Arial, Helvetica, sans-serif';
      if (items.every(function (it) { return c.measureText(it.sku).width <= g.W - 16; })) { P.barFs = Math.round(fs * 4) / 4; return; }
    }
    P.barFs = 5;
  }
  /* Teks SKU: satu ukuran huruf untuk semua label (terbesar yang muat), tiap SKU dipecah di tanda hubung
     sehingga susunan konsisten antar label (awalan sama di baris atas). Dipakai sama persis oleh preview, cetak browser, dan TSPL. */
  var FMIN = 5, FSTEP = 0.25, MAXL = 3;
  function fit(P, cfg) {
    var qi = P.items.filter(function (it) { return it.kind !== 'bar'; });
    if (!qi.length) { P.fs = +cfg.fmx || 8; P.cut = false; return; }
    var d = cfg.dpi / 25.4, W = (cfg.w - 3 - P.boxW - 0.3) * d, H = (cfg.h - 1) * d, mul = cfg.dup ? 2 : 1;
    var c = document.createElement('canvas').getContext('2d'), fmx = Math.max(FMIN, +cfg.fmx || 8), fs, px, ok;
    function mw(t) { c.font = 'bold ' + px + 'px Arial, Helvetica, sans-serif'; return c.measureText(t).width; }
    function split(sku, maxL) {                // isi baris pertama sepenuh mungkin, putus hanya di tanda hubung
      var t = sku.match(/[^-]+-?|-/g) || [sku], ls = [], cur = '', i;
      for (i = 0; i < t.length; i++) {
        if (mw(t[i]) > W) return null;
        if (cur && mw(cur + t[i]) > W) { ls.push(cur); cur = ''; }
        cur += t[i];
      }
      if (cur) ls.push(cur);
      return ls.length <= maxL ? ls : null;
    }
    function hard(sku) {                       // cadangan: token terlalu panjang dipotong per huruf
      var out = [], cur = '', i;
      for (i = 0; i < sku.length; i++) { if (cur && mw(cur + sku[i]) > W) { out.push(cur); cur = ''; } cur += sku[i]; }
      if (cur) out.push(cur); return out;
    }
    for (fs = fmx; fs >= FMIN - 1e-6; fs -= FSTEP) {
      px = fs / 72 * cfg.dpi;
      var maxL = Math.max(1, Math.min(MAXL, Math.floor(H / (px * 1.15 * mul))));
      ok = qi.every(function (it) {
        var l, r; for (l = 1; l <= maxL; l++) { r = split(it.sku, l); if (r) { it.lines = r; return true; } } return false;
      });
      if (ok) { P.fs = Math.round(fs * 4) / 4; P.cut = false; return; }
    }
    P.fs = FMIN; px = FMIN / 72 * cfg.dpi; P.cut = true;
    qi.forEach(function (it) {
      var l, r; for (l = 1; l <= MAXL && !r; l++) r = split(it.sku, l);
      it.lines = r || hard(it.sku);
    });
  }
  function prep(list, cfg) {
    var items = [], bad = [], fallback = [], boxW = 0, minMod = 99, barMin = 99;
    list.forEach(function (s, i) {
      var kind = wantKind(s, cfg), b = null;
      if (kind === 'bar') { b = barFor(s, cfg); if (!b) { if (s) fallback.push({ no: i + 1, sku: s }); kind = 'qr'; } }
      if (kind === 'bar') { items.push({ no: i + 1, sku: s, kind: 'bar', b: b }); barMin = Math.min(barMin, b.g.mod); return; }
      var q = s ? LQ.qr(s, { level: 'H', minV: 3 }) : null;
      if (!q) { bad.push({ no: i + 1, sku: s }); return; }
      var g = geo(cfg, q.n); items.push({ no: i + 1, sku: s, kind: 'qr', q: q, g: g });
      boxW = Math.max(boxW, g.side); minMod = Math.min(minMod, g.mod);
    });
    var nQr = items.filter(function (it) { return it.kind === 'qr'; }).length;
    var P = { items: items, bad: bad, fallback: fallback, boxW: boxW, minMod: nQr ? minMod : 0, barMin: items.length > nQr ? barMin : 0, nQr: nQr, nBar: items.length - nQr, fs: cfg.fmx || 8, cut: false };
    if (items.length) { fit(P, cfg); fitBar(P, cfg); }
    return P;
  }
  function svg(it, cfg) {
    var q = it.q, Q = 1, s = q.n + 2 * Q, d = '', x, y, L = q.logo, lg = '';
    for (y = 0; y < q.n; y++) for (x = 0; x < q.n; x++) if (q.m[y][x]) d += 'M' + (x + Q) + ' ' + (y + Q) + 'h1v1h-1z';
    if (L) {
      var cx = L.x + Q + L.w / 2, cy = L.y + Q + L.h / 2, txt = (cfg.logo || 'ATK').toUpperCase();
      lg = '<rect x="' + (L.x + Q) + '" y="' + (L.y + Q) + '" width="' + L.w + '" height="' + L.h + '" fill="#fff"/>' +
        '<text x="' + cx + '" y="' + cy + '" dy=".36em" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="' + (L.h * 0.8) + '" textLength="' + (L.w * 0.84) + '" lengthAdjust="spacingAndGlyphs" fill="#000" stroke="#000" stroke-width=".28" stroke-linejoin="round">' + LQ.esc(txt) + '</text>';
    }
    return '<svg style="width:' + it.g.side + 'mm;height:' + it.g.side + 'mm" viewBox="0 0 ' + s + ' ' + s + '" xmlns="http://www.w3.org/2000/svg"><path fill="#000" d="' + d + '"/>' + lg + '</svg>';
  }
  function barSvg(it, cfg) {
    var b = it.b, d = cfg.dpi / 25.4, m = b.e.mods, p = '', i = 0, j;
    while (i < m.length) { if (m[i] === '1') { j = i; while (j < m.length && m[j] === '1') j++; p += 'M' + i + ' 0h' + (j - i) + 'v1h-' + (j - i) + 'z'; i = j; } else i++; }
    return '<svg style="width:' + (b.e.n * b.g.mod / d) + 'mm;height:' + (b.g.bh / d) + 'mm" viewBox="0 0 ' + b.e.n + ' 1" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path fill="#000" d="' + p + '"/></svg>';
  }
  function barLabelHTML(it, cfg, P) {
    var g = it.b.g, d = cfg.dpi / 25.4;
    return '<div class="lb lb--bar" style="width:' + cfg.w + 'mm;height:' + cfg.h + 'mm"><div class="bt" style="height:' + (g.top / d) + 'mm;font-size:' + P.barFs + 'pt">' + LQ.esc(it.sku) + '</div>' +
      '<div class="bb" style="left:' + (g.x / d) + 'mm;top:' + (g.top / d) + 'mm">' + barSvg(it, cfg) + '</div></div>';
  }
  function labelHTML(it, cfg, P) {
    if (it.kind === 'bar') return barLabelHTML(it, cfg, P);
    var ls = cfg.dup ? it.lines.concat(it.lines) : it.lines, t = ls.map(LQ.esc).join('<br>');
    return '<div class="lb" style="width:' + cfg.w + 'mm;height:' + cfg.h + 'mm"><div class="qc" style="width:' + P.boxW + 'mm">' +
      (cfg.num ? '<b class="no" style="height:' + STRIP + 'mm;line-height:' + STRIP + 'mm">' + it.no + '</b>' : '') + svg(it, cfg) + '</div>' +
      '<div class="sk" style="font-size:' + cfg.fs + 'pt">' + t + (cfg.dup ? '<br>' + t : '') + '</div></div>';
  }
  function sheet(P, cfg) {
    var C = Math.round(cfg.c), rows = [], i, PW = C * cfg.w + (C - 1) * cfg.g;
    for (i = 0; i < P.items.length; i += C) rows.push(P.items.slice(i, i + C));
    return '<div class="sh" style="width:' + PW + 'mm;margin-left:' + cfg.ox + 'mm;top:' + cfg.oy + 'mm">' + rows.map(function (r) {
      return '<div class="sr' + (cfg.mode === 'roll' ? ' brk' : '') + '" style="height:' + cfg.h + 'mm;gap:' + cfg.g + 'mm;' + (cfg.mode === 'a4' ? 'margin-bottom:' + cfg.gv + 'mm' : '') + '">' +
        r.map(function (it) { return labelHTML(it, cfg, P); }).join('') + '</div>';
    }).join('') + '</div>';
  }
  /* ---- Cetak ----
     Setiap baris label = 1 halaman (mode roll). Isi baris bisa diputar 0/90/180/270 derajat (cfg.rot) supaya
     orientasi cocok dengan kertas yang dikirim driver. Peramban tidak bisa memaksa orientasi driver, jadi ini
     jalan keluarnya. cfg.pgm: 'drv' = ukuran kertas dari dialog/driver (disarankan), 'css' = ukuran dari @page. */
  function rotOf(cfg) { return ((Math.round((+cfg.rot || 0) / 90) * 90) % 360 + 360) % 360; }
  function pageHTML(rowsHTML, cfg, PW) {
    var rot = rotOf(cfg), h = cfg.h, sw = rot % 180 ? h : PW, sh = rot % 180 ? PW : h;
    var tf = { 0: '', 90: 'translateX(' + h + 'mm) rotate(90deg)', 180: 'translate(' + PW + 'mm,' + h + 'mm) rotate(180deg)', 270: 'translateY(' + PW + 'mm) rotate(270deg)' }[rot];
    return { sw: sw, sh: sh, html: rowsHTML.map(function (r) {
      return '<div class="pgr" style="width:' + sw + 'mm;height:' + sh + 'mm"><div class="rt" style="width:' + PW + 'mm;height:' + h + 'mm' + (tf ? ';transform:' + tf : '') + '">' +
        '<div class="sh" style="width:' + PW + 'mm;margin-left:' + cfg.ox + 'mm;top:' + cfg.oy + 'mm"><div class="sr" style="height:' + h + 'mm;gap:' + cfg.g + 'mm">' + r + '</div></div></div></div>';
    }).join('') };
  }
  function run(html, css) {
    var old = document.title;
    LQ.$('#printRoot').innerHTML = html;
    LQ.$('#pg').textContent = css;
    document.title = ' ';                       // judul tidak ikut tercetak di header
    function done() { document.title = old; LQ.$('#printRoot').innerHTML = ''; window.removeEventListener('afterprint', done); }
    window.addEventListener('afterprint', done);
    window.print();
  }
  function pageCss(cfg, pg) {
    return cfg.pgm === 'css' ? '@page{size:' + pg.sw + 'mm ' + pg.sh + 'mm;margin:0}' : '@page{margin:0}';
  }
  function print() {
    var cfg = LQ.S.cfg, P = prep(LQ.S.skus, cfg), C = Math.round(cfg.c), PW = C * cfg.w + (C - 1) * cfg.g;
    if (!P.items.length) { LQ.toast('Belum ada SKU yang valid'); return; }
    if (cfg.mode !== 'roll') { run(sheet(P, cfg), '@page{margin:6mm}'); return; }
    var rows = [], i;
    for (i = 0; i < P.items.length; i += C) rows.push(P.items.slice(i, i + C).map(function (it) { return labelHTML(it, cfg, P); }).join(''));
    var pg = pageHTML(rows, cfg, PW);
    run(pg.html, pageCss(cfg, pg));
  }
  /* Cetak uji orientasi: 1 halaman, kotak berbingkai bertuliskan ATAS dan KIRI. Dipakai untuk menentukan Putar isi. */
  function test() {
    var cfg = LQ.S.cfg, C = Math.round(cfg.c), PW = C * cfg.w + (C - 1) * cfg.g, cells = [], i;
    for (i = 0; i < C; i++) cells.push('<div class="lb tst" style="width:' + cfg.w + 'mm;height:' + cfg.h + 'mm"><b>▲ ATAS</b><span>' + (i === 0 ? 'KIRI ◄ kolom 1' : 'kolom ' + (i + 1)) + '</span></div>');
    var pg = pageHTML([cells.join('')], cfg, PW);
    run(pg.html, pageCss(cfg, pg));
  }
  LQ.label = { geo: geo, prep: prep, sheet: sheet, print: print, test: test, STRIP: STRIP, wantKind: wantKind, barFor: barFor, QZ: QZ };
})();
