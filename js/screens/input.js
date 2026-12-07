/* Layar input dan template SKU. Mendukung 1 SKU per label, pengulangan blok, dan SKU|jumlah. */
(function () {
  'use strict';
  var SAMPLE = ['AJ-SN-200L-DVI', 'AJ-SN-200L-SVMT', 'AJ-SN-200L-HRMNY', 'AJ-SN-200L-SWS', 'AJ-SN-200L-STR', 'AJ-STIBOX-200-PTP', 'AJ-SN-200L-BIT', 'AJ-SN-200L-DBC', 'AJ-SN-200L-CSM'];
  var MAXB = 58;

  LQ.screens.input = function (el) {
    var S = LQ.S, ic = LQ.icon;
    el.innerHTML = LQ.ui.head('Daftar SKU', 'Buat template jumlah label dengan cepat, lalu cek susunan sebelum mencetak.') +
      '<div class="card template-card"><div class="template-title"><span class="step">✦</span><div><b>Template input</b><small id="modeHelp">Satu baris menghasilkan satu label.</small></div></div>' +
      '<div class="fgrid"><div class="fld"><label class="fl" for="inputMode">Pola</label><div class="inw"><select id="inputMode"><option value="one">Satu SKU = 1 label</option><option value="repeat">Satu SKU × jumlah label</option><option value="pairs">SKU berbeda + jumlah masing-masing</option></select></div></div><div class="fld" id="repeatFld" hidden><label class="fl" for="repeatQty">Jumlah per SKU (min. 3)</label><div class="inw"><input id="repeatQty" type="number" min="3" max="999" value="3"><em>label</em></div></div></div>' +
      '<div class="quick" id="quick"><button type="button" class="chip" data-q="3">3×</button><button type="button" class="chip" data-q="10">10×</button><button type="button" class="chip" data-q="25">25×</button><span>Minimal 3 label per baris</span></div></div>' +
      '<div class="cols"><div class="colA"><div class="card"><label class="fl" for="add">Masukkan SKU</label>' +
      '<textarea id="add" class="well-in" rows="4" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Satu SKU per baris"></textarea>' +
      '<p class="hint" id="inputHint">Satu SKU per baris. Bisa tempel langsung dari Excel.</p>' +
      '<div class="row" style="margin-top:12px"><button type="button" class="btn grow" id="bAdd">' + ic('plus') + 'Tambah ke daftar</button><button type="button" class="btn btn--sec" id="bPaste">' + ic('ps') + 'Tempel</button></div></div>' +
      '<div class="card template-note"><b>Contoh template</b><code id="templateExample">SKU-ABC-01\nSKU-ABC-02</code><small>Untuk jumlah berbeda pilih “SKU berbeda + jumlah masing-masing”, lalu tulis satu per baris dengan format <b>SKU|jumlah</b>.</small></div>' +
      '<div class="grid3" id="stats" style="margin-top:12px"></div><div class="chips" id="chips"><button class="chip" data-a="sort">Urutkan A–Z</button><button class="chip" data-a="dedupe">Hapus yang ganda</button><button class="chip" data-a="rev">Balik urutan</button><button class="chip" data-a="sample">Contoh</button><button class="chip" data-a="clear">Kosongkan</button></div>' +
      '</div><div class="colB"><div id="listw"></div></div></div>';

    function counts() { var c = {}; S.skus.forEach(function (s) { c[s] = (c[s] || 0) + 1; }); return c; }
    function flag(s, c) { if (!s) return { c: 'var(--bad)', t: 'Kosong', bad: 1 }; if (LQ.bytes(s) > MAXB) return { c: 'var(--bad)', t: 'Terlalu panjang', bad: 1 }; if (c[s] > 1) return { c: 'var(--warn)', t: 'Ganda' }; return null; }
    function pill(f) { return f ? '<span class="pill-st" style="--c:' + f.c + '">' + f.t + '</span>' : ''; }
    function tile(l, v, cls) { return '<div class="tile tile--sm ' + (cls || '') + '"><span>' + l + '</span><b class="num">' + v + '</b></div>'; }
    function qty() { return Math.max(3, Math.min(999, parseInt(LQ.$('#repeatQty').value, 10) || 3)); }
    function expand(text) {
      var mode = LQ.$('#inputMode').value, lines = String(text || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean), out = [];
      if (mode === 'pairs') {
        lines.forEach(function (line) { var p = line.split(/\||\t/), sku = (p.shift() || '').trim(), n = Math.max(3, Math.min(999, parseInt(p.join('').trim(), 10) || 3)); if (sku) for (var i = 0; i < n; i++) out.push(sku); });
      } else {
        var src = LQ.parseSku(text); src.forEach(function (sku) { var n = mode === 'repeat' ? qty() : 1; for (var i = 0; i < n; i++) out.push(sku); });
      }
      return out;
    }
    function updateMode() {
      var mode = LQ.$('#inputMode').value, repeat = mode === 'repeat', help = mode === 'one' ? 'Satu baris menghasilkan satu label.' : mode === 'repeat' ? 'Setiap SKU diulang sesuai jumlah; cocok untuk 1 SKU puluhan label atau 3 label per SKU.' : 'Setiap baris memakai format SKU|jumlah, misalnya ABC-01|3.';
      LQ.$('#repeatFld').hidden = !repeat; LQ.$('#modeHelp').textContent = help;
      LQ.$('#inputHint').textContent = mode === 'pairs' ? 'Satu baris: SKU|jumlah. Contoh: ABC-01|3 lalu ABC-02|10.' : mode === 'repeat' ? 'Masukkan banyak SKU, setiap SKU otomatis dibuat sejumlah label yang dipilih.' : 'Satu SKU per baris. Bisa tempel langsung dari Excel.';
      LQ.$('#templateExample').textContent = mode === 'pairs' ? 'SKU-ABC-01|3\nSKU-ABC-02|10' : mode === 'repeat' ? 'SKU-ABC-01\nSKU-ABC-02\n→ masing-masing ' + qty() + ' label' : 'SKU-ABC-01\nSKU-ABC-02';
    }
    function meta() {
      var c = counts(), n = S.skus.length, issue = 0; S.skus.forEach(function (s) { if (flag(s, c)) issue++; });
      LQ.$('#stats').innerHTML = tile('Label', n) + tile('Baris cetak', Math.ceil(n / Math.round(S.cfg.c))) + tile('Perlu dicek', issue, issue ? 'tile--warn' : '');
      LQ.$$('#listw .item').forEach(function (it) { LQ.$('.st', it).innerHTML = pill(flag(S.skus[+it.dataset.i], c)); });
      LQ.cta('<button type="button" class="btn btn--block" id="go"' + (n ? '' : ' disabled') + '>Pratinjau dan cetak · ' + n + ' label</button>');
      var go = LQ.$('#go'); if (go) go.onclick = function () { LQ.go('preview'); };
    }
    function list() {
      var w = LQ.$('#listw');
      if (!S.skus.length) { w.innerHTML = '<div class="empty">Belum ada SKU.<br>Pilih template, masukkan data, atau coba contoh.<br><button type="button" class="btn btn--sec" data-a="sample">Muat contoh</button></div>'; meta(); return; }
      var c = counts(); w.innerHTML = '<div class="list card">' + S.skus.map(function (s, i) { return '<div class="item" data-i="' + i + '"><span class="seq num">' + (i + 1) + '</span><input class="cell" value="' + LQ.esc(s) + '" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SKU nomor ' + (i + 1) + '"><span class="st">' + pill(flag(s, c)) + '</span><button type="button" class="xbtn" data-del aria-label="Hapus SKU nomor ' + (i + 1) + '">' + ic('x') + '</button></div>'; }).join('') + '</div>'; meta();
    }
    function snap(msg, fn) { var prev = S.skus.slice(); fn(); LQ.save(); list(); LQ.toast(msg, { label: 'Urungkan', fn: function () { S.skus = prev; LQ.save(); list(); } }); }
    function add(text) { var arr = expand(text); if (!arr.length) { LQ.toast('Tidak ada SKU terbaca'); return; } var from = S.skus.length + 1; S.skus = S.skus.concat(arr); LQ.save(); list(); LQ.toast(arr.length + ' label ditambahkan (No. ' + from + (arr.length > 1 ? '–' + S.skus.length : '') + ')'); }

    var ta = LQ.$('#add');
    LQ.$('#inputMode').onchange = updateMode;
    LQ.$('#repeatQty').oninput = updateMode;
    LQ.$('#quick').onclick = function (e) { var b = e.target.closest('[data-q]'); if (b) { LQ.$('#inputMode').value = 'repeat'; LQ.$('#repeatQty').value = b.dataset.q; updateMode(); } };
    ta.addEventListener('paste', function (e) { var t = (e.clipboardData || window.clipboardData).getData('text'); e.preventDefault(); add(t); });
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && LQ.$('#inputMode').value !== 'pairs') { e.preventDefault(); add(ta.value); ta.value = ''; } });
    LQ.$('#bAdd').onclick = function () { add(ta.value); ta.value = ''; ta.focus(); };
    LQ.$('#bPaste').onclick = function () { if (!navigator.clipboard || !navigator.clipboard.readText) { LQ.toast('Peramban tidak mengizinkan. Tempel manual di kotak.'); ta.focus(); return; } navigator.clipboard.readText().then(function (t) { add(t); }, function () { LQ.toast('Izin papan klip ditolak. Tempel manual di kotak.'); ta.focus(); }); };
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a],[data-del]'); if (!b) return;
      if (b.hasAttribute('data-del')) { var i = +b.closest('.item').dataset.i; snap('SKU No. ' + (i + 1) + ' dihapus', function () { S.skus.splice(i, 1); }); return; }
      var a = b.dataset.a;
      if (a === 'sort') snap('Diurutkan A–Z', function () { S.skus.sort(function (x, y) { return x.localeCompare(y, undefined, { numeric: true }); }); });
      if (a === 'rev') snap('Urutan dibalik', function () { S.skus.reverse(); });
      if (a === 'dedupe') snap('SKU ganda dihapus', function () { var seen = {}; S.skus = S.skus.filter(function (s) { if (seen[s]) return false; seen[s] = 1; return true; }); });
      if (a === 'clear' && S.skus.length) snap(S.skus.length + ' SKU dikosongkan', function () { S.skus = []; });
      if (a === 'sample') { S.skus = S.skus.concat(SAMPLE); LQ.save(); list(); }
    });
    el.addEventListener('input', function (e) { if (e.target.classList.contains('cell')) { S.skus[+e.target.closest('.item').dataset.i] = e.target.value.trim(); LQ.save(); meta(); } });
    el.addEventListener('change', function (e) { if (e.target.classList.contains('cell') && !e.target.value.trim()) { var i = +e.target.closest('.item').dataset.i; snap('Baris kosong dihapus', function () { S.skus.splice(i, 1); }); } });
    updateMode(); list();
  };
})();
