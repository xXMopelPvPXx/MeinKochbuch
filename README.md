# Mein Kochbuch

Ein Kochbuch für die Familie, mit Konten, eigenen Rezepten, Einkaufsliste und einem Kochmodus mit Timern. Es läuft als einzelner Docker-Container auf einem kleinen Server. Es gibt keine Datenbank, keinen Build-Schritt und keine Abhängigkeiten außer Python.

Im Repo liegen nur das Programm und drei Beispielrezepte. Konten, Passwörter, eigene Rezepte und der Familiencode bleiben auf dem Server, auf dem das Kochbuch läuft. Git ignoriert diese Dateien.

## Auf dem Server einrichten

Braucht Docker mit Compose.

1. Repo holen und den Familiencode festlegen:

   ```
   git clone https://github.com/xXMopelPvPXx/MeinKochbuch.git kochbuch
   cd kochbuch
   mkdir -p daten
   cp .env.beispiel .env
   ```

   In `.env` einen langen Familiencode eintragen, nur aus Buchstaben, Ziffern und Bindestrichen. Nur wer ihn kennt, kann ein Konto anlegen. Ohne Code startet der Container nicht.

2. Starten:

   ```
   docker compose up -d
   ```

   Das Kochbuch läuft jetzt auf Port 8090.

### Aus dem Internet erreichbar machen

Nur mit HTTPS, sonst gehen Passwörter im Klartext durchs Netz. Dazu einen Reverse Proxy davorstellen und den Port 8090 selbst nicht freigeben. Beispiel für Caddy auf demselben Rechner, das Zertifikat holt Caddy selbst:

```
kochbuch.example.org {
    reverse_proxy 127.0.0.1:8090
}
```

Dazu in `.env` ergänzen und mit `docker compose up -d` übernehmen:

```
KOCHBUCH_ADRESSE=127.0.0.1
KOCHBUCH_PROXY=1
```

- `KOCHBUCH_ADRESSE=127.0.0.1`: Das Kochbuch ist nur noch über den Proxy erreichbar. Läuft der Proxy in einem eigenen Container, muss er stattdessen im selben Docker-Netz sein und `kochbuch:8090` ansprechen.
- `KOCHBUCH_PROXY=1`: Der Server liest die Adresse der Besucher aus `X-Forwarded-For`. Nur einschalten, wenn wirklich ein Proxy davorsteht, sonst lässt sich die Sperre nach falschen Versuchen umgehen.

### Einstellungen in `.env`

| Name | Bedeutung | Ohne Angabe |
| --- | --- | --- |
| `FAMILIENCODE` | Code zum Anlegen eines Kontos | Pflicht |
| `KOCHBUCH_ORDNER` | Ordner für Konten und eigene Rezepte, auch außerhalb des Repos | `./daten` |
| `KOCHBUCH_PORT` | Port auf dem Server | 8090 |
| `KOCHBUCH_ADRESSE` | Adresse, auf der der Port offen ist | alle |
| `KOCHBUCH_PROXY` | `1`, wenn ein Reverse Proxy davorsteht | 0 |

## Vom alten Server umziehen

1. Auf dem alten Server das Kochbuch mit `docker compose down` anhalten.
2. Den Ordner `daten/` von dort in den neuen Ordner `kochbuch/` kopieren.
3. Auf dem neuen Server `docker compose up -d` ausführen.

Konten und eigene Rezepte bleiben erhalten. Favoriten, Einkaufsliste, Bewertungen und Notizen liegen im Browser und hängen an der Adresse der Seite. Unter einer neuen Adresse beginnen sie leer.

## Sichern und aktualisieren

Alles, was sich nicht wiederherstellen lässt, liegt in `daten/`. Diesen Ordner und `.env` regelmäßig sichern.

```
cp -r daten "daten-$(date +%F)"
git pull
docker compose up -d --force-recreate
```

Wer von einer Fassung ohne Familiencode kommt, legt vorher `.env` an, sonst startet der Container nicht.

Protokoll: `docker compose logs kochbuch`. Anhalten: `docker compose down`.

## Wer was sieht

