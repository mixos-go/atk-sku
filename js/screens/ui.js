/* Helper tampilan bersama: header, field angka, switch, pengikat input -> LQ.S.cfg. */
(function () {
  'use strict';
  LQ.ui = {
    head: function (t, s) { return '<header class="hd"><h1>' + t + '</h1><p class="mut">' + s + '</p></header>'; },
    fld: function (k, label, unit, min, max, step) {
      return '<label class="fld"><span class="fl">' + label + '</span><span class="inw"><input type="number" inputmode="decimal" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + LQ.S.cfg[k] + '"><em>' + unit + '</em></span></label>';
    },
    sel: function (k, label, opts) {
      return '<label class="fld"><span class="fl">' + label + '</span><span class="inw"><select data-k="' + k + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(LQ.S.cfg[k]) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></span></label>';
    },
    sw: function (k, label, desc) {
      return '<div class="item item--top"><div class="grow"><div class="t">' + label + '</div><div class="sm mut">' + desc + '</div></div><span class="sw"><input type="checkbox" data-k="' + k + '" aria-label="' + label + '"' + (LQ.S.cfg[k] ? ' checked' : '') + '><i class="knob"></i></span></div>';
    },
    bind: function (root, cb) {
      LQ.$$('[data-k]', root).forEach(function (e) {
        e.addEventListener('input', function () {
          var k = e.dataset.k, v;
          if (e.type === 'checkbox') v = e.checked;
          else if (e.type === 'number') { v = parseFloat(e.value); if (isNaN(v)) return; v = Math.min(Math.max(v, +e.min), +e.max); }
          else if (e.tagName === 'SELECT') v = isNaN(+e.value) ? e.value : +e.value;
          else v = e.value.trim().toUpperCase() || 'ATK';
          LQ.S.cfg[k] = v; LQ.save(); if (cb) cb(k);
        });
      });
    }
  };
})();
