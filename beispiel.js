// Erfundenes Beispielteam für die Vorschau. Wird nie gespeichert.
(function (root) {
  const j = new Date().getFullYear(), tag = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const c = (keys, all) => Object.fromEntries(all.map(k => [k, keys.includes(k) ? 1 : 0]));
  const SQ = ['fersen', 'knie', 'rumpf', 'arme', 'becken', 'shift', 'tiefe'], HI = ['becken', 'knie', 'ruecken', 'linie', 'balance', 'tiefe'], SD = ['knie', 'becken', 'rumpf', 'balance', 'huefte'], CS = ['brems', 'hoch', 'flex', 'rueck', 'antritt'], CF = [...CS, 'knie', 'neig', 'fuss'], LA = ['streck', 'ferse', 'dreh', 'knieh', 'hohl', 'vor', 'hohl2', 'schere', 'weit', 'schien', 'fuss', 'sack'];
  const a = (id, code, pos, alter, leg, x) => ({ id, team: 'demo', code, pos, year: j - alter, sex: 'm', sport: 'Fußball', level: 'profi', leg, height: 181, weight: 76, legLen: 90, hist: [], pain: [], consent: {}, ...x });
  const s = (athlete, n, t) => ({ id: athlete + '_' + tag(n), athlete, date: tag(n), t, media: [] });
  const y = (aL, aR, mL, mR, lL, lR) => ({ ll: 90, aL, aR, mL, mR, lL, lR });
  root.BEISPIEL = {
    teams: [{ id: 'demo', name: 'Beispielteam Profis', sport: 'Fußball' }],
    athletes: [
      a('d1', 'M-07', 'Außenbahn', 24, 'R', { hist: [{ region: 'osh', type: 'Muskelverletzung', side: 'L', date: tag(210).slice(0, 7), days: 24, full: 'ja' }], goal: 'Ohne Muskelprobleme durch die Rückrunde', fazit: 'Schneller Spieler mit Bremsproblem. Linke Seite nach der Muskelverletzung noch nicht auf dem Stand der rechten.' }),
      a('d2', 'J-04', 'Innenverteidigung', 28, 'L', { hist: [{ region: 'leiste', type: 'Überlastung', side: 'R', date: tag(330).slice(0, 7), days: 14, full: 'ja' }] }),
      a('d3', 'T-10', 'Zentrum', 26, 'R', {}), a('d4', 'L-09', 'Sturm', 22, 'R', { pain: [{ region: 'knie', side: 'R', nrs: 4, note: 'Unter der Kniescheibe nach dem Training' }] }),
      a('d5', 'E-01', 'Tor', 30, 'L', {}), a('d6', 'N-22', 'Außenbahn', 20, 'R', {})],
    sessions: [
      s('d1', 95, { hop: { L: 48, R: 61 }, sprint: { t10: 1.76, t30: 4.17, zm: 'licht' }, ift: { v: 18 } }),
      s('d1', 3, { bridge: { L: 24, R: 33 }, plank: { L: 30, R: 30 }, wade: { L: 25, R: 28 }, lauf: { cL: c(['ferse', 'knieh', 'hohl', 'schere', 'weit', 'schien'], LA), cR: c(['ferse', 'hohl', 'weit'], LA) }, step: { cL: c(['knie', 'becken', 'huefte'], SD), cR: c(['huefte'], SD) }, stand: { L: 9, R: 24 }, hop: { L: 54, R: 66, eL: 3, eR: 1 }, ybt: y(62, 64.5, 95, 101, 93, 96), k2w: { L: 9.5, R: 12 }, squat: { c: c(['fersen', 'rumpf'], SQ), heel: 'besser' }, hinge: { cL: c(['becken', 'knie', 'balance'], HI), cR: c([], HI) }, cod: { cL: c(['brems', 'hoch', 'flex', 'knie'], CF), cR: c(['hoch', 'flex'], CF), tL: 2.52, tR: 2.4 }, sprint: { t5: 1.02, t10: 1.74, t30: 4.09, zm: 'licht' }, ift: { v: 18.5 } }),
      s('d2', 3, { bridge: { L: 38, R: 36 }, plank: { L: 26, R: 19 }, wade: { L: 31, R: 30 }, step: { cL: c([], SD), cR: c([], SD) }, stand: { L: 30, R: 30 }, hop: { L: 63, R: 61 }, ybt: y(66, 65, 102, 101, 99, 100), k2w: { L: 11, R: 11.5 }, squat: { c: c(['arme'], SQ), heel: 'gleich' }, hinge: { cL: c(['tiefe'], HI), cR: c([], HI) }, cod: { cL: c(['antritt'], CS), cR: c([], CS), tL: 2.48, tR: 2.5 }, sprint: { t10: 1.83, t30: 4.34, zm: 'licht' }, ift: { v: 19 } }),
      s('d3', 3, { bridge: { L: 42, R: 44 }, plank: { L: 30, R: 30 }, wade: { L: 33, R: 32 }, step: { cL: c([], SD), cR: c(['rumpf'], SD) }, stand: { L: 30, R: 27 }, hop: { L: 70, R: 68 }, ybt: y(68, 67, 104, 103, 101, 100), k2w: { L: 13, R: 12.5 }, squat: { c: c([], SQ) }, hinge: { cL: c([], HI), cR: c([], HI) }, cod: { cL: c(['rueck'], CS), cR: c([], CS), tL: 2.38, tR: 2.36 }, sprint: { t10: 1.77, t30: 4.2, zm: 'licht' }, ift: { v: 20.5 } }),
      s('d4', 3, { step: { cL: c(['huefte'], SD), cR: c(['knie', 'rumpf', 'huefte'], SD) }, stand: { L: 18, R: 14 }, hop: { L: 58, R: 44, pain: 'R' }, ybt: y(63, 60, 99, 97, 96, 95), squat: { c: c(['knie', 'shift', 'becken', 'tiefe'], SQ), heel: 'gleich' }, hinge: { cL: c(['linie', 'ruecken'], HI), cR: c(['knie', 'becken'], HI) }, sprint: { t10: 1.75, t30: 4.12, zm: 'licht' } }),
      s('d5', 3, { bridge: { L: 29, R: 30 }, plank: { L: 27, R: 28 }, wade: { L: 21, R: 23 }, step: { cL: c(['balance', 'huefte'], SD), cR: c(['balance'], SD) }, stand: { L: 12, R: 13 }, hop: { L: 52, R: 50 }, ybt: y(61, 61.5, 92, 93, 90, 91), k2w: { L: 8, R: 8.5 }, squat: { c: c(['fersen', 'rumpf', 'arme', 'tiefe'], SQ), heel: 'besser' }, hinge: { cL: c(['ruecken', 'tiefe'], HI), cR: c(['ruecken', 'tiefe'], HI) }, sprint: { t10: 1.89, t30: 4.42, zm: 'licht' }, ift: { v: 17 } }),
      s('d6', 3, { step: { cL: c(['becken'], SD), cR: c([], SD) }, stand: { L: 22, R: 30 }, hop: { L: 60, R: 64 }, ybt: y(64, 63, 98, 97, 96, 95), sprint: { t10: 1.8, t30: 4.25, zm: 'licht' }, ift: { v: 18.5 } })]
  };
})(typeof self !== 'undefined' ? self : globalThis);
