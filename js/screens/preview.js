/* Layar 3: Pratinjau & cetak. Pilih printer, lihat preview ukuran asli, cetak (komputer) atau kirim Excel (ponsel). */
(function () {
  'use strict';
  var CAP = 120;                                   // batas label yang digambar di preview layar (cetak tetap semua)

  LQ.screens.preview = function (el) {
    var S = LQ.S, cfg = S.cfg, ic = LQ.icon, mobile = LQ.isMobile();
    var P = LQ.label.prep(S.skus, cfg), c = LQ.calc(cfg, P), warn = LQ.calc.warnings(cfg, c, P), pr = LQ.printers.current();
    if (!S.skus.length) {
      el.innerHTML = LQ.ui.head('Pratinjau dan cetak', 'Cek hasil sebelum mencetak.') + '<div class="empty">Belum ada SKU.<br><button type="button" class="btn" id="toIn">Ke Daftar SKU</button></div>';
      LQ.$('#toIn').onclick = function () { LQ.go('input'); }; return;
    }
    var pages = cfg.mode === 'roll' ? c.rows : Math.max(1, Math.ceil(c.rows * (cfg.h + cfg.gv) / 285));
    var tspl = cfg.meth !== 'browser', desk = !!window.lqDesktop;
    var dev = mobile
      ? '<div class="note" style="--c:var(--warn)">' + ic('mob') + '<span><b>Kamu membuka dari ponsel.</b> TSC DA210 hanya bisa mencetak dari komputer. Kirim berkas Excel ke komputer, tempel kolom SKU di aplikasi ini di komputer, lalu cetak.</span></div>'
      : (tspl ? '<div id="agn"></div>' : '<div class="note">' + ic('pc') + '<span>Di dialog cetak: printer <b id="pn">' + LQ.esc(pr.name) + '</b>, Ukuran kertas <b>' + LQ.fmt(c.pw, 2) + ' × ' + LQ.fmt(cfg.h, 2) + ' mm</b>, Potret, Scale <b>100</b>, Margin <b>None</b>, Header dan footer mati.</span></div>');
    var shown = { items: P.items.slice(0, CAP), boxW: P.boxW };

    el.innerHTML = LQ.ui.head('Pratinjau dan cetak', 'Ukuran asli. Garis putus-putus hanya di layar, tidak tercetak.') + '<div class="cols cols--pv"><div class="colA">' + dev +
      (P.bad.length ? '<div class="note" style="--c:var(--bad);margin-top:8px">' + ic('wr') + '<span>' + P.bad.length + ' SKU dilewati (kosong atau lebih dari 58 karakter): No. ' + P.bad.slice(0, 8).map(function (b) { return b.no; }).join(', ') + '</span></div>' : '') +
      warn.map(function (x) { return '<div class="note" style="--c:var(--' + x.l + ');margin-top:8px">' + ic('wr') + '<span>' + LQ.esc(x.t) + '</span></div>'; }).join('') +
      '<div class="sec">Pratinjau</div><div class="grid3"><div class="tile tile--sm"><span>Label</span><b class="num">' + P.items.length + '</b></div><div class="tile tile--sm"><span>' + (cfg.mode === 'roll' ? 'Halaman' : 'Halaman A4') + '</span><b class="num">' + pages + '</b></div><div class="tile tile--sm"><span>Kertas (mm)</span><b class="num" style="font-size:16px">' + LQ.fmt(c.pw, 1) + '×' + LQ.fmt(cfg.h, 1) + '</b></div></div>' +
      '<div class="paper" id="pap"><div id="pvz">' + LQ.label.sheet(shown, cfg) + '</div></div>' +
      (P.items.length > CAP ? '<p class="sm mut" style="margin-top:8px">Pratinjau menampilkan ' + CAP + ' label pertama. Cetak dan Excel memuat semua ' + P.items.length + '.</p>' : '') +
      '</div><div class="colB"><div class="sec">Printer tujuan</div><div class="card"><div class="list" id="prl">' + LQ.printers.list().map(function (p) {
        return '<div class="row"><label class="rad grow"><input type="radio" name="pr" value="' + p.id + '"' + (p.id === pr.id ? ' checked' : '') + '><span class="grow">' + LQ.esc(p.name) + '</span>' + (p.id === pr.id ? '<span class="pill-tag">Bawaan</span>' : '') + '</label>' +
          (S.printers.length > 1 && !desk ? '<button type="button" class="xbtn" data-rm="' + p.id + '" aria-label="Hapus ' + LQ.esc(p.name) + '">' + ic('x') + '</button>' : '') + '</div>';
      }).join('') + '</div>' + (desk ? '' : '<div class="addrow"><span class="inw"><input id="prn" type="text" placeholder="Nama printer seperti di Windows" aria-label="Nama printer baru"></span><button type="button" class="btn btn--sec" id="prA">Tambah</button></div>') +
      (mobile ? '' : '<button type="button" class="btn btn--sec" id="bRT" style="margin-top:12px">' + ic('prt') + 'Cetak uji (1 baris)</button>' + (tspl ? '<button type="button" class="btn btn--sec" id="bDl" style="margin-top:8px">' + ic('dl') + 'Unduh berkas .prn saja</button>' : '') + (tspl ? '' : '<button type="button" class="btn btn--sec" id="bT" style="margin-top:8px">' + ic('prt') + 'Cetak uji orientasi (peramban)</button>')) + '<p class="sm mut" style="margin-top:12px">' + (desk ? 'Daftar ini diambil otomatis dari printer yang terpasang di Windows.' : 'Dengan agen cetak aktif, daftar ini diambil otomatis dari Windows. Tanpa agen, daftarkan nama printer persis seperti di Windows &gt; Printers &amp; scanners.') + '</p></div>' +
      '<details class="card acc" style="margin-top:20px"><summary>TSPL pengaturan kertas (opsional, untuk Diagnostic Tool)' + ic('chv') + '</summary><div class="body"><p class="mut">Tempel di TSC Diagnostic Tool &gt; Command Tool untuk menyamakan ukuran, gap, dan kalibrasi sensor. Hanya pengaturan kertas, bukan isi label.</p><pre class="code" id="tspl">' + LQ.esc(LQ.tspl(cfg)) + '</pre><button type="button" class="btn btn--sec" id="cpT" style="margin-top:12px">' + ic('cp') + 'Salin TSPL</button></div></details></div></div>';

    var pap = LQ.$('#pap'), z = Math.min(3, Math.max(0.5, (pap.clientWidth - 24) / (c.pw * 3.7795)));
    LQ.$('#pvz').style.zoom = z;
    LQ.$('#prl').addEventListener('change', function (e) { if (e.target.name === 'pr') { LQ.printers.select(e.target.value); LQ.route(); } });
    LQ.$('#prl').addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (b) { LQ.printers.remove(b.dataset.rm); LQ.route(); } });
    function addP() { var i = LQ.$('#prn'); if (LQ.printers.add(i.value)) LQ.route(); else i.focus(); }
    if (LQ.$('#prA')) { LQ.$('#prA').onclick = addP; LQ.$('#prn').addEventListener('keydown', function (e) { if (e.key === 'Enter') addP(); }); }
    LQ.$('#cpT').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(LQ.tspl(cfg)) : Promise.reject()).then(function () { LQ.toast('TSPL disalin'); }, function () { LQ.toast('Salin manual dari kotak'); }); };

    function xl(share) { var f = LQ.xlsxFile(); if (share) { if (!LQ.share(f)) LQ.toast('Berkas diunduh: ' + f.name); } else { LQ.download(f); LQ.toast('Berkas diunduh: ' + f.name); } }
    LQ.cta(mobile
      ? '<button type="button" class="btn" id="bX">' + ic('shr') + 'Kirim Excel ke komputer</button><button type="button" class="btn btn--sec" id="bD" aria-label="Unduh Excel" style="flex:none">' + ic('dl') + '</button>'
      : (tspl ? '<button type="button" class="btn" id="bR">' + ic('prt') + '<span id="bRt">Cetak</span></button><button type="button" class="btn btn--sec" id="bX" style="flex:none">' + ic('dl') + 'Excel</button>'
        : '<button type="button" class="btn" id="bP"' + (c.over ? ' title="Lebar melewati batas"' : '') + '>' + ic('prt') + 'Cetak ke ' + LQ.esc(pr.name) + '</button><button type="button" class="btn btn--sec" id="bX" style="flex:none">' + ic('dl') + 'Excel</button>'));
    function agentUI() {
      var A = LQ.agent.st, n = LQ.$('#agn'), t = LQ.$('#bRt'), cur = LQ.printers.current();
      if (t) t.textContent = A.ok ? 'Cetak ke ' + cur.name : (desk ? 'Cetak' : 'Cetak (unduh .prn)');
      if (!n) return;
      n.innerHTML = desk ? (A.ok ? '<div class="note" style="--c:var(--ok)">' + ic('pc') + '<span><b>Printer siap.</b> Tombol Cetak langsung mengirim ke <b>' + LQ.esc(cur.name) + '</b> (' + LQ.fmt(c.pw, 2) + ' × ' + LQ.fmt(cfg.h, 2) + ' mm sudah ada di dalam data).</span></div>' : '<div class="note" style="--c:var(--warn)">' + ic('wr') + '<span><b>Tidak ada printer terdeteksi.</b> Pasang driver TSC, sambungkan kabel USB, lalu nyalakan printer.</span></div>') : !A.checked ? '<div class=\"note\">' + ic('pc') + '<span>Mencari agen cetak di komputer ini...</span></div>'
        : A.ok ? '<div class=\"note\" style=\"--c:var(--ok)\">' + ic('pc') + '<span><b>Agen cetak tersambung.</b> Tombol Cetak langsung mengirim ke <b>' + LQ.esc(cur.name) + '</b> (' + LQ.fmt(c.pw, 2) + ' × ' + LQ.fmt(cfg.h, 2) + ' mm sudah ada di dalam data).</span></div>'
        : '<div class=\"note\" style=\"--c:var(--warn)\">' + ic('wr') + '<span><b>Agen cetak belum jalan.</b> Di komputer printer, klik dua kali <b>agen-cetak.bat</b> (sekali saja, biarkan jendelanya terbuka), lalu <button type=\"button\" class=\"lnk\" id=\"agR\">cek lagi</button>. Sementara itu Cetak mengunduh berkas .prn.</span></div>';
      var r = LQ.$('#agR'); if (r) r.onclick = function () { n.innerHTML = ''; LQ.agent.check().then(function () { LQ.route(); }); };
    }
    function raw(j) {
      if (!j) return;
      var cur = LQ.printers.current();
      (LQ.agent.st.ok ? Promise.resolve(LQ.agent.st) : LQ.agent.check()).then(function (A) {
        if (!A.ok) { LQ.download(j.file); LQ.toast('Agen belum jalan, .prn diunduh: ' + j.file.name); agentUI(); return; }
        LQ.toast('Mengirim ' + j.rows + ' baris...');
        LQ.agent.print(j.file, cur.name).then(function (r) { LQ.toast(r.ok ? j.rows + ' baris dikirim ke ' + cur.name : r.msg); agentUI(); });
      });
    }
    var br = LQ.$('#bR'); if (br) br.onclick = function () { raw(LQ.raw.job()); };
    var brt = LQ.$('#bRT'); if (brt) brt.onclick = function () { raw(LQ.raw.test()); };
    var bdl = LQ.$('#bDl'); if (bdl) bdl.onclick = function () { var j = LQ.raw.job(); if (j) { LQ.download(j.file); LQ.toast(j.rows + ' baris TSPL diunduh: ' + j.file.name); } };
    if (tspl && !mobile) {
      agentUI();
      var sig = function () { return LQ.agent.st.ok + '|' + JSON.stringify(LQ.S.printers) + LQ.S.printer; }, was = sig();
      LQ.agent.check().then(function () { if (!LQ.$('#agn')) return; if (sig() !== was) LQ.route(); else agentUI(); });
    }
    var bt = LQ.$('#bT'); if (bt) bt.onclick = function () { setTimeout(LQ.label.test, 100); };
    var bp = LQ.$('#bP'); if (bp) bp.onclick = function () { LQ.toast('Pilih printer: ' + pr.name); setTimeout(LQ.label.print, 300); };
    LQ.$('#bX').onclick = function () { xl(mobile); };
    var bd = LQ.$('#bD'); if (bd) bd.onclick = function () { xl(false); };
  };
})();
