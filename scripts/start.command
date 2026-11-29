#!/bin/bash
cd "$(dirname "$0")/.."
if ! command -v node >/dev/null; then echo "Node.js fehlt. Bitte von https://nodejs.org installieren (LTS) und erneut starten."; read -p "Enter zum Beenden"; exit 1; fi
# Electron gilt erst als installiert, wenn path.txt existiert (sonst: „Electron failed to install correctly“)
if [ ! -f node_modules/electron/path.txt ]; then
  echo "Installiere LazyDJ (einmalig) / Installing LazyDJ (first start)…"
  rm -rf node_modules package-lock.json
  # Neuere Node-Versionen (z. B. 26) brechen die Electron-Installation ab → mit Node 22 installieren
  NODEV=$(node -p "process.versions.node.split('.')[0]")
  if [ "$NODEV" -gt 22 ]; then
    echo "Node $NODEV erkannt – installiere mit Node 22 …"
    npx -y node@22 "$(command -v npm)" install --ignore-scripts=false || true
    npx -y node@22 node_modules/electron/install.js
  else
    npm install --ignore-scripts=false || true
    node node_modules/electron/install.js
  fi
  if [ ! -f node_modules/electron/path.txt ]; then
    echo; echo "Electron-Download fehlgeschlagen (Firmennetz/VPN?). Bitte ohne VPN/im privaten WLAN erneut versuchen."
    read -p "Enter zum Beenden"; exit 1
  fi
fi
npm start
