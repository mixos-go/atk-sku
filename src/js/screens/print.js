/* Layar Cetak: pratinjau ukuran asli (panggung) + panel printer (fitur). Jalur cetak TSPL tidak berubah dari 1.2.0. */
(function () {
  'use strict';
  var LQ = window.LQ, A = LQ.app, S = A.S, $ = LQ.$, $$ = LQ.$$, esc = LQ.esc, fmt = LQ.fmt, ic = A.ic, CAP = A.CAP, DESK = A.DESK, MOBILE = A.MOBILE;
  var chk = function (k, t, s) { return '<div class="chk ' + k + '">' + ic(k === 'ok' ? 'ok' : 'wr') + '<div><b>' + t + '</b><small>' + s + '</small></div></div>'; };
  function printScreen(el) {
    if (!S.skus.length) {
      el.innerHTML = '<div class="empty"><div class="stage">' + LQ.art.scene('printing', 'scene') + '</div><h2 class="display">Belum ada <em>label</em> untuk dicetak</h2><p>Tambahkan SKU di Daftar SKU, lalu kembali ke sini untuk pratinjau.</p><div class="row"><button type="button" class="btn" data-act="nav" data-r="sku">' + ic('arl') + 'Ke Daftar SKU</button></div></div>'; LQ.motion.parallax($('.stage', el)); return;
    }
    var cfg = S.cfg, sh = A.sheetFor(S.skus, cfg, CAP), P = sh.P, html = sh.html, c = A.calc(cfg, P), w = A.warnings(cfg, c, P), cur = A.cur(),
      pages = cfg.mode === 'roll' ? c.rows : Math.max(1, Math.ceil(c.rows * (cfg.h + cfg.gv) / 285));
    S.ui.print = { st: 'idle' };
    el.innerHTML = '<div class="cols cols--pv"><div class="colA pv-stage"><div class="stage stage--kraft"><div class="pvbar"><div class="zoom"><button type="button" class="ibtn" data-act="zoom" data-d="-1" aria-label="Perkecil">' + ic('min', 'i-sm') + '</button><b class="num" id="zv"></b><button type="button" class="ibtn" data-act="zoom" data-d="1" aria-label="Perbesar">' + ic('plus', 'i-sm') + '</button><button type="button" class="btn btn--sec btn--sm" data-act="zoom" data-d="0">Pas</button></div>' +
      '<span class="grow">Ukuran asli' + (P.items.length > CAP ? ' · ' + CAP + ' label pertama' : '') + '</span><label class="row" style="gap:8px;font-size:12px">Garis label<span class="sw"><input type="checkbox" id="gd" ' + (S.ui.guides ? 'checked' : '') + ' aria-label="Garis label"><i class="knob"></i></span></label></div>' +
      '<div class="paper' + (S.ui.guides ? ' guides' : '') + '" id="pap"><div id="pvz">' + html + '</div></div></div>' +
      '<p class="hint">Garis putus-putus hanya di layar, tidak tercetak.' + (P.items.length > CAP ? ' Cetak dan Excel memuat semua ' + P.items.length + ' label.' : '') + '</p>' +
      '<div class="quiet"><div class="quiet__art">' + LQ.art.scene('strip', 'quiet__svg') + '</div><div class="quiet__t"><b class="num">≈ ' + fmt(c.rollMm / 10, 1) + ' cm</b><span>stiker terpakai · ' + c.rows + ' baris</span></div></div></div>' +
      '<div class="colB pcard"><section class="panel kodecard"><div class="panel__hd"><span class="ico">' + ic('qr') + '</span><h2>Bentuk kode</h2></div>' + A.segHTML('codeSeg', [{ v: 'qr', l: 'Semua QR' }, { v: 'mix', l: 'Per SKU' }, { v: 'bar', l: 'Semua batang' }], cfg.code || 'mix', 'codemode', 'seg--sm') +
      '<p class="hint">' + (c.nQr + ' QR kotak · ' + c.nBar + ' batang (Code 128)') + (cfg.code === 'bar' || cfg.code === 'qr' ? '' : '. Ubah per SKU di Daftar SKU.') + (P.fallback && P.fallback.length ? ' ' + P.fallback.length + ' SKU terlalu panjang untuk batang, dicetak QR.' : '') + ' Batang tanpa nomor urut.</p></section><section class="feature feature--tail" id="ppanel" aria-live="polite"></section>' +
      '<section class="panel" id="prcard"><div class="panel__hd"><span class="ico">' + ic('pc') + '</span><h2>Printer</h2></div><div class="stack" style="gap:8px" id="prl">' + S.printers.map(function (p) {
        var on = p.id === cur.id, ok = A.agentOk(), ck = LQ.agent.st.checked;
        return '<label class="pr' + (on ? ' on' : '') + '"><input type="radio" name="pr" value="' + esc(p.id) + '" ' + (on ? 'checked' : '') + '><span class="grow"><b>' + esc(p.name) + '</b><small>' + (on ? (ok ? 'Siap mencetak' : ck ? 'Tidak terdeteksi' : 'Belum diperiksa') : (DESK || LQ.agent.st.printers.length ? 'Terpasang di Windows' : 'Terdaftar manual')) + '</small></span>' + (on ? A.pm(A.pmState()) : '') + (!DESK && S.printers.length > 1 ? '<button type="button" class="xbtn" data-act="prdel" data-id="' + esc(p.id) + '" aria-label="Hapus ' + esc(p.name) + '">' + ic('x', 'i-sm') + '</button>' : '') + '</label>'; }).join('') + '</div>' +
      (DESK ? '' : '<div class="addrow"><span class="inw"><input id="prn" type="text" placeholder="Nama printer seperti di Windows" aria-label="Nama printer baru"></span><button type="button" class="btn btn--sec" data-act="pradd">Tambah</button></div>') +
      '<p class="hint">' + (DESK ? 'Daftar diambil otomatis dari printer yang terpasang di Windows.' : 'Dengan agen cetak aktif, daftar diambil otomatis dari Windows. Tanpa agen, daftarkan nama persis seperti di Windows &gt; Printers &amp; scanners.') + '</p></section>' +
      '<section class="panel"><div class="panel__hd"><span class="ico">' + ic('ok') + '</span><h2>Cek sebelum cetak</h2></div>' +
      chk(P.bad.length ? 'warn' : 'ok', P.bad.length ? P.bad.length + ' SKU dilewati' : 'Semua SKU valid', P.bad.length ? 'Kosong atau lebih dari 58 karakter: No. ' + P.bad.slice(0, 8).map(function (b) { return b.no; }).join(', ') : P.items.length + ' label siap') +
      chk(c.over ? 'bad' : 'ok', c.over ? 'Lebar melewati batas' : 'Lebar muat', fmt(c.pw, 1) + ' dari ' + cfg.maxw + ' mm (' + Math.round(c.util * 100) + '%)') +
      (c.nQr ? chk(c.minMod < 3 ? 'warn' : 'ok', 'Kepadatan QR', c.minMod + ' titik/modul · ' + fmt(c.modMm, 2) + ' mm') : '') +
      (c.nBar ? chk(P.barMin < 2 ? 'warn' : 'ok', 'Barcode batang', P.barMin + ' titik/modul · ' + fmt(P.barMin * 25.4 / cfg.dpi, 3) + ' mm' + (P.barMin < 2 ? ' · uji pindai dulu' : '')) : '') +
      w.filter(function (x) { return !/QR hanya|melewati|Barcode batang memakai/.test(x.t); }).map(function (x) { return chk(x.l === 'ok' ? 'ok' : x.l, 'Perhatian', x.t); }).join('') + '</section>' +
      '<details class="panel acc"><summary>' + ic('cp') + 'Perintah TSPL<span class="grow"></span>' + ic('chv') + '</summary><div><p class="mut sm" style="margin:8px 0">Pengaturan kertas untuk TSC Diagnostic Tool &gt; Command Tool. Bukan isi label.</p><pre class="code">' + esc(A.tspl(cfg)) + '</pre><button type="button" class="btn btn--sec btn--sm" data-act="copyTspl" style="margin-top:12px">' + ic('cp', 'i-sm') + 'Salin TSPL</button></div></details></div></div>';
    S._pv = { c: c, P: P, pages: pages }; A.renderPanel(); A.fitZoom();
    if (MOBILE) { var pc = $('#prcard'); if (pc) pc.remove(); }
    if (!MOBILE && cfg.meth !== 'browser') {
      var sig = function () { return LQ.agent.st.ok + '|' + JSON.stringify(S.printers) + S.printer; }, was = sig();
      LQ.agent.check().then(function () { if (S.route !== 'print') return; if (sig() !== was && S.ui.print.st === 'idle') A.render(); else { A.renderPanel(); A.refreshChrome(); } });
    }
    $('#gd').onchange = function (e) { S.ui.guides = e.target.checked; $('#pap').classList.toggle('guides', S.ui.guides); };
  }
  A.renderPanel = function () {
    var el = $('#ppanel'); if (!el || !S._pv) return;
    var pv = S._pv, c = pv.c, P = pv.P, pages = pv.pages, p = S.ui.print, cfg = S.cfg, pr = A.cur(), Ag = LQ.agent.st, ok = Ag.ok, n = P.items.length, tsp = cfg.meth !== 'browser';
    var cfgline = '<div class="cfgline"><span class="num">' + cfg.c + ' × ' + fmt(cfg.w, 1) + '×' + fmt(cfg.h, 1) + ' mm</span><span>·</span><span>' + cfg.dpi + ' dpi</span><span>·</span><span>' + (tsp ? 'TSPL langsung' : 'Peramban') + '</span><button type="button" class="link" data-act="nav" data-r="settings" style="margin-inline-start:auto">Ubah</button></div>';
    var h = '', head = '<div class="bigcount"><span class="display">' + n + '</span><span>label' + (pages ? ' · ' + pages + (cfg.mode === 'roll' ? ' baris' : ' halaman A4') : '') + '</span></div>';
    var rows = '<div class="kv"><span class="mut">Kertas</span><b class="num">' + fmt(c.pw, 1) + ' × ' + fmt(cfg.h, 1) + ' mm</b></div><div class="kv"><span class="mut">Panjang gulungan</span><b class="num">≈ ' + fmt(c.rollMm / 10, 1) + ' cm</b></div><div style="margin:12px 0 16px">' + cfgline + '</div>';
    if (p.st === 'idle') {
      h = head + rows;
      if (MOBILE) {
        h += '<div class="note note--warn" style="margin-bottom:12px">' + ic('mob') + '<span><b>Kamu membuka dari ponsel.</b> TSC DA210 hanya bisa mencetak dari komputer. Kirim berkas Excel ke komputer, tempel kolom SKU di aplikasi ini di komputer, lalu cetak.</span></div><button type="button" class="btn btn--lg btn--block" data-act="xlsx" data-share="1">' + ic('shr') + 'Kirim Excel ke komputer</button><div class="row" style="margin-top:8px"><button type="button" class="btn btn--sec grow" data-act="xlsx">' + ic('dl', 'i-sm') + 'Unduh Excel</button></div>';
      } else {
        var note = '';
        if (tsp) note = ok ? '' : DESK
          ? '<div class="note note--warn" style="margin-bottom:12px">' + ic('wr') + '<span><b>Tidak ada printer terdeteksi.</b> Pasang driver TSC, sambungkan USB, nyalakan printer.<br><button type="button" class="link" data-act="recheck">' + ic('ref', 'i-sm') + 'Cek lagi</button></span></div>'
          : !Ag.checked ? '<div class="note" style="margin-bottom:12px">' + ic('pc') + '<span>Mencari agen cetak di komputer ini…</span></div>'
          : '<div class="note note--warn" style="margin-bottom:12px">' + ic('wr') + '<span><b>Agen cetak belum jalan.</b> Di komputer printer, klik dua kali <b>agen-cetak.bat</b> (sekali saja, biarkan jendelanya terbuka). Sementara itu Cetak mengunduh berkas .prn.<br><button type="button" class="link" data-act="recheck">' + ic('ref', 'i-sm') + 'Cek lagi</button></span></div>';
        else note = '<div class="note" style="margin-bottom:12px">' + ic('pc') + '<span>Di dialog cetak: printer <b>' + esc(pr.name) + '</b>, ukuran kertas <b>' + fmt(c.pw, 2) + ' × ' + fmt(cfg.h, 2) + ' mm</b>, Potret, Scale <b>100</b>, Margin <b>None</b>, header dan footer mati.</span></div>';
        var lbl = tsp ? (ok || DESK ? 'Cetak ' + n + ' label' : 'Cetak ' + n + ' label (unduh .prn)') : 'Cetak ke ' + esc(pr.name);
        h += note + '<button type="button" class="btn btn--lg btn--block" data-act="print">' + ic('prt') + lbl + A.keys('Ctrl', 'P') + '</button><div class="row" style="margin-top:8px"><button type="button" class="btn btn--sec grow" data-act="test">' + (tsp ? 'Cetak uji 1 baris' : 'Cetak uji orientasi') + '</button><button type="button" class="btn btn--sec" data-act="xlsx" title="Unduh Excel">' + ic('dl', 'i-sm') + 'Excel</button>' + (tsp ? '<button type="button" class="btn btn--sec" data-act="prn" title="Unduh .prn">.prn</button>' : '') + '</div>' +
          (tsp ? '<div class="item" style="margin-top:12px;padding-bottom:0"><div class="grow"><div class="t">Kosongkan daftar setelah cetak</div><div class="sm mut">Daftar kosong otomatis, bisa diurungkan.</div></div><span class="sw"><input type="checkbox" id="ac" aria-label="Kosongkan daftar setelah cetak"' + (S.ui.autoclear ? ' checked' : '') + '><i class="knob"></i></span></div>' : '');
      }
    }
    if (p.st === 'sending') h = '<div class="status-hero run-art">' + LQ.art.scene('printing', 'scene') + '<h3 class="display">Mengirim…</h3></div><div class="prog"><div class="row sp"><b>Ke ' + esc(pr.name) + '</b><span class="num mut">' + p.total + ' baris</span></div><div class="bar is-busy"><i></i></div><p class="hint">Jangan matikan printer. ' + (p.test ? 'Cetak uji 1 baris.' : '') + '</p></div>';
    if (p.st === 'done') h = '<div class="status-hero">' + LQ.art.scene('done', 'scene') + '<h3 class="display">' + p.total + ' ' + (p.test ? 'baris uji' : 'baris') + ' <em>terkirim</em></h3><p class="mut sm">Ke ' + esc(pr.name) + '. Cek hasil di printer.</p></div>' +
      (p.test ? '<div class="row" style="margin-top:16px"><button type="button" class="btn grow" data-act="again">Kembali ke cetak</button></div>'
        : p.cleared ? '<div class="note note--ok" style="margin-top:16px">' + ic('ok') + '<span>Daftar dikosongkan otomatis. Siap untuk SKU berikutnya.</span></div><div class="row" style="margin-top:12px"><button type="button" class="btn grow" data-act="newlist">' + ic('plus') + 'Mulai daftar baru</button><button type="button" class="btn btn--sec" data-act="restore">' + ic('undo', 'i-sm') + 'Urungkan</button></div>'
        : '<div class="row" style="margin-top:16px"><button type="button" class="btn grow" data-act="newlist">' + ic('trs') + 'Hapus daftar &amp; mulai baru</button></div><div class="row" style="margin-top:8px"><button type="button" class="btn btn--sec grow" data-act="again">Cetak lagi</button><button type="button" class="btn btn--sec grow" data-act="nav" data-r="sku">Ubah daftar</button></div>');
    if (p.st === 'error') h = '<div class="status-hero">' + LQ.art.scene('offline', 'scene') + '<h3 class="display">Gagal <em>mengirim</em></h3></div><div class="note note--bad">' + ic('wr') + '<span><b>' + esc(p.msg || 'Printer tidak terdeteksi.') + '</b> Periksa kabel dan daya, lalu coba lagi. Berkas .prn bisa diunduh sebagai cadangan.</span></div><div class="row" style="margin-top:12px"><button type="button" class="btn grow" data-act="recheck">' + ic('ref') + 'Cek lagi</button><button type="button" class="btn btn--sec" data-act="prn">Unduh .prn</button></div>';
    el.innerHTML = h; var pp = $('#pap'); if (pp) pp.classList.toggle('stale', !!p.cleared);
    if (p.st === 'done') { LQ.motion.stamp(el); }
  };
  A.fitZoom = function () {
    var pap = $('#pap'); if (!pap || !S._pv) return; var fit = Math.min(3, Math.max(0.5, (pap.clientWidth - 48) / (S._pv.c.pw * 3.7795)));
    var z = S.ui.zoom || fit; $('#pvz').style.zoom = z; $('#zv').textContent = Math.round(z * 100) + '%'; S._pv.fit = fit;
  };
  A.doPrint = function (test) {
    if (S.ui.print.st === 'sending' || MOBILE) return;
    if (S.cfg.meth === 'browser') { if (test) setTimeout(LQ.label.test, 100); else { A.toast('Pilih printer: ' + A.cur().name); setTimeout(LQ.label.print, 300); } return; }
    var j = test ? LQ.raw.test() : LQ.raw.job(); if (!j) return;
    (LQ.agent.st.ok ? Promise.resolve(LQ.agent.st) : LQ.agent.check()).then(function (Ag) {
      if (!Ag.ok) {
        if (DESK) { S.ui.print = { st: 'error', msg: 'Tidak ada printer terdeteksi.' }; A.renderPanel(); A.refreshChrome(); }
        else { LQ.download(j.file); A.toast('Agen belum jalan, .prn diunduh: ' + j.file.name); A.renderPanel(); A.refreshChrome(); }
        return;
      }
      A.toast('Mengirim ' + j.rows + ' baris…'); S.ui.print = { st: 'sending', total: j.rows, test: test }; A.renderPanel();
      LQ.agent.print(j.file, A.cur().name).then(function (r) {
        if (!r.ok) { S.ui.print = { st: 'error', msg: r.msg }; A.renderPanel(); return; }
        var clr = S.ui.autoclear && !test;
        if (clr) { S._printed = S.skus.slice(); S.skus = []; LQ.save(); A.refreshChrome(); }
        S.ui.print = { st: 'done', total: j.rows, test: test, cleared: clr }; A.renderPanel();
      });
    });
  };
  A.printScreen = printScreen;
})();
