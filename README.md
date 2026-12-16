# DHC Projektbesetzung – Google Sheets Werkzeug

![Google Sheets](https://img.shields.io/badge/Google%20Sheets-34A853?logo=googlesheets&logoColor=white)
![Apps Script](https://img.shields.io/badge/Apps%20Script-4285F4?logo=google&logoColor=white)
![Sprache](https://img.shields.io/badge/Sprache-Deutsch-lightgrey)
![Logik](https://img.shields.io/badge/Logik-von%20Hand%20nachrechenbar-success)

Kleines Google-Sheets-Werkzeug zur schnellen Projektbesetzung bei DHC. Aus dem Bedarf einer Kundenanfrage (Leistung, Fähigkeiten, Personenzahl, Wochenstunden, Zeitraum, Mobilität) erzeugt das Script per Klick eine **transparente, von Hand nachrechenbare Rangliste** im Tab `Vorschlag`.

> **Kurz gesagt:** Anfrage-Zeile markieren → Menü **DHC Projektbesetzung → Vorschlag für Anfrage erstellen** → fertige Rangliste mit Punkten, Begründung und Engpass-Warnung.

## 🚀 Selbst ausprobieren

**[➡️ Test-Sheet öffnen](https://docs.google.com/spreadsheets/d/1fSZI0oJJHvtASKAoM65unDRTJM7TO66wiJEskUQtSaQ/edit)** – eine frei bearbeitbare Kopie mit Testdaten. Jeder mit dem Link kann dort Daten ändern und das Werkzeug ausführen.

Probier zum Beispiel Folgendes aus:
1. Tab `Anfragen` öffnen und eine Zeile markieren (z. B. `ANF-03`).
2. Menü **DHC Projektbesetzung → Vorschlag für Anfrage erstellen** ausführen.
3. Im Tab `Vorschlag` die Rangliste, die Punkte und die Begründungen ansehen.
4. Im Tab `Mitglieder` etwas ändern (Stunden, Sperrzeit, laufende Projekte) und den Vorschlag erneut erstellen. Dann siehst du, wie sich die Rangliste verschiebt.

> [!NOTE]
> Das Sheet ist für alle bearbeitbar. Falls die Daten durcheinandergeraten sind: **DHC Projektbesetzung → Tabellenblätter einrichten / zurücksetzen** lädt die Testdaten neu. Beim ersten Ausführen fragt Google nach Berechtigungen für das Script.

---

## Inhalt

- [Selbst ausprobieren](#-selbst-ausprobieren)
- [So funktioniert's (Schritt für Schritt)](#so-funktionierts-schritt-für-schritt)
- [Ablauf des Matchings](#ablauf-des-matchings)
- [Punkteschema](#punkteschema)
- [Ergebnis lesen](#ergebnis-lesen)
- [Installation](#installation)
- [Enthaltene Dateien](#enthaltene-dateien)

---

## So funktioniert's (Schritt für Schritt)

### 1. Menü öffnen

Nach dem Setup erscheint im Sheet das eigene Menü **DHC Projektbesetzung** mit drei Aktionen: Vorschlag erstellen, Semester-Check starten und Tabellenblätter einrichten.

![Menü DHC Projektbesetzung](docs/screenshots/01_menue.jpg)

### 2. Mitglieder pflegen (Tab `Mitglieder`)

Hier stehen alle Mitglieder mit Fähigkeiten, verfügbaren Stunden, Sperrzeiten, laufenden Projekten, Mobilität und der Checkbox `Daten bestätigt`. Bei jeder Änderung setzt ein `onEdit`-Trigger den Zeitstempel `Zuletzt aktualisiert` automatisch.

![Tab Mitglieder](docs/screenshots/02_mitglieder.jpg)

### 3. Anfrage auswählen (Tab `Anfragen`)

Jede Kundenanfrage ist eine Zeile. Zum Auswerten die gewünschte Zeile anklicken (hier `ANF-01`) und im Menü **Vorschlag für Anfrage erstellen** wählen. Ist keine Zeile markiert, fragt ein Dialog nach der Anfrage-ID.

![Tab Anfragen mit markierter Anfrage](docs/screenshots/03_anfragen.jpg)

### 4. Vorschlag ansehen (Tab `Vorschlag`)

Das Script springt in den Tab `Vorschlag` und zeigt oben die aktive Anfrage, darunter ein farbiges Status-Banner und die Rangliste mit Begründung pro Person. Für `ANF-01` sind 5 Personen verfügbar (2 gesucht). Das Banner ist grün, und die Top 2 sind hellgrün markiert.

![Vorschlag für ANF-01](docs/screenshots/04_vorschlag_ok.jpg)

### 5. Engpässe erkennen

Bei `ANF-03` (Klausurphase, 3 Personen gesucht) sind zwar genug Personen verfügbar, aber unter den Top 3 hat jemand 2 laufende Projekte und jemand anderem fehlen viele Fähigkeiten. Das Banner wird deshalb gelb (**ENGPASS-HINWEIS**), und die betroffenen Zeilen sind hellgelb. Reserve-Personen ohne passende Fähigkeit erscheinen grau.

Bleiben nach den Ausschlusskriterien sogar weniger Personen übrig als gesucht, wird die Liste **nicht** stillschweigend aufgefüllt. Dann erscheint ein rotes **ENGPASS**-Banner, das sagt, wie viele Personen fehlen und warum.

![Engpass-Hinweis bei ANF-03](docs/screenshots/05_vorschlag_engpass.jpg)

---

## Ablauf des Matchings

```mermaid
flowchart TD
    A[Anfrage im Tab Anfragen markieren] --> B[Menü: Vorschlag für Anfrage erstellen]
    B --> C{Phase I<br/>Ausschlusskriterien}
    C -- "Sperrzeit überschneidet sich<br/>Inaktiv / Austritt zu früh<br/>Zu wenig Stunden<br/>3+ laufende Projekte<br/>Mobilität reicht nicht" --> X[Ausgeschlossen<br/>wird nur gezählt]
    C -- besteht --> D[Phase II<br/>Start bei 0 Punkten]
    D --> E[Punkte addieren / abziehen]
    E --> F[Sortieren + Tie-Breaker]
    F --> G{Genug Personen?}
    G -- Ja --> H[🟢 OK-Banner]
    G -- "Ja, aber mit Einschränkungen" --> I[🟡 Engpass-Hinweis]
    G -- Nein --> J[🔴 ENGPASS-Warnung]
    H & I & J --> K[Rangliste im Tab Vorschlag]
    X -. Anzahl & Gründe .-> J
```

### Phase I – Ausschluss (Muss-Kriterien)

| # | Kriterium | Ausschluss, wenn … |
| :-: | :--- | :--- |
| 1 | 🚫 Sperrzeit | `Gesperrt von/bis` überschneidet sich mit dem Projektzeitraum um mindestens einen Tag |
| 2 | 👋 Status / Austritt | Status nicht `Mitglied`/`Anwärter`, oder Austritt vor Projektende bzw. weniger als 45 Tage ab Start |
| 3 | ⏱️ Stunden | verfügbare Stunden < geforderte Stunden pro Woche |
| 4 | 📦 Auslastung | `3+` laufende Projekte |
| 5 | 🚆 Mobilität | Stufe Mitglied < Stufe Anfrage (`Remote` 1 < `ÖPNV` 2 < `PKW` 3) |

---

## Punkteschema

Alle, die Phase I überstehen, starten bei **0 Punkten**:

| Kriterium | Bedingung | Punkte |
| :--- | :--- | :-: |
| Passende Fähigkeit | pro übereinstimmender gesuchter Fähigkeit | **+3** |
| Leistungsbereich | bevorzugter Bereich = angefragte Leistung | **+2** |
| Auslastung | 0 laufende Projekte | **+2** |
| Auslastung | 1 laufendes Projekt | **0** |
| Auslastung | 2 laufende Projekte (+ Hinweis) | **−3** |
| Zeitpuffer | mindestens 2 Std./Woche mehr frei als gefordert | **+1** |
| Veraltete Daten | `Daten bestätigt` = FALSCH **oder** älter als 90 Tage | **−1** |

```text
Gesamtpunkte = 0 + (Anzahl passender Skills × 3) + Bereich + Auslastung + Zeitpuffer + Aktualität
```

**Tie-Breaker bei Gleichstand:** mehr passende Fähigkeiten → weniger laufende Projekte → mehr Stunden/Woche → Nachname A–Z.

<details>
<summary><b>Rechenbeispiel zum Nachprüfen</b></summary>

Anfrage: `Umsetzung`, Skills `KI-Tools und Prompting` + `Datenanalyse`, 5 Std./Woche, `Remote`.

| | Mitglied A | Mitglied B |
| :--- | :-: | :-: |
| Fähigkeiten | 2 × 3 = **+6** | 1 × 3 = **+3** |
| Leistungsbereich | Umsetzung → **+2** | Konzept → **0** |
| Auslastung | 0 Projekte → **+2** | 2 Projekte → **−3** |
| Zeitpuffer | 8 ≥ 7 → **+1** | 5 < 7 → **0** |
| Datenaktualität | bestätigt → **0** | unbestätigt → **−1** |
| **Summe** | **11** | **−1** |

</details>

---

## Ergebnis lesen

Der Tab `Vorschlag` ist fest gegliedert:

| Zeile | Inhalt |
| :-: | :--- |
| 1 | Aktive Anfrage (ID, Kunde, Leistung, Personen, Stunden, Zeitraum, Mobilität) |
| 2 | Status-Banner (siehe Farben unten) |
| 4 | Spaltenköpfe: Rang, Name, Status, Gesamtpunkte, passende/fehlende Fähigkeiten, laufende Projekte, Stunden/Woche, Projektbereitschaft, Begründung & Hinweise |
| 5 ff. | Rangliste |

**Farblegende**

| Farbe | Bedeutung |
| :-: | :--- |
| 🟢 grünes Banner | **OK:** genug passende Personen verfügbar |
| 🟡 gelbes Banner | **ENGPASS-HINWEIS:** genug Personen, aber unter den Top N gibt es Einschränkungen (fehlende Skills, 2 Projekte, veraltete Daten) |
| 🔴 rotes Banner | **ENGPASS:** weniger verfügbare Personen als gesucht |
| 🟩 hellgrüne Zeile | gehört zu den Top N und passt gut |
| 🟨 hellgelbe Zeile | gehört zu den Top N, aber mit Einschränkung |
| ⬜ graue Schrift | Reserve ohne passende Fähigkeit |

---

## Installation

1. Ein neues Google Sheet öffnen (z. B. über `sheets.new`).
2. Im Menü **Erweiterungen → Apps Script** öffnen.
3. Den Beispielcode löschen und zwei Script-Dateien anlegen: eine mit dem Inhalt von `Setup.gs`, eine mit dem Inhalt von `Matching.gs`.
4. Speichern (`Strg+S` / `Cmd+S`).
5. In der Funktionsauswahl `setupDhcSpreadsheet` wählen, auf **Ausführen** klicken und beim ersten Start die Google-Berechtigungen bestätigen.
6. Zurück im Sheet: Tab `Anfragen` öffnen, eine Anfrage-Zeile anklicken und **DHC Projektbesetzung → Vorschlag für Anfrage erstellen** ausführen.

> [!TIP]
> Mit **DHC Projektbesetzung → Tabellenblätter einrichten / zurücksetzen** lassen sich die Testdaten jederzeit neu laden.

> [!NOTE]
> **Semester-Check:** Der Menüpunkt setzt alle Checkboxen `Daten bestätigt` zurück. Mitglieder bestätigen ihre Daten danach neu. Bis dahin gibt es −1 Punkt für veraltete Daten.

---

## Enthaltene Dateien

| Datei | Zweck |
| :--- | :--- |
| `Setup.gs` | Richtet die Tabs `Mitglieder` (15 Testmitglieder), `Anfragen` (3 Testanfragen) und `Vorschlag` mit Checkboxen, Dropdowns und Formatierung ein und legt das Menü an |
| `Matching.gs` | Matching-Logik (Phase I, Phase II, Tie-Breaker, Engpass-Warnung), `onEdit`-Zeitstempel und Semester-Check |
| `mitglieder_sheet_spezifikation.md` | Verbindliche Spezifikation der Spalten im Tab `Mitglieder` |
| `matching_logik_aufgabe.md` | Verbindliche Matching- und Punkteregeln |
| `Testdaten_Uebersicht.md` | Übersicht der Testdaten und der 3 übersetzten Bewerberprofile |
| `Abgabe_Projektbesetzung.md` | Ausgearbeitete Gesamtlösung für Aufgaben 1–4 |
| `Loesungsprotokoll.md` | Protokoll der eingesetzten KI-Tools und eigenen Änderungen |
| `docs/screenshots/` | Screenshots für diese README |
