/**
 * DHC Projektbesetzung – Matching- & Pflege-Script
 *
 * Implementiert die verbindliche Logik aus:
 *   - mitglieder_sheet_spezifikation.md (onEdit-Zeitstempel, Daten bestätigt, Semester-Check)
 *   - matching_logik_aufgabe.md (Phase I Ausschluss, Phase II Punkte, Tie-Breaker, Engpass-Warnung)
 *
 * Arbeitet direkt mit den von Setup.gs angelegten Tabellenblättern
 * ("Mitglieder", "Anfragen", "Vorschlag") zusammen.
 */

const SHEET_MITGLIEDER = 'Mitglieder';
const SHEET_ANFRAGEN = 'Anfragen';
const SHEET_VORSCHLAG = 'Vorschlag';

const STALE_DAYS_LIMIT = 90;
const EXIT_MIN_LEAD_DAYS = 45; // 1,5 Monate Mindestvorlauf bis zum geplanten Austritt
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const MOBILITY_LEVELS = {
  'Remote': 1,
  'Vor Ort (ÖPNV)': 2,
  'Vor Ort (PKW o. ä.)': 3
};

/**
 * Menü-Aktion: Erstellt den Besetzungsvorschlag im Tab "Vorschlag".
 * - Ist im Tab "Anfragen" eine Datenzeile (ab Zeile 2) markiert, wird diese direkt ausgewertet.
 * - Andernfalls wird per Dialog nach der gewünschten Anfrage-ID gefragt.
 */
function createProposal() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const anfragenSheet = ss.getSheetByName(SHEET_ANFRAGEN);

  if (!anfragenSheet) {
    ui.alert('Tabellenblatt "' + SHEET_ANFRAGEN + '" wurde nicht gefunden. Bitte zuerst das Setup ausführen.');
    return;
  }

  const anfragen = readAnfragen_(anfragenSheet);
  if (anfragen.length === 0) {
    ui.alert('Im Tabellenblatt "' + SHEET_ANFRAGEN + '" sind keine Anfragen vorhanden.');
    return;
  }

  let selected = null;
  const activeSheet = ss.getActiveSheet();
  if (activeSheet && activeSheet.getName() === SHEET_ANFRAGEN) {
    const activeRow = activeSheet.getActiveRange() ? activeSheet.getActiveRange().getRow() : -1;
    selected = anfragen.find(function (a) { return a.rowNumber === activeRow; }) || null;
  }

  if (!selected) {
    const ids = anfragen.map(function (a) { return a.id; }).join(', ');
    const response = ui.prompt(
      'Vorschlag erstellen',
      'Bitte Anfrage-ID eingeben (verfügbar: ' + ids + '):',
      ui.ButtonSet.OK_CANCEL
    );
    if (response.getSelectedButton() !== ui.Button.OK) {
      return;
    }
    const inputId = response.getResponseText().trim().toLowerCase();
    selected = anfragen.find(function (a) { return a.id.toLowerCase() === inputId; }) || null;
    if (!selected) {
      ui.alert('Anfrage-ID "' + response.getResponseText().trim() + '" wurde nicht gefunden.');
      return;
    }
  }

  createProposalForRequestId(selected.id);
}

/**
 * Erstellt den Vorschlag für eine konkrete Anfrage-ID (auch direkt ausführbar/testbar).
 *
 * @param {string} requestId z. B. "ANF-01"
 * @return {Object} Ergebnisobjekt aus evaluateMatching_
 */
