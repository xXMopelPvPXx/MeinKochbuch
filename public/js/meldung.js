var meldungTimer = null;
export function meldung(text) {
  var s = document.getElementById("kb-status");
  if (!s) return;
  s.textContent = text;
  clearTimeout(meldungTimer);
  meldungTimer = setTimeout(function () { s.textContent = ""; }, 6000);
}
