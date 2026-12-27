  function route() { eingangLesen(); zeige(hashId()); }
  /* Wechselt die Ansicht direkt, auch wenn die Umgebung Sprunglinks nicht ausführt */
  function gehe(id) {
    try { location.hash = id; } catch (e) {}
    zeige(id);
  }
  function zeige(id) {
    if (entwurfTimer) entwurfSichern();          // was eben noch getippt wurde, geht beim Verlassen nicht verloren
    trefferZu();
    setTimeout(function () { kopfleisteNeu(); }, 0);
    kontoKnopfNeu();
    tabsNeu(id);
    if (konto.noetig && !konto.name) { gezeigt = null; ersterAufruf = false; renderAnmeldung(); return; }
    if (!ersterAufruf && id === gezeigt) return;
    gezeigt = id;
    var animiert = !ersterAufruf && !weich;
    app.classList.toggle("ohne-einzug", weich);                // die Verwandlung bewegt schon genug
    ersterAufruf = false;
    if (id === "neu" || id === "bearbeiten" || id === "einkaufsliste" || id === "wochenplan" || id === "vorrat") {
      var bearb = id === "bearbeiten" ? rezeptNachId(zustand.bearbeite) : null;
      if (id === "bearbeiten" && !bearb) { gezeigt = null; gehe(""); return; }
      if (id === "neu") zustand.bearbeite = null;
      wachAus();
      zustand.aktuell = null;
      if (id === "einkaufsliste") renderEinkauf(animiert);
      else if (id === "wochenplan") renderPlan(animiert);
      else if (id === "vorrat") renderVorrat(animiert);
      else renderFormular(bearb || (id === "neu" ? zustand.vorlage : null) || null, animiert);
      zustand.vorlage = null;
      window.scrollTo(0, 0);
      fokus("kb-h1");
      return;
    }
    var r = null;
    for (var i = 0; i < REZEPTE.length; i++) if (REZEPTE[i].id === id) { r = REZEPTE[i]; break; }
    if (r) {
      if (zustand.aktuell === null) zustand.scroll = window.scrollY || 0;
      if (zustand.aktuell !== r.id) wachAus();
      zustand.aktuell = r.id;
      renderRezept(r, animiert);
      window.scrollTo(0, 0);
      fokus("kb-h1");
    } else {
      var vorher = zustand.aktuell;
      if (vorher !== null) wachAus();
      zustand.aktuell = null;
      renderUebersicht(animiert);
      if (vorher !== null) {
        window.scrollTo(0, zustand.scroll);
        var link = app.querySelector('a.karte[href="#' + vorher + '"]');
        if (link) { try { link.focus({ preventScroll: true }); } catch (e) {} }
      }
    }
  }

  app.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest("a.karte, a.zurueck") : null;
    if (link && app.contains(link) && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      var linkZiel = (link.getAttribute("href") || "").replace(/^#/, "");
      zeigeWeich(linkZiel);
      try { location.hash = linkZiel; } catch (x) {}
      return;
    }
    var el = e.target.closest ? e.target.closest("button") : null;
    if (!el || !app.contains(el)) return;
    if (el.hasAttribute("data-timer")) { timerUmschalten(el); return; }
    if (el.hasAttribute("data-haken")) { schrittUmschalten(el); return; }
    if (el.hasAttribute("data-aktion")) { aktion(el.getAttribute("data-aktion"), el); return; }
    switch (el.id) {
      case "kb-weniger": portionenAendern(-1); break;
      case "kb-mehr": portionenAendern(1); break;
      case "kb-wach": wachUmschalten(); break;
      case "kb-kopieren": kopieren(); break;
      case "kb-reset": hakenZuruecksetzen(); break;
    }
  });
  app.addEventListener("change", function (e) {
    var t = e.target;
    if (!t.matches || !t.matches("[data-zutat]")) return;
    var r = aktuellesRezept();
    if (r) zustand.zutaten[r.id][t.getAttribute("data-zutat")] = t.checked;
    var zeile = t.closest ? t.closest(".zutat") : null;                        // kurz warten, damit nichts unter dem Finger wegspringt
    if (zeile) setTimeout(function () { zeile.classList.toggle("unten", t.checked); }, 380);
  });
  document.getElementById("kb-toast-ok").addEventListener("click", function () { alarmAus(); });
  window.addEventListener("hashchange", function () { eingangLesen(); zeigeWeich(hashId()); });
  window.addEventListener("resize", klebenPruefen);
