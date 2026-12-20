# Hargassner Pelletkessel mit Lambda Hatronic in Home Assistant

Ein ESP32 liest die Daten der seriellen Schnittstelle eines Hargassner-Pelletkessels mit. ESPHome macht daraus Sensoren für Home Assistant (HA). Dazu gibt es eine eigene HA-Karte, die alle Felder live zeigt.

Getestet an einem **Hargassner Classic 22.3** (22 kW, Baujahr 2015) mit der Steuerung **Lambda Hatronic** (HSV 22, Softwarestand V4.3h). Bei anderen Modellen oder Softwareständen können Felder, Bits und Statuscodes abweichen. Alle Angaben hier sind aus Messungen an diesem einen Kessel abgeleitet und keine offizielle Herstellerdokumentation.

Der Kessel wird **nur gelesen**, nicht gesteuert.

![Datenweg vom Kessel bis zur Karte](docs/systemuebersicht.svg)

## Sicherheit (bitte zuerst lesen)

- Kessel vor dem Einstecken ausschalten und nur die **freie** RJ45-Buchse an der Ein-/Ausgabeplatine verwenden.
- Nichts an den Klemmen X5 und am Stecker X6 anfassen. Das beige Kabel in X6 nicht entfernen.
- Die Schnittstelle ist **RS232** (±9 bis 12 V). Direkt an einen ESP32 darf sie nicht, immer über einen MAX3232-Pegelwandler.
- Keine 5 V aus dem Kessel abgreifen (weder RJ45 noch X5 noch X6). 5 V kommen von einem eigenen USB-Netzteil.
- Nichts auf RJ45-Pin 5 senden und Pin 5 nicht anschließen. Das Befehlsformat zum Steuern ist unbekannt.
- Kesselparameter nicht verstellen. Keine Störung absichtlich auslösen.
- Arbeiten an der Kesselelektronik nur mit Elektrofachkenntnis. Du handelst auf eigene Verantwortung.

## Hardware

- ESP32 (getestet: `esp32dev`)
- MAX3232-Modul (RS232 auf 3,3 V)
- RJ45-auf-DB9-Adapter oder ein selbst gebautes Kabel zur freien RJ45-Buchse
- eigenes 5-V-USB-Netzteil

Verdrahtung (nur Empfang):

| Kessel (RJ45) | Aderfarbe | DB9-Loch | weiter |
|---|---|---|---|
| Pin 6 (TX) | gelb | 2 | MAX3232, RS232-Eingang, dann RXD an **GPIO16** des ESP32 |
| Pin 8 (GND) | weiß | 5 | GND des MAX3232 und des ESP32 |
| Pin 5 (RX) | nicht angeschlossen | - | nichts senden |

Der MAX3232 bekommt 3,3 V vom ESP32. Der ESP32 hat ein eigenes 5-V-USB-Netzteil. In der YAML stehen `rx_pin: GPIO16` und `tx_pin: GPIO17`. GPIO17 bleibt unbeschaltet, weil nur gelesen wird. UART: 19200 Baud, 8N1.

![Verdrahtung](docs/verdrahtung-rev-d.svg)

### Der Adapter

Verwendet wird ein fertiger Adapter RJ45-Buchse auf DB9 (Buchse) mit losen, bunten Adern und Crimpkontakten. Die Adern werden von Hand in die DB9-Löcher gesteckt. Gebraucht werden nur zwei: gelb (Pin 6) und weiß (Pin 8).

![Adapter RJ45 auf DB9 mit losen Adern](docs/adapter-rj45-db9.jpg)

Die Aderfarben des Adapters laut Hersteller (Pin 1 bis 8: blau, orange, schwarz, rot, grün, gelb, braun, weiß). Prüfe die Farben bei deinem Adapter mit dem Durchgangsprüfer nach, bevor du etwas einsteckst.

![Pinbelegung des Adapters](docs/adapter-pinbelegung.jpg)


Hinweis zum Modul: Die TTL-Pins eines MAX3232-Moduls sind je nach Hersteller aus Sicht des Moduls oder des Mikrocontrollers mit TXD/RXD beschriftet. Entscheidend ist der Pin, an dem die Daten aus dem Modul herauskommen (TTL-Ausgang). Er geht an GPIO16. Kommen keine Daten an, bei ausgeschaltetem Kessel die beiden TTL-Leitungen tauschen.

