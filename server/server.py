#!/usr/bin/env python3
"""Kleiner Server für "Mein Kochbuch" mit Anmeldung.

Liefert die Seite (Ordner public/) aus, verwaltet Konten (Name + Passwort) und
speichert die Rezepte aller Nutzer in daten/rezepte.json.

- Jedes Rezept gehört dem Konto, das es angelegt hat. Nur dieses Konto darf
  es ändern oder löschen.
- Rezepte sind für alle angemeldeten Nutzer sichtbar, außer sie sind als
  "privat" markiert.
- Passwörter werden nur als gesalzener Hash gespeichert (PBKDF2-SHA256).

Braucht nur Python 3, keine weiteren Pakete. Nur im Heimnetz oder über
Tailscale betreiben, nicht per Portfreigabe ins Internet stellen.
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
MAX_BYTES = 400 * 1024  # ein Rezept mit verkleinertem Foto bleibt deutlich darunter
RUNDEN = 200000
ID_MUSTER = re.compile(r"^[a-z0-9-]{1,60}$")
PFAD_MUSTER = re.compile(r"^/api/rezepte/([^/]+)$")
TYPEN = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
}
sperre = threading.Lock()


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


class Kochbuch(BaseHTTPRequestHandler):
    server_version = "Kochbuch/2"

    def _antwort(self, code, inhalt, typ="application/json; charset=utf-8"):
        if not isinstance(inhalt, bytes):
            inhalt = json.dumps(inhalt, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", typ)
        self.send_header("Content-Length", str(len(inhalt)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(inhalt)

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
            daten = json.loads(self.rfile.read(laenge).decode("utf-8"))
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
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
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
            self._antwort(200, f.read(), typ)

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
            if not hmac.compare_digest(passwort_hash(alt, eintrag["salz"]), eintrag["hash"]):
                time.sleep(1)
                return self._antwort(403, {"fehler": "Das bisherige Passwort stimmt nicht."})
            salz = secrets.token_hex(16)
            with sperre:
                nutzer = laden(NUTZER)
                if key in nutzer:
                    nutzer[key]["salz"] = salz
                    nutzer[key]["hash"] = passwort_hash(neu, salz)
                    speichern(NUTZER, nutzer)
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
        with sperre:
            eintrag = laden(NUTZER).get(key)
        passt = bool(eintrag) and hmac.compare_digest(passwort_hash(passwort, eintrag["salz"]), eintrag["hash"])
        if not passt:
            time.sleep(1)  # bremst das Durchprobieren von Passwörtern
            return self._antwort(401, {"fehler": "Name oder Passwort stimmt nicht."})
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
    print("Kochbuch läuft auf Port %d, Daten in %s" % (PORT, DATEN), flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), Kochbuch).serve_forever()
