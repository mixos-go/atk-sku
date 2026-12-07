# ATK-sku (QR) · TSC DA210

Generator label QR untuk SKU, redesign dari `label_qr_sku_cetak.html` dengan bahasa desain OMS (`oms-bundle-lite`). Berjalan offline, tanpa build step, tanpa dependensi. Buka `index.html` (modular) atau `dist/label-qr-generator.html` (satu berkas).

## Isi folder

```
index.html                  shell: frame ponsel, dock, urutan <script>
dist/label-qr-generator.html  hasil gabungan satu berkas (node scripts/build-single.mjs)
css/
  tokens.css                SALINAN dari OMS. Jangan diedit.
  base.css layout.css       reset, frame .phone, .page, .fade (salinan OMS)
  components.css            subset komponen OMS: card, tile, list/item, btn, chip, switch, bar, dock .nav, toast
  screens.css               pola khusus aplikasi ini (header, field, daftar SKU, note, kertas preview)
  label.css                 label fisik (mm/pt, hitam-putih) + aturan @media print
js/core/                    utils, state (LQ.S + localStorage), icons, toast, router (hash)
js/lib/                     qr (encoder), label (render+cetak), calc (kalkulasi, TSPL, daftar printer), xlsx (penulis Excel)
js/screens/                 ui (helper), input, settings, preview, guide
js/main.js                  titik masuk
scripts/build-single.mjs    penggabung
docs/PATTERN.md             pola desain untuk AI/pengembang lain
```

Semua modul menempel ke satu namespace `window.LQ` memakai skrip klasik (bukan ES module) supaya jalan dari `file://`.

## Empat layar

| Rute | Fungsi |
|---|---|
| `#input` | Tempel atau ketik SKU. Tempel langsung dipecah per baris/kolom Excel/tab/koma dan dinomori. Baris bisa diedit, dihapus; tanda Dobel / Kosong / Terlalu panjang; Urutkan, Hapus dobel, Balik, Kosongkan (semua bisa Urungkan). |
| `#settings` | Kartu kalkulasi hidup, preset, ukuran label, koreksi geser, teks logo, nomor urut, resolusi, TSPL, tema, reset. |
| `#preview` | Pilih printer tujuan (default tersimpan), preview ukuran asli, Cetak (komputer) atau Kirim Excel (HP), TSPL pengaturan kertas. |
| `#guide` | Alur HP/komputer, driver, setting driver, arti angka, kalibrasi bertahap, troubleshoot, batas yang perlu diketahui. |

## Label

- Nomor urut dicetak kecil di atas QR (setting `num`, default aktif, memakai 2,2 mm tinggi).
- **Logo teks di tengah QR wajib** (default `ATK`, bisa diganti maks. 5 huruf, tidak bisa kosong).
- QR memakai **level koreksi H** dan **minimal versi 3** (29 modul). Kotak logo dipilih otomatis dari kandidat 9×5, 7×5, 7×3, 5×3 modul: yang terbesar dengan kerusakan codeword per blok ≤ 60% kapasitas koreksi (`deg/2`). Untuk SKU 14–24 karakter hasilnya 7×5 modul (kerusakan 6 dari 11 per blok).
- Quiet zone di dalam SVG 1 modul; sisanya dari area putih label.
- 1 modul = bilangan bulat dot printer: `mod = floor((tinggi − strip nomor − 1 mm) × dpi/25,4 ÷ (modul + 2))`. Default 15 mm, nomor aktif, 203 dpi → 3 dot/modul (0,38 mm).
- Teks SKU putus di tanda hubung. Opsi `dup` mencetak teks dua kali seperti cetakan lama.

## Rumus kalkulasi (`js/lib/calc.js`)

```
lebar kertas driver = kolom × lebar + (kolom − 1) × gap samping
dot = mm × dpi / 25,4          (203 dpi ≈ 7,99 dot/mm)
terpakai = lebar kertas / lebar cetak maksimum (default 108 mm)
```

Geser kanan/bawah memindahkan seluruh lembar (`margin-left`, `top`). **Belum diuji di printer.** Anggap sebagai titik awal dan kalibrasi lewat layar Panduan.

## Alur HP dan komputer

- Komputer: Input > Settings > Cetak. Tombol Cetak mengisi `#printRoot` dengan ukuran asli, menulis `@page{size:PW×H;margin:0}` (roll: tiap baris label = 1 halaman), lalu `window.print()`.
- HP (deteksi `pointer:coarse` atau UA): tombol Cetak diganti **Kirim Excel ke komputer** (Web Share API bila ada, jika tidak diunduh).
- Excel (`js/lib/xlsx.js`, tanpa pustaka): sheet **Label** (No, SKU, Baris, Kolom, QR / Barcode; SKU bertipe teks) dan **Pengaturan**. Kolom QR / Barcode berisi gambar QR PNG tertanam yang dapat dipindai. Diuji terbuka di openpyxl.

## Aplikasi desktop (Electron)