- **Konten:** Jeder legt sein Konto mit Name, Passwort und Familiencode an. Passwörter liegen nur als Hash in `daten/nutzer.json`.
- **Falsche Versuche:** Nach zehn falschen Versuchen ist die Anmeldung für 15 Minuten gesperrt.
- **Eigene Rezepte:** Alle Angemeldeten sehen sie, außer sie sind als „Nur für mich sichtbar“ markiert. Ändern und löschen kann sie nur, wer sie angelegt hat.
- **Neues Passwort:** Es meldet alle anderen Geräte dieses Kontos ab.
- **Passwort vergessen:** Container anhalten, den Eintrag des Kontos aus `daten/nutzer.json` löschen, wieder starten. Danach kann sich die Person unter demselben Namen neu anlegen und hat wieder Zugriff auf ihre Rezepte.

## Entwickeln

```
FAMILIENCODE=test python3 server/server.py
python3 -m unittest discover test
```

Die Seite liegt dann unter `http://localhost:8090`. Ein Doppelklick auf `index.html` reicht nicht, weil Browser die Module nur über einen Server laden.

- `public/`: alles, was der Browser lädt
  - `css/`: Gestaltung. Die Reihenfolge in `index.html` ist wichtig, spätere Dateien überschreiben frühere.
  - `js/`: ein Modul pro Bereich, `start.js` ist der Einstieg
  - `rezepte/`: eine JSON-Datei pro eingebautem Rezept
  - `schrift/`: die Schriften Instrument Sans und Instrument Serif, Lizenz in `OFL.txt`
- `server/server.py`: liefert `public/` aus, verwaltet Konten und eigene Rezepte
- `test/`: prüft den Server

| Module in `js/` | Inhalt |
| --- | --- |
| `start.js`, `navigation.js`, `uebergang.js`, `aktionen.js` | Start, Wechsel zwischen Ansichten, alle Knöpfe |
| `uebersicht.js`, `rezept.js`, `formular.js`, `kochmodus.js` | die Ansichten |
| `timer.js`, `schrittzutaten.js` | Timer auf allen Seiten, Zutaten für den einzelnen Schritt |
| `einkaufsliste.js`, `notizen.js`, `sicherung.js`, `teilen.js` | Funktionen rund ums Rezept |
| `eingebaut.js`, `rezepte.js`, `speicher.js`, `zustand.js` | Rezepte, Browser-Speicher, aktueller Zustand |
| `server.js`, `anmeldung.js`, `konto.js` | Verbindung zum Server, Anmeldung, Einstellungen |

### Eingebautes Rezept ergänzen

Eine Datei in `public/rezepte/` kopieren, umbenennen und anpassen, dann den Namen ohne `.json` in `liste.json` eintragen.

- `id`: wie der Dateiname, nur a-z, 0-9 und Bindestriche. Sie wird zum Link (`#id`).
- `kategorie`: Frühstück, Vorspeisen, Suppen, Salate, Hauptgerichte, Beilagen, Süßes, Backen oder Getränke
- `menge`: Eine Zahl wird mit den Portionen umgerechnet, ein Text bleibt fest, ohne Angabe erscheint keine Menge.
- `zeiten` und `timer`: in Minuten, optional

### Zutaten pro Schritt

Der Kochmodus zeigt zu jedem Schritt die nötigen Zutaten. Ohne weitere Angabe sucht er sie im Text des Schritts und beachtet dabei Mengen wie „250 ml Milch“ und „die restliche Milch“. Verteilt sich eine Zutat ohne klare Mengen auf mehrere Schritte, steht „insgesamt“ dabei.

Genauer geht es mit `zutaten` am Schritt. Jeder Eintrag ist eine dieser Formen:

- `"Zucker"`: die ganze Menge aus der Zutatenliste
- `{ "name": "Milch", "anteil": 0.5 }`: ein Teil davon
- `{ "name": "Butter", "menge": "etwas", "notiz": "für die Form" }`: eine eigene Angabe
- `{ "name": "Eigelbe", "menge": 4, "aus": 2 }`: etwas aus einem früheren Schritt

## Fassung für Cloudflare

Es gab auch eine Fassung für Cloudflare Workers. Sie ist aus dem aktuellen Stand entfernt und liegt im Commit `570d30b`.
