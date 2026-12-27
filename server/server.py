#!/usr/bin/env python3
"""Kleiner Server für "Mein Kochbuch" mit Anmeldung.

Liefert die Seite (Ordner public/) aus, verwaltet Konten (Name + Passwort) und
speichert die Rezepte aller Nutzer in daten/rezepte.json.

- Jedes Rezept gehört dem Konto, das es angelegt hat. Nur dieses Konto darf
  es ändern oder löschen.
- Rezepte sind für alle angemeldeten Nutzer sichtbar, außer sie sind als
  "privat" markiert.
- Passwörter werden nur als gesalzener Hash gespeichert (PBKDF2-SHA256).
- Neue Konten brauchen den Familiencode aus der Umgebungsvariable FAMILIENCODE.
  Fehlt sie, kann sich niemand registrieren.

Braucht nur Python 3, keine weiteren Pakete. Verschlüsselt selbst nicht: Im
Internet gehört ein Reverse Proxy mit HTTPS davor, siehe README.
"""
import hashlib
import hmac
import json
import os
import re
import secrets
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ORDNER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(ORDNER)
SEITE = os.path.realpath(os.path.join(WURZEL, "public"))
DATEN = os.environ.get("KOCHBUCH_DATEN", os.path.join(WURZEL, "daten"))
REZEPTE = os.path.join(DATEN, "rezepte.json")
NUTZER = os.path.join(DATEN, "nutzer.json")
SITZUNGEN = os.path.join(DATEN, "sitzungen.json")
PORT = int(os.environ.get("KOCHBUCH_PORT", "8090"))
FAMILIENCODE = os.environ.get("FAMILIENCODE", "").strip()
HINTER_PROXY = os.environ.get("KOCHBUCH_PROXY") == "1"  # Adresse der Besucher aus X-Forwarded-For lesen
MAX_FEHLVERSUCHE = 10
SPERRZEIT = 15 * 60
MAX_BYTES = 400 * 1024  # ein Rezept mit verkleinertem Foto bleibt deutlich darunter
RUNDEN = 200000
ID_MUSTER = re.compile(r"^[a-z0-9-]{1,60}$")
PFAD_MUSTER = re.compile(r"^/api/rezepte/([^/]+)$")
TYPEN = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".woff2": "font/woff2",
}
SCHUTZ = {
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; object-src 'none'; "
                               "base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
}
sperre = threading.Lock()
fehlversuche = {}


def laden(datei):
    try:
        with open(datei, encoding="utf-8") as f:
            daten = json.load(f)
        return daten if isinstance(daten, dict) else {}
    except (OSError, ValueError):
        return {}


def speichern(datei, daten):
    os.makedirs(DATEN, exist_ok=True)
    tmp = datei + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False)
    os.replace(tmp, datei)


def schluessel(name):
    return " ".join(str(name).split()).lower()


def passwort_hash(passwort, salz):
    return hashlib.pbkdf2_hmac("sha256", passwort.encode("utf-8"), bytes.fromhex(salz), RUNDEN).hex()


