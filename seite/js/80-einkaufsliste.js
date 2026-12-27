  /* ---------- Einkaufsliste ---------- */
  function offeneZahl() {
    var n = 0;
    einkauf.forEach(function (e) { (e.posten || []).forEach(function (p) { if (!p.ok) n++; }); });
    return n;
  }
  /* Ein einziger Eintrag sammelt alle von Hand eingegebenen Lebensmittel. */
  function freiEintrag() {
    for (var i = 0; i < einkauf.length; i++) if (einkauf[i] && einkauf[i].frei) return einkauf[i];
    return null;
  }
  function ekFreiFormHtml() {
    return '<div class="ek-frei-wrap">' +
      '<form class="import-zeile ek-frei-form" data-form="ek-frei">' +
      '<label class="sr" for="kb-ek-frei">Lebensmittel hinzufügen</label>' +
      '<input id="kb-ek-frei" type="text" autocomplete="off" maxlength="80" enterkeyhint="done" role="combobox" aria-expanded="false" aria-controls="kb-ek-vorschlaege" aria-autocomplete="list" placeholder="z. B. 2 Bananen, 1 l Milch, Spülmittel">' +
      '<button type="submit" class="knopf haupt">' + ICON.plus + '<span>Hinzufügen</span></button></form>' +
      '<div id="kb-ek-vorschlaege" class="treffer-liste ek-vorschlaege" role="listbox" aria-label="Produktvorschläge" hidden></div></div>';
  }
  function ekFreiHinzu(roh) {
    var zahl = 0;
    String(roh || "").split(/\s*,\s*|\n/).forEach(function (teil) {
      var text = teil.trim().slice(0, 80);
      if (!text) return;
      var z = zutatParsen(text), frei = freiEintrag();
      if (!frei) { frei = { frei: true, id: "__frei__", titel: "Weitere Artikel", posten: [] }; einkauf.push(frei); }
      frei.posten.push({ t: zutatZeile(z, 1), ok: false, m: typeof z.menge === "number" ? z.menge : null, e: z.einheit || "", n: z.name || text });
      zahl++;
    });
    return zahl;
  }
  /* Produkt-Vorschläge für die Einkaufsliste aus der Preis-Datenbank */
  var EK_EINHEIT = { g:1, kg:1, ml:1, l:1, cl:1, dl:1, el:1, tl:1, st:1, stk:1, stueck:1, dose:1, dosen:1, glas:1, becher:1, pck:1, packung:1, packungen:1, bund:1, rolle:1, rollen:1, prise:1, prisen:1, msp:1, x:1 };
  function ekSuchteil(roh) {
    var tok = norm(String(roh || "")).trim().split(/\s+/);
    while (tok.length > 1 && (/^\d+([.,]\d+)?$/.test(tok[0]) || EK_EINHEIT[tok[0]])) tok.shift();
    return tok.join(" ");
  }
  function ekTreffer(roh) {
    var such = ekSuchteil(roh);
    if (such.length < 2) return [];
    var woerter = such.split(/[^a-z0-9]+/).filter(Boolean), treffer = [], gesehen = {};
    PREISE.forEach(function (a) {
      var nn = norm(a.name), score = -1;
      if (nn.indexOf(such) === 0) score = 4;                                   // Name beginnt so
      else if (nn.indexOf(such) !== -1) score = 3;                             // Eingabe steckt im Namen
      else if (woerter.every(function (w) { return nn.indexOf(w) !== -1; })) score = 2;  // alle Wörter im Namen
      else if (a.kw.some(function (teile) { return teile.every(function (t) {  // Suchwort-Treffer wie bei der Preis-Suche
        return t.charAt(0) === "=" ? woerter.indexOf(t.slice(1)) !== -1 : such.indexOf(t) !== -1;
      }); })) score = 1;
      else if (woerter.every(function (w) {                                    // Teiltippen: Wortanfang eines Synonyms
        if (nn.indexOf(w) !== -1) return true;
        return a.kw.some(function (teile) { return teile.some(function (t) {
          var tt = t.charAt(0) === "=" ? t.slice(1) : t; return tt.indexOf(w) === 0;
        }); });
      })) score = 0;
      if (score >= 0 && !gesehen[a.name]) { gesehen[a.name] = 1; treffer.push([score, a]); }
    });
    treffer.sort(function (x, y) { return y[0] - x[0] || x[1].name.length - y[1].name.length; });
    return treffer.slice(0, 6).map(function (t) { return t[1]; });
  }
  function ekSuchteilRoh(roh) {                 // wie ekSuchteil, aber ohne Normalisierung (fürs Hervorheben)
    var tok = String(roh || "").trim().split(/\s+/);
    while (tok.length > 1 && (/^\d+([.,]\d+)?$/.test(tok[0]) || EK_EINHEIT[norm(tok[0])])) tok.shift();
    return tok.join(" ");
  }
  function ekHervor(name, qr) {                 // hebt den getippten Teil im Namen hervor (wie die Rezept-Suche)
    if (!qr) return esc(name);
    var i = name.toLowerCase().indexOf(qr.toLowerCase());
    if (i < 0) return esc(name);
    return esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + qr.length)) + '</mark>' + esc(name.slice(i + qr.length));
  }
  function ekAbteilung(a) {                      // [id, Beschriftung, Icon] der Abteilung eines Artikels
    var id = abteilungVon(String(a.name) + " " + (a.e || ""));
    for (var i = 0; i < ABTEILUNGEN.length; i++) if (ABTEILUNGEN[i][0] === id) return ABTEILUNGEN[i];
    return ABTEILUNGEN[ABTEILUNGEN.length - 1];
  }
  function ekVorschlaegeZeigen(roh) {
    var box = document.getElementById("kb-ek-vorschlaege"), feld = document.getElementById("kb-ek-frei");
    if (!box) return;
    var treffer = ekTreffer(roh);
    if (!treffer.length) { box.hidden = true; box.innerHTML = ""; if (feld) feld.setAttribute("aria-expanded", "false"); return; }
    var qr = ekSuchteilRoh(roh);
    box.innerHTML = treffer.map(function (a) {
      var abt = ekAbteilung(a);
      return '<button type="button" class="treffer" data-aktion="ek-vorschlag" data-wert="' + esc(a.name) + '">' +
        '<span class="treffer-bild">' + abt[2] + '</span>' +
        '<span class="treffer-text"><b>' + ekHervor(a.name, qr) + '</b><small>' + esc(abt[1]) + ' · ' + esc(packText(a)) + '</small></span></button>';
    }).join("");
    box.hidden = false;
    if (feld) feld.setAttribute("aria-expanded", "true");
  }
  function ekVorschlagNehmen(name) {
    var feld = document.getElementById("kb-ek-frei"), roh = feld ? feld.value : "";
    var rohTok = String(roh).trim().split(/\s+/), such = ekSuchteil(roh);
    var suchTok = such ? such.split(/\s+/).length : 0;
    var prefix = rohTok.slice(0, Math.max(0, rohTok.length - suchTok)).join(" ");
    if (ekFreiHinzu((prefix ? prefix + " " : "") + name)) { einkaufSpeichern(); renderEinkauf(false); }
    var wieder = document.getElementById("kb-ek-frei");
    if (wieder) wieder.focus();
  }
  function ekFreiListeHtml(frei) {
    var fi = einkauf.indexOf(frei);
    return '<section class="ek-box ek-frei-box"><div class="ek-kopf"><h2>Weitere Artikel</h2><span>von Hand</span></div><ul class="zutaten">' +
      frei.posten.map(function (p, j) {
        var id = "kb-ekf-" + j;
        return '<li class="zutat einfach frei-zeile"><label for="' + id + '">' +
          '<input type="checkbox" class="sr" id="' + id + '" data-ek="' + fi + ':' + j + '"' + (p.ok ? ' checked' : '') + '>' +
          '<span class="kreis" aria-hidden="true">' + ICON.hakenKlein + '</span>' +
          '<span class="zutat-name">' + esc(p.t) + '</span></label>' +
          '<button type="button" class="frei-weg" data-aktion="ek-frei-weg" data-wert="' + j + '" aria-label="' + esc(p.t) + ' entfernen">' + ICON.x + '</button></li>';
      }).join("") + '</ul></section>';
  }
  function ekRezeptBoxHtml(e, i) {
    return '<section class="ek-box"><div class="ek-kopf"><h2>' + esc(e.titel) + '</h2>' +
      '<span>für ' + esc(e.portionen) + (e.portionen === 1 ? ' Portion' : ' Portionen') + '</span></div><ul class="zutaten">' +
      (e.posten || []).map(function (p, j) {
        var id = "kb-ek-" + i + "-" + j;
        return '<li class="zutat einfach"><label for="' + id + '">' +
          '<input type="checkbox" class="sr" id="' + id + '" data-ek="' + i + ':' + j + '"' + (p.ok ? ' checked' : '') + '>' +
          '<span class="kreis" aria-hidden="true">' + ICON.hakenKlein + '</span>' +
          '<span class="zutat-name">' + esc(p.t) + '</span></label></li>';
      }).join("") + '</ul>' +
      '<button type="button" class="knopf" data-aktion="ek-weg" data-wert="' + i + '">Von der Liste nehmen</button></section>';
  }
  function renderEinkauf(animiert) {
    setLd(null);
    document.title = "Einkaufsliste · " + NAME;
    var frei = freiEintrag();
    var html = '<div class="uebersicht' + (animiert ? ' ansicht-neu' : '') + '">' +
      '<a class="zurueck" href="#">' + ICON.zurueck + 'Rezepte</a>' +
      '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">Einkaufsliste</h1>' +
      (online() ? '<div class="einstellung liste-wahl"><span>Liste</span>' +
        segment("set-liste", listeFamilie() ? "familie" : "meine", [["meine", "Meine Liste"], ["familie", "Familienliste"]]) + '</div>' : '') +
      ekFreiFormHtml();
    if (!einkauf.length) {
      html += '<p class="leer ek-leer-hinweis">Füge oben Lebensmittel hinzu oder nimm Zutaten aus einem Rezept auf die Liste.</p>';
    } else {
      html += '<div class="werkzeuge">' +
        '<button type="button" class="knopf" data-aktion="ek-summe" aria-pressed="' + !!zustand.ekSumme + '">' + ICON.korb +
          '<span>' + (zustand.ekSumme ? 'Nach Rezept zeigen' : 'Nach Abteilung sortieren') + '</span></button>' +
        '<button type="button" class="knopf" data-aktion="ek-kopieren">' + ICON.kopieren + '<span>Liste kopieren</span></button>' +
        '<button type="button" class="knopf" data-aktion="ek-erledigte">' + ICON.haken + '<span>Erledigte entfernen</span></button>' +
        '<button type="button" class="knopf" data-aktion="ek-leeren">' + ICON.muell + '<span>Liste leeren</span></button>' +
        '</div>' +
        '<p class="status" id="kb-status" role="status" aria-live="polite"></p>' +
        '<textarea class="kopie" id="kb-kopie" readonly hidden aria-label="Einkaufsliste zum Kopieren"></textarea>';
      html += kostenHtml();
      if (zustand.ekSumme) {
        html += einkaufSummeHtml();
      } else {
        if (frei) html += ekFreiListeHtml(frei);
        einkauf.forEach(function (e, i) { if (!e.frei) html += ekRezeptBoxHtml(e, i); });
      }
    }
    app.innerHTML = html + '</div>';
  }
  function einkaufText() {
    var zeilen = [];
    einkauf.forEach(function (e) {
      var offen = (e.posten || []).filter(function (p) { return !p.ok; });
      if (!offen.length) return;
      if (zeilen.length) zeilen.push("");
      zeilen.push(e.frei ? "Weitere Artikel" : e.titel + " (" + e.portionen + (e.portionen === 1 ? " Portion)" : " Portionen)"));
      offen.forEach(function (p) { zeilen.push("- " + p.t); });
    });
    return zeilen.join("\n");
  }
  function textKopieren(text, erfolg) {
    var ta = document.getElementById("kb-kopie");
    function notfall() {
      if (!ta) return;
      ta.value = text;
      ta.hidden = false;
      ta.focus();
      ta.select();
      meldung("Der Text ist unten markiert. Kopiere ihn über das Menü oder mit Strg+C.");
    }
    try {
      navigator.clipboard.writeText(text).then(function () { if (ta) ta.hidden = true; meldung(erfolg); }, notfall);
    } catch (e) { notfall(); }
  }

