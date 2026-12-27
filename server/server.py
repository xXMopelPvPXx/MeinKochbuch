#!/usr/bin/env python3
"""Server für "Mein Kochbuch": liefert die Seite aus, verwaltet Konten und speichert
die Rezepte der Familie. Braucht nur Python 3, keine weiteren Pakete.

Zugang
- Ein Gerät sieht überhaupt nur etwas, wenn es über einen Einladungslink
  freigeschaltet wurde. Alle anderen bekommen auf jede Anfrage ein leeres 404.
- Freigeschaltete Geräte sehen ohne Anmeldung nur die Anmeldeseite, weder Rezepte
  noch das Kochbuch selbst.
- Konten gibt es nur mit Einladung. Das zuerst angelegte Konto verwaltet das
  Kochbuch: Es lädt ein, sieht alle Konten, entfernt sie und kann alle Geräte sperren.
- Ersten Link für das eigene Gerät erzeugen:  python server/server.py link

Schutz der Daten
- Passwörter nur als gesalzener Hash (PBKDF2-SHA256, 600 000 Runden), Anmeldung
  nur über ein Cookie, das Skripte nicht lesen können (HttpOnly, SameSite).
- Bremse gegen Durchprobieren, strenge Sicherheits-Kopfzeilen (u. a. eine
  Content-Security-Policy, die nur die Skripte der Seite selbst zulässt),
  Prüfung der Herkunft bei allen ändernden Anfragen.
- Tägliche Sicherung von Rezepten und Konten in daten/sicherung/ (14 Tage).
- Jedes Rezept gehört dem Konto, das es angelegt hat; private Rezepte sieht nur dieses.
- Favoriten, Bewertungen, Notizen, Einkaufsliste und eigene Preise liegen beim Konto
  (daten/persoenlich.json) und sind damit auf allen Geräten gleich.
- Für die Familie: Wochenplan und gemeinsame Einkaufsliste (daten/familie.json),
  Kommentare (daten/kommentare.json), Papierkorb für gelöschte Rezepte (30 Tage).
- Rezepte lassen sich von einer Webseite übernehmen (nur https, nur öffentliche Adressen).
- Sicherung: als Verwalter im Konto-Fenster herunterladen; zurückspielen mit
  python server/server.py wiederherstellen <datei>
- Fotos zu Rezepten von sallys-blog.de holt der Server einmal von dort und legt sie
  in daten/bilder/ ab (für den privaten Gebrauch in der Familie).

Von außen nur über HTTPS erreichbar machen (z. B. Tailscale Funnel), nicht per
einfacher Portfreigabe.
"""
import base64
import gzip
import hashlib
import hmac
import html as html_modul
import http.client
import ipaddress
import json
import os
import re
import secrets
import shutil
import socket
import sys
import ssl
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urljoin, urlsplit

os.umask(0o077)  # Daten nur für den Server selbst lesbar anlegen

ORDNER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(ORDNER)
SEITE = os.path.join(WURZEL, "seite")
DATEN = os.environ.get("KOCHBUCH_DATEN", os.path.join(WURZEL, "daten"))
AUTOR = os.environ.get("KOCHBUCH_AUTOR", "").strip() or "Kochbuch"  # steht bei Rezepten ohne eigene Angabe
REZEPTE = os.path.join(DATEN, "rezepte.json")
NUTZER = os.path.join(DATEN, "nutzer.json")
SITZUNGEN = os.path.join(DATEN, "sitzungen.json")
EINLADUNGEN = os.path.join(DATEN, "einladungen.json")
GERAETE = os.path.join(DATEN, "geraete.json")
MEINS = os.path.join(DATEN, "persoenlich.json")
MEINS_PFAD = re.compile(r"^/api/meins/(favoriten|persoenlich|einkauf|preise|vorrat|sammlungen|abgleich)$")
FAMILIE = os.path.join(DATEN, "familie.json")
FAMILIE_PFAD = re.compile(r"^/api/familie/(plan|einkauf)$")
KOMMENTARE = os.path.join(DATEN, "kommentare.json")
KOMMENTAR_PFAD = re.compile(r"^/api/kommentare/([a-z0-9-]{1,60})(?:/([0-9a-f]{12}))?$")
PAPIERKORB = os.path.join(DATEN, "papierkorb.json")
PAPIERKORB_PFAD = re.compile(r"^/api/papierkorb/([a-z0-9-]{1,60})$")
PAPIERKORB_TAGE = 30
RESET_PFAD = re.compile(r"^/api/konten/([^/]{1,200})/reset$")
TAG_MUSTER = re.compile(r"^\d{4}-\d{2}-\d{2}$")
SICHERBAR = ("rezepte.json", "persoenlich.json", "familie.json", "kommentare.json", "papierkorb.json")
ICONS = {"/icon-192.png": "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", "/icon-512.png": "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"}
MANIFEST = {
    "name": "Mein Kochbuch", "short_name": "Kochbuch", "lang": "de", "start_url": "/", "scope": "/",
    "display": "standalone",
    "share_target": {"action": "/", "method": "GET", "params": {"title": "title", "text": "text", "url": "url"}},
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable"},
              {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}]}
# Android färbt die Leisten oben und unten nur nach dieser einen Angabe in den App-Daten.
# Die Seite merkt sich deshalb das gewählte Design in einem Keks, und jede Person bekommt ihre passende Farbe.
DESIGN_KEKS = "kochbuch_design"
AKZENTE = ("tomate", "salbei", "blaubeere", "honig", "pflaume")
LEISTEN_FARBE = {"dunkel": "#0e0f0e", "hell": "#f4f5f3"}


def manifest_fuer(design):
    farbe = LEISTEN_FARBE.get(design, LEISTEN_FARBE["dunkel"])
    return json.dumps(dict(MANIFEST, background_color=farbe, theme_color=farbe))
# Hält eine Kopie der Seite und der zuletzt geladenen Rezepte vor, damit das Kochbuch auch ohne Netz aufgeht
DIENST = r"""const LAGER = "kochbuch-2";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (namen) {
    return Promise.all(namen.filter(function (n) { return n !== LAGER; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
function ablegen(schluessel, antwort) {
  if (antwort.status === 200) { var kopie = antwort.clone(); caches.open(LAGER).then(function (c) { c.put(schluessel, kopie); }); }
  return antwort;
}
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) return;
  var p = u.pathname, schluessel = p + u.search;
  if (p.indexOf("/api/vorschaubild/") === 0 || /\.png$/.test(p)) {
    // Fotos ändern sich nie: sofort aus dem Lager, nur beim ersten Mal aus dem Netz
    e.respondWith(caches.match(schluessel).then(function (da) {
      return da || fetch(r).then(function (a) { return ablegen(schluessel, a); });
    }));
  } else if (p === "/") {
    // Die Seite: frisch aus dem Netz, bei langsamer Verbindung nach drei Sekunden die gemerkte Fassung
    e.respondWith(new Promise(function (fertig) {
      var erledigt = false;
      function aus(antwort) { if (!erledigt && antwort) { erledigt = true; fertig(antwort); } }
      var uhr = setTimeout(function () { caches.match("/").then(aus); }, 3000);
      fetch(r).then(function (a) { clearTimeout(uhr); aus(ablegen("/", a)); }).catch(function () {
        clearTimeout(uhr);
        caches.match("/").then(function (da) { aus(da || Response.error()); });
      });
    }));
  } else if (p === "/api/rezepte" || /\.webmanifest$/.test(p)) {
    e.respondWith(fetch(r).then(function (a) { return ablegen(schluessel, a); }).catch(function () {
      return caches.match(schluessel).then(function (da) { return da || Response.error(); });
    }));
  }
});
"""
import_zaehler = {}
SICHERUNG = os.path.join(DATEN, "sicherung")
PORT = int(os.environ.get("KOCHBUCH_PORT", "8090"))
MAX_BYTES = 1500 * 1024  # ein Rezept mit Titelfoto und einigen Schritt-Fotos bleibt darunter
MAX_REZEPTE = 2000
RUNDEN = 600000         # für neue und beim nächsten Anmelden erneuerte Passwörter
RUNDEN_ALT = 200000     # Konten ohne Angabe stammen aus der früheren Fassung
ID_MUSTER = re.compile(r"^[a-z0-9-]{1,60}$")
PFAD_MUSTER = re.compile(r"^/api/rezepte/([^/]+)$")
EINLADUNG_PFAD = re.compile(r"^/api/einladung/([A-Za-z0-9_-]{10,80})$")
EINLADUNG_MUSTER = re.compile(r"^[A-Za-z0-9_-]{10,80}$")
KONTO_PFAD = re.compile(r"^/api/konten/([^/]{1,200})$")
KEKS = "kochbuch"
GERAET_KEKS = "kochbuch_geraet"
SITZUNG_TAGE = 180
GERAET_TAGE = 400
EINLADUNG_TAGE = 7
FEHLER_FENSTER = 600   # Sekunden
FEHLER_GRENZE = 20     # so viele Fehlversuche insgesamt im Fenster, dann Pause
NAMEN_GRENZE = 8       # so viele Fehlversuche für einen Namen im Fenster, dann Pause für diesen Namen
SCHWACH = {"12345678", "123456789", "1234567890", "password", "passwort", "passwort1", "password1", "qwertzui",
           "qwertyui", "qwertz123", "qwerty123", "11111111", "00000000", "abcdefgh", "iloveyou", "kochbuch",
           "meinkochbuch", "hallo123", "hallo1234", "geheim12", "geheim123"}