function createProposalForRequestId(requestId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const mitgliederSheet = ss.getSheetByName(SHEET_MITGLIEDER);
  const anfragenSheet = ss.getSheetByName(SHEET_ANFRAGEN);
  const vorschlagSheet = ss.getSheetByName(SHEET_VORSCHLAG);

  if (!mitgliederSheet || !anfragenSheet || !vorschlagSheet) {
    throw new Error('Erforderliche Tabellenblätter fehlen ("Mitglieder", "Anfragen", "Vorschlag").');
  }

  const anfragen = readAnfragen_(anfragenSheet);
  const anfrage = anfragen.find(function (a) {
    return a.id.toLowerCase() === String(requestId).trim().toLowerCase();
  });
  if (!anfrage) {
    throw new Error('Anfrage-ID nicht gefunden: ' + requestId);
  }

  const mitglieder = readMitglieder_(mitgliederSheet);
  const result = evaluateMatching_(anfrage, mitglieder, new Date());

  writeVorschlagSheet_(vorschlagSheet, result);
  ss.setActiveSheet(vorschlagSheet);
  SpreadsheetApp.flush();
  return result;
}

/**
 * Automatischer Trigger bei Zellbearbeitung im Tab "Mitglieder"
 * (mitglieder_sheet_spezifikation.md, Abschnitt 8 & 9):
 *   - Fall A: Änderung an Mitgliederdaten -> Zeitstempel aktualisieren + "Daten bestätigt" = WAHR
 *   - Fall B: Haken bei "Daten bestätigt" auf WAHR gesetzt -> Zeitstempel aktualisieren
 */
function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  if (sheet.getName() !== SHEET_MITGLIEDER) return;

  const startRow = Math.max(e.range.getRow(), 2);
  const endRow = e.range.getLastRow();
  if (endRow < 2) return;

  const colIndex = getHeaderMap_(sheet);
  const tsCol = colIndex['Zuletzt aktualisiert'];
  const confirmCol = colIndex['Daten bestätigt'];
  if (!tsCol || !confirmCol) return;

  const editedFirstCol = e.range.getColumn();
  const editedLastCol = e.range.getLastColumn();
  const now = new Date();

  // Reine Bearbeitung der Zeitstempel-Spalte ignorieren
  if (editedFirstCol === tsCol && editedLastCol === tsCol) return;

  // Fall B: Nur Checkbox "Daten bestätigt" wurde geändert
  if (editedFirstCol === confirmCol && editedLastCol === confirmCol) {
    const values = sheet.getRange(startRow, confirmCol, endRow - startRow + 1, 1).getValues();
    for (let i = 0; i < values.length; i++) {
      if (values[i][0] === true) {
        sheet.getRange(startRow + i, tsCol).setValue(now);
      }
    }
    return;
  }

  // Fall A: Mindestens eine Datenspalte wurde geändert
  const numRows = endRow - startRow + 1;
  const timestamps = [];
  const confirms = [];
  for (let i = 0; i < numRows; i++) {
    timestamps.push([now]);
    confirms.push([true]);
  }
  sheet.getRange(startRow, tsCol, numRows, 1).setValues(timestamps);
  sheet.getRange(startRow, confirmCol, numRows, 1).setValues(confirms);
}

/**
 * Fall C (Semester-Reset durch den Vorstand):
 * Setzt "Daten bestätigt" bei allen Mitgliedern auf FALSCH,
 * ohne "Zuletzt aktualisiert" zu überschreiben.
 */
function startSemesterCheck() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ui = SpreadsheetApp.getUi();
  const sheet = ss.getSheetByName(SHEET_MITGLIEDER);

  if (!sheet) {
    ui.alert('Tabellenblatt "' + SHEET_MITGLIEDER + '" wurde nicht gefunden.');
    return;
  }

  const confirm = ui.alert(
    'Semester-Check starten',
    'Soll "Daten bestätigt" für alle Mitglieder auf FALSCH gesetzt werden? Die Zeitstempel bleiben erhalten.',
    ui.ButtonSet.YES_NO
  );
  if (confirm !== ui.Button.YES) return;

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const colIndex = getHeaderMap_(sheet);
  const confirmCol = colIndex['Daten bestätigt'];
  if (!confirmCol) {
    throw new Error('Spalte "Daten bestätigt" nicht gefunden.');
  }

  const numRows = lastRow - 1;
  const falseValues = [];
  for (let i = 0; i < numRows; i++) {
    falseValues.push([false]);
  }
  sheet.getRange(2, confirmCol, numRows, 1).setValues(falseValues);
}

