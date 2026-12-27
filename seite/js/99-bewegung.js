  /* ---------- Kleine Antworten auf einen Tipp ---------- */
  function antworten(el, bilder, dauer) {
    if (el && el.animate && bewegt()) el.animate(bilder, { duration: dauer, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)" });
  }
  var HUEPFEN = [{ transform: "scale(1)" }, { transform: "scale(1.28)" }, { transform: "scale(1)" }];
  app.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-aktion="favorit"], [data-aktion="stern"], #kb-weniger, #kb-mehr') : null;
    if (!b) return;
    var art = b.getAttribute("data-aktion"), wert = b.getAttribute("data-wert");
    setTimeout(function () {                                    // erst nach dem Neuzeichnen
      if (art === "favorit") { if (b.getAttribute("aria-pressed") === "true") antworten(b.querySelector("svg"), HUEPFEN, 380); return; }
      if (art === "stern") { antworten(app.querySelector('.sterne [data-wert="' + wert + '"]'), HUEPFEN, 380); return; }
      Array.prototype.forEach.call(app.querySelectorAll("#kb-zutaten .menge"), function (m) {
        antworten(m, [{ opacity: 0.25, transform: "translateY(" + (b.id === "kb-mehr" ? 5 : -5) + "px)" }, { opacity: 1, transform: "none" }], 260);
      });
    }, 0);
  });