sperre = threading.Lock()
fehlversuche = []
fehler_namen = {}
fehler_sperre = threading.Lock()
TOR_SEITE = r'''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#f4f5f3">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0e0f0e">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Mein Kochbuch</title>
<style>
:root { color-scheme: light dark; --bg: #f4f5f3; --fl: #ffffff; --ink: #161816; --mu: #636a65; --li: #c9cec8; --err: #c2410c; }
@media (prefers-color-scheme: dark) { :root { --bg: #0e0f0e; --fl: #171917; --ink: #eceeeb; --mu: #9da49f; --li: #3d433d; --err: #ff9a5c; } }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px 16px; background: var(--bg); color: var(--ink); font: 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
main { width: min(420px, 100%); }
h1 { margin: 0 0 22px; font: 400 44px/1.05 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
form { display: grid; gap: 14px; padding: 24px; border-radius: 24px; background: var(--fl); border: 1px solid var(--li); }
h2 { margin: 0; font-size: 20px; }
label { display: grid; gap: 6px; font-size: 14px; font-weight: 600; }
input { font: inherit; font-weight: 400; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--li); background: var(--bg); color: var(--ink); }
input:focus-visible, button:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
button { font: inherit; font-weight: 600; padding: 12px 18px; border-radius: 999px; border: 1px solid var(--ink); background: var(--ink); color: var(--bg); cursor: pointer; }
button.still { background: none; color: var(--ink); border-color: var(--li); }
button[disabled] { opacity: 0.6; cursor: default; }
p { margin: 0; font-size: 14px; color: var(--mu); }
p:empty { display: none; }
#fehler { color: var(--err); font-weight: 600; }
[hidden] { display: none !important; }
</style>
</head>
<body>
<main>
<h1>Mein Kochbuch</h1>
<form id="f" novalidate>
<h2 id="titel">Anmelden</h2>
<label id="namefeld">Name<input id="name" type="text" maxlength="30" autocomplete="username"></label>
<label>Passwort<input id="pw" type="password" maxlength="200" autocomplete="current-password"></label>
<p id="hinweis"></p>
<p id="fehler" role="alert"></p>
<button type="submit" id="los">Anmelden</button>
<button type="button" class="still" id="wechsel" hidden></button>
</form>
</main>
<script>
(function () {
  var einladung = "", neu = false, reset = "";
  try { einladung = new URLSearchParams(location.search).get("einladung") || ""; } catch (e) {}
  function el(id) { return document.getElementById(id); }
  function zeige() {
    el("titel").textContent = reset ? "Neues Passwort für " + reset : (neu ? "Konto anlegen" : "Anmelden");
    el("los").textContent = reset ? "Passwort speichern" : (neu ? "Konto anlegen" : "Anmelden");
    el("namefeld").hidden = !!reset;
    el("pw").setAttribute("autocomplete", neu || reset ? "new-password" : "current-password");
    el("hinweis").textContent = reset ? "Wähle ein neues Passwort mit mindestens 8 Zeichen." : (neu ? "Wähle einen Namen und ein Passwort mit mindestens 8 Zeichen." : (einladung ? "" : "Ein Konto gibt es nur mit einer Einladung."));
    el("wechsel").hidden = !einladung || !!reset;
    el("wechsel").textContent = neu ? "Ich habe schon ein Konto" : "Neues Konto anlegen";
  }
  zeige();
  if (einladung) {
    fetch("api/einladung/" + encodeURIComponent(einladung)).then(function (a) { return a.json(); }).then(function (d) {
      if (d && d.reset) reset = String(d.reset);
      else if (d && d.gueltig) neu = true;
      else einladung = "";
      zeige();
    }).catch(function () {});
  }
  el("wechsel").addEventListener("click", function () { neu = !neu; el("fehler").textContent = ""; zeige(); });
  el("f").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = el("name").value.trim(), pw = el("pw").value;
    if ((!name && !reset) || !pw) { el("fehler").textContent = reset ? "Bitte ein Passwort eingeben." : "Bitte Name und Passwort eingeben."; return; }
    el("los").disabled = true;
    fetch("api/" + (reset ? "zuruecksetzen" : (neu ? "registrieren" : "anmelden")), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name, passwort: pw, einladung: einladung })
    }).then(function (a) {
      return a.json().then(function (d) { return { ok: a.ok, d: d || {} }; });
    }).then(function (x) {
      if (x.ok && x.d.ok) {
        /* Mit Einladung im Link die Adresse aufräumen, sonst die Seite einfach neu laden */
        if (location.search) location.replace(location.pathname + location.hash); else location.reload();
        return;
      }
      el("fehler").textContent = x.d.fehler || "Das hat nicht geklappt.";
      el("los").disabled = false;
    }).catch(function () {
      el("fehler").textContent = "Der Server ist gerade nicht erreichbar.";
      el("los").disabled = false;
    });
  });
})();
</script>
</body>
</html>
'''.encode("utf-8")

# Fotos von der Originalseite eines Rezepts
BILDER = os.path.join(DATEN, "bilder")
BILD_QUELLE = os.environ.get("KOCHBUCH_BILDQUELLE", "https://sallys-blog.de/rezepte/")
BILD_PFAD = re.compile(r"^/api/vorschaubild/([a-z0-9-]{1,120})$")
BILD_TYPEN = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
BILD_RE = re.compile(r"https://a\.storyblok\.com/f/\d+/(\d+)x(\d+)/[0-9a-f]+/[^\"'\s/<>()\\]+\.(?:jpe?g|png|webp)", re.I)
OG_RE = (re.compile(r"""<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']""", re.I),
         re.compile(r"""<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']""", re.I))
MAX_BILD = 4 * 1024 * 1024
BILD_PAUSE = 6 * 3600  # nach einem Fehlschlag so lange nicht erneut versuchen
bild_sperre = threading.Lock()


def protokoll(text):
    print("%s  %s" % (time.strftime("%Y-%m-%d %H:%M:%S"), text), flush=True)


def laden(datei):
    try:
        with open(datei, encoding="utf-8") as f:
            daten = json.load(f)
        return daten if isinstance(daten, dict) else {}
    except (OSError, ValueError):
        return {}


lese_merker = {}


def nachsehen(datei):
    """Wie laden(), merkt sich den Inhalt aber, bis sich die Datei ändert. Nur zum Lesen:
    Das Ergebnis darf nicht verändert werden."""
    try:
        info = os.stat(datei)
    except OSError:
        return {}
    stand = (info.st_mtime_ns, info.st_size)
    treffer = lese_merker.get(datei)
    if not treffer or treffer[0] != stand:
        treffer = lese_merker[datei] = (stand, laden(datei))
    return treffer[1]


def sichern(datei):
    """Hebt einmal am Tag den Stand von Rezepten und Konten auf, bevor er überschrieben wird."""
    if datei not in (REZEPTE, NUTZER, MEINS, FAMILIE, KOMMENTARE) or not os.path.isfile(datei):
        return
    try:
        os.makedirs(SICHERUNG, exist_ok=True)
        name = os.path.basename(datei)[:-5]
        ziel = os.path.join(SICHERUNG, "%s-%s.json" % (name, time.strftime("%Y-%m-%d")))
        if os.path.exists(ziel):
            return
        shutil.copyfile(datei, ziel)
        for alt in sorted(f for f in os.listdir(SICHERUNG) if f.startswith(name + "-"))[:-14]:
            os.remove(os.path.join(SICHERUNG, alt))
    except OSError:
        pass


def speichern(datei, daten):
    os.makedirs(DATEN, exist_ok=True)
    sichern(datei)
    tmp = datei + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False)
    os.replace(tmp, datei)


def schluessel(name):
    return " ".join(str(name).split()).lower()


def passwort_hash(passwort, salz, runden):
    return hashlib.pbkdf2_hmac("sha256", passwort.encode("utf-8"), bytes.fromhex(salz), runden).hex()


def passwort_mangel(name, passwort):
    """Gibt zurück, was an einem neuen Passwort nicht passt, oder None."""
    if not isinstance(passwort, str) or not 8 <= len(passwort) <= 200:
        return "Das Passwort braucht mindestens 8 Zeichen."
    klein = passwort.lower()
    if klein in SCHWACH or klein == schluessel(name) or len(set(passwort)) < 4:
        return "Dieses Passwort ist zu leicht zu erraten. Bitte wähle ein anderes."
    return None


