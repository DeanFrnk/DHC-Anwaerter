# DHC Projektbesetzung – Matching- & Bewertungslogik (Aufgabe 2)

**Kontext-Hinweis für KI-Agenten & Entwickler:**
Dieses Dokument definiert die verbindliche Berechnungs- und Filterlogik für das Google-Sheets-Werkzeug (Apps Script) zur Projektbesetzung bei DHC. Die Logik muss im Code **eins zu eins** so implementiert werden, dass jede Rangliste und jeder Punktwert jederzeit transparent und **von Menschenhand nachgerechnet** werden kann. Es dürfen keine versteckten Gewichtungen, Blackbox-Algorithmen oder nicht dokumentierte Sonderregeln eingebaut werden.

---

## Überblick: Zweistufiger Matching-Prozess

Die Bewertung aller Mitglieder für eine ausgewählte Kundenanfrage erfolgt strikt in zwei aufeinanderfolgenden Phasen:

1. **Phase I – Direkter Ausschluss (Muss-Kriterien):** Harte Filterung. Wer mindestens ein Ausschlusskriterium erfüllt, scheidet sofort aus und erscheint nicht in der Vorschlagsliste.
2. **Phase II – Punkte-Logik (Kann-Kriterien):** Alle Mitglieder, die Phase I überstehen, starten bei exakt **0 Punkten**. Anschließend werden anhand der festen Bewertungstabelle ganze Punkte addiert oder abgezogen.

---

## Phase I: Direkter Ausschluss (Muss-Kriterien)

Ein Mitglied wird **sofort ausgeschlossen**, wenn **mindestens eine** der folgenden Bedingungen zutrifft:

| # | Kriterium | Ausschluss-Bedingung (Logik für das Script) | Bezug zu den Sheet-Spalten |
| :--- | :--- | :--- | :--- |
| 1 | **Gesperrter Zeitraum aktiv** | Der gesperrte Zeitraum des Mitglieds (`Gesperrt von` bis `Gesperrt bis`) überschneidet sich um mindestens einen Tag mit dem angefragten Projektzeitraum (`Start` bis `Ende`). | `Gesperrt von`, `Gesperrt bis` vs. Anfrage `Start`, `Ende` |
| 2 | **Status (Inaktiv / Ausgetreten)** | Das Mitglied ist nicht mehr aktiv (`Status` $\ne$ `Mitglied`/`Anwärter`, z. B. `Ausgetreten`). Ist bei einem aktiven Mitglied bereits ein künftiges `Austritt am`-Datum eingetragen, wird geprüft: Liegt der Austritt vor Projektende (`Ende`) **oder** verbleiben ab Projektstart (`Start`) weniger als **45 Tage (1,5 Monate)**, erfolgt der Ausschluss. Bei ausreichendem Zeitraum ($\ge 45$ Tage und nach Projektende) bleibt das Mitglied im Vorschlag, erhält aber einen Austrittshinweis. | `Status`, `Austritt am` vs. Anfrage `Start`, `Ende` |
| 3 | **Verfügbare Stunden zu gering** | Die wöchentlich verfügbaren Stunden des Mitglieds sind kleiner als der geforderte Bedarf der Anfrage ($\text{Stunden}_{\text{Mitglied}} < \text{Stunden}_{\text{Anfrage}}$). | `Verfügbare Stunden pro Woche` vs. Anfrage `Stunden pro Woche` |
| 4 | **Laufende Projekte (Obergrenze)** | Das Mitglied hat die interne Obergrenze an parallelen Projekten erreicht (Obergrenze: **3 oder mehr laufende Projekte**, also `3+`). | `Anzahl laufende Projekte` |
| 5 | **Mobilität nicht ausreichend** | Die Anfrage verlangt eine höhere Präsenzstufe als das Mitglied anbietet (z. B. Anfrage verlangt `ÖPNV` oder `Auto`, beim Mitglied steht aber `Remote`). Hierarchie-Regel: `Remote` ($1$) $<$ `Vor Ort (ÖPNV)` ($2$) $<$ `Vor Ort (PKW o. ä.)` ($3$). Ausschluss bei $\text{Stufe}_{\text{Mitglied}} < \text{Stufe}_{\text{Anfrage}}$. | `Mobilität / Präsenz` vs. Anfrage `Mobilität` |

*Hinweis für das Script:* Ausgeschlossene Personen sollten intern mitgezählt werden, um bei einem Engpass (siehe Abschnitt „Sonderfälle & Hinweise“) eine aussagekräftige Warnmeldung ausgeben zu können.

---

## Phase II: Kann-Kriterien & Punkte-Logik

Alle Mitglieder, die Phase I erfolgreich überstehen, starten mit einem Basiswert von **0 Punkten**.
Die Gesamtpunktzahl berechnet sich durch einfache Addition/Subtraktion der folgenden Kriterien:

| Kriterium | Regel / Bedingung | Punkte |
| :--- | :--- | :---: |
| **Passende Fähigkeiten** | Pro übereinstimmender gesuchter Fähigkeit aus der Anfrage | **+3** |
| **Bevorzugter Leistungsbereich** | Passt exakt zur angefragten Leistung (`Konzept` / `Umsetzung` / `Workshop`) | **+2** |
| **Auslastung (0 Projekte)** | Aktuell in keinem laufenden Projekt | **+2** |
| **Auslastung (1 Projekt)** | Aktuell in einem laufenden Projekt | **0** |
| **Auslastung (2 Projekte)** | Aktuell in zwei laufenden Projekten *(starker Malus + Hinweistext ausgeben)* | **-3** |
| **Zeitpuffer** | Mindestens $2$ Std./Woche mehr frei als gefordert ($\text{Stunden}_{\text{Mitglied}} \ge \text{Stunden}_{\text{Anfrage}} + 2$) | **+1** |
| **Veraltete Daten** | Checkbox `Daten bestätigt` ist `FALSCH` **oder** Zeitstempel `Zuletzt aktualisiert` ist älter als $90$ Tage | **-1** |

