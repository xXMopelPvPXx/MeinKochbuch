  /* ---------- Knöpfe ---------- */
  function aktion(name, el) {
    var r = aktuellesRezept();
    if (aktionNeu(name, el, r)) return;
    switch (name) {
      case "neu":
        zustand.bearbeite = null;
        gehe("neu");
        break;
      case "einkaufsliste":
        gehe("einkaufsliste");
        break;
      case "bearbeiten":
        if (r) { zustand.bearbeite = r.id; gehe("bearbeiten"); }
        break;
      case "abbrechen":
        entwurfWeg();
        gehe(zustand.bearbeite || "");
        break;
      case "favorit":
        if (!r) break;
        if (favoriten[r.id]) delete favoriten[r.id]; else favoriten[r.id] = true;
        schreiben("kb-favoriten", favoriten);
        el.setAttribute("aria-pressed", favoriten[r.id] ? "true" : "false");
        el.querySelector("span").textContent = favoriten[r.id] ? "Favorit" : "Als Favorit merken";
        break;
      case "einkauf-dazu":
        if (!r) break;
        var erg = aufListe(r, zustand.portionen[r.id] || +r.portionen || 1, zustand.zutaten[r.id] || {});
        einkaufSpeichern();
        meldung(erg.zahl + (erg.zahl === 1 ? " Zutat steht" : " Zutaten stehen") + " auf der " + (listeFamilie() ? "Familienliste" : "Einkaufsliste") + "." +
          (erg.ausgelassen ? " Abgehakte Zutaten sind ausgelassen." : "") +
          (erg.da ? " " + erg.da + (erg.da === 1 ? " davon hast du" : " davon hast du") + " im Vorrat." : ""));
        break;
      case "loeschen":
        if (!r || !istEigen(r)) break;
        if (el.getAttribute("data-sicher") !== "1") {
          var alt = el.querySelector("span").textContent;
          el.setAttribute("data-sicher", "1");
          el.querySelector("span").textContent = "Wirklich? Nochmal tippen";
          setTimeout(function () {
            if (!document.body.contains(el)) return;
            el.removeAttribute("data-sicher");
            el.querySelector("span").textContent = alt;
          }, 4000);
          break;
        }
        var bleibt = !!eingebautIds[r.id];
        rezeptLoeschen(r.id);
        gezeigt = null;
        gehe(bleibt ? r.id : "");
        break;
      case "filter":
        zustand.filter = el.getAttribute("data-wert") || "alle";
        renderListe();
        break;
      case "ek-kopieren":
        textKopieren(einkaufText() || "Alles erledigt.", "Einkaufsliste kopiert.");
        break;
      case "ek-erledigte":
        einkauf.forEach(function (e) { e.posten = (e.posten || []).filter(function (x) { return !x.ok; }); });
        einkauf = einkauf.filter(function (e) { return e.posten.length; });
        einkaufSpeichern();
        renderEinkauf(false);
        break;
      case "ek-leeren":
        if (el.getAttribute("data-sicher") !== "1") {
          el.setAttribute("data-sicher", "1");
          el.querySelector("span").textContent = "Wirklich? Nochmal tippen";
          break;
        }
        einkauf = [];
        einkaufSpeichern();
        renderEinkauf(false);
        break;
      case "ek-weg":
        einkauf.splice(+el.getAttribute("data-wert"), 1);
        einkaufSpeichern();
        renderEinkauf(false);
        break;
      case "ek-frei-weg":
        var frei = freiEintrag(), j = +el.getAttribute("data-wert");
        if (frei && frei.posten[j]) {
          frei.posten.splice(j, 1);
          if (!frei.posten.length) einkauf = einkauf.filter(function (e) { return !e.frei; });
          einkaufSpeichern();
          renderEinkauf(false);
        }
        break;
      case "teilen":
        var teilenFeld = document.getElementById("kb-teilen");
        if (teilenFeld) {
          teilenFeld.hidden = !teilenFeld.hidden;
          el.setAttribute("aria-expanded", teilenFeld.hidden ? "false" : "true");
        }
        break;
      case "teilen-link":
        if (!r) break;
        var basis = (window.claude && typeof window.claude.use === "function")
          ? "https://claude.ai/artifact/VrtdkVECyG2fS6xGW1BJxz"
          : location.href.split("#")[0];
        textKopieren(basis + "#" + r.id, "Link kopiert: " + basis + "#" + r.id);
        break;
      case "teilen-menue":
        if (!r) break;
        try {
          navigator.share({ title: r.titel, text: rezeptText(r) }).catch(function (e) {
            if (!e || e.name !== "AbortError") kopieren();
          });
        } catch (e) { kopieren(); }
        break;
      case "teilen-datei":
        if (!r) break;
        dateiSpeichern("rezept-" + r.id + ".json", JSON.stringify({ kochbuch: 1, rezepte: [sauber(r)] }, null, 2),
          function () { meldung("Rezeptdatei gespeichert."); },
          function () { meldung("Das Speichern als Datei geht hier nicht. Nutze „Text kopieren“."); });
        break;
      case "bild-gross":
        if (r && bildVon(r)) overlayAuf("lichtkasten",
          '<button type="button" class="knopf" data-aktion="overlay-zu" data-fokus>Schließen</button>' +
          '<img src="' + esc(bildVon(r)) + '" alt="Foto: ' + esc(r.titel) + '">');
        break;
      case "overlay-zu":
        kochSchliessen();
        break;
      case "koch-start":
        if (!r) break;
        var erledigt = zustand.schritte[r.id] || {}, anzahl = schritteVon(r).length, start = 0;
        while (start < anzahl - 1 && erledigt[start]) start++;
        kochOeffnen(start);
        break;
      case "timer-oeffnen":
        timerOeffnen(el.getAttribute("data-zu-schritt"));
        break;
      case "timer-pause":
        timerPause(el.getAttribute("data-zu"));
        break;
      case "timer-plus":
        timerPlus(el.getAttribute("data-zu"));
        break;
      case "koch-weiter":
        if (!r) break;
        zustand.schritte[r.id][koch.i] = true;
        var ziel = document.getElementById("kb-schritte");
        if (ziel) ziel.innerHTML = schritteHtml(r);
        if (koch.i >= schritteVon(r).length - 1) {
          overlayZu();
          alleTimerAnzeigen();
          meldung("Alle Schritte geschafft. Guten Appetit!");
        } else {
          koch.i++;
          renderKoch();
        }
        break;
      case "koch-zurueck":
        koch.i--;
        renderKoch();
        break;
      case "stern":
        if (!r) break;
        var wert = +el.getAttribute("data-wert") || 0, eintrag = pers(r.id);
        eintrag.sterne = eintrag.sterne === wert ? 0 : wert;
        schreiben("kb-persoenlich", persoenlich);
        persoenlichNeu(r);
        var neuerStern = app.querySelector('.sterne [data-wert="' + wert + '"]');
        if (neuerStern) neuerStern.focus();
        break;
      case "gekocht":
        if (!r) break;
        var p2 = pers(r.id);
        if (!Array.isArray(p2.gekocht)) p2.gekocht = [];
        if (p2.gekocht[p2.gekocht.length - 1] !== heute()) p2.gekocht.push(heute());
        if (p2.gekocht.length > 100) p2.gekocht = p2.gekocht.slice(-100);
        schreiben("kb-persoenlich", persoenlich);
        persoenlichNeu(r);
        break;
      case "zufall":
        if (REZEPTE.length) gehe(REZEPTE[Math.floor(Math.random() * REZEPTE.length)].id);
        break;
      case "drucken":
        try { window.print(); } catch (e) {}
        break;
      case "set-thema":
        var wahl = el.getAttribute("data-wert");
        if (wahl === "dark" || wahl === "light") { wurzelEl.setAttribute("data-theme", wahl); schreiben("kb-thema", wahl); }
        else { wurzelEl.removeAttribute("data-theme"); schreiben("kb-thema", ""); }
        themaAnzeigen();
        renderKonto();
        break;
      case "set-akzent":
        einstellungen.akzent = akzentOk(el.getAttribute("data-wert")) ? el.getAttribute("data-wert") : "tomate";
        schreiben("kb-einstellungen", einstellungen);
        akzentAnwenden();
        if (online() && konto.name) fetch("api/farbe", { method: "POST", headers: kopf({ "Content-Type": "application/json" }), body: JSON.stringify({ farbe: einstellungen.akzent }) }).catch(function () {});
        renderKonto();
        var gewaehlteFarbe = document.querySelector('.farbwahl [aria-pressed="true"]');
        if (gewaehlteFarbe) gewaehlteFarbe.focus();
        break;
      case "set-bewegung":
        einstellungen.bewegung = el.getAttribute("data-wert") !== "aus";
        schreiben("kb-einstellungen", einstellungen);
        einstellungenAnwenden();
        renderKonto();
        break;
      case "set-gross":
        einstellungen.gross = el.getAttribute("data-wert") === "an";
        schreiben("kb-einstellungen", einstellungen);
        einstellungenAnwenden();
        renderKonto();
        break;
      case "pw-aendern":
        var altFeld = document.getElementById("kb-pw-alt"), neuFeld = document.getElementById("kb-pw-neu");
        var pwStatus = document.getElementById("kb-konto-status");
        if (!altFeld || !neuFeld) break;
        if (neuFeld.value.length < 8) { pwStatus.textContent = "Das neue Passwort braucht mindestens 8 Zeichen."; break; }
        fetch("api/passwort", {
          method: "POST",
          headers: kopf({ "Content-Type": "application/json" }),
          body: JSON.stringify({ alt: altFeld.value, neu: neuFeld.value })
        }).then(function (antwort) {
          return antwort.json().then(function (d) { return { ok: antwort.ok, d: d || {} }; });
        }).then(function (x) {
          if (x.ok) renderKonto("Passwort geändert.");
          else { var s = document.getElementById("kb-konto-status"); if (s) s.textContent = x.d.fehler || "Das hat nicht geklappt."; }
        }).catch(function () {
          var s = document.getElementById("kb-konto-status");
          if (s) s.textContent = "Der Server ist nicht erreichbar.";
        });
        break;
      case "rezept-kopie":
        if (!r) break;
        var kopie = sauber(r);
        kopie.titel = r.titel + " (Kopie)";
        kopie._kopie = true;
        delete kopie.privat;
        zustand.bearbeite = null;
        zustand.vorlage = kopie;
        gezeigt = null;
        gehe("neu");
        break;
      case "set-markt":
        einstellungen.markt = el.getAttribute("data-wert");
        schreiben("kb-einstellungen", einstellungen);
        if (overlay.contains(el)) renderKonto();
        kostenNeu();
        break;
      case "set-vorrat":
        einstellungen.vorrat = el.getAttribute("data-wert") === "an";
        schreiben("kb-einstellungen", einstellungen);
        kostenNeu();
        break;
      case "preise-anpassen":
        zustand.ekPreise = !zustand.ekPreise;
        zustand.ekBon = true;
        kostenNeu();
        break;
      case "preise-zurueck":
        delete preise[markt().id];
        schreiben("kb-preise", preise);
        kostenNeu();
        break;
      case "ek-summe":
        zustand.ekSumme = !zustand.ekSumme;
        renderEinkauf(false);
        break;
      case "anmelde-modus":
        anmeldeModus = anmeldeModus === "anmelden" ? "registrieren" : "anmelden";
        renderAnmeldung();
        break;
      case "einladen":
        einladen(false);
        break;
      case "geraet-link":
        einladen(true);
        break;
      case "geraete-sperren":
        if (el.getAttribute("data-sicher") !== "1") {
          el.setAttribute("data-sicher", "1");
          el.querySelector("span").textContent = "Wirklich? Nochmal tippen";
          setTimeout(function () {
            if (!document.body.contains(el)) return;
            el.removeAttribute("data-sicher");
            el.querySelector("span").textContent = "Alle anderen Geräte sperren";
          }, 4000);
          break;
        }
        fetch("api/geraete-sperren", { method: "POST", headers: kopf() }).then(function (a) {
          familieStatus(a.ok ? "Alle anderen Geräte sind gesperrt und abgemeldet. Jedes braucht einen neuen Link." : "Das hat nicht geklappt.");
          var kasten = document.getElementById("kb-einladung");
          if (kasten && a.ok) kasten.hidden = true;
          if (document.body.contains(el)) { el.removeAttribute("data-sicher"); el.querySelector("span").textContent = "Alle anderen Geräte sperren"; }
          familieLaden();
        }).catch(function () { familieStatus("Der Server ist gerade nicht erreichbar."); });
        break;
      case "einladung-kopieren":
        einladungKopieren();
        break;
      case "konto-entfernen":
        kontoEntfernen(el);
        break;
      case "abmelden":
        appLeeren();
        meinsSofort();   // Ausstehendes noch mit der alten Anmeldung abschicken
        meinsBasis = null;
        var mitTor = tor, danach = function () { if (mitTor) location.reload(); };
        try { fetch("api/abmelden", { method: "POST", headers: kopf() }).then(danach, danach); } catch (e) { danach(); }
        konto.admin = false;
        konto.token = "";
        schreiben("kb-token", "");
        eigeneSetzen([]);
        anmeldungNoetig();
        break;
      case "sort":
        zustand.sort = el.getAttribute("data-wert") || "az";
        schreiben("kb-sort", zustand.sort);
        renderListe();
        var aktiv = document.querySelector('.segment [data-wert="' + zustand.sort + '"]');
        if (aktiv) aktiv.focus();
        break;
      case "foto-waehlen":
        var wahl = document.getElementById("kb-f-foto");
        if (wahl) wahl.click();
        break;
      case "foto-weg":
        formBild = "";
        fotoVorschau();
        entwurfMerken();
        break;
      case "export":
        exportieren();
        break;
      case "import":
        var eingabe = document.getElementById("kb-import");
        if (eingabe) eingabe.click();
        break;
    }
  }
  app.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.id === "kb-sort") {
      zustand.sort = t.value;
      schreiben("kb-sort", zustand.sort);
      renderListe();
      var neu = document.getElementById("kb-sort");
      if (neu) neu.focus();
    } else if (t.id === "kb-f-foto") {
      var datei = t.files && t.files[0];
      t.value = "";
      if (!datei) return;
      var hinweis = document.getElementById("kb-f-foto-hinweis");
      if (hinweis) hinweis.textContent = "Foto wird verkleinert ...";
      bildVerkleinern(datei, function (url) {
        if (url) formBild = url;
        fotoVorschau();
        entwurfMerken();
        var h = document.getElementById("kb-f-foto-hinweis");
        if (h) h.textContent = url ? "" : "Dieses Bild konnte nicht gelesen werden. Versuch es mit einem JPG oder PNG.";
      });
    } else if (t.id === "kb-import") {
      if (t.files && t.files[0]) importieren(t.files[0]);
      t.value = "";
    } else if (t.hasAttribute("data-preis")) {
      preisAendern(t);
    } else if (t.hasAttribute("data-eksum")) {
      var gruppe = ekGruppen()[+t.getAttribute("data-eksum")];
      if (gruppe) { gruppe.posten.forEach(function (p) { p.ok = t.checked; }); einkaufSpeichern(); kostenNeu(); }
      var abt = t.closest ? t.closest(".abteilung") : null, zaehler = abt ? abt.querySelector("h3 span") : null;
      if (zaehler) { var offenZ = abt.querySelectorAll("input:not(:checked)").length; zaehler.textContent = offenZ ? offenZ + " offen" : "erledigt"; }
    } else if (t.hasAttribute("data-ek")) {
      var ij = t.getAttribute("data-ek").split(":"), e2 = einkauf[+ij[0]];
      if (e2 && e2.posten && e2.posten[+ij[1]]) { e2.posten[+ij[1]].ok = t.checked; einkaufSpeichern(); kostenNeu(); }
    }
  });

