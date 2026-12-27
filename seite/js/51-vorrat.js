  /* ---------- Vorrat und „Was kann ich kochen?“ ---------- */
  function kochbar() {
    var s = vorratSchluessel(), liste = [];
    REZEPTE.forEach(function (r) {
      var fehlt = [], da = 0;
      alleZutaten(r).forEach(function (z) {
        var a = preisEintrag({ n: z.name, e: z.einheit, m: typeof z.menge === "number" ? z.menge : 1 });
        if (a && (a.vorrat || a.gratis)) return;                       // Grundzutaten gelten als vorhanden
        if (typeof z.menge !== "number" && /,/.test(z.name || "")) return;   // Sammelzeilen wie „Salz, Pfeffer“
        if (imVorrat(z, s)) da++;
        else fehlt.push(String(z.name || "").replace(/\s*\([^)]*\)/g, "").trim());
      });
      if (da) liste.push({ r: r, fehlt: fehlt, da: da, anteil: da / (da + fehlt.length) });
    });
    liste.sort(function (a, b) { return a.fehlt.length - b.fehlt.length || b.anteil - a.anteil || a.r.titel.localeCompare(b.r.titel, "de"); });
    return liste;
  }
  function renderVorrat(animiert) {
    setLd(null);
    document.title = "Vorrat · " + NAME;
    var treffer = vorrat.length ? kochbar().filter(function (x) { return x.anteil >= 0.5; }).slice(0, 18) : [];
    app.innerHTML = '<div class="uebersicht' + (animiert ? ' ansicht-neu' : '') + '">' +
      '<a class="zurueck" href="#">' + ICON.zurueck + 'Rezepte</a>' +
      '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">Vorrat</h1>' +
      '<section class="ek-box"><div class="ek-kopf"><h2>Das habe ich im Haus</h2><span>' + vorrat.length + (vorrat.length === 1 ? ' Zutat' : ' Zutaten') + '</span></div>' +
        '<form class="import-zeile" data-form="vorrat"><label class="sr" for="kb-vorrat-neu">Zutat hinzufügen</label>' +
          '<input id="kb-vorrat-neu" type="text" maxlength="60" autocomplete="off" placeholder="Zum Beispiel Eier, Kartoffeln, Parmesan">' +
          '<button type="submit" class="knopf haupt">' + ICON.plus + '<span>Hinzufügen</span></button></form>' +
        (vorrat.length ? '<ul class="vorrat-liste">' + vorrat.map(function (name, i) {
          return '<li><span>' + esc(name) + '</span><button type="button" class="knopf rund" data-aktion="vorrat-weg" data-wert="' + i + '" aria-label="' + esc(name) + ' entfernen">' + ICON.minus + '</button></li>';
        }).join("") + '</ul>' : '') +
        '<p class="feld-hinweis">Mehrere Zutaten kannst du mit Komma getrennt eingeben. Grundzutaten wie Salz, Öl, Mehl, Zucker und Gewürze gelten immer als vorhanden. Was im Vorrat steht, ist auf der Einkaufsliste gleich abgehakt.</p>' +
      '</section>' +
      '<section class="ek-box"><div class="ek-kopf"><h2>Das kannst du kochen</h2></div>' +
        (treffer.length ? '<ul class="kochbar">' + treffer.map(function (x) {
          return '<li><a class="plan-link" href="#' + esc(x.r.id) + '">' + esc(x.r.titel) + '</a>' +
            '<small>' + (x.fehlt.length ? 'Es fehlt: ' + esc(x.fehlt.slice(0, 4).join(", ")) + (x.fehlt.length > 4 ? ' und ' + (x.fehlt.length - 4) + ' weitere' : '')
                                        : 'Alles im Haus') + '</small></li>';
        }).join("") + '</ul>'
        : '<p class="feld-hinweis">' + (vorrat.length ? 'Zu deinem Vorrat passt noch kein Rezept mindestens zur Hälfte.' : 'Trag ein, was du im Haus hast. Dann stehen hier die Rezepte, für die am wenigsten fehlt.') + '</p>') +
      '</section></div>';
  }

  /* ---------- Sammlungen und weitere Filter ---------- */
  function istVegetarisch(r) {
    return Array.isArray(r.tags) && r.tags.some(function (t) { return /^(vegetarisch|vegan)$/i.test(String(t).trim()); });
  }
  function filterPasst(r, f) {
    if (f === "schnell30") { var g = gesamtZeit(r); return g > 0 && g <= 30; }
    if (f === "veggie") return istVegetarisch(r);
    if (f.indexOf("s:") === 0) return (sammlungen[f.slice(2)] || []).indexOf(r.id) !== -1;
    return null;   // kein Zusatzfilter
  }
  function filterBekannt(f) {
    return f === "schnell30" || f === "veggie" || (f.indexOf("s:") === 0 && !!sammlungen[f.slice(2)]);
  }
  function mehrHtml(r) {
    var tage = "";
    for (var i = 0; i < 7; i++) {
      var d = tagPlus(i);
      tage += '<button type="button" class="knopf chip" data-aktion="plan-dazu" data-wert="' + tagKey(d) + '">' +
        (i === 0 ? 'Heute' : i === 1 ? 'Morgen' : WOCHENTAGE[d.getDay()].slice(0, 2) + ' ' + d.getDate() + '.') + '</button>';
    }
    var namen = Object.keys(sammlungen).sort(function (a, b) { return a.localeCompare(b, "de"); });
    return '<div class="mehr-teil"><h3>In den Wochenplan</h3><div class="reihe">' + tage + '</div></div>' +
      '<div class="mehr-teil"><h3>Sammlungen</h3><div class="reihe">' + namen.map(function (n) {
        return '<button type="button" class="knopf chip" data-aktion="sammlung" data-wert="' + esc(n) + '" aria-pressed="' + (sammlungen[n].indexOf(r.id) !== -1) + '">' + esc(n) + '</button>';
      }).join("") + '</div>' +
      '<form class="import-zeile" data-form="sammlung"><label class="sr" for="kb-sammlung-neu">Neue Sammlung</label>' +
        '<input id="kb-sammlung-neu" type="text" maxlength="40" autocomplete="off" placeholder="Neue Sammlung, zum Beispiel Weihnachten">' +
        '<button type="submit" class="knopf">' + ICON.plus + '<span>Anlegen</span></button></form></div>' +
      '<div class="mehr-teil"><div class="reihe">' +
        '<button type="button" class="knopf" data-aktion="umrechner">' + ICON.umrechnen + '<span>Backform und Einheiten umrechnen</span></button>' +
        '<button type="button" class="knopf" data-aktion="rezept-kopie">' + ICON.kopieren + '<span>Als Kopie anlegen</span></button>' +
      '</div></div>';
  }

  /* ---------- Nährwerte (grobe Schätzung je Portion) ----------
     Je Artikel: Kilokalorien und Eiweiß pro 100 g oder 100 ml, bei Stückware zusätzlich das Gewicht eines Stücks. */
  var NAEHR = {
    butter: [741, 0.7], butterschmalz: [880, 0.3], milch: [65, 3.4], buttermilch: [37, 3.5], sahne: [300, 2.4], schmand: [240, 2.6],
    "creme-fraiche": [290, 2.4], quark: [70, 12], joghurt: [62, 3.5], skyr: [63, 11], frischkaese: [250, 5.5], mozzarella: [250, 18],
    parmesan: [400, 33], gouda: [350, 24], reibekaese: [350, 25], schafskaese: [240, 16], kashkaval: [350, 25], eier: [150, 12.5, 55],
    mayonnaise: [700, 1], mehl: [345, 10], mehl550: [345, 11], paniermehl: [360, 11], panko: [370, 11], semola: [350, 12],
    zucker: [400, 0], rohrzucker: [395, 0], gelierzucker: [395, 0], puderzucker: [400, 0], vanillezucker: [400, 0], honig: [320, 0.4],
    staerke: [350, 0.4], tomatenmark: [85, 4.5], dosentomaten: [22, 1.1], pesto: [300, 4], mais: [80, 2.6], kidneybohnen: [105, 7.5],
    linsen: [310, 23], gnocchi: [150, 3.5], spaghetti: [355, 12.5], sushireis: [350, 7], sojasosse: [60, 8], gochujang: [220, 5],
    sesamoel: [820, 0], sesam: [590, 18], "sesam-schwarz": [590, 18], ketchup: [100, 1.2], senf: [90, 6], "senf-suess": [150, 5],
    olivenoel: [820, 0], sonnenblumenoel: [820, 0], chilioel: [820, 0], preiselbeeren: [190, 0.3], cornichons: [20, 1, 10], rum: [230, 0],
    weisswein: [70, 0], kirschsaft: [55, 0.3], rosinen: [300, 2.5], apfelmus: [75, 0.3], blaetterteig: [385, 5.5, 275],
    rinderhack: [240, 19], hack: [260, 18], flanksteak: [150, 21], kalbsschnitzel: [110, 21], lachs: [200, 20],
    zwiebeln: [40, 1.2], "rote-zwiebeln": [40, 1.2], fruehlingszwiebeln: [30, 1.8, 15], knoblauch: [140, 6], kartoffeln: [75, 2],
    karotten: [40, 1], staudensellerie: [17, 1], champignons: [22, 3], zucchini: [20, 1.5], paprika: [30, 1], spitzpaprika: [30, 1],
    blumenkohl: [25, 2, 800], gurke: [14, 0.7, 400], avocado: [160, 2, 150], spargel: [18, 2], tomaten: [18, 0.9], ingwer: [80, 1.8],
    mango: [60, 0.6, 300], ananas: [55, 0.5, 700], aepfel: [55, 0.3], kirschen: [60, 0.9], erdbeeren: [33, 0.8],
    johannisbeeren: [45, 1.1], himbeeren: [35, 1.2], blaubeeren: [45, 0.7]
  };
  function naehrwerte(r) {
    var kcal = 0, eiweiss = 0, gezaehlt = 0, alle = 0;
    gruppen(r).forEach(function (g) {
      if (/frittier|ausbacken|lauge/i.test(g.gruppe || "")) return;
      g.liste.forEach(function (z) {
        if (typeof z.menge !== "number" || /zum (ausbacken|frittieren)/i.test(z.name || "")) return;
        var p = { n: z.name, e: z.einheit, m: z.menge }, a = preisEintrag(p);
        if (a && (a.gratis || /^(salz|meersalz|pfeffer|backpulver|natron|bruehe|rinderbruehe|hefe)$/.test(a.id) || a.kraut)) return;
        alle++;
        var n = a && NAEHR[a.id], m = n ? preisMenge(p, a) : null;
        if (!n || m === null) return;
        var gramm = a.e === "st" ? m * (n[2] || a.st || 0) : m;
        if (!gramm) return;
        gezaehlt++;
        kcal += gramm * n[0] / 100;
        eiweiss += gramm * n[1] / 100;
      });
    });
    var port = +r.portionen || 1;
    if (!alle || gezaehlt / alle < 0.7 || kcal / port < 20) return null;
    return { kcal: Math.round(kcal / port / 10) * 10, eiweiss: Math.round(eiweiss / port) };
  }

