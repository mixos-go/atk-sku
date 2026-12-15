> Catatan 2.0.0: arah visual dan modul berubah total. Lihat `docs/ART-DIRECTION.md`. Bagian di bawah yang menyebut `app.css`/`palette.css`/OMS sudah tidak berlaku.

# Pola desain Label QR SKU

Untuk AI atau pengembang lain yang melanjutkan proyek ini. Bahasa desain sama dengan OMS (`oms-bundle-lite/oms-template`): gelap-terang, tiga lapis tebal-tipis, dock kapsul, satu kolom selebar ponsel. Hasil redesign dari `label_qr_sku_cetak.html`.

## 1. Prinsip

1. Satu tugas per layar, urutannya mengikuti pekerjaan: Input > Settings > Cetak > Panduan.
2. Mobile dulu (satu kolom, maks. 430 px). Di desktop tampil sebagai frame ponsel.
3. Semua warna, bayangan, radius dari token. Tidak ada hex di CSS layar. Pengecualian: **label fisik** (`label.css`) selalu hitam-putih.
4. Angka penting selalu bisa dicek: kartu kalkulasi di Settings, ringkasan di Cetak, angka driver di Panduan semuanya dihitung dari `LQ.S.cfg`.
5. Jujur soal batas: yang belum diuji ditandai (pill "Teruji di DA210" untuk TSPL, "belum diuji ulang" untuk peramban), bukan disembunyikan.
6. Aksi destruktif bisa Urungkan (toast dengan tombol), bukan dialog konfirmasi.

## 2. Token dan skala

`css/tokens.css` = salinan OMS, **jangan diedit**. Tema: `html[data-theme=light|dark]`, diatur `LQ.theme()` dan skrip kecil di `<head>`.

| Aspek | Nilai yang boleh |
|---|---|
| Ukuran huruf (px) | 11, 12, 13, 14, 16, 20, 24, 28, 36 |
| Jarak (padding, margin, gap) | kelipatan 4 (hairline 1 dan 2) |
| Radius | token `--r-chip/btn/icon 12`, `--r-tile/card 16`, `--r-panel 24`, `--r-pill`; angka 4, 8 untuk elemen kecil |
| Bayangan | hanya `--elev-flat / raised / btn / well / dock / pop / knob` |
| Warna | `--bg --s1 --s2 --line --tx --mut --ac --acd --ok --warn --bad` |

Tiga lapis tebal-tipis:

- **Datar** (kartu, tile, daftar): ring 1 px, `--elev-flat`.
- **Timbul** (bisa disentuh: tombol, chip, ibtn, dock): gradasi + highlight, `--elev-raised / --elev-btn`.
- **Cekung** (wadah yang diisi: textarea, input, bar, nomor urut): `--elev-well` dengan latar `--well`.

## 3. Kerangka layar

```
.phone                      frame, relatif
  main.page#page            area gulir, padding 24 20 168
  .fade                     gradasi di atas dock
  .cta#cta                  bar aksi utama, absolut, bottom 96 (hidden bila kosong)
  nav.nav#dock              dock kapsul 4 tab, pill bergeser (grid 4 kolom)
  .toast#toast              pesan singkat + aksi opsional
#printRoot                  hanya tampil saat cetak
```

Aturan: konten layar selalu di `.page`; tombol utama layar masuk `LQ.cta(html)`, bukan di dalam gulir. Dock dirender sekali; `LQ.route()` hanya mengisi `.page` dan menggeser pill.

## 4. Katalog komponen

| Komponen | Kelas | Pakai untuk |
|---|---|---|
| Header layar | `.hd` (h1 24 px + p `.mut`) | satu per layar, lewat `LQ.ui.head(t, sub)` |
| Kartu | `.card` | kelompok isi datar |
| Tile angka | `.tile.tile--sm` > `span` + `b.num` | statistik tiga kolom `.grid3` |
| Daftar | `.list.card` > `.item` | baris; garis pemisah otomatis |
| Tombol utama | `.btn` (`.btn--block`, `.btn--sec`) | satu utama per layar |
| Tombol ikon datar | `.xbtn` | hapus per baris |
| Chip | `.chip` dalam `.chips` (gulir horizontal) | aksi cepat, preset |
| Field angka/pilihan | `.fl` label + `.inw` > input/select + `em` satuan | lewat `LQ.ui.fld / sel` |
| Switch | `.sw` > input + `i.knob` | lewat `LQ.ui.sw` |
| Textarea | `.well-in` | input banyak baris |
| Nomor urut | `.seq` | nomor baris di daftar SKU |
| Status | `.pill-st` dengan `--c` | Dobel, Kosong, Belum diuji |
| Catatan | `.note` dengan `--c` | info (biru), peringatan (`--warn`), galat (`--bad`) |
| Baris nilai | `.kv` (span `.mut` + `b`) | ringkasan angka |
| Bar | `.bar` > `i` | persen lebar terpakai |
| Judul seksi | `.sec` | label huruf kapital kecil di atas kelompok |
| Akordeon | `details.card.acc` > `summary` + `.body` | Panduan |
| Kode | `pre.code` | TSPL |
| Kertas preview | `.paper` > `.sh` | label hitam-putih di atas putih, apa pun temanya |

