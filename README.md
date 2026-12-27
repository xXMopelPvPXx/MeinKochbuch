# Mein Kochbuch

Ein Kochbuch für die Familie: eigene Rezepte mit Fotos, Kochmodus mit Timern, Wochenplan, Einkaufsliste, Vorrat und Kommentare. Es läuft als einzelner Docker-Container auf einem kleinen Server. Es gibt keine Datenbank, keinen Build-Schritt und keine Abhängigkeiten außer Python.

Im Repo liegen nur das Programm und die mitgelieferten Rezepte. Konten, Passwörter, Einladungen und eigene Rezepte bleiben im Ordner `daten/` auf dem Server, auf dem das Kochbuch läuft. Git ignoriert ihn.

## Auf dem Server einrichten

Braucht Docker mit Compose.

1. Repo holen und den Datenordner anlegen:

   ```
   git clone https://github.com/xXMopelPvPXx/MeinKochbuch.git kochbuch
   cd kochbuch
   mkdir -p daten
   sudo chown 1000:1000 daten
   docker compose up -d
   ```

   Der Container läuft als Nutzer 1000, nicht als root. Deshalb muss ihm der Ordner gehören.

2. Das eigene Gerät freischalten:

   ```
   docker compose exec kochbuch python server/server.py link
   ```

   Die Ausgabe `/?einladung=…` an die Adresse des Kochbuchs hängen und im Browser öffnen. Ohne so einen Link antwortet der Server jedem Gerät mit einem leeren 404.

3. Auf der Seite das erste Konto anlegen. Es verwaltet das Kochbuch und lädt im Konto-Fenster alle anderen ein.

Den ersten Link und das erste Konto anlegen, bevor die Seite aus dem Internet erreichbar ist.

### Aus dem Internet erreichbar machen

Nur mit HTTPS, sonst gehen Passwörter im Klartext durchs Netz. Dazu einen Reverse Proxy davorstellen und den Port 8090 selbst nicht freigeben. Beispiel für Caddy auf demselben Rechner, das Zertifikat holt Caddy selbst:

```
kochbuch.example.org {
    reverse_proxy 127.0.0.1:8090
}
```

Dazu in `.env` die Zeile `KOCHBUCH_ADRESSE=127.0.0.1` eintragen und mit `docker compose up -d` übernehmen. Der Proxy muss `X-Forwarded-Proto: https` mitschicken, sonst fehlt den Cookies das Merkmal `Secure`. Caddy macht das von selbst.

### Einstellungen in `.env`

Alle sind freiwillig, Vorlage: `.env.beispiel`.

| Name | Bedeutung | Ohne Angabe |
| --- | --- | --- |
| `KOCHBUCH_ORDNER` | Ordner für Konten und eigene Rezepte, auch außerhalb des Repos | `./daten` |
| `KOCHBUCH_PORT` | Port auf dem Server | 8090 |
| `KOCHBUCH_ADRESSE` | Adresse, auf der der Port offen ist | alle |
| `KOCHBUCH_AUTOR` | Name bei Rezepten ohne eigene Angabe | Kochbuch |
| `KOCHBUCH_NUTZER` | Nutzer und Gruppe, unter denen der Container läuft | 1000:1000 |

## Vom alten Server umziehen

1. Auf dem alten Server das Kochbuch mit `docker compose down` anhalten.
2. Den Ordner `daten/` von dort in den neuen Ordner `kochbuch/` kopieren und mit `sudo chown -R 1000:1000 daten` übergeben.
3. Auf dem neuen Server `docker compose up -d` ausführen.

Konten, Passwörter, Rezepte, Favoriten und Notizen bleiben erhalten. Unter einer neuen Adresse braucht jedes Gerät einmal einen neuen Link, weil die Freischaltung an der Adresse hängt.

## Sichern und aktualisieren

Der Server sichert Rezepte und Konten täglich nach `daten/sicherung/` und behält 14 Tage. Das schützt nicht vor einem Ausfall der Festplatte, also `daten/` zusätzlich woanders ablegen.

