# Mein Kochbuch auf dem Raspberry Pi

Kochbuch mit Konten, eigenen Rezepten, Einkaufsliste, Timern und Kochmodus. Die Seite selbst braucht kein Build-Werkzeug. Sie läuft bei Cloudflare oder auf einem Raspberry Pi.

## Aufbau

- `public/`: alles, was der Browser lädt
  - `index.html`: das Grundgerüst
  - `css/`: Gestaltung, nach Bereichen getrennt. Die Reihenfolge in `index.html` ist wichtig, spätere Dateien überschreiben frühere.
  - `js/`: ein Modul pro Bereich, `start.js` ist der Einstieg
  - `rezepte/`: eine JSON-Datei pro eingebautem Rezept, `liste.json` legt fest, welche geladen werden
- `server/server.py`: liefert `public/` aus, verwaltet Konten und speichert eigene Rezepte
- `docker-compose.yml`: startet diesen Server als Docker-Container auf dem Pi
- `cloudflare/`: derselbe Server für Cloudflare, `worker.js` mit der API und `tabellen.js` mit der Datenbank
- `cloudflare.config.ts`: Einstellungen für Cloudflare
- `test/`: prüft die API der Cloudflare-Fassung
- `daten/`: entsteht beim ersten Speichern und gehört nicht ins Repo

### Wo liegt was in `js/`

| Datei | Inhalt |
| --- | --- |
| `start.js`, `navigation.js`, `aktionen.js` | Start, Wechsel zwischen Ansichten, alle Knöpfe |
| `uebersicht.js`, `rezept.js`, `formular.js`, `kochmodus.js` | die Ansichten |
| `einkaufsliste.js`, `notizen.js`, `sicherung.js`, `teilen.js` | Funktionen rund ums Rezept |
| `eingebaut.js`, `rezepte.js`, `speicher.js`, `zustand.js` | Daten: eingebaute und eigene Rezepte, Browser-Speicher, aktueller Zustand |
| `server.js`, `anmeldung.js`, `konto.js` | Verbindung zum Server, Anmeldung, Einstellungen |
| `eingabe.js`, `foto.js`, `timer.js`, `bildschirm.js`, `hilfen.js` | Bausteine |

### Eingebautes Rezept ergänzen

Eine Datei in `public/rezepte/` kopieren, umbenennen und anpassen, dann den Namen ohne `.json` in `liste.json` eintragen.

- `id`: wie der Dateiname, nur a-z, 0-9 und Bindestriche. Sie wird zum Link (`#id`).
- `kategorie`: Frühstück, Vorspeisen, Suppen, Salate, Hauptgerichte, Beilagen, Süßes, Backen oder Getränke
- `menge`: Eine Zahl wird mit den Portionen umgerechnet, ein Text bleibt fest, ohne Angabe erscheint keine Menge.
- `zeiten` und `timer`: in Minuten, optional

## Am eigenen Rechner starten

```
python3 server/server.py
```

Danach `http://localhost:8090` öffnen. Konten und Rezepte landen dabei in `daten/`. Ein Doppelklick auf `index.html` reicht nicht, weil Browser die Module nur über einen Server laden.

## Bei Cloudflare veröffentlichen

Braucht Node.js ab Version 22.19 und ein kostenloses Cloudflare-Konto.

1. Datei `.env` mit einem langen Familiencode anlegen. Nur wer ihn kennt, kann ein Konto anlegen. Die Datei bleibt auf dem Rechner und kommt nicht ins Repo.

   ```
   FAMILIENCODE=hier-einen-langen-code-eintragen
   ```

2. Anmelden und hochladen:

   ```
   npm install
   npx cf auth login
   npm run deploy -- --secrets-file .env
   ```

   Die Datenbank `kochbuch` entsteht beim ersten Hochladen in der EU, die Tabellen beim ersten Aufruf.

Für spätere Änderungen an der Seite reicht `npm run deploy`. Konten und Rezepte bleiben dabei erhalten.

