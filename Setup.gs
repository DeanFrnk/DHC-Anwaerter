/**
 * DHC Projektbesetzung – Google Sheets Setup-Script
 *
 * Erstellt und formatiert automatisch die drei Tabellenblätter:
 *   1. "Mitglieder" (15 Testmitglieder, Checkboxen, Datums-/Zeitstempelformate, Dropdowns)
 *   2. "Anfragen"   (3 Testanfragen, Datumsformate, Dropdowns)
 *   3. "Vorschlag"  (Vorbereitetes Ausgabeblatt mit Engpass-Banner und Kopfzeile ab Zeile 4)
 *
 * Kurzanleitung für Google Sheets:
 *   1. Neues Google Sheet öffnen (sheets.new)
 *   2. Menü: Erweiterungen -> Apps Script
 *   3. Vorhandenen Beispielcode löschen und dieses Script komplett einfügen
 *   4. Speichern (Strg+S / Cmd+S)
 *   5. Oben in der Funktionsauswahl "setupDhcSpreadsheet" wählen und auf "Ausführen" klicken
 *   6. Beim ersten Mal die Google-Berechtigung bestätigen (Erweitert -> Zu Projekt wechseln -> Zulassen)
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('DHC Projektbesetzung')
    .addItem('Vorschlag für Anfrage erstellen', 'createProposal')
    .addSeparator()
    .addItem('Semester-Check starten (Bestätigungen zurücksetzen)', 'startSemesterCheck')
    .addSeparator()
    .addItem('Tabellenblätter einrichten / zurücksetzen', 'setupDhcSpreadsheet')
    .addToUi();
}

function setupDhcSpreadsheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  setupMitgliederSheet_(ss);
  setupAnfragenSheet_(ss);
  setupVorschlagSheet_(ss);

  // Standard-Leertabellenblatt entfernen, falls noch vorhanden und leer
  ['Tabellenblatt1', 'Sheet1'].forEach(function (defaultName) {
    const defaultSheet = ss.getSheetByName(defaultName);
    if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
      ss.deleteSheet(defaultSheet);
    }
  });

  ss.setActiveSheet(ss.getSheetByName('Mitglieder'));
  SpreadsheetApp.flush();
}

/**
 * Hilfsfunktion: Tabellenblatt holen oder neu anlegen und komplett zurücksetzen.
 */
function getOrResetSheet_(ss, name) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  } else {
    sheet.clear();
    sheet.clearConditionalFormatRules();
    const range = sheet.getRange(1, 1, sheet.getMaxRows(), sheet.getMaxColumns());
    range.clearDataValidations();
    range.breakApart();
  }
  return sheet;
}

/**
 * Hilfsfunktion: Lokales Datum (YYYY, M, D) ohne Zeitzonen-Verschiebung.
 */
function d_(year, month, day) {
  return new Date(year, month - 1, day);
}

/**
 * Hilfsfunktion: Lokales Datum mit Uhrzeit.
 */
function dt_(year, month, day, hour, minute, second) {
  return new Date(year, month - 1, day, hour, minute, second);
}

/**
 * Hilfsfunktion: Zeitstempel relativ zum heutigen Datum (damit der 90-Tage-Check
 * in den Testdaten unabhängig vom Ausführungsdatum zuverlässig funktioniert).
 */
function daysAgo_(days, hour, minute) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour || 10, minute || 0, 0);
}

/**
 * Tab 1: Mitglieder
 */
