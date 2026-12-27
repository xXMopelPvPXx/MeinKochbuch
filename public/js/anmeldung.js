import { NAME, app } from "./dom.js";
import { esc, feld } from "./hilfen.js";
import { overlayZu } from "./kochmodus.js";
import { hashId, zeige } from "./navigation.js";
import { konto, serverNeuLaden } from "./server.js";
import { schreiben } from "./speicher.js";
import { setLd } from "./suchmaschinen.js";
import { zustand } from "./zustand.js";

export function renderAnmeldung(fehlerText) {
  setLd(null);
  overlayZu();
  document.title = "Anmelden · " + NAME;
  var neu = zustand.anmeldeModus === "registrieren";
  app.innerHTML =
    '<div class="uebersicht anmeldung">' +
      '<header class="schild"><h1 class="seiten-titel">' + NAME + '</h1></header>' +
      '<form class="formular" id="kb-anmeldung" novalidate>' +
        '<h2 class="abschnitt-titel">' + (neu ? 'Konto anlegen' : 'Anmelden') + '</h2>' +
        feld("kb-a-name", "Name", '<input id="kb-a-name" type="text" maxlength="30" autocomplete="username">') +
        feld("kb-a-passwort", "Passwort", '<input id="kb-a-passwort" type="password" maxlength="200" autocomplete="' +
          (neu ? 'new-password' : 'current-password') + '">', neu ? 'Mindestens 6 Zeichen.' : '') +
        (neu && konto.familiencode ? feld("kb-a-code", "Familiencode", '<input id="kb-a-code" type="text" maxlength="100" autocomplete="off" autocapitalize="none" spellcheck="false">',
          'Den Code bekommst du von der Person, die dir das Kochbuch geschickt hat.') : '') +
        '<p class="fehlertext" id="kb-a-fehler" role="alert">' + esc(fehlerText || "") + '</p>' +
        '<div class="formular-knoepfe">' +
          '<button type="submit" class="knopf haupt">' + (neu ? 'Konto anlegen' : 'Anmelden') + '</button>' +
          '<button type="button" class="knopf" data-aktion="anmelde-modus">' + (neu ? 'Ich habe schon ein Konto' : 'Neues Konto anlegen') + '</button>' +
        '</div>' +
      '</form>' +
    '</div>';
}
app.addEventListener("submit", function (e) {
  if (!e.target || e.target.id !== "kb-anmeldung") return;
  e.preventDefault();
  var name = document.getElementById("kb-a-name").value.trim();
  var passwort = document.getElementById("kb-a-passwort").value;
  var code = document.getElementById("kb-a-code");
  function fehler(text) {
    var f = document.getElementById("kb-a-fehler");
    if (f) f.textContent = text;
  }
  if (!name || !passwort) { fehler("Bitte Name und Passwort eingeben."); return; }
  if (code && !code.value.trim()) { fehler("Bitte den Familiencode eingeben."); return; }
  fetch("api/" + zustand.anmeldeModus, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: name, passwort: passwort, familiencode: code ? code.value.trim() : undefined })
  }).then(function (antwort) {
    return antwort.json().then(function (d) { return { ok: antwort.ok, d: d || {} }; });
  }).then(function (x) {
    if (!x.ok || !x.d.token) { fehler(x.d.fehler || "Das hat nicht geklappt."); return; }
    konto.token = x.d.token;
    schreiben("kb-token", konto.token);
    konto.noetig = true;
    konto.name = x.d.name;
    konto.schluessel = x.d.schluessel;
    zustand.anmeldeModus = "anmelden";
    serverNeuLaden();
    zustand.gezeigt = null;
    zustand.ersterAufruf = true;
    zeige(hashId());
  }).catch(function () { fehler("Der Server ist nicht erreichbar."); });
});
