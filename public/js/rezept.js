import { wachAnzeigen } from "./bildschirm.js";
import { NAME, app } from "./dom.js";
import { eingebautIds } from "./eingebaut.js";
import { bildOk } from "./foto.js";
import { datum, dauer, esc, gesamtZeit, gruppen, liste, menge, schritteVon } from "./hilfen.js";
import { farbenSetzen, katFarbe } from "./kategorien.js";
import { meldung } from "./meldung.js";
import { persoenlichHtml } from "./notizen.js";
import { REZEPTE, favoriten, istEigen } from "./rezepte.js";
import { darfAendern } from "./server.js";
import { setLd } from "./suchmaschinen.js";
import { ICON } from "./symbole.js";
import { alleTimerAnzeigen } from "./timer.js";
import { zustand } from "./zustand.js";

export function aktuellesRezept() {
  for (var i = 0; i < REZEPTE.length; i++) if (REZEPTE[i].id === zustand.aktuell) return REZEPTE[i];
  return null;
}

export function renderRezept(r, animiert) {
  var id = r.id;
  if (!zustand.portionen[id]) zustand.portionen[id] = +r.portionen || 1;
  zustand.zutaten[id] = zustand.zutaten[id] || {};
  zustand.schritte[id] = zustand.schritte[id] || {};
  document.title = r.titel + " · " + NAME;
  setLd(r);

  var z = r.zeiten || {};
  var fakten = [];
  if (z.vorbereitung) fakten.push(["Vorbereitung", dauer(z.vorbereitung)]);
  if (z.ruhezeit) fakten.push(["Ruhezeit", dauer(z.ruhezeit)]);
  if (z.garzeit) fakten.push(["Garzeit", dauer(z.garzeit)]);
  if (fakten.length > 1) fakten.push(["Gesamt", dauer(gesamtZeit(r))]);

  var hinweise = [];
  if (r.vorab) hinweise.push('<li>' + ICON.uhr + '<span><b>Vorab:</b> ' + esc(r.vorab) + '</span></li>');
  if (Array.isArray(r.geraete) && r.geraete.length) {
    hinweise.push('<li>' + ICON.pfanne + '<span><b>Du brauchst:</b> ' + r.geraete.map(esc).join(", ") + '</span></li>');
  }

  var p = zustand.portionen[id];
  var hatSchritte = schritteVon(r).length > 0;
  var tipps = Array.isArray(r.tipps) && r.tipps.length ? r.tipps : null;

  app.innerHTML =
    '<article class="rezept kat' + (animiert ? ' ansicht-neu' : '') + '" data-kat="' + katFarbe(r.kategorie) + '">' +
      '<a class="zurueck" href="#">' + ICON.zurueck + 'Alle Rezepte</a>' +
      (bildOk(r)
        ? '<figure class="titelbild"><button type="button" class="bild-knopf" data-aktion="bild-gross" aria-label="Foto vergrößern">' +
          '<img src="' + esc(r.bild) + '" alt="Foto: ' + esc(r.titel) + '"></button></figure>'
        : '<div class="titelbild leer"><span class="initial" aria-hidden="true">' + esc(String(r.titel).trim().charAt(0).toUpperCase()) + '</span>' +
          '<button type="button" class="knopf" data-aktion="bearbeiten">' + ICON.kamera + '<span>Foto hinzufügen</span></button></div>') +
      '<header class="rezept-kopf">' +
        (r.kategorie ? '<span class="kategorie">' + esc(r.kategorie) + '</span>' : '') + tagsHtml(r) +
        '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">' + esc(r.titel) + '</h1>' +
        (r.beschreibung ? '<p class="rezept-lead">' + esc(r.beschreibung) + '</p>' : '') +
        (fakten.length ? '<dl class="fakten">' + fakten.map(function (f) {
          return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>';
        }).join("") + '</dl>' : '') +
        (hinweise.length ? '<ul class="hinweise">' + hinweise.join("") + '</ul>' : '') +
        '<div class="werkzeuge">' +
          (hatSchritte ? '<button type="button" class="knopf haupt" data-aktion="koch-start">' + ICON.pfanne + '<span>Kochmodus</span></button>' : '') +
          ("wakeLock" in navigator ? '<button type="button" class="knopf" id="kb-wach" aria-pressed="false">' + ICON.bildschirm + '<span>Bildschirm anlassen</span></button>' : '') +
          '<button type="button" class="knopf" data-aktion="teilen" aria-expanded="false">' + ICON.teilen + '<span>Teilen</span></button>' +
          '<button type="button" class="knopf" id="kb-reset">' + ICON.zuruecksetzen + '<span>Haken zurücksetzen</span></button>' +
          '<button type="button" class="knopf" data-aktion="favorit" aria-pressed="' + !!favoriten[id] + '">' + ICON.herz +
            '<span>' + (favoriten[id] ? 'Favorit' : 'Als Favorit merken') + '</span></button>' +
          '<button type="button" class="knopf" data-aktion="einkauf-dazu">' + ICON.korb + '<span>Auf die Einkaufsliste</span></button>' +
          (darfAendern(r) ? '<button type="button" class="knopf" data-aktion="bearbeiten">' + ICON.stift + '<span>Bearbeiten</span></button>' : '') +
          '<button type="button" class="knopf" data-aktion="rezept-kopie">' + ICON.kopieren + '<span>Als Kopie anlegen</span></button>' +
          (istEigen(r) && darfAendern(r) ? '<button type="button" class="knopf" data-aktion="loeschen">' + ICON.muell +
            '<span>' + (eingebautIds[id] ? 'Original wiederherstellen' : 'Löschen') + '</span></button>' : '') +
        '</div>' +
        '<div class="teilen-feld" id="kb-teilen" hidden>' +
          '<p>So gibst du dieses Rezept weiter:</p>' +
          '<div class="reihe">' +
            (navigator.share ? '<button type="button" class="knopf" data-aktion="teilen-menue">' + ICON.teilen + '<span>Über das Gerät teilen</span></button>' : '') +
            '<button type="button" class="knopf haupt" data-aktion="teilen-link">' + ICON.pfeil + '<span>Link kopieren</span></button>' +
            '<button type="button" class="knopf" id="kb-kopieren">' + ICON.kopieren + '<span>Text kopieren</span></button>' +
            '<button type="button" class="knopf" data-aktion="teilen-datei">' + ICON.sichern + '<span>Als Rezeptdatei speichern</span></button>' +
            '<button type="button" class="knopf" data-aktion="drucken">' + ICON.drucker + '<span>Drucken</span></button>' +
          '</div>' +
          '<p class="feld-hinweis">Der Link öffnet genau dieses Rezept, sobald die Seite für die Empfänger freigegeben ist. Den Text kannst du in jede Nachricht einfügen. Die Rezeptdatei übernimmt jemand im eigenen Kochbuch über „Rezepte einspielen“, mit Foto, Mengen und Timern.</p>' +
        '</div>' +
        '<p class="status" id="kb-status" role="status" aria-live="polite"></p>' +
        '<textarea class="kopie" id="kb-kopie" readonly hidden aria-label="Rezepttext zum Kopieren"></textarea>' +
      '</header>' +
      '<div class="rezept-grid">' +
        '<section class="zutaten-box" aria-labelledby="kb-zt">' +
          '<div class="box-kopf"><h2 class="abschnitt-titel" id="kb-zt">Zutaten</h2>' +
            (r.portionen ? '<div class="stepper" role="group" aria-label="Portionen">' +
              '<button type="button" id="kb-weniger" aria-label="Eine Portion weniger">' + ICON.minus + '</button>' +
              '<span class="stepper-wert"><output id="kb-portionen" aria-live="polite">' + p + '</output> ' +
                '<span id="kb-portionen-wort">' + (p === 1 ? "Portion" : "Portionen") + '</span></span>' +
              '<button type="button" id="kb-mehr" aria-label="Eine Portion mehr">' + ICON.plus + '</button>' +
            '</div>' : '') +
          '</div>' +
          '<div id="kb-zutaten">' + zutatenHtml(r) + '</div>' +
        '</section>' +
        '<section class="zubereitung" aria-labelledby="kb-zb">' +
          '<h2 class="abschnitt-titel" id="kb-zb">Zubereitung</h2>' +
          (hatSchritte ? '<p class="hilfe">Auf die Nummer tippen, um einen Schritt abzuhaken.</p>' : '') +
          '<div id="kb-schritte">' + schritteHtml(r) + '</div>' +
          (tipps ? '<aside class="tipps" aria-labelledby="kb-tp"><h2 id="kb-tp">Tipps</h2><ul>' +
            tipps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></aside>' : '') +
          persoenlichHtml(r) +
        '</section>' +
      '</div>' +
      ((r.quelle || r.hinzugefuegt) ? '<p class="herkunft">' +
        (r.quelle ? '<b>Herkunft:</b> ' + esc(r.quelle) + ' ' : '') +
        (r.hinzugefuegt ? 'Eingetragen am ' + datum(r.hinzugefuegt) + (r.besitzerName ? ' von ' + esc(r.besitzerName) : '') + '.' : '') +
        (r.privat ? ' Nur für dich sichtbar.' : '') + '</p>' : '') +
    '</article>';

  farbenSetzen(app);
  var wurzel = app.querySelector("[data-kat]");
  if (wurzel) wurzel.style.setProperty("--kat", wurzel.getAttribute("data-kat"));
  portionenKnoepfe();
  wachAnzeigen();
  alleTimerAnzeigen();
  klebenPruefen();
}

function zutatenHtml(r) {
  var faktor = (zustand.portionen[r.id] || 1) / (+r.portionen || 1);
  var haken = zustand.zutaten[r.id] || {};
  var n = 0;
  return gruppen(r).map(function (g) {
    return '<div class="zutat-gruppe">' +
      (g.gruppe ? '<h3>' + esc(g.gruppe) + '</h3>' : '') +
      '<ul class="zutaten">' + liste(g).map(function (z) {
        var i = n++;
        return '<li class="zutat"><label for="kb-z-' + i + '">' +
          '<input type="checkbox" class="sr" id="kb-z-' + i + '" data-zutat="' + i + '"' + (haken[i] ? ' checked' : '') + '>' +
          '<span class="kreis" aria-hidden="true">' + ICON.hakenKlein + '</span>' +
          '<span class="menge">' + esc(menge(z, faktor)) + '</span>' +
          '<span class="zutat-name">' + esc(z.name) + '</span>' +
        '</label></li>';
      }).join("") + '</ul></div>';
  }).join("");
}

export function schritteHtml(r) {
  var haken = zustand.schritte[r.id] || {};
  return '<ol class="schritte">' + schritteVon(r).map(function (s, i) {
    var fertig = !!haken[i];
    var minuten = +s.timer || 0;
    return '<li class="schritt' + (fertig ? ' erledigt' : '') + '">' +
      '<button type="button" class="nummer" data-haken="' + i + '" aria-pressed="' + fertig + '" aria-label="Schritt ' + (i + 1) + ' erledigt" title="Abhaken">' +
        (fertig ? ICON.haken : (i + 1)) + '</button>' +
      '<div class="schritt-inhalt">' +
        (s.titel ? '<h3 class="schritt-titel">' + esc(s.titel) + '</h3>' : '') +
        (s.text ? '<p class="schritt-text">' + esc(s.text) + '</p>' : '') +
        (minuten > 0 ? '<button type="button" class="knopf timer" data-timer="' + r.id + ':' + i + '" data-minuten="' + minuten +
          '" data-titel="' + esc(s.titel || ("Schritt " + (i + 1))) + '">' + ICON.uhr + '<span class="timer-anzeige"></span></button>' : '') +
      '</div></li>';
  }).join("") + '</ol>';
}

export function tagsHtml(r) {
  if (!Array.isArray(r.tags)) return "";
  return r.tags.slice(0, 8).map(function (t) { return ' <span class="tag neutral">' + esc(t) + '</span>'; }).join("");
}

/* ---------- Portionen ---------- */
function portionenKnoepfe() {
  var r = aktuellesRezept();
  var w = document.getElementById("kb-weniger"), m = document.getElementById("kb-mehr");
  if (!r || !w || !m) return;
  w.disabled = zustand.portionen[r.id] <= 1;
  m.disabled = zustand.portionen[r.id] >= 24;
}
export function portionenAendern(delta) {
  var r = aktuellesRezept();
  if (!r) return;
  var p = Math.min(24, Math.max(1, zustand.portionen[r.id] + delta));
  zustand.portionen[r.id] = p;
  document.getElementById("kb-portionen").textContent = p;
  document.getElementById("kb-portionen-wort").textContent = p === 1 ? "Portion" : "Portionen";
  document.getElementById("kb-zutaten").innerHTML = zutatenHtml(r);
  portionenKnoepfe();
  klebenPruefen();
}

/* Zutatenliste auf breiten Bildschirmen nur mitlaufen lassen, wenn sie ganz ins Fenster passt */
export function klebenPruefen() {
  var box = document.querySelector(".zutaten-box");
  if (box) box.classList.toggle("klebt", box.scrollHeight <= window.innerHeight - 48);
}

/* ---------- Abhaken ---------- */
export function schrittUmschalten(btn) {
  var r = aktuellesRezept();
  if (!r) return;
  var i = +btn.getAttribute("data-haken");
  var h = zustand.schritte[r.id];
  h[i] = !h[i];
  btn.closest(".schritt").classList.toggle("erledigt", h[i]);
  btn.setAttribute("aria-pressed", h[i] ? "true" : "false");
  btn.innerHTML = h[i] ? ICON.haken : String(i + 1);
}
export function hakenZuruecksetzen() {
  var r = aktuellesRezept();
  if (!r) return;
  zustand.zutaten[r.id] = {};
  zustand.schritte[r.id] = {};
  document.getElementById("kb-zutaten").innerHTML = zutatenHtml(r);
  document.getElementById("kb-schritte").innerHTML = schritteHtml(r);
  alleTimerAnzeigen();
  meldung("Alle Haken entfernt.");
}
