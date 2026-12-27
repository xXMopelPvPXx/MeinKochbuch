import { app, wurzelEl } from "./dom.js";

/* Weicher Wechsel zwischen Übersicht und Rezept: Das Bild der Karte wächst zum Titelbild und zurück.
   Browser ohne View Transitions wechseln einfach direkt. */
export function uebergang(link, wechseln) {
  var ruhig = wurzelEl.classList.contains("kb-ruhig") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || ruhig) { wechseln(); return; }
  var bild = link.querySelector(".karte-bild"), rezept = app.querySelector(".rezept");
  var id = rezept ? rezept.getAttribute("data-id") : null;
  if (bild) bild.classList.add("wandert");
  wurzelEl.classList.add("wechselt");
  document.startViewTransition(function () {
    wechseln();
    var karte = id && app.querySelector('a.karte[href="#' + id + '"] .karte-bild');
    if (karte) { karte.classList.add("wandert"); bild = karte; }
  }).finished.finally(function () {
    if (bild) bild.classList.remove("wandert");
    wurzelEl.classList.remove("wechselt");
  });
}