// ============================================================================
// Kernlogik (rein funktional, deterministisch & von Hand nachrechenbar)
// ============================================================================

/**
 * Führt Phase I (Muss-Kriterien) und Phase II (Kann-Kriterien + Tie-Breaker) aus.
 *
 * @param {Object} anfrage Normalisiertes Anfrage-Objekt
 * @param {Array<Object>} mitglieder Liste normalisierter Mitglieder-Objekte
 * @param {Date} referenceDate Bezugsdatum für die 90-Tage-Aktualitätsprüfung
 * @return {Object} { anfrage, ranked, excludedCount, exclusionReasons, isHardBottleneck, isQualityBottleneck, statusBanner }
 */
function evaluateMatching_(anfrage, mitglieder, referenceDate) {
  const refDate = referenceDate instanceof Date ? referenceDate : new Date();
  const ranked = [];
  let excludedCount = 0;
  const exclusionReasons = {
    sperrzeit: 0,
    inaktiv: 0,
    stunden: 0,
    projekte: 0,
    mobilitaet: 0
  };

  for (let i = 0; i < mitglieder.length; i++) {
    const m = mitglieder[i];
    const reasons = getExclusionReasons_(m, anfrage);

    if (reasons.length > 0) {
      excludedCount++;
      for (let r = 0; r < reasons.length; r++) {
        exclusionReasons[reasons[r]]++;
      }
      continue;
    }

    ranked.push(scoreMember_(m, anfrage, refDate));
  }

  // Deterministische Sortierung mit festen Tie-Breakern
  ranked.sort(function (a, b) {
    if (b.punkte !== a.punkte) return b.punkte - a.punkte;
    if (b.matchedSkills.length !== a.matchedSkills.length) {
      return b.matchedSkills.length - a.matchedSkills.length;
    }
    if (a.laufendeProjekte !== b.laufendeProjekte) {
      return a.laufendeProjekte - b.laufendeProjekte;
    }
    if (b.verfuegbareStunden !== a.verfuegbareStunden) {
      return b.verfuegbareStunden - a.verfuegbareStunden;
    }
    return a.nachname.localeCompare(b.nachname, 'de');
  });

  const isHardBottleneck = ranked.length < anfrage.zahlDerLeute;
  const topSlice = ranked.slice(0, anfrage.zahlDerLeute);
  const minSkillsForSolidMatch = Math.ceil(anfrage.skills.length / 2);
  const topHasSkillGap = !isHardBottleneck && anfrage.skills.length > 0 && topSlice.some(function (c) {
    return c.matchedSkills.length < minSkillsForSolidMatch;
  });
  const topHasOverload = !isHardBottleneck && topSlice.some(function (c) {
    return c.laufendeProjekte >= 2;
  });
  const topHasStaleData = !isHardBottleneck && topSlice.some(function (c) {
    return c.isStale;
  });
  const isQualityBottleneck = topHasSkillGap || topHasOverload || topHasStaleData;

  const statusBanner = buildStatusBanner_(
    anfrage,
    ranked.length,
    excludedCount,
    exclusionReasons,
    isHardBottleneck,
    {
      hasSkillGap: topHasSkillGap,
      hasOverload: topHasOverload,
      hasStaleData: topHasStaleData
    }
  );

  return {
    anfrage: anfrage,
    ranked: ranked,
    excludedCount: excludedCount,
    exclusionReasons: exclusionReasons,
    isHardBottleneck: isHardBottleneck,
    isQualityBottleneck: isQualityBottleneck,
    minSkillsForSolidMatch: minSkillsForSolidMatch,
    statusBanner: statusBanner
  };
}

