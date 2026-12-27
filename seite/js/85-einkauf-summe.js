  /* ---------- Tags ---------- */
  function tagsHtml(r) {
    var marke = r.entwurf ? ' <span class="tag entwurf">Entwurf</span>' : "";
    if (!Array.isArray(r.tags)) return marke;
    return marke + r.tags.slice(0, 8).map(function (t) { return ' <span class="tag neutral">' + esc(t) + '</span>'; }).join("");
  }

  /* ---------- Einkaufsliste zusammengefasst ---------- */
  function ekGruppen() {
    var nach = {}, alle = [];
    einkauf.forEach(function (e) {
      (e.posten || []).forEach(function (p) {
        var zahl = typeof p.m === "number" && !!p.n;
        var kurz = String(p.n || "").replace(/\s*\([^)]*\)/g, "").trim() || p.n;
        var key = zahl ? "z|" + norm(kurz) + "|" + String(p.e || "").toLowerCase() : "t|" + norm(p.n || p.t);
        var g = nach[key];
        if (!g) { g = nach[key] = { posten: [], summe: 0, zahl: zahl, e: p.e || "", n: zahl ? kurz : (p.n || p.t), t: p.t }; alle.push(g); }
        g.posten.push(p);
        if (zahl) g.summe += p.m;
      });
    });
    return alle;
  }
  function ekGruppenText(g) {
    if (g.posten.length === 1) return g.posten[0].t;
    if (!g.zahl) return g.posten.length > 1 ? g.n + " (für " + g.posten.length + " Rezepte)" : g.t;
    var u = g.e.toLowerCase(), s = (u === "g" || u === "ml") ? Math.round(g.summe) : Math.round(g.summe * 100) / 100;
    return zutatZeile({ menge: s, einheit: g.e, name: g.n }, 1);
  }
  function einkaufSummeHtml() {
    var nach = {}, alle = ekGruppen();
    alle.forEach(function (g, i) {
      var a = abteilungVon(String(g.n || g.t || "") + " " + String(g.e || ""));
      (nach[a] = nach[a] || []).push([g, i]);
    });
    var rezAnz = 0, handEin = false;
    einkauf.forEach(function (e) { if (e.frei) handEin = true; else rezAnz++; });
    var herkunft = rezAnz ? ' aus ' + rezAnz + (rezAnz === 1 ? ' Rezept' : ' Rezepten') + (handEin ? ' und von Hand' : '') : (handEin ? ' von Hand' : '');
    return '<section class="ek-box"><div class="ek-kopf"><h2>Nach Abteilung</h2><span>' + alle.length + (alle.length === 1 ? ' Posten' : ' Posten') + herkunft + '</span></div>' +
      ABTEILUNGEN.filter(function (a) { return nach[a[0]]; }).map(function (a) {
        var liste = nach[a[0]], offen = liste.filter(function (x) { return !x[0].posten.every(function (p) { return p.ok; }); }).length;
        return '<div class="zutat-gruppe abteilung"><h3>' + a[2] + a[1] + '<span>' + (offen ? offen + ' offen' : 'erledigt') + '</span></h3><ul class="zutaten">' +
          liste.map(function (x) {
            var g = x[0], i = x[1], alleOk = g.posten.every(function (p) { return p.ok; });
            return '<li class="zutat einfach"><label for="kb-eks-' + i + '">' +
              '<input type="checkbox" class="sr" id="kb-eks-' + i + '" data-eksum="' + i + '"' + (alleOk ? ' checked' : '') + '>' +
              '<span class="kreis" aria-hidden="true">' + ICON.hakenKlein + '</span>' +
              '<span class="zutat-name">' + esc(ekGruppenText(g)) + '</span></label></li>';
          }).join("") + '</ul></div>';
      }).join("") + '</section>';
  }
