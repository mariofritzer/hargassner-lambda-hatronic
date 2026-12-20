/* Hargassner Felder Karte v21
 * Zeigt alle Felder der pm-Zeile live an, mit Verlaufslinien, Filter, Suche,
 * Anordnen und Größe ändern per Ziehen, Kombifeldern (Ist/Soll), Statuseffekten
 * und einer Verbrennungs-Bewertung.
 *
 * Karten-YAML:
 *   type: custom:hargassner-felder-card
 *   title: Hargassner Felder
 *   chip_breite: 130
 *   beschreibung: true
 *   grid_options:
 *     columns: full
 */

const TAG = {
  s: { icon: "mdi:check", name: "sicher zugeordnet", bg: "rgba(76,175,80,.38)" },
  u: { icon: "mdi:help", name: "unbekannt, ändert sich", bg: "rgba(255,152,0,.42)" },
  h: { icon: "mdi:pound", name: "Digitalwort (Hex)", bg: "rgba(156,39,176,.36)" },
  z: { icon: "mdi:counter", name: "vermutlich Zähler", bg: "rgba(33,150,243,.38)" },
  k: { icon: "mdi:chart-line", name: "Heizkurve? (Vermutung)", bg: "rgba(233,30,99,.34)" },
  c: { icon: "mdi:minus", name: "konstant, Platzhalter", bg: "rgba(128,128,128,.28)" },
};

const BEKANNT = {
  0: ["Kesselstatus", "Hargassner Kesselstatus Code"],
  1: ["Abgas-O2", "Hargassner Abgas-O2"],
  2: ["Kessel", "Hargassner Kesseltemperatur"],
  3: ["Rauchgas", "Hargassner Rauchgastemperatur"],
  4: ["Außen", "Hargassner Außentemperatur"],
  5: ["Außen Ø", "Hargassner Außentemperatur gemittelt"],
  6: ["Vorlauf Heizkreis 1", "Hargassner Vorlauf HK1"],
  7: ["Vorlauf Heizkreis 2", "Hargassner Vorlauf HK2"],
  8: ["Vorlauf Heizkreis 1 Soll", "Hargassner Vorlauf HK1 Soll"],
  9: ["Vorlauf Heizkreis 2 Soll", "Hargassner Vorlauf HK2 Soll"],
  10: ["Boiler", "Hargassner Boilertemperatur"],
  11: ["Fremdwärme", "Hargassner Fremdwärmetemperatur"],
  12: ["Förderung", "Hargassner Förderung"],
  13: ["Kessel Soll", "Hargassner Kesseltemperatur Soll"],
  14: ["Raum Heizkreis 1", "Hargassner Raumtemperatur HK1"],
  15: ["Raum Heizkreis 2", "Hargassner Raumtemperatur HK2"],
  16: ["Strom Einschubschnecke", "Hargassner Strom Einschubschnecke"],
  17: ["Strom Raumaustragung", "Hargassner Strom Raumaustragung"],
  18: ["Strom Rostmotor", "Hargassner Strom Rostmotor"],
  19: ["Strom Putzmotor", "Hargassner Strom Putzmotor"],
  20: ["Saugzug", "Hargassner Saugzug"],
  21: ["Abgas-O2 Soll", "Hargassner Abgas-O2 Soll"],
  22: ["Soll-Drehzahl Saugzug", "Hargassner UNBEKANNT Feld 022"],
  24: ["Luft × K", "Hargassner UNBEKANNT Feld 024"],
  50: ["Gebläse-Istwert", "Hargassner Luft"],
  95: ["Korrekturfaktor K", "Hargassner Korrekturfaktor K"],
  51: ["Ist-Drehzahl Saugzug", "Hargassner UNBEKANNT Feld 051"],
  60: ["Saugsonde", "Hargassner Saugsonde"],
  61: ["Umschalteinheit Position", "Hargassner Umschalteinheit Positionswert"],
  63: ["Betriebszustand Heizkreis 1", "Hargassner Betriebszustand Heizkreis 1"],
  64: ["Betriebszustand Heizkreis 2", "Hargassner Betriebszustand Heizkreis 2"],
  76: ["Raumfühler Schalter Heizkreis 1", "Hargassner Raumfühler Schalterstellung Heizkreis 1"],
  77: ["Raumfühler Schalter Heizkreis 2", "Hargassner Raumfühler Schalterstellung Heizkreis 2"],
  82: ["Laufzeit Einschubschnecke", "Hargassner Laufzeit Einschubschnecke"],
  85: ["Saugzug Sollwert", "Hargassner Saugzug Sollwert"],
  87: ["Digitalwort 087", "Hargassner Digitalwort 087"],
  88: ["Digitalwort 088", "Hargassner Digitalwort 088"],
  89: ["Digitalwort 089", "Hargassner Digitalwort 089"],
};

const BESCHREIBUNG = {
  1: "Restsauerstoff im Abgas (bestätigt: in der Display-Startseite steht er als „CO2“, ist aber Sauerstoff; ein echter CO₂-Wert läge im Betrieb bei etwa 12 %)",
  2: "Kesseltemperatur",
  3: "Rauchgastemperatur",
  4: "Außentemperatur",
  5: "Außentemperatur, gemittelt",
  6: "Vorlauf Heizkreis 1",
  7: "Vorlauf Heizkreis 2",
  8: "Vorlauf-Sollwert Heizkreis 1",
  9: "Vorlauf-Sollwert Heizkreis 2",
  10: "Boilertemperatur (140 = kein Fühler)",
  11: "Fremdwärmetemperatur",
  12: "Pelletförderung in %: die Einschubschnecke läuft in jedem Zyklus von etwa 10 s so viele Zehntelsekunden wie der Wert (z. B. 40 % = 4 s). Im Leistungsbrand ≈ Feld 24 × Feld 23 / 100, also Luft × K × F",
  13: "Kessel-Sollwert (72 °C): Start bei 70 °C, Gluterhaltung oder Entaschung bei 76 °C",
  14: "Raumtemperatur Heizkreis 1, gemessen vom Raumfühler einschließlich Drehknopf-Verstellung (nicht der Sollwert)",
  15: "Raumtemperatur Heizkreis 2, gemessen vom Raumfühler einschließlich Drehknopf-Verstellung (nicht der Sollwert)",
  16: "Strom Einschubschnecke",
  17: "Strom Raumaustragung (bei dir ohne Funktion, immer 0, da keine Raumaustragungsschnecke vorhanden)",
  18: "Strom Rostmotor",
  19: "Strom Putzmotor: 1,5 bis 1,9 A für etwa 19 s während der Reinigung (bestätigt)",
  20: "Sollwert Saugzuggebläse in % (bestätigt: das ist die Zeile „Luft“ auf der Display-Startseite; 100 % entsprechen etwa 2550 U/min)",
  21: "Sollwert Restsauerstoff (bestätigt: auf der Display-Startseite die Zahl hinter dem Schrägstrich, auf ganze Zahlen gerundet; ohne Lambda-Regelung zeigt das Display dort 0, obwohl dieses Feld dann etwa 8,5 liefert)",
  22: "Soll-Drehzahl des Saugzuggebläses in U/min (geklärt). Der Rohwert aus HA ist in Einheiten zu 30 U/min und wird hier mit 30 multipliziert (HA-Wert 25 = 750 U/min). Rohwert = Feld 20 minus 15, wegen Parameter T4 „Korrektur Lüfter Leistung“ = −15 %. Bei 100 % sind es 85 × 30 = 2550 U/min",
  23: "Wert „F“ in der Display-Startseite (bestätigt, z. B. „F40“). Vermutlich ein Faktor in %: Förderung ≈ Feld 24 × Feld 23 / 100 (passt im Leistungsbrand auf 1 bis 2 Prozentpunkte). 38 bis 43, im Stillstand 40, keine Platinentemperatur (Wärmebildkamera, 18.12.)",
  24: "Luft × K (geklärt, 18.12.): Feld 24 = Feld 20 × K / 100, wobei „K“ der Wert auf der Display-Startseite ist (z. B. 50 × 0,92 = 46, Display K92). „K“ hat kein eigenes Feld und lässt sich als Feld 24 ÷ Feld 20 × 100 berechnen. Nur im Leistungsbrand; in der Zündung gilt es nicht",
  50: "Gebläse-Istwert in % (Vermutung, aus Feld 51 abgeleitet). Korrektur: NICHT die Zeile „Luft“ im Display, die zeigt Feld 20",
  51: "Ist-Drehzahl des Saugzuggebläses in U/min (geklärt: bleibt nach dem Ausschalten 7 min 10 s stehen = Parameter K9 Gebläse-Nachlaufzeit 7 min)",
  62: "wechselt unregelmäßig 7/8, unbekannt",
  95: "Korrekturfaktor „K“ der Display-Startseite (geklärt): K = Feld 24 ÷ Feld 20 × 100, vom ESP32 berechnet, kein Feld der pm-Zeile. Nur im Leistungsbrand ein Wert, sonst „–“. Förderung = Luft × F × K. Was K regelt, ist offen (vermutlich Reglerausgang, Bereich 10 bis 100 laut Parametern T7 und T8)",
  85: "Saugzug-Sollwert der Regelung: gleich dem Saugzug im Leistungsbrand (bestätigt), sonst 0",
  82: "Laufzeit der Einschubschnecke in Minuten: +1 je 60 s Laufzeit (bestätigt)",
  83: "Pelletverbrauch gesamt in kg, rechnerisch (nicht gewogen): Laufzeit der Einschubschnecke × Parameter R9 (9,2 kg/h). Bestätigt über 149 min und 23 kg: 6,5 min je kg, erwartet 60 ÷ 9,2 = 6,52 min. Stimmt nur so genau wie R9 eingestellt ist",
  60: "Saugsonde: Position der automatischen Umschalteinheit (AUE), 1 bis 3; die Umschalteinheit wechselt etwa alle 10 Tage die Sonde (bestätigt)",
  61: "Positionswert der automatischen Umschalteinheit (AUE): etwa 6 bis 7 bei Sonde 1, 71 bei Sonde 2, 130 bei Sonde 3 (passt zu den Parametern R28a bis R28d: Sollpositionen 6,0 / 71,0 / 130,0 / 198,0)",
  63: "Betriebszustand Heizkreis 1: 0 = aus, 1 = Heizen, 2 = Absenken Rampe (Übergang), 3 = Absenken (bestätigt; 4 und 7 wurden früher gesehen, Bedeutung offen)",
  64: "Betriebszustand Heizkreis 2: 0 = aus, 1 = Heizen, 2 = Absenken Rampe (Übergang), 3 = Absenken (bestätigt; 4 und 7 wurden früher gesehen, Bedeutung offen)",
  76: "Schalterstellung am Raumfühler Heizkreis 1: 0 = Uhr, 1 = Mond, 2 = Sonne (bestätigt, Anzeige 18 bis 23 s nach dem Umschalten)",
  77: "Schalterstellung am Raumfühler Heizkreis 2: 0 = Uhr, 1 = Mond, 2 = Sonne (bestätigt, Anzeige 18 bis 23 s nach dem Umschalten)",
  86: "Digitalwort, unbekannt",
  87: "Pumpen, Mischer, Störlampe (Pumpen und Mischer bestätigt, auch Kombinationen wie 53 = beide Mischer zu)",
  88: "Relais, Sauger, Lambdasonden-Heizung (bestätigt: 0x02 Boilerpumpe 2 / Fernleitungspumpe, 0x04 Raumaustragung 5 s nach Saugerstart, 0x10 Netzrelais, 0x40 Pellets-Sauger, 0x80 Lambdasonden-Heizung; 0x20 Heizelement der Zündung noch nicht gesehen)",
  89: "Rost, Putzen, Zündgebläse, Einschubschnecke (bestätigt: 0x01 Putzen Freigabe, 0x02 Putzmotor ein, 0x04 Rostmotor ein, 0x08 Rostmotor rückwärts = Rost zu, 0x10 Zündgebläse, 0x20 Einschubschnecke rückwärts, 0x40 Einschubschnecke ein)",
  90: "Füllstandsmelder (0x02 gesetzt = leer), Saugzuggebläse-Ausgang (0x10), Sicherheitstemperaturbegrenzer (0x01) und externe Anforderung (0x04) unverifiziert; 0x40 ist normal gesetzt und fällt in der Reinigung viermal kurz weg, vermutlich Stellungsschalter der Putzeinrichtung (ca. 70 %)",
  91: "Fernbedienung? (unverifiziert)",
  92: "Digitalwort, unbekannt",
  93: "Digitalwort, unbekannt",
  94: "Digitalwort, unbekannt",
};

for (let i = 52; i <= 59; i++) BESCHREIBUNG[i] = "Heizkurvenpunkt? Zweimal vier Werte: 83/100/116/132 und 81/98/114/130 (Vermutung)";
for (let i = 25; i <= 49; i++) {
  if (i === 43 || i === 44) continue;
  BESCHREIBUNG[i] = "konstant: 140 = kein Fühler (wie Boiler), 100 oder 0 = ungenutzt (Vermutung); Fühlerfeld-Gruppen 25–32, 33–40, 41–48";
}
for (let i = 65; i <= 81; i++) if (i !== 76 && i !== 77) BESCHREIBUNG[i] = "immer 0, Platzhalter";
BESCHREIBUNG[84] = "immer 0, Platzhalter";

const EINHEIT = {
  1: "%", 2: "°C", 3: "°C", 4: "°C", 5: "°C", 6: "°C", 7: "°C", 8: "°C", 9: "°C",
  10: "°C", 11: "°C", 12: "%", 13: "°C", 14: "°C", 15: "°C", 16: "mA", 17: "A",
  18: "A", 19: "A", 20: "%", 21: "%", 22: "U/min", 24: "%", 50: "%", 95: "%", 51: "U/min", 82: "min", 83: "kg",
};

// Skala für den Hintergrundbalken: [min, max, Farbe w=warm, p=Prozent, b=blau]
const SKALA = {
  2: [0, 95, "w"], 3: [0, 200, "w"], 4: [-20, 35, "w"], 5: [-20, 35, "w"],
  6: [0, 90, "w"], 7: [0, 90, "w"], 8: [0, 90, "w"], 9: [0, 90, "w"],
  13: [0, 95, "w"], 12: [0, 100, "p"], 20: [0, 100, "p"], 50: [0, 100, "p"],
  10: [0, 90, "w"], 11: [0, 90, "w"], 14: [0, 30, "w"], 15: [0, 30, "w"],
  1: [0, 21, "b"], 21: [0, 21, "b"], 95: [0, 100, "p"],
};

const STATUS_KURZ = {
  0: "Aus", 1: "Ausbrand", 2: "Saugen", 3: "Rost-Check", 4: "Kessel Start",
  5: "Kessel Start (5)", 6: "Zündüberwachung", 7: "Zündung", 8: "Status 8",
  9: "Leistungsbrand", 10: "Gluterhaltung", 11: "Entaschung", 12: "Entaschung Ausbrand",
  13: "Rostbewegung", 14: "Status 14", 15: "Reinigung Start", 16: "Reinigung",
  17: "Reinigung Ende",
};

const STATUS_LANG = {
  0: "Aus / Frostschutz", 1: "Nachfüllen in Kürze (Ausbrand, ca. 7 min)", 2: "Pellets nachfüllen (Saugen, ca. 1 min)",
  3: "Rost-Check (ca. 4 s)", 4: "Kessel Start (bei Kessel 70 °C)", 5: "Kessel Start (Variante von 4, Regel unklar)", 6: "Einschubschnecke fördert / Zündüberwachung (nur nach Entaschung oder nach Stillstand von mehr als ca. 15 min, Parameter P1)",
  7: "Zündung", 8: "unbekannt", 9: "Leistungsbrand", 10: "Gluterhaltung (ab Kessel 76 °C, Neustart bei 70 °C)",
  11: "Entaschung einleiten (wird am Ende eines Leistungsbrands gestartet, wenn die Leistungsbrand-Zeit seit der letzten Entaschung mindestens 300 min beträgt; bei dieser Anlage gemessen, Parameter Q1, der Standardwert wäre 180 min. Jede dritte Entaschung wird von einer Reinigung gefolgt)", 12: "Entaschung / Ausbrand (10:00 min, Parameter Q3)", 13: "Entaschung / Rostbewegung (ca. 28 bis 36 s)",
  14: "unbekannt", 15: "Reinigung Start (Rost auf und offen halten, ca. 9 s)", 16: "Reinigung (Putzmotor läuft, ca. 19 s)", 17: "Reinigung Ende (Rost zu, ca. 3 s)",
};

// Typische Dauer je Status in Sekunden (gemessen aus 36 Stunden Verlauf) und Text für die Tabelle.
// Nur Schritte mit fester Dauer bekommen einen Countdown (soll >= 8 s).
const STATUS_DAUER = {
  0: [0, "kurz"], 1: [420, "etwa 7 min"], 2: [45, "36 bis 53 s"], 3: [3, "3 bis 4 s"], 4: [0, "unter 1 s"], 5: [0, "unter 1 s"],
  6: [104, "91 bis 116 s"], 9: [0, "verschieden"], 10: [0, "9 bis 23 min"], 11: [0, "unter 1 s"], 12: [600, "10:00 min"],
  13: [34, "28 bis 36 s"], 15: [9, "9 s"], 16: [20, "20 s"], 17: [2, "1 bis 3 s"],
};

