<div align="center">

<table width="100%">
<tr>
<td width="25%" align="center" valign="middle" bgcolor="#183D2B">
<br>
<img src="public/assets/LogoMasjid1.png" width="125" alt="Logo Masjid Jami' Al Anwar">
<br><br>
</td>
<td width="75%" align="left" valign="middle" bgcolor="#183D2B">

<h1><font color="#FFFFFF">SISTEM QURBAN</font></h1>

<h3><font color="#DCEBDD">MASJID JAMI' AL ANWAR</font></h3>

<p><font color="#FFFFFF">Aplikasi Pengelolaan Kartu dan Data Qurban</font></p>

<img src="https://img.shields.io/badge/HTML5-FFFFFF?style=flat-square&logo=html5&logoColor=E34F26">
<img src="https://img.shields.io/badge/CSS3-FFFFFF?style=flat-square&logo=css3&logoColor=1572B6">
<img src="https://img.shields.io/badge/JavaScript-FFFFFF?style=flat-square&logo=javascript&logoColor=F7DF1E">
<img src="https://img.shields.io/badge/Node.js-FFFFFF?style=flat-square&logo=nodedotjs&logoColor=339933">
<img src="https://img.shields.io/badge/SQLite-FFFFFF?style=flat-square&logo=sqlite&logoColor=003B57">
<img src="https://img.shields.io/badge/GSAP-FFFFFF?style=flat-square&logo=greensock&logoColor=88CE02">
<img src="https://img.shields.io/badge/PM2-FFFFFF?style=flat-square&logo=pm2&logoColor=2B6CB0">

</td>
</tr>
</table>

</div>

---

## Tentang Aplikasi

Sistem Qurban Masjid Jami' Al Anwar merupakan aplikasi internal untuk membantu panitia dalam mengelola kartu qurban, data penerima, data pengurban, hingga pembuatan laporan.

Aplikasi berjalan sepenuhnya secara offline tanpa membutuhkan koneksi internet. Seluruh data tersimpan secara lokal pada laptop masjid menggunakan database SQLite.

## Fitur Aplikasi

| Fitur | Keterangan |
|:--|:--|
| Cetak Kartu | Membuat kartu qurban dengan penomoran otomatis |
| Scan & Daftar | Memindai kode kartu dan mencatat data penerima serta pengurban |
| Manajemen Qurban | Mencari, memfilter, mengedit, dan mengelola data |
| Dashboard | Menampilkan statistik kartu, uang potong, dan status pengambilan |
| Backup & Restore | Membuat dan memulihkan cadangan database |
| Laporan | Mengunduh laporan PDF dan Excel |
| Dark & Light Mode | Mengganti tema tampilan |
| Manajemen Profil | Mengatur identitas dan foto profil panitia |

## Tech Stack

| Teknologi | Fungsi |
|:--|:--|
| HTML5 | Struktur halaman aplikasi |
| CSS3 | Desain antarmuka dan responsivitas |
| JavaScript | Logika dan interaksi aplikasi |
| Node.js | Runtime dan server aplikasi |
| SQLite | Penyimpanan database lokal |
| GSAP | Animasi antarmuka |
| ScrollTrigger | Animasi berdasarkan posisi scroll |
| PM2 | Manajemen proses server |
| npm | Manajemen dependencies |

## Tools Pengembangan

| Tools | Penggunaan |
|:--|:--|
| Visual Studio Code | Editor kode |
| PowerShell | Menjalankan perintah aplikasi |
| Git | Version control |
| Microsoft Edge | Browser utama |
| Google Chrome | Browser alternatif |

## Antarmuka Aplikasi

Aplikasi menggunakan desain responsif dengan kombinasi warna hijau tua dan putih.

Komponen antarmuka meliputi:

- Splash screen menggunakan gambar lokal `public/assets/loading-screen-alanwar.png`.
- Logo masjid pada header dan kartu cetak.
- Halaman login dengan tema hijau tua.
- Menu profil dan pengaturan akun panitia.
- Mode terang dan gelap dengan preferensi tersimpan.
- Animasi GSAP dan ScrollTrigger dari file lokal.
- Efek parallax pada elemen antarmuka.
- Dukungan aksesibilitas `prefers-reduced-motion`.

Seluruh aset visual dan library animasi disimpan secara lokal. Aplikasi tidak bergantung pada CDN maupun layanan eksternal.

## Persyaratan Sistem

| Komponen | Persyaratan |
|:--|:--|
| Operating System | Windows 10 / 11 |
| Node.js | 22.13 LTS atau lebih baru |
| Browser | Microsoft Edge / Google Chrome |
| Process Manager | PM2 |

## Instalasi

**1. Buka folder proyek**

Buka folder aplikasi melalui Visual Studio Code atau PowerShell.

**2. Instal dependencies**

```powershell
npm install
```

**3. Jalankan aplikasi**

```powershell
start.bat
```

Alternatif menjalankan melalui PM2:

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
| `npm run pm2:restart` | Memulai ulang aplikasi |
| `npm run pm2:stop` | Menghentikan aplikasi |
| `npm run pm2:logs` | Melihat log aplikasi |
| `npm run check` | Memeriksa sintaks aplikasi |

## Alur Penggunaan

1. **Cetak Kartu**

   Pilih jenis, tahun, dan jumlah kartu. Nomor kartu akan dilanjutkan secara otomatis.

2. **Scan & Daftar**

   Scan atau masukkan kode kartu beserta tahun, kemudian lengkapi data penerima dan nama pengurban.

3. **Daftar Qurban**

   Cari data berdasarkan kode kartu, nama, atau nomor telepon. Panitia dapat melakukan pencarian, filter, pengeditan, dan pengosongan kartu.

4. **Dashboard**

   Pantau jumlah kartu, total uang potong, status pengambilan, dan syarat qurban.

5. **Backup**

   Buat cadangan database atau pulihkan data sebelumnya.

QR Code hanya menyimpan kode kartu. Tahun harus dipilih atau dimasukkan saat pemindaian karena kombinasi kode dan tahun menjadi identitas unik.

## Backup dan Restore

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

### Pemulihan Manual

Hentikan aplikasi terlebih dahulu:

```powershell
npm run pm2:stop
```

Salin file backup `.sqlite` ke:

```text
data/qurban.sqlite
```

Jika masih ada file `data/qurban.sqlite-wal` lama, pindahkan atau salin terlebih dahulu agar tidak tercampur dengan database hasil pemulihan.

Jalankan kembali aplikasi:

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

> **Penting:** Jangan menghapus atau menyalin file database ketika aplikasi sedang berjalan. Gunakan fitur Backup & Restore atau hentikan PM2 terlebih dahulu.

## Laporan

Pada halaman Daftar Qurban, panitia dapat menggunakan filter sebelum mengunduh laporan.

| Format | Keterangan |
|:--|:--|
| PDF | Laporan ukuran A4 Landscape |
| Excel | Spreadsheet `.xlsx` |

Laporan dilengkapi total data pada bagian bawah. Nomor telepon dipertahankan sebagai teks dan nama sapi ditampilkan secara berurutan ke bawah.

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

<img src="public/assets/LogoMasjid1.png" width="55" alt="Logo Masjid Jami' Al Anwar">

**MASJID JAMI' AL ANWAR**

Sistem Informasi Pengelolaan Qurban

<sub>Local Application | Offline Database | Windows</sub>

</div>
