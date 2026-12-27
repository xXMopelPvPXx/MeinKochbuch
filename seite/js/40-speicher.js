  /* ---------- Speicher: eigene Rezepte, Favoriten, Einkaufsliste ---------- */
  function lesen(key, ersatz) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? ersatz : v; } catch (e) { return ersatz; }
  }
  function schreiben(key, wert) {
    var ok = true;
    try { localStorage.setItem(key, JSON.stringify(wert)); } catch (e) { ok = false; }
    meinsGeaendert(key);
    return ok;
  }
  function sauber(r) {
    var k;
    try { k = JSON.parse(JSON.stringify(r)); } catch (e) { return null; }
    if (k && typeof k === "object") delete k._lokal;
    return k;
  }
  var RESERVIERT = ["neu", "bearbeiten", "einkaufsliste", "wochenplan", "vorrat", "settings", "sidebar", "customize", "upgrade", "downloads"];
  function reserviert(id) { return RESERVIERT.indexOf(id) !== -1 || /^(comment-|kb-)/.test(id); }
  function rezeptNachId(id) {
    for (var i = 0; i < REZEPTE.length; i++) if (REZEPTE[i].id === id) return REZEPTE[i];
    return null;
  }
  function istEigen(r) { return eigene.indexOf(r) !== -1; }

  var favoriten = lesen("kb-favoriten", {});
  if (!favoriten || typeof favoriten !== "object") favoriten = {};
  var einkauf = lesen("kb-einkauf", []);
  if (!Array.isArray(einkauf)) einkauf = [];
  var db = null;
  zustand.filter = "alle";
  zustand.sort = lesen("kb-sort", "az");
  zustand.ansicht = ["raster", "kompakt"].indexOf(lesen("kb-ansicht", "gross")) !== -1 ? lesen("kb-ansicht", "gross") : "gross";
  zustand.bearbeite = null;

  function eigeneSetzen(liste) {
    eigene = liste.filter(function (r) { return gueltig(r) && !reserviert(r.id); });
    schreiben("kb-eigene", eigene);
    mischen();
  }
  var gespeichert = lesen("kb-eigene", []);
  eigeneSetzen(Array.isArray(gespeichert) ? gespeichert : []);

  function hochladen(r) {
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
    if (!db) return Promise.resolve(true);
    return db.collection("rezepte").doc(r.id).set(sauber(r)).then(function () {
      delete r._lokal;
      schreiben("kb-eigene", eigene);
      return true;
    }, function () {
      r._lokal = true;
      schreiben("kb-eigene", eigene);
      return false;
    });
  }
  function rezeptSpeichern(r) {
    r._lokal = true;
    eigeneSetzen(eigene.filter(function (x) { return x.id !== r.id; }).concat([r]));
    return hochladen(r);
  }
  function rezeptLoeschen(id) {
    eigeneSetzen(eigene.filter(function (x) { return x.id !== id; }));
    if (favoriten[id] && !eingebautIds[id]) { delete favoriten[id]; schreiben("kb-favoriten", favoriten); }
    if (db) { try { db.collection("rezepte").doc(id).delete().catch(function () {}); } catch (e) {} }
    if (server) { try { fetch("api/rezepte/" + id, { method: "DELETE", headers: kopf() }).catch(function () {}); } catch (e) {} }
  }

  /* Zeichnet die aktuelle Ansicht neu, ohne Eingaben in einem offenen Formular zu verwerfen */
  function auffrischen() {
    tabsNeu();
    if (gezeigt === "neu" || gezeigt === "bearbeiten") {
      var linkBox = document.getElementById("kb-f-link-box");   // das Linkfeld braucht den Server; der meldet sich manchmal erst nach dem Formular
      if (linkBox) linkBox.hidden = !online();
      Array.prototype.forEach.call(document.querySelectorAll("#kb-app .nur-server"), function (el) { el.hidden = !online(); });
      kontoKnopfNeu();
      var privatZeile = document.getElementById("kb-f-privat-zeile"), autorFeld = document.getElementById("kb-f-autor");
      if (privatZeile) privatZeile.hidden = !konto.name;
      if (autorFeld && konto.name && autorFeld.hasAttribute("data-vorgabe") && autorFeld.value === STANDARD_AUTOR) autorFeld.value = konto.name;
      return;
    }
    var y = window.scrollY || 0, ziel = gezeigt || "";
    gezeigt = null;
    ersterAufruf = true;
    zeige(ziel);
    window.scrollTo(0, y);
  }

  /* In der veröffentlichten Seite liegen eigene Rezepte im Speicher der Seite, sonst nur im Browser */
  if (window.claude && typeof window.claude.use === "function") {
    window.claude.use("db").then(function (d) {
      if (!d) return;
      db = d;
      var erste = true;
      d.collection("rezepte").onSnapshot(function (snap) {
        var cache = !!(snap.metadata && snap.metadata.fromCache);
        if (cache && snap.empty) return;
        var ausDb = [], inDb = {};
        snap.docs.forEach(function (doc) {
          var r = sauber(doc.data() || {});
          if (!r) return;
          r.id = doc.id;
          ausDb.push(r);
          inDb[r.id] = true;
        });
        var lokale = eigene.filter(function (r) { return r._lokal && !inDb[r.id]; });
        eigeneSetzen(ausDb.concat(lokale));
        if (erste && !cache) {
          erste = false;
          lokale.forEach(function (r) { hochladen(r); });
        }
        auffrischen();
      }, function () { db = null; });
    }, function () {});
  }

  /* Auf einem eigenen Server (z. B. Raspberry Pi mit server.py) liegen eigene Rezepte zentral für alle */
  var konto = { noetig: false, name: null, schluessel: null, token: lesen("kb-token", "") };
  if (typeof konto.token !== "string") konto.token = "";
  function kopf(extra) {
    var h = extra || {};
    if (konto.token) h.Authorization = "Bearer " + konto.token;
    return h;
  }
  function darfAendern(r) {
    return !konto.name || !istEigen(r) || !r.besitzer || r.besitzer === konto.schluessel;
  }
  /* Der Server verlangt eine Anmeldung: Anmeldeseite zeigen, fremde Rezepte aus dem Zwischenspeicher nehmen */
  function anmeldungNoetig() {
    server = true;
    konto.noetig = true;
    konto.name = null;
    konto.schluessel = null;
    eigeneSetzen(eigene.filter(function (r) { return r._lokal; }));
    gezeigt = null;
    ersterAufruf = true;
    zeige(hashId());
  }
  function verweigert(id) {
    eigeneSetzen(eigene.filter(function (x) { return x.id !== id; }));
    server = false;
    serverLaden();
    meldung("Dieses Rezept gehört einem anderen Konto und wurde nicht geändert.");
  }
  var server = false;
  var tor = false;
