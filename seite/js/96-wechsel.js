  /* ---------- Weicher Übergang zwischen Übersicht und Rezept ---------- */
  var weich = false;
  function kartenBild(id) {
    if (!id) return null;
    var el = app.querySelector('#kb-liste a.karte[href="#' + id + '"] .monogramm');
    if (!el) return null;
    var b = el.getBoundingClientRect();
    return b.bottom > 0 && b.top < window.innerHeight ? el : null;
  }
  function zeigeWeich(id) {
    var vonListe = !!app.querySelector(".uebersicht.galerie"), vomRezept = !!app.querySelector("article.rezept");
    var zumRezept = vonListe && !!rezeptNachId(id), zurListe = vomRezept && id === "";
    if (!document.startViewTransition || ersterAufruf || id === gezeigt || !(zumRezept || zurListe) || (konto.noetig && !konto.name) ||
        wurzelEl.classList.contains("kb-ruhig") || bewegungReduziert()) { zeige(id); return; }
    var altId = zustand.aktuell, quelle = zumRezept ? kartenBild(id) : app.querySelector(".titelbild"), ziel = null;
    if (quelle) quelle.style.viewTransitionName = "titelfoto";
    function raeumen() { if (ziel) ziel.style.viewTransitionName = ""; }
    try {
      var t = document.startViewTransition(function () {
        if (quelle) quelle.style.viewTransitionName = "";
        weich = true;
        try { zeige(id); } finally { weich = false; }
        ziel = quelle ? (zumRezept ? app.querySelector(".titelbild") : kartenBild(altId)) : null;
        if (ziel) ziel.style.viewTransitionName = "titelfoto";
      });
      t.finished.then(raeumen, raeumen);
    } catch (e) {
      if (quelle) quelle.style.viewTransitionName = "";
      if (gezeigt !== id) zeige(id);
    }
  }

  var tabs = document.getElementById("kb-tabs"), tabsId = "";
  function tabsNeu(id) {
    if (!tabs) return;
    if (typeof id === "string") tabsId = id;
    var aus = !!(konto.noetig && !konto.name) || tabsId === "neu" || tabsId === "bearbeiten";
    var wurzel = document.querySelector(".kb"), n = offeneZahl();
    tabs.hidden = aus;
    if (wurzel) wurzel.classList.toggle("mit-tabs", !aus);
    if (aus) return;
    var aktiv = tabsId === "wochenplan" || tabsId === "einkaufsliste" || tabsId === "vorrat" ? tabsId : "";
    tabs.innerHTML = [["", "Rezepte", ICON.buch], ["wochenplan", "Plan", ICON.kalender], ["neu", "Neues Rezept", ICON.plus],
      ["einkaufsliste", "Einkauf", ICON.korb], ["vorrat", "Vorrat", ICON.vorrat]].map(function (t) {
      var neu = t[0] === "neu";
      return '<button type="button" class="tab' + (neu ? ' tab-neu' : '') + '" data-ziel="' + t[0] + '"' + (!neu && t[0] === aktiv ? ' aria-current="page"' : '') + '>' + t[2] +
        '<span' + (neu ? ' class="sr"' : '') + '>' + t[1] + '</span>' +
        (t[0] === "einkaufsliste" && n ? '<b class="zahl">' + (n > 99 ? "99+" : n) + '<span class="sr"> offen</span></b>' : '') + '</button>';
    }).join("");
  }
  if (tabs) tabs.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-ziel]") : null;
    if (!b) return;
    var ziel = b.getAttribute("data-ziel");
    if (ziel === "" && gezeigt === "") { try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (x) { window.scrollTo(0, 0); } return; }
    gehe(ziel);
  });
