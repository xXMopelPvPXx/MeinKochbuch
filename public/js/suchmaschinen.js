import { alleZutaten, gesamtZeit, schritteVon, zutatZeile } from "./hilfen.js";

export function setLd(r) {
  var alt = document.getElementById("kb-ld");
  if (alt) alt.parentNode.removeChild(alt);
  if (!r) return;
  var z = r.zeiten || {};
  var ld = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: r.titel,
    inLanguage: "de",
    recipeIngredient: alleZutaten(r).map(function (zt) { return zutatZeile(zt, 1); }),
    recipeInstructions: schritteVon(r).map(function (s) {
      var schritt = { "@type": "HowToStep", text: s.text || "" };
      if (s.titel) schritt.name = s.titel;
      return schritt;
    })
  };
  if (r.beschreibung) ld.description = r.beschreibung;
  if (r.kategorie) ld.recipeCategory = r.kategorie;
  if (r.portionen) ld.recipeYield = r.portionen + " Portionen";
  var vor = (+z.vorbereitung || 0) + (+z.ruhezeit || 0), gesamt = gesamtZeit(r);
  if (vor) ld.prepTime = "PT" + vor + "M";
  if (z.garzeit) ld.cookTime = "PT" + z.garzeit + "M";
  if (gesamt) ld.totalTime = "PT" + gesamt + "M";
  var s = document.createElement("script");
  s.type = "application/ld+json";
  s.id = "kb-ld";
  s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);
}
