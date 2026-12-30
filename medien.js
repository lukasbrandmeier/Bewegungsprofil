// Zähler für das Seithüpfen und Videolabor (Zeitlupe, Einzelbild, Clip ohne Ton)
const Medien = (() => {
  const $ = id => document.getElementById(id);
  // Ton: „playback“ sorgt dafür, dass das iPhone auch im Lautlos-Modus piept. ton() muss direkt aus einem Tippen kommen.
  let ac; const art = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) { } };
  function ton() { try { art('playback'); if (!ac || ac.state === 'closed') ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => { }); } catch (e) { } }
  function tonAus() { const c = ac; setTimeout(() => { if (hop) return; if (c && c.state === 'running') c.suspend().catch(() => { }); art('auto'); }, 700); }
  const piep = (hz, ms = 140) => { try { if (!ac) return; if (ac.state !== 'running') ac.resume().catch(() => { }); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime, e = t + ms / 1000; o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .008); g.gain.setValueAtTime(.9, e - .02); g.gain.linearRampToValueAtTime(0, e); o.connect(g).connect(ac.destination); o.start(t); o.stop(e); } catch (e) { } };

  // Dialoge wachsen aus dem Knopf, der sie geöffnet hat, und schließen dorthin zurück
  let klick = [innerWidth / 2, innerHeight / 2]; addEventListener('click', e => { if (e.clientX || e.clientY) klick = [e.clientX, e.clientY]; }, true);
  const zeig = d => { d.showModal(); d.style.transformOrigin = `${klick[0] - d.offsetLeft}px ${klick[1] - d.offsetTop}px`; };
  const puls = e => { if (!e) return; e.classList.remove('puls'); void e.offsetWidth; e.classList.add('puls'); e.addEventListener('animationend', () => e.classList.remove('puls'), { once: true }); };

  // ---------- Zähler und Stoppuhr ----------
  // runde: 30 s, tippen zählt. stopp: Zeit bis zum Ziel, tippen beendet. zahl: ohne Zeitgrenze, tippen zählt. takt: 60 Schläge pro Minute, zählt selbst mit.
  let hop = null; const ZIEL = { stand: 'standZiel', plank: 'plankZiel' };
  const HILFE = { runde: ['30 s', 'bei jeder Landung tippen'], zahl: ['los', 'bei jeder Wiederholung tippen'], takt: ['im Takt', 'tippen, wenn es nicht mehr sauber geht'] };
  const ENDE = { stand: 'Tippen, sobald der Fuß aufsetzt, die Hände lösen oder die Augen aufgehen.', plank: 'Tippen, sobald das Becken absinkt, der Körper aufdreht oder das untere Bein den Boden berührt.', wade: 'Hoher Ton: hoch auf die Zehen. Tiefer Ton: Ferse runter. Eine Sekunde hoch, eine Sekunde runter, das ist das Tempo, für das die Grenzwerte gelten. Kein Ton? Lautstärke hochdrehen.' };
  function hopStart(aid, date, seite, art) {
    let je = 1; try { je = +localStorage.getItem('bp.je') || 1; } catch (e) { }
    const uhr = BP.TESTS[art].uhr; hop = { aid, date, seite, je: uhr === 'runde' ? je : 1, art, uhr, dauer: uhr === 'stopp' ? App.cfg()[ZIEL[art]] : uhr === 'runde' ? 30 : 0, best: 0, n: 0, phase: 'bereit' }; ton(); hopBild(); zeig($('hopd')); wach(true);
  }
  // Bildschirm während der Messung anlassen
  let wacht; async function wach(an) { try { if (!an) { const w = wacht; wacht = null; return w && (await w).release(); } if (navigator.wakeLock) { wacht = navigator.wakeLock.request('screen'); await wacht; } } catch (e) { wacht = null; } }
  function hopBild() {
    const h = hop, d = $('hopd'), s = BP.seiteName(h.seite), st = h.uhr === 'stopp', zaehlt = h.uhr === 'runde' || h.uhr === 'zahl', einheit = st ? 'Sekunden' : h.uhr === 'runde' ? 'Sprünge' : 'Wiederholungen';
    d.innerHTML = `<div class="in"><div class="row"><h2 style="margin:0 auto 0 0">${BP.TESTS[h.art].name} ${s}</h2><button type="button" id="hzu">Schließen</button></div>
    ${h.phase === 'fertig' ? `<p>${h.art === 'stand' ? 'Bester Versuch steht unten. Bis zu drei Versuche sind sinnvoll.' : h.art === 'plank' ? (h.best >= h.dauer ? 'Geschafft.' : 'Zeit prüfen und übernehmen.') : 'Fertig. Zahl prüfen und bei Bedarf korrigieren.'}</p><div class="form" style="align-content:start"><label>${einheit} ${s}<input id="hn" inputmode="numeric" value="${st ? h.best : h.n}"></label><div class="row"><button type="button" class="v" id="hok">Übernehmen</button><button type="button" id="hneu">Noch einmal</button></div></div>`
      : `<div class="zeit" id="hz">${h.phase === 'bereit' ? (h.dauer ? h.dauer + ',0' : '0:00') : ''}</div><button type="button" class="tap" id="ht">${h.phase === 'bereit' ? `Start<small>3 s Vorlauf, dann ${h.art === 'stand' ? 'Augen zu' : st ? 'halten' : HILFE[h.uhr][0]}</small>` : ''}</button>
      ${zaehlt ? `<div class="row">${h.uhr === 'runde' ? `<span>Ein Tippen zählt</span><button type="button" data-je="1" aria-pressed="${h.je === 1}">1 Sprung</button><button type="button" data-je="2" aria-pressed="${h.je === 2}">hin und zurück (2)</button>` : '<button type="button" class="v" id="hfertig">Fertig</button>'}<button type="button" id="hminus">Letztes Tippen zurück</button></div></div>` : `<p>${ENDE[h.art]}</p></div>`}`}`;
    $('hzu').onclick = hopEnde;
    d.querySelectorAll('[data-je]').forEach(b => b.onclick = () => { h.je = +b.dataset.je; try { localStorage.setItem('bp.je', h.je); } catch (e) { } d.querySelectorAll('[data-je]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    if ($('hminus')) $('hminus').onclick = () => { h.n = Math.max(0, h.n - h.je); if (h.phase === 'laeuft') $('hzahl').textContent = h.n; };
    if ($('hfertig')) $('hfertig').onclick = () => { if (h.phase === 'laeuft') fertig(); };
    const tipp = () => { if (st) return stopp((performance.now() - h.t0) / 1000); if (h.uhr === 'takt') return fertig(); h.n += h.je; $('hzahl').textContent = h.n; };
    if ($('ht')) {
      $('ht').onpointerdown = () => { if (h.phase === 'laeuft') tipp(); };
      $('ht').onclick = e => { if (h.phase === 'bereit') { h.phase = 'vorlauf'; h.t0 = performance.now(); h.piep = 4; ton(); lauf(); } else if (e.detail === 0 && h.phase === 'laeuft') tipp(); };
    }
    if ($('hok')) $('hok').onclick = () => { const n = parseInt($('hn').value, 10); if (n >= 0) App.setze('s', h.aid + '_' + h.date, 't.' + h.art + '.' + h.seite, n); hopEnde(); App.render(); puls($(`s-${h.aid}_${h.date}-t-${h.art}-${h.seite}`)); };
    if ($('hneu')) $('hneu').onclick = () => { h.n = 0; h.phase = 'bereit'; hopBild(); };
  }
  function fertig() { hop.phase = 'fertig'; piep(1050, 600); hopBild(); }
  function stopp(t) { const h = hop; h.n = Math.min(h.dauer, Math.floor(t)); h.best = Math.max(h.best, h.n); fertig(); }
  function lauf() {
    const h = hop; if (!h || !$('hz')) return; const t = (performance.now() - h.t0) / 1000;
    if (h.phase === 'vorlauf') { const r = Math.ceil(3 - t); if (r <= 0) { h.phase = 'laeuft'; h.t0 += 3000; h.schlag = 0; piep(h.uhr === 'takt' ? 1320 : 1050, h.uhr === 'takt' ? 140 : 350); $('ht').innerHTML = h.uhr === 'stopp' ? 'Stopp' : `<span id="hzahl">0</span>${h.uhr === 'takt' ? '<b id="hrichtung">Hoch</b>' : ''}<small>${HILFE[h.uhr][1]}</small>`; } else if (r !== h.piep) { h.piep = r; piep(660); $('hz').textContent = r; $('ht').textContent = 'Bereit'; } }
    if (h.phase === 'laeuft') {
      const v = (performance.now() - h.t0) / 1000;
      if (h.dauer) { const r = h.dauer - v; if (r <= 0) return h.uhr === 'stopp' ? stopp(h.dauer) : fertig(); $('hz').textContent = r.toFixed(1).replace('.', ','); }
      else { $('hz').textContent = `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`; if (h.uhr === 'takt' && Math.floor(v) > h.schlag) { h.schlag = Math.floor(v); piep(h.schlag % 2 ? 660 : 1320); $('hrichtung').textContent = h.schlag % 2 ? 'Runter' : 'Hoch'; h.n = Math.floor(h.schlag / 2); $('hzahl').textContent = h.n; } }
    }
    requestAnimationFrame(lauf);
  }
  function hopEnde() { hop = null; tonAus(); wach(false); $('hopd').close(); }

  // ---------- Spielerfoto: verkleinert, Hochformat, nur auf diesem Gerät ----------
  function foto(aid, datei) {
    const d = document.createElement('dialog'), u = URL.createObjectURL(datei), a = App.hole('a', aid), i = new Image(); d.className = 'fotod'; d.setAttribute('aria-label', 'Spielerfoto');
    d.innerHTML = `<div class="in"><h2>Spielerfoto</h2><canvas width="360" height="450"></canvas><label>Bild verschieben oder hier einstellen<input type="range" id="fausz" min="0" max="100" step="any" value="15"></label><label class="chk"><input type="checkbox" id="feinw" ${a.consent && a.consent.video ? 'checked' : ''}><span>Einwilligung für Fotos liegt vor, bei Minderjährigen auch von den Eltern</span></label><p class="kl">Das Foto bleibt nur auf diesem Gerät. Es erscheint oben auf der Karte und im PDF.</p><p role="alert" class="kl"></p><div class="row"><button type="button" class="v" id="fok">Übernehmen</button>${App.foto(aid) ? '<button type="button" class="rot" id="fweg">Bisheriges Foto entfernen</button>' : ''}<button type="button" id="fzu">Abbrechen</button></div></div>`;
    document.body.append(d); const c = d.querySelector('canvas'), q = s => d.querySelector(s), zu = () => { URL.revokeObjectURL(u); if (d.open) d.close(); setTimeout(() => d.remove(), 200); }, x = c.getContext('2d');
    const male = () => { const b = i.naturalWidth, h = i.naturalHeight, w = Math.min(b, h * .8), hh = w / .8, p = q('#fausz').value / 100; x.drawImage(i, b - w > 1 ? (b - w) * p : 0, (h - hh) * p, w, hh, 0, 0, 360, 450); };
    const frei = () => q('#fok').disabled = !q('#feinw').checked || !i.naturalWidth;
    i.onload = () => { if (i.naturalWidth / i.naturalHeight > .8) q('#fausz').value = 50; male(); frei(); }; i.onerror = () => q('[role=alert]').textContent = 'Dieses Bild lässt sich nicht öffnen.'; i.src = u; frei();
    q('#fausz').oninput = male; q('#feinw').onchange = () => { App.setze('a', aid, 'consent.video', q('#feinw').checked); if (q('#feinw').checked) App.setze('a', aid, 'consent.date', App.heute()); frei(); };
    q('#fok').onclick = () => { if (App.setzeFoto(aid, c.toDataURL('image/jpeg', .82))) zu(); else q('[role=alert]').textContent = 'Dieses Gerät speichert hier keine Fotos.'; }; if (q('#fweg')) q('#fweg').onclick = () => { App.setzeFoto(aid, ''); zu(); }; q('#fzu').onclick = zu; d.oncancel = () => { URL.revokeObjectURL(u); setTimeout(() => d.remove(), 200); };
    // Bild direkt mit dem Finger verschieben
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); let vx = e.clientX, vy = e.clientY; c.onpointermove = m => { const b = i.naturalWidth, h = i.naturalHeight, w = Math.min(b, h * .8), quer = b - w > 1, frei = quer ? (b - w) / w * c.clientWidth : (h - w / .8) / (w / .8) * c.clientHeight, weg = quer ? m.clientX - vx : m.clientY - vy; vx = m.clientX; vy = m.clientY; if (frei > 0) { q('#fausz').value = +q('#fausz').value - weg / frei * 100; male(); } }; c.onpointerup = c.onpointercancel = () => c.onpointermove = null; };
    zeig(d);
  }

  // ---------- Videolabor ----------
  let lab = null;
  const typ = () => ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  function labStart(aid, date, test, datei) {
    labZu(); const bild = datei.type.startsWith('image/');
    lab = { aid, date, test, bild, url: URL.createObjectURL(datei), a: 0, b: null, laeuft: false, tempo: test === 'lauf' ? .25 : .5 };
    const T = BP.TESTS[test], kann = App.kannMedien(), a = App.hole('a', aid), ok = !!(a.consent && a.consent.video);
    $('lab').innerHTML = `<div class="in"><div class="row"><h2 style="margin:0 auto 0 0">${T.name}${T.krit ? '' : ': Aufnahme'}</h2><button type="button" id="lzu">${T.krit ? 'Fertig' : 'Schließen'}</button></div>
    <div class="${T.krit ? 'labz' : 'labe'}"><div class="labv">${bild ? `<img id="lv" alt="Gewähltes Foto" src="${lab.url}">` : `<video id="lv" src="${lab.url}" playsinline muted controls preload="auto"></video>
    <div class="row"><button type="button" data-s="-10" aria-label="Zurück">«</button><button type="button" data-s="-1" aria-label="Bild zurück">‹ Bild</button><button type="button" data-s="1" aria-label="Bild vor">Bild ›</button><button type="button" data-s="10" aria-label="Vor">»</button>${[0.1, 0.25, 1].map(r => `<button type="button" data-r="${r}" aria-pressed="${r === 1}">${String(r).replace('.', ',')}×</button>`).join('')}</div>`}</div><div class="labr">
    ${T.krit ? `<section id="labk">${App.punkte(aid, date, test)}</section>` : ''}
    ${bild ? '' : `<div class="row"><button type="button" id="la">Anfang hier</button><button type="button" id="lb">Ende hier</button><span id="lber" class="dim"></span></div>`}
    <div class="g"><label>Seite<select id="ls"><option value="">Keine Angabe</option>${(T.seiten || ['Links', 'Rechts']).map((x, i) => `<option value="${i ? 'R' : 'L'}">${x}</option>`).join('')}</select></label><label>Kamera<select id="lk"><option value="seite">Von der Seite</option><option value="front">Von vorn</option><option value="hinten">Von hinten</option></select></label></div>
    ${kann ? `<label class="chk"><input type="checkbox" id="lc" ${ok ? 'checked' : ''}><span>Einwilligung für Aufnahmen liegt vor, bei Minderjährigen auch von den Eltern</span></label>
    <div class="row">${bild ? '' : '<button type="button" class="v" id="lclip">Clip speichern</button>'}<button type="button" ${bild ? 'class="v"' : ''} id="lbild">${bild ? 'Foto' : 'Standbild'} speichern</button></div>` : '<p class="hinw">Ansehen geht, Speichern von Aufnahmen ist im Beispiel und ohne Speicher nicht möglich.</p>'}
    <p id="lst" role="status" class="kl">${bild ? '' : `Clips werden ohne Ton und in ${lab.tempo === .5 ? 'halbem' : 'viertel'} Tempo gespeichert, höchstens ${20 * lab.tempo} Sekunden Original.${T.krit ? ' Die Bewertung wird auch ohne Clip übernommen.' : ''}`}</p></div></div><canvas id="lcv" hidden></canvas></div>`;
    const v = $('lv'), st = t => $('lst').textContent = t, meins = lab;
    $('lzu').onclick = labZu;
    v.onerror = () => st('Dieses Format kann der Browser nicht abspielen. Auf dem iPhone hilft: Einstellungen, Kamera, Formate, „Maximale Kompatibilität“.');
    if (!bild) {
      const ber = () => { const b = lab.b ?? v.duration; $('lber').textContent = isFinite(b) ? `Clip von ${BP.de(lab.a, 2)} bis ${BP.de(b, 2)} s` : ''; };
      v.onloadedmetadata = () => { if (!isFinite(v.duration)) { v.currentTime = 1e6; v.ondurationchange = () => { v.currentTime = 0; ber(); }; } ber(); };
      const sprung = d => { v.pause(); v.currentTime = Math.max(0, v.currentTime + d); };
      // Zeitlupe mit 240 Bildern braucht feinere Schritte als ein normales Video
      const schritt = test === 'lauf' ? 1 / 120 : 1 / 30; $('lab').querySelectorAll('[data-s]').forEach(b => b.onclick = () => sprung(b.dataset.s * schritt));
      $('la').onclick = () => { lab.a = v.currentTime; if (lab.b != null && lab.b <= lab.a) lab.b = null; ber(); }; $('lb').onclick = () => { if (v.currentTime > lab.a) lab.b = v.currentTime; ber(); };
      $('lab').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { v.playbackRate = +b.dataset.r; $('lab').querySelectorAll('[data-r]').forEach(x => x.setAttribute('aria-pressed', x === b)); v.play().catch(() => { }); });
    }
    if (kann) {
      const frei = () => { for (const i of ['lclip', 'lbild']) if ($(i)) $(i).disabled = !$('lc').checked || meins.laeuft; };
      $('lc').onchange = () => { App.setze('a', aid, 'consent.video', $('lc').checked); if ($('lc').checked) App.setze('a', aid, 'consent.date', App.heute()); frei(); }; frei();
      const sichern = async (blob, art) => {
        if (blob.size > 32 * 1024 * 1024) throw { message: 'Die Datei ist größer als 32 MB. Bitte den Ausschnitt kürzen.' };
        st('Wird gespeichert …'); const r = await App.assets().upload(blob, { type: blob.type.split(';')[0] });
        App.medienPlus(aid, date, { id: r.id, art, test, seite: $('ls') ? $('ls').value : '', kamera: $('lk') ? $('lk').value : '' });
        if (lab === meins) { st(art === 'clip' ? 'Clip gespeichert.' : 'Bild gespeichert.'); puls($(art === 'clip' ? 'lclip' : 'lbild')); }
      };
      const los = f => async () => { if (meins.laeuft) return; meins.laeuft = true; frei(); try { await f(); } catch (e) { if (lab === meins) st('Nicht gespeichert. ' + (e && e.message || 'Bitte noch einmal versuchen.')); } meins.laeuft = false; if (lab === meins) frei(); };
      $('lbild').onclick = los(async () => { const c = $('lcv'), w = v.videoWidth || v.naturalWidth, h = v.videoHeight || v.naturalHeight, k = Math.min(1, 1280 / Math.max(w, h)); if (!w) throw { message: 'Kein Bild geladen.' }; c.width = w * k; c.height = h * k; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); await sichern(await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85)), 'bild'); });
      if ($('lclip')) $('lclip').onclick = los(async () => sichern(await clip(v, meins, st), 'clip'));
    }
    zeig($('lab'));
  }
  // Zeichnet den Ausschnitt in halbem Tempo auf eine Leinwand und nimmt sie auf: kurz, klein, ohne Ton
  async function clip(v, l, st) {
    const m = typ(); if (!m) throw { message: 'Dieser Browser kann keine Clips erzeugen. Bitte ein Standbild speichern.' };
    const ende = Math.min(l.b ?? v.duration, l.a + 20 * l.tempo), c = $('lcv'), k = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight));
    if (!(ende > l.a)) throw { message: 'Das Video ist noch nicht geladen.' };
    c.width = Math.round(v.videoWidth * k / 2) * 2; c.height = Math.round(v.videoHeight * k / 2) * 2; const x = c.getContext('2d');
    v.pause(); v.controls = false; v.currentTime = l.a; await new Promise(r => { v.onseeked = r; setTimeout(r, 1500); }); v.onseeked = null; x.drawImage(v, 0, 0, c.width, c.height);
    const s = c.captureStream(30), rec = new MediaRecorder(s, { mimeType: m, videoBitsPerSecond: 3e6 }), teile = []; rec.ondataavailable = e => e.data.size && teile.push(e.data);
    const fertig = new Promise((r, f) => { rec.onstop = r; rec.onerror = () => f({ message: 'Aufnahme abgebrochen.' }); });
    const alt = v.playbackRate; v.playbackRate = l.tempo; rec.start(); await v.play(); const start = performance.now(), max = (ende - l.a) / l.tempo * 1000 + 8000;
    await new Promise(r => { const z = () => { x.drawImage(v, 0, 0, c.width, c.height); if (lab !== l || v.currentTime >= ende || v.ended || performance.now() - start > max) return r(); st(`Clip wird erstellt: ${Math.round((v.currentTime - l.a) / (ende - l.a) * 100)} %`); requestAnimationFrame(z); }; z(); });
    v.pause(); rec.stop(); await fertig; s.getTracks().forEach(t => t.stop()); v.playbackRate = alt; v.controls = true;
    if (lab !== l) throw { message: 'Abgebrochen.' };
    return new Blob(teile, { type: m.split(';')[0] });
  }
  function labZu() { if (!lab) return; const v = $('lv'); if (v && v.pause) v.pause(); URL.revokeObjectURL(lab.url); lab = null; $('lab').close(); setTimeout(() => { if (!lab) $('lab').innerHTML = ''; }, 200); App.render(); }
  addEventListener('DOMContentLoaded', () => { $('lab').addEventListener('cancel', e => { e.preventDefault(); labZu(); }); $('hopd').addEventListener('cancel', () => { hop = null; wach(false); }); });
  return { hopStart, labStart, foto, puls };
})();
