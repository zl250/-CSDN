@echo off
chcp 65001 >nul
title ZX-CSDN Starter

netstat -ano | findstr ":3000" | findstr "LISTENING" >nul
if %errorlevel%==0 (
  echo [OK] Server is already running.
) else (
  echo [..] Starting server, please keep the minimized window open...
  cd /d "%~dp0backend"
  start "ZX-CSDN-Server" /min cmd /k "node server.js"
  timeout /t 3 /nobreak >nul
)

start "" "http://localhost:3000"
exit
