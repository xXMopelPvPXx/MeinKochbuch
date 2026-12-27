import { aktion } from "./aktionen.js";
import { wachAus } from "./bildschirm.js";
import { overlay } from "./dom.js";
import { alleZutaten, esc, schritteVon, zutatZeile } from "./hilfen.js";
import { aktuellesRezept } from "./rezept.js";
import { ICON } from "./symbole.js";
import { alleTimerAnzeigen, timerUmschalten } from "./timer.js";
import { zustand } from "./zustand.js";

export var koch = { i: 0, wach: false };
export function overlayAuf(klasse, html) {
  overlay.className = "overlay " + klasse;
  overlay.innerHTML = html;
  overlay.hidden = false;
  document.documentElement.style.overflow = "hidden";
  var f = overlay.querySelector("[data-fokus]");
  if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
}
export function overlayZu() {
  if (overlay.hidden) return;
  overlay.hidden = true;
  overlay.innerHTML = "";
  document.documentElement.style.overflow = "";
  if (koch.wach) { koch.wach = false; wachAus(); }
}
export function renderKoch() {
  var r = aktuellesRezept();
  var s = r ? schritteVon(r) : [];
  if (!s.length) { overlayZu(); return; }
  koch.i = Math.max(0, Math.min(s.length - 1, koch.i));
  var schritt = s[koch.i], minuten = +schritt.timer || 0, letzter = koch.i === s.length - 1;
  var faktor = (zustand.portionen[r.id] || 1) / (+r.portionen || 1);
  overlayAuf("kochmodus",
    '<div class="koch" role="dialog" aria-modal="true" aria-label="Kochmodus">' +
      '<header class="koch-kopf"><div><p class="koch-rezept">' + esc(r.titel) + '</p>' +
        '<p class="koch-zaehler">Schritt ' + (koch.i + 1) + ' von ' + s.length + '</p></div>' +
        '<button type="button" class="knopf" data-aktion="overlay-zu">Schließen</button></header>' +
      '<progress max="' + s.length + '" value="' + (koch.i + 1) + '" aria-label="Fortschritt"></progress>' +
      '<div class="koch-inhalt">' +
        '<h2 tabindex="-1" data-fokus>' + esc(schritt.titel || ("Schritt " + (koch.i + 1))) + '</h2>' +
        '<p class="koch-text">' + esc(schritt.text || "") + '</p>' +
        (minuten > 0 ? '<button type="button" class="knopf timer" data-timer="' + r.id + ':' + koch.i + '" data-minuten="' + minuten +
          '" data-titel="' + esc(schritt.titel || ("Schritt " + (koch.i + 1))) + '">' + ICON.uhr + '<span class="timer-anzeige"></span></button>' : '') +
      '</div>' +
      '<details class="koch-zutaten"><summary>Zutaten anzeigen</summary><ul>' +
        alleZutaten(r).map(function (z) { return '<li>' + esc(zutatZeile(z, faktor)) + '</li>'; }).join("") + '</ul></details>' +
      '<footer class="koch-fuss">' +
        '<button type="button" class="knopf" data-aktion="koch-zurueck"' + (koch.i === 0 ? ' disabled' : '') + '>Zurück</button>' +
        '<button type="button" class="knopf haupt" data-aktion="koch-weiter">' + (letzter ? 'Fertig' : 'Weiter') + '</button>' +
      '</footer>' +
    '</div>');
  alleTimerAnzeigen();
}
overlay.addEventListener("click", function (e) {
  var el = e.target.closest ? e.target.closest("button") : null;
  if (!el) {
    if (overlay.classList.contains("lichtkasten")) overlayZu();
    return;
  }
  if (el.hasAttribute("data-timer")) { timerUmschalten(el); return; }
  if (el.hasAttribute("data-aktion")) aktion(el.getAttribute("data-aktion"), el);
});
document.addEventListener("keydown", function (e) {
  if (overlay.hidden) return;
  if (e.key === "Escape") { overlayZu(); return; }
  if (!overlay.classList.contains("kochmodus")) return;
  if (e.key === "ArrowRight") aktion("koch-weiter", null);
  if (e.key === "ArrowLeft" && koch.i > 0) aktion("koch-zurueck", null);
});