function dauerText(sek) {
  sek = Math.max(0, Math.round(sek));
  if (sek < 120) return sek + " s";
  return Math.floor(sek / 60) + " min " + String(sek % 60).padStart(2, "0") + " s";
}

const BITS = {
  87: [[1, "Mischer Heizkreis 1 zu"], [2, "Mischer Heizkreis 1 auf"], [4, "Mischer Heizkreis 2 zu"], [8, "Mischer Heizkreis 2 auf"],
       [16, "Pumpe Heizkreis 1"], [32, "Pumpe Heizkreis 2"], [64, "Boilerpumpe"], [128, "Störlampe"]],
  88: [[2, "Boilerpumpe 2 / Fernleitungspumpe"], [4, "Raumaustragung (5 s nach Saugerstart)"], [8, "Raumaustragung rückwärts"], [16, "Netzrelais"],
       [32, "Zündung Heizung"], [64, "Pellets-Sauger"], [128, "Lambdasonden-Heizung"]],
  89: [[1, "Putzen Freigabe"], [2, "Putzmotor ein"], [4, "Rostmotor ein"], [8, "Rostmotor rückwärts (Rost zu)"],
       [16, "Zündgebläse"], [32, "Einschubschnecke rückwärts"], [64, "Einschubschnecke ein"]],
  90: [[1, "Sicherheitstemperaturbegrenzer (immer gesetzt, vermutlich Kette in Ordnung)"], [2, "Füllstandsmelder: leer"], [4, "Externe Anforderung"],
       [8, "unbekannt (gesetzt im Betrieb, aus bei Kessel aus)"], [16, "Saugzuggebläse-Ausgang"],
       [64, "unbekannt (normal gesetzt, fällt in der Reinigung kurz weg, vermutlich Stellungsschalter der Putzeinrichtung)"], [128, "unbekannt (gesetzt im Betrieb, aus bei Kessel aus)"]],
};

const SCHALT = [
  "Pumpe HK1", "Pumpe HK2", "Boilerpumpe", "Störlampe", "Netzrelais",
  "Zündung Heizung", "Pellets-Sauger", "Lambdasonden-Heizung", "Zündgebläse", "Einschubschnecke",
];

const SCHALT_ANZ = {
  "Pumpe HK1": "Pumpe Heizkreis 1", "Pumpe HK2": "Pumpe Heizkreis 2",
};

const WERTTEXT = {
  63: { 0: "aus", 1: "Heizen", 2: "Absenken Rampe", 3: "Absenken" },
  64: { 0: "aus", 1: "Heizen", 2: "Absenken Rampe", 3: "Absenken" },
  76: { 0: "Uhr", 1: "Mond", 2: "Sonne" },
  77: { 0: "Uhr", 1: "Mond", 2: "Sonne" },
};

// Symbole statt Text für Schalterstellungen (Feld 76/77); der Text steht in der Beschreibung und beim Darüberfahren.
// Eigene Linien-Symbole, alle gleich gezeichnet: 24er-Raster, Linienstärke 2, runde Enden, keine Füllung.
const SYMBOL_SVG = {
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  mond: '<path d="M12 3a6 6 0 0 0 9 9a9 9 0 1 1 -9 -9z"/>',
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M3 12h1M12 3v1M20 12h1M12 20v1M5.6 5.6l.7.7M18.4 5.6l-.7.7M17.7 17.7l.7.7M6.3 17.7l-.7.7"/>',
};
const SYMBOL = {
  76: { 0: "uhr", 1: "mond", 2: "sonne" },
  77: { 0: "uhr", 1: "mond", 2: "sonne" },
};

// Felder mit veränderlichem Wert, aber unbekannter Einheit: bekommen einen kleinen Hinweis unter der Zahl
// Anzeigefaktor: der Rohwert aus HA wird für die Anzeige, Verlaufslinien und die Tabelle mit diesem Faktor multipliziert
const ANZEIGEFAKTOR = { 22: 30 };

const EINHEIT_UNBEKANNT = [23, 62];

// Umrechnungstabelle Hex und Dezimal (statisch, steht ganz unten in den Codetabellen)
const UMRECHNUNG_HTML = (() => {
  let h = '<h3 data-sec="hex">Umrechnung Hex und Dezimal</h3>';
  h += '<div class="cn">Eine Hex-Ziffer steht für 4 Bit (0 bis 15). Zweistellig: erste Ziffer × 16 plus zweite Ziffer. Beispiel: 0xD9 = 13 × 16 + 9 = 217.</div>';
  h += '<table class="hx"><tr><th>Hex</th>';
  for (let i = 0; i < 16; i++) h += "<td>" + i.toString(16).toUpperCase() + "</td>";
  h += "</tr><tr><th>Dezimal</th>";
  for (let i = 0; i < 16; i++) h += "<td>" + i + "</td>";
  h += "</tr><tr><th>Binär</th>";
  for (let i = 0; i < 16; i++) h += "<td>" + i.toString(2).padStart(4, "0") + "</td>";
  h += "</tr></table>";
  h += '<div class="cn" style="margin-top:10px">Die Bits eines Bytes:</div><table class="hx"><tr><th>Bit</th>';
  for (let i = 7; i >= 0; i--) h += "<td>" + i + "</td>";
  h += "</tr><tr><th>Hex</th>";
  for (let i = 7; i >= 0; i--) h += "<td>0x" + (1 << i).toString(16).toUpperCase().padStart(2, "0") + "</td>";
  h += "</tr><tr><th>Dezimal</th>";
  for (let i = 7; i >= 0; i--) h += "<td>" + (1 << i) + "</td>";
  h += "</tr></table>";
  h += '<div class="cn" style="margin-top:10px">Selbst umrechnen:</div>';
  h += '<div class="cv"><label>Hex 0x<input class="cvh" type="text" inputmode="text" maxlength="6" placeholder="D9"></label>';
  h += '<span>=</span><label>Dezimal <input class="cvd" type="text" inputmode="numeric" maxlength="8" placeholder="217"></label></div>';
  return h;
})();

const KOMBI = [
  { ist: 2, soll: 13, name: "Kessel" },
  { ist: 1, soll: 21, name: "Abgas-O2" },
  { ist: 6, soll: 8, name: "Vorlauf Heizkreis 1" },
  { ist: 7, soll: 9, name: "Vorlauf Heizkreis 2" },
];

const HIDE = [1, 2, 6, 7, 8, 9, 13, 21];
const HEX = [86, 87, 88, 89, 90, 91, 92, 93, 94];
const ANZAHL = 96; // Felder 0 bis 94 der pm-Zeile plus Nr. 95 = berechnete Entität „Korrekturfaktor K“
const SPEICHER = "hargassner_felder_card";
const ZEILE = 102;
const LUECKE = 8;

const CSS = `
:host{display:block}
ha-card{padding:16px}
.hd{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:0 0 10px}
h2{margin:0 auto 0 0;font-size:18px;font-weight:500;color:var(--primary-text-color)}
.hd .tools{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
button.ib{height:28px;min-width:28px;padding:0 6px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-size:12.5px;--mdc-icon-size:18px}
button.ib.fb{padding:0 9px 0 6px;position:relative}
.hd .vsep{width:1px;height:18px;background:var(--divider-color);margin:0 3px}
.fpd{position:absolute;right:3px;top:3px;width:7px;height:7px;border-radius:50%;background:#FF9800;display:none}
.fb.aktiv .fpd{display:block}
.top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 10px}
.tb{border-radius:8px;padding:8px 10px;background:rgba(128,128,128,.14);color:var(--primary-text-color);cursor:pointer}
.tb small{display:block;font-size:11px;color:var(--secondary-text-color)}
.tb{min-width:0;overflow:hidden}
.tb b{display:block;font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb.stoer{background:rgba(244,67,54,.3);animation:so 1.4s ease-in-out infinite}
@keyframes so{0%,100%{outline:2px solid rgba(244,67,54,.9)}50%{outline:2px solid rgba(244,67,54,.2)}}
.leg{display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--secondary-text-color);margin:0 0 8px}
.leg .lz{display:grid;grid-template-columns:86px minmax(0,1fr);align-items:start}
@media(max-width:520px){.leg .lz{grid-template-columns:minmax(0,1fr)}.leg .lk{padding-top:2px}}
.leg .lk{font-size:10px;font-weight:700;letter-spacing:.05em;padding-top:4px;color:var(--secondary-text-color)}
.leg .li{display:flex;flex-wrap:wrap;gap:3px 10px;align-items:center}
.leg .li>span{display:inline-flex;align-items:center;gap:5px}
.leg .hn{display:flex;flex-wrap:wrap;gap:2px 14px;align-items:center;margin-top:2px}
.leg .hn>span{display:inline-flex;align-items:center;gap:4px}
.sd{position:absolute;right:-5px;bottom:-5px;width:10px;height:10px;border-radius:50%;box-sizing:border-box;border:1.5px solid var(--card-background-color,#fff);font-style:normal;font-weight:700;font-size:7px;line-height:7px;color:#fff;display:flex;align-items:center;justify-content:center}
.sd.ok{background:#2e9e43}.sd.q{background:#f08a00}.sd.x{background:#d32f2f}
.sd.ok::before{content:"✓"}.sd.q::before{content:"?"}.sd.x::before{content:"✕"}
.sd.gr{position:static;width:15px;height:15px;font-size:10px;line-height:10px;border-width:0;flex:none}
.tg{position:relative;display:inline-flex;align-items:center;justify-content:center;width:22px;height:16px;border-radius:4px;background:rgba(128,128,128,.22);color:var(--secondary-text-color);--mdc-icon-size:13px}
.ldot{width:8px;height:8px;border-radius:50%;background:#FF9800;display:inline-block}
.sec{font-size:12px;font-weight:500;margin:12px 0 6px;color:var(--primary-text-color)}
.sw{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:4px}
.sc .sb{font-weight:600;font-size:12px;overflow:hidden;text-overflow:ellipsis;min-width:0}
.sc .zz{margin-left:auto;font-size:10.5px;color:var(--secondary-text-color)}
.sc{position:relative;height:26px;display:flex;align-items:center;gap:7px;padding:0 9px;border-radius:7px;background:rgba(128,128,128,.14);font-size:12px;color:var(--primary-text-color);opacity:.55;white-space:nowrap;overflow:hidden;cursor:pointer}
.sc i{flex:none;width:8px;height:8px;border-radius:50%;background:rgba(128,128,128,.6)}
.sc.an{opacity:1;background:rgba(76,175,80,.22)}
.sc.an i{background:#4CAF50;animation:pl 2s ease-in-out infinite}
.sc.stoer.an{background:rgba(244,67,54,.3);outline:2px solid rgba(244,67,54,.8)}
.sc.stoer.an i{background:#F44336}
@keyframes pl{0%,100%{opacity:1}50%{opacity:.35}}
.bar0{display:none;flex-wrap:wrap;gap:4px;align-items:center;margin:0 0 6px}
.bar0.offen{display:flex}
.bar0 button,.bar0 input,.bar0 select{height:28px;font-size:12.5px;border-radius:8px}
.bar0 button{padding:0 9px;display:inline-flex;align-items:center;gap:4px;--mdc-icon-size:16px}
select{font:inherit;font-size:12.5px;height:28px;box-sizing:border-box;padding:0 6px;border-radius:8px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color)}
.bar0 .vsep{width:1px;height:18px;background:var(--divider-color);margin:0 3px}
.bar0 .sp1{flex:1}
button{font:inherit;font-size:13px;height:30px;padding:0 12px;border-radius:8px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color);cursor:pointer}
button.on{background:rgba(3,169,244,.22);border-color:var(--primary-color)}
input{font:inherit;font-size:13px;height:30px;box-sizing:border-box;width:130px;padding:0 8px;border-radius:8px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color)}
.info{font-size:12px;color:var(--secondary-text-color);margin:0 0 8px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--cb,130px),1fr));grid-auto-rows:${ZEILE}px;grid-auto-flow:dense;gap:${LUECKE}px}
.c{position:relative;box-sizing:border-box;border-radius:8px;padding:8px 10px;overflow:hidden;background:rgba(128,128,128,.14);color:var(--primary-text-color);cursor:pointer;min-width:0}
.c>*{position:relative;z-index:1}
.c.weg{display:none}
.k{display:flex;justify-content:space-between;gap:6px;height:14px;line-height:14px;font-size:11px;color:var(--secondary-text-color)}
.k span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.k .ix{flex:none;overflow:visible;text-overflow:clip}
.k .nm{flex:1;min-width:0;text-align:right}
.v{height:22px;line-height:22px;margin-top:3px;font-size:15px;font-weight:500;white-space:nowrap;display:flex;justify-content:space-between;align-items:center;gap:6px}
.v>span:first-child{overflow:hidden;text-overflow:ellipsis}
.v small{font-size:12px;font-weight:400;color:var(--secondary-text-color)}
.d{margin-top:3px;font-size:11px;line-height:14px;color:var(--secondary-text-color);height:28px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.d.e1{height:14px;-webkit-line-clamp:1}
.keinebeschr .d{display:none}
.c>.bar{position:absolute;left:0;top:0;bottom:0;z-index:0;width:0}
.bar.w{background:rgba(255,170,40,.32)}.bar.p{background:rgba(76,175,80,.4)}.bar.b{background:rgba(33,150,243,.42)}
.c>.soll{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:var(--primary-text-color);opacity:.5;z-index:0;display:none}
.c>.fx{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.sp{display:flex;align-items:center;flex:none}
.chart{display:none;position:absolute;left:10px;right:10px;top:84px;bottom:28px}
.chart svg{display:block;width:100%;height:100%}
.chart .cm{position:absolute;right:0;font-size:10px;color:var(--secondary-text-color)}
.chart .cx{top:-2px}.chart .cn{bottom:-2px}
.s-gross .chart{display:block}
.s-gross .sp{display:none}
.c>.ft{position:absolute;left:10px;right:10px;bottom:6px;height:16px;display:flex;justify-content:space-between;align-items:center}
.c>.ft.hi{bottom:17px}
.s-gross>.ft.hi{bottom:6px}
.fl2{display:flex;align-items:center;gap:6px;font-size:10px;color:var(--secondary-text-color)}
.ch{width:8px;height:8px;border-radius:50%;background:#FF9800;opacity:0}
.ch.neu{animation:neu 2s 1 forwards}
@keyframes neu{0%{opacity:1}16%{opacity:.2}33%{opacity:1}50%{opacity:.2}66%{opacity:1}83%{opacity:.2}100%{opacity:0}}
.c>.grip{display:none;position:absolute;top:0;left:50%;margin-left:-16px;width:32px;height:20px;align-items:center;justify-content:center;cursor:grab;touch-action:none;color:var(--secondary-text-color);--mdc-icon-size:20px;z-index:6}
.c>.rz{display:none;position:absolute;right:0;bottom:0;width:28px;height:28px;align-items:center;justify-content:center;cursor:nwse-resize;touch-action:none;color:var(--secondary-text-color);--mdc-icon-size:18px;z-index:6}
.c>.gl{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:2px 10px;border-radius:10px;background:var(--primary-color);color:#fff;font-size:12px;z-index:7;pointer-events:none}
.edit .c{outline:1.5px dashed var(--divider-color);outline-offset:-2px;cursor:default}
.edit .grip,.edit .rz{display:flex}
.edit .c>.ft{right:34px}
.c.drag{opacity:.4}
.c.rzing>.gl{display:block}
.band{position:absolute;left:10px;right:10px;bottom:7px;height:7px;border-radius:4px;overflow:hidden;display:flex;background:rgba(128,128,128,.2)}
.band i{display:block;height:100%}
.s-gross .band{bottom:26px;height:16px;border-radius:5px}
.bl{display:none;position:absolute;bottom:44px;font-size:10px;color:var(--secondary-text-color)}
.bl.l{left:10px}.bl.r{right:10px}
.s-gross .bl{display:block}
.pd{display:inline-block;width:8px;height:8px;border-radius:50%;background:#4CAF50;margin-right:6px;animation:pl 2s ease-in-out infinite}
.c.lb{background:rgba(140,30,0,.2)}
.c.lb .k,.c.lb .d,.c.lb .fl2,.c.lb .bl{color:var(--primary-text-color);opacity:.9}
.c.glut{background:rgba(255,110,30,.07)}
.c.zu{background:rgba(255,170,40,.1)}
.c.zu0{animation:zg 3s ease-in-out infinite}
@keyframes zg{0%,100%{box-shadow:inset 0 0 0 0 rgba(255,170,40,0)}50%{box-shadow:inset 0 0 18px 0 rgba(255,170,40,.35)}}
.c.rg{background:rgba(33,150,243,.16)}
.c.aus{opacity:.8}
.fire{position:absolute;inset:0;opacity:.6}
.fire .gl0{position:absolute;left:0;right:0;bottom:0;height:75%;background:linear-gradient(to top,rgba(255,60,0,.65),rgba(255,60,0,0))}
.t{position:absolute;bottom:-4px;transform-origin:50% 100%;clip-path:polygon(50% 0,74% 32%,100% 100%,0 100%,26% 32%);filter:blur(2px);animation:ft 1s ease-in-out infinite alternate}
.t.b2{background:linear-gradient(to top,#b81400,#ff4a0a 62%,rgba(255,90,0,0))}
.t.f{background:linear-gradient(to top,#ff6a00,#ffb52e 62%,rgba(255,230,120,0))}
@keyframes ft{0%{transform:scaleY(.72) skewX(-7deg)}50%{transform:scaleY(1.08) skewX(5deg)}100%{transform:scaleY(.82) skewX(-3deg)}}
.hf{position:absolute;left:50%;width:62%;margin-left:-31%;bottom:14px;height:62px}
.hf .glow{position:absolute;left:-8%;right:-8%;bottom:-8px;height:38px;background:radial-gradient(ellipse at 50% 100%,rgba(255,90,10,.6),rgba(255,90,10,0) 72%);animation:pc 4.5s ease-in-out infinite}
@keyframes pc{0%,100%{opacity:.6}50%{opacity:1}}
.hf .hg{position:absolute;left:0;right:0;bottom:0;height:24px;overflow:hidden;border-radius:50% 50% 4px 4px/100% 100% 4px 4px}
.hf .hg::before{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(110,60,40,.88),rgba(150,70,35,.55))}
.s2{position:absolute;border-radius:50%;filter:blur(2.5px);background:radial-gradient(circle,#FFC060 0%,#FF6A10 55%,rgba(255,60,0,0) 80%);animation:pa 3s ease-in-out infinite}
@keyframes pa{0%,100%{opacity:.15}50%{opacity:.9}}
.sm{position:absolute;bottom:14px;width:30px;height:22px;border-radius:50%;background:rgba(150,150,150,.5);filter:blur(8px);opacity:0;animation:rise 6.5s ease-in infinite}
@keyframes rise{0%{transform:translate(0,4px) scale(.6);opacity:0}25%{opacity:.45}100%{transform:translate(14px,-34px) scale(1.8);opacity:0}}
.fs{position:absolute;right:0;top:49px;width:110px;height:32px}
.fs svg{display:block;width:110px;height:32px;overflow:visible}
.fo{transform-box:fill-box;transform-origin:100% 50%;animation:s1 .8s ease-in-out infinite alternate}
.fi{transform-box:fill-box;transform-origin:100% 50%;animation:s2f .55s ease-in-out infinite alternate}
@keyframes s1{0%{transform:scaleX(.85) skewY(-5deg)}100%{transform:scaleX(1.06) skewY(5deg)}}
@keyframes s2f{0%{transform:scaleX(1.05) skewY(6deg)}100%{transform:scaleX(.82) skewY(-4deg)}}
@media (prefers-reduced-motion:reduce){.fx *{animation:none!important}}
.c.q-gut{background:rgba(76,175,80,.16)}
.c.q-mid{background:rgba(232,208,96,.16)}
.c.q-ab{background:rgba(240,160,64,.16)}
.c.q-nb{opacity:.75}
.c>.ql{position:absolute;left:10px;top:26px;width:50%}
.c>.qr{position:absolute;right:10px;top:32px;width:42%}
.ql .v{margin-top:0;justify-content:flex-start;gap:7px;--mdc-icon-size:18px}
.ql .d{margin-top:2px}
.qb{position:relative;height:10px;border-radius:5px;background:linear-gradient(90deg,#f0a040 0%,#e8d060 24%,#6fbf73 40%,#6fbf73 60%,#e8d060 76%,#f0a040 100%);opacity:.9}
.q-nb .qb{filter:grayscale(1);opacity:.3}
.qm{position:absolute;top:-4px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--card-background-color,#fff);border:2.5px solid var(--primary-text-color);box-sizing:border-box}
.q-nb .qm{display:none}
.vgp{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin:0 0 8px;padding:8px 10px;border-radius:8px;background:rgba(3,169,244,.1);font-size:12px;color:var(--primary-text-color)}
.vgp label{display:inline-flex;align-items:center;gap:4px;cursor:pointer}
.vgp input{width:auto;height:auto}
.vgi{color:var(--secondary-text-color)}
.heute{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px}
.heute .tb{padding:5px 8px}
.heute .tb small{font-size:10.5px;line-height:1.25;min-height:2.5em}
.heute .tb small.b-rwd{min-height:0}
.vr{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0}
.vr b{flex:1;min-width:0}
.vr .esp{flex:none;margin:0}
.heute .tb b{font-size:13px}
.shd{display:flex;align-items:center;gap:4px;cursor:pointer;user-select:none;--mdc-icon-size:18px;min-width:0}
.shd ha-icon{flex:none;transition:transform .15s}
.shd .st{flex:none}
.shd .ssum{display:none;flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:400;font-size:11.5px;color:var(--secondary-text-color);margin-left:6px}
.zu .shd ha-icon{transform:rotate(-90deg)}
.zu .shd .ssum{display:block}
.zu .heute,.zu .leg,.zu .sw{display:none}
.espaus .heute-w,.espaus .bunker-w,.espaus .einst-w{display:none!important}
.tb.sicher{background:rgba(255,152,0,.28);outline:1px solid #ff9800;outline-offset:-1px}
.esp{font-style:normal;font-size:9px;font-weight:600;line-height:1;margin-left:5px;padding:1px 4px;border-radius:6px;background:rgba(3,169,244,.22);color:var(--primary-color);vertical-align:1px}
.c.vgd{outline:2px solid var(--primary-color);outline-offset:-2px}
.c>.ft .vgl{display:none;flex:1;min-width:0;margin:0 6px;font-size:10px;font-weight:600;color:var(--primary-color);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:center}
.c.vgd>.ft .vgl{display:block}
.c>.ft .nb{display:none;align-items:center;--mdc-icon-size:15px;color:var(--secondary-text-color);cursor:pointer;margin-right:4px}
.g.notiz .c>.ft .nb{display:inline-flex}
.d.nt{font-style:italic;color:var(--primary-text-color)}
.dlg{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;z-index:99}
.dlg>div{box-sizing:border-box;max-height:92vh;overflow-x:hidden;overflow-y:auto;background:var(--card-background-color,#fff);color:var(--primary-text-color);border-radius:12px;padding:16px;width:min(440px,92vw);box-shadow:0 8px 30px rgba(0,0,0,.35)}
.eg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:10px}
.eg label{display:block;min-width:0;font-size:12px;color:var(--secondary-text-color)}
.eg input{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;margin-top:3px;font:inherit;font-size:14px;padding:6px 8px;border-radius:8px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color)}
.ep{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
.ec{display:flex;align-items:center;gap:8px;font-size:13px;margin:8px 0}
.ec input{flex:none;width:18px;height:18px;margin:0}
.ei{min-height:16px;margin:6px 0 4px;font-size:12px;color:var(--secondary-text-color);overflow-wrap:anywhere}
.ei.err{color:var(--error-color,#db4437)}
.ebar{height:6px;border-radius:3px;background:rgba(128,128,128,.2);overflow:hidden}
.ebar i{display:block;height:100%;width:0;background:var(--primary-color)}
.dlg b{display:block;margin-bottom:8px;font-size:14px;font-weight:500}
.dlg textarea{width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:8px;border-radius:8px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color);resize:vertical}
.dbt{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
.c>.ft .cb{display:inline-flex;align-items:center;--mdc-icon-size:15px;color:var(--secondary-text-color);cursor:pointer;margin-right:4px}
.c>.ft .cb:hover{color:var(--primary-color)}
.cdlg>div{width:min(680px,94vw);max-height:86vh;overflow:auto}
.c .v .sy{display:inline-block;width:1em;height:1em;vertical-align:-.14em}
.c .v .eu{display:block;font-size:7px;font-weight:400;line-height:1;margin-top:-1px;color:var(--secondary-text-color);letter-spacing:.2px;white-space:nowrap}
.cdlg table.hx td,.cdlg table.hx th{text-align:center;padding:3px 2px;font-size:11.5px;white-space:nowrap}
.cdlg table.hx th{text-align:left;padding-left:6px}
.cdlg .cv{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px}
.cdlg .cv input{width:90px;font:inherit;padding:4px 8px;border-radius:8px;border:1px solid var(--divider-color);background:transparent;color:var(--primary-text-color)}
.cdlg h3{margin:14px 0 6px;font-size:14px;font-weight:600}
.cdlg .cbody h3:first-of-type{margin-top:0}
.cdlg h3[data-sec=hex]{margin-top:22px}
.cdlg table{width:100%;border-collapse:collapse;font-size:12.5px}
.cdlg td,.cdlg th{padding:4px 8px;border-bottom:1px solid var(--divider-color);text-align:left;vertical-align:top}
.cdlg th{font-weight:600;color:var(--secondary-text-color);font-size:11.5px}
.cdlg td.n{white-space:nowrap;font-weight:600;width:1%}
.cdlg tr.akt td{background:var(--primary-color);color:var(--text-primary-color,#fff)}
.cdlg tr.akt td.n::after{content:" ◄ jetzt"}
.cdlg .cw{font-size:14px;font-weight:700;color:var(--primary-text-color);margin:2px 0 6px}
.cdlg .cn{font-size:11.5px;color:var(--secondary-text-color);margin:2px 0 4px}
.lg{cursor:pointer;padding:2px 6px;border-radius:6px;user-select:none}
.lg:hover{background:rgba(128,128,128,.14)}
.lg.aus{opacity:.45;text-decoration:line-through}
.bar.kb{background:rgba(33,150,243,.42)}
.bar.kw{background:rgba(255,152,0,.46)}
.lb2{display:flex;justify-content:space-between;gap:4px;margin-top:6px;font-size:10px;line-height:12px;color:var(--secondary-text-color)}
.lb2 span{white-space:nowrap}
.dt{margin-top:4px;font-size:10px;line-height:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--secondary-text-color);text-align:center;opacity:.85}
`;

