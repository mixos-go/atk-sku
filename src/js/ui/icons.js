/* Ikon (sprite SVG), kunci pintasan, tag status, dan segmented control. Dipakai semua layar lewat LQ.app. */
(function () {
  'use strict';
  var LQ = window.LQ, A = LQ.app = LQ.app || {}, esc = LQ.esc;
  var P = {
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
    ent: '<path d="M19 5v5a3 3 0 0 1-3 3H6M10 9l-4 4 4 4"/>', undo: '<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12"/>'
  };
  A.ic = function (id, c) { return '<svg class="i' + (c ? ' ' + c : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; };
  document.body.insertAdjacentHTML('afterbegin', '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' + Object.keys(P).map(function (k) { return '<symbol id="' + k + '" viewBox="0 0 24 24">' + P[k] + '</symbol>'; }).join('') + '</svg>');
  /* status printer: siluet printer mini (bukan titik). state: ok | warn | idle */
  A.pmState = function () { return A.agentOk() ? 'ok' : LQ.agent.st.checked ? 'warn' : 'idle'; };
  A.pm = function (st) { return '<span class="pm" data-st="' + st + '" aria-hidden="true">' + LQ.art.scene('pm' + st, 'pm__svg') + '</span>'; };
  A.keys = function () { var ks = [].slice.call(arguments); return '<span class="keys" aria-hidden="true">' + ks.map(function (k) { return '<kbd class="kbd">' + (k === 'enter' ? A.ic('ent') : k) + '</kbd>'; }).join('') + '</span>'; };
  /* tag status: ikon + kata (tidak hanya warna) */
  A.tag = function (f) { return f ? '<span class="tag tag--' + f.k + '">' + A.ic('wr') + f.t + '</span>' : ''; };
  /* segmented: penanda meluncur lewat --i / --n (CSS). setSeg memperbarui tanpa membuat ulang elemen, supaya transisi pegas jalan. */
  A.segHTML = function (id, items, active, act, cls) {
    var i = Math.max(0, items.findIndex(function (x) { return x.v === active; }));
    return '<div class="seg ' + (cls || '') + '" id="' + id + '" style="--n:' + items.length + ';--i:' + i + '"><i class="seg__thumb"></i>' + items.map(function (x) {
      return '<button type="button" data-act="' + act + '" data-v="' + x.v + '" class="' + (x.v === active ? 'on' : '') + '"' + (x.t ? ' title="' + esc(x.t) + '"' : '') + ' aria-pressed="' + (x.v === active) + '">' + x.l + '</button>'; }).join('') + '</div>';
  };
  A.setSeg = function (el, active) {
    if (!el) return; var bs = LQ.$$('button', el), i = 0;
    bs.forEach(function (b, k) { var on = b.dataset.v === active; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) i = k; });
    el.style.setProperty('--i', i);
  };
})();
