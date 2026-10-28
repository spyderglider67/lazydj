// Zeigt Fehler sichtbar im Fenster an (statt still abzubrechen)
(function () {
  function show(msg) {
    let b = document.getElementById('errbar');
    if (!b) { b = document.createElement('div'); b.id = 'errbar'; b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:999;background:#b00020;color:#fff;font:12px/1.4 monospace;padding:6px 10px;white-space:pre-wrap;cursor:pointer'; b.title = 'Klicken zum Schließen'; b.onclick = () => b.remove(); (document.body || document.documentElement).appendChild(b); }
    b.textContent = (b.textContent ? b.textContent + '\n' : 'Fehler – bitte Screenshot an den Entwickler:\n') + msg;
  }
  window.addEventListener('error', e => show(`${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`));
  window.addEventListener('unhandledrejection', e => show('Promise: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)));
})();
