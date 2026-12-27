"""Prüft server.py: python3 -m unittest discover test"""
import base64
import hashlib
import http.client
import json
import os
import re
import socket
import subprocess
import sys
import tempfile
import time
import unittest

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SERVER = os.path.join(WURZEL, "server", "server.py")
PASSWORT = "Linsen-mit-Spaetzle-7"


def freier_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class Geraet:
    """Ein Browser mit eigenen Cookies."""

    def __init__(self, port):
        self.port, self.kekse = port, {}

    def anfrage(self, methode, pfad, daten=None, **kopf):
        if self.kekse:
            kopf["Cookie"] = "; ".join("%s=%s" % k for k in self.kekse.items())
        if daten is not None:
            kopf["Content-Type"] = "application/json"
        verbindung = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        verbindung.request(methode, pfad, None if daten is None else json.dumps(daten), {k.replace("_", "-"): v for k, v in kopf.items()})
        antwort = verbindung.getresponse()
        inhalt = antwort.read()
        verbindung.close()
        for zeile in antwort.headers.get_all("Set-Cookie") or []:
            name, wert = zeile.split(";")[0].split("=", 1)
            self.kekse[name] = wert
        return antwort, inhalt

    def api(self, methode, pfad, daten=None, **kopf):
        antwort, inhalt = self.anfrage(methode, "/api/" + pfad, daten, **kopf)
        return antwort.status, json.loads(inhalt) if inhalt else None


class ServerTest(unittest.TestCase):
    def setUp(self):
        self.ordner = tempfile.TemporaryDirectory()
        self.port = freier_port()
        self.umgebung = {**os.environ, "KOCHBUCH_DATEN": self.ordner.name, "KOCHBUCH_PORT": str(self.port), "KOCHBUCH_AUTOR": 'Eva "E"'}
        self.prozess = subprocess.Popen([sys.executable, "-B", SERVER], env=self.umgebung, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(100):
            try:
                socket.create_connection(("127.0.0.1", self.port), 0.2).close()
                break
            except OSError:
                time.sleep(0.05)

    def tearDown(self):
        self.prozess.terminate()
        self.prozess.wait()
        self.ordner.cleanup()

    def link(self):
        text = subprocess.run([sys.executable, "-B", SERVER, "link"], env=self.umgebung, capture_output=True, text=True, check=True).stdout
        return re.search(r"einladung=(\S+)", text).group(1)

    def geraet(self, einladung):
        g = Geraet(self.port)
        self.assertEqual(g.anfrage("GET", "/?einladung=" + einladung)[0].status, 200)
        return g

    def konto(self, name, einladung):
        g = self.geraet(einladung)
        self.assertEqual(g.api("POST", "registrieren", {"name": name, "passwort": PASSWORT, "einladung": einladung})[0], 200)
        return g

    def test_fremdes_geraet_bekommt_nur_leere_404(self):
        for pfad in ("/", "/?einladung=falsch", "/api/rezepte", "/sw.js", "/icon-192.png", "/fehlt"):
            antwort, inhalt = Geraet(self.port).anfrage("GET", pfad)
            self.assertEqual((antwort.status, inhalt), (404, b""), pfad)

    def test_freigeschaltetes_geraet_sieht_nur_die_anmeldung(self):
        g = self.geraet(self.link())
        seite = g.anfrage("GET", "/")[1].decode()
        self.assertNotIn("Kaiserschmarrn", seite)
        self.assertEqual(g.api("GET", "rezepte")[0], 401)

    def test_seite_ist_zusammengesetzt_und_skripte_sind_erlaubt(self):
        g = self.konto("Oma", self.link())
        antwort, inhalt = g.anfrage("GET", "/")
        seite, regel = inhalt.decode(), antwort.headers["Content-Security-Policy"]
        self.assertIn("Kaiserschmarrn", seite)
        self.assertNotIn("{{", re.sub(r"\{\{\s", "", seite))
        self.assertNotIn("unsafe-inline", re.search(r"script-src[^;]*", regel).group(0))
        skripte = re.findall(r"<script>(.*?)</script>", seite, re.S)
        self.assertTrue(skripte)
        for skript in skripte:
            self.assertIn(base64.b64encode(hashlib.sha256(skript.encode()).digest()).decode(), regel)
        self.assertEqual(g.anfrage("GET", "/", If_None_Match=antwort.headers["ETag"])[0].status, 304)

    def test_konten_nur_mit_einladung_und_nur_einmal(self):
        oma = self.konto("Oma", self.link())
        einladung = oma.api("POST", "einladung", {})[1]["token"]
        opa = self.geraet(einladung)
        ohne = {"name": "Opa", "passwort": PASSWORT}
        self.assertEqual(opa.api("POST", "registrieren", ohne)[0], 403)
        self.assertEqual(opa.api("POST", "registrieren", {**ohne, "einladung": einladung})[0], 200)
        self.assertEqual(self.geraet(einladung).api("POST", "registrieren", {**ohne, "name": "Max", "einladung": einladung})[0], 403)

    def test_rezepte_gehoeren_ihrem_konto(self):
        oma = self.konto("Oma", self.link())
        opa = self.konto("Opa", oma.api("POST", "einladung", {})[1]["token"])
        schritt = {"text": "Kochen", "zutaten": ["Linsen", {"name": "Salz", "menge": "etwas"}]}
        self.assertEqual(oma.api("PUT", "rezepte/suppe", {"titel": "Suppe", "schritte": [schritt]})[0], 200)
        self.assertEqual(oma.api("PUT", "rezepte/geheim", {"titel": "Geheim", "privat": True})[0], 200)
        rezepte = opa.api("GET", "rezepte")[1]["rezepte"]
        self.assertEqual([r["titel"] for r in rezepte], ["Suppe"])
        self.assertEqual(rezepte[0]["schritte"], [schritt])
        self.assertEqual(opa.api("PUT", "rezepte/suppe", {"titel": "Meins"})[0], 403)
        self.assertEqual(opa.api("DELETE", "rezepte/suppe")[0], 403)

    def test_altes_konto_meldet_sich_weiter_an(self):
        self.konto("Oma", self.link())
        g = self.geraet(self.link())
        self.assertEqual(g.api("POST", "anmelden", {"name": "Oma", "passwort": "falsch"})[0], 401)
        for runden in (200000, 600000):
            pfad = os.path.join(self.ordner.name, "nutzer.json")
            with open(pfad, encoding="utf-8") as f:
                nutzer = json.load(f)
            salz = "ab" * 16
            nutzer["oma"].update(salz=salz, hash=hashlib.pbkdf2_hmac("sha256", PASSWORT.encode(), bytes.fromhex(salz), runden).hex(), runden=runden)
            if runden == 200000:
                del nutzer["oma"]["runden"]
            with open(pfad, "w", encoding="utf-8") as f:
                json.dump(nutzer, f)
            self.assertEqual(g.api("POST", "anmelden", {"name": "Oma", "passwort": PASSWORT})[0], 200, runden)

    def test_fremde_webseite_darf_nichts_aendern(self):
        oma = self.konto("Oma", self.link())
        self.assertNotEqual(oma.api("PUT", "rezepte/x", {"titel": "X"}, Sec_Fetch_Site="cross-site")[0], 200)
        self.assertEqual(oma.api("GET", "rezepte")[1]["rezepte"], [])


if __name__ == "__main__":
    unittest.main()