def token_hash(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def neue_sitzung(nutzer_schluessel):
    token = secrets.token_urlsafe(32)
    jetzt = time.time()
    sitzungen = {h: e for h, e in laden(SITZUNGEN).items()
                 if not isinstance(e, dict) or jetzt - e.get("t", 0) < SITZUNG_TAGE * 86400}
    sitzungen[token_hash(token)] = {"n": nutzer_schluessel, "t": int(jetzt)}
    speichern(SITZUNGEN, sitzungen)
    return token


def neues_geraet():
    token = secrets.token_urlsafe(32)
    geraete = laden(GERAETE)
    geraete[token_hash(token)] = {"t": int(time.time())}
    speichern(GERAETE, geraete)
    return token


def neue_einladung(von, konto=None, reset=None):
    """konto=None: erlaubt genau ein neues Konto. Sonst schaltet der Link nur Geräte frei.
    reset=Konto: Mit dem Link lässt sich für dieses Konto ein neues Passwort setzen."""
    token = secrets.token_urlsafe(18)
    einladungen = offene_einladungen()
    einladungen[token_hash(token)] = {"t": int(time.time()), "von": von, "konto": konto}
    if reset:
        einladungen[token_hash(token)]["reset"] = reset
    speichern(EINLADUNGEN, einladungen)
    return token


def gebremst(neuer_fehler=False, name=None):
    """Zählt Fehlversuche (insgesamt und je Name). True, wenn gerade zu viele aufgelaufen sind."""
    jetzt = time.time()
    with fehler_sperre:
        fehlversuche[:] = [t for t in fehlversuche if jetzt - t < FEHLER_FENSTER]
        liste = None
        if name is not None:
            liste = [t for t in fehler_namen.get(name, []) if jetzt - t < FEHLER_FENSTER]
        if neuer_fehler:
            fehlversuche.append(jetzt)
            if liste is not None:
                liste.append(jetzt)
        if name is not None:
            if len(fehler_namen) > 500:
                fehler_namen.clear()
            if liste:
                fehler_namen[name] = liste
            else:
                fehler_namen.pop(name, None)
        # Ein angegebener Name sperrt nur sich selbst (kein Aussperren der ganzen Familie);
        # die globale Grenze bremst nur namenlose Versuche wie das Raten von Einladungslinks.
        if name is not None:
            return liste is not None and len(liste) >= NAMEN_GRENZE
        return len(fehlversuche) >= FEHLER_GRENZE


def verwalter(nutzer):
    """Das zuerst angelegte Konto verwaltet das Kochbuch."""
    return min(nutzer, key=lambda k: nutzer[k].get("erstellt", 0)) if nutzer else None


def offene_einladungen():
    jetzt = time.time()
    return {h: e for h, e in laden(EINLADUNGEN).items()
            if isinstance(e, dict) and jetzt - e.get("t", 0) < EINLADUNG_TAGE * 86400}


# ---------- Persönliches je Konto: Favoriten, Bewertungen und Notizen, Einkaufsliste, eigene Preise ----------
def favoriten_pruefen(wert):
    if not isinstance(wert, list):
        return None
    aus = []
    for x in wert:
        if isinstance(x, str) and ID_MUSTER.match(x) and x not in aus:
            aus.append(x)
    return aus[:3000]


def notiz_pruefen(wert):
    """Ein Eintrag zu einem Rezept: Sterne, Kochtage, Notiz. Leere Einträge werden zu None."""
    if not isinstance(wert, dict):
        return None
    aus = {}
    sterne = wert.get("sterne")
    if isinstance(sterne, (int, float)) and not isinstance(sterne, bool) and 1 <= sterne <= 5:
        aus["sterne"] = int(sterne)
    gekocht = wert.get("gekocht")
    if isinstance(gekocht, list):
        tage = [t for t in gekocht if isinstance(t, str) and re.match(r"^\d{4}-\d{2}-\d{2}$", t)][-100:]
        if tage:
            aus["gekocht"] = tage
    notiz = wert.get("notiz")
    if isinstance(notiz, str) and notiz.strip():
        aus["notiz"] = notiz[:4000]
    return aus or None


def persoenlich_pruefen(wert):
    if not isinstance(wert, dict):
        return None
    aus = {}
    for rezept_id, eintrag in list(wert.items())[:3000]:
        eintrag = notiz_pruefen(eintrag) if isinstance(rezept_id, str) and ID_MUSTER.match(rezept_id) else None
        if eintrag:
            aus[rezept_id] = eintrag
    return aus


def einkauf_pruefen(wert):
    if not isinstance(wert, list):
        return None
    return [e for e in wert[:300] if isinstance(e, dict) and isinstance(e.get("posten"), list)]


def preise_pruefen(wert):
    if not isinstance(wert, dict):
        return None
    aus = {}
    for markt, liste in list(wert.items())[:10]:
        if not (isinstance(markt, str) and re.match(r"^[a-z]{1,20}$", markt) and isinstance(liste, dict)):
            continue
        sauber = {k: round(float(v), 2) for k, v in list(liste.items())[:500]
                  if isinstance(k, str) and re.match(r"^[a-z0-9-]{1,40}$", k)
                  and isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v < 1000}
        if sauber:
            aus[markt] = sauber
    return aus


def vorrat_pruefen(wert):
    if not isinstance(wert, list):
        return None
    aus, gesehen = [], set()
    for x in wert:
        if isinstance(x, str) and x.strip() and x.strip().lower() not in gesehen:
            gesehen.add(x.strip().lower())
            aus.append(x.strip()[:60])
    return aus[:300]


def sammlungen_pruefen(wert):
    if not isinstance(wert, dict):
        return None
    aus = {}
    for name, ids in list(wert.items())[:50]:
        if isinstance(name, str) and name.strip() and isinstance(ids, list):
            aus[name.strip()[:40]] = favoriten_pruefen(ids)
    return aus


MEINS_PRUEFER = {"favoriten": favoriten_pruefen, "persoenlich": persoenlich_pruefen, "einkauf": einkauf_pruefen,
                 "preise": preise_pruefen, "vorrat": vorrat_pruefen, "sammlungen": sammlungen_pruefen}
MEINS_LEER = {"favoriten": list, "persoenlich": dict, "einkauf": list, "preise": dict, "vorrat": list, "sammlungen": dict}


def meins_von(alle, key):
    """Der gespeicherte Stand eines Kontos, immer mit allen Feldern."""
    eintrag = alle.get(key) if isinstance(alle.get(key), dict) else {}
    return {feld: (pruefer(eintrag.get(feld)) or MEINS_LEER[feld]()) for feld, pruefer in MEINS_PRUEFER.items()}


def meins_mischen(dort, hier):
    """Führt den Stand eines Geräts (hier) mit dem des Kontos (dort) zusammen, ohne etwas zu verlieren."""
    for rezept_id in hier["favoriten"]:
        if rezept_id not in dort["favoriten"]:
            dort["favoriten"].append(rezept_id)
    for rezept_id, neu in hier["persoenlich"].items():
        alt = dort["persoenlich"].get(rezept_id, {})
        tage = sorted(set(alt.get("gekocht", [])) | set(neu.get("gekocht", [])))[-100:]
        gemischt = {"sterne": neu.get("sterne") or alt.get("sterne"), "notiz": neu.get("notiz") or alt.get("notiz"), "gekocht": tage}
        dort["persoenlich"][rezept_id] = {k: v for k, v in gemischt.items() if v}
    bekannt = {e.get("id") for e in dort["einkauf"]}
    dort["einkauf"].extend(e for e in hier["einkauf"] if e.get("id") not in bekannt)
    for markt, liste in hier["preise"].items():
        dort["preise"].setdefault(markt, {}).update(liste)
    dort["vorrat"] = vorrat_pruefen(dort["vorrat"] + hier["vorrat"])
    for name, ids in hier["sammlungen"].items():
        dort["sammlungen"][name] = favoriten_pruefen(dort["sammlungen"].get(name, []) + ids)
    return dort


# ---------- Für alle gemeinsam: Wochenplan, Familienliste, Kommentare, Papierkorb ----------
def plan_pruefen(wert):
    if not isinstance(wert, list):
        return None
    return [{"id": e["id"], "titel": str(e.get("titel", ""))[:200], "wer": str(e.get("wer", ""))[:30]}
            for e in wert[:12] if isinstance(e, dict) and isinstance(e.get("id"), str) and ID_MUSTER.match(e["id"])]


def familie_laden():
    daten = laden(FAMILIE)
    grenze = time.strftime("%Y-%m-%d", time.localtime(time.time() - 60 * 86400))
    plan = {tag: plan_pruefen(liste) for tag, liste in (daten.get("plan") if isinstance(daten.get("plan"), dict) else {}).items()
            if isinstance(tag, str) and TAG_MUSTER.match(tag) and tag >= grenze and plan_pruefen(liste)}
    return {"plan": plan, "einkauf": einkauf_pruefen(daten.get("einkauf")) or []}


def papierkorb_laden():
    jetzt = time.time()
    return {k: e for k, e in laden(PAPIERKORB).items()
            if isinstance(e, dict) and isinstance(e.get("rezept"), dict) and jetzt - e.get("t", 0) < PAPIERKORB_TAGE * 86400}


# ---------- Rezept von einer Webseite übernehmen ----------
LD_RE = re.compile(r"<script[^>]+type=[\"']application/ld\+json[\"'][^>]*>(.*?)</script>", re.S | re.I)


def oeffentlich(url):
    """Nur https und nur Adressen im Internet, nichts im eigenen Netz."""
    if BILD_QUELLE.startswith("http://localhost") and url.startswith("http://localhost"):
        return True  # nur für Tests
    teile = urlsplit(url)
    if teile.scheme != "https" or not teile.hostname:
        return False
    try:
        for info in socket.getaddrinfo(teile.hostname, 443):
            ip = ipaddress.ip_address(info[4][0])
            if not ip.is_global:
                return False
    except (OSError, ValueError):
        return False
    return True


ABRUF_KOPF = {
    "User-Agent": "Mozilla/5.0 (compatible; MeinKochbuch/5; privates Familienkochbuch)",
    "Accept": "text/html,application/xhtml+xml,image/*;q=0.9,*/*;q=0.8",
    "Accept-Language": "de-DE,de;q=0.9",
}


def feste_ip(host, port):
    """Löst den Namen einmal auf und gibt die erste öffentliche IP zurück.
    Wirft, sobald irgendeine Adresse ins eigene Netz zeigt."""
    gewaehlt = None
    for info in socket.getaddrinfo(host, port, type=socket.SOCK_STREAM):
        adr = info[4][0]
        if not ipaddress.ip_address(adr).is_global:
            raise ValueError("Adresse im eigenen Netz")
        if gewaehlt is None:
            gewaehlt = adr
    if gewaehlt is None:
        raise ValueError("Name nicht auflösbar")
    return gewaehlt


def holen_sicher(url, grenze, spruenge=3):
    """Holt eine Seite oder ein Bild, aber nur über https von einer öffentlichen Adresse.
    Die geprüfte IP wird festgenagelt, damit sich der Name zwischen Prüfung und Abruf nicht
    auf ein internes Ziel umbiegen lässt (Schutz vor DNS-Rebinding). Jede Weiterleitung wird
    einzeln neu geprüft."""
    if BILD_QUELLE.startswith("http://localhost") and url.startswith("http://localhost"):
        return holen(url, grenze)  # nur für Tests
    teile = urlsplit(url)
    if teile.scheme != "https" or not teile.hostname:
        raise ValueError("nur https erlaubt")
    port = teile.port or 443
    ip = feste_ip(teile.hostname, port)
    pfad = teile.path or "/"
    if teile.query:
        pfad += "?" + teile.query
    ctx = ssl.create_default_context()
    verbindung = http.client.HTTPSConnection(teile.hostname, port, timeout=15, context=ctx)
    try:
        verbindung.sock = ctx.wrap_socket(socket.create_connection((ip, port), timeout=15),
                                          server_hostname=teile.hostname)
        verbindung.request("GET", pfad, headers=ABRUF_KOPF)
        antwort = verbindung.getresponse()
        if antwort.status in (301, 302, 303, 307, 308):
            ort = antwort.getheader("Location")
            if not ort or spruenge <= 0:
                raise ValueError("zu viele Weiterleitungen")
            antwort.read()
            return holen_sicher(urljoin(url, ort), grenze, spruenge - 1)
        typ = antwort.headers.get_content_type()
        daten = antwort.read(grenze + 1)
    finally:
        verbindung.close()
    if len(daten) > grenze:
        raise ValueError("zu groß")
    return daten, typ


def klartext(wert):
    text = re.sub(r"<[^>]+>", " ", str(wert or ""))
    return " ".join(html_modul.unescape(text).split())


def rezept_suchen(knoten, tiefe=0):
    """Sucht in den strukturierten Daten einer Seite (schema.org) das Rezept, auch wenn es verschachtelt ist."""
    if tiefe > 6:
        return None
    if isinstance(knoten, list):
        for teil in knoten:
            fund = rezept_suchen(teil, tiefe + 1)
            if fund:
                return fund
    elif isinstance(knoten, dict):
        art = knoten.get("@type")
        if art == "Recipe" or (isinstance(art, list) and "Recipe" in art):
            return knoten
        for wert in knoten.values():
            if isinstance(wert, (dict, list)):
                fund = rezept_suchen(wert, tiefe + 1)
                if fund:
                    return fund
    return None


def minuten(wert):
    treffer = re.match(r"^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?", str(wert or ""))
    if not treffer:
        return 0
    tage, stunden, mins = (int(x or 0) for x in treffer.groups())
    return min(tage * 1440 + stunden * 60 + mins, 6000)


def zutat_putzen(wert):
    """Räumt eine Zutatenzeile auf, wie Rezeptseiten sie liefern: „4  Ei(er)“ wird zu „4 Eier“,
    „250 g Butter , weiche“ zu „250 g Butter, weiche“, „n. B. Rosinen“ zu „Rosinen nach Belieben“."""
    text = klartext(wert).replace(" ,", ",")
    menge = re.match(r"^\s*(\d+(?:[.,]\d+)?)", text)
    mehrere = bool(menge) and float(menge.group(1).replace(",", ".")) > 1 or bool(re.match(r"^\s*\d+\s+\d/\d", text))
    text = re.sub(r"(\w)\((n|en|e|er|s|se)\)", lambda t: t.group(1) + (t.group(2) if mehrere else ""), text)
    text = re.sub(r"([a-zäöüß])/(n|en|e|er)(?=[\s,]|$)", lambda t: t.group(1) + (t.group(2) if mehrere else ""), text)
    treffer = re.match(r"^n\.\s?B\.\s+(.+)$", text)
    if treffer:
        text = treffer.group(1) + " nach Belieben"
    return text.strip()


def schritte_lesen(wert, aus=None):
    aus = [] if aus is None else aus
    if isinstance(wert, str):
        aus.extend(z for z in (klartext(t) for t in re.split(r"\n+|</p>|</li>|<br\s*/?>", wert)) if z)
    elif isinstance(wert, list):
        for teil in wert:
            schritte_lesen(teil, aus)
    elif isinstance(wert, dict):
        if wert.get("itemListElement"):
            schritte_lesen(wert["itemListElement"], aus)
        elif wert.get("text"):
            text, name = klartext(wert["text"]), klartext(wert.get("name"))
            aus.append("%s: %s" % (name, text) if name and name not in text and len(name) <= 48 and ":" not in name else text)
    return aus


def schritte_teilen(schritte):
    """Steht die ganze Zubereitung in einem einzigen langen Absatz, wird sie an Satzenden in Schritte geteilt."""
    if len(schritte) != 1 or len(schritte[0]) < 350:
        return schritte
    aus, stueck = [], ""
    for satz in re.split(r"(?<=[.!?])\s+(?=[A-ZÄÖÜ])", schritte[0]):
        if stueck and len(stueck) + len(satz) > 240:
            aus.append(stueck)
            stueck = satz
        else:
            stueck = (stueck + " " + satz).strip()
    if stueck:
        aus.append(stueck)
    return aus


KATEGORIE_WORTE = (
    ("Backen", r"kuchen|torte|back|brot|brötchen|gebäck|keks|plätzchen|muffin|pizza|teig"),
    ("Suppen", r"suppe|eintopf"), ("Salate", r"salat"), ("Saucen & Dips", r"sauce|soße|dip|pesto|dressing|marinade|chutney"),
    ("Frühstück", r"frühstück|müsli|porridge"), ("Getränke", r"getränk|drink|smoothie|cocktail|punsch"),
    ("Süßes", r"dessert|nachtisch|süßspeise|pudding|creme|eis\b|kompott"), ("Snacks", r"snack|fingerfood|häppchen"),
    ("Vorspeisen", r"vorspeise"), ("Beilagen", r"beilage"), ("Hauptgerichte", r"hauptspeise|hauptgericht|hauptgang|fleisch|fisch|nudel|pasta|auflauf"),
)


def kategorie_raten(*texte):
    text = " ".join(str(t or "") for t in texte).lower()
    for name, muster in KATEGORIE_WORTE:
        if re.search(muster, text):
            return name
    return ""


def rezept_von_seite(url):
    """Liest ein Rezept von einer Webseite. Gibt ein Wörterbuch für das Formular zurück oder None."""
    seite, _ = holen_sicher(url, 4 * 1024 * 1024)
    text = seite.decode("utf-8", "replace")
    r = None
    for block in LD_RE.findall(text):
        try:
            r = rezept_suchen(json.loads(block.strip(), strict=False))   # manche Seiten haben Zeilenumbrüche mitten im Text
        except ValueError:
            continue
        if r:
            break
    return rezept_aus_ld(r, url) if r else None


def rezept_aus_ld(r, url):
    """Macht aus den Rezeptdaten einer Seite (schema.org) ein Wörterbuch für das Formular."""
    bild = r.get("image")
    while isinstance(bild, list) and bild:
        bild = bild[0]
    if isinstance(bild, dict):
        bild = bild.get("url")
    menge = r.get("recipeYield")
    menge = menge[0] if isinstance(menge, list) and menge else menge
    zahl = re.search(r"\d+", str(menge or ""))
    autor = r.get("author")
    autor = autor[0] if isinstance(autor, list) and autor else autor
    autor = klartext(autor.get("name") if isinstance(autor, dict) else autor)
    seitenname = (urlsplit(url).hostname or "").replace("www.", "")
    worte = r.get("keywords")
    worte = [klartext(w) for w in (worte.split(",") if isinstance(worte, str) else worte if isinstance(worte, list) else [])]
    art = r.get("recipeCategory")
    art = ", ".join(str(a) for a in art) if isinstance(art, list) else str(art or "")
    tags = [w for w in worte if re.fullmatch(r"(?i)vegetarisch|vegan|schnell|einfach|glutenfrei|laktosefrei|low carb|party|weihnachten|ostern|sommer|kinder", w)][:5]
    aus = {
        "titel": klartext(r.get("name"))[:200],
        "beschreibung": klartext(r.get("description"))[:300],
        "portionen": min(int(zahl.group(0)), 100) if zahl else 0,
        "zeiten": {"vorbereitung": minuten(r.get("prepTime")), "garzeit": minuten(r.get("cookTime"))},
        "zutaten": [z for z in (zutat_putzen(x) for x in (r.get("recipeIngredient") or []) if isinstance(x, str)) if z][:120],
        "schritte": schritte_teilen(schritte_lesen(r.get("recipeInstructions")))[:60],
        "kategorie": kategorie_raten(art, " ".join(worte), r.get("name")),
        "tags": tags,
        "quelle": "Nach einem Rezept von %s" % ("%s auf %s" % (autor, seitenname) if autor and autor.lower() not in seitenname else seitenname),
        "quelleUrl": url,
    }
    if not aus["zeiten"]["vorbereitung"] and not aus["zeiten"]["garzeit"]:
        aus["zeiten"]["vorbereitung"] = minuten(r.get("totalTime"))
    if isinstance(bild, str) and bild.startswith("http"):
        if "a.storyblok.com" in bild and "/m/" not in bild:
            bild += "/m/1200x0"
        try:
            daten, typ = holen_sicher(bild, 3 * 1024 * 1024)
            if typ in BILD_TYPEN:
                aus["bild"] = "data:%s;base64,%s" % (typ, base64.b64encode(daten).decode("ascii"))
        except Exception:
            pass
    return aus if aus["titel"] and (aus["zutaten"] or aus["schritte"]) else None


def skript_regel(inhalt):
    """Content-Security-Policy, die nur genau die Skripte zulässt, die in der Seite stehen."""
    hashes = " ".join("'sha256-%s'" % base64.b64encode(hashlib.sha256(s).digest()).decode("ascii")
                      for s in re.findall(rb"<script>(.*?)</script>", inhalt, re.S))
    return ("default-src 'none'; script-src %s; style-src 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; "
            "manifest-src 'self'; worker-src 'self'; "
            "base-uri 'none'; form-action 'self'; frame-ancestors 'none'" % (hashes or "'none'"))


TOR_REGEL = skript_regel(TOR_SEITE)
API_REGEL = "default-src 'none'; frame-ancestors 'none'"
seite_merker = {"stand": None, "inhalt": b"", "regel": "", "gepackt": b"", "etag": ""}


def seite_teile():
    """Alle Dateien der Seite in der Reihenfolge, in der sie zusammengesetzt werden."""
    teile = {}
    for ordner, endung in (("css", ".css"), ("rezepte", ".js"), ("js", ".js")):
        pfad = os.path.join(SEITE, ordner)
        teile[ordner] = [os.path.join(pfad, name) for name in sorted(os.listdir(pfad))
                         if name.endswith(endung) and not name.startswith(".")]
    return teile


def seite_lesen():
    """Setzt die Seite aus seite/ zusammen und merkt sich das Ergebnis, bis sich eine Datei ändert.
    Der Browser bekommt eine einzige Datei. So bleibt es bei einer Tür und einer strengen Skript-Regel."""
    geruest, teile = os.path.join(SEITE, "geruest.html"), seite_teile()
    stand = tuple((pfad, os.stat(pfad).st_mtime_ns, os.stat(pfad).st_size)
                  for pfad in [geruest] + sum(teile.values(), []))
    if seite_merker["stand"] != stand:
        def text(pfad):
            with open(pfad, encoding="utf-8") as f:
                return f.read()
        seite = text(geruest)
        for ordner, pfade in teile.items():
            seite = seite.replace("{{%s}}\n" % ordner, "".join(text(pfad) for pfad in pfade))
        autor = json.dumps(AUTOR, ensure_ascii=False).replace("<", "\\u003c")
        inhalt = seite.replace('"{{autor}}"', autor).encode("utf-8")
        seite_merker.update(stand=stand, inhalt=inhalt, regel=skript_regel(inhalt), gepackt=gzip.compress(inhalt, 9),
                            etag='"%s"' % hashlib.sha1(inhalt).hexdigest())
    return seite_merker


def holen(url, grenze):
    """Lädt eine Adresse und gibt (Inhalt, Medientyp) zurück."""
    anfrage = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; MeinKochbuch/5; privates Familienkochbuch)",
        "Accept": "*/*",
    })
    with urllib.request.urlopen(anfrage, timeout=15) as antwort:
        typ = antwort.headers.get_content_type()
        daten = antwort.read(grenze + 1)
    if len(daten) > grenze:
        raise ValueError("zu groß")
    return daten, typ