Der Plan enthält auch Stückliste, Legende und Schriftfeld (Zeichnung HG-V-001, Revision C).

## Was der Kessel sendet

Etwa alle 0,65 s kommen Textzeilen (Zeichensatz Latin-1):

| Zeile | Inhalt |
|---|---|
| `pm <95 Werte>` | alle Messwerte und Schaltzustände |
| `tm JJJJ-MM-TT HH:MM:SS` | Kesseluhr |
| `z HH:MM:SS <Text>` | Meldungen und Ereignisse |

## Einbau

### 1. ESPHome

1. `esphome/hargassner-wlan.yaml` in ESPHome übernehmen.
2. `secrets.yaml` nach dem Muster `secrets.yaml.example` anlegen.
3. In der YAML beim Eintrag `ap:` das Passwort `MEIN_PASSWORT_123` durch ein eigenes (mindestens 8 Zeichen) ersetzen.
4. Beim ersten Mal per USB flashen, danach drahtlos.
5. In HA wird das Gerät erkannt (ESPHome-Integration). Es entstehen etwa 110 Entitäten.

Der Code liest die `pm`-Zeile und veröffentlicht jedes Feld als Sensor. Geprüfte Felder haben sprechende Namen, alle anderen heißen `Hargassner UNBEKANNT Feld NNN`.

### 2. Karte in Home Assistant

1. `homeassistant/hargassner-felder-card.js` nach `config/www/` kopieren.
2. Unter Einstellungen → Dashboards → Ressourcen hinzufügen: `/local/hargassner-felder-card.js?v=1` (Typ: JavaScript-Modul). Nach einer neuen Version die Zahl hinter `?v=` erhöhen und den Browser mit Strg+F5 neu laden.
3. Karte im Dashboard einfügen:

```yaml
type: custom:hargassner-felder-card
title: Hargassner Felder
chip_breite: 130
beschreibung: true
grid_options:
  columns: full
```

Weitere Optionen: `verlauf_min`, `band_std`, `qualitaet_gut`, `qualitaet_mittel`, `layout_name`.

Die Karte sucht die Entitäten über den Anzeigenamen (zum Beispiel „Hargassner Kesseltemperatur“). Wer Entitäten umbenennt, muss die Namen in der Karte (`BEKANNT`) anpassen.

Funktionen: Filter (Alle, Geändert, seit 24 h unverändert), Ausblenden nach Typ und Bekanntheit über die Legende, Sortieren, Suche, Verlaufslinien, Anordnen und Größe ändern per Ziehen, Ist/Soll-Felder, Statuseffekte, Verbrennungsbewertung, Tagesübersicht, Notizen, Vergleich mit Momentaufnahme.

## So sieht die Karte aus und so bedienst du sie

Die Bilder zeigen die Karte mit Beispielwerten (Leistungsbrand), nicht mit echten Messdaten.

![Karte, ganze Ansicht](docs/karte-gesamt.png)

**Oberer Bereich**
- **Zustand, Störlampe, Kesseluhr:** Kesselzustand im Klartext, die Störlampe wird rot und blinkt bei einer Störung.
- **Legende:** Jedes Feld hat unten rechts ein Symbol. Häkchen = sicher zugeordnet, Fragezeichen = unbekannt, aber ändert sich, `#` = Digitalwort, Zähler, Heizkurve (Vermutung), Minus = konstant. Ein Klick auf einen Legendeneintrag blendet diese Art ein oder aus.
- **Schaltzustände:** Kacheln für Pumpen, Netzrelais, Zündgebläse, Einschubschnecke und andere Ausgänge. Grün und pulsierend = an, grau = aus, dazu die Zeit seit dem letzten Wechsel.
- **Heute:** Leistungsbrand-Dauer, Kesselstarts, Zündungen mit Zündelement, Reinigungen, Entaschungen und eine Schätzung der verbrauchten Pellets seit 00:00 Uhr.

![Oberer Bereich](docs/karte-oben.png)

