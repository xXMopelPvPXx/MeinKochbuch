import { aktion } from "./aktionen.js";
import { wach, wachAnzeigen, wachAus, wachHolen } from "./bildschirm.js";
import { overlay } from "./dom.js";
import { alleZutaten, esc, menge, schritteVon } from "./hilfen.js";
import { rezeptNachId } from "./rezepte.js";
import { schrittZutaten, textNenntMengen } from "./schrittzutaten.js";
import { ICON } from "./symbole.js";
import { alleTimerAnzeigen, schrittTitel, timerFeld } from "./timer.js";
import { zustand } from "./zustand.js";

/* Der Kochmodus liegt über jeder Ansicht und merkt sich sein Rezept selbst.
   So lässt er sich auch aus der Übersicht oder einem offenen Formular öffnen, ohne dort etwas zu verlieren. */
export var koch = { id: null, i: 0, wach: false };
var vorherFokus = null;

export function overlayAuf(klasse, html) {
  if (overlay.hidden) vorherFokus = document.activeElement;
  overlay.className = "overlay " + klasse;
  overlay.innerHTML = html;
  overlay.hidden = false;
  document.documentElement.style.overflow = "hidden";
  fokusSetzen();
}
function fokusSetzen() {
  var f = overlay.querySelector("[data-fokus]");
  if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
}
export function overlayZu() {
  if (overlay.hidden) return;
  overlay.hidden = true;
  overlay.innerHTML = "";
  overlay.className = "overlay";
  document.documentElement.style.overflow = "";
  if (koch.wach) { koch.wach = false; wachAus(); }
  alleTimerAnzeigen();
  if (vorherFokus && document.body.contains(vorherFokus)) { try { vorherFokus.focus({ preventScroll: true }); } catch (e) {} }
  vorherFokus = null;
}

export function kochRezept() { return rezeptNachId(koch.id); }
export function kochOeffnen(id, i) {
  koch.id = id;
  koch.i = i;
  renderKoch("");
  if ("wakeLock" in navigator && !wach.gewuenscht && !overlay.hidden) {
    try {
      wachHolen().then(function (ok) {
        if (ok && overlay.hidden) { wachAus(); return; }
        if (ok) { wach.gewuenscht = true; koch.wach = true; }
        wachAnzeigen();
      });
    } catch (e) {}
  }
}

function zeileHtml(z) {
  return '<li' + (z.vorbereitet ? ' class="vorbereitet"' : '') + '><span class="menge">' + esc(z.menge) + '</span>' +
    '<span>' + esc(z.name) + (z.notiz ? '<small>' + esc(z.notiz) + '</small>' : '') + '</span></li>';
}
function zutatenHtml(r, i, faktor) {
  var zeilen = schrittZutaten(r, faktor)[i];
  return '<h3>Für diesen Schritt</h3>' +
    (zeilen.length ? '<ul class="koch-liste">' + zeilen.map(zeileHtml).join("") + '</ul>'
      : '<p class="koch-leer">Hier kommt nichts Neues dazu.</p>') +
    '<details class="koch-alle"' + (zustand.kochAlle ? ' open' : '') + '><summary>Alle Zutaten</summary><ul class="koch-liste klein">' +
      alleZutaten(r).map(function (z) { return zeileHtml({ menge: menge(z, faktor), name: z.name }); }).join("") + '</ul></details>';
}

