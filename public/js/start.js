import { aktion } from "./aktionen.js";
import { wachUmschalten } from "./bildschirm.js";
import { app, toast } from "./dom.js";
import { gehe, route } from "./navigation.js";
import {
  aktuellesRezept, hakenZuruecksetzen, klebenPruefen, portionenAendern,
  schrittUmschalten
} from "./rezept.js";
import { serverLaden } from "./server.js";
import { kopieren } from "./teilen.js";
import { timerUmschalten } from "./timer.js";
import { zustand } from "./zustand.js";

app.addEventListener("click", function (e) {
  var link = e.target.closest ? e.target.closest("a.karte, a.zurueck") : null;
  if (link && app.contains(link) && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    gehe((link.getAttribute("href") || "").replace(/^#/, ""));
    return;
  }
  var el = e.target.closest ? e.target.closest("button") : null;
  if (!el || !app.contains(el)) return;
  if (el.hasAttribute("data-timer")) { timerUmschalten(el); return; }
  if (el.hasAttribute("data-haken")) { schrittUmschalten(el); return; }
  if (el.hasAttribute("data-aktion")) { aktion(el.getAttribute("data-aktion"), el); return; }
  switch (el.id) {
    case "kb-weniger": portionenAendern(-1); break;
    case "kb-mehr": portionenAendern(1); break;
    case "kb-wach": wachUmschalten(); break;
    case "kb-kopieren": kopieren(); break;
    case "kb-reset": hakenZuruecksetzen(); break;
  }
});
app.addEventListener("change", function (e) {
  var t = e.target;
  if (!t.matches || !t.matches("[data-zutat]")) return;
  var r = aktuellesRezept();
  if (r) zustand.zutaten[r.id][t.getAttribute("data-zutat")] = t.checked;
});
document.getElementById("kb-toast-ok").addEventListener("click", function () { toast.hidden = true; });
window.addEventListener("hashchange", route);
window.addEventListener("resize", klebenPruefen);

serverLaden();
route();