**Die Felder**
- Jede Kachel zeigt Nummer in der `pm`-Zeile, Name, aktuellen Wert, eine kurze Beschreibung und rechts neben dem Wert eine Verlaufslinie der letzten 60 Minuten.
- Ein oranger Punkt blinkt kurz, wenn sich der Wert geändert hat. Daneben steht, wie viele Sekunden das her ist.
- **Kesselstatus** (Feld 0) hat ein Band mit den letzten 6 Stunden (grün = Leistungsbrand, orange = Gluterhaltung oder Start, blau = Entaschung und Reinigung) und passende Hintergrundeffekte, zum Beispiel Flammen im Leistungsbrand.
- **Symbole und Hinweise:** Die Raumfühler-Schalterstellung (Feld 76 und 77) zeigt Symbole statt Text: Uhr, Mond (Absenken) und Sonne (Heizen), alle gleich groß und mit gleicher Linienstärke gezeichnet. Der Text steht in der Beschreibung und beim Darüberfahren. Felder mit veränderlichem Wert, aber unbekannter Einheit (22, 23, 24, 51, 62), tragen in ganz kleiner Schrift „Einheit unbekannt“ unter der Zahl.
- **Countdown im Kesselstatus:** Bei Schritten mit fester Dauer (Nachfüllen, Saugen, Zündüberwachung, Entaschung Ausbrand, Rostbewegung, Reinigung) steht vor dem Code „noch ca. 40 s“. Läuft der Schritt länger, steht „gleich fertig“ und später „länger als üblich“. Die Dauern sind aus 36 Stunden Verlauf gemessen. Leistungsbrand und Gluterhaltung haben keinen Countdown, ihre Dauer hängt vom Wärmebedarf ab.
- **Codetabellen:** Kacheln mit Codes (Kesselstatus, Betriebszustand, Raumfühler-Schalterstellung, Digitalwörter) haben unten ein Tabellensymbol. Ein Klick darauf oder auf „Codetabellen“ in der Werkzeugleiste öffnet eine Tabelle mit allen Codes und ihrer Übersetzung. Der aktuelle Wert ist markiert und aktualisiert sich live.

![Codetabelle](docs/karte-codetabelle.png)

Ganz unten in den Codetabellen steht eine Umrechnung zwischen Hex und Dezimal (Tabelle der Hex-Ziffern, Wertigkeit der Bits eines Bytes und ein kleiner Rechner). Bei den Digitalwörtern steht außerdem, aus welchen Bits sich der aktuelle Wert zusammensetzt, zum Beispiel 0xD9 = 0x01 + 0x08 + 0x10 + 0x40 + 0x80.

- **Verbrennung:** Bewertet, ob die Luftmenge zum Restsauerstoff passt (zu wenig, passt, zu viel).
- **Ist/Soll-Kacheln** (Kessel, Abgas-O2, Vorlauf Heizkreis 1 und 2): Der Strich in der Mitte ist der Sollwert, der Balken zeigt, wie weit der Istwert darunter oder darüber liegt.
- **Klick auf eine Kachel** öffnet die Detailansicht der Entität in Home Assistant mit dem langen Verlauf.

![Felder](docs/karte-felder.png)

**Die Statuskachel in verschiedenen Zuständen** (Hintergrund und Effekt ändern sich mit dem Kesselstatus):

![Statuskachel](docs/kesselstatus-kacheln.png)

**Beispiel: Reinigung läuft** (Putzmotor 1,8 A, blaue Statuskachel):

![Reinigung](docs/karte-reinigung.png)

**Beispiel: Störung** (die Störlampe wird rot und blinkt, auch die Kachel in den Schaltzuständen):

![Störung](docs/karte-stoerung.png)

