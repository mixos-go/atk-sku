/* QR encoder offline (mode byte, versi 1-6, level M atau H). Dasar: encoder dari label_qr_sku_cetak.html,
   ditambah level H dan pemilih kotak logo. Versi 5-H dilewati (blok tak sama panjang), encoder otomatis naik ke versi 6.
   LQ.qr(teks, {level:'H', minV:3}) -> {n, m[y][x], v, logo:{x,y,w,h,dmg,cap}|null}  atau null bila gagal. */
(function () {
  'use strict';
  var T = {
    M: { DCW: [16, 28, 44, 64, 86, 108], EC: [10, 16, 26, 18, 24, 16], NB: [1, 1, 1, 2, 2, 4], bits: 0 },
    H: { DCW: [9, 16, 26, 36, 0, 60], EC: [17, 28, 22, 16, 0, 28], NB: [1, 1, 2, 4, 0, 4], bits: 2 }
  };
  var EXP = [], LOG = [];
  (function () { var x = 1, i; for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x >= 256) x ^= 0x11D; } for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; })();
  function mul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function rsDiv(d) { var r = [], i, j, root = 1; for (i = 0; i < d; i++) r.push(0); r[d - 1] = 1;
    for (i = 0; i < d; i++) { for (j = 0; j < d; j++) { r[j] = mul(r[j], root); if (j + 1 < d) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function rsRem(data, st, cnt, div, d) { var r = [], i, j, f; for (i = 0; i < d; i++) r.push(0);
    for (i = 0; i < cnt; i++) { f = data[st + i] ^ r[0]; r.shift(); r.push(0); for (j = 0; j < d; j++) r[j] ^= mul(div[j], f); } return r; }
  var PA = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], PB = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];

  LQ.qr = function (txt, opt) {
    opt = opt || {};
    var tb = T[opt.level || 'H'], DCW = tb.DCW, EC = tb.EC, NB = tb.NB, EB = tb.bits;
    var b = Array.from(new TextEncoder().encode(txt)), n = b.length, v = 0, t, i, j, k;
    for (t = opt.minV || 1; t <= 6; t++) if (DCW[t - 1] && n <= ((DCW[t - 1] * 8 - 12) >> 3)) { v = t; break; }
    if (!v || !n) return null;
    var dl = DCW[v - 1], cap = dl * 8, bits = [];
    function put(val, c) { for (var q = c - 1; q >= 0; q--) bits.push((val >> q) & 1); }
    put(4, 4); put(n, 8); b.forEach(function (x) { put(x, 8); });
    var term = Math.min(4, cap - bits.length); for (i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var dat = []; for (i = 0; i < dl; i++) dat.push(0);
    for (i = 0; i < bits.length; i++) if (bits[i]) dat[i >> 3] |= 1 << (7 - (i & 7));
    var pad = 0xEC; for (i = bits.length >> 3; i < dl; i++) { dat[i] = pad; pad = pad == 0xEC ? 0x11 : 0xEC; }
    var nb = NB[v - 1], deg = EC[v - 1], bl = dl / nb, div = rsDiv(deg), ecc = [], all = [];
    for (i = 0; i < nb; i++) ecc.push(rsRem(dat, i * bl, bl, div, deg));
    for (i = 0; i < bl; i++) for (j = 0; j < nb; j++) all.push(dat[j * bl + i]);
    for (i = 0; i < deg; i++) for (j = 0; j < nb; j++) all.push(ecc[j][i]);
    var N = 17 + 4 * v, M = [], F = [], CW = [];
    for (i = 0; i < N; i++) { M.push([]); F.push([]); CW.push([]); for (j = 0; j < N; j++) { M[i].push(false); F[i].push(false); CW[i].push(-1); } }
    function sf(x, y, d) { M[y][x] = d; F[y][x] = true; }
    function finder(cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
      if (xx >= 0 && xx < N && yy >= 0 && yy < N) sf(xx, yy, d != 2 && d != 4); } }
    function align(cx, cy) { for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) sf(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) != 1); }
    function fmt(data) { var r = data, q, bt;
      for (q = 0; q < 10; q++) r = (r * 2) ^ (Math.floor(r / 512) * 0x537);
      bt = ((data * 1024) | r) ^ 0x5412; function g(x) { return ((bt >> x) & 1) == 1; }
      for (q = 0; q < 6; q++) sf(8, q, g(q)); sf(8, 7, g(6)); sf(8, 8, g(7)); sf(7, 8, g(8));
      for (q = 9; q < 15; q++) sf(14 - q, 8, g(q)); for (q = 0; q < 8; q++) sf(N - 1 - q, 8, g(q));
      for (q = 8; q < 15; q++) sf(8, N - 15 + q, g(q)); sf(8, N - 8, true); }
    function mask(m) { for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (!F[y][x]) { var inv;
      switch (m) { case 0: inv = (x + y) % 2 == 0; break; case 1: inv = y % 2 == 0; break; case 2: inv = x % 3 == 0; break; case 3: inv = (x + y) % 3 == 0; break;
        case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 == 0; break; case 5: inv = (x * y) % 2 + (x * y) % 3 == 0; break;
        case 6: inv = ((x * y) % 2 + (x * y) % 3) % 2 == 0; break; default: inv = ((x + y) % 2 + (x * y) % 3) % 2 == 0; }
      if (inv) M[y][x] = !M[y][x]; } }
    function pen() { var p = 0, h, a, bb, s, run, cur, prv, ma, mb, vv, y, x, dark = 0, tot = N * N;
      for (h = 0; h < 2; h++) for (a = 0; a < N; a++) { run = 1;
        for (bb = 1; bb < N; bb++) { cur = h ? M[bb][a] : M[a][bb]; prv = h ? M[bb - 1][a] : M[a][bb - 1];
          if (cur == prv) run++; else { if (run >= 5) p += run - 2; run = 1; } }
        if (run >= 5) p += run - 2;
        for (s = 0; s <= N - 11; s++) { ma = 1; mb = 1; for (k = 0; k < 11; k++) { vv = (h ? M[s + k][a] : M[a][s + k]) ? 1 : 0; if (vv != PA[k]) ma = 0; if (vv != PB[k]) mb = 0; } p += 40 * (ma + mb); } }
      for (y = 0; y < N - 1; y++) for (x = 0; x < N - 1; x++) if (M[y][x] == M[y][x + 1] && M[y][x] == M[y + 1][x] && M[y][x] == M[y + 1][x + 1]) p += 3;
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) if (M[y][x]) dark++;
      k = Math.floor((Math.abs(dark * 20 - tot * 10) + tot - 1) / tot) - 1; if (k > 0) p += k * 10; return p; }
    for (i = 0; i < N; i++) { sf(6, i, i % 2 == 0); sf(i, 6, i % 2 == 0); }
    finder(3, 3); finder(N - 4, 3); finder(3, N - 4);
    if (v >= 2) { var ap = [6, N - 7]; for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) if (!(i == 0 && j == 0) && !(i == 0 && j == 1) && !(i == 1 && j == 0)) align(ap[i], ap[j]); }
    fmt(EB << 3);
    var bi = 0, rc = N - 1, vert, x, y, up;
    while (rc >= 1) { if (rc == 6) rc = 5;
      for (vert = 0; vert < N; vert++) for (j = 0; j < 2; j++) { x = rc - j; up = ((rc + 1) & 2) == 0; y = up ? N - 1 - vert : vert;
        if (!F[y][x] && bi < all.length * 8) { M[y][x] = ((all[bi >> 3] >> (7 - (bi & 7))) & 1) == 1; CW[y][x] = bi >> 3; bi++; } }
      rc -= 2; }
    var best = 0, mp = 1e9, p;
    for (i = 0; i < 8; i++) { mask(i); fmt(EB << 3 | i); p = pen(); if (p < mp) { mp = p; best = i; } mask(i); }
    mask(best); fmt(EB << 3 | best);

    /* Kotak logo di tengah: terbesar yang kerusakan codeword per blok <= 60% kapasitas koreksi (deg/2). */
    var logo = null, cands = [[9, 5], [7, 5], [7, 3], [5, 3]], cx = (N - 1) >> 1, tcap = deg >> 1, lim = Math.floor(tcap * 0.6), c;
    for (c = 0; c < cands.length && !logo; c++) {
      var w = cands[c][0], h = cands[c][1], x0 = cx - (w >> 1), y0 = cx - (h >> 1), cnt = {}, seen = {}, ok = true, kk, bk, mx = 0;
      for (y = y0; y < y0 + h; y++) for (x = x0; x < x0 + w; x++) { if (F[y][x]) { ok = false; continue; } kk = CW[y][x];
        if (kk >= 0 && !seen[kk]) { seen[kk] = 1; bk = kk < bl * nb ? kk % nb : (kk - bl * nb) % nb; cnt[bk] = (cnt[bk] || 0) + 1; } }
      for (bk in cnt) mx = Math.max(mx, cnt[bk]);
      if (ok && mx <= lim) logo = { x: x0, y: y0, w: w, h: h, dmg: mx, cap: tcap };
    }
    return { n: N, m: M, v: v, logo: logo };
  };
})();