Pelajaran: kelas `.lbl` sudah dipakai dock OMS (`.tab .lbl`). Label formulir memakai `.fl`. Cek `components.css` sebelum menamai kelas baru.

## 5. Anatomi layar

```
header (.hd)
[note perangkat / peringatan]
kelompok 1  (.card atau .sec + .card)
kelompok 2
...
CTA (LQ.cta) : satu tombol utama (+ satu sekunder maksimal)
```

Layar adalah fungsi `nama(el)` di `src/js/screens/<nama>.js` yang mengisi `el.innerHTML`; aksi memakai `data-act` dan registri `ACT`. Pembaruan kecil (kartu kalkulasi, status baris) mengganti `innerHTML` bagian itu saja, bukan seluruh layar, supaya fokus input tidak hilang.

## 6. State dan rute

- Satu objek `LQ.S`: `skus[]`, `cfg{}`, `printers[]`, `printer`, `theme`. Simpan dengan `LQ.save()` (localStorage `lq.v1`, selalu try/catch).
- Rute hash `#sku #print #settings #guide`. Rute baru: tambah entri di `NAV`, `TITLES`, dan `SCREENS` (`app.js`).
- Field konfigurasi: atribut `data-k="kunci"` + `LQ.ui.bind(root, callback)`; nilai angka dijepit ke `min/max`.

## 7. Label fisik (aturan cetak)

- Satuan mm dan pt, hitam di atas putih, tidak ikut tema.
- Struktur: `.sh` (lembar) > `.sr` (baris, `display:flex`, `gap` = gap samping) > `.lb` (label) > `.qc` (nomor + SVG QR) + `.sk` (teks SKU).
- Cetak roll: `.sr.brk{break-after:page}`, `@page{size:lebar×tinggi;margin:0}`. A4: baris mengalir, `margin-bottom` = gap vertikal.
- Preview layar memakai HTML yang sama dengan cetak (`LQ.label.sheet`) dengan `zoom`; garis putus-putus hanya `.paper .lb` di layar.
- QR: SVG satu `<path>` dengan `shape-rendering:crispEdges`; satu modul = bilangan bulat dot printer.
- Logo teks di tengah QR wajib, kotak putih dipilih oleh encoder (`q.logo`), teks SVG dengan `stroke` tipis agar tebal.

## 8. Bahasa dan nada

Bahasa Indonesia, kalimat pendek, kata kerja di depan ("Tempel", "Tambah ke daftar"). Satuan selalu tampil (mm, dot, dpi). Pesan galat menyebut tindakan perbaikan. Tidak ada tanda seru.

## 9. Menambah layar

1. Tulis fungsi layar di `src/js/screens/<nama>.js`, daftarkan di `SCREENS` (`app/boot.js`) dan `NAV`, `TITLES`, `ROUTES` (`app/shell.js`).
2. Pakai kelas dari `src/css/components/*`; gaya khusus layar di `src/css/screens/<nama>.css`. Hanya token semantik dari `tokens.css`.
3. Aksi lewat `data-act` + `ACT`; aksi merusak lewat `snap()` (toast Urungkan).
4. Warna hanya dari token. `--brand` (#ED1E24) hanya untuk logo, kata sorot pada judul display, stempel/stiker. Merah bukan warna aksi dan tidak dipakai sebagai penanda nav.
5. Jalankan `node scripts/build-single.mjs` dan uji di lebar 390 px dan 1280 px (gelap dan terang).

## 10. Jangan

- Jangan edit `tokens.css` atau memakai warna/radius/ukuran di luar tabel.
- Jangan memakai `localStorage` tanpa try/catch, `alert()`, `confirm()`.
- Jangan membuat warna label mengikuti tema.
- Jangan menaruh tombol utama di dalam area gulir.
- Jangan mengklaim cetak "sudah akurat" sebelum diuji di printer (lihat Panduan > Kalibrasi).
