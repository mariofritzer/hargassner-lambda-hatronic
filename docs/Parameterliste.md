# Parameterliste Hargassner Classic 22.3 (Lambda Hatronic)

Gelesen am 18.12.2026 aus Fotos der Anzeige (nur angesehen, nichts verändert). Format: **Wert dieser Anlage** (Werkseinstellung, wenn abweichend). Das ist eine Auswahl der wichtigsten Einträge, keine vollständige Abschrift. Abweichungen vom Werkswert stammen vermutlich vom Installateur. Nichts davon ändern, ohne vorher zu fragen.

Hinweis: Die Anzeige der Startseite beschriftet den Sauerstoffwert als „CO2“. Der Parameter S1 „CO2-Sollwert“ ist derselbe Regelkreis.

## Lüfter und Saugzug (T)

| Nr. | Name | Wert |
|---|---|---|
| T4 | Korrektur Lüfter Leistung | −15 % (Werk 15 %) |
| T4a | Rauchfangkehrer | 15 % |
| T5 | Korrektur Rauchgastemperatur | −30° |
| T6 | b_kor | 50 |
| T7 / T8 | qc_ko_ymax / ymin | 100 / 10 |
| T9 / T10 | qc_ko_kP / Tn | 0,05 / 1000 s |
| T11 – T16 | tc_k kP / Tn / Tv / T1 / z / xw_exP | 6 / 1200 s / 90 s / 100 / 0 / 1,5 |
| T17 / T18 | tc_ag kP / Tn | 1 / 250 s |
| T19 / T20 | qc_co2br kP / Tn | 2 / 100 s |
| T21 / T22 | tau_co2_verz / faktor_co2_verz | 600 s / 0,05 |
| T50 | Maximale Laufzeit im Handbetrieb | 2 min |
| T70 / T70a | Ansteuerung | Phase / EBM Papst |
| T71 / T72 | KP / TN | 65 / 30 |
| T73 | Saugzug Drehzahl Toleranz | 15 % |
| T74 | f_kas | 0 |

## Sauerstoff, Lambdasonde (S, D)

| Nr. | Name | Wert |
|---|---|---|
| S1 | CO2-Sollwert | 12,0 % (Werk 12,5) |
| S1a | Rauchfangkehrer | 12,0 % |
| S2 | Stop-Differenz | 2 % |
| S3 | d_co2_s | 4 % |
| S4 / S5 | CO2-Abschaltung unter | 4 % / 5 min |
| S7 | Lambdasonde | NGK |
| D4 | Lambda | mit Lambda |
| Z1 | Kesseltype | Classic 22 |

## Kessel, Temperaturen (K)

| Nr. | Name | Wert |
|---|---|---|
| K1 | Leistungsbrand minimale Leistung | 25 % (Werk 30) |
| K2 / K3 | Mindest- / Maximaltemperatur | 72° / 73° |
| K4 | Rauchfangkehrer Sollwert | 72° (Werk 70°) |
| K4a | Rauchfangkehrer Dauer | 120 min |
| K5 | | 6° |
| K6 | Solltemperaturüberhöhung | 4° |
| K7 / K8 | Rauchgas Störung unter | 70° / 15 min |
| K9 | Gebläse-Nachlaufzeit | 7 min (bestätigt: Saugzug lief nach dem Ausschalten 7 min 10 s nach) |
| K10 / K11 | Drehzahl Minimum / Maximum | 0 % / 100 % |

## Zündung (P)

P1 Stillstandszeit 15 min, Rauchgastemperatur-Anstieg 90 min, 120°, Primärluft 80 %, Anstieg 8°, läuft mindestens 4 min, Einschubzeit 4 min, maximale Fördermenge 60 %, Pausezeit 180 s, minimale Fördermenge 50 %, Versuchszeit 12 min (P1 bis P11, genaue Reihenfolge in den Fotos nachsehen).

## Entaschung und Reinigung (Q)

| Nr. | Name | Wert |
|---|---|---|
| Q1 | Gesamtlaufzeit Leistungsbrand | 180 min |
| Q2 | Überhöhung | 120 min (Summe 300 min = beobachteter Abstand der Entaschungen) |
| Q3 / Q8 | Gebläse-Nachlaufzeit | 10 min |
| Q4 | | 40 % |
| Q5 | Hübe | 2 |
| Q6 / Q7 | Strom | 0,9 A / 1,5 A |
| Q12 | Putzeinrichtung nach | 4 Entaschungen (beobachtet: jede dritte, noch zu prüfen) |
| Q13 / Q14 | | 20 s / 5 A |

## Einschubschnecke und Umschalteinheit (R)

| Nr. | Name | Wert |
|---|---|---|
| R0 | Motor | asynchron |
| R1c | | 130 mA |
| R5 | maximale Fördermenge ohne Lambdasonde | 60 % |
| R9 | Verbrauchsanzeige Einschub Fördermenge | 9,2 kg/h (Werk 8,7) |
| R23 | Saugzugdrehzahl beim Füllen | 85 % (Werk 70) |
| R28a – d | Umschalteinheit Position 1 bis 4 Soll | 6,0 / 71,0 / 130,0 (Werk 136) / 198,0 |

## Heizkreise und Sonstiges

A2 / A12 Steilheit 1,60, A3 / A13 Vorlauf minimal 38° (Werk 30°), A4 / A14 maximal 70°, A5 / A15 Mischerlaufzeit 140 s (Werk 90), A6 Fernbedienung Heizkreis 1 FR25 mit Raumfühler, M1 80° (83), M1a −20° (−10), M2 70° (40), L13 64° (62), L14 66° (63), N1 81° (80), O10 50° (60), D1 Punktabsaugung, D1a Umschalteinheit 3-fach, D1b Positionswechsel nach 10 Tagen, D1f Verbrauchsanzeige vorhanden, D2 Frostschutz Pumpen ein unter −15° (Werk 1°).

Infoebene: Heizung aus über Außentemperatur 19° (Werk 16°), Nr. 12 3° (8°), Nr. 13 1° (−5°), Nr. 14b Saugzeiten 07:00 / 14:00 / 22:00.

## Was sich daraus ergibt

- Feld 22 = Feld 20 − 15 (Parameter T4). 100 % Gebläse = Feld 22 85 × 30 = 2550 U/min.
- Feld 51 = Ist-Drehzahl, Nachlauf 7 min = K9.
- Entaschung alle 300 min Leistungsbrand = Q1 + Q2.
- Feld 61 folgt den Positionen R28a bis R28d.
