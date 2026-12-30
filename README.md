# Bewegungsprofil

App zur Bewegungsanamnese von einzelnen Athleten und Teams. Im Mittelpunkt steht der schnelle Bewegungscheck (Überkopfkniebeuge, Standwaage, Step-Down, Einbeinstand blind) nur mit Auge und Handykamera. Dazu kommen ein Kraftcheck (Hamstring-Bridge, Copenhagen-Plank, Wadenheben) und ein optionales Sprintvideo. Die Grenzen sind auf Fußballprofis ausgelegt und in der App einstellbar. Der Trainer erfasst Tests während der Einheit, daraus entsteht je Person eine Player Card. Trainingsdokumentation, kein Medizinprodukt.

- App öffnen: https://lukasbrandmeier.github.io/Bewegungsprofil/
- Mit dem Beispielteam ausprobieren: Startseite, „Beispielteam ansehen"

| Datei | Inhalt |
|---|---|
| `analyse.js` | Tests, Grenzwerte, Vergleichswerte, Quellen, Ableitungen. Hier ändert man Fachliches |
| `koerper.js` | Körperzeichnung (MIT-Lizenz, siehe Dateikopf) |
| `karte.js` | Player Card, Körperfigur, PDF |
| `medien.js` | Zähler, Stoppuhr, Taktgeber, Videobewertung, Clips, Standbilder |
| `app.js` | Speicher, Ansichten, Bedienung |
| `beispiel.js` | Erfundenes Beispielteam |
| `geraet.js`, `sw.js`, `manifest.webmanifest` | App für den Home-Bildschirm: Offline-Betrieb, Aufnahmen auf dem Gerät, Teilen |
| `version.js` | Nach jeder Änderung `node version.js`, sonst bekommt das iPhone sie nicht |
| `extern/` | Schriften, PDF-Baustein, App-Symbole, Lizenzen |
| `test.js` | Prüfungen der Ableitungen: `node test.js` |

Lokal: `index.html` im Browser öffnen. Dann speichert die App nur in diesem Browser.

iPhone: Seite in Safari öffnen, Teilen, „Zum Home-Bildschirm“. Danach läuft die App ohne Netz, Daten und Aufnahmen liegen nur auf dem Gerät.

Hier keine Athletendaten oder Sicherungen ablegen, dieses Repository ist öffentlich.
