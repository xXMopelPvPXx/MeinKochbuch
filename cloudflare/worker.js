/* API des Kochbuchs für Cloudflare. Gegenstück zu server/server.py, die Daten liegen in einer D1-Datenbank.
   Die Dateien aus public/ liefert Cloudflare direkt aus, hier kommt nur /api/ an. */
import { TABELLEN } from "./tabellen.js";

const MAX_BYTES = 400 * 1024;
const RUNDEN = 100000; // mehr erlaubt Cloudflare bei PBKDF2 nicht
const SITZUNG_TAGE = 365;
const MAX_FEHLVERSUCHE = 10;
const SPERRE_SEKUNDEN = 15 * 60;
const ID_MUSTER = /^[a-z0-9-]{1,60}$/;

const text = new TextEncoder();
const jetzt = () => Math.floor(Date.now() / 1000);
const hex = (puffer) => [...new Uint8Array(puffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
const zufall = (laenge) => hex(crypto.getRandomValues(new Uint8Array(laenge)));
const sha256 = async (wert) => hex(await crypto.subtle.digest("SHA-256", text.encode(wert)));

class Fehler extends Error {
  constructor(status, meldung, extra) {
    super(meldung);
    this.status = status;
    this.extra = extra;
  }
}

function antwort(status, inhalt) {
  return new Response(typeof inhalt === "string" ? inhalt : JSON.stringify(inhalt), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

async function gleich(a, b) {
  const [x, y] = await Promise.all([a, b].map((wert) => crypto.subtle.digest("SHA-256", text.encode(wert))));
  return crypto.subtle.timingSafeEqual(x, y);
}

async function passwortHash(passwort, salz) {
  const schluessel = await crypto.subtle.importKey("raw", text.encode(passwort), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: text.encode(salz), iterations: RUNDEN }, schluessel, 256);
  return hex(bits);
}

async function koerper(request) {
  const laenge = Number(request.headers.get("Content-Length"));
  if (!(laenge > 0) || laenge > MAX_BYTES) throw new Fehler(400, "Die Anfrage ist leer oder zu groß.");
  const daten = await request.json().catch(() => null);
  if (!daten || typeof daten !== "object" || Array.isArray(daten)) throw new Fehler(400, "Die Anfrage ist ungültig.");
  return daten;
}

function token(request) {
  const kopf = request.headers.get("Authorization") || "";
  return kopf.startsWith("Bearer ") ? kopf.slice(7).trim() : "";
}

async function angemeldet(request, env) {
  const t = token(request);
  const nutzer = t && await env.DB.prepare(
    "SELECT n.* FROM sitzungen s JOIN nutzer n ON n.schluessel = s.nutzer WHERE s.token_hash = ? AND s.erstellt > ?")
    .bind(await sha256(t), jetzt() - SITZUNG_TAGE * 86400).first();
  if (!nutzer) throw new Fehler(401, "Bitte anmelden.", { familiencode: true });
  return nutzer;
}

async function neueSitzung(env, nutzer) {
  const t = zufall(32);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sitzungen WHERE erstellt <= ?").bind(jetzt() - SITZUNG_TAGE * 86400),
    env.DB.prepare("INSERT INTO sitzungen (token_hash, nutzer, erstellt) VALUES (?, ?, ?)")
      .bind(await sha256(t), nutzer.schluessel, jetzt())
  ]);
  return antwort(200, { token: t, name: nutzer.name, schluessel: nutzer.schluessel });
}

/* ---------- Schutz vor Durchprobieren ---------- */
const versuchSchluessel = (request, was) => sha256((request.headers.get("CF-Connecting-IP") || "") + "|" + was);

async function versuchZaehlen(env, schluessel) {
  // Zählt vor der Prüfung, damit gleichzeitige Anfragen die Grenze nicht umgehen
  const zeile = await env.DB.prepare(
    `INSERT INTO fehlversuche (schluessel, anzahl, seit) VALUES (?1, 1, ?2)
     ON CONFLICT (schluessel) DO UPDATE SET
       anzahl = CASE WHEN seit <= ?3 THEN 1 ELSE anzahl + 1 END,
       seit = CASE WHEN seit <= ?3 THEN ?2 ELSE seit END
     RETURNING anzahl`)
    .bind(schluessel, jetzt(), jetzt() - SPERRE_SEKUNDEN).first();
  if (zeile.anzahl > MAX_FEHLVERSUCHE) throw new Fehler(429, "Zu viele Versuche. Bitte warte 15 Minuten.");
}

const versucheLoeschen = (env, schluessel) => env.DB.batch([
  env.DB.prepare("DELETE FROM fehlversuche WHERE schluessel = ? OR seit <= ?").bind(schluessel, jetzt() - SPERRE_SEKUNDEN)
]);

/* ---------- Konten ---------- */
function zugangsdaten(daten) {
  const name = String(daten.name || "").trim().replace(/\s+/g, " ");
  const passwort = typeof daten.passwort === "string" ? daten.passwort : "";
  return { name, passwort, schluessel: name.toLowerCase() };
}

function passwortPruefen(passwort) {
  if (passwort.length < 6 || passwort.length > 200) throw new Fehler(400, "Das Passwort braucht mindestens 6 Zeichen.");
}

async function registrieren(request, env) {
  const daten = await koerper(request);
  const { name, passwort, schluessel } = zugangsdaten(daten);
  if (name.length < 2 || name.length > 30) throw new Fehler(400, "Der Name braucht 2 bis 30 Zeichen.");
  passwortPruefen(passwort);
  const versuch = await versuchSchluessel(request, "familiencode");
  await versuchZaehlen(env, versuch);
  // Ohne gesetzten Familiencode bleibt die Registrierung zu
  if (!env.FAMILIENCODE || !await gleich(String(daten.familiencode || "").trim(), env.FAMILIENCODE)) {
    throw new Fehler(403, "Der Familiencode stimmt nicht.");
  }
  await versucheLoeschen(env, versuch);
  const salz = zufall(16);
  const { meta } = await env.DB.prepare(
    "INSERT INTO nutzer (schluessel, name, salz, hash, erstellt) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING")
    .bind(schluessel, name, salz, await passwortHash(passwort, salz), jetzt()).run();
  if (!meta.changes) throw new Fehler(409, "Diesen Namen gibt es schon. Melde dich an oder wähle einen anderen.");
  return neueSitzung(env, { schluessel, name });
}

async function anmelden(request, env) {
  const { passwort, schluessel } = zugangsdaten(await koerper(request));
  const versuch = await versuchSchluessel(request, "anmelden|" + schluessel);
  await versuchZaehlen(env, versuch);
  const nutzer = await env.DB.prepare("SELECT * FROM nutzer WHERE schluessel = ?").bind(schluessel).first();
  // Auch bei unbekanntem Namen rechnen, damit die Antwortzeit nichts verrät
  const hash = await passwortHash(passwort.slice(0, 200), nutzer ? nutzer.salz : "unbekannt");
  if (!nutzer || !await gleich(hash, nutzer.hash)) throw new Fehler(401, "Name oder Passwort stimmt nicht.");
  await versucheLoeschen(env, versuch);
  return neueSitzung(env, nutzer);
}

async function abmelden(request, env) {
  await env.DB.prepare("DELETE FROM sitzungen WHERE token_hash = ?").bind(await sha256(token(request))).run();
  return antwort(200, { ok: true });
}

async function passwortAendern(request, env) {
  const nutzer = await angemeldet(request, env);
  const { alt, neu } = await koerper(request);
  if (typeof alt !== "string" || typeof neu !== "string") throw new Fehler(400, "Die Anfrage ist ungültig.");
  passwortPruefen(neu);
  const versuch = await versuchSchluessel(request, "passwort|" + nutzer.schluessel);
  await versuchZaehlen(env, versuch);
  if (!await gleich(await passwortHash(alt.slice(0, 200), nutzer.salz), nutzer.hash)) {
    throw new Fehler(403, "Das bisherige Passwort stimmt nicht.");
  }
  await versucheLoeschen(env, versuch);
  const salz = zufall(16);
  await env.DB.batch([
    env.DB.prepare("UPDATE nutzer SET salz = ?, hash = ? WHERE schluessel = ?")
      .bind(salz, await passwortHash(neu, salz), nutzer.schluessel),
    // Andere Geräte müssen sich mit dem neuen Passwort anmelden
    env.DB.prepare("DELETE FROM sitzungen WHERE nutzer = ? AND token_hash <> ?")
      .bind(nutzer.schluessel, await sha256(token(request)))
  ]);
  return antwort(200, { ok: true });
}

/* ---------- Rezepte ---------- */
async function rezepteLesen(request, env) {
  const nutzer = await angemeldet(request, env);
  const { results } = await env.DB.prepare("SELECT daten FROM rezepte WHERE privat = 0 OR besitzer = ?")
    .bind(nutzer.schluessel).all();
  // Die Rezepte sind schon JSON. Zusammensetzen statt neu umwandeln spart Rechenzeit.
  const konto = JSON.stringify({ name: nutzer.name, schluessel: nutzer.schluessel });
  return antwort(200, `{"rezepte":[${results.map((zeile) => zeile.daten).join(",")}],"nutzer":${konto}}`);
}

async function rezeptSpeichern(request, env, id) {
  const nutzer = await angemeldet(request, env);
  const rezept = await koerper(request);
  if (typeof rezept.titel !== "string" || !rezept.titel.trim()) throw new Fehler(400, "Rezept braucht einen Titel");
  Object.assign(rezept, { id, besitzer: nutzer.schluessel, besitzerName: nutzer.name, privat: !!rezept.privat });
  const { meta } = await env.DB.prepare(
    `INSERT INTO rezepte (id, besitzer, privat, daten) VALUES (?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET privat = excluded.privat, daten = excluded.daten
     WHERE rezepte.besitzer = excluded.besitzer`)
    .bind(id, nutzer.schluessel, rezept.privat ? 1 : 0, JSON.stringify(rezept)).run();
  if (!meta.changes) throw new Fehler(403, "Dieses Rezept gehört einem anderen Konto.");
  return antwort(200, { ok: true });
}

async function rezeptLoeschen(request, env, id) {
  const nutzer = await angemeldet(request, env);
  const { meta } = await env.DB.prepare("DELETE FROM rezepte WHERE id = ? AND besitzer = ?")
    .bind(id, nutzer.schluessel).run();
  if (!meta.changes && await env.DB.prepare("SELECT 1 FROM rezepte WHERE id = ?").bind(id).first()) {
    throw new Fehler(403, "Dieses Rezept gehört einem anderen Konto.");
  }
  return antwort(200, { ok: true });
}

const WEGE = {
  "GET /api/rezepte": rezepteLesen,
  "POST /api/registrieren": registrieren,
  "POST /api/anmelden": anmelden,
  "POST /api/abmelden": abmelden,
  "POST /api/passwort": passwortAendern
};

function verteilen(request, env) {
  const pfad = new URL(request.url).pathname;
  const weg = WEGE[request.method + " " + pfad];
  if (weg) return weg(request, env);
  const id = pfad.startsWith("/api/rezepte/") ? pfad.slice("/api/rezepte/".length) : "";
  if (ID_MUSTER.test(id)) {
    if (request.method === "PUT") return rezeptSpeichern(request, env, id);
    if (request.method === "DELETE") return rezeptLoeschen(request, env, id);
  }
  throw new Fehler(404, "nicht gefunden");
}

let tabellenDa = false;
async function tabellenAnlegen(env) {
  if (tabellenDa) return;
  await env.DB.batch(TABELLEN.map((befehl) => env.DB.prepare(befehl)));
  tabellenDa = true;
}

export default {
  async fetch(request, env) {
    try {
      await tabellenAnlegen(env);
      return await verteilen(request, env);
    } catch (e) {
      if (e instanceof Fehler) return antwort(e.status, { fehler: e.message, ...e.extra });
      console.error(JSON.stringify({ meldung: "Unerwarteter Fehler", fehler: String(e && e.stack || e) }));
      return antwort(500, { fehler: "Da ist etwas schiefgegangen. Bitte versuch es später noch einmal." });
    }
  }
};
