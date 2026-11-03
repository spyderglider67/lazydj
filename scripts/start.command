#!/bin/bash
cd "$(dirname "$0")/.."
if ! command -v node >/dev/null; then echo "Node.js fehlt. Bitte von https://nodejs.org installieren (LTS) und erneut starten."; read -p "Enter zum Beenden"; exit 1; fi
if [ ! -d node_modules/electron/dist ]; then
  echo "Installiere Abi-DJ (einmalig)…"
  rm -rf node_modules package-lock.json
  npm install --ignore-scripts=false || true
  node node_modules/electron/install.js
  if [ ! -d node_modules/electron/dist ]; then
    echo; echo "Electron-Download fehlgeschlagen (Firmennetz/VPN?). Bitte ohne VPN/im privaten WLAN erneut versuchen."
    read -p "Enter zum Beenden"; exit 1
  fi
fi
npm start
