  /* ---------- Bildschirm anlassen ---------- */
  function wachAnzeigen() {
    var b = document.getElementById("kb-wach");
    if (!b) return;
    var an = wach.gewuenscht && !!wach.lock;
    b.setAttribute("aria-pressed", an ? "true" : "false");
    b.querySelector("span").textContent = an ? "Bildschirm bleibt an" : "Bildschirm anlassen";
  }
  function wachHolen() {
    return navigator.wakeLock.request("screen").then(function (lock) {
      wach.lock = lock;
      lock.addEventListener("release", function () {
        if (wach.lock === lock) wach.lock = null;
        wachAnzeigen();
      });
      return true;
    }, function () {
      wach.lock = null;
      return false;
    });
  }
  function wachAus() {
    wach.gewuenscht = false;
    if (wach.lock) {
      try { var pr = wach.lock.release(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    }
    wach.lock = null;
    wachAnzeigen();
  }
  function wachUmschalten() {
    if (wach.gewuenscht) { wachAus(); return; }
    wach.gewuenscht = true;
    var p;
    try { p = wachHolen(); } catch (e) { p = Promise.resolve(false); }
    p.then(function (ok) {
      if (!ok) {
        wach.gewuenscht = false;
        meldung("Dein Browser erlaubt hier nicht, den Bildschirm anzulassen.");
      }
      wachAnzeigen();
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && wach.gewuenscht && !wach.lock) {
      try { wachHolen().then(wachAnzeigen); } catch (e) {}
    }
  });

