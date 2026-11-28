# 🌸 Saku Mahasiswa — Catatan Keuangan

Aplikasi web pencatatan keuangan pribadi dengan tema **merah & hitam**, desain **minimalis, lucu, elegan, dan bersih**. Tidak perlu server, tidak perlu instalasi, dan tidak perlu build step.

## ✨ Fitur

- **Catat pemasukan & pengeluaran** dengan judul, kategori, jumlah (Rupiah), tanggal, dan catatan opsional
- **Ringkasan saldo** otomatis: total saldo, total pemasukan, total pengeluaran
- **Kategori siap pakai** dengan ikon lucu (Makanan, Transportasi, Belanja, Tagihan, Gaji, Bonus, dst.)
- **Filter** (Semua / Pemasukan / Pengeluaran) dan **pencarian** cepat
- **Hapus** catatan per item atau kosongkan semua (dengan konfirmasi)
- **Ekspor CSV** untuk dibuka di Excel / Google Sheets
- **Penyimpanan lokal** (`localStorage`) — data tetap ada saat halaman dibuka lagi, tidak dikirim ke mana pun
- **Responsif** di HP dan desktop, ramah aksesibilitas (label, fokus, kontras), hormati `prefers-reduced-motion`

### 🏦 Menabung (halaman `tabungan.html`, di halaman terpisah)
- Buat **tujuan tabungan** dengan target & tanggal target
- **Setor / tarik dana** dengan riwayat per tujuan
- **Progres bar**, persentase, sisa dana, estimasi kekurangan per hari sampai target
- Ringkasan total terkumpul, total target, progres keseluruhan
- Perayaan "Target tercapai!" saat dana mencukupi

**Navigasi** antar halaman lewat menu di header: 📒 Catatan · 🏦 Menabung.

## 🚀 Cara menjalankan

Cukup buka file `index.html` di browser. Tidak perlu Node, Python, atau server apa pun.

Opsional, jalankan sebagai server lokal, misalnya:

```powershell
# PowerShell — kalau Python tersedia
python -m http.server 8000
# lalu buka http://localhost:8000
```

## 📲 Install ke HP (PWA)

Aplikasi ini **PWA** (Progressive Web App): bisa **di-install ke HP** & dibuka offline sebagian.

### Cara paling mudah: GitHub Pages
1. Push folder `saku-margi/` ke repo GitHub (root repo; `.nojekyll` sudah disertakan)
2. Aktifkan **GitHub Pages** → source **root `/`**; **HTTPS otomatis** `https://NAMA.github.io/REPO/`
3. Buka di **Chrome Android** → **⋮ → Instal aplikasi / Tambah ke layar utama**; atau **iOS Safari → Bagikan → Tambah ke Layar Utama**

PWA butuh **HTTPS** (GitHub Pages ok) atau `http://localhost`. `file://` bisa buka, tapi **service worker tidak aktif** (tidak bisa install/offline).

### Isi PWA
- `manifest.webmanifest` — nama `Saku Mahasiswa`, `display: standalone`, `start_url ./index.html`, `scope ./`, `theme_color #E0243B`, `background_color #FAF7F8`, ikon `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `logo.svg`
- `sw.js` — service worker: pre-cache aset inti, *network-first* halaman + *cache-first* aset, fallback offline; sumber luar (mis. Google Fonts) lewat jaringan
- `pwa.js` — `navigator.serviceWorker.register('sw.js')`
- `apple-touch-icon.png` + meta `apple-mobile-web-app-*` untuk iOS; `mobile-web-app-capable`
- `.nojekyll` untuk GitHub Pages

### Catatan
- **Android Chrome** muncul prompt *install*; **iOS** tanpa prompt otomatis
- **Data `localStorage`** tersimpan per *origin*; saat pindah ke URL GitHub Pages, data lokal lama tidak ikut; gunakan **Ekspor CSV** untuk cadangkan
- Setelah update, service worker memperbarui cache (`saku-mahasiswa-v1`)

## 📁 Struktur

```
saku-margi/
├── index.html     # halaman Catatan (pemasukan/pengeluaran)
├── tabungan.html  # halaman Menabung
├── styles.css     # tema merah & hitam, tipografi, komponen (dipakai semua halaman)
├── common.js      # utilitas bersama (format, storage, toast)
├── app.js         # logika halaman Catatan
├── tabungan.js    # logika halaman Menabung
├── logo.svg       # logo (bulat) + favicon
├── manifest.webmanifest  # PWA manifest
├── sw.js          # service worker (offline + install)
├── pwa.js         # daftar service worker
├── icon-192.png   # ikon PWA 192
├── icon-512.png   # ikon PWA 512
├── icon-maskable-512.png  # ikon PWA maskable
├── apple-touch-icon.png   # ikon iOS
├── .nojekyll      # GitHub Pages
└── README.md
```

## 🎨 Palet warna

| Peran | Warna |
|---|---|
| Merah utama | `#E0243B` |
| Merah gelap | `#C41730` / `#9C1125` |
| Merah lembut | `#FFDFE4` / `#FFF1F3` |
| Hitam (teks) | `#141013` |
| Latar | `#FAF7F8` |
| Pemasukan | `#2E9E6E` |
| Pengeluaran | `#C41730` |

Font: [Quicksand](https://fonts.google.com/specimen/Quicksand) (fallback sistem otomatis bila offline).

## 💾 Catatan data

Semua data disimpan di `localStorage` browser, terpisah per fitur. Menghapus data browser akan menghapus semuanya; tidak ada data yang dikirim ke server.

| Halaman | Kunci `localStorage` |
|---|---|
| Catatan | `saku-margi.transactions.v1` |
| Menabung | `saku-margi.savings.v1` |

Pada halaman Catatan, gunakan tombol **Ekspor** untuk mencadangkan ke CSV. Data dari versi lama (kunci `saku-pink.transactions.v1`) dimigrasikan otomatis saat pertama dibuka.
