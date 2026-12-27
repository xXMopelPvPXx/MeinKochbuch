export var KATEGORIEN = ["Frühstück", "Vorspeisen", "Suppen", "Salate", "Hauptgerichte", "Beilagen", "Süßes", "Backen", "Getränke"];
var KAT_FARBEN = {
  "Frühstück": "#3f84b5",
  "Vorspeisen": "#2a8a7e",
  "Suppen": "#c4662b",
  "Salate": "#5b9137",
  "Hauptgerichte": "#b8433a",
  "Beilagen": "#857737",
  "Süßes": "#b7791f",
  "Backen": "#b0507a",
  "Getränke": "#7a5aa8"
};
export function katFarbe(k) { return KAT_FARBEN[k] || "#6b7a72"; }
/* Rezepte ohne Foto bekommen ein Geschirrtuch in der Farbe ihrer Kategorie. Das Muster hängt an der id, bleibt also gleich. */
export function tuch(id) {
  var n = 0;
  for (var i = 0; i < id.length; i++) n = (n * 17 + id.charCodeAt(i)) % 9973;
  return "tuch tuch-" + (n % 4 + 1);
}
export function farbenSetzen(wurzel) {
  Array.prototype.forEach.call(wurzel.querySelectorAll("[data-kat]"), function (el) {
    el.style.setProperty("--kat", el.getAttribute("data-kat"));
  });
}
export function katVergleich(a, b) {
  var ia = KATEGORIEN.indexOf(a), ib = KATEGORIEN.indexOf(b);
  if (ia < 0) ia = 99;
  if (ib < 0) ib = 99;
  return ia - ib || a.localeCompare(b, "de");
}
