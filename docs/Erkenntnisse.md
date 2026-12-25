# Erkenntnisse zum Hargassner Classic 22.3 (Lambda Hatronic)

Dieses Dokument sammelt alles, was bisher über die serielle Ausgabe des Kessels herausgefunden wurde, mit Beleg und Sicherheitsstufe. Wer mitentwickeln will, findet hier den Stand und die offenen Fragen. Stand: 18.12.2026, Karte v21.

Testanlage: Hargassner Classic 22.3 (22 kW, Baujahr 2015, Anlagennummer 1504068), Steuerung Lambda Hatronic (HSV 22, Softwarestand V4.3h). Bei anderen Modellen oder Softwareständen können Felder, Bits und Parameternummern abweichen.

## Sicherheitsstufen

| Stufe | Bedeutung |
|---|---|
| **geklärt** | mit Messung, Log und Foto oder Handversuch belegt |
| **vermutet** | passt zu den Daten, aber nicht bewiesen |
| **widerlegt** | getestet und passt nicht |
| **offen** | keine belastbare Erklärung |

## Wie die Daten ankommen

- Der Kessel sendet etwa alle 0,65 s Textzeilen mit 19200 Baud, 8N1, Latin-1: `pm <95 Werte>`, `tm …` und `z HH:MM:SS <Meldung>`.
- Die Schnittstelle ist RS232. Ein ESP32 liest sie über einen MAX3232 (RX = GPIO16). Gesendet wird nichts. Verdrahtung und Sicherheit stehen im README.
- Die Felder der `pm`-Zeile werden ab 0 gezählt (0 bis 94). Bekannte Felder haben eigene Namen in der ESPHome-YAML, alle anderen heißen `Hargassner UNBEKANNT Feld 0NN`.

## Felder der pm-Zeile

