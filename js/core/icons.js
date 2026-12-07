/* Sprite ikon 24x24, stroke. Pakai LQ.icon('id'). */
(function () {
  'use strict';
  var P = {
    inp: '<path d="M4 6h10M4 12h7M4 18h7M17 14v6M14 17h6"/>',
    set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    prt: '<path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><rect x="7" y="14" width="10" height="6" rx="1"/>',
    gde: '<path d="M5 5a2 2 0 0 1 2-2h12v16H7a2 2 0 0 0-2 2z"/><path d="M5 19V5M10 8h6"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chv: '<path d="M6 9l6 6 6-6"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    cp: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
    ok: '<path d="M5 12l5 5 9-10"/>',
    wr: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.1"/>',
    mob: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    pc: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    shr: '<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',
    srt: '<path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3"/>',
    trs: '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13M10 11v6M14 11v6"/>',
    ps: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/>'
  };
  var s = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">';
  for (var k in P) s += '<symbol id="' + k + '" viewBox="0 0 24 24">' + P[k] + '</symbol>';
  s += '</svg>';
  document.body.insertAdjacentHTML('afterbegin', s);
  LQ.icon = function (id, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; };
})();
