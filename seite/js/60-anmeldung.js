  function serverLaden() {
    if ((window.claude && typeof window.claude.use === "function") || !/^https?:$/.test(location.protocol)) return;
    var erstesMal = !server;
    fetch("api/rezepte", { cache: "no-cache", headers: kopf() }).then(function (antwort) {
      if (antwort.status === 401) {
        return antwort.json().catch(function () { return {}; }).then(function (d) {
          if (d && d.tor) torNeuLaden(); else anmeldungNoetig();
          throw new Error("anmelden");
        });
      }
      if (!antwort.ok) throw new Error("kein Server");
      return antwort.json();
    }).then(function (d) {
      if (!d || !Array.isArray(d.rezepte)) return;
      server = true;
      tor = d.tor === true;
      if (tor && konto.token) { konto.token = ""; schreiben("kb-token", ""); }
      if (d.nutzer && d.nutzer.name) {
        konto.noetig = true;
        konto.name = d.nutzer.name;
        konto.schluessel = d.nutzer.schluessel;
        konto.admin = d.nutzer.admin === true;
        if (akzentOk(d.nutzer.farbe) && einstellungen.akzent !== d.nutzer.farbe) {
          einstellungen.akzent = d.nutzer.farbe;
          schreiben("kb-einstellungen", einstellungen);
          akzentAnwenden();
        }
      }
      zustand.farben = d.farben && typeof d.farben === "object" ? d.farben : {};
      var vomServer = d.rezepte.map(sauber).filter(Boolean), dort = {};
      vomServer.forEach(function (r) { dort[r.id] = true; });
      var lokale = eigene.filter(function (r) { return r._lokal && !dort[r.id]; });
      var vorher = JSON.stringify(eigene.map(sauber));
      eigeneSetzen(vomServer.concat(lokale));
      lokale.forEach(function (r) { hochladen(r); });
      var meinsNeu = meinsUebernehmen(d.meins);
      if (familieUebernehmen(d.familie, d.kommentare)) meinsNeu = true;
      if (erstesMal) appEinrichten();
      if (erstesMal || meinsNeu || vorher !== JSON.stringify(eigene.map(sauber))) auffrischen();
    }).catch(function () {});
  }
  serverLaden();
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && server) serverLaden();
  });

  /* ---------- Anmeldung ---------- */
  var anmeldeModus = "anmelden";
  function renderAnmeldung(fehlerText) {
    setLd(null);
    overlayZu();
    document.title = "Anmelden · " + NAME;
    var neu = anmeldeModus === "registrieren";
    app.innerHTML =
      '<div class="uebersicht anmeldung">' +
        '<h1 class="seiten-titel">' + NAME + '</h1>' +
        '<form class="formular" id="kb-anmeldung" novalidate>' +
          '<h2 class="abschnitt-titel">' + (neu ? 'Konto anlegen' : 'Anmelden') + '</h2>' +
          feld("kb-a-name", "Name", '<input id="kb-a-name" type="text" maxlength="30" autocomplete="username">') +
          feld("kb-a-passwort", "Passwort", '<input id="kb-a-passwort" type="password" maxlength="200" autocomplete="' +
            (neu ? 'new-password' : 'current-password') + '">', neu ? 'Mindestens 8 Zeichen.' : '') +
          '<p class="fehlertext" id="kb-a-fehler" role="alert">' + esc(fehlerText || "") + '</p>' +
          '<div class="formular-knoepfe">' +
            '<button type="submit" class="knopf haupt">' + (neu ? 'Konto anlegen' : 'Anmelden') + '</button>' +
            '<button type="button" class="knopf" data-aktion="anmelde-modus">' + (neu ? 'Ich habe schon ein Konto' : 'Neues Konto anlegen') + '</button>' +
          '</div>' +
        '</form>' +
      '</div>';
  }
  app.addEventListener("submit", function (e) {
    if (!e.target || e.target.id !== "kb-anmeldung") return;
    e.preventDefault();
    var name = document.getElementById("kb-a-name").value.trim();
    var passwort = document.getElementById("kb-a-passwort").value;
    function fehler(text) {
      var f = document.getElementById("kb-a-fehler");
      if (f) f.textContent = text;
    }
    if (!name || !passwort) { fehler("Bitte Name und Passwort eingeben."); return; }
    fetch("api/" + anmeldeModus, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name, passwort: passwort })
    }).then(function (antwort) {
      return antwort.json().then(function (d) { return { ok: antwort.ok, d: d || {} }; });
    }).then(function (x) {
      if (!x.ok || !(x.d.ok || x.d.token)) { fehler(x.d.fehler || "Das hat nicht geklappt."); return; }
      konto.token = x.d.token || "";
      schreiben("kb-token", konto.token);
      konto.noetig = true;
      konto.name = x.d.name;
      konto.schluessel = x.d.schluessel;
      anmeldeModus = "anmelden";
      server = false;
      serverLaden();
      gezeigt = null;
      ersterAufruf = true;
      zeige(hashId());
    }).catch(function () { fehler("Der Server ist nicht erreichbar."); });
  });