/**
 * Phase I: Prüft alle 5 harten Ausschlusskriterien.
 * Gibt ein Array der zutreffenden Ausschluss-Keys zurück (leer = Phase I bestanden).
 */
function getExclusionReasons_(member, anfrage) {
  const reasons = [];

  // 1. Gesperrter Zeitraum aktiv (mind. 1 Tag Überschneidung)
  if (hasDateOverlap_(member.gesperrtVon, member.gesperrtBis, anfrage.start, anfrage.ende)) {
    reasons.push('sperrzeit');
  }

  // 2. Status (Inaktiv / Ausgetreten):
  //    - Status nicht aktiv ("Ausgetreten" o. ä.) -> immer Ausschluss.
  //    - Geplantes Austrittsdatum ("Austritt am") gesetzt, Status noch aktiv:
  //      Ausschluss, wenn der Austritt vor Projektende liegt ODER weniger als
  //      45 Tage (1,5 Monate) ab Projektstart verbleiben.
  const statusNorm = String(member.status || '').trim();
  const isInactiveStatus = statusNorm !== '' && statusNorm !== 'Mitglied' && statusNorm !== 'Anwärter';
  if (isInactiveStatus) {
    reasons.push('inaktiv');
  } else if (member.austrittAm !== null) {
    const exitTime = member.austrittAm.getTime();
    const endsBeforeExit = !anfrage.ende || exitTime >= anfrage.ende.getTime();
    const refStart = anfrage.start || anfrage.ende;
    const hasEnoughLeadTime = !refStart ||
      (exitTime - refStart.getTime()) >= EXIT_MIN_LEAD_DAYS * MS_PER_DAY;
    if (!endsBeforeExit || !hasEnoughLeadTime) {
      reasons.push('inaktiv');
    }
  }

  // 3. Verfügbare Stunden zu gering
  if (member.verfuegbareStunden < anfrage.stundenProWoche) {
    reasons.push('stunden');
  }

  // 4. Laufende Projekte (Obergrenze 3+)
  if (member.laufendeProjekte >= 3) {
    reasons.push('projekte');
  }

  // 5. Mobilität nicht ausreichend (Hierarchie 1 < 2 < 3)
  const memberLevel = getMobilityLevel_(member.mobilitaet);
  const requiredLevel = getMobilityLevel_(anfrage.mobilitaet);
  if (memberLevel < requiredLevel) {
    reasons.push('mobilitaet');
  }

  return reasons;
}

/**
 * Phase II: Berechnet Punkte und generiert den Begründungstext.
 */
function scoreMember_(member, anfrage, refDate) {
  let punkte = 0;

  // 1. Passende Fähigkeiten (+3 je Treffer)
  const memberSkillSet = {};
  for (let i = 0; i < member.skills.length; i++) {
    memberSkillSet[member.skills[i].toLowerCase()] = true;
  }

  const matchedSkills = [];
  const missingSkills = [];
  for (let i = 0; i < anfrage.skills.length; i++) {
    const reqSkill = anfrage.skills[i];
    if (memberSkillSet[reqSkill.toLowerCase()]) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }
  punkte += matchedSkills.length * 3;

  // 2. Bevorzugter Leistungsbereich (+2 bei exakter Übereinstimmung)
  const bereichPasst = member.bevorzugterBereich.toLowerCase() === anfrage.leistung.toLowerCase() &&
    anfrage.leistung !== '';
  if (bereichPasst) {
    punkte += 2;
  }

  // 3. Auslastung (0 Projekte: +2, 1 Projekt: 0, 2 Projekte: -3)
  if (member.laufendeProjekte === 0) {
    punkte += 2;
  } else if (member.laufendeProjekte === 2) {
    punkte -= 3;
  }

  // 4. Zeitpuffer (+1 ab >= Anfrage + 2 Std./Woche)
  const hatZeitpuffer = member.verfuegbareStunden >= anfrage.stundenProWoche + 2;
  if (hatZeitpuffer) {
    punkte += 1;
  }

  // 5. Veraltete Daten (-1 wenn unbestätigt ODER älter als 90 Tage)
  const isUnconfirmed = member.datenBestaetigt !== true;
  const isOlderThan90Days = !member.zuletztAktualisiert ||
    (refDate.getTime() - member.zuletztAktualisiert.getTime()) > STALE_DAYS_LIMIT * MS_PER_DAY;
  const isStale = isUnconfirmed || isOlderThan90Days;
  if (isStale) {
    punkte -= 1;
  }

  // Begründungstext aufbauen
  const parts = [];
  if (anfrage.skills.length > 0) {
    if (matchedSkills.length === anfrage.skills.length) {
      parts.push('passt bei allen gesuchten Fähigkeiten');
    } else if (matchedSkills.length > 0) {
      parts.push('passt bei ' + matchedSkills.join(', ') + '; es fehlt: ' + missingSkills.join(', '));
    } else {
      parts.push('keine der gesuchten Fähigkeiten (es fehlt: ' + missingSkills.join(', ') + ')');
    }
  }

  if (bereichPasst) {
    parts.push('Wunschbereich passt (' + anfrage.leistung + ')');
  }
  if (member.laufendeProjekte === 2) {
    parts.push('Hinweis: bereits in 2 Projekten');
  }
  if (member.austrittAm !== null) {
    parts.push('Hinweis: geplanter Austritt am ' + formatDate_(member.austrittAm));
  }
  if (isStale) {
    if (isUnconfirmed && isOlderThan90Days) {
      parts.push('Hinweis: Daten unbestätigt & älter als 90 Tage');
    } else if (isUnconfirmed) {
      parts.push('Hinweis: Daten unbestätigt');
    } else {
      parts.push('Hinweis: Daten älter als 90 Tage');
    }
  }

  return {
    vorname: member.vorname,
    nachname: member.nachname,
    name: (member.vorname + ' ' + member.nachname).trim(),
    status: member.status,
    punkte: punkte,
    matchedSkills: matchedSkills,
    missingSkills: missingSkills,
    laufendeProjekte: member.laufendeProjekte,
    verfuegbareStunden: member.verfuegbareStunden,
    isStale: isStale,
    projektbereitschaft: member.projektbereitschaft,
    begruendung: parts.join(' | ')
  };
}

/**
 * Erzeugt die Status- bzw. Engpass-Meldung für Zeile 2 im Tab "Vorschlag".
 */
function buildStatusBanner_(anfrage, availableCount, excludedCount, reasons, isHardBottleneck, qualityFlags) {
  const reasonLabels = [];
  let reasonSum = 0;
  if (reasons.sperrzeit > 0) { reasonLabels.push(reasons.sperrzeit + '× Sperrzeit'); reasonSum += reasons.sperrzeit; }
  if (reasons.stunden > 0) { reasonLabels.push(reasons.stunden + '× zu wenig Stunden'); reasonSum += reasons.stunden; }
  if (reasons.mobilitaet > 0) { reasonLabels.push(reasons.mobilitaet + '× Mobilität'); reasonSum += reasons.mobilitaet; }
  if (reasons.projekte > 0) { reasonLabels.push(reasons.projekte + '× 3+ Projekte'); reasonSum += reasons.projekte; }
  if (reasons.inaktiv > 0) { reasonLabels.push(reasons.inaktiv + '× inaktiv/ausgetreten'); reasonSum += reasons.inaktiv; }

  const reasonPrefix = reasonSum > excludedCount ? 'Gründe, Mehrfachnennung: ' : '';
  const excludedDetail = excludedCount > 0
    ? excludedCount + ' ausgeschlossen' + (reasonLabels.length ? ' (' + reasonPrefix + reasonLabels.join(', ') + ')' : '')
    : '0 ausgeschlossen';

  if (isHardBottleneck) {
    return 'ENGPASS: Nur ' + availableCount + ' von ' + anfrage.zahlDerLeute +
      ' gesuchten Personen verfügbar (' + excludedDetail + ').';
  }

  const qualityIssues = [];
  if (qualityFlags && qualityFlags.hasSkillGap) qualityIssues.push('stark fehlenden Fähigkeiten');
  if (qualityFlags && qualityFlags.hasOverload) qualityIssues.push('bereits 2 laufenden Projekten');
  if (qualityFlags && qualityFlags.hasStaleData) qualityIssues.push('veralteten/unbestätigten Daten');

  if (qualityIssues.length > 0) {
    return 'ENGPASS-HINWEIS: ' + availableCount + ' Personen verfügbar (gesucht: ' + anfrage.zahlDerLeute +
      ', ' + excludedDetail + ') – unter den Top ' + anfrage.zahlDerLeute +
      ' sind Personen mit ' + qualityIssues.join(' oder ') + '.';
  }
  return 'OK: ' + availableCount + ' Personen verfügbar (gesucht: ' + anfrage.zahlDerLeute +
    ', ' + excludedDetail + ').';
}

// ============================================================================
// Sheet-Ein- und Ausgabe
// ============================================================================

function writeVorschlagSheet_(sheet, result) {
  const a = result.anfrage;

  // Zeile 1: Aktive Anfrage (A1:B1 ist Label, C1:J1 ist Metadaten-Feld)
  const metaText = a.id + ' – ' + a.beschreibung +
    ' (' + a.leistung + ' | ' + a.zahlDerLeute + ' Pers. | ' + a.stundenProWoche + ' Std./Woche | ' +
    formatDate_(a.start) + ' bis ' + formatDate_(a.ende) + ' | ' + a.mobilitaet + ')';
  sheet.getRange('C1').setValue(metaText).setFontStyle('normal').setFontColor('#222222');

  // Zeile 2: Status / Engpass-Banner
  const bannerRange = sheet.getRange('A2:J2');
  bannerRange.setValue(result.statusBanner).setWrap(true);
  if (result.isHardBottleneck) {
    bannerRange.setBackground('#fdecea').setFontColor('#b71c1c').setFontWeight('bold');
  } else if (result.isQualityBottleneck) {
    bannerRange.setBackground('#fff8e1').setFontColor('#8d5600').setFontWeight('bold');
  } else {
    bannerRange.setBackground('#e8f5e9').setFontColor('#1b5e20').setFontWeight('bold');
  }

  // Alte Ergebniszeilen (ab Zeile 5) leeren
  const lastRow = sheet.getLastRow();
  if (lastRow >= 5) {
    sheet.getRange(5, 1, lastRow - 4, 10).clearContent().setBackground(null).setFontColor('#000000');
  }

  if (result.ranked.length === 0) {
    sheet.getRange(5, 1, 1, 10).clearContent();
    sheet.getRange(5, 1).setValue('–');
    sheet.getRange(5, 2).setValue('Keine verfügbaren Mitglieder nach Phase I');
    return;
  }

  const outputRows = result.ranked.map(function (c, idx) {
    return [
      idx + 1,
      c.name,
      c.status,
      c.punkte,
      c.matchedSkills.join('; '),
      c.missingSkills.join('; '),
      c.laufendeProjekte,
      c.verfuegbareStunden,
      c.projektbereitschaft,
      c.begruendung
    ];
  });

  const dataRange = sheet.getRange(5, 1, outputRows.length, 10);
  dataRange.setValues(outputRows).setVerticalAlignment('middle');

  // Spalten-Formatierung für Lesbarkeit
  sheet.getRange(5, 1, outputRows.length, 1).setHorizontalAlignment('center');
  sheet.getRange(5, 4, outputRows.length, 1).setNumberFormat('0').setHorizontalAlignment('center').setFontWeight('bold');
  sheet.getRange(5, 5, outputRows.length, 2).setWrap(true);
  sheet.getRange(5, 7, outputRows.length, 2).setNumberFormat('0').setHorizontalAlignment('center');
  sheet.getRange(5, 9, outputRows.length, 2).setWrap(true);

  // Top-N (gesuchte Personenzahl) hervorheben: grün bei gutem Fit, gelb bei Einschränkung;
  // Reserve-Zeilen ohne passende Fähigkeiten dezent absetzen.
  const minSkills = result.minSkillsForSolidMatch || 0;
  for (let i = 0; i < result.ranked.length; i++) {
    const c = result.ranked[i];
    const rowRange = sheet.getRange(5 + i, 1, 1, 10);
    const hasCaveat = (a.skills.length > 0 && c.matchedSkills.length < minSkills) ||
      c.laufendeProjekte >= 2 || c.isStale;

    if (i < a.zahlDerLeute) {
      rowRange.setBackground(hasCaveat ? '#fff8e1' : '#f1f8e9');
    } else if (a.skills.length > 0 && c.matchedSkills.length === 0) {
      rowRange.setFontColor('#757575');
    }
  }
}

function readMitglieder_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const col = getHeaderMap_(sheet);
  const required = [
    'Vorname', 'Nachname', 'Status', 'Austritt am', 'Fähigkeiten / Kenntnisse',
    'Verfügbare Stunden pro Woche', 'Gesperrt von', 'Gesperrt bis',
    'Anzahl laufende Projekte', 'Bevorzugter Aufgaben-/Leistungsbereich',
    'Mobilität / Präsenz', 'Projektbereitschaft', 'Zuletzt aktualisiert', 'Daten bestätigt'
  ];
  assertHeaders_(col, required, SHEET_MITGLIEDER);

  const values = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  const list = [];

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const vorname = String(row[col['Vorname'] - 1] || '').trim();
    const nachname = String(row[col['Nachname'] - 1] || '').trim();
    if (!vorname && !nachname) continue; // Leerzeilen überspringen

    list.push({
      vorname: vorname,
      nachname: nachname,
      status: String(row[col['Status'] - 1] || '').trim(),
      austrittAm: parseDateOnly_(row[col['Austritt am'] - 1]),
      skills: parseSkillList_(row[col['Fähigkeiten / Kenntnisse'] - 1]),
      verfuegbareStunden: parseNumber_(row[col['Verfügbare Stunden pro Woche'] - 1], 0),
      gesperrtVon: parseDateOnly_(row[col['Gesperrt von'] - 1]),
      gesperrtBis: parseDateOnly_(row[col['Gesperrt bis'] - 1]),
      laufendeProjekte: parseProjectCount_(row[col['Anzahl laufende Projekte'] - 1]),
      bevorzugterBereich: String(row[col['Bevorzugter Aufgaben-/Leistungsbereich'] - 1] || '').trim(),
      mobilitaet: String(row[col['Mobilität / Präsenz'] - 1] || '').trim(),
      projektbereitschaft: String(row[col['Projektbereitschaft'] - 1] || '').trim(),
      zuletztAktualisiert: parseTimestamp_(row[col['Zuletzt aktualisiert'] - 1]),
      datenBestaetigt: parseBoolean_(row[col['Daten bestätigt'] - 1])
    });
  }

  return list;
}

function readAnfragen_(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const col = getHeaderMap_(sheet);
  const required = [
    'Anfrage-ID', 'Kunde / Beschreibung', 'Leistung', 'Fähigkeiten',
    'Zahl der Leute', 'Stunden pro Woche', 'Start', 'Ende', 'Mobilität / Präsenz'
  ];
  assertHeaders_(col, required, SHEET_ANFRAGEN);

  const values = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  const list = [];

  for (let i = 0; i < values.length; i++) {
    const row = values[i];
    const id = String(row[col['Anfrage-ID'] - 1] || '').trim();
    if (!id) continue;

    list.push({
      rowNumber: i + 2,
      id: id,
      beschreibung: String(row[col['Kunde / Beschreibung'] - 1] || '').trim(),
      leistung: String(row[col['Leistung'] - 1] || '').trim(),
      skills: parseSkillList_(row[col['Fähigkeiten'] - 1]),
      zahlDerLeute: parseNumber_(row[col['Zahl der Leute'] - 1], 1),
      stundenProWoche: parseNumber_(row[col['Stunden pro Woche'] - 1], 0),
      start: parseDateOnly_(row[col['Start'] - 1]),
      ende: parseDateOnly_(row[col['Ende'] - 1]),
      mobilitaet: String(row[col['Mobilität / Präsenz'] - 1] || '').trim()
    });
  }

  return list;
}

// ============================================================================
// Hilfsfunktionen (Parsing & Datum)
// ============================================================================

function getHeaderMap_(sheet) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const map = {};
  for (let i = 0; i < headers.length; i++) {
    const name = String(headers[i] || '').trim();
    if (name) map[name] = i + 1;
  }
  return map;
}

function assertHeaders_(colMap, required, sheetName) {
  const missing = required.filter(function (name) { return !colMap[name]; });
  if (missing.length > 0) {
    throw new Error('Im Tabellenblatt "' + sheetName + '" fehlen Spalten: ' + missing.join(', '));
  }
}

function parseSkillList_(raw) {
  if (!raw) return [];
  return String(raw)
    .split(';')
    .map(function (s) { return s.trim(); })
    .filter(function (s) { return s.length > 0; });
}

function parseNumber_(raw, fallback) {
  if (raw === '' || raw === null || raw === undefined) return fallback;
  const n = Number(raw);
  return isNaN(n) ? fallback : n;
}

function parseProjectCount_(raw) {
  if (raw === '' || raw === null || raw === undefined) return 0;
  const s = String(raw).trim();
  if (s === '3+' || s.indexOf('+') !== -1) return 3;
  const n = Number(s);
  return isNaN(n) ? 0 : n;
}

function parseBoolean_(raw) {
  if (typeof raw === 'boolean') return raw;
  const s = String(raw || '').trim().toUpperCase();
  return s === 'TRUE' || s === 'WAHR';
}

function getMobilityLevel_(label) {
  const key = String(label || '').trim();
  return MOBILITY_LEVELS[key] || 0;
}

function parseDateOnly_(raw) {
  if (!raw) return null;
  if (raw instanceof Date && !isNaN(raw.getTime())) {
    return new Date(raw.getFullYear(), raw.getMonth(), raw.getDate());
  }
  const s = String(raw).trim();
  if (!s) return null;
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  }
  const parsed = new Date(s);
  return isNaN(parsed.getTime()) ? null : new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function parseTimestamp_(raw) {
  if (!raw) return null;
  if (raw instanceof Date && !isNaN(raw.getTime())) return raw;
  const s = String(raw).trim();
  if (!s) return null;
  const parsed = new Date(s.replace(' ', 'T'));
  return isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Prüft, ob sich zwei Datumsintervalle [aStart, aEnd] und [bStart, bEnd]
 * um mindestens einen Tag überschneiden (beide Endpunkte inklusiv).
 */
function hasDateOverlap_(blockStart, blockEnd, reqStart, reqEnd) {
  if ((!blockStart && !blockEnd) || (!reqStart && !reqEnd)) return false;
  const bStart = blockStart || blockEnd;
  const bEnd = blockEnd || blockStart;
  const rStart = reqStart || reqEnd;
  const rEnd = reqEnd || reqStart;
  return bStart.getTime() <= rEnd.getTime() && bEnd.getTime() >= rStart.getTime();
}

function formatDate_(dateObj) {
  if (!dateObj) return '–';
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}
