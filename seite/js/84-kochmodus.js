  /* ---------- Großansicht und Kochmodus ---------- */
  var overlay = document.getElementById("kb-overlay");
  var koch = { i: 0, wach: false };
  var glasUhr = 0;
  function overlayAuf(klasse, html) {
    var neu = overlay.hidden;
    clearTimeout(glasUhr);
    overlay.className = "overlay " + klasse + (neu ? " glas-spaet" + (verwandelt ? "" : " kommt") : "");
    /* Der Weichzeichner hinter dem Fenster ist teuer: Er kommt erst dazu, wenn alles steht */
    if (neu) glasUhr = setTimeout(function () { overlay.classList.remove("glas-spaet"); }, bewegt() ? (verwandelt ? 640 : 440) : 0);
    overlay.innerHTML = html;
    overlay.hidden = false;
    document.documentElement.style.overflow = "hidden";
    var f = overlay.querySelector("[data-fokus]");
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
  }
  /* Das Fenster ist sofort zu; nur ein Abbild davon blendet noch kurz aus */
  function overlayAusblenden() {
    if (!bewegt() || verwandelt) return;
    var bild = overlay.cloneNode(true);
    bild.removeAttribute("id");
    Array.prototype.forEach.call(bild.querySelectorAll("[id], [data-aktion], [data-timer], [data-zu]"), function (el) {
      ["id", "data-aktion", "data-timer", "data-zu"].forEach(function (name) { el.removeAttribute(name); });
    });
    bild.className = overlay.className.replace(" glas-spaet", "").replace(" kommt", "") + " geht";
    if (bild.firstElementChild) bild.firstElementChild.classList.remove("blaettert");
    bild.setAttribute("aria-hidden", "true");
    bild.inert = true;
    overlay.parentNode.insertBefore(bild, overlay);
    bild.scrollTop = overlay.scrollTop;
    setTimeout(function () { bild.remove(); }, 220);
  }
  function overlayZu() {
    if (overlay.hidden) return;
    vorlesen("");
    overlayAusblenden();
    overlay.hidden = true;
    overlay.innerHTML = "";
    document.documentElement.style.overflow = "";
    if (koch.wach) { koch.wach = false; wachAus(); }
  }
  /* Kochmodus und Timer unten sind dasselbe Ding: Das Fenster schrumpft beim Schließen
     in den Timer und wächst beim Antippen wieder daraus hervor. */
  var verwandelt = false;
  function mitTimerVerwandeln(auf, tun) {
    var kochVorher = overlay.querySelector(".koch");
    if (!document.startViewTransition || !bewegt() || !pille || pille.hidden || auf !== overlay.hidden || (!auf && !kochVorher)) { tun(); return; }
    var art = auf ? "timer-auf" : "timer-zu", neu = null;
    wurzelEl.classList.add("verwandlung", art);
    if (!auf) { pille.style.viewTransitionName = "none"; kochVorher.style.viewTransitionName = "kb-timer"; }
    var getan = false;
    function machen() {
      if (getan) return;
      getan = true;
      verwandelt = true;
      try { tun(); } finally { verwandelt = false; }
      neu = overlay.querySelector(".koch");
      pille.style.viewTransitionName = neu ? "none" : "";
      if (neu) neu.style.viewTransitionName = "kb-timer";
    }
    verwandlungStarten(machen, function () {
      wurzelEl.classList.remove("verwandlung", art);
      pille.style.viewTransitionName = "";
      if (neu) neu.style.viewTransitionName = "";
    });
  }
  /* Startet den Übergang und räumt danach auf, auch wenn der Browser ihn überspringt */
  var laufend = null;
  function verwandlungStarten(machen, raeumen) {
    if (laufend) laufend();                                     // ein neuer Tipp beendet den vorigen Übergang sofort
    wurzelEl.classList.add("in-bewegung");
    var t = document.startViewTransition(machen), fertig = false;
    function ende() {
      if (fertig) return;
      fertig = true;
      if (laufend === abbrechen) laufend = null;
      if (!laufend) wurzelEl.classList.remove("in-bewegung");
      raeumen();
    }
    function abbrechen() { machen(); t.skipTransition(); ende(); }
    laufend = abbrechen;
    t.ready.catch(function () {});
    t.finished.then(ende, ende);
  }
  function kochSchliessen() { mitTimerVerwandeln(false, overlayZu); }
  function kochOeffnen(i) {
    koch.i = i;
    renderKoch();
    if ("wakeLock" in navigator && !wach.gewuenscht) {
      try {
        wachHolen().then(function (ok) {
          if (ok) { wach.gewuenscht = true; koch.wach = true; }
          wachAnzeigen();
        });
      } catch (e) {}
    }
  }
  function kochZeile(z, nr) {
    return '<li style="--nr:' + nr + '"><b>' + esc(z.menge) + '</b><span>' + esc(z.name) + (z.notiz ? '<small>' + esc(z.notiz) + '</small>' : '') + '</span></li>';
  }
  /* Anhalten und Verlängern neben dem Timer, dazu die laufenden Timer der anderen Schritte */
  function kochTimerNeu() {
    if (overlay.hidden || !overlay.classList.contains("kochmodus")) return;
    var hier = (zustand.aktuell || "") + ":" + koch.i;
    Array.prototype.forEach.call(overlay.querySelectorAll("[data-zu]"), function (b) {
      var t = timer[b.getAttribute("data-zu")], pause = b.getAttribute("data-aktion") === "timer-pause";
      b.hidden = !t || (pause && t.fertig);
      if (pause && t) { var text = t.rest != null ? "Weiter" : "Anhalten"; if (b.textContent !== text) b.textContent = text; }
    });
    var ort = document.getElementById("kb-koch-andere");
    var keys = Object.keys(timer).filter(function (k) { return k !== hier; }), stand = keys.join("|");
    if (!ort) return;
    if (ort.getAttribute("data-stand") !== stand) {
      ort.setAttribute("data-stand", stand);
      ort.innerHTML = keys.map(function (k) {
        return '<button type="button" class="knopf" data-aktion="timer-oeffnen" data-zu-schritt="' + esc(k) + '">' + ICON.uhr + '<b></b><span>' + esc(timer[k].titel) + '</span></button>';
      }).join("");
    }
    Array.prototype.forEach.call(ort.children, function (b) {
      var t = timer[b.getAttribute("data-zu-schritt")];
      b.classList.toggle("fertig", t.fertig);
      b.querySelector("b").textContent = t.fertig ? "Fertig!" : uhrzeit(timerRest(t));
    });
  }
  function renderKoch() {
    var r = aktuellesRezept();
    var s = r ? schritteVon(r) : [];
    if (!s.length) { overlayZu(); return; }
    koch.i = Math.max(0, Math.min(s.length - 1, koch.i));
    var schritt = s[koch.i], minuten = +schritt.timer || zeitAus(schritt.text), letzter = koch.i === s.length - 1;
    var faktor = mengenFaktor(r);
    var quer = !!(window.matchMedia && window.matchMedia("(min-width: 900px) and (orientation: landscape)").matches);
    var zeilen = schrittZutaten(r, faktor)[koch.i];
    var vorher = overlay.querySelector(".koch progress"), von = vorher && koch.gezeigt && koch.gezeigt.id === r.id ? koch.gezeigt.i : -1;
    var blaettert = von >= 0 && von !== koch.i;
    koch.gezeigt = { id: r.id, i: koch.i };
    overlayAuf("kochmodus",
      '<div class="koch' + (quer ? ' mit-zutaten' : '') + (blaettert ? ' blaettert' : '') + (von > koch.i ? ' rueckwaerts' : '') + '" role="dialog" aria-modal="true" aria-label="Kochmodus">' +
        '<header class="koch-kopf"><div><p class="koch-rezept">' + esc(r.titel) + '</p>' +
          '<p class="koch-zaehler">Schritt ' + (koch.i + 1) + ' von ' + s.length + '</p></div>' +
          '<div class="koch-knoepfe">' + ("speechSynthesis" in window ? '<button type="button" class="knopf" data-aktion="koch-vorlesen" aria-pressed="' + !!zustand.vorlesen + '">' +
            ICON.ton + '<span>Vorlesen</span></button>' : '') +
          '<button type="button" class="knopf" data-aktion="overlay-zu">Schließen</button></div></header>' +
        '<progress max="' + s.length + '" value="' + (koch.i + 1) + '" aria-label="Fortschritt"></progress>' +
        '<aside class="koch-zutaten" aria-label="Zutaten"><h3>Für diesen Schritt</h3>' +
          (zeilen.length ? '<ul class="koch-liste">' + zeilen.map(kochZeile).join("") + '</ul>' : '<p class="koch-leer">Hier kommt nichts Neues dazu.</p>') +
          '<details class="koch-alle"' + (zustand.kochAlle ? ' open' : '') + '><summary>Alle Zutaten</summary><ul>' +
            alleZutaten(r).map(function (z) { return '<li>' + esc(zutatZeile(z, faktor)) + '</li>'; }).join("") + '</ul></details>' +
        '</aside>' +
        '<div class="koch-inhalt">' +
          '<div class="koch-andere" id="kb-koch-andere"></div>' +
          '<h2 tabindex="-1" data-fokus>' + esc(schritt.titel || ("Schritt " + (koch.i + 1))) + '</h2>' +
          (bildOk({ bild: schritt.bild }) ? '<img class="koch-bild" src="' + esc(schritt.bild) + '" alt="">' : '') +
          '<p class="koch-text">' + esc(schritt.text || "") + '</p>' +
          (Math.abs(faktor - 1) > 1e-9 && textNenntMengen(schritt.text) ? '<p class="koch-hinweis">Mengen in diesem Text gelten für das Originalrezept mit ' + (+r.portionen || 1) + (+r.portionen === 1 ? ' Portion' : ' Portionen') + '.</p>' : '') +
          (minuten > 0 ? '<div class="koch-timer"><button type="button" class="knopf timer" data-timer="' + r.id + ':' + koch.i + '" data-minuten="' + minuten +
            '" data-titel="' + esc(schritt.titel || ("Schritt " + (koch.i + 1))) + '">' + ICON.uhr + '<span class="timer-anzeige"></span></button>' +
            '<button type="button" class="knopf" data-aktion="timer-pause" data-zu="' + r.id + ':' + koch.i + '" hidden></button>' +
            '<button type="button" class="knopf" data-aktion="timer-plus" data-zu="' + r.id + ':' + koch.i + '" hidden>+ 1 Min.</button></div>' : '') +
        '</div>' +
        '<footer class="koch-fuss">' +
          '<button type="button" class="knopf" data-aktion="koch-zurueck"' + (koch.i === 0 ? ' disabled' : '') + '>Zurück</button>' +
          '<button type="button" class="knopf haupt" data-aktion="koch-weiter">' + (letzter ? 'Fertig' : 'Weiter') + '</button>' +
        '</footer>' +
      '</div>');
    if (blaettert && bewegt()) {                               // Der Balken wächst vom letzten Stand weiter
      var balken = overlay.querySelector(".koch progress"), ziel = koch.i + 1, beginn = performance.now();
      balken.value = von + 1;
      requestAnimationFrame(function wachsen(jetzt) {
        var p = Math.max(0, Math.min(1, (jetzt - beginn) / 420));
        balken.value = von + 1 + (ziel - von - 1) * (1 - Math.pow(1 - p, 3));
        if (p < 1 && balken.isConnected) requestAnimationFrame(wachsen);
      });
    }
    var alle = overlay.querySelector(".koch-alle");
    alle.addEventListener("toggle", function () { zustand.kochAlle = alle.open; });
    alleTimerAnzeigen();
    if (zustand.vorlesen) vorlesen((schritt.titel ? schritt.titel + ". " : "") + (schritt.text || ""));
  }
  overlay.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("button") : null;
    if (!el) {
      if (overlay.classList.contains("lichtkasten")) overlayZu();
      return;
    }
    if (el.hasAttribute("data-timer")) { timerUmschalten(el); return; }
    if (el.hasAttribute("data-aktion")) aktion(el.getAttribute("data-aktion"), el);
  });
  document.addEventListener("keydown", function (e) {
    if (overlay.hidden) return;
    if (e.key === "Escape") { kochSchliessen(); return; }
    if (!overlay.classList.contains("kochmodus")) return;
    if (e.key === "ArrowRight") aktion("koch-weiter", null);
    if (e.key === "ArrowLeft" && koch.i > 0) aktion("koch-zurueck", null);
  });

