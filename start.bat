@echo off
setlocal
title Abi-DJ
rem ------------------------------------------------------------
rem  Abi-DJ unter Windows starten
rem  Beim ersten Start wird Electron einmalig heruntergeladen.
rem ------------------------------------------------------------
cd /d "%~dp0"
echo.
echo  Abi-DJ wird gestartet ...
echo  Ordner: %CD%
echo.

if not exist "package.json" goto :keinpaket

where node >nul 2>nul
if errorlevel 1 goto :keinnode
for /f "delims=" %%v in ('node -v') do set "NODEV=%%v"
echo  Node.js gefunden: %NODEV%

if exist "node_modules\electron\dist\electron.exe" goto :starten

echo.
echo  Erster Start: Electron wird installiert. Das dauert 1 bis 3 Minuten ...
echo.
if exist "node_modules" rmdir /s /q "node_modules"
call npm install --ignore-scripts=false
call node "node_modules\electron\install.js"
if exist "node_modules\electron\dist\electron.exe" goto :starten

echo.
echo  Zweiter Versuch mit Node.js 22 ...
call npx -y node@22 "node_modules\electron\install.js"
if exist "node_modules\electron\dist\electron.exe" goto :starten

echo.
echo  FEHLER: Electron konnte nicht installiert werden.
echo  Bitte Internetverbindung pruefen, VPN trennen und start.bat erneut starten.
echo  Hilft das nicht: Bildschirmfoto dieses Fensters an Robert schicken.
echo.
pause
exit /b 1

:starten
echo.
echo  Abi-DJ startet. Dieses Fenster bitte offen lassen, solange die App laeuft.
echo.
call npm start
if errorlevel 1 (
  echo.
  echo  Abi-DJ wurde mit einem Fehler beendet - Bildschirmfoto an Robert schicken.
  pause
)
exit /b 0

:keinpaket
echo  FEHLER: Die Datei package.json fehlt in diesem Ordner.
echo  Bitte die ZIP-Datei zuerst komplett entpacken: Rechtsklick, dann "Alle extrahieren".
echo  Danach start.bat im entpackten Ordner abi-dj-app doppelklicken.
echo.
pause
exit /b 1

:keinnode
echo  FEHLER: Node.js ist nicht installiert oder noch nicht aktiv.
echo  1. https://nodejs.org oeffnen und die Version LTS installieren.
echo  2. Danach einmal ab- und wieder anmelden oder den PC neu starten.
echo  3. start.bat erneut doppelklicken.
echo.
pause
exit /b 1
