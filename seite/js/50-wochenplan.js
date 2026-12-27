  /* ---------- Wochenplan ---------- */
  var WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  function tagKey(d) {
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  function tagPlus(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
  function wochenTage(versatz) {
    var heuteD = tagPlus(0), montag = tagPlus(-((heuteD.getDay() + 6) % 7) + 7 * versatz), tage = [];
    for (var i = 0; i < 7; i++) { var d = new Date(montag); d.setDate(montag.getDate() + i); tage.push(d); }
    return tage;
  }
  function planSetzen(tag, liste) {
    if (liste.length) familie.plan[tag] = liste; else delete familie.plan[tag];
    schreiben("kb-plan", familie.plan);
    familieSenden("plan", { tag: tag, wert: liste });
  }
  function planDazu(tag, r) {
    var liste = (familie.plan[tag] || []).filter(function (e) { return e.id !== r.id; });
    liste.push({ id: r.id, titel: r.titel, wer: konto.name || "" });
    planSetzen(tag, liste);
  }
  function renderPlan(animiert) {
    setLd(null);
    document.title = "Wochenplan · " + NAME;
    var tage = wochenTage(zustand.planWoche), heuteKey = tagKey(tagPlus(0)), geplant = 0;
    var auswahl = REZEPTE.slice().sort(function (a, b) { return a.titel.localeCompare(b.titel, "de"); }).map(function (r) {
      return '<option value="' + esc(r.id) + '">' + esc(r.titel) + '</option>';
    }).join("");
    var html = '<div class="uebersicht' + (animiert ? ' ansicht-neu' : '') + '">' +
      '<a class="zurueck" href="#">' + ICON.zurueck + 'Rezepte</a>' +
      '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">Wochenplan</h1>' +
      '<div class="woche-nav">' +
        '<button type="button" class="knopf rund" data-aktion="plan-woche" data-wert="-1" aria-label="Vorige Woche">' + ICON.zurueck + '</button>' +
        '<div class="woche-titel"><b>' + tage[0].getDate() + '. ' + (tage[0].getMonth() !== tage[6].getMonth() ? tage[0].toLocaleDateString("de-DE", { month: "long" }) + ' ' : '') +
          '– ' + tage[6].toLocaleDateString("de-DE", { day: "numeric", month: "long" }) + '</b><span>' +
          (zustand.planWoche === 0 ? 'Diese Woche' : zustand.planWoche === 1 ? 'Nächste Woche' : zustand.planWoche === -1 ? 'Letzte Woche'
            : zustand.planWoche > 0 ? 'In ' + zustand.planWoche + ' Wochen' : 'Vor ' + (-zustand.planWoche) + ' Wochen') + '</span></div>' +
        '<button type="button" class="knopf rund" data-aktion="plan-woche" data-wert="1" aria-label="Nächste Woche">' + ICON.pfeil + '</button>' +
      '</div>' +
      '<div class="werkzeuge woche-werkzeuge">' +
        (zustand.planWoche ? '<button type="button" class="knopf" data-aktion="plan-woche" data-wert="0"><span>Diese Woche</span></button>' : '') +
        '<button type="button" class="knopf haupt" data-aktion="plan-einkauf">' + ICON.korb + '<span>Woche auf die Einkaufsliste</span></button>' +
      '</div><p class="status" id="kb-status" role="status" aria-live="polite"></p><div class="plan">';
    tage.forEach(function (d) {
      var key = tagKey(d), liste = familie.plan[key] || [];
      geplant += liste.length;
      html += '<section class="ek-box plan-tag' + (key === heuteKey ? ' heute' : key < heuteKey ? ' vorbei' : '') + '"><div class="ek-kopf"><h2>' + WOCHENTAGE[d.getDay()] +
        (key === heuteKey ? '<b class="heute-marke">Heute</b>' : '') + '</h2><span>' + d.toLocaleDateString("de-DE", { day: "numeric", month: "long" }) + '</span></div>' +
        (liste.length ? '<ul class="plan-liste">' + liste.map(function (e) {
          var da = rezeptNachId(e.id);
          return '<li>' + (da ? '<a class="plan-link" href="#' + esc(e.id) + '">' + esc(da.titel) + '</a>' : '<span class="plan-link">' + esc(e.titel) + '</span>') +
            (e.wer ? '<small>von ' + esc(e.wer) + '</small>' : '') +
            '<button type="button" class="knopf rund" data-aktion="plan-weg" data-tag="' + key + '" data-wert="' + esc(e.id) + '" aria-label="' + esc(e.titel) + ' aus dem Plan nehmen">' + ICON.minus + '</button></li>';
        }).join("") + '</ul>' : '') +
        '<label class="sr" for="kb-plan-' + key + '">Gericht für ' + WOCHENTAGE[d.getDay()] + ' hinzufügen</label>' +
        '<select class="plan-wahl" id="kb-plan-' + key + '" data-plan-tag="' + key + '"><option value="">Gericht hinzufügen …</option>' + auswahl + '</select></section>';
    });
    app.innerHTML = html + '</div></div>';
    zustand.planGeplant = geplant;
  }