**Werkzeuge und Filter**
- **Kopfzeile:** Die Werkzeuge sind kleine Symbole rechts in der Titelzeile (Tagesübersicht, Vergleich, Notizen, Codetabellen, Werte kopieren, Anordnen). Der Name steht beim Darüberfahren. Der Knopf „Filter“ klappt eine Zeile mit Alle, Geändert, 24 h, Suche und Sortieren auf und zu. Ein oranger Punkt am Knopf zeigt, dass ein Filter aktiv ist.
- **Alle, Geändert:** „Alle“ zeigt alle Felder und setzt Suche, 24-Stunden-Filter und die Schalter der Legende zurück. „Geändert“ zeigt Felder, die sich in den letzten 60 Sekunden verändert haben.
- **Legende TYP und BEKANNTHEIT:** TYP zeigt die Art des Feldes (Messwert, Digitalwort, Zähler, Heizkurve, unbekannt, konstant) am Etikett jeder Kachel. BEKANNTHEIT zeigt als kleinen Punkt unten rechts am Etikett, wie sicher das Feld geklärt ist: grünes Häkchen geklärt, oranges Fragezeichen vermutet oder teilweise geklärt, rotes Kreuz nicht geklärt. Jeder Eintrag der Legende lässt sich anklicken, um die Felder auszublenden.
- **Sortieren:** Standard (eigene Reihenfolge), nach Art, nach Bekanntheit oder nach Art und dann Bekanntheit. Beim Anordnen wird auf Standard zurückgeschaltet.
- **Suchen:** Findet nach Nummer, Name oder Beschreibung. Im Bild die Suche nach „saug“:

![Suche](docs/karte-suche.png)

- **Unbekannte Felder:** In der Legende BEKANNTHEIT „geklärt“ ausblenden, dann bleiben nur die offenen Felder übrig. Das ist die Arbeitsansicht zum Entschlüsseln.

![Unbekannte Felder](docs/karte-unbekannte.png)
- **Seit 24 h unverändert ausblenden:** Blendet alle Felder aus, die sich einen Tag lang nicht bewegt haben (konstante Platzhalter).
- **Momentaufnahme speichern:** Merkt den Zustand aller Felder. Danach etwas am Kessel ändern (zum Beispiel Handbetrieb) und mit „nur Geänderte zeigen“ sehen, welche Felder reagiert haben. „Löschen“ verwirft die Momentaufnahme.
- **Tagesübersicht, Vergleich, Notizen:** Schalten die Bereiche „Heute“, die Momentaufnahme-Leiste und die Notizfunktion ein oder aus.
- **Notizen:** Bei eingeschalteten Notizen erscheint an jeder Kachel ein Stiftsymbol, damit lässt sich zu einem Feld ein eigener Text speichern (zum Beispiel „Display zeigt 7,2“).
- **Werte kopieren:** Kopiert alle aktuellen Werte mit Namen als Text, praktisch zum Weitergeben oder für Auswertungen.
- **Anordnen:** Die Kacheln bekommen einen gestrichelten Rand. Oben an der Kachel ziehst du am Griff, um sie zu verschieben, unten rechts am Eck, um sie größer oder kleiner zu machen. Im Bild der Anordnen-Modus:

![Anordnen](docs/karte-anordnen.png)

Ein zweites Mal auf den Knopf („Fertig“) beendet das Anordnen, „Zurücksetzen“ stellt die Standardanordnung her. Reihenfolge, Größen, Notizen und Einstellungen werden im Browser und im HA-Benutzerprofil gespeichert, in dem Layout mit dem Namen aus `layout_name`.

## Felder der `pm`-Zeile (Nummer = Position ab 0)

![Aufbau der pm-Zeile](docs/pm-zeile.svg)

Sicher (bestätigt):

| Nr. | Bedeutung |
|---|---|
| 0 | Kesselstatus (siehe unten) |
| 1 | Abgas-Sauerstoff (O2) ist |
| 2 | Kesseltemperatur |
| 3 | Rauchgastemperatur |
| 4 / 5 | Außentemperatur / gemittelt |
| 6 / 7 | Vorlauf Heizkreis 1 / 2 |
| 8 / 9 | Vorlauf-Sollwert Heizkreis 1 / 2 |
| 10 | Boilertemperatur (140 = kein Fühler) |
| 11 | Fremdwärmetemperatur |
| 12 | Förderung in %: die Einschubschnecke läuft pro etwa 10-s-Zyklus so viele Zehntelsekunden wie der Wert |
| 13 | Kessel-Sollwert (72 °C) |
| 14 / 15 | Raumtemperatur Heizkreis 1 / 2, gemessen am Raumfühler einschließlich Drehknopf (nicht der Sollwert, etwa 85 % sicher) |
| 16 | Strom Einschubschnecke (mA) |
| 17 | Strom Raumaustragung (immer 0, wenn nicht vorhanden) |
| 18 | Strom Rostmotor (A) |
| 19 | Strom Putzmotor (A), 1,5 bis 1,9 A etwa 19 s in der Reinigung |
| 20 | Saugzug in % |
| 21 | O2-Sollwert |
| 50 | Luft in % |
| 60 | Saugsonde: Position der automatischen Umschalteinheit (AUE), 1 bis 3 |
| 61 | Positionswert der AUE (etwa 6 bis 7 bei Sonde 1, 71 bei Sonde 2, 130 bei Sonde 3) |
| 63 / 64 | Betriebszustand Heizkreis 1 / 2: 0 aus, 1 Heizen, 2 Absenken Rampe (Übergang), 3 Absenken |
| 76 / 77 | Schalterstellung am Raumfühler Heizkreis 1 / 2: 0 Uhr, 1 Mond, 2 Sonne |
| 82 | Laufzeit der Einschubschnecke in Minuten (+1 je 60 s) |
| 85 | Saugzug-Sollwert der Regelung |

