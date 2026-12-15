# ATK-sku (QR)

Aplikasi desktop Windows untuk membuat dan mencetak label QR dari daftar SKU ke printer **TSC DA210**. Cetak dikirim langsung ke printer dalam bahasa TSPL, tanpa dialog driver.

## Fitur

- **Daftar SKU:** tempel dari Excel atau ketik. Mendukung satu label per SKU, ulang semua, dan jumlah per SKU. Cari, filter, tampilan per baris atau kelompok, dan urungkan untuk aksi hapus.
- **QR dengan logo:** koreksi galat level H dengan logo teks di tengah. Satu modul sama dengan bilangan bulat dot printer, sehingga hasil tajam dan mudah dipindai.
- **Bentuk kode per label:** QR kotak atau barcode batang (Code 128, tanpa nomor urut) di ukuran label yang sama. Dipilih saat cetak: semua QR, per SKU, atau semua batang. SKU lebih dari sekitar 18 karakter otomatis tetap QR.
- **Cetak langsung:** TSPL BITMAP lewat spooler Windows. Tersedia cetak uji 1 baris, unduh `.prn`, dan opsi mengosongkan daftar setelah cetak.
- **Ekspor Excel:** SKU beserta gambar QR yang dapat dipindai.
- **Pengaturan:** ukuran label, kolom, jarak, koreksi posisi, dan bawaan yang bisa disimpan.
- **Panduan:** kalibrasi bertahap dan penanganan masalah di dalam aplikasi.
- **Pembaruan otomatis** dari GitHub Releases, dengan tombol pasang di sidebar.

Pintasan: `Alt+1` sampai `Alt+4` pindah layar, `Ctrl+Enter` menambah SKU, `Ctrl+P` mencetak.

## Menjalankan

Butuh Node.js 20 atau lebih baru.

```bash
npm install        # sekali, butuh internet
npm start          # jalankan aplikasi
npm run dist       # installer dan versi portabel di release/ (jalankan di Windows)
npm run release    # build dan publish ke GitHub Release
```

Jika muncul `Electron Failed to install correctly`, jalankan `npm run repair-electron`, lalu `npm start`.

Aplikasi juga bisa dibuka di peramban lewat `src/index.html` atau `dist/label-qr-generator.html`. Untuk cetak langsung dari peramban, jalankan `tools/agen-cetak.bat`. Tanpa agen, tombol Cetak mengunduh `.prn`.

## Rilis dan pembaruan

1. Naikkan `version` di `package.json`.
2. Push tag, misalnya `git tag v1.2.0 && git push --tags`.
3. Workflow `.github/workflows/release.yml` membangun installer dan menerbitkan Release (`.exe`, `latest.yml`, `.blockmap`).

Aplikasi yang terpasang lewat installer memeriksa Release saat dibuka, mengunduh pembaruan di latar belakang, lalu memasangnya saat ditutup atau lewat tombol **Pasang sekarang**. Versi portabel tidak memperbarui diri. Sumber pembaruan diatur di `build.publish` pada `package.json` (`mixos-go/atk-sku`).

## Struktur

```
src/                  aplikasi web (dipakai Electron dan peramban)
  index.html
  assets/fonts/       Ordura (judul) dan Inter subset (teks)
  assets/art/         adegan SVG hasil generator
  css/                tokens, fonts, base, layout, motion, label
  css/components/     nav, button, field, panel, list, status
  css/screens/        sku, print, settings, guide
  js/core/            utilitas, state, toast
  js/lib/             qr, label, tspl, agent, calc, xlsx (jalur cetak teruji)
  js/ui/              ikon, segmented, seni (art.generated.js)
  js/motion/          mesin gerak WAAPI + kurva pegas
  js/app/             state UI, shell, aksi, boot
  js/screens/         sku, print, settings, guide
electron/             main, preload, raw-print.ps1
build/                ikon aplikasi
scripts/              build satu berkas, generator seni dan gerak, verifikasi Electron
  art/                shapes.mjs (primitif), scenes.mjs (adegan)
tools/                agen cetak untuk peramban
docs/                 arah seni, wireframe, pola desain
.github/workflows/    build dan rilis otomatis
```

Berkas `*.generated.*` dibuat oleh `npm run art` (seni, bentuk mask, kurva pegas); jangan diedit manual.

Semua modul memakai skrip klasik pada namespace `window.LQ` agar dapat berjalan dari `file://`. `node scripts/build-single.mjs` menggabungkannya menjadi `dist/label-qr-generator.html` (tidak ikut git).

## Perhitungan

```
lebar kertas = kolom × lebar label + (kolom − 1) × jarak samping
dot          = mm × dpi / 25,4        (203 dpi ≈ 7,99 dot/mm)
terpakai     = lebar kertas / lebar cetak maksimum (bawaan 108 mm)
```

Rumus ada di `js/lib/calc.js`. Geser kanan dan bawah memindahkan seluruh lembar. Anggap hasil hitungan sebagai titik awal, lalu kalibrasi lewat layar Panduan.

## Status pengujian

- **Teruji:** cetak langsung TSPL di TSC DA210. Encoder QR didekode OpenCV pada 3 dan 8 px per modul.
- **Barcode batang:** bitmap TSPL didekode zxing-cpp di komputer pengembang. Keterbacaan garis 1 titik di printer dan pemindai asli belum diuji, uji dulu sebelum cetak banyak.
- **Belum teruji ulang:** cetak lewat dialog peramban atau driver (jalur cadangan), Safari dan Firefox.
