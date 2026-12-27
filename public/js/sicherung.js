import { gueltig } from "./eingebaut.js";
import { auffrischen } from "./navigation.js";
import { eigene, reserviert, rezeptSpeichern, sauber } from "./rezepte.js";

function sicherungMeldung(text) {
  var s = document.getElementById("kb-sicherung-status");
  if (s) s.textContent = text;
}
export function exportieren() {
  var text = JSON.stringify({ kochbuch: 1, rezepte: eigene.map(sauber) }, null, 2);
  var name = "kochbuch-rezepte.json";
  function zeigen() {
    var ta = document.getElementById("kb-sicherung-text");
    if (!ta) return;
    ta.value = text;
    ta.hidden = false;
    ta.focus();
    ta.select();
    sicherungMeldung("Das Speichern als Datei geht hier nicht. Kopiere den markierten Text und hebe ihn als Datei „" + name + "“ auf.");
  }
  dateiSpeichern(name, text, function () { sicherungMeldung("Sicherung als „" + name + "“ gespeichert."); }, zeigen);
}
export function importieren(datei) {
  var leser = new FileReader();
  leser.onload = function () {
    var n = 0;
    try {
      var d = JSON.parse(String(leser.result));
      var eintraege = Array.isArray(d) ? d : (d && d.rezepte);
      if (!Array.isArray(eintraege)) throw new Error("kein Rezeptfeld");
      eintraege.forEach(function (roh) {
        var r = sauber(roh);
        if (!r || !gueltig(r) || reserviert(r.id)) return;
        rezeptSpeichern(r);
        n++;
      });
    } catch (e) {
      sicherungMeldung("Diese Datei konnte nicht gelesen werden.");
      return;
    }
    auffrischen();
    sicherungMeldung(n === 1 ? "1 Rezept eingespielt." : n + " Rezepte eingespielt.");
  };
  leser.onerror = function () { sicherungMeldung("Diese Datei konnte nicht gelesen werden."); };
  leser.readAsText(datei);
}
export function dateiSpeichern(name, text, ok, fehlgeschlagen) {
  try {
    var url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.parentNode.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    ok();
  } catch (e) { fehlgeschlagen(); }
}
