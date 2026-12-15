/* Cetak langsung TSPL (tanpa driver Windows/Chrome). Tiap baris label digambar ke kanvas 1 dot = 1 dot printer,
   diubah jadi bitmap 1-bit, lalu ditulis sebagai perintah TSPL BITMAP ke berkas .prn. Orientasi dan ukuran kertas
   ditentukan penuh oleh perintah SIZE/GAP/DIRECTION, jadi tidak terpengaruh dialog cetak browser. */
(function () {
  'use strict';
  var Q = 1;
  function enc(s) { return new TextEncoder().encode(s); }
  function canvas(W, H) { var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000'; var d = LQ.S.cfg.dpi / 25.4; x.translate(Math.round(LQ.S.cfg.ox * d), Math.round(LQ.S.cfg.oy * d)); return { cv: cv, x: x }; }
  /* label barcode batang: teks SKU di tengah zona atas, batang Code 128 per modul (bilangan bulat dot) di bawah */
  function barLabel(x, it, P, cfg, x0, H) {
    var b = it.b, g = b.g, m = b.e.mods, i = 0, j, fp = P.barFs / 72 * cfg.dpi;
    x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold ' + fp + 'px Arial, Helvetica, sans-serif';
    x.fillText(it.sku, x0 + g.W / 2, g.top / 2);
    while (i < m.length) { if (m[i] === '1') { j = i; while (j < m.length && m[j] === '1') j++; x.fillRect(x0 + g.x + i * g.mod, g.top, (j - i) * g.mod, g.bh); i = j; } else i++; }
  }
  function label(x, it, P, cfg, x0, H, d) {
    if (it.kind === 'bar') { barLabel(x, it, P, cfg, x0, H); return; }
    var pad = Math.round(d), mod = it.g.mod, side = (it.q.n + 2) * mod, boxW = Math.round(P.boxW * d), strip = cfg.num ? Math.round(LQ.label.STRIP * d) : 0;
    var y0 = Math.round((H - strip - side) / 2), qx = x0 + pad + Math.round((boxW - side) / 2), qy = y0 + strip, q = it.q, L = q.logo, i, j;
    x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (cfg.num) { x.font = 'bold ' + (5 / 72 * cfg.dpi) + 'px Arial, Helvetica, sans-serif'; x.fillText(String(it.no), x0 + pad + boxW / 2, y0 + strip / 2); }
    for (j = 0; j < q.n; j++) for (i = 0; i < q.n; i++) if (q.m[j][i]) x.fillRect(qx + (i + Q) * mod, qy + (j + Q) * mod, mod, mod);
    if (L) {
      var lx = qx + (L.x + Q) * mod, ly = qy + (L.y + Q) * mod, lw = L.w * mod, lh = L.h * mod, txt = (cfg.logo || 'ATK').toUpperCase();
      x.fillStyle = '#fff'; x.fillRect(lx, ly, lw, lh); x.fillStyle = '#000'; x.strokeStyle = '#000';
      x.font = '900 ' + (lh * 0.8) + 'px "Arial Black", Arial, Helvetica, sans-serif';
      var mw = x.measureText(txt).width || 1;
      x.save(); x.translate(lx + lw / 2, ly + lh / 2); x.scale(lw * 0.84 / mw, 1); x.lineWidth = 0.28 * mod; x.lineJoin = 'round'; x.fillText(txt, 0, 0); x.strokeText(txt, 0, 0); x.restore();
    }
    var fp = P.fs / 72 * cfg.dpi, tx = x0 + pad + boxW + pad, tw = x0 + Math.round(cfg.w * d) - pad - tx;
    x.font = 'bold ' + fp + 'px Arial, Helvetica, sans-serif'; x.textAlign = 'left';
    var ls = it.lines, lh2 = fp * 1.15, all = cfg.dup ? ls.concat(ls) : ls, top = (H - all.length * lh2) / 2;
    all.forEach(function (s, n) { x.fillText(s, tx, top + lh2 * (n + 0.5)); });
  }
  function bits(c, W, H) {
    var wb = Math.ceil(W / 8), out = new Uint8Array(wb * H), px = c.x.getImageData(0, 0, W, H).data, y, xx, v;
    out.fill(255);
    for (y = 0; y < H; y++) for (xx = 0; xx < W; xx++) { v = (px[(y * W + xx) * 4] + px[(y * W + xx) * 4 + 1] + px[(y * W + xx) * 4 + 2]) / 3; if (v < 140) out[y * wb + (xx >> 3)] &= ~(0x80 >> (xx & 7)); }
    return { wb: wb, data: out };
  }
  function file(canvases, W, H, cfg, PW) {
    var d = cfg.dpi / 25.4, parts = [enc(['SIZE ' + LQ.fmt(PW, 2) + ' mm,' + LQ.fmt(cfg.h, 2) + ' mm', 'GAP ' + LQ.fmt(cfg.gv, 2) + ' mm,0 mm', 'DIRECTION ' + cfg.dir + ',0', 'DENSITY ' + cfg.dens, 'SPEED ' + cfg.speed].join('\r\n') + '\r\n')];
    canvases.forEach(function (c) {
      var b = bits(c, W, H);
      parts.push(enc('CLS\r\nBITMAP 0,0,' + b.wb + ',' + H + ',0,'), b.data, enc('\r\nPRINT 1,1\r\n'));
    });
    return new File(parts, 'label-' + LQ.stamp() + '.prn', { type: 'application/octet-stream' });
  }
  function dims(cfg) { var C = Math.round(cfg.c), PW = C * cfg.w + (C - 1) * cfg.g, d = cfg.dpi / 25.4; return { C: C, PW: PW, d: d, W: Math.round(PW * d), H: Math.round(cfg.h * d) }; }
  LQ.raw = {
    job: function () {
      var cfg = LQ.S.cfg, P = LQ.label.prep(LQ.S.skus, cfg), m = dims(cfg), cs = [], i;
      if (!P.items.length) { LQ.toast('Belum ada SKU yang valid'); return null; }
      for (i = 0; i < P.items.length; i += m.C) {
        var c = canvas(m.W, m.H); c.cv.getContext('2d');
        P.items.slice(i, i + m.C).forEach(function (it, ci) { label(c.x, it, P, cfg, Math.round(ci * (cfg.w + cfg.g) * m.d), m.H, m.d); });
        cs.push(c);
      }
      return { file: file(cs, m.W, m.H, cfg, m.PW), rows: cs.length, canvases: cs };
    },
    test: function () {
      var cfg = LQ.S.cfg, m = dims(cfg), c = canvas(m.W, m.H), i, x = c.x, lw = Math.round(cfg.w * m.d);
      x.textBaseline = 'middle'; x.textAlign = 'center';
      for (i = 0; i < m.C; i++) {
        var x0 = Math.round(i * (cfg.w + cfg.g) * m.d); x.lineWidth = 2; x.strokeRect(x0 + 1, 1, lw - 2, m.H - 2);
        x.font = 'bold ' + (m.H * 0.22) + 'px Arial'; x.fillText('▲ ATAS', x0 + lw / 2, m.H * 0.35);
        x.font = (m.H * 0.16) + 'px Arial'; x.fillText(i === 0 ? 'KIRI ◄ kolom 1' : 'kolom ' + (i + 1), x0 + lw / 2, m.H * 0.68);
      }
      return { file: file([c], m.W, m.H, cfg, m.PW), rows: 1, canvases: [c] };
    }
  };
})();
