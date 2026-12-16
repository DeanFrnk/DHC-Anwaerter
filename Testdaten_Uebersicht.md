# Testdaten-Übersicht & Bewerberprofile

Dieses Dokument beschreibt die Testdaten in [Setup.gs](./Setup.gs) sowie die drei übersetzten Bewerberprofile für das DHC-Mitglieder-Sheet.

---

## 1. Spaltenstruktur laut Spezifikation

### Bestehende Stammdaten (unverändert)
`Vorname`, `Nachname`, `E-Mail`, `Telefon`, `Status`, `Titel (Vorstand)`, `Willkommen-Mail am`, `Anwärter seit`, `Mitglied seit`, `Austritt am`

### Hinzugefügte Spalten (Mitglieder-Sheet)
1. **`Fähigkeiten / Kenntnisse`** *(10 feste Einträge, getrennt mit `; `)*:
   - *Konzept:* `Prozessanalyse / Konzeption`, `Kundengespräch / Bestandsaufnahme`, `Versiert in verschiedenen Tools und Ideen`
   - *Umsetzung:* `KI-Tools und Prompting`, `Teamleitung / Aufgabenverteilung`, `Datenanalyse`, `Sicherheit und Datenschutz`
   - *Workshop:* `Kundenkommunikation`, `Präsentation und kommunikativ`, `Soziale Kompetenz`
2. **`Verfügbare Stunden pro Woche`** *(ganze Zahl `0`–`15`)*
3. **`Gesperrt von`** & **`Gesperrt bis`** *(Datum `YYYY-MM-DD`, bewusst ohne Sperrgrund)*
4. **`Anzahl laufende Projekte`** *(Dropdown `0`, `1`, `2`, `3+`)*
5. **`Bevorzugter Aufgaben-/Leistungsbereich`** *(`Konzept`, `Umsetzung`, `Workshop`)*
6. **`Mobilität / Präsenz`** *(`Remote` = 1, `Vor Ort (ÖPNV)` = 2, `Vor Ort (PKW o. ä.)` = 3, hierarchisch)*
7. **`Projektbereitschaft`** *(Freitext)*
8. **`Zuletzt aktualisiert`** *(Timestamp `YYYY-MM-DD HH:MM:SS`)*
9. **`Daten bestätigt`** *(Boolean `TRUE` / `FALSE` — in Google Sheets über `Einfügen -> Kästchen` als Checkbox nutzbar)*

---

## 2. Drei erfundene Bewerberprofile („Vom Profil ins Sheet“)

> **Annahme:** Daten für die neu erstellten Spalten, die aus den jeweiligen Bewerberprofilen nicht direkt ersichtlich sind (z. B. verfügbare Stunden pro Woche, Sperrzeiträume oder Mobilität), wurden für die Testdaten eigenständig ergänzt. Es wird angenommen, dass diese Informationen in realen Bewerbungs- bzw. Kennenlerngesprächen ebenfalls ersichtlich werden und/oder später durch den Vorstand oder das Mitglied selbst im Sheet nachgetragen werden können.

### Profil 1: Sofia Klein (Anwärterin)
| Feld | Angabe | Quelle |
| :--- | :--- | :--- |
| Studium | Wirtschaftsinformatik, 3. Semester | Bewerbung |
| Arbeitserfahrung | Werkstudentin im Einkauf eines Händlers | Gespräch |
| Tools | ChatGPT und Claude, vor allem für Texte und Zusammenfassungen | Gespräch |
| Programmieren | Python-Grundlagen aus dem Studium | Gespräch |
| Wunsch-Ressort | Vertrieb, auch IT | Gespräch |

**Übersetzung ins Sheet:**
- `Fähigkeiten / Kenntnisse`: `Kundengespräch / Bestandsaufnahme; Datenanalyse; KI-Tools und Prompting`
- `Verfügbare Stunden pro Woche`: `6` | `Anzahl laufende Projekte`: `0`
- `Bevorzugter Aufgaben-/Leistungsbereich`: `Konzept` | `Mobilität / Präsenz`: `Vor Ort (ÖPNV)`

---

