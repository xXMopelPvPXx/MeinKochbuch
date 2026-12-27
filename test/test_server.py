"""Prüft server.py: python3 -m unittest discover test"""
import http.client
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
import unittest

SERVER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "server", "server.py")
CODE = "test-code"


def freier_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class ServerTest(unittest.TestCase):
    code = CODE

    def setUp(self):
        self.ordner = tempfile.TemporaryDirectory()
        self.port = freier_port()
        umgebung = {**os.environ, "KOCHBUCH_DATEN": self.ordner.name, "KOCHBUCH_PORT": str(self.port), "FAMILIENCODE": self.code}
        self.prozess = subprocess.Popen([sys.executable, "-B", SERVER], env=umgebung, stdout=subprocess.DEVNULL)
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

    def roh(self, methode, pfad, koerper=None, kopf=None):
        verbindung = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        verbindung.request(methode, pfad, koerper, kopf or {})
        antwort = verbindung.getresponse()
        inhalt = antwort.read()
        verbindung.close()
        return antwort, inhalt

    def api(self, methode, pfad, daten=None, token=None):
        kopf = {"Authorization": "Bearer " + token} if token else {}
        antwort, inhalt = self.roh(methode, "/api/" + pfad, json.dumps(daten) if daten is not None else None, kopf)
        return antwort.status, json.loads(inhalt)

    def neu(self, name, **extra):
        return self.api("POST", "registrieren", {"name": name, "passwort": "geheim-1", "familiencode": CODE, **extra})

    def titel(self, token):
        return sorted(r["titel"] for r in self.api("GET", "rezepte", token=token)[1]["rezepte"])


class MitCode(ServerTest):
    def test_konto_braucht_code_und_freien_namen(self):
        self.assertEqual(self.api("GET", "rezepte"), (401, {"fehler": "Bitte anmelden.", "familiencode": True}))
        self.assertEqual(self.neu("Eva", familiencode="falsch")[0], 403)
        self.assertEqual(self.neu("Eva", familiencode=None)[0], 403)
        self.assertEqual(self.neu("Eva", passwort="kurz")[0], 400)
        self.assertEqual(self.neu("Eva")[0], 200)
        self.assertEqual(self.neu("  eva ")[0], 409)

    def test_rezepte_gehoeren_ihrem_konto(self):
        oma, opa = self.neu("Oma")[1]["token"], self.neu("Opa")[1]["token"]
        self.assertEqual(self.api("PUT", "rezepte/suppe", {"titel": "Suppe", "besitzer": "opa"}, oma)[0], 200)
        self.assertEqual(self.api("PUT", "rezepte/geheim", {"titel": "Geheim", "privat": True}, oma)[0], 200)
        self.assertEqual(self.titel(oma), ["Geheim", "Suppe"])
        self.assertEqual(self.titel(opa), ["Suppe"])
        self.assertEqual(self.api("PUT", "rezepte/suppe", {"titel": "Meins"}, opa)[0], 403)
        self.assertEqual(self.api("DELETE", "rezepte/suppe", token=opa)[0], 403)
        self.assertEqual(self.api("PUT", "rezepte/ohne-titel", {"titel": " "}, oma)[0], 400)
        self.assertEqual(self.api("DELETE", "rezepte/suppe", token=oma)[0], 200)
        self.assertEqual(self.titel(opa), [])

    def test_neues_passwort_meldet_andere_geraete_ab(self):
        erstes = self.neu("Lea")[1]["token"]
        zweites = self.api("POST", "anmelden", {"name": "Lea", "passwort": "geheim-1"})[1]["token"]
        self.assertEqual(self.api("POST", "passwort", {"alt": "falsch", "neu": "geheim-2"}, erstes)[0], 403)
        self.assertEqual(self.api("POST", "passwort", {"alt": "geheim-1", "neu": "geheim-2"}, erstes)[0], 200)
        self.assertEqual(self.api("GET", "rezepte", token=zweites)[0], 401)
        self.assertEqual(self.api("GET", "rezepte", token=erstes)[0], 200)
        self.api("POST", "abmelden", token=erstes)
        self.assertEqual(self.api("GET", "rezepte", token=erstes)[0], 401)

    def test_sperre_nach_zehn_fehlversuchen(self):
        self.neu("Tom")
        self.neu("Ida")
        for _ in range(10):
            self.assertEqual(self.api("POST", "anmelden", {"name": "Tom", "passwort": "falsch"})[0], 401)
        self.assertEqual(self.api("POST", "anmelden", {"name": "Tom", "passwort": "geheim-1"})[0], 429)
        self.assertEqual(self.api("POST", "anmelden", {"name": "Ida", "passwort": "geheim-1"})[0], 200)
        for _ in range(10):
            self.assertEqual(self.neu("Neu", familiencode="falsch")[0], 403)
        self.assertEqual(self.neu("Neu")[0], 429)

    def test_dateien(self):
        antwort, _ = self.roh("GET", "/")
        self.assertEqual(antwort.status, 200)
        self.assertIn("default-src 'self'", antwort.headers["Content-Security-Policy"])
        nochmal, inhalt = self.roh("GET", "/", kopf={"If-None-Match": antwort.headers["ETag"]})
        self.assertEqual((nochmal.status, inhalt), (304, b""))
        for pfad in ("/../server/server.py", "/%2e%2e/server/server.py", "/../daten/nutzer.json", "/fehlt.js", "/css"):
            self.assertEqual(self.roh("GET", pfad)[0].status, 404, pfad)

    def test_nicht_gelesener_koerper_stoert_die_naechste_anfrage_nicht(self):
        verbindung = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        verbindung.request("PUT", "/api/rezepte/UNGUELTIG", "GET / HTTP/1.1\r\n\r\n")
        antwort = verbindung.getresponse()
        antwort.read()
        self.assertEqual((antwort.status, antwort.headers["Connection"]), (400, "close"))
        verbindung.close()


class OhneCode(ServerTest):
    code = ""

    def test_registrieren_ist_gesperrt(self):
        self.assertEqual(self.neu("Eva")[0], 403)
        self.assertEqual(self.neu("Eva", familiencode="")[0], 403)


if __name__ == "__main__":
    unittest.main()
