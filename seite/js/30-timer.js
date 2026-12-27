  /* ---------- Timer ---------- */
  function uhrzeit(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000 - 0.0005)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60;
    return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }
  function timerRest(t) { return Math.max(0, t.rest != null ? t.rest : t.ende - Date.now()); }
  function timerAnzeigen(btn) {
    var key = btn.getAttribute("data-timer");
    var min = parseFloat(btn.getAttribute("data-minuten")) || 0;
    var t = timer[key];
    var anzeige = btn.querySelector(".timer-anzeige");
    btn.classList.toggle("laeuft", !!t && !t.fertig);
    btn.classList.toggle("fertig", !!t && t.fertig);
    if (!t) {
      anzeige.textContent = "Timer " + uhrzeit(min * 60000);
      btn.setAttribute("aria-label", "Timer über " + dauerGenau(min) + " starten");
    } else if (t.fertig) {
      anzeige.textContent = "Fertig!";
      btn.setAttribute("aria-label", "Timer abgelaufen, zurücksetzen");
    } else {
      anzeige.textContent = uhrzeit(timerRest(t)) + " · Stopp";
      btn.setAttribute("aria-label", "Timer läuft, abbrechen");
    }
  }
  function alleTimerAnzeigen() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-timer]"), timerAnzeigen);
    kochTimerNeu();
  }
  function timerUmschalten(btn) {
    audioVorbereiten();
    var key = btn.getAttribute("data-timer");
    if (timer[key]) {
      delete timer[key];
    } else {
      var min = parseFloat(btn.getAttribute("data-minuten")) || 0;
      timer[key] = { ende: Date.now() + min * 60000, dauer: min * 60000, fertig: false, titel: btn.getAttribute("data-titel") || "Schritt",
        portionen: zustand.portionen[key.split(":")[0]] || null };
    }
    alarmAus(key);
    timerGeaendert();
  }
  function timerGeaendert() {
    timerMerken();
    tickStarten();
  }
  function timerPause(key) {
    var t = timer[key];
    if (!t || t.fertig) return;
    audioVorbereiten();
    if (t.rest != null) { t.ende = Date.now() + t.rest; delete t.rest; } else t.rest = timerRest(t);
    timerGeaendert();
  }
  function timerPlus(key) {
    var t = timer[key];
    if (!t) return;
    audioVorbereiten();
    if (t.rest != null) t.rest += 60000;
    else t.ende = Math.max(Date.now(), t.ende) + 60000;
    t.dauer = t.fertig ? 60000 : t.dauer + 60000;
    t.fertig = false;
    alarmAus(key);
    timerGeaendert();
  }
  /* Führt zurück in den Kochmodus, genau zu dem Schritt, zu dem der Timer gehört */
  function timerOeffnen(key) {
    var teile = String(key).split(":"), r = rezeptNachId(teile[0]), i = +teile[1] || 0, t = timer[key];
    if (t && (t.fertig || !r)) { delete timer[key]; timerGeaendert(); }
    alarmAus();
    if (!r || !schritteVon(r)[i]) return;
    if (t && t.portionen && !zustand.portionen[r.id]) zustand.portionen[r.id] = t.portionen;
    if (zustand.aktuell !== r.id) { overlayZu(); gehe(r.id); }
    kochOeffnen(i);
  }
  function tick() {
    var jetzt = Date.now(), laeuft = false;
    Object.keys(timer).forEach(function (key) {
      var t = timer[key];
      if (t.rest != null) return;
      if (!t.fertig && t.ende <= jetzt) { t.fertig = true; alarm(t.titel, key); timerMerken(); }
      if (!t.fertig) laeuft = true;
    });
    alleTimerAnzeigen();
    pilleNeu();
    if (!laeuft && tickId) { clearInterval(tickId); tickId = null; }
  }
  function tickStarten() {
    if (!tickId) tickId = setInterval(tick, 250);
    tick();
  }
  function audioVorbereiten() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audio) audio = new AC();
      if (audio.state === "suspended") audio.resume();
    } catch (e) { audio = null; }
  }
  function piepen() {
    if (!audio) return;
    try {
      var t0 = audio.currentTime;
      [0, 0.4, 0.8].forEach(function (d) {
        var o = audio.createOscillator(), g = audio.createGain();
        o.type = "sine";
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t0 + d);
        g.gain.exponentialRampToValueAtTime(0.25, t0 + d + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.3);
        o.connect(g);
        g.connect(audio.destination);
        o.start(t0 + d);
        o.stop(t0 + d + 0.32);
      });
    } catch (e) {}
  }
  /* Der Alarm wiederholt sich bis zu einer Minute, damit ihn in einer lauten Küche niemand verpasst */
  var alarmId = null, alarmKey = "";
  function alarm(titel, key) {
    var mal = 0;
    function laut() {
      piepen();
      try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e) {}
      if (++mal >= 15) { clearInterval(alarmId); alarmId = null; }
    }
    clearInterval(alarmId);
    alarmKey = key;
    alarmId = setInterval(laut, 4000);
    laut();
    toastText.textContent = "Timer fertig: " + titel;
    toast.hidden = false;
  }
  function alarmAus(key) {
    if (key && key !== alarmKey) return;
    clearInterval(alarmId);
    alarmId = null;
    toast.hidden = true;
  }
  document.getElementById("kb-toast-schritt").addEventListener("click", function () { timerOeffnen(alarmKey); });

