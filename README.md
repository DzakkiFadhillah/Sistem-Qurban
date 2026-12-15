<!-- HEADER -->

<div align="center">

<img src="public/assets/LogoMasjid1.png" width="105" alt="Logo Masjid Jami' Al Anwar">

# SISTEM QURBAN
### MASJID JAMI' AL ANWAR

Aplikasi Pengelolaan Kartu dan Data Qurban

<br>

![Local Application](https://img.shields.io/badge/APP-LOCAL-244B36?style=flat-square)
![Database](https://img.shields.io/badge/DATABASE-SQLITE-536B52?style=flat-square)
![Platform](https://img.shields.io/badge/PLATFORM-WINDOWS-244B36?style=flat-square)

</div>

---

## Tentang Aplikasi

Sistem Qurban Masjid Jami' Al Anwar merupakan aplikasi internal untuk membantu panitia dalam mengelola kartu qurban, data penerima, data pengurban, hingga pembuatan laporan.

Aplikasi berjalan sepenuhnya secara offline tanpa membutuhkan koneksi internet. Seluruh data tersimpan secara lokal pada laptop masjid menggunakan database SQLite.

## Fitur Utama

| Fitur | Keterangan |
|:--|:--|
| Cetak Kartu | Membuat kartu qurban dengan penomoran otomatis |
| Scan & Daftar | Memindai kode kartu dan mencatat data penerima serta pengurban |
| Manajemen Qurban | Mencari, memfilter, mengedit, dan mengelola data |
| Dashboard | Menampilkan statistik kartu, uang potong, dan status pengambilan |
| Backup & Restore | Melindungi dan memulihkan database |
| Laporan | Mengunduh laporan dalam format PDF dan Excel |
| Dark & Light Mode | Mengganti tema tampilan |
| Manajemen Profil | Mengatur identitas dan foto profil panitia |

## Antarmuka Aplikasi

Aplikasi menggunakan desain responsif dengan kombinasi warna hijau tua dan putih.

Beberapa komponen antarmuka yang tersedia:

- Splash screen menggunakan aset gambar lokal.
- Halaman login dengan latar hijau tua.
- Header dengan identitas masjid dan menu profil.
- Animasi GSAP dan ScrollTrigger.
- Efek parallax pada elemen antarmuka.
- Dukungan aksesibilitas `prefers-reduced-motion`.
- Tampilan responsif untuk desktop dan perangkat mobile.

Seluruh aset visual dan library animasi disimpan secara lokal. Tidak ada ketergantungan pada CDN maupun layanan eksternal.

## Tech Stack

| Teknologi | Penggunaan |
|:--|:--|
| JavaScript | Logika aplikasi |
| HTML5 | Struktur halaman |
| CSS3 | Styling dan responsivitas |
| Node.js | Runtime aplikasi |
| SQLite | Database lokal |
| GSAP | Animasi antarmuka |
| ScrollTrigger | Animasi berbasis scroll |
| PM2 | Manajemen proses server |

## Persyaratan Sistem

| Komponen | Minimum |
|:--|:--|
| Operating System | Windows 10 / 11 |
| Node.js | 22.13 LTS atau lebih baru |
| Browser | Microsoft Edge / Google Chrome |
| Process Manager | PM2 |

## Instalasi

**1. Buka folder proyek**

Buka folder aplikasi melalui VS Code atau PowerShell.

**2. Instal dependencies**

```powershell
npm install
```

**3. Jalankan aplikasi**

```powershell
start.bat
```

Alternatif menggunakan PM2:

```powershell
npm run pm2:start
```

**4. Akses aplikasi**

```text
http://127.0.0.1:3000
```

Pada penggunaan pertama, buat username dan password panitia dengan minimal 12 karakter.

## Perintah Aplikasi

| Perintah | Fungsi |
|:--|:--|
| `npm run pm2:start` | Menjalankan aplikasi |
| `npm run pm2:status` | Memeriksa status aplikasi |
| `npm run pm2:restart` | Restart aplikasi |
| `npm run pm2:stop` | Menghentikan aplikasi |
| `npm run pm2:logs` | Melihat log aplikasi |
| `npm run check` | Memeriksa sintaks aplikasi |

## Alur Penggunaan

1. **Cetak Kartu** — Tentukan jenis, tahun, dan jumlah kartu. Nomor kartu dilanjutkan otomatis.
2. **Scan & Daftar** — Scan atau masukkan kode kartu dan tahun, kemudian lengkapi data penerima serta pengurban.
3. **Daftar Qurban** — Cari data berdasarkan kode, nama, atau nomor telepon. Data juga dapat diedit dan difilter.
4. **Dashboard** — Pantau jumlah kartu, total uang potong, status pengambilan, dan syarat qurban.
5. **Backup** — Buat cadangan database atau pulihkan data sebelumnya.

> QR Code hanya menyimpan kode kartu. Tahun harus dipilih atau dimasukkan saat pemindaian karena kombinasi kode dan tahun menjadi identitas unik.

## Backup & Restore

### Backup Otomatis

- Backup dibuat otomatis setiap 30 menit.
- File tersimpan di folder `backups`.
- Backup otomatis dan manual yang berusia lebih dari 30 hari dibersihkan secara otomatis.
- Backup manual dapat dibuat melalui menu Backup.

### Pemulihan Database

1. Buka menu Backup.
2. Pilih file backup yang tersedia.
3. Klik Pulihkan dan setujui konfirmasi.
4. Sistem membuat backup pengaman database saat ini dengan nama `backup-manual-pre-restore-*.sqlite`.
5. Aplikasi melakukan restart dan menggunakan database yang dipilih.
6. Jika browser tidak terbuka otomatis, akses kembali `http://127.0.0.1:3000`.

**Pemulihan manual melalui PowerShell:**

```powershell
npm run pm2:stop
```

Salin file backup `.sqlite` ke:

```text
data/qurban.sqlite
```

Jika masih ada file `data/qurban.sqlite-wal` lama, pindahkan atau salin terlebih dahulu agar tidak tercampur dengan database hasil pemulihan.

Kemudian jalankan kembali:

```powershell
npm run pm2:start
```

## Struktur Data

| Lokasi | Keterangan |
|:--|:--|
| `data/qurban.sqlite` | Database utama |
| `data/qurban.sqlite-wal` | Write-Ahead Log SQLite |
| `data/qurban.sqlite-shm` | Shared Memory SQLite |
| `data/session-secret` | Kunci sesi aplikasi |
| `backups/` | Penyimpanan file backup |
| `src/content/syarat-qurban.json` | Konfigurasi syarat qurban |

> **Penting:** Jangan menghapus atau menyalin database ketika aplikasi sedang berjalan. Gunakan fitur Backup & Restore atau hentikan PM2 terlebih dahulu.

## Laporan

Pada halaman Daftar Qurban, gunakan filter sesuai kebutuhan sebelum mengunduh laporan.

| Format | Keterangan |
|:--|:--|
| PDF | Laporan ukuran A4 Landscape |
| Excel | Spreadsheet `.xlsx` |

Laporan dilengkapi total data pada bagian bawah, nomor telepon yang dipertahankan sebagai teks, serta nama sapi yang ditampilkan secara berurutan ke bawah.

## Pemeliharaan

Memeriksa sintaks aplikasi:

```powershell
npm run check
```

Memeriksa status server:

```powershell
npm run pm2:status
```

---

<div align="center">

<img src="public/assets/LogoMasjid1.png" width="55" alt="Logo Masjid">

**MASJID JAMI' AL ANWAR**

Sistem Informasi Pengelolaan Qurban

<sub>Local Application · Offline Database · Windows</sub>

</div>
