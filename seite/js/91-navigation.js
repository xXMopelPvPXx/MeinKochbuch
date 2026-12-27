  /* ---------- Navigation ---------- */
  function fokus(id) {
    var el = document.getElementById(id);
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }
  var gezeigt = null;
  function hashId() {
    var id = (location.hash || "").replace(/^#/, "");
    try { id = decodeURIComponent(id); } catch (e) {}
    return id;
  }
  /* ---------- Akzentfarbe je Person, Farben nach Jahreszeit ---------- */
  var AKZENTE = [["tomate", "Tomate"], ["salbei", "Salbei"], ["blaubeere", "Blaubeere"], ["honig", "Honig"], ["pflaume", "Pflaume"]];
  function akzentOk(a) { return AKZENTE.some(function (x) { return x[0] === a; }); }
  function akzentAnwenden() {
    var a = akzentOk(einstellungen.akzent) ? einstellungen.akzent : "tomate";
    if (a === "tomate") wurzelEl.removeAttribute("data-akzent"); else wurzelEl.setAttribute("data-akzent", a);
  }
  function saisonAnwenden() {
    var m = new Date().getMonth();
    wurzelEl.setAttribute("data-saison", m === 11 || m <= 1 ? "winter" : m <= 4 ? "fruehling" : m <= 7 ? "sommer" : "herbst");
  }
  zustand.farben = {};
  akzentAnwenden();
  saisonAnwenden();

