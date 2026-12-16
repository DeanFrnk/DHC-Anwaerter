# Hinzuzufügende Spalten für das DHC Mitglieder-Google-Sheet

> **Kontext-Hinweis für KI-Agenten & Coding-Modelle:**  
> Dieses Dokument beschreibt **ausschließlich die neu hinzuzufügenden Spalten** für das bestehende DHC-Mitglieder-Sheet (bestehende Stammdaten wie *Vorname, Nachname, E-Mail, Telefon, Status, Titel, Eintrittsdaten* bleiben unberührt und werden hier nicht erneut definiert).  
> Ziel dieses Dokuments ist es, die fachliche Struktur, die zugrundeliegenden Gedankengänge, die Datenvalidierungen sowie die automatisierte Pflege-Logik (Google Apps Script / Google Forms) als verbindliche Spezifikation für die spätere App- und Script-Entwicklung bereitzustellen.

---

## Übersicht der neuen Spalten

| # | Spaltenname | Datentyp / Eingabeart | Quelle | Pflege / Aktualisierung |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Fähigkeiten / Kenntnisse** | Feste Mehrfachauswahl (10 Einträge) | Bewerberprofil (Erstbefüllung), danach Mitglied | Zu jedem Semesterstart durch das Mitglied |
| 2 | **Verfügbare Stunden pro Woche** | Ganze Zahl (`0` bis `15`) | Mitglied | Wöchentliche Abfrage via Google Forms (alter Wert bleibt bei Nicht-Bearbeitung erhalten) |
| 3 | **Gesperrte Zeiträume** | Zwei Datumsspalten (`Gesperrt von`, `Gesperrt bis`) – ohne Grund | Mitglied | Wie Zeitaufwand (Google Forms) |
| 4 | **Anzahl laufende Projekte** | Dropdown (mit interner Obergrenze, z. B. `0`, `1`, `2`, `3+`) | Mitglied / Vorstand | Immer bei Projektstart / fertigen Projekten |
| 5 | **Bevorzugter Aufgaben-/Leistungsbereich** | Dropdown (`Konzept`, `Umsetzung`, `Workshop`) | Mitglied | Beliebig änderbar (idealerweise vor neuen Projekten) |
| 6 | **Mobilität / Präsenz** | Hierarchisches Dropdown (3 Stufen) | Mitglied | Nach Belieben |
| 7 | **Projektbereitschaft** | Freitext | Mitglied | Nach Belieben |
| 8 | **Zuletzt aktualisiert / Zeitstempel** | Datum + Uhrzeit (Timestamp) | System | Automatisch bei Zeilenänderung (`onEdit` / `onFormSubmit`) |
| 9 | **Daten bestätigt** | Checkbox (`WAHR` / `FALSCH`) | System / Mitglied / Vorstand | Automatisch via `onEdit` + manueller Semester-Reset durch Vorstand |

---

## Detaillierte Spaltenspezifikation & Gedankengang

### 1. Fähigkeiten / Kenntnisse
* **Auswahl:** Feste Mehrfachauswahl (10 Einträge, kein Freitext), direkt ausgerichtet an den drei Kernleistungen von DHC:
  * **Konzept:**
    * `Prozessanalyse / Konzeption`
    * `Kundengespräch / Bestandsaufnahme`
    * `Versiert in verschiedenen Tools und Ideen`
  * **Umsetzung:**
    * `KI-Tools und Prompting`
    * `Teamleitung / Aufgabenverteilung`
    * `Datenanalyse`
    * `Sicherheit und Datenschutz`
  * **Workshop:**
    * `Kundenkommunikation`
    * `Präsentation und kommunikativ`
    * `Soziale Kompetenz`
* **Warum (Gedankengang):** Fähigkeiten, die sich direkt am Arbeitskonzept und den Leistungen von DHC orientieren, machen die fachliche Zuteilung zu konkreten Kundenanfragen deutlich einfacher und treffsicherer.
* **Quelle:** Erstbefüllung nach Einstellung aus dem Bewerberprofil (Freitext-Informationen aus Lebenslauf/Profil werden nach fester Regel in diese Auswahlliste übersetzt).
* **Pflege:** Das Mitglied kann zu jedem Semesterstart seine Fähigkeiten selbstständig aktualisieren.

---

### 2. Verfügbare Stunden pro Woche
* **Auswahl:** Feste ganze Zahlen von `0` bis `15` (Datenvalidierung).
* **Warum (Gedankengang):** Dient der Sicherstellung, dass vorgeschlagene Mitglieder je nach Projektumfang auch wirklich genügend wöchentliche Kapazität haben.
* **Quelle:** Direkt vom Mitglied.
* **Pflege:** Wöchentliche Abfrage über Google Forms. **Wichtige Logik:** Wenn ein Mitglied das Formular nicht erneut ausfüllt, bleibt der zuletzt eingetragene Wert unverändert erhalten.

---

### 3. Gesperrte Zeiträume
* **Auswahl:** Zwei feste Datumsspalten in der Tabelle: `Gesperrt von` und `Gesperrt bis`.
* **Datenschutz-Entscheidung:** Bewusst **ohne Angabe eines Grundes** (z. B. kein Feld für „Klausur“ oder „Urlaub“). Für das Matching zählt ausschließlich die Nicht-Verfügbarkeit, nicht der private Grund.
* **Warum (Gedankengang):** Hartes Ausschlusskriterium – ein Mitglied kommt für ein Projekt in diesem Zeitraum gar nicht in Frage.
* **Quelle & Pflege:** Identisch zu den verfügbaren Stunden (direkt vom Mitglied über Google Forms).

