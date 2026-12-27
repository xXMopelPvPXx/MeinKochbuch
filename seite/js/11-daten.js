  /* ---------- Daten prüfen ---------- */
  if (!Array.isArray(window.REZEPTE)) {
    app.innerHTML = '<div class="uebersicht"><h1 class="seiten-titel">' + NAME + '</h1>' +
      '<p class="fehler">Die Rezeptdaten konnten nicht gelesen werden. Meist fehlt im Rezeptblock ein Komma, eine Klammer oder ein Anführungszeichen.</p></div>';
    return;
  }
  var gesehen = {};
  function gueltig(r) { return !!(r && typeof r.id === "string" && /^[a-z0-9-]+$/.test(r.id) && r.titel); }
  var EINGEBAUT = window.REZEPTE.filter(function (r) {
    var ok = gueltig(r) && !gesehen[r.id];
    if (ok) gesehen[r.id] = true;
    else console.warn("Rezept übersprungen: id fehlt, ist ungültig oder doppelt.", r);
    return ok;
  });
  var eingebautIds = gesehen;
  var eigene = [];
  var REZEPTE = EINGEBAUT;
  /* Eigene Rezepte ergänzen die eingebauten; bei gleicher id ersetzt die eigene Fassung das Original */
  function mischen() {
    var nach = {};
    eigene.forEach(function (r) { if (!nach[r.id]) nach[r.id] = r; });
    var alle = EINGEBAUT.map(function (r) { return nach[r.id] || r; });
    eigene.forEach(function (r) { if (nach[r.id] === r && !eingebautIds[r.id]) alle.push(r); });
    REZEPTE = alle;
  }

  var zustand = { suche: "", portionen: {}, zutaten: {}, schritte: {}, aktuell: null, scroll: 0 };
  var timer = {};
  var tickId = null;
  var audio = null;
  var wach = { lock: null, gewuenscht: false };
  var meldungTimer = null;
  var ersterAufruf = true;

