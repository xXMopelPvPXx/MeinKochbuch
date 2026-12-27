  /* ---------- Laufender Timer, auf jeder Seite sichtbar ---------- */
  var pille = document.getElementById("kb-timer-pille"), pilleKey = "";
  function pilleNeu() {
    if (!pille) return;
    var keys = Object.keys(timer);
    if (!keys.length) { pille.hidden = true; pilleKey = ""; return; }
    keys.sort(function (a, b) { return (timer[a].fertig ? 0 : 1) - (timer[b].fertig ? 0 : 1) || timerRest(timer[a]) - timerRest(timer[b]); });
    var k = keys[0], t = timer[k], r = rezeptNachId(k.split(":")[0]), key = k + "|" + keys.length + "|" + !!t.fertig + (t.rest != null), u = 2 * Math.PI * 12;
    if (key !== pilleKey) {
      pilleKey = key;
      pille.innerHTML = '<svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true" focusable="false"><circle class="ring-bahn" cx="15" cy="15" r="12"/>' +
        '<circle class="ring-wert" cx="15" cy="15" r="12" transform="rotate(-90 15 15)"/></svg>' +
        '<span class="tp-text"><b class="tp-zeit"></b><small>' + esc((r ? r.titel + " · " : "") + t.titel) + '</small></span>' +
        (keys.length > 1 ? '<span class="tp-mehr">+' + (keys.length - 1) + '</span>' : '');
      pille.setAttribute("data-key", k);
      pille.classList.toggle("fertig", !!t.fertig);
    }
    var rest = timerRest(t), anteil = t.fertig ? 1 : (t.dauer > 0 ? 1 - rest / t.dauer : 0);
    pille.querySelector(".tp-zeit").textContent = t.fertig ? "Fertig!" : uhrzeit(rest) + (t.rest != null ? " angehalten" : "");
    pille.querySelector(".ring-wert").setAttribute("stroke-dasharray", (u * Math.max(0, Math.min(1, anteil))).toFixed(1) + " " + u.toFixed(1));
    pille.setAttribute("aria-label", (t.fertig ? "Timer abgelaufen: " : "Timer läuft: ") + (r ? r.titel + ", " : "") + t.titel + ". Zurück in den Kochmodus");
    pille.hidden = false;
  }
  if (pille) pille.addEventListener("click", function () { 
    var key = pille.getAttribute("data-key") || "";
    mitTimerVerwandeln(true, function () { timerOeffnen(key); });
  });

