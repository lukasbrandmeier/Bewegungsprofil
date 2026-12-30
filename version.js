// node version.js: schreibt die Prüfsumme aller App-Dateien in sw.js, damit das iPhone Änderungen erkennt
const fs = require('fs'), path = require('path'), pfad = path.join(__dirname, 'sw.js');
const sw = fs.readFileSync(pfad, 'utf8'), liste = [...sw.match(/DATEIEN = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1] === './' ? 'index.html' : m[1]);
const h = require('crypto').createHash('sha256').update(sw.replace(/VERSION = '[^']*'/, '')); for (const d of liste) h.update(fs.readFileSync(path.join(__dirname, d)));
const soll = h.digest('hex').slice(0, 12), ist = sw.match(/VERSION = '([^']*)'/)[1];
if (require.main === module) { fs.writeFileSync(pfad, sw.replace(/VERSION = '[^']*'/, `VERSION = '${soll}'`)); console.log(soll); }
module.exports = { soll, ist };
