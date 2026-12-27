import { wurzelEl } from "./dom.js";
import { schreiben } from "./speicher.js";
import { ICON } from "./symbole.js";

var themaKnopf = document.getElementById("kb-thema");
function themaAktuell() {
  var t = wurzelEl.getAttribute("data-theme");
  if (t === "dark" || t === "light") return t;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export function themaAnzeigen() {
  var dunkel = themaAktuell() === "dark";
  themaKnopf.innerHTML = dunkel ? ICON.sonne : ICON.mond;
  themaKnopf.setAttribute("aria-label", dunkel ? "Zum hellen Design wechseln" : "Zum dunklen Design wechseln");
}
themaKnopf.addEventListener("click", function () {
  var neu = themaAktuell() === "dark" ? "light" : "dark";
  wurzelEl.setAttribute("data-theme", neu);
  schreiben("kb-thema", neu);
  themaAnzeigen();
});
try {
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", themaAnzeigen);
  new MutationObserver(themaAnzeigen).observe(wurzelEl, { attributes: true, attributeFilter: ["data-theme"] });
} catch (e) {}
themaAnzeigen();
