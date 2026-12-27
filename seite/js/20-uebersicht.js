  /* ---------- Übersicht ---------- */
  function suchtext(r) {
    return norm([r.titel, r.kategorie, r.beschreibung, autorName(r), r.quelle, Array.isArray(r.tags) ? r.tags.join(" ") : ""].concat(alleZutaten(r).map(function (z) { return z.name; })).join(" "));
  }

  function renderUebersicht(animiert) {
    setLd(null);
    document.title = NAME;
    var anzahl = REZEPTE.length;
    var letzte = REZEPTE.map(function (r) { return r.hinzugefuegt || ""; }).sort().pop();
    var favZahl = REZEPTE.filter(function (r) { return favoriten[r.id]; }).length;
    app.innerHTML =
      '<div class="uebersicht galerie' + (animiert ? ' ansicht-neu' : '') + '">' +
        '<header>' +
          '<h1 class="seiten-titel" id="kb-h1" tabindex="-1">' + NAME + '</h1>' +
          '<p class="seiten-unter">' + (konto.name ? '<b>Hallo ' + esc(konto.name) + '</b> · ' : '') + anzahl + (anzahl === 1 ? ' Rezept' : ' Rezepte') +
            (favZahl ? ' · ' + favZahl + (favZahl === 1 ? ' Favorit' : ' Favoriten') : '') + '</p>' +
        '</header>' +
        '<div class="aktionen">' +
          '<button type="button" class="knopf haupt" data-aktion="neu">' + ICON.plus + '<span>Neues Rezept</span></button>' +
          '<button type="button" class="knopf" data-aktion="einkaufsliste">' + ICON.korb + '<span>Einkaufsliste</span>' +
            (offeneZahl() ? '<span class="zahl">' + offeneZahl() + '</span>' : '') + '</button>' +
          '<button type="button" class="knopf" data-aktion="wochenplan">' + ICON.kalender + '<span>Wochenplan</span></button>' +
          '<button type="button" class="knopf" data-aktion="vorrat">' + ICON.vorrat + '<span>Vorrat</span></button>' +
          (REZEPTE.length > 1 ? '<button type="button" class="knopf" data-aktion="zufall">' + ICON.wuerfel + '<span>Zufallsrezept</span></button>' : '') +

        '</div>' +
        '<div class="suche' + (REZEPTE.length > 1 ? ' mit-zufall' : '') + '">' +
          '<label class="sr" for="kb-suche">Rezepte durchsuchen</label>' + ICON.suche +
          '<input id="kb-suche" type="search" placeholder="Rezept oder Zutat suchen" autocomplete="off" spellcheck="false" value="' + esc(zustand.suche) + '">' +
          (REZEPTE.length > 1 ? '<button type="button" class="such-zufall" data-aktion="zufall" aria-label="Zufallsrezept" title="Zufallsrezept">' + ICON.wuerfel + '</button>' : '') +
          '<div class="treffer-liste" hidden></div>' +
        '</div>' +
        '<div class="filter" id="kb-filter"></div>' +
        '<div id="kb-liste"></div>' +
        '<div class="sicherung">' +
          (!server && !db ? '<p>Eigene Rezepte liegen nur in diesem Browser. Speichere ab und zu eine Sicherung.</p>' : '') +
          '<div class="reihe">' +
            (eigene.length ? '<button type="button" class="knopf" data-aktion="export">' + ICON.sichern + '<span>Sicherung speichern</span></button>' : '') +
            '<button type="button" class="knopf" data-aktion="import">' + ICON.laden + '<span>Rezepte einspielen</span></button>' +
            '<input type="file" id="kb-import" accept=".json,application/json" hidden>' +
          '</div>' +
          '<p class="status" id="kb-sicherung-status" role="status" aria-live="polite"></p>' +
          '<textarea class="kopie" id="kb-sicherung-text" readonly hidden aria-label="Sicherung zum Kopieren"></textarea>' +
        '</div>' +
      '</div>';
    var feld = document.getElementById("kb-suche");
    feld.addEventListener("input", function () { zustand.suche = feld.value; renderListe(); });
    renderListe();
    kopfleisteNeu();
  }

  function renderListe() {
    var ziel = document.getElementById("kb-liste");
    if (!ziel) return;
    var q = norm(zustand.suche).trim();
    renderFilter();
    var f = zustand.filter || "alle";
    var treffer = REZEPTE.filter(function (r) {
      if (f === "fav" && !favoriten[r.id]) return false;
      if (f === "meine") { if (!istEigen(r) || r.besitzer !== konto.schluessel) return false; }
      else {
        var zusatz = filterPasst(r, f);
        if (zusatz === false) return false;
        if (zusatz === null && f !== "alle" && f !== "fav" && (r.kategorie || "Sonstiges") !== f) return false;
      }
      if (!q) return true;
      var text = suchtext(r);
      return q.split(/[\s,]+/).filter(Boolean).every(function (wort) { return text.indexOf(wort) !== -1; });
    });
    ziel.className = zustand.ansicht === "gross" ? "" : zustand.ansicht;
    if (!treffer.length) {
      var alleKnopf = '<button type="button" class="knopf" data-aktion="filter" data-wert="alle">Alle Rezepte zeigen</button>';
      ziel.innerHTML = !REZEPTE.length ? leerHtml("teller", "Noch keine Rezepte eingetragen.")
        : q ? leerHtml("lupe", "Kein Rezept passt zu „" + esc(zustand.suche.trim()) + "“.")
        : f === "fav" ? leerHtml("herz", "Noch keine Favoriten. Öffne ein Rezept und wähle „Als Favorit merken“.", alleKnopf)
        : leerHtml("teller", "In dieser Auswahl ist noch kein Rezept.", alleKnopf);
      return;
    }
    var nachKat = {};
    treffer.forEach(function (r) {
      var k = "Rezepte";
      (nachKat[k] = nachKat[k] || []).push(r);
    });
    var kats = Object.keys(nachKat).sort(function (a, b) {
      var ia = KATEGORIEN.indexOf(a), ib = KATEGORIEN.indexOf(b);
      if (ia < 0) ia = 99;
      if (ib < 0) ib = 99;
      return ia - ib || a.localeCompare(b, "de");
    });
    var favs = (f === "alle" && !q) ? treffer.filter(function (r) { return favoriten[r.id]; }).sort(vergleich) : [];
    ziel.innerHTML = (favs.length ? '<section class="gruppe" aria-labelledby="kb-kat-fav">' +
        '<div class="gruppe-kopf"><h2 id="kb-kat-fav">Favoriten</h2><span class="anzahl">' + favs.length + '</span>' +
          '</div>' +
        '<ul class="karten">' + favs.map(karte).join("") + '</ul></section>' : '') + kats.map(function (k, i) {
      var rs = nachKat[k].slice().sort(vergleich);
      return '<section class="gruppe" aria-labelledby="kb-kat-' + i + '">' +
        '<div class="gruppe-kopf"><h2 id="kb-kat-' + i + '">' + esc(k) + '</h2><span class="anzahl">' + rs.length + '</span>' +
          '</div>' +
        '<ul class="karten">' + rs.map(karte).join("") + '</ul></section>';
    }).join("");
    farbenSetzen(ziel);
    fotosLaden();
  }

