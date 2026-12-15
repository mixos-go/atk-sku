/* Kerangka: rel/dock navigasi (dibangun sekali, penanda meluncur), kepala halaman, routing. */
(function () {
  'use strict';
  var LQ = window.LQ, A = LQ.app, S = A.S, $ = LQ.$, $$ = LQ.$$, esc = LQ.esc, fmt = LQ.fmt, ic = A.ic;
  var ROUTES = ['sku', 'print', 'settings', 'guide'];
  var NAV = [{ r: 'sku', l: 'Daftar SKU', i: 'inp' }, { r: 'print', l: 'Cetak', i: 'prt' }, { r: 'settings', l: 'Pengaturan', i: 'set' }, { r: 'guide', l: 'Panduan', i: 'gde' }];
  var TITLES = {
    sku: ['Daftar SKU', 'Tempel dari Excel, rapikan, lalu cetak.'],
    print: ['Cetak', 'Cek pratinjau ukuran asli, pilih printer, tekan Cetak.'],
    settings: ['Pengaturan', 'Disimpan otomatis. Berlaku untuk pratinjau, cetak, dan Excel.'],
    guide: ['Panduan', 'Pasang, atur, kalibrasi, dan atasi masalah TSC DA210.']
  };
  A.mountShell = function () {
    $('#app').innerHTML =
      '<aside class="rail" id="rail" aria-label="Navigasi utama"><div class="brand"><svg class="brand__mk" viewBox="0 0 805 691" role="img" aria-label="ATK-sku"><path fill="var(--brand)" d="M293 0H504L805 691H354L236 393 230 388H178L174 399 289 691H0L149 339 202 333 180 264Z"/></svg><div class="brand__t"><b>ATK-sku (QR)</b><span>Label TSC DA210 · v' + A.VER + '</span></div></div>' +
      '<nav class="nav" id="nav" style="--i:0"><i class="nav__mark"></i>' + NAV.map(function (x, i) { return '<button type="button" class="nav__item" data-act="nav" data-r="' + x.r + '" data-i="' + i + '">' + ic(x.i) + '<span class="nav__lbl">' + x.l + '</span><span class="nav__cnt num" id="cnt-' + x.r + '" hidden></span>' + A.keys('Alt', String(i + 1)).replace('class="keys"', 'class="keys nav__kbd"') + '</button>'; }).join('') + '</nav>' +
      '<div class="rail__art" aria-hidden="true">' + LQ.art.scene('rail', 'rail__svg') + '</div><div class="rail__end"><div id="updSlot"></div><button type="button" class="printerchip" id="chipPr" data-act="nav" data-r="print"></button><div class="rail__ft"><span>Dibuat oleh Mixosgo</span><button type="button" class="ibtn" data-act="theme" aria-label="Ganti tema" id="thBtn"></button></div></div></aside>' +
      '<div class="main"><header class="head" id="head"><div class="head__t"><h1 class="display" id="title"></h1><p id="sub"></p></div><div class="sumry" id="sumry"></div><div class="head__act" id="headAct"></div></header>' +
      '<main class="scroll" id="scroll"><div class="wrap"><div id="view" class="view"></div></div></main></div>';
  };
  A.summaryHTML = function () {
    var c = A.calc(S.cfg, null), n = S.skus.length, iss = A.flags().filter(Boolean).length, sep = '<i class="sep"></i>';
    return '<span><b class="num">' + n + '</b> label</span>' + sep + '<span><b class="num">' + Math.ceil(n / Math.round(S.cfg.c)) + '</b> baris</span>' + sep + '<span><b class="num">' + fmt(c.pw, 1) + ' × ' + fmt(S.cfg.h, 1) + '</b> mm</span>' + (iss ? sep + '<span class="warn">' + iss + ' perlu dicek</span>' : '');
  };
  function headAct() {
    var n = S.skus.length, a = '';
    if (S.route === 'sku') a = '<button type="button" class="btn" id="goPrint" data-act="nav" data-r="print"' + (n ? '' : ' disabled') + '>Pratinjau dan cetak' + ic('arr') + '</button>';
    if (S.route === 'settings') a = '<button type="button" class="btn" data-act="nav" data-r="' + (S.prev === 'settings' ? 'sku' : S.prev) + '">' + ic('ok') + 'Selesai</button>';
    return '<button type="button" class="btn btn--ghost-theme" data-act="theme" aria-label="Ganti tema">' + ic(S.theme === 'dark' ? 'sun' : 'moon') + '</button>' + a;
  }
  /* hanya bagian dinamis yang diperbarui (hitungan, printer, update), supaya penanda nav tidak dibuat ulang */
  A.refreshChrome = function () {
    var n = S.skus.length, iss = A.flags().filter(Boolean).length, a = A.agentOk(), ck = LQ.agent.st.checked, i = Math.max(0, ROUTES.indexOf(S.route));
    $('#nav').style.setProperty('--i', i);
    $$('.nav__item').forEach(function (b) { var on = b.dataset.r === S.route; b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var c = $('#cnt-sku'); c.hidden = !n; c.textContent = n; c.classList.toggle('warn', !!iss); c.title = iss ? iss + ' perlu dicek' : n + ' label';
    var u = S.upd;
    $('#updSlot').innerHTML = u ? '<div class="upd">' + LQ.art.scene('update', 'upd__art') + '<div><b>' + (u.status === 'downloaded' ? 'Update v' + esc(u.version) + ' siap' : 'Mengunduh v' + esc(u.version)) + '</b><span>' + (u.status === 'downloaded' ? 'Simpan pekerjaanmu dulu, lalu pasang.' : 'Berjalan di latar belakang.') + '</span>' + (u.status === 'downloaded' ? '<button type="button" class="btn btn--sm upd-go" data-act="instUpd">Pasang sekarang</button>' : '') + '</div><button type="button" class="ibtn x" data-act="hideUpd" aria-label="Tutup">' + ic('x', 'i-sm') + '</button></div>' : '';
    var st = A.pmState(), chip = $('#chipPr'), changed = chip.dataset.st !== st;
    if (changed) { chip.dataset.st = st; chip.innerHTML = A.pm(st) + '<span class="printerchip__t"><b></b><small></small></span>'; }
    $('b', chip).textContent = A.cur().name; $('small', chip).textContent = a ? 'Siap mencetak' : ck ? 'Tidak terdeteksi' : 'Memeriksa…';
    if (changed && chip.__seen) LQ.motion.pm(chip, st); chip.__seen = 1;
    $('#chipPr').setAttribute('aria-label', 'Printer ' + A.cur().name + ': ' + (a ? 'siap' : ck ? 'tidak terdeteksi' : 'memeriksa'));
    $('#thBtn').innerHTML = ic(S.theme === 'dark' ? 'sun' : 'moon', 'i-sm');
    var s = $('#sumry'); if (s && S.route !== 'guide') s.innerHTML = A.summaryHTML();
    var g = $('#goPrint'); if (g) g.disabled = !n;
  };
  A.go = function (r) { if (r !== S.route) S.prev = S.route; location.hash = r; if (location.hash.slice(1) === r && S.route !== r) A.render(); };
  A.render = function () {
    var r = (location.hash || '#sku').slice(1), changed;
    r = A.SCREENS[r] ? r : 'sku'; changed = r !== S.route || !$('#view').firstChild; S.route = r;
    var t = TITLES[r]; $('#sub').textContent = t[1]; $('#sumry').hidden = r === 'guide'; $('#headAct').innerHTML = headAct();
    if (changed || !$('#title').firstChild) LQ.motion.title($('#title'), t[0]);
    A.refreshChrome();
    var v = $('#view'); v.innerHTML = ''; $('#scroll').scrollTop = 0; document.title = t[0] + ' · ATK-sku (QR)';
    A.SCREENS[r](v); if (changed) { LQ.motion.enter(v, r); LQ.motion.rail(); }
  };
  window.addEventListener('hashchange', function () { var r = (location.hash || '#sku').slice(1); if (r !== S.route) { S.prev = S.route; A.render(); } });
})();
