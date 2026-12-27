  /* ---------- Zutaten für den einzelnen Schritt ----------
     Ordnet jedem Schritt seine Zutaten samt Menge zu.
     Eingebaute Rezepte legen das im Feld "zutaten" eines Schritts fest. Bei allen anderen
     wird der Text des Schritts nach den Namen aus der Zutatenliste durchsucht. */

  var SZ_FUELLWOERTER = ["type", "groesse", "grosse", "frisch", "gemahlen", "gehackt", "etwas", "prise", "prisen", "dose", "packung", "paeckchen", "packchen", "wurfel", "stuck", "rolle", "bund", "fur", "zum", "zur", "und", "oder", "der", "die", "das", "den", "dem", "mit", "aus", "ohne", "nach", "ein", "eine", "einen"];

  function szStamm(wort) {
    var kurz = wort.replace(/(en|er|e|n|s)$/, "");
    return kurz.length >= 3 ? kurz : wort;
  }
  function szWoerter(text) {
    return norm(text).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 1 && !/^\d/.test(w); });
  }
  /* Der eigentliche Name steht vor Klammer, Komma und Zusätzen wie „zum Braten“ */
  function szKernwoerter(name) {
    var kern = String(name).replace(/\([^)]*\)/g, " ").split(/,|\s(?:zum|zur|für|fürs|aus|in|vom|ohne|mit)\s/i)[0];
    return kern.split(/\soder\s|\sund\s|\//i).map(function (teil) {
      return szWoerter(teil).filter(function (w) { return SZ_FUELLWOERTER.indexOf(w) < 0; });
    }).filter(function (teil) { return teil.length; });
  }
  function szZusatzwoerter(name) {
    var m = /\s(?:zum|zur|für|fürs)\s+(.+)$/i.exec(String(name).replace(/\([^)]*\)/g, " "));
    return m ? szWoerter(m[1]).map(szStamm) : [];
  }

  /* Wie gut passt die Zutat zum Text? 2: Wort steht so da, 1: nur als Teil („Mehl“ für „Weizenmehl“) */
  function szTreffer(zutat, staemme) {
    var beste = 0;
    szKernwoerter(zutat.name).forEach(function (teil) {
      /* Das letzte Wort trägt die Bedeutung: „rote Zwiebeln“ findet „Zwiebel“, aber nicht „rote Linsen“ */
      var kern = szStamm(teil[teil.length - 1]);
      var ohneTeil = kern.replace(/(zeh|schot|knoll|stang|zweig|blatt|blaett)$/, "");
      if (staemme.indexOf(kern) >= 0 || (ohneTeil !== kern && ohneTeil.length > 3 && staemme.indexOf(szStamm(ohneTeil)) >= 0) || (/^eier?$/.test(teil[teil.length - 1]) && staemme.some(function (s) { return /^eier?$/.test(s); }))) beste = 2;
      else if (!beste && staemme.some(function (s) { return (s.length >= 4 || s === "ol") && kern.length > s.length && kern.slice(-s.length) === s; })) beste = 1;
    });
    return beste;
  }
  function szGleichesWort(a, b, genau) {
    return szKernwoerter(a.name).some(function (x) {
      return szKernwoerter(b.name).some(function (y) {
        var s = szStamm(x[x.length - 1]), t = szStamm(y[y.length - 1]);
        return s === t || !genau && (s.slice(-t.length) === t || t.slice(-s.length) === s);
      });
    });
  }

  /* Sucht „250 ml Milch“ im Text und liefert die Menge dieser Zutat für genau diesen Schritt */
  var SZ_EINHEIT = "(kg|g|ml|cl|dl|l|EL|TL)";
  function szMengeImText(zutat, text) {
    if (typeof zutat.menge !== "number") return null;
    var re = new RegExp("(\\d+(?:[.,]\\d+)?)\\s*" + (zutat.einheit ? SZ_EINHEIT + "\\s+" : "") + "(?:[a-zäöüß]+\\s+)?([A-ZÄÖÜ][\\wäöüß-]+)", "g"), m;
    while ((m = re.exec(text))) {
      var einheit = zutat.einheit ? m[2] : "", wort = zutat.einheit ? m[3] : m[2];
      if (einheit.toLowerCase() !== String(zutat.einheit || "").toLowerCase()) continue;
      if (szTreffer(zutat, [szStamm(norm(wort))])) return parseFloat(m[1].replace(",", "."));
    }
    return null;
  }

  function szAutomatisch(r) {
    var zutaten = alleZutaten(r), schritte = schritteVon(r), benutzt = {};
    var funde = schritte.map(function (s) {
      var text = (s.titel || "") + ". " + (s.text || ""), staemme = szWoerter(text).map(szStamm);
      var alles = /\balle\s+Zutaten\b/i.test(text) && !/\bZutaten\s+für\b/i.test(text);
      if (alles) return zutaten.map(function (z, i) { benutzt[i] = true; return { i: i, genau: null }; });
      var passt = zutaten.map(function (z) { return szTreffer(z, staemme); });
      var hier = zutaten.map(function (z, i) { return i; }).filter(function (i) {
        if (!passt[i]) return false;
        var gleiche = zutaten.map(function (z, j) { return j; }).filter(function (j) { return j !== i && passt[j] && szGleichesWort(zutaten[i], zutaten[j]); });
        if (!gleiche.length) return true;
        if (passt[i] === 1 && gleiche.some(function (j) { return passt[j] === 2; })) return false;
        gleiche = gleiche.filter(function (j) { return szGleichesWort(zutaten[i], zutaten[j], true); });
        if (!gleiche.length) return true;
        /* „Butter zum Braten“ und „Butter zum Karamellisieren“: der Zusatz entscheidet, sonst die noch nicht benutzte */
        function zusatz(j) { return szZusatzwoerter(zutaten[j].name).some(function (w) { return staemme.indexOf(w) >= 0; }); }
        if (gleiche.concat(i).some(zusatz)) return zusatz(i);
        var ohneZusatz = gleiche.concat(i).filter(function (j) { return !szZusatzwoerter(zutaten[j].name).length; });
        if (ohneZusatz.length === 1) return ohneZusatz[0] === i;
        return !benutzt[i] || gleiche.every(function (j) { return benutzt[j]; });
      });
      hier.forEach(function (i) { benutzt[i] = true; });
      return hier.map(function (i) { return { i: i, genau: szMengeImText(zutaten[i], s.text || "") }; });
    });
    return funde.map(function (hier) {
      return hier.map(function (f) {
        var z = zutaten[f.i], zeile = { menge: z.menge, einheit: z.einheit, name: z.name };
        if (f.genau !== null) { zeile.menge = f.genau; return zeile; }
        var alle = [];
        funde.forEach(function (x) { x.forEach(function (y) { if (y.i === f.i) alle.push(y); }); });
        if (alle.length < 2 || z.menge == null || z.menge === "") return zeile;
        var ohne = alle.filter(function (y) { return y.genau === null; });
        if (ohne.length === 1 && typeof z.menge === "number") {
          var rest = z.menge - alle.reduce(function (n, y) { return n + (y.genau || 0); }, 0);
          if (rest > 0) { zeile.menge = Math.round(rest * 1000) / 1000; return zeile; }
        }
        zeile.notiz = "insgesamt, für mehrere Schritte";
        return zeile;
      });
    });
  }

  /* Schreibt die Kurzform der eingebauten Rezepte ("1-3, 5*0.5 / Soße@4") als Feld "zutaten" an die Schritte.
     Was schon in einem früheren Schritt ganz verwendet wurde, ist vorbereitet und verweist dorthin. */
  function szKurzform(r, text) {
    var liste = alleZutaten(r), zuerst = {};
    function anzahl(name) { return liste.filter(function (z) { return z.name === name; }).length; }
    text.split("\n").forEach(function (zeile, n) {
      var schritt = schritteVon(r)[n], eintraege = [];
      if (!schritt) return;
      zeile.split(",").forEach(function (teil) {
        var m = /^(\d+)(?:-(\d+)|\*([\d.]+)|=(.+))?$/.exec(teil.trim());
        if (!m) {
          var w = /^([^=@]+)(?:=([^@]+))?(?:@(\d+))?$/.exec(teil.trim());
          if (!w || w[1] === "-") return;
          var frei = { name: w[1] };
          if (w[2]) frei.menge = w[2];
          if (w[3]) frei.aus = +w[3];
          eintraege.push(frei);
          return;
        }
        for (var nr = +m[1]; nr <= +(m[2] || m[1]); nr++) {
          var z = liste[nr - 1], e = { name: z.name };
          if (m[4]) e.menge = m[4];
          else if (anzahl(z.name) > 1) {                       // Name allein wäre nicht eindeutig
            e.menge = typeof z.menge === "number" ? z.menge * +(m[3] || 1) : z.menge || "";
            if (z.einheit) e.einheit = z.einheit;
          } else if (m[3]) e.anteil = +m[3];
          if (zuerst[nr] && !m[4]) e.aus = zuerst[nr];
          else if (!m[3] && !m[4]) zuerst[nr] = n + 1;
          eintraege.push(e);
        }
      });
      schritt.zutaten = eintraege;
    });
  }

  /* Löst die Angaben eines eingebauten Rezepts auf:
     "Zucker"                              ganze Menge aus der Zutatenliste
     { "name": "Milch", "anteil": 0.5 }    ein Teil davon
     { "name": "Salz", "menge": "1 Prise" } eigene Angabe
     { "name": "Eigelbe", "menge": 4, "aus": 2 } in Schritt 2 vorbereitet */
  function szFestgelegt(r, angaben) {
    var zutaten = alleZutaten(r), zeilen = [];
    for (var n = 0; n < angaben.length; n++) {
      var a = typeof angaben[n] === "string" ? { name: angaben[n] } : angaben[n];
      if (!a || !a.name) return null;
      var z = zutaten.filter(function (x) { return norm(x.name).replace(/\s+/g, " ") === norm(a.name).replace(/\s+/g, " "); })[0];
      if (!z && a.menge == null && !a.aus) return null;
      var zeile = { name: a.name, menge: a.menge, einheit: a.einheit, notiz: a.notiz, aus: a.aus };
      if (a.menge == null && z) {
        zeile.einheit = z.einheit;
        zeile.menge = typeof z.menge === "number" ? z.menge * (a.anteil || 1) : z.menge;
      }
      zeilen.push(zeile);
    }
    return zeilen;
  }

  /* Liefert für jeden Schritt eine Liste aus { menge, name, notiz } mit fertig umgerechneter Menge */
  function schrittZutaten(r, faktor) {
    var auto = null;
    return schritteVon(r).map(function (s, i) {
      var zeilen = Array.isArray(s.zutaten) ? szFestgelegt(r, s.zutaten) : null;
      if (!zeilen) zeilen = (auto = auto || szAutomatisch(r))[i];
      return zeilen.map(function (z) {
        return { menge: menge(z, faktor), name: z.name, notiz: z.notiz || (z.aus ? "aus Schritt " + z.aus : ""), vorbereitet: !!z.aus };
      });
    });
  }
  /* Mengen im Fließtext rechnen nicht mit. Steht dort eine, braucht es bei anderer Portionszahl einen Hinweis. */
  function textNenntMengen(text) {
    return /\d\s*(?:kg|g|ml|cl|dl|l|EL|TL)(?=[\s,.)]|$)/.test(text || "");
  }