def token_hash(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def neue_sitzung(nutzer_schluessel):
    token = secrets.token_urlsafe(32)
    sitzungen = laden(SITZUNGEN)
    sitzungen[token_hash(token)] = nutzer_schluessel
    speichern(SITZUNGEN, sitzungen)
    return token


def versuch_zaehlen(wer):
    """Zählt einen Versuch und sagt, ob er noch erlaubt ist. Vor der Prüfung zählen, sonst
    kämen viele gleichzeitige Anfragen durch."""
    jetzt = time.time()
    with sperre:
        for alt in [k for k, (_, seit) in fehlversuche.items() if jetzt - seit > SPERRZEIT]:
            del fehlversuche[alt]
        anzahl, seit = fehlversuche.get(wer, (0, jetzt))
        if anzahl >= MAX_FEHLVERSUCHE:
            return False
        fehlversuche[wer] = (anzahl + 1, seit)
        return True


def versuch_vergessen(wer):
    with sperre:
        fehlversuche.pop(wer, None)


class Kochbuch(BaseHTTPRequestHandler):
    server_version = "Kochbuch/3"
    sys_version = ""
    protocol_version = "HTTP/1.1"  # hält die Verbindung offen, die Seite besteht aus vielen kleinen Dateien
    timeout = 30

    def parse_request(self):
        self.gelesen = False
        return super().parse_request()

    def _antwort(self, code, inhalt, typ="application/json; charset=utf-8", kopf=None):
        if not isinstance(inhalt, bytes):
            inhalt = json.dumps(inhalt, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        if code != 304:
            self.send_header("Content-Type", typ)
            self.send_header("Content-Length", str(len(inhalt)))
        for name, wert in {**SCHUTZ, "Cache-Control": "no-store", **(kopf or {})}.items():
            self.send_header(name, wert)
        # Ein nicht gelesener Körper würde sonst als nächste Anfrage verstanden
        if not self.gelesen and (self.headers.get("Transfer-Encoding") or self.headers.get("Content-Length", "0") != "0"):
            self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(inhalt)

    def _zu_viele(self):
        self._antwort(429, {"fehler": "Zu viele Versuche. Bitte warte 15 Minuten."})

    def _besucher(self):
        if HINTER_PROXY:
            weg = self.headers.get("X-Forwarded-For", "").split(",")[-1].strip()
            if weg:
                return weg
        return self.client_address[0]

    def _pfad(self):
        return self.path.split("?", 1)[0].split("#", 1)[0]

    def _id(self):
        treffer = PFAD_MUSTER.match(self._pfad())
        if not treffer or not ID_MUSTER.match(treffer.group(1)):
            return None
        return treffer.group(1)

    def _json(self):
        """Liest den JSON-Körper der Anfrage; None bei Fehler oder Übergröße."""
        try:
            laenge = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if laenge <= 0 or laenge > MAX_BYTES:
            return None
        try:
            koerper = self.rfile.read(laenge)
            self.gelesen = True
            daten = json.loads(koerper.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return None
        return daten if isinstance(daten, dict) else None

    def _token(self):
        kopf = self.headers.get("Authorization", "")
        return kopf[7:].strip() if kopf.startswith("Bearer ") else ""

    def _nutzer(self):
        """Gibt (schluessel, eintrag) des angemeldeten Kontos zurück oder (None, None). Sperre muss gehalten sein."""
        token = self._token()
        if not token:
            return None, None
        key = laden(SITZUNGEN).get(token_hash(token))
        eintrag = laden(NUTZER).get(key) if key else None
        return (key, eintrag) if eintrag else (None, None)

    def do_GET(self):
        pfad = self._pfad()
        if pfad == "/api/rezepte":
            with sperre:
                key, eintrag = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden.", "familiencode": True})
                sichtbar = [r for r in laden(REZEPTE).values()
                            if not r.get("privat") or r.get("besitzer") == key]
                self._antwort(200, {"rezepte": sichtbar, "nutzer": {"name": eintrag["name"], "schluessel": key}})
        else:
            self._datei("index.html" if pfad == "/" else pfad.lstrip("/"))

    def _datei(self, name):
        """Liefert eine Datei aus public/ aus. Andere Ordner und Dateitypen bleiben gesperrt."""
        ziel = os.path.realpath(os.path.join(SEITE, name))
        typ = TYPEN.get(os.path.splitext(ziel)[1])
        if not typ or not ziel.startswith(SEITE + os.sep) or not os.path.isfile(ziel):
            return self._antwort(404, {"fehler": "nicht gefunden"})
        with open(ziel, "rb") as f:
            inhalt = f.read()
        marke = '"%s"' % hashlib.sha256(inhalt).hexdigest()[:20]
        kopf = {"ETag": marke, "Cache-Control": "no-cache"}
        if marke in self.headers.get("If-None-Match", ""):
            return self._antwort(304, b"", kopf=kopf)
        self._antwort(200, inhalt, typ, kopf)

    def do_POST(self):
        pfad = self._pfad()
        if pfad == "/api/abmelden":
            with sperre:
                token = self._token()
                sitzungen = laden(SITZUNGEN)
                if token and sitzungen.pop(token_hash(token), None) is not None:
                    speichern(SITZUNGEN, sitzungen)
            return self._antwort(200, {"ok": True})
        if pfad == "/api/passwort":
            daten = self._json() or {}
            alt, neu = daten.get("alt", ""), daten.get("neu", "")
            if not isinstance(alt, str) or not isinstance(neu, str) or not 6 <= len(neu) <= 200:
                return self._antwort(400, {"fehler": "Das neue Passwort braucht mindestens 6 Zeichen."})
            with sperre:
                key, eintrag = self._nutzer()
            if not key:
                return self._antwort(401, {"fehler": "Bitte anmelden."})
            wer = "passwort " + key
            if not versuch_zaehlen(wer):
                return self._zu_viele()
            if not hmac.compare_digest(passwort_hash(alt, eintrag["salz"]), eintrag["hash"]):
                return self._antwort(403, {"fehler": "Das bisherige Passwort stimmt nicht."})
            versuch_vergessen(wer)
            salz = secrets.token_hex(16)
            neuer_hash = passwort_hash(neu, salz)
            with sperre:
                nutzer = laden(NUTZER)
                if key in nutzer:
                    nutzer[key]["salz"] = salz
                    nutzer[key]["hash"] = neuer_hash
                    speichern(NUTZER, nutzer)
                diese = token_hash(self._token())
                speichern(SITZUNGEN, {t: k for t, k in laden(SITZUNGEN).items() if k != key or t == diese})
            return self._antwort(200, {"ok": True})
        if pfad not in ("/api/anmelden", "/api/registrieren"):
            return self._antwort(404, {"fehler": "nicht gefunden"})
        daten = self._json() or {}
        name = " ".join(str(daten.get("name", "")).split())
        passwort = daten.get("passwort", "")
        if not isinstance(passwort, str):
            passwort = ""
        key = schluessel(name)
        if pfad == "/api/registrieren":
            if not 2 <= len(name) <= 30:
                return self._antwort(400, {"fehler": "Der Name braucht 2 bis 30 Zeichen."})
            if not 6 <= len(passwort) <= 200:
                return self._antwort(400, {"fehler": "Das Passwort braucht mindestens 6 Zeichen."})
            if not FAMILIENCODE:
                return self._antwort(403, {"fehler": "Neue Konten sind gerade gesperrt. Auf dem Server fehlt der Familiencode."})
            wer = "code " + self._besucher()
            if not versuch_zaehlen(wer):
                return self._zu_viele()
            code = str(daten.get("familiencode") or "").strip()
            if not hmac.compare_digest(code.encode("utf-8"), FAMILIENCODE.encode("utf-8")):
                return self._antwort(403, {"fehler": "Der Familiencode stimmt nicht."})
            versuch_vergessen(wer)
            salz = secrets.token_hex(16)
            eintrag = {"name": name, "salz": salz, "hash": passwort_hash(passwort, salz), "erstellt": int(time.time())}
            with sperre:
                nutzer = laden(NUTZER)
                if key in nutzer:
                    return self._antwort(409, {"fehler": "Diesen Namen gibt es schon. Melde dich an oder wähle einen anderen."})
                nutzer[key] = eintrag
                speichern(NUTZER, nutzer)
                token = neue_sitzung(key)
            return self._antwort(200, {"token": token, "name": name, "schluessel": key})
        # Anmelden
        wer = "anmelden %s %s" % (self._besucher(), key)
        if not versuch_zaehlen(wer):
            return self._zu_viele()
        with sperre:
            eintrag = laden(NUTZER).get(key)
        passt = bool(eintrag) and hmac.compare_digest(passwort_hash(passwort, eintrag["salz"]), eintrag["hash"])
        if not passt:
            return self._antwort(401, {"fehler": "Name oder Passwort stimmt nicht."})
        versuch_vergessen(wer)
        with sperre:
            token = neue_sitzung(key)
        self._antwort(200, {"token": token, "name": eintrag["name"], "schluessel": key})

    def do_PUT(self):
        rezept_id = self._id()
        if not rezept_id:
            return self._antwort(400, {"fehler": "ungültige id"})
        rezept = self._json()
        if rezept is None:
            return self._antwort(400, {"fehler": "Rezept fehlt, ist ungültig oder zu groß"})
        if not isinstance(rezept.get("titel"), str) or not rezept["titel"].strip():
            return self._antwort(400, {"fehler": "Rezept braucht einen Titel"})
        with sperre:
            key, eintrag = self._nutzer()
            if not key:
                return self._antwort(401, {"fehler": "Bitte anmelden."})
            rezepte = laden(REZEPTE)
            besitzer = rezepte.get(rezept_id, {}).get("besitzer")
            if besitzer and besitzer != key:
                return self._antwort(403, {"fehler": "Dieses Rezept gehört einem anderen Konto."})
            rezept["id"] = rezept_id
            rezept["besitzer"] = key
            rezept["besitzerName"] = eintrag["name"]
            rezept["privat"] = bool(rezept.get("privat"))
            rezepte[rezept_id] = rezept
            speichern(REZEPTE, rezepte)
        self._antwort(200, {"ok": True})

    def do_DELETE(self):
        rezept_id = self._id()
        if not rezept_id:
            return self._antwort(400, {"fehler": "ungültige id"})
        with sperre:
            key, _ = self._nutzer()
            if not key:
                return self._antwort(401, {"fehler": "Bitte anmelden."})
            rezepte = laden(REZEPTE)
            besitzer = rezepte.get(rezept_id, {}).get("besitzer")
            if besitzer and besitzer != key:
                return self._antwort(403, {"fehler": "Dieses Rezept gehört einem anderen Konto."})
            if rezepte.pop(rezept_id, None) is not None:
                speichern(REZEPTE, rezepte)
        self._antwort(200, {"ok": True})

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    if not FAMILIENCODE:
        print("FAMILIENCODE ist nicht gesetzt: Neue Konten sind gesperrt.", flush=True)
    print("Kochbuch läuft auf Port %d, Daten in %s" % (PORT, DATEN), flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), Kochbuch).serve_forever()
