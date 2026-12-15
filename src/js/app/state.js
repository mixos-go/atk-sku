/* State UI, konstanta, aturan SKU. Data dan pengaturan hidup di LQ.S (disimpan lewat LQ.save).
   Objek S hanya jembatan: LQ.reset() mengganti LQ.S, jadi selalu dibaca dinamis. */
(function () {
  'use strict';
  var LQ = window.LQ, A = LQ.app = LQ.app || {};
  A.VER = '2.1.0'; A.MAXB = 58; A.CAP = 120;
  A.DESK = !!window.lqDesktop; A.MOBILE = LQ.isMobile();
  A.SAMPLE = ['AJ-SN-200L-DVI', 'AJ-SN-200L-SVMT', 'AJ-SN-200L-HRMNY', 'AJ-SN-200L-SWS', 'AJ-SN-200L-STR', 'AJ-STIBOX-200-PTP', 'AJ-SN-200L-BIT', 'AJ-SN-200L-DBC', 'AJ-SN-200L-CSM'];
  var S = A.S = {
    route: 'sku', prev: 'sku', check: {}, upd: null,
    get skus() { return LQ.S.skus; }, set skus(v) { LQ.S.skus = v; },
    get cfg() { return LQ.S.cfg; }, set cfg(v) { LQ.S.cfg = v; },
    get printers() { return LQ.S.printers; }, get printer() { return LQ.S.printer; }, set printer(v) { LQ.S.printer = v; },
    get bar() { return LQ.S.bar || (LQ.S.bar = {}); }, set bar(v) { LQ.S.bar = v; },
    get theme() { return LQ.S.theme; },
    ui: { mode: 'one', qty: 3, view: 'rows', filter: 'all', q: '', zoom: 0, guides: true, autoclear: false, addKind: 'qr', print: { st: 'idle' }, gsec: 'mulai', gflow: 'pc', gfilter: 'all', gq: '', flash: null }
  };
  try { S.check = JSON.parse(localStorage.getItem('lq.chk') || '{}') || {}; S.ui.autoclear = localStorage.getItem('lq.ac') === '1'; S.ui.view = localStorage.getItem('lq.view') || 'rows'; } catch (e) { /* abaikan */ }
  A.persist = function () { try { localStorage.setItem('lq.chk', JSON.stringify(S.check)); } catch (e) { /* abaikan */ } };
  A.setTheme = function (t) { LQ.theme(t); };
  LQ.theme();
  A.calc = LQ.calc; A.warnings = LQ.calc.warnings; A.tspl = LQ.tspl;
  A.cur = function () { return LQ.printers.current() || { id: '', name: 'Belum ada printer' }; };
  A.agentOk = function () { return LQ.agent.st.ok; };

  /* "Ganda" hanya bila SKU muncul di lebih dari satu blok terpisah; blok berurutan (1 SKU x 10 label) disengaja. */
  A.runs = function (list) { list = list || S.skus; var g = []; list.forEach(function (s, i) { var l = g[g.length - 1]; if (l && l.sku === s) l.n++; else g.push({ sku: s, start: i, n: 1 }); }); return g; };
  A.flags = function (list) {
    list = list || S.skus; var rs = A.runs(list), cnt = {}; rs.forEach(function (r) { cnt[r.sku] = (cnt[r.sku] || 0) + 1; });
    return list.map(function (s) { return !s ? { k: 'bad', t: 'Kosong', bad: 1 } : LQ.bytes(s) > A.MAXB ? { k: 'bad', t: 'Terlalu panjang', bad: 1 } : LQ.label.wantKind(s, S.cfg) === 'bar' && !LQ.label.barFor(s, S.cfg) ? { k: 'warn', t: 'Tak muat batang → QR' } : cnt[s] > 1 ? { k: 'warn', t: 'Ganda' } : null; });
  };
  A.lenCls = function (s) { var b = LQ.bytes(s); return b > A.MAXB ? 'b' : b > 40 ? 'w' : ''; };
  A.expand = function (text) {
    var mode = S.ui.mode, qty = S.ui.qty, out = [], bad = [], nsku = 0;
    var lines = String(text || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (mode === 'pairs') {
      lines.forEach(function (l) { var p = l.split(/\||\t/), sku = (p.shift() || '').trim(), raw = p.join('').trim(), n = parseInt(raw, 10); if (!sku) return; nsku++; if (!n) bad.push(sku); var k = Math.max(3, Math.min(999, n || 3)); for (var i = 0; i < k; i++) out.push(sku); });
    } else { LQ.parseSku(text).forEach(function (sku) { nsku++; var k = mode === 'repeat' ? qty : 1; for (var i = 0; i < k; i++) out.push(sku); }); }
    return { out: out, nsku: nsku, bad: bad };
  };
  A.MODES = [
    { v: 'one', l: 'Satu per label', help: 'Setiap baris menjadi satu label. Bisa tempel langsung dari kolom Excel.', ph: 'AJ-SN-200L-DVI\nAJ-SN-200L-SVMT\nAJ-SN-200L-HRMNY', eg: 'ABC-01\nABC-02' },
    { v: 'repeat', l: 'Ulang semua', help: 'Setiap SKU dicetak sebanyak jumlah yang sama. Cocok untuk 1 SKU puluhan label.', ph: 'Satu SKU per baris.\nSemuanya diulang sesuai jumlah.', eg: 'ABC-01\nABC-02\n→ masing-masing 10 label' },
    { v: 'pairs', l: 'Jumlah per SKU', help: 'Tulis SKU|jumlah per baris. Tab dari Excel juga bisa. Jumlah 3 sampai 999.', ph: 'ABC-01|3\nABC-02|10', eg: 'ABC-01|3\nABC-02|10' }
  ];
  A.sheetFor = function (skus, cfg, cap) { var P = LQ.label.prep(skus, cfg), shown = { items: P.items.slice(0, cap), boxW: P.boxW, barFs: P.barFs }; return { P: P, html: LQ.label.sheet(shown, cfg) }; };
  A.toast = LQ.toast;
  A.snap = function (msg, fn) { var prev = S.skus.slice(); fn(); A.renderList(); A.toast(msg, { label: 'Urungkan', fn: function () { S.skus = prev; A.renderList(); } }); };
})();
