  /* ---------- Zutaten für den einzelnen Schritt ----------
     Ordnet jedem Schritt seine Zutaten samt Menge zu.
     Eingebaute Rezepte legen das im Feld "zutaten" eines Schritts fest. Bei allen anderen
     wird der Text des Schritts nach den Namen aus der Zutatenliste durchsucht. */

  var SZ_FUELLWOERTER = ["type", "groesse", "grosse", "frisch", "gemahlen", "gehackt", "etwas", "prise", "prisen", "dose", "packung", "paeckchen", "packchen", "wurfel", "stuck", "rolle", "bund", "fur", "zum", "zur", "und", "oder", "der", "die", "das", "den", "dem", "mit", "aus", "ohne", "nach", "ein", "eine", "einen", "edelsuss", "rosenscharf"];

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
    return m ? szWoerter(m[1]).filter(function (w) { return SZ_FUELLWOERTER.indexOf(w) < 0; }).map(szStamm) : [];
  }

  /* Wie gut passt die Zutat zum Text? 2: Wort steht so da, 1: nur als Teil („Mehl“ für „Weizenmehl“) */
  function szTreffer(zutat, staemme) {
    var beste = 0;
    szKernwoerter(zutat.name).forEach(function (teil) {
      /* Das letzte Wort trägt die Bedeutung: „rote Zwiebeln“ findet „Zwiebel“, aber nicht „rote Linsen“ */
      var kern = szStamm(teil[teil.length - 1]);
      var ohneTeil = kern.replace(/(zeh|schot|knoll|stang|zweig|blatt|nuss?|extrakt|rollch|flock|filet)$/, "");
      if (staemme.indexOf(kern) >= 0 || (ohneTeil !== kern && ohneTeil.length > 3 && staemme.indexOf(szStamm(ohneTeil)) >= 0) || (/^eier?$/.test(teil[teil.length - 1]) && staemme.some(function (s) { return /^eier?$/.test(s); }))) beste = 2;
      else if (!beste && staemme.some(function (s) { return (s.length >= 4 || s === "ol" || s === "hef") && kern.length > s.length && kern.slice(-s.length) === s; })) beste = 1;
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

  /* Zutatengruppen wie „Für den Poolish“ oder „Zum Bestreichen“, mit dem Wort, an dem ein Schritt sie erkennt */
  var SZ_KEIN_ERGEBNIS = /^(topf|pfanne|form|blech|schussel|ofen|backofen|arbeitsflache|servieren|garnieren|deko|dekoration|zutaten)$/;
  function szGruppen(r) {
    var nr = 0;
    return gruppen(r).map(function (g) {
      var name = String(g.gruppe || "").replace(/\([^)]*\)/g, " ").replace(/:\s*$/, "").trim(), zweck = /^(?:zum|zur)\s/i.test(name);
      var kern = name.replace(/^(?:zutaten\s+)?(?:für|zum|zur)\s+/i, "").replace(/^(?:den|die|das|dem|der|einen|eine|ein)\s+/i, "");
      var woerter = kern.split(/,|\s+und\s+|\s+oder\s+|\s*[&\/+]\s*/).map(function (teil) {
        var w = teil.trim().split(/[\s-]+/).pop(), n = norm(w);
        return n.length > 2 && !/\d/.test(n) ? { wort: w, stamm: szStamm(n), ergebnis: !zweck && !SZ_KEIN_ERGEBNIS.test(n) } : null;
      }).filter(Boolean);
      var von = nr;
      nr += liste(g).length;
      return { woerter: woerter, zweck: zweck, von: von, bis: nr, letzter: 0 };
    });
  }
  /* 0: Gruppe kommt im Schritt nicht vor, 1: nur genannt („den Poolish dazugeben“), 2: ist die Aufgabe („Für den Poolish …“) */
  function szGruppeImText(g, titel, text) {
    var beste = 0;
    g.woerter.forEach(function (w) {
      var wort = "[a-z]*" + w.stamm + "(?:en|er|es|e|n|s)?\\b";
      if (new RegExp("\\b" + wort).test(titel + " " + text)) beste = Math.max(beste, 1);
      if (new RegExp("\\bfur\\s+(?:(?:den|die|das|einen|eine|ein)\\s+)?(?:[a-z]+\\s+)?" + wort).test(titel + ". " + text) ||
          new RegExp("\\b" + w.stamm + "(?:en|s|n)?-?zutaten\\b").test(text) || (g.zweck && beste)) beste = 2;
      if (beste === 1 && !g.letzter && new RegExp("\\b" + wort).test(titel)) beste = 2;
    });
    return beste;
  }

  var SZ_GEWUERZ = /salz|pfeffer|paprika(?:pulver)?$|paprikapulver|kreuzkummel|kummel|curry|chili(?!schote)|muskat|zimt|kurkuma|koriander|oregano|thymian|majoran|bohnenkraut|senfkorner|lorbeer|nelke|kardamom|ingwerpulver|knoblauchpulver|zwiebelpulver|bruhe \(pulver|bruhpulver|garam masala/;
  var SZ_KRAUT = /petersilie|schnittlauch|basilikum|oregano|thymian|rosmarin|majoran|minze|dill|koriander|salbei|kerbel|estragon|kresse/;

  function szAutomatisch(r) {
    var zutaten = alleZutaten(r), schritte = schritteVon(r), benutzt = {}, alleGruppen = szGruppen(r), gruppeVon = [];
    alleGruppen.forEach(function (g, n) { for (var i = g.von; i < g.bis; i++) gruppeVon[i] = n; });
    var nummern = zutaten.map(function (z, i) { return i; }), ergebnisse = [];
    var funde = schritte.map(function (s, schrittNr) {
      var text = (s.titel || "") + ". " + (s.text || ""), klar = norm(text), staemme = szWoerter(text).map(szStamm);
      var genannt = alleGruppen.map(function (g) { return szGruppeImText(g, norm(s.titel || ""), norm(s.text || "")); });
      function stufe(i) { return genannt[gruppeVon[i]]; }
      var aufgabe = genannt.some(function (n) { return n === 2; });
      /* „bemehlte Arbeitsfläche“ meint nur eine Zutat wie „Mehl zum Arbeiten“, nie das Mehl für den Teig */
      var bemehlt = /\bbemehl/.test(klar);
      function zusatz(i) {
        return (bemehlt && /mehl/.test(norm(zutaten[i].name))) || szZusatzwoerter(zutaten[i].name).some(function (w) {
          return staemme.some(function (s) { return s === w || (w.length > 4 && s.indexOf(w) === 0); });
        });
      }
      function hatZusatz(i) { return szZusatzwoerter(zutaten[i].name).length > 0; }
      var passt = zutaten.map(function (z, i) { return szTreffer(z, staemme) || (bemehlt && hatZusatz(i) && zusatz(i) ? 2 : 0); });
      /* Wie viele Zutaten einer Gruppe der Schritt nennt: entscheidet, wenn zwei Gruppen das Gleiche enthalten */
      var anteil = alleGruppen.map(function (g) {
        return nummern.slice(g.von, g.bis).filter(function (i) { return passt[i]; }).length / Math.max(1, g.bis - g.von);
      });
      var hier = nummern.filter(function (i) {
        if (!passt[i]) return false;
        var gleiche = nummern.filter(function (j) { return j !== i && passt[j] && szGleichesWort(zutaten[i], zutaten[j]); });
        if (!gleiche.length) return true;
        /* Zuerst zählt die Gruppe, um die es im Schritt geht */
        if (aufgabe) {
          if (stufe(i) !== 2 && gleiche.some(function (j) { return stufe(j) === 2; }) && !(hatZusatz(i) && zusatz(i))) return false;
          if (stufe(i) === 2) gleiche = gleiche.filter(function (j) { return stufe(j) === 2; });
        }
        /* „Mehl zum Arbeiten“ tritt zurück, wenn das Arbeiten gar nicht vorkommt */
        if (hatZusatz(i) && !zusatz(i) && gleiche.some(function (j) { return (!hatZusatz(j) && !benutzt[j]) || zusatz(j); })) return false;
        /* Ist das Mehl für den Teig schon verbraucht, meint „Mehl“ später das zum Arbeiten */
        if (!hatZusatz(i) && benutzt[i] && passt[i] === 1 && gleiche.some(function (j) { return hatZusatz(j) && passt[j] === 2; })) return false;
        gleiche = gleiche.filter(function (j) { return !hatZusatz(j) || zusatz(j); });
        if (passt[i] === 1 && gleiche.some(function (j) { return passt[j] === 2; })) return false;
        gleiche = gleiche.filter(function (j) { return szGleichesWort(zutaten[i], zutaten[j], true); });
        if (!gleiche.length) return true;
        /* „Butter zum Braten“ und „Butter zum Karamellisieren“: der Zusatz entscheidet, sonst die noch nicht benutzte */
        if (gleiche.concat(i).some(zusatz)) return zusatz(i);
        if (!hatZusatz(i) && gleiche.every(hatZusatz)) return true;
        function vorrang(j) { return (benutzt[j] ? 0 : 10) + anteil[gruppeVon[j]]; }
        var meiner = vorrang(i);
        return gleiche.every(function (j) { return gruppeVon[j] === gruppeVon[i] || vorrang(j) < meiner || (vorrang(j) === meiner && j > i); });
      });

      /* „alle Zutaten“, „die übrigen Zutaten“, „Teigzutaten“: gemeint ist die Gruppe des Schritts, nicht das ganze Rezept */
      var sammel = /\b(alle|samtliche|ubrigen|restlichen|anderen)\s+(?:[a-z]+\s+)?([a-z-]*)zutaten\b/.exec(klar);
      function gruppenMit(test) { return alleGruppen.map(function (g, n) { return n; }).filter(function (n) { return test(alleGruppen[n], n); }); }
      function dazu(gruppenNr, alles) {
        nummern.forEach(function (i) {
          /* „Butter zum Braten“ gehört nicht zu „alle Zutaten“, wenn ein anderer Schritt sie braucht */
          if (hatZusatz(i) && !zusatz(i) && schritte.some(function (x, n) { return n !== schrittNr && szTreffer(zutaten[i], szWoerter(x.text || "").map(szStamm)); })) return;
          if (gruppenNr.indexOf(gruppeVon[i]) >= 0 && hier.indexOf(i) < 0 && (alles || !benutzt[i])) hier.push(i);
        });
      }
      if (sammel) {
        var ziel = gruppenMit(function (g, n) { return genannt[n] === 2; });
        if (!ziel.length) ziel = gruppenMit(function (g, n) { return genannt[n] === 1 && !g.letzter; });
        if (!ziel.length) ziel = gruppenMit(function (g) { return hier.some(function (i) { return i >= g.von && i < g.bis; }); }).slice(0, 1);
        if (!ziel.length) ziel = gruppenMit(function (g) { return !g.letzter; });
        var rest = !/^(alle|samtliche)$/.test(sammel[1]);
        if (!rest) hier = hier.filter(function (i) { return ziel.indexOf(gruppeVon[i]) >= 0; });
        dazu(ziel, !rest);
      } else {
        /* „Die Füllung verrühren“, ohne eine Zutat zu nennen: dann die ganze Gruppe */
        dazu(gruppenMit(function (g, n) {
          return genannt[n] && !g.letzter && g.woerter.some(function (w) { return w.ergebnis; }) &&
            !hier.some(function (i) { return i >= g.von && i < g.bis; });
        }));
      }
      /* „Gewürze“ und „würzen“ ohne einzelne Namen, ebenso „Kräuter“ */
      [[/\b(?:gewurze?n?|wurzen)\b/, SZ_GEWUERZ], [/\bkrautern?\b/, SZ_KRAUT]].forEach(function (art) {
        if (!art[0].test(klar)) return;
        function istArt(i) { return art[1].test(norm(zutaten[i].name)) && !/frische? paprika|^(?:rote |grune |gelbe )*paprika/.test(norm(zutaten[i].name)); }
        if (/wurzen/.test(String(art[0].exec(klar)[0])) && hier.some(istArt)) return;
        var ziel = gruppenMit(function (g, n) { return genannt[n] === 2; });
        if (!ziel.length) ziel = gruppenMit(function (g) { return hier.some(function (i) { return i >= g.von && i < g.bis; }); });
        if (!ziel.length) ziel = gruppenMit(function (g) { return g.letzter === schrittNr; });
        nummern.forEach(function (i) { if (istArt(i) && !benutzt[i] && hier.indexOf(i) < 0 && ziel.indexOf(gruppeVon[i]) >= 0) hier.push(i); });
      });
      hier.sort(function (a, b) { return a - b; });

      /* Fertiges aus früheren Schritten, zum Beispiel der Poolish für den Hauptteig */
      var fertig = [];
      alleGruppen.forEach(function (g, n) {
        if (!g.letzter || genannt[n] !== 1 || hier.some(function (i) { return i >= g.von && i < g.bis; })) return;
        g.woerter.forEach(function (w) {
          if (w.ergebnis && new RegExp("\\b[a-z]*" + w.stamm + "(?:en|er|es|e|n|s)?\\b").test(klar)) fertig.push({ name: w.wort, aus: g.letzter });
        });
      });
      /* „mit Roggenmehl bestäuben“: nur ein wenig, die Menge aus der Liste ist schon im Teig */
      var etwas = {};
      if (/\bbe(?:staub|streu|puder)/.test(klar)) hier.forEach(function (i) { etwas[i] = benutzt[i] && /mehl|starke|grie/.test(norm(zutaten[i].name)); });
      ergebnisse.push(hier.length || fertig.length > 1 ? fertig : []);
      hier.forEach(function (i) { benutzt[i] = true; alleGruppen[gruppeVon[i]].letzter = schrittNr + 1; });
      return hier.map(function (i) { return { i: i, etwas: etwas[i], genau: szMengeImText(zutaten[i], s.text || "") }; });
    });
    return funde.map(function (hier, n) {
      return hier.map(function (f) {
        var z = zutaten[f.i], zeile = { menge: z.menge, einheit: z.einheit, name: z.name };
        if (f.etwas && f.genau === null) return { menge: "etwas", name: z.name };
        if (f.genau !== null) { zeile.menge = f.genau; return zeile; }
        var alle = [];
        funde.forEach(function (x) { x.forEach(function (y) { if (y.i === f.i && !y.etwas) alle.push(y); }); });
        if (alle.length < 2 || z.menge == null || z.menge === "") return zeile;
        var ohne = alle.filter(function (y) { return y.genau === null; });
        if (ohne.length === 1 && typeof z.menge === "number") {
          var rest = z.menge - alle.reduce(function (n, y) { return n + (y.genau || 0); }, 0);
          if (rest > 0) { zeile.menge = Math.round(rest * 1000) / 1000; return zeile; }
        }
        zeile.notiz = "insgesamt, für mehrere Schritte";
        return zeile;
      }).concat(ergebnisse[n]);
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
