/* Klien agen cetak lokal (agen-cetak.ps1). Agen berjalan di komputer yang terhubung ke printer, menerima file TSPL
   lewat http://127.0.0.1:PORT dan menulisnya sebagai RAW ke antrean printer Windows. Jadi tombol Cetak langsung
   mencetak tanpa TSC Diagnostic Tool. Bila agen belum jalan, aplikasi jatuh ke unduh .prn seperti sebelumnya. */
(function () {
  'use strict';
  var st = { ok: false, printers: [], checked: false };
  function base() { return 'http://127.0.0.1:' + (LQ.S.cfg.port || 9101); }
  function timeout(ms) { var c = new AbortController(); setTimeout(function () { c.abort(); }, ms); return c.signal; }
  LQ.agent = {
    st: st,
    check: function () {
      if (window.lqDesktop) return window.lqDesktop.printers().then(function (n) { st.ok = n.length > 0; st.printers = n; st.checked = true; LQ.agent.sync(); return st; }, function () { st.ok = false; st.checked = true; return st; });
      return fetch(base() + '/ping', { signal: timeout(1500) }).then(function (r) { return r.json(); }).then(function (j) {
        st.ok = !!j.ok; st.printers = j.printers || []; st.checked = true; LQ.agent.sync(); return st;
      }, function () { st.ok = false; st.printers = []; st.checked = true; return st; });
    },
    /* Samakan daftar printer aplikasi dengan printer terpasang di Windows (nama harus persis sama untuk RAW). */
    sync: function () {
      var S = LQ.S, cur = LQ.printers.current(), names = st.printers;
      if (!names.length) return;
      S.printers = names.map(function (n) { return { id: 'w:' + n, name: n }; });
      var keep = S.printers.filter(function (p) { return cur && p.name === cur.name; })[0] || S.printers.filter(function (p) { return /tsc/i.test(p.name); })[0] || S.printers[0];
      S.printer = keep.id; LQ.save();
    },
    /* Kirim File TSPL. Mengembalikan Promise<{ok, msg}>. Body bertipe text/plain agar tidak memicu preflight CORS. */
    print: function (file, printer) {
      if (window.lqDesktop) return file.arrayBuffer().then(function (b) { return window.lqDesktop.printRaw(printer, b); }).then(function (r) { return { ok: !!r.ok, msg: r.msg || '' }; }, function (e) { return { ok: false, msg: String(e && e.message || e) }; });
      return fetch(base() + '/print?printer=' + encodeURIComponent(printer), { method: 'POST', body: new Blob([file], { type: 'text/plain' }), signal: timeout(30000) })
        .then(function (r) { return r.json(); }).then(function (j) { return { ok: !!j.ok, msg: j.msg || '' }; },
          function () { st.ok = false; return { ok: false, msg: 'Agen cetak tidak terjangkau' }; });
    }
  };
})();