function pad(i) { return String(i).padStart(3, "0"); }

function eintrag(i) {
  if (BEKANNT[i]) return BEKANNT[i];
  if (i >= 86) return ["Digitalwort " + pad(i), "Hargassner UNBEKANNT Digitalwort " + pad(i)];
  if (i === 83) return ["Pelletverbrauch gesamt", "Hargassner UNBEKANNT Feld 083"];
  return ["Feld " + i, "Hargassner UNBEKANNT Feld " + pad(i)];
}

function tagFuer(i) {
  if (HEX.indexOf(i) >= 0) return "h";
  if ((BEKANNT[i] && i < 22) || i === 22 || i === 51) return "s";
  if (i === 95) return "s";
  if (i === 82 || i === 83) return "z";
  if ([60, 61, 63, 64, 76, 77, 85].indexOf(i) >= 0) return "s";
  if (i >= 52 && i <= 59) return "k";
  if (i === 24) return "s";
  if ([23, 50, 62].indexOf(i) >= 0) return "u";
  return "c";
}

// Bekanntheit eines Feldes: "ok" = geklärt, "q" = vermutet oder teilweise geklärt, "x" = nicht geklärt.
// Jedes Feld hat eine Stufe, auch die konstanten Platzhalter (noch nicht geklärt). Sobald ein Feld geklärt ist, hier umstellen.
const SICHER_HEX = { 87: "ok", 88: "q", 89: "ok", 90: "q" };
const SICHER_NAME = { ok: "geklärt", q: "vermutet oder teilweise geklärt", x: "nicht geklärt" };
const SICHER_ZEICHEN = { ok: "✓", q: "?", x: "✕" };

function stufeFuer(def) {
  const t = def.tag;
  if (t === "c") return "x";
  if (t === "u") return (def.f === 23 || def.f === 50) ? "q" : "x";
  if (t === "k") return "q";
  if (t === "z") return "ok";
  if (t === "h") return SICHER_HEX[def.f] || "x";
  return "ok";
}

function bekannt(i) { return tagFuer(i) === "s" || i === 82 || (i >= 87 && i <= 89); }

function statusKlasse(c) {
  if (c === 9) return "lb";
  if (c === 10) return "glut";
  if (c === 7) return "zu";
  if (c === 4 || c === 5 || c === 6) return "zu0";
  if ([11, 12, 13, 15, 16, 17].indexOf(c) >= 0) return "rg";
  if (c === 0) return "aus";
  return "";
}

function bandFarbe(c) {
  if (c === 9) return "rgba(76,175,80,.75)";
  if (c === 10) return "rgba(255,140,40,.7)";
  if (c === 7 || c === 4 || c === 6) return "rgba(255,170,40,.5)";
  if ([11, 12, 13, 15, 16, 17].indexOf(c) >= 0) return "rgba(33,150,243,.6)";
  return "rgba(128,128,128,.4)";
}