### Formel zur manuellen Nachberechnung
$$\text{Gesamtpunkte} = 0 + (n_{\text{Skills}} \cdot 3) + P_{\text{Bereich}} + P_{\text{Auslastung}} + P_{\text{Zeitpuffer}} + P_{\text{Aktualität}}$$

*Hinweis zum Feld „Projektbereitschaft“:* Da dieses Feld ein Freitext ist, fließt es **nicht** in die Punkteberechnung ein (0 Punkte). Es wird in der Ergebnisliste lediglich als Zusatzinformation angezeigt.

---

## Sortierung, Sonderfälle & Ausgabe-Regeln

Damit das Programm deterministisch arbeitet und die Ergebnisse für den Vorstand sofort nutzbar sind, gelten folgende Regeln für die Ausgabe der Rangliste:

1. **Sortierung & Gleichstand (Tie-Breaker):**
   Primär wird absteigend nach **Gesamtpunkten** sortiert. Bei exakt gleicher Punktzahl entscheidet folgende feste Reihenfolge:
   1. Mehr übereinstimmende Fähigkeiten ($n_{\text{Skills}}$ absteigend)
   2. Weniger laufende Projekte (aufsteigend)
   3. Mehr verfügbare Stunden pro Woche (absteigend)
   4. Alphabetisch nach Nachname (A–Z)

2. **Begründungstext pro Person:**
   Jede Zeile der Rangliste muss einen kurzen, automatisch generierten Begründungssatz enthalten, aus dem der Vorstand direkt ablesen kann, warum die Person dort steht – inklusive etwaiger Warnhinweise:
   * Passende und ggf. fehlende Fähigkeiten (z. B. *„passt bei Datenanalyse; es fehlt: KI-Tools“*)
   * Hinweis bei 2 laufenden Projekten (z. B. *„bereits in 2 Projekten“*)
   * Hinweis bei geplantem Austritt (z. B. *„Hinweis: geplanter Austritt am YYYY-MM-DD“*)
   * Hinweis bei veralteten Daten (z. B. *„Daten unbestätigt / älter als 90 Tage“*)

3. **Engpass-Erkennung (zu wenige verfügbare Personen):**
   Bleiben nach Phase I weniger Personen übrig, als in der Anfrage gesucht werden (z. B. in der Klausurphase), darf das Script die Liste **nicht** stillschweigend mit ausgeschlossenen Personen auffüllen. Stattdessen muss oben in der Ausgabe eine deutliche Warnmeldung erscheinen (z. B. *„ENGPASS: Nur 1 von 3 gesuchten Personen verfügbar (X wegen Sperrzeit/Kapazität ausgeschlossen).“*).

   **Qualitäts-Hinweis (gelbes Banner `ENGPASS-HINWEIS`):** Sind genug Personen verfügbar, gibt es unter den Top-N (gesuchte Personenzahl) aber Personen mit weniger als **50 %** der gesuchten Fähigkeiten, mit **2** laufenden Projekten oder mit veralteten/unbestätigten Daten, zeigt das Script ebenfalls oben eine Warnung. Bei genug passenden Personen erscheint ein grünes `OK`-Banner.

---

## Verifikationsbeispiel (Zum Nachrechnen von Hand)

**Beispiel-Anfrage:**
* **Leistung:** `Umsetzung`
* **Gesuchte Fähigkeiten:** `KI-Tools und Prompting`, `Datenanalyse`
* **Stunden pro Woche:** $5$ Std.
* **Mobilität:** `Remote` (Stufe 1)
* **Zeitraum:** 01.02.2027 – 28.02.2027

**Bewertung von zwei fiktiven Mitgliedern (beide haben Phase I überstanden):**

* **Mitglied A:**
  * Fähigkeiten: beherrscht beide gesuchten Skills ($2 \cdot (+3) = +6$)
  * Leistungsbereich: `Umsetzung` (passt exakt $\rightarrow +2$)
  * Auslastung: $0$ laufende Projekte ($\rightarrow +2$)
  * Zeitpuffer: $8$ Std./Woche frei ($8 \ge 5 + 2 \rightarrow +1$)
  * Datenaktualität: `Daten bestätigt` = `WAHR`, Zeitstempel aktuell ($\rightarrow 0$)
  * **Ergebnis:** $0 + 6 + 2 + 2 + 1 + 0 = \mathbf{11\text{ Punkte}}$

* **Mitglied B:**
  * Fähigkeiten: beherrscht nur `KI-Tools und Prompting` ($1 \cdot (+3) = +3$)
  * Leistungsbereich: `Konzept` (passt nicht $\rightarrow 0$)
  * Auslastung: $2$ laufende Projekte ($\rightarrow -3$ + Hinweis)
  * Zeitpuffer: $5$ Std./Woche frei ($5 < 5 + 2 \rightarrow 0$)
  * Datenaktualität: `Daten bestätigt` = `FALSCH` ($\rightarrow -1$ + Hinweis)
  * **Ergebnis:** $0 + 3 + 0 - 3 + 0 - 1 = \mathbf{-1\text{ Punkt}}$ *(Hinweise: es fehlt Datenanalyse; bereits in 2 Projekten; Daten veraltet/unbestätigt)*