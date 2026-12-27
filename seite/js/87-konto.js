  /* ---------- Konto-Symbol und Einstellungen ---------- */
  ICON.person = svg('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.9 3.8-6 7.5-6s6.6 2.1 7.5 6"/>', 22);
  var kontoKnopf = document.getElementById("kb-konto");
  var einstellungen = lesen("kb-einstellungen", {});
  if (!einstellungen || typeof einstellungen !== "object") einstellungen = {};
  function einstellungenAnwenden() {
    wurzelEl.classList.toggle("kb-ruhig", einstellungen.bewegung === false || (einstellungen.bewegung !== true && bewegungReduziert()));
    wurzelEl.classList.toggle("kb-gross", einstellungen.gross === true);
  }
  einstellungenAnwenden();
  function bewegt() { return !wurzelEl.classList.contains("kb-ruhig") && !bewegungReduziert(); }
  function bewegungReduziert() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function kontoKnopfNeu() {
    if (!kontoKnopf) return;
    kontoKnopf.classList.toggle("angemeldet", !!konto.name);
    if (konto.name) kontoKnopf.textContent = konto.name.trim().charAt(0).toUpperCase();
    else kontoKnopf.innerHTML = ICON.person;
    kontoKnopf.setAttribute("aria-label", konto.name ? "Konto von " + konto.name + " und Einstellungen" : "Einstellungen");
  }
  function themaWahl() {
    var t = lesen("kb-thema", "");
    return t === "dark" || t === "light" ? t : "system";
  }
  function segment(aktionName, aktuell, optionen) {
    return '<div class="segment">' + optionen.map(function (o) {
      return '<button type="button" data-aktion="' + aktionName + '" data-wert="' + o[0] + '" aria-pressed="' + (aktuell === o[0]) + '">' + o[1] + '</button>';
    }).join("") + '</div>';
  }
  function renderKonto(statusText) {
    var html = '<div class="fenster" role="dialog" aria-modal="true" aria-label="Konto und Einstellungen">' +
      '<div class="fenster-kopf">' +
        '<span class="avatar" aria-hidden="true">' + (konto.name ? esc(konto.name.trim().charAt(0).toUpperCase()) : ICON.person) + '</span>' +
        '<div><h2 tabindex="-1" data-fokus>' + (konto.name ? esc(konto.name) : 'Einstellungen') + '</h2>' +'</div>' +
        '<button type="button" class="knopf" data-aktion="overlay-zu">Schließen</button>' +
      '</div>' +
      '<div class="fenster-teil"><h3>Darstellung</h3>' +
        '<div class="einstellung"><span>Design</span>' + segment("set-thema", themaWahl(), [["system", "System"], ["light", "Hell"], ["dark", "Dunkel"]]) + '</div>' +
        '<div class="einstellung"><span>Akzentfarbe</span><div class="farbwahl" role="group" aria-label="Akzentfarbe">' + AKZENTE.map(function (x) {
          return '<button type="button" class="farbpunkt ak-' + x[0] + '" data-aktion="set-akzent" data-wert="' + x[0] + '" aria-pressed="' +
            ((akzentOk(einstellungen.akzent) ? einstellungen.akzent : "tomate") === x[0]) + '" aria-label="' + x[1] + '" title="' + x[1] + '"></button>';
        }).join("") + '</div></div>' +
        '<div class="einstellung"><span>Bewegung und Übergänge</span>' + segment("set-bewegung", wurzelEl.classList.contains("kb-ruhig") ? "aus" : "an", [["an", "An"], ["aus", "Aus"]]) + '</div>' +
        (bewegungReduziert() && einstellungen.bewegung !== true ? '<p class="feld-hinweis">Dein System ist auf „weniger Bewegung“ gestellt, deshalb steht der Hintergrund still. Mit „An“ bewegt er sich trotzdem.</p>' : '') +
        '<div class="einstellung"><span>Große Schrift</span>' + segment("set-gross", einstellungen.gross === true ? "an" : "aus", [["an", "An"], ["aus", "Aus"]]) + '</div>' +
      '</div>' +
      '<div class="fenster-teil"><h3>Einkauf</h3>' +
        '<div class="einstellung"><span>Lieblingsmarkt</span>' + segment("set-markt", markt().id, MAERKTE.map(function (x) { return [x.id, x.name]; })) + '</div>' +
      '</div>';
    if (konto.name && tor) {
      html += '<div class="fenster-teil"><h3>' + (konto.admin ? 'Familie' : 'Geräte') + '</h3>' +
          (konto.admin ? '<div class="familie-liste" id="kb-familie-liste"></div>' : '') +
          '<div class="formular-knoepfe">' +
            (konto.admin ? '<button type="button" class="knopf" data-aktion="einladen">' + ICON.plus + '<span>Person einladen</span></button>' : '') +
            '<button type="button" class="knopf" data-aktion="geraet-link">' + ICON.bildschirm + '<span>Weiteres Gerät</span></button>' +
            (konto.admin ? '<button type="button" class="knopf" data-aktion="geraete-sperren">' + ICON.muell + '<span>Alle anderen Geräte sperren</span></button>' : '') +
          '</div>' +
          '<div class="einladung" id="kb-einladung" hidden>' +
            '<label class="sr" for="kb-einladung-link">Einladungslink</label>' +
            '<input id="kb-einladung-link" type="text" readonly>' +
            '<div class="formular-knoepfe"><button type="button" class="knopf haupt" data-aktion="einladung-kopieren">' + ICON.kopieren + '<span>Link kopieren</span></button></div>' +
            '<p class="feld-hinweis" id="kb-einladung-hinweis"></p>' +
          '</div>' +
          '<p class="status" id="kb-familie-status" role="status" aria-live="polite"></p>' +
        '</div>';
    }
    html += kontoZusatzHtml();
    if (konto.name) {
      html += '<div class="fenster-teil"><h3>Passwort ändern</h3>' +
          feld("kb-pw-alt", "Bisheriges Passwort", '<input id="kb-pw-alt" type="password" maxlength="200" autocomplete="current-password">') +
          feld("kb-pw-neu", "Neues Passwort", '<input id="kb-pw-neu" type="password" maxlength="200" autocomplete="new-password">', 'Mindestens 8 Zeichen.') +
          '<div class="formular-knoepfe"><button type="button" class="knopf" data-aktion="pw-aendern">Passwort ändern</button></div>' +
          '<p class="status" id="kb-konto-status" role="status" aria-live="polite">' + esc(statusText || "") + '</p>' +
        '</div>' +
        '<div class="fenster-teil"><div class="formular-knoepfe">' +
          '<button type="button" class="knopf haupt" data-aktion="abmelden">Abmelden</button></div></div>';
    }
    overlayAuf("kontofenster", html + '</div>');
    if (konto.name && konto.admin) familieLaden();
    papierkorbLaden();
  }
  if (kontoKnopf) kontoKnopf.addEventListener("click", function () { renderKonto(); });
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay && overlay.classList.contains("kontofenster")) overlayZu();
  });

  function dateiSpeichern(name, text, ok, fehlgeschlagen) {
    if (window.claude && typeof window.claude.use === "function") {
      window.claude.use("downloads").then(function (dl) {
        if (!dl) return fehlgeschlagen();
        return dl.save({ filename: name, data: text }).then(ok, function (e) {
          if (!e || e.code !== "declined") fehlgeschlagen();
        });
      }, fehlgeschlagen);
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
      ok();
    } catch (e) { fehlgeschlagen(); }
  }

