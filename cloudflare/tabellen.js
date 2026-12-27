/* Tabellen der Datenbank. Der Worker legt fehlende beim Start selbst an.
   Eine bestehende Spalte ändert sich dadurch nicht, dafür braucht es einen eigenen ALTER-Befehl. */
export const TABELLEN = [
  `CREATE TABLE IF NOT EXISTS nutzer (
    schluessel TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    salz TEXT NOT NULL,
    hash TEXT NOT NULL,
    erstellt INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sitzungen (
    token_hash TEXT PRIMARY KEY,
    nutzer TEXT NOT NULL REFERENCES nutzer (schluessel) ON DELETE CASCADE,
    erstellt INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sitzungen_nutzer ON sitzungen (nutzer)`,
  `CREATE TABLE IF NOT EXISTS rezepte (
    id TEXT PRIMARY KEY,
    besitzer TEXT NOT NULL REFERENCES nutzer (schluessel) ON DELETE CASCADE,
    privat INTEGER NOT NULL DEFAULT 0,
    daten TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS rezepte_besitzer ON rezepte (besitzer)`,
  `CREATE TABLE IF NOT EXISTS fehlversuche (
    schluessel TEXT PRIMARY KEY,
    anzahl INTEGER NOT NULL,
    seit INTEGER NOT NULL
  )`
];