`package.json` + `desktop/` membungkus aplikasi ini jadi program Windows dengan nama **ATK-sku (QR)**. `desktop/main.js` membaca daftar printer (`getPrintersAsync`) dan mengirim TSPL RAW lewat `desktop/raw-print.ps1` (winspool). `desktop/preload.js` memberi halaman objek `window.lqDesktop`; `js/lib/agent.js` memakainya bila ada. Tata letak desktop ada di `css/desk.css` (aktif lewat `<html class="desk">`).

```
npm install              # sekali, butuh internet
npm start                # jalankan langsung
npm run dist             # buat installer dan versi portabel di release/ (jalankan di Windows)
npm run release          # build + publish ke GitHub Release (dipakai CI)
```

Jika muncul `Electron Failed to install correctly`, tutup proses Electron lalu jalankan dari folder yang berisi `package.json`:

```powershell
npm run repair-electron
npm start
```

Perintah tersebut hanya menghapus paket Electron yang tidak lengkap dan mengunduh ulang versi yang dikunci. Pastikan internet tidak diblokir firewall/antivirus, gunakan Node.js 20 atau lebih baru, dan jangan mengatur `ELECTRON_SKIP_BINARY_DOWNLOAD=true`.

### Update patch otomatis dari GitHub

Installer memakai NSIS per-user dengan `electron-updater`. Saat aplikasi terpasang dari GitHub Release dan rilis baru tersedia, aplikasi mengunduh file update beserta blockmap secara otomatis. Update dipasang saat aplikasi ditutup; pengguna tidak perlu mengunduh dan memasang ulang secara manual. Naikkan `version` di `package.json` untuk setiap rilis, misalnya `1.1.1` menjadi `1.1.2`, lalu push tag `v1.1.2`.

Konfigurasi `publish` saat ini mengarah ke `Mixosgo/label-qr-generator`. Jika nama repository GitHub berbeda, ubah `owner` dan `repo` di `package.json` sebelum rilis pertama. Workflow `.github/workflows/release.yml` menjalankan `npm ci`, membuat installer `.exe`, portable `.exe`, file `latest.yml`, dan blockmap, lalu menerbitkannya ke GitHub Release memakai `GITHUB_TOKEN` bawaan Actions.

### Template SKU

Di layar **SKU**, pilih salah satu pola:

- **Satu SKU = 1 label**: setiap baris menjadi satu label.
- **Satu SKU × jumlah label**: masukkan beberapa SKU dan pilih 3, 10, 25, atau jumlah sampai 999. Setiap SKU membentuk blok jumlah labelnya sendiri.
- **SKU berbeda + jumlah masing-masing**: satu baris memakai format `SKU|jumlah`, misalnya `ABC-01|3` lalu `ABC-02|10`. Format tab dari Excel juga didukung.

Semua hasil template masuk ke daftar yang sama sehingga urutan, nomor label, hapus ganda, preview, Excel, dan cetak tetap bekerja seperti biasa.

Versi peramban tetap jalan. Untuk cetak langsung dari peramban, pakai `extras/agen-cetak.bat` (server HTTP lokal 127.0.0.1:9101, `/ping` dan `/print?printer=NAMA`, asal permintaan dibatasi). Tanpa itu, Cetak mengunduh .prn.

Teks SKU: satu ukuran huruf untuk semua label (terbesar yang muat, 5 pt sampai `fmx`), putus hanya di tanda hubung, baris pertama diisi penuh. Dihitung sekali di `LQ.label.prep` dan dipakai preview, TSPL, dan cetak browser.

## Printer

Browser tidak boleh membaca daftar driver. Daftar printer disimpan manual (`LQ.S.printers`), satu dipilih sebagai default dan namanya dicantumkan di petunjuk dialog cetak. Untuk daftar otomatis, ganti `LQ.printers.list` dengan provider agen lokal (mis. QZ Tray) yang mengembalikan `[{id,name}]`. Ini belum ditulis karena tidak bisa diuji di sini.

## Yang sudah diuji

- Encoder QR level H (versi 3 dan 6) didekode OpenCV dengan logo putih di tengah, di 3 dan 8 px per modul.
- Halaman cetak (PDF dari Chromium, 600 dpi) didekode OpenCV: semua QR terbaca; 9 label = 3 halaman 105 × 15 mm.
- Layar dirender di Chromium (HP dan desktop) tanpa error konsol.

## Belum diuji

- Cetak fisik di TSC DA210 (ukuran, gap, offset, kepadatan, scan hasil cetak).
- Nama menu driver TSC (bervariasi per versi) dan lebar cetak maksimum 108 mm (dari pengetahuan umum DA210, cek manual).
- Safari/Firefox (properti `zoom` pada preview).

## Pengembangan

- Tambah layar: lihat `docs/PATTERN.md`, bagian "Menambah layar".
- Ubah nilai desain: jangan edit `tokens.css`; ubah di sumber token OMS lalu salin ulang.
- Gabung satu berkas: `node scripts/build-single.mjs`.
