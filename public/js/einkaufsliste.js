import { NAME, app } from "./dom.js";
import { esc, norm, zutatZeile } from "./hilfen.js";
import { lesen, schreiben } from "./speicher.js";
import { setLd } from "./suchmaschinen.js";
import { ICON } from "./symbole.js";
import { zustand } from "./zustand.js";

export var einkauf = lesen("kb-einkauf", []);
if (!Array.isArray(einkauf)) einkauf = [];
export function einkaufSetzen(liste) { einkauf = liste; einkaufSpeichern(); }
export function offeneZahl() {
  var n = 0;
  einkauf.forEach(function (e) { (e.posten || []).forEach(function (p) { if (!p.ok) n++; }); });
  return n;
}
export function einkaufSpeichern() { schreiben("kb-einkauf", einkauf); }
export function renderEinkauf(animiert) {
  setLd(null);
  document.title = "Einkaufsliste · " + NAME;
  var html = '<div class="uebersicht' + (animiert ? ' ansicht-neu' : '') + '">' +
    '<a class="zurueck" href="#">' + ICON.zurueck + 'Alle Rezepte</a>' +
    '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">Einkaufsliste</h1>';
  if (!einkauf.length) {
    html += '<p class="leer">Die Liste ist leer. Öffne ein Rezept und wähle „Auf die Einkaufsliste“.</p>';
  } else {
    html += '<div class="werkzeuge">' +
      '<button type="button" class="knopf" data-aktion="ek-summe" aria-pressed="' + !!zustand.ekSumme + '">' + ICON.korb +
        '<span>' + (zustand.ekSumme ? 'Nach Rezept zeigen' : 'Zutaten zusammenfassen') + '</span></button>' +
      '<button type="button" class="knopf" data-aktion="ek-kopieren">' + ICON.kopieren + '<span>Liste kopieren</span></button>' +
      '<button type="button" class="knopf" data-aktion="ek-erledigte">' + ICON.haken + '<span>Erledigte entfernen</span></button>' +
      '<button type="button" class="knopf" data-aktion="ek-leeren">' + ICON.muell + '<span>Liste leeren</span></button>' +
      '</div>' +
      '<p class="status" id="kb-status" role="status" aria-live="polite"></p>' +
      '<textarea class="kopie" id="kb-kopie" readonly hidden aria-label="Einkaufsliste zum Kopieren"></textarea>';
    if (zustand.ekSumme) { html += einkaufSummeHtml(); } else einkauf.forEach(function (e, i) {
      html += '<section class="ek-box"><div class="ek-kopf"><h2>' + esc(e.titel) + '</h2>' +
        '<span>für ' + esc(e.portionen) + (e.portionen === 1 ? ' Portion' : ' Portionen') + '</span></div><ul class="zutaten">' +
        (e.posten || []).map(function (p, j) {
          var id = "kb-ek-" + i + "-" + j;
          return '<li class="zutat einfach"><label for="' + id + '">' +
            '<input type="checkbox" class="sr" id="' + id + '" data-ek="' + i + ':' + j + '"' + (p.ok ? ' checked' : '') + '>' +
            '<span class="kreis" aria-hidden="true">' + ICON.hakenKlein + '</span>' +
            '<span class="zutat-name">' + esc(p.t) + '</span></label></li>';
        }).join("") + '</ul>' +
        '<button type="button" class="knopf" data-aktion="ek-weg" data-wert="' + i + '">Von der Liste nehmen</button></section>';
    });
  }
  app.innerHTML = html + '</div>';
}
export function einkaufText() {
  var zeilen = [];
  einkauf.forEach(function (e) {
    var offen = (e.posten || []).filter(function (p) { return !p.ok; });
    if (!offen.length) return;
    if (zeilen.length) zeilen.push("");
    zeilen.push(e.titel + " (" + e.portionen + (e.portionen === 1 ? " Portion)" : " Portionen)"));
    offen.forEach(function (p) { zeilen.push("- " + p.t); });
  });
  return zeilen.join("\n");
}

/* ---------- Zusammengefasst ---------- */
export function ekGruppen() {
  var nach = {}, alle = [];
  einkauf.forEach(function (e) {
    (e.posten || []).forEach(function (p) {
      var zahl = typeof p.m === "number" && !!p.n;
      var kurz = String(p.n || "").replace(/\s*\([^)]*\)/g, "").trim() || p.n;
      var key = zahl ? "z|" + norm(kurz) + "|" + String(p.e || "").toLowerCase() : "t|" + norm(p.n || p.t);
      var g = nach[key];
      if (!g) { g = nach[key] = { posten: [], summe: 0, zahl: zahl, e: p.e || "", n: zahl ? kurz : (p.n || p.t), t: p.t }; alle.push(g); }
      g.posten.push(p);
      if (zahl) g.summe += p.m;
    });
  });
  return alle;
}
function ekGruppenText(g) {
  if (g.posten.length === 1) return g.posten[0].t;
  if (!g.zahl) return g.posten.length > 1 ? g.n + " (für " + g.posten.length + " Rezepte)" : g.t;
  var u = g.e.toLowerCase(), s = (u === "g" || u === "ml") ? Math.round(g.summe) : Math.round(g.summe * 100) / 100;
  return zutatZeile({ menge: s, einheit: g.e, name: g.n }, 1);
}
function einkaufSummeHtml() {
  return '<section class="ek-box"><div class="ek-kopf"><h2>Alle Zutaten</h2><span>aus ' + einkauf.length +
    (einkauf.length === 1 ? ' Rezept' : ' Rezepten') + '</span></div><ul class="zutaten">' +
    ekGruppen().map(function (g, i) {
      var alleOk = g.posten.every(function (p) { return p.ok; });
      return '<li class="zutat einfach"><label for="kb-eks-' + i + '">' +
        '<input type="checkbox" class="sr" id="kb-eks-' + i + '" data-eksum="' + i + '"' + (alleOk ? ' checked' : '') + '>' +
        '<span class="kreis" aria-hidden="true">' + ICON.hakenKlein + '</span>' +
        '<span class="zutat-name">' + esc(ekGruppenText(g)) + '</span></label></li>';
    }).join("") + '</ul></section>';
}
