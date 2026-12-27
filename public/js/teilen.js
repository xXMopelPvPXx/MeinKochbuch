import { dauer, gruppen, liste, schritteVon, zutatZeile } from "./hilfen.js";
import { meldung } from "./meldung.js";
import { aktuellesRezept } from "./rezept.js";
import { zustand } from "./zustand.js";

export function rezeptText(r) {
  var p = zustand.portionen[r.id] || +r.portionen || 1;
  var f = p / (+r.portionen || 1);
  var z = r.zeiten || {}, zeiten = [], out = [r.titel];
  if (r.portionen) out.push("Portionen: " + p);
  if (z.vorbereitung) zeiten.push("Vorbereitung " + dauer(z.vorbereitung));
  if (z.ruhezeit) zeiten.push("Ruhezeit " + dauer(z.ruhezeit));
  if (z.garzeit) zeiten.push("Garzeit " + dauer(z.garzeit));
  if (zeiten.length) out.push(zeiten.join(" · "));
  if (r.vorab) out.push("Vorab: " + r.vorab);
  out.push("", "Zutaten");
  gruppen(r).forEach(function (g) {
    if (g.gruppe) out.push(g.gruppe + ":");
    liste(g).forEach(function (zt) { out.push("- " + zutatZeile(zt, f)); });
  });
  out.push("", "Zubereitung");
  schritteVon(r).forEach(function (s, i) {
    out.push((i + 1) + ". " + (s.titel ? s.titel + ": " : "") + (s.text || ""));
  });
  if (Array.isArray(r.tipps) && r.tipps.length) {
    out.push("", "Tipps");
    r.tipps.forEach(function (t) { out.push("- " + t); });
  }
  return out.join("\n");
}
export function kopieren() {
  var r = aktuellesRezept();
  if (!r) return;
  var text = rezeptText(r);
  var ta = document.getElementById("kb-kopie");
  function notfall() {
    ta.value = text;
    ta.hidden = false;
    ta.focus();
    ta.select();
    meldung("Der Text ist unten markiert. Kopiere ihn über das Menü oder mit Strg+C.");
  }
  try {
    navigator.clipboard.writeText(text).then(function () {
      ta.hidden = true;
      meldung("Rezepttext kopiert (" + zustand.portionen[r.id] + (zustand.portionen[r.id] === 1 ? " Portion)." : " Portionen)."));
    }, notfall);
  } catch (e) { notfall(); }
}
export function textKopieren(text, erfolg) {
  var ta = document.getElementById("kb-kopie");
  function notfall() {
    if (!ta) return;
    ta.value = text;
    ta.hidden = false;
    ta.focus();
    ta.select();
    meldung("Der Text ist unten markiert. Kopiere ihn über das Menü oder mit Strg+C.");
  }
  try {
    navigator.clipboard.writeText(text).then(function () { if (ta) ta.hidden = true; meldung(erfolg); }, notfall);
  } catch (e) { notfall(); }
}
