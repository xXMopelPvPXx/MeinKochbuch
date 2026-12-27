  var NAME = "Mein Kochbuch";
  var app = document.getElementById("kb-app");
  var toast = document.getElementById("kb-toast");
  var toastText = document.getElementById("kb-toast-text");

  /* ---------- Symbole ---------- */
  function svg(inner, size, strich) {
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="' + (strich || 1.8) +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }
  var ICON = {
    suche: svg('<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5 16 16"/>', 18),
    pfeil: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18),
    zurueck: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>', 18),
    uhr: svg('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.5 2M10 2.5h4M12 2.5V6"/>', 16),
    personen: svg('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.7-3.4 3.2-5.2 6.5-5.2s5.8 1.8 6.5 5.2M15.5 5.2a3.5 3.5 0 0 1 0 6.6M18 15c1.9.7 3.1 2.3 3.5 5"/>', 16),
    pfanne: svg('<path d="M3 11h13v1.5A5.5 5.5 0 0 1 10.5 18h-2A5.5 5.5 0 0 1 3 12.5z"/><path d="M16 12h5"/>', 16),
    haken: svg('<path d="M5 12.5 9.5 17 19 7.5"/>', 20, 2.2),
    hakenKlein: svg('<path d="M5 12.5 9.5 17 19 7.5"/>', 12, 3),
    kopieren: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/>', 16),
    bildschirm: svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18h3"/>', 16),
    zuruecksetzen: svg('<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4v5h5"/>', 16),
    minus: svg('<path d="M6 12h12"/>', 16, 2),
    plus: svg('<path d="M6 12h12M12 6v12"/>', 16, 2),
    x: svg('<path d="M7 7l10 10M17 7l-10 10"/>', 16, 2),
    sonne: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>', 20),
    mond: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>', 20),
    herz: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', 16),
    herzKlein: svg('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', 14, 2.2),
    korb: svg('<path d="M3 4h2l2.2 10.5h10.3L19.5 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>', 16),
    stift: svg('<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>', 16),
    muell: svg('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>', 16),
    sichern: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>', 16),
    laden: svg('<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14"/>', 16),
    kamera: svg('<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', 16),
    teilen: svg('<circle cx="6" cy="12" r="2.5"/><circle cx="17.5" cy="5.5" r="2.5"/><circle cx="17.5" cy="18.5" r="2.5"/><path d="M8.2 10.8l7-4M8.2 13.2l7 4"/>', 16)
  };

  /* ---------- Hell/Dunkel-Schalter ---------- */
  var themaKnopf = document.getElementById("kb-thema");
  var wurzelEl = document.documentElement;
  function themaAktuell() {
    var t = wurzelEl.getAttribute("data-theme");
    if (t === "dark" || t === "light") return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function themaAnzeigen() {
    var dunkel = themaAktuell() === "dark";
    themaKnopf.innerHTML = dunkel ? ICON.sonne : ICON.mond;
    themaKnopf.setAttribute("aria-label", dunkel ? "Zum hellen Design wechseln" : "Zum dunklen Design wechseln");
    /* Die Leisten des Geräts (oben Uhrzeit, unten Gesten) bekommen die Farbe des Seitenhintergrunds */
    try {
      var leisten = document.querySelectorAll('meta[name="theme-color"]'), leiste = leisten[0];
      for (var li = 1; li < leisten.length; li++) leisten[li].parentNode.removeChild(leisten[li]);
      if (!leiste) { leiste = document.createElement("meta"); leiste.setAttribute("name", "theme-color"); document.head.appendChild(leiste); }
      leiste.removeAttribute("media");
      leiste.setAttribute("content", dunkel ? "#0e0f0e" : "#f4f5f3");
    } catch (e) {}
    /* Die installierte App bekommt ihre Leistenfarbe vom Server; der erfährt das gewählte Design über diesen Keks */
    try {
      var design = "kochbuch_design=" + (dunkel ? "dunkel" : "hell");
      if (document.cookie.indexOf(design) === -1) document.cookie = design + "; path=/; max-age=31536000; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
    } catch (e) {}
  }
  try {
    var gemerkt = localStorage.getItem("kb-thema");
    if (gemerkt === "dark" || gemerkt === "light") wurzelEl.setAttribute("data-theme", gemerkt);
  } catch (e) {}
  themaKnopf.addEventListener("click", function () {
    var neu = themaAktuell() === "dark" ? "light" : "dark";
    wurzelEl.setAttribute("data-theme", neu);
    try { localStorage.setItem("kb-thema", neu); } catch (e) {}
    themaAnzeigen();
  });
  try {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", themaAnzeigen);
    new MutationObserver(themaAnzeigen).observe(wurzelEl, { attributes: true, attributeFilter: ["data-theme"] });
  } catch (e) {}
  themaAnzeigen();

  /* ---------- Kategorien und Farben ---------- */
  var KATEGORIEN = ["Frühstück", "Vorspeisen", "Snacks", "Suppen", "Salate", "Hauptgerichte", "Beilagen", "Saucen & Dips", "Süßes", "Backen", "Getränke"];
  var KAT_FARBEN = {
    "Frühstück": "#3f84b5",
    "Vorspeisen": "#2a8a7e",
    "Snacks": "#a8791c",
    "Saucen & Dips": "#5a6fc0",
    "Suppen": "#c4662b",
    "Salate": "#5b9137",
    "Hauptgerichte": "#b8433a",
    "Beilagen": "#857737",
    "Süßes": "#b7791f",
    "Backen": "#b0507a",
    "Getränke": "#7a5aa8"
  };
  function katFarbe(k) { return KAT_FARBEN[k] || "#6b7a72"; }
  function farbenSetzen(wurzel) {
    Array.prototype.forEach.call(wurzel.querySelectorAll("[data-kat]"), function (el) {
      el.style.setProperty("--kat", el.getAttribute("data-kat"));
    });
  }

  /* ---------- Hilfsfunktionen ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function dauer(min) {
    min = Math.round(+min || 0);
    if (!min) return "";
    var h = Math.floor(min / 60), m = min % 60;
    if (!h) return m + " Min.";
    return h + " Std." + (m ? " " + m + " Min." : "");
  }
  function datum(iso) {
    var t = String(iso || "").split("-");
    if (t.length !== 3) return "";
    var d = new Date(+t[0], +t[1] - 1, +t[2]);
    if (isNaN(d.getTime())) return "";
    try { return d.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" }); }
    catch (e) { return String(iso); }
  }
  function zahl(v) { return String(Math.round(v * 100) / 100).replace(".", ","); }
  var BRUECHE = [[0, ""], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"], [1, ""]];
  function bruch(v) {
    var ganz = Math.floor(v), rest = v - ganz, best = BRUECHE[0];
    BRUECHE.forEach(function (b) { if (Math.abs(rest - b[0]) < Math.abs(rest - best[0])) best = b; });
    if (best[0] === 1) ganz += 1;
    if (!best[1]) return ganz > 0 ? String(ganz) : "¼";
    return (ganz > 0 ? ganz : "") + best[1];
  }
  function menge(z, faktor) {
    if (z.menge == null || z.menge === "") return "";
    if (typeof z.menge !== "number") return String(z.menge);
    var einheit = z.einheit ? String(z.einheit) : "", u = einheit.toLowerCase(), v = z.menge * faktor, txt;
    if (u === "g" || u === "ml") {
      if (Math.abs(faktor - 1) < 1e-9) txt = zahl(v);
      else if (v >= 100) txt = zahl(Math.round(v / 5) * 5);
      else if (v >= 10) txt = zahl(Math.round(v));
      else txt = zahl(Math.round(v * 2) / 2);
    } else if (u === "kg" || u === "l") {
      txt = zahl(v);
    } else {
      txt = Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : bruch(v);
    }
    return einheit ? txt + " " + einheit : txt;
  }
  function zutatZeile(z, faktor) {
    var m = menge(z, faktor);
    return (m ? m + " " : "") + (z.name || "");
  }
  function gesamtZeit(r) {
    var z = r.zeiten || {};
    return (+z.vorbereitung || 0) + (+z.ruhezeit || 0) + (+z.garzeit || 0);
  }
  function gruppen(r) { return Array.isArray(r.zutaten) ? r.zutaten : []; }
  function liste(g) { return g && Array.isArray(g.liste) ? g.liste : []; }
  function alleZutaten(r) { var a = []; gruppen(r).forEach(function (g) { a = a.concat(liste(g)); }); return a; }
  function schritteVon(r) { return Array.isArray(r.schritte) ? r.schritte : []; }

