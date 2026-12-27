/* Gewähltes Design schon vor dem ersten Zeichnen setzen, sonst blitzt die Seite kurz hell auf */
try {
  var t = localStorage.getItem("kb-thema");
  if (t && t.charAt(0) === '"') t = JSON.parse(t);
  if (t === "dark" || t === "light") document.documentElement.setAttribute("data-theme", t);
} catch (e) {}
