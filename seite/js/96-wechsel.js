  /* ---------- Weicher Übergang zwischen Übersicht und Rezept ---------- */
  var weich = false;
  function imBild(el) {
    if (!el) return false;
    var b = el.getBoundingClientRect();
    return b.height > 0 && b.bottom > 0 && b.top < window.innerHeight;
  }
  /* Ein Rezept kann mehrfach in der Liste stehen (Favoriten): Es zählt die Karte, die angetippt wurde */
  var letzteKarte = -1;
  function karteVon(id) {
    if (!id) return null;
    var alle = Array.prototype.slice.call(app.querySelectorAll('a.karte[href="#' + id + '"]'));
    return imBild(alle[letzteKarte]) ? alle[letzteKarte] : alle.filter(imBild)[0] || null;
  }
  app.addEventListener("click", function (e) {
    var k = e.target && e.target.closest ? e.target.closest("a.karte") : null;
    if (k) letzteKarte = Array.prototype.indexOf.call(app.querySelectorAll('a.karte[href="' + k.getAttribute("href") + '"]'), k);
  });
  /* Die Karte wächst und wird zur Rezeptseite, beim Zurückgehen wird die Seite wieder zur Karte */
  var unterwegs = null;                                         // dorthin läuft gerade eine Verwandlung
  function zeigeWeich(id) {
    if (id === unterwegs) return;
    var altId = zustand.aktuell, zumRezept = !!rezeptNachId(id), zurListe = !!altId && id === "";
    if (!document.startViewTransition || ersterAufruf || id === gezeigt || !(zumRezept || zurListe) || (konto.noetig && !konto.name) || !bewegt()) { zeige(id); return; }
    var benannt = [];
    function nennen(el, name) { if (el) { el.style.viewTransitionName = name; benannt.push(el); } }
    function vergessen() { benannt.forEach(function (el) { el.style.viewTransitionName = ""; }); benannt = []; }
    function karteNennen(k) { nennen(k, "kb-karte"); nennen(k && k.querySelector(".monogramm"), "titelfoto"); }
    function seiteNennen() {
      var bild = app.querySelector(".titelbild");
      nennen(app.querySelector("article.rezept"), "kb-karte");
      if (imBild(bild)) nennen(bild, "titelfoto");
    }
    var karte = zumRezept ? karteVon(id) : null, getan = false, art = zumRezept ? "karte-auf" : "karte-zu";
    if (zumRezept) karteNennen(karte); else seiteNennen();
    wurzelEl.classList.add(art);
    unterwegs = id;
    verwandlungStarten(function () {
      if (getan) return;
      getan = true;
      unterwegs = null;
      vergessen();
      weich = true;
      try { zeige(id); } finally { weich = false; }
      if (zurListe) karteNennen(karteVon(altId));
      else if (karte) seiteNennen();
    }, function () { vergessen(); wurzelEl.classList.remove(art); });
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
