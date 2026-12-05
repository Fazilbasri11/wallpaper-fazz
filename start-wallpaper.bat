@echo off
title Fazz Deskboard Server
cd /d "%~dp0"
echo Menjalankan Fazz Deskboard di http://127.0.0.1:4173 ...
echo Tekan Ctrl+C untuk berhenti.
node server.mjs
pause
