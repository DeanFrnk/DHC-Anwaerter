# Lösungs- und KI-Tool-Protokoll – Anwärteraufgabe DHC

Dieses Dokument protokolliert fortlaufend meine Schritte zur Lösung der Anwärteraufgabe („Wer macht das Projekt?“), welches Tool ich wofür eingesetzt habe, welche Annahmen ich getroffen habe und was ich am jeweiligen Ergebnis selbst geändert oder ergänzt habe.

---

## Übersicht

| Aufgabe                                            | Status   | Genutzte Tools                           | Letzte Änderung |
| :------------------------------------------------- | :------- | :--------------------------------------- | :--------------- |
| Setup & Struktur                                   | Erledigt | Antigravity                              | 12.12.2026       |
| Aufgabe 1: Was wir über Mitglieder wissen müssen | Erledigt | Gemini App (Brainstorming)               | 14.12.2026       |
| Aufgabe 2: Die Regeln für den Vorschlag           | Erledigt | Gemini App (Brainstorming)               | 14.12.2026       |
| Aufgabe 3: Das Werkzeug bauen                      | Erledigt | Antigravity, Claude Code, Google Sheets / Apps Script | 16.12.2026       |
| Aufgabe 4: Grenzen                                 | Erledigt | Gemini App (Brainstorming)               | 16.12.2026       |

---

## Setup & Vorbereitung

### Schritt 0: Aufgabe analysieren & Dokumentationsstruktur anlegen

- **Aufgabe:** Vorbereitung gemäß „So arbeitest du“ (KI-Tools & Format)
- **Genutztes Tool:** Antigravity (Gemini 4 Hydrogen)
- **Wofür genutzt:** Auslesen von `Anwärteraufgabe.pdf` (Aufgabenstellung, nicht im Repo enthalten), Erstellen dieses Lösungsprotokolls (`Loesungsprotokoll.md`) sowie der Struktur für das Abgabedokument (`Abgabe_Projektbesetzung.md`).
- **Was ich am Ergebnis geändert habe:** *(Hier eigene Anpassungen an Struktur oder Dateinamen festhalten, falls vorgenommen.)*

---

## Aufgabe 1: Was wir über Mitglieder wissen müssen

### Schritt 1.1: Spezifikation der neuen Spalten für das Mitglieder-Sheet (`mitglieder_sheet_spezifikation.md`)

- **Aufgabe:** Aufgabe 1 (Angaben, Auswahlmöglichkeiten, Begründung, Quelle, Pflege)
- **Genutztes Tool:** Gemini App (Brainstorming)
- **Wofür genutzt:** Brainstorming und Strukturierung der neuen Spalten für das DHC-Mitglieder-Sheet (inkl. Checkbox-Idee „Daten bestätigt“ + Zeitstempel, feste Skill-Liste, Mobilitätshierarchie und Google-Forms-Pflegeweg).
- **Getroffene Annahmen & Designentscheidungen:**
  - Bestehende Stammdaten (*Vorname, Nachname, E-Mail, Telefon, Status, Titel, Eintrittsdaten*) bleiben unverändert erhalten.
  - **1. Fähigkeiten / Kenntnisse:** Feste Mehrfachauswahl (10 Einträge, kein Freitext), direkt ausgerichtet an den drei DHC-Kernleistungen (*Konzept*, *Umsetzung*, *Workshop*). Erstbefüllung aus dem Bewerberprofil, Aktualisierung zum Semesterstart durch das Mitglied.
  - **2. Verfügbare Stunden pro Woche:** Ganze Zahlen `0`–`15` via wöchentlicher Google-Forms-Abfrage (bei Nicht-Ausfüllen bleibt der letzte Wert erhalten).
  - **3. Gesperrte Zeiträume:** Zwei Datumsspalten (`Gesperrt von`, `Gesperrt bis`) bewusst **ohne Grund** aus Datenschutzgründen.
  - **4. Anzahl laufende Projekte:** Dropdown (`0`, `1`, `2`, `3+`) mit interner Obergrenze zur fairen Lastverteilung; Pflege durch Mitglied/Vorstand bei Projektstart/-ende.
  - **5. Bevorzugter Aufgaben-/Leistungsbereich:** Dropdown (`Konzept`, `Umsetzung`, `Workshop`) zur Trennung von *Können* und *Wollen*.
  - **6. Mobilität / Präsenz:** 3-stufiges hierarchisches Dropdown (`Remote` [1] < `Vor Ort (ÖPNV)` [2] < `Vor Ort (PKW o. ä.)` [3]), intern numerisch vergleichbar ($\text{Mitglied} \ge \text{Anforderung}$).
  - **7. Projektbereitschaft:** Freitext für aktuelle Motivation/Prioritäten (reine Zusatzinfo).
  - **8. Zuletzt aktualisiert / Zeitstempel & 9. Daten bestätigt (Checkbox):** Automatische Aktualisierung via `onEdit` / `onFormSubmit`, Möglichkeit zur Bestätigung ohne Dummy-Änderungen sowie manueller Semester-Reset (`FALSCH` ohne Überschreiben des Zeitstempels) durch den Vorstand.