def bild_adressen(html):
    """Sucht im Quelltext der Rezeptseite das Rezeptfoto. Gibt (groß, klein) zurück: je eine Liste
    von Adressen, die der Reihe nach versucht werden. Klein ist die Fassung für die Kacheln."""
    quer = erstes = None
    for treffer in BILD_RE.finditer(html):
        adresse = treffer.group(0)
        if "tipp" in adresse.rsplit("/", 1)[-1].lower():
            continue  # Porträt aus dem Tipp-Kasten, kein Rezeptfoto
        breite, hoehe = int(treffer.group(1)), int(treffer.group(2))
        if breite < 1000:
            continue
        if erstes is None:
            erstes = adresse
        if breite > hoehe:
            quer = adresse
            break
    wahl = quer or erstes
    if wahl:
        return ([wahl + "/m/960x720/smart/filters:format(webp):quality(78)", wahl + "/m/960x0"],
                [wahl + "/m/480x360/smart/filters:format(webp):quality(72)"])
    for muster in OG_RE:
        treffer = muster.search(html)
        if treffer:
            return [treffer.group(1).replace("&amp;", "&")], []
    return [], []


def adresse_erlaubt(url):
    return url.startswith("https://") or (BILD_QUELLE.startswith("http://localhost") and url.startswith("http://localhost"))


