@echo off
rem Abi-DJ unter Windows starten (beim ersten Mal wird Electron installiert)
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js fehlt. Bitte von https://nodejs.org die LTS-Version installieren. & pause & exit /b 1)
if not exist "node_modules\electron\dist\electron.exe" (
  echo Installiere Abi-DJ (einmalig) ...
  if exist node_modules rmdir /s /q node_modules
  call npm install --ignore-scripts=false
  call node node_modules\electron\install.js
)
if not exist "node_modules\electron\dist\electron.exe" (echo Electron-Download fehlgeschlagen - bitte ohne VPN erneut versuchen. & pause & exit /b 1)
call npm start