- **Was ich am Ergebnis geändert habe:** Spezifikation in `mitglieder_sheet_spezifikation.md` als verbindliche Grundlage für Matching-Logik (Aufgabe 2) und Tool-Umsetzung (Aufgabe 3) festgehalten.

---

## Aufgabe 2: Die Regeln für den Vorschlag

### Schritt 2.1: Zweistufige Matching- & Bewertungslogik definieren (`matching_logik_aufgabe.md`)

- **Aufgabe:** Aufgabe 2 (Muss/Kann, Punkteschema, Auslastung, Gleichstand/Lücken)
- **Genutztes Tool:** Gemini App (Brainstorming)
- **Wofür genutzt:** Brainstorming der zweistufigen Filter- und Punkteregeln (Phase I Ausschlusskriterien, Phase II Punkteschema, Auslastungsmalus bei 2 Projekten, Tie-Breaker).
- **Getroffene Annahmen & Designentscheidungen:**
  - **Phase I – Direkter Ausschluss (5 Muss-Kriterien):**
    1. *Gesperrter Zeitraum aktiv* (mind. 1 Tag Überschneidung zwischen `Gesperrt von`–`Gesperrt bis` und Anfrage `Start`–`Ende`).
    2. *Status (Inaktiv / Ausgetreten)* (im ersten Entwurf: Spalte `Austritt am` ist nicht leer; später auf die 45-Tage-Regel verfeinert, siehe Schritt 3.2).
    3. *Verfügbare Stunden zu gering* ($\text{Stunden}_{\text{Mitglied}} < \text{Stunden}_{\text{Anfrage}}$).
    4. *Laufende Projekte (Obergrenze)* (`3+` laufende Projekte).
    5. *Mobilität nicht ausreichend* ($\text{Stufe}_{\text{Mitglied}} < \text{Stufe}_{\text{Anfrage}}$ gemäß 3-Stufen-Hierarchie).
  - **Phase II – Kann-Kriterien & Punkte-Logik (Startwert 0 Punkte):**
    - Passende Fähigkeiten: **+3** pro übereinstimmender gesuchter Fähigkeit.
    - Bevorzugter Leistungsbereich: **+2** bei exakter Übereinstimmung (`Konzept` / `Umsetzung` / `Workshop`).
    - Auslastung: **+2** bei `0` Projekten, **0** bei `1` Projekt, **-3** bei `2` Projekten (+ Hinweistext).
    - Zeitpuffer: **+1** bei mindestens $2$ Std./Woche mehr frei als gefordert ($\text{Stunden}_{\text{Mitglied}} \ge \text{Stunden}_{\text{Anfrage}} + 2$).
    - Veraltete Daten: **-1** wenn `Daten bestätigt` = `FALSCH` oder `Zuletzt aktualisiert` älter als 90 Tage.
    - `Projektbereitschaft` (Freitext) ergibt **0 Punkte** und wird nur informativ angezeigt.
  - **Sortierung & Tie-Breaker:** Absteigend nach Gesamtpunkten; bei Gleichstand entscheiden: (1) mehr passende Fähigkeiten, (2) weniger laufende Projekte, (3) mehr verfügbare Stunden pro Woche, (4) alphabetisch nach Nachname (A–Z).
  - **Ausgabe & Engpass-Erkennung:** Jede Zeile erhält einen automatisch generierten Begründungssatz (passende/fehlende Skills, Auslastungs-/Aktualitätshinweise). Bei zu wenigen verfügbaren Personen wird die Liste **nicht** mit ausgeschlossenen Mitgliedern aufgefüllt, sondern eine deutliche Engpass-Warnmeldung inkl. Zählung der Ausgeschlossenen ausgegeben.
  - **Verifikation:** Anhand einer Beispiel-Anfrage (`Umsetzung`, `KI-Tools und Prompting` + `Datenanalyse`, 5 Std./Woche, `Remote`) mit zwei fiktiven Mitgliedern (11 Punkte vs. -1 Punkt) von Hand nachgerechnet.