def bild_gespeichert(name):
    for typ, endung in BILD_TYPEN.items():
        datei = os.path.join(BILDER, name + endung)
        if os.path.isfile(datei):
            with open(datei, "rb") as f:
                return f.read(), typ
    return None


def bild_holen(adressen, name):
    """Lädt die erste Adresse, die ein Bild liefert, und legt es unter dem Namen ab."""
    for url in adressen:
        if not adresse_erlaubt(url):
            continue
        try:
            daten, typ = holen_sicher(url, MAX_BILD)
        except Exception:
            continue
        if daten and typ in BILD_TYPEN:
            tmp = os.path.join(BILDER, name + ".tmp")
            with open(tmp, "wb") as f:
                f.write(daten)
            os.replace(tmp, os.path.join(BILDER, name + BILD_TYPEN[typ]))
            return daten, typ
    return None


def vorschaubild(slug, klein=False):
    """Gibt (Inhalt, Medientyp) des Rezeptfotos zurück oder None. Beim ersten Aufruf werden
    beide Größen von der Originalseite geholt und in daten/bilder/ abgelegt."""
    name = slug + (".klein" if klein else "")
    treffer = bild_gespeichert(name)
    if treffer:
        return treffer
    marke = os.path.join(BILDER, name + ".fehlt")
    with bild_sperre:  # nacheinander, damit die Originalseite nicht mit Anfragen überhäuft wird
        treffer = bild_gespeichert(name)
        if treffer:
            return treffer
        try:
            if time.time() - os.path.getmtime(marke) < BILD_PAUSE:
                return bild_gespeichert(slug) if klein else None
        except OSError:
            pass
        try:
            os.makedirs(BILDER, exist_ok=True)
            seite, _ = holen(BILD_QUELLE + slug, 3 * 1024 * 1024)
            gross, kleine = bild_adressen(seite.decode("utf-8", "replace"))
            ergebnis = {False: bild_gespeichert(slug) or bild_holen(gross, slug),
                        True: bild_gespeichert(slug + ".klein") or bild_holen(kleine, slug + ".klein")}
            time.sleep(0.3)
            if not ergebnis[klein]:
                raise ValueError("kein Bild gefunden")
            return ergebnis[klein]
        except Exception as fehler:
            protokoll("Kein Foto für %s: %s" % (name, fehler))
            try:
                with open(marke, "w"):
                    pass
            except OSError:
                pass
            return bild_gespeichert(slug) if klein else None  # lieber das große Foto als keines


def zu_tief(roh, grenze=200):
    """True, wenn die JSON-Daten zu tief verschachtelt sind. Zeichen in Zeichenketten
    zählen nicht. Begrenzt das Parsen, bevor es den Stapel sprengen kann (DoS-Schutz).
    Echte Rezepte verschachteln höchstens eine Handvoll Ebenen."""
    tiefe = kette = flucht = 0
    for b in roh:
        if kette:
            if flucht:
                flucht = 0
            elif b == 0x5C:      # Rückstrich
                flucht = 1
            elif b == 0x22:      # Anführungszeichen beendet die Zeichenkette
                kette = 0
            continue
        if b == 0x22:
            kette = 1
        elif b == 0x5B or b == 0x7B:   # [ {
            tiefe += 1
            if tiefe > grenze:
                return True
        elif b == 0x5D or b == 0x7D:   # ] }
            tiefe -= 1
    return False


