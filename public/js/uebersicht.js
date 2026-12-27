import { NAME, app } from "./dom.js";
import { ladefehler } from "./eingebaut.js";
import { offeneZahl } from "./einkaufsliste.js";
import { bildOk } from "./foto.js";
import { alleZutaten, datum, dauer, esc, gesamtZeit, norm } from "./hilfen.js";
import { KATEGORIEN, farbenSetzen, katFarbe, katVergleich } from "./kategorien.js";
import { persoenlich } from "./notizen.js";
import { tagsHtml } from "./rezept.js";
import { REZEPTE, eigene, favoriten, istEigen } from "./rezepte.js";
import { konto, server } from "./server.js";
import { setLd } from "./suchmaschinen.js";
import { ICON } from "./symbole.js";
import { zustand } from "./zustand.js";

function suchtext(r) {
  return norm([r.titel, r.kategorie, r.beschreibung, Array.isArray(r.tags) ? r.tags.join(" ") : ""].concat(alleZutaten(r).map(function (z) { return z.name; })).join(" "));
}

export function renderUebersicht(animiert) {
  setLd(null);
  document.title = NAME;
  var anzahl = REZEPTE.length;
  var letzte = REZEPTE.map(function (r) { return r.hinzugefuegt || ""; }).sort().pop();
  app.innerHTML =
    '<div class="uebersicht' + (animiert ? ' ansicht-neu' : '') + '">' +
      '<header>' +
        '<h1 class="seiten-titel" id="kb-h1" tabindex="-1">' + NAME + '</h1>' +
        '<p class="stand">' + anzahl + (anzahl === 1 ? " Rezept" : " Rezepte") +
          (letzte ? " · zuletzt ergänzt am " + datum(letzte) : "") + '</p>' +
      '</header>' +
      '<div class="aktionen">' +
        '<button type="button" class="knopf haupt" data-aktion="neu">' + ICON.plus + '<span>Neues Rezept</span></button>' +
        '<button type="button" class="knopf" data-aktion="einkaufsliste">' + ICON.korb + '<span>Einkaufsliste</span>' +
          (offeneZahl() ? '<span class="zahl">' + offeneZahl() + '</span>' : '') + '</button>' +
        (REZEPTE.length > 1 ? '<button type="button" class="knopf" data-aktion="zufall">' + ICON.wuerfel + '<span>Zufallsrezept</span></button>' : '') +

      '</div>' +
      '<div class="suche">' +
        '<label class="sr" for="kb-suche">Rezepte durchsuchen</label>' + ICON.suche +
        '<input id="kb-suche" type="search" placeholder="Rezept oder Zutaten suchen, z. B. eier mehl" autocomplete="off" spellcheck="false" value="' + esc(zustand.suche) + '">' +
      '</div>' +
      '<div class="filter" id="kb-filter"></div>' +
      '<div id="kb-liste"></div>' +
      '<div class="sicherung">' +
        '<p>' + (eigene.length === 1 ? '1 eigenes Rezept. ' : eigene.length + ' eigene Rezepte. ') +
          (server ? 'Eigene Rezepte werden auf dem Server gespeichert und sind für alle sichtbar, die diese Seite öffnen.'
              : 'Eigene Rezepte liegen nur in diesem Browser. Speichere ab und zu eine Sicherung.') + '</p>' +
        '<div class="reihe">' +
          (eigene.length ? '<button type="button" class="knopf" data-aktion="export">' + ICON.sichern + '<span>Sicherung speichern</span></button>' : '') +
          '<button type="button" class="knopf" data-aktion="import">' + ICON.laden + '<span>Rezepte einspielen</span></button>' +
          '<input type="file" id="kb-import" accept=".json,application/json" hidden>' +
        '</div>' +
        '<p class="status" id="kb-sicherung-status" role="status" aria-live="polite"></p>' +
        '<textarea class="kopie" id="kb-sicherung-text" readonly hidden aria-label="Sicherung zum Kopieren"></textarea>' +
      '</div>' +
    '</div>';
  var feld = document.getElementById("kb-suche");
  feld.addEventListener("input", function () { zustand.suche = feld.value; renderListe(); });
  renderListe();
}

