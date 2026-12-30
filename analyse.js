// Bewegungsprofil: Tests, Referenzwerte und Ableitungen. Keine Oberfläche, läuft auch in Node (siehe test.js).
// Fachliche Änderungen gehören hierher: TESTS, REF, QUELLEN, PLAN und die Regeln in analyse().
(function (root) {
'use strict';

const VORGABE = { hopMin: 60, standZiel: 30, lsi: 90, ybt: 4, ybtComp: 100, k2w: 2, cod: 10, auff: 1, bridgeZiel: 40, bridgeMin: 27, plankZiel: 30, wadeZiel: 30, wadeMin: 22, kraftSeite: 15, smas: 6, ift: 95 };

const ZONEN = { fuss: 'Fuß und Sprunggelenk', wade: 'Unterschenkel, Achillessehne', knie: 'Knie', osv: 'Oberschenkel vorn', osh: 'Oberschenkel hinten', leiste: 'Leiste, Adduktoren', huefte: 'Hüfte, Becken', ruecken: 'Rumpf, Rücken', arm: 'Schulter, Arm', kopf: 'Kopf' };
const VERLETZUNGEN = ['Muskelverletzung', 'Bandverletzung', 'Kreuzbandverletzung', 'Sehnenbeschwerden', 'Meniskus- oder Knorpelschaden', 'Knochenbruch', 'Überlastung', 'Gehirnerschütterung', 'Operation', 'Sonstiges'];

// view: seite = in der Seitenansicht beurteilbar, front = braucht eine zweite Kamera von vorn
const TESTS = {
  squat: { name: 'Überkopfkniebeuge', kurz: 'Squat',
    ablauf: 'Fünf Wiederholungen, Stab über dem Kopf, von vorn und von der Seite ansehen. Danach mit erhöhten Fersen wiederholen: Wird es deutlich besser, spricht das für das Sprunggelenk als Engpass.',
    krit: [['fersen', 'Fersen heben ab', 'fuss'], ['knie', 'Knie wandern nach innen', 'knie'], ['rumpf', 'Rumpf kippt weiter nach vorn als die Schienbeine', 'ruecken'], ['arme', 'Arme fallen nach vorn', 'arm'], ['becken', 'Becken rollt unten ein', 'huefte'], ['shift', 'Gewicht verschiebt sich zu einer Seite', 'huefte'], ['tiefe', 'Oberschenkel erreichen die Waagerechte nicht', 'huefte']] },
  hinge: { name: 'Standwaage', kurz: 'Hinge', seiten: ['Stand links', 'Stand rechts'],
    ablauf: 'Einbeinige Hüftbeuge, fünf langsame Wiederholungen pro Seite, Knie leicht gebeugt.',
    krit: [['becken', 'Becken dreht auf', 'huefte'], ['knie', 'Standknie kippt nach innen', 'knie'], ['ruecken', 'Rücken rundet sich', 'ruecken'], ['linie', 'Rumpf und freies Bein bilden keine Linie', 'huefte'], ['balance', 'Freier Fuß setzt ab oder Stand wackelt deutlich', 'fuss'], ['tiefe', 'Rumpf kommt nicht bis nahe an die Waagerechte', 'osh']] },
  step: { name: 'Step-Down', kurz: 'Step-D.', seiten: ['Stand links', 'Stand rechts'], start: 'front',
    ablauf: 'Einbeinig auf einer etwa 20 cm hohen Stufe stehen, die andere Ferse langsam nach vorn unten bis kurz zum Boden und zurück, fünf Wiederholungen pro Seite. Handy von vorn auf Kniehöhe, für die Hüfte einmal von der Seite. Auffällig ist, was deutlich zu sehen ist, etwa ab 10° Abweichung.',
    krit: [['knie', 'Knie kippt nach innen', 'knie', 'front'], ['becken', 'Becken sinkt auf der freien Seite ab', 'huefte', 'front'], ['rumpf', 'Rumpf neigt sich zur Seite', 'ruecken', 'front'], ['balance', 'Stand wackelt oder freier Fuß setzt ab', 'fuss', 'front'], ['huefte', 'Hüfte schiebt kaum nach hinten, das Knie macht die Arbeit', 'huefte', 'seite']] },
  stand: { name: 'Einbeinstand blind', kurz: 'Blind', zahl: true, uhr: 'stopp',
    ablauf: 'Barfuß auf einem Bein, Hände in den Hüften, freies Bein berührt das Standbein nicht. Wenn der Stand ruhig ist, Augen zu und Zeit starten, höchstens 30 s. Ende, wenn der Fuß aufsetzt oder verrutscht, die Hände lösen oder die Augen aufgehen. Bester von drei Versuchen, jemand steht zum Sichern daneben.',
    felder: [['L', 'Links', 's', 0, 60], ['R', 'Rechts', 's', 0, 60]], tabelle: ['L', 'R'] },
  hop: { name: 'Seithüpfen', kurz: 'Hop', zahl: true, uhr: 'runde',
    ablauf: 'Einbeinig seitlich über ein liegendes Miniband und zurück, Hände in den Hüften, 30 Sekunden. Jede Landung zählt als ein Sprung.',
    felder: [['L', 'Links', 'Sprünge', 5, 130], ['R', 'Rechts', 'Sprünge', 5, 130], ['eL', 'Fehler links', '', 0, 60], ['eR', 'Fehler rechts', '', 0, 60]], tabelle: ['L', 'R'] },
  ybt: { name: 'Y-Balance', kurz: 'Y-Bal.', zahl: true,
    ablauf: 'Standbein in der Mitte, Hände in den Hüften, beste von drei Reichweiten. L und R meinen immer das Standbein. Beinlänge: vorderer Darmbeinstachel bis Innenknöchel.',
    felder: [['ll', 'Beinlänge', 'cm', 50, 125], ['aL', 'Vorn, Stand links', 'cm', 20, 130], ['aR', 'Vorn, Stand rechts', 'cm', 20, 130], ['mL', 'Hinten innen, Stand links', 'cm', 30, 170], ['mR', 'Hinten innen, Stand rechts', 'cm', 30, 170], ['lL', 'Hinten außen, Stand links', 'cm', 30, 170], ['lR', 'Hinten außen, Stand rechts', 'cm', 30, 170]], tabelle: ['ll', 'aL', 'aR', 'mL', 'mR', 'lL', 'lR'] },
  k2w: { name: 'Knie zur Wand', kurz: 'Knie-W.', zahl: true,
    ablauf: 'Größter Abstand Großzehe zur Wand, bei dem das Knie die Wand berührt und die Ferse am Boden bleibt.',
    felder: [['L', 'Links', 'cm', 0, 25], ['R', 'Rechts', 'cm', 0, 25]], tabelle: ['L', 'R'] },
  bridge: { name: 'Hamstring-Bridge einbeinig', kurz: 'Bridge', zahl: true, uhr: 'zahl',
    ablauf: 'Rückenlage, Ferse auf einem 60 cm hohen Kasten, Knie etwa 20° gebeugt, freies Bein angewinkelt, Arme vor der Brust. Hüfte ganz strecken, Gesäß kurz am Boden antippen, bis nichts mehr geht. Ein Hinweis bei unsauberer Ausführung, beim zweiten Mal ist Schluss. Eher ans Ende der Einheit und nicht in den zwei Tagen vor einem Spiel.',
    felder: [['L', 'Links', 'Wdh.', 0, 120], ['R', 'Rechts', 'Wdh.', 0, 120]], tabelle: ['L', 'R'] },
  plank: { name: 'Copenhagen-Plank', kurz: 'Copenh.', zahl: true, uhr: 'stopp',
    ablauf: 'Seitstütz auf dem Unterarm, langer Hebel: Der Innenknöchel des oberen Beins liegt auf der Bank, Knie gestreckt, das untere Bein ist frei. L und R meinen das obere Bein. Ende, wenn das Becken absinkt, der Körper aufdreht oder das untere Bein den Boden berührt.',
    felder: [['L', 'Links oben', 's', 0, 240], ['R', 'Rechts oben', 's', 0, 240]], tabelle: ['L', 'R'] },
  wade: { name: 'Wadenheben einbeinig', kurz: 'Wade', zahl: true, uhr: 'takt',
    ablauf: 'Einbeinig, Knie gestreckt, nur mit den Fingerspitzen an der Wand. 60 Schläge pro Minute: ein Schlag hoch, ein Schlag runter. Ende, wenn die volle Höhe fehlt, das Knie beugt oder der Takt verloren geht. Ausführung streng bewerten, sonst sind die Zahlen nicht vergleichbar.',
    felder: [['L', 'Links', 'Wdh.', 0, 100], ['R', 'Rechts', 'Wdh.', 0, 100]], tabelle: ['L', 'R'] },
  cod: { name: '180°-Richtungswechsel', kurz: '180°', start: 'seite', seiten: ['Drehbein links', 'Drehbein rechts'],
    ablauf: 'Anlauf, 180°-Drehung, Antritt zurück. Von der Seite filmen, Kamera auf Höhe der Hüfte. Beim 505 wird die Zeit für 5 m hin und 5 m zurück gemessen.',
    felder: [['tL', '505, Drehbein links', 's', 1.7, 4], ['tR', '505, Drehbein rechts', 's', 1.7, 4]],
    krit: [['brems', 'Kein klarer Bremsschritt vor dem Drehschritt', 'osv', 'seite'], ['hoch', 'Körperschwerpunkt bleibt hoch', 'huefte', 'seite'], ['flex', 'Drehbein im Knie kaum gebeugt', 'knie', 'seite'], ['rueck', 'Rumpf in Rücklage beim Drehschritt', 'ruecken', 'seite'], ['antritt', 'Erster Schritt heraus ohne Vorlage', 'huefte', 'seite'], ['knie', 'Knie kippt nach innen', 'knie', 'front'], ['neig', 'Rumpf neigt sich über das Drehbein', 'ruecken', 'front'], ['fuss', 'Fuß dreht nach innen ein', 'fuss', 'front']] },
  sprint: { name: 'Sprint 30 m', kurz: '30 m', zahl: true,
    ablauf: 'Beste von zwei bis drei Zeiten, Start etwa 50 cm hinter der ersten Lichtschranke, volle Pausen.',
    felder: [['t5', '5 m', 's', 0.7, 2.2], ['t10', '10 m', 's', 1.3, 3.2], ['t30', '30 m', 's', 3.3, 8]], tabelle: ['t10', 't30'],
    wahl: ['zm', 'Zeitmessung', [['licht', 'Lichtschranke'], ['app', 'Video, App'], ['hand', 'Handstoppung']]] },
  lauf: { name: 'Sprintvideo', kurz: 'Lauf', optional: true, seiten: ['Links zur Kamera', 'Rechts zur Kamera'],
    ablauf: 'Mit der Kamera-App in Zeitlupe filmen, am besten 240 Bilder pro Sekunde. Handy etwa hüfthoch (0,8 m) und 7 m neben der Laufbahn, auf Höhe von 25 bis 30 m eines maximalen Sprints. Pro Seite ein Lauf, bewertet wird die Seite zur Kamera. Jeder auffällige Punkt zählt eins, wenig ist gut.',
    ansichten: { ab: 'Kurz vor dem Abheben', flug: 'Höchster Punkt im Flug', schwung: 'Bis zur Kniestreckung vor dem Aufsetzen', auf: 'Erster Bodenkontakt', stuetz: 'Becken über dem Fuß' },
    krit: [['streck', 'Hinteres Bein überstreckt: Hüfte ab 45° nach hinten, Knie ganz gestreckt', 'huefte', 'ab'],
      ['ferse', 'Hinterer Unterschenkel schlägt höher als waagerecht', 'osh', 'flug'], ['dreh', 'Rumpf verdreht, Schulter und Arm der anderen Seite werden sichtbar', 'ruecken', 'flug'],
      ['knieh', 'Hinteres Knie bleibt hinter dem Gesäß', 'huefte', 'schwung'], ['hohl', 'Hohlkreuz oder Becken nach vorn gekippt', 'ruecken', 'schwung'],
      ['vor', 'Rumpf mehr als 15° nach vorn geneigt', 'ruecken', 'auf'], ['hohl2', 'Hohlkreuz oder Becken nach vorn gekippt', 'ruecken', 'auf'], ['schere', 'Oberschenkel mehr als 20° auseinander oder hinteres Knie hinter dem Rücken', 'huefte', 'auf'], ['weit', 'Fuß setzt weit vor dem Körper auf, ein weiterer Fuß passt dazwischen', 'osh', 'auf'], ['schien', 'Sprunggelenk vor dem Knie, Unterschenkel zeigt nach vorn', 'knie', 'auf'], ['fuss', 'Deutliche Lücke unter Ferse oder Vorfuß', 'fuss', 'auf'],
      ['sack', 'Knie gibt stark nach, Lauf wirkt sitzend', 'knie', 'stuetz']] },
  ift: { name: '30-15 IFT', kurz: '30-15', zahl: true,
    ablauf: '<b>Aufbau:</b> 40 m Strecke mit Linien bei 0, 20 und 40 m, dazu 3-m-Zonen an den Linien. <b>Lauf:</b> 30 s pendeln, bei jedem Signal an der nächsten Linie sein. <b>Pause:</b> 15 s vorwärts zur nächsten Linie gehen, dort startet die nächste Stufe. Beginn bei 8 oder 10 km/h, je Stufe 0,5 km/h schneller. <b>Ende:</b> Der Spieler kann nicht mehr oder verpasst dreimal hintereinander die 3-m-Zone. Eingetragen wird die letzte komplett geschaffte Stufe. Die Signale kommen aus der offiziellen 30-15-App, dort sind die Wenden eingerechnet. <a href="https://martin-buchheit.net/2018/08/20/30-15-intermittent-fitness-test-the-free-app/" target="_blank" rel="noopener">Offizielle App</a>, <a href="https://30-15ift.com/wp-content/uploads/2026/04/protocolENG.pdf" target="_blank" rel="noopener">Protokoll</a>, <a href="https://youtu.be/BeGr3JxzvOk" target="_blank" rel="noopener">Video</a>',
    wahl: ['art', 'Strecke', [['40', '40 m mit Wende'], ['28', '28 m mit Wende'], ['bahn', '400-m-Bahn ohne Wende']]],
    felder: [['v', 'Letzte geschaffte Stufe', 'km/h', 8, 26]], tabelle: ['v'] },
  own: { name: 'Eigene Tests', kurz: 'Eigene', ablauf: 'Zum Beispiel Sprunghöhe, Griffkraft oder Nordic-Haltezeit. Werte erscheinen auf der Karte, werden aber nicht bewertet.' }
};

const QUELLEN = {
  bahr: ['Bahr 2016, Br J Sports Med', 'Kritische Übersicht: Kein Screeningtest sagt Sportverletzungen beim Einzelnen brauchbar voraus.', 'https://pubmed.ncbi.nlm.nih.gov/27095747/', 'Abstract'],
  green: ['Green 2020, Br J Sports Med', '78 Studien, 71 324 Sportler. Risiko für eine Verletzung der hinteren Oberschenkelmuskulatur: Vorverletzung etwa 2,7-fach, kürzliche Vorverletzung etwa 4,8-fach, früherer Kreuzbandriss etwa 1,7-fach, frühere Wadenzerrung etwa 1,5-fach.', 'https://pubmed.ncbi.nlm.nih.gov/32299793/', 'Abstract'],
  plisky: ['Plisky 2021, Int J Sports Phys Ther', '57 Studien zur Y-Balance: zuverlässig messbar, aber mit allgemeinen Grenzwerten vermutlich kein Prädiktor. Messfehler um 3,2 cm. Mittlerer Summenwert Männer 95,8 %, Frauen 95,3 %, Fußball 97,6 %.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8486397/', 'Volltext'],
  gonell: ['Gonell 2015, Int J Sports Phys Ther', '74 Fußballer: ab 4 cm Seitenunterschied hinten innen höhere Verletzungschance (OR 3,86, KI 1,46 bis 10,95). Andere Studien fanden das nicht.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4675196/', 'zitiert nach Plisky 2021'],
  falt: ['Fältström 2023, Sports Med', 'Spielerinnen mit späterem Kreuzbandriss sprangen beim Seithüpfen (30 s, 40 cm) im Mittel mehr als die unverletzten, nicht weniger. Starke Überschneidung der Gruppen.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10638330/', 'Volltext'],
  sh40: ['Elite-Fußballer, Trainingsstudie 2025', 'Seithüpfen 30 s bei Elitespielern im Mittel etwa 51 bis 60 Sprünge. Kleine Gruppen.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12550968/', 'Tabellen'],
  slb: ['Trojian 2006, Br J Sports Med', 'Schul- und Collegesportler: Wer den Einbeinstand mit 10 s bei geschlossenen Augen vor der Saison nicht schaffte, verletzte sich häufiger am Sprunggelenk (RR 2,54, KI 1,02 bis 6,03). Die Schätzung ist unsicher, das Intervall reicht fast bis 1.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2564306/', 'Abstract, Ablauf aus Zweitquellen'],
  springer: ['Springer 2007, J Geriatr Phys Ther', 'Einbeinstand mit geschlossenen Augen, gesunde 18- bis 39-Jährige, bester von drei Versuchen: im Mittel etwa 13 bis 15 s, je nach Zweitquelle. 30 s sind also ein anspruchsvolles Ziel.', 'https://journals.lww.com/jgpt/abstract/2007/04000/normative_values_for_the_unipedal_stance_test_with.3.aspx', 'Abstract, Werte aus Zweitquellen'],
  balance: ['Bellows 2018, Int J Sports Phys Ther', 'Metaanalyse mit 3577 Sportlern: mit Balancetraining 46 % weniger Sprunggelenksverletzungen (RR 0,54).', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6044595/', 'Kurzfassung'],
  powers: ['Powers Return to Sport, Noraxon', 'Vorlage für die Step-Down-Punkte Knie, Becken, Rumpf und Hüfte. Dort gelten unter 6° als unauffällig und über 10° als deutlich. Laut Hersteller sind die Punkte keine geprüfte Wahrscheinlichkeit für eine Verletzung.', 'https://www.noraxon.com/article/powers-return-to-sport-assessment-getting-started-guide/', 'Auswertungsbogen, Kurzfassung'],
  fms: ['Dorrel 2015, Sports Health', 'Functional Movement Screen, zu dem eine Überkopfkniebeuge gehört: Sensitivität 24,7 %, Spezifität 85,7 %. Als Vorhersage nicht geeignet.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4622382/', 'Volltext, in Auszügen'],
  cmas: ['Dos’Santos 2019, Phys Ther Sport', 'Bewertungsbogen für 90°-Richtungswechsel (CMAS): hoher Zusammenhang mit der Kniebelastung im Labor (ρ = 0,80, 41 Sportler). Ob er Verletzungen vorhersagt, ist damit nicht gezeigt.', 'https://pubmed.ncbi.nlm.nih.gov/31153108/', 'Abstract'],
  codtr: ['Dos’Santos 2019, Sports', '6 Wochen Technik- und Tempotraining im Richtungswechsel: bessere Zeiten und bessere Technik. Kleine Studie, 8 gegen 11 Nachwuchsspieler, ohne Verletzungsdaten.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6783855/', 'Volltext'],
  codasym: ['Nachwuchsspieler U16 und U18, 2022', 'Im 505 unterscheiden sich die Seiten im Mittel um 4 bis 8 %.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9334385/', 'Tabellen'],
  nordic: ['van Dyk 2019, Br J Sports Med', 'Programme mit Nordic Hamstring: etwa halb so viele Verletzungen der hinteren Oberschenkelmuskulatur (RR 0,49, KI 0,32 bis 0,74, 8459 Sportler).', 'https://bjsm.bmj.com/content/53/21/1362', 'Abstract'],
  haroy: ['Harøy 2019, Br J Sports Med', 'Adduktorenprogramm im Männerfußball: 41 % geringeres Risiko für Leistenprobleme (OR 0,59, KI 0,40 bis 0,86). Eine spätere Studie im Amateurbereich (Lindblom 2022) fand keinen Effekt.', 'https://bjsm.bmj.com/content/53/3/150', 'Abstract'],
  fifa: ['Thorborg 2017, Br J Sports Med', 'FIFA 11+: 39 % weniger Verletzungen im Freizeit- und Amateurfußball. Neuere Übersichten sind zurückhaltender.', 'https://pubmed.ncbi.nlm.nih.gov/28087568/', 'Abstract'],
  rakow: ['Nowak 2025, Front Physiol', 'Perzentile von 495 Jungen der Akademie Raków Częstochowa, 12 bis 16 Jahre, Lichtschranke. Die 30-15-Werte der Studie sind hier bewusst nicht übernommen: Zurückgerechnet lägen sie über denen von Profis.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11751035/', 'Volltext'],
  jug30: ['Nachwuchsfußballer 14 bis 18 Jahre, 2022', '30 m mit Lichtschranke: 17 Jahre 4,24 ± 0,23 s, 18 Jahre 4,21 ± 0,16 s.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8869283/', 'Tabellen'],
  liga3: ['Drittligaspieler, Deutschland 2025', '39 Profis im Mittel 4,17 ± 0,15 s über 30 m, Naturrasen, Lichtschranke.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12736717/', 'Tabellen'],
  frauen: ['Metaanalyse Frauenfußball ab 16 Jahren', '30 m im Mittel 4,88 s (typische Streuung 0,21 s), 30-15 im Mittel 18,0 km/h (Streuung 1,1).', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13314896/', 'Tabellen'],
  ital: ['Italienischer Frauenfußball nach Alter', '30-15: U15 16,9, U17 17,4, U19 17,3, erste Mannschaft 18,7 km/h. 9 bis 25 Spielerinnen je Gruppe.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12579847/', 'Tabellen'],
  ift: ['Übersicht Elitefußball Männer 2025, Sports Med', '30-15: Profis im Mittel 19,0 bis 20,1 km/h, zwei Studien.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12106594/', 'Tabellen'],
  iftjug: ['Akademiespieler U13 bis U16, 2024', '30-15: Altersgruppen im Mittel 17,7 bis 19,0 km/h.', 'https://doaj.org/article/ce9c8d15d66440789b116822f2b222fd', 'Kurzfassung'],
  freck: ['Freckleton 2014, Br J Sports Med', '482 Spieler im Australian Football, 28 Verletzungen der hinteren Oberschenkelmuskulatur: Später Verletzte hatten vorher rechts niedrigere Werte in der einbeinigen Bridge.', 'https://pubmed.ncbi.nlm.nih.gov/23918443/', 'Abstract'],
  slbt: ['Vertragsspieler aus Brasilien 2022, Int J Sports Phys Ther', '100 Fußballer, erste Mannschaften und U20: im Mittel 33,6 ± 9,6 Wiederholungen in der einbeinigen Bridge. Kaum Zusammenhang mit der Maximalkraft (r = 0,22 bis 0,28), der Test misst also Kraftausdauer.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9159716/', 'Volltext'],
  slhb: ['Profis und Halbprofis aus Griechenland 2025, Sports', '99 Fußballer: im Mittel 32,8 ± 10 Wiederholungen in der einbeinigen Bridge, Seitenunterschied im Mittel 13,7 %.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12473869/', 'Volltext'],
  mosler: ['Mosler 2018, Am J Sports Med', '438 Profifußballer: schwache exzentrische Adduktoren gingen mit mehr Adduktorenverletzungen einher (HR 1,7, KI 1,0 bis 3,0). Zum Erkennen einzelner gefährdeter Spieler reicht das nicht.', 'https://pubmed.ncbi.nlm.nih.gov/29585730/', 'Abstract'],
  plank: ['Trainervorgabe', 'Copenhagen-Plank am langen Hebel, mindestens 30 s. Veröffentlichte Normwerte für die Haltezeit wurden bei der Recherche nicht gefunden.', '', 'Praxiswissen'],
  heel: ['Form Matters 2024, BioMed', '51 Männer und Frauen aus dem Australian Football, einbeiniges Wadenheben bis zum Abbruch, Takt 60 (30 Wiederholungen pro Minute): im Mittel 21,9 ± 5,3 Wiederholungen bei strenger und 33,9 ± 10,3 bei lockerer Anleitung. 30 strenge Wiederholungen sind also ein anspruchsvolles Ziel.', 'https://www.mdpi.com/2673-8430/4/2/7', 'Kurzfassung'],
  smas: ['Sprintvideo bei Profis 2026, Br J Sports Med', '126 Profis aus England, 14 neue Hamstring-Verletzungen beim Sprinten in 6 Monaten: Median 6 statt 4 Punkte. Je Punkt etwa 33 % höhere Rate (KI 1 bis 76 %). Grenzwert 5,5: erkannte 79 % der später Verletzten, 35 % der Unverletzten lagen ebenfalls darüber.', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13018775/', 'Volltext'],
  smasbau: ['Sprint Mechanics Assessment Score 2024, Am J Sports Med', 'Vorlage für die zwölf Punkte im Sprintvideo, hier in eigenen Worten. Messfehler etwa ein Punkt, Übereinstimmung zweier Beobachter gut (ICC 0,80).', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11064464/', 'Volltext'],
  hopvorgabe: ['Trainervorgabe nach David Grey', 'Mindestens 60 Sprünge in 30 s über ein Miniband. Eine schriftliche Quelle wurde bei der Recherche nicht gefunden.', '', 'Praxiswissen'],
  konv: ['Übliche Praxisgrenze', '90 % Seitenvergleich bei Sprüngen und 10 % bei Richtungswechseln sind Konventionen. Weniger als die Hälfte gesunder Nachwuchssportler schaffte 90 % in allen vier Sprungtests (Greenberg 2020, Sports Health).', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7785906/', 'Kurzfassung']
};

// p: Perzentile P10, P25, P50, P75, P90 (langsam bis schnell). ms: Mittelwert, Streuung. r: Bereich von Gruppenmittelwerten.
const REF = {
  sprint: [
    { s: 'm', a: [12, 12], p: [5.063, 4.974, 4.862, 4.683, 4.554], q: 'rakow', wer: 'Akademie, 12 Jahre', elite: 1 },
    { s: 'm', a: [13, 13], p: [4.963, 4.809, 4.65, 4.484, 4.352], q: 'rakow', wer: 'Akademie, 13 Jahre', elite: 1 },
    { s: 'm', a: [14, 14], p: [4.663, 4.5, 4.372, 4.282, 4.17], q: 'rakow', wer: 'Akademie, 14 Jahre', elite: 1 },
    { s: 'm', a: [15, 15], p: [4.461, 4.348, 4.268, 4.172, 4.122], q: 'rakow', wer: 'Akademie, 15 Jahre', elite: 1 },
    { s: 'm', a: [16, 16], p: [4.462, 4.315, 4.22, 4.123, 4.046], q: 'rakow', wer: 'Akademie, 16 Jahre', elite: 1 },
    { s: 'm', a: [17, 17], ms: [4.24, 0.23], q: 'jug30', wer: 'Nachwuchs, 17 Jahre' },
    { s: 'm', a: [18, 18], ms: [4.21, 0.16], q: 'jug30', wer: 'Nachwuchs, 18 Jahre' },
    { s: 'm', a: [19, 39], ms: [4.17, 0.15], q: 'liga3', wer: '3. Liga, Männer', elite: 1 },
    { s: 'w', a: [16, 39], ms: [4.88, 0.21], q: 'frauen', wer: 'Frauenfußball ab 16' }],
  ift: [
    { s: 'm', a: [12, 16], r: [17.7, 19.0], q: 'iftjug', wer: 'Akademie U13 bis U16', elite: 1 },
    { s: 'm', a: [17, 19], ms: [19.5, 0.7], q: 'ift', wer: 'Elite U19', elite: 1 },
    { s: 'm', a: [20, 39], r: [19.0, 20.1], q: 'ift', wer: 'Profis, Männer', elite: 1 },
    { s: 'w', a: [13, 15], ms: [16.86, 1.0], q: 'ital', wer: 'Frauen U15', elite: 1 },
    { s: 'w', a: [16, 17], ms: [17.43, 1.02], q: 'ital', wer: 'Frauen U17', elite: 1 },
    { s: 'w', a: [18, 19], ms: [17.3, 0.67], q: 'ital', wer: 'Frauen U19', elite: 1 },
    { s: 'w', a: [20, 39], ms: [18.0, 1.1], q: 'frauen', wer: 'Frauenfußball ab 16' }]
};

// Titel, Vorschlag, Beleg, Quellen, Zone
const PLAN = {
  knoechel: ['Sprunggelenk beweglicher machen', 'Knie-zur-Wand im Schrittstand, 3 × 45 s pro Seite. Dazu langsames Wadenheben über die volle Bewegung von der Stufe, 3 × 8. Kniebeuge übergangsweise mit Fersenkeil.', 'praxis', [], 'fuss'],
  reaktiv: ['Reaktive Fußkraft aufbauen', 'Einbeiniges Wadenheben halten, 4 × 30 s schwer. Dann Pogos und Seithüpfen in Blöcken von 10 s, zwei- bis dreimal pro Woche, bis 30 s sauber gelingen.', 'praxis', ['hopvorgabe'], 'fuss'],
  einbein: ['Einbeinige Kontrolle verbessern', 'Langsame Step-downs und einbeinige Kniebeuge auf die Box, 3 × 6 bis 8 pro Seite. Reichweiten der Y-Balance als Technikübung nutzen.', 'praxis', [], 'huefte'],
  stand: ['Balance und Fußkontrolle üben', 'Täglich 5 min im Aufwärmen: Einbeinstand barfuß, erst Augen auf mit Ballzuspiel, dann Augen zu, 3 × 30 s pro Seite. Danach kleine einbeinige Sprünge mit ruhiger Landung.', 'begrenzt', ['balance'], 'fuss'],
  squat: ['Kniebeuge neu aufbauen', 'Frontkniebeuge mit Kurzhantel, 3 s Pause unten, 4 × 6. Tiefe nur so weit, wie Rumpf und Becken ruhig bleiben, dann Last steigern.', 'praxis', [], 'huefte'],
  hinge: ['Hüftbeuge unter Last lernen', 'Rumänisches Kreuzheben, dann Schrittstand, dann einbeinig mit Halt. 3 × 6 bis 8, schwer genug, dass zwei saubere Wiederholungen übrig bleiben.', 'praxis', [], 'osh'],
  knie: ['Beinachse stabilisieren', 'Split Squat und Landungen aus geringer Höhe mit Videofeedback, 3 × 5 pro Seite. Erst Kontrolle, dann Tempo.', 'begrenzt', ['codtr'], 'knie'],
  bremsen: ['Bremsen und Drehen trainieren', 'Stopps aus 5 und 10 m, dann 180°-Drehungen mit 50, 75 und 100 % Tempo. Tief ankommen, im vorletzten Schritt bremsen. Zweimal pro Woche, 6 bis 8 Drehungen je Seite.', 'begrenzt', ['codtr'], 'knie'],
  tempo: ['Schneller werden', 'Maximale Sprints über 10 bis 30 m, 4 bis 6 Läufe, 2 bis 3 min Pause, ein- bis zweimal pro Woche ausgeruht. Kraft im Unterkörper parallel aufbauen.', 'praxis', [], 'osh'],
  ausdauer: ['Intermittierende Ausdauer ausbauen', '', 'praxis', [], ''],
  nordic: ['Hintere Oberschenkelmuskulatur exzentrisch kräftigen', 'Nordic Hamstring mit wenig Umfang beginnen, zum Beispiel 2 × 5 pro Woche, und über Wochen steigern. Dazu regelmäßig schnelle Läufe.', 'gut', ['nordic'], 'osh'],
  bridge: ['Kraftausdauer der hinteren Oberschenkel ausbauen', 'Einbeinige Bridge mit erhöhter Ferse, 3 × 8 bis 12 pro Seite, zweimal pro Woche, dann mit Zusatzgewicht. Dazu Nordic Hamstring für die Maximalkraft.', 'praxis', ['slbt'], 'osh'],
  wade: ['Wadenkraft aufbauen', 'Einbeiniges Wadenheben mit Zusatzgewicht über die volle Bewegung, je 3 × 6 bis 10 mit gestrecktem und gebeugtem Knie, zweimal pro Woche.', 'praxis', [], 'wade'],
  lauf: ['Sprinttechnik verbessern', 'Vor den Sprints 5 bis 10 min Technik: Kniehebeläufe, Läufe über flache Hürden mit festem Abstand, Steigerungen über 40 bis 60 m. Rumpf und Hüfte parallel kräftigen, nach 6 Wochen neu filmen.', 'praxis', [], 'osh'],
  adduktor: ['Adduktoren kräftigen', 'Copenhagen-Übung in drei Stufen, in der Vorbereitung dreimal, in der Saison einmal pro Woche.', 'begrenzt', ['haroy'], 'leiste'],
  seite: ['Schwächere Seite zuerst', '', 'praxis', [], ''],
  warm: ['Festes Aufwärmprogramm nutzen', 'FIFA 11+ oder ein gleichwertiges Programm mindestens zweimal pro Woche, durchgehend in der Saison.', 'gut', ['fifa'], '']
};

const num = v => typeof v === 'number' && isFinite(v);
const de = (v, n = 0) => num(v) ? v.toFixed(n).replace('.', ',') : '';
const rund = (v, n) => Math.round(v * 10 ** n) / 10 ** n;
const seiteName = s => s === 'L' ? 'links' : s === 'R' ? 'rechts' : s === 'B' ? 'beidseits' : '';
function gueltig(test, k, v) { const f = (TESTS[test].felder || []).find(x => x[0] === k); return num(v) && (!f || (v >= f[3] && v <= f[4])); }
// liefert nur plausible Zahlen, Ausreißer zählen als nicht erfasst
function werte(test, t) { const o = {}; for (const f of TESTS[test].felder || []) if (gueltig(test, f[0], t[f[0]])) o[f[0]] = t[f[0]]; return o; }
function hatDaten(key, t) {
  if (!t) return false;
  if (key === 'own') return (t.items || []).some(i => i.name && (num(i.L) || num(i.R)));
  if (t.pain) return true;
  if (Object.keys(werte(key, t)).some(k => k !== 'll')) return true;
  return ['c', 'cL', 'cR'].some(c => t[c] && Object.values(t[c]).some(v => v === 0 || v === 1));
}
function zaehle(test, c, view) {
  const ks = TESTS[test].krit.filter(k => !view || k[3] === view), da = ks.filter(k => c && (c[k[0]] === 0 || c[k[0]] === 1));
  return { n: da.length, auff: da.filter(k => c[k[0]] === 1), von: ks.length };
}
function ampel(z, cfg) { if (z.n < 3) return null; return !z.auff.length ? 'gut' : z.auff.length <= cfg.auff ? 'mittel' : 'fokus'; }
const schlechter = (...b) => ['fokus', 'mittel', 'gut'].find(x => b.includes(x)) || null;
const alter = (a, datum) => num(a.year) ? +datum.slice(0, 4) - a.year : null;

function referenz(test, a, datum) {
  const j = alter(a, datum); if (j == null) return null;
  return REF[test].find(r => r.s === a.sex && j >= r.a[0] && j <= r.a[1]) || null;
}
// kleiner = besser beim Sprint, größer = besser beim 30-15
function vergleich(test, v, a, datum) {
  const r = referenz(test, a, datum); if (!r) return null;
  const klein = test === 'sprint'; let lage, text;
  if (r.p) {
    const p = r.p; lage = v <= p[3] ? 2 : v <= p[1] ? 1 : 0;
    text = v <= p[4] ? 'unter den schnellsten 10 %' : v <= p[3] ? 'im schnellsten Viertel' : v <= p[2] ? 'schneller als der Median' : v <= p[1] ? 'etwas langsamer als der Median' : 'im langsamsten Viertel';
  } else if (r.ms) {
    const z = (v - r.ms[0]) / r.ms[1] * (klein ? -1 : 1); lage = z >= 0.67 ? 2 : z >= -0.67 ? 1 : 0;
    text = `${lage === 2 ? 'über' : lage === 1 ? 'im Bereich' : 'unter'} dem Mittel von ${de(r.ms[0], klein ? 2 : 1)} ${klein ? 's' : 'km/h'}`.replace('im Bereich dem Mittel', 'im Bereich des Mittels');
  } else { lage = v > r.r[1] ? 2 : v >= r.r[0] ? 1 : 0; text = `${lage === 2 ? 'über' : lage === 1 ? 'im' : 'unter dem'} Bereich ${de(r.r[0], 1)} bis ${de(r.r[1], 1)} km/h`.replace('über Bereich', 'über dem Bereich'); }
  let band = ['fokus', 'mittel', 'gut'][lage];
  if (band === 'fokus' && r.elite && !['leistung', 'profi'].includes(a.level)) band = 'mittel';
  const fb = !a.sport || /fu(ß|ss)ball/i.test(a.sport);
  return { text, band: fb ? band : null, wer: r.wer, q: r.q };
}
function composite(w, s) { return num(w.ll) && num(w['a' + s]) && num(w['m' + s]) && num(w['l' + s]) ? (w['a' + s] + w['m' + s] + w['l' + s]) / (3 * w.ll) * 100 : null; }

// Kraftausdauer: Bezeichnung, Einheit, Ziel, Untergrenze für Solide
const KRAFT = { bridge: ['Wiederholungen', '', 'bridgeZiel', c => c.bridgeMin], plank: ['Haltezeit, oberes Bein', 's', 'plankZiel', c => c.plankZiel * 0.8], wade: ['Wiederholungen', '', 'wadeZiel', c => c.wadeMin] };

// Ein einzelner Testeintrag: Fakten, Ampel, schwächere Seite
function bewerte(key, t, a, datum, cfg, t10) {
  const o = { key, datum, fakten: [], band: null, schwach: null, paare: [], roh: t };
  if (!hatDaten(key, t)) return null;
  const w = werte(key, t), f = (l, v, h) => o.fakten.push({ l, v, h });
  const paar = (l, L, R, e, n, besser = 'mehr') => { if (num(L) || num(R)) o.paare.push({ l, L, R, e, n, besser }); };
  if (key === 'hop') {
    paar('Sprünge in 30 s', w.L, w.R, '', 0);
    const v = [w.L, w.R].filter(num);
    if (v.length) { const m = Math.min(...v); o.band = m >= cfg.hopMin ? 'gut' : m >= cfg.hopMin * 0.8 ? 'mittel' : 'fokus'; o.min = m; o.ziel = cfg.hopMin; }
    if (v.length === 2) { o.lsi = Math.min(...v) / Math.max(...v) * 100; f('Schwächere Seite', de(o.lsi) + ' % der stärkeren'); if (o.lsi < cfg.lsi) { o.band = schlechter(o.band, 'mittel'); o.schwach = w.L < w.R ? 'L' : 'R'; } }
    if (num(w.eL) || num(w.eR)) f('Fehler', `L ${de(w.eL) || '–'}, R ${de(w.eR) || '–'}`);
  } else if (key === 'stand') {
    paar('Zeit mit geschlossenen Augen', w.L, w.R, 's', 0);
    const v = [w.L, w.R].filter(num);
    if (v.length) { const m = Math.min(...v); o.min = m; o.ziel = cfg.standZiel; o.band = m >= cfg.standZiel ? 'gut' : m >= 10 ? 'mittel' : 'fokus'; }
    if (v.length === 2 && Math.abs(w.L - w.R) >= 10) o.schwach = w.L < w.R ? 'L' : 'R';
  } else if (KRAFT[key]) {
    const [l, e, ziel, min] = KRAFT[key], v = [w.L, w.R].filter(num); paar(l, w.L, w.R, e, 0);
    if (v.length) { o.min = Math.min(...v); o.ziel = cfg[ziel]; o.band = o.min >= o.ziel ? 'gut' : o.min >= min(cfg) ? 'mittel' : 'fokus'; }
    if (v.length === 2 && Math.max(...v) > 0) { o.unter = 100 - Math.min(...v) / Math.max(...v) * 100; f('Seitenunterschied', de(o.unter) + ' %'); if (o.unter >= cfg.kraftSeite) o.schwach = w.L < w.R ? 'L' : 'R'; }
  } else if (key === 'lauf') {
    const Z = o.z = { L: zaehle('lauf', t.cL), R: zaehle('lauf', t.cR) }, voll = ['L', 'R'].filter(s => Z[s].n === Z[s].von); o.punkte = Object.fromEntries(voll.map(s => [s, Z[s].auff.length]));
    for (const s of ['L', 'R']) if (Z[s].n) f(`${s === 'L' ? 'Linke' : 'Rechte'} Seite${t.von && t.von[s] ? ' vom ' + t.von[s].split('-').reverse().join('.') : ''}`, voll.includes(s) ? `${Z[s].auff.length} von 12 Punkten` : `${Z[s].n} von 12 beurteilt`, [...new Set(Z[s].auff.map(k => k[1].split(':')[0]))].join(', '));
    if (voll.length) { o.max = Math.max(...voll.map(s => o.punkte[s])); o.band = o.max >= cfg.smas ? 'fokus' : o.max >= 4 ? 'mittel' : 'gut'; }
    if (voll.length === 2 && Math.abs(o.punkte.L - o.punkte.R) >= 3) o.schwach = o.punkte.L > o.punkte.R ? 'L' : 'R';
  } else if (key === 'ybt') {
    const cL = composite(w, 'L'), cR = composite(w, 'R'); o.cL = cL; o.cR = cR; o.diff = {};
    paar('Vorn', w.aL, w.aR, 'cm', 1); paar('Hinten innen', w.mL, w.mR, 'cm', 1); paar('Hinten außen', w.lL, w.lR, 'cm', 1); paar('Summenwert', cL, cR, '%', 1);
    for (const r of ['a', 'm', 'l']) if (num(w[r + 'L']) && num(w[r + 'R'])) o.diff[r] = rund(w[r + 'L'] - w[r + 'R'], 2);
    const gross = ['a', 'm'].filter(r => Math.abs(o.diff[r] || 0) >= cfg.ybt); o.gross = gross;
    if (Object.keys(o.diff).length === 3 || num(cL) || num(cR)) o.band = 'gut';
    const cs = [cL, cR].filter(num); if (cs.length && Math.min(...cs) < cfg.ybtComp) o.band = 'mittel';
    if (gross.length) { o.band = 'fokus'; const s = gross.reduce((x, r) => x + o.diff[r], 0); o.schwach = s < 0 ? 'L' : 'R'; }
  } else if (key === 'k2w') {
    paar('Abstand', w.L, w.R, 'cm', 1);
    if (num(w.L) && num(w.R)) { const d = Math.abs(w.L - w.R); f('Seitenunterschied', de(d, 1) + ' cm'); o.band = d >= cfg.k2w ? 'mittel' : 'gut'; if (d >= cfg.k2w) o.schwach = w.L < w.R ? 'L' : 'R'; }
  } else if (key === 'squat') {
    const z = zaehle('squat', t.c); o.z = z; o.band = ampel(z, cfg);
    if (z.n) f('Auffällig', `${z.auff.length} von ${z.n} Punkten`, z.auff.map(k => k[1]).join(', '));
    if (t.heel) f('Fersen erhöht', t.heel === 'besser' ? 'deutlich besser' : 'kaum Unterschied');
  } else if (key === 'hinge' || key === 'step' || key === 'cod') {
    const L = zaehle(key, t.cL), R = zaehle(key, t.cR); o.zL = L; o.zR = R; o.band = schlechter(ampel(L, cfg), ampel(R, cfg));
    for (const [s, z] of [['L', L], ['R', R]]) if (z.n) f(TESTS[key].seiten[s === 'L' ? 0 : 1], `${z.auff.length} von ${z.n} auffällig`, z.auff.map(k => k[1]).join(', '));
    if (L.n >= 3 && R.n >= 3 && Math.abs(L.auff.length / L.n - R.auff.length / R.n) >= 0.3) o.schwach = L.auff.length / L.n > R.auff.length / R.n ? 'L' : 'R';
    if (key === 'cod') {
      paar('505-Zeit nach Drehbein', w.tL, w.tR, 's', 2, 'weniger');
      if (num(w.tL) && num(w.tR)) { o.asym = Math.abs(w.tL - w.tR) / Math.min(w.tL, w.tR) * 100; f('Seitenunterschied Zeit', de(o.asym, 1) + ' %'); if (o.asym >= cfg.cod) o.schwach = o.schwach || (w.tL > w.tR ? 'L' : 'R'); }
      if (num(t10)) { const d = ['L', 'R'].filter(s => num(w['t' + s])).map(s => `${s} ${de(w['t' + s] - t10, 2)} s`); if (d.length) f('Verlust durch die Drehung', d.join(', '), '505-Zeit minus 10-m-Zeit'); }
    }
  } else if (key === 'sprint') {
    if (num(w.t30)) { f('30 m', de(w.t30, 2) + ' s'); if (t.zm !== 'hand') { o.ref = vergleich('sprint', w.t30, a, datum); if (o.ref) o.band = o.ref.band; } else o.hand = true; }
    if (num(w.t10)) f('10 m', de(w.t10, 2) + ' s'); if (num(w.t5)) f('5 m', de(w.t5, 2) + ' s');
    if (num(w.t10) && num(w.t30) && w.t30 > w.t10) f('Tempo von 10 bis 30 m', de(20 / (w.t30 - w.t10) * 3.6, 1) + ' km/h', 'Durchschnitt, nicht Höchsttempo');
    o.t10 = w.t10;
  } else if (key === 'ift') {
    if (num(w.v)) { f('Endgeschwindigkeit', de(w.v, 1) + ' km/h', w.v * 2 % 1 ? 'Bitte prüfen: Die Stufen gehen in Schritten von 0,5' : t.art === 'bahn' ? 'Bahn ohne Wende, nicht mit den Pendelwerten verglichen' : ''); if (t.art !== 'bahn') o.ref = vergleich('ift', w.v, a, datum); if (o.ref) o.band = o.ref.band; o.strecke = Math.round(w.v / 3.6 * cfg.ift / 100 * 15); f(`15 s Lauf bei ${cfg.ift} %`, o.strecke + ' m', 'geradeaus, ohne Wende'); }
  } else if (key === 'own') {
    for (const i of t.items || []) if (i.name) { if (num(i.L) && num(i.R)) paar(i.name, i.L, i.R, i.unit || '', 1); else if (num(i.L) || num(i.R)) f(i.name, de(num(i.L) ? i.L : i.R, 2).replace(/,?0+$/, m => m[0] === ',' ? '' : m) + ' ' + (i.unit || '')); }
  }
  if (t.pain) o.schmerz = t.pain;
  return o;
}

// Hauptwert für Verlauf und Teamvergleich: Wert, Stellen, Einheit, Richtung, Messfehler
const beide = w => num(w.L) && num(w.R) ? Math.min(w.L, w.R) : null;
const HAUPT = { bridge: [beide, 0, '', 1], plank: [beide, 0, 's', 1], wade: [beide, 0, '', 1], lauf: [(w, t) => { const z = [zaehle('lauf', t.cL), zaehle('lauf', t.cR)]; return z.every(x => x.n === 12) ? Math.max(...z.map(x => x.auff.length)) : null; }, 0, 'Punkte', -1, 3], stand: [w => num(w.L) && num(w.R) ? Math.min(w.L, w.R) : null, 0, 's', 1], hop: [w => num(w.L) && num(w.R) ? Math.min(w.L, w.R) : null, 0, '', 1], sprint: [w => w.t30, 2, 's', -1], ift: [w => w.v, 1, 'km/h', 1], ybt: [w => { const c = [composite(w, 'L'), composite(w, 'R')].filter(num); return c.length === 2 ? Math.min(...c) : null; }, 1, '%', 1], k2w: [w => num(w.L) && num(w.R) ? Math.min(w.L, w.R) : null, 1, 'cm', 1] };
const hauptwert = (key, t) => { if (!HAUPT[key] || !t) return null; const v = HAUPT[key][0](werte(key, t), t); return num(v) ? v : null; };

function analyse(a, sessions, cfgIn) {
  const cfg = Object.assign({}, VORGABE, cfgIn), S = sessions.filter(s => s.athlete === a.id).sort((x, y) => x.date < y.date ? 1 : -1);
  const neu = (k, n = 0) => S.filter(s => hatDaten(k, (s.t || {})[k]))[n];
  const T = {}, hin = [], pot = {}, zonen = {};
  const sp = S.find(s => s.t && s.t.sprint && num(werte('sprint', s.t.sprint).t10)), t10 = sp && sp.t.sprint.zm !== 'hand' ? werte('sprint', sp.t.sprint).t10 : null;
  for (const k of Object.keys(TESTS)) {
    const s = neu(k); if (!s) continue;
    let t = s.t[k];
    // Sprintvideo: Oft wird nur eine Seite gefilmt, die andere kommt dann vom letzten vollständigen Video
    if (k === 'lauf') for (const c of ['L', 'R']) if (!zaehle('lauf', t['c' + c]).n) { const x = S.find(x => x.date < s.date && x.t && x.t.lauf && zaehle('lauf', x.t.lauf['c' + c]).n === 12); if (x) t = { ...t, ['c' + c]: x.t.lauf['c' + c], von: { ...t.von, [c]: x.date } }; }
    T[k] = bewerte(k, t, a, s.date, cfg, t10);
    const v = S.filter(x => x.date <= s.date).map(x => [x.date, hauptwert(k, (x.t || {})[k])]).filter(x => x[1] != null).reverse();
    T[k].verlauf = v; if (v.length > 1) { const d = v[v.length - 1][1] - v[v.length - 2][1]; T[k].delta = { d, seit: v[v.length - 2][0], n: HAUPT[k][1], e: HAUPT[k][2], gut: d * HAUPT[k][3] > 0 }; }
  }
  const zone = (z, s, st) => { for (const x of s === 'L' || s === 'R' ? [s] : ['L', 'R']) { const k = z + x; zonen[k] = Math.max(zonen[k] || 0, st); } };
  const h = (id, stufe, titel, text, beleg, q, z, s) => { hin.push({ id, stufe, titel, text, beleg, q: q || [] }); if (z) zone(z, s, stufe === 'klar' ? 3 : stufe === 'hinweis' ? 2 : 1); };
  const p = (id, prio, warum, plan) => { if (!pot[id] || pot[id].prio < prio) pot[id] = { id, prio, titel: PLAN[id][0], plan: plan || PLAN[id][1], beleg: PLAN[id][2], q: PLAN[id][3], warum: pot[id] ? pot[id].warum + ' ' + warum : warum }; else pot[id].warum += ' ' + warum; };

  // 1. Schmerz geht vor
  const weh = (a.pain || []).filter(x => x.region);
  for (const x of weh) h('weh-' + x.region + (x.side || ''), 'klar', `Aktuelle Beschwerden: ${ZONEN[x.region]} ${seiteName(x.side)}`.trim(), `${num(x.nrs) ? `Stärke ${x.nrs} von 10. ` : ''}${x.note ? x.note + '. ' : ''}Erst abklären, dann belasten und Testwerte dieser Region vorsichtig lesen.`, 'praxis', [], x.region, x.side);
  for (const k in T) if (T[k].schmerz) h('testweh-' + k, 'klar', `Schmerz beim Test ${TESTS[k].name}${T[k].schmerz === 'B' ? '' : ' ' + seiteName(T[k].schmerz)}`, 'Ein schmerzhafter Test wird nicht als Leistung gewertet. Ursache klären und später wiederholen.', 'praxis', [], { step: 'knie', stand: 'fuss', hop: 'fuss', ybt: 'knie', k2w: 'fuss', squat: 'knie', hinge: 'osh', bridge: 'osh', plank: 'leiste', wade: 'wade', lauf: 'osh', cod: 'knie', sprint: 'osh', ift: 'wade' }[k], T[k].schmerz);
  for (const k in T) if (T[k].schmerz) T[k].band = 'schmerz';

  // 2. Vorverletzungen
  const jetzt = S[0] ? S[0].date : a.stand || new Date().getFullYear() + '-12', monate = d => d ? (+jetzt.slice(0, 4) - +d.slice(0, 4)) * 12 + (+jetzt.slice(5, 7) - +d.slice(5, 7)) : null;
  const hist = (a.hist || []).filter(x => x.region);
  for (const x of hist) {
    const m = monate(x.date), frisch = m != null && m <= 12 && m >= 0, id = 'hist-' + x.region + (x.side || '') + (x.date || ''), sn = seiteName(x.side);
    const wo = `${ZONEN[x.region]} ${sn}`.trim(), wann = m == null ? '' : m < 1 ? 'in diesem Monat' : m <= 24 ? `vor ${m} Monat${m === 1 ? '' : 'en'}` : `vor etwa ${Math.round(m / 12)} Jahren`;
    const offen = x.full === 'nein' ? ' Nach eigener Angabe noch nicht wieder voll belastbar.' : '';
    if (x.region === 'osh') { h(id, 'hinweis', `Vorverletzung: ${wo}`, `${x.type || 'Verletzung'}${wann ? ' ' + wann : ''}. In Studien war das Risiko für dieselbe Region nach früherer Verletzung etwa 2,7-fach, nach kürzlicher etwa 4,8-fach.${offen}`, 'gut', ['green'], 'osh', x.side); p('nordic', frisch ? 90 : 75, `Vorverletzung ${wo}.`); }
    else if (x.type === 'Kreuzbandverletzung') { h(id, 'hinweis', `Kreuzbandverletzung ${sn}`.trim(), `${wann ? wann[0].toUpperCase() + wann.slice(1) + '. ' : ''}In Studien danach auch etwa 1,7-fach mehr Verletzungen der hinteren Oberschenkelmuskulatur.${offen}`, 'gut', ['green'], 'knie', x.side); p('nordic', 65, 'Frühere Kreuzbandverletzung.'); }
    else { h(id, frisch || offen ? 'hinweis' : 'beob', `Vorverletzung: ${wo}`, `${x.type || 'Verletzung'}${wann ? ' ' + wann : ''}.${x.region === 'wade' ? ' Frühere Wadenzerrungen gehen in Studien mit etwa 1,5-fach mehr Verletzungen der hinteren Oberschenkelmuskulatur einher.' : ' Region bei Belastungssteigerung im Blick behalten.'}${offen}`, x.region === 'wade' ? 'gut' : 'praxis', x.region === 'wade' ? ['green'] : [], x.region, x.side); if (x.region === 'leiste') p('adduktor', frisch ? 85 : 70, `Vorverletzung ${wo}.`); }
  }

  // 3. Einzelne Tests
  const { step, stand, hop, ybt, k2w, squat, hinge, bridge, plank, wade, cod, sprint, lauf, ift } = T, ok = x => x && !x.schmerz;
  if (ok(stand) && num(stand.min) && stand.min < cfg.standZiel) {
    const w = stand.roh, unter = ['L', 'R'].filter(s => num(w[s]) && w[s] < 10), alt = hist.some(x => x.region === 'fuss');
    if (unter.length) h('stand', 'hinweis', `Einbeinstand blind unter 10 s: ${unter.length === 2 ? 'beidseits' : seiteName(unter[0])}`, `Sprunggelenk genauer ansehen: frühere Umknicktraumen, Stabilität, Beweglichkeit.${alt ? ' Eine Vorverletzung am Fuß ist eingetragen.' : ''} In einer Studie verletzten sich Sportler, die 10 s nicht schafften, etwa 2,5-mal so oft am Sprunggelenk, die Schätzung ist unsicher.`, 'begrenzt', ['slb'], 'fuss', unter.length === 2 ? 'B' : unter[0]);
    p('stand', unter.length ? (alt ? 74 : 61) : 39, `Einbeinstand blind ${de(stand.min)} s, Ziel ${cfg.standZiel} s.`);
  }
  if (ok(step) && (step.band === 'fokus' || step.band === 'mittel')) p('einbein', step.band === 'fokus' ? 63 : 43, `Step-Down: links ${step.zL.auff.length}, rechts ${step.zR.auff.length} Punkte auffällig.`);
  if (ok(hop)) {
    if (num(hop.lsi) && hop.lsi < cfg.lsi) h('hop-lsi', 'beob', `Seithüpfen: ${seiteName(hop.schwach)} schwächer`, `Die schwächere Seite erreicht ${de(hop.lsi)} % der stärkeren, übliche Praxisgrenze ${cfg.lsi} %. Als Trainingsziel sinnvoll, als Risikomaß unsicher: In einer Studie sprangen später Verletzte sogar mehr.`, 'begrenzt', ['falt', 'konv'], 'fuss', hop.schwach);
    if (num(hop.min) && hop.min < cfg.hopMin) p('reaktiv', hop.band === 'fokus' ? 60 : 45, `Seithüpfen ${hop.min} statt mindestens ${cfg.hopMin}.`);
    else if (num(hop.lsi) && hop.lsi < cfg.lsi) p('reaktiv', 40, 'Seitenunterschied beim Seithüpfen.');
  }
  if (ok(ybt)) {
    for (const r of ybt.gross || []) { const s = ybt.diff[r] < 0 ? 'L' : 'R'; h('ybt-' + r, r === 'm' ? 'hinweis' : 'beob', `Y-Balance ${r === 'a' ? 'vorn' : 'hinten innen'}: ${de(Math.abs(ybt.diff[r]), 1)} cm weniger, Stand ${seiteName(s)}`, r === 'm' ? 'Ab 4 cm Unterschied war in einer Fußballstudie mit 74 Spielern die Verletzungschance erhöht, andere Studien fanden das nicht. Einmal nachmessen, der Messfehler liegt um 3 cm.' : 'Einzelne Studien fanden ab 4 cm mehr Verletzungen, die meisten nicht. Einmal nachmessen, der Messfehler liegt um 3 cm.', 'begrenzt', r === 'm' ? ['gonell', 'plisky'] : ['plisky'], r === 'a' ? 'fuss' : 'huefte', s); }
    if ((ybt.gross || []).length) p('einbein', 62, `Seitenunterschied in der Y-Balance ab ${cfg.ybt} cm.`); else if (ybt.band === 'mittel') p('einbein', 42, `Summenwert der Y-Balance unter dem Ziel von ${cfg.ybtComp} %.`);
  }
  const kn = ok(k2w) && k2w.band === 'mittel';
  const sq = k => ok(squat) && squat.z.auff.some(x => x[0] === k);
  if (ok(squat)) {
    const fersen = sq('fersen'), knoechel = squat.roh.heel === 'besser';
    if (knoechel && squat.z.auff.length) p('knoechel', 58, `Kniebeuge mit erhöhten Fersen deutlich besser${kn ? ', dazu Seitenunterschied beim Knie-zur-Wand-Test' : ''}.`);
    else if (fersen) p('knoechel', 44, 'Fersen heben in der Kniebeuge ab.');
    if ((squat.band === 'fokus' || squat.band === 'mittel') && !knoechel) p('squat', squat.band === 'fokus' ? 57 : 41, `${squat.z.auff.length} von ${squat.z.n} Punkten auffällig${squat.roh.heel === 'gleich' ? ', erhöhte Fersen ändern wenig. Das spricht eher für Hüfte, Rumpf oder Technik' : ''}.`);
    if (squat.band === 'fokus') h('squat', 'beob', 'Überkopfkniebeuge mit mehreren Auffälligkeiten', 'Das zeigt Trainingsbedarf. Ein Verletzungsrisiko lässt sich daraus kaum ableiten, solche Bewegungstests erkennen nur einen kleinen Teil der später Verletzten.', 'begrenzt', ['fms']);
  }
  if (kn) p('knoechel', 46, `Knie-zur-Wand ${seiteName(k2w.schwach)} deutlich geringer.`);
  if (ok(hinge) && (hinge.band === 'fokus' || hinge.band === 'mittel')) p('hinge', hinge.band === 'fokus' ? 56 : 40, `Standwaage: links ${hinge.zL.auff.length}, rechts ${hinge.zR.auff.length} Punkte auffällig.`);
  if (ok(cod)) {
    const front = ['cL', 'cR'].map(c => zaehle('cod', cod.roh[c], 'front').auff);
    front.forEach((x, i) => { if (x.length >= 2 || x.some(k => k[0] === 'knie')) h('cod-' + i, 'hinweis', `180°-Drehung, Drehbein ${i ? 'rechts' : 'links'}: ${x.map(k => k[1]).join(', ')}`, 'Solche Merkmale gehen im Labor mit höherer Kniebelastung einher, untersucht vor allem bei 90°. Technisch gut trainierbar.', 'begrenzt', ['cmas', 'codtr'], 'knie', i ? 'R' : 'L'); });
    if (cod.band === 'fokus' || cod.band === 'mittel') p('bremsen', cod.band === 'fokus' ? 66 : 48, `Richtungswechsel: links ${cod.zL.auff.length}, rechts ${cod.zR.auff.length} Punkte auffällig.`);
    if (num(cod.asym) && cod.asym >= cfg.cod) { h('cod-asym', 'beob', `505: ${de(cod.asym)} % Unterschied zwischen den Drehbeinen`, 'Im Nachwuchs sind im Mittel 4 bis 8 % üblich. Erst nach einem zweiten Messtag ernst nehmen.', 'begrenzt', ['codasym'], 'knie', cod.schwach); p('bremsen', 50, 'Deutlicher Seitenunterschied im 505.'); }
    if (ok(sprint) && sprint.band === 'gut' && cod.band === 'fokus') p('bremsen', 72, 'Das Tempo ist besser entwickelt als die Bremstechnik.');
  }
  if (ok(sprint) && sprint.band === 'fokus') p('tempo', 47, `30 m ${sprint.ref.text}.`); else if (ok(sprint) && sprint.band === 'mittel') p('tempo', 30, `30 m ${sprint.ref.text}.`);
  if (ok(ift) && num(ift.strecke) && (ift.band === 'fokus' || ift.band === 'mittel')) p('ausdauer', ift.band === 'fokus' ? 49 : 32, `30-15 ${ift.ref.text}.`, `15 s Lauf, 15 s Pause, 2 Blöcke von 6 bis 8 min. Laufstrecke bei ${cfg.ift} %: ${ift.strecke} m geradeaus. Mit Wende kürzer.`);

  const vor = z => hist.some(x => x.region === z);
  if (ok(bridge) && num(bridge.min) && bridge.min < cfg.bridgeZiel) {
    if (bridge.band === 'fokus') h('bridge', vor('osh') ? 'hinweis' : 'beob', `Hamstring-Bridge: ${bridge.min} Wiederholungen auf der schwächeren Seite`, `Vertragsspieler schaffen im Mittel etwa 33.${vor('osh') ? ' Nach der Vorverletzung in dieser Region besonders beachten.' : ''} In einer Studie im Australian Football hatten später Verletzte vorher rechts niedrigere Werte. Der Test misst Kraftausdauer, nicht Maximalkraft.`, 'begrenzt', ['freck', 'slbt'], 'osh', bridge.schwach);
    p('bridge', bridge.band === 'fokus' ? 67 : 38, `Hamstring-Bridge ${bridge.min}, Ziel ${cfg.bridgeZiel}.`);
  }
  if (ok(plank) && num(plank.min) && plank.min < cfg.plankZiel) {
    if (plank.band === 'fokus') h('plank', vor('leiste') ? 'hinweis' : 'beob', `Copenhagen-Plank: ${plank.min} s statt mindestens ${cfg.plankZiel} s`, `${vor('leiste') ? 'Nach der Vorverletzung in der Leiste besonders beachten. ' : ''}Schwache Adduktoren gingen bei Profis mit etwas mehr Adduktorenverletzungen einher, gemessen mit einem Kraftmesser. Für die Haltezeit selbst gibt es keine Risikodaten.`, 'begrenzt', ['mosler', 'plank'], 'leiste', plank.schwach);
    p('adduktor', plank.band === 'fokus' ? 69 : 52, `Copenhagen-Plank ${plank.min} s, mindestens ${cfg.plankZiel} s.`);
  }
  if (ok(wade) && num(wade.min) && wade.min < cfg.wadeZiel) p('wade', wade.band === 'fokus' ? (vor('wade') ? 73 : 59) : (vor('wade') ? 53 : 37), `Wadenheben ${wade.min}, Ziel ${cfg.wadeZiel}.${vor('wade') ? ' Vorverletzung an der Wade.' : ''}`);
  if (ok(lauf) && num(lauf.max)) {
    const hoch = ['L', 'R'].filter(s => lauf.punkte[s] >= cfg.smas);
    if (hoch.length) h('lauf', 'hinweis', `Sprintvideo: ${hoch.map(s => `${seiteName(s)} ${lauf.punkte[s]}`).join(', ')} von 12 Punkten`, 'In einer Studie mit 126 Profis hatten Spieler mit späterer Hamstring-Verletzung im Median 6 Punkte, die übrigen 4. Auch ein Drittel der Unverletzten lag über dem Grenzwert, der Score zeigt also Technikbedarf und sagt keine Verletzung voraus.', 'begrenzt', ['smas', 'smasbau'], 'osh', hoch.length === 2 ? 'B' : hoch[0]);
    if (lauf.max >= 4) p('lauf', hoch.length ? (vor('osh') ? 82 : 66) : 34, `Sprintvideo ${lauf.max} von 12 Punkten.`);
  }

  // 4. Muster über mehrere Tests
  const innen = [sq('knie') && 'Kniebeuge', ok(hinge) && [hinge.zL, hinge.zR].some(z => z.auff.some(k => k[0] === 'knie')) && 'Standwaage', ok(step) && [step.zL, step.zR].some(z => z.auff.some(k => k[0] === 'knie')) && 'Step-Down', ok(cod) && [cod.zL, cod.zR].some(z => z.auff.some(k => k[0] === 'knie')) && 'Richtungswechsel'].filter(Boolean);
  const innenL = [hinge && hinge.zL, step && step.zL, cod && cod.zL].some(z => z && z.auff.some(k => k[0] === 'knie')), innenR = [hinge && hinge.zR, step && step.zR, cod && cod.zR].some(z => z && z.auff.some(k => k[0] === 'knie')), innenSeite = sq('knie') || innenL === innenR ? 'B' : innenL ? 'L' : 'R';
  if (innen.length > 1) { h('innen', 'hinweis', `Knie nach innen in ${innen.length} Tests`, `${innen.join(', ')}. Ein Muster über mehrere Aufgaben wiegt mehr als eine Einzelbeobachtung.`, 'praxis', [], 'knie', innenSeite); p('knie', 68, `Knie nach innen in ${innen.join(' und ')}.`); }
  else if (innen.length) p('knie', 43, `Knie nach innen: ${innen[0]}.`);
  const seiten = { L: [], R: [] }; for (const k of Object.keys(T)) if (ok(T[k]) && T[k].schwach) seiten[T[k].schwach].push(TESTS[k].name);
  let schwach = null;
  for (const s of ['L', 'R']) if (seiten[s].length >= 2 && seiten[s].length > seiten[s === 'L' ? 'R' : 'L'].length) {
    schwach = { s, tests: seiten[s] };
    const alt = hist.filter(x => x.side === s && !['arm', 'kopf', 'ruecken'].includes(x.region));
    h('seite', 'hinweis', `${s === 'L' ? 'Linkes' : 'Rechtes'} Bein in ${seiten[s].length} Tests schwächer`, `${seiten[s].join(', ')}.${alt.length ? ` Dieselbe Seite war schon verletzt (${alt.map(x => ZONEN[x.region]).join(', ')}). Die Reha ist funktionell vielleicht nicht abgeschlossen.` : ''}`, 'praxis', []);
    p('seite', alt.length ? 88 : 64, `${s === 'L' ? 'Linkes' : 'Rechtes'} Bein in ${seiten[s].join(', ')} schwächer.`, `Einbeinige Übungen ${seiteName(s)} beginnen und ${seiteName(s)} einen Satz mehr, 6 bis 8 Wochen, dann nachtesten.`);
  }
  if (/fu(ß|ss)ball/i.test(a.sport || '') && Object.keys(T).length) p('warm', 20, 'Sinnvoll für alle im Fußball, unabhängig vom Testergebnis.');

  const st = { klar: 0, hinweis: 1, beob: 2 };
  hin.sort((x, y) => st[x.stufe] - st[y.stufe]);
  const staerken = Object.keys(T).filter(k => T[k].band === 'gut');
  const fehlt = Object.keys(TESTS).filter(k => k !== 'own' && !TESTS[k].optional && !T[k]);
  return { tests: T, hinweise: hin, potenziale: Object.values(pot).sort((x, y) => y.prio - x.prio), zonen, schwach, staerken, fehlt, letzte: S[0] && S[0].date };
}

// Kürzel wie "K.B. #33 (U23)" in Kürzel, Rückennummer und Zusatz zerlegen
function kuerzel(c) { c = String(c || ''); const nr = (c.match(/#\s*(\d{1,3})/) || [])[1] || '', zusatz = (c.match(/\(([^)]+)\)/) || [])[1] || ''; return { nr, zusatz, kurz: c.replace(/#\s*\d{1,3}/, '').replace(/\([^)]*\)/, '').replace(/\s+/g, ' ').trim() || c }; }
// Eingabe beim Anlegen: eine Zeile pro Person mit Feldern, oder viele Personen in einer Zeile, mit Komma getrennt
function kaderzeilen(text) {
  const F = x => /^(19|20)\d\d$|^[mwlr]$/i.test(x);
  return String(text || '').split('\n').flatMap(z => {
    if (/[;\t]/.test(z)) return [z.split(/[;\t]/).map(x => x.trim())];
    const t = z.split(',').map(x => x.trim()).filter(Boolean), liste = t.length > 1 && !t.some(F) && (t.every(x => /[\d.]/.test(x)) || t.length > 5);
    return liste ? t.map(x => [x]) : [t];
  }).filter(z => z[0]);
}

// "Max Muster 12" je Zeile: Name und Rückennummer, U23 und Ähnliches am Ende stört nicht
const namenliste = text => String(text || '').split(/[\n,;]/).map(z => z.trim().match(/^(\D+?)[\s#]+(\d{1,3})(?:\s*\(?U\d\d\)?)?$/)).filter(Boolean).map(m => ({ name: m[1].trim(), nr: String(+m[2]) }));

const api = { namenliste, kuerzel, kaderzeilen, VORGABE, ZONEN, VERLETZUNGEN, TESTS, QUELLEN, REF, PLAN, analyse, bewerte, hatDaten, hauptwert, gueltig, zaehle, vergleich, werte, de, num, alter, seiteName, HAUPT };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BP = api;
})(typeof self !== 'undefined' ? self : this);
