  /* ---------- Bewertung, Notiz und Kochzähler (pro Gerät) ---------- */
  ICON.stern = svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>', 22, 1.6);
  ICON.sternKlein = svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/>', 14, 2.2);
  ICON.wuerfel = svg('<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>', 16, 2.2);
  ICON.drucker = svg('<path d="M7 8V4h10v4M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 5 8h14a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 19 17h-2"/><path d="M7 14h10v6H7z"/>', 16);
  var persoenlich = lesen("kb-persoenlich", {});
  if (!persoenlich || typeof persoenlich !== "object" || Array.isArray(persoenlich)) persoenlich = {};
  var notizTimer = null;
  function pers(id) { return persoenlich[id] || (persoenlich[id] = {}); }
  function gekochtText(liste) {
    if (!liste.length) return "";
    return (liste.length === 1 ? "1-mal gekocht" : liste.length + "-mal gekocht") + ", zuletzt am " + datum(liste[liste.length - 1]) + ".";
  }
  function persoenlichHtml(r) {
    var p = persoenlich[r.id] || {}, st = +p.sterne || 0, gek = Array.isArray(p.gekocht) ? p.gekocht : [];
    return '<aside class="persoenlich" aria-labelledby="kb-ps"><h2 id="kb-ps">Meine Notizen</h2>' +
      '<div class="sterne" role="group" aria-label="Bewertung">' + [1, 2, 3, 4, 5].map(function (n) {
        return '<button type="button" data-aktion="stern" data-wert="' + n + '" aria-pressed="' + (n <= st) + '" aria-label="' + n + (n === 1 ? ' Stern' : ' Sterne') + '">' + ICON.stern + '</button>';
      }).join("") + '<span class="sterne-text">' + (st ? st + ' von 5' : '') + '</span></div>' +
      '<div class="gekocht"><button type="button" class="knopf" data-aktion="gekocht">' + ICON.haken + '<span>Heute gekocht</span></button>' +
        '<span>' + gekochtText(gek) + '</span></div>' +
      '<label class="sr" for="kb-notiz">Eigene Notiz</label>' +
      '<textarea id="kb-notiz" rows="3" placeholder="Eigene Notiz, zum Beispiel: beim nächsten Mal weniger Zucker">' + esc(p.notiz || "") + '</textarea>' +
      '</aside>';
  }
  function persoenlichNeu(r) {
    var a = app.querySelector(".persoenlich");
    if (a) a.outerHTML = persoenlichHtml(r);
  }
  app.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || t.id !== "kb-notiz") return;
    var r = aktuellesRezept();
    if (!r) return;
    pers(r.id).notiz = t.value;
    clearTimeout(notizTimer);
    notizTimer = setTimeout(function () { schreiben("kb-persoenlich", persoenlich); }, 400);
  });
  app.addEventListener("input", function (e) {
    if (e.target && e.target.id === "kb-ek-frei") ekVorschlaegeZeigen(e.target.value);
  });
  app.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !e.target || e.target.id !== "kb-ek-frei") return;
    var box = document.getElementById("kb-ek-vorschlaege");
    if (box && !box.hidden) { e.stopPropagation(); box.hidden = true; box.innerHTML = ""; e.target.setAttribute("aria-expanded", "false"); }
  });
  document.addEventListener("click", function (e) {
    var box = document.getElementById("kb-ek-vorschlaege");
    if (!box || box.hidden || !e.target.closest) return;
    if (e.target.closest("#kb-ek-vorschlaege") || e.target.closest(".ek-frei-form")) return;
    box.hidden = true; box.innerHTML = "";
  });

