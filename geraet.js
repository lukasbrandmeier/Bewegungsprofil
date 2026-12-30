// Alles, was nur ohne Claude-Konto läuft: Offline-Betrieb, Aufnahmen auf dem Gerät, Dateien teilen
const Geraet = (() => {
  const app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let offen; const db = () => offen ??= new Promise((r, f) => { const q = indexedDB.open('bewegungsprofil', 1); q.onupgradeneeded = () => q.result.createObjectStore('medien'); q.onsuccess = () => r(q.result); q.onerror = () => { offen = null; f({ message: 'Der Gerätespeicher ist nicht verfügbar.' }); }; });
  const tx = async (art, f) => { const d = await db(); return new Promise((r, n) => { const t = d.transaction('medien', art), q = f(t.objectStore('medien')); t.oncomplete = () => r(q.result); t.onabort = t.onerror = () => n({ message: t.error && t.error.name === 'QuotaExceededError' ? 'Der Gerätespeicher ist voll. Alte Aufnahmen löschen.' : 'Speichern auf dem Gerät hat nicht geklappt.' }); }); };
  const urls = new Map();
  const medien = {
    async upload(blob, o) { const id = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), buf = await blob.arrayBuffer(); await tx('readwrite', s => s.put({ buf, type: (o && o.type) || blob.type }, id)); return { id }; },
    async delete(id) { await tx('readwrite', s => s.delete(id)); if (urls.has(id)) URL.revokeObjectURL(urls.get(id)); urls.delete(id); },
    async blob(id) { const x = await tx('readonly', s => s.get(id)); if (!x) throw { message: 'Aufnahme nicht gefunden.' }; return new Blob([x.buf], { type: x.type }); }
  };
  async function fuelle(wo) { for (const e of wo.querySelectorAll('[data-blob]')) { const id = e.dataset.blob; e.removeAttribute('data-blob'); try { if (!urls.has(id)) urls.set(id, URL.createObjectURL(await medien.blob(id))); e.src = urls.get(id); } catch (x) { e.replaceWith(Object.assign(document.createElement('p'), { className: 'dim kl', textContent: 'Aufnahme auf diesem Gerät nicht vorhanden.' })); } } }
  // Auf dem iPhone über das Teilen-Menü (in Dateien sichern, AirDrop), sonst als Download
  async function gib(name, data, typ) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: typ }), datei = new File([blob], name, { type: blob.type.split(';')[0] });
    if (ios && navigator.canShare && navigator.canShare({ files: [datei] })) {
      const teile = () => navigator.share({ files: [datei] }), abbruch = e => { if (e && e.name === 'AbortError') throw { code: 'declined' }; throw e; };
      try { return await teile(); } catch (e) { if (!e || e.name !== 'NotAllowedError') return abbruch(e); }
      // iOS erlaubt Teilen nur direkt nach einem Tippen. Dauert das Erstellen zu lange, fragt dieser Dialog danach.
      return new Promise((r, f) => { const d = document.createElement('dialog'); d.innerHTML = '<div class="in"><h2>Datei ist fertig</h2><div class="row"><button type="button" class="v">Sichern oder teilen</button><button type="button">Abbrechen</button></div></div>'; document.body.append(d); const [a, b] = d.querySelectorAll('button'), zu = () => { d.close(); d.remove(); }; a.onclick = () => teile().then(() => { zu(); r(); }, e => { zu(); f(e.name === 'AbortError' ? { code: 'declined' } : e); }); b.onclick = () => { zu(); f({ code: 'declined' }); }; d.oncancel = () => { d.remove(); f({ code: 'declined' }); }; d.showModal(); });
    }
    const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  }
  let bereit = false;
  async function offline(fertig) {
    if (!('serviceWorker' in navigator) || !isSecureContext || location.protocol === 'file:') return;
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
    try { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; bereit = true; fertig(); } catch (e) { }
  }
  return { app, ios, medien, fuelle, gib, offline, bereit: () => bereit };
})();
