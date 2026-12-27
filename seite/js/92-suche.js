  /* ---------- Suchvorschläge unter dem Suchfeld ---------- */
  function trefferZu() {
    Array.prototype.forEach.call(document.querySelectorAll(".treffer-liste"), function (t) { t.hidden = true; t.innerHTML = ""; });
  }
  function trefferFuer(q) {
    var nq = norm(q).trim(), worte = nq.split(/[\s,]+/).filter(Boolean);
    if (nq.length < 2) return [];
    return REZEPTE.map(function (r) {
      var t = norm(r.titel), text = suchtext(r);
      if (!worte.every(function (w) { return text.indexOf(w) !== -1; })) return null;
      return { r: r, p: t.indexOf(nq) === 0 ? 3 : t.indexOf(nq) !== -1 ? 2 : 1 };
    }).filter(Boolean).sort(function (a, b) { return b.p - a.p || a.r.titel.localeCompare(b.r.titel, "de"); }).slice(0, 6).map(function (x) { return x.r; });
  }
  function trefferZeigen(feldEl) {
    var ziel = feldEl && feldEl.parentNode ? feldEl.parentNode.querySelector(".treffer-liste") : null;
    if (!ziel) return;
    var q = feldEl.value.trim(), liste = trefferFuer(q);
    if (!liste.length) { ziel.hidden = true; ziel.innerHTML = ""; return; }
    ziel.innerHTML = liste.map(function (r) {
      var bild = bildVon(r, true), g = gesamtZeit(r), t = String(r.titel), i = t.toLowerCase().indexOf(q.toLowerCase());
      var titel = i >= 0 ? esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)) : esc(t);
      return '<a class="treffer kat" data-kat="' + katFarbe(r.kategorie) + '" href="#' + r.id + '">' +
        '<span class="treffer-bild">' + (bild ? '<img src="' + esc(bild) + '" alt="">' : motivSvg(r)) + '</span>' +
        '<span class="treffer-text"><b>' + titel + '</b><small>' + esc(r.kategorie || "Rezept") + (g ? ' · ' + dauer(g) : '') + '</small></span></a>';
    }).join("");
    farbenSetzen(ziel);
    ziel.hidden = false;
  }
  function istSuchfeld(el) { return !!el && (el.id === "kb-suche" || el.id === "kb-kl-suche"); }
  document.addEventListener("input", function (e) { if (e.target && e.target.id === "kb-suche") trefferZeigen(e.target); });
  document.addEventListener("focusin", function (e) { if (istSuchfeld(e.target) && e.target.value.trim().length >= 2) trefferZeigen(e.target); });
  document.addEventListener("focusout", function (e) {
    if (!istSuchfeld(e.target)) return;
    var kasten = e.target.parentNode;
    setTimeout(function () { if (!kasten.contains(document.activeElement)) trefferZu(); if (kl && e.target.id === "kb-kl-suche") kopfleisteNeu(); }, 180);
  });
  document.addEventListener("keydown", function (e) {
    if (!istSuchfeld(e.target)) return;
    var ziel = e.target.parentNode.querySelector(".treffer-liste"), alle = ziel ? ziel.querySelectorAll(".treffer") : [];
    if (e.key === "Escape") { trefferZu(); return; }
    if (!alle.length) return;
    var i = -1;
    Array.prototype.forEach.call(alle, function (a, n) { if (a.classList.contains("aktiv")) i = n; });
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (i >= 0) alle[i].classList.remove("aktiv");
      i = e.key === "ArrowDown" ? (i + 1) % alle.length : (i <= 0 ? alle.length - 1 : i - 1);
      alle[i].classList.add("aktiv");
    } else if (e.key === "Enter" && i >= 0) {
      e.preventDefault();
      var id = (alle[i].getAttribute("href") || "").slice(1);
      trefferZu();
      gehe(id);
    }
  });

  /* ---------- Schmale Leiste, die beim Scrollen oben stehen bleibt ---------- */
  var kl = document.getElementById("kb-kopfleiste"), klBeob = null, klKey = "";
  function kopfleisteNeu(fokus) {
    if (!kl) return;
    var r = aktuellesRezept(), inListe = !!app.querySelector(".uebersicht.galerie"), inRezept = !!(r && app.querySelector("article.rezept"));
    var marke = inListe ? app.querySelector(".galerie .suche") : inRezept ? (app.querySelector(".rezept-kopf .werkzeuge") || app.querySelector(".rezept-kopf")) : null;
    if (klBeob) { klBeob.disconnect(); klBeob = null; }
    if (!marke || !("IntersectionObserver" in window)) { kl.hidden = true; kl.classList.remove("sichtbar"); klKey = ""; return; }
    var key = inListe ? "liste" : "r:" + r.id + ":" + !!favoriten[r.id] + ":" + zustand.portionen[r.id];
    if (key !== klKey) {
      klKey = key;
      var fav = !inListe && !!favoriten[r.id];
      kl.innerHTML = '<div class="kl-innen">' + (inListe
        ? '<button type="button" class="kl-titel" data-kl="oben">' + NAME + '</button>' +
          '<div class="kl-suche">' + ICON.suche + '<label class="sr" for="kb-kl-suche">Rezepte durchsuchen</label>' +
            '<input id="kb-kl-suche" type="search" placeholder="Suchen" autocomplete="off" spellcheck="false" value="' + esc(zustand.suche) + '">' +
            '<div class="treffer-liste" hidden></div></div>'
        : '<button type="button" class="knopf rund" data-kl="zurueck" aria-label="Zurück zu den Rezepten">' + ICON.zurueck + '</button>' +
          '<button type="button" class="kl-titel breit" data-kl="oben">' + esc(r.titel) + '</button>' +
          (r.portionen ? '<span class="kl-portionen"><button type="button" class="knopf rund" data-kl="weniger" aria-label="Eine Portion weniger">' + ICON.minus + '</button>' +
            '<b>' + zustand.portionen[r.id] + '</b><button type="button" class="knopf rund" data-kl="mehr" aria-label="Eine Portion mehr">' + ICON.plus + '</button></span>' : '') +
          '<button type="button" class="knopf rund" data-aktion="favorit" data-kl="favorit" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Favorit entfernen' : 'Als Favorit merken') + '">' + ICON.herz + '</button>' +
          (schritteVon(r).length ? '<button type="button" class="knopf haupt" data-kl="koch">' + ICON.pfanne + '<span>Kochmodus</span></button>' : '')) + '</div>';
      if (fokus) { var wieder = kl.querySelector('[data-kl="' + fokus + '"]'); if (wieder) wieder.focus(); }
    } else if (inListe) {
      var feldEl = document.getElementById("kb-kl-suche");
      if (feldEl && document.activeElement !== feldEl && feldEl.value !== zustand.suche) feldEl.value = zustand.suche;
    }
    kl.hidden = false;
    klBeob = new IntersectionObserver(function (es) {
      var e = es[es.length - 1], an = !e.isIntersecting && e.target.isConnected && e.boundingClientRect.bottom <= 0;
      var tippt = document.activeElement && document.activeElement.id === "kb-kl-suche";
      if (!an && tippt) return;                                                // beim Tippen nicht unter den Fingern verschwinden
      kl.classList.toggle("sichtbar", an);
      var klTreffer = kl.querySelector(".treffer-liste");
      if (an) { var f2 = document.getElementById("kb-kl-suche"); if (f2 && !tippt) f2.value = zustand.suche; }
      else if (klTreffer) { klTreffer.hidden = true; klTreffer.innerHTML = ""; }       // nur die Vorschläge der Leiste, nicht die des Hauptfelds
    }, { rootMargin: "0px 0px 100000px 0px" });   // nach unten weit geöffnet: gemeldet wird nur, ob die Marke über dem Bildrand liegt, auch nach einem Sprung
    klBeob.observe(marke);
  }
  if (kl) {
    kl.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-kl]") : null;
      if (!b) return;
      var art = b.getAttribute("data-kl"), ziel = null;
      if (art === "oben") { try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (x) { window.scrollTo(0, 0); } return; }
      if (art === "zurueck") { gehe(""); return; }
      ziel = art === "favorit" ? app.querySelector('.werkzeuge [data-aktion="favorit"]') : art === "koch" ? app.querySelector('[data-aktion="koch-start"]')
        : document.getElementById(art === "weniger" ? "kb-weniger" : "kb-mehr");
      if (ziel) ziel.click();
      setTimeout(function () { kopfleisteNeu(art); }, 30);
    });
    kl.addEventListener("input", function (e) {
      if (!e.target || e.target.id !== "kb-kl-suche") return;
      zustand.suche = e.target.value;
      var haupt = document.getElementById("kb-suche");
      if (haupt) haupt.value = zustand.suche;
      renderListe();
      trefferZeigen(e.target);
    });
  }

