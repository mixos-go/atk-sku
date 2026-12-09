/* Aplikasi ATK-sku (QR): shell desktop, layar SKU / Cetak / Pengaturan / Panduan.
   Logika cetak TSPL, agen, Excel, dan printer memakai modul lib/* yang sudah teruji. */
(function () {
  'use strict';
  const LQ = window.LQ, esc = LQ.esc, fmt = LQ.fmt, VER = '1.2.0';
  const $ = LQ.$, $$ = LQ.$$, DESK = !!window.lqDesktop, MOBILE = LQ.isMobile();
  const MAXB = 58, CAP = 120;
  const SAMPLE = ['AJ-SN-200L-DVI', 'AJ-SN-200L-SVMT', 'AJ-SN-200L-HRMNY', 'AJ-SN-200L-SWS', 'AJ-SN-200L-STR', 'AJ-STIBOX-200-PTP', 'AJ-SN-200L-BIT', 'AJ-SN-200L-DBC', 'AJ-SN-200L-CSM'];

  /* ---------- ikon ---------- */
  const P = {
    inp: '<path d="M4 6h10M4 12h7M4 18h7M17 14v6M14 17h6"/>',
    set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    prt: '<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="6" rx="1"/>',
    gde: '<path d="M5 5a2 2 0 0 1 2-2h12v16H7a2 2 0 0 0-2 2z"/><path d="M5 19V5M10 8h6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', min: '<path d="M5 12h14"/>',
    chv: '<path d="M6 9l6 6 6-6"/>', dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    cp: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
    ok: '<path d="M5 12l5 5 9-10"/>', wr: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',
    mob: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    shr: '<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>', srt: '<path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3"/>',
    trs: '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10 11v6M14 11v6"/>', ps: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 14h2M14 18h2M18 18h2v2"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>', arr: '<path d="M5 12h14M13 6l6 6-6 6"/>', arl: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>', dn: '<path d="M12 5v14M6 13l6 6 6-6"/>', lf: '<path d="M19 12H5M11 6l-6 6 6 6"/>', rt: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    ref: '<path d="M20 11a8 8 0 0 0-14-4M4 4v4h4M4 13a8 8 0 0 0 14 4M20 20v-4h-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    rows: '<path d="M4 7h16M4 12h16M4 17h16"/>', grp: '<rect x="4" y="4" width="16" height="7" rx="1"/><rect x="4" y="14" width="16" height="6" rx="1"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.1"/>', tool: '<path d="M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 1-2-2z"/>',
    ent: '<path d="M19 5v5a3 3 0 0 1-3 3H6M10 9l-4 4 4 4"/>',
    undo: '<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12"/>', demo: '<path d="M6 4v16M12 9v11M18 13v7"/>'
  };
  document.body.insertAdjacentHTML('afterbegin', '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' + Object.keys(P).map(k => `<symbol id="${k}" viewBox="0 0 24 24">${P[k]}</symbol>`).join('') + '</svg>');
  const KEY = { enter: () => ic('ent') };
  const keys = (...ks) => `<span class="keys" aria-hidden="true">${ks.map(k => `<kbd class="kbd">${KEY[k] ? KEY[k]() : k}</kbd>`).join('')}</span>`;
  const ic = (id, c) => `<svg class="i${c ? ' ' + c : ''}" aria-hidden="true"><use href="#${id}"/></svg>`;

  /* ---------- state ---------- */
  /* Data dan pengaturan hidup di LQ.S (disimpan ke localStorage lewat LQ.save). Objek S di sini hanya
     jembatan: skus/cfg/printers/printer/theme dibaca dinamis dari LQ.S karena LQ.reset() mengganti objeknya. */
  const S = {
    route: 'sku', prev: 'sku', check: {}, upd: null, _t: 0,
    get skus() { return LQ.S.skus; }, set skus(v) { LQ.S.skus = v; },
    get cfg() { return LQ.S.cfg; }, set cfg(v) { LQ.S.cfg = v; },
    get printers() { return LQ.S.printers; }, get printer() { return LQ.S.printer; }, set printer(v) { LQ.S.printer = v; },
    get theme() { return LQ.S.theme; },
    ui: { mode: 'one', qty: 3, view: 'rows', filter: 'all', q: '', zoom: 0, guides: true, autoclear: false, print: { st: 'idle' }, menu: '', gsec: 'mulai', gflow: 'pc', gfilter: 'all', gq: '', flash: null }
  };
  try { S.check = JSON.parse(localStorage.getItem('lq.chk') || '{}') || {}; S.ui.autoclear = localStorage.getItem('lq.ac') === '1'; S.ui.view = localStorage.getItem('lq.view') || 'rows'; } catch (e) { /* abaikan */ }
  const persist = () => { try { localStorage.setItem('lq.chk', JSON.stringify(S.check)); } catch (e) { /* abaikan */ } };
  const setTheme = t => { LQ.theme(t); };
  LQ.theme();

  /* ---------- kalkulasi (dari lib/calc.js) ---------- */
  const calc = LQ.calc, warnings = LQ.calc.warnings, tspl = LQ.tspl;
  const cur = () => LQ.printers.current() || { id: '', name: 'Belum ada printer' };
  const agentOk = () => LQ.agent.st.ok;

  /* ---------- aturan SKU ---------- */
  /* Perubahan dari versi lama: "Ganda" hanya bila SKU muncul di lebih dari satu blok terpisah.
     Blok berurutan (mis. 1 SKU x 10 label) memang disengaja, jadi tidak ditandai. */
  function runs(list = S.skus) { const g = []; list.forEach((s, i) => { const l = g[g.length - 1]; if (l && l.sku === s) l.n++; else g.push({ sku: s, start: i, n: 1 }); }); return g; }
  function flags(list = S.skus) {
    const rs = runs(list), cnt = {}; rs.forEach(r => { cnt[r.sku] = (cnt[r.sku] || 0) + 1; });
    return list.map(s => !s ? { c: 'var(--bad)', t: 'Kosong', bad: 1 } : LQ.bytes(s) > MAXB ? { c: 'var(--bad)', t: 'Terlalu panjang', bad: 1 } : cnt[s] > 1 ? { c: 'var(--warn)', t: 'Ganda' } : null);
  }
  const pill = f => f ? `<span class="pill-st" style="--c:${f.c}">${f.t}</span>` : '';
  const lenCls = s => { const b = LQ.bytes(s); return b > MAXB ? 'b' : b > 40 ? 'w' : ''; };
  function expand(text) {
    const mode = S.ui.mode, qty = S.ui.qty, out = [], bad = []; let nsku = 0;
    const lines = String(text || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    if (mode === 'pairs') {
      lines.forEach(l => { const p = l.split(/\||\t/), sku = (p.shift() || '').trim(), raw = p.join('').trim(), n = parseInt(raw, 10); if (!sku) return; nsku++; if (!n) bad.push(sku); const k = Math.max(3, Math.min(999, n || 3)); for (let i = 0; i < k; i++) out.push(sku); });
    } else { LQ.parseSku(text).forEach(sku => { nsku++; const k = mode === 'repeat' ? qty : 1; for (let i = 0; i < k; i++) out.push(sku); }); }
    return { out, nsku, bad };
  }
  const MODES = [
    { v: 'one', l: 'Satu per label', help: 'Setiap baris menjadi satu label. Bisa tempel langsung dari kolom Excel.', ph: 'AJ-SN-200L-DVI\nAJ-SN-200L-SVMT\nAJ-SN-200L-HRMNY', eg: 'ABC-01\nABC-02' },
    { v: 'repeat', l: 'Ulang semua', help: 'Setiap SKU dicetak sebanyak jumlah yang sama. Cocok untuk 1 SKU puluhan label.', ph: 'Satu SKU per baris.\nSemuanya diulang sesuai jumlah.', eg: 'ABC-01\nABC-02\n→ masing-masing 10 label' },
    { v: 'pairs', l: 'Jumlah per SKU', help: 'Tulis SKU|jumlah per baris. Tab dari Excel juga bisa. Jumlah 3 sampai 999.', ph: 'ABC-01|3\nABC-02|10', eg: 'ABC-01|3\nABC-02|10' }
  ];

  /* ---------- pratinjau label ---------- */
  function sheetFor(skus, cfg, cap, rowsOnly) {
    const P = LQ.label.prep(skus, cfg), shown = { items: P.items.slice(0, cap), boxW: P.boxW };
    return { P, html: LQ.label.sheet(shown, cfg) };
  }

  /* ---------- toast ---------- */
  const toast = LQ.toast;
  function snap(msg, fn) { const prev = S.skus.slice(); fn(); renderList(); toast(msg, { label: 'Urungkan', fn: () => { S.skus = prev; renderList(); } }); }

  /* ---------- kerangka ---------- */
  const NAV = [
    { g: 'Alur kerja' },
    { r: 'sku', l: 'Daftar SKU', i: 'inp', k: '1' },
    { r: 'print', l: 'Cetak', i: 'prt', k: '2' },
    { g: 'Lainnya' },
    { r: 'settings', l: 'Pengaturan', i: 'set', k: '3' },
    { r: 'guide', l: 'Panduan', i: 'gde', k: '4' }
  ];
  const TITLES = {
    sku: ['Daftar SKU', 'Tambah SKU, rapikan daftar, lalu lanjut cetak.'],
    print: ['Cetak', 'Cek pratinjau ukuran asli, pilih printer, tekan Cetak.'],
    settings: ['Pengaturan', 'Disimpan otomatis. Berlaku untuk pratinjau, cetak, dan Excel.'],
    guide: ['Panduan', 'Pasang, atur, kalibrasi, dan atasi masalah TSC DA210.']
  };
  function sideHTML() {
    const n = S.skus.length, iss = flags().filter(Boolean).length, a = agentOk();
    return `<div class="brand"><svg class="brand__mk" viewBox="0 0 805 691" role="img" aria-label="ATK-sku"><path fill="var(--brand)" d="M293 0H504L805 691H354L236 393 230 388H178L174 399 289 691H0L149 339 202 333 180 264Z"/></svg><div><b>ATK-sku (QR)</b><span>Label TSC DA210 · v${VER}</span></div></div>` +
      NAV.map(x => x.g ? `<div class="grp">${x.g}</div>` : `<button type="button" class="nav-i${S.route === x.r ? ' on' : ''}" data-act="nav" data-r="${x.r}"${S.route === x.r ? ' aria-current="page"' : ''}>${ic(x.i)}<span>${x.l}</span>` +
        (x.r === 'sku' && n ? `<span class="cnt num${iss ? ' warn' : ''}" title="${iss ? iss + ' perlu dicek' : n + ' label'}">${n}</span>` : '') + `${keys('Alt', x.k)}</button>`).join('') +
      `<div class="side__end">${S.upd ? `<div class="update">${ic('dl', 'i-sm')}<div><b>${S.upd.status === 'downloaded' ? 'Update v' + esc(S.upd.version) + ' siap' : 'Mengunduh update v' + esc(S.upd.version)}</b><span>${S.upd.status === 'downloaded' ? 'Simpan pekerjaanmu dulu, lalu pasang.' : 'Berjalan di latar belakang.'}</span>${S.upd.status === 'downloaded' ? `<button type="button" class="btn btn--sm upd-go" data-act="instUpd">Pasang sekarang</button>` : ''}</div><button type="button" class="x" data-act="hideUpd" aria-label="Tutup">${ic('x', 'i-sm')}</button></div>` : ''}` +
      `<button type="button" class="printer" data-act="nav" data-r="print"><i class="dt ${a ? 'ok' : LQ.agent.st.checked ? 'warn' : ''}"></i><span><b>${esc(cur().name)}</b><small>${a ? 'Siap mencetak' : LQ.agent.st.checked ? 'Tidak terdeteksi' : 'Belum diperiksa'}</small></span></button>` +
      `<div class="side__ft"><span>Dibuat oleh Mixosgo</span><button type="button" class="ibtn ibtn--sm" data-act="theme" aria-label="Ganti tema">${ic(S.theme === 'dark' ? 'sun' : 'moon', 'i-sm')}</button></div></div>`;
  }
  function summaryHTML() {
    const c = calc(S.cfg, null), n = S.skus.length, iss = flags().filter(Boolean).length;
    return `<span class="pill-st"><b class="num">${n}</b> label</span><span class="pill-st"><b class="num">${Math.ceil(n / Math.round(S.cfg.c))}</b> baris</span><span class="pill-st"><b class="num">${fmt(c.pw, 1)} × ${fmt(S.cfg.h, 1)}</b> mm</span>` + (iss ? `<span class="pill-st" style="--c:var(--warn);background:var(--warn-bg)"><b class="num">${iss}</b> perlu dicek</span>` : '');
  }
  function topHTML() {
    const t = TITLES[S.route], n = S.skus.length;
    let act = '';
    if (S.route === 'sku') act = `<button type="button" class="btn" data-act="nav" data-r="print"${n ? '' : ' disabled'}>Pratinjau dan cetak${ic('arr')}</button>`;
    if (S.route === 'settings') act = `<button type="button" class="btn" data-act="nav" data-r="${S.prev === 'settings' ? 'sku' : S.prev}">${ic('ok')}Selesai</button>`;
    return `<div class="grow"><h1>${t[0]}</h1><p>${t[1]}</p></div>${S.route !== 'guide' ? `<div class="sumry" id="sumry">${summaryHTML()}</div>` : ''}${act}`;
  }
  function refreshChrome() { $('#side').innerHTML = sideHTML(); const s = $('#sumry'); if (s) s.innerHTML = summaryHTML(); }

  function go(r) { if (r !== S.route) { S.prev = S.route; } location.hash = r; if (location.hash.slice(1) === r && S.route !== r) render(); }
  function render() {
    const r = (location.hash || '#sku').slice(1); S.route = SCREENS[r] ? r : 'sku';
    $('#side').innerHTML = sideHTML(); $('#top').innerHTML = topHTML();
    const v = $('#view'); v.innerHTML = ''; $('#scroll').scrollTop = 0;
    v.className = 'view'; void v.offsetWidth; SCREENS[S.route](v);
  }
  window.addEventListener('hashchange', () => { const r = (location.hash || '#sku').slice(1); if (r !== S.route) { S.prev = S.route; render(); } });

  /* ---------- layar SKU ---------- */
  function skuScreen(el) {
    el.innerHTML = `<div class="cols cols--sku"><div class="colA"><div class="card" id="comp"><div class="cardhd"><span class="ico">${ic('plus')}</span><b>Tambah SKU</b></div>` +
      `<div class="seg" id="modeSeg" role="tablist">${MODES.map(m => `<button type="button" role="tab" data-act="mode" data-v="${m.v}">${m.l}</button>`).join('')}</div>` +
      `<p class="mode-help" id="modeHelp"></p>` +
      `<div class="qtyrow" id="qtyRow"><div class="fld"><span class="fl">Jumlah per SKU</span><div class="nin"><button type="button" data-act="qstep" data-d="-1" aria-label="Kurangi">${ic('min', 'i-sm')}</button><input id="qty" type="number" min="3" max="999" value="${S.ui.qty}" aria-label="Jumlah per SKU"><button type="button" data-act="qstep" data-d="1" aria-label="Tambah">${ic('plus', 'i-sm')}</button></div></div>` +
      `<div class="chips">${[3, 10, 25, 50].map(q => `<button type="button" class="chip" data-act="qpick" data-v="${q}">${q}×</button>`).join('')}</div></div>` +
      `<div class="ta-w"><label class="fl" for="add">SKU</label><textarea id="add" class="well-in" rows="7" spellcheck="false" autocomplete="off"></textarea></div>` +
      `<div class="parse" id="parse"></div>` +
      `<div class="row"><button type="button" class="btn grow" data-act="add">${ic('plus')}Tambah ke daftar${keys('Ctrl', 'enter')}</button><button type="button" class="btn btn--sec" data-act="paste">${ic('ps')}Tempel</button></div>` +
      `<div class="eg" id="eg"></div></div></div>` +
      `<div class="colB"><div class="card"><div class="lst-hd"><h3>Daftar label</h3><span class="mut sm num" id="lcount"></span>` +
      `<label class="inw"><svg class="i i-sm" aria-hidden="true"><use href="#search"/></svg><input id="q" type="search" placeholder="Cari SKU" value="${esc(S.ui.q)}" aria-label="Cari SKU"></label></div>` +
      `<div class="lst-tools"><div class="seg seg--sm" id="fSeg"></div><div class="seg seg--sm" id="vSeg"><button type="button" data-act="view" data-v="rows" title="Satu baris per label" aria-label="Tampilan per label">${ic('rows', 'i-sm')}</button><button type="button" data-act="view" data-v="groups" title="Kelompokkan SKU yang sama berurutan" aria-label="Tampilan kelompok">${ic('grp', 'i-sm')}</button></div>` +
      `<button type="button" class="btn btn--sec btn--sm btn--clear" data-act="clear" style="margin-inline-start:auto">${ic('trs', 'i-sm')}Kosongkan</button><div class="pop-wrap"><button type="button" class="btn btn--sec btn--sm" data-act="menu" data-m="acts" aria-label="Aksi lainnya" title="Aksi lainnya">${ic('more', 'i-sm')}</button><div class="pop" id="actsMenu" hidden>` +
      `<button type="button" data-act="sort">${ic('srt', 'i-sm')}Urutkan A–Z</button><button type="button" data-act="dedupe">${ic('cp', 'i-sm')}Hapus SKU ganda</button><button type="button" data-act="rev">${ic('ref', 'i-sm')}Balik urutan</button><button type="button" data-act="sample">${ic('plus', 'i-sm')}Muat contoh</button></div></div></div>` +
      `<div id="issues"></div><div class="tbl" id="tbl"></div></div></div></div>`;
    updateComposer(); renderList();
    $('#q').oninput = e => { S.ui.q = e.target.value; renderList(); };
    $('#add').addEventListener('input', updateParse);
    $('#qty').addEventListener('input', e => { S.ui.qty = Math.max(3, Math.min(999, parseInt(e.target.value, 10) || 3)); updateParse(); markQty(); });
    $('#add').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ACT.add(); } });
  }
  function markQty() { $$('[data-act=qpick]').forEach(b => b.classList.toggle('on', +b.dataset.v === S.ui.qty)); }
  function updateComposer() {
    const m = MODES.find(x => x.v === S.ui.mode);
    $$('#modeSeg button').forEach(b => { const on = b.dataset.v === S.ui.mode; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $('#modeHelp').textContent = m.help; $('#qtyRow').hidden = S.ui.mode !== 'repeat'; $('#qty').value = S.ui.qty; markQty();
    $('#add').placeholder = m.ph; $('#eg').innerHTML = `<small>Contoh</small>${esc(m.eg.replace('10 label', S.ui.qty + ' label'))}`; updateParse();
  }
  function updateParse() {
    const r = expand($('#add').value), el = $('#parse');
    if (!r.out.length) { el.className = 'parse'; el.innerHTML = 'Tempel atau ketik SKU. Hasilnya tampil di sini sebelum ditambahkan.'; return; }
    const bad = r.bad.length;
    el.className = 'parse ' + (bad ? 'warn' : 'ok');
    el.innerHTML = `${ic(bad ? 'wr' : 'ok', 'i-sm')}<span>Terbaca <b class="num">${r.nsku}</b> SKU → <b class="num">${r.out.length}</b> label${bad ? `. ${bad} baris tanpa jumlah valid dipakai 3` : ''}</span>`;
  }
  function visible() {
    const fl = flags(), q = S.ui.q.trim().toLowerCase();
    return S.skus.map((s, i) => ({ s, i, f: fl[i] })).filter(x => (S.ui.filter === 'all' || x.f) && (!q || x.s.toLowerCase().includes(q)));
  }
  function renderList() {
    LQ.save(); if (S.route !== 'sku') return;
    const n = S.skus.length, fl = flags(), iss = fl.filter(Boolean).length, dup = fl.filter(f => f && f.t === 'Ganda').length, badN = fl.filter(f => f && f.bad).length;
    const tbl = $('#tbl'); if (!tbl) return;
    $('#lcount').textContent = n + ' label';
    $('#fSeg').innerHTML = `<button type="button" data-act="filter" data-v="all" class="${S.ui.filter === 'all' ? 'on' : ''}">Semua</button><button type="button" data-act="filter" data-v="issues" class="${S.ui.filter === 'issues' ? 'on' : ''}">Perlu dicek${iss ? ' <span class="num">' + iss + '</span>' : ''}</button>`;
    $$('#vSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === S.ui.view));
    $('#issues').innerHTML = iss ? `<div class="note" style="--c:var(--${badN ? 'bad' : 'warn'});margin-bottom:12px">${ic('wr')}<span class="grow">${[dup ? `<b>${dup}</b> label dengan SKU ganda (muncul di lebih dari satu blok)` : '', badN ? `<b>${badN}</b> label kosong atau lebih dari ${MAXB} karakter, tidak akan dicetak` : ''].filter(Boolean).join('. ')}.</span>${dup ? `<button type="button" class="btn btn--sec btn--sm" data-act="dedupe">Hapus SKU ganda</button>` : ''}</div>` : '';
    if (!n) {
      tbl.style.boxShadow = 'none'; tbl.style.background = 'transparent';
      tbl.innerHTML = `<div class="empty-st"><svg width="96" height="72" viewBox="0 0 96 72" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="80" height="56" rx="8" stroke-dasharray="4 4"/><rect x="18" y="20" width="22" height="22" rx="3"/><path d="M24 26h4v4h-4zM30 32h4v4h-4zM24 36h4M50 24h28M50 32h20M50 40h24"/></svg><h2>Belum ada label</h2><p>Tempel SKU dari Excel di kolom kiri, atau coba dengan data contoh.</p><div class="row"><button type="button" class="btn" data-act="sample">${ic('plus')}Muat contoh</button></div></div>`;
      refreshChrome(); const go = $('#top .btn'); if (go) go.disabled = true; return;
    }
    tbl.style.boxShadow = ''; tbl.style.background = '';
    const vis = visible(), fl2 = S.ui.flash;
    let body;
    if (S.ui.view === 'rows') {
      body = `<div class="tr tr--hd"><span>No.</span><span>SKU</span><span style="text-align:end">Panjang</span><span>Status</span><span></span></div>` +
        vis.slice(0, 500).map(x => `<div class="tr${x.f && x.f.bad ? ' tr--bad' : ''}${fl2 && x.i >= fl2.from && x.i < fl2.to ? ' new' : ''}" data-i="${x.i}"><span class="seq num">${x.i + 1}</span><input class="cell" value="${esc(x.s)}" data-cell spellcheck="false" autocomplete="off" aria-label="SKU nomor ${x.i + 1}"><span class="len ${lenCls(x.s)}">${LQ.bytes(x.s)}/${MAXB}</span><span class="st">${pill(x.f)}</span><button type="button" class="xbtn" data-act="del" aria-label="Hapus SKU nomor ${x.i + 1}">${ic('x', 'i-sm')}</button></div>`).join('');
    } else {
      const rs = runs(), q = S.ui.q.trim().toLowerCase();
      body = `<div class="tr tr--hd tr--g"><span>No.</span><span>SKU</span><span style="text-align:end">Jumlah label</span><span></span></div>` +
        rs.filter(r => (S.ui.filter === 'all' || fl[r.start]) && (!q || r.sku.toLowerCase().includes(q))).map(r => { const f = fl[r.start]; return `<div class="tr tr--g${f && f.bad ? ' tr--bad' : ''}${fl2 && r.start + r.n > fl2.from && r.start < fl2.to ? ' new' : ''}" data-s="${r.start}" data-n="${r.n}"><span class="seq num">${r.start + 1}${r.n > 1 ? '–' + (r.start + r.n) : ''}</span><span class="row" style="gap:8px"><input class="cell" value="${esc(r.sku)}" data-gcell spellcheck="false" autocomplete="off" aria-label="SKU grup mulai nomor ${r.start + 1}">${pill(f)}</span><span class="qty"><button type="button" data-act="gq" data-d="-1" aria-label="Kurangi">${ic('min', 'i-sm')}</button><b class="num">${r.n}</b><button type="button" data-act="gq" data-d="1" aria-label="Tambah">${ic('plus', 'i-sm')}</button></span><button type="button" class="xbtn" data-act="gdel" aria-label="Hapus grup">${ic('x', 'i-sm')}</button></div>`; }).join('');
    }
    if (S.ui.view === 'rows' && !vis.length) body += `<div class="empty-st"><p>${S.ui.q ? 'Tidak ada SKU yang cocok dengan “' + esc(S.ui.q) + '”.' : 'Tidak ada label yang perlu dicek.'}</p></div>`;
    const scroll = tbl.scrollTop; tbl.innerHTML = body; tbl.scrollTop = scroll;
    if (fl2) { const nw = $('.tr.new', tbl); if (nw) nw.scrollIntoView({ block: 'nearest' }); S.ui.flash = null; }
    refreshChrome(); const go = $('#top .btn'); if (go) go.disabled = !n;
  }
  function refreshFlags() {
    const fl = flags(), iss = fl.filter(Boolean).length;
    $$('#tbl .tr[data-i]').forEach(r => { const i = +r.dataset.i, s = S.skus[i]; $('.st', r).innerHTML = pill(fl[i]); const l = $('.len', r); l.textContent = LQ.bytes(s) + '/' + MAXB; l.className = 'len ' + lenCls(s); r.classList.toggle('tr--bad', !!(fl[i] && fl[i].bad)); });
    LQ.save(); refreshChrome(); $('#lcount').textContent = S.skus.length + ' label'; void iss;
  }

  /* ---------- layar Cetak ---------- */
  function printScreen(el) {
    if (!S.skus.length) {
      el.innerHTML = `<div class="empty-st"><svg width="96" height="72" viewBox="0 0 96 72" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="80" height="56" rx="8" stroke-dasharray="4 4"/><path d="M30 36h36M30 28h36M30 44h24"/></svg><h2>Belum ada label untuk dicetak</h2><p>Tambahkan SKU di Daftar SKU, lalu kembali ke sini untuk pratinjau.</p><div class="row"><button type="button" class="btn" data-act="nav" data-r="sku">${ic('arl')}Ke Daftar SKU</button></div></div>`; return;
    }
    const cfg = S.cfg, { P, html } = sheetFor(S.skus, cfg, CAP), c = calc(cfg, P), w = warnings(cfg, c, P), pages = cfg.mode === 'roll' ? c.rows : Math.max(1, Math.ceil(c.rows * (cfg.h + cfg.gv) / 285));
    S.ui.print = { st: 'idle' };
    el.innerHTML = `<div class="cols cols--pv"><div class="colA"><div class="pvbar"><div class="zoom"><button type="button" class="ibtn ibtn--sm" data-act="zoom" data-d="-1" aria-label="Perkecil">${ic('min', 'i-sm')}</button><b class="num" id="zv"></b><button type="button" class="ibtn ibtn--sm" data-act="zoom" data-d="1" aria-label="Perbesar">${ic('plus', 'i-sm')}</button><button type="button" class="btn btn--sec btn--sm" data-act="zoom" data-d="0">Pas</button></div>` +
      `<span class="grow">Ukuran asli${P.items.length > CAP ? ` · ${CAP} label pertama` : ''}</span><label class="row" style="gap:8px;font-size:12px;color:var(--mut)">Garis label<span class="sw"><input type="checkbox" id="gd" ${S.ui.guides ? 'checked' : ''} aria-label="Garis label"><i class="knob"></i></span></label></div>` +
      `<div class="paper${S.ui.guides ? ' guides' : ''}" id="pap"><div id="pvz">${html}</div></div>` +
      `<p class="hint">Garis putus-putus hanya di layar, tidak tercetak.${P.items.length > CAP ? ` Cetak dan Excel memuat semua ${P.items.length} label.` : ''}</p></div>` +
      `<div class="colB sticky pcard"><div class="card" id="ppanel"></div>` +
      `<div class="card"><div class="cardhd"><span class="ico">${ic('pc')}</span><b>Printer</b></div><div class="stack" id="prl">${S.printers.map(p => { const on = p.id === cur().id, ok = agentOk(), chk = LQ.agent.st.checked; return `<label class="pr${on ? ' on' : ''}"><input type="radio" name="pr" value="${esc(p.id)}" ${on ? 'checked' : ''}><span class="grow"><b>${esc(p.name)}</b><small>${on ? (ok ? 'Siap mencetak' : chk ? 'Tidak terdeteksi' : 'Belum diperiksa') : (DESK || LQ.agent.st.printers.length ? 'Terpasang di Windows' : 'Terdaftar manual')}</small></span>${on ? `<i class="dt ${ok ? 'ok' : chk ? 'warn' : ''}"></i>` : ''}${!DESK && S.printers.length > 1 ? `<button type="button" class="xbtn" data-act="prdel" data-id="${esc(p.id)}" aria-label="Hapus ${esc(p.name)}">${ic('x', 'i-sm')}</button>` : ''}</label>`; }).join('')}</div>` +
      (DESK ? '' : `<div class="addrow"><span class="inw"><input id="prn" type="text" placeholder="Nama printer seperti di Windows" aria-label="Nama printer baru"></span><button type="button" class="btn btn--sec" data-act="pradd">Tambah</button></div>`) +
      `<p class="hint">${DESK ? 'Daftar diambil otomatis dari printer yang terpasang di Windows.' : 'Dengan agen cetak aktif, daftar diambil otomatis dari Windows. Tanpa agen, daftarkan nama persis seperti di Windows &gt; Printers &amp; scanners.'}</p></div>` +
      `<div class="card"><div class="cardhd"><span class="ico">${ic('ok')}</span><b>Cek sebelum cetak</b></div>` +
      chk(P.bad.length ? 'warn' : 'ok', P.bad.length ? `${P.bad.length} SKU dilewati` : 'Semua SKU valid', P.bad.length ? 'Kosong atau lebih dari 58 karakter: No. ' + P.bad.slice(0, 8).map(b => b.no).join(', ') : `${P.items.length} label siap`) +
      chk(c.over ? 'bad' : 'ok', c.over ? 'Lebar melewati batas' : 'Lebar muat', `${fmt(c.pw, 1)} dari ${cfg.maxw} mm (${Math.round(c.util * 100)}%)`) +
      chk(c.minMod < 3 ? 'warn' : 'ok', 'Kepadatan QR', `${c.minMod} titik/modul · ${fmt(c.modMm, 2)} mm`) +
      w.filter(x => !/QR hanya|melewati/.test(x.t)).map(x => chk(x.l, 'Perhatian', x.t)).join('') + `</div>` +
      `<details class="card acc"><summary>${ic('cp')}Perintah TSPL<span class="grow"></span>${ic('chv')}</summary><div class="body"><p class="mut">Pengaturan kertas untuk TSC Diagnostic Tool &gt; Command Tool. Bukan isi label.</p><pre class="code">${esc(tspl(cfg))}</pre><button type="button" class="btn btn--sec btn--sm" data-act="copyTspl" style="margin-top:12px">${ic('cp', 'i-sm')}Salin TSPL</button></div></details></div></div>`;
    S._pv = { c, P, pages }; renderPanel(); fitZoom();
    if (MOBILE) { const pc = $('#prl'); if (pc) pc.closest('.card').remove(); }
    if (!MOBILE && cfg.meth !== 'browser') {
      const sig = () => LQ.agent.st.ok + '|' + JSON.stringify(S.printers) + S.printer, was = sig();
      LQ.agent.check().then(() => { if (S.route !== 'print') return; if (sig() !== was && S.ui.print.st === 'idle') render(); else { renderPanel(); refreshChrome(); } });
    }
    $('#gd').onchange = e => { S.ui.guides = e.target.checked; $('#pap').classList.toggle('guides', S.ui.guides); };
  }
  const chk = (k, t, s) => `<div class="chk ${k}">${ic(k === 'ok' ? 'ok' : 'wr')}<div><b>${t}</b><small>${s}</small></div></div>`;
  function renderPanel() {
    const el = $('#ppanel'); if (!el || !S._pv) return;
    const { c, P, pages } = S._pv, p = S.ui.print, cfg = S.cfg, pr = cur(), A = LQ.agent.st, ok = A.ok, n = P.items.length, tsp = cfg.meth !== 'browser';
    const cfgline = `<div class="cfgline"><span class="num">${cfg.c} × ${fmt(cfg.w, 1)}×${fmt(cfg.h, 1)} mm</span><span>·</span><span>${cfg.dpi} dpi</span><span>·</span><span>${tsp ? 'TSPL langsung' : 'Peramban'}</span><button type="button" class="link" data-act="nav" data-r="settings" style="margin-inline-start:auto">Ubah</button></div>`;
    let h = `<div class="kv"><span class="mut">Label</span><b class="num">${n}</b></div><div class="kv"><span class="mut">${cfg.mode === 'roll' ? 'Baris (halaman)' : 'Halaman A4'}</span><b class="num">${pages}</b></div><div class="kv"><span class="mut">Kertas</span><b class="num">${fmt(c.pw, 1)} × ${fmt(cfg.h, 1)} mm</b></div><div class="kv"><span class="mut">Panjang gulungan</span><b class="num">≈ ${fmt(c.rollMm / 10, 1)} cm</b></div><div style="margin:12px 0 16px">${cfgline}</div>`;
    if (p.st === 'idle') {
      if (MOBILE) {
        h += `<div class="note" style="--c:var(--warn);margin-bottom:12px">${ic('mob')}<span><b>Kamu membuka dari ponsel.</b> TSC DA210 hanya bisa mencetak dari komputer. Kirim berkas Excel ke komputer, tempel kolom SKU di aplikasi ini di komputer, lalu cetak.</span></div><button type="button" class="btn btn--lg btn--block" data-act="xlsx" data-share="1">${ic('shr')}Kirim Excel ke komputer</button><div class="row" style="margin-top:8px"><button type="button" class="btn btn--sec grow" data-act="xlsx">${ic('dl', 'i-sm')}Unduh Excel</button></div>`;
      } else {
        let note = '';
        if (tsp) note = ok ? '' : DESK
          ? `<div class="note" style="--c:var(--warn);margin-bottom:12px">${ic('wr')}<span><b>Tidak ada printer terdeteksi.</b> Pasang driver TSC, sambungkan USB, nyalakan printer.<br><button type="button" class="link" data-act="recheck">${ic('ref', 'i-sm')}Cek lagi</button></span></div>`
          : !A.checked ? `<div class="note" style="margin-bottom:12px">${ic('pc')}<span>Mencari agen cetak di komputer ini…</span></div>`
          : `<div class="note" style="--c:var(--warn);margin-bottom:12px">${ic('wr')}<span><b>Agen cetak belum jalan.</b> Di komputer printer, klik dua kali <b>agen-cetak.bat</b> (sekali saja, biarkan jendelanya terbuka). Sementara itu Cetak mengunduh berkas .prn.<br><button type="button" class="link" data-act="recheck">${ic('ref', 'i-sm')}Cek lagi</button></span></div>`;
        else note = `<div class="note" style="margin-bottom:12px">${ic('pc')}<span>Di dialog cetak: printer <b>${esc(pr.name)}</b>, ukuran kertas <b>${fmt(c.pw, 2)} × ${fmt(cfg.h, 2)} mm</b>, Potret, Scale <b>100</b>, Margin <b>None</b>, header dan footer mati.</span></div>`;
        const lbl = tsp ? (ok || DESK ? `Cetak ${n} label` : `Cetak ${n} label (unduh .prn)`) : `Cetak ke ${esc(pr.name)}`;
        h += note + `<button type="button" class="btn btn--lg btn--block" data-act="print">${ic('prt')}${lbl}${keys('Ctrl', 'P')}</button><div class="row" style="margin-top:8px"><button type="button" class="btn btn--sec grow" data-act="test">${tsp ? 'Cetak uji 1 baris' : 'Cetak uji orientasi'}</button><button type="button" class="btn btn--sec" data-act="xlsx" title="Unduh Excel">${ic('dl', 'i-sm')}Excel</button>${tsp ? `<button type="button" class="btn btn--sec" data-act="prn" title="Unduh .prn">.prn</button>` : ''}</div>` +
          (tsp ? `<div class="item" style="margin-top:12px;padding-bottom:0;border-top:1px solid var(--ring)"><div class="grow"><div class="t">Kosongkan daftar setelah cetak</div><div class="sm mut">Daftar kosong otomatis, bisa diurungkan.</div></div><span class="sw"><input type="checkbox" id="ac" aria-label="Kosongkan daftar setelah cetak"${S.ui.autoclear ? ' checked' : ''}><i class="knob"></i></span></div>` : '');
      }
    }
    if (p.st === 'sending') h += `<div class="prog"><div class="row sp"><b>Mengirim ke ${esc(pr.name)}</b><span class="num mut">${p.total} baris</span></div><div class="bar is-busy"><i></i></div><p class="hint">Jangan matikan printer. ${p.test ? 'Cetak uji 1 baris.' : ''}</p></div>`;
    if (p.st === 'done') h += `<div class="row" style="gap:16px"><span class="done-ic">${ic('ok')}</span><div><b>${p.total} ${p.test ? 'baris uji' : 'baris'} terkirim</b><p class="mut sm">Ke ${esc(pr.name)}. Cek hasil di printer.</p></div></div>` +
      (p.test ? `<div class="row" style="margin-top:16px"><button type="button" class="btn grow" data-act="again">Kembali ke cetak</button></div>`
        : p.cleared ? `<div class="note" style="--c:var(--ok);margin-top:16px">${ic('ok')}<span>Daftar dikosongkan otomatis. Siap untuk SKU berikutnya.</span></div><div class="row" style="margin-top:12px"><button type="button" class="btn grow" data-act="newlist">${ic('plus')}Mulai daftar baru</button><button type="button" class="btn btn--sec" data-act="restore">${ic('undo', 'i-sm')}Urungkan</button></div>`
        : `<div class="row" style="margin-top:16px"><button type="button" class="btn grow" data-act="newlist">${ic('trs')}Hapus daftar &amp; mulai baru</button></div><div class="row" style="margin-top:8px"><button type="button" class="btn btn--sec grow" data-act="again">Cetak lagi</button><button type="button" class="btn btn--sec grow" data-act="nav" data-r="sku">Ubah daftar</button></div>`);
    if (p.st === 'error') h += `<div class="note" style="--c:var(--bad)">${ic('wr')}<span><b>Gagal mengirim.</b> ${esc(p.msg || 'Printer tidak terdeteksi.')} Periksa kabel dan daya, lalu coba lagi. Berkas .prn bisa diunduh sebagai cadangan.</span></div><div class="row" style="margin-top:12px"><button type="button" class="btn grow" data-act="recheck">${ic('ref')}Cek lagi</button><button type="button" class="btn btn--sec" data-act="prn">Unduh .prn</button></div>`;
    el.innerHTML = h; const pp = $('#pap'); if (pp) pp.classList.toggle('stale', !!p.cleared);
  }
  function fitZoom() {
    const pap = $('#pap'); if (!pap || !S._pv) return; const fit = Math.min(3, Math.max(0.5, (pap.clientWidth - 48) / (S._pv.c.pw * 3.7795)));
    const z = S.ui.zoom || fit; $('#pvz').style.zoom = z; $('#zv').textContent = Math.round(z * 100) + '%'; S._pv.fit = fit;
  }
  function doPrint(test) {
    if (S.ui.print.st === 'sending' || MOBILE) return;
    if (S.cfg.meth === 'browser') { if (test) setTimeout(LQ.label.test, 100); else { toast('Pilih printer: ' + cur().name); setTimeout(LQ.label.print, 300); } return; }
    const j = test ? LQ.raw.test() : LQ.raw.job(); if (!j) return;
    (LQ.agent.st.ok ? Promise.resolve(LQ.agent.st) : LQ.agent.check()).then(A => {
      if (!A.ok) {
        if (DESK) { S.ui.print = { st: 'error', msg: 'Tidak ada printer terdeteksi.' }; renderPanel(); refreshChrome(); }
        else { LQ.download(j.file); toast('Agen belum jalan, .prn diunduh: ' + j.file.name); renderPanel(); refreshChrome(); }
        return;
      }
      toast('Mengirim ' + j.rows + ' baris…'); S.ui.print = { st: 'sending', total: j.rows, test }; renderPanel();
      LQ.agent.print(j.file, cur().name).then(r => {
        if (!r.ok) { S.ui.print = { st: 'error', msg: r.msg }; renderPanel(); return; }
        const clr = S.ui.autoclear && !test;
        if (clr) { S._printed = S.skus.slice(); S.skus = []; LQ.save(); refreshChrome(); }
        S.ui.print = { st: 'done', total: j.rows, test, cleared: clr }; renderPanel();
      });
    });
  }

  /* ---------- layar Pengaturan ---------- */
  const PRESETS = [
    { n: '3 × 33×15', d: 'Referensi foto, 3 kolom', v: { w: 33, h: 15, c: 3, g: 3, gv: 3 } },
    { n: '2 × 50×25', d: 'Label sedang, 2 kolom', v: { w: 50, h: 25, c: 2, g: 3, gv: 3 } },
    { n: '1 × 40×30', d: 'Satu kolom', v: { w: 40, h: 30, c: 1, g: 0, gv: 3 } }
  ];
  const nin = (k, label, unit, min, max, step) => `<div class="fld"><span class="fl">${label}</span><div class="nin"><button type="button" data-act="nstep" data-k="${k}" data-d="-1" aria-label="Kurangi ${label}">${ic('min', 'i-sm')}</button><input type="number" inputmode="decimal" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${S.cfg[k]}" aria-label="${label}"><em>${unit}</em><button type="button" data-act="nstep" data-k="${k}" data-d="1" aria-label="Tambah ${label}">${ic('plus', 'i-sm')}</button></div></div>`;
  const sel = (k, label, opts) => `<div class="fld"><span class="fl">${label}</span><span class="inw"><select data-k="${k}">${opts.map(o => `<option value="${o[0]}"${String(S.cfg[k]) === String(o[0]) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></span></div>`;
  const sw = (k, label, desc) => `<div class="item item--top"><div class="grow"><div class="t">${label}</div><div class="sm mut">${desc}</div></div><span class="sw"><input type="checkbox" data-k="${k}" aria-label="${label}"${S.cfg[k] ? ' checked' : ''}><i class="knob"></i></span></div>`;
  const hd = (i, t, extra) => `<div class="cardhd"><span class="ico">${ic(i)}</span><b>${t}</b>${extra || ''}</div>`;
  function settingsScreen(el) {
    const c = S.cfg, br = c.meth === 'browser';
    el.innerHTML = `<div class="cols cols--pv"><div class="colA stack">` +
      `<div class="card">${hd('set', 'Preset ukuran')}<div class="presets" id="pre">${PRESETS.map((p, i) => { const on = ['w', 'h', 'c', 'g', 'gv'].every(k => S.cfg[k] === p.v[k]); return `<button type="button" class="preset${on ? ' on' : ''}" data-act="preset" data-p="${i}" aria-pressed="${on}"><span class="preset__d">${Array.from({ length: p.v.c }, () => `<i style="width:${Math.round(p.v.w / 2)}px;height:${Math.round(p.v.h / 1.2)}px"></i>`).join('')}</span><b>${p.n}</b><small>${p.d}</small></button>`; }).join('')}</div></div>` +
      `<div class="card">${hd('inp', 'Ukuran label')}<div class="fgrid fgrid--3">${nin('w', 'Lebar label', 'mm', 15, 100, 0.5)}${nin('h', 'Tinggi label', 'mm', 8, 60, 0.5)}${nin('c', 'Kolom', 'label', 1, 8, 1)}${nin('g', 'Celah samping', 'mm', 0, 10, 0.5)}${nin('gv', 'Celah antar baris', 'mm', 0, 10, 0.5)}</div></div>` +
      `<div class="card">${hd('tool', 'Koreksi posisi')}<div class="calib"><div class="dpad" id="dpad"><button type="button" class="u" data-act="nudge" data-x="0" data-y="-0.5" aria-label="Geser ke atas 0,5 mm">${ic('up', 'i-sm')}</button><button type="button" class="l" data-act="nudge" data-x="-0.5" data-y="0" aria-label="Geser ke kiri 0,5 mm">${ic('lf', 'i-sm')}</button><button type="button" class="c" data-act="nudge" data-x="0" data-y="0" data-reset="1" title="Atur ulang ke 0">0</button><button type="button" class="r" data-act="nudge" data-x="0.5" data-y="0" aria-label="Geser ke kanan 0,5 mm">${ic('rt', 'i-sm')}</button><button type="button" class="d" data-act="nudge" data-x="0" data-y="0.5" aria-label="Geser ke bawah 0,5 mm">${ic('dn', 'i-sm')}</button></div>` +
      `<div><div class="fgrid">${nin('ox', 'Geser kanan', 'mm', -10, 10, 0.5)}${nin('oy', 'Geser bawah', 'mm', -10, 10, 0.5)}</div><p class="hint">Tombol panah menggeser 0,5 mm. Hasil kalibrasi disimpan lewat “Simpan sebagai bawaan”.</p></div></div></div>` +
      `<div class="card">${hd('qr', 'QR dan teks')}<div class="fgrid"><div class="fld"><span class="fl">Teks logo di tengah QR <span class="pill-st" style="--c:var(--mut)">Wajib</span></span><span class="inw"><input type="text" data-k="logo" maxlength="5" value="${esc(c.logo)}" autocapitalize="characters" spellcheck="false" aria-label="Teks logo"></span></div>${nin('fmx', 'Huruf SKU maks.', 'pt', 5, 14, 0.5)}</div><p class="hint">Ukuran huruf SKU mengecil otomatis (sampai 5 pt) agar semua SKU muat, sama untuk semua label. Nilai di atas adalah batas atasnya.</p><div class="list" style="margin-top:8px">${sw('num', 'Nomor urut di atas QR', 'Memudahkan mengurutkan label setelah dicetak. Memakai 2,2 mm tinggi.')}${sw('dup', 'Teks SKU dua baris', 'Seperti cetakan lama: SKU tercetak dua kali di samping QR.')}</div></div>` +
      `<div class="card">${hd('prt', 'Printer dan kertas', `<span class="pill-st" style="--c:var(--ok)">${br ? 'Peramban: belum diuji ulang' : 'Teruji di DA210'}</span>`)}<div class="fgrid">${sel('meth', 'Metode cetak', [['tspl', 'TSPL langsung (disarankan)'], ['browser', 'Peramban atau driver']])}${sel('mode', 'Kertas', [['roll', 'Gulungan stiker'], ['a4', 'Lembar A4']])}${sel('dpi', 'Resolusi', [[203, '203 dpi (DA210)'], [300, '300 dpi']])}${nin('maxw', 'Lebar cetak maks.', 'mm', 20, 220, 1)}${sel('dir', 'Arah TSPL', [[1, '1 (umum)'], [0, '0 (balik)']])}${nin('speed', 'Kecepatan', 'ips', 1, 6, 1)}${nin('dens', 'Kepekatan', '0–15', 0, 15, 1)}</div>` +
      (br ? `<div class="fgrid" style="margin-top:16px">${sel('pgm', 'Kertas (peramban)', [['drv', 'Ikut driver'], ['css', 'Dari aplikasi']])}${sel('rot', 'Putar isi cetak', [[0, '0°'], [90, '90° kanan'], [180, '180°'], [270, '270° (kiri)']])}</div><p class="hint">Cetakan keluar miring atau lanskap? Biarkan Ikut driver, pilih kertas 105×15 mm di dialog cetak, lalu cetak uji. Bila masih terputar, ubah Putar isi cetak.</p>` : '') +
      `<p class="hint">Lebar cetak maks. 108 mm adalah angka DA210 yang diketahui; cocokkan dengan manual printermu.</p></div>` +
      `<div class="card"><div class="item" style="padding:0"><div class="grow"><div class="t">Mode gelap</div><div class="sm mut">Tampilan aplikasi saja. Label cetak selalu hitam di atas putih.</div></div><span class="sw"><input type="checkbox" id="dark" aria-label="Mode gelap" ${S.theme === 'dark' ? 'checked' : ''}><i class="knob"></i></span></div></div></div>` +
      `<div class="colB sticky stack"><div class="card live"><div class="cardhd" style="margin:0"><span class="ico">${ic('qr')}</span><b>Label saat ini</b><span class="saved" style="margin-inline-start:auto">${ic('ok', 'i-sm')}Tersimpan otomatis</span></div><div class="live__p" id="livep"></div><div class="live__m" id="livem"></div></div><div class="card" id="calc"></div>` +
      `<button type="button" class="btn btn--block" data-act="lock">${ic('cp')}Simpan sebagai bawaan</button><button type="button" class="btn btn--sec btn--block" data-act="reset">${ic('trs')}Kembalikan ke bawaan</button><p class="hint">Bawaan termasuk geser kanan/bawah hasil kalibrasi. Daftar SKU tidak berubah saat dikembalikan.</p></div></div>`;
    refreshSettings();
  }
  function refreshSettings() {
    const cfg = S.cfg, src = S.skus.filter(Boolean).length ? S.skus.filter(Boolean) : SAMPLE, row = Array.from({ length: Math.round(cfg.c) }, (_, i) => src[i % src.length]);
    const { P, html } = sheetFor(row, Object.assign({}, cfg, { mode: 'a4' }), 8), c = calc(cfg, { items: S.skus.filter(Boolean).length ? LQ.label.prep(S.skus, cfg).items : P.items, minMod: LQ.label.prep(S.skus.length ? S.skus : row, cfg).minMod });
    const Pall = LQ.label.prep(S.skus.length ? S.skus : row, cfg), c2 = calc(cfg, Pall), w = warnings(cfg, c2, Pall), pct = Math.min(100, Math.round(c2.util * 100));
    const lp = $('#livep'); if (!lp) return; void c;
    lp.innerHTML = `<div id="lz">${html.replace(/margin-left:[^;]+;top:[^"]+/, 'margin:0')}</div>`;
    const z = Math.min(3, Math.max(0.5, (lp.clientWidth - 32) / (c2.pw * 3.7795))); $('#lz').style.zoom = z;
    $('#livem').innerHTML = `<span><b class="num">${fmt(cfg.w, 1)} × ${fmt(cfg.h, 1)}</b> mm per label</span><span><b class="num">${c2.minMod || '—'}</b> titik/modul</span><span><b class="num">${fmt(Pall.fs, 2)}</b> pt teks SKU</span>`;
    $('#calc').innerHTML = `<div class="row sp"><b>Hasil perhitungan</b><span class="pill-st" style="--c:var(--ok)">${cfg.meth === 'browser' ? 'Peramban belum diuji' : 'Teruji di DA210'}</span></div><div style="margin-top:8px"><div class="kv"><span class="mut">Lebar kertas di driver</span><b>${fmt(c2.pw, 2)} mm · ${c2.pwDots} titik</b></div><div class="kv"><span class="mut">Tinggi label</span><b>${fmt(cfg.h, 2)} mm · ${c2.hDots} titik</b></div><div class="kv"><span class="mut">1 label / celah samping</span><b>${c2.wDots} / ${c2.gDots} titik</b></div><div class="kv"><span class="mut">QR terkecil</span><b>${c2.minMod} titik/modul · ${fmt(c2.modMm, 2)} mm</b></div></div><div class="bar${c2.over ? ' is-bad' : c2.util > .95 ? ' is-low' : ''}"><i style="width:${pct}%"></i></div><div class="sm mut" style="margin-top:8px">Terpakai ${Math.round(c2.util * 100)}% dari lebar cetak ${cfg.maxw} mm</div>` + w.map(x => `<div class="note" style="--c:var(--${x.l});margin-top:12px">${ic('wr')}<span>${esc(x.t)}</span></div>`).join('');
    const s = $('#sumry'); if (s) s.innerHTML = summaryHTML();
  }
  function setCfg(k, v) { S.cfg[k] = v; LQ.save(); refreshSettings(); }

  /* ---------- layar Panduan ---------- */
  const CAL = [
    ['Pasang gulungan', 'Pastikan stiker lurus dan menyentuh guide.'],
    ['Kalibrasi sensor gap', 'Lewat TSC Diagnostic Tool (Printer Configuration > kalibrasi sensor), atau kirim perintah <code>GAPDETECT</code> dari Command Tool (ada di bagian Perintah TSPL pada layar Cetak). Printer akan menarik beberapa label.'],
    ['Cetak uji 1 baris saja', 'Layar Cetak > Cetak uji 1 baris.'],
    ['Ukur hasil cetak', 'Jarak QR ke tepi kiri tiap kolom, jarak QR ke tepi atas, dan apakah semua kolom sama.'],
    ['Koreksi di Pengaturan', 'Terlalu kiri: naikkan Geser kanan. Terlalu ke bawah: turunkan Geser bawah (negatif). Ubah 0,5 mm per langkah.'],
    ['Ulangi sampai rapi', 'QR di tengah tiap label, lalu cetak 1 gulungan pendek.'],
    ['Scan 3 sampel', 'Pakai ponsel dan scanner yang biasa kamu pakai.'],
    ['Catat angka akhir', 'Pengaturan dan driver, simpan di tempat aman. Simpan juga lewat “Simpan sebagai bawaan”.']
  ];
  const SYM = [
    ['Cetakan terputar 90° atau lanskap, hanya mengisi 1 kolom', 'browser', 'Orientasi kertas dari driver berbeda dengan isi cetak.', 'Pengaturan > Metode peramban: pilih Ikut driver, lalu pilih ukuran kertas 105×15 di dialog cetak. Jalankan cetak uji orientasi: tulisan ▲ ATAS harus tegak di bagian atas semua kolom. Bila masih terputar, ubah Putar isi cetak (90° atau 270°).'],
    ['Header atau footer (judul, tanggal, alamat berkas) ikut tercetak', 'browser', 'Dialog cetak peramban menambahkan header dan footer.', 'Matikan Header dan footer di Setelan lainnya dan set Margin: Tidak ada (None). Aplikasi sudah memakai margin 0 dan mengosongkan judul halaman saat cetak.'],
    ['Cetakan makin bergeser tiap baris', 'all', 'Tinggi kertas di driver tidak sama dengan tinggi label, atau sensor belum dikalibrasi.', 'Samakan tinggi kertas dengan tinggi label, lalu kalibrasi ulang sensor gap.'],
    ['Satu label kosong keluar tiap halaman', 'all', 'Tinggi kertas driver lebih besar dari label, atau celah antar baris salah.', 'Samakan tinggi kertas dan periksa Celah antar baris di Pengaturan.'],
    ['Sisi kanan terpotong', 'all', 'Lebar kertas driver kurang dari lebar total, margin bukan None, atau total melewati batas kepala cetak.', 'Cek Lebar kertas di kartu perhitungan, set margin None, dan pastikan total tidak melewati lebar cetak maksimum.'],
    ['Cetakan buram atau ukuran meleset', 'browser', 'Skala peramban bukan 100% atau Muat ke halaman aktif.', 'Set Skala 100% di dialog cetak.'],
    ['QR sulit dipindai', 'all', 'Kepekatan kurang, titik per modul terlalu kecil, atau kepala cetak dan pita kotor.', 'Naikkan kepekatan, pastikan minimal 3 titik/modul, kecilkan jumlah karakter SKU, periksa pita tinta dan bersihkan kepala cetak.'],
    ['Teks SKU terpotong', 'all', 'Teks terlalu panjang untuk lebar label.', 'Kecilkan Huruf SKU maks. atau lebarkan label.'],
    ['Printer tidak muncul di daftar', 'all', 'Kabel, driver, atau printer belum siap.', 'Cek kabel USB, daya printer, dan nama di Windows > Printers & scanners. Di aplikasi desktop, daftar dibaca otomatis dari Windows; tekan Cek lagi.'],
    ['Tombol Cetak tidak ada di ponsel', 'phone', 'Disengaja: TSC DA210 hanya terhubung ke komputer.', 'Pakai Kirim Excel ke komputer, lalu cetak dari komputer.']
  ];
  const GS = [['mulai', 'Mulai cepat'], ['tspl', 'Cetak langsung'], ['driver', 'Pasang driver'], ['kalib', 'Kalibrasi'], ['angka', 'Arti angka'], ['masalah', 'Masalah'], ['cadangan', 'Lewat peramban'], ['batas', 'Data dan batas']];
  const copyTile = (l, v) => `<button type="button" class="cp" data-act="copy" data-v="${esc(v)}"><span>${l}${ic('cp', 'i-sm')}</span><b class="num">${esc(v)}</b></button>`;
  function guideScreen(el) {
    const cfg = S.cfg, c = calc(cfg, null), done = CAL.filter((_, i) => S.check[i]).length;
    const sh = (id, eb, t, sub) => `<header><div class="eyebrow">${eb}</div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</header>`;
    const flow = S.ui.gflow === 'pc'
      ? `<ol class="steps"><li><div><b>Masukkan SKU.</b> Tempel atau ketik di Daftar SKU.</div></li><li><div><b>Pilih printer.</b> Di layar Cetak, cek pratinjau ukuran asli.</div></li><li><div><b>Tekan Cetak.</b> Data TSPL langsung terkirim ke printer.</div></li></ol>`
      : `<p class="mut" style="margin-bottom:12px">TSC DA210 tidak terhubung ke ponsel, jadi ponsel hanya menyiapkan data.</p><ol class="steps"><li><div><b>Masukkan SKU di ponsel.</b></div></li><li><div><b>Kirim Excel ke komputer.</b> Lewat menu bagikan ponsel, atau unduh lalu kirim via WhatsApp, email, kabel.</div></li><li><div><b>Di komputer:</b> buka Excel, salin kolom SKU, tempel di aplikasi ini, lalu cetak.</div></li></ol>`;
    el.innerHTML = `<div class="gl"><nav class="toc" aria-label="Isi panduan">${GS.map(g => `<a href="#" data-act="gto" data-id="${g[0]}" class="${S.ui.gsec === g[0] ? 'on' : ''}">${g[1]}${g[0] === 'kalib' ? `<span class="cnt num" id="calcnt">${done}/${CAL.length}</span>` : ''}</a>`).join('')}</nav><div class="gbody">` +
      `<section class="gsec hero" id="g-mulai">${sh('', '', 'Mulai cepat', 'Tiga langkah dari SKU sampai label tercetak.')}` +
      `<div class="hero__st"><button type="button" class="qs" data-act="nav" data-r="sku"><span class="step">1</span><b>Masukkan SKU</b><span>Tempel dari Excel atau ketik satu per baris.</span></button><button type="button" class="qs" data-act="nav" data-r="print"><span class="step">2</span><b>Pilih printer</b><span>Dibaca otomatis dari Windows.</span></button><button type="button" class="qs" data-act="nav" data-r="print"><span class="step">3</span><b>Cetak</b><span>Langsung ke printer, tanpa dialog.</span></button></div>` +
      `<div class="card"><div class="row sp" style="margin-bottom:16px"><b>Alur kerja</b><div class="seg seg--sm"><button type="button" data-act="gflow" data-v="pc" class="${S.ui.gflow === 'pc' ? 'on' : ''}">${ic('pc', 'i-sm')}Komputer</button><button type="button" data-act="gflow" data-v="phone" class="${S.ui.gflow === 'phone' ? 'on' : ''}">${ic('mob', 'i-sm')}Ponsel</button></div></div>${flow}</div></section>` +
      `<section class="gsec" id="g-tspl">${sh('', `<span class="pill-tag">Disarankan</span>`, 'Cetak langsung TSPL', 'Ukuran, celah, dan arah sudah ada di dalam data. Tanpa dialog cetak dan tanpa TSC Diagnostic Tool.')}` +
      `<div class="callout" style="--c:var(--ok)">${ic('ok')}<div><b>Teruji di TSC DA210</b><p>Cetak langsung TSPL sudah diuji di printer dan konfigurasinya dipatenkan. Hasil cetak rapi.</p></div></div><div class="stack" style="margin-top:12px"><div class="card"><b>Aplikasi desktop</b><p class="mut" style="margin-top:4px">Tidak perlu apa-apa lagi. Printer dibaca otomatis dari Windows dan tampil di kiri bawah. Pilih printer di layar Cetak, lalu tekan Cetak.</p></div><div class="card"><b>Versi peramban</b><p class="mut" style="margin-top:4px">Peramban tidak boleh menulis langsung ke printer. Jalankan <code>extras/agen-cetak.bat</code> (klik dua kali, biarkan jendelanya terbuka). Bila agen belum jalan, tombol Cetak mengunduh berkas .prn yang bisa dikirim manual lewat Diagnostic Tool &gt; Command Tool.</p></div></div></section>` +
      `<section class="gsec" id="g-driver">${sh('', '', 'Pasang driver TSC DA210', 'Windows. Hanya sekali per komputer.')}<div class="card"><ol class="steps"><li><div>Unduh driver DA210 dari situs resmi TSC (<b>tscprinters.com</b>, bagian Support/Download). Hindari situs pihak ketiga.</div></li><li><div>Jalankan installer, pilih sambungan USB, ikuti petunjuk, nyalakan printer saat diminta.</div></li><li><div>Buka Windows &gt; Printers &amp; scanners. Pastikan nama printer muncul, misalnya <b>TSC DA210</b>.</div></li><li><div>Samakan nama itu di layar Cetak &gt; Printer.</div></li><li><div>Cetak halaman uji dari Windows (Printer properties &gt; Print Test Page) untuk memastikan koneksi.</div></li></ol></div></section>` +
      `<section class="gsec" id="g-kalib">${sh('', '', 'Kalibrasi langkah demi langkah', 'Centang tiap langkah. Kemajuan tersimpan di komputer ini.')}<div class="row sp" style="margin-bottom:12px"><span class="sm mut num" id="calprog">${done} dari ${CAL.length} selesai</span><button type="button" class="link" data-act="calreset">Atur ulang</button></div><div class="bar${done === CAL.length ? ' is-ok' : ''}" id="calbar" style="margin:0 0 16px"><i style="width:${Math.round(done / CAL.length * 100)}%"></i></div>` +
      CAL.map((s, i) => `<label class="cb"><input type="checkbox" data-cal="${i}"${S.check[i] ? ' checked' : ''}><span class="cb__b">${ic('ok')}</span><span><b>${i + 1}. ${s[0]}</b><small>${s[1]}</small></span></label>`).join('') + `</section>` +
      `<section class="gsec" id="g-angka">${sh('', '', 'Arti tiap angka', 'Angka di halaman Pengaturan.')}<div class="card"><dl class="defs"><div><dt>Lebar / Tinggi label</dt><dd>Ukur stiker tanpa pelapis dengan penggaris.</dd></div><div><dt>Label ke samping</dt><dd>Jumlah kolom pada gulungan.</dd></div><div><dt>Celah samping</dt><dd>Jarak antar kolom.</dd></div><div><dt>Celah antar baris</dt><dd>Jarak antar baris (celah tempat sensor membaca).</dd></div><div><dt>Lebar kertas driver</dt><dd><code>kolom × lebar + (kolom − 1) × celah samping</code>Harus ≤ lebar cetak maksimum printer.</dd></div><div><dt>Dot</dt><dd><code>mm × dpi ÷ 25,4</code>Di 203 dpi, 1 mm ≈ 8 titik.</dd></div><div><dt>Dot/modul QR</dt><dd>Makin besar makin mudah dipindai. Usahakan minimal 3.</dd></div><div><dt>Logo ATK</dt><dd>Kotak putih di tengah QR. Ukurannya dipilih otomatis agar kerusakan data tetap jauh di bawah batas koreksi level H.</dd></div></dl></div></section>` +
      `<section class="gsec" id="g-masalah">${sh('', '', 'Mengatasi masalah', 'Cari gejalanya, lihat penyebab dan cara memperbaiki.')}<div class="row" style="margin-bottom:12px;flex-wrap:wrap"><label class="inw grow" style="min-width:200px">${ic('search', 'i-sm')}<input id="gq" type="search" placeholder="Cari gejala, mis. buram, terpotong" value="${esc(S.ui.gq)}" aria-label="Cari masalah"></label><div class="seg seg--sm" id="gfSeg"></div></div><div id="symlist"></div></section>` +
      `<section class="gsec" id="g-cadangan">${sh('', '', 'Cetak lewat peramban atau driver', 'Cadangan bila cetak langsung tidak dipakai. Belum diuji ulang.')}` +
      `<div class="card"><div class="cardhd"><span class="ico">${ic('prt')}</span><b>Angka untuk driver</b><span class="pill-st" style="--c:var(--mut)">Dari Pengaturan</span></div><div class="tiles">${copyTile('Printer', cur().name)}${copyTile('Ukuran kertas (User Defined)', fmt(c.pw, 2) + ' × ' + fmt(cfg.h, 2) + ' mm')}${copyTile('Jenis media', 'Label with gaps')}${copyTile('Celah antar baris', fmt(cfg.gv, 2) + ' mm')}${copyTile('Resolusi', cfg.dpi + ' dpi (' + fmt(c.dpmm, 2) + ' titik/mm)')}${copyTile('Geser kanan / bawah', cfg.ox + ' / ' + cfg.oy + ' mm')}</div></div>` +
      `<div class="card" style="margin-top:12px"><b>Printing Preferences</b><p class="mut" style="margin:4px 0 12px">Windows &gt; Printers &amp; scanners &gt; TSC DA210 &gt; Printing preferences. Nama tab dan menu berbeda antar versi driver.</p><div class="list"><div class="kv"><span class="mut">Ukuran kertas</span><b>User Defined, sesuai angka di atas</b></div><div class="kv"><span class="mut">Media</span><b>Label with gaps (gap sensor)</b></div><div class="kv"><span class="mut">Metode cetak</span><b>Thermal Transfer (pita) atau Direct Thermal</b></div><div class="kv"><span class="mut">Kecepatan, kepekatan</span><b>Sedang, menengah. Naikkan bila QR pucat</b></div><div class="kv"><span class="mut">Resolusi</span><b>203 dpi</b></div></div></div>` +
      `<div class="callout" style="--c:var(--warn);margin-top:12px">${ic('wr')}<div><b>Di dialog cetak peramban</b><p>Skala 100% (bukan Muat ke halaman). Margin Tidak ada (None). Header dan footer mati (Setelan lainnya). Ukuran kertas = ukuran yang baru dibuat, orientasi Potret.</p><p>Situs web tidak bisa mengubah pilihan ini. Chrome mengingatnya, jadi cukup sekali.</p></div></div></section>` +
      `<section class="gsec" id="g-batas">${sh('', '', 'Data, Excel, dan batas', '')}<div class="card"><ul class="steps" style="list-style:none"></ul><div class="list"><div class="kv"><span class="mut">Penyimpanan</span><b>Daftar SKU dan pengaturan tersimpan di perangkat ini. Ekspor Excel sebagai cadangan.</b></div><div class="kv"><span class="mut">Excel</span><b>Lembar Label (No, SKU, Baris, Kolom) dan lembar Pengaturan</b></div><div class="kv"><span class="mut">Koneksi</span><b>Bekerja tanpa internet; QR dibuat di perangkat</b></div><div class="kv"><span class="mut">Diuji</span><b>Cetak langsung TSPL di TSC DA210</b></div><div class="kv"><span class="mut">Belum diuji ulang</span><b>Cetak lewat peramban atau driver</b></div></div></div></section></div></div>`;
    renderSym(); $$('#gfSeg').forEach(() => 0); gfSeg();
    $('#gq').oninput = e => { S.ui.gq = e.target.value; renderSym(); };
    const sc = $('#scroll'), obs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { S.ui.gsec = e.target.id.slice(2); $$('.toc a').forEach(a => a.classList.toggle('on', a.dataset.id === S.ui.gsec)); } }); }, { root: sc, rootMargin: '0px 0px -75% 0px' });
    $$('.gsec').forEach(s => obs.observe(s)); S._obs = obs;
  }
  function gfSeg() { const e = $('#gfSeg'); if (e) e.innerHTML = [['all', 'Semua'], ['tspl', 'TSPL langsung'], ['browser', 'Peramban']].map(f => `<button type="button" data-act="gfilter" data-v="${f[0]}" class="${S.ui.gfilter === f[0] ? 'on' : ''}">${f[1]}</button>`).join(''); }
  function renderSym() {
    const q = S.ui.gq.trim().toLowerCase(), f = S.ui.gfilter;
    const items = SYM.filter(s => (f === 'all' || s[1] === 'all' || s[1] === f) && (!q || (s[0] + s[2] + s[3]).toLowerCase().includes(q)));
    const tag = { all: '', browser: '<span class="pill-st" style="--c:var(--mut)">Peramban</span>', phone: '<span class="pill-st" style="--c:var(--mut)">Ponsel</span>' };
    $('#symlist').innerHTML = items.length ? items.map((s, i) => `<details class="card sym"${q && items.length < 4 ? ' open' : ''}><summary>${tag[s[1]] || ''}<span class="grow">${esc(s[0])}</span>${ic('chv')}</summary><div class="sym__b"><div><small>Sebab</small><span>${esc(s[2])}</span></div><div class="fix"><small>Solusi</small><span>${esc(s[3])}</span></div></div></details>`).join('') : `<div class="empty-st" style="padding:24px"><p>Tidak ada gejala yang cocok. Coba kata lain atau pilih Semua.</p></div>`;
  }

  /* ---------- aksi ---------- */
  const ACT = {
    nav(el) { go(el.dataset.r); },
    theme() { setTheme(S.theme === 'dark' ? 'light' : 'dark'); refreshChrome(); const d = $('#dark'); if (d) d.checked = S.theme === 'dark'; },
    hideUpd() { S.upd = null; refreshChrome(); },
    instUpd() { if (DESK && window.lqDesktop.installUpdate) { toast('Menutup untuk memasang update…'); window.lqDesktop.installUpdate(); } },
    mode(el) { S.ui.mode = el.dataset.v; updateComposer(); },
    qpick(el) { S.ui.qty = +el.dataset.v; $('#qty').value = S.ui.qty; markQty(); updateParse(); $('#eg').innerHTML = `<small>Contoh</small>${esc(MODES[1].eg.replace('10 label', S.ui.qty + ' label'))}`; },
    qstep(el) { S.ui.qty = Math.max(3, Math.min(999, S.ui.qty + +el.dataset.d)); $('#qty').value = S.ui.qty; markQty(); updateParse(); },
    add() {
      const ta = $('#add'), r = expand(ta.value); if (!r.out.length) { toast('Tidak ada SKU terbaca'); ta.focus(); return; }
      const prev = S.skus.slice(), from = S.skus.length; S.skus = S.skus.concat(r.out); S.ui.flash = { from, to: S.skus.length }; ta.value = ''; updateParse(); S.ui.filter = 'all'; S.ui.q = ''; $('#q').value = '';
      renderList(); toast(`${r.out.length} label ditambahkan (No. ${from + 1}–${S.skus.length})`, { label: 'Urungkan', fn: () => { S.skus = prev; renderList(); } }); ta.focus();
    },
    paste() { const ta = $('#add'); if (!navigator.clipboard || !navigator.clipboard.readText) { toast('Tempel manual di kotak (Ctrl V)'); ta.focus(); return; } navigator.clipboard.readText().then(t => { ta.value = (ta.value ? ta.value + '\n' : '') + t; updateParse(); }, () => { toast('Izin papan klip ditolak. Tempel manual di kotak.'); ta.focus(); }); },
    del(el) { const i = +el.closest('.tr').dataset.i; snap(`SKU No. ${i + 1} dihapus`, () => S.skus.splice(i, 1)); },
    gdel(el) { const r = el.closest('.tr'), s = +r.dataset.s, n = +r.dataset.n; snap(`${n} label dihapus`, () => S.skus.splice(s, n)); },
    gq(el) { const r = el.closest('.tr'), s = +r.dataset.s, n = +r.dataset.n, d = +el.dataset.d, sku = S.skus[s]; if (d > 0) { S.skus.splice(s + n, 0, sku); renderList(); } else if (n > 1) { S.skus.splice(s + n - 1, 1); renderList(); } else toast('Minimal 1 label. Pakai ✕ untuk menghapus grup.'); },
    filter(el) { S.ui.filter = el.dataset.v; renderList(); },
    view(el) { S.ui.view = el.dataset.v; try { localStorage.setItem('lq.view', S.ui.view); } catch (e) { /* abaikan */ } renderList(); },
    menu(el) { const m = $('#' + el.dataset.m + 'Menu'); const open = m.hidden; closePops(); m.hidden = !open; },
    sort() { closePops(); snap('Diurutkan A–Z', () => { const rs = runs().sort((a, b) => a.sku.localeCompare(b.sku, undefined, { numeric: true })); S.skus = [].concat(...rs.map(r => Array(r.n).fill(r.sku))); }); },
    rev() { closePops(); snap('Urutan dibalik', () => S.skus.reverse()); },
    dedupe() { closePops(); snap('SKU ganda dihapus (blok pertama dipertahankan)', () => { const seen = {}; S.skus = [].concat(...runs().filter(r => { if (seen[r.sku]) return false; seen[r.sku] = 1; return true; }).map(r => Array(r.n).fill(r.sku))); }); },
    sample() { closePops(); const from = S.skus.length; S.skus = S.skus.concat(SAMPLE); S.ui.flash = { from, to: S.skus.length }; renderList(); toast(`${SAMPLE.length} label contoh ditambahkan`); },
    clear() { closePops(); if (S.skus.length) snap(`${S.skus.length} label dikosongkan`, () => { S.skus = []; }); },
    zoom(el) { const d = +el.dataset.d, z = S.ui.zoom || S._pv.fit; S.ui.zoom = d === 0 ? 0 : Math.max(0.5, Math.min(4, Math.round((z + d * 0.25) * 100) / 100)); fitZoom(); },
    print() { doPrint(false); }, test() { doPrint(true); },
    again() { S.ui.print = { st: 'idle' }; renderPanel(); },
    newlist() { const prev = S._printed || S.skus.slice(); S._printed = null; S.skus = []; S.ui.filter = 'all'; S.ui.q = ''; S.ui.print = { st: 'idle' }; if (location.hash !== '#sku') location.hash = 'sku'; else render(); setTimeout(() => { const t = $('#add'); if (t) t.focus(); }, 50); toast('Daftar kosong. Tempel atau ketik SKU baru.', prev.length ? { label: 'Urungkan', fn: () => { S.skus = prev; go('print'); } } : null); },
    restore() { if (S._printed) { S.skus = S._printed; S._printed = null; } S.ui.print = { st: 'idle' }; render(); toast('Daftar dikembalikan'); },
    recheck() { toast('Memeriksa printer…'); LQ.agent.check().then(() => { toast(agentOk() ? 'Printer terdeteksi' : 'Belum ada printer terdeteksi'); S.ui.print = { st: 'idle' }; refreshChrome(); if (S.route === 'print') render(); }); },
    xlsx(el) { const f = LQ.xlsxFile(); if (el && el.dataset.share) { if (!LQ.share(f)) toast('Berkas diunduh: ' + f.name); } else { LQ.download(f); toast('Berkas diunduh: ' + f.name); } },
    prn() { const j = LQ.raw.job(); if (j) { LQ.download(j.file); toast(j.rows + ' baris TSPL diunduh: ' + j.file.name); } },
    pradd() { const i = $('#prn'); if (LQ.printers.add(i.value)) { render(); refreshChrome(); } else i.focus(); },
    prdel(el, e) { e.preventDefault(); LQ.printers.remove(el.dataset.id); render(); refreshChrome(); },
    copyTspl() { navigator.clipboard ? navigator.clipboard.writeText(tspl(S.cfg)).then(() => toast('TSPL disalin'), () => toast('Salin manual dari kotak')) : toast('Salin manual dari kotak'); },
    copy(el) { const v = el.dataset.v; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast('Disalin: ' + v), () => toast('Salin manual: ' + v)); },
    preset(el) { Object.assign(S.cfg, PRESETS[+el.dataset.p].v); LQ.save(); settingsScreen($('#view')); toast('Preset diterapkan'); },
    nstep(el) { const k = el.dataset.k, i = $(`input[data-k=${k}]`), st = +i.step || 1, v = Math.min(+i.max, Math.max(+i.min, Math.round((+i.value + st * +el.dataset.d) * 100) / 100)); i.value = v; setCfg(k, v); },
    nudge(el) { const rs = el.dataset.reset; S.cfg.ox = rs ? 0 : Math.max(-10, Math.min(10, S.cfg.ox + +el.dataset.x)); S.cfg.oy = rs ? 0 : Math.max(-10, Math.min(10, S.cfg.oy + +el.dataset.y)); $('input[data-k=ox]').value = S.cfg.ox; $('input[data-k=oy]').value = S.cfg.oy; LQ.save(); refreshSettings(); },
    lock() { toast(LQ.lock() ? 'Disimpan sebagai bawaan' : 'Gagal menyimpan bawaan'); },
    reset() { const prev = Object.assign({}, S.cfg); let d = null; try { d = JSON.parse(localStorage.getItem('lq.def') || 'null'); } catch (e) { /* abaikan */ } S.cfg = Object.assign({}, LQ.DEF.cfg, d || {}); LQ.save(); settingsScreen($('#view')); toast('Pengaturan dikembalikan (daftar SKU tetap)', { label: 'Urungkan', fn: () => { S.cfg = prev; LQ.save(); settingsScreen($('#view')); } }); },
    gto(el, e) { e.preventDefault(); const t = $('#g-' + el.dataset.id); if (t) $('#scroll').scrollTo({ top: t.offsetTop - 28, behavior: 'smooth' }); },
    gflow(el) { S.ui.gflow = el.dataset.v; guideScreen($('#view')); },
    gfilter(el) { S.ui.gfilter = el.dataset.v; gfSeg(); renderSym(); },
    calreset() { S.check = {}; persist(); guideScreen($('#view')); }
  };
  function closePops() { $$('.pop').forEach(p => { p.hidden = true; }); }
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!e.target.closest('.pop-wrap')) closePops(); if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el, e); });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('[data-cell]')) { const i = +t.closest('.tr').dataset.i; S.skus[i] = t.value.trim(); refreshFlags(); }
    else if (t.matches('[data-gcell]')) { const r = t.closest('.tr'), s = +r.dataset.s, n = +r.dataset.n; for (let k = 0; k < n; k++) S.skus[s + k] = t.value.trim(); refreshFlags(); }
    else if (t.matches('[data-k]')) {
      const k = t.dataset.k; let v;
      if (t.type === 'checkbox') v = t.checked; else if (t.type === 'number') { v = parseFloat(t.value); if (isNaN(v)) return; v = Math.min(Math.max(v, +t.min), +t.max); } else if (t.tagName === 'SELECT') v = isNaN(+t.value) ? t.value : +t.value; else v = t.value.trim().toUpperCase() || 'ATK';
      setCfg(k, v); if (k === 'meth') settingsScreen($('#view'));
    } else if (t.id === 'dark') setTheme(t.checked ? 'dark' : 'light');
    else if (t.id === 'ac') { S.ui.autoclear = t.checked; try { localStorage.setItem('lq.ac', t.checked ? '1' : '0'); } catch (e) { /* abaikan */ } }
    else if (t.dataset.cal !== undefined) { S.check[t.dataset.cal] = t.checked; persist(); const d = CAL.filter((_, i) => S.check[i]).length; $('#calcnt').textContent = d + '/' + CAL.length; $('#calprog').textContent = d + ' dari ' + CAL.length + ' selesai'; $('#calbar i').style.width = Math.round(d / CAL.length * 100) + '%'; $('#calbar').classList.toggle('is-ok', d === CAL.length); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-cell]') && !t.value.trim()) { const i = +t.closest('.tr').dataset.i; snap('Baris kosong dihapus', () => S.skus.splice(i, 1)); }
    if (t.name === 'pr') { LQ.printers.select(t.value); refreshChrome(); render(); }
  });
  document.addEventListener('keydown', e => {
    if (e.altKey && /^[1-4]$/.test(e.key)) { e.preventDefault(); go(['sku', 'print', 'settings', 'guide'][+e.key - 1]); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p' && S.route === 'print') { e.preventDefault(); if (S.ui.print.st === 'idle' && !MOBILE) doPrint(false); return; }
    if (e.target.matches && e.target.matches('.cell') && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
      e.preventDefault(); const cells = $$('.cell'), i = cells.indexOf(e.target), n = cells[i + (e.key === 'ArrowUp' ? -1 : 1)]; if (n) { n.focus(); n.select(); }
    }
    if (e.key === 'Escape') closePops();
  });
  window.addEventListener('resize', () => { if (S.route === 'print') fitZoom(); if (S.route === 'settings') refreshSettings(); });

  const SCREENS = { sku: skuScreen, print: printScreen, settings: settingsScreen, guide: guideScreen };
  $('#app').innerHTML = `<aside class="side" id="side" aria-label="Navigasi utama"></aside><div class="main"><header class="top" id="top"></header><main class="scroll" id="scroll"><div class="wrap"><div id="view" class="view"></div></div></main></div>`;
  if (!location.hash) location.hash = 'sku';
  render();
  if (DESK && window.lqDesktop.onUpdate) window.lqDesktop.onUpdate(u => {
    if (u.status === 'available' || u.status === 'downloaded') { S.upd = { status: u.status, version: u.version }; refreshChrome(); }
    if (u.status === 'available') toast('Update v' + u.version + ' ditemukan, mengunduh…');
    if (u.status === 'downloaded') toast('Update v' + u.version + ' siap dipasang', { label: 'Pasang', fn: () => ACT.instUpd() });
  });
  LQ.agent.check().then(() => { refreshChrome(); if (S.route === 'print' && S.ui.print.st === 'idle') render(); });
})();
