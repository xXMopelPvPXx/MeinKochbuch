  /* ---------- Familie: Konten und Einladungen (nur für das verwaltende Konto) ---------- */
  function familieStatus(text) {
    var s = document.getElementById("kb-familie-status");
    if (s) s.textContent = text || "";
  }
  function familieLaden() {
    var ziel = document.getElementById("kb-familie-liste");
    if (!ziel) return;
    fetch("api/konten", { cache: "no-store", headers: kopf() }).then(function (a) {
      if (!a.ok) throw new Error("fehler");
      return a.json();
    }).then(function (d) {
      ziel = document.getElementById("kb-familie-liste");
      if (!ziel || !d || !Array.isArray(d.konten)) return;
      ziel.innerHTML = d.konten.map(function (k) {
        var seit = k.erstellt ? datum(new Date(k.erstellt * 1000).toISOString().slice(0, 10)) : "";
        return '<div class="familie-zeile"><span class="autor-bild" aria-hidden="true">' + esc(String(k.name).trim().charAt(0).toUpperCase()) + '</span>' +
          '<span class="familie-name">' + esc(k.name) + (seit ? '<small>seit ' + seit + '</small>' : '') + '</span>' +
          (k.admin ? '<span class="tag neutral">verwaltet</span>'
                   : '<span class="familie-knoepfe"><button type="button" class="knopf" data-aktion="passwort-link" data-wert="' + esc(k.schluessel) + '"><span>Passwort-Link</span></button>' +
                     '<button type="button" class="knopf" data-aktion="konto-entfernen" data-wert="' + esc(k.schluessel) + '"><span>Entfernen</span></button></span>') +
          '</div>';
      }).join("") + '<p class="feld-hinweis">' + (d.geraete || 0) + (d.geraete === 1 ? ' Gerät ist' : ' Geräte sind') + ' freigeschaltet' +
        (d.einladungen ? ', ' + d.einladungen + (d.einladungen === 1 ? ' Link ist' : ' Links sind') + ' noch offen' : '') + '.</p>';
    }).catch(function () {
      var z = document.getElementById("kb-familie-liste");
      if (z) z.innerHTML = '<p class="feld-hinweis">Die Konten konnten nicht geladen werden.</p>';
    });
  }
  function einladen(nurGeraet) {
    familieStatus("");
    fetch("api/einladung", { method: "POST", headers: kopf({ "Content-Type": "application/json" }), body: JSON.stringify({ geraet: !!nurGeraet }) }).then(function (a) {
      return a.json().then(function (d) { return { ok: a.ok, d: d || {} }; });
    }).then(function (x) {
      if (!x.ok || !x.d.token) { familieStatus(x.d.fehler || "Die Einladung konnte nicht erstellt werden."); return; }
      var kasten = document.getElementById("kb-einladung"), feldEl = document.getElementById("kb-einladung-link");
      if (!kasten || !feldEl) return;
      feldEl.value = location.origin + location.pathname + "?einladung=" + x.d.token;
      kasten.hidden = false;
      var privat = /^(\d{1,3}\.){3}\d{1,3}$|^localhost$/.test(location.hostname);
      var h = document.getElementById("kb-einladung-hinweis");
      if (h) h.textContent = (x.d.geraet
          ? "Der Link gilt " + (x.d.tage || 7) + " Tage und schaltet weitere Geräte frei. Ein neues Konto lässt sich damit nicht anlegen."
          : "Der Link gilt " + (x.d.tage || 7) + " Tage. Er schaltet die Geräte dieser Person frei und erlaubt genau ein neues Konto.") +
        (privat ? " Achtung: Du bist über die Tailscale-Adresse hier, der Link funktioniert so nur in deinem Tailscale-Netz. Öffne das Kochbuch über die öffentliche Adresse und lade dort ein." : "");
      feldEl.focus();
      feldEl.select();
      familieLaden();
    }).catch(function () { familieStatus("Der Server ist gerade nicht erreichbar."); });
  }
  function einladungKopieren() {
    var feldEl = document.getElementById("kb-einladung-link");
    if (!feldEl) return;
    function markieren() { feldEl.focus(); feldEl.select(); familieStatus("Der Link ist markiert. Kopiere ihn über das Menü oder mit Strg+C."); }
    try { navigator.clipboard.writeText(feldEl.value).then(function () { familieStatus("Link kopiert."); }, markieren); } catch (e) { markieren(); }
  }
  function kontoEntfernen(el) {
    if (el.getAttribute("data-sicher") !== "1") {
      el.setAttribute("data-sicher", "1");
      el.querySelector("span").textContent = "Wirklich? Nochmal tippen";
      setTimeout(function () {
        if (!document.body.contains(el)) return;
        el.removeAttribute("data-sicher");
        el.querySelector("span").textContent = "Entfernen";
      }, 4000);
      return;
    }
    fetch("api/konten/" + encodeURIComponent(el.getAttribute("data-wert")), { method: "DELETE", headers: kopf() }).then(function (a) {
      familieStatus(a.ok ? "Konto entfernt." : "Das Konto konnte nicht entfernt werden.");
      familieLaden();
    }).catch(function () { familieStatus("Der Server ist gerade nicht erreichbar."); });
  }
  /* Der Server zeigt ohne gültige Anmeldung nur seine Anmeldeseite: dorthin wechseln */
  function torNeuLaden() {
    var jetzt = Date.now(), zuletzt = 0;
    try { zuletzt = +sessionStorage.getItem("kb-tor") || 0; sessionStorage.setItem("kb-tor", String(jetzt)); } catch (e) {}
    if (jetzt - zuletzt < 5000) { anmeldungNoetig(); return; }
    location.reload();
  }