---

### 4. Anzahl laufende Projekte
* **Auswahl:** Dropdown-Menü mit einer intern festgelegten Obergrenze (z. B. `0`, `1`, `2`, `3+`).
* **Warum (Gedankengang):** Verhindert, dass einzelne Mitglieder mit zu vielen parallelen Projekten überladen werden, und sorgt für eine faire Verteilung.
* **Quelle:** Mitglied / Vorstand.
* **Pflege:** Muss bei fertigen (sowie neu gestarteten) Projekten immer aktualisiert werden.

---

### 5. Bevorzugter Aufgaben-/Leistungsbereich
* **Auswahl:** Dropdown aus den drei DHC-Kernbereichen:
  * `Konzept`
  * `Umsetzung`
  * `Workshop`
* **Warum (Gedankengang):** Nicht jedes Mitglied, das bestimmte fachliche Skills besitzt, möchte auch ausschließlich Aufgaben in diesem Bereich übernehmen. Das Feld trennt *Können* von *Wollen*.
* **Quelle:** Direkt vom Mitglied.
* **Pflege:** Beliebig änderbar (am besten immer vor neuen Projekten).

---

### 6. Mobilität / Präsenz
* **Auswahl:** 3-stufiges Dropdown nach dem **Hierarchie-Prinzip** (jede höhere Stufe schließt die darunterliegenden automatisch mit ein):
  1. `Remote` (Stufe 1)
  2. `Vor Ort (ÖPNV)` (Stufe 1 + 2)
  3. `Vor Ort (PKW o. ä.)` (Stufe 1 + 2 + 3)
* **Warum (Gedankengang):**
  * **1. Remote:** Nur online via Teams für Projektarbeit verfügbar.
  * **1.+2. ÖPNV:** Innerhalb von Düsseldorf (vor allem Hotspots) gut erreichbar, zu weit außerhalb jedoch nicht (kann zusätzlich auch Remote).
  * **1.+2.+3. Auto:** Flexibel auch an abgelegenen Standorten einsetzbar (kann zusätzlich auch ÖPNV-Standorte und Remote).
* **Implementierungshinweis für Matching:** Intern als numerische Stufen (`1`, `2`, `3`) vergleichbar (`Mitglied >= Anforderung`).
* **Quelle:** Direkt vom Mitglied.
* **Pflege:** Nach Belieben änderbar.

---

### 7. Projektbereitschaft
* **Auswahl:** Freitext.
* **Warum (Gedankengang):** Ein wichtiges Detail, das die aktuelle persönliche Motivation und Prioritätenlage abbildet – z. B. ob jemand gerade *„aktiv auf der Suche nach einem Projekt“* ist oder *„andere Prioritäten hat und nur im Notfall einspringen würde“*.
* **Quelle:** Direkt vom Mitglied.
* **Pflege:** Nach Belieben.

---

### 8. Zuletzt aktualisiert / Zeitstempel
* **Auswahl:** Datum + Uhrzeit (Timestamp).
* **Warum (Gedankengang):** Schafft Transparenz und Sicherheit darüber, ob die Angaben eines Mitglieds noch aktuell oder potenziell veraltet sind.
* **Quelle:** System (automatisch).
* **Pflege:** Wird automatisch aktualisiert, sobald eine Zeile bearbeitet wird (`onEdit` / `onFormSubmit`).

---

### 9. Checkbox „Daten bestätigt“ (Daten noch aktuell)
* **Auswahl:** Checkbox (`WAHR` / `FALSCH`), platziert direkt neben `Zuletzt aktualisiert`.
* **Warum (Gedankengang):** Löst das Problem automatischer Zeitstempel, bei denen Mitglieder bestraft würden, wenn sie schlicht nichts ändern müssen. So lässt sich die Aktualität bestätigen, ohne unnötige Dummy-Änderungen an den Daten vorzunehmen.
* **Quelle & Pflege (Apps-Script-Spezifikation für `onEdit` & Menü-Trigger):**
  * **Fall A – Mitglied ändert seine Daten:** Das Script trägt automatisch das aktuelle Datum/Uhrzeit in `Zuletzt aktualisiert` ein und setzt die Checkbox `Daten bestätigt` auf `WAHR`.
  * **Fall B – Mitglied hat nichts zu ändern, setzt aber den Haken:** Das Script erkennt den Klick auf die Checkbox, aktualisiert `Zuletzt aktualisiert` auf heute und lässt den Haken auf `WAHR`.
  * **Fall C – Semester-Reset durch den Vorstand:** Über einen benutzerdefinierten Menüpunkt (z. B. *„Semester-Check starten“*) setzt das Script die Checkbox `Daten bestätigt` bei **allen** Mitgliedern auf `FALSCH`, **ohne** den Zeitstempel in `Zuletzt aktualisiert` zu überschreiben. Der Vorstand sieht dadurch sofort, wer für das neue Semester bereits rückgemeldet hat und wer noch fehlt.