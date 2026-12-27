  /* ---------- Persönliches mit dem Konto abgleichen ----------
     Favoriten, Bewertungen und Notizen, die Einkaufsliste und eigene Preise liegen beim Konto
     und sind damit auf allen Geräten gleich. Der Browser behält eine Kopie, damit die Seite
     sofort etwas zeigt. Einstellungen wie Design und Schriftgröße bleiben je Gerät. */
  var meinsBasis = null;      // der Stand, den der Server zuletzt bestätigt hat
  var meinsStill = false, meinsLaeuft = 0, meinsFehler = false, meinsTimer = {};
  function kopie(x) { return JSON.parse(JSON.stringify(x)); }
  function notizSauber(p) {
    if (!p || typeof p !== "object") return null;
    var aus = {};
    if (+p.sterne >= 1) aus.sterne = +p.sterne;
    if (Array.isArray(p.gekocht) && p.gekocht.length) aus.gekocht = p.gekocht.slice();
    if (typeof p.notiz === "string" && p.notiz.trim()) aus.notiz = p.notiz;
    return Object.keys(aus).length ? aus : null;
  }
  function meinsLokal() {
    var notizen = {};
    Object.keys(persoenlich).forEach(function (id) { var n = notizSauber(persoenlich[id]); if (n) notizen[id] = n; });
    return {
      favoriten: Object.keys(favoriten).filter(function (id) { return favoriten[id]; }).sort(),
      persoenlich: notizen, einkauf: einkaufMeine !== null ? einkaufMeine : einkauf, preise: preise,
      vorrat: vorrat, sammlungen: sammlungen
    };
  }
  function meinsOffen(an) {
    try {
      if (an === undefined) return !!localStorage.getItem("kb-sync-offen");
      if (an) localStorage.setItem("kb-sync-offen", "1"); else localStorage.removeItem("kb-sync-offen");
    } catch (e) {}
    return !!an;
  }
  /* Übernimmt den Stand des Kontos; true, wenn sich dadurch etwas geändert hat */
  function meinsSetzen(m) {
    var vorher = JSON.stringify(meinsLokal());
    meinsStill = true;
    favoriten = {};
    (Array.isArray(m.favoriten) ? m.favoriten : []).forEach(function (id) { favoriten[id] = true; });
    persoenlich = m.persoenlich && typeof m.persoenlich === "object" && !Array.isArray(m.persoenlich) ? kopie(m.persoenlich) : {};
    var eigeneListe = Array.isArray(m.einkauf) ? kopie(m.einkauf) : [];
    if (einkaufMeine !== null) einkaufMeine = eigeneListe; else einkauf = eigeneListe;
    preise = m.preise && typeof m.preise === "object" && !Array.isArray(m.preise) ? kopie(m.preise) : {};
    vorrat = Array.isArray(m.vorrat) ? kopie(m.vorrat) : [];
    sammlungen = m.sammlungen && typeof m.sammlungen === "object" && !Array.isArray(m.sammlungen) ? kopie(m.sammlungen) : {};
    schreiben("kb-favoriten", favoriten);
    schreiben("kb-persoenlich", persoenlich);
    schreiben("kb-einkauf", eigeneListe);
    schreiben("kb-preise", preise);
    schreiben("kb-vorrat", vorrat);
    schreiben("kb-sammlungen", sammlungen);
    meinsStill = false;
    meinsBasis = kopie(meinsLokal());
    return vorher !== JSON.stringify(meinsBasis);
  }
  function meinsSenden(feld, daten) {
    meinsLaeuft++;
    var text = JSON.stringify(daten);
    return fetch("api/meins/" + feld, {
      method: "PUT", headers: kopf({ "Content-Type": "application/json" }), body: text,
      keepalive: text.length < 60000   // kommt auch noch an, wenn die Seite gerade geschlossen wird
    }).then(function (a) {
      if (!a.ok) throw new Error("fehler");
      return a.json();
    }).catch(function () { meinsFehler = true; return null; }).then(function (d) {
      meinsLaeuft--;
      if (!meinsLaeuft && !meinsFehler && !Object.keys(meinsTimer).length) meinsOffen(false);
      return d;
    });
  }
  /* Schickt für ein Feld nur das, was sich gegenüber dem bestätigten Stand geändert hat */
  function meinsAbschicken(feld) {
    delete meinsTimer[feld];
    if (!meinsBasis) return;
    if (feld === "favoriten") {
      var alt = {};
      meinsBasis.favoriten.forEach(function (id) { alt[id] = true; });
      Object.keys(alt).concat(Object.keys(favoriten)).forEach(function (id) {
        var an = !!favoriten[id];
        if (an === !!alt[id]) return;
        if (an) alt[id] = true; else delete alt[id];
        meinsSenden("favoriten", { id: id, an: an });
      });
      meinsBasis.favoriten = Object.keys(alt).sort();
    } else if (feld === "persoenlich") {
      Object.keys(meinsBasis.persoenlich).concat(Object.keys(persoenlich)).forEach(function (id) {
        var neu = notizSauber(persoenlich[id]), alt2 = notizSauber(meinsBasis.persoenlich[id]);
        if (JSON.stringify(neu) === JSON.stringify(alt2)) return;
        if (neu) meinsBasis.persoenlich[id] = kopie(neu); else delete meinsBasis.persoenlich[id];
        meinsSenden("persoenlich", { id: id, wert: neu || {} });
      });
    } else {
      var wert = { einkauf: einkaufMeine !== null ? einkaufMeine : einkauf, preise: preise, vorrat: vorrat, sammlungen: sammlungen }[feld];
      if (JSON.stringify(wert) === JSON.stringify(meinsBasis[feld])) return;
      meinsBasis[feld] = kopie(wert);
      meinsSenden(feld, { wert: wert });
    }
    if (!meinsLaeuft && !meinsFehler && !Object.keys(meinsTimer).length) meinsOffen(false);
  }
  /* Wird bei jedem Speichern im Browser aufgerufen */
  function meinsGeaendert(key) {
    var feld = { "kb-favoriten": "favoriten", "kb-persoenlich": "persoenlich", "kb-einkauf": "einkauf", "kb-preise": "preise", "kb-vorrat": "vorrat", "kb-sammlungen": "sammlungen" }[key];
    if (!feld || meinsStill || !server || !tor) return;
    meinsOffen(true);
    if (!meinsBasis) return;
    clearTimeout(meinsTimer[feld]);
    meinsTimer[feld] = setTimeout(function () { meinsAbschicken(feld); }, feld === "favoriten" ? 0 : 600);
  }
  /* Vor dem Verlassen der Seite alles Ausstehende sofort abschicken */
  function meinsSofort() {
    if (notizTimer) { clearTimeout(notizTimer); notizTimer = null; schreiben("kb-persoenlich", persoenlich); }
    Object.keys(meinsTimer).forEach(function (feld) { clearTimeout(meinsTimer[feld]); meinsAbschicken(feld); });
  }
  /* Mischt den Stand dieses Geräts ins Konto: beim ersten Mal auf dem Gerät oder nach einem Aussetzer */
  function meinsAbgleich() {
    meinsFehler = false;
    return meinsSenden("abgleich", { wert: meinsLokal() }).then(function (d) {
      if (d && d.meins && meinsSetzen(d.meins)) auffrischen();
    });
  }
  /* Nach jedem Laden vom Server; true, wenn sich die Anzeige ändern muss */
  function meinsUebernehmen(m) {
    if (!m || !konto.schluessel) return false;
    var wer = lesen("kb-sync-wer", "");
    if (wer !== konto.schluessel) {
      schreiben("kb-sync-wer", konto.schluessel);
      if (wer) { meinsOffen(false); return meinsSetzen(m); }   // anderes Konto an diesem Gerät: dessen Stand zeigen
      meinsAbgleich();                                        // erstes Mal: was hier schon gemerkt war, ins Konto mischen
      return false;
    }
    if (meinsLaeuft || Object.keys(meinsTimer).length) return false;   // eigene Änderungen sind noch unterwegs
    if (meinsOffen() || meinsFehler) { meinsAbgleich(); return false; }
    return meinsSetzen(m);
  }
  window.addEventListener("pagehide", meinsSofort);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") meinsSofort(); });

  /* =====================================================================
     Erweiterungen: Wochenplan, Familienliste, Kommentare, Papierkorb,
     Import von Webseiten, Vorrat, Sammlungen, Nährwerte, Umrechner,
     Vorlesen, Schritt-Fotos, App und Sicherung
     ===================================================================== */
  ICON.kalender = svg('<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>', 18);
  ICON.vorrat = svg('<rect x="6" y="8" width="12" height="13" rx="3"/><rect x="8" y="3" width="8" height="5" rx="1.5"/><path d="M9.5 13h5"/>', 18);
  ICON.ton = svg('<path d="M4 10v4h3l5 4V6l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>', 18);
  ICON.umrechnen = svg('<path d="M4 8h14l-3-3M20 16H6l3 3"/>', 18);
  ICON.ordner = svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', 18);
  ICON.buch = svg('<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z"/><path d="M5 20.5A2.5 2.5 0 0 0 7.5 21H19v-3"/><path d="M9 7.5h6"/>', 18);
  ICON.kacheln = svg('<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/>', 18);
  ICON.einzeln = svg('<rect x="4" y="4" width="16" height="11" rx="2.5"/><path d="M5 19.5h14"/>', 18);
  ICON.zeilen = svg('<rect x="4" y="4.5" width="5" height="5" rx="1.4"/><rect x="4" y="14.5" width="5" height="5" rx="1.4"/><path d="M12.5 7h7.5M12.5 17h7.5"/>', 18);
  ICON.mehr = svg('<path d="M6 12h.01M12 12h.01M18 12h.01"/>', 18);
  ICON.link = svg('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 18);

  var vorrat = lesen("kb-vorrat", []);
  if (!Array.isArray(vorrat)) vorrat = [];
  var sammlungen = lesen("kb-sammlungen", {});
  if (!sammlungen || typeof sammlungen !== "object" || Array.isArray(sammlungen)) sammlungen = {};
  var familie = { plan: lesen("kb-plan", {}), einkauf: lesen("kb-einkauf-familie", []) };
  if (!familie.plan || typeof familie.plan !== "object" || Array.isArray(familie.plan)) familie.plan = {};
  if (!Array.isArray(familie.einkauf)) familie.einkauf = [];
  var kommentare = {};
  var einkaufMeine = null;        // die eigene Liste, solange die Familienliste angezeigt wird
  var familieLaeuft = 0, familieTimer = null;
  zustand.form = {};
  zustand.planWoche = 0;

  function online() { return !!(server && tor && konto.name); }

  /* ---------- Gemeinsames: Wochenplan und Familienliste ---------- */
  function listeFamilie() { return online() && einstellungen.liste === "familie"; }
  function listeWechseln(zuFamilie) {
    if (zuFamilie === listeFamilie()) return;
    if (zuFamilie) { einkaufMeine = einkauf; einkauf = kopie(familie.einkauf); }
    else { einkauf = einkaufMeine || lesen("kb-einkauf", []); einkaufMeine = null; }
    einstellungen.liste = zuFamilie ? "familie" : "meine";
    schreiben("kb-einstellungen", einstellungen);
  }
  function familieSenden(feld, daten) {
    if (!online()) return;
    familieLaeuft++;
    fetch("api/familie/" + feld, { method: "PUT", headers: kopf({ "Content-Type": "application/json" }), body: JSON.stringify(daten) })
      .catch(function () {}).then(function () { familieLaeuft--; });
  }
  function einkaufSpeichern() {
    tabsNeu();
    if (!listeFamilie()) { schreiben("kb-einkauf", einkauf); return; }
    familie.einkauf = kopie(einkauf);
    schreiben("kb-einkauf-familie", familie.einkauf);
    clearTimeout(familieTimer);
    familieTimer = setTimeout(function () { familieTimer = null; familieSenden("einkauf", { wert: familie.einkauf }); }, 500);
  }
  /* Stand vom Server übernehmen; true, wenn sich die Anzeige ändern muss */
  function familieUebernehmen(f, k) {
    var vorher = JSON.stringify([familie, kommentare]);
    if (k && typeof k === "object") kommentare = k;
    if (f && typeof f === "object" && !familieLaeuft && !familieTimer) {
      familie = { plan: f.plan && typeof f.plan === "object" ? f.plan : {}, einkauf: Array.isArray(f.einkauf) ? f.einkauf : [] };
      schreiben("kb-plan", familie.plan);
      schreiben("kb-einkauf-familie", familie.einkauf);
      if (einstellungen.liste === "familie") {
        if (einkaufMeine === null) einkaufMeine = einkauf;
        einkauf = kopie(familie.einkauf);
      }
    }
    return vorher !== JSON.stringify([familie, kommentare]);
  }

  /* ---------- Zutaten eines Rezepts auf die Einkaufsliste ---------- */
  function vorratSchluessel() {
    var ids = {}, namen = [];
    vorrat.forEach(function (name) {
      var a = preisEintrag({ n: name, m: 1 });
      if (a) ids[a.id] = true;
      if (norm(name).length >= 3) namen.push(norm(name));
    });
    return { ids: ids, namen: namen };
  }
  function imVorrat(z, s) {
    var a = preisEintrag({ n: z.name, e: z.einheit, m: typeof z.menge === "number" ? z.menge : 1 });
    if (a && s.ids[a.id]) return true;
    var name = norm(String(z.name || "").replace(/\s*\([^)]*\)/g, ""));
    return s.namen.some(function (n) { return name.indexOf(n) !== -1; });
  }
  function aufListe(r, portionen, haken) {
    var f = portionen / (+r.portionen || 1) * (zustand.form[r.id] || 1);
    var s = vorratSchluessel(), posten = [], ausgelassen = 0, da = 0;
    alleZutaten(r).forEach(function (z, i) {
      if (haken && haken[i]) { ausgelassen++; return; }
      var hat = imVorrat(z, s);
      if (hat) da++;
      posten.push({ t: zutatZeile(z, f), ok: hat, m: typeof z.menge === "number" ? z.menge * f : null, e: z.einheit || "", n: z.name || "" });
    });
    einkauf = einkauf.filter(function (e) { return e.id !== r.id; });
    if (posten.length) einkauf.push({ id: r.id, titel: r.titel, portionen: portionen, posten: posten });
    return { zahl: posten.length, ausgelassen: ausgelassen, da: da };
  }
  function mengenFaktor(r) {
    return (zustand.portionen[r.id] || +r.portionen || 1) / (+r.portionen || 1) * (zustand.form[r.id] || 1);
  }

