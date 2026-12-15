# Arah seni dan gerak ATK-sku 2.0

Dasar: `DESIGN.md`, `THOUGHT-OF-UI.md`, `THOUGHT-OF-UX.md` (editorial berani, tenang di titik kerja).

## Pernyataan
Kertas termal, tinta, dan satu cap merah. Aplikasi ini mencetak stiker, jadi bahasanya diambil dari stiker: kertas hangat, tinta pekat, gulungan, stempel. Ekspresif di titik perhatian (judul layar, panel cetak, status), tenang di titik kerja (daftar SKU, form pengaturan).

## Palet (konteks, bukan palet referensi)
Mentah: tinta `#14100E` … `#8F847C`, kertas `#FBF8F1` … `#D6CDBA`, merah sinyal `#ED1E24` (dari logo), blush, kraft, hijau oksida. Peran semantik di `css/tokens.css` (canvas, surface, surface-2, sunken, tx/tx-2/tx-3, line, action, sel, ok/warn/bad + bg, f-* untuk panel fitur).
- Aksi = tinta (terang) / kertas (gelap). **Bukan merah.**
- Merah hanya: logo, kata sorot di judul Ordura, stempel/stiker, dan bahaya (selalu dengan ikon + kata, memakai merah tua `#A50F15`, bukan merah merek).
- Panel fitur: blok tinta di tema terang, blok kertas di tema gelap.
- Warna per layar: SKU = kertas + komposer tinta; Cetak = panggung kraft + panel tinta; Pengaturan = kertas tenang; Panduan = kepala blush + bagian kertas.
- Kontras teks diperiksa (semua pasangan teks ≥ 4,5:1 di dua tema).

## Tipografi
Ordura (condensed, kapital) hanya untuk judul layar, pernyataan kosong/selesai/gagal, angka besar. Inter (subset Latin, 400/500/600/800, angka tabular) untuk semua teks operasional. Teks tidak pernah ditanam di gambar.

## Bentuk
Panel 32px (24px di ponsel), kartu 20, kontrol 12, chip 8. Ekor bicara (notch) hanya pada panel fitur (komposer SKU, panel cetak). Mask scallop dan arch dipakai pada adegan (stiker, jendela lengkung), tidak pada UI kerja. Tidak ada gradien ungu-biru, kaca buram, blob, atau grid kartu seragam.

## Seni (`scripts/art/`)
`shapes.mjs` = primitif domain label: `label`, `roll`, `printer` (siluet DA210), `qr`, `bars`, `stamp`, `sticker`, `scallopPath`, `archPath`, `bubble`. `scenes.mjs` = adegan: `empty`, `printing`, `done`, `offline`, `guide`, `update`, `qrcard`. `npm run art` menulis `assets/art/*.svg`, `js/ui/art.generated.js` (agar jalan dari file://) dan `css/shapes.generated.css` (mask). Warna lewat `var(--a-*)` sehingga adegan mengikuti tema.

## Gerak (`scripts/gen-motion.mjs`, `js/motion/`)
GSAP tidak dipakai (aplikasi harus offline dan tanpa dependensi). Maksud yang sama dengan WAAPI + kurva pegas CSS `linear()` hasil generator (settle, snap, thunk).

| Elemen | Gerak | Alasan |
|---|---|---|
| Penanda nav, thumb segmented | meluncur dengan pegas, bisa diinterupsi | menunjukkan tempat saat ini |
| Saklar, tombol, ikon nav | tekan menyusut, lepas memantul kecil | umpan balik sentuh |
| Judul layar | topeng naik | pergantian konteks |
| Masuk layar | berbeda per layar (samping, tirai, skala), bukan satu preset | karakter layar |
| Baris baru | geser + sorot kraft, stagger maks. 8 baris | menunjukkan apa yang baru |
| Adegan cetak | label keluar hanya saat status mengirim | gerak mengikuti proses nyata |
| Selesai | stempel mendarat (pegas berat) | penutup tugas |
| Parallax | lapisan adegan bergeser kecil mengikuti pointer, berinersia | kedalaman; mati di layar sentuh |
| Toast, kartu update | naik dengan pegas | muncul dari bawah |

Aturan: hanya `transform`/`opacity` (kecuali clip-path pada tirai panggung), tidak ada gerak berulang selamanya (kecuali selama mengirim), `prefers-reduced-motion` menghapus gerak dan menyisakan perubahan warna/teks.

## Dikecualikan dengan sadar
- Daftar SKU memakai monospasi dan tanpa dekorasi (mode operasional).
- Pratinjau label selalu kertas putih (itu benda fisik).
