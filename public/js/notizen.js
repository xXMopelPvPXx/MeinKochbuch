import { app } from "./dom.js";
import { datum, esc } from "./hilfen.js";
import { aktuellesRezept } from "./rezept.js";
import { lesen, schreiben } from "./speicher.js";
import { ICON } from "./symbole.js";

export var persoenlich = lesen("kb-persoenlich", {});
if (!persoenlich || typeof persoenlich !== "object" || Array.isArray(persoenlich)) persoenlich = {};
var notizTimer = null;
export function pers(id) { return persoenlich[id] || (persoenlich[id] = {}); }
function gekochtText(liste) {
  if (!liste.length) return "Noch nicht als gekocht eingetragen.";
  return (liste.length === 1 ? "1-mal gekocht" : liste.length + "-mal gekocht") + ", zuletzt am " + datum(liste[liste.length - 1]) + ".";
}
export function persoenlichHtml(r) {
  var p = persoenlich[r.id] || {}, st = +p.sterne || 0, gek = Array.isArray(p.gekocht) ? p.gekocht : [];
  return '<aside class="persoenlich" aria-labelledby="kb-ps"><h2 id="kb-ps">Meine Notizen</h2>' +
    '<div class="sterne" role="group" aria-label="Bewertung">' + [1, 2, 3, 4, 5].map(function (n) {
      return '<button type="button" data-aktion="stern" data-wert="' + n + '" aria-pressed="' + (n <= st) + '" aria-label="' + n + (n === 1 ? ' Stern' : ' Sterne') + '">' + ICON.stern + '</button>';
    }).join("") + '<span class="sterne-text">' + (st ? st + ' von 5 Sternen' : 'Noch nicht bewertet') + '</span></div>' +
    '<div class="gekocht"><button type="button" class="knopf" data-aktion="gekocht">' + ICON.haken + '<span>Heute gekocht</span></button>' +
      '<span>' + gekochtText(gek) + '</span></div>' +
    '<label class="sr" for="kb-notiz">Eigene Notiz</label>' +
    '<textarea id="kb-notiz" rows="3" placeholder="Eigene Notiz, zum Beispiel: beim nächsten Mal weniger Zucker">' + esc(p.notiz || "") + '</textarea>' +
    '<p class="feld-hinweis">Bewertung, Notiz und Kochzähler bleiben auf diesem Gerät.</p></aside>';
}
export function persoenlichNeu(r) {
  var a = app.querySelector(".persoenlich");
  if (a) a.outerHTML = persoenlichHtml(r);
}
app.addEventListener("input", function (e) {
  var t = e.target;
  if (!t || t.id !== "kb-notiz") return;
  var r = aktuellesRezept();
  if (!r) return;
  pers(r.id).notiz = t.value;
  clearTimeout(notizTimer);
  notizTimer = setTimeout(function () { schreiben("kb-persoenlich", persoenlich); }, 400);
});