Vermutet: Feld 83 ist der Pelletverbrauch gesamt in kg (etwa 80 % sicher, +1 je etwa 6,5 min Laufzeit der Einschubschnecke, nicht geeicht). Felder 22 bis 24, 51, 62 und 52 bis 59 sind offen oder nur geraten. Die übrigen Felder sind konstant oder immer 0.

### Digitalwörter (hexadezimal, Felder 86 bis 94)

![Digitalwörter und ihre Bits](docs/digitalwoerter.svg)

| Wort | Bit | Bedeutung |
|---|---|---|
| 087 | 0x01 / 0x02 | Mischer Heizkreis 1 zu / auf |
| 087 | 0x04 / 0x08 | Mischer Heizkreis 2 zu / auf |
| 087 | 0x10 / 0x20 | Pumpe Heizkreis 1 / 2 |
| 087 | 0x40 / 0x80 | Boilerpumpe 1 / Störlampe |
| 088 | 0x02 | Boilerpumpe 2 / Fernleitungspumpe |
| 088 | 0x04 | Raumaustragung (5 s nach Saugerstart) |
| 088 | 0x08 | rückwärts |
| 088 | 0x10 | Netzrelais |
| 088 | 0x20 | Heizelement der Zündung (noch nicht gesehen) |
| 088 | 0x40 / 0x80 | Pellets-Sauger / Lambdasonden-Heizung |
| 089 | 0x01 / 0x02 | Putzen Freigabe / Putzmotor ein |
| 089 | 0x04 / 0x08 | Rostmotor ein / rückwärts (Rost zu) |
| 089 | 0x10 | Zündgebläse |
| 089 | 0x20 / 0x40 | Einschubschnecke rückwärts / ein |
| 090 | 0x02 | Füllstandsmelder (gesetzt = leer) |
| 090 | 0x10 | Saugzuggebläse-Ausgang |
| 090 | 0x01 / 0x04 | Sicherheitstemperaturbegrenzer (immer gesetzt, vermutlich Kette in Ordnung) / externe Anforderung (unverifiziert) |
| 090 | 0x40 | normal gesetzt, fällt in der Reinigung viermal kurz weg (vermutlich Stellungsschalter der Putzeinrichtung) |
| 090 | 0x08 / 0x80 | unbekannt, im Betrieb gesetzt, aus bei Kessel aus (Status 0 im Handbetrieb) |

Die übrigen Digitalwörter (086, 091 bis 094) sind konstant.

## Kesselstatus (Feld 0)

![Ablauf der Kesselzustände](docs/kesselstatus-ablauf.svg)

| Code | Bedeutung |
|---|---|
| 0 | Heizung aus / Frostschutz (auch im Handbetrieb) |
| 1 | Nachfüllen in Kürze (Ausbrand, etwa 7 min) |
| 2 | Pellets nachfüllen (Saugen) |
| 3 | Rost-Check (etwa 4 s auf, 6 s zu) |
| 4 / 5 | Kessel Start (5 ist eine Variante und wird von 6 gefolgt) |
| 6 | Einschubschnecke fördert / Zündüberwachung (nach Stillstand von mehr als etwa 15 min, Parameter P1, oder nach Entaschung) |
| 7 | Zündung (nie gesehen) |
| 9 | Leistungsbrand |
| 10 | Gluterhaltung (ab Kessel 76 °C, Neustart bei 70 °C) |
| 11 | Entaschung einleiten |
| 12 | Entaschung / Ausbrand (10:00 min, Parameter Q3) |
| 13 | Entaschung / Rostbewegung (28 bis 36 s) |
| 15 | Reinigung Start (Rost auf, etwa 9 s) |
| 16 | Reinigung (Putzmotor, etwa 19 s) |
| 17 | Reinigung Ende (Rost zu, etwa 3 s) |

