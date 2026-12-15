/* Mesin gerak: WAAPI + kurva pegas CSS linear() (dari scripts/gen-motion.mjs). Semua gerak:
   - hanya transform/opacity (kecuali reveal clip-path pada judul/panggung),
   - dapat diinterupsi (animasi lama dibatalkan sebelum yang baru),
   - memakai alternatif sederhana saat prefers-reduced-motion. */
(function () {
  'use strict';
  var LQ = window.LQ, M = LQ.motion = {}, mq = matchMedia('(prefers-reduced-motion: reduce)');
  M.reduced = function () { return mq.matches; };
  function cancel(el) { if (el && el.getAnimations) el.getAnimations().forEach(function (a) { if (a.__lq) a.cancel(); }); }
  M.play = function (el, frames, curve, opts) {
    if (!el || !el.animate) return null; cancel(el);
    var c = LQ.curves[curve] || { easing: LQ.curves.out, duration: 300 };
    if (M.reduced()) { frames = frames.map(function (f) { var o = {}; if ('opacity' in f) o.opacity = f.opacity; return o; }); if (!frames[0] || !('opacity' in frames[0])) return null; c = { easing: 'linear', duration: 120 }; }
    var a = el.animate(frames, Object.assign({ duration: c.duration, easing: c.easing, fill: 'both' }, opts || {})); a.__lq = 1;
    a.finished.then(function () { try { a.commitStyles && 0; a.cancel(); } catch (e) { /* abaikan */ } }, function () { /* dibatalkan */ });
    return a;
  };
  /* judul layar: topeng naik (mask reveal) */
  M.title = function (h1, text) {
    h1.innerHTML = '<span class="rv"><span>' + text + '</span></span>';
    M.play(h1.firstChild.firstChild, [{ transform: 'translateY(105%)' }, { transform: 'none' }], 'settle');
  };
  /* masuk layar: tiap layar punya gerak sendiri, bukan satu preset fade-up */
  M.enter = function (view, route) {
    var $ = function (s) { return LQ.$$(s, view); };
    if (route === 'sku') { $('.colA').forEach(function (e) { M.play(e, [{ transform: 'translateX(-20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'settle'); }); $('.colB').forEach(function (e) { M.play(e, [{ transform: 'translateX(20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'settle', { delay: 60 }); }); }
    else if (route === 'print') { $('.stage').forEach(function (e) { M.play(e, [{ clipPath: 'inset(0 0 100% 0 round 32px)' }, { clipPath: 'inset(0 0 0 0 round 32px)' }], 'settle'); }); $('.feature').forEach(function (e) { M.play(e, [{ transform: 'translateY(18px) scale(.98)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'settle', { delay: 80 }); }); }
    else if (route === 'guide') { $('.guide-hero .scene').forEach(function (e) { M.play(e, [{ transform: 'scale(.9) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'thunk'); }); }
    else { $('.set-sec').slice(0, 6).forEach(function (e, i) { M.play(e, [{ opacity: 0 }, { opacity: 1 }], 'settle', { delay: i * 30, duration: 260 }); }); }
    $('.stage .scene').forEach(function (s) { M.parallax(s.parentNode); });
  };
  /* printer mini: gerak sekali saat status berubah (bukan denyut terus-menerus) */
  M.pm = function (host, st) {
    var lab = LQ.$('.pm-label', host), led = LQ.$('.pm-led', host); [lab, led].forEach(function (e) { if (e) { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; } });
    if (st === 'ok') { M.play(lab, [{ transform: 'translateY(-3px)', opacity: .2 }, { transform: 'translateY(5px)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 'thunk'); M.play(led, [{ transform: 'scale(.3)' }, { transform: 'none' }], 'thunk'); }
    else if (st === 'warn') M.play(host.firstChild, [{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)', offset: .3 }, { transform: 'translateX(-2px)', offset: .6 }, { transform: 'none' }], 'snap');
  };
  /* kartu rail: label meluncur sekali saat pindah layar */
  M.rail = function () {
    LQ.$$('.art-rlabel,.art-rlabel2').forEach(function (e, i) { e.style.transformBox = 'fill-box'; M.play(e, [{ transform: 'translateX(' + (i ? 14 : -14) + 'px)', opacity: .3 }, { transform: 'none', opacity: 1 }], 'settle', { delay: i * 60 }); });
  };
  /* stempel mendarat: besar -> pas, dengan pegas berat */
  M.stamp = function (root) {
    LQ.$$('.art-stamp', root).forEach(function (e) { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; M.play(e, [{ transform: 'scale(1.9) rotate(-10deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none', opacity: 1 }], 'thunk', { delay: 120 }); });
  };
  /* parallax pointer: lapisan art-layer bergeser berbeda, ditahan kecil, ada inersia. Mati di layar sentuh / reduced-motion. */
  var DEPTH = { 'art-roll': .6, 'art-labels': 1, 'art-label': 1, 'art-sticker': 1.5, 'art-stamp': 1.5, 'art-printer': .4 };
  M.parallax = function (host) {
    if (!host || host.__px || M.reduced() || matchMedia('(pointer:coarse)').matches) return; host.__px = 1;
    var layers = []; Object.keys(DEPTH).forEach(function (k) { LQ.$$('.' + k, host).forEach(function (e) { e.style.transformBox = 'fill-box'; layers.push({ e: e, d: DEPTH[k] }); }); });
    if (!layers.length) return; var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    function tick() { cx += (tx - cx) * .12; cy += (ty - cy) * .12; layers.forEach(function (l) { l.e.style.transform = 'translate(' + (cx * l.d * 7).toFixed(2) + 'px,' + (cy * l.d * 5).toFixed(2) + 'px)'; }); raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) ? requestAnimationFrame(tick) : 0; }
    host.addEventListener('pointermove', function (ev) { var r = host.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width - .5) * 2)); ty = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height - .5) * 2)); if (!raf) raf = requestAnimationFrame(tick); });
    host.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  };
})();
