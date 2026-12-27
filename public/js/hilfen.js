export function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
export function norm(s) {
  return String(s == null ? "" : s).toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ]/g, "");
}
export function dauer(min) {
  min = Math.round(+min || 0);
  if (!min) return "";
  var h = Math.floor(min / 60), m = min % 60;
  if (!h) return m + " Min.";
  return h + " Std." + (m ? " " + m + " Min." : "");
}
export function datum(iso) {
  var t = String(iso || "").split("-");
  if (t.length !== 3) return "";
  var d = new Date(+t[0], +t[1] - 1, +t[2]);
  if (isNaN(d.getTime())) return "";
  try { return d.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }); }
  catch (e) { return String(iso); }
}
function zahl(v) { return String(Math.round(v * 100) / 100).replace(".", ","); }
var BRUECHE = [[0, ""], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"], [1, ""]];
function bruch(v) {
  var ganz = Math.floor(v), rest = v - ganz, best = BRUECHE[0];
  BRUECHE.forEach(function (b) { if (Math.abs(rest - b[0]) < Math.abs(rest - best[0])) best = b; });
  if (best[0] === 1) ganz += 1;
  if (!best[1]) return ganz > 0 ? String(ganz) : "¼";
  return (ganz > 0 ? ganz : "") + best[1];
}
export function menge(z, faktor) {
  if (z.menge == null || z.menge === "") return "";
  if (typeof z.menge !== "number") return String(z.menge);
  var einheit = z.einheit ? String(z.einheit) : "", u = einheit.toLowerCase(), v = z.menge * faktor, txt;
  if (u === "g" || u === "ml") {
    if (Math.abs(faktor - 1) < 1e-9) txt = zahl(v);
    else if (v >= 100) txt = zahl(Math.round(v / 5) * 5);
    else if (v >= 10) txt = zahl(Math.round(v));
    else txt = zahl(Math.round(v * 2) / 2);
  } else if (u === "kg" || u === "l") {
    txt = zahl(v);
  } else {
    txt = Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : bruch(v);
  }
  return einheit ? txt + " " + einheit : txt;
}
export function zutatZeile(z, faktor) {
  var m = menge(z, faktor);
  return (m ? m + " " : "") + (z.name || "");
}
export function gesamtZeit(r) {
  var z = r.zeiten || {};
  return (+z.vorbereitung || 0) + (+z.ruhezeit || 0) + (+z.garzeit || 0);
}
export function gruppen(r) { return Array.isArray(r.zutaten) ? r.zutaten : []; }
export function liste(g) { return g && Array.isArray(g.liste) ? g.liste : []; }
export function alleZutaten(r) { var a = []; gruppen(r).forEach(function (g) { a = a.concat(liste(g)); }); return a; }
export function schritteVon(r) { return Array.isArray(r.schritte) ? r.schritte : []; }
export function heute() {
  var d = new Date(), m = d.getMonth() + 1, t = d.getDate();
  return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (t < 10 ? "0" : "") + t;
}
export function feld(id, label, html, hinweis) {
  return '<div class="feld"><label for="' + id + '">' + label + '</label>' + html +
    (hinweis ? '<p class="feld-hinweis">' + hinweis + '</p>' : '') + '</div>';
}
