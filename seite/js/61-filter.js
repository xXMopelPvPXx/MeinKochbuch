  /* ---------- Filter und Sortierung ---------- */
  function katVergleich(a, b) {
    var ia = KATEGORIEN.indexOf(a), ib = KATEGORIEN.indexOf(b);
    if (ia < 0) ia = 99;
    if (ib < 0) ib = 99;
    return ia - ib || a.localeCompare(b, "de");
  }
  function vergleich(a, b) {
    if (zustand.sort === "neu") {
      var d = String(b.hinzugefuegt || "").localeCompare(String(a.hinzugefuegt || ""));
      if (d) return d;
    }
    if (zustand.sort === "schnell") {
      var t = (gesamtZeit(a) || 1e9) - (gesamtZeit(b) || 1e9);
      if (t) return t;
    }
    return String(a.titel).localeCompare(String(b.titel), "de");
  }
  function renderFilter() {
    var ziel = document.getElementById("kb-filter");
    if (!ziel) return;
    var kats = {};
    REZEPTE.forEach(function (r) { kats[r.kategorie || "Sonstiges"] = true; });
    var namen = Object.keys(kats).sort(katVergleich);
    var hatFav = REZEPTE.some(function (r) { return favoriten[r.id]; });
    var f = zustand.filter || "alle";
    if (f !== "alle" && f !== "fav" && f !== "meine" && !kats[f] && !filterBekannt(f)) f = zustand.filter = "alle";
    if (REZEPTE.length < 2) { ziel.innerHTML = ""; return; }
    var alteReihe = ziel.querySelector(".chip-reihe"), links = alteReihe ? alteReihe.scrollLeft : null;
    function chip(wert, text, farbe) {
      return '<button type="button" class="knopf chip" data-aktion="filter" data-wert="' + esc(wert) + '" aria-pressed="' + (f === wert) + '"' +
        (farbe ? ' data-kat="' + esc(farbe) + '"><i class="punkt" aria-hidden="true"></i>' : '>') + esc(text) + '</button>';
    }
    var html = chip("alle", "Alle");
    html += chip("fav", "Favoriten");
    if (konto.name) html += chip("meine", "Meine Rezepte");
    if (REZEPTE.some(function (r) { return filterPasst(r, "schnell30"); })) html += chip("schnell30", "Bis 30 Minuten");
    if (REZEPTE.some(istVegetarisch)) html += chip("veggie", "Vegetarisch");
    Object.keys(sammlungen).sort(function (a, b) { return a.localeCompare(b, "de"); }).forEach(function (n) { html += chip("s:" + n, n); });
    if (namen.length > 1) namen.forEach(function (k) { html += chip(k, k, katFarbe(k)); });
    html = '<div class="chip-reihe">' + html + '</div>';
    html += '<div class="sortieren" role="group" aria-label="Sortieren"><span>Sortieren</span><div class="segment">' +
      [["az", "A bis Z", "A–Z"], ["neu", "Neueste", "Neu"], ["schnell", "Schnellste", "Schnell"]].map(function (o) {
        return '<button type="button" data-aktion="sort" data-wert="' + o[0] + '" aria-pressed="' + (zustand.sort === o[0]) + '" aria-label="' + o[1] + '">' +
          '<span class="lang">' + o[1] + '</span><span class="kurz" aria-hidden="true">' + o[2] + '</span></button>';
      }).join("") + '</div>' +
      '<div class="segment ansicht-wahl" role="group" aria-label="Ansicht">' +
      [["gross", "Große Kacheln", ICON.einzeln], ["raster", "Raster", ICON.kacheln], ["kompakt", "Kompakte Liste", ICON.zeilen]].map(function (o) {
        return '<button type="button" data-aktion="ansicht" data-wert="' + o[0] + '" aria-pressed="' + (zustand.ansicht === o[0]) +
          '" aria-label="' + o[1] + '" title="' + o[1] + '">' + o[2] + '</button>';
      }).join("") + '</div></div>';
    ziel.innerHTML = html;
    farbenSetzen(ziel);
    var reihe = ziel.querySelector(".chip-reihe"), an = reihe ? reihe.querySelector('[aria-pressed="true"]') : null;
    if (reihe && links != null) reihe.scrollLeft = links;                      // beim Tippen in der Suche nicht zurückspringen
    else if (reihe && an) reihe.scrollLeft = Math.max(0, an.offsetLeft - 16);
  }

