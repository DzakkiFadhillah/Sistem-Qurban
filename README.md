# Sistem Qurban Masjid Jami' Al Anwar

Aplikasi internal lokal untuk pencatatan kartu qurban. Aplikasi berjalan sepenuhnya tanpa internet dan menyimpan data pada laptop masjid.

Logo masjid tersimpan lokal di `public/assets/LogoMasjid1.png` dan dipakai pada header serta kartu cetak.

Animasi antarmuka memakai GSAP dan ScrollTrigger dari file lokal di `public/vendor`. Tidak ada layanan animasi atau CDN yang memerlukan internet.

Saat aplikasi dibuka, layar pembuka memakai gambar lokal `public/assets/loading-screen-alanwar.png`. Judul dirender sebagai teks dengan font serif lokal untuk menjaga ketajaman; di ponsel, susunan teks dan gambar menyesuaikan ukuran layar. Layar login memakai latar hijau tua dengan kartu yang mengikuti tema, serta placeholder nama dan kata sandi yang jelas.

Ikon matahari/bulan dan profil berada di sisi kanan header. Ikon tema mengganti mode terang/gelap dan menyimpan pilihan di browser. Menu profil menampilkan identitas panitia, menyediakan pilihan foto profil, halaman ganti kata sandi, dan tombol keluar. Foto profil dipotong menjadi avatar kecil dan hanya disimpan di penyimpanan browser pada laptop tersebut; foto bukan bagian dari database dan tidak ikut tercakup dalam backup.

Animasi pembuka, login, dashboard, dan efek parallax menggunakan GSAP lokal. Animasi menghormati pengaturan aksesibilitas reduced motion pada sistem.

## Persyaratan

- Windows 10 atau Windows 11
- Node.js 22.13 LTS atau lebih baru
- Browser Microsoft Edge atau Google Chrome
- PM2 digunakan oleh aplikasi untuk menjaga server tetap hidup

## Instalasi

1. Buka folder aplikasi di VS Code atau PowerShell.
2. Jalankan:

```powershell
npm install
```

3. Jalankan aplikasi sekali dengan:

```powershell
start.bat
```

Atau jalankan manual:

```powershell
npm run pm2:start
```

Buka `http://127.0.0.1:3000`.

Pada pembukaan pertama, buat nama pengguna dan kata sandi panitia minimal 12 karakter.

## Menjalankan dan Menghentikan

- Jalankan: `start.bat`
- Jalankan melalui PM2: `npm run pm2:start`
- Cek status: `npm run pm2:status`
- Restart: `npm run pm2:restart`
- Hentikan: `npm run pm2:stop`
- Lihat log: `npm run pm2:logs`

## Alur Penggunaan

1. **Cetak Kartu**: pilih jenis, tahun, dan jumlah kartu. Nomor dilanjutkan otomatis.
2. **Scan & Daftar**: isi/scan kode kartu dan tahun, lalu isi data penerima dan nama pengurban.
3. **Daftar Qurban**: cari kode/nama/telepon, filter data, edit, atau kosongkan kartu.
4. **Dashboard**: lihat jumlah kartu, total uang potong, status pengambilan, dan syarat qurban.
5. **Backup**: buat backup manual atau pulihkan backup yang tersedia.

QR kartu hanya berisi kode. Pilih atau masukkan tahun saat memindai karena kombinasi kode dan tahun unik.

## Backup Otomatis

- Sistem membuat backup otomatis setiap 30 menit.
- File disimpan di folder `backups`.
- Backup otomatis dan manual lebih lama dari 30 hari dibersihkan otomatis.
- Backup manual dapat dibuat dari menu **Backup**.

## Memulihkan Data

1. Buka menu **Backup**.
2. Pilih file backup pada daftar.
3. Klik **Pulihkan** dan setujui konfirmasi.
4. Sistem menyimpan database saat ini sebagai backup pengaman dengan nama `backup-manual-pre-restore-*.sqlite`.
5. Sistem restart dan memakai database dari file yang dipilih.
6. Jika aplikasi tidak otomatis terbuka, buka `http://127.0.0.1:3000`.

Pemulihan manual alternatif:

1. Hentikan aplikasi dengan `npm run pm2:stop`.
2. Salin backup `.sqlite` yang dipilih ke `data/qurban.sqlite` sebagai pengganti database lama.
3. Pindahkan atau salin juga `data/qurban.sqlite-wal` lama jika masih ada; aplikasi akan membuat ulang WAL saat dijalankan.
4. Jalankan `npm run pm2:start`.

## Struktur Data

- `data/qurban.sqlite`: database aktif.
- `data/qurban.sqlite-wal` dan `data/qurban.sqlite-shm`: file WAL SQLite saat aplikasi berjalan.
- `data/session-secret`: kunci sesi.
- `backups`: file backup.
- `src/content/syarat-qurban.json`: syarat qurban yang dapat diedit.

Jangan menghapus atau menyalin file database saat aplikasi aktif. Gunakan fitur backup/pemulihan atau hentikan PM2 terlebih dahulu.

## Laporan

Pada **Daftar Qurban**, gunakan filter lalu klik:

- **Unduh PDF** untuk laporan A4 landscape.
- **Unduh Excel** untuk spreadsheet `.xlsx`.

Nomor telepon disimpan sebagai teks, nama sapi ditampilkan berurutan ke bawah, dan laporan memuat total di bagian bawah.

## Pemeliharaan

Periksa sintaks aplikasi:

```powershell
npm run check
```

Periksa status proses:

```powershell
npm run pm2:status
```
