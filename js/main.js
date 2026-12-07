/* Titik masuk: mode desktop, tema, navigasi, router. */
(function () {
  'use strict';
  function desk() { document.documentElement.classList.toggle('desk', !!window.lqDesktop || matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)').matches); }
  desk(); window.addEventListener('resize', desk);
  LQ.theme();
  LQ.dock();
  if (window.lqDesktop && window.lqDesktop.onUpdate) window.lqDesktop.onUpdate(function (u) {
    if (u.status === 'available') LQ.toast('Update v' + u.version + ' sedang diunduh…');
    if (u.status === 'downloaded') LQ.toast('Update v' + u.version + ' siap. Tutup aplikasi untuk memasang.');
  });
  if (!location.hash) location.hash = 'input';
  LQ.route();
  if (window.lqDesktop) LQ.agent.check().then(function () { LQ.sideStatus(); });
})();
