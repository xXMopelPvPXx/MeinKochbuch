import { renderAnmeldung } from "./anmeldung.js";
import { wachAus } from "./bildschirm.js";
import { app } from "./dom.js";
import { renderEinkauf } from "./einkaufsliste.js";
import { renderFormular } from "./formular.js";
import { kontoKnopfNeu } from "./konto.js";
import { renderRezept } from "./rezept.js";
import { REZEPTE, rezeptNachId } from "./rezepte.js";
import { konto } from "./server.js";
import { renderUebersicht } from "./uebersicht.js";
import { zustand } from "./zustand.js";

function fokus(id) {
  var el = document.getElementById(id);
  if (!el) return;
  try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
}
export function hashId() {
  var id = (location.hash || "").replace(/^#/, "");
  try { id = decodeURIComponent(id); } catch (e) {}
  return id;
}
export function route() { zeige(hashId()); }
/* Wechselt die Ansicht direkt, auch wenn die Umgebung Sprunglinks nicht ausführt */
export function gehe(id) {
  try { location.hash = id; } catch (e) {}
  zeige(id);
}
export function zeige(id) {
  kontoKnopfNeu();
  if (konto.noetig && !konto.name) { zustand.gezeigt = null; zustand.ersterAufruf = false; renderAnmeldung(); return; }
  if (!zustand.ersterAufruf && id === zustand.gezeigt) return;
  zustand.gezeigt = id;
  var animiert = !zustand.ersterAufruf;
  zustand.ersterAufruf = false;
  if (id === "neu" || id === "bearbeiten" || id === "einkaufsliste") {
    var bearb = id === "bearbeiten" ? rezeptNachId(zustand.bearbeite) : null;
    if (id === "bearbeiten" && !bearb) { zustand.gezeigt = null; gehe(""); return; }
    if (id === "neu") zustand.bearbeite = null;
    wachAus();
    zustand.aktuell = null;
    if (id === "einkaufsliste") renderEinkauf(animiert);
    else renderFormular(bearb || (id === "neu" ? zustand.vorlage : null) || null, animiert);
    zustand.vorlage = null;
    window.scrollTo(0, 0);
    fokus("kb-h1");
    return;
  }
  var r = null;
  for (var i = 0; i < REZEPTE.length; i++) if (REZEPTE[i].id === id) { r = REZEPTE[i]; break; }
  if (r) {
    if (zustand.aktuell === null) zustand.scroll = window.scrollY || 0;
    if (zustand.aktuell !== r.id) wachAus();
    zustand.aktuell = r.id;
    renderRezept(r, animiert);
    window.scrollTo(0, 0);
    fokus("kb-h1");
  } else {
    var vorher = zustand.aktuell;
    if (vorher !== null) wachAus();
    zustand.aktuell = null;
    renderUebersicht(animiert);
    if (vorher !== null) {
      window.scrollTo(0, zustand.scroll);
      var link = app.querySelector('a.karte[href="#' + vorher + '"]');
      if (link) { try { link.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
}

/* Zeichnet die aktuelle Ansicht neu, ohne Eingaben in einem offenen Formular zu verwerfen */
export function auffrischen() {
  if (zustand.gezeigt === "neu" || zustand.gezeigt === "bearbeiten") return;
  var y = window.scrollY || 0, ziel = zustand.gezeigt || "";
  zustand.gezeigt = null;
  zustand.ersterAufruf = true;
  zeige(ziel);
  window.scrollTo(0, y);
}
