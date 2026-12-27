import { meldung } from "./meldung.js";
import { auffrischen, hashId, zeige } from "./navigation.js";
import { eigene, eigeneSetzen, hochladen, istEigen, sauber } from "./rezepte.js";
import { lesen } from "./speicher.js";
import { zustand } from "./zustand.js";

/* Auf einem eigenen Server (Cloudflare oder Raspberry Pi mit server.py) liegen eigene Rezepte zentral für alle */
export var konto = { noetig: false, familiencode: false, name: null, schluessel: null, token: lesen("kb-token", "") };
if (typeof konto.token !== "string") konto.token = "";
export function kopf(extra) {
  var h = extra || {};
  if (konto.token) h.Authorization = "Bearer " + konto.token;
  return h;
}
export function darfAendern(r) {
  return !konto.name || !istEigen(r) || !r.besitzer || r.besitzer === konto.schluessel;
}
/* Der Server verlangt eine Anmeldung: Anmeldeseite zeigen, fremde Rezepte aus dem Zwischenspeicher nehmen */
export function anmeldungNoetig() {
  server = true;
  konto.noetig = true;
  konto.name = null;
  konto.schluessel = null;
  eigeneSetzen(eigene.filter(function (r) { return r._lokal; }));
  zustand.gezeigt = null;
  zustand.ersterAufruf = true;
  zeige(hashId());
}
export function verweigert(id) {
  eigeneSetzen(eigene.filter(function (x) { return x.id !== id; }));
  server = false;
  serverLaden();
  meldung("Dieses Rezept gehört einem anderen Konto und wurde nicht geändert.");
}
export var server = false;
export function serverLaden() {
  var erstesMal = !server;
  fetch("api/rezepte", { cache: "no-store", headers: kopf() }).then(function (antwort) {
    if (antwort.status === 401) {
      return antwort.json().catch(function () { return {}; }).then(function (d) {
        konto.familiencode = !!d.familiencode;
        anmeldungNoetig();
        throw new Error("anmelden");
      });
    }
    if (!antwort.ok) throw new Error("kein Server");
    return antwort.json();
  }).then(function (d) {
    if (!d || !Array.isArray(d.rezepte)) return;
    server = true;
    if (d.nutzer && d.nutzer.name) {
      konto.noetig = true;
      konto.name = d.nutzer.name;
      konto.schluessel = d.nutzer.schluessel;
    }
    var vomServer = d.rezepte.map(sauber).filter(Boolean), dort = {};
    vomServer.forEach(function (r) { dort[r.id] = true; });
    var lokale = eigene.filter(function (r) { return r._lokal && !dort[r.id]; });
    var vorher = JSON.stringify(eigene.map(sauber));
    eigeneSetzen(vomServer.concat(lokale));
    lokale.forEach(function (r) { hochladen(r); });
    if (erstesMal || vorher !== JSON.stringify(eigene.map(sauber))) auffrischen();
  }).catch(function () {});
}
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && server) serverLaden();
});
/* Nach dem Anmelden alles frisch holen */
export function serverNeuLaden() {
  server = false;
  serverLaden();
}