| Feld | Bedeutung | Stufe | Beleg |
|---|---|---|---|
| 0 | Kesselstatus (Codes siehe unten) | geklärt | Status wechselt passend zu Fotos und Geräuschen |
| 1 | Restsauerstoff in % | geklärt | entspricht auf dem Display der Zahl bei „CO2“ (Fotovergleich 18.12.) |
| 2, 3 | Kesseltemperatur, Rauchgastemperatur | geklärt | Display |
| 4, 5 | Außentemperatur, gemittelt | geklärt | |
| 6, 7 | Vorlauf Heizkreis 1 und 2 | geklärt | |
| 8, 9 | Vorlauf-Sollwert Heizkreis 1 und 2 | geklärt | |
| 10 | Boilertemperatur, 140 = kein Fühler | geklärt | |
| 11 | Fremdwärme | geklärt | |
| 12 | Förderung in %: die Einschubschnecke läuft in jedem Zyklus von etwa 10 s so viele Zehntelsekunden wie der Wert | geklärt | Display „Förder“, Stromverlauf Einschubschnecke. Im Leistungsbrand ≈ Feld 24 × Feld 23 / 100 |
| 13 | Kessel-Sollwert (72 °C) | geklärt | Display „Soll“ |
| 14, 15 | Raumtemperatur Heizkreis 1 und 2 (Raumfühler inklusive Drehknopf) | geklärt | |
| 16 | Strom Einschubschnecke (mA) | geklärt | |
| 17 | Strom Raumaustragung | geklärt: immer 0, nicht eingebaut | |
| 18, 19 | Strom Rostmotor, Putzmotor | geklärt | Putzmotor 1,5 bis 1,9 A für etwa 19 s |
| 20 | Sollwert Saugzuggebläse in % | geklärt | entspricht der Zeile „Luft“ auf dem Display (Foto 18:16 bis 18:33, Display 2 bis 3 Zähler früher als HA) |
| 21 | Sauerstoff-Sollwert | geklärt | Display: Zahl hinter dem Schrägstrich, gerundet. Ohne Lambda-Regelung zeigt das Display 0, das Feld liefert dann etwa 8,5 |
| 22 | Soll-Drehzahl des Saugzuggebläses, 1 Einheit = 30 U/min | geklärt | Feld 22 = Feld 20 − 15 (Parameter T4 = −15 %). Kleine Abweichung bei niedriger Drehzahl (20 = 25 ergab 22 = 12 statt 10) |
| 23 | auf dem Display der Wert „F“ (z. B. F40), vermutlich ein Faktor in % | Zuordnung geklärt, Faktor vermutet | 38 bis 43, im Stillstand 40. Förderung ≈ Feld 24 × Feld 23 / 100 (18:33: 46 × 0,41 = 18,9, Display 18). Keine Platinentemperatur (Wärmebildkamera) |
| 24 | Luft × K: Feld 24 = Feld 20 × K / 100 | geklärt (nur Leistungsbrand) | Vergleich Display-K mit Feld 24 ÷ Feld 20 × 100 an 19 Fotos von 18:16 bis 18:33: ab 18:17:44 Abweichung höchstens etwa 2, 18:33:12 exakt (46 ÷ 50 = 92). In der Zündung gilt es nicht |
| 25 bis 49 | konstant (140 = kein Fühler, 100 oder 0 = ungenutzt), in Gruppen 25–32, 33–40, 41–48 | vermutet | Bei Übertemperatur-Meldung stehen 29, 30, 37, 38 kurz auf 70 |
| 50 | Gebläse-Istwert in % | vermutet | folgt Feld 51 (etwa Feld 51 ÷ 27,6 + 15). **Nicht** die Zeile „Luft“ auf dem Display |
| 51 | Ist-Drehzahl des Saugzuggebläses in U/min | geklärt | Feld 51 ≈ Feld 22 × 30. Nach Ausschalten bleibt das Gebläse 7 min 10 s auf 415 U/min (= Parameter K9, 7 min) |
| 52 bis 59 | zwei feste Vierergruppen: 83/100/116/132 und 81/98/114/130 | offen | Heizkurve ist **widerlegt** (Vorlauf-Soll der Heizkreise passt nicht dazu) |
| 60 | Saugsonde 1 bis 3 | geklärt | Umschalteinheit wechselt etwa alle 10 Tage |
| 61 | Positionswert der Umschalteinheit | geklärt | 6 bis 7, 71, 130 passen zu den Parametern R28a bis R28d (6,0 / 71,0 / 130,0 / 198,0) |
| 62 | wechselt zwischen 6, 7 und 8 | offen | keine Verbindung zum Sauerstoff (Korrelation 0,06). Kein Lambdasignal-Ersatz |
| 63, 64 | Betriebszustand Heizkreis 1 und 2: 0 aus, 1 Heizen, 2 Absenken Rampe, 3 Absenken | geklärt | 4 und 7 früher gesehen, offen |
| 76, 77 | Schalterstellung Raumfühler: 0 Uhr, 1 Mond, 2 Sonne | geklärt | Anzeige 18 bis 23 s nach dem Umschalten |
| 82 | Laufzeit Einschubschnecke in min | geklärt | +1 je 60 s |
| 83 | Pelletverbrauch gesamt in kg, **rechnerisch** (Laufzeit der Einschubschnecke × R9), nicht gewogen | geklärt | über 149 min Schneckenlaufzeit (Feld 82) und 23 kg (Feld 83): 6,5 min je kg, erwartet 60 ÷ 9,2 = 6,52 min. Genau so genau wie R9 eingestellt ist |
| 85 | Saugzug-Sollwert der Regelung | geklärt | |
| 86 bis 94 | Digitalwörter | teils geklärt | Bits siehe `homeassistant/hargassner-felder-card.js` (Tabelle `BITS`) und Codetabellen in der Karte |

## Kesselstatus (Feld 0)

0 aus/Frostschutz, 1 Nachfüllen in Kürze (Ausbrand), 2 Saugen, 3 Rost-Check, 4 und 5 Kessel Start, 6 Zündüberwachung, 7 Zündung, 9 Leistungsbrand, 10 Gluterhaltung, 11 und 12 Entaschung, 13 Rostbewegung, 15 bis 17 Reinigung. 8 und 14 sind unbekannt.

