# Abgabe Projektbesetzung – „Wer macht das Projekt?“

## Links zu den gebauten Artefakten

- **Google Sheet (Werkzeug, zum Ausprobieren):** [Sheet öffnen](https://docs.google.com/spreadsheets/d/1fSZI0oJJHvtASKAoM65unDRTJM7TO66wiJEskUQtSaQ/edit) – jeder mit dem Link kann Daten ändern und das Menü **DHC Projektbesetzung** ausführen. Zum Zurücksetzen der Testdaten: **DHC Projektbesetzung → Tabellenblätter einrichten / zurücksetzen**.
- **GitHub-Repository (Apps-Script-Code & Anleitung):** https://github.com/DeanFrnk/DHC-Anwaerter
- **Detailliertes Arbeits- & KI-Tool-Protokoll:** [Loesungsprotokoll.md](./Loesungsprotokoll.md)

---

## Aufgabe 1: Was wir über Mitglieder wissen müssen

> Ziel: 5–7 Angaben, jeweils mit fester Auswahl, Begründung (1 Satz), Quelle (Bewerberprofil vs. Mitglied) und Pflege-Prozess. Die Gesprächs-Einschätzung (`Plus`, `Offen`, `Bedenken`) wird bewusst nicht übernommen.

| Angabe                                                                                  | Feste Auswahlmöglichkeiten                                                                    | Warum (1 Satz)                                                                                                                         | Quelle                                        | Pflege (Eintrag & Aktualisierung)                                                        |
| :-------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------- | :--------------------------------------------------------------------------------------- |
| 1. **Fähigkeiten / Kenntnisse**                                                  | Feste Mehrfachauswahl (10 Einträge zu *Konzept*, *Umsetzung*, *Workshop*)               | Fähigkeiten, die direkt zum DHC-Arbeitskonzept passen, machen die Zuteilung leichter.                                                 | Bewerberprofil (Erstbefüllung nach Aufnahme) | Mitglied prüft und aktualisiert zum Semesterstart                                       |
| 2. **Verfügbare Stunden pro Woche**                                              | Ganze Zahlen `0` bis `15`                                                                  | Stellt sicher, dass Mitglieder je nach Projektumfang genug Zeit haben.                                                                 | Direkt vom Mitglied                           | Wöchentliche Abfrage über Google Forms (ohne Bearbeitung bleibt letzter Wert erhalten) |
| 3. **Gesperrte Zeiträume**                                                       | Zwei Datumsspalten (`Gesperrt von`, `Gesperrt bis`), ohne Grund                            | Schließt Mitglieder aus, die im Projektzeitraum (z. B. Klausuren/Urlaub) nicht infrage kommen, ohne sensible Gründe zu speichern.    | Direkt vom Mitglied                           | Wie bei Zeitaufwand über Google Forms / bei Bedarf                                      |
| 4. **Anzahl laufende Projekte**                                                   | Dropdown: `0`, `1`, `2`, `3+`                                                          | Verhindert, dass einzelne Mitglieder mit zu vielen parallelen Projekten überladen werden.                                             | Mitglied / Vorstand                           | Bei Projektstart und -abschluss aktualisieren                                            |
| 5. **Bevorzugter Aufgaben-/Leistungsbereich**                                     | Dropdown: `Konzept`, `Umsetzung`, `Workshop`                                             | Nicht jedes Mitglied mit passenden Skills möchte auch in jedem Bereich eingesetzt werden.                                             | Direkt vom Mitglied                           | Beliebig änderbar (idealerweise vor neuen Projekten)                                    |
| 6. **Mobilität / Präsenz**                                                      | Hierarchisches Dropdown: `Remote` (1), `Vor Ort (ÖPNV)` (2), `Vor Ort (PKW o. ä.)` (3) | Unterscheidet, ob jemand nur online, per ÖPNV im Raum Düsseldorf oder auch an abgelegenen Standorten einsatzfähig ist.              | Direkt vom Mitglied                           | Nach Belieben aktualisierbar                                                             |
| 7. **Daten bestätigt** (Checkbox) + **Zuletzt aktualisiert** (Zeitstempel) | Checkbox (`WAHR`/`FALSCH`) + automatisches Datum/Uhrzeit (`onEdit`)                      | Stellt die Aktualität der Daten sicher und erlaubt Bestätigung ohne Dummy-Änderung; Vorstand setzt Haken zum Semesterstart zurück. | System (`onEdit`) + Mitglied                | Automatisch bei Änderung oder Klick auf Checkbox; Semester-Reset durch Vorstand         |

*(Zusatzspalte ohne Punktewirkung: **Projektbereitschaft** als Freitext, um aktuelle Motivation/Prioritäten wie „nur im Notfall“ sichtbar zu machen.)*

### Getroffene Annahmen (Aufgabe 1)

- Bestehende Stammdaten im Mitglieder-Sheet (`Vorname`, `Nachname`, `E-Mail`, `Telefon`, `Status`, `Titel (Vorstand)`, Eintritts-/Austrittsdaten) bleiben unverändert.
- Die Gesprächseinschätzung (`Plus`, `Offen`, `Bedenken`) wird bewusst nicht übernommen.
- `Gesperrt von` / `Gesperrt bis` wird aus Datenschutzgründen bewusst ohne Sperrgrund erfasst.

---

## Aufgabe 2: Die Regeln für den Vorschlag

> Ziel: Klare Trennung von Ausschlussgründen und Pluspunkten, so beschrieben, dass jeder die Rangliste von Hand nachrechnen kann.

### 1. Muss-Bedingungen (Ausschlussgründe)

Ein Mitglied scheidet in **Phase I** sofort aus, wenn mindestens eine Bedingung zutrifft:

1. **Gesperrter Zeitraum aktiv:** `Gesperrt von`–`Gesperrt bis` überschneidet sich um mind. 1 Tag mit `Start`–`Ende` der Anfrage.
2. **Status / geplanter Austritt:** Status ist nicht `Mitglied` oder `Anwärter` (z. B. `Ausgetreten`). Ist bei einem aktiven Mitglied ein `Austritt am`-Datum eingetragen, erfolgt der Ausschluss nur, wenn der Austritt vor Projektende liegt oder ab Projektstart weniger als **45 Tage (1,5 Monate)** Vorlauf bleiben (sonst bleibt die Person mit Austrittshinweis im Vorschlag).
3. **Verfügbare Stunden zu gering:** $\text{Stunden}_{\text{Mitglied}} < \text{Stunden}_{\text{Anfrage}}$.
4. **Laufende Projekte (Obergrenze):** `3+` laufende Projekte.
5. **Mobilität nicht ausreichend:** $\text{Stufe}_{\text{Mitglied}} < \text{Stufe}_{\text{Anfrage}}$ (`Remote` = 1 < `Vor Ort (ÖPNV)` = 2 < `Vor Ort (PKW o. ä.)` = 3).

### 2. Kann-Bedingungen & Punkteschema (Pluspunkte)

Alle verbleibenden Mitglieder starten bei **0 Punkten**:

- **Passende Fähigkeiten:** **+3** pro übereinstimmender gesuchter Fähigkeit
- **Bevorzugter Leistungsbereich:** **+2** bei exakter Übereinstimmung (`Konzept` / `Umsetzung` / `Workshop`)
- **Auslastung:** `0` Projekte **+2** | `1` Projekt **0** | `2` Projekte **-3**
- **Zeitpuffer:** **+1** bei $\text{Stunden}_{\text{Mitglied}} \ge \text{Stunden}_{\text{Anfrage}} + 2$
- **Veraltete Daten:** **-1** wenn `Daten bestätigt` = `FALSCH` oder `Zuletzt aktualisiert` älter als `90` Tage

### 3. Auslastung

- Bei `3+` Projekten greift ein harter Ausschluss in Phase I.
- Bei `2` Projekten bleibt das Mitglied als Notfall-/Engpassreserve im Pool, erhält aber **-3 Punkte** und einen ausdrücklichen Warnhinweis (`Hinweis: bereits in 2 Projekten`).

### 4. Gleichstand und Lücken

- **Tie-Breaker bei Gleichstand:** (1) mehr passende Fähigkeiten, (2) weniger laufende Projekte, (3) mehr verfügbare Stunden/Woche, (4) alphabetisch nach Nachname (A–Z).
- **Lücken & Engpässe:** Ausgeschlossene Personen füllen die Liste **nicht** stillschweigend auf. Stattdessen erscheint oben ein Status-Banner (`ENGPASS` bei zu wenig Verfügbaren bzw. `ENGPASS-HINWEIS`, wenn unter den Top-N Personen mit `< 50 %` passenden Skills, `2` Projekten oder veralteten Daten sind), und jede Zeile nennt passende sowie fehlende Fähigkeiten.

### Getroffene Annahmen (Aufgabe 2)

- `Projektbereitschaft` (Freitext) fließt mit 0 Punkten ein und dient nur als Zusatzinfo.
- Vollständige Formel und Rechenbeispiel liegen in der [README.md](./README.md#punkteschema).
- Maximale Obergrenze für gleichzeitig laufende Projekte bei 3

---

## Aufgabe 3: Das Werkzeug bauen

### 1. Aufbau des Google Sheets

- **Tab `Mitglieder`:** 15 erfundene Mitglieder, Namensspalten passend zum bestehenden Mitglieder-Sheet (`Vorname`, `Nachname`, `E-Mail`, …) + die Angaben aus Aufgabe 1.
- **Tab `Anfragen`:** Eine Zeile pro Anfrage (`Anfrage-ID`, `Kunde / Beschreibung`, `Leistung`, `Fähigkeiten`, `Zahl der Leute`, `Stunden pro Woche`, `Start`, `Ende`, `Mobilität / Präsenz`).
- **Tab `Vorschlag` / Ausgabe:** Erzeugt über Menüpunkt oder Knopf für die gewählte Anfrage eine Rangliste mit Punkten und einem kurzen Begründungssatz pro Person.

### 2. Vom Bewerberprofil ins Sheet (3 Beispiele)

*(Vollständige Tabellen und Profile siehe [Testdaten_Uebersicht.md](./Testdaten_Uebersicht.md).)*

- **Übersetzungsregel:** Freitext-Angaben aus Studium, Arbeitserfahrung, Tools und Programmierkenntnissen werden anhand fester Schlüsselwörter auf die 10 definierten Fähigkeiten gemappt; das Wunsch-Ressort wird auf `Konzept`, `Umsetzung` oder `Workshop` abgebildet.
- **Beispiele:**
  1. **Sofia Klein (Anwärterin):** Werkstudentin Einkauf, Python-Grundlagen, ChatGPT/Claude, Wunsch Vertrieb/IT → `Kundengespräch / Bestandsaufnahme; Datenanalyse; KI-Tools und Prompting` | Bereich `Konzept` | `6` Std./Woche | `Vor Ort (ÖPNV)`.
  2. **Clara Schwarz (Anwärterin):** Website-Minijob (WordPress/Shopify), Canva/Figma, HTML/CSS, Wunsch IT/Workshops → `Versiert in verschiedenen Tools und Ideen; Präsentation und kommunikativ; Kundenkommunikation` | Bereich `Umsetzung` | `4` Std./Woche | gesperrt `2027-02-01`–`2027-02-18` | `Vor Ort (ÖPNV)`.
  3. **Laura Hartmann (Anwärterin):** Prozessmanagement-Praktikum, Make/Zapier/Excel, Wunsch Beratung/Konzept → `Prozessanalyse / Konzeption; Versiert in verschiedenen Tools und Ideen; Datenanalyse` | Bereich `Konzept` | `6` Std./Woche | `Remote`.

### 3. Testergebnisse an den drei erfundenen Anfragen

1. **Bäckerei mit drei Filialen** (`ANF-01`, Konzept, 2 Pers., 6 Std./Woche, `2027-01-11`–`2027-02-26`, `Vor Ort (ÖPNV)`):
   - **Ergebnis:** `OK: 5 Personen verfügbar` (10 ausgeschlossen). Top 2: **Lea Becker** (`14` Pkt., 3/3 Skills) und **Sofia Klein** (`10` Pkt., 2/3 Skills).
   - **Beobachtung:** `Remote`-Mitglieder (z. B. Laura Hartmann) werden durch die Mobilitätshierarchie korrekt ausgeschlossen; PKW schließt ÖPNV ein.
2. **Handwerksbetrieb** (`ANF-02`, Workshop am `2027-01-22`, 2 Pers., 6 Std./Woche, `Vor Ort (PKW o. ä.)`):
   - **Ergebnis:** `OK: 4 Personen verfügbar` (11 ausgeschlossen, davon 9× wegen Mobilität). Top 2: **Tim Schäfer** (`13` Pkt., 3/3 Skills, 0 Proj.) und **Mira Hoffmann** (`12` Pkt., 3/3 Skills, 1 Proj.).
   - **Beobachtung:** Nur Mitglieder mit PKW kommen durch; Reserve-Kandidaten ohne passende Workshop-Skills werden grau abgesetzt.
3. **Händler / Onlineshop-Prototyp** (`ANF-03`, Umsetzung, 3 Pers., 8 Std./Woche, `2027-02-01`–`2027-02-21`, `Remote`, Klausurphase):
   - **Ergebnis:** `ENGPASS-HINWEIS: 5 Personen verfügbar (gesucht: 3, 10 ausgeschlossen)` – Top 3: **Lukas Wagner** (`17` Pkt., 4/4 Skills, 0 Proj.), **Felix Braun** (`11` Pkt., 4/4 Skills, **2 Proj.**), **Lea Becker** (`5` Pkt., **1/4 Skills**, 0 Proj.).
   - **Beobachtung:** Das Werkzeug macht den Engpass sofort sichtbar (Banner + gelbe Markierung bei Felix und Lea) und zeigt zusätzlich bei Rang 4 (Emma Zimmermann, `1` Pkt.) den Hinweis auf unbestätigte/veraltete Daten.

### 4. Apps Script & GitHub

- Code und Übernahme-Anleitung liegen im GitHub-Repo: https://github.com/DeanFrnk/DHC-Anwaerter


### Getroffene Annahmen (Aufgabe 3)

- In den Spalten des alten Bewerbeprofils, wo keine Infos zu den neuen Spalten vorlagen wurden zum einen passende zum anderen beliebige Angaben ergänzt

---

## Aufgabe 4: Grenzen

### 1. Sichtbarkeit, Profilangaben & Transparenz (3–4 Sätze)

Das Zugriffsrecht auf das Hauptsheet bleibt strikt beim Vorstand und dem Ressort Personal, während Mitglieder ihre Angaben im laufenden Betrieb über ein verknüpftes Google Formular selbst aktualisieren (ganz oben die Pflicht-Checkbox „Daten sind aktuell“, übrige Felder optional, automatischer Zeitstempel bei jeder Änderung). Aus den Bewerberprofilen werden ausschließlich sachliche, projektbezogene Angaben in feste Auswahlen übersetzt – Gesprächseinschätzungen (`Plus`/`Offen`/`Bedenken`) sowie private Sperrgründe (Klausuren, Urlaub) gehören nicht ins Sheet. Mitglieder müssen vorab wissen, welche Daten gespeichert werden, wer sie einsehen darf und dass die automatische Rangliste nur ein transparenter Vorschlag des Vorstands ist.

### 2. Zwei Risiken und Gegenmaßnahmen

- **Risiko 1 – Veraltete Daten:** Keine Pflege der Angaben führt zu verfälschten Vorschlägen (Personen werden vorgeschlagen, obwohl sie keine Zeit haben, oder übersehen, obwohl sie frei sind) → **Gegenmaßnahme:** Zu Semesterbeginn setzt der Vorstand die Checkbox `Daten bestätigt` für alle zurück (`Semester-Check starten`), sodass alle Mitglieder ihre Daten über Google Forms prüfen/bestätigen müssen; fehlende Bestätigung gibt `-1` Punkt und einen Warnhinweis.
- **Risiko 2 – Einseitige Besetzung:** Personen mit den meisten Skills landen immer oben und erhalten alle Projekte, während andere leer ausgehen → **Gegenmaßnahme:** Harte Obergrenze bei `3+` laufenden Projekten (Ausschluss), starker Malus (`-3` Punkte) ab `2` Projekten sowie `+2` Punkte Bonus bei `0` Projekten, damit freie Mitglieder gezielt nachrücken.

### 3. Was der Vorstand nach dem Vorschlag selbst prüfen muss

| Prüfbereich                       | Leitfrage für den Vorstand                                                                | Worauf konkret im Sheet achten?                                                                                                                      |
| :--------------------------------- | :----------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Daten-Aktualität               | Sind die Angaben der Top-Vorschläge überhaupt noch aktuell?                              | Hinweis „Daten unbestätigt“ oder „älter als 90 Tage“ in der Spalte `Begründung & Hinweise` – falls ja, zuerst kurz nachfragen              |
| 2. Realistische Zeit & Sperrzeiten | Reicht die freie Zeit in genau diesen Projekt-Wochen wirklich aus?                         | Spalte `Stunden/Woche` mit dem Bedarf abgleichen und mündlich bestätigen, dass keine neuen Klausuren oder Urlaube dazugekommen sind              |
| 3. Motivation & Prioritäten       | Hat die Person wirklich Lust auf dieses Projekt (oder hat sie gerade andere Prioritäten)? | Freitext in der Spalte `Projektbereitschaft` lesen (z. B. „nur im Notfall“ vs. „aktiv auf Projektsuche“)                                       |
| 4. Team-Mix & Erfahrung            | Ist das Team ausgewogen besetzt (nicht nur unerfahrene Leute)?                             | Spalte `Status` prüfen: Bei reinen Anwärter-Vorschlägen idealerweise ein erfahrenes Mitglied für Projektleitung oder Kundenkontakt dazunehmen  |
| 5. Auslastung & Fairness           | Wird niemand überlastet oder dauerhaft übergangen?                                       | Spalte `Laufende Projekte`: Personen mit 2 Projekten nur nach expliziter Rücksprache einplanen; freie Mitglieder mit 0 Projekten gezielt fördern |
| 6. Fachliche Lücken               | Werden alle wichtigen Fähigkeiten durch das gesamte Team abgedeckt?                       | Spalte `Fehlende Fähigkeiten` vergleichen: Fehlt ein Skill bei Person A, bringt Person B ihn mit? Falls nein → Lernbedarf einplanen              |
| 7. Engpass-Entscheidung            | Falls Zeile 2 einen Engpass meldet: Wie gehen wir damit um?                                | Bewusst entscheiden: Projektstart verschieben, Umfang reduzieren, erfahrene Leute mit 2 Projekten anfragen oder absagen                              |
| 8. Verbindliche Zusage             | Haben alle ausgewählten Personen dem Einsatz direkt zugestimmt?                           | Kurze Rückmeldung per WhatsApp/Call einholen, danach erst den Kunden informieren – und im Sheet `Anzahl laufende Projekte` um `+1` erhöhen    |

---

## Genutzte KI-Tools & eigene Änderungen

*(Zusammenfassung pro Aufgabe – Details zu jedem Schritt stehen in [Loesungsprotokoll.md](./Loesungsprotokoll.md).)*

- **Aufgabe 1:** Gemini App (Brainstorming) – Ausarbeitung der festen Spaltenauswahlen, Hierarchie bei Mobilität und Checkbox-Logik; anschließend manuell auf 7 Kernangaben verdichtet und handschriftlich festgehalten.
- **Aufgabe 2:** Gemini App (Brainstorming) – Entwurf des zweistufigen Ausschluss- und Punkteschemas; anschließend manuell nachgeschärft (u. a. 45-Tage-Austrittsregel statt pauschalem Ausschluss).
- **Aufgabe 3:** Antigravity – Erstellung von `Setup.gs`, `Matching.gs` und Testdaten; Claude Code – Überarbeitung der `README.md` (Diagramme, Screenshots, „Selbst ausprobieren“); nach Screenshot-Review Layout (`A1:B1`), Engpass-Schärfung (`< 50 %` Skills), graue Reserve-Markierung und 45-Tage-Austrittsgrenze angepasst.
- **Aufgabe 4:** Gemini App (Brainstorming) – Ideensammlung zu Zugriffsrechten (Google Forms) und Risiken; eigene Ausarbeitung in handschriftlichen Notizen.

---
