// Offline-Speicher für die App auf dem Home-Bildschirm. Nach jeder Änderung an den Dateien: node version.js
const VERSION = '0971e07aff34';
const DATEIEN = ['./', 'style.css', 'analyse.js', 'beispiel.js', 'medien.js', 'koerper.js', 'karte.js', 'geraet.js', 'app.js', 'manifest.webmanifest', 'extern/jspdf.umd.min.js', 'extern/saira-latin-400-normal.woff2', 'extern/saira-latin-500-normal.woff2', 'extern/saira-latin-600-normal.woff2', 'extern/saira-condensed-latin-700-normal.woff2', 'extern/icon-180.png', 'extern/icon-192.png', 'extern/icon-512.png'];
const NAME = 'bewegungsprofil-' + VERSION;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('bewegungsprofil-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