function rnd(i, m) {
  const s = Math.sin(i * 12.9898 + m * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}

function feuerHtml() {
  let h = '<div class="fire"><div class="gl0"></div>';
  for (let i = 0; i < 18; i++) {
    const w = 34 + rnd(i, 1) * 30, hh = 50 + rnd(i, 2) * 40;
    h += '<span class="t b2" style="left:' + (i * 5.8 - 3).toFixed(1) + "%;width:" + w.toFixed(0) +
      "px;height:" + hh.toFixed(0) + "px;animation-delay:-" + (rnd(i, 3) * 1.2).toFixed(2) +
      "s;animation-duration:" + (0.7 + rnd(i, 4) * 0.7).toFixed(2) + 's"></span>';
  }
  for (let j = 0; j < 20; j++) {
    const w2 = 22 + rnd(j, 5) * 24, h2 = 32 + rnd(j, 6) * 30;
    h += '<span class="t f" style="left:' + (j * 5.2 - 1).toFixed(1) + "%;width:" + w2.toFixed(0) +
      "px;height:" + h2.toFixed(0) + "px;animation-delay:-" + (rnd(j, 7) * 1.2).toFixed(2) +
      "s;animation-duration:" + (0.55 + rnd(j, 8) * 0.6).toFixed(2) + 's"></span>';
  }
  return h + "</div>";
}

function haeufchenHtml() {
  let f = '<div class="hf"><div class="glow"></div>';
  for (let k = 0; k < 7; k++) {
    f += '<span class="sm" style="left:' + (14 + k * 11) + "%;animation-delay:-" + (k * 1.0).toFixed(1) +
      "s;animation-duration:" + (5.4 + k * 0.5).toFixed(1) + 's"></span>';
  }
  f += '<div class="hg">';
  for (let i = 0; i < 26; i++) {
    const w = 10 + rnd(i, 1) * 16, x = 3 + rnd(i, 9) * 90;
    f += '<span class="s2" style="left:' + x.toFixed(0) + "%;bottom:" + (-3 + rnd(i, 2) * 10).toFixed(0) +
      "px;width:" + w.toFixed(0) + "px;height:" + (w * 0.7).toFixed(0) + "px;animation-delay:-" +
      (rnd(i, 3) * 3).toFixed(2) + "s;animation-duration:" + (2.2 + rnd(i, 4) * 2.4).toFixed(2) + 's"></span>';
  }
  return f + "</div></div>";
}

const FLAMME_HTML =
  '<div class="fs"><svg viewBox="0 0 110 32" aria-hidden="true">' +
  '<path class="fo" fill="#FF9A2E" d="M72 16 C58 26 30 24 8 16 C30 8 58 6 72 16Z"><animate attributeName="d" dur="1.2s" repeatCount="indefinite" values="M72 16 C58 26 30 24 8 16 C30 8 58 6 72 16Z;M72 16 C58 27 34 20 4 13 C32 9 58 5 72 16Z;M72 16 C56 25 30 25 12 19 C32 7 56 9 72 16Z;M72 16 C58 26 30 24 8 16 C30 8 58 6 72 16Z"/></path>' +
  '<path class="fi" fill="#FFE08A" d="M72 16 C62 22 44 21 26 16 C44 11 62 10 72 16Z"><animate attributeName="d" dur=".75s" repeatCount="indefinite" values="M72 16 C62 22 44 21 26 16 C44 11 62 10 72 16Z;M72 16 C62 23 46 18 22 14 C46 11 62 10 72 16Z;M72 16 C62 21 44 22 30 18 C46 10 62 11 72 16Z;M72 16 C62 22 44 21 26 16 C44 11 62 10 72 16Z"/></path>' +
  '<rect x="70" y="9" width="40" height="14" fill="#8a8f94"/><rect x="66" y="6" width="7" height="20" rx="2" fill="#6d7378"/>' +
  '<rect x="74" y="11" width="36" height="2.5" fill="#b3b8bd" opacity=".6"/></svg></div>';

class HargassnerFelderCard extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign(
      {
        title: "Hargassner Felder",
        chip_breite: 130,
        beschreibung: true,
        verlauf_min: 60,
        band_std: 6,
        qualitaet_gut: 1,
        qualitaet_mittel: 2.5,
        layout_name: "standard",
      },
      config
    );
    this._ids = {};
    this._miss = {};
    this._ser = {};
    this._lastU = {};
    this._chips = {};
    this._edit = false;
    this._filter = "alle";
    this._suche = "";
    this._histGeladen = false;
    this._histLaeuft = false;
    this._layoutGeladen = false;
    this._alle = {};
    this._layout = { order: [], size: {} };
    try {
      const roh = localStorage.getItem(SPEICHER + "_" + this._config.layout_name);
      if (roh) this._layout = JSON.parse(roh);
    } catch (e) { /* egal */ }
    this._notes = this._layout.notes || {};
    this._tagAus = this._layout.hide || {};
    this._sichAus = this._layout.sichAus || {};
    this._sort = this._layout.sort || "std";
    this._konstAus = !!this._layout.konst;
    this._set = Object.assign({ tag: true, vergleich: true, notizen: true }, this._layout.set || {});
    this._snap = null;
    this._nurGeaendert = false;
    this._tag = null;
    this._tagGeladen = false;
    this._tagLaeuft = false;
    this._tagTag = null;
    this._notizId = null;
    if (!this._root) this._root = this.attachShadow({ mode: "open" });
    this._bauen();
  }

  getCardSize() { return 16; }

  getGridOptions() { return { columns: 12, min_columns: 4, rows: "auto" }; }

  static getStubConfig() { return { title: "Hargassner Felder" }; }

  connectedCallback() {
    if (!this._timer) this._timer = setInterval(() => this._tick(), 1000);
    if (typeof ResizeObserver !== "undefined" && this._grid && !this._ro) {
      this._ro = new ResizeObserver(() => this._spaltenAnpassen());
      this._ro.observe(this._grid);
    }
  }

  disconnectedCallback() {
    if (this._timer) { clearInterval(this._timer); this._timer = null; }
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._gebaut) return;
    this._aktualisiere();
    this._bunkerAnzeigen();
    if (!this._histGeladen && !this._histLaeuft) this._ladeVerlauf();
    if (!this._layoutGeladen) this._ladeLayout();
  }

  /* ---------- Entitäten ---------- */

  _eid(name) {
    const hass = this._hass;
    if (!hass) return null;
    const g = this._ids[name];
    if (g && hass.states[g]) return g;
    const jetzt = Date.now();
    if (this._miss[name] && jetzt - this._miss[name] < 30000) return null;
    const ziel = name.toLowerCase();
    for (const eid in hass.states) {
      if (!(eid.startsWith("sensor.") || eid.startsWith("binary_sensor.") || eid.startsWith("number.") || eid.startsWith("button."))) continue;
      const fn = String(hass.states[eid].attributes.friendly_name || "").toLowerCase();
      if (fn === ziel || fn.endsWith(" " + ziel)) {
        this._ids[name] = eid;
        return eid;
      }
    }
    this._miss[name] = jetzt;
    return null;
  }

  _st(name) {
    const e = this._eid(name);
    return e ? this._hass.states[e] : null;
  }

  _fe(f) { return this._eid(eintrag(f)[1]); }
  _fst(f) { const e = this._fe(f); return e ? this._hass.states[e] : null; }

  _fnum(f) {
    const st = this._fst(f);
    if (!st || st.state === "unavailable" || st.state === "unknown") return null;
    const n = Number(st.state);
    return isNaN(n) ? null : n;
  }

  /* ---------- Texte ---------- */

  _zahl(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }

  _einheit(f, st) {
    const a = st && st.attributes && st.attributes.unit_of_measurement;
    return a || EINHEIT[f] || "";
  }

  _wertText(f, st) {
    if (!st || st.state === "unavailable" || st.state === "unknown") return "–";
    const n = Number(st.state);
    if (isNaN(n)) return st.state;
    if (f === 0) return STATUS_KURZ[n] || "Code " + n;
    if (HEX.indexOf(f) >= 0) return "0x" + Math.round(n).toString(16).toUpperCase().padStart(2, "0") + " (" + Math.round(n) + ")";
    if (WERTTEXT[f] && WERTTEXT[f][Math.round(n)] != null) return WERTTEXT[f][Math.round(n)];
    if (f === 60) return "Sonde " + Math.round(n);
    const u = this._einheit(f, st);
    return this._zahl(n * (ANZEIGEFAKTOR[f] || 1)) + (u ? " " + u : "");
  }

  _beschr(f, st) {
    const n = st ? Number(st.state) : NaN;
    if (BITS[f] && !isNaN(n)) {
      const wert = Math.round(n);
      const akt = BITS[f].filter((b) => (wert & b[0]) !== 0).map((b) => b[1]);
      const rest = wert & ~BITS[f].reduce((x, b) => x | b[0], 0);
      if (rest) akt.push("unbekannte Bits 0x" + rest.toString(16).toUpperCase());
      const t = akt.length ? akt.join(", ") : "nichts aktiv";
      return f === 90 ? t + " (unverifiziert)" : t;
    }
    return BESCHREIBUNG[f] || "Platzhalter, konstant";
  }

  _prozent(f, n) {
    const sk = SKALA[f];
    if (!sk || n == null) return null;
    return Math.max(0, Math.min(100, ((n - sk[0]) / (sk[1] - sk[0])) * 100));
  }

  /* ---------- Aufbau ---------- */

  _defs() {
    const d = [];
    d.push({ id: "0", typ: "status", w: 2, h: 1, idx: "0", name: "Kesselstatus", f: 0, tag: "s" });
    d.push({ id: "Q", typ: "quali", w: 2, h: 1, idx: "21 · 1", name: "Verbrennung", tag: "s" });
    KOMBI.forEach((k) => {
      d.push({ id: "K" + k.ist, typ: "kombi", w: 1, h: 1, idx: k.ist + " · " + k.soll, name: k.name, ist: k.ist, soll: k.soll, tag: "s" });
    });
    for (let i = 1; i < ANZAHL; i++) {
      if (HIDE.indexOf(i) >= 0) continue;
      d.push({ id: String(i), typ: "feld", w: 1, h: 1, idx: String(i), name: eintrag(i)[0], f: i, tag: tagFuer(i) });
    }
    return d;
  }

  _mk(def) {
    const el = document.createElement("div");
    el.className = "c";
    el.dataset.id = def.id;
    let mitte;
    if (def.typ === "quali") {
      mitte =
        '<div class="ql"><div class="v"><ha-icon class="qi"></ha-icon><span class="vtx"></span></div><div class="d"></div></div>' +
        '<div class="qr"><div class="qb"><i class="qm"></i></div><div class="lb2"><span>zu wenig</span><span>passt</span><span>zu viel</span></div><div class="dt"></div></div>';
    } else if (def.typ === "status") {
      mitte =
        '<div class="v"><span><span class="pd"></span><span class="vtx"></span></span></div><div class="d e1"></div>' +
        '<div class="band"></div><span class="bl l">vor ' + this._config.band_std + ' h</span><span class="bl r">jetzt</span>';
    } else if (def.typ === "kombi") {
      mitte =
        '<div class="v"><span><span class="vi"></span> <small class="vs"></small></span><span class="sp"></span></div><div class="d"></div><div class="chart"></div>';
    } else {
      mitte = '<div class="v"><span class="vtx"></span><span class="sp"></span></div><div class="d"></div><div class="chart"></div>';
    }
    el.innerHTML =
      '<div class="fx"></div><div class="bar"></div><div class="soll"></div>' +
      '<div class="grip"><ha-icon icon="mdi:drag-horizontal-variant"></ha-icon></div>' +
      '<div class="k"><span class="ix"></span><span class="nm"></span></div>' + mitte +
      '<div class="ft' + (def.typ === "status" ? " hi" : "") + '"><span class="fl2"><i class="ch"></i><b class="ag"></b></span>' +
      '<span class="vgl"></span><span class="cb" title="Tabelle der Codes" style="display:none"><ha-icon icon="mdi:table-search"></ha-icon></span><span class="nb" title="Notiz"><ha-icon icon="mdi:pencil-outline"></ha-icon></span><span class="tg"><ha-icon></ha-icon><i class="sd"></i></span></div>' +
      '<div class="rz"><ha-icon icon="mdi:resize-bottom-right"></ha-icon></div><div class="gl"></div>';
    const q = (s) => el.querySelector(s);
    const r = {
      el, def, fx: q(".fx"), bar: q(".bar"), soll: q(".soll"), ix: q(".ix"), nm: q(".nm"),
      vtx: q(".vtx"), vi: q(".vi"), vs: q(".vs"), sp: q(".sp"), d: q(".d"), chart: q(".chart"),
      ag: q(".ag"), ch: q(".ch"), tg: q(".tg ha-icon"), gl: q(".gl"), band: q(".band"), pd: q(".pd"),
      qi: q(".qi"), qm: q(".qm"), dt: q(".dt"), vgl: q(".vgl"), base: "",
      key: undefined, t: Date.now(), sig: "", fxKey: "", spKey: "", klasse: "",
    };
    if (def.typ === "status" || (def.f != null && (WERTTEXT[def.f] || BITS[def.f]))) q(".cb").style.display = "";
    r.ix.textContent = def.idx;
    r.nm.textContent = def.name;
    r.nm.title = def.name;
    r.tg.setAttribute("icon", TAG[def.tag].icon);
    r.tg.parentNode.title = TAG[def.tag].name;
    r.tg.parentNode.style.background = TAG[def.tag].bg;
    r.stufe = stufeFuer(def);
    const sdEl = r.tg.parentNode.querySelector(".sd");
    if (r.stufe) {
      sdEl.className = "sd " + r.stufe;
      r.tg.parentNode.title = TAG[def.tag].name + " · " + SICHER_NAME[r.stufe];
    } else sdEl.style.display = "none";
    el.dataset.u = bekannt(def.f != null ? def.f : -1) || def.typ !== "feld" ? "0" : "1";
    el.dataset.s = (def.idx + " " + def.name + " " + (def.f != null ? BESCHREIBUNG[def.f] || "" : "")).toLowerCase();
    r.base = el.dataset.s;
    this._chips[def.id] = r;
    return el;
  }

  _bauen() {
    this._gebaut = false;
    this._chips = {};
    const c = this._config;
    let legende = '<div class="lz"><span class="lk">TYP</span><div class="li">';
    for (const k in TAG) {
      legende += '<span class="lg" data-tag="' + k + '" title="Klicken zum Ein- und Ausblenden"><span class="tg" style="background:' + TAG[k].bg + '"><ha-icon icon="' + TAG[k].icon + '"></ha-icon></span>' + esc(TAG[k].name) + "</span>";
    }
    legende += '</div></div><div class="lz"><span class="lk">BEKANNTHEIT</span><div class="li">';
    for (const k in SICHER_NAME) {
      legende += '<span class="lg" data-sd="' + k + '" title="Klicken zum Ein- und Ausblenden"><i class="sd gr ' + k + '"></i>' + esc(SICHER_NAME[k]) + "</span>";
    }
    legende += '</div></div><div class="lz"><span class="lk">HERKUNFT</span><div class="li"><span class="lg" data-esp="1" title="Klicken zum Ein- und Ausblenden"><i class="esp" style="margin:0">ESP</i>vom ESP32 berechnet, nicht vom Kessel gemeldet (Heute, Pelletbunker, Einstellungen)</span></div></div><div class="hn"><span><i class="ldot"></i>neuer Wert, danach Sekunden seit der Änderung</span>';
    legende += "<span>Ist/Soll-Felder: Strich in der Mitte = Soll, Balken nach links = darunter, nach rechts = darüber · Linie rechts = letzte " + c.verlauf_min + " min · Band = letzte " + c.band_std + " h</span></div>";

    this._root.innerHTML =
      "<style>" + CSS + "</style><ha-card" + (c.beschreibung ? "" : ' class="keinebeschr"') + ">" +
      '<div class="hd"><h2>' + esc(c.title) + "</h2>" +
      '<div class="tools">' +
      '<button class="ib" data-w="tag" title="Tagesübersicht"><ha-icon icon="mdi:calendar-today"></ha-icon></button>' +
      '<button class="ib" data-w="vergleich" title="Vergleich mit Momentaufnahme"><ha-icon icon="mdi:chart-bar"></ha-icon></button>' +
      '<button class="ib" data-w="notizen" title="Notizen"><ha-icon icon="mdi:note-text-outline"></ha-icon></button>' +
      '<button class="ib cts" title="Codetabellen: alle Codes mit Übersetzung"><ha-icon icon="mdi:table"></ha-icon></button>' +
      '<button class="ib kop" title="Werte kopieren"><ha-icon icon="mdi:content-copy"></ha-icon></button>' +
      '<button class="ib exp" title="Daten exportieren (CSV)"><ha-icon icon="mdi:download"></ha-icon></button>' +
      '<button class="ib ed" title="Anordnen"><ha-icon icon="mdi:arrow-all"></ha-icon></button>' +
      '<button class="ib rs" title="Anordnung zurücksetzen" style="display:none"><ha-icon icon="mdi:restore"></ha-icon></button>' +
      '<span class="vsep"></span>' +
      '<button class="ib fb" title="Filter, Suche und Sortieren"><ha-icon icon="mdi:filter-variant"></ha-icon>Filter<i class="fpd"></i></button>' +
      "</div></div>" +
      '<div class="top">' +
      '<div class="tb" data-name="Hargassner Kesselzustand"><small>Zustand</small><b class="tz">–</b></div>' +
      '<div class="tb tbs" data-name="Hargassner Störlampe"><small>Störlampe</small><b class="ts">–</b></div>' +
      '<div class="tb" data-name="Hargassner Kesseluhr"><small>Kesseluhr</small><b class="tu">–</b></div>' +
      "</div>" +
      '<div class="leg-w"><div class="sec shd" data-z="leg" title="Antippen zum Auf- und Zuklappen"><ha-icon icon="mdi:chevron-down"></ha-icon><span class="st">Legende</span><span class="ssum"></span></div><div class="leg">' + legende + "</div></div>" +
      '<div class="sw-w"><div class="sec shd" data-z="sw" title="Antippen zum Auf- und Zuklappen"><ha-icon icon="mdi:chevron-down"></ha-icon><span class="st">Schaltzustände</span><span class="ssum"></span></div><div class="sw"></div></div>' +
      '<div class="heute-w"><div class="sec shd" data-z="heute" title="Antippen zum Auf- und Zuklappen"><ha-icon icon="mdi:chevron-down"></ha-icon><span class="st">Heute (seit 00:00 Uhr)</span><span class="ssum"></span></div><div class="heute">' +
      '<div class="tb" data-name="Hargassner Leistungsbrand heute"><small>Leistungsbrand</small><div class="vr"><b class="h-lb">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Kesselstarts heute"><small>Kesselstarts</small><div class="vr"><b class="h-ks">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Zündungen mit Zündelement heute"><small>Zündungen mit Zündelement</small><div class="vr"><b class="h-zu">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Reinigungen heute"><small>Reinigungen</small><div class="vr"><b class="h-re">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Entaschungen heute"><small>Entaschungen</small><div class="vr"><b class="h-en">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Pellets heute (Schätzung)"><small>Pellets heute (Schätzung)</small><div class="vr"><b class="h-pe">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Pellets pro Stunde Leistungsbrand"><small>Pellets pro Stunde (Leistungsbrand)</small><div class="vr"><b class="h-pl">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div></div></div>' +
      '<div class="bunker-w"><div class="sec shd" data-z="bunker" title="Antippen zum Auf- und Zuklappen"><ha-icon icon="mdi:chevron-down"></ha-icon><span class="st">Pelletbunker (Schätzung)</span><span class="ssum"></span></div><div class="heute bk">' +
      '<div class="tb" data-name="Hargassner Bunker Stand"><small>Stand</small><div class="vr"><b class="b-st">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Bunker Füllgrad (Schätzung)"><small>Füllgrad</small><div class="vr"><b class="b-fg">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Bunker Reichweite (Schätzung)"><small>Reichweite</small><div class="vr"><b class="b-rw">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div><small class="b-rwd"></small></div>' +
      '<div class="tb" data-name="Hargassner Pellets seit Befüllung (Schätzung)"><small>Pellets seit Befüllung</small><div class="vr"><b class="b-sb">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb bkv" title="Setzt den Bunkerstand auf die Fassung (nach einer Befüllung bis zur Decke). Zweimal tippen. Anderer Stand: Kachel Stand antippen und den Wert eintragen"><small>Bunker</small><div class="vr"><b>voll gefüllt</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div></div></div>' +
      '<div class="einst-w"><div class="sec shd" data-z="einst" title="Antippen zum Auf- und Zuklappen"><ha-icon icon="mdi:chevron-down"></ha-icon><span class="st">Einstellungen</span><span class="ssum"></span></div><div class="heute bk">' +
      '<div class="tb" data-name="Hargassner Bunker Fassung"><small>Bunker Fassung</small><div class="vr"><b class="e-fa">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Förderleistung R9"><small>Förderleistung R9</small><div class="vr"><b class="e-r9">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Heizwert Pellets"><small>Heizwert Pellets</small><div class="vr"><b class="e-hw">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Kesselwirkungsgrad"><small>Kesselwirkungsgrad</small><div class="vr"><b class="e-wg">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div>' +
      '<div class="tb" data-name="Hargassner Heizsaison Beginn Monat"><small>Heizsaison beginnt im</small><div class="vr"><b class="e-sm">–</b><i class="esp" title="Wert wird vom ESP32 berechnet (nicht vom Kessel gemeldet)">ESP</i></div></div></div></div>' +
      '<div class="sec">Felder der pm-Zeile</div>' +
      '<div class="vgp"><button class="snap">Momentaufnahme speichern</button><button class="snapx">Löschen</button>' +
      '<label><input type="checkbox" class="nurg"> nur Geänderte zeigen</label><span class="vgi"></span></div>' +
      '<div class="bar0">' +
      '<button data-f="alle" class="on" title="Alle Felder zeigen und alle Filter zurücksetzen">Alle</button>' +
      '<button data-f="neu" title="Felder, die sich in den letzten 60 Sekunden geändert haben">Geändert</button>' +
      '<button class="kst" title="Blendet alle Felder aus, deren Wert sich seit mindestens 24 Stunden nicht geändert hat"><ha-icon icon="mdi:clock-outline"></ha-icon>24 h</button>' +
      '<span class="vsep"></span><input type="text" class="suche" placeholder="Suchen">' +
      '<select class="sort" title="Sortieren"><option value="std">Sortieren: Standard</option><option value="art">nach Art</option><option value="bek">nach Bekanntheit</option><option value="artbek">nach Art, dann Bekanntheit</option></select></div>' +
      '<div class="info"></div><div class="g"></div></ha-card>' +
      '<div class="dlg"><div><b class="dt1"></b><textarea class="dta" rows="4"></textarea>' +
      '<div class="dbt"><button class="dok">Speichern</button><button class="dweg">Notiz löschen</button><button class="dnein">Schließen</button></div></div></div>' +
      '<div class="dlg cdlg"><div><div class="cbody"></div>' + UMRECHNUNG_HTML + '<div class="dbt"><button class="cnein">Schließen</button></div></div></div>' +
      '<div class="dlg edlg"><div><b>Daten exportieren</b>' +
      '<div class="eg"><label>Von<input type="datetime-local" class="evon"></label><label>Bis<input type="datetime-local" class="ebis"></label></div>' +
      '<div class="ep"><button data-m="60">1 Stunde</button><button data-m="360">6 Stunden</button><button data-m="1440">24 Stunden</button><button data-m="10080">7 Tage</button></div>' +
      '<label class="ec"><input type="checkbox" class="enur"><span>nur Felder, die sich im Zeitraum ändern</span></label>' +
      '<div class="ei"></div><div class="ebar"><i></i></div>' +
      '<div class="dbt"><button class="eok">Exportieren</button><button class="enein">Schließen</button></div></div></div>';

    const r = this._root;
    this._grid = r.querySelector(".g");
    this._grid.style.setProperty("--cb", c.chip_breite + "px");
    this._infoEl = r.querySelector(".info");
    this._tz = r.querySelector(".tz");
    this._ts = r.querySelector(".ts");
    this._tu = r.querySelector(".tu");
    this._tbs = r.querySelector(".tbs");

    this._sw = [];
    const swEl = r.querySelector(".sw");
    SCHALT.forEach((n) => {
      const d = document.createElement("div");
      d.className = "sc" + (n === "Störlampe" ? " stoer" : "");
      d.innerHTML = '<i></i><b class="sb">' + esc(SCHALT_ANZ[n] || n) + '</b><small class="zz">–</small><span class="ch"></span>';
      d.dataset.name = "Hargassner " + n;
      swEl.appendChild(d);
      this._sw.push({ el: d, name: "Hargassner " + n, zz: d.querySelector(".zz"), ch: d.querySelector(".ch"), key: undefined, t: Date.now(), an: false, da: false });
    });

    this._defsListe = this._defs();
    this._sz = {};
    this._defsListe.forEach((def) => {
      this._grid.appendChild(this._mk(def));
      this._sz[def.id] = [def.w, def.h];
    });
    this._layoutAnwenden();

    const kb = r.querySelector(".kst");
    r.querySelectorAll("[data-f]").forEach((b) => {
      b.addEventListener("click", () => {
        this._filter = b.dataset.f;
        r.querySelectorAll("[data-f]").forEach((x) => x.classList.toggle("on", x === b));
        if (b.dataset.f === "alle") {
          // "Alle" setzt auch Suche, 24-Stunden-Filter und die Schalter der Legende zurück
          this._suche = "";
          r.querySelector(".suche").value = "";
          this._konstAus = false;
          kb.classList.remove("on");
          this._tagAus = {};
          this._sichAus = {};
          this._espAus = false;
          this._espAnwenden();
          r.querySelectorAll(".lg").forEach((x) => x.classList.remove("aus"));
          this._layoutSpeichern();
        }
        this._filtern();
      });
    });
    kb.classList.toggle("on", !!this._konstAus);
    kb.addEventListener("click", () => {
      this._konstAus = !this._konstAus;
      kb.classList.toggle("on", this._konstAus);
      this._filtern();
      this._layoutSpeichern();
    });
    r.querySelector(".fb").addEventListener("click", (ev) => {
      const off = r.querySelector(".bar0").classList.toggle("offen");
      ev.currentTarget.classList.toggle("on", off);
    });
    r.querySelector(".sort").addEventListener("change", (ev) => {
      this._sort = ev.target.value;
      this._sortieren();
      this._layoutSpeichern();
      this._filtern();
    });
    r.querySelector(".suche").addEventListener("input", (ev) => {
      this._suche = ev.target.value.toLowerCase();
      this._filtern();
    });
    r.querySelector(".ed").addEventListener("click", (ev) => {
      this._edit = !this._edit;
      this._grid.classList.toggle("edit", this._edit);
      const eb = ev.currentTarget;
      eb.classList.toggle("on", this._edit);
      eb.title = this._edit ? "Fertig" : "Anordnen";
      eb.querySelector("ha-icon").setAttribute("icon", this._edit ? "mdi:check" : "mdi:arrow-all");
      r.querySelector(".rs").style.display = this._edit ? "" : "none";
      if (this._edit && this._sort !== "std") {
        this._sort = "std";
        r.querySelector(".sort").value = "std";
        this._sortieren();
        this._layoutSpeichern();
        this._filtern();
      }
    });
    r.querySelector(".rs").addEventListener("click", () => this._layoutZuruecksetzen());
    r.addEventListener("click", (ev) => this._klick(ev));
    this._grid.addEventListener("pointerdown", (ev) => this._pdown(ev));
    this._grid.addEventListener("pointermove", (ev) => this._pmove(ev));
    this._grid.addEventListener("pointerup", (ev) => this._pup(ev));
    this._grid.addEventListener("pointercancel", (ev) => this._pup(ev));

    this._werkzeugeVerdrahten();
    this._gebaut = true;
    if (this._hass) {
      this._aktualisiere();
      if (!this._histLaeuft) this._ladeVerlauf();
    }
    if (this.isConnected) this.connectedCallback();
    this._filtern();
  }

  /* ---------- Klick (Detailansicht) ---------- */

  _klick(ev) {
    if (this._edit || this._ziehtGerade) return;
    const pfad = ev.composedPath();
    const cbk = pfad.find((n) => n.classList && n.classList.contains("cb"));
    if (cbk) {
      const cc2 = pfad.find((n) => n.classList && n.classList.contains("c"));
      this._codesOeffnen(cc2 ? cc2.dataset.id : null);
      return;
    }
    const nb = pfad.find((n) => n.classList && n.classList.contains("nb"));
    if (nb) {
      const cc = pfad.find((n) => n.classList && n.classList.contains("c"));
      if (cc) this._notizOeffnen(cc.dataset.id);
      return;
    }
    let eid = null;
    for (const n of pfad) {
      if (n.dataset && n.dataset.eid) { eid = n.dataset.eid; break; }
      if (n.dataset && n.dataset.name) { eid = this._eid(n.dataset.name); break; }
      if (n === this._grid) break;
    }
    if (eid) {
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: eid }, bubbles: true, composed: true }));
    }
  }

  /* ---------- Layout (Reihenfolge und Größe) ---------- */

  _layoutAnwenden() {
    const L = this._layout || {};
    this._notes = L.notes || {};
    this._tagAus = L.hide || {};
    this._sichAus = L.sichAus || {};
    this._sort = L.sort || "std";
    this._konstAus = !!L.konst;
    if (this._root) { const kb = this._root.querySelector(".kst"); if (kb) kb.classList.toggle("on", this._konstAus); }
    this._set = Object.assign({ tag: true, vergleich: true, notizen: true }, L.set || {});
    this._espAus = !!L.espAus;
    this._zu = L.zu || { einst: 1, leg: 1 };
    if (this._zu.leg === undefined) this._zu.leg = 1;   // Legende standardmäßig zugeklappt
    this._root.querySelectorAll(".lg").forEach((x) => x.classList.toggle("aus", x.dataset.esp ? this._espAus : x.dataset.sd ? !!this._sichAus[x.dataset.sd] : !!this._tagAus[x.dataset.tag]));
    this._espAnwenden();
    this._zuAnwenden();
    { const se = this._root.querySelector(".sort"); if (se) se.value = this._sort; }
    for (const cid in this._chips) {
      const cr = this._chips[cid];
      cr.el.dataset.s = cr.base + " " + String(this._notes[cid] || "").toLowerCase();
    }
    this._werkzeugeAnwenden();
    const order = L.order || [];
    const kinder = Array.from(this._grid.children);
    const nachId = {};
    kinder.forEach((k) => { nachId[k.dataset.id] = k; });
    order.forEach((id) => { if (nachId[id]) this._grid.appendChild(nachId[id]); });
    // Kacheln, die in der gespeicherten Anordnung fehlen (z. B. neu hinzugekommene), kommen ans Ende statt nach vorn
    kinder.forEach((k) => { if (order.indexOf(k.dataset.id) < 0) this._grid.appendChild(k); });
    this._defsListe.forEach((def) => {
      const s = L.size && L.size[def.id];
      this._sz[def.id] = s && s.length === 2 ? [s[0], s[1]] : [def.w, def.h];
    });
    this._spaltenAnpassen(true);
    this._sortieren();
  }

  _sortieren() {
    if (!this._grid) return;
    const kinder = Array.from(this._grid.children);
    if (!this._sort || this._sort === "std") { kinder.forEach((k) => { k.style.order = ""; }); return; }
    const tagRang = {};
    Object.keys(TAG).forEach((k, i) => { tagRang[k] = i; });
    const sRang = { ok: 0, q: 1, x: 2 };
    const schl = (k) => {
      const r = this._chips[k.dataset.id];
      const t = tagRang[r.def.tag];
      const b = r.stufe ? sRang[r.stufe] : 3;
      return this._sort === "art" ? [t] : this._sort === "bek" ? [b] : [t, b];
    };
    const arr = kinder.map((k, i) => ({ k, i, s: schl(k) }));
    arr.sort((a, b) => {
      for (let j = 0; j < a.s.length; j++) if (a.s[j] !== b.s[j]) return a.s[j] - b.s[j];
      return a.i - b.i;
    });
    arr.forEach((x, n) => { x.k.style.order = String(n); });
  }

  _spalten() {
    const cs = getComputedStyle(this._grid).gridTemplateColumns;
    if (!cs || cs === "none") return 1;
    return Math.max(1, cs.split(" ").filter((x) => x).length);
  }

  _spaltenAnpassen(erzwingen) {
    if (!this._grid) return;
    const cols = this._spalten();
    if (!erzwingen && cols === this._lastCols) return;
    this._lastCols = cols;
    for (const id in this._chips) this._groesseSetzen(id, this._sz[id][0], this._sz[id][1], false);
  }

  _groesseSetzen(id, c, r, merken) {
    const ch = this._chips[id];
    if (!ch) return;
    const cols = this._spalten();
    const cc = Math.max(1, Math.min(c, cols));
    const rr = Math.max(1, Math.min(r, 4));
    ch.el.style.gridColumn = "span " + cc;
    ch.el.style.gridRow = "span " + rr;
    ch.el.classList.toggle("s-breit", cc >= 2);
    ch.el.classList.toggle("s-gross", rr >= 2);
    if (merken) this._sz[id] = [cc, rr];
    ch.spKey = "";
  }

  _layoutSpeichern() {
    const order = Array.from(this._grid.children).map((k) => k.dataset.id);
    const size = {};
    this._defsListe.forEach((def) => {
      const s = this._sz[def.id];
      if (s[0] !== def.w || s[1] !== def.h) size[def.id] = s;
    });
    this._layout = { order, size, notes: this._notes, set: this._set, hide: this._tagAus, sichAus: this._sichAus, sort: this._sort, konst: this._konstAus, espAus: !!this._espAus, zu: this._zu || {} };
    try { localStorage.setItem(SPEICHER + "_" + this._config.layout_name, JSON.stringify(this._layout)); } catch (e) { /* egal */ }
    clearTimeout(this._lt);
    this._lt = setTimeout(() => {
      if (!this._hass) return;
      this._alle[this._config.layout_name] = this._layout;
      this._hass.callWS({ type: "frontend/set_user_data", key: SPEICHER, value: this._alle }).catch(() => {});
    }, 800);
  }

  _layoutZuruecksetzen() {
    const ids = this._defsListe.map((d) => d.id);
    const nachId = {};
    Array.from(this._grid.children).forEach((k) => { nachId[k.dataset.id] = k; });
    ids.forEach((id) => this._grid.appendChild(nachId[id]));
    this._defsListe.forEach((def) => { this._sz[def.id] = [def.w, def.h]; });
    this._spaltenAnpassen(true);
    this._layoutSpeichern();
  }

  async _ladeLayout() {
    this._layoutGeladen = true;
    try {
      const res = await this._hass.callWS({ type: "frontend/get_user_data", key: SPEICHER });
      if (res && res.value && typeof res.value === "object") {
        this._alle = res.value;
        const l = this._alle[this._config.layout_name];
        if (l && (l.order || l.size)) {
          this._layout = l;
          this._layoutAnwenden();
          try { localStorage.setItem(SPEICHER + "_" + this._config.layout_name, JSON.stringify(l)); } catch (e) { /* egal */ }
        }
      }
    } catch (e) { /* ohne Benutzerprofil nur lokal */ }
  }

  /* ---------- Ziehen und Größe ändern ---------- */

  _pdown(ev) {
    if (!this._edit) return;
    const pfad = ev.composedPath();
    const grip = pfad.find((n) => n.classList && n.classList.contains("grip"));
    const rz = pfad.find((n) => n.classList && n.classList.contains("rz"));
    const el = pfad.find((n) => n.classList && n.classList.contains("c"));
    if (!el || (!grip && !rz)) return;
    ev.preventDefault();
    this._ziehtGerade = true;
    if (grip) {
      this._dr = { el };
      el.classList.add("drag");
      grip.setPointerCapture(ev.pointerId);
    } else {
      const s = this._sz[el.dataset.id];
      this._rz = { el, id: el.dataset.id, x: ev.clientX, y: ev.clientY, c: s[0], r: s[1] };
      el.classList.add("rzing");
      rz.setPointerCapture(ev.pointerId);
    }
  }

  _pmove(ev) {
    if (this._dr) {
      const liste = this._root.elementsFromPoint(ev.clientX, ev.clientY);
      const t = liste.find((n) => n.classList && n.classList.contains("c") && n !== this._dr.el);
      if (t) {
        const kids = Array.from(this._grid.children);
        if (kids.indexOf(this._dr.el) < kids.indexOf(t)) t.after(this._dr.el);
        else t.before(this._dr.el);
      }
    } else if (this._rz) {
      const R = this._rz;
      const cols = this._spalten();
      const gw = this._grid.clientWidth;
      const colW = (gw - (cols - 1) * LUECKE) / cols;
      const c = Math.max(1, Math.min(cols, R.c + Math.round((ev.clientX - R.x) / (colW + LUECKE))));
      const r = Math.max(1, Math.min(4, R.r + Math.round((ev.clientY - R.y) / (ZEILE + LUECKE))));
      this._groesseSetzen(R.id, c, r, true);
      this._chips[R.id].gl.textContent = c + " × " + r;
      this._zeichneEinzeln(this._chips[R.id]);
    }
  }

  _pup() {
    if (this._dr) { this._dr.el.classList.remove("drag"); this._dr = null; this._layoutSpeichern(); }
    if (this._rz) { this._rz.el.classList.remove("rzing"); this._rz = null; this._layoutSpeichern(); }
    setTimeout(() => { this._ziehtGerade = false; }, 50);
  }

  /* ---------- Filter ---------- */

  /* Wert seit mindestens 24 Stunden unverändert (laut last_changed in HA) */
  _konst24(def) {
    const fs = def.typ === "kombi" ? [def.ist, def.soll] : def.typ === "quali" ? [1, 21] : [def.f];
    const grenze = Date.now() - 24 * 3600 * 1000;
    return fs.every((f) => {
      const st = this._fst(f);
      if (!st) return false;
      const t = Date.parse(st.last_changed);
      return !isNaN(t) && t < grenze;
    });
  }

  _filtern() {
    if (!this._grid) return;
    const now = Date.now();
    let n = 0, nk = 0;
    const alle = Array.from(this._grid.children);
    alle.forEach((el) => {
      const r = this._chips[el.dataset.id];
      let ok = true;
      if (this._filter === "unb") ok = el.dataset.u === "1";
      if (this._filter === "bek") ok = el.dataset.u === "0";
      if (this._filter === "neu") ok = now - r.t < 60000;
      if (this._suche && el.dataset.s.indexOf(this._suche) < 0) ok = false;
      if (this._snap && this._nurGeaendert && !el.classList.contains("vgd")) ok = false;
      if (this._tagAus[r.def.tag]) ok = false;
      if (r.stufe && this._sichAus[r.stufe]) ok = false;
      if (ok && this._konstAus && this._konst24(r.def)) { ok = false; nk++; }
      el.classList.toggle("weg", !ok);
      if (ok) n++;
    });
    const aus = Object.keys(this._tagAus).filter((k) => this._tagAus[k]).map((k) => TAG[k].name)
      .concat(Object.keys(this._sichAus).filter((k) => this._sichAus[k]).map((k) => SICHER_NAME[k]))
      .concat(this._espAus ? ["ESP-Werte"] : []);
    { const ls = this._root.querySelector(".leg-w .ssum"); const t = aus.length ? "ausgeblendet: " + aus.join(", ") : "alles eingeblendet"; if (ls && ls.textContent !== t) ls.textContent = t; }
    const fb = this._root.querySelector(".fb");
    if (fb) fb.classList.toggle("aktiv", this._filter !== "alle" || !!this._suche || !!this._konstAus || aus.length > 0 || (this._sort && this._sort !== "std"));
    this._infoEl.textContent = n + " von " + alle.length + " Feldern" +
      (this._filter === "neu" ? " (Wert in den letzten 60 Sekunden geändert)" : "") +
      (aus.length ? " · ausgeblendet: " + aus.join(", ") : "") +
      (this._konstAus ? " · " + nk + " seit 24 h unverändert ausgeblendet" : "");
  }

  /* ---------- Verlauf ---------- */

  _tracked() {
    const ids = [];
    for (let f = 0; f < ANZAHL; f++) {
      if (HEX.indexOf(f) >= 0) continue;
      const e = this._fe(f);
      if (e) ids.push(e);
    }
    return ids;
  }

  _sammeln() {
    const hass = this._hass;
    const ids = this._tracked();
    const statusE = this._fe(0);
    const jetzt = Date.now();
    ids.forEach((eid) => {
      const st = hass.states[eid];
      if (!st) return;
      const u = st.last_updated;
      if (this._lastU[eid] === u) return;
      this._lastU[eid] = u;
      const n = Number(st.state);
      if (isNaN(n)) return;
      const arr = this._ser[eid] || (this._ser[eid] = []);
      const t = Date.parse(u);
      arr.push([isNaN(t) ? jetzt : t, n]);
      const grenze = jetzt - (eid === statusE ? this._config.band_std * 60 + 30 : this._config.verlauf_min + 10) * 60000;
      while (arr.length > 1 && arr[1][0] < grenze) arr.shift();
      if (arr.length > 3000) arr.shift();
    });
  }

  /* ---------- Export ---------- */

  _exportZeit(d) {
    const z = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()) + "T" + z(d.getHours()) + ":" + z(d.getMinutes());
  }

  _exportIds() {
    const ids = [];
    const st = (this._hass && this._hass.states) || {};
    for (const eid in st) {
      if (!(eid.startsWith("sensor.") || eid.startsWith("binary_sensor."))) continue;
      const fn = String((st[eid].attributes && st[eid].attributes.friendly_name) || "").toLowerCase();
      if (fn.indexOf("hargassner") >= 0) ids.push(eid);
    }
    return ids;
  }

  _exportMeldung(text, fehler) {
    const e = this._root.querySelector(".ei");
    e.textContent = text;
    e.classList.toggle("err", !!fehler);
  }

  _exportOeffnen() {
    const r = this._root;
    const jetzt = new Date();
    r.querySelector(".ebis").value = this._exportZeit(jetzt);
    r.querySelector(".evon").value = this._exportZeit(new Date(jetzt.getTime() - 6 * 3600000));
    r.querySelector(".ebar i").style.width = "0";
    r.querySelector(".eok").textContent = "Exportieren";
    this._exportMeldung("Alle Hargassner-Entitäten (" + this._exportIds().length + "). Wie weit zurück es Daten gibt, bestimmt die Aufbewahrungsdauer in Home Assistant.", false);
    r.querySelector(".edlg").style.display = "flex";
  }

  async _exportStart() {
    const r = this._root;
    const von = new Date(r.querySelector(".evon").value);
    const bis = new Date(r.querySelector(".ebis").value);
    if (isNaN(von) || isNaN(bis) || von >= bis) { this._exportMeldung("Bitte Von und Bis eintragen, Von muss vor Bis liegen.", true); return; }
    const ids = this._exportIds();
    if (!ids.length) { this._exportMeldung("Keine Hargassner-Entitäten gefunden.", true); return; }
    const nur = r.querySelector(".enur").checked;
    const balken = r.querySelector(".ebar i");
    const okBtn = r.querySelector(".eok");
    this._expLaeuft = true;
    this._expAbbruch = false;
    okBtn.textContent = "Abbrechen";
    balken.style.width = "0";
    const TEIL = 6 * 3600000;
    const teile = [];
    for (let t = von.getTime(); t < bis.getTime(); t += TEIL) teile.push([t, Math.min(t + TEIL, bis.getTime())]);
    const gruppen = [];
    for (let i = 0; i < ids.length; i += 40) gruppen.push(ids.slice(i, i + 40));
    const gesamt = teile.length * gruppen.length;
    let nr = 0;
    const zeilen = [];
    const gesehen = new Set();
    let fehler = null;
    try {
      for (let ti = 0; ti < teile.length && !this._expAbbruch; ti++) {
        for (let gi = 0; gi < gruppen.length && !this._expAbbruch; gi++) {
          const pfad = "history/period/" + new Date(teile[ti][0]).toISOString() + "?filter_entity_id=" + gruppen[gi].join(",") +
            "&end_time=" + new Date(teile[ti][1]).toISOString() + "&minimal_response&no_attributes" + (ti > 0 ? "&skip_initial_state" : "");
          let res;
          try { res = await this._hass.callApi("GET", pfad); }
          catch (e1) { res = await this._hass.callApi("GET", pfad); }
          (res || []).forEach((liste) => {
            if (!liste || !liste.length) return;
            const eid = liste[0].entity_id;
            if (!eid) return;
            liste.forEach((x) => {
              const t = Date.parse(x.last_changed || x.last_updated);
              const ts = isNaN(t) ? String(x.last_changed || "") : new Date(t).toISOString();
              const key = eid + "|" + ts + "|" + x.state;
              if (gesehen.has(key)) return;
              gesehen.add(key);
              zeilen.push([eid, String(x.state), ts]);
            });
          });
          nr++;
          balken.style.width = Math.round((nr / gesamt) * 100) + "%";
          this._exportMeldung("Teil " + nr + " von " + gesamt + " · " + zeilen.length.toLocaleString("de-AT") + " Zeilen", false);
        }
      }
    } catch (e) {
      fehler = e;
    }
    this._expLaeuft = false;
    okBtn.textContent = "Exportieren";
    if (fehler) { this._exportMeldung("Abruf fehlgeschlagen: " + (fehler.message || fehler) + ". Kleineren Zeitraum versuchen.", true); return; }
    if (this._expAbbruch) { this._exportMeldung("Abgebrochen, nichts heruntergeladen.", false); return; }
    let aus = zeilen;
    if (nur) {
      const werte = {};
      zeilen.forEach((z) => { (werte[z[0]] = werte[z[0]] || new Set()).add(z[1]); });
      aus = zeilen.filter((z) => werte[z[0]].size > 1);
    }
    if (!aus.length) { this._exportMeldung("Im Zeitraum gibt es keine Daten.", true); return; }
    aus.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0));
    const q = (t) => (/[",\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t);
    const text = "\uFEFFentity_id,state,last_changed\n" + aus.map((z) => q(z[0]) + "," + q(z[1]) + "," + z[2]).join("\n") + "\n";
    const stempel = (d) => this._exportZeit(d).replace(/[-:]/g, "").replace("T", "-");
    const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hargassner_" + stempel(von) + "_bis_" + stempel(bis) + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    const anzE = new Set(aus.map((z) => z[0])).size;
    this._exportMeldung("Fertig: " + aus.length.toLocaleString("de-AT") + " Zeilen aus " + anzE + " Entitäten als Datei heruntergeladen.", false);
  }

  async _ladeVerlauf() {
    if (this._histLaeuft || !this._hass) return;
    this._histLaeuft = true;
    const h = this._hass;
    const ende = new Date();
    try {
      const statusE = this._fe(0);
      const kurz = this._tracked().filter((e) => e !== statusE);
      const holen = async (ids, minuten) => {
        const start = new Date(ende.getTime() - minuten * 60000);
        for (let i = 0; i < ids.length; i += 25) {
          const teil = ids.slice(i, i + 25);
          const pfad = "history/period/" + start.toISOString() + "?filter_entity_id=" + teil.join(",") +
            "&end_time=" + ende.toISOString() + "&minimal_response&no_attributes";
          const res = await h.callApi("GET", pfad);
          (res || []).forEach((liste) => {
            if (!liste || !liste.length) return;
            const eid = liste[0].entity_id;
            if (!eid) return;
            const arr = [];
            liste.forEach((x) => {
              const n = Number(x.state);
              const t = Date.parse(x.last_changed || x.last_updated);
              if (!isNaN(n) && !isNaN(t)) arr.push([t, n]);
            });
            const letzte = arr.length ? arr[arr.length - 1][0] : 0;
            const alt = this._ser[eid] || [];
            this._ser[eid] = arr.concat(alt.filter((p) => p[0] > letzte));
          });
        }
      };
      await holen(kurz, this._config.verlauf_min);
      if (statusE) await holen([statusE], this._config.band_std * 60);
      this._histGeladen = true;
      this._zeichneAlle();
    } catch (e) {
      setTimeout(() => { this._histLaeuft = false; }, 30000);
      return;
    }
    this._histLaeuft = false;
  }

  _werte(eid, minuten, n) {
    const s = this._ser[eid];
    if (!s || !s.length) return null;
    const ende = Date.now(), start = ende - minuten * 60000;
    const out = [];
    let j = 0, last = null;
    for (let b = 0; b < n; b++) {
      const t = start + ((b + 1) * (ende - start)) / n;
      while (j < s.length && s[j][0] <= t) { last = s[j][1]; j++; }
      out.push(last);
    }
    const first = out.find((v) => v !== null);
    if (first === undefined) return null;
    let fk = 1;
    for (const ff in ANZEIGEFAKTOR) if (this._fe(Number(ff)) === eid) fk = ANZEIGEFAKTOR[ff];
    return out.map((v) => (v === null ? first : v) * fk);
  }

  _bandSegs(eid, std) {
    const s = this._ser[eid];
    if (!s || !s.length) return [];
    const ende = Date.now(), start = ende - std * 3600000;
    let code = s[0][1];
    for (let i = 0; i < s.length; i++) { if (s[i][0] <= start) code = s[i][1]; }
    const segs = [];
    let t0 = start;
    const add = (c, t1) => {
      const dauer = t1 - t0;
      if (dauer <= 0) return;
      if (segs.length && segs[segs.length - 1][0] === c) segs[segs.length - 1][1] += dauer;
      else segs.push([c, dauer]);
      t0 = t1;
    };
    s.forEach((p) => { if (p[0] > start) { add(code, p[0]); code = p[1]; } });
    add(code, ende);
    return segs;
  }

  _spark(a, b, w, h) {
    if (!a) return "";
    const alle = b ? a.concat(b) : a;
    let mn = Math.min.apply(null, alle), mx = Math.max.apply(null, alle);
    if (mx - mn < 1e-9) return "";
    if (mx - mn < 0.5) { mn -= 1; mx += 1; }
    const pt = (d) => d.map((v, i) => (2 + (i * (w - 4)) / (d.length - 1)).toFixed(1) + "," + (h - 3 - ((v - mn) * (h - 6)) / (mx - mn)).toFixed(1)).join(" ");
    const pa = pt(a).split(" ");
    const l = pa[pa.length - 1].split(",");
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" aria-hidden="true" style="color:var(--secondary-text-color);display:block">' +
      (b ? '<polyline points="' + pt(b) + '" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 2" opacity=".7"/>' : "") +
      '<polyline points="' + pa.join(" ") + '" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<circle cx="' + l[0] + '" cy="' + l[1] + '" r="2.2" fill="currentColor"/></svg>';
  }

  _grossChart(a, b, einheit) {
    if (!a) return "";
    const alle = b ? a.concat(b) : a;
    let mn = Math.min.apply(null, alle), mx = Math.max.apply(null, alle);
    if (mx - mn < 1e-9) return "";
    if (mx - mn < 0.5) { mn -= 1; mx += 1; }
    const W = 300, H = 100;
    const pt = (d) => d.map((v, i) => ((i * W) / (d.length - 1)).toFixed(1) + "," + (H - 4 - ((v - mn) * (H - 8)) / (mx - mn)).toFixed(1));
    const pa = pt(a);
    const flaeche = "M0," + H + " L" + pa.join(" L") + " L" + W + "," + H + " Z";
    const u = einheit ? " " + einheit : "";
    return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" style="color:var(--secondary-text-color)">' +
      '<path d="' + flaeche + '" fill="currentColor" opacity=".12"/>' +
      (b ? '<polyline points="' + pt(b).join(" ") + '" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 3" opacity=".7" vector-effect="non-scaling-stroke"/>' : "") +
      '<polyline points="' + pa.join(" ") + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' +
      '<span class="cm cx">' + this._zahl(mx) + u + '</span><span class="cm cn">' + this._zahl(mn) + u + "</span>";
  }

  _zeichneEinzeln(r) {
    const def = r.def;
    const gross = r.el.classList.contains("s-gross");
    const breit = r.el.classList.contains("s-breit");
    if (def.typ === "status") {
      const e = this._fe(0);
      const segs = e ? this._bandSegs(e, this._config.band_std) : [];
      let tot = 0;
      segs.forEach((s) => { tot += s[1]; });
      const sig = segs.map((s) => s[0] + ":" + Math.round(s[1] / 30000)).join(",");
      if (sig !== r.spKey) {
        r.spKey = sig;
        r.band.innerHTML = segs.map((s) => '<i style="width:' + ((s[1] / tot) * 100).toFixed(2) + "%;background:" + bandFarbe(s[0]) + '"></i>').join("");
      }
      return;
    }
    let eIst, eSoll, f;
    if (def.typ === "kombi") { eIst = this._fe(def.ist); eSoll = this._fe(def.soll); f = def.ist; }
    else if (def.typ === "feld") {
      f = def.f;
      if (HEX.indexOf(f) >= 0 || def.tag === "z") return;
      eIst = this._fe(f);
    } else return;
    const n = gross ? 60 : 30;
    const a = eIst ? this._werte(eIst, this._config.verlauf_min, n) : null;
    const b = eSoll ? this._werte(eSoll, this._config.verlauf_min, n) : null;
    const modus = gross ? "g" : breit ? "b" : "k";
    const sig = modus + (a ? a[a.length - 1] : "") + "|" + (b ? b[b.length - 1] : "") + "|" + (a ? a[0] : "");
    if (sig === r.spKey) return;
    r.spKey = sig;
    const einh = this._einheit(f, eIst ? this._hass.states[eIst] : null);
    if (gross) { r.chart.innerHTML = this._grossChart(a, b, einh); r.sp.innerHTML = ""; }
    else { r.sp.innerHTML = this._spark(a, b, breit ? 120 : 46, 20); r.chart.innerHTML = ""; }
  }

  _zeichneAlle() {
    for (const id in this._chips) this._zeichneEinzeln(this._chips[id]);
  }

  /* ---------- Aktualisieren ---------- */

  _wechsel(r, key, st) {
    if (r.key === undefined) {
      r.key = key;
      let t = st && st.last_changed ? Date.parse(st.last_changed) : NaN;
      if (isNaN(t) || t > Date.now()) t = Date.now();
      r.t = t;
    } else if (key !== r.key) {
      r.key = key;
      r.t = Date.now();
      r.ch.classList.remove("neu");
      void r.ch.offsetWidth;
      r.ch.classList.add("neu");
    }
  }

  _fxSetzen(r, key, html) {
    if (r.fxKey === key) return;
    r.fxKey = key;
    r.fx.innerHTML = html;
  }

  _aktualisiere() {
    if (!this._hass || !this._gebaut) return;
    this._sammeln();

    for (const id in this._chips) {
      const r = this._chips[id];
      const def = r.def;
      if (def.typ === "feld") this._upFeld(r, def);
      else if (def.typ === "kombi") this._upKombi(r, def);
      else if (def.typ === "status") this._upStatus(r, def);
      else if (def.typ === "quali") this._upQuali(r, def);
    }

    this._vergleichAktualisieren();
    if (this._codesOffen) {
      const cb = this._root.querySelector(".cbody");
      const sc = cb.parentNode.scrollTop;
      const neu = this._codesHtml();
      if (cb.dataset.sig !== neu) { cb.dataset.sig = neu; cb.innerHTML = neu; cb.parentNode.scrollTop = sc; }
    }
    this._tagSammeln();
    if (!this._tagGeladen && !this._tagLaeuft) this._tagLaden();

    // Kopfzeile
    const zu =this._st("Hargassner Kesselzustand");
    const code = this._fnum(0);
    this._tz.textContent = zu && zu.state !== "unavailable" ? zu.state : code != null ? STATUS_KURZ[code] || "Code " + code : "–";
    const sl = this._st("Hargassner Störlampe");
    const slAn = sl && sl.state === "on";
    this._ts.textContent = !sl ? "–" : slAn ? "STÖRUNG" : "aus";
    this._tbs.classList.toggle("stoer", !!slAn);
    const uhr = this._st("Hargassner Kesseluhr");
    this._tu.textContent = uhr && uhr.state !== "unavailable" ? uhr.state : "–";
    this._tz.title = this._tz.textContent;
    this._ts.title = this._ts.textContent;
    this._tu.title = this._tu.textContent;

    // Schaltzustände
    this._sw.forEach((s) => {
      const st = this._st(s.name);
      s.da = !!st && st.state !== "unavailable" && st.state !== "unknown";
      s.an = !!st && st.state === "on";
      s.el.classList.toggle("an", s.an);
      const key = st ? st.state : "";
      if (s.key === undefined) {
        s.key = key;
        let t = st && st.last_changed ? Date.parse(st.last_changed) : NaN;
        if (isNaN(t) || t > Date.now()) t = Date.now();
        s.t = t;
      } else if (key !== s.key) {
        s.key = key;
        s.t = Date.now();
        s.ch.classList.remove("neu");
        void s.ch.offsetWidth;
        s.ch.classList.add("neu");
      }
    });
    {
      const an = this._sw.filter((x) => x.an).map((x) => x.el.querySelector(".sb").textContent);
      const t = an.length ? "ein: " + an.join(", ") : "alle aus";
      const ss = this._root.querySelector(".sw-w .ssum");
      if (ss && ss.textContent !== t) ss.textContent = t;
    }

    this._tz.parentNode.dataset.eid = this._eid("Hargassner Kesselzustand") || "";
    this._ts.parentNode.dataset.eid = this._eid("Hargassner Störlampe") || "";
    this._tu.parentNode.dataset.eid = this._eid("Hargassner Kesseluhr") || "";
    this._sw.forEach((s) => { s.el.dataset.eid = this._eid(s.name) || ""; });
  }

  _upFeld(r, def) {
    const f = def.f;
    const st = this._fst(f);
    const txt = this._wertText(f, st);
    const sym = SYMBOL[f] && SYMBOL[f][Math.round(Number(st && st.state))];
    const eu = !sym && EINHEIT_UNBEKANNT.indexOf(f) >= 0 && txt !== "–";
    const vkey = (sym || "") + "|" + (eu ? "eu" : "") + "|" + txt;
    if (r.vtx.dataset.k !== vkey) {
      r.vtx.dataset.k = vkey;
      r.vtx.dataset.t = txt;
      r.vtx.textContent = "";
      if (sym) {
        r.vtx.innerHTML = '<svg class="sy" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="' + esc(txt) + '">' + SYMBOL_SVG[sym] + "</svg>";
        r.vtx.title = txt;
      } else {
        r.vtx.appendChild(document.createTextNode(txt));
        if (eu) {
          const u = document.createElement("small");
          u.className = "eu";
          u.textContent = "Einheit unbekannt";
          r.vtx.appendChild(u);
        }
      }
    }
    const basis = (sym ? txt + ": " : "") + this._beschr(f, st);
    const nt = this._set.notizen ? this._notes[def.id] : "";
    const b = nt ? "✎ " + nt : basis;
    if (r.d.textContent !== b) {
      r.d.textContent = b;
      r.d.title = nt ? nt + "\n(" + basis + ")" : basis;
      r.d.classList.toggle("nt", !!nt);
    }
    const n = st ? Number(st.state) : NaN;
    const sk = SKALA[f];
    if (sk && !isNaN(n) && !(f === 10 && n >= 140)) {
      r.bar.className = "bar " + sk[2];
      r.bar.style.width = this._prozent(f, n).toFixed(1) + "%";
    } else r.bar.style.width = "0";
    r.el.dataset.eid = this._fe(f) || "";
    this._wechsel(r, txt, st);
  }

  _upKombi(r, def) {
    const ist = this._fnum(def.ist), soll = this._fnum(def.soll);
    const sIst = this._fst(def.ist), sSoll = this._fst(def.soll);
    const u = this._einheit(def.ist, sIst);
    r.vi.textContent = ist == null ? "–" : this._zahl(ist) + (u ? " " + u : "");
    r.vs.textContent = "";
    r.vi.dataset.eid = this._fe(def.ist) || "";
    let d = "–";
    let plain = "–";
    if (soll != null) {
      const su = "Soll " + this._zahl(soll) + (u ? " " + u : "");
      let rest = "";
      if (ist != null) {
        const diff = ist - soll;
        rest = Math.abs(diff) < 0.05 ? "passt genau"
          : this._zahl(Math.abs(diff)) + (u === "%" ? "" : " " + (u || "")).trimEnd() + (diff < 0 ? " darunter" : " darüber");
      }
      d = '<span data-eid="' + esc(this._fe(def.soll) || "") + '">' + esc(su) + "</span>" + (rest ? " · " + esc(rest) : "");
      plain = su + " " + rest;
    }
    if (r.dSig !== d) { r.dSig = d; r.d.innerHTML = d; r.d.title = plain; }
    if (ist != null && soll != null) {
      // Abweichungsbalken: Soll liegt in der Mitte, der Balken wächst zur Seite der Abweichung
      const bereich = def.ist === 1 ? 2 : 5;
      const dev = ist - soll;
      const anteil = Math.min(1, Math.abs(dev) / bereich) * 50;
      r.bar.className = "bar " + (dev < 0 ? "kb" : "kw");
      r.bar.style.width = anteil.toFixed(1) + "%";
      r.bar.style.left = (dev < 0 ? 50 - anteil : 50).toFixed(1) + "%";
      r.soll.style.display = "block";
      r.soll.style.left = "50%";
    } else {
      r.bar.style.width = "0";
      r.soll.style.display = "none";
    }
    r.el.dataset.eid = this._fe(def.ist) || "";
    this._wechsel(r, r.vi.textContent + "|" + (soll == null ? "" : this._zahl(soll)), sIst || sSoll);
  }

  _statusZeile(r, code) {
    let z = "";
    if (code != null) {
      const d = STATUS_DAUER[code];
      let rest = "";
      if (d && d[0] >= 8) {
        const sek = (Date.now() - r.t) / 1000;
        const noch = d[0] - sek;
        rest = noch > 0 ? "noch ca. " + dauerText(noch) : sek < d[0] * 1.25 ? "gleich fertig" : "länger als üblich (+" + dauerText(-noch) + ")";
        rest += " · ";
      }
      z = rest + "Code " + code + ": " + (STATUS_LANG[code] || "unbekannt");
    }
    if (r.d.textContent !== z) r.d.textContent = z;
  }

  _upStatus(r, def) {
    const st = this._fst(0);
    const code = this._fnum(0);
    const txt = code == null ? "–" : STATUS_KURZ[code] || "Code " + code;
    r.vtx.textContent = txt;
    const kl = code == null ? "" : statusKlasse(code);
    if (kl !== r.klasse) {
      ["lb", "glut", "zu", "zu0", "rg", "aus"].forEach((k) => r.el.classList.remove(k));
      if (kl) r.el.classList.add(kl);
      r.klasse = kl;
    }
    r.pd.style.display = code === 9 ? "inline-block" : "none";
    const fx = kl === "lb" ? feuerHtml() : kl === "glut" ? haeufchenHtml() : kl === "zu" ? FLAMME_HTML : "";
    this._fxSetzen(r, kl, fx);
    r.el.dataset.eid = this._fe(0) || "";
    this._wechsel(r, txt, st);
    this._statusZeile(r, code);
  }

  _upQuali(r) {
    const code = this._fnum(0), o = this._fnum(1), s = this._fnum(21);
    const ok = code === 9 && o != null && s != null;
    const c = this._config;
    let kl = "q-nb", ico = "mdi:clock-outline", txt = "Keine Wertung", desc = "Wird nur beurteilt, wenn der Kessel voll heizt.", dev = 0;
    if (ok) {
      dev = o - s;
      const ad = Math.abs(dev);
      if (ad <= c.qualitaet_gut) { kl = "q-gut"; ico = "mdi:check-circle-outline"; txt = "Sauber"; desc = "Luftmenge passt genau zu den Pellets."; }
      else if (ad <= c.qualitaet_mittel) {
        kl = "q-mid"; ico = "mdi:tune-variant"; txt = "Fast ideal";
        desc = dev < 0 ? "Etwas zu wenig Luft, läuft aber normal." : "Etwas zu viel Luft, läuft aber normal.";
      } else {
        kl = "q-ab"; ico = "mdi:tune-variant"; txt = "Nicht ideal";
        desc = dev < 0 ? "Zu wenig Luft: Pellets brennen nicht ganz sauber." : "Zu viel Luft: Wärme geht über den Kamin verloren.";
      }
    }
    if (kl !== r.klasse) {
      ["q-gut", "q-mid", "q-ab", "q-nb"].forEach((k) => r.el.classList.remove(k));
      r.el.classList.add(kl);
      r.klasse = kl;
    }
    r.qi.setAttribute("icon", ico);
    r.vtx.textContent = txt;
    r.d.textContent = desc;
    r.d.title = desc;
    const pos = Math.max(0, Math.min(100, ((dev + 4) / 8) * 100));
    r.qm.style.left = pos + "%";
    r.dt.textContent = ok ? "O2 " + this._zahl(o) + " % · Soll " + this._zahl(s) + " %" : "";
    let tip = "Vergleich von Abgas-O2 (Feld 1) mit dem Soll (Feld 21), nur im Leistungsbrand.";
    const e1 = this._fe(1);
    if (ok && e1 && this._ser[e1]) {
      const grenze = Date.now() - 600000;
      const pts = this._ser[e1].filter((p) => p[0] >= grenze);
      if (pts.length) {
        const m = pts.reduce((x, p) => x + p[1], 0) / pts.length - s;
        tip += " Durchschnitt der letzten 10 Minuten: " + (m >= 0 ? "+" : "−") + this._zahl(Math.abs(m)) + " Prozentpunkte zum Soll.";
      }
    }
    r.el.title = tip;
    r.el.dataset.eid = this._fe(1) || "";
    this._wechsel(r, kl + txt, null);
  }

  /* ---------- Werkzeuge: Vergleich, Notizen, Kopieren, Tagesübersicht ---------- */

  _werkzeugeVerdrahten() {
    const r = this._root;
    r.querySelectorAll("[data-w]").forEach((b) => {
      b.addEventListener("click", () => {
        const k = b.dataset.w;
        this._set[k] = !this._set[k];
        this._werkzeugeAnwenden();
        this._aktualisiere();
        this._layoutSpeichern();
      });
    });
    r.querySelectorAll(".lg").forEach((x) => {
      x.addEventListener("click", () => {
        if (x.dataset.esp) {
          this._espAus = !this._espAus;
          x.classList.toggle("aus", this._espAus);
          this._espAnwenden();
          this._filtern();
          this._layoutSpeichern();
          return;
        }
        const sd = x.dataset.sd;
        const k = sd || x.dataset.tag;
        const m = sd ? this._sichAus : this._tagAus;
        if (m[k]) delete m[k];
        else m[k] = true;
        x.classList.toggle("aus", !!m[k]);
        this._filtern();
        this._layoutSpeichern();
      });
    });
    r.querySelector(".kop").addEventListener("click", (ev) => this._kopieren(ev.currentTarget));
    r.querySelector(".exp").addEventListener("click", () => this._exportOeffnen());
    r.querySelector(".bkv").addEventListener("click", (ev) => this._bunkerVoll(ev.currentTarget));
    r.querySelectorAll(".shd").forEach((h) => h.addEventListener("click", () => {
      this._zu = this._zu || { einst: 1, leg: 1 };
      const z = h.dataset.z;
      this._zu[z] = this._zu[z] ? 0 : 1;
      this._zuAnwenden();
      this._layoutSpeichern();
    }));
    r.querySelector(".eok").addEventListener("click", () => { if (this._expLaeuft) this._expAbbruch = true; else this._exportStart(); });
    r.querySelector(".enein").addEventListener("click", () => { this._expAbbruch = true; r.querySelector(".edlg").style.display = "none"; });
    r.querySelectorAll(".ep button").forEach((b) => b.addEventListener("click", () => {
      const bis = new Date(r.querySelector(".ebis").value);
      const ende = isNaN(bis) ? new Date() : bis;
      r.querySelector(".ebis").value = this._exportZeit(ende);
      r.querySelector(".evon").value = this._exportZeit(new Date(ende.getTime() - Number(b.dataset.m) * 60000));
    }));
    r.querySelector(".snap").addEventListener("click", () => this._snapSetzen());
    r.querySelector(".snapx").addEventListener("click", () => this._snapLoeschen());
    r.querySelector(".nurg").addEventListener("change", (ev) => {
      this._nurGeaendert = ev.target.checked;
      this._filtern();
    });
    r.querySelector(".dok").addEventListener("click", () => this._notizSpeichern(false));
    r.querySelector(".dweg").addEventListener("click", () => this._notizSpeichern(true));
    r.querySelector(".dnein").addEventListener("click", () => { r.querySelector(".dlg").style.display = "none"; });
    r.querySelector(".cts").addEventListener("click", () => this._codesOeffnen(null));
    const cvh = r.querySelector(".cvh"), cvd = r.querySelector(".cvd");
    cvh.addEventListener("input", () => {
      const t = cvh.value.trim().replace(/^0x/i, "");
      cvd.value = /^[0-9a-f]+$/i.test(t) ? String(parseInt(t, 16)) : "";
    });
    cvd.addEventListener("input", () => {
      const t = cvd.value.trim();
      cvh.value = /^[0-9]+$/.test(t) ? parseInt(t, 10).toString(16).toUpperCase() : "";
    });
    r.querySelector(".cnein").addEventListener("click", () => { this._codesOffen = false; r.querySelector(".cdlg").style.display = "none"; });
    r.querySelector(".cdlg").addEventListener("click", (ev) => { if (ev.target === ev.currentTarget) { this._codesOffen = false; ev.currentTarget.style.display = "none"; } });
    this._werkzeugeAnwenden();
  }

  _werkzeugeAnwenden() {
    const r = this._root;
    if (!r.querySelector(".heute-w")) return;
    r.querySelectorAll("[data-w]").forEach((b) => b.classList.toggle("on", !!this._set[b.dataset.w]));
    r.querySelector(".heute-w").style.display = this._set.tag ? "" : "none";
    [".bunker-w", ".einst-w"].forEach((k) => { const e = r.querySelector(k); if (e) e.style.display = this._set.tag ? "" : "none"; });
    this._zuAnwenden();
    this._espAnwenden();
    r.querySelector(".vgp").style.display = this._set.vergleich ? "" : "none";
    this._grid.classList.toggle("notiz", !!this._set.notizen);
    if (!this._set.vergleich) {
      this._snap = null;
      this._nurGeaendert = false;
      r.querySelector(".nurg").checked = false;
    }
    this._filtern();
  }

  _anzeige(r) {
    if (r.def.typ === "kombi") return r.vi.textContent;
    return r.vtx ? r.vtx.dataset.t || r.vtx.textContent : "";
  }

  _snapSetzen() {
    const w = {};
    for (const id in this._chips) w[id] = this._anzeige(this._chips[id]);
    this._snap = { t: Date.now(), w };
    this._vergleichAktualisieren();
  }

  _snapLoeschen() {
    this._snap = null;
    this._nurGeaendert = false;
    this._root.querySelector(".nurg").checked = false;
    this._vergleichAktualisieren();
    this._filtern();
  }

  _vergleichAktualisieren() {
    const info = this._root.querySelector(".vgi");
    if (!info) return;
    if (!this._set.vergleich || !this._snap) {
      for (const id in this._chips) {
        const c = this._chips[id];
        if (c.el.classList.contains("vgd")) { c.el.classList.remove("vgd"); c.vgl.textContent = ""; }
      }
      info.textContent = this._set.vergleich
        ? "Noch keine Momentaufnahme. Speichern, am Kessel etwas ändern und dann sehen, welche Felder reagieren."
        : "";
      return;
    }
    let n = 0;
    for (const id in this._chips) {
      const c = this._chips[id];
      const vor = this._snap.w[id];
      const jetzt = this._anzeige(c);
      const ge = vor !== undefined && vor !== jetzt;
      c.el.classList.toggle("vgd", ge);
      const t = ge ? vor + " → " + jetzt : "";
      if (c.vgl.textContent !== t) c.vgl.textContent = t;
      if (ge) n++;
    }
    info.textContent = "Momentaufnahme von " + new Date(this._snap.t).toLocaleTimeString("de-AT") + " · " + n + " Felder verändert";
    if (this._nurGeaendert) this._filtern();
  }

  /* ---------- Codetabellen ---------- */

  _codesHtml() {
    const h = [];
    const tab = (id, titel, kopf, zeilen, note, aktuell) => {
      h.push('<h3 data-sec="' + id + '">' + esc(titel) + "</h3>");
      if (aktuell) h.push('<div class="cw">Aktueller Wert: ' + esc(aktuell) + "</div>");
      if (note) h.push('<div class="cn">' + esc(note) + "</div>");
      h.push("<table><tr>" + kopf.map((k) => "<th>" + esc(k) + "</th>").join("") + "</tr>");
      zeilen.forEach((z) => {
        h.push('<tr class="' + (z.akt ? "akt" : "") + '"><td class="n">' + esc(z.n) + "</td>" + z.t.map((x) => "<td>" + esc(x) + "</td>").join("") + "</tr>");
      });
      h.push("</table>");
    };
    const code = this._fnum(0);
    const sz = [];
    for (let c = 0; c <= 17; c++) {
      if (STATUS_KURZ[c] == null) continue;
      const lang = STATUS_LANG[c] || "unbekannt";
      sz.push({ n: String(c), akt: code === c, t: [STATUS_KURZ[c], STATUS_DAUER[c] ? STATUS_DAUER[c][1] : "nie gesehen", lang] });
    }
    tab("0", "Kesselstatus (Feld 0)", ["Code", "Kurz", "Dauer", "Bedeutung"], sz, "Der aktuelle Code ist farbig markiert. Code 7, 8 und 14 wurden noch nie gesehen.",
      code == null ? "" : code + " = " + (STATUS_KURZ[code] || "unbekannt"));
    const wt = (f, titel) => {
      const n = this._fnum(f);
      const z = [];
      for (const k in WERTTEXT[f]) z.push({ n: k, akt: n != null && Math.round(n) === Number(k), t: [WERTTEXT[f][k]] });
      const rn = n == null ? null : Math.round(n);
      tab(String(f), titel, ["Wert", "Bedeutung"], z, "", rn == null ? "" : rn + " = " + (WERTTEXT[f][rn] || "unbekannt"));
    };
    wt(63, "Betriebszustand Heizkreis 1 (Feld 63)");
    wt(64, "Betriebszustand Heizkreis 2 (Feld 64)");
    wt(76, "Raumfühler Schalterstellung Heizkreis 1 (Feld 76)");
    wt(77, "Raumfühler Schalterstellung Heizkreis 2 (Feld 77)");
    [87, 88, 89, 90].forEach((f) => {
      const n = this._fnum(f);
      const wert = n == null ? null : Math.round(n);
      const z = [{ n: "0x00", akt: wert === 0, t: ["nichts aktiv"] }].concat(BITS[f].map((b) => ({
        n: "0x" + b[0].toString(16).toUpperCase().padStart(2, "0"),
        akt: wert != null && (wert & b[0]) !== 0,
        t: [b[1]],
      })));
      const rest = wert == null ? 0 : wert & ~BITS[f].reduce((x, b) => x | b[0], 0);
      if (rest) z.push({ n: "0x" + rest.toString(16).toUpperCase().padStart(2, "0"), akt: true, t: ["unbekannte Bits"] });
      let ro = "";
      if (wert != null) {
        const teile = z.filter((x) => x.akt && x.n !== "0x00").map((x) => x.n);
        ro = wert + " (0x" + wert.toString(16).toUpperCase() + ")" + (teile.length ? " = " + teile.join(" + ") : "");
      }
      tab(String(f), "Digitalwort " + pad(f) + " (Feld " + f + ")", ["Bit", "Funktion"], z,
        "Jedes Bit ist ein Ausgang oder Eingang. Mehrere Bits können gleichzeitig gesetzt sein." + (f === 90 ? " Nicht alle Bits sind sicher gedeutet." : ""), ro);
    });
    return h.join("");
  }

  _codesOeffnen(id) {
    const r = this._root;
    const dlg = r.querySelector(".cdlg");
    this._codesOffen = true;
    const html = this._codesHtml();
    r.querySelector(".cbody").innerHTML = html;
    r.querySelector(".cbody").dataset.sig = html;
    dlg.style.display = "flex";
    const ziel = id == null ? null : id === "0" ? "0" : id;
    if (ziel) {
      const h = r.querySelector('.cdlg [data-sec="' + ziel + '"]');
      if (h && h.scrollIntoView) h.scrollIntoView({ block: "start" });
    } else dlg.firstElementChild.scrollTop = 0;
  }

  _notizOeffnen(id) {
    const r = this._root;
    const c = this._chips[id];
    if (!c) return;
    this._notizId = id;
    r.querySelector(".dt1").textContent = "Notiz zu Feld " + c.def.idx + " (" + c.def.name + ")";
    const ta = r.querySelector(".dta");
    ta.value = this._notes[id] || "";
    ta.rows = 4;
    r.querySelector(".dok").style.display = "";
    r.querySelector(".dweg").style.display = "";
    r.querySelector(".dlg").style.display = "flex";
    ta.focus();
  }

  _notizSpeichern(loeschen) {
    const r = this._root;
    const id = this._notizId;
    if (id && this._chips[id]) {
      const t = loeschen ? "" : r.querySelector(".dta").value.trim();
      if (t) this._notes[id] = t;
      else delete this._notes[id];
      const c = this._chips[id];
      c.el.dataset.s = c.base + " " + t.toLowerCase();
      this._layoutSpeichern();
      this._aktualisiere();
    }
    this._notizId = null;
    r.querySelector(".dlg").style.display = "none";
  }

  async _kopieren(btn) {
    const z = [];
    z.push("Hargassner Momentaufnahme " + new Date().toLocaleString("de-AT"));
    const code = this._fnum(0);
    z.push("Kesselstatus: " + (code == null ? "–" : code + " (" + (STATUS_LANG[code] || "unbekannt") + ")"));
    const uhr = this._st("Hargassner Kesseluhr");
    z.push("Kesseluhr: " + (uhr ? uhr.state : "–"));
    z.push("Schaltzustände: " + this._sw.map((s) => s.name.replace("Hargassner ", "") + "=" + (s.da ? (s.an ? "ein" : "aus") : "?")).join(", "));
    z.push("");
    z.push("Nr | Name | Wert | Einheit | Notiz");
    for (let i = 0; i < ANZAHL; i++) {
      const st = this._fst(i);
      const roh = st ? st.state : "–";
      let w = roh;
      if (ANZEIGEFAKTOR[i] && st && !isNaN(Number(roh))) w = this._zahl(Number(roh) * ANZEIGEFAKTOR[i]);
      if (HEX.indexOf(i) >= 0 && st && !isNaN(Number(roh))) w = roh + " (0x" + Math.round(Number(roh)).toString(16).toUpperCase() + ")";
      z.push(pad(i) + " | " + eintrag(i)[0] + " | " + w + " | " + this._einheit(i, st) + " | " + (this._notes[String(i)] || ""));
    }
    if (this._snap) {
      z.push("");
      z.push("Geändert seit Momentaufnahme von " + new Date(this._snap.t).toLocaleTimeString("de-AT") + ":");
      for (const id in this._chips) {
        const c = this._chips[id];
        if (c.el.classList.contains("vgd")) z.push(c.def.idx + " " + c.def.name + ": " + this._snap.w[id] + " → " + this._anzeige(c));
      }
    }
    const text = z.join("\n");
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
        this._root.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch (e2) { ok = false; }
    }
    if (ok) {
      const ic = btn.querySelector("ha-icon");
      if (ic) ic.setAttribute("icon", "mdi:check");
      btn.title = "Kopiert (" + ANZAHL + " Felder)";
      setTimeout(() => { if (ic) ic.setAttribute("icon", "mdi:content-copy"); btn.title = "Werte kopieren"; }, 2500);
    } else {
      // Fallback: Text zum manuellen Kopieren anzeigen
      const r = this._root;
      this._notizId = null;
      r.querySelector(".dt1").textContent = "Zum Kopieren: Strg+A, dann Strg+C";
      const ta = r.querySelector(".dta");
      ta.value = text;
      ta.rows = 12;
      r.querySelector(".dok").style.display = "none";
      r.querySelector(".dweg").style.display = "none";
      r.querySelector(".dlg").style.display = "flex";
      ta.focus();
      ta.select();
    }
  }

  _tagStart() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  async _tagLaden() {
    if (this._tagLaeuft || !this._hass) return;
    const e = this._fe(0);
    if (!e) return;
    this._tagLaeuft = true;
    try {
      const start = this._tagStart();
      const pfad = "history/period/" + new Date(start).toISOString() + "?filter_entity_id=" + e +
        "&end_time=" + new Date().toISOString() + "&minimal_response&no_attributes";
      const res = await this._hass.callApi("GET", pfad);
      const arr = [];
      ((res && res[0]) || []).forEach((x) => {
        const n = Number(x.state);
        const t = Date.parse(x.last_changed || x.last_updated);
        if (!isNaN(n) && !isNaN(t)) arr.push([Math.max(t, start), n]);
      });
      const letzte = arr.length ? arr[arr.length - 1][0] : 0;
      const alt = this._tag || [];
      this._tag = arr.concat(alt.filter((p) => p[0] > letzte));
      this._tagTag = new Date().toDateString();
      this._tagGeladen = true;
      try {
        const ep = this._fe(83);
        if (ep) {
          const r2 = await this._hass.callApi("GET", "history/period/" + new Date(start).toISOString() +
            "?filter_entity_id=" + ep + "&end_time=" + new Date().toISOString() + "&minimal_response&no_attributes");
          const a2 = ((r2 && r2[0]) || []).map((x) => Number(x.state)).filter((n) => !isNaN(n));
          this._pelBasis = a2.length ? a2[0] : null;
        }
      } catch (e2) { this._pelBasis = null; }
    } catch (err) {
      setTimeout(() => { this._tagLaeuft = false; }, 30000);
      return;
    }
    this._tagLaeuft = false;
    this._tagBerechnen();
  }

  _tagSammeln() {
    const e = this._fe(0);
    if (!e) return;
    if (this._tagTag && this._tagTag !== new Date().toDateString()) {
      this._tag = null;
      this._tagGeladen = false;
      this._tagTag = null;
      return;
    }
    const st = this._hass.states[e];
    const n = st ? Number(st.state) : NaN;
    if (isNaN(n)) return;
    const arr = this._tag || (this._tag = []);
    const l = arr.length ? arr[arr.length - 1] : null;
    if (!l || l[1] !== n) {
      let t = Date.parse(st.last_changed);
      if (isNaN(t)) t = Date.now();
      arr.push([Math.max(t, this._tagStart()), n]);
    }
  }

  _bunkerAnzeigen() {
    const r = this._root;
    if (!r || !this._hass || !r.querySelector(".bunker-w")) return;
    const zahl = (name) => {
      const st = this._st(name);
      if (!st || st.state === "unavailable" || st.state === "unknown") return null;
      const n = Number(st.state);
      return isNaN(n) ? null : n;
    };
    const de = (n, d) => n.toLocaleString("de-AT", { maximumFractionDigits: d });
    const set = (k, v) => {
      const el = r.querySelector(k);
      if (el && el.textContent !== v) el.textContent = v;
    };
    const mit = (k, name, einheit, d) => { const n = zahl(name); set(k, n == null ? "–" : de(n, d) + (einheit ? " " + einheit : "")); };
    mit(".b-st", "Hargassner Bunker Stand", "kg", 0);
    mit(".b-fg", "Hargassner Bunker Füllgrad (Schätzung)", "%", 0);
    mit(".b-rw", "Hargassner Bunker Reichweite (Schätzung)", "Tage", 0);
    {
      // errechnetes Datum: heute + Reichweite
      const tg = zahl("Hargassner Bunker Reichweite (Schätzung)");
      let dt = "";
      if (tg != null) {
        const d = new Date(Date.now() + Math.round(tg) * 86400000);
        dt = "bis ca. " + d.toLocaleDateString("de-AT", { day: "2-digit", month: "2-digit", year: "numeric" });
      }
      set(".b-rwd", dt);
    }
    mit(".b-sb", "Hargassner Pellets seit Befüllung (Schätzung)", "kg", 0);
    mit(".e-fa", "Hargassner Bunker Fassung", "kg", 0);
    mit(".e-r9", "Hargassner Förderleistung R9", "kg/h", 1);
    mit(".e-hw", "Hargassner Heizwert Pellets", "kWh/kg", 2);
    mit(".e-wg", "Hargassner Kesselwirkungsgrad", "%", 0);
    const mo = zahl("Hargassner Heizsaison Beginn Monat");
    const MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
    set(".e-sm", mo == null ? "–" : (MON[Math.round(mo) - 1] || String(mo)));
    const tx = (k) => { const e = r.querySelector(k); return e ? e.textContent : "–"; };
    set(".bunker-w .ssum", tx(".b-st") + " · " + tx(".b-fg") + " · " + tx(".b-rw") + (tx(".b-rwd") ? " (" + tx(".b-rwd") + ")" : ""));
    set(".einst-w .ssum", "R9 " + tx(".e-r9") + " · " + tx(".e-hw") + " · " + tx(".e-wg") + " · Fassung " + tx(".e-fa"));
  }

  _zuAnwenden() {
    const r = this._root;
    if (!r) return;
    const zu = this._zu || { einst: 1, leg: 1 };
    [["heute", ".heute-w"], ["bunker", ".bunker-w"], ["einst", ".einst-w"], ["leg", ".leg-w"], ["sw", ".sw-w"]].forEach(([z, k]) => {
      const e = r.querySelector(k);
      if (e) e.classList.toggle("zu", !!zu[z]);
    });
  }

  _espAnwenden() {
    const c = this._root && this._root.querySelector("ha-card");
    if (c) c.classList.toggle("espaus", !!this._espAus);
  }

  _bunkerVoll(kachel) {
    if (!this._hass) return;
    const eid = this._eid("Hargassner Bunker voll gefüllt");
    const b = kachel.querySelector("b");
    if (!eid) { kachel.title = "Die Entität „Hargassner Bunker voll gefüllt“ wurde nicht gefunden (ESP-Konfiguration neu geflasht?)"; return; }
    if (!kachel.classList.contains("sicher")) {
      // zweimal tippen, damit der Stand nicht versehentlich überschrieben wird
      kachel.classList.add("sicher");
      b.textContent = "Sicher?";
      clearTimeout(this._bkT);
      this._bkT = setTimeout(() => { kachel.classList.remove("sicher"); b.textContent = "voll gefüllt"; }, 4000);
      return;
    }
    clearTimeout(this._bkT);
    kachel.classList.remove("sicher");
    b.textContent = "voll gefüllt";
    this._hass.callService("button", "press", { entity_id: eid });
  }

  _tagBerechnen() {
    if (!this._root || !this._hass) return;
    this._bunkerAnzeigen();
    // Werte vom ESP32 (Entitäten "... heute"), falls vorhanden
    const ent = (name) => {
      const st = this._st(name);
      const n = st ? Number(st.state) : NaN;
      return isNaN(n) ? null : n;
    };
    const eLb = ent("Hargassner Leistungsbrand heute");
    const eKs = ent("Hargassner Kesselstarts heute");
    const eZu = ent("Hargassner Zündungen mit Zündelement heute");
    const eRe = ent("Hargassner Reinigungen heute");
    const eEn = ent("Hargassner Entaschungen heute");
    const ePe = ent("Hargassner Pellets heute (Schätzung)");
    const ePl = ent("Hargassner Pellets pro Stunde Leistungsbrand");
    let lb = 0, zu = 0, re = 0, en = 0, ks = 0;
    const haben = this._tag && this._tag.length;
    if (haben) {
      const jetzt = Date.now();
      for (let i = 0; i < this._tag.length; i++) {
        const t = this._tag[i][0], c = this._tag[i][1];
        const t2 = i + 1 < this._tag.length ? this._tag[i + 1][0] : jetzt;
        if (c === 9) lb += Math.max(0, t2 - t);
        if (i > 0 && this._tag[i - 1][1] !== c) {
          if (c === 4 || c === 5) ks++;
          else if (c === 7) zu++;
          else if (c === 15) re++;
          else if (c === 11) en++;
        }
      }
    }
    if (eLb != null) lb = eLb * 60000;
    if (eKs != null) ks = eKs;
    if (eZu != null) zu = eZu;
    if (eRe != null) re = eRe;
    if (eEn != null) en = eEn;
    if (!haben && eLb == null && eKs == null && eZu == null && eRe == null && eEn == null && ePe == null) return;
    const set = (k, v) => {
      const el = this._root.querySelector(k);
      if (el && el.textContent !== v) el.textContent = v;
    };
    set(".h-lb", Math.floor(lb / 3600000) + " h " + Math.floor((lb % 3600000) / 60000) + " min");
    set(".h-ks", String(ks));
    set(".h-zu", String(zu));
    set(".h-re", String(re));
    set(".h-en", String(en));
    set(".h-pl", ePl != null ? ePl.toLocaleString("de-AT", { maximumFractionDigits: 2 }) + " kg/h" : "–");
    if (ePe != null) {
      set(".h-pe", ePe.toLocaleString("de-AT", { maximumFractionDigits: 1 }) + " kg");
    } else {
      const sp = this._fst(83);
      const np = sp ? Number(sp.state) : NaN;
      set(".h-pe", this._pelBasis != null && !isNaN(np) ? Math.max(0, np - this._pelBasis) + " kg" : "–");
    }
    set(".heute-w .ssum", "Leistungsbrand " + this._root.querySelector(".h-lb").textContent + " · Pellets " + this._root.querySelector(".h-pe").textContent);
  }

  _tick() {
    if (!this._gebaut) return;
    const now = Date.now();
    if (this._konstAus && now - (this._konstT || 0) > 60000) { this._konstT = now; this._filtern(); }
    for (const id in this._chips) {
      const r = this._chips[id];
      const a = (now - r.t) / 1000;
      const t = a < 2 ? "" : a > 120 ? ">120s" : Math.floor(a) - 1 + "s";
      if (r.ag.textContent !== t) r.ag.textContent = t;
    }
    const sr = this._chips["0"];
    if (sr) this._statusZeile(sr, this._fnum(0));
    this._sw.forEach((s) => {
      let t;
      if (!s.da) t = "nicht verfügbar";
      else {
        const sek = Math.max(0, Math.floor((now - s.t) / 1000));
        let seit;
        if (sek < 60) seit = sek + " s";
        else if (sek < 3600) seit = Math.floor(sek / 60) + " min";
        else if (sek < 86400) seit = Math.floor(sek / 3600) + " h " + Math.floor((sek % 3600) / 60) + " min";
        else seit = Math.floor(sek / 86400) === 1 ? "1 Tag" : Math.floor(sek / 86400) + " Tagen";
        t = (s.an ? "ein " : "aus ") + seit;
      }
      if (s.zz.textContent !== t) { s.zz.textContent = t; s.el.title = t.replace(/^(ein|aus) /, "$1 seit "); }
    });
    this._ticks = (this._ticks || 0) + 1;
    if (this._ticks % 5 === 0) this._tagBerechnen();
    if (this._ticks % 10 === 0 && this._histGeladen) this._zeichneAlle();
    if (this._filter === "neu" && this._ticks % 2 === 0) this._filtern();
  }
}

customElements.define("hargassner-felder-card", HargassnerFelderCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "hargassner-felder-card",
  name: "Hargassner Felder",
  description: "Alle Felder der pm-Zeile live, mit Verlauf, Filter, Anordnen und Größe ändern",
});