Beobachtete Abläufe:
- Entaschung wird am Ende eines Leistungsbrands gestartet, wenn dessen Laufzeit seit der letzten Entaschung mindestens 300 min beträgt. Das passt zu den Parametern Q1 (180 min) plus Q2 (120 min).
- Reinigung (Putzmotor): folgt dem Parameter Q12 = 4, **bestätigt über eine Woche (19. bis 25.12.2026, sechs Reinigungen)**. Der Kessel zählt mit und meldet es als Textmeldung „Entasch Rost 1“, „2“, „3“, „4“ und danach „0“. Jede Entaschung zählt eins. **Das Nachfüllen („RS Fuellen“) zählt nur dann eins, wenn seit der letzten Entaschung mindestens etwa 180 min Leistungsbrand gelaufen sind (passt zu Q1 = 180 min):** gezählt bei 227 und 299 min (20.12. 14:07, 19.12. 22:07), nicht gezählt bei höchstens 132 min (acht Nachfüllungen). Das Nachfüllen ersetzt dann die Entaschung (Rostbewegung ohne Status 11 oder 12) und startet den 300-min-Zeitgeber neu. Deshalb sieht es teils wie „jede dritte Entaschung“ aus. Die Reinigung (Status 15, 16, 17) läuft erst bei einer Entaschung am Tag: Zählerstand 4 oder höher um 03:18, 03:52, 05:25, 05:27 und 05:48 führte nicht zur Reinigung, sie kam erst bei der nächsten Entaschung (Zählerstand 5, um 10:19 bis 11:51). Zählerstand 4 um 06:32, 08:28, 10:11 und 10:43 führte sofort zur Reinigung. Das Tagfenster beginnt also zwischen 05:48 und 06:32 (vermutlich 06:00), das Ende wurde nicht beobachtet. Eine Reinigung pro Tag, zwischen 06:30 und 11:50.
- Zündüberwachung (6) nach Entaschung oder nach Stillstand von mehr als etwa 15 min (Parameter P1).
- Ausschalten im Leistungsbrand ist möglich: Status 9 → 3 → 0, das Gebläse läuft 7 min 10 s nach (K9).
- Wiedereinschalten auf Auto: Rost-Check (3), Gluterhaltung (10), dann Zündüberwachung (6) und Leistungsbrand (9). Am 18.12. dauerte das von 18:06:56 bis 18:16:40.

## Display-Startseite

Zeile 1: „Kessel xx° Soll xx°“. Zeile 2: „Förder xx% Luft xx%“. Zeile 3: „CO2 x.x / y%F40 K79“.
- „Förder“ ist Feld 12, „Luft“ ist Feld 20.
- „CO2 x.x“ ist **der Sauerstoff** (Feld 1), nur falsch beschriftet. Ein echter CO₂-Wert läge im Betrieb bei etwa 12 % (Parameter S1). 18,3 ist der größte jemals geloggte Sauerstoffwert, vermutlich eine Obergrenze.
- „y%“ ist der Sauerstoff-Sollwert (Feld 21, gerundet).
- „F“ ist Feld 23.
- „K“ ist **kein eigenes Feld**: K = Feld 24 ÷ Feld 20 × 100 (geklärt, siehe Feld 24). In der ESPHome-Konfiguration gibt es dafür die Entität „Hargassner Korrekturfaktor K“ (berechnet auf dem ESP32, nur im Leistungsbrand, sonst ohne Wert). Die Display-Zeile folgt der Formel Förderung = Luft × F × K (alle in %): z. B. 18:33:12 Luft 50 × F 0,41 × K 0,92 = 18,9, Display 18. Was K inhaltlich ist, bleibt offen. Vermutung: Ausgang eines Korrekturreglers, dessen Stellbereich zu den Parametern T7 (qc_ko_ymax 100) und T8 (qc_ko_ymin 10) passt (K lag zwischen 57 und 92).
- Vor dem Fördern steht „Förder L0%“. Das „L“ bedeutet vermutlich Lambda-Betrieb.

## Parameter

Die gelesenen Parameter (Werte dieser Anlage und Werkswerte) stehen in `Parameterliste.md`. Wichtige Verknüpfungen:
- T4 (−15 %) erklärt den Offset in Feld 22.
- K9 (7 min) erklärt den Gebläse-Nachlauf.
- Q1 plus Q2 erklären den Entaschungsabstand.
- R28a bis R28d erklären Feld 61.
- Die Hand-Menü-Nummern der Anlage weichen vom Servicehandbuch ab (Zündung ist dort Nr. 9, an dieser Anlage Nr. 8). Das Lambda-Menü nach dem Namen suchen, nicht nach der Nummer.

## Widerlegt oder korrigiert

