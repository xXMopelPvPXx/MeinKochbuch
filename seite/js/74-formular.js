  function feld(id, label, html, hinweis) {
    return '<div class="feld"><label for="' + id + '">' + label + '</label>' + html +
      (hinweis ? '<p class="feld-hinweis">' + hinweis + '</p>' : '') + '</div>';
  }
  function renderFormular(r, animiert) {
    setLd(null);
    var alsNeu = !r || r._kopie;
    document.title = (alsNeu ? "Neues Rezept" : "Rezept bearbeiten") + " · " + NAME;
    var z = (r && r.zeiten) || {};
    var kats = KATEGORIEN.concat(["Sonstiges"]);
    var kat = r ? (r.kategorie || "Sonstiges") : "Hauptgerichte";
    if (kats.indexOf(kat) < 0) kats.push(kat);
    function wert(v) { return v == null ? "" : esc(v); }
    function zahlFeld(id, label, v) {
      return feld(id, label, '<input id="' + id + '" type="number" min="0" max="999" inputmode="numeric" value="' + wert(v || "") + '">');
    }
    function teil(titel, inhalt) { return '<section class="ek-box form-teil"><h2>' + titel + '</h2>' + inhalt + '</section>'; }
    var hatMehr = !!(r && (r.beschreibung || (Array.isArray(r.tipps) && r.tipps.length) || r.quelle || r.privat));
    app.innerHTML =
      '<div class="uebersicht' + (animiert ? ' ansicht-neu' : '') + '">' +
        '<a class="zurueck" href="#' + (r ? r.id : '') + '">' + ICON.zurueck + (r ? 'Zurück' : 'Rezepte') + '</a>' +
        '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">' + (alsNeu ? 'Neues Rezept' : 'Rezept bearbeiten') + '</h1>' +
        (alsNeu && !r ? '<section class="ek-box form-teil start-box" aria-labelledby="kb-start-h"><h2 id="kb-start-h">Schnell anlegen</h2>' +
          '<div class="angebot" id="kb-f-angebot" hidden><span></span><div class="formular-knoepfe">' +
            '<button type="button" class="knopf haupt" data-aktion="angebot-ja">' + ICON.haken + '<span>Übernehmen</span></button>' +
            '<button type="button" class="knopf" data-aktion="angebot-nein">Verwerfen</button></div></div>' +
          '<div class="feld nur-server" id="kb-f-link-box"' + (online() ? '' : ' hidden') + '><label for="kb-f-url">Link zu einem Rezept</label>' +
            '<div class="import-zeile"><input id="kb-f-url" type="url" inputmode="url" autocomplete="off" placeholder="https://…">' +
            (navigator.clipboard && navigator.clipboard.readText ? '<button type="button" class="knopf" data-aktion="url-einfuegen">' + ICON.kopieren + '<span>Einfügen</span></button>' : '') +
            '<button type="button" class="knopf haupt" data-aktion="web-import">' + ICON.link + '<span>Übernehmen</span></button></div></div>' +
          '<details class="start-text" id="kb-f-roh-box"><summary>Kopierten Text einfügen</summary>' +
            '<div class="feld"><label class="sr" for="kb-f-roh">Rezepttext</label>' +
            '<textarea id="kb-f-roh" rows="6" placeholder="Rezept aus einer Webseite, einer Nachricht oder einem Dokument hier einfügen. Titel, Zutaten und Schritte werden automatisch verteilt."></textarea></div>' +
            '<div class="formular-knoepfe"><button type="button" class="knopf" data-aktion="text-import">' + ICON.haken + '<span>Text aufteilen</span></button></div></details>' +
          '<details class="start-text nur-server lesezeichen-box" id="kb-f-lesezeichen-box"' + (online() ? '' : ' hidden') + '><summary>Knopf für den Browser am Computer</summary>' +
            '<p class="feld-hinweis">Zieh diesen Knopf mit der Maus in die Lesezeichenleiste deines Browsers. Bist du später auf einer Rezeptseite, klickst du ihn dort an, und das Rezept wird hier eingetragen. ' +
            'Das klappt auch bei Seiten, die sich über den Link nicht abrufen lassen.</p>' +
            '<a class="knopf lesezeichen" id="kb-f-lesezeichen" href="' + esc(lesezeichenCode()) + '">Ins Kochbuch</a></details>' +
          '<p class="status" id="kb-f-import-status" role="status" aria-live="polite"></p></section>' : '') +
        '<div class="angebot entwurf-hinweis" id="kb-f-entwurf" role="status" hidden><span></span>' +
          '<button type="button" class="knopf" data-aktion="entwurf-weg">Verwerfen</button></div>' +
        '<form class="formular geteilt" id="kb-form" novalidate>' +
          teil("Das Rezept",
            feld("kb-f-titel", "Titel", '<input id="kb-f-titel" type="text" maxlength="120" autocomplete="off" value="' + wert(r && r.titel) + '">') +
            '<div class="feld"><span class="feld-label">Foto</span><div class="foto-feld">' +
              '<span class="foto-vorschau" id="kb-f-vorschau"></span>' +
              '<button type="button" class="knopf" data-aktion="foto-waehlen">' + ICON.kamera + '<span>Foto auswählen</span></button>' +
              '<button type="button" class="knopf" data-aktion="foto-weg" id="kb-f-foto-weg" hidden>Foto entfernen</button>' +
              '<input type="file" id="kb-f-foto" accept="image/*" hidden></div>' +
              '<p class="feld-hinweis" id="kb-f-foto-hinweis"></p></div>') +
          teil("Zutaten",
            '<div class="portionen-zeile"><label for="kb-f-portionen">Für</label>' +
              '<input id="kb-f-portionen" type="number" min="1" max="99" inputmode="numeric" value="' + wert(r ? (r.portionen || "") : 4) + '"><span>Portionen</span></div>' +
            feld("kb-f-zutaten", "Eine Zutat pro Zeile, Menge zuerst", '<textarea id="kb-f-zutaten" rows="7" spellcheck="false" placeholder="250 g Mehl&#10;2 Eier&#10;1 Prise Salz&#10;&#10;Für den Guss:&#10;100 g Puderzucker">' + wert(r ? zutatenAlsText(r) : "") + '</textarea>',
              'Eine Zeile mit Doppelpunkt am Ende, etwa „Für den Guss:“, beginnt eine Gruppe.') +
            '<details class="vorschau" id="kb-f-zutaten-vorschau"></details>') +
          teil("Zubereitung",
            feld("kb-f-schritte", "Ein Schritt pro Zeile", '<textarea id="kb-f-schritte" rows="7" placeholder="Teig rühren: Mehl, Eier und Milch glatt rühren.&#10;Den Teig 10 Minuten ruhen lassen.">' + wert(r ? schritteAlsText(r) : "") + '</textarea>',
              'Wahlweise mit Überschrift vor einem Doppelpunkt. Zeiten wie „30 Sekunden“, „10 Minuten“ oder „2 Stunden“ bekommen automatisch einen Timer.') +
            '<details class="vorschau" id="kb-f-schritte-vorschau"></details>' +
            '<div class="feld"><span class="feld-label">Fotos zu einzelnen Schritten</span><div class="foto-feld">' +
              '<label for="kb-f-schrittnr">Schritt Nr.</label><input id="kb-f-schrittnr" class="schrittnr" type="number" min="1" max="60" value="1" inputmode="numeric">' +
              '<button type="button" class="knopf" data-aktion="schrittfoto">' + ICON.kamera + '<span>Foto zu diesem Schritt</span></button>' +
              '<input type="file" id="kb-f-schrittfoto" accept="image/*" hidden></div>' +
              '<div class="schrittfotos" id="kb-f-schrittfotos"></div></div>') +
          teil("Einordnen",
            feld("kb-f-kategorie", "Kategorie", '<select id="kb-f-kategorie">' + kats.map(function (k) {
              return '<option' + (k === kat ? ' selected' : '') + '>' + esc(k) + '</option>';
            }).join("") + '</select>') +
            '<div class="feld-reihe">' +
              zahlFeld("kb-f-vor", "Vorbereitung (Min.)", z.vorbereitung) +
              zahlFeld("kb-f-ruhe", "Ruhezeit (Min.)", z.ruhezeit) +
              zahlFeld("kb-f-gar", "Garzeit (Min.)", z.garzeit) +
            '</div>' +
            '<p class="feld-hinweis" id="kb-f-zeit-hinweis" hidden>Gar- und Ruhezeit sind aus den Schritten berechnet. Du kannst sie überschreiben.</p>' +
            feld("kb-f-tags", "Stichwörter", '<input id="kb-f-tags" type="text" maxlength="160" autocomplete="off" placeholder="vegetarisch, schnell, für Gäste" value="' +
              wert(r && Array.isArray(r.tags) ? r.tags.join(", ") : "") + '">') +
            '<div class="feld vorschlaege" id="kb-f-vorschlaege" hidden></div>') +
          '<details class="ek-box form-teil form-mehr"' + (hatMehr ? ' open' : '') + '><summary><h2>Weitere Angaben</h2><span>Beschreibung, Tipps, Herkunft</span></summary>' +
            feld("kb-f-beschreibung", "Kurzbeschreibung", '<textarea id="kb-f-beschreibung" class="klein" rows="2">' + wert(r && r.beschreibung) + '</textarea>') +
            feld("kb-f-tipps", "Tipps, einer pro Zeile", '<textarea id="kb-f-tipps" class="klein" rows="3">' + wert(r && Array.isArray(r.tipps) ? r.tipps.join("\n") : "") + '</textarea>') +
            feld("kb-f-quelle", "Herkunft", '<input id="kb-f-quelle" type="text" maxlength="200" value="' + wert(r && r.quelle) + '">') +
            feld("kb-f-autor", "Rezept von", '<input id="kb-f-autor" type="text" maxlength="40" autocomplete="off"' + (r ? '' : ' data-vorgabe="1"') + ' value="' +
              wert(r ? (r.autor || r.besitzerName || STANDARD_AUTOR) : (konto.name || STANDARD_AUTOR)) + '">') +
            '<label class="haken-zeile" id="kb-f-privat-zeile" for="kb-f-privat"' + (konto.name ? '' : ' hidden') + '><input type="checkbox" id="kb-f-privat"' + (r && r.privat ? ' checked' : '') +
              '> Nur für mich sichtbar</label>' +
          '</details>' +
          '<div class="form-fuss"><p class="fehlertext" id="kb-f-fehler" role="alert"></p><p class="fuss-hinweis" id="kb-f-fuss-hinweis"></p>' +
            '<div class="formular-knoepfe">' +
              '<button type="submit" class="knopf haupt">' + ICON.haken + '<span>Rezept speichern</span></button>' +
              '<button type="button" class="knopf" data-aktion="abbrechen">Abbrechen</button>' +
            '</div></div>' +
        '</form>' +
      '</div>';
    formBild = r && bildOk(r) ? r.bild : "";
    fotoVorschau();
    formSchrittBilder = {};
    formVorlage = r || null;
    if (r) schritteVon(r).forEach(function (s, i) { if (bildOk({ bild: s.bild })) formSchrittBilder[i] = s.bild; });
    schrittFotosNeu();
    zustand.importUrl = "";
    formInfo = { neu: alsNeu, ziel: r && !r._kopie ? r.id : "neu" };
    if (alsNeu && !r) ["kb-f-kategorie", "kb-f-gar", "kb-f-ruhe"].forEach(function (id) { var el = document.getElementById(id); if (el) el.setAttribute("data-auto", "1"); });
    if (!(r && r._kopie) && !zustand.angebot) entwurfEinspielen();
    vorschauNeu();
    formHoehen();
    angebotZeigen();
  }
  var formBild = "", formVorlage = null;
  function bildOk(r) { return !!(r && typeof r.bild === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(r.bild)); }
  function fotoVorschau() {
    var v = document.getElementById("kb-f-vorschau"), weg = document.getElementById("kb-f-foto-weg");
    if (!v) return;
    v.innerHTML = formBild ? '<img src="' + esc(formBild) + '" alt="Gewähltes Foto">' : ICON.kamera;
    v.classList.toggle("voll", !!formBild);
    if (weg) weg.hidden = !formBild;
  }
  /* Verkleinert ein Foto so weit, dass es mit dem Rezept gespeichert werden kann */
  function bildVerkleinern(datei, fertig, maxSeite, grenze) {
    var leser = new FileReader();
    leser.onerror = function () { fertig(""); };
    leser.onload = function () {
      var img = new Image();
      img.onerror = function () { fertig(""); };
      img.onload = function () {
        var max = maxSeite || 1000, q = 0.76, url = "";
        try {
          for (var i = 0; i < 6; i++) {
            var f = Math.min(1, max / Math.max(img.width, img.height));
            var c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(img.width * f));
            c.height = Math.max(1, Math.round(img.height * f));
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            url = c.toDataURL("image/jpeg", q);
            if (url.length < (grenze || 190000)) break;
            max = Math.round(max * 0.8);
            q -= 0.06;
          }
        } catch (e) { url = ""; }
        fertig(url && url.length < (grenze ? grenze * 1.25 : 230000) ? url : "");
      };
      img.src = String(leser.result);
    };
    leser.readAsDataURL(datei);
  }
  function formularLesen() {
    function w(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
    function ganz(id) { var n = parseInt(w(id), 10); return n > 0 ? n : 0; }
    function fehler(text, id) {
      document.getElementById("kb-f-fehler").textContent = text;
      var el = document.getElementById(id);
      if (el) el.focus();
      return null;
    }
    var titel = w("kb-f-titel");
    if (!titel) return fehler("Bitte gib dem Rezept einen Titel.", "kb-f-titel");
    var zutaten = zutatenParsen(w("kb-f-zutaten"));
    var schritte = schritteParsen(w("kb-f-schritte"));
    var alt = zustand.bearbeite ? rezeptNachId(zustand.bearbeite) : null;
    var r = {
      id: alt ? alt.id : neueId(titel),
      titel: titel,
      kategorie: w("kb-f-kategorie") || "Sonstiges",
      portionen: Math.min(99, ganz("kb-f-portionen") || 1),
      zutaten: zutaten,
      schritte: schritte,
      hinzugefuegt: (alt && alt.hinzugefuegt) || heute()
    };
    if (!zutaten.length || !schritte.length) r.entwurf = true;                // unfertig: später ergänzen
    var zeiten = {}, v = ganz("kb-f-vor"), ru = ganz("kb-f-ruhe"), ga = ganz("kb-f-gar");
    if (v) zeiten.vorbereitung = v;
    if (ru) zeiten.ruhezeit = ru;
    if (ga) zeiten.garzeit = ga;
    if (v || ru || ga) r.zeiten = zeiten;
    var beschreibung = w("kb-f-beschreibung"), tipps = zeilenParsen(w("kb-f-tipps")), quelle = w("kb-f-quelle");
    if (beschreibung) r.beschreibung = beschreibung.replace(/\s*\n\s*/g, " ");
    if (tipps.length) r.tipps = tipps;
    if (quelle) r.quelle = quelle;
    if (formBild) r.bild = formBild;
    /* Festgelegte Zutaten bleiben am Schritt, solange sein Text gleich bleibt */
    schritte.forEach(function (s) {
      var gleich = formVorlage ? schritteVon(formVorlage).filter(function (x) { return x.zutaten && x.text === s.text; })[0] : null;
      if (gleich) s.zutaten = JSON.parse(JSON.stringify(gleich.zutaten));
    });
    schritte.forEach(function (s, i) { if (formSchrittBilder[i]) s.bild = formSchrittBilder[i]; });
    if (zustand.importUrl && linkOk(zustand.importUrl)) r.quelleUrl = zustand.importUrl;
    var tags = w("kb-f-tags").split(",").map(function (t) { return t.trim().slice(0, 30); }).filter(Boolean).slice(0, 8);
    if (tags.length) r.tags = tags;
    var privatFeld = document.getElementById("kb-f-privat");
    if (privatFeld && privatFeld.checked) r.privat = true;
    if (konto.name) { r.besitzer = konto.schluessel; r.besitzerName = konto.name; }
    if (alt && alt.vorab) r.vorab = alt.vorab;
    var autor = w("kb-f-autor").slice(0, 40);
    if (autor && autor !== konto.name) r.autor = autor;
    if (alt && alt.quelleUrl) r.quelleUrl = alt.quelleUrl;
    if (alt && Array.isArray(alt.geraete)) r.geraete = alt.geraete.slice();
    return r;
  }
  app.addEventListener("submit", function (e) {
    if (!e.target || e.target.id !== "kb-form") return;
    e.preventDefault();
    var r = formularLesen();
    if (!r) return;
    rezeptSpeichern(r).then(function (ok) {
      if (!ok) meldung("Gespeichert in diesem Browser. Das Speichern in der Seite hat nicht geklappt.");
    });
    zustand.bearbeite = null;
    delete zustand.portionen[r.id];
    zustand.zutaten[r.id] = {};
    zustand.schritte[r.id] = {};
    entwurfWeg();
    gezeigt = null;
    gehe(r.id);
    meldung(r.entwurf ? "Als Entwurf gespeichert. Zutaten und Schritte kannst du später ergänzen." : "Rezept gespeichert.");
  });