export function renderListe() {
  var ziel = document.getElementById("kb-liste");
  if (!ziel) return;
  var q = norm(zustand.suche).trim();
  renderFilter();
  var f = zustand.filter || "alle";
  var treffer = REZEPTE.filter(function (r) {
    if (f === "fav" && !favoriten[r.id]) return false;
    if (f === "meine") { if (!istEigen(r) || r.besitzer !== konto.schluessel) return false; }
    else if (f !== "alle" && f !== "fav" && (r.kategorie || "Sonstiges") !== f) return false;
    if (!q) return true;
    var text = suchtext(r);
    return q.split(/[\s,]+/).filter(Boolean).every(function (wort) { return text.indexOf(wort) !== -1; });
  });
  if (!treffer.length) {
    ziel.innerHTML = '<p class="leer">' + (REZEPTE.length
      ? (q ? "Kein Rezept passt zu „" + esc(zustand.suche.trim()) + "“." : (f === "fav" ? "Noch keine Favoriten. Öffne ein Rezept und wähle „Als Favorit merken“." : "In dieser Auswahl ist noch kein Rezept."))
      : (ladefehler ? "Die eingebauten Rezepte konnten nicht geladen werden." : "Noch keine Rezepte eingetragen.")) + '</p>';
    return;
  }
  var nachKat = {};
  treffer.forEach(function (r) {
    var k = "Rezepte";
    (nachKat[k] = nachKat[k] || []).push(r);
  });
  var kats = Object.keys(nachKat).sort(function (a, b) {
    var ia = KATEGORIEN.indexOf(a), ib = KATEGORIEN.indexOf(b);
    if (ia < 0) ia = 99;
    if (ib < 0) ib = 99;
    return ia - ib || a.localeCompare(b, "de");
  });
  var favs = (f === "alle" && !q) ? treffer.filter(function (r) { return favoriten[r.id]; }).sort(vergleich) : [];
  ziel.innerHTML = (favs.length ? '<section class="gruppe" aria-labelledby="kb-kat-fav">' +
      '<div class="gruppe-kopf"><h2 id="kb-kat-fav">Favoriten</h2>' +
        '<span>' + favs.length + (favs.length === 1 ? " Rezept" : " Rezepte") + '</span></div>' +
      '<ul class="karten">' + favs.map(karte).join("") + '</ul></section>' : '') + kats.map(function (k, i) {
    var rs = nachKat[k].slice().sort(vergleich);
    return '<section class="gruppe" aria-labelledby="kb-kat-' + i + '">' +
      '<div class="gruppe-kopf"><h2 id="kb-kat-' + i + '">' + esc(k) + '</h2>' +
        '<span>' + rs.length + (rs.length === 1 ? " Rezept" : " Rezepte") + '</span></div>' +
      '<ul class="karten">' + rs.map(karte).join("") + '</ul></section>';
  }).join("");
  farbenSetzen(ziel);
}

function karte(r) {
  var g = gesamtZeit(r), p = +r.portionen || 0, meta = "";
  if (p) meta += '<span>' + ICON.personen + p + (p === 1 ? " Portion" : " Portionen") + '</span>';
  if (g) meta += '<span>' + ICON.uhr + dauer(g) + '</span>';
  if (favoriten[r.id]) meta += '<span class="fav-marke">' + ICON.herzKlein + 'Favorit</span>';
  var st = persoenlich[r.id] ? +persoenlich[r.id].sterne || 0 : 0;
  if (st) meta += '<span class="fav-marke">' + ICON.sternKlein + st + ' von 5</span>';
  if (r.besitzerName && r.besitzer !== konto.schluessel) meta += '<span>von ' + esc(r.besitzerName) + '</span>';
  if (r.privat) meta += '<span>privat</span>';
  var initial = String(r.titel).trim().charAt(0).toUpperCase();
  return '<li><a class="karte kat" data-kat="' + katFarbe(r.kategorie) + '" href="#' + r.id + '">' +
    (bildOk(r) ? '<span class="monogramm bild"><img src="' + esc(r.bild) + '" alt="" loading="lazy"></span>'
               : '<span class="monogramm" aria-hidden="true">' + esc(initial) + '</span>') +
    '<div class="karte-inhalt">' +
      '<h3 class="karte-titel">' + esc(r.titel) + (r.kategorie ? ' <span class="tag">' + esc(r.kategorie) + '</span>' : '') + tagsHtml(r) + '</h3>' +
      (r.beschreibung ? '<p class="karte-text">' + esc(r.beschreibung) + '</p>' : '') +
      (meta ? '<p class="karte-meta">' + meta + '</p>' : '') +
    '</div>' +
    '<span class="karte-pfeil" aria-hidden="true">' + ICON.pfeil + '</span>' +
  '</a></li>';
}

/* ---------- Filter und Sortierung ---------- */
function vergleich(a, b) {
  if (zustand.sort === "neu") {
    var d = String(b.hinzugefuegt || "").localeCompare(String(a.hinzugefuegt || ""));
    if (d) return d;
  }
  if (zustand.sort === "schnell") {
    var t = (gesamtZeit(a) || 1e9) - (gesamtZeit(b) || 1e9);
    if (t) return t;
  }
  return String(a.titel).localeCompare(String(b.titel), "de");
}
function renderFilter() {
  var ziel = document.getElementById("kb-filter");
  if (!ziel) return;
  var kats = {};
  REZEPTE.forEach(function (r) { kats[r.kategorie || "Sonstiges"] = true; });
  var namen = Object.keys(kats).sort(katVergleich);
  var hatFav = REZEPTE.some(function (r) { return favoriten[r.id]; });
  var f = zustand.filter || "alle";
  if (f !== "alle" && f !== "fav" && f !== "meine" && !kats[f]) f = zustand.filter = "alle";
  if (REZEPTE.length < 2) { ziel.innerHTML = ""; return; }
  function chip(wert, text) {
    return '<button type="button" class="knopf chip" data-aktion="filter" data-wert="' + esc(wert) + '" aria-pressed="' + (f === wert) + '">' + esc(text) + '</button>';
  }
  var html = chip("alle", "Alle");
  html += chip("fav", "Favoriten");
  if (konto.name) html += chip("meine", "Meine Rezepte");
  if (namen.length > 1) namen.forEach(function (k) { html += chip(k, k); });
  html += '<div class="sortieren" role="group" aria-label="Sortieren"><span>Sortieren</span><div class="segment">' +
    [["az", "A bis Z"], ["neu", "Neueste"], ["schnell", "Schnellste"]].map(function (o) {
      return '<button type="button" data-aktion="sort" data-wert="' + o[0] + '" aria-pressed="' + (zustand.sort === o[0]) + '">' + o[1] + '</button>';
    }).join("") + '</div></div>';
  ziel.innerHTML = html;
}