### Profil 2: Clara Schwarz (Anwärterin)
| Feld | Angabe | Quelle |
| :--- | :--- | :--- |
| Studium | Kommunikationsdesign / Medieninformatik, 4. Semester | Bewerbung |
| Arbeitserfahrung | Minijob Pflege von Vereins-Websites (WordPress/Shopify) | Gespräch |
| Tools | Canva, Figma, ChatGPT für Entwürfe | Gespräch |
| Programmieren | HTML/CSS sicher, wenig JavaScript | Gespräch |
| Wunsch-Ressort | IT / Umsetzung, gern auch Workshops | Gespräch |

**Übersetzung ins Sheet:**
- `Fähigkeiten / Kenntnisse`: `Versiert in verschiedenen Tools und Ideen; Präsentation und kommunikativ; Kundenkommunikation`
- `Verfügbare Stunden pro Woche`: `4` | `Gesperrt von` / `bis`: `2027-02-01` bis `2027-02-18`
- `Anzahl laufende Projekte`: `0` | `Bevorzugter Aufgaben-/Leistungsbereich`: `Umsetzung` | `Mobilität / Präsenz`: `Vor Ort (ÖPNV)`

---

### Profil 3: Laura Hartmann (Anwärterin)
| Feld | Angabe | Quelle |
| :--- | :--- | :--- |
| Studium | BWL mit Schwerpunkt Digitalisierung, 5. Semester | Bewerbung |
| Arbeitserfahrung | Praktikum Prozessmanagement bei einem Mittelständler | Gespräch |
| Tools | Make/Zapier privat getestet, Excel, ChatGPT | Gespräch |
| Programmieren | Keine | Gespräch |
| Wunsch-Ressort | Beratung / Konzept | Gespräch |

**Übersetzung ins Sheet:**
- `Fähigkeiten / Kenntnisse`: `Prozessanalyse / Konzeption; Versiert in verschiedenen Tools und Ideen; Datenanalyse`
- `Verfügbare Stunden pro Woche`: `6` | `Anzahl laufende Projekte`: `0`
- `Bevorzugter Aufgaben-/Leistungsbereich`: `Konzept` | `Mobilität / Präsenz`: `Remote`

---

## 3. Test-Szenarien in den Daten

1. **`ANF-01` – Bäckerei mit drei Filialen** *(Konzept, 2 Leute, 6 Std./Woche, `2027-01-11`–`2027-02-26`, `Vor Ort (ÖPNV)`)*
   - **Top-Treffer:** Lea Becker (`Vor Ort (PKW o. ä.)` schließt ÖPNV ein), Sofia Klein (`Vor Ort (ÖPNV)`).
   - **Testfall:** Laura Hartmann hat nur `Remote` (schließt `Vor Ort (ÖPNV)` nicht ein!). David Lange ist `Ausgetreten`.
2. **`ANF-02` – Handwerksbetrieb** *(Workshop, 2 Leute, 6 Std., `2027-01-22`, `Vor Ort (PKW o. ä.)`)*
   - **Top-Treffer:** Tim Schäfer (`0` Projekte, PKW), Mira Hoffmann (`1` Projekt, PKW).
   - **Testfälle:** Paul Krüger hat nur `Vor Ort (ÖPNV)` (reicht für PKW-Standort nicht). Hannah Richter hat `2` laufende Projekte + nur `ÖPNV`. Emma Zimmermann ist am `2027-01-22` gesperrt (und `Daten bestätigt = FALSE`).
3. **`ANF-03` – Händler / Onlineshop-Prototyp** *(Umsetzung, 3 Leute, 8 Std./Woche, `2027-02-01`–`2027-02-21`, `Remote`)*
   - **Engpass-Szenario:**
     - **Gesperrt:** Jonas Weber, Noah Neumann, Clara Schwarz.
     - **Ausgetreten:** David Lange.
     - **Voll passend & frei:** Nur **1 Person** (Lukas Wagner, `0` Projekte, `10` Std., alle 4 Skills).
     - **Überlastet:** Felix Braun hat alle 4 Skills und `8` Std., steckt aber in **`2` Projekten**.
     - **Teiltreffer / zu wenig Stunden:** Laura Hartmann (`6` Std. statt `8`, nur 2 von 4 Skills).
   - **Aktualitäts-Check:** Emma Zimmermann, David Lange und Amelie Werner haben `Daten bestätigt = FALSE` und ältere Zeitstempel (Sep/Okt/Aug 2026), um Warnungen vor veralteten Daten zu testen.
