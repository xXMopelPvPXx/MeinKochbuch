  /* ---------- Gezeichnete Bilder für Rezepte ohne eigenes Foto ----------
     Eigene Strichzeichnungen im Raster 48 x 48. Flächen mit class="f" bekommen
     einen zarten Farbton. Ein hochgeladenes Foto ersetzt die Zeichnung. */
  var DAMPF = '<path d="M18 15c-2-2 2-4 0-7M24 15c-2-2 2-4 0-7M30 15c-2-2 2-4 0-7"/>';
  var MOTIVE = {
    topf: '<path class="f" d="M10 22h28v10a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7z"/><path d="M7 22h34M10 26H6M38 26h4"/>' + DAMPF,
    pfanne: '<path class="f" d="M5 25h27v3a8 8 0 0 1-8 8H13a8 8 0 0 1-8-8z"/><path d="M32 27h12"/><path d="M11 25c1-3 4-3 5 0 1-4 5-4 6 0 1-3 4-3 5 0"/><path d="M13 17c-2-2 2-4 0-6M22 17c-2-2 2-4 0-6"/>',
    schale: '<path class="f" d="M7 23h34a17 17 0 0 1-34 0z"/><path d="M19 43h10"/><path d="M13 23c0-6 4-9 9-8M21 23c0-7 6-10 11-8M30 23c1-4 4-6 7-5"/>',
    beeren: '<path class="f" d="M7 24h34a17 17 0 0 1-34 0z"/><path d="M19 44h10"/><circle cx="16" cy="19" r="4"/><circle cx="25" cy="17" r="4"/><circle cx="33.5" cy="19.5" r="3.5"/><path d="M25 13c0-2 1-4 3-5"/>',
    dip: '<path class="f" d="M8 26h32a16 16 0 0 1-32 0z"/><path d="M19 45h10"/><path d="M13 26 19 10l8 16"/><path d="M32 26 41 9"/>',
    pasta: '<path class="f" d="M7 25h34a17 17 0 0 1-34 0z"/><path d="M19 45h10"/><path d="M12 25c1-6 6-9 12-9s11 3 12 9M17 25c1-4 3-6 7-6s6 2 7 6M21.5 25c0-2 1-3 2.5-3s2.5 1 2.5 3"/><path d="M40 5 34 15"/>',
    glas: '<rect class="f" x="13" y="15" width="22" height="27" rx="5"/><rect x="15" y="8" width="18" height="7" rx="2"/><rect x="18" y="23" width="12" height="10" rx="1.5"/>',
    stangen: '<path class="f" d="M15 25h18l-2 17H17z"/><path d="M19 25 15 6M24 25V5M29 25l5-18M22 25l-1-15M26.5 25l2-14"/>',
    baellchen: '<circle class="f" cx="17" cy="27" r="5.5"/><circle class="f" cx="31" cy="27" r="5.5"/><circle class="f" cx="24" cy="18" r="5.5"/><path d="M5 33h38M11 33c2 5 7 7 13 7s11-2 13-7"/>',
    blumenkohl: '<path class="f" d="M13 27a6.5 6.5 0 0 1 1.5-12.5 8 8 0 0 1 15-2.5 8 8 0 0 1 5.5 15z"/><path d="M13 27l-4 3c1 6 6 11 15 11s14-5 15-11l-4-3"/><path d="M24 41v-7M17 32l3 4M31 32l-3 4"/><path d="M18 20a3 3 0 0 1 5-1M26 17a3 3 0 0 1 5 1M22 24a3 3 0 0 1 5 0"/>',
    kartoffel: '<ellipse class="f" cx="19" cy="29" rx="11" ry="8" transform="rotate(-18 19 29)"/><ellipse class="f" cx="35" cy="16" rx="7.5" ry="5.5" transform="rotate(20 35 16)"/><path d="M14 28h.01M21 31h.01M23 25h.01M34 15h.01M37 18h.01"/>',
    fleisch: '<path class="f" d="M8 25c-1-7 5-13 13-13 6 0 9 3 13 3 5 0 6 5 4 9-2 5-8 9-16 9S9 31 8 25z"/><path d="M16 22c3-3 8-3 11 0"/><circle cx="37" cy="38" r="5"/><path d="M37 33v10M32 38h10"/>',
    stapel: '<rect class="f" x="9" y="30" width="30" height="6" rx="3"/><rect class="f" x="11" y="24" width="26" height="6" rx="3"/><rect class="f" x="9" y="18" width="30" height="6" rx="3"/><rect x="21" y="13" width="6" height="5" rx="1"/><path d="M5 40h38"/>',
    pizza: '<circle class="f" cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="13"/><circle cx="19" cy="20" r="2"/><circle cx="29" cy="21" r="2"/><circle cx="23" cy="30" r="2"/><path d="M30 29h.01M17 27h.01M24 16h.01"/>',
    baguette: '<g transform="rotate(-30 24 24)"><rect class="f" x="3" y="18" width="42" height="12" rx="6"/><path d="M13 21l4 6M21 21l4 6M29 21l4 6"/></g>',
    tasche: '<path class="f" d="M6 33a18 18 0 0 1 36 0z"/><path d="M4 37h40"/><path d="M11 25l3 2M16 20l2.5 3M24 18v4M32 20l-2.5 3M37 25l-3 2"/><path d="M20 28h8"/>',
    wrap: '<g transform="rotate(-35 24 24)"><rect class="f" x="6" y="16" width="32" height="16" rx="8"/><ellipse cx="33" cy="24" rx="4" ry="8"/><path d="M38 20l4-2M39 24h4M38 28l4 2"/></g>',
    sushi: '<circle class="f" cx="16" cy="30" r="9"/><circle cx="16" cy="30" r="3.5"/><circle class="f" cx="34" cy="32" r="7"/><circle cx="34" cy="32" r="2.5"/><path d="M9 13 40 8M11 18l29-6"/>',
    form: '<path class="f" d="M8 23h32l-3 16H11z"/><path d="M8 26H4M40 26h4"/><path d="M9 23c1-4 4-4 5 0 1-4 4-4 5 0 1-4 4-4 5 0 1-4 4-4 5 0 1-4 4-4 5 0 1-4 4-4 5 0"/><path d="M19 13c-2-2 2-3 0-5M29 13c-2-2 2-3 0-5"/>',
    broetchen: '<path class="f" d="M7 34c0-10 8-17 17-17s17 7 17 17z"/><path d="M5 38h38"/><path d="M17 22l14 8M31 22l-14 8"/>',
    knoedel: '<path class="f" d="M10 34a14 12 0 0 1 28 0z"/><path d="M5 34h38M12 39h24"/><path d="M19 17c-2-2 2-4 0-7M29 17c-2-2 2-4 0-7"/>',
    pudding: '<path class="f" d="M13 34c0-9 2-18 11-18s11 9 11 18z"/><path d="M16.5 23c2 3 4 3 5 0 1 4 4 4 5 0 1 3 3 3 5 0"/><circle cx="24" cy="11.5" r="2.5"/><path d="M6 34h36M12 39h24"/>',
    torte: '<path class="f" d="M8 22h30a2 2 0 0 1 2 2v14H8z"/><path d="M8 30h32M4 38h40"/><path d="M8 22c2-4 5-4 6 0 2-4 5-4 6 0 2-4 5-4 6 0 2-4 5-4 6 0 2-4 5-4 6 0"/><circle cx="23" cy="13" r="2.5"/>',
    muffin: '<path class="f" d="M13 26h22l-3 15H16z"/><path d="M20 26l1 15M28 26l-1 15"/><path d="M12 26c-4-1-3-7 1-7 0-6 6-9 11-9s11 3 11 9c4 0 5 6 1 7"/>',
    teller: '<circle class="f" cx="24" cy="25" r="13"/><circle cx="24" cy="25" r="8"/><path d="M4 9v8c0 2 1 3 2 3v19M8 9v8c0 2-1 3-2 3M6 9v7"/><path d="M43 9c-3 3-3 10-1 13v17"/>'
  };
  MOTIVE.korb = '<path class="f" d="M8 20h32l-3 17.5a3 3 0 0 1-3 2.5H14a3 3 0 0 1-3-2.5z"/><path d="M5 20h38M17 20l5-11M31 20l-5-11M18 27v7M24 27v7M30 27v7"/>';
  MOTIVE.herz = '<path class="f" d="M24 40S7 30 7 18.5A8.5 8.5 0 0 1 24 15a8.5 8.5 0 0 1 17 3.5C41 30 24 40 24 40z"/><path d="M14 18.5c0-2 1.4-3.5 3.4-3.5"/>';
  MOTIVE.lupe = '<circle class="f" cx="21" cy="21" r="12"/><path d="M30 30l11 11M16 21h10"/>';
  /* Leerer Zustand: Zeichnung, ein Satz und bei Bedarf ein Knopf */
  function leerHtml(motiv, text, knopf) {
    return '<div class="leer-bild"><svg class="motiv" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + (MOTIVE[motiv] || MOTIVE.teller) + '</svg>' +
      '<p class="leer">' + text + '</p>' + (knopf || '') + '</div>';
  }
  var MOTIV_NACH_ID = {
    "karamellsauce": "glas", "salzige-karamellsauce": "glas", "tomaten-chutney": "glas", "grissini": "stangen",
    "chili-sin-carne": "topf", "champignon-gnocchi-eintopf": "topf",
    "koefte-airfryer": "baellchen", "koettbullar": "baellchen", "kaese-quarkbaellchen": "baellchen",
    "korean-bbq-blumenkohl": "blumenkohl",
    "parmesan-kartoffeln-airfryer": "kartoffel", "parmesan-kartoffeln-honig-senf": "kartoffel", "kartoffelstampf": "kartoffel",
    "salsa": "dip", "mango-chili-dip": "dip", "sauce-hollandaise": "dip",
    "carne-asada-marinade": "fleisch", "wiener-schnitzel": "fleisch",
    "crepes": "stapel", "pfannkuchen": "stapel", "pfannkuchen-ohne-mehl": "stapel", "herzhafte-pancakes": "stapel",
    "kaiserschmarrn": "pfanne", "pizzateig": "pizza", "kraeuter-knoblauch-baguette": "baguette",
    "tomaten-mozzarella-strudel": "tasche", "apfeltaschen": "tasche", "weizentortillas": "wrap", "sushi-basics": "sushi",
    "lasagne": "form", "crumble": "form", "laugengebaeck": "broetchen", "spaghetti-bolognese": "pasta",
    "dampfnudeln": "knoedel", "germknoedel": "knoedel", "vanillepudding": "pudding", "rote-gruetze": "beeren",
    "ananas-mango-tortenfuellung": "torte", "muffins": "muffin"
  };
  /* Für eigene Rezepte: erst der Titel, dann die Kategorie */
  var MOTIV_NACH_TITEL = [
    [/suppe|eintopf|chili|curry|gulasch|ragout/, "topf"], [/muffin|cupcake/, "muffin"], [/torte|kuchen|brownie/, "torte"],
    [/pizza|flammkuchen/, "pizza"], [/nudel|pasta|spaghetti|penne|tagliatelle/, "pasta"], [/salat|bowl/, "schale"],
    [/pfannkuchen|pancake|crepe|waffel/, "stapel"], [/lasagne|auflauf|gratin|crumble/, "form"], [/sauce|sosse|dip|pesto|salsa/, "dip"],
    [/kartoffel|pommes/, "kartoffel"], [/brotchen|semmel|laugen/, "broetchen"], [/baguette|brot/, "baguette"],
    [/schnitzel|steak|braten|filet/, "fleisch"], [/ballchen|frikadelle|bulette|kofte|falafel/, "baellchen"],
    [/knodel|kloss|dampfnudel/, "knoedel"], [/pudding|creme|mousse|panna/, "pudding"], [/sushi/, "sushi"], [/wrap|tortilla|burrito/, "wrap"],
    [/marmelade|chutney|sirup|eingelegt/, "glas"], [/beere|grutze|kompott|obst/, "beeren"], [/strudel|tasche|croissant/, "tasche"]
  ];
  var MOTIV_NACH_KAT = {
    "Frühstück": "stapel", "Vorspeisen": "teller", "Snacks": "baellchen", "Suppen": "topf", "Salate": "schale",
    "Hauptgerichte": "teller", "Beilagen": "kartoffel", "Saucen & Dips": "dip", "Süßes": "pudding", "Backen": "broetchen", "Getränke": "glas"
  };
  function motivVon(r) {
    if (MOTIV_NACH_ID[r.id]) return MOTIV_NACH_ID[r.id];
    var titel = norm(r.titel);
    for (var i = 0; i < MOTIV_NACH_TITEL.length; i++) if (MOTIV_NACH_TITEL[i][0].test(titel)) return MOTIV_NACH_TITEL[i][1];
    return MOTIV_NACH_KAT[r.kategorie] || "teller";
  }
  function motivSvg(r) {
    return '<svg class="motiv" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + MOTIVE[motivVon(r)] + '</svg>';
  }

  /* ---------- Fotos von der Originalseite ----------
     Läuft das Kochbuch auf dem eigenen Server, holt dieser das Foto einmal von der
     Originalseite des Rezepts und merkt es sich. Ein eigenes Foto hat immer Vorrang;
     ohne Server oder ohne Foto bleibt die Zeichnung. */
  var fotoCache = {}, fotoLaeuft = {}, fotoBeobachter = null;   // kleine Fassungen stehen unter "k:" + Name
  function fotoSlug(r) {
    if (!server || !r || bildOk(r) || typeof r.quelleUrl !== "string") return "";
    var m = /^https:\/\/sallys-blog\.de\/rezepte\/([a-z0-9-]{1,120})$/.exec(r.quelleUrl);
    return m ? m[1] : "";
  }
  /* klein = Fassung für die Kacheln. Die große lädt erst, wenn das Rezept geöffnet wird. */
  function bildVon(r, klein) {
    if (bildOk(r)) return r.bild;
    var s = fotoSlug(r);
    if (!s) return "";
    return klein ? (fotoCache["k:" + s] || fotoCache[s] || "") : (fotoCache[s] || fotoCache["k:" + s] || "");
  }
  function fotoZeigen(key) {
    var url = fotoCache[key], klein = key.indexOf("k:") === 0, slug = klein ? key.slice(2) : key;
    if (!url) return;
    if (klein) Array.prototype.forEach.call(app.querySelectorAll('.monogramm[data-foto="' + slug + '"]'), function (el) {
      el.removeAttribute("data-foto");
      el.classList.add("bild");
      el.innerHTML = '<img src="' + url + '" alt="" decoding="async">';
    });
    var r = aktuellesRezept(), kopfBild = app.querySelector('.titelbild[data-foto-gross="' + slug + '"]');
    if (!r || !kopfBild || fotoSlug(r) !== slug || !overlay.hidden) return;
    var img = kopfBild.querySelector("img");
    if (!img) renderRezept(r, false);                                   // bisher stand dort die Zeichnung
    else if (!klein) { img.src = url; kopfBild.removeAttribute("data-foto-gross"); }   // kleine Fassung gegen die große tauschen
  }
  function fotoHolen(slug, klein) {
    var key = (klein ? "k:" : "") + slug;
    if (!slug || fotoLaeuft[key] || fotoCache.hasOwnProperty(key)) return;
    fotoLaeuft[key] = true;
    fetch("api/vorschaubild/" + slug + (klein ? "?klein=1" : ""), { headers: kopf() }).then(function (antwort) {
      if (!antwort.ok) throw new Error("kein Bild");
      return antwort.blob();
    }).then(function (blob) {
      if (!/^image\//.test(blob.type)) throw new Error("kein Bild");
      fotoCache[key] = URL.createObjectURL(blob);
      delete fotoLaeuft[key];
      fotoZeigen(key);
    }).catch(function () {
      delete fotoLaeuft[key];
      if (!fotoCache[key]) fotoCache[key] = "";
      if (klein) Array.prototype.forEach.call(app.querySelectorAll('.monogramm[data-foto="' + slug + '"]'), function (el) { el.removeAttribute("data-foto"); });   // kein Foto: Zeichnung bleibt
    });
  }
  /* Holt die Fotos erst, wenn die Kachel in die Nähe des sichtbaren Bereichs kommt */
  function fotosLaden() {
    var kbWurzel = document.querySelector(".kb");
    if (kbWurzel) kbWurzel.classList.toggle("fotos-an", !!server);
    if (!server) return;
    var offen = app.querySelectorAll("[data-foto], [data-foto-gross]");
    if (!offen.length) return;
    function holen(el) {
      if (el.hasAttribute("data-foto-gross")) fotoHolen(el.getAttribute("data-foto-gross"), false);
      else fotoHolen(el.getAttribute("data-foto"), true);
    }
    if (!fotoBeobachter && "IntersectionObserver" in window) {
      fotoBeobachter = new IntersectionObserver(function (eintraege) {
        eintraege.forEach(function (e) {
          if (!e.isIntersecting) return;
          fotoBeobachter.unobserve(e.target);
          holen(e.target);
        });
      }, { rootMargin: "300px" });
    }
    Array.prototype.forEach.call(offen, function (el) {
      if (fotoBeobachter) fotoBeobachter.observe(el); else holen(el);
    });
  }

  /* Von wem ein Rezept ist: der eingetragene Name, sonst das Konto, das es angelegt hat */
  var STANDARD_AUTOR = "{{autor}}";   // setzt der Server ein, siehe KOCHBUCH_AUTOR
  function autorName(r) { return String(r.autor || r.besitzerName || STANDARD_AUTOR); }
  function autorBild(r) {
    var wer = autorName(r), farbe = wer && wer === konto.name ? einstellungen.akzent : (zustand.farben || {})[wer];
    return '<span class="autor-bild' + (akzentOk(farbe) ? ' ak-' + farbe : '') + '" aria-hidden="true">' + esc(autorName(r).trim().charAt(0).toUpperCase()) + '</span>';
  }
  function linkOk(url) { return typeof url === "string" && /^https:\/\/[^\s"'<>]+$/.test(url); }

  function karte(r) {
    var g = gesamtZeit(r), p = +r.portionen || 0, meta = '<span class="autor">' + autorBild(r) + 'von ' + esc(autorName(r)) + '</span>' + familienSterne(r);
    if (p) meta += '<span>' + ICON.personen + p + (p === 1 ? " Portion" : " Portionen") + '</span>';
    if (g) meta += '<span class="meta-zeit">' + ICON.uhr + dauer(g) + '</span>';
    if (favoriten[r.id]) meta += '<span class="fav-marke meta-fav">' + ICON.herzKlein + 'Favorit</span>';
    var marken = (g || favoriten[r.id]) ? '<span class="karte-marken">' + (g ? '<span class="marke">' + ICON.uhr + dauer(g) + '</span>' : '') +
      (favoriten[r.id] ? '<span class="marke herz">' + ICON.herzKlein + '<span class="sr">Favorit</span></span>' : '') + '</span>' : '';
    var st = persoenlich[r.id] ? +persoenlich[r.id].sterne || 0 : 0;
    if (st) meta += '<span class="fav-marke">' + ICON.sternKlein + st + ' von 5</span>';
    if (r.privat) meta += '<span>privat</span>';
    var bild = bildVon(r, true), slug = bild ? "" : fotoSlug(r);
    if (slug && fotoCache["k:" + slug] === "") slug = "";
    return '<li><a class="karte kat" data-kat="' + katFarbe(r.kategorie) + '" href="#' + r.id + '">' + marken +
      (bild ? '<span class="monogramm bild"><img src="' + esc(bild) + '" alt="" loading="lazy" decoding="async"></span>'
            : '<span class="monogramm" aria-hidden="true"' + (slug ? ' data-foto="' + slug + '"' : '') + '>' + motivSvg(r) + '</span>') +
      '<div class="karte-inhalt">' +
        '<h3 class="karte-titel">' + esc(r.titel) + (r.kategorie ? ' <span class="tag">' + esc(r.kategorie) + '</span>' : '') + tagsHtml(r) + '</h3>' +
        (r.beschreibung ? '<p class="karte-text">' + esc(r.beschreibung) + '</p>' : '') +
        (meta ? '<p class="karte-meta">' + meta + '</p>' : '') +
      '</div>' +
    '</a></li>';
  }