- Feld 23 als Platinen- oder Gerätetemperatur: widerlegt (Wärmebildkamera, 18.12.).
- Feld 23 konstant 45 im Stillstand: war ein Fehler aus einem zu kurzen Fenster, im Stillstand ist es 40.
- „K“ im Display gleich Feld 24: widerlegt (K ist Feld 24 ÷ Feld 20).
- Display-Zeile „Luft“ gleich Feld 50: widerlegt, es ist Feld 20.
- Felder 52 bis 59 als Heizkurve: widerlegt.
- Feld 62 als Lambda-Spannung: nicht bestätigt. Die Quelle, die das nahelegte, nutzt ein anderes Protokoll mit 155 Werten.
- Feld 23 als Integrator der Sauerstoffregelung: nicht bestätigt.
- Vorschlag, den Parameter T75 um 1 % zu ändern: nicht gemacht, Parameter werden nicht verstellt.

## Textmeldungen (z-Zeilen)

Die z-Zeilen enthalten Klartext-Meldungen mit Uhrzeit. Zwei Beobachtungen aus 16. bis 20.12.2026 (geklärt, Deutung teils offen):

- **„GSM Reset“ jede Nacht um 00:00:00.** Die Steuerung meldet täglich einen Reset eines GSM-Teils. Beim Anlagenbesitzer ist kein GSM-Modul bekannt, ein Zusammenhang mit einem tatsächlich verbauten Modul ist nicht belegt. Die Meldung stört den Betrieb nicht (Kesselstatus unverändert).
- **Parameteränderungen werden protokolliert.** Wird ein Parameter am Kessel geändert, erscheinen zwei Meldungen: „Pa A: <Parameter> = <Wert>“ und „Pa N: <Parameter> = <Wert>“ (Beispiel 17.12. um 12:16 bis 12:18: A5 und A15, jeweils auf einen anderen Wert und zurück). Damit lässt sich in den Daten nachvollziehen, ob und wann etwas verstellt wurde. Das ist nützlich, um Messreihen (zum Beispiel zur Reinigung nach Q12) von Eingriffen zu trennen.

## Offene Fragen

1. Was „K“ inhaltlich regelt (Reglerausgang?) und wann er steigt oder fällt. Warum fällt er beim Start des Leistungsbrands von 79 auf 57?
2. Bedeutung von „F“ (Feld 23) genau, Faktor nur vermutet.
3. Feld 62: Ursache des Wechsels zwischen 6, 7 und 8. Zusammenhang mit der Lambda-Spannung (Handmenü „Lambdasonde“, nur bei kaltem Kessel lesen).
4. Felder 52 bis 59 und 25 bis 49.
5. Feld 83: Vergleich mit dem echten Pelletverbrauch (gewogen). Der Wert ist nur so genau wie der Parameter R9.
6. Reinigung: **geklärt** (siehe Kesselstatus). Offen ist nur noch das Ende des Tagfensters, in dem die Reinigung beginnen darf (Beginn vermutlich 06:00).
7. Heizelement der Zündung (Digitalwort 088, Bit 0x20) noch nicht gesehen.
8. Digitalwörter 090 bis 094 teilweise.
9. Steuern des Kessels: Befehlsformat unbekannt, bewusst zurückgestellt.

## Sicherheitsregeln für Versuche

- Kessel vor dem Einstecken ausschalten, nur die freie RJ45-Buchse, X5 und X6 nicht anfassen.
- Keine Kesselparameter ändern, keinen Servicecode eingeben, nichts absichtlich stören, nichts auf Pin 5 senden.
- Handmenü und Lambda-Seite nur bei ausgeschaltetem, kaltem Kessel ansehen. Im Handbetrieb läuft jede Funktion nur, solange „+“ oder „−“ gehalten wird: kurz, nur ein Ausgang, Zeit notieren. Einschubschnecke nie vorwärts, rückwärts höchstens 1 bis 2 s. Auf der Lambda-Seite nicht „+“ (Test) drücken und nicht „Kalibrierung“.
- Das Gehäuse der Steuerung enthält 230-V-Klemmen. Wärmebildkamera nur von außen.

## So hilft man beim Entschlüsseln

- Verlauf aus HA exportieren (Entity-ID, Zustand, Zeitpunkt) und gleichzeitig Fotos der Anzeige mit sichtbarer Uhr machen. Mit der Uhr lassen sich Display und Log auf etwa 2 s genau abgleichen.
- Neue Zuordnungen nur eintragen, wenn sie an mindestens einer unabhängigen Messung bestätigt sind. Sonst als „vermutet“ markieren.
- Ideen aus anderen Quellen (andere Protokollversionen, KI-Antworten) immer gegen die eigenen Logs prüfen. Die Feldnummern sind zwischen Softwareständen nicht übertragbar.
