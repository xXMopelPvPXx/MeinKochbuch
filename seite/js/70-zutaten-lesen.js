  /* ---------- Rezept anlegen und bearbeiten ---------- */
  var EINHEITEN = "kg|g|ml|cl|dl|l|EL|TL|Msp\\.?|Prisen?|Pck\\.?|Päckchen|Bund|Dosen?|Becher|Zehen?|Scheiben?|Tassen?|Stück|Stk\\.?|Rollen?|Blatt|Blätter|Würfel|Gläser|Glas|Stangen?|Zweige?|Handvoll" +
    "|Gramm|Kilogramm|Kilo|Liter|Milliliter|Esslöffel|Teelöffel|Messerspitzen?|Pkt\\.?|Pkg\\.?|Packungen?|Pakete?|Tüten?|Beutel|Flaschen?|Schuss|Spritzer|Tropfen|Kugeln?|Tafeln?|Kopf|Köpfe|Knollen?|Stiele?";
  var EINHEIT_KURZ = { gramm: "g", kilogramm: "kg", kilo: "kg", liter: "l", milliliter: "ml", "esslöffel": "EL", "teelöffel": "TL", messerspitze: "Msp.", messerspitzen: "Msp.",
    "pkt": "Pck.", "pkt.": "Pck.", "pkg": "Pck.", "pkg.": "Pck.", packung: "Pck.", packungen: "Pck.", paket: "Pck.", pakete: "Pck." };
  var ZUTAT_RE = new RegExp("^((?:\\d+\\s+)?\\d+\\s*/\\s*\\d+|\\d+(?:[.,]\\d+)?)?\\s*([¼½¾⅓⅔])?\\s*(?:(" + EINHEITEN + ")(?=\\s|$))?\\s*(.*)$", "i");
  var BRUCHWERT = { "¼": 0.25, "½": 0.5, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };
  function zutatParsen(zeile) {
    var m = ZUTAT_RE.exec(zeile);
    if (!m || (!m[1] && !m[2])) return { name: zeile };
    var wert = 0;
    if (m[1]) {
      var roh = m[1].replace(",", ".");
      var bm = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(roh);
      if (bm) wert = (parseFloat(bm[1]) || 0) + (parseFloat(bm[3]) ? parseFloat(bm[2]) / parseFloat(bm[3]) : 0);
      else wert = parseFloat(roh) || 0;
    }
    if (m[2]) wert += BRUCHWERT[m[2]];
    var name = (m[4] || "").trim();
    if (!wert || !name) return { name: zeile };
    var z = { menge: Math.round(wert * 1000) / 1000, name: name };
    if (m[3]) z.einheit = EINHEIT_KURZ[m[3].toLowerCase()] || m[3];
    return z;
  }
  function zutatenParsen(text) {
    var gruppenListe = [], aktuelle = null;
    text.split(/\r?\n/).forEach(function (zeile) {
      zeile = zeile.replace(/^\s*[-•*]\s+/, "").trim();
      if (!zeile) return;
      if (/:$/.test(zeile)) {
        aktuelle = { gruppe: zeile.replace(/:$/, "").trim(), liste: [] };
        gruppenListe.push(aktuelle);
        return;
      }
      if (!aktuelle) { aktuelle = { liste: [] }; gruppenListe.push(aktuelle); }
      aktuelle.liste.push(zutatParsen(zeile));
    });
    return gruppenListe.filter(function (g) { return g.liste.length; });
  }
  function schritteParsen(text) {
    var liste = [];
    text.split(/\r?\n/).forEach(function (zeile) {
      zeile = zeile.replace(/^\s*(?:\d+[.)]|[-•*])\s+/, "").trim();
      if (!zeile) return;
      var s = {}, m = /^([^:.!?]{2,48}):\s+(.+)$/.exec(zeile);
      if (m) { s.titel = m[1].trim(); s.text = m[2].trim(); } else { s.text = zeile; }
      var t = zeitAus(s.text);
      if (t) s.timer = t;
      liste.push(s);
    });
    return liste;
  }
  function zeilenParsen(text) {
    return text.split(/\r?\n/).map(function (z) { return z.replace(/^\s*[-•*]\s+/, "").trim(); }).filter(Boolean);
  }
  function zutatenAlsText(r) {
    var zeilen = [];
    gruppen(r).forEach(function (g) {
      if (g.gruppe) zeilen.push(g.gruppe + ":");
      liste(g).forEach(function (z) { zeilen.push(zutatZeile(z, 1)); });
    });
    return zeilen.join("\n");
  }
  function schritteAlsText(r) {
    return schritteVon(r).map(function (s) { return (s.titel ? s.titel + ": " : "") + (s.text || ""); }).join("\n");
  }
  function neueId(titel) {
    var basis = String(titel).toLowerCase()
      .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
    if (!basis || reserviert(basis)) basis = "rezept-" + (basis || "neu");
    var id = basis, n = 2;
    while (rezeptNachId(id)) id = basis + "-" + (n++);
    return id;
  }
  function heute() {
    var d = new Date(), m = d.getMonth() + 1, t = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (t < 10 ? "0" : "") + t;
  }
