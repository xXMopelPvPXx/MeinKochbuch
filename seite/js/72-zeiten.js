  /* ---------- Zeiten in Schritten: Sekunden, Minuten und Stunden ---------- */
  var ZAHLWORT = { zwei: 2, drei: 3, vier: 4, "fünf": 5, zehn: 10, anderthalb: 1.5, eineinhalb: 1.5, zweieinhalb: 2.5 };
  var ZEIT_Z = "\\d+(?:[.,]\\d+)?(?:\\s+\\d\\/\\d|\\s*[¼½¾])?|\\d\\/\\d|[¼½¾]|anderthalb|eineinhalb|zweieinhalb|eine[rm]?(?:\\s+(?:halben?|viertel|dreiviertel))?|zwei|drei|vier|fünf|zehn";
  var ZEIT_E = "Viertelstunden?|Dreiviertelstunde|Sekunden?|Sek\\.?|Minuten?|Min\\.?|Stunden?|Std\\.?|h";
  var KEIN_BUCHSTABE = "(?![A-Za-zÄÖÜäöüß])";
  var ZEIT_RE = new RegExp("(^|[^A-Za-zÄÖÜäöüß\\d])(" + ZEIT_Z + ")(?:\\s*(?:bis|-|–)\\s*(" + ZEIT_Z + "))?\\s*(" + ZEIT_E + ")" + KEIN_BUCHSTABE +
    "(?:\\s*(?:und\\s+)?(\\d+)\\s*(" + ZEIT_E + ")" + KEIN_BUCHSTABE + ")?", "i");
  function zeitZahl(t) {
    t = String(t).toLowerCase().trim();
    if (/^eine[rm]?\s+halben?$/.test(t)) return 0.5;
    if (/^eine[rm]?\s+viertel$/.test(t)) return 0.25;
    if (/^eine[rm]?\s+dreiviertel$/.test(t)) return 0.75;
    if (/^eine[rm]?$/.test(t)) return 1;
    if (ZAHLWORT[t]) return ZAHLWORT[t];
    var m = /^(\d+(?:[.,]\d+)?)?\s*(?:(\d)\/(\d)|([¼½¾]))?$/.exec(t);
    if (!m) return 0;
    return (m[1] ? parseFloat(m[1].replace(",", ".")) : 0) + (m[2] && +m[3] ? m[2] / m[3] : 0) + (m[4] ? { "¼": 0.25, "½": 0.5, "¾": 0.75 }[m[4]] : 0);
  }
  function zeitFaktor(e) {
    e = String(e).toLowerCase();
    if (/^viertel/.test(e)) return 900;
    if (/^dreiviertel/.test(e)) return 2700;
    if (/^se/.test(e)) return 1;
    if (/^m/.test(e)) return 60;
    return 3600;
  }
  /* Erste Zeitangabe im Text, in Minuten (30 Sekunden = 0,5); 0, wenn keine gefunden wurde */
  function zeitAus(text) {
    var m = ZEIT_RE.exec(String(text || ""));
    if (!m) return 0;
    var a = zeitZahl(m[2]), b = m[3] ? zeitZahl(m[3]) : a;
    var sek = (a + b) / 2 * zeitFaktor(m[4]);
    if (m[5] && !m[3]) sek += (+m[5]) * zeitFaktor(m[6]);
    sek = sek >= 600 ? Math.round(sek / 60) * 60 : Math.round(sek);      // ab zehn Minuten auf volle Minuten
    return sek >= 5 && sek <= 48 * 3600 ? sek / 60 : 0;
  }
  function dauerGenau(min) {
    var s = Math.round((+min || 0) * 60);
    if (s <= 0) return "";
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
    return [h ? h + " Std." : "", m ? m + " Min." : "", r ? r + " Sek." : ""].filter(Boolean).join(" ");
  }
  function timerMerken() {
    try {
      if (Object.keys(timer).length) localStorage.setItem("kb-timer", JSON.stringify(timer));
      else localStorage.removeItem("kb-timer");
    } catch (e) {}
  }
  /* Laufende Timer überstehen das Schließen der Seite; wichtig bei Stunden */
  function timerHolen() {
    var alt = lesen("kb-timer", {}), jetzt = Date.now();
    if (!alt || typeof alt !== "object") return;
    Object.keys(alt).slice(0, 40).forEach(function (key) {
      var t = alt[key];
      if (!t || typeof t.ende !== "number" || (t.rest == null && t.ende < jetzt - 6 * 3600000)) return;
      timer[key] = { ende: t.ende, dauer: +t.dauer || 0, fertig: !!t.fertig || (t.rest == null && t.ende <= jetzt), titel: String(t.titel || "Schritt").slice(0, 80),
        portionen: +t.portionen || null };
      if (typeof t.rest === "number") timer[key].rest = t.rest;
    });
    if (Object.keys(timer).length) tickStarten();
    timerMerken();
    pilleNeu();
  }

