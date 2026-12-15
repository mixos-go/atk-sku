/* Mulai aplikasi: pasang kerangka, daftarkan layar, dengarkan update desktop, cek printer. */
(function () {
  'use strict';
  var LQ = window.LQ, A = LQ.app, S = A.S;
  A.SCREENS = { sku: A.skuScreen, print: A.printScreen, settings: A.settingsScreen, guide: A.guideScreen };
  A.mountShell();
  if (!location.hash) location.hash = 'sku';
  A.render();
  if (A.DESK && window.lqDesktop.onUpdate) window.lqDesktop.onUpdate(function (u) {
    if (u.status === 'available' || u.status === 'downloaded') { S.upd = { status: u.status, version: u.version }; A.refreshChrome(); }
    if (u.status === 'available') A.toast('Update v' + u.version + ' ditemukan, mengunduh…');
    if (u.status === 'downloaded') A.toast('Update v' + u.version + ' siap dipasang', { label: 'Pasang', fn: function () { A.ACT.instUpd(); } });
  });
  LQ.agent.check().then(function () { A.refreshChrome(); if (S.route === 'print' && S.ui.print.st === 'idle') A.render(); });
})();
