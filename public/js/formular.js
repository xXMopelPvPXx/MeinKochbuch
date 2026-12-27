import { NAME, app } from "./dom.js";
import { schritteAlsText, schritteParsen, zeilenParsen, zutatenAlsText, zutatenParsen } from "./eingabe.js";
import { bildOk } from "./foto.js";
import { esc, feld, heute, schritteVon } from "./hilfen.js";
import { KATEGORIEN } from "./kategorien.js";
import { meldung } from "./meldung.js";
import { gehe } from "./navigation.js";
import { reserviert, rezeptNachId, rezeptSpeichern } from "./rezepte.js";
import { konto } from "./server.js";
import { setLd } from "./suchmaschinen.js";
import { ICON } from "./symbole.js";
import { zustand } from "./zustand.js";

function neueId(titel) {
  var basis = String(titel).toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
  if (!basis || reserviert(basis)) basis = "rezept-" + (basis || "neu");
  /* Mit Konten kann ein privates Rezept anderer die id schon belegen, ohne dass man es sieht */
  if (konto.name) basis += "-" + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).slice(0, 5);
  var id = basis, n = 2;
  while (rezeptNachId(id)) id = basis + "-" + (n++);
  return id;
}
/* „aus Schritt 2“ stimmt nur, wenn alle Schritte noch an ihrer Stelle stehen */
function ortGleich(zutaten, alt, neu) {
  if (!zutaten.some(function (z) { return z && z.aus; })) return true;
  var vorher = schritteVon(alt);
  return zutaten.every(function (z) {
    return !z.aus || !!(neu[z.aus - 1] && vorher[z.aus - 1] && neu[z.aus - 1].text === vorher[z.aus - 1].text);
  });
}
export function renderFormular(r, animiert) {
  zustand.formVorlage = r;
  setLd(null);
  var alsNeu = !r || r._kopie;
  document.title = (alsNeu ? "Neues Rezept" : "Rezept bearbeiten") + " · " + NAME;
  var z = (r && r.zeiten) || {};
  var kats = KATEGORIEN.concat(["Sonstiges"]);
  var kat = r ? (r.kategorie || "Sonstiges") : "Hauptgerichte";
  if (kats.indexOf(kat) < 0) kats.push(kat);
  function wert(v) { return v == null ? "" : esc(v); }
  function zahlFeld(id, label, v) {
    return feld(id, label, '<input id="' + id + '" type="number" min="0" max="999" inputmode="numeric" value="' + wert(v || "") + '">');
  }
  app.innerHTML =
    '<div class="uebersicht' + (animiert ? ' ansicht-neu' : '') + '">' +
      '<a class="zurueck" href="#' + (r ? r.id : '') + '">' + ICON.zurueck + (r ? 'Zurück zum Rezept' : 'Alle Rezepte') + '</a>' +
      '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">' + (alsNeu ? 'Neues Rezept' : 'Rezept bearbeiten') + '</h1>' +
      '<form class="formular" id="kb-form" novalidate>' +
        feld("kb-f-titel", "Titel", '<input id="kb-f-titel" type="text" maxlength="120" autocomplete="off" value="' + wert(r && r.titel) + '">') +
        '<div class="feld-reihe">' +
          feld("kb-f-kategorie", "Kategorie", '<select id="kb-f-kategorie">' + kats.map(function (k) {
            return '<option' + (k === kat ? ' selected' : '') + '>' + esc(k) + '</option>';
          }).join("") + '</select>') +
          feld("kb-f-portionen", "Portionen", '<input id="kb-f-portionen" type="number" min="1" max="99" inputmode="numeric" value="' + wert(r ? (r.portionen || "") : 4) + '">') +
        '</div>' +
        feld("kb-f-beschreibung", "Kurzbeschreibung (optional)", '<textarea id="kb-f-beschreibung" class="klein" rows="2">' + wert(r && r.beschreibung) + '</textarea>') +
        feld("kb-f-tags", "Tags (optional)", '<input id="kb-f-tags" type="text" maxlength="160" autocomplete="off" value="' +
          wert(r && Array.isArray(r.tags) ? r.tags.join(", ") : "") + '">', 'Durch Komma getrennt, zum Beispiel: vegetarisch, schnell, für Gäste.') +
        '<div class="feld"><span class="feld-label">Foto (optional)</span><div class="foto-feld">' +
          '<span class="foto-vorschau" id="kb-f-vorschau"></span>' +
          '<button type="button" class="knopf" data-aktion="foto-waehlen">' + ICON.kamera + '<span>Foto auswählen</span></button>' +
          '<button type="button" class="knopf" data-aktion="foto-weg" id="kb-f-foto-weg" hidden>Foto entfernen</button>' +
          '<input type="file" id="kb-f-foto" accept="image/*" hidden></div>' +
          '<p class="feld-hinweis" id="kb-f-foto-hinweis">Das Foto wird verkleinert im Rezept gespeichert.</p></div>' +
        '<div class="feld-reihe">' +
          zahlFeld("kb-f-vor", "Vorbereitung (Min.)", z.vorbereitung) +
          zahlFeld("kb-f-ruhe", "Ruhezeit (Min.)", z.ruhezeit) +
          zahlFeld("kb-f-gar", "Garzeit (Min.)", z.garzeit) +
        '</div>' +
        feld("kb-f-zutaten", "Zutaten", '<textarea id="kb-f-zutaten" rows="8" spellcheck="false">' + wert(r ? zutatenAlsText(r) : "") + '</textarea>',
          'Eine Zutat pro Zeile, Menge zuerst, zum Beispiel „250 g Mehl“. Eine Zeile mit Doppelpunkt am Ende, etwa „Für den Teig:“, beginnt eine Gruppe.') +
        feld("kb-f-schritte", "Zubereitung", '<textarea id="kb-f-schritte" rows="8">' + wert(r ? schritteAlsText(r) : "") + '</textarea>',
          'Ein Schritt pro Zeile, wahlweise mit Überschrift: „Teig rühren: Mehl und Milch verrühren.“ Steht eine Zeit wie „10 Minuten“ im Text, bekommt der Schritt einen Timer. Der Kochmodus zeigt neben jedem Schritt die Zutaten, die darin vorkommen. Brauchst du nur einen Teil, schreib die Menge dazu: „250 ml Milch einrühren“.') +
        feld("kb-f-tipps", "Tipps (optional)", '<textarea id="kb-f-tipps" class="klein" rows="3">' + wert(r && Array.isArray(r.tipps) ? r.tipps.join("\n") : "") + '</textarea>', 'Ein Tipp pro Zeile.') +
        feld("kb-f-quelle", "Herkunft (optional)", '<input id="kb-f-quelle" type="text" maxlength="200" value="' + wert(r && r.quelle) + '">') +
        (konto.name ? '<label class="haken-zeile" for="kb-f-privat"><input type="checkbox" id="kb-f-privat"' + (r && r.privat ? ' checked' : '') +
          '> Nur für mich sichtbar</label>' : '') +
        '<p class="fehlertext" id="kb-f-fehler" role="alert"></p>' +
        '<div class="formular-knoepfe">' +
          '<button type="submit" class="knopf haupt">' + ICON.haken + '<span>Rezept speichern</span></button>' +
          '<button type="button" class="knopf" data-aktion="abbrechen">Abbrechen</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  zustand.formBild = r && bildOk(r) ? r.bild : "";
  fotoVorschau();
}
export function fotoVorschau() {
  var v = document.getElementById("kb-f-vorschau"), weg = document.getElementById("kb-f-foto-weg");
  if (!v) return;
  v.innerHTML = zustand.formBild ? '<img src="' + esc(zustand.formBild) + '" alt="Gewähltes Foto">' : ICON.kamera;
  v.classList.toggle("voll", !!zustand.formBild);
  if (weg) weg.hidden = !zustand.formBild;
}
function formularLesen() {
  function w(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function ganz(id) { var n = parseInt(w(id), 10); return n > 0 ? n : 0; }
  function fehler(text, id) {
    document.getElementById("kb-f-fehler").textContent = text;
    var el = document.getElementById(id);
    if (el) el.focus();
    return null;
  }
  var titel = w("kb-f-titel");
  if (!titel) return fehler("Bitte gib dem Rezept einen Titel.", "kb-f-titel");
  var zutaten = zutatenParsen(w("kb-f-zutaten"));
  if (!zutaten.length) return fehler("Bitte trage mindestens eine Zutat ein.", "kb-f-zutaten");
  var schritte = schritteParsen(w("kb-f-schritte"));
  if (!schritte.length) return fehler("Bitte trage mindestens einen Schritt ein.", "kb-f-schritte");
  var alt = zustand.bearbeite ? rezeptNachId(zustand.bearbeite) : null;
  var r = {
    id: alt ? alt.id : neueId(titel),
    titel: titel,
    kategorie: w("kb-f-kategorie") || "Sonstiges",
    portionen: Math.min(99, ganz("kb-f-portionen") || 1),
    zutaten: zutaten,
    schritte: schritte,
    hinzugefuegt: (alt && alt.hinzugefuegt) || heute()
  };
  var zeiten = {}, v = ganz("kb-f-vor"), ru = ganz("kb-f-ruhe"), ga = ganz("kb-f-gar");
  if (v) zeiten.vorbereitung = v;
  if (ru) zeiten.ruhezeit = ru;
  if (ga) zeiten.garzeit = ga;
  if (v || ru || ga) r.zeiten = zeiten;
  var beschreibung = w("kb-f-beschreibung"), tipps = zeilenParsen(w("kb-f-tipps")), quelle = w("kb-f-quelle");
  if (beschreibung) r.beschreibung = beschreibung.replace(/\s*\n\s*/g, " ");
  /* Feste Zutaten eines Schritts behalten, solange sein Text gleich bleibt. Mengen kommen immer aus der aktuellen Zutatenliste. */
  schritteVon(zustand.formVorlage || {}).forEach(function (s) {
    if (!Array.isArray(s.zutaten)) return;
    schritte.forEach(function (neu) {
      if (neu.text === s.text && (neu.titel || "") === (s.titel || "") && !neu.zutaten && ortGleich(s.zutaten, zustand.formVorlage, schritte)) neu.zutaten = s.zutaten;
    });
  });
  if (tipps.length) r.tipps = tipps;
  if (quelle) r.quelle = quelle;
  if (zustand.formBild) r.bild = zustand.formBild;
  var tags = w("kb-f-tags").split(",").map(function (t) { return t.trim().slice(0, 30); }).filter(Boolean).slice(0, 8);
  if (tags.length) r.tags = tags;
  var privatFeld = document.getElementById("kb-f-privat");
  if (privatFeld && privatFeld.checked) r.privat = true;
  if (konto.name) { r.besitzer = konto.schluessel; r.besitzerName = konto.name; }
  if (alt && alt.vorab) r.vorab = alt.vorab;
  if (alt && Array.isArray(alt.geraete)) r.geraete = alt.geraete.slice();
  return r;
}
app.addEventListener("submit", function (e) {
  if (!e.target || e.target.id !== "kb-form") return;
  e.preventDefault();
  var r = formularLesen();
  if (!r) return;
  rezeptSpeichern(r).then(function (ok) {
    if (!ok) meldung("Gespeichert in diesem Browser. Das Speichern in der Seite hat nicht geklappt.");
  });
  zustand.bearbeite = null;
  delete zustand.portionen[r.id];
  zustand.zutaten[r.id] = {};
  zustand.schritte[r.id] = {};
  zustand.gezeigt = null;
  gehe(r.id);
  meldung("Rezept gespeichert.");
});
