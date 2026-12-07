/* Router hash: #input #settings #preview #guide. Layar = fungsi (el) yang mengisi el.innerHTML. */
(function () {
  'use strict';
  var TABS = [
    { r: 'input', i: 'inp', l: 'SKU' },
    { r: 'settings', i: 'set', l: 'Pengaturan' },
    { r: 'preview', i: 'prt', l: 'Cetak' },
    { r: 'guide', i: 'gde', l: 'Panduan' }
  ];
  LQ.screens = {};
  LQ.go = function (n) { if (location.hash === '#' + n) LQ.route(); else location.hash = n; };
  LQ.cta = function (html) { var c = LQ.$('#cta'); c.innerHTML = html || ''; c.hidden = !html; };
  LQ.dock = function () {
    var d = LQ.$('#dock');
    d.innerHTML = '<div class="brand"><b>ATK-sku (QR)</b><span>Cetak label TSC DA210 · v1.1.1</span><small>Dibuat oleh Mixosgo ❤️</small></div><i class="pill"></i>' + TABS.map(function (t) {
      return '<a class="tab" href="#' + t.r + '" data-r="' + t.r + '">' + LQ.icon(t.i) + '<span class="lbl">' + t.l + '</span></a>';
    }).join('') + '<div class="side-st" id="sideSt"></div>';
    LQ.sideStatus();
  };
  LQ.sideStatus = function () {
    var e = LQ.$('#sideSt'); if (!e) return;
    var A = LQ.agent ? LQ.agent.st : { checked: false }, pr = LQ.printers.current(), ok = A.checked && A.ok;
    e.innerHTML = '<i class="dt' + (ok ? ' ok' : A.checked ? ' bad' : '') + '"></i><span><b>' + LQ.esc(pr ? pr.name : 'Belum ada printer') + '</b><small>' + (ok ? 'Siap mencetak' : A.checked ? 'Tidak terdeteksi' : 'Belum diperiksa') + '</small></span>';
  };
  function mark(n) {
    var idx = 0, pill = LQ.$('#dock .pill');
    LQ.$$('#dock .tab').forEach(function (a, i) { var on = a.dataset.r === n; a.classList.toggle('on', on); if (on) { idx = i; a.setAttribute('aria-current', 'page'); } else a.removeAttribute('aria-current'); });
    var w = LQ.$('#dock').clientWidth - 16, col = w / 4;
    pill.style.width = col + 'px'; pill.style.transform = 'translateX(' + (8 + idx * col) + 'px)';
    pill.style.transition = 'transform .5s cubic-bezier(.3,1.15,.4,1)';
  }
  LQ.route = function () {
    var n = (location.hash || '#input').slice(1); if (!LQ.screens[n]) n = 'input';
    var el = LQ.$('#page'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; el.scrollTop = 0;
    el.innerHTML = ''; el.dataset.s = n; LQ.cta(null); LQ.screens[n](el); mark(n); LQ.sideStatus();
  };
  window.addEventListener('hashchange', LQ.route);
  window.addEventListener('resize', function () { mark((location.hash || '#input').slice(1)); });
})();
