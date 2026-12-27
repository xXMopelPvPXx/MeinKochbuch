  /* ---------- Umrechner: Backform und Einheiten ---------- */
  var TASSE = { "Mehl": 125, "Zucker": 200, "Brauner Zucker": 220, "Puderzucker": 120, "Butter": 227, "Milch oder Wasser": 240, "Öl": 218,
    "Honig": 340, "Reis": 185, "Haferflocken": 90, "Kakao": 85, "Speisestärke": 128, "Gemahlene Mandeln": 96, "Salz": 290 };
  function zahlVon(id) { var e = document.getElementById(id); var n = e ? parseFloat(String(e.value).replace(",", ".")) : NaN; return isFinite(n) && n > 0 ? n : 0; }
  function formFaktorLesen() {
    var eckig = (document.getElementById("kb-u-art") || {}).value === "eckig";
    var a1 = zahlVon("kb-u-a1"), a2 = zahlVon("kb-u-a2"), b1 = zahlVon("kb-u-b1"), b2 = zahlVon("kb-u-b2");
    if (eckig) return a1 && b1 && a2 && b2 ? (a2 * b2) / (a1 * b1) : 0;
    return a1 && a2 ? (a2 * a2) / (a1 * a1) : 0;
  }
  function umrechnerNeu() {
    var art = document.getElementById("kb-u-art");
    if (!art) return;
    var eckig = art.value === "eckig";
    ["kb-u-b1", "kb-u-b2"].forEach(function (id) { var e = document.getElementById(id); if (e) e.closest(".feld").hidden = !eckig; });
    var f = formFaktorLesen(), aus = document.getElementById("kb-u-form-aus");
    if (aus) aus.textContent = f ? "Alle Mengen mal " + f.toFixed(2).replace(".", ",") + (f < 0.95 ? " – die Backzeit wird meist etwas kürzer." : f > 1.05 ? " – die Backzeit wird meist etwas länger." : ".") : "Bitte beide Größen eintragen.";
    var menge = zahlVon("kb-u-menge"), einheit = (document.getElementById("kb-u-einheit") || {}).value, zutat = (document.getElementById("kb-u-zutat") || {}).value;
    var ziel = document.getElementById("kb-u-aus"), zutatFeld = document.getElementById("kb-u-zutat");
    var brauchtZutat = einheit === "tasse" || einheit === "el" || einheit === "tl";
    if (zutatFeld) zutatFeld.closest(".feld").hidden = !brauchtZutat;
    if (!ziel) return;
    if (!menge) { ziel.textContent = "Bitte eine Menge eintragen."; return; }
    var text = "";
    if (brauchtZutat) {
      var g = menge * (TASSE[zutat] || 240) / (einheit === "tasse" ? 1 : einheit === "el" ? 16 : 48);
      text = "≈ " + (g >= 10 ? Math.round(g) : g.toFixed(1).replace(".", ",")) + (zutat === "Milch oder Wasser" ? " ml" : " g") + " " + zutat;
    } else if (einheit === "oz") text = "≈ " + Math.round(menge * 28.35) + " g";
    else if (einheit === "lb") text = "≈ " + Math.round(menge * 453.6) + " g";
    else if (einheit === "floz") text = "≈ " + Math.round(menge * 29.57) + " ml";
    else if (einheit === "stick") text = "≈ " + Math.round(menge * 113) + " g Butter";
    else if (einheit === "f") text = "≈ " + Math.round((menge - 32) * 5 / 9 / 5) * 5 + " °C";
    ziel.textContent = text;
  }
  function umrechnerAuf(r) {
    function wahl(id, label, optionen) {
      return feld(id, label, '<select id="' + id + '">' + optionen.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join("") + '</select>');
    }
    function zahlFeld(id, label, wert) { return feld(id, label, '<input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + wert + '">'); }
    overlayAuf("kontofenster",
      '<div class="fenster" role="dialog" aria-modal="true" aria-label="Umrechner">' +
        '<header class="fenster-kopf"><h2 tabindex="-1" data-fokus>Umrechner</h2><button type="button" class="knopf" data-aktion="overlay-zu">Schließen</button></header>' +
        '<div class="fenster-teil"><h3>Backform</h3>' +
          wahl("kb-u-art", "Form", [["rund", "Rund (Durchmesser)"], ["eckig", "Eckig (Länge × Breite)"]]) +
          '<div class="feld-reihe">' + zahlFeld("kb-u-a1", "Form im Rezept (cm)", 26) + zahlFeld("kb-u-b1", "Breite im Rezept (cm)", 20) + '</div>' +
          '<div class="feld-reihe">' + zahlFeld("kb-u-a2", "Deine Form (cm)", 20) + zahlFeld("kb-u-b2", "Deine Breite (cm)", 20) + '</div>' +
          '<p class="umrechner-aus" id="kb-u-form-aus" role="status"></p>' +
          (r ? '<div class="formular-knoepfe"><button type="button" class="knopf haupt" data-aktion="form-anwenden">Auf dieses Rezept anwenden</button></div>' : '') +
        '</div>' +
        '<div class="fenster-teil"><h3>Einheiten</h3>' +
          '<div class="feld-reihe">' + zahlFeld("kb-u-menge", "Menge", 1) +
            wahl("kb-u-einheit", "Einheit", [["tasse", "Tasse (Cup)"], ["el", "Esslöffel"], ["tl", "Teelöffel"], ["oz", "Unze (oz)"], ["lb", "Pfund (lb)"], ["floz", "Flüssigunze (fl oz)"], ["stick", "Stick Butter"], ["f", "Grad Fahrenheit"]]) + '</div>' +
          wahl("kb-u-zutat", "Zutat", Object.keys(TASSE).map(function (k) { return [k, k]; })) +
          '<p class="umrechner-aus" id="kb-u-aus" role="status"></p>' +
        '</div></div>');
    umrechnerNeu();
  }

  /* ---------- Vorlesen im Kochmodus ---------- */
  function vorlesen(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      if (!text) return;
      var s = new SpeechSynthesisUtterance(text);
      s.lang = "de-DE";
      s.rate = 0.95;
      window.speechSynthesis.speak(s);
    } catch (e) {}
  }