function setupMitgliederSheet_(ss) {
  const sheet = getOrResetSheet_(ss, 'Mitglieder');

  const headers = [
    'Vorname',
    'Nachname',
    'E-Mail',
    'Telefon',
    'Status',
    'Titel (Vorstand)',
    'Willkommen-Mail am',
    'Anwärter seit',
    'Mitglied seit',
    'Austritt am',
    'Fähigkeiten / Kenntnisse',
    'Verfügbare Stunden pro Woche',
    'Gesperrt von',
    'Gesperrt bis',
    'Anzahl laufende Projekte',
    'Bevorzugter Aufgaben-/Leistungsbereich',
    'Mobilität / Präsenz',
    'Projektbereitschaft',
    'Zuletzt aktualisiert',
    'Daten bestätigt'
  ];

  const rows = [
    [
      'Lea', 'Becker', 'lea.becker@dhc-beispiel.de', '0151-00001001', 'Mitglied', '',
      d_(2025, 4, 2), d_(2025, 4, 10), d_(2025, 7, 1), '',
      'Prozessanalyse / Konzeption; Kundengespräch / Bestandsaufnahme; Datenanalyse',
      8, '', '', 0, 'Konzept', 'Vor Ort (PKW o. ä.)',
      'Aktiv auf Projektsuche ab Januar', daysAgo_(5, 11, 15), true
    ],
    [
      'Jonas', 'Weber', 'jonas.weber@dhc-beispiel.de', '0151-00001002', 'Mitglied', 'Ressortleitung IT',
      d_(2024, 10, 5), d_(2024, 10, 12), d_(2025, 1, 15), '',
      'KI-Tools und Prompting; Teamleitung / Aufgabenverteilung; Sicherheit und Datenschutz; Versiert in verschiedenen Tools und Ideen',
      12, d_(2027, 2, 1), d_(2027, 2, 14), 1, 'Umsetzung', 'Vor Ort (PKW o. ä.)',
      'Gerne bei spannenden KI-Umsetzungen dabei, Anfang Februar aber gesperrt', daysAgo_(4, 9, 40), true
    ],
    [
      'Mira', 'Hoffmann', 'mira.hoffmann@dhc-beispiel.de', '0151-00001003', 'Mitglied', '',
      d_(2025, 4, 3), d_(2025, 4, 10), d_(2025, 7, 1), '',
      'Prozessanalyse / Konzeption; Präsentation und kommunikativ; Kundenkommunikation; Soziale Kompetenz',
      8, '', '', 1, 'Workshop', 'Vor Ort (PKW o. ä.)',
      'Workshop-Moderation und Kundenkontakt machen mir am meisten Spaß', daysAgo_(6, 18, 5), true
    ],
    [
      'Tim', 'Schäfer', 'tim.schaefer@dhc-beispiel.de', '0151-00001004', 'Mitglied', '',
      d_(2025, 10, 1), d_(2025, 10, 10), d_(2026, 1, 15), '',
      'Präsentation und kommunikativ; Kundenkommunikation; Soziale Kompetenz; Teamleitung / Aufgabenverteilung',
      6, '', '', 0, 'Workshop', 'Vor Ort (PKW o. ä.)',
      'Suche mein nächstes Workshop- oder Beratungsprojekt', daysAgo_(3, 10, 20), true
    ],
    [
      'Sofia', 'Klein', 'sofia.klein@dhc-beispiel.de', '0151-00001005', 'Anwärter', '',
      d_(2026, 10, 4), d_(2026, 10, 15), '', '',
      'Kundengespräch / Bestandsaufnahme; Datenanalyse; KI-Tools und Prompting',
      6, '', '', 0, 'Konzept', 'Vor Ort (ÖPNV)',
      'Motiviert für mein erstes DHC-Projekt, bevorzugt im Bereich Konzept', daysAgo_(7, 16, 0), true
    ],
    [
      'Lukas', 'Wagner', 'lukas.wagner@dhc-beispiel.de', '0151-00001006', 'Mitglied', '',
      d_(2025, 4, 5), d_(2025, 4, 12), d_(2025, 7, 1), '',
      'Versiert in verschiedenen Tools und Ideen; KI-Tools und Prompting; Datenanalyse; Sicherheit und Datenschutz',
      10, '', '', 0, 'Umsetzung', 'Remote',
      'Habe ab Januar viel Kapazität für Prototypen und Tool-Umsetzungen', daysAgo_(4, 14, 12), true
    ],
    [
      'Hannah', 'Richter', 'hannah.richter@dhc-beispiel.de', '0151-00001007', 'Mitglied', 'Ressortleitung Personal',
      d_(2024, 10, 1), d_(2024, 10, 10), d_(2025, 1, 15), '',
      'Prozessanalyse / Konzeption; Präsentation und kommunikativ; Soziale Kompetenz; Teamleitung / Aufgabenverteilung',
      6, '', '', 2, 'Workshop', 'Vor Ort (ÖPNV)',
      'Aktuell mit zwei Projekten gut ausgelastet, nur im Notfall', daysAgo_(8, 13, 45), true
    ],
    [
      'Noah', 'Neumann', 'noah.neumann@dhc-beispiel.de', '0151-00001008', 'Mitglied', '',
      d_(2025, 10, 2), d_(2025, 10, 10), d_(2026, 1, 15), '',
      'KI-Tools und Prompting; Datenanalyse; Sicherheit und Datenschutz',
      8, d_(2027, 1, 25), d_(2027, 2, 19), 1, 'Umsetzung', 'Remote',
      'Ab Ende Februar wieder voll einsatzbereit', daysAgo_(5, 20, 10), true
    ],
    [
      'Clara', 'Schwarz', 'clara.schwarz@dhc-beispiel.de', '0151-00001009', 'Anwärter', '',
      d_(2026, 10, 5), d_(2026, 10, 15), '', '',
      'Versiert in verschiedenen Tools und Ideen; Präsentation und kommunikativ; Kundenkommunikation',
      4, d_(2027, 2, 1), d_(2027, 2, 18), 0, 'Umsetzung', 'Vor Ort (ÖPNV)',
      'Kann mir erste kleine Aufgaben gut vorstellen', daysAgo_(9, 15, 30), true
    ],
    [
      'Felix', 'Braun', 'felix.braun@dhc-beispiel.de', '0151-00001010', 'Mitglied', '',
      d_(2025, 4, 6), d_(2025, 4, 15), d_(2025, 7, 1), '',
      'KI-Tools und Prompting; Datenanalyse; Sicherheit und Datenschutz; Versiert in verschiedenen Tools und Ideen',
      8, '', '', 2, 'Umsetzung', 'Remote',
      'Stecke schon in zwei Projekten, bitte nur bei Engpass anfragen', daysAgo_(3, 8, 50), true
    ],
    [
      'Emma', 'Zimmermann', 'emma.zimmermann@dhc-beispiel.de', '0151-00001011', 'Mitglied', '',
      d_(2025, 10, 3), d_(2025, 10, 12), d_(2026, 1, 15), '',
      'Prozessanalyse / Konzeption; Kundengespräch / Bestandsaufnahme; Teamleitung / Aufgabenverteilung',
      8, d_(2027, 1, 18), d_(2027, 1, 24), 0, 'Konzept', 'Vor Ort (PKW o. ä.)',
      'Im Januar eine Woche nicht verfügbar, sonst flexibel', daysAgo_(110, 12, 0), false
    ],
    [
      'Paul', 'Krüger', 'paul.krueger@dhc-beispiel.de', '0151-00001012', 'Mitglied', '',
      d_(2025, 10, 6), d_(2025, 10, 14), d_(2026, 1, 15), '',
      'Kundenkommunikation; Präsentation und kommunikativ; Versiert in verschiedenen Tools und Ideen',
      6, d_(2027, 2, 2), d_(2027, 2, 16), 1, 'Workshop', 'Vor Ort (ÖPNV)',
      'Gern bei Workshops im Januar dabei', daysAgo_(4, 17, 25), true
    ],
    [
      'Laura', 'Hartmann', 'laura.hartmann@dhc-beispiel.de', '0151-00001013', 'Anwärter', '',
      d_(2026, 10, 7), d_(2026, 10, 15), '', '',
      'Prozessanalyse / Konzeption; Versiert in verschiedenen Tools und Ideen; Datenanalyse',
      6, '', '', 0, 'Konzept', 'Remote',
      'Suche Einstiegsprojekt, zeitlich bis 6 Stunden flexibel', daysAgo_(6, 11, 0), true
    ],
    [
      'David', 'Lange', 'david.lange@dhc-beispiel.de', '0151-00001014', 'Ausgetreten', '',
      d_(2024, 4, 1), d_(2024, 4, 10), d_(2024, 7, 1), d_(2026, 10, 31),
      'KI-Tools und Prompting; Sicherheit und Datenschutz; Teamleitung / Aufgabenverteilung',
      10, '', '', 0, 'Umsetzung', 'Vor Ort (PKW o. ä.)',
      '', daysAgo_(130, 9, 0), false
    ],
    [
      'Amelie', 'Werner', 'amelie.werner@dhc-beispiel.de', '0151-00001015', 'Mitglied', '',
      d_(2026, 4, 2), d_(2026, 4, 12), d_(2026, 7, 1), '',
      'Datenanalyse; Kundenkommunikation; Präsentation und kommunikativ',
      4, d_(2027, 1, 28), d_(2027, 2, 20), 1, 'Workshop', 'Vor Ort (ÖPNV)',
      'Aktuell andere Prioritäten, max. 4 Stunden pro Woche', daysAgo_(105, 14, 15), false
    ]
  ];

  // Kopfzeile & Daten schreiben
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);

  const numRows = rows.length;

  // Formatierungen: Datum & Zeitstempel
  sheet.getRange(2, 7, numRows, 4).setNumberFormat('yyyy-mm-dd');        // G–J: Eintritts-/Austrittsdaten
  sheet.getRange(2, 13, numRows, 2).setNumberFormat('yyyy-mm-dd');       // M–N: Gesperrt von / bis
  sheet.getRange(2, 19, numRows, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss'); // S: Zuletzt aktualisiert

  // Formatierung: Echte Google-Sheets-Checkboxen in Spalte T ("Daten bestätigt")
  const checkboxRange = sheet.getRange(2, 20, numRows, 1);
  checkboxRange.insertCheckboxes();
  checkboxRange.setHorizontalAlignment('center');

  // Zahlen-Spalten zentrieren
  sheet.getRange(2, 12, numRows, 1).setNumberFormat('0').setHorizontalAlignment('center'); // L: Stunden
  sheet.getRange(2, 15, numRows, 1).setHorizontalAlignment('center');                      // O: Laufende Projekte

  // Datenvalidierungen gemäß Spezifikation
  const stundenRule = SpreadsheetApp.newDataValidation()
    .requireNumberBetween(0, 15)
    .setAllowInvalid(false)
    .setHelpText('Bitte ganze Zahl zwischen 0 und 15 eingeben.')
    .build();
  sheet.getRange(2, 12, numRows, 1).setDataValidation(stundenRule);

  const projekteRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['0', '1', '2', '3+'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 15, numRows, 1).setDataValidation(projekteRule);

  const bereichRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Konzept', 'Umsetzung', 'Workshop'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 16, numRows, 1).setDataValidation(bereichRule);

  const mobilitaetRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Remote', 'Vor Ort (ÖPNV)', 'Vor Ort (PKW o. ä.)'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 17, numRows, 1).setDataValidation(mobilitaetRule);

  // Kopfzeile stylen & fixieren
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#e8eef5')
    .setVerticalAlignment('middle')
    .setWrap(true);
  sheet.setRowHeight(1, 34);

  // Textumbruch für breite Textspalten
  sheet.getRange(2, 11, numRows, 1).setWrap(true); // Fähigkeiten
  sheet.getRange(2, 18, numRows, 1).setWrap(true); // Projektbereitschaft
  sheet.getRange(2, 1, numRows, headers.length).setVerticalAlignment('middle');

  // Spaltenbreiten sauber setzen
  const widths = [
    95, 110, 210, 120, 100, 155,
    115, 105, 105, 105, 320, 110,
    105, 105, 115, 145, 145, 260,
    155, 110
  ];
  widths.forEach(function (w, idx) {
    sheet.setColumnWidth(idx + 1, w);
  });
}