Ablauf einer Entaschung (rund 11 Minuten 41 Sekunden): 12 (10 min) → 13 (Rost auf/zu, zweimal) → 15 → 16 → 17 → 13 → Rost-Check 3 → 4 → 9.

![Ablauf der Entaschung](docs/entaschung.svg)

Die Entaschung wird nur am Ende eines Leistungsbrands geprüft (wenn der Kessel sonst in die Gluterhaltung ginge). Sie startet, wenn die Leistungsbrand-Zeit seit der letzten Entaschung mindestens 300 min beträgt (Parameter Q1). Dieser Wert ist an der Anlage gemessen (fünf Entaschungen in 36 Stunden, jeweils 300 bis 308 min Leistungsbrand dazwischen); laut Anleitung wäre der Standardwert 180 min, Q1 ist einstellbar. Auf jede dritte Entaschung folgt die Reinigung (Status 15 bis 17), bisher aus zwei Zyklen abgeleitet.

Der Pelletsauger läuft zu festen Zeiten (laut Anlagenbetreiber etwa 7, 14 und 22 Uhr) und zusätzlich nur, wenn der Füllstand des Zwischenbehälters es verlangt. Beobachtet: am 17.12. um 7:11 und 22:00, um 14:00 nicht.

Übertemperatur: Bei zu heißem Kessel (79 °C nach der Reinigung) meldet der Kessel „Übertemp/RF EIN“ und setzt die Vorlauf-Sollwerte der Heizkreise auf 70 °C, damit Wärme abgeführt wird. In dieser Zeit stehen die sonst konstanten Felder 29, 30, 37 und 38 auf 70 und die Digitalwörter 092 und 093 ändern sich. Nach etwa 3 Minuten folgt „Übertemp/RF AUS“.

## Display-Startseite und Felder 20 bis 22, 50, 51 (Stand Karte v21)

Zeile „CO2 x,x / y %F40 K79“: „CO2“ ist der Sauerstoff (Feld 1, falsch beschriftet), nach dem Schrägstrich steht der Sauerstoff-Sollwert (Feld 21), „F“ ist Feld 23, „K“ = Feld 24 ÷ Feld 20 × 100 (Förderung = Luft × F × K). „Luft“ ist Feld 20 (Sollwert Saugzug in %), „Förder“ ist Feld 12. Feld 22 = Feld 20 − 15 (Parameter T4), 1 Einheit = 30 U/min. Feld 51 ist die Ist-Drehzahl in U/min. Die gelesenen Parameter stehen in `docs/Parameterliste.md`, alle Erkenntnisse mit Beleg und Sicherheitsstufe in `docs/Erkenntnisse.md`.

## Meldungen (`z`-Zeilen)

Der Kessel sendet Kürzel wie „ES Aus“ oder „Entasch Gebl“, die im Code in lesbaren Text übersetzt werden (Einschubschnecke aus, Entaschungsgebläse). Meldungen zu nicht eingebauten Modulen („Mischer 5 aus“, „HK6 Aus“, „Boiler 1 Aus“) sind harmlos. Parameteränderungen erscheinen als `Pa A: <Name> = <alt>` und `Pa N: <Name> = <neu>`.

## Handbetrieb (zum Zuordnen von Ausgängen)

Im Handbetrieb läuft jede Funktion nur, solange „+“ oder „−“ gehalten wird. Nur kurz, immer nur ein Ausgang, Zeit sekundengenau notieren. Beim Einschubschnecke-Test nie vorwärts fahren, rückwärts höchstens 1 bis 2 s. Im Handbetrieb gehen alle Pumpen und der Saugzug aus. Die Putzeinrichtung bewegt dort nur den Rost, der echte Putzmotor läuft nur in der automatischen Reinigung.

