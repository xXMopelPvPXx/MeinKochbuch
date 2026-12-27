  /* ---------- Hilfen fürs Anlegen: Vorschau, Text aufteilen, Formular füllen ---------- */
  var vorschauTimer = null;
  function vorschauNeu() {
    var zFeld = document.getElementById("kb-f-zutaten"), sFeld = document.getElementById("kb-f-schritte");
    var zZiel = document.getElementById("kb-f-zutaten-vorschau"), sZiel = document.getElementById("kb-f-schritte-vorschau");
    if (zFeld && zZiel) {
      var gruppenListe = zutatenParsen(zFeld.value), zahl = 0, ohne = 0;
      gruppenListe.forEach(function (g) { g.liste.forEach(function (z) { zahl++; if (typeof z.menge !== "number") ohne++; }); });
      var benannt = gruppenListe.filter(function (g) { return g.gruppe; }).length, offen = zZiel.open;
      zZiel.innerHTML = '<summary>' + (zahl ? zahl + (zahl === 1 ? ' Zutat' : ' Zutaten') + (benannt ? ' in ' + benannt + (benannt === 1 ? ' Gruppe' : ' Gruppen') : '') + ' erkannt' +
          (ohne ? ', ' + ohne + ' ohne Menge' : '') : 'Noch keine Zutaten') + '</summary>' +
        gruppenListe.map(function (g) {
          return (g.gruppe ? '<p class="vorschau-gruppe">' + esc(g.gruppe) + '</p>' : '') + '<ul>' + g.liste.map(function (z) {
            return '<li>' + (typeof z.menge === "number" ? '<b>' + esc(menge(z, 1)) + '</b> ' : '<i>ohne Menge</i> ') + esc(z.name) + '</li>';
          }).join("") + '</ul>';
        }).join("");
      zZiel.open = offen;
      zZiel.hidden = false;
    }
    if (sFeld && sZiel) {
      var schritte = schritteParsen(sFeld.value), mitTimer = schritte.filter(function (s) { return s.timer; }).length, offen2 = sZiel.open;
      sZiel.innerHTML = '<summary>' + (schritte.length ? schritte.length + (schritte.length === 1 ? ' Schritt' : ' Schritte') + ' erkannt' +
          (mitTimer ? ', ' + mitTimer + ' mit Timer' : '') : 'Noch keine Schritte') + '</summary><ol>' +
        schritte.map(function (s) {
          var text = String(s.text || "");
          return '<li>' + (s.titel ? '<b>' + esc(s.titel) + ':</b> ' : '') + esc(text.length > 90 ? text.slice(0, 88) + ' …' : text) +
            (s.timer ? ' <span class="tag neutral">' + dauerGenau(s.timer) + '</span>' : '') + '</li>';
        }).join("") + '</ol>';
      sZiel.open = offen2;
      var nr = document.getElementById("kb-f-schrittnr");
      if (nr) nr.max = Math.max(1, schritte.length);
    }
    if (zFeld && sFeld) {
      var g2 = zutatenParsen(zFeld.value), s2 = schritteParsen(sFeld.value), z2 = 0;
      g2.forEach(function (g) { z2 += g.liste.length; });
      vorschlaegeNeu(g2, s2);
      fussHinweisNeu(z2, s2.length);
    }
  }
  function feldHoehe(t) {
    if (!t || t.tagName !== "TEXTAREA") return;
    t.style.height = "auto";
    t.style.height = Math.min(Math.max(t.scrollHeight + 2, 80), 720) + "px";
  }
  function formHoehen() {
    Array.prototype.forEach.call(document.querySelectorAll("#kb-form textarea"), feldHoehe);
  }
  function kategorieRaten(text) {
    var t = norm(text), wahl = [
      ["Backen", /kuchen|torte|back|brot|brotchen|geback|keks|platzchen|muffin|pizza|teig|strudel|waffel|hefe|zopf|stollen|tarte|quiche|brownie|cookie/], ["Suppen", /suppe|eintopf/], ["Salate", /salat/],
      ["Saucen & Dips", /sauce|sosse|dip|pesto|dressing|marinade|chutney/], ["Frühstück", /fruhstuck|musli|porridge|ruhrei/],
      ["Getränke", /getrank|drink|smoothie|cocktail|punsch|limonade/], ["Süßes", /dessert|nachtisch|pudding|creme|mousse|kompott|pfannkuchen|crepe/],
      ["Beilagen", /beilage|puree|stampf|knodel|spatzle/]
    ];
    for (var i = 0; i < wahl.length; i++) if (wahl[i][1].test(t)) return wahl[i][0];
    return "";
  }
  /* Trägt übernommene Angaben ins Formular ein; leere Angaben lassen das Feld, wie es ist */
  function formFuellen(rz) {
    function setze(id, wert) { var e = document.getElementById(id); if (e && wert) { e.value = wert; e.removeAttribute("data-auto"); } }
    setze("kb-f-titel", rz.titel);
    setze("kb-f-beschreibung", rz.beschreibung);
    setze("kb-f-portionen", rz.portionen);
    setze("kb-f-vor", rz.zeiten && rz.zeiten.vorbereitung);
    setze("kb-f-ruhe", rz.zeiten && rz.zeiten.ruhezeit);
    setze("kb-f-gar", rz.zeiten && rz.zeiten.garzeit);
    setze("kb-f-zutaten", (rz.zutaten || []).join("\n"));
    setze("kb-f-schritte", (rz.schritte || []).join("\n"));
    setze("kb-f-quelle", rz.quelle);
    setze("kb-f-tags", (rz.tags || []).join(", "));
    var kat = rz.kategorie || kategorieRaten(rz.titel || ""), wahl = document.getElementById("kb-f-kategorie");
    if (kat && wahl) Array.prototype.forEach.call(wahl.options, function (o) { if (o.value === kat || o.text === kat) wahl.value = o.value; });
    if (rz.beschreibung || rz.quelle) { var mehr = document.querySelector(".form-mehr"); if (mehr) mehr.open = true; }
    vorschauNeu();
    formHoehen();
    entwurfMerken();
  }
  /* „4 Ei(er)“ wird zu „4 Eier“, „Butter , weiche“ zu „Butter, weiche“, „n. B. Rosinen“ zu „Rosinen nach Belieben“ */
  function zutatPutzen(text) {
    text = String(text).replace(/\s+,/g, ",").replace(/\s+/g, " ").trim();
    var m = /^(\d+(?:[.,]\d+)?)/.exec(text), mehrere = (m && parseFloat(m[1].replace(",", ".")) > 1) || /^\d+\s+\d\/\d/.test(text);
    text = text.replace(/([A-Za-zäöüß])\((n|en|e|er|s|se)\)/g, function (_, a, b) { return a + (mehrere ? b : ""); });
    text = text.replace(/([a-zäöüß])\/(n|en|e|er)(?=[\s,]|$)/g, function (_, a, b) { return a + (mehrere ? b : ""); });
    var nb = /^n\.\s?B\.\s+(.+)$/.exec(text);
    return nb ? nb[1] + " nach Belieben" : text;
  }
  /* Ein einziger langer Absatz wird an Satzenden in Schritte geteilt */
  function schritteTeilen(liste) {
    var aus = [];
    liste.forEach(function (absatz) {
      if (absatz.length < 350) { aus.push(absatz); return; }
      var stueck = "";
      absatz.replace(/([.!?])\s+(?=[A-ZÄÖÜ])/g, "$1\n").split("\n").forEach(function (satz) {
        if (stueck && stueck.length + satz.length > 240) { aus.push(stueck); stueck = satz; }
        else stueck = (stueck + " " + satz).trim();
      });
      if (stueck) aus.push(stueck);
    });
    return aus;
  }
  /* Teilt eingefügten Text in Titel, Zutaten und Schritte auf */
  function textZuRezept(roh) {
    var zeilen = String(roh).replace(/\r/g, "").replace(/\t+/g, " ").split("\n").map(function (z) { return z.replace(/\s+/g, " ").trim(); });
    var KOPF_Z = /^(zutaten|das brauchst du|du brauchst|man braucht|einkaufsliste)\b/i;
    var KOPF_S = /^(zubereitung|anleitung|so geht'?s|so wird'?s gemacht|und so geht|schritte|arbeitsschritte)\b/i;
    var ENDE = /^(nährwerte|kommentare|bewertungen|tipps?\b|rezept von|weitere rezepte|ähnliche rezepte|verfasser|guten appetit)/i;
    var MENGE = new RegExp("^(?:ca\\.?\\s*)?[\\d¼½¾⅓⅔][\\d.,/ ¼½¾⅓⅔-]*\\s*(?:" + EINHEITEN + ")?\\.?$", "i");
    var ZUTAT = new RegExp("^(?:ca\\.?\\s*)?(?:[\\d¼½¾⅓⅔]|etwas |einige |evtl\\.? |(?:" + EINHEITEN + ")\\s)", "i");
    var aus = { titel: "", zutaten: [], schritte: [], portionen: 0, zeiten: {} };
    var KNOPF = /einkaufsliste|speichern|drucken|teilen|bewert|kochbuch|portionen? (?:anpassen|umrechnen)|^für$/i;
    function zeitIn(zeile) {
      var h = /(\d+)\s*(?:std|stunde|h\b)/i.exec(zeile), m = /(\d+)\s*min/i.exec(zeile), t = /(\d+)\s*tag/i.exec(zeile);
      return (t ? +t[1] * 1440 : 0) + (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
    }
    function istAngabe(zeile) {
      var p = /(?:für|ergibt|reicht für)\s+(\d+)\s*(?:portion|person|stück)/i.exec(zeile) || /^(\d+)\s*(?:portion|person)/i.exec(zeile);
      if (p) { if (!aus.portionen) aus.portionen = Math.min(99, +p[1]); return true; }
      if (/^(arbeitszeit|zubereitungszeit|vorbereitung(szeit)?)\b/i.test(zeile)) { aus.zeiten.vorbereitung = aus.zeiten.vorbereitung || zeitIn(zeile); return true; }
      if (/^(koch|back|gar)\S*zeit\b|^koch-?\s*\/\s*backzeit/i.test(zeile)) { aus.zeiten.garzeit = aus.zeiten.garzeit || zeitIn(zeile); return true; }
      if (/^ruhezeit\b/i.test(zeile)) { aus.zeiten.ruhezeit = aus.zeiten.ruhezeit || zeitIn(zeile); return true; }
      return /^(gesamtzeit|schwierigkeit|kalorien|portionen?|personen)\b/i.test(zeile);
    }
    var iZ = -1, iS = -1, i;
    for (i = 0; i < zeilen.length; i++) {
      if (iZ < 0 && KOPF_Z.test(zeilen[i]) && zeilen[i].length < 40) iZ = i;
      else if (iS < 0 && KOPF_S.test(zeilen[i]) && zeilen[i].length < 40 && (iZ >= 0 || i > 0)) iS = i;
    }
    var kopf = zeilen.slice(0, iZ >= 0 ? iZ : (iS >= 0 ? iS : zeilen.length)).filter(Boolean);
    var zRoh, sRoh;
    if (iZ >= 0 && iS > iZ) { zRoh = zeilen.slice(iZ + 1, iS); sRoh = zeilen.slice(iS + 1); }
    else if (iZ >= 0 && iS >= 0) { sRoh = zeilen.slice(iS + 1, iZ); zRoh = zeilen.slice(iZ + 1); kopf = zeilen.slice(0, iS).filter(Boolean); }
    else {
      var rest = (iS >= 0 ? zeilen.slice(0, iS) : zeilen).filter(Boolean);
      var start = rest.length && !ZUTAT.test(rest[0]) ? 1 : 0, ende = start;
      kopf = rest.slice(0, start);
      var SCHRITT = /^(?:\d+\s*[.)]\s+\D|schritt\s*\d)/i;
      while (ende < rest.length && !SCHRITT.test(rest[ende]) && !(rest[ende].length > 70 && /[.!?]$/.test(rest[ende])) && (ZUTAT.test(rest[ende]) || /:$/.test(rest[ende]) || istAngabe(rest[ende]) || (rest[ende].length < 38 && !/[.!?]$/.test(rest[ende])))) ende++;
      zRoh = rest.slice(start, ende);
      sRoh = iS >= 0 ? zeilen.slice(iS + 1) : rest.slice(ende);
    }
    for (i = 0; i < kopf.length; i++) {
      if (istAngabe(kopf[i])) continue;
      if (!aus.titel && kopf[i].length <= 90) aus.titel = kopf[i].replace(/^rezept:?\s*/i, "");
    }
    var z = [];
    for (i = 0; i < zRoh.length; i++) {
      if (/^nährwerte/i.test(zRoh[i])) break;                       // danach kommen nur noch Kalorien und Ähnliches
      if (zRoh[i] && !istAngabe(zRoh[i]) && !/^zutaten\b/i.test(zRoh[i]) && !KNOPF.test(zRoh[i])) z.push(zRoh[i]);
    }
    for (i = 0; i < z.length; i++) {
      var eintrag = z[i].replace(/^[-•*–]\s*/, "");
      if (MENGE.test(eintrag) && i + 1 < z.length && !MENGE.test(z[i + 1]) && !/^[\d¼½¾⅓⅔]/.test(z[i + 1])) { eintrag += " " + z[i + 1]; i++; }   // Menge und Zutat standen in zwei Zeilen
      aus.zutaten.push(zutatPutzen(eintrag));
    }
    for (i = 0; i < sRoh.length; i++) {
      var s = sRoh[i];
      if (!s) continue;
      if (ENDE.test(s)) break;
      if (istAngabe(s) || /^schritt\s*\d+\s*:?$/i.test(s) || /^\d+[.)]?$/.test(s)) continue;
      s = s.replace(/^(?:schritt\s*)?\d+\s*[.):]\s*/i, "");
      if (s.length >= 4 && !(s.length < 40 && KNOPF.test(s))) aus.schritte.push(s);
    }
    aus.schritte = schritteTeilen(aus.schritte);
    return aus;
  }
  function textImport() {
    var feldEl = document.getElementById("kb-f-roh"), status = document.getElementById("kb-f-import-status");
    if (!feldEl || !status) return;
    if (feldEl.value.trim().length < 20) { status.textContent = "Bitte füge zuerst den Rezepttext ein."; return; }
    var rz = textZuRezept(feldEl.value);
    if (!rz.zutaten.length && !rz.schritte.length) { status.textContent = "In dem Text habe ich weder Zutaten noch Schritte erkannt."; return; }
    formFuellen(rz);
    status.textContent = "Aufgeteilt: " + rz.zutaten.length + (rz.zutaten.length === 1 ? " Zutat" : " Zutaten") + " und " + rz.schritte.length +
      (rz.schritte.length === 1 ? " Schritt" : " Schritte") + ". Bitte prüfe beides und speichere dann.";
    var box = document.getElementById("kb-f-roh-box");
    if (box) box.open = false;
    var titel = document.getElementById("kb-f-titel");
    if (titel) titel.focus();
  }
  app.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || !t.id || !document.getElementById("kb-form")) return;
    if (t.tagName === "TEXTAREA") feldHoehe(t);
    if (t.id === "kb-f-url" || t.id === "kb-f-roh" || t.id === "kb-f-schrittnr" || t.type === "file") return;
    if (t.hasAttribute("data-auto")) t.removeAttribute("data-auto");             // von Hand geändert: ab jetzt nicht mehr automatisch
    if (t.hasAttribute("data-vorgabe")) t.removeAttribute("data-vorgabe");
    if (t.id === "kb-f-titel") {
      var wahl = document.getElementById("kb-f-kategorie"), rat = wahl && wahl.hasAttribute("data-auto") ? kategorieRaten(t.value) : "";
      if (rat) Array.prototype.forEach.call(wahl.options, function (o) { if (o.value === rat || o.text === rat) wahl.value = o.value; });
    }
    clearTimeout(vorschauTimer);
    vorschauTimer = setTimeout(vorschauNeu, 200);
    entwurfMerken();
  });
  app.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || !t.id || t.id.indexOf("kb-f-") !== 0 || !document.getElementById("kb-form") || t.type === "file") return;
    if (t.hasAttribute("data-auto")) t.removeAttribute("data-auto");
    entwurfMerken();
  });
  app.addEventListener("paste", function (e) {
    if (!e.target || e.target.id !== "kb-f-url") return;
    var text = "";
    try { text = (e.clipboardData || window.clipboardData).getData("text"); } catch (x) {}
    if (!text) return;
    e.preventDefault();
    eingefuegt(text);
  });
  app.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest('[data-aktion="favorit"], #kb-weniger, #kb-mehr')) setTimeout(function () { kopfleisteNeu(); }, 40);
  });
  app.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("#kb-f-lesezeichen") : null;
    if (!a) return;
    e.preventDefault();
    var st = document.getElementById("kb-f-import-status");
    if (st) st.textContent = "Bitte nicht anklicken, sondern mit der Maus in die Lesezeichenleiste ziehen.";
  });
  window.addEventListener("pagehide", function () { if (entwurfTimer) entwurfSichern(); });