```
sudo cp -a daten "daten-$(date +%F)"
git pull
docker compose up -d --force-recreate
```

Wer das Kochbuch verwaltet, kann im Konto-Fenster eine Sicherung herunterladen. Zurückspielen: die Datei nach `daten/` legen, dann

```
docker compose exec kochbuch python server/server.py wiederherstellen /daten/DATEI.json
docker compose restart
```

Protokoll: `docker compose logs kochbuch`. Anhalten: `docker compose down`.

## Wer was sieht

- **Fremde Geräte:** sehen nichts, auch keine Anmeldeseite.
- **Freigeschaltete Geräte ohne Anmeldung:** sehen nur die Anmeldeseite.
- **Konten:** gibt es nur mit Einladung. Jede Einladung erlaubt ein Konto und gilt sieben Tage. Passwörter liegen nur als Hash in `daten/nutzer.json`.
- **Eigene Rezepte:** sehen alle Angemeldeten, außer sie sind als „Nur für mich sichtbar“ markiert.
- **Passwort vergessen:** Wer das Kochbuch verwaltet, erstellt im Konto-Fenster einen Link für ein neues Passwort.

Fotos zu den Rezepten von sallys-blog.de sind nicht im Repo. Der Server holt sie beim ersten Ansehen von dort und legt sie in `daten/bilder/` ab.

## Entwickeln

```
python3 server/server.py link
python3 server/server.py
python3 -m unittest discover test
```

Die Seite liegt dann unter `http://localhost:8090`. Änderungen in `seite/` sind nach dem Neuladen sichtbar, ein Neustart ist nur nach Änderungen am Server nötig.

- `seite/`: alles, was der Browser bekommt. Der Server setzt die Teile in der Reihenfolge ihrer Nummern zu einer einzigen Seite zusammen.
  - `geruest.html`: das Grundgerüst
  - `css/`: Gestaltung. Spätere Dateien überschreiben frühere.
  - `js/`: eine Datei pro Bereich. Alle teilen sich einen gemeinsamen Bereich, es gibt also keine Importe, und Namen dürfen nur einmal vorkommen.
  - `rezepte/`: die mitgelieferten Rezepte
  - `SCHRIFT-OFL.txt`: Lizenz der eingebetteten Schriften Instrument Sans und Instrument Serif
- `server/server.py`: Zugang, Konten, Daten und das Zusammensetzen der Seite
- `test/`: prüft Zugang, Konten und Aufbau der Seite

### Mitgeliefertes Rezept ergänzen

In `seite/rezepte/10-grundrezepte.js` (oder in Kurzform in `20-sallys-welt.js`) einen Block kopieren und anpassen. Die Felder sind oben in der Datei erklärt.

### Zutaten pro Schritt

Der Kochmodus zeigt zu jedem Schritt die nötigen Zutaten. Ohne weitere Angabe sucht er sie im Text des Schritts und beachtet dabei Mengen wie „250 ml Milch“ und „die restliche Milch“. Verteilt sich eine Zutat ohne klare Mengen auf mehrere Schritte, steht „insgesamt“ dabei.

Hat die Zutatenliste Gruppen wie „Für den Poolish:“ oder „Zum Bestreichen:“, ordnet der Kochmodus sie dem passenden Schritt zu. „Für den Poolish alle Zutaten mischen“ zeigt dann nur diese Gruppe, und „den Poolish dazugeben“ verweist auf den früheren Schritt.

Genauer geht es mit `zutaten` am Schritt. Jeder Eintrag ist eine dieser Formen:

- `"Zucker"`: die ganze Menge aus der Zutatenliste
- `{ name: "Milch", anteil: 0.5 }`: ein Teil davon
- `{ name: "Butter", menge: "etwas", notiz: "für die Form" }`: eine eigene Angabe
- `{ name: "Eigelbe", menge: 4, aus: 2 }`: etwas aus einem früheren Schritt

## Fassung für Cloudflare

Es gab auch eine Fassung für Cloudflare Workers. Sie ist aus dem aktuellen Stand entfernt und liegt im Commit `570d30b`.
