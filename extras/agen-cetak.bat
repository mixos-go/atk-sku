@echo off
title Agen Cetak Label
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0agen-cetak.ps1"
echo.
echo Agen berhenti. Tekan tombol apa saja untuk menutup.
pause >nul
