@echo off
setlocal
title AegisVault - Docker Launcher

echo ===================================================
echo   Menyalakan AegisVault (Docker Compose)
echo ===================================================
echo.

:: 1. Pastikan Docker Desktop sudah berjalan
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Desktop belum aktif atau belum terpasang!
    echo Silakan buka Docker Desktop terlebih dahulu, tunggu hingga status Running, lalu jalankan ulang start.bat.
    echo.
    pause
    exit /b 1
)

:: 2. Jika baru clone dan file .env belum ada, buat otomatis dari .env.example dengan JWT_SECRET acak
if not exist ".env" (
    if not exist ".env.example" (
        echo [ERROR] File .env.example tidak ditemukan.
        pause
        exit /b 1
    )
    echo [INFO] File .env belum ditemukan. Membuat .env baru dengan JWT_SECRET acak...
    powershell -NoProfile -Command "$secret = ([guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')); (Get-Content '.env.example') -replace 'JWT_SECRET=ganti-dengan-nilai-acak-panjang', ('JWT_SECRET=' + $secret) | Set-Content '.env' -Encoding ASCII"
    echo [OK] File .env berhasil dibuat. Jika ingin memakai database cloud Neon, isi DATABASE_URL di .env.
    echo.
)

:: 3. Build dan jalankan seluruh container (db, backend, frontend)
echo [INFO] Membangun dan menyalakan container AegisVault...
docker compose up -d --build
if errorlevel 1 (
    echo.
    echo [ERROR] Gagal menjalankan container Docker. Periksa pesan error di atas.
    pause
    exit /b 1
)

echo.
echo ===================================================
echo   AegisVault BERHASIL BERJALAN!
echo   - Frontend Web : http://localhost:5173
echo   - Backend API  : http://127.0.0.1:8000/docs
echo.
echo   Untuk mematikan server, jalankan:
echo   docker compose down
echo ===================================================
echo.
pause
