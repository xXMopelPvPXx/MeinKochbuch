  /* ---------- Hintergrund sparsam zeichnen ----------
     Die fünf Farbflächen werden auf eine winzige Zeichenfläche gemalt und vom Gerät weich
     hochgezogen. Das sieht aus wie vorher, kostet Handys aber nur einen Bruchteil der Arbeit,
     weil nicht mehr fünf bildschirmgroße Ebenen übereinander bewegt werden. */
  (function () {
    var huelle = document.querySelector(".kb .hintergrund");
    if (!huelle || !window.requestAnimationFrame) return;
    var flaeche = document.createElement("canvas"), stift = flaeche.getContext && flaeche.getContext("2d");
    if (!stift) return;
    var ORBS = [
      { g: 64, l: -20, t: -24, d: 24, k: [[0, 0, 1], [30, 10, 1.16], [12, 38, 0.9], [42, 24, 1.1]] },
      { g: 58, r: -18, t: -12, d: 29, k: [[0, 0, 1.05], [-34, 18, 0.88], [-14, 44, 1.18], [-44, 8, 1]] },
      { g: 62, l: 18, b: -32, d: 34, k: [[0, 0, 1], [-26, -30, 1.14], [22, -44, 0.92], [-8, -18, 1.08]] },
      { g: 46, l: -14, b: -10, d: 27, k: [[0, 0, 0.95], [36, -26, 1.2], [58, -6, 1], [24, -40, 1.12]] },
      { g: 42, r: 4, b: 2, d: 22, k: [[0, 0, 1.1], [-30, -34, 0.9], [-52, -10, 1.2], [-18, -46, 1]] }
    ];
    var TEILER = 8, farben = [], breite = 0, hoehe = 0, bild = 0, letzterStand = "", start = performance.now(), pause = 0;
    function farbenLesen() {
      var stil = getComputedStyle(huelle), neu = [];
      for (var i = 1; i <= 5; i++) {
        var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(stil.getPropertyValue("--orb-" + i).trim());
        if (!m) return false;
        neu.push(parseInt(m[1], 16) + "," + parseInt(m[2], 16) + "," + parseInt(m[3], 16));
      }
      farben = neu;
      return true;
    }
    function zeichnen(sekunden) {
      var W = window.innerWidth, H = window.innerHeight, vmax = Math.max(W, H) / 100, s = 1 / TEILER;
      if (W !== breite || H !== hoehe) {
        breite = W; hoehe = H;
        flaeche.width = Math.max(8, Math.ceil(W * s));
        flaeche.height = Math.max(8, Math.ceil(H * s));
      }
      stift.clearRect(0, 0, flaeche.width, flaeche.height);
      ORBS.forEach(function (o, i) {
        var lauf = (sekunden / o.d) % 2, p = lauf > 1 ? 2 - lauf : lauf;          // hin und zurück
        var n = Math.min(2, Math.floor(p * 3)), u = p * 3 - n;
        u = u * u * (3 - 2 * u);                                                  // weich anfahren und abbremsen
        var a = o.k[n], b = o.k[n + 1];
        var dx = (a[0] + (b[0] - a[0]) * u) * W / 100, dy = (a[1] + (b[1] - a[1]) * u) * H / 100, groesse = a[2] + (b[2] - a[2]) * u;
        var halb = o.g * vmax / 2;
        var x = (o.l !== undefined ? o.l * vmax + halb : W - o.r * vmax - halb) + dx;
        var y = (o.t !== undefined ? o.t * vmax + halb : H - o.b * vmax - halb) + dy;
        var verlauf = stift.createRadialGradient(x * s, y * s, 0, x * s, y * s, halb * groesse * s);
        verlauf.addColorStop(0, "rgba(" + farben[i] + ",1)");
        verlauf.addColorStop(1, "rgba(" + farben[i] + ",0)");
        stift.fillStyle = verlauf;
        stift.fillRect(0, 0, flaeche.width, flaeche.height);
      });
    }
    if (!farbenLesen()) return;
    flaeche.setAttribute("aria-hidden", "true");
    huelle.appendChild(flaeche);
    huelle.classList.add("gemalt");
    function schritt(jetzt) {
      requestAnimationFrame(schritt);
      bild++;
      if (bild % 2) return;                                    // etwa 30 Bilder pro Sekunde genügen
      /* Hinter einem offenen Fenster und während einer Verwandlung steht der Hintergrund still:
         Jede Bewegung darunter müsste sonst der ganze Weichzeichner darüber neu berechnen. */
      if (!overlay.hidden || wurzelEl.classList.contains("in-bewegung")) { pause = pause || jetzt; return; }
      if (pause) { start += jetzt - pause; pause = 0; }
      if (bild % 60 === 0) farbenLesen();                      // Wechsel zwischen hell und dunkel mitbekommen
      var ruhig = document.documentElement.classList.contains("kb-ruhig") || !!document.querySelector(".kb.kb-ruhig");
      var stand = ruhig ? farben.join("|") + window.innerWidth + "x" + window.innerHeight : "";
      if (ruhig && stand === letzterStand) return;             // steht der Hintergrund still, nur bei Änderungen neu malen
      letzterStand = stand;
      zeichnen(ruhig ? 0 : (jetzt - start) / 1000);
    }
    requestAnimationFrame(schritt);
  })();

  if (einstellungen.liste === "familie") { einkaufMeine = einkauf; einkauf = kopie(familie.einkauf); }
  overlay.addEventListener("input", umrechnerNeu);
  overlay.addEventListener("change", umrechnerNeu);
  /* Eingebaute Rezepte in Kurzform (z = Zutaten, s = Schritte als Text) in die übliche Form bringen */
  EINGEBAUT.forEach(function (r) {
    if (typeof r.z === "string" && !r.zutaten) r.zutaten = zutatenParsen(r.z);
    if (typeof r.s === "string" && !r.schritte) r.schritte = schritteParsen(r.s);
    if (typeof r.f === "string") szKurzform(r, r.f);
    delete r.z;
    delete r.s;
    delete r.f;
    if (r.sally) {
      r.quelle = "Nach einem Rezept von Sallys Welt, Zubereitung in eigenen Worten.";
      r.quelleUrl = "https://sallys-blog.de/rezepte/" + r.sally;
      if (!r.hinzugefuegt) r.hinzugefuegt = "2026-11-17";
      delete r.sally;
    }
  });
  timerHolen();
  route();
