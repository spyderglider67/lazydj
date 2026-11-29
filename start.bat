@echo off
setlocal
title LazyDJ
rem ------------------------------------------------------------
rem  LazyDJ unter Windows starten / start LazyDJ on Windows
rem  Beim ersten Start wird Electron einmalig heruntergeladen.
rem  On first start Electron is downloaded once.
rem ------------------------------------------------------------
cd /d "%~dp0"
echo.
echo  LazyDJ wird gestartet / starting ...
echo  Ordner / folder: %CD%
echo.

if not exist "package.json" goto :keinpaket

where node >nul 2>nul
if errorlevel 1 goto :keinnode
for /f "delims=" %%v in ('node -v') do set "NODEV=%%v"
echo  Node.js: %NODEV%

if exist "node_modules\electron\dist\electron.exe" goto :starten

echo.
echo  Erster Start: Electron wird installiert. Das dauert 1 bis 3 Minuten ...
echo  First start: installing Electron, this takes 1 to 3 minutes ...
echo.
if exist "node_modules" rmdir /s /q "node_modules"
call npm install --ignore-scripts=false
call node "node_modules\electron\install.js"
if exist "node_modules\electron\dist\electron.exe" goto :starten

echo.
echo  Zweiter Versuch / second try with Node.js 22 ...
call npx -y node@22 "node_modules\electron\install.js"
if exist "node_modules\electron\dist\electron.exe" goto :starten

echo.
echo  FEHLER: Electron konnte nicht installiert werden.
echo  Bitte Internetverbindung pruefen, VPN trennen und start.bat erneut starten.
echo  ERROR: Electron could not be installed.
echo  Please check the internet connection, disconnect VPN and run start.bat again.
echo.
pause
exit /b 1

:starten
echo.
echo  LazyDJ startet. Dieses Fenster bitte offen lassen, solange die App laeuft.
echo  LazyDJ is starting. Please keep this window open while the app is running.
echo.
call npm start
if errorlevel 1 (
  echo.
  echo  LazyDJ wurde mit einem Fehler beendet / LazyDJ ended with an error.
  pause
)
exit /b 0

:keinpaket
echo  FEHLER: Die Datei package.json fehlt in diesem Ordner.
echo  Bitte die ZIP-Datei zuerst komplett entpacken: Rechtsklick, dann "Alle extrahieren".
echo  ERROR: package.json is missing. Unzip the whole ZIP first: right-click, "Extract All".
echo  Danach / then: double-click start.bat in the extracted folder.
echo.
pause
exit /b 1

:keinnode
echo  FEHLER: Node.js ist nicht installiert oder noch nicht aktiv.
echo  1. https://nodejs.org oeffnen und die Version LTS installieren.
echo  2. Danach einmal ab- und wieder anmelden oder den PC neu starten.
echo  3. start.bat erneut doppelklicken.
echo  ERROR: Node.js is not installed. Install the LTS version from https://nodejs.org,
echo  sign out and in again or restart the PC, then double-click start.bat again.
echo.
pause
exit /b 1
