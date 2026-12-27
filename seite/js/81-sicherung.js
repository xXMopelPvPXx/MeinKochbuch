  /* ---------- Sicherung der eigenen Rezepte ---------- */
  function sicherungMeldung(text) {
    var s = document.getElementById("kb-sicherung-status");
    if (s) s.textContent = text;
  }
  function exportieren() {
    var text = JSON.stringify({ kochbuch: 1, rezepte: eigene.map(sauber) }, null, 2);
    var name = "kochbuch-rezepte.json";
    function zeigen() {
      var ta = document.getElementById("kb-sicherung-text");
      if (!ta) return;
      ta.value = text;
      ta.hidden = false;
      ta.focus();
      ta.select();
      sicherungMeldung("Das Speichern als Datei geht hier nicht. Kopiere den markierten Text und hebe ihn als Datei „" + name + "“ auf.");
    }
    if (window.claude && typeof window.claude.use === "function") {
      window.claude.use("downloads").then(function (dl) {
        if (!dl) return zeigen();
        return dl.save({ filename: name, data: text }).then(function () {
          sicherungMeldung("Sicherung gespeichert.");
        }, function (e) {
          if (e && e.code === "declined") return;
          zeigen();
        });
      }, zeigen);
      return;
    }
    try {
      var url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      var a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.parentNode.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      sicherungMeldung("Sicherung als „" + name + "“ gespeichert.");
    } catch (e) { zeigen(); }
  }
  function importieren(datei) {
    var leser = new FileReader();
    leser.onload = function () {
      var n = 0;
      try {
        var d = JSON.parse(String(leser.result));
        var eintraege = Array.isArray(d) ? d : (d && d.rezepte);
        if (!Array.isArray(eintraege)) throw new Error("kein Rezeptfeld");
        eintraege.forEach(function (roh) {
          var r = sauber(roh);
          if (!r || !gueltig(r) || reserviert(r.id)) return;
          rezeptSpeichern(r);
          n++;
        });
      } catch (e) {
        sicherungMeldung("Diese Datei konnte nicht gelesen werden.");
        return;
      }
      auffrischen();
      sicherungMeldung(n === 1 ? "1 Rezept eingespielt." : n + " Rezepte eingespielt.");
    };
    leser.onerror = function () { sicherungMeldung("Diese Datei konnte nicht gelesen werden."); };
    leser.readAsText(datei);
  }

