# Mein Kochbuch auf dem Raspberry Pi

Dieser Ordner enthält alles, um das Kochbuch im Heimnetz zu betreiben:

- `index.html`: die Kochbuch-Seite
- `server.py`: kleiner Server, der die Seite ausliefert und eigene Rezepte zentral speichert
- `docker-compose.yml`: startet den Server als Docker-Container
- `daten/`: entsteht beim ersten Speichern, darin liegt `rezepte.json` mit allen eigenen Rezepten

## Einrichten

1. Den Ordner `kochbuch-pi` auf den Pi kopieren, zum Beispiel vom PC aus:

   ```
   scp -r kochbuch-pi <benutzer>@<adresse-des-pi>:~/kochbuch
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

Wenn es eine neue Fassung der Seite gibt, `index.html` auf dem Pi ersetzen. Ein Neustart ist nicht nötig, die eigenen Rezepte in `daten/` bleiben erhalten.

Ändert sich auch `server.py`, beide Dateien kopieren und den Container neu starten:

```
scp kochbuch-pi/index.html kochbuch-pi/server.py <benutzer>@<adresse-des-pi>:~/kochbuch/
ssh <benutzer>@<adresse-des-pi> 'cd ~/kochbuch && docker compose restart'
```

Stoppen: `docker compose down`. Protokoll ansehen: `docker compose logs kochbuch`.
