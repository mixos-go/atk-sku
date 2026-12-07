/* Toast satu baris, opsional tombol aksi (mis. Urungkan). */
(function () {
  'use strict';
  var t;
  LQ.toast = function (msg, act) {
    var el = LQ.$('#toast'); clearTimeout(t);
    el.innerHTML = LQ.esc(msg) + (act ? ' <button type="button" class="toast__act">' + LQ.esc(act.label) + '</button>' : '');
    if (act) LQ.$('.toast__act', el).onclick = function () { act.fn(); el.classList.remove('on'); };
    el.classList.add('on');
    t = setTimeout(function () { el.classList.remove('on'); }, act ? 5000 : 2400);
  };
})();
