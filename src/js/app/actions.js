/* Aksi (delegasi klik), input, keyboard. Logika dari 1.2.0, dipindah dari app.js tanpa mengubah perilaku. */
(function () {
  'use strict';
  var LQ = window.LQ, A = LQ.app, S = A.S, $ = LQ.$, $$ = LQ.$$, esc = LQ.esc;
  var MOBILE = A.MOBILE;
  var ACT = A.ACT = {
    nav(el) { A.go(el.dataset.r); },
    theme() { A.setTheme(S.theme === 'dark' ? 'light' : 'dark'); A.refreshChrome(); $$('.btn--ghost-theme').forEach(function (b) { b.innerHTML = A.ic(S.theme === 'dark' ? 'sun' : 'moon'); }); const d = $('#dark'); if (d) d.checked = S.theme === 'dark'; },
    hideUpd() { S.upd = null; A.refreshChrome(); },
    instUpd() { if (A.DESK && window.lqDesktop.installUpdate) { A.toast('Menutup untuk memasang update…'); window.lqDesktop.installUpdate(); } },
    mode(el) { S.ui.mode = el.dataset.v; A.updateComposer(); },
    qpick(el) { S.ui.qty = +el.dataset.v; $('#qty').value = S.ui.qty; A.markQty(); A.updateParse(); $('#eg').innerHTML = `<small>Contoh</small>${esc(A.MODES[1].eg.replace('10 label', S.ui.qty + ' label'))}`; },
    qstep(el) { S.ui.qty = Math.max(3, Math.min(999, S.ui.qty + +el.dataset.d)); $('#qty').value = S.ui.qty; A.markQty(); A.updateParse(); },
    add() {
      const ta = $('#add'), r = A.expand(ta.value); if (!r.out.length) { A.toast('Tidak ada SKU terbaca'); ta.focus(); return; }
      const prev = S.skus.slice(), from = S.skus.length; if (S.ui.addKind === 'bar') { S.bar = S.bar || {}; r.out.forEach(s => { S.bar[s] = true; }); if (S.cfg.code === 'qr') S.cfg.code = 'mix'; } S.skus = S.skus.concat(r.out); S.ui.flash = { from, to: S.skus.length }; ta.value = ''; A.updateParse(); S.ui.filter = 'all'; S.ui.q = ''; $('#q').value = '';
      A.renderList(); A.toast(`${r.out.length} label ditambahkan (No. ${from + 1}–${S.skus.length})`, { label: 'Urungkan', fn: () => { S.skus = prev; A.renderList(); } }); ta.focus();
    },
    paste() { const ta = $('#add'); if (!navigator.clipboard || !navigator.clipboard.readText) { A.toast('Tempel manual di kotak (Ctrl V)'); ta.focus(); return; } navigator.clipboard.readText().then(t => { ta.value = (ta.value ? ta.value + '\n' : '') + t; A.updateParse(); }, () => { A.toast('Izin papan klip ditolak. Tempel manual di kotak.'); ta.focus(); }); },
    addkind(el) { S.ui.addKind = el.dataset.v; A.setSeg(el.closest('.seg'), S.ui.addKind); },
    kind(el) {
      const r = el.closest('.tr'), sku = r.dataset.s !== undefined ? S.skus[+r.dataset.s] : S.skus[+r.dataset.i]; S.bar = S.bar || {};
      const cur = LQ.label.wantKind(sku, S.cfg) === 'bar';
      if (S.cfg.code !== 'mix') { const all = LQ.label.wantKind(sku, S.cfg) === 'bar'; S.skus.forEach(s => { if (all) delete S.bar[s]; else S.bar[s] = true; }); S.cfg.code = 'mix'; A.toast('Mode kode: Per SKU'); }
      if (cur) delete S.bar[sku]; else S.bar[sku] = true;
      LQ.save(); A.renderList();
    },
    codemode(el) { S.cfg.code = el.dataset.v; LQ.save(); A.render(); },
    del(el) { const i = +el.closest('.tr').dataset.i; A.snap(`SKU No. ${i + 1} dihapus`, () => S.skus.splice(i, 1)); },
    gdel(el) { const r = el.closest('.tr'), s = +r.dataset.s, n = +r.dataset.n; A.snap(`${n} label dihapus`, () => S.skus.splice(s, n)); },
    gq(el) { const r = el.closest('.tr'), s = +r.dataset.s, n = +r.dataset.n, d = +el.dataset.d, sku = S.skus[s]; if (d > 0) { S.skus.splice(s + n, 0, sku); A.renderList(); } else if (n > 1) { S.skus.splice(s + n - 1, 1); A.renderList(); } else A.toast('Minimal 1 label. Pakai ✕ untuk menghapus grup.'); },
    filter(el) { S.ui.filter = el.dataset.v; A.renderList(); },
    view(el) { S.ui.view = el.dataset.v; try { localStorage.setItem('lq.view', S.ui.view); } catch (e) { /* abaikan */ } A.renderList(); },
    menu(el) { const m = $('#' + el.dataset.m + 'Menu'); const open = m.hidden; A.closePops(); m.hidden = !open; },
    sort() { A.closePops(); A.snap('Diurutkan A–Z', () => { const rs = A.runs().sort((a, b) => a.sku.localeCompare(b.sku, undefined, { numeric: true })); S.skus = [].concat(...rs.map(r => Array(r.n).fill(r.sku))); }); },
    rev() { A.closePops(); A.snap('Urutan dibalik', () => S.skus.reverse()); },
    dedupe() { A.closePops(); A.snap('SKU ganda dihapus (blok pertama dipertahankan)', () => { const seen = {}; S.skus = [].concat(...A.runs().filter(r => { if (seen[r.sku]) return false; seen[r.sku] = 1; return true; }).map(r => Array(r.n).fill(r.sku))); }); },
    sample() { A.closePops(); const from = S.skus.length; S.skus = S.skus.concat(A.SAMPLE); S.ui.flash = { from, to: S.skus.length }; A.renderList(); A.toast(`${A.SAMPLE.length} label contoh ditambahkan`); },
    clear() { A.closePops(); if (S.skus.length) A.snap(`${S.skus.length} label dikosongkan`, () => { S.skus = []; }); },
    zoom(el) { const d = +el.dataset.d, z = S.ui.zoom || S._pv.fit; S.ui.zoom = d === 0 ? 0 : Math.max(0.5, Math.min(4, Math.round((z + d * 0.25) * 100) / 100)); A.fitZoom(); },
    print() { A.doPrint(false); }, test() { A.doPrint(true); },
    again() { S.ui.print = { st: 'idle' }; A.renderPanel(); },
    newlist() { const prev = S._printed || S.skus.slice(); S._printed = null; S.skus = []; S.ui.filter = 'all'; S.ui.q = ''; S.ui.print = { st: 'idle' }; if (location.hash !== '#sku') location.hash = 'sku'; else A.render(); setTimeout(() => { const t = $('#add'); if (t) t.focus(); }, 50); A.toast('Daftar kosong. Tempel atau ketik SKU baru.', prev.length ? { label: 'Urungkan', fn: () => { S.skus = prev; A.go('print'); } } : null); },
    restore() { if (S._printed) { S.skus = S._printed; S._printed = null; } S.ui.print = { st: 'idle' }; A.render(); A.toast('Daftar dikembalikan'); },
    recheck() { A.toast('Memeriksa printer…'); LQ.agent.check().then(() => { A.toast(A.agentOk() ? 'Printer terdeteksi' : 'Belum ada printer terdeteksi'); S.ui.print = { st: 'idle' }; A.refreshChrome(); if (S.route === 'print') A.render(); }); },
    xlsx(el) { const f = LQ.xlsxFile(); if (el && el.dataset.share) { if (!LQ.share(f)) A.toast('Berkas diunduh: ' + f.name); } else { LQ.download(f); A.toast('Berkas diunduh: ' + f.name); } },
    prn() { const j = LQ.raw.job(); if (j) { LQ.download(j.file); A.toast(j.rows + ' baris TSPL diunduh: ' + j.file.name); } },
    pradd() { const i = $('#prn'); if (LQ.printers.add(i.value)) { A.render(); A.refreshChrome(); } else i.focus(); },
    prdel(el, e) { e.preventDefault(); LQ.printers.remove(el.dataset.id); A.render(); A.refreshChrome(); },
    copyTspl() { navigator.clipboard ? navigator.clipboard.writeText(A.tspl(S.cfg)).then(() => A.toast('TSPL disalin'), () => A.toast('Salin manual dari kotak')) : A.toast('Salin manual dari kotak'); },
    copy(el) { const v = el.dataset.v; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => A.toast('Disalin: ' + v), () => A.toast('Salin manual: ' + v)); },
    preset(el) { Object.assign(S.cfg, A.PRESETS[+el.dataset.p].v); LQ.save(); A.settingsScreen($('#view')); A.toast('Preset diterapkan'); },
    nstep(el) { const k = el.dataset.k, i = $(`input[data-k=${k}]`), st = +i.step || 1, v = Math.min(+i.max, Math.max(+i.min, Math.round((+i.value + st * +el.dataset.d) * 100) / 100)); i.value = v; A.setCfg(k, v); },
    nudge(el) { const rs = el.dataset.reset; S.cfg.ox = rs ? 0 : Math.max(-10, Math.min(10, S.cfg.ox + +el.dataset.x)); S.cfg.oy = rs ? 0 : Math.max(-10, Math.min(10, S.cfg.oy + +el.dataset.y)); $('input[data-k=ox]').value = S.cfg.ox; $('input[data-k=oy]').value = S.cfg.oy; LQ.save(); A.refreshSettings(); },
    lock() { A.toast(LQ.lock() ? 'Disimpan sebagai bawaan' : 'Gagal menyimpan bawaan'); },
    reset() { const prev = Object.assign({}, S.cfg); let d = null; try { d = JSON.parse(localStorage.getItem('lq.def') || 'null'); } catch (e) { /* abaikan */ } S.cfg = Object.assign({}, LQ.DEF.cfg, d || {}); LQ.save(); A.settingsScreen($('#view')); A.toast('Pengaturan dikembalikan (daftar SKU tetap)', { label: 'Urungkan', fn: () => { S.cfg = prev; LQ.save(); A.settingsScreen($('#view')); } }); },
    gto(el, e) { e.preventDefault(); const t = $('#g-' + el.dataset.id); if (t) $('#scroll').scrollTo({ top: t.offsetTop - 28, behavior: 'smooth' }); },
    gflow(el) { S.ui.gflow = el.dataset.v; A.guideScreen($('#view')); },
    gfilter(el) { S.ui.gfilter = el.dataset.v; A.setSeg($('#gfSeg'), S.ui.gfilter); A.renderSym(); },
    calreset() { S.check = {}; A.persist(); A.guideScreen($('#view')); }
  };
  function closePops() { $$('.pop').forEach(p => { p.hidden = true; }); }
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!e.target.closest('.pop-wrap')) A.closePops(); if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el, e); });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('[data-cell]')) { const i = +t.closest('.tr').dataset.i; S.skus[i] = t.value.trim(); A.refreshFlags(); }
    else if (t.matches('[data-gcell]')) { const r = t.closest('.tr'), s = +r.dataset.s, n = +r.dataset.n; for (let k = 0; k < n; k++) S.skus[s + k] = t.value.trim(); A.refreshFlags(); }
    else if (t.matches('[data-k]')) {
      const k = t.dataset.k; let v;
      if (t.type === 'checkbox') v = t.checked; else if (t.type === 'number') { v = parseFloat(t.value); if (isNaN(v)) return; v = Math.min(Math.max(v, +t.min), +t.max); } else if (t.tagName === 'SELECT') v = isNaN(+t.value) ? t.value : +t.value; else v = t.value.trim().toUpperCase() || 'ATK';
      A.setCfg(k, v); if (k === 'meth') A.settingsScreen($('#view'));
    } else if (t.id === 'dark') A.setTheme(t.checked ? 'dark' : 'light');
    else if (t.id === 'ac') { S.ui.autoclear = t.checked; try { localStorage.setItem('lq.ac', t.checked ? '1' : '0'); } catch (e) { /* abaikan */ } }
    else if (t.dataset.cal !== undefined) { S.check[t.dataset.cal] = t.checked; A.persist(); const d = A.CAL.filter((_, i) => S.check[i]).length; $('#calcnt').textContent = d + '/' + A.CAL.length; $('#calprog').textContent = d + ' dari ' + A.CAL.length + ' selesai'; $('#calbar i').style.width = Math.round(d / A.CAL.length * 100) + '%'; $('#calbar').classList.toggle('is-ok', d === A.CAL.length); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-cell]') && !t.value.trim()) { const i = +t.closest('.tr').dataset.i; A.snap('Baris kosong dihapus', () => S.skus.splice(i, 1)); }
    if (t.name === 'pr') { LQ.printers.select(t.value); A.refreshChrome(); A.render(); }
  });
  document.addEventListener('keydown', e => {
    if (e.altKey && /^[1-4]$/.test(e.key)) { e.preventDefault(); A.go(['sku', 'print', 'settings', 'guide'][+e.key - 1]); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p' && S.route === 'print') { e.preventDefault(); if (S.ui.print.st === 'idle' && !A.MOBILE) A.doPrint(false); return; }
    if (e.target.matches && e.target.matches('.cell') && ['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) {
      e.preventDefault(); const cells = $$('.cell'), i = cells.indexOf(e.target), n = cells[i + (e.key === 'ArrowUp' ? -1 : 1)]; if (n) { n.focus(); n.select(); }
    }
    if (e.key === 'Escape') A.closePops();
  });
  window.addEventListener('resize', () => { if (S.route === 'print') A.fitZoom(); if (S.route === 'settings') A.refreshSettings(); });
  A.closePops = function () { $$('.pop').forEach(function (p) { p.hidden = true; }); };
})();
