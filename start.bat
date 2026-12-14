@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js tidak ditemukan. Install Node.js LTS versi 22.13 atau lebih baru.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Dependensi belum terpasang. Menjalankan npm install...
  call npm install
  if errorlevel 1 (
    echo Pemasangan dependensi gagal.
    pause
    exit /b 1
  )
)

call npm run pm2:start
if errorlevel 1 (
  echo Gagal menjalankan aplikasi melalui PM2.
  pause
  exit /b 1
)

start "" "http://127.0.0.1:3000"
echo Aplikasi Sistem Qurban Alanwar sudah berjalan di http://127.0.0.1:3000
timeout /t 3 /nobreak >nul