class Kochbuch(BaseHTTPRequestHandler):
    server_version = "Kochbuch"
    sys_version = ""
    timeout = 20  # hängende Verbindungen nicht ewig offen halten

    def version_string(self):
        return "Kochbuch"

    def send_error(self, code, message=None, explain=None):
        """Fehler ohne Text und ohne Auskunft über den Server."""
        try:
            self.send_response(code)
            self.send_header("Content-Length", "0")
            self.send_header("Connection", "close")
            self.end_headers()
        except OSError:
            pass

    # ---------- Hilfen ----------
    def _https(self):
        return self.headers.get("X-Forwarded-Proto", "") == "https" or self.headers.get("Tailscale-Funnel-Request") is not None

    def _schutz(self, regel=API_REGEL):
        self.send_header("Content-Security-Policy", regel)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        if self._https():
            self.send_header("Strict-Transport-Security", "max-age=31536000")

    def _keks(self, name, token, tage):
        """Kopfzeile für ein Cookie; ein leerer Token löscht es."""
        return ("Set-Cookie", "%s=%s; Path=/; Max-Age=%d; HttpOnly; SameSite=Lax%s" % (
            name, token, tage * 86400 if token else 0, "; Secure" if self._https() else ""))

    def _keks_lesen(self, name):
        for teil in self.headers.get("Cookie", "").split(";"):
            schluessel_, _, wert = teil.strip().partition("=")
            if schluessel_ == name:
                return wert.strip()
        return ""

    def _antwort(self, code, inhalt, typ="application/json; charset=utf-8", pruefbar=False, kopf=(), regel=API_REGEL):
        """Sendet eine Antwort. Mit pruefbar=True bekommt sie eine Prüfsumme (ETag):
        Hat der Browser schon genau diesen Stand, wird nichts erneut übertragen."""
        if not isinstance(inhalt, bytes):
            inhalt = json.dumps(inhalt, ensure_ascii=False).encode("utf-8")
        etag = None
        if pruefbar and code == 200:
            etag = '"%s"' % hashlib.sha1(inhalt + self._keks_lesen(KEKS).encode("utf-8")).hexdigest()
            if self.headers.get("If-None-Match") == etag:
                self.send_response(304)
                self._schutz(regel)
                for name, wert in kopf:
                    self.send_header(name, wert)
                self.send_header("ETag", etag)
                self.send_header("Cache-Control", "private, no-cache")
                self.send_header("Vary", "Cookie, Accept-Encoding")
                self.end_headers()
                return
        gepackt = len(inhalt) > 1024 and "gzip" in self.headers.get("Accept-Encoding", "")
        if gepackt:
            inhalt = gzip.compress(inhalt, 5)
        self.send_response(code)
        self._schutz(regel)
        for name, wert in kopf:
            self.send_header(name, wert)
        self.send_header("Content-Type", typ)
        self.send_header("Content-Length", str(len(inhalt)))
        if gepackt:
            self.send_header("Content-Encoding", "gzip")
        if etag:
            self.send_header("ETag", etag)
            self.send_header("Cache-Control", "private, no-cache")
            self.send_header("Vary", "Cookie, Accept-Encoding")
        else:
            self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(inhalt)

    def _nichts(self):
        """Für nicht freigeschaltete Geräte: so tun, als gäbe es hier nichts."""
        self.send_response(404)
        self.send_header("Content-Length", "0")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("Connection", "close")
        self.end_headers()

    def _pfad(self):
        return urlsplit(self.path).path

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
        if not self.headers.get("Content-Type", "").lower().startswith("application/json"):
            return None
        daten = bytearray()
        try:
            while len(daten) < laenge:
                stueck = self.rfile.read(min(laenge - len(daten), 65536))
                if not stueck:
                    return None  # Verbindung zu früh beendet
                daten += stueck
        except (OSError, socket.timeout):
            return None  # angekündigte Daten kamen nicht rechtzeitig
        if zu_tief(daten):
            return None  # zu tief verschachtelt: gar nicht erst parsen
        try:
            wert = json.loads(bytes(daten).decode("utf-8"))
        except Exception:
            return None  # ungültig o. Ä.
        return wert if isinstance(wert, dict) else None

    def _geraet(self):
        """True, wenn dieses Gerät über einen Einladungslink freigeschaltet wurde."""
        token = self._keks_lesen(GERAET_KEKS)
        if not token:
            return False
        with sperre:
            return token_hash(token) in nachsehen(GERAETE)

    def _nutzer(self):
        """Gibt (schluessel, eintrag) des angemeldeten Kontos zurück oder (None, None). Sperre muss gehalten sein."""
        token = self._keks_lesen(KEKS)
        if not token:
            return None, None
        key = nachsehen(SITZUNGEN).get(token_hash(token))
        if isinstance(key, dict):
            key = key.get("n") if time.time() - key.get("t", 0) < SITZUNG_TAGE * 86400 else None
        eintrag = nachsehen(NUTZER).get(key) if key else None
        return (key, eintrag) if eintrag else (None, None)

    def _herkunft_ok(self):
        """Ändernde Anfragen müssen von der Seite selbst kommen, nicht von einer fremden Webseite."""
        ort = self.headers.get("Sec-Fetch-Site")
        if ort is not None:
            return ort in ("same-origin", "none")
        herkunft = self.headers.get("Origin")
        if herkunft:
            host = herkunft.split("://", 1)[-1]
            return host in (self.headers.get("Host", ""), self.headers.get("X-Forwarded-Host", ""))
        return True

    def _freischalten(self, teile):
        """Ein unbekanntes Gerät kommt nur mit einem gültigen Einladungslink weiter."""
        token = parse_qs(teile.query).get("einladung", [""])[0] if teile.path == "/" else ""
        if token and EINLADUNG_MUSTER.match(token) and not gebremst():
            with sperre:
                gueltig = token_hash(token) in offene_einladungen()
                geraet = neues_geraet() if gueltig else None
            if geraet:
                protokoll("Gerät über Einladung freigeschaltet")
                return self._antwort(200, TOR_SEITE, "text/html; charset=utf-8", regel=TOR_REGEL,
                                     kopf=[self._keks(GERAET_KEKS, geraet, GERAET_TAGE)])
            gebremst(True)
            protokoll("Ungültiger Einladungslink")
        self._nichts()

    # ---------- Lesen ----------
    def do_GET(self):
        teile = urlsplit(self.path)
        pfad = teile.path
        if not self._geraet():
            return self._freischalten(teile)
        if pfad in ("/", "/index.html"):
            with sperre:
                key, _ = self._nutzer()
            frisch = [self._keks(GERAET_KEKS, self._keks_lesen(GERAET_KEKS), GERAET_TAGE)]
            if not key:  # ohne Anmeldung gibt es nur die Anmeldeseite
                return self._antwort(200, TOR_SEITE, "text/html; charset=utf-8", regel=TOR_REGEL, kopf=frisch)
            try:
                seite = seite_lesen()
            except OSError:
                return self._antwort(500, {"fehler": "Der Ordner seite/ fehlt neben server/"})
            # Die Seite ändert sich nur beim Einspielen: gepackte Fassung und Prüfsumme liegen bereit
            unveraendert = self.headers.get("If-None-Match") == seite["etag"]
            packen = "gzip" in self.headers.get("Accept-Encoding", "")
            inhalt = b"" if unveraendert else (seite["gepackt"] if packen else seite["inhalt"])
            self.send_response(304 if unveraendert else 200)
            self._schutz(seite["regel"])
            for name, wert in frisch:
                self.send_header(name, wert)
            self.send_header("ETag", seite["etag"])
            self.send_header("Cache-Control", "private, no-cache")
            self.send_header("Vary", "Cookie, Accept-Encoding")
            if not unveraendert:
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Content-Length", str(len(inhalt)))
                if packen:
                    self.send_header("Content-Encoding", "gzip")
            self.end_headers()
            self.wfile.write(inhalt)
        elif pfad == "/api/rezepte":
            with sperre:
                key, eintrag = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden.", "tor": True})
                sichtbar = [r for r in laden(REZEPTE).values()
                            if not r.get("privat") or r.get("besitzer") == key]
                alle_konten = laden(NUTZER)
                self._antwort(200, {"rezepte": sichtbar, "tor": True, "meins": meins_von(laden(MEINS), key),
                                    "familie": familie_laden(), "kommentare": laden(KOMMENTARE),
                                    "farben": {e["name"]: e["farbe"] for e in alle_konten.values() if e.get("farbe") in AKZENTE},
                                    "nutzer": {"name": eintrag["name"], "schluessel": key, "admin": key == verwalter(alle_konten),
                                               "farbe": eintrag.get("farbe") if eintrag.get("farbe") in AKZENTE else ""}}, pruefbar=True)
        elif pfad == "/api/konten":
            with sperre:
                key, _ = self._nutzer()
                nutzer = laden(NUTZER)
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                chef = verwalter(nutzer)
                if key != chef:
                    return self._antwort(403, {"fehler": "Das darf nur das Konto, das das Kochbuch verwaltet."})
                konten = [{"name": e["name"], "schluessel": k, "erstellt": e.get("erstellt", 0), "admin": k == chef}
                          for k, e in sorted(nutzer.items(), key=lambda x: x[1].get("erstellt", 0))]
                self._antwort(200, {"konten": konten, "einladungen": len(offene_einladungen()), "geraete": len(laden(GERAETE))})
        elif EINLADUNG_PFAD.match(pfad):
            with sperre:
                eintrag = offene_einladungen().get(token_hash(EINLADUNG_PFAD.match(pfad).group(1)))
                name = laden(NUTZER).get(eintrag.get("reset"), {}).get("name") if eintrag and eintrag.get("reset") else None
            self._antwort(200, {"gueltig": bool(eintrag) and eintrag.get("konto") is None, "reset": name})
        elif pfad == "/manifest.webmanifest":
            self._antwort(200, manifest_fuer(self._keks_lesen(DESIGN_KEKS)).encode("utf-8"), "application/manifest+json")
        elif pfad == "/sw.js":
            # die Regel gilt für den Dienst selbst: er darf nur die eigene Seite abrufen
            self._antwort(200, DIENST.encode("utf-8"), "text/javascript; charset=utf-8",
                          regel="default-src 'none'; connect-src 'self'; frame-ancestors 'none'")
        elif pfad in ICONS:
            self._antwort(200, base64.b64decode(ICONS[pfad]), "image/png")
        elif pfad == "/api/papierkorb":
            with sperre:
                key, _ = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                chef = key == verwalter(laden(NUTZER))
                liste = [{"id": k, "titel": e["rezept"].get("titel", k), "t": e.get("t", 0), "von": e["rezept"].get("besitzerName", "")}
                         for k, e in papierkorb_laden().items() if chef or e["rezept"].get("besitzer") == key]
            self._antwort(200, {"papierkorb": sorted(liste, key=lambda x: -x["t"]), "tage": PAPIERKORB_TAGE})
        elif pfad == "/api/sicherung":
            with sperre:
                key, _ = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                if key != verwalter(laden(NUTZER)):
                    return self._antwort(403, {"fehler": "Das darf nur das Konto, das das Kochbuch verwaltet."})
                paket = {"kochbuch_sicherung": 1, "stand": time.strftime("%Y-%m-%d %H:%M"),
                         "dateien": {name: laden(os.path.join(DATEN, name)) for name in SICHERBAR}}
            protokoll("Sicherung heruntergeladen von %s" % key)
            self._antwort(200, paket, kopf=[("Content-Disposition", 'attachment; filename="kochbuch-sicherung-%s.json"' % time.strftime("%Y-%m-%d"))])
        elif BILD_PFAD.match(pfad):
            with sperre:
                key, _ = self._nutzer()
            if not key:
                return self._antwort(401, {"fehler": "Bitte anmelden."})
            treffer = vorschaubild(BILD_PFAD.match(pfad).group(1), "klein" in parse_qs(teile.query))
            if not treffer:
                return self._antwort(404, {"fehler": "kein Foto"})
            daten, typ = treffer
            self.send_response(200)
            self._schutz()
            self.send_header("Content-Type", typ)
            self.send_header("Content-Length", str(len(daten)))
            self.send_header("Cache-Control", "private, max-age=31536000, immutable")
            self.end_headers()
            self.wfile.write(daten)
        else:
            self._antwort(404, {"fehler": "nicht gefunden"})

    # ---------- Ändern ----------
    def _darf_aendern(self):
        if not self._geraet():
            self._nichts()
            return False
        if not self._herkunft_ok():
            protokoll("Anfrage von fremder Herkunft abgelehnt")
            self._antwort(403, {"fehler": "Diese Anfrage kam nicht von der Seite selbst."})
            return False
        return True

    def do_POST(self):
        if not self._darf_aendern():
            return
        pfad = self._pfad()
        if pfad == "/api/abmelden":
            with sperre:
                token = self._keks_lesen(KEKS)
                sitzungen = laden(SITZUNGEN)
                if token and sitzungen.pop(token_hash(token), None) is not None:
                    speichern(SITZUNGEN, sitzungen)
            return self._antwort(200, {"ok": True}, kopf=[self._keks(KEKS, "", 0)])
        if pfad == "/api/einladung":
            daten = self._json() or {}
            with sperre:
                key, _ = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                chef = key == verwalter(laden(NUTZER))
                nur_geraet = bool(daten.get("geraet")) or not chef
                eigene = sum(1 for e in offene_einladungen().values() if e.get("von") == key)
                if eigene >= (30 if chef else 5):
                    return self._antwort(400, {"fehler": "Es sind schon zu viele Links offen. Sie laufen nach sieben Tagen ab."})
                token = neue_einladung(key, key if nur_geraet else None)
            protokoll("%s erstellt von %s" % ("Gerätelink" if nur_geraet else "Einladung", key))
            return self._antwort(200, {"token": token, "tage": EINLADUNG_TAGE, "geraet": nur_geraet})
        if pfad == "/api/import":
            daten = self._json() or {}
            url = daten.get("url", "")
            ld = daten.get("ld")
            with sperre:
                key, _ = self._nutzer()
            if not key:
                return self._antwort(401, {"fehler": "Bitte anmelden."})
            jetzt = time.time()
            import_zaehler[key] = [t for t in import_zaehler.get(key, []) if jetzt - t < 3600]
            if len(import_zaehler[key]) >= 40:
                return self._antwort(429, {"fehler": "Zu viele Abrufe. Bitte in einer Stunde noch einmal."})
            import_zaehler[key].append(jetzt)
            if isinstance(ld, dict):
                # Rezeptdaten, die der Browser-Knopf aus einer offenen Seite gelesen hat; abgerufen wird nur noch das Foto
                url = url.strip() if isinstance(url, str) and len(url) <= 500 and url.startswith("https://") else ""
                try:
                    gefunden = rezept_suchen(ld)
                    rezept = rezept_aus_ld(gefunden, url) if gefunden else None
                except Exception as fehler:
                    protokoll("Übernahme fehlgeschlagen: %s" % fehler)
                    rezept = None
                if not rezept:
                    return self._antwort(422, {"einfuegen": True, "fehler": "Die Rezeptdaten ließen sich nicht lesen. Kopiere den Rezepttext und füge ihn hier ein."})
                if not url:
                    rezept.pop("quelleUrl", None)
                    rezept["quelle"] = ""
                return self._antwort(200, {"rezept": rezept})
            if not isinstance(url, str) or len(url) > 500 or not oeffentlich(url.strip()):
                return self._antwort(400, {"fehler": "Bitte eine vollständige Adresse eingeben, die mit https:// beginnt."})
            try:
                rezept = rezept_von_seite(url.strip())
            except urllib.error.HTTPError as fehler:
                protokoll("Import abgelehnt (%s): %s" % (fehler.code, urlsplit(url).hostname))
                return self._antwort(502, {"einfuegen": True, "fehler": "Diese Seite lässt keinen automatischen Abruf zu (Antwort %d). "
                                           "Kopiere den Rezepttext dort und füge ihn hier ein." % fehler.code})
            except Exception as fehler:
                protokoll("Import fehlgeschlagen: %s" % fehler)
                return self._antwort(502, {"einfuegen": True, "fehler": "Die Seite ließ sich nicht abrufen. Kopiere den Rezepttext dort und füge ihn hier ein."})
            if not rezept:
                return self._antwort(422, {"einfuegen": True, "fehler": "Auf dieser Seite stehen keine Rezeptdaten, die sich automatisch lesen lassen. "
                                           "Kopiere den Rezepttext dort und füge ihn hier ein."})
            return self._antwort(200, {"ok": True, "rezept": rezept})
        reset = RESET_PFAD.match(pfad)
        if reset:
            ziel = unquote(reset.group(1))
            with sperre:
                key, _ = self._nutzer()
                nutzer = laden(NUTZER)
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                if key != verwalter(nutzer):
                    return self._antwort(403, {"fehler": "Das darf nur das Konto, das das Kochbuch verwaltet."})
                if ziel not in nutzer:
                    return self._antwort(404, {"fehler": "Dieses Konto gibt es nicht."})
                token = neue_einladung(key, ziel, reset=ziel)
            protokoll("Passwort-Link erstellt für %s" % ziel)
            return self._antwort(200, {"token": token, "tage": EINLADUNG_TAGE, "name": nutzer[ziel]["name"]})
        if pfad == "/api/zuruecksetzen":
            daten = self._json() or {}
            einladung, neu = daten.get("einladung", ""), daten.get("passwort", "")
            marke = token_hash(einladung) if isinstance(einladung, str) and einladung else ""
            if gebremst():
                return self._antwort(429, {"fehler": "Zu viele Fehlversuche. Bitte in zehn Minuten noch einmal versuchen."})
            with sperre:
                ziel = offene_einladungen().get(marke, {}).get("reset")
                eintrag = laden(NUTZER).get(ziel) if ziel else None
            if not eintrag:
                gebremst(True)
                time.sleep(1)
                return self._antwort(403, {"fehler": "Dieser Link ist abgelaufen oder schon benutzt."})
            mangel = passwort_mangel(eintrag["name"], neu)
            if mangel:
                return self._antwort(400, {"fehler": mangel})
            salz = secrets.token_hex(16)
            neuer_hash = passwort_hash(neu, salz, RUNDEN)
            with sperre:
                nutzer, einladungen = laden(NUTZER), offene_einladungen()
                if ziel not in nutzer or einladungen.get(marke, {}).get("reset") != ziel:
                    return self._antwort(403, {"fehler": "Dieser Link ist abgelaufen oder schon benutzt."})
                nutzer[ziel].update(salz=salz, hash=neuer_hash, runden=RUNDEN)
                speichern(NUTZER, nutzer)
                einladungen[marke].pop("reset", None)  # gilt nur einmal, schaltet aber weiter Geräte frei
                speichern(EINLADUNGEN, einladungen)
                speichern(SITZUNGEN, {h: e for h, e in laden(SITZUNGEN).items()
                                      if (e.get("n") if isinstance(e, dict) else e) != ziel})
                token = neue_sitzung(ziel)
            protokoll("Passwort zurückgesetzt: %s" % ziel)
            return self._antwort(200, {"ok": True}, kopf=[self._keks(KEKS, token, SITZUNG_TAGE)])
        kommentar = KOMMENTAR_PFAD.match(pfad)
        if kommentar and not kommentar.group(2):
            daten = self._json() or {}
            text = " ".join(str(daten.get("text", "")).split())[:1000] if isinstance(daten.get("text"), str) else ""
            sterne = daten.get("sterne")
            sterne = int(sterne) if isinstance(sterne, (int, float)) and not isinstance(sterne, bool) and 1 <= sterne <= 5 else 0
            if not text and not sterne and not daten.get("gekocht"):
                return self._antwort(400, {"fehler": "Bitte etwas schreiben oder Sterne vergeben."})
            with sperre:
                key, eintrag = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                alle = laden(KOMMENTARE)
                liste = [k for k in alle.get(kommentar.group(1), []) if isinstance(k, dict)][-199:]
                liste.append({"k": secrets.token_hex(6), "wer": key, "name": eintrag["name"], "text": text,
                              "sterne": sterne, "gekocht": bool(daten.get("gekocht")), "t": int(time.time())})
                alle[kommentar.group(1)] = liste
                speichern(KOMMENTARE, alle)
            return self._antwort(200, {"ok": True, "kommentare": liste})
        korb = PAPIERKORB_PFAD.match(pfad)
        if korb:
            with sperre:
                key, _ = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                papierkorb, rezepte = papierkorb_laden(), laden(REZEPTE)
                eintrag = papierkorb.get(korb.group(1))
                if not eintrag or not (eintrag["rezept"].get("besitzer") == key or key == verwalter(laden(NUTZER))):
                    return self._antwort(404, {"fehler": "Dieses Rezept liegt nicht im Papierkorb."})
                if korb.group(1) in rezepte:
                    return self._antwort(409, {"fehler": "Es gibt inzwischen ein Rezept mit demselben Namen."})
                rezepte[korb.group(1)] = eintrag["rezept"]
                del papierkorb[korb.group(1)]
                speichern(REZEPTE, rezepte)
                speichern(PAPIERKORB, papierkorb)
            return self._antwort(200, {"ok": True})
        if pfad == "/api/geraete-sperren":
            with sperre:
                key, _ = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                if key != verwalter(laden(NUTZER)):
                    return self._antwort(403, {"fehler": "Das darf nur das Konto, das das Kochbuch verwaltet."})
                geraet, sitzung = token_hash(self._keks_lesen(GERAET_KEKS)), token_hash(self._keks_lesen(KEKS))
                speichern(GERAETE, {h: e for h, e in laden(GERAETE).items() if h == geraet})
                speichern(SITZUNGEN, {h: e for h, e in laden(SITZUNGEN).items() if h == sitzung})
                speichern(EINLADUNGEN, {})
            protokoll("Alle anderen Geräte gesperrt von %s" % key)
            return self._antwort(200, {"ok": True})
        if pfad == "/api/farbe":
            farbe = (self._json() or {}).get("farbe")
            if farbe not in AKZENTE:
                return self._antwort(400, {"fehler": "unbekannte Farbe"})
            with sperre:
                key, _ = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                nutzer = laden(NUTZER)
                if key in nutzer:
                    nutzer[key]["farbe"] = farbe
                    speichern(NUTZER, nutzer)
            return self._antwort(200, {"ok": True, "farbe": farbe})
        if pfad == "/api/passwort":
            daten = self._json() or {}
            alt, neu = daten.get("alt", ""), daten.get("neu", "")
            with sperre:
                key, eintrag = self._nutzer()
            if not key:
                return self._antwort(401, {"fehler": "Bitte anmelden."})
            mangel = passwort_mangel(eintrag["name"], neu)
            if not isinstance(alt, str) or mangel:
                return self._antwort(400, {"fehler": mangel or "Das bisherige Passwort fehlt."})
            if gebremst(name=key):
                return self._antwort(429, {"fehler": "Zu viele Fehlversuche. Bitte in zehn Minuten noch einmal versuchen."})
            if not hmac.compare_digest(passwort_hash(alt, eintrag["salz"], eintrag.get("runden", RUNDEN_ALT)), eintrag["hash"]):
                gebremst(True, key)
                time.sleep(1)
                return self._antwort(403, {"fehler": "Das bisherige Passwort stimmt nicht."})
            salz = secrets.token_hex(16)
            neuer_hash = passwort_hash(neu, salz, RUNDEN)
            with sperre:
                nutzer = laden(NUTZER)
                if key in nutzer:
                    nutzer[key].update(salz=salz, hash=neuer_hash, runden=RUNDEN)
                    speichern(NUTZER, nutzer)
                    # alle anderen Sitzungen dieses Kontos beenden
                    hier = token_hash(self._keks_lesen(KEKS))
                    speichern(SITZUNGEN, {h: e for h, e in laden(SITZUNGEN).items()
                                          if h == hier or (e.get("n") if isinstance(e, dict) else e) != key})
            protokoll("Passwort geändert: %s" % key)
            return self._antwort(200, {"ok": True})
        if pfad not in ("/api/anmelden", "/api/registrieren"):
            return self._antwort(404, {"fehler": "nicht gefunden"})
        daten = self._json() or {}
        name = " ".join(str(daten.get("name", "")).split())
        passwort = daten.get("passwort", "")
        if not isinstance(passwort, str):
            passwort = ""
        key = schluessel(name)
        gesperrt = gebremst(name=key)
        if pfad == "/api/registrieren":
            if gesperrt:
                return self._antwort(429, {"fehler": "Zu viele Fehlversuche. Bitte in zehn Minuten noch einmal versuchen."})
            einladung = daten.get("einladung", "")
            marke = token_hash(einladung) if isinstance(einladung, str) and einladung else ""

            def frei(nutzer, einladungen):
                return not nutzer or (marke in einladungen and einladungen[marke].get("konto") is None)

            with sperre:
                erlaubt = frei(laden(NUTZER), offene_einladungen())
            if not erlaubt:
                gebremst(True)
                time.sleep(1)
                protokoll("Konto ohne gültige Einladung abgelehnt")
                return self._antwort(403, {"fehler": "Ein Konto gibt es nur mit einer gültigen Einladung."})
            if not 2 <= len(name) <= 30:
                return self._antwort(400, {"fehler": "Der Name braucht 2 bis 30 Zeichen."})
            mangel = passwort_mangel(name, passwort)
            if mangel:
                return self._antwort(400, {"fehler": mangel})
            salz = secrets.token_hex(16)
            eintrag = {"name": name, "salz": salz, "hash": passwort_hash(passwort, salz, RUNDEN), "runden": RUNDEN,
                       "erstellt": int(time.time())}
            with sperre:
                nutzer = laden(NUTZER)
                einladungen = offene_einladungen()
                if not frei(nutzer, einladungen):
                    return self._antwort(403, {"fehler": "Ein Konto gibt es nur mit einer gültigen Einladung."})
                if key in nutzer:
                    return self._antwort(409, {"fehler": "Diesen Namen gibt es schon. Melde dich an oder wähle einen anderen."})
                nutzer[key] = eintrag
                speichern(NUTZER, nutzer)
                if marke in einladungen:  # jede Einladung erlaubt genau ein Konto, schaltet aber weiter dessen Geräte frei
                    einladungen[marke]["konto"] = key
                    speichern(EINLADUNGEN, einladungen)
                token = neue_sitzung(key)
            protokoll("Neues Konto: %s" % key)
            return self._antwort(200, {"ok": True, "name": name, "schluessel": key}, kopf=[self._keks(KEKS, token, SITZUNG_TAGE)])
        # Anmelden
        with sperre:
            eintrag = laden(NUTZER).get(key)
        if eintrag:
            runden = eintrag.get("runden", RUNDEN_ALT)
            passt = hmac.compare_digest(passwort_hash(passwort, eintrag["salz"], runden), eintrag["hash"])
        else:
            passwort_hash(passwort, "00" * 16, RUNDEN)  # gleiche Rechenzeit, damit sich Namen nicht erraten lassen
            passt = False
        if not passt:
            gebremst(True, key)
            time.sleep(1)  # bremst das Durchprobieren von Passwörtern
            protokoll("Anmeldung fehlgeschlagen")
            # Nur falsche Versuche werden gebremst; das richtige Passwort kommt immer durch,
            # damit niemand die Familie aus ihrem eigenen Konto aussperren kann.
            if gesperrt:
                return self._antwort(429, {"fehler": "Zu viele Fehlversuche. Bitte in zehn Minuten noch einmal versuchen."})
            return self._antwort(401, {"fehler": "Name oder Passwort stimmt nicht."})
        neuer = None
        if runden < RUNDEN:  # altes Konto: Passwort beim Anmelden stärker ablegen
            salz = secrets.token_hex(16)
            neuer = (salz, passwort_hash(passwort, salz, RUNDEN))
        with sperre:
            if neuer:
                nutzer = laden(NUTZER)
                if key in nutzer:
                    nutzer[key].update(salz=neuer[0], hash=neuer[1], runden=RUNDEN)
                    speichern(NUTZER, nutzer)
            token = neue_sitzung(key)
        self._antwort(200, {"ok": True, "name": eintrag["name"], "schluessel": key}, kopf=[self._keks(KEKS, token, SITZUNG_TAGE)])

    def _meins_aendern(self, feld):
        """Speichert Persönliches des angemeldeten Kontos: ein ganzes Feld oder einen einzelnen Eintrag."""
        daten = self._json()
        if daten is None:
            return self._antwort(400, {"fehler": "Daten fehlen, sind ungültig oder zu groß"})
        with sperre:
            key, _ = self._nutzer()
            if not key:
                return self._antwort(401, {"fehler": "Bitte anmelden."})
            alle = laden(MEINS)
            meins = meins_von(alle, key)
            if feld == "abgleich":
                hier = daten.get("wert") if isinstance(daten.get("wert"), dict) else {}
                geprueft = {f: (pruefer(hier.get(f)) or type(meins[f])()) for f, pruefer in MEINS_PRUEFER.items()}
                meins = meins_mischen(meins, geprueft)
            elif "wert" in daten and "id" not in daten:
                wert = MEINS_PRUEFER[feld](daten["wert"])
                if wert is None:
                    return self._antwort(400, {"fehler": "ungültige Daten"})
                meins[feld] = wert
            elif feld in ("favoriten", "persoenlich") and isinstance(daten.get("id"), str) and ID_MUSTER.match(daten["id"]):
                rezept_id = daten["id"]
                if feld == "favoriten":
                    meins["favoriten"] = [x for x in meins["favoriten"] if x != rezept_id]
                    if daten.get("an"):
                        meins["favoriten"].append(rezept_id)
                else:
                    eintrag = notiz_pruefen(daten.get("wert"))
                    if eintrag:
                        meins["persoenlich"][rezept_id] = eintrag
                    else:
                        meins["persoenlich"].pop(rezept_id, None)
            else:
                return self._antwort(400, {"fehler": "ungültige Daten"})
            alle[key] = meins
            speichern(MEINS, alle)
        self._antwort(200, {"ok": True, "meins": meins})

    def do_PUT(self):
        if not self._darf_aendern():
            return
        meins = MEINS_PFAD.match(self._pfad())
        if meins:
            return self._meins_aendern(meins.group(1))
        gemeinsam = FAMILIE_PFAD.match(self._pfad())
        if gemeinsam:
            daten = self._json()
            if daten is None:
                return self._antwort(400, {"fehler": "Daten fehlen, sind ungültig oder zu groß"})
            with sperre:
                key, _ = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                familie = familie_laden()
                if gemeinsam.group(1) == "einkauf":
                    wert = einkauf_pruefen(daten.get("wert"))
                    if wert is None:
                        return self._antwort(400, {"fehler": "ungültige Daten"})
                    familie["einkauf"] = wert
                else:
                    tag, wert = daten.get("tag"), plan_pruefen(daten.get("wert"))
                    if not (isinstance(tag, str) and TAG_MUSTER.match(tag)) or wert is None:
                        return self._antwort(400, {"fehler": "ungültige Daten"})
                    if wert:
                        familie["plan"][tag] = wert
                    else:
                        familie["plan"].pop(tag, None)
                speichern(FAMILIE, familie)
            return self._antwort(200, {"ok": True, "familie": familie})
        rezept_id = self._id()
        if not rezept_id:
            return self._antwort(400, {"fehler": "ungültige id"})
        rezept = self._json()
        if rezept is None:
            return self._antwort(400, {"fehler": "Rezept fehlt, ist ungültig oder zu groß"})
        if not isinstance(rezept.get("titel"), str) or not rezept["titel"].strip() or len(rezept["titel"]) > 200:
            return self._antwort(400, {"fehler": "Rezept braucht einen Titel"})
        if not (isinstance(rezept.get("bild"), str) and rezept["bild"].startswith("data:image/")):
            rezept.pop("bild", None)
        if not (isinstance(rezept.get("quelleUrl"), str) and rezept["quelleUrl"].startswith("https://")):
            rezept.pop("quelleUrl", None)
        with sperre:
            key, eintrag = self._nutzer()
            if not key:
                return self._antwort(401, {"fehler": "Bitte anmelden."})
            rezepte = laden(REZEPTE)
            besitzer = rezepte.get(rezept_id, {}).get("besitzer")
            if besitzer and besitzer != key:
                return self._antwort(403, {"fehler": "Dieses Rezept gehört einem anderen Konto."})
            if rezept_id not in rezepte and len(rezepte) >= MAX_REZEPTE:
                return self._antwort(400, {"fehler": "Das Kochbuch ist voll."})
            rezept["id"] = rezept_id
            rezept["besitzer"] = key
            rezept["besitzerName"] = eintrag["name"]
            rezept["privat"] = bool(rezept.get("privat"))
            rezepte[rezept_id] = rezept
            speichern(REZEPTE, rezepte)
        self._antwort(200, {"ok": True})

    def do_DELETE(self):
        if not self._darf_aendern():
            return
        konto = KONTO_PFAD.match(self._pfad())
        if konto:
            ziel = unquote(konto.group(1))
            with sperre:
                key, _ = self._nutzer()
                nutzer = laden(NUTZER)
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                if key != verwalter(nutzer):
                    return self._antwort(403, {"fehler": "Das darf nur das Konto, das das Kochbuch verwaltet."})
                if ziel == key:
                    return self._antwort(400, {"fehler": "Das eigene Konto lässt sich hier nicht entfernen."})
                if nutzer.pop(ziel, None) is not None:
                    speichern(NUTZER, nutzer)
                    speichern(SITZUNGEN, {h: e for h, e in laden(SITZUNGEN).items()
                                          if (e.get("n") if isinstance(e, dict) else e) != ziel})
                    alle = laden(MEINS)
                    if alle.pop(ziel, None) is not None:
                        speichern(MEINS, alle)
                    protokoll("Konto entfernt: %s" % ziel)
            return self._antwort(200, {"ok": True})
        kommentar = KOMMENTAR_PFAD.match(self._pfad())
        if kommentar and kommentar.group(2):
            with sperre:
                key, _ = self._nutzer()
                if not key:
                    return self._antwort(401, {"fehler": "Bitte anmelden."})
                chef = key == verwalter(laden(NUTZER))
                alle = laden(KOMMENTARE)
                liste = [k for k in alle.get(kommentar.group(1), []) if isinstance(k, dict)]
                bleibt = [k for k in liste if not (k.get("k") == kommentar.group(2) and (chef or k.get("wer") == key))]
                if len(bleibt) != len(liste):
                    if bleibt:
                        alle[kommentar.group(1)] = bleibt
                    else:
                        alle.pop(kommentar.group(1), None)
                    speichern(KOMMENTARE, alle)
            return self._antwort(200, {"ok": True, "kommentare": bleibt})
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
            entfernt = rezepte.pop(rezept_id, None)
            if entfernt is not None:
                papierkorb = papierkorb_laden()  # 30 Tage aufheben, damit sich ein Versehen rückgängig machen lässt
                papierkorb[rezept_id] = {"rezept": entfernt, "t": int(time.time())}
                speichern(PAPIERKORB, papierkorb)
                speichern(REZEPTE, rezepte)
        self._antwort(200, {"ok": True})

    def _unbekannt(self):
        if not self._geraet():
            return self._nichts()
        self.send_error(405)

    do_HEAD = do_OPTIONS = do_PATCH = do_TRACE = do_CONNECT = _unbekannt

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "link":
        # Link für das eigene Gerät: schaltet es frei; ein Konto erlaubt er nur, solange es noch keines gibt
        with sperre:
            nutzer = laden(NUTZER)
            token = neue_einladung("server", None if not nutzer or "konto" in sys.argv[2:] else verwalter(nutzer))
        print("Hänge das an die Adresse deines Kochbuchs an (gilt %d Tage):\n\n  /?einladung=%s\n" % (EINLADUNG_TAGE, token))
        sys.exit(0)
    if len(sys.argv) > 2 and sys.argv[1] == "wiederherstellen":
        with open(sys.argv[2], encoding="utf-8") as f:
            paket = json.load(f)
        if not isinstance(paket, dict) or not isinstance(paket.get("dateien"), dict):
            sys.exit("Das ist keine Sicherung des Kochbuchs.")
        for name in SICHERBAR:
            if isinstance(paket["dateien"].get(name), dict):
                ziel = os.path.join(DATEN, name)
                if os.path.isfile(ziel):
                    shutil.copyfile(ziel, ziel + ".vorher")
                speichern(ziel, paket["dateien"][name])
                print("zurückgespielt:", name)
        print("Fertig. Den Server danach neu starten.")
        sys.exit(0)
    for datei in (REZEPTE, NUTZER, SITZUNGEN, EINLADUNGEN, GERAETE, MEINS, FAMILIE, KOMMENTARE, PAPIERKORB):
        try:
            os.chmod(datei, 0o600)
        except OSError:
            pass
    protokoll("Kochbuch läuft auf Port %d, Daten in %s" % (PORT, DATEN))
    ThreadingHTTPServer(("0.0.0.0", PORT), Kochbuch).serve_forever()
