// Alle Tests nacheinander ausführen: npm test
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort();
let bad = 0; const t0 = Date.now();
for (const f of files) { const r = spawnSync(process.execPath, [path.join(__dirname, f)], { stdio: 'inherit', timeout: 300000 }); if (r.status !== 0) { bad++; console.log(`  ✗✗ ${f} fehlgeschlagen`); } console.log(''); }
console.log(bad ? `❌ ${bad} von ${files.length} Testdateien fehlgeschlagen` : `✅ Alle ${files.length} Testdateien bestanden (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
process.exit(bad ? 1 : 0);