/**
 * Tab 2: Anfragen
 */
function setupAnfragenSheet_(ss) {
  const sheet = getOrResetSheet_(ss, 'Anfragen');

  const headers = [
    'Anfrage-ID',
    'Kunde / Beschreibung',
    'Leistung',
    'Fähigkeiten',
    'Zahl der Leute',
    'Stunden pro Woche',
    'Start',
    'Ende',
    'Mobilität / Präsenz'
  ];

  const rows = [
    [
      'ANF-01',
      'Bäckerei mit drei Filialen (Bestellungen digitalisieren)',
      'Konzept',
      'Prozessanalyse / Konzeption; Kundengespräch / Bestandsaufnahme; Datenanalyse',
      2, 6, d_(2027, 1, 11), d_(2027, 2, 26), 'Vor Ort (ÖPNV)'
    ],
    [
      'ANF-02',
      'Handwerksbetrieb (Team-Workshop an festem Tag)',
      'Workshop',
      'Präsentation und kommunikativ; Kundenkommunikation; Soziale Kompetenz',
      2, 6, d_(2027, 1, 22), d_(2027, 1, 22), 'Vor Ort (PKW o. ä.)'
    ],
    [
      'ANF-03',
      'Händler (erster Prototyp für Onlineshop in der Klausurphase)',
      'Umsetzung',
      'KI-Tools und Prompting; Datenanalyse; Sicherheit und Datenschutz; Versiert in verschiedenen Tools und Ideen',
      3, 8, d_(2027, 2, 1), d_(2027, 2, 21), 'Remote'
    ]
  ];

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);

  const numRows = rows.length;

  // Formatierungen
  sheet.getRange(2, 5, numRows, 2).setNumberFormat('0').setHorizontalAlignment('center');
  sheet.getRange(2, 7, numRows, 2).setNumberFormat('yyyy-mm-dd').setHorizontalAlignment('center');

  // Datenvalidierungen
  const leistungRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Konzept', 'Umsetzung', 'Workshop'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 3, numRows, 1).setDataValidation(leistungRule);

  const mobilitaetRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Remote', 'Vor Ort (ÖPNV)', 'Vor Ort (PKW o. ä.)'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 9, numRows, 1).setDataValidation(mobilitaetRule);

  // Kopfzeile stylen & fixieren
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#e8eef5')
    .setVerticalAlignment('middle')
    .setWrap(true);
  sheet.setRowHeight(1, 34);

  sheet.getRange(2, 2, numRows, 1).setWrap(true);
  sheet.getRange(2, 4, numRows, 1).setWrap(true);
  sheet.getRange(2, 1, numRows, headers.length).setVerticalAlignment('middle');

  const widths = [100, 290, 110, 340, 110, 120, 105, 105, 150];
  widths.forEach(function (w, idx) {
    sheet.setColumnWidth(idx + 1, w);
  });
}

