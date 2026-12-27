  /* ---------- Rezept ---------- */
  function aktuellesRezept() {
    for (var i = 0; i < REZEPTE.length; i++) if (REZEPTE[i].id === zustand.aktuell) return REZEPTE[i];
    return null;
  }

  function renderRezept(r, animiert) {
    var id = r.id;
    if (!zustand.portionen[id]) zustand.portionen[id] = +r.portionen || 1;
    zustand.zutaten[id] = zustand.zutaten[id] || {};
    zustand.schritte[id] = zustand.schritte[id] || {};
    document.title = r.titel + " · " + NAME;
    setLd(r);

    var z = r.zeiten || {};
    var fakten = [];
    if (z.vorbereitung) fakten.push(["Vorbereitung", dauer(z.vorbereitung)]);
    if (z.ruhezeit) fakten.push(["Ruhezeit", dauer(z.ruhezeit)]);
    if (z.garzeit) fakten.push(["Garzeit", dauer(z.garzeit)]);
    if (fakten.length > 1) fakten.push(["Gesamt", dauer(gesamtZeit(r))]);
    var naehrZeile = naehrHtml(r);

    var hinweise = [];
    if (r.vorab) hinweise.push('<li>' + ICON.uhr + '<span><b>Vorab:</b> ' + esc(r.vorab) + '</span></li>');
    if (Array.isArray(r.geraete) && r.geraete.length) {
      hinweise.push('<li>' + ICON.pfanne + '<span><b>Du brauchst:</b> ' + r.geraete.map(esc).join(", ") + '</span></li>');
    }

    var p = zustand.portionen[id];
    var hatSchritte = schritteVon(r).length > 0;
    var tipps = Array.isArray(r.tipps) && r.tipps.length ? r.tipps : null;
    var kopfBild = bildVon(r), kopfSlug = fotoSlug(r) && !fotoCache[fotoSlug(r)] ? fotoSlug(r) : "";

    app.innerHTML =
      '<article class="rezept kat' + (animiert ? ' ansicht-neu' : '') + '" data-kat="' + katFarbe(r.kategorie) + '">' +
        '<a class="zurueck" href="#">' + ICON.zurueck + 'Rezepte</a>' +
        (kopfBild
          ? '<figure class="titelbild"' + (kopfSlug ? ' data-foto-gross="' + kopfSlug + '"' : '') + '><button type="button" class="bild-knopf" data-aktion="bild-gross" aria-label="Foto vergrößern">' +
            '<img src="' + esc(kopfBild) + '" alt="Foto: ' + esc(r.titel) + '" decoding="async"></button>' +
            '<div class="bild-titel">' + (r.kategorie ? '<span class="kategorie">' + esc(r.kategorie) + '</span>' : '') +
            '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">' + esc(r.titel) + '</h1></div></figure>'
          : '<div class="titelbild leer"' + (kopfSlug ? ' data-foto-gross="' + kopfSlug + '"' : '') + '><span class="initial" aria-hidden="true">' + motivSvg(r) + '</span>' +
            '<button type="button" class="knopf" data-aktion="bearbeiten">' + ICON.kamera + '<span>Foto hinzufügen</span></button></div>') +
        '<header class="rezept-kopf">' +
          (kopfBild ? tagsHtml(r)
            : (r.kategorie ? '<span class="kategorie">' + esc(r.kategorie) + '</span>' : '') + tagsHtml(r) +
              '<h1 class="rezept-titel" id="kb-h1" tabindex="-1">' + esc(r.titel) + '</h1>') +
          (r.beschreibung ? '<p class="rezept-lead">' + esc(r.beschreibung) + '</p>' : '') +
          '<p class="autor-zeile">' + autorBild(r) + '<span>Rezept von <b>' + esc(autorName(r)) + '</b></span>' +
            (linkOk(r.quelleUrl) ? '<a href="' + esc(r.quelleUrl) + '" target="_blank" rel="noopener noreferrer">Original ansehen</a>' : '') + '</p>' +
          (r.entwurf ? '<p class="entwurf-zeile"><span>Entwurf: Zutaten oder Schritte fehlen noch.</span>' +
            (darfAendern(r) ? '<button type="button" class="knopf" data-aktion="bearbeiten">' + ICON.stift + '<span>Weiter bearbeiten</span></button>' : '') + '</p>' : '') +
          (fakten.length ? '<dl class="fakten">' + fakten.map(function (f) {
            return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>';
          }).join("") + '</dl>' : '') +
          naehrZeile +
          (hinweise.length ? '<ul class="hinweise">' + hinweise.join("") + '</ul>' : '') +
          '<div class="werkzeuge">' +
            (hatSchritte ? '<button type="button" class="knopf haupt" data-aktion="koch-start">' + ICON.pfanne + '<span>Kochmodus</span></button>' : '') +
            ("wakeLock" in navigator ? '<button type="button" class="knopf" id="kb-wach" aria-pressed="false">' + ICON.bildschirm + '<span>Bildschirm anlassen</span></button>' : '') +
            '<button type="button" class="knopf" data-aktion="teilen" aria-expanded="false">' + ICON.teilen + '<span>Teilen</span></button>' +
            '<button type="button" class="knopf" id="kb-reset">' + ICON.zuruecksetzen + '<span>Haken zurücksetzen</span></button>' +
            '<button type="button" class="knopf" data-aktion="favorit" aria-pressed="' + !!favoriten[id] + '">' + ICON.herz +
              '<span>' + (favoriten[id] ? 'Favorit' : 'Als Favorit merken') + '</span></button>' +
            '<button type="button" class="knopf" data-aktion="einkauf-dazu">' + ICON.korb + '<span>Auf die Einkaufsliste</span></button>' +
            (darfAendern(r) ? '<button type="button" class="knopf" data-aktion="bearbeiten">' + ICON.stift + '<span>Bearbeiten</span></button>' : '') +
            '<button type="button" class="knopf" data-aktion="mehr" aria-expanded="false">' + ICON.mehr + '<span>Mehr</span></button>' +
            (istEigen(r) && darfAendern(r) ? '<button type="button" class="knopf" data-aktion="loeschen">' + ICON.muell +
              '<span>' + (eingebautIds[id] ? 'Original wiederherstellen' : 'Löschen') + '</span></button>' : '') +
          '</div>' +
          '<div class="teilen-feld" id="kb-teilen" hidden>' +
            '<div class="reihe">' +
              (navigator.share ? '<button type="button" class="knopf" data-aktion="teilen-menue">' + ICON.teilen + '<span>Über das Gerät teilen</span></button>' : '') +
              '<button type="button" class="knopf haupt" data-aktion="teilen-link">' + ICON.pfeil + '<span>Link kopieren</span></button>' +
              '<button type="button" class="knopf" id="kb-kopieren">' + ICON.kopieren + '<span>Text kopieren</span></button>' +
              '<button type="button" class="knopf" data-aktion="teilen-datei">' + ICON.sichern + '<span>Als Rezeptdatei speichern</span></button>' +
              (window.claude ? '' : '<button type="button" class="knopf" data-aktion="drucken">' + ICON.drucker + '<span>Drucken</span></button>') +
            '</div>' +
          '</div>' +
          '<div class="teilen-feld mehr-feld" id="kb-mehr-feld" hidden>' + mehrHtml(r) + '</div>' +
          '<p class="status" id="kb-status" role="status" aria-live="polite"></p>' +
          '<textarea class="kopie" id="kb-kopie" readonly hidden aria-label="Rezepttext zum Kopieren"></textarea>' +
        '</header>' +
        '<div class="rezept-grid">' +
          '<section class="zutaten-box" aria-labelledby="kb-zt">' +
            '<div class="box-kopf"><h2 class="abschnitt-titel" id="kb-zt">Zutaten</h2>' +
              (r.portionen ? '<div class="stepper" role="group" aria-label="Portionen">' +
                '<button type="button" id="kb-weniger" aria-label="Eine Portion weniger">' + ICON.minus + '</button>' +
                '<span class="stepper-wert"><output id="kb-portionen" aria-live="polite">' + p + '</output> ' +
                  '<span id="kb-portionen-wort">' + (p === 1 ? "Portion" : "Portionen") + '</span></span>' +
                '<button type="button" id="kb-mehr" aria-label="Eine Portion mehr">' + ICON.plus + '</button>' +
              '</div>' : '') +
            '</div>' +
            '<div id="kb-zutaten">' + zutatenHtml(r) + '</div>' +
          '</section>' +
          '<section class="zubereitung" aria-labelledby="kb-zb">' +
            '<h2 class="abschnitt-titel" id="kb-zb">Zubereitung</h2>' +
            '<div class="fortschritt" id="kb-fortschritt" hidden><span></span><div class="fs-bahn"><i></i></div></div>' +
            '<div id="kb-schritte">' + schritteHtml(r) + '</div>' +
            (tipps ? '<aside class="tipps" aria-labelledby="kb-tp"><h2 id="kb-tp">Tipps</h2><ul>' +
              tipps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("") + '</ul></aside>' : '') +
            persoenlichHtml(r) + kommentareHtml(r) +
          '</section>' +
        '</div>' +
        aehnlichHtml(r) +
        ((r.quelle || r.hinzugefuegt) ? '<p class="herkunft">' +
          (r.quelle ? '<b>Herkunft:</b> ' + (linkOk(r.quelleUrl)
            ? '<a href="' + esc(r.quelleUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(r.quelle) + '</a>' : esc(r.quelle)) + ' ' : '') +
          (r.hinzugefuegt ? 'Eingetragen am ' + datum(r.hinzugefuegt) + (r.besitzerName ? ' von ' + esc(r.besitzerName) : '') + '.' : '') +
          (kopfBild && !bildOk(r) ? ' Foto: sallys-blog.de.' : '') +
          (r.privat ? ' Nur für dich sichtbar.' : '') + '</p>' : '') +
      '</article>';

    farbenSetzen(app);
    fotosLaden();
    var wurzel = app.querySelector("[data-kat]");
    if (wurzel) wurzel.style.setProperty("--kat", wurzel.getAttribute("data-kat"));
    portionenKnoepfe();
    wachAnzeigen();
    alleTimerAnzeigen();
    fortschrittNeu();
    kopfleisteNeu();
    klebenPruefen();
  }

  function zutatenHtml(r) {
    var faktor = mengenFaktor(r);
    var haken = zustand.zutaten[r.id] || {};
    var n = 0;
    if (!gruppen(r).length) return '<p class="feld-hinweis">Noch keine Zutaten eingetragen.</p>';
    return (zustand.form[r.id] ? '<p class="feld-hinweis form-hinweis">Auf deine Backform umgerechnet, alle Mengen mal ' +
      zustand.form[r.id].toFixed(2).replace(".", ",") + '. <button type="button" class="textknopf" data-aktion="form-weg">Zurücksetzen</button></p>' : '') +
      gruppen(r).map(function (g) {
      return '<div class="zutat-gruppe">' +
        (g.gruppe ? '<h3>' + esc(g.gruppe) + '</h3>' : '') +
        '<ul class="zutaten">' + liste(g).map(function (z) {
          var i = n++;
          return '<li class="zutat' + (haken[i] ? ' unten' : '') + '"><label for="kb-z-' + i + '">' +
            '<input type="checkbox" class="sr" id="kb-z-' + i + '" data-zutat="' + i + '"' + (haken[i] ? ' checked' : '') + '>' +
            '<span class="kreis" aria-hidden="true">' + ICON.hakenKlein + '</span>' +
            '<span class="menge">' + esc(menge(z, faktor)) + '</span>' +
            '<span class="zutat-name">' + esc(z.name) + '</span>' +
          '</label></li>';
        }).join("") + '</ul></div>';
    }).join("");
  }

  function schritteHtml(r) {
    var haken = zustand.schritte[r.id] || {};
    if (!schritteVon(r).length) return '<p class="feld-hinweis">Noch keine Schritte eingetragen.</p>';
    return '<ol class="schritte">' + schritteVon(r).map(function (s, i) {
      var fertig = !!haken[i];
      var minuten = +s.timer || zeitAus(s.text);
      return '<li class="schritt' + (fertig ? ' erledigt' : '') + '">' +
        '<button type="button" class="nummer" data-haken="' + i + '" aria-pressed="' + fertig + '" aria-label="Schritt ' + (i + 1) + ' erledigt" title="Abhaken">' +
          (fertig ? ICON.haken : (i + 1)) + '</button>' +
        '<div class="schritt-inhalt">' +
          (s.titel ? '<h3 class="schritt-titel">' + esc(s.titel) + '</h3>' : '') +
          (s.text ? '<p class="schritt-text">' + esc(s.text) + '</p>' : '') +
          (bildOk({ bild: s.bild }) ? '<img class="schritt-bild" src="' + esc(s.bild) + '" alt="Foto zu Schritt ' + (i + 1) + '" loading="lazy" decoding="async">' : '') +
          (minuten > 0 ? '<button type="button" class="knopf timer" data-timer="' + r.id + ':' + i + '" data-minuten="' + minuten +
            '" data-titel="' + esc(s.titel || ("Schritt " + (i + 1))) + '">' + ICON.uhr + '<span class="timer-anzeige"></span></button>' : '') +
        '</div></li>';
    }).join("") + '</ol>';
  }

  /* ---------- Portionen ---------- */
  function portionenKnoepfe() {
    var r = aktuellesRezept();
    var w = document.getElementById("kb-weniger"), m = document.getElementById("kb-mehr");
    if (!r || !w || !m) return;
    w.disabled = zustand.portionen[r.id] <= 1;
    m.disabled = zustand.portionen[r.id] >= 24;
  }
  function portionenAendern(delta) {
    var r = aktuellesRezept();
    if (!r) return;
    var p = Math.min(24, Math.max(1, zustand.portionen[r.id] + delta));
    zustand.portionen[r.id] = p;
    document.getElementById("kb-portionen").textContent = p;
    document.getElementById("kb-portionen-wort").textContent = p === 1 ? "Portion" : "Portionen";
    document.getElementById("kb-zutaten").innerHTML = zutatenHtml(r);
    portionenKnoepfe();
    klebenPruefen();
  }

  /* Zutatenliste auf breiten Bildschirmen nur mitlaufen lassen, wenn sie ganz ins Fenster passt */
  function klebenPruefen() {
    var box = document.querySelector(".zutaten-box");
    if (box) box.classList.toggle("klebt", box.scrollHeight <= window.innerHeight - 48);
  }

  /* ---------- Abhaken ---------- */
  function schrittUmschalten(btn) {
    var r = aktuellesRezept();
    if (!r) return;
    var i = +btn.getAttribute("data-haken");
    var h = zustand.schritte[r.id];
    h[i] = !h[i];
    btn.closest(".schritt").classList.toggle("erledigt", h[i]);
    btn.setAttribute("aria-pressed", h[i] ? "true" : "false");
    btn.innerHTML = h[i] ? ICON.haken : String(i + 1);
    fortschrittNeu();
  }
  function hakenZuruecksetzen() {
    var r = aktuellesRezept();
    if (!r) return;
    zustand.zutaten[r.id] = {};
    zustand.schritte[r.id] = {};
    document.getElementById("kb-zutaten").innerHTML = zutatenHtml(r);
    document.getElementById("kb-schritte").innerHTML = schritteHtml(r);
    fortschrittNeu();
    alleTimerAnzeigen();
    meldung("Alle Haken entfernt.");
  }

