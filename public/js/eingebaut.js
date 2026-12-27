/* Lädt die eingebauten Rezepte. Ein kaputtes Rezept wird übersprungen, die anderen bleiben sichtbar. */
export function gueltig(r) { return !!(r && typeof r.id === "string" && /^[a-z0-9-]+$/.test(r.id) && r.titel); }
function holen(datei) {
  return fetch("rezepte/" + datei, { cache: "no-cache" }).then(function (antwort) {
    if (!antwort.ok) throw new Error(datei + ": " + antwort.status);
    return antwort.json();
  });
}
function laden() {
  return holen("liste.json").then(function (ids) {
    return Promise.all(ids.map(function (id) {
      return holen(id + ".json").catch(function (e) {
        console.warn("Rezept nicht lesbar: " + id, e);
        return null;
      });
    }));
  });
}
export var ladefehler = false;
var gelesen = await laden().catch(function (e) {
  console.warn("Rezeptliste nicht lesbar.", e);
  ladefehler = true;
  return [];
});
export var eingebautIds = {};
export var EINGEBAUT = gelesen.filter(function (r) {
  if (r === null) return false;
  var ok = gueltig(r) && !eingebautIds[r.id];
  if (ok) eingebautIds[r.id] = true;
  else console.warn("Rezept übersprungen: id fehlt, ist ungültig oder doppelt.", r);
  return ok;
});