/* richtung: "vor" oder "zurueck" für die Bewegung beim Blättern, "" beim Öffnen */
export function renderKoch(richtung) {
  var r = kochRezept(), s = r ? schritteVon(r) : [];
  if (!s.length) { overlayZu(); return; }
  koch.i = Math.max(0, Math.min(s.length - 1, koch.i));
  var i = koch.i, schritt = s[i], basis = +r.portionen || 1;
  var portionen = zustand.portionen[r.id] || basis, faktor = portionen / basis;

  if (overlay.hidden || !overlay.classList.contains("kochmodus") || overlay.firstChild.getAttribute("data-rezept") !== r.id) {
    overlayAuf("kochmodus",
      '<div class="koch" role="dialog" aria-modal="true" aria-label="Kochmodus" data-rezept="' + esc(r.id) + '">' +
        '<header class="koch-kopf">' +
          '<p class="koch-rezept"><b>' + esc(r.titel) + '</b><span>' + portionen + (portionen === 1 ? ' Portion' : ' Portionen') + '</span></p>' +
          '<button type="button" class="knopf" data-aktion="overlay-zu">' + ICON.schliessen + '<span>Schließen</span></button>' +
        '</header>' +
        '<nav class="koch-leiste" aria-label="Schritte">' + s.map(function (x, n) {
          return '<button type="button" data-aktion="koch-gehe" data-wert="' + n + '" aria-label="Schritt ' + (n + 1) + ': ' + esc(schrittTitel(x, n)) + '"></button>';
        }).join("") + '</nav>' +
        '<div class="koch-mitte" id="kb-koch-mitte"></div>' +
        '<div class="koch-timer" id="kb-koch-timer"></div>' +
        '<footer class="koch-fuss">' +
          '<button type="button" class="knopf" data-aktion="koch-zurueck">' + ICON.zurueck + '<span>Zurück</span></button>' +
          '<button type="button" class="knopf haupt" data-aktion="koch-weiter"></button>' +
        '</footer>' +
      '</div>');
  }
  var mitte = document.getElementById("kb-koch-mitte");
  mitte.innerHTML =
    '<aside class="koch-zutaten" aria-label="Zutaten">' + zutatenHtml(r, i, faktor) + '</aside>' +
    '<section class="koch-schritt' + (richtung ? ' ' + richtung : '') + '">' +
      '<p class="koch-zaehler">Schritt ' + (i + 1) + ' von ' + s.length + '</p>' +
      '<h2 tabindex="-1" data-fokus>' + esc(schrittTitel(schritt, i)) + '</h2>' +
      '<p class="koch-text">' + esc(schritt.text || "") + '</p>' +
      (faktor !== 1 && textNenntMengen(schritt.text) ? '<p class="koch-hinweis">Mengen in diesem Text gelten für ' + basis + (basis === 1 ? ' Portion' : ' Portionen') + '.</p>' : '') +
      timerFeld(r, i) +
    '</section>';
  mitte.scrollTop = 0;
  var alle = mitte.querySelector("details");
  alle.addEventListener("toggle", function () { zustand.kochAlle = alle.open; });
  Array.prototype.forEach.call(overlay.querySelectorAll(".koch-leiste button"), function (b, n) {
    b.className = n < i ? "war" : n === i ? "ist" : "";
    if (n === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
  });
  overlay.querySelector('[data-aktion="koch-zurueck"]').disabled = i === 0;
  overlay.querySelector('[data-aktion="koch-weiter"]').innerHTML = i === s.length - 1 ? ICON.haken + '<span>Fertig</span>' : '<span>Weiter</span>' + ICON.pfeil;
  fokusSetzen();
  alleTimerAnzeigen();
}

overlay.addEventListener("click", function (e) {
  var el = e.target.closest ? e.target.closest("button") : null;
  if (!el) {
    if (overlay.classList.contains("lichtkasten")) overlayZu();
    return;
  }
  if (el.hasAttribute("data-aktion")) aktion(el.getAttribute("data-aktion"), el);
});
function blaettern(vor) {
  if (vor) { if (koch.i < schritteVon(kochRezept() || {}).length - 1) aktion("koch-weiter", null); }
  else if (koch.i > 0) aktion("koch-zurueck", null);
}
document.addEventListener("keydown", function (e) {
  if (overlay.hidden) return;
  if (e.key === "Escape") { overlayZu(); return; }
  if (e.key === "Tab") {
    /* Der Tastaturfokus bleibt im geöffneten Fenster */
    var ziele = Array.prototype.filter.call(overlay.querySelectorAll("button, input, summary"), function (x) { return !x.disabled && x.offsetParent; });
    if (!ziele.length) return;
    var rand = e.shiftKey ? ziele[0] : ziele[ziele.length - 1];
    if (document.activeElement === rand || !overlay.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? ziele[ziele.length - 1] : ziele[0]).focus(); }
    return;
  }
  if (!overlay.classList.contains("kochmodus")) return;
  if (e.key === "ArrowRight") blaettern(true);
  if (e.key === "ArrowLeft") blaettern(false);
});
/* Wischen blättert, der letzte Schritt schließt sich nur über „Fertig“ */
var wisch = null;
overlay.addEventListener("touchstart", function (e) {
  wisch = overlay.classList.contains("kochmodus") && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
}, { passive: true });
overlay.addEventListener("touchend", function (e) {
  if (!wisch) return;
  var dx = e.changedTouches[0].clientX - wisch.x, dy = e.changedTouches[0].clientY - wisch.y;
  wisch = null;
  if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) blaettern(dx < 0);
}, { passive: true });