Lokal ausprobieren: `npm run dev`. Tests laufen in einem zweiten Terminal mit `npm test`.

Unterschiede zum Pi:

- Neue Konten brauchen den Familiencode.
- Nach zehn falschen Versuchen ist die Anmeldung für 15 Minuten gesperrt.
- Ein neues Passwort meldet alle anderen Geräte ab.
- Konten vom Pi lassen sich nicht übernehmen, jeder legt sein Konto neu an. Eigene Rezepte wandern über „Sicherung speichern“ und „Rezepte einspielen“ mit.

## Auf dem Pi einrichten

1. Den Ordner `kochbuch` auf den Pi kopieren, zum Beispiel vom PC aus:

   ```
   scp -r kochbuch <benutzer>@<adresse-des-pi>:~/kochbuch
   ```

2. Auf dem Pi starten:

   ```
   cd ~/kochbuch
   mkdir -p daten
   docker compose up -d
   ```

3. Im Browser öffnen:

   - über Tailscale: `http://<tailscale-adresse-des-pi>:8090`
   - im WLAN zu Hause: `http://<lokale-IP-des-Pi>:8090` (die lokale IP zeigt `hostname -I` auf dem Pi)

Läuft Port 8090 schon für etwas anderes, in `docker-compose.yml` die linke Zahl bei `ports` ändern, zum Beispiel `"8091:8090"`.

## Was gemeinsam ist und was nicht

- **Anmeldung:** Jeder legt beim ersten Besuch über „Neues Konto anlegen“ ein Konto mit Name und Passwort an. Die Konten liegen in `daten/nutzer.json`, Passwörter nur als Hash.
- **Eigene Rezepte:** Ein Rezept gehört dem Konto, das es angelegt hat. Nur dieses Konto kann es ändern oder löschen.
- **Sichtbar für alle Angemeldeten:** die eingebauten Rezepte und alle Rezepte, die nicht als „Nur für mich sichtbar“ markiert sind. Sie liegen in `daten/rezepte.json` auf dem Pi.
- **Pro Gerät:** Favoriten, Einkaufsliste, Bewertungen, Notizen und die Wahl hell/dunkel. Sie liegen im jeweiligen Browser.
- **Passwort vergessen:** Es gibt keine Zurücksetzen-Funktion. Den Eintrag des Kontos aus `daten/nutzer.json` löschen, danach kann sich die Person unter demselben Namen neu anlegen und hat wieder Zugriff auf ihre Rezepte.

Rezept-Links aus „Teilen → Link kopieren“ zeigen auf die Adresse, unter der die Seite gerade geöffnet ist. Sie funktionieren für alle, die den Pi unter dieser Adresse erreichen.

## Wichtig

- **Offene Registrierung:** Jeder, der die Adresse erreicht, kann sich ein Konto anlegen. Nur im Heimnetz oder über Tailscale betreiben und keine Portfreigabe im Router dafür einrichten.
- **Ohne HTTPS** sperren Browser einige Funktionen: das direkte Kopieren in die Zwischenablage, „Bildschirm anlassen“ und das Teilen-Menü des Geräts. Die Seite zeigt dann den Text zum manuellen Kopieren an. Mit Tailscale lässt sich HTTPS einschalten, falls deine Version das unterstützt: `sudo tailscale serve --bg 8090`, danach ist die Seite unter `https://<tailscale-name-des-pi>` erreichbar (nur für Geräte in deinem Tailscale-Netz).
- **Sicherung:** `daten/rezepte.json` ab und zu kopieren. In der Seite geht das auch über „Sicherung speichern“.

## Aktualisieren

Die eigenen Rezepte in `daten/` bleiben dabei erhalten. Vorher trotzdem eine Kopie von `daten/` anlegen.

```
scp -r public server docker-compose.yml <benutzer>@<adresse-des-pi>:~/kochbuch/
ssh <benutzer>@<adresse-des-pi> 'cd ~/kochbuch && docker compose up -d --force-recreate'
```

Stoppen: `docker compose down`. Protokoll ansehen: `docker compose logs kochbuch`.
