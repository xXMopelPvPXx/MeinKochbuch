  /* ---------- Text kopieren ---------- */
  function rezeptText(r) {
    var p = zustand.portionen[r.id] || +r.portionen || 1;
    var f = p / (+r.portionen || 1) * (zustand.form[r.id] || 1);
    var z = r.zeiten || {}, zeiten = [], out = [r.titel];
    if (r.portionen) out.push("Portionen: " + p);
    if (z.vorbereitung) zeiten.push("Vorbereitung " + dauer(z.vorbereitung));
    if (z.ruhezeit) zeiten.push("Ruhezeit " + dauer(z.ruhezeit));
    if (z.garzeit) zeiten.push("Garzeit " + dauer(z.garzeit));
    if (zeiten.length) out.push(zeiten.join(" · "));
    if (r.vorab) out.push("Vorab: " + r.vorab);
    out.push("", "Zutaten");
    gruppen(r).forEach(function (g) {
      if (g.gruppe) out.push(g.gruppe + ":");
      liste(g).forEach(function (zt) { out.push("- " + zutatZeile(zt, f)); });
    });
    out.push("", "Zubereitung");
    schritteVon(r).forEach(function (s, i) {
      out.push((i + 1) + ". " + (s.titel ? s.titel + ": " : "") + (s.text || ""));
    });
    if (Array.isArray(r.tipps) && r.tipps.length) {
      out.push("", "Tipps");
      r.tipps.forEach(function (t) { out.push("- " + t); });
    }
    return out.join("\n");
  }
  function kopieren() {
    var r = aktuellesRezept();
    if (!r) return;
    var text = rezeptText(r);
    var ta = document.getElementById("kb-kopie");
    function notfall() {
      ta.value = text;
      ta.hidden = false;
      ta.focus();
      ta.select();
      meldung("Der Text ist unten markiert. Kopiere ihn über das Menü oder mit Strg+C.");
    }
    try {
      navigator.clipboard.writeText(text).then(function () {
        ta.hidden = true;
        meldung("Rezepttext kopiert (" + zustand.portionen[r.id] + (zustand.portionen[r.id] === 1 ? " Portion)." : " Portionen)."));
      }, notfall);
    } catch (e) { notfall(); }
  }
  function meldung(text) {
    var s = document.getElementById("kb-status");
    if (!s) return;
    s.textContent = text;
    clearTimeout(meldungTimer);
    meldungTimer = setTimeout(function () { s.textContent = ""; }, 6000);
  }

  /* ---------- Rezeptdaten für Apps (schema.org) ---------- */
  function setLd(r) {
    var alt = document.getElementById("kb-ld");
    if (alt) alt.parentNode.removeChild(alt);
    if (!r) return;
    var z = r.zeiten || {};
    var ld = {
      "@context": "https://schema.org",
      "@type": "Recipe",
      name: r.titel,
      inLanguage: "de",
      recipeIngredient: alleZutaten(r).map(function (zt) { return zutatZeile(zt, 1); }),
      recipeInstructions: schritteVon(r).map(function (s) {
        var schritt = { "@type": "HowToStep", text: s.text || "" };
        if (s.titel) schritt.name = s.titel;
        return schritt;
      })
    };
    if (r.beschreibung) ld.description = r.beschreibung;
    if (r.kategorie) ld.recipeCategory = r.kategorie;
    if (r.portionen) ld.recipeYield = r.portionen + " Portionen";
    var vor = (+z.vorbereitung || 0) + (+z.ruhezeit || 0), gesamt = gesamtZeit(r);
    if (vor) ld.prepTime = "PT" + vor + "M";
    if (z.garzeit) ld.cookTime = "PT" + z.garzeit + "M";
    if (gesamt) ld.totalTime = "PT" + gesamt + "M";
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = "kb-ld";
    s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }

