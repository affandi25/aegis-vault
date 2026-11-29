@echo off
echo ===================================================
echo   Menyalakan AegisVault (Backend + Frontend)
echo ===================================================

:: 1. Buka Backend di window baru
start "AegisVault - Backend FastAPI" cmd /k "cd backend && python -m uvicorn app.main:app --reload --port 8000"

:: 2. Buka Frontend di window utama
echo Backend menyala di http://127.0.0.1:8000
echo Membuka Frontend di http://localhost:5173 ...
cd frontend && npm run dev
