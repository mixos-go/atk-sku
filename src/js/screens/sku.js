/* Layar Daftar SKU: komposer (panel fitur) + daftar label. */
(function () {
  'use strict';
  var LQ = window.LQ, A = LQ.app, S = A.S, $ = LQ.$, $$ = LQ.$$, esc = LQ.esc, ic = A.ic, MAXB = A.MAXB;
  function kindBtn(sku) {
    var b = LQ.label.wantKind(sku, S.cfg) === 'bar', fb = b && !LQ.label.barFor(sku, S.cfg), m = S.cfg.code || 'mix';
    return '<button type="button" class="kind' + (b ? ' kind--bar' : '') + (fb ? ' kind--fb' : '') + (m !== 'mix' ? ' kind--fix' : '') + '" data-act="kind" title="' + (fb ? 'Terlalu panjang untuk batang, dicetak sebagai QR' : 'Ganti bentuk kode') + '" aria-label="Bentuk kode: ' + (b ? 'batang' : 'QR') + '. Ketuk untuk ganti">' + (b ? 'Batang' : 'QR') + '</button>';
  }
  function skuScreen(el) {
    el.innerHTML = '<div class="cols cols--sku"><div class="colA"><section class="feature feature--tail feature--tail-r" id="comp" aria-labelledby="compT"><div class="panel__hd"><span class="ico">' + ic('plus') + '</span><h2 id="compT">Tambah SKU</h2></div>' +
      A.segHTML('modeSeg', A.MODES.map(function (m) { return { v: m.v, l: m.l }; }), S.ui.mode, 'mode') +
      '<p class="mode-help" id="modeHelp"></p>' +
      '<div class="qtyrow" id="qtyRow"><div class="fld"><span class="fl">Jumlah per SKU</span><div class="nin"><button type="button" data-act="qstep" data-d="-1" aria-label="Kurangi">' + ic('min', 'i-sm') + '</button><input id="qty" type="number" min="3" max="999" value="' + S.ui.qty + '" aria-label="Jumlah per SKU"><em>label</em><button type="button" data-act="qstep" data-d="1" aria-label="Tambah">' + ic('plus', 'i-sm') + '</button></div></div>' +
      '<div class="chips">' + [3, 10, 25, 50].map(function (q) { return '<button type="button" class="chip" data-act="qpick" data-v="' + q + '">' + q + '×</button>'; }).join('') + '</div></div>' +
      '<div class="ta-w"><label class="fl" for="add">SKU</label><textarea id="add" class="ta" rows="7" spellcheck="false" autocomplete="off"></textarea></div>' +
      '<div class="kindrow"><span class="fl">Bentuk kode SKU yang ditambah</span>' + A.segHTML('kSeg', [{ v: 'qr', l: 'QR kotak' }, { v: 'bar', l: 'Batang' }], S.ui.addKind, 'addkind', 'seg--sm') + '</div>' +
      '<div class="parse" id="parse" aria-live="polite"></div>' +
      '<div class="composer-actions"><button type="button" class="btn grow" data-act="add">' + ic('plus') + 'Tambah ke daftar' + A.keys('Ctrl', 'enter') + '</button><button type="button" class="btn btn--sec" data-act="paste">' + ic('ps') + 'Tempel</button></div>' +
      '<div class="eg" id="eg"></div></section>' +
      '<div class="quiet quiet--flow"><div class="quiet__art">' + LQ.art.scene('flow', 'quiet__svg') + '</div><ol class="quiet__cap"><li>Tempel</li><li>Rapikan</li><li>Cetak</li></ol></div></div>' +
      '<div class="colB"><section class="panel" aria-labelledby="lstT"><div class="lst-hd"><h2 id="lstT">Daftar label</h2><span class="mut sm num" id="lcount"></span>' +
      '<label class="inw">' + ic('search', 'i-sm') + '<input id="q" type="search" placeholder="Cari SKU" value="' + esc(S.ui.q) + '" aria-label="Cari SKU"></label></div>' +
      '<div class="lst-tools">' + A.segHTML('fSeg', [{ v: 'all', l: 'Semua' }, { v: 'issues', l: 'Perlu dicek' }], S.ui.filter, 'filter', 'seg--sm') +
      A.segHTML('vSeg', [{ v: 'rows', l: ic('rows', 'i-sm'), t: 'Satu baris per label' }, { v: 'groups', l: ic('grp', 'i-sm'), t: 'Kelompokkan SKU yang sama berurutan' }], S.ui.view, 'view', 'seg--sm') +
      '<button type="button" class="btn btn--sec btn--sm" data-act="clear" style="margin-inline-start:auto">' + ic('trs', 'i-sm') + 'Kosongkan</button><div class="pop-wrap"><button type="button" class="btn btn--sec btn--sm" data-act="menu" data-m="acts" aria-label="Aksi lainnya" aria-haspopup="true">' + ic('more', 'i-sm') + '</button><div class="pop" id="actsMenu" hidden>' +
      '<button type="button" data-act="sort">' + ic('srt', 'i-sm') + 'Urutkan A–Z</button><button type="button" data-act="dedupe">' + ic('cp', 'i-sm') + 'Hapus SKU ganda</button><button type="button" data-act="rev">' + ic('ref', 'i-sm') + 'Balik urutan</button><button type="button" data-act="sample">' + ic('plus', 'i-sm') + 'Muat contoh</button></div></div></div>' +
      '<div id="issues"></div><div class="tbl" id="tbl"></div></section></div></div>';
    A.updateComposer(); A.renderList();
    $('#q').oninput = function (e) { S.ui.q = e.target.value; A.renderList(); };
    $('#add').addEventListener('input', A.updateParse);
    $('#qty').addEventListener('input', function (e) { S.ui.qty = Math.max(3, Math.min(999, parseInt(e.target.value, 10) || 3)); A.updateParse(); A.markQty(); });
    $('#add').addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); A.ACT.add(); } });
  }
  A.markQty = function () { $$('[data-act=qpick]').forEach(function (b) { b.classList.toggle('on', +b.dataset.v === S.ui.qty); }); };
  A.updateComposer = function () {
    var m = A.MODES.filter(function (x) { return x.v === S.ui.mode; })[0];
    A.setSeg($('#modeSeg'), S.ui.mode);
    $('#modeHelp').textContent = m.help; $('#qtyRow').hidden = S.ui.mode !== 'repeat'; $('#qty').value = S.ui.qty; A.markQty();
    $('#add').placeholder = m.ph; $('#eg').innerHTML = '<small>Contoh</small>' + esc(m.eg.replace('10 label', S.ui.qty + ' label')); A.updateParse();
  };
  A.updateParse = function () {
    var r = A.expand($('#add').value), el = $('#parse');
    if (!r.out.length) { el.className = 'parse'; el.innerHTML = 'Tempel atau ketik SKU. Hasilnya tampil di sini sebelum ditambahkan.'; return; }
    var bad = r.bad.length; el.className = 'parse ' + (bad ? 'warn' : 'ok');
    el.innerHTML = ic(bad ? 'wr' : 'ok', 'i-sm') + '<span>Terbaca <b class="num">' + r.nsku + '</b> SKU → <b class="num">' + r.out.length + '</b> label' + (bad ? '. ' + bad + ' baris tanpa jumlah valid dipakai 3' : '') + '</span>';
  };
  function visible() {
    var fl = A.flags(), q = S.ui.q.trim().toLowerCase();
    return S.skus.map(function (s, i) { return { s: s, i: i, f: fl[i] }; }).filter(function (x) { return (S.ui.filter === 'all' || x.f) && (!q || x.s.toLowerCase().includes(q)); });
  }
  A.renderList = function () {
    LQ.save(); if (S.route !== 'sku') return;
    var n = S.skus.length, fl = A.flags(), iss = fl.filter(Boolean).length, dup = fl.filter(function (f) { return f && f.t === 'Ganda'; }).length, badN = fl.filter(function (f) { return f && f.bad; }).length, nofit = fl.filter(function (f) { return f && f.t.indexOf('Tak muat') === 0; }).length;
    var tbl = $('#tbl'); if (!tbl) return;
    $('#lcount').textContent = n + ' label';
    var fb = $$('#fSeg button')[1]; fb.innerHTML = 'Perlu dicek' + (iss ? ' <span class="num">' + iss + '</span>' : ''); A.setSeg($('#fSeg'), S.ui.filter); A.setSeg($('#vSeg'), S.ui.view);
    $('#issues').innerHTML = iss ? '<div class="note note--' + (badN ? 'bad' : 'warn') + '">' + ic('wr') + '<span class="grow">' + [dup ? '<b>' + dup + '</b> label dengan SKU ganda (muncul di lebih dari satu blok)' : '', badN ? '<b>' + badN + '</b> label kosong atau lebih dari ' + MAXB + ' karakter, tidak akan dicetak' : '', nofit ? '<b>' + nofit + '</b> label terlalu panjang untuk batang, dicetak sebagai QR' : ''].filter(Boolean).join('. ') + '.</span>' + (dup ? '<button type="button" class="btn btn--sec btn--sm" data-act="dedupe">Hapus SKU ganda</button>' : '') + '</div>' : '';
    tbl.classList.toggle('tbl--empty', !n);
    if (!n) {
      tbl.innerHTML = '<div class="empty stage-wrap"><div class="stage">' + LQ.art.scene('empty', 'scene') + '</div><h2 class="display">Belum ada <em>label</em></h2><p>Tempel SKU dari Excel di kolom kiri, atau coba dulu dengan data contoh.</p><div class="row"><button type="button" class="btn" data-act="sample">' + ic('plus') + 'Muat contoh</button></div></div>';
      LQ.motion.parallax($('.stage', tbl)); A.refreshChrome(); return;
    }
    var vis = visible(), fl2 = S.ui.flash, body;
    if (S.ui.view === 'rows') {
      body = '<div class="tr tr--hd"><span>No.</span><span>SKU</span><span style="text-align:end">Panjang</span><span>Kode</span><span>Status</span><span></span></div>' +
        vis.slice(0, 500).map(function (x) { var isNew = fl2 && x.i >= fl2.from && x.i < fl2.to; return '<div class="tr' + (x.f && x.f.bad ? ' tr--bad' : '') + (isNew ? ' new' : '') + '" style="--k:' + (isNew ? x.i - fl2.from : 0) + '" data-i="' + x.i + '"><span class="seq num">' + (x.i + 1) + '</span><input class="cell" value="' + esc(x.s) + '" data-cell spellcheck="false" autocomplete="off" aria-label="SKU nomor ' + (x.i + 1) + '"><span class="len ' + A.lenCls(x.s) + '">' + LQ.bytes(x.s) + '/' + MAXB + '</span>' + kindBtn(x.s) + '<span class="st">' + A.tag(x.f) + '</span><button type="button" class="xbtn" data-act="del" aria-label="Hapus SKU nomor ' + (x.i + 1) + '">' + ic('x', 'i-sm') + '</button></div>'; }).join('');
    } else {
      var rs = A.runs(), q = S.ui.q.trim().toLowerCase();
      body = '<div class="tr tr--hd tr--g"><span>No.</span><span>SKU</span><span style="text-align:end">Jumlah label</span><span>Kode</span><span></span></div>' +
        rs.filter(function (r) { return (S.ui.filter === 'all' || fl[r.start]) && (!q || r.sku.toLowerCase().includes(q)); }).map(function (r) { var f = fl[r.start], isNew = fl2 && r.start + r.n > fl2.from && r.start < fl2.to; return '<div class="tr tr--g' + (f && f.bad ? ' tr--bad' : '') + (isNew ? ' new' : '') + '" data-s="' + r.start + '" data-n="' + r.n + '"><span class="seq num">' + (r.start + 1) + (r.n > 1 ? '–' + (r.start + r.n) : '') + '</span><span class="row" style="gap:8px"><input class="cell" value="' + esc(r.sku) + '" data-gcell spellcheck="false" autocomplete="off" aria-label="SKU grup mulai nomor ' + (r.start + 1) + '"><span class="st">' + A.tag(f) + '</span></span><span class="qty"><button type="button" data-act="gq" data-d="-1" aria-label="Kurangi">' + ic('min', 'i-sm') + '</button><b class="num">' + r.n + '</b><button type="button" data-act="gq" data-d="1" aria-label="Tambah">' + ic('plus', 'i-sm') + '</button></span>' + kindBtn(r.sku) + '<button type="button" class="xbtn" data-act="gdel" aria-label="Hapus grup">' + ic('x', 'i-sm') + '</button></div>'; }).join('');
    }
    if (S.ui.view === 'rows' && !vis.length) body += '<div class="empty"><p>' + (S.ui.q ? 'Tidak ada SKU yang cocok dengan “' + esc(S.ui.q) + '”.' : 'Tidak ada label yang perlu dicek.') + '</p></div>';
    var sc = tbl.scrollTop; tbl.innerHTML = body; tbl.scrollTop = sc;
    if (fl2) { var nw = $('.tr.new', tbl); if (nw) nw.scrollIntoView({ block: 'nearest' }); S.ui.flash = null; }
    A.refreshChrome();
  };
  A.refreshFlags = function () {
    var fl = A.flags();
    $$('#tbl .tr[data-i]').forEach(function (r) { var i = +r.dataset.i, s = S.skus[i]; $('.st', r).innerHTML = A.tag(fl[i]); var l = $('.len', r); l.textContent = LQ.bytes(s) + '/' + MAXB; l.className = 'len ' + A.lenCls(s); r.classList.toggle('tr--bad', !!(fl[i] && fl[i].bad)); });
    LQ.save(); A.refreshChrome(); $('#lcount').textContent = S.skus.length + ' label';
  };
  A.skuScreen = skuScreen;
})();
