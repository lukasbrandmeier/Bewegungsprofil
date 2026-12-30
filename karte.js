// Player Card: Ansicht, Körperfigur, PDF
const Karte = (() => {
  const { TESTS, ZONEN, QUELLEN, de, num } = BP, esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const AMPEL = { gut: 'Stark', mittel: 'Solide', fokus: 'Ausbaufeld', schmerz: 'Schmerz', '': 'Ohne Wertung' }, STUFE = { klar: 'Erst abklären', hinweis: 'Hinweis', beob: 'Beobachten' }, BELEG = { gut: 'Gut belegt', begrenzt: 'Begrenzt belegt', praxis: 'Praxisregel' };
  const FORM = { gut: '<circle cx="9" cy="9" r="8" fill="var(--akt)"/>', mittel: '<circle cx="9" cy="9" r="6.8" fill="none" stroke="var(--akt)" stroke-width="2.4"/>', fokus: '<path d="M9 1 17.5 16.5H.5Z" fill="var(--tape)"/>', schmerz: '<rect x=".5" y=".5" width="17" height="17" rx="2" fill="var(--stop)"/><path d="M5 5l8 8M13 5l-8 8" stroke="var(--bg)" stroke-width="2.4"/>', '': '<path d="M3 9h12" stroke="var(--dim)" stroke-width="2.4"/>' };
  const ic = b => `<span class="ic"><svg viewBox="0 0 18 18" aria-hidden="true">${FORM[b || '']}</svg></span>`;
  const chip = b => `<span class="am">${ic(b)}${AMPEL[b || '']}</span>`;
  const datum = d => d ? d.split('-').reverse().join('.') : '';

  // Vorder- und Rückansicht nebeneinander. Die linke Körperseite liegt bei beiden innen, die rechte außen.
  const ORT = { kopf: ['mf', 'Kopf'], arm: ['mf', 'Schulter'], leiste: ['mf', 'Leiste'], osv: ['mf', 'Quadrizeps'], knie: ['mf', 'Knie'], fuss: ['mf', 'Fuß'], ruecken: ['mb', 'Rücken'], huefte: ['mb', 'Hüfte'], osh: ['mb', 'Hamstrings'], wade: ['mb', 'Wade'] };
  const FARBE = ['#dbe4ff', '#ffc08f', '#f25c05', '#12151d'];
  function figur(z) {
    const M = { mf: 200, mb: 480 }, oben = 34, sk = 500 / KOERPER.mf.h, st = (r, s) => r === 'kopf' ? Math.max(z.kopfL || 0, z.kopfR || 0) : z[r + s] || 0;
    const koerper = v => { const K = KOERPER[v]; return `<g transform="translate(${M[v]} ${oben}) scale(${sk.toFixed(4)}) translate(${-K.x} ${-K.y})"><path d="${K.u}" fill="#1a3ea8"/>${K.t.map(([n, d]) => { const s = /[LR]$/.test(n) ? n.slice(-1) : '', r = s ? n.slice(0, -1) : n; return `<path d="${d}" fill="${n === 'haar' ? '#12235c' : FARBE[ORT[r] ? st(r, s) : 0]}"/>`; }).join('')}</g>`; };
    const spalte = { a: [], m: [], b: [] };
    for (const r in ORT) for (const s of r === 'kopf' ? [''] : ['L', 'R']) { const n = st(r, s); if (!n) continue; const [v, name] = ORT[r], [px, py] = KOERPER[v].p[r + s]; spalte[s === 'L' ? 'm' : v === 'mf' ? 'a' : 'b'].push({ x: M[v] + px * sk, y: oben + py * sk, name, v }); }
    const text = [];
    for (const k in spalte) { let y = 0; const l = spalte[k].map(e => ({ ...e, ty: e.name === 'Kopf' || e.name === 'Schulter' ? e.y : Math.max(e.y, oben + 318) })).sort((p, q) => p.ty - q.ty || p.y - q.y); for (const e of l) { e.ty = y = Math.max(e.ty, y + 30); }
      const zuviel = y - (oben + 498); if (zuviel > 0) { let u = oben + 498 + 30; for (const e of [...l].reverse()) { e.ty = Math.min(e.ty, u - 30); u = e.ty; } }
      for (const e of l) { const hoch = e.name === 'Kopf' || e.name === 'Schulter', b = e.name.length * 6.6 + 5, tx = k === 'm' ? 340 : k === 'a' ? (hoch ? 104 : 128) : 552, anker = k === 'm' ? 'middle' : k === 'a' ? 'end' : 'start', ziel = k === 'm' ? (e.v === 'mf' ? 340 - b : 340 + b) : k === 'a' ? tx + 6 : tx - 6;
        text.push(`<path d="M${e.x.toFixed(1)} ${e.y.toFixed(1)}L${ziel.toFixed(1)} ${e.ty.toFixed(1)}" stroke="#fff" stroke-width="1.6"/><circle cx="${e.x.toFixed(1)}" cy="${e.y.toFixed(1)}" r="4" fill="#fff"/><text x="${tx}" y="${(e.ty + 8).toFixed(1)}" text-anchor="${anker}">${e.name}</text>`); } }
    const da = [1, 2, 3].filter(n => Object.values(z).includes(n));
    return `<figure class="figur"><svg class="fig" viewBox="0 0 680 550" role="img" aria-label="Körper von vorn und hinten mit markierten Regionen"><g class="s"><text x="70" y="20" text-anchor="middle">Rechts</text><text x="340" y="20" text-anchor="middle">Links</text><text x="610" y="20" text-anchor="middle">Rechts</text></g>${koerper('mf')}${koerper('mb')}${text.join('')}</svg>${da.length ? `<figcaption>${da.map(n => `<span><i style="background:${FARBE[n]}"></i>${['', 'Beobachten', 'Hinweis', 'Erst abklären'][n]}</span>`).join('')}</figcaption>` : ''}</figure>`;
  }
  const paarBild = (p, ziel) => { const v = [p.L, p.R].filter(num), max = Math.max(...v, ziel || 0) * 1.04, schw = v.length === 2 && p.L !== p.R ? ((p.besser === 'weniger' ? p.L > p.R : p.L < p.R) ? 'L' : 'R') : '';
    return `<div class="pb"><span>${esc(p.l)}</span>${['L', 'R'].map(s => num(p[s]) ? `<b>${s}</b><div class="bar ${schw === s ? 's' : ''}"><i style="width:${p[s] / max * 100}%"></i>${ziel ? `<u style="left:${ziel / max * 100}%"></u>` : ''}</div><b>${de(p[s], p.n)} ${esc(p.e)}</b>` : '').join('')}</div>`; };
  const quellen = q => q.map(k => QUELLEN[k]).filter(Boolean).map(q => q[2] ? `<a href="${q[2]}" target="_blank" rel="noopener">${esc(q[0])}</a>` : esc(q[0])).join('<br>');
  function wert(k, x, rang) {
    return `<article><div><h3>${TESTS[k].name}</h3>${chip(x.band)}</div>${x.paare.map(p => paarBild(p, x.ziel || 0)).join('')}
    ${x.ziel ? `<p class="kl dim">Strich: ${['hop', 'plank'].includes(k) ? 'Mindestwert' : 'Ziel'} ${x.ziel}${['stand', 'plank'].includes(k) ? ' s' : ''}</p>` : ''}<div class="fa">${x.fakten.map(f => `<span>${esc(f.l)}</span><b>${esc(f.v)}</b>${f.h ? `<small>${esc(f.h)}</small>` : ''}`).join('')}
    ${x.ref ? `<small>${x.ref.text[0].toUpperCase() + x.ref.text.slice(1)}. Vergleich: ${x.ref.wer}${x.ref.band ? '' : ' (Fußball), daher keine Wertung'}.</small>` : x.hand ? '<small>Handstoppung: kein Vergleich mit Lichtschranken-Werten.</small>' : ''}
    ${rang ? `<small>${rang}</small>` : ''}${x.verlauf && x.verlauf.length > 1 ? `<span>Verlauf${['stand', 'hop', 'ybt', 'k2w', 'bridge', 'plank', 'wade', 'lauf'].includes(k) ? ', schwächere Seite' : ''}</span><b>${x.verlauf.slice(-4).map(v => de(v[1], BP.HAUPT[k][1])).join(' → ')}</b><small>${x.delta.d === 0 ? 'Unverändert' : Math.abs(x.delta.d) < (BP.HAUPT[k][4] || 0) ? 'Änderung im Bereich des Messfehlers' : x.delta.gut ? 'Verbessert' : 'Verschlechtert'} seit ${datum(x.delta.seit)}</small>` : ''}</div>${x.roh.note ? `<p class="kl">${esc(x.roh.note)}</p>` : ''}${k === 'lauf' && !x.band ? '<p class="kl dim">Eine Wertung gibt es, sobald alle zwölf Punkte einer Seite beurteilt sind.</p>' : ''}<p class="kl dim">${datum(x.datum)}</p></article>`;
  }
  function kopf(a, r) {
    const al = BP.alter(a, r.letzte || App.heute()), weg = a.hidden || [], pot = r.potenziale.filter(p => !weg.includes('p-' + p.id));
    const m = [['Alter', al != null ? 'etwa ' + al : ''], ['Größe, Gewicht', [num(a.height) && a.height + ' cm', num(a.weight) && de(a.weight, a.weight % 1 ? 1 : 0) + ' kg'].filter(Boolean).join(', ')], ['Starkes Bein', { L: 'links', R: 'rechts', B: 'beide' }[a.leg]], ['Ziel', a.goal], ['Letzter Test', datum(r.letzte)]].filter(x => x[1]);
    return `<div class="kk"><div class="km"><dl class="meta">${m.map(x => `<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>${r.staerken.length ? `<p style="margin-top:14px"><b>Stärken:</b> ${r.staerken.map(k => TESTS[k].name).join(', ')}</p>` : ''}</div>${figur(r.zonen)}
    <div class="kz"><h2>${pot.length ? 'Zuerst angehen' : 'Noch keine Ableitungen'}</h2>${pot.length ? `<ol class="zuerst">${pot.slice(0, 3).map((p, i) => `<li><b>${i + 1}</b><div><strong>${esc(p.titel)}</strong><span class="kl">${esc(p.warum)}</span></div></li>`).join('')}</ol>` : `<p>${Object.keys(r.tests).length ? 'Aus den bisherigen Werten ergibt sich kein Ausbaufeld.' : 'Nach dem ersten Test stehen hier die drei wichtigsten Ansatzpunkte.'}</p>`}</div></div>`;
  }
  const DISCLAIMER = 'Kein Risikowert und keine Diagnose. Tests können beim Einzelnen keine Verletzung vorhersagen (Bahr 2016). Die Hinweise zeigen, wo genaueres Hinsehen und Training sich lohnen.';
  function koerper(a, r, rang) {
    const weg = a.hidden || [], hin = r.hinweise.filter(h => !weg.includes('h-' + h.id)), pot = r.potenziale.filter(p => !weg.includes('p-' + p.id)), aus = r.hinweise.length + r.potenziale.length - hin.length - pot.length, ks = Object.keys(r.tests);
    return `<section><h2>Werte</h2>${ks.length ? `<div class="we">${ks.map(k => wert(k, r.tests[k], rang(k))).join('')}</div>` : '<p>Noch keine Testwerte.</p>'}${r.fehlt.length ? `<p class="dim" style="margin-top:18px">Noch nicht getestet: ${r.fehlt.map(k => TESTS[k].name).join(', ')}</p>` : ''}</section>
    <section><h2>Hinweise zum Verletzungsrisiko</h2><p class="hinw">${DISCLAIMER}</p>${hin.length ? `<ul class="li">${hin.map(h => `<li class="${h.stufe}"><div><span class="tag">${STUFE[h.stufe]}</span><h3>${esc(h.titel)}</h3><p>${esc(h.text)}</p></div><div class="re"><b>${BELEG[h.beleg]}</b><span>${quellen(h.q)}</span><button type="button" class="leise" data-act="aus|${a.id}|h-${esc(h.id)}">Ausblenden</button></div></li>`).join('')}</ul>` : '<p>Aktuell keine Hinweise. Das heißt nicht, dass kein Risiko besteht.</p>'}</section>
    <section><h2>Verbesserungspotenziale</h2>${pot.length ? `<ol class="li">${pot.map((p, i) => `${i === 5 ? `</ol><details><summary class="mehr">Weitere Punkte: ${pot.length - 5}</summary><ol class="li">` : ''}<li><div><h3>${i + 1}. ${esc(p.titel)}</h3><p>${esc(p.plan)}</p><p class="dim kl">Grund: ${esc(p.warum)}</p></div><div class="re"><b>${BELEG[p.beleg]}</b><span>${quellen(p.q)}</span><button type="button" class="leise" data-act="aus|${a.id}|p-${p.id}">Ausblenden</button></div></li>`).join('')}</ol>${pot.length > 5 ? '</details>' : ''}<p class="dim kl">Dosierungen sind Startvorschläge. Anpassen nach Tagesform, Trainingsstand und Beschwerden.</p>` : '<p>Keine offenen Punkte aus den bisherigen Tests.</p>'}${aus ? `<button type="button" data-act="ein|${a.id}">${aus} ausgeblendete wieder zeigen</button>` : ''}</section>`;
  }

  // ---------- PDF ----------
  const lade = u => new Promise((r, f) => { if (window.jspdf) return r(); const s = document.createElement('script'); s.src = u; s.onload = r; s.onerror = () => f(new Error('PDF-Baustein nicht erreichbar. Bitte neu laden.')); document.head.append(s); });
  async function pdf(a, name, team, r, medien) {
    await lade('extern/jspdf.umd.min.js');
    const D = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), W = 210, M = 15; let y = 0; const san = s => String(s ?? '').replace(/→/g, 'auf').replace(/[^\x20-\x7e\u00a0-\u00ff–’„“…]/g, '');
    const platz = h => { if (y + h > 282) { D.addPage(); y = 18; } };
    const txt = (s, x, w, gr = 10, fett = 0, farbe = '#12151d') => { D.setFont('helvetica', fett ? 'bold' : 'normal'); D.setFontSize(gr); const z = D.splitTextToSize(san(s), w), lh = gr * 0.44; for (const l of z) { platz(lh); D.setFont('helvetica', fett ? 'bold' : 'normal'); D.setFontSize(gr); D.setTextColor(farbe); D.text(l, x, y); y += lh; } };
    const h2 = s => { y += 5; platz(38); D.setDrawColor('#1f4fd8'); D.setLineWidth(0.7); D.line(M, y - 5, W - M, y - 5); y += 1.5; txt(s, M, 180, 14, 1); y += 1.5; };
    const weg = a.hidden || [], hin = r.hinweise.filter(h => !weg.includes('h-' + h.id)), pot = r.potenziale.filter(p => !weg.includes('p-' + p.id));
    D.setFillColor('#1f4fd8'); D.rect(0, 0, W, 40, 'F'); y = 18; const foto = App.foto(a.id); if (foto) try { D.addImage(foto, 'JPEG', 171, 5, 24, 30); } catch (e) { } txt(name, M, 120, 25, 1, '#ffffff'); y = 28;
    txt([team, a.pos, BP.alter(a, r.letzte || App.heute()) != null && 'etwa ' + BP.alter(a, r.letzte || App.heute()) + ' Jahre', num(a.height) && a.height + ' cm', num(a.weight) && de(a.weight) + ' kg'].filter(Boolean).join('  |  '), M, foto ? 150 : 180, 10.5, 0, '#ffffff'); txt('Letzter Test: ' + (datum(r.letzte) || 'keiner'), M, 180, 10.5, 0, '#ffffff'); y = 50;
    if (a.fazit) { txt('Fazit', M, 180, 14, 1); y += 1; txt(a.fazit, M, 180, 11); y += 2; }
    h2('Werte'); const F = { gut: '#1f4fd8', mittel: '#8ca6ee', fokus: '#f25c05', schmerz: '#b00030' };
    for (const k in r.tests) { const x = r.tests[k]; platz(14); const y0 = y; D.setFillColor(F[x.band] || '#b5b9c4'); D.rect(M, y - 3.2, 3, 3.6, 'F'); txt(TESTS[k].name, M + 5, 48, 10.5, 1); txt(AMPEL[x.band || ''], M + 5, 48, 9, 0, '#555b69'); const yl = y, sl = D.getNumberOfPages(); y = y0;
      const zeilen = [...x.paare.map(p => `${p.l}: ${[num(p.L) && 'L ' + de(p.L, p.n), num(p.R) && 'R ' + de(p.R, p.n)].filter(Boolean).join(', ')} ${p.e}`), ...x.fakten.map(f => `${f.l}: ${f.v}${f.h ? ` (${f.h})` : ''}`)]; if (x.ref) zeilen.push(`${x.ref.text}, Vergleich: ${x.ref.wer}`); if (x.delta) zeilen.push(`Verlauf: ${x.verlauf.slice(-4).map(v => de(v[1], BP.HAUPT[k][1])).join(' – ')}`); if (x.roh.note) zeilen.push(x.roh.note);
      for (const z of zeilen) txt(z, M + 56, 124, 9.5); y = D.getNumberOfPages() === sl ? Math.max(y, yl) + 2.5 : y + 2.5; }
    if (!Object.keys(r.tests).length) txt('Noch keine Testwerte.', M, 180);
    h2('Hinweise zum Verletzungsrisiko'); txt(DISCLAIMER, M, 180, 9, 0, '#555b69'); y += 2;
    for (const h of hin) { platz(14); txt(`${STUFE[h.stufe]}: ${h.titel}`, M, 180, 10.5, 1); txt(h.text, M, 180, 9.5); txt(`${BELEG[h.beleg]}${h.q.length ? '. ' + h.q.map(q => QUELLEN[q][0]).join('; ') : ''}`, M, 180, 8.5, 0, '#555b69'); y += 2.5; }
    if (!hin.length) txt('Aktuell keine Hinweise. Das heißt nicht, dass kein Risiko besteht.', M, 180);
    h2('Verbesserungspotenziale'); pot.slice(0, 5).forEach((p, i) => { platz(14); txt(`${i + 1}. ${p.titel}`, M, 180, 10.5, 1); txt(p.plan, M, 180, 9.5); txt('Grund: ' + p.warum, M, 180, 8.5, 0, '#555b69'); y += 2.5; }); if (pot.length > 5) txt('Weitere Punkte: ' + pot.slice(5).map(p => p.titel).join(', ') + '.', M, 180, 9.5); if (!pot.length) txt('Keine offenen Punkte.', M, 180);
    const bilder = medien.filter(m => m.art === 'bild').slice(0, 4); let kopfDa = 0, i = 0;
    for (const m of bilder) try { const b = await App.blob(m.id), u = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }), p = D.getImageProperties(u); if (!kopfDa) { h2('Standbilder'); kopfDa = 1; } const w = 86, h = Math.min(90, w * p.height / p.width), sp = i % 2; if (!sp) platz(h + 8); const ww = h * p.width / p.height; D.addImage(u, 'JPEG', M + sp * 92, y, ww, h); D.setFontSize(8.5); D.setTextColor('#555b69'); D.text(san(App.medienText(m)), M + sp * 92, y + h + 4); if (sp) y += h + 9; i++; } catch (e) { }
    const n = D.getNumberOfPages(); for (let s = 1; s <= n; s++) { D.setPage(s); D.setFont('helvetica', 'normal'); D.setFontSize(8); D.setTextColor('#555b69'); D.text(`Trainingsdokumentation, kein Medizinprodukt. Seite ${s} von ${n}`, M, 291); }
    return D.output('blob');
  }
  return { esc, ic, chip, AMPEL, datum, kopf, koerper, pdf, quellen };
})();
