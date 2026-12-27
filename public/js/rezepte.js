import { EINGEBAUT, eingebautIds, gueltig } from "./eingebaut.js";
import { anmeldungNoetig, kopf, server, verweigert } from "./server.js";
import { lesen, schreiben } from "./speicher.js";

export var eigene = [];
export var REZEPTE = EINGEBAUT;
/* Eigene Rezepte ergänzen die eingebauten; bei gleicher id ersetzt die eigene Fassung das Original */
function mischen() {
  var nach = {};
  eigene.forEach(function (r) { if (!nach[r.id]) nach[r.id] = r; });
  var alle = EINGEBAUT.map(function (r) { return nach[r.id] || r; });
  eigene.forEach(function (r) { if (nach[r.id] === r && !eingebautIds[r.id]) alle.push(r); });
  REZEPTE = alle;
}

export function sauber(r) {
  var k;
  try { k = JSON.parse(JSON.stringify(r)); } catch (e) { return null; }
  if (k && typeof k === "object") delete k._lokal;
  return k;
}
var RESERVIERT = ["neu", "bearbeiten", "einkaufsliste", "settings", "sidebar", "customize", "upgrade", "downloads"];
export function reserviert(id) { return RESERVIERT.indexOf(id) !== -1 || /^(comment-|kb-)/.test(id); }
export function rezeptNachId(id) {
  for (var i = 0; i < REZEPTE.length; i++) if (REZEPTE[i].id === id) return REZEPTE[i];
  return null;
}
export function istEigen(r) { return eigene.indexOf(r) !== -1; }

export var favoriten = lesen("kb-favoriten", {});
if (!favoriten || typeof favoriten !== "object") favoriten = {};

export function eigeneSetzen(liste) {
  eigene = liste.filter(function (r) { return gueltig(r) && !reserviert(r.id); });
  schreiben("kb-eigene", eigene);
  mischen();
}
var gespeichert = lesen("kb-eigene", []);
eigeneSetzen(Array.isArray(gespeichert) ? gespeichert : []);

export function hochladen(r) {
  if (server) {
    return fetch("api/rezepte/" + r.id, {
      method: "PUT",
      headers: kopf({ "Content-Type": "application/json" }),
      body: JSON.stringify(sauber(r))
    }).then(function (antwort) {
      if (antwort.status === 401) { anmeldungNoetig(); throw new Error("anmelden"); }
      if (antwort.status === 403) { verweigert(r.id); return false; }
      if (!antwort.ok) throw new Error("nicht gespeichert");
      delete r._lokal;
      schreiben("kb-eigene", eigene);
      return true;
    }).catch(function () {
      r._lokal = true;
      schreiben("kb-eigene", eigene);
      return false;
    });
  }
  return Promise.resolve(true);
}
export function rezeptSpeichern(r) {
  r._lokal = true;
  eigeneSetzen(eigene.filter(function (x) { return x.id !== r.id; }).concat([r]));
  return hochladen(r);
}
export function rezeptLoeschen(id) {
  eigeneSetzen(eigene.filter(function (x) { return x.id !== id; }));
  if (favoriten[id] && !eingebautIds[id]) { delete favoriten[id]; schreiben("kb-favoriten", favoriten); }
  if (server) { try { fetch("api/rezepte/" + id, { method: "DELETE", headers: kopf() }).catch(function () {}); } catch (e) {} }
}
