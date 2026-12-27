  /* ---------- Rezeptseite: Fortschritt, Ringe, ähnliche Rezepte ---------- */
  function fortschrittNeu() {
    var el = document.getElementById("kb-fortschritt"), r = aktuellesRezept();
    if (!el || !r) return;
    var alle = schritteVon(r).length, h = zustand.schritte[r.id] || {}, fertig = 0;
    for (var i = 0; i < alle; i++) if (h[i]) fertig++;
    el.hidden = alle < 2;
    el.querySelector("span").textContent = alle && fertig === alle ? "Alle " + alle + " Schritte erledigt" : fertig + " von " + alle + " Schritten erledigt";
    el.querySelector("i").style.width = (alle ? fertig / alle * 100 : 0) + "%";
    el.classList.toggle("voll", alle > 0 && fertig === alle);
  }
  function ringHtml(wert, einheit, anteil, name) {
    var u = 2 * Math.PI * 21, a = anteil == null ? 0 : Math.max(0.03, Math.min(1, anteil));
    return '<div class="ring"><svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true" focusable="false"><circle class="ring-bahn" cx="26" cy="26" r="21"/>' +
      (anteil == null ? '' : '<circle class="ring-wert" cx="26" cy="26" r="21" stroke-dasharray="' + (u * a).toFixed(1) + ' ' + u.toFixed(1) + '" transform="rotate(-90 26 26)"/>') +
      '</svg><span><b>' + wert + '</b> ' + einheit + '<small>' + name + (anteil == null ? '' : ' · ' + Math.round(anteil * 100) + ' %') + '</small></span></div>';
  }
  function naehrHtml(r) {
    var nw = naehrwerte(r), ganz = +r.portionen === 1;
    if (!nw) return "";
    return '<div class="naehr-box"><div class="ringe">' + ringHtml("ca. " + nw.kcal, "kcal", ganz ? null : nw.kcal / 2000, "Energie") +
      ringHtml(nw.eiweiss, "g", ganz ? null : nw.eiweiss / 50, "Eiweiß") + '</div>' +
      '<p class="naehr">' + (ganz ? 'Ganze Menge, grob geschätzt.' : 'Je Portion, grob geschätzt. Die Ringe zeigen den Anteil an einem Tagesbedarf von 2000 kcal und 50 g Eiweiß.') + '</p></div>';
  }
  var STAPEL = /^(salz|pfeffer|zucker|mehl|butter|ol|olivenol|wasser|eier|ei|milch|zwiebel|zwiebeln|knoblauch|knoblauchzehen?)$/;
  function zutatWorte(r) {
    var w = {};
    alleZutaten(r).forEach(function (z) {
      var n = norm(String(z.name || "").replace(/\([^)]*\)/g, "")).split(/[\s,]+/)[0];
      if (n && n.length > 2 && !STAPEL.test(n)) w[n] = true;
    });
    return w;
  }
  function aehnliche(r) {
    var meine = zutatWorte(r), tags = (Array.isArray(r.tags) ? r.tags : []).map(norm);
    return REZEPTE.filter(function (x) { return x.id !== r.id && !x.entwurf; }).map(function (x) {
      var p = x.kategorie && x.kategorie === r.kategorie ? 3 : 0, gemeinsam = 0, w = zutatWorte(x);
      (Array.isArray(x.tags) ? x.tags : []).forEach(function (t) { if (tags.indexOf(norm(t)) !== -1) p += 2; });
      Object.keys(w).forEach(function (k) { if (meine[k]) gemeinsam++; });
      return { r: x, p: p + Math.min(gemeinsam, 5) };
    }).filter(function (x) { return x.p >= 3; }).sort(function (a, b) { return b.p - a.p || a.r.titel.localeCompare(b.r.titel, "de"); }).slice(0, 3).map(function (x) { return x.r; });
  }
  function aehnlichHtml(r) {
    var liste = aehnliche(r);
    return liste.length ? '<section class="aehnlich galerie" aria-labelledby="kb-ae"><h2 class="abschnitt-titel" id="kb-ae">Ähnliche Rezepte</h2>' +
      '<div class="kompakt"><ul class="karten">' + liste.map(karte).join("") + '</ul></div></section>' : '';
  }

