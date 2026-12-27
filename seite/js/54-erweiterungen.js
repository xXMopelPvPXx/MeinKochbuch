  /* ---------- Papierkorb und Sicherung ---------- */
  function papierkorbLaden() {
    var ziel = document.getElementById("kb-papierkorb");
    if (!ziel) return;
    fetch("api/papierkorb", { cache: "no-store", headers: kopf() }).then(function (a) { if (!a.ok) throw new Error("x"); return a.json(); }).then(function (d) {
      ziel = document.getElementById("kb-papierkorb");
      if (!ziel) return;
      var liste = Array.isArray(d.papierkorb) ? d.papierkorb : [];
      ziel.innerHTML = liste.length ? liste.map(function (e) {
        return '<div class="familie-zeile"><span class="familie-name">' + esc(e.titel) + '<small>gelöscht am ' + datum(tagKey(new Date(e.t * 1000))) +
          (e.von && e.von !== konto.name ? ' · von ' + esc(e.von) : '') + '</small></span>' +
          '<span class="familie-knoepfe"><button type="button" class="knopf" data-aktion="korb-zurueck" data-wert="' + esc(e.id) + '"><span>Wiederherstellen</span></button></span></div>';
      }).join("") : '<p class="feld-hinweis">Der Papierkorb ist leer. Gelöschte Rezepte bleiben hier ' + (d.tage || 30) + ' Tage.</p>';
    }).catch(function () {
      var z = document.getElementById("kb-papierkorb");
      if (z) z.innerHTML = '<p class="feld-hinweis">Der Papierkorb konnte nicht geladen werden.</p>';
    });
  }
  function kontoZusatzHtml() {
    if (!online()) return "";
    return '<div class="fenster-teil"><h3>Papierkorb</h3><div class="familie-liste" id="kb-papierkorb"></div>' +
        '<p class="status" id="kb-korb-status" role="status" aria-live="polite"></p></div>' +
      (konto.admin ? '<div class="fenster-teil"><h3>Sicherung</h3><div class="formular-knoepfe">' +
        '<button type="button" class="knopf" data-aktion="sicherung">' + ICON.sichern + '<span>Sicherung herunterladen</span></button></div>' +
        '<p class="status" id="kb-sicherung-status" role="status" aria-live="polite"></p></div>' : '');
  }

  /* ---------- Als App: Kopie für den Betrieb ohne Netz ---------- */
  function appEinrichten() {
    if (!online() || !("serviceWorker" in navigator) || !window.isSecureContext) return;
    try { navigator.serviceWorker.register("sw.js").catch(function () {}); } catch (e) {}
  }
  function appLeeren() {
    try { if (window.caches) caches.keys().then(function (namen) { namen.forEach(function (n) { caches.delete(n); }); }); } catch (e) {}
  }

  /* ---------- Aktionen der Erweiterungen; true, wenn die Aktion hier erledigt wurde ---------- */
  function aktionNeu(name, el, r) {
    var wert = el ? el.getAttribute("data-wert") : null, i, liste;
    switch (name) {
      case "wochenplan": gehe("wochenplan"); return true;
      case "vorrat": gehe("vorrat"); return true;
      case "plan-woche":
        zustand.planWoche = wert === "0" ? 0 : zustand.planWoche + (+wert || 0);
        renderPlan(false);
        return true;
      case "plan-weg":
        var tag = el.getAttribute("data-tag");
        planSetzen(tag, (familie.plan[tag] || []).filter(function (e) { return e.id !== wert; }));
        renderPlan(false);
        return true;
      case "plan-dazu":
        if (!r) return true;
        planDazu(wert, r);
        meldung("„" + r.titel + "“ steht im Wochenplan für " + datum(wert) + ".");
        return true;
      case "plan-einkauf":
        var zahl = 0;
        wochenTage(zustand.planWoche).forEach(function (d) {
          (familie.plan[tagKey(d)] || []).forEach(function (e) {
            var rz = rezeptNachId(e.id);
            if (rz) { aufListe(rz, +rz.portionen || 1, null); zahl++; }
          });
        });
        einkaufSpeichern();
        meldung(zahl ? zahl + (zahl === 1 ? " Gericht steht" : " Gerichte stehen") + " auf der Einkaufsliste." : "In dieser Woche ist noch nichts geplant.");
        return true;
      case "vorrat-weg":
        vorrat.splice(+wert, 1);
        schreiben("kb-vorrat", vorrat);
        renderVorrat(false);
        return true;
      case "mehr":
        var mehrFeld = document.getElementById("kb-mehr-feld");
        if (mehrFeld) { mehrFeld.hidden = !mehrFeld.hidden; el.setAttribute("aria-expanded", mehrFeld.hidden ? "false" : "true"); }
        return true;
      case "sammlung":
        if (!r || !sammlungen[wert]) return true;
        i = sammlungen[wert].indexOf(r.id);
        if (i === -1) sammlungen[wert].push(r.id); else sammlungen[wert].splice(i, 1);
        if (!sammlungen[wert].length) delete sammlungen[wert];
        schreiben("kb-sammlungen", sammlungen);
        var mf = document.getElementById("kb-mehr-feld");
        if (mf) mf.innerHTML = mehrHtml(r);
        return true;
      case "umrechner": umrechnerAuf(r); return true;
      case "form-anwenden":
        var f = formFaktorLesen();
        if (r && f) { zustand.form[r.id] = f; overlayZu(); renderRezept(r, false); meldung("Die Mengen sind auf deine Backform umgerechnet."); }
        return true;
      case "form-weg":
        if (r) { delete zustand.form[r.id]; renderRezept(r, false); }
        return true;
      case "web-import": webImport(); return true;
      case "text-import": textImport(); return true;
      case "ansicht":
        zustand.ansicht = ["raster", "kompakt"].indexOf(el.getAttribute("data-wert")) !== -1 ? el.getAttribute("data-wert") : "gross";
        schreiben("kb-ansicht", zustand.ansicht);
        renderListe();
        var gewaehlt = document.querySelector('.ansicht-wahl [data-wert="' + zustand.ansicht + '"]');
        if (gewaehlt) gewaehlt.focus();
        return true;
      case "vorschlag": vorschlagNehmen(el.getAttribute("data-wert")); return true;
      case "ek-vorschlag": ekVorschlagNehmen(el.getAttribute("data-wert")); return true;
      case "url-einfuegen": ausZwischenablage(); return true;
      case "angebot-ja": var ang = zustand.angebot; zustand.angebot = null; angebotAnnehmen(ang); return true;
      case "angebot-nein": zustand.angebot = null; var ak = document.getElementById("kb-f-angebot"); if (ak) ak.hidden = true; return true;
      case "entwurf-weg": entwurfWeg(); gezeigt = null; route(); return true;
      case "schrittfoto":
        var wahlEl = document.getElementById("kb-f-schrittfoto");
        if (wahlEl) wahlEl.click();
        return true;
      case "schrittfoto-weg":
        delete formSchrittBilder[+wert];
        schrittFotosNeu();
        return true;
      case "k-stern":
        zustand.kStern = zustand.kStern === +wert ? 0 : +wert;
        Array.prototype.forEach.call(document.querySelectorAll('[data-aktion="k-stern"]'), function (b) {
          b.setAttribute("aria-pressed", +b.getAttribute("data-wert") <= zustand.kStern ? "true" : "false");
        });
        return true;
      case "stimme-weg":
        if (!r) return true;
        fetch("api/kommentare/" + r.id + "/" + wert, { method: "DELETE", headers: kopf() }).then(function (a) { return a.json(); }).then(function (d) {
          if (d && Array.isArray(d.kommentare)) { kommentare[r.id] = d.kommentare; kommentareNeu(r); }
        }).catch(function () {});
        return true;
      case "koch-vorlesen":
        zustand.vorlesen = !zustand.vorlesen;
        if (!zustand.vorlesen) vorlesen("");
        renderKoch();
        return true;
      case "set-liste":
        listeWechseln(wert === "familie");
        renderEinkauf(false);
        return true;
      case "korb-zurueck":
        fetch("api/papierkorb/" + wert, { method: "POST", headers: kopf() }).then(function (a) {
          return a.json().then(function (d) { return { ok: a.ok, d: d || {} }; });
        }).then(function (x) {
          var s = document.getElementById("kb-korb-status");
          if (s) s.textContent = x.ok ? "Das Rezept ist wieder da." : (x.d.fehler || "Das hat nicht geklappt.");
          papierkorbLaden();
          if (x.ok) serverLaden();
        }).catch(function () {});
        return true;
      case "sicherung":
        var st = document.getElementById("kb-sicherung-status");
        fetch("api/sicherung", { cache: "no-store", headers: kopf() }).then(function (a) { if (!a.ok) throw new Error("x"); return a.text(); }).then(function (text) {
          dateiSpeichern("kochbuch-sicherung-" + heute() + ".json", text,
            function () { if (st) st.textContent = "Sicherung gespeichert. Heb die Datei an einem anderen Ort als dem Pi auf."; },
            function () { if (st) st.textContent = "Die Datei ließ sich nicht speichern."; });
        }).catch(function () { if (st) st.textContent = "Die Sicherung konnte nicht geladen werden."; });
        return true;
      case "passwort-link":
        familieStatus("");
        fetch("api/konten/" + encodeURIComponent(wert) + "/reset", { method: "POST", headers: kopf() }).then(function (a) {
          return a.json().then(function (d) { return { ok: a.ok, d: d || {} }; });
        }).then(function (x) {
          if (!x.ok || !x.d.token) { familieStatus(x.d.fehler || "Der Link konnte nicht erstellt werden."); return; }
          var kasten = document.getElementById("kb-einladung"), feldEl = document.getElementById("kb-einladung-link"), h = document.getElementById("kb-einladung-hinweis");
          if (!kasten || !feldEl) return;
          feldEl.value = location.origin + location.pathname + "?einladung=" + x.d.token;
          kasten.hidden = false;
          if (h) h.textContent = "Mit diesem Link setzt " + (x.d.name || "die Person") + " ein neues Passwort. Er gilt " + (x.d.tage || 7) + " Tage und nur einmal.";
          feldEl.focus();
          feldEl.select();
        }).catch(function () { familieStatus("Der Server ist gerade nicht erreichbar."); });
        return true;
    }
    return false;
  }

  /* ---------- Eingaben der Erweiterungen ---------- */
  app.addEventListener("submit", function (e) {
    var art = e.target && e.target.getAttribute ? e.target.getAttribute("data-form") : null;
    if (!art) return;
    e.preventDefault();
    var r = aktuellesRezept(), eingabe;
    if (art === "vorrat") {
      eingabe = document.getElementById("kb-vorrat-neu");
      String(eingabe ? eingabe.value : "").split(",").forEach(function (teil) {
        var name = teil.trim().slice(0, 60);
        if (name && !vorrat.some(function (v) { return norm(v) === norm(name); })) vorrat.push(name);
      });
      vorrat = vorrat.slice(0, 300);
      schreiben("kb-vorrat", vorrat);
      renderVorrat(false);
      var neuFeld = document.getElementById("kb-vorrat-neu");
      if (neuFeld) neuFeld.focus();
    } else if (art === "ek-frei") {
      var freiFeld = document.getElementById("kb-ek-frei");
      if (ekFreiHinzu(freiFeld ? freiFeld.value : "")) { einkaufSpeichern(); renderEinkauf(false); }
      var wieder = document.getElementById("kb-ek-frei");
      if (wieder) wieder.focus();
    } else if (art === "sammlung" && r) {
      eingabe = document.getElementById("kb-sammlung-neu");
      var name = eingabe ? eingabe.value.trim().slice(0, 40) : "";
      if (!name) return;
      if (!sammlungen[name]) sammlungen[name] = [];
      if (sammlungen[name].indexOf(r.id) === -1) sammlungen[name].push(r.id);
      schreiben("kb-sammlungen", sammlungen);
      var mf = document.getElementById("kb-mehr-feld");
      if (mf) mf.innerHTML = mehrHtml(r);
    } else if (art === "stimme" && r) {
      var text = document.getElementById("kb-stimme"), gekocht = document.getElementById("kb-stimme-gekocht"), status = document.getElementById("kb-stimme-status");
      fetch("api/kommentare/" + r.id, { method: "POST", headers: kopf({ "Content-Type": "application/json" }),
        body: JSON.stringify({ text: text ? text.value : "", sterne: zustand.kStern || 0, gekocht: !!(gekocht && gekocht.checked) }) }).then(function (a) {
        return a.json().then(function (d) { return { ok: a.ok, d: d || {} }; });
      }).then(function (x) {
        if (!x.ok) { if (status) status.textContent = x.d.fehler || "Das hat nicht geklappt."; return; }
        kommentare[r.id] = x.d.kommentare;
        zustand.kStern = 0;
        kommentareNeu(r);
      }).catch(function () { if (status) status.textContent = "Der Server ist gerade nicht erreichbar."; });
    }
  });
  app.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.hasAttribute("data-plan-tag")) {
      var r = rezeptNachId(t.value);
      if (r) { planDazu(t.getAttribute("data-plan-tag"), r); renderPlan(false); }
    } else if (t.id === "kb-f-schrittfoto" && t.files && t.files[0]) {
      var nr = Math.max(1, parseInt((document.getElementById("kb-f-schrittnr") || {}).value, 10) || 1) - 1;
      if (Object.keys(formSchrittBilder).length >= 8 && !formSchrittBilder[nr]) { t.value = ""; return; }
      bildVerkleinern(t.files[0], function (klein) {
        if (klein) { formSchrittBilder[nr] = klein; schrittFotosNeu(); }
      }, 760, 95000);
      t.value = "";
    }
  });

