import { overlay, wurzelEl } from "./dom.js";
import { esc, feld } from "./hilfen.js";
import { overlayAuf, overlayZu } from "./kochmodus.js";
import { konto } from "./server.js";
import { lesen } from "./speicher.js";
import { ICON } from "./symbole.js";

var kontoKnopf = document.getElementById("kb-konto");
export var einstellungen = lesen("kb-einstellungen", {});
if (!einstellungen || typeof einstellungen !== "object") einstellungen = {};
export function einstellungenAnwenden() {
  wurzelEl.classList.toggle("kb-ruhig", einstellungen.bewegung === false);
  wurzelEl.classList.toggle("kb-gross", einstellungen.gross === true);
}
einstellungenAnwenden();
export function kontoKnopfNeu() {
  if (!kontoKnopf) return;
  kontoKnopf.classList.toggle("angemeldet", !!konto.name);
  if (konto.name) kontoKnopf.textContent = konto.name.trim().charAt(0).toUpperCase();
  else kontoKnopf.innerHTML = ICON.person;
  kontoKnopf.setAttribute("aria-label", konto.name ? "Konto von " + konto.name + " und Einstellungen" : "Einstellungen");
}
function themaWahl() {
  var t = lesen("kb-thema", "");
  return t === "dark" || t === "light" ? t : "system";
}
function segment(aktionName, aktuell, optionen) {
  return '<div class="segment">' + optionen.map(function (o) {
    return '<button type="button" data-aktion="' + aktionName + '" data-wert="' + o[0] + '" aria-pressed="' + (aktuell === o[0]) + '">' + o[1] + '</button>';
  }).join("") + '</div>';
}
export function renderKonto(statusText) {
  var html = '<div class="fenster" role="dialog" aria-modal="true" aria-label="Konto und Einstellungen">' +
    '<div class="fenster-kopf">' +
      '<span class="avatar" aria-hidden="true">' + (konto.name ? esc(konto.name.trim().charAt(0).toUpperCase()) : ICON.person) + '</span>' +
      '<div><h2 tabindex="-1" data-fokus>' + (konto.name ? esc(konto.name) : 'Einstellungen') + '</h2>' +
        '<p class="feld-hinweis">' + (konto.name ? 'Angemeldet. Deine Rezepte liegen auf dem Server.'
          : (konto.noetig ? 'Nicht angemeldet.' : 'Ohne Konto. Eigene Rezepte liegen ' + 'in diesem Browser.')) + '</p></div>' +
      '<button type="button" class="knopf" data-aktion="overlay-zu">Schließen</button>' +
    '</div>' +
    '<div class="fenster-teil"><h3>Darstellung</h3>' +
      '<div class="einstellung"><span>Design</span>' + segment("set-thema", themaWahl(), [["system", "System"], ["light", "Hell"], ["dark", "Dunkel"]]) + '</div>' +
      '<div class="einstellung"><span>Bewegter Hintergrund</span>' + segment("set-bewegung", einstellungen.bewegung === false ? "aus" : "an", [["an", "An"], ["aus", "Aus"]]) + '</div>' +
      '<div class="einstellung"><span>Große Schrift</span>' + segment("set-gross", einstellungen.gross === true ? "an" : "aus", [["an", "An"], ["aus", "Aus"]]) + '</div>' +
    '</div>';
  if (konto.name) {
    html += '<div class="fenster-teil"><h3>Passwort ändern</h3>' +
        feld("kb-pw-alt", "Bisheriges Passwort", '<input id="kb-pw-alt" type="password" maxlength="200" autocomplete="current-password">') +
        feld("kb-pw-neu", "Neues Passwort", '<input id="kb-pw-neu" type="password" maxlength="200" autocomplete="new-password">', 'Mindestens 6 Zeichen.') +
        '<div class="formular-knoepfe"><button type="button" class="knopf" data-aktion="pw-aendern">Passwort ändern</button></div>' +
        '<p class="status" id="kb-konto-status" role="status" aria-live="polite">' + esc(statusText || "") + '</p>' +
      '</div>' +
      '<div class="fenster-teil"><div class="formular-knoepfe">' +
        '<button type="button" class="knopf haupt" data-aktion="abmelden">Abmelden</button></div></div>';
  }
  overlayAuf("kontofenster", html + '</div>');
}
if (kontoKnopf) kontoKnopf.addEventListener("click", function () { renderKonto(); });
overlay.addEventListener("click", function (e) {
  if (e.target === overlay && overlay.classList.contains("kontofenster")) overlayZu();
});
