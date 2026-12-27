import { gruppen, liste, schritteVon, zutatZeile } from "./hilfen.js";

/* Wandelt den Text aus dem Formular in Zutaten und Schritte um und zurück */
var EINHEITEN = "kg|g|ml|cl|dl|l|EL|TL|Msp\\.?|Prisen?|Pck\\.?|Päckchen|Bund|Dosen?|Becher|Zehen?|Scheiben?|Tassen?|Stück|Stk\\.?|Rollen?|Blatt|Blätter|Würfel|Gläser|Glas|Stangen?|Zweige?|Handvoll";
var ZUTAT_RE = new RegExp("^((?:\\d+\\s+)?\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?)?\\s*([¼½¾⅓⅔])?\\s*(?:(" + EINHEITEN + ")(?=\\s|$))?\\s*(.*)$", "i");
var BRUCHWERT = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };
function zutatParsen(zeile) {
  var m = ZUTAT_RE.exec(zeile);
  if (!m || (!m[1] && !m[2])) return { name: zeile };
  var wert = 0;
  if (m[1]) {
    var roh = m[1].replace(",", ".");
    var bm = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(roh);
    if (bm) wert = (parseFloat(bm[1]) || 0) + (parseFloat(bm[3]) ? parseFloat(bm[2]) / parseFloat(bm[3]) : 0);
    else wert = parseFloat(roh) || 0;
  }
  if (m[2]) wert += BRUCHWERT[m[2]];
  var name = (m[4] || "").trim();
  if (!wert || !name) return { name: zeile };
  var z = { menge: Math.round(wert * 1000) / 1000, name: name };
  if (m[3]) z.einheit = m[3];
  return z;
}
export function zutatenParsen(text) {
  var gruppenListe = [], aktuelle = null;
  text.split(/\r?\n/).forEach(function (zeile) {
    zeile = zeile.replace(/^\s*[-•*]\s+/, "").trim();
    if (!zeile) return;
    if (/:$/.test(zeile)) {
      aktuelle = { gruppe: zeile.replace(/:$/, "").trim(), liste: [] };
      gruppenListe.push(aktuelle);
      return;
    }
    if (!aktuelle) { aktuelle = { liste: [] }; gruppenListe.push(aktuelle); }
    aktuelle.liste.push(zutatParsen(zeile));
  });
  return gruppenListe.filter(function (g) { return g.liste.length; });
}
export function schritteParsen(text) {
  var liste = [];
  text.split(/\r?\n/).forEach(function (zeile) {
    zeile = zeile.replace(/^\s*(?:\d+[.)]|[-•*])\s+/, "").trim();
    if (!zeile) return;
    var s = {}, m = /^([^:.!?]{2,48}):\s+(.+)$/.exec(zeile);
    if (m) { s.titel = m[1].trim(); s.text = m[2].trim(); } else { s.text = zeile; }
    var t = /(\d+(?:[.,]\d+)?)(?:\s*(?:bis|-|–)\s*(\d+(?:[.,]\d+)?))?\s*(?:Minuten|Minute|Min\b\.?)/i.exec(s.text);
    if (t) {
      var a = parseFloat(t[1].replace(",", ".")), b = t[2] ? parseFloat(t[2].replace(",", ".")) : a;
      var mitte = Math.round((a + b) / 2 * 2) / 2;
      if (mitte > 0 && mitte <= 600) s.timer = mitte;
    }
    liste.push(s);
  });
  return liste;
}
export function zeilenParsen(text) {
  return text.split(/\r?\n/).map(function (z) { return z.replace(/^\s*[-•*]\s+/, "").trim(); }).filter(Boolean);
}
export function zutatenAlsText(r) {
  var zeilen = [];
  gruppen(r).forEach(function (g) {
    if (g.gruppe) zeilen.push(g.gruppe + ":");
    liste(g).forEach(function (z) { zeilen.push(zutatZeile(z, 1)); });
  });
  return zeilen.join("\n");
}
export function schritteAlsText(r) {
  return schritteVon(r).map(function (s) { return (s.titel ? s.titel + ": " : "") + (s.text || ""); }).join("\n");
}