/**
 * Tab 3: Vorschlag (vorbereitetes Ausgabeblatt für das Matching-Script)
 */
function setupVorschlagSheet_(ss) {
  const sheet = getOrResetSheet_(ss, 'Vorschlag');

  // Zeile 1: Ausgewählte Anfrage / Metadaten
  sheet.getRange('A1:B1').merge().setValue('Aktive Anfrage:').setFontWeight('bold');
  sheet.getRange('C1:J1').merge()
    .setValue('Noch keine Anfrage ausgewertet')
    .setFontStyle('italic')
    .setFontColor('#555555');
  sheet.getRange('A1:J1')
    .setBackground('#f4f6f9')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 28);

  // Zeile 2: Platz für Status- / Engpass-Warnung
  sheet.getRange('A2:J2').merge()
    .setValue('Engpass-Warnung / Hinweis: (wird beim Ausführen des Matchings automatisch befüllt)')
    .setFontColor('#666666')
    .setBackground('#fff8e1')
    .setVerticalAlignment('middle')
    .setWrap(true);
  sheet.setRowHeight(2, 30);

  // Zeile 3: Leerzeile als optischer Abstand
  sheet.setRowHeight(3, 12);

  // Zeile 4: Tabellen-Kopfzeile für die Rangliste (Ergebnisse ab Zeile 5)
  const headers = [
    'Rang',
    'Name',
    'Status',
    'Gesamtpunkte',
    'Passende Fähigkeiten',
    'Fehlende Fähigkeiten',
    'Laufende Projekte',
    'Stunden/Woche',
    'Projektbereitschaft',
    'Begründung & Hinweise'
  ];

  sheet.getRange(4, 1, 1, headers.length)
    .setValues([headers])
    .setFontWeight('bold')
    .setBackground('#e8eef5')
    .setVerticalAlignment('middle')
    .setWrap(true);
  sheet.setRowHeight(4, 34);
  sheet.setFrozenRows(4);

  const widths = [65, 155, 100, 110, 260, 220, 115, 115, 250, 320];
  widths.forEach(function (w, idx) {
    sheet.setColumnWidth(idx + 1, w);
  });
}