- **Was ich am Ergebnis geändert habe:** Strikte Transparenz ohne versteckte Gewichtungen oder Blackbox-Algorithmen festgelegt; `Projektbereitschaft` bewusst aus dem Scoring herausgehalten.

---

## Aufgabe 3: Das Werkzeug bauen

### Schritt 3.1: Datenmodell & Testdaten (15 Mitglieder, 3 Bewerberprofile, 3 Testanfragen)

- **Aufgabe:** Aufgabe 3 (Tabelle Mitglieder, Vom Profil ins Sheet, Tabelle Anfragen)
- **Genutztes Tool:** Antigravity
- **Wofür genutzt:** Erstellung von `Setup.gs` mit 15 erfundenen Mitgliedern, 3 Testanfragen (`ANF-01` bis `ANF-03`) und 3 Bewerberprofilen (`Testdaten_Uebersicht.md`) inklusive Datenvalidierungen, Checkboxen und Formatierung.
- **Getroffene Annahmen:** Projektzeiträume im Januar/Februar 2027 (inkl. Klausurphase Anfang/Mitte Februar); relative Zeitstempel (`daysAgo_()`), damit der 90-Tage-Aktualitätscheck unabhängig vom Testdatum funktioniert.
- **Was ich am Ergebnis geändert habe:** Testdaten und Zeitstempel so angepasst, dass alle Engpass-, Mobilitäts-, Sperrzeit- und Veraltungsfälle realistisch ausgelöst werden.

### Schritt 3.2: Apps Script & GitHub-Repo

- **Aufgabe:** Aufgabe 3 (Vorschlag-Logik, Menüpunkt/Knopf, Code auf GitHub, Test der 3 Anfragen)
- **Genutztes Tool:** Antigravity, Claude Code (README, Screenshots), Google Sheets / Apps Script
- **Wofür genutzt:** Implementierung von `Matching.gs` (Menüpunkt „DHC Projektbesetzung“, `onEdit`-Zeitstempel, `startSemesterCheck`, Phase-I/II-Matching, Tie-Breaker, Engpass-Banner) sowie Erstellung der Übernahme-Anleitung. Die endgültige `README.md` (visuelle Gestaltung, Mermaid-Ablaufdiagramm, Screenshots aus einem Testdurchlauf im Sheet, Abschnitt „Selbst ausprobieren“) entstand mit Claude Code; die Screenshots habe ich vor der Veröffentlichung geschwärzt (Sheet-Titel, Profilbild).
- **Was ich am Ergebnis geändert habe:**
  - Nach Sichtung der ersten Sheet-Screenshots Zelle `A1:B1` zusammengeführt (abgeschnittenes Label behoben), Mehrfach-Ausschlussgründe im Banner gekennzeichnet, Qualitäts-Engpass-Prüfung auf `< 50 %` passende Skills geschärft und Reserve-Zeilen ohne passende Skills optisch ausgegraut.
  - Austrittsregel auf eigenen Wunsch verfeinert: Aktive Mitglieder mit künftigem `Austritt am`-Datum werden nicht pauschal ausgeschlossen, sondern nur, wenn der Austritt vor Projektende liegt oder ab Projektstart weniger als **45 Tage (1,5 Monate)** Vorlauf bleiben; ansonsten erscheinen sie mit Austrittshinweis im Vorschlag.

---

## Aufgabe 4: Grenzen

### Schritt 4.1: Datenschutz, Risiken & menschliche Prüfung

- **Aufgabe:** Aufgabe 4 (Sichtbarkeit/Zugriffsrechte, 2 Risiken + Gegenmaßnahmen, Vorstands-Check)
- **Genutztes Tool:** Gemini App (Brainstorming)
- **Wofür genutzt:** Brainstorming zu Zugriffsrechten (Google Forms statt direktem Sheet-Zugriff für Mitglieder), Risiken (veraltete Daten, einseitige Besetzung) und Gegenmaßnahmen.
- **Getroffene Annahmen:** Hauptsheet liegt nur bei Vorstand und Personal-Ressort; Mitglieder pflegen ihre Angaben über ein verknüpftes Google Formular mit Pflicht-Checkbox „Daten sind aktuell“.
- **Was ich am Ergebnis geändert habe:** Eigene Ausarbeitung in handschriftlichen Notizen (`DHC Anwärter.pdf`, nicht im Repo enthalten); Punkt 4.3 als konkrete 8-Punkte-Vorstands-Checkliste ausgearbeitet.