## Offen

- Heizelement der Zündung (Digitalwort 088, 0x20)
- Felder 23 (Display „F“, Faktor vermutet), 50, 62, Heizkurvenpunkte 52 bis 59, Inhalt von „K“
- Lambda-Spannung und Korrektur im Handmenü (nur bei kaltem Kessel lesen)
- Eichung von Feld 83
- Steuern des Kessels (Befehlsformat unbekannt)

## Hinweis

Lizenz: MIT (siehe `LICENSE`). Inoffizielles Privatprojekt, nicht mit Hargassner verbunden. Keine Gewähr. Hargassner ist eine Marke der Hargassner GesmbH.

## Tageswerte und Pelletsmenge (ESPHome)

Der ESP32 berechnet die Tageswerte selbst (Neubeginn um Mitternacht, bleiben über Neustarts erhalten): Leistungsbrand heute, Kesselstarts, Zündungen mit Zündelement, Reinigungen, Entaschungen, Pellets heute, Pellets pro Stunde Leistungsbrand und Pellets pro Tagesstunde.

Die Pelletsmenge wird **nicht gewogen**: Schneckenlaufzeit heute (Feld 82, 1 Zählschritt = 1 Minute) mal Förderleistung R9 (kg/h) durch 60. **Wer einen anderen Kessel oder einen anderen Wert bei Parameter R9 hat, trägt ihn in Home Assistant bei der Zahl „Hargassner Förderleistung R9“ ein** (Standard 9,2 kg/h; Werkseinstellung 8,7). Die tatsächliche Menge hängt zusätzlich von der Pelletsqualität ab und kann um etwa 10 bis 20 % abweichen; zum Abgleich einmal über eine Woche den Sackverbrauch nachwiegen.

### Heizenergie, Kesselleistung und Heizsaison (Schätzung)

Aus der Pelletsmenge rechnet der ESP32 Wärme: Pellets (kg) mal **Heizwert** mal **Kesselwirkungsgrad**. Beides sind einstellbare Zahlen in Home Assistant („Hargassner Heizwert Pellets“, Standard 4,8 kWh/kg; „Hargassner Kesselwirkungsgrad“, Standard 90 %). Entitäten: Heizenergie heute, Kesselleistung im Leistungsbrand (Mittelwert heute), Pellets und Heizenergie der Heizsaison. Die Heizsaison beginnt am 1. des Monats „Hargassner Heizsaison Beginn Monat“ (Standard 8 = August, also 1.8. bis 31.7., damit keine Heizperiode zerschnitten wird; im Sommer steht der Kessel auf AUS). Die Saison zählt ab dem Flashen; früher verbrauchte Pellets werden nicht erfasst.

Das ist **keine Messung**: Fehler der Pelletsmenge (R9, Pelletsqualität) und des Wirkungsgrades addieren sich, rechne mit etwa ±20 %. Genau wird es nur mit einem Wärmemengenzähler (Vorlauf, Rücklauf, Durchfluss).

### Pelletbunker (Schätzung)

Wer einen Bunker statt Sackware hat, bekommt den Füllstand aus dem Verbrauch: Der ESP32 zieht die Pellets von heute (siehe oben) laufend vom eingegebenen Bunkerstand ab. Entitäten: „Hargassner Bunker Stand“ (kg, in Home Assistant überschreibbar), „Bunker Füllgrad“, „Bunker Reichweite“ (Tage bei dem in den letzten Tagen geglätteten Tagesverbrauch, nur bei laufender Heizung), „Pellets seit Befüllung“, dazu die Zahl „Bunker Fassung“ (Standard 6500 kg) und der Knopf „Bunker voll gefüllt“. Nach einer Lieferung bis zur Decke den Knopf drücken, sonst den Stand von Hand eintragen. Beim ersten Start wird der Stand auf 4000 kg gesetzt: einmal korrigieren.

Der Stand ist nur so genau wie die Pelletsmenge (R9, ±20 % und mehr). **Abgleich:** Wurde bis zur Decke gefüllt, entspricht die Liefermenge dem Verbrauch seit der letzten Füllung bis zur Decke. R9 neu = R9 alt mal Liefermenge durch „Pellets seit Befüllung“ des ESP.
