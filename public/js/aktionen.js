import { renderAnmeldung } from "./anmeldung.js";
import { app, wurzelEl } from "./dom.js";
import { eingebautIds } from "./eingebaut.js";
import {
  einkauf, einkaufSetzen, einkaufSpeichern, einkaufText, ekGruppen,
  renderEinkauf
} from "./einkaufsliste.js";
import { fotoVorschau } from "./formular.js";
import { bildOk, bildVerkleinern } from "./foto.js";
import { alleZutaten, esc, heute, schritteVon, zutatZeile } from "./hilfen.js";
import { koch, kochOeffnen, kochRezept, overlayAuf, overlayZu, renderKoch } from "./kochmodus.js";
import { einstellungen, einstellungenAnwenden, renderKonto } from "./konto.js";
import { meldung } from "./meldung.js";
import { gehe } from "./navigation.js";
import { pers, persoenlich, persoenlichNeu } from "./notizen.js";
import { aktuellesRezept, schritteHtml } from "./rezept.js";
import { REZEPTE, eigeneSetzen, favoriten, istEigen, rezeptLoeschen, sauber } from "./rezepte.js";
import { anmeldungNoetig, konto, kopf } from "./server.js";
import { dateiSpeichern, exportieren, importieren } from "./sicherung.js";
import { schreiben } from "./speicher.js";
import { kopieren, rezeptText, textKopieren } from "./teilen.js";
import {
  alarmAus, timerLaeuft, timerOrt, timerPause, timerPlus, timerStarten,
  timerStoppen, timerWeiter
} from "./timer.js";
import { renderListe } from "./uebersicht.js";
import { zustand } from "./zustand.js";

export function aktion(name, el) {
  var r = aktuellesRezept();
  switch (name) {
    case "neu":
      zustand.bearbeite = null;
      gehe("neu");
      break;
    case "einkaufsliste":
      gehe("einkaufsliste");
      break;
    case "bearbeiten":
      if (r) { zustand.bearbeite = r.id; gehe("bearbeiten"); }
      break;
    case "abbrechen":
      gehe(zustand.bearbeite || "");
      break;
    case "favorit":
      if (!r) break;
      if (favoriten[r.id]) delete favoriten[r.id]; else favoriten[r.id] = true;
      schreiben("kb-favoriten", favoriten);
      el.setAttribute("aria-pressed", favoriten[r.id] ? "true" : "false");
      el.querySelector("span").textContent = favoriten[r.id] ? "Favorit" : "Als Favorit merken";
      break;
    case "einkauf-dazu":
      if (!r) break;
      var p = zustand.portionen[r.id] || +r.portionen || 1, f = p / (+r.portionen || 1);
      var hak = zustand.zutaten[r.id] || {}, posten = [], ausgelassen = 0;
      alleZutaten(r).forEach(function (z, i) {
        if (hak[i]) { ausgelassen++; return; }
        posten.push({ t: zutatZeile(z, f), ok: false, m: typeof z.menge === "number" ? z.menge * f : null, e: z.einheit || "", n: z.name || "" });
      });
      var andere = einkauf.filter(function (e) { return e.id !== r.id; });
      einkaufSetzen(posten.length ? andere.concat([{ id: r.id, titel: r.titel, portionen: p, posten: posten }]) : andere);
      meldung(posten.length + (posten.length === 1 ? " Zutat steht" : " Zutaten stehen") + " auf der Einkaufsliste." +
        (ausgelassen ? " Abgehakte Zutaten sind ausgelassen." : ""));
      break;
    case "loeschen":
      if (!r || !istEigen(r)) break;
      if (el.getAttribute("data-sicher") !== "1") {
        var alt = el.querySelector("span").textContent;
        el.setAttribute("data-sicher", "1");
        el.querySelector("span").textContent = "Wirklich? Nochmal tippen";
        setTimeout(function () {
          if (!document.body.contains(el)) return;
          el.removeAttribute("data-sicher");
          el.querySelector("span").textContent = alt;
        }, 4000);
        break;
      }
      var bleibt = !!eingebautIds[r.id];
      rezeptLoeschen(r.id);
      zustand.gezeigt = null;
      gehe(bleibt ? r.id : "");
      break;
    case "filter":
      zustand.filter = el.getAttribute("data-wert") || "alle";
      renderListe();
      break;
    case "ek-kopieren":
      textKopieren(einkaufText() || "Alles erledigt.", "Einkaufsliste kopiert.");
      break;
    case "ek-erledigte":
      einkauf.forEach(function (e) { e.posten = (e.posten || []).filter(function (x) { return !x.ok; }); });
      einkaufSetzen(einkauf.filter(function (e) { return e.posten.length; }));
      renderEinkauf(false);
      break;
    case "ek-leeren":
      if (el.getAttribute("data-sicher") !== "1") {
        el.setAttribute("data-sicher", "1");
        el.querySelector("span").textContent = "Wirklich? Nochmal tippen";
        break;
      }
      einkaufSetzen([]);
      renderEinkauf(false);
      break;
    case "ek-weg":
      einkauf.splice(+el.getAttribute("data-wert"), 1);
      einkaufSpeichern();
      renderEinkauf(false);
      break;
    case "mehr":
    case "teilen":
      var teilenFeld = document.getElementById(name === "mehr" ? "kb-mehr-feld" : "kb-teilen");
      if (teilenFeld) {
        teilenFeld.hidden = !teilenFeld.hidden;
        el.setAttribute("aria-expanded", teilenFeld.hidden ? "false" : "true");
      }
      break;
    case "teilen-link":
      if (!r) break;
      var basis = location.href.split("#")[0];
      textKopieren(basis + "#" + r.id, "Link kopiert: " + basis + "#" + r.id);
      break;
    case "teilen-menue":
      if (!r) break;
      try {
        navigator.share({ title: r.titel, text: rezeptText(r) }).catch(function (e) {
          if (!e || e.name !== "AbortError") kopieren();
        });
      } catch (e) { kopieren(); }
      break;
    case "teilen-datei":
      if (!r) break;
      dateiSpeichern("rezept-" + r.id + ".json", JSON.stringify({ kochbuch: 1, rezepte: [sauber(r)] }, null, 2),
        function () { meldung("Rezeptdatei gespeichert."); },
        function () { meldung("Das Speichern als Datei geht hier nicht. Nutze „Text kopieren“."); });
      break;
    case "bild-gross":
      if (r && bildOk(r)) overlayAuf("lichtkasten",
        '<button type="button" class="knopf" data-aktion="overlay-zu" data-fokus>Schließen</button>' +
        '<img src="' + esc(r.bild) + '" alt="Foto: ' + esc(r.titel) + '">');
      break;
    case "overlay-zu":
      overlayZu();
      break;
    case "koch-start":
      if (!r) break;
      var erledigt = zustand.schritte[r.id] || {}, anzahl = schritteVon(r).length, start = 0;
      while (start < anzahl - 1 && erledigt[start]) start++;
      kochOeffnen(r.id, start);
      break;
    case "koch-weiter":
      var kr = kochRezept();
      if (!kr) break;
      (zustand.schritte[kr.id] = zustand.schritte[kr.id] || {})[koch.i] = true;
      var ziel = document.getElementById("kb-schritte");
      if (ziel && r === kr) ziel.innerHTML = schritteHtml(kr);
      if (koch.i >= schritteVon(kr).length - 1) {
        overlayZu();
        meldung("Alle Schritte geschafft. Guten Appetit!");
      } else {
        koch.i++;
        renderKoch("vor");
      }
      break;
    case "koch-zurueck":
      koch.i--;
      renderKoch("zurueck");
      break;
    case "koch-gehe":
      var nach = +el.getAttribute("data-wert"), richtung = nach > koch.i ? "vor" : "zurueck";
      if (nach === koch.i) break;
      koch.i = nach;
      renderKoch(richtung);
      break;
    case "timer-knopf":
      if (!timerLaeuft(el.getAttribute("data-timer"))) { timerStarten(el.getAttribute("data-timer"), +el.getAttribute("data-minuten")); break; }
      /* läuft schon: zurück in den Kochmodus */
    case "timer-oeffnen":
      var ort = timerOrt(el.getAttribute("data-timer"));
      alarmAus(el.getAttribute("data-timer"));
      if (ort) kochOeffnen(ort.rezept.id, ort.schritt);
      else timerStoppen(el.getAttribute("data-timer"));
      break;
    case "timer-start": timerStarten(el.getAttribute("data-timer"), +el.getAttribute("data-minuten")); break;
    case "timer-pause": timerPause(el.getAttribute("data-timer")); break;
    case "timer-weiter": timerWeiter(el.getAttribute("data-timer")); break;
    case "timer-plus": timerPlus(el.getAttribute("data-timer")); break;
    case "timer-stopp": timerStoppen(el.getAttribute("data-timer")); break;
    case "stern":
      if (!r) break;
      var wert = +el.getAttribute("data-wert") || 0, eintrag = pers(r.id);
      eintrag.sterne = eintrag.sterne === wert ? 0 : wert;
      schreiben("kb-persoenlich", persoenlich);
      persoenlichNeu(r);
      var neuerStern = app.querySelector('.sterne [data-wert="' + wert + '"]');
      if (neuerStern) neuerStern.focus();
      break;
    case "gekocht":
      if (!r) break;
      var p2 = pers(r.id);
      if (!Array.isArray(p2.gekocht)) p2.gekocht = [];
      if (p2.gekocht[p2.gekocht.length - 1] !== heute()) p2.gekocht.push(heute());
      if (p2.gekocht.length > 100) p2.gekocht = p2.gekocht.slice(-100);
      schreiben("kb-persoenlich", persoenlich);
      persoenlichNeu(r);
      break;
    case "zufall":
      if (REZEPTE.length) gehe(REZEPTE[Math.floor(Math.random() * REZEPTE.length)].id);
      break;
    case "drucken":
      try { window.print(); } catch (e) {}
      break;
    case "set-thema":
      var wahl = el.getAttribute("data-wert");
      if (wahl === "dark" || wahl === "light") { wurzelEl.setAttribute("data-theme", wahl); schreiben("kb-thema", wahl); }
      else { wurzelEl.removeAttribute("data-theme"); schreiben("kb-thema", ""); }
      renderKonto();
      break;
    case "set-bewegung":
      einstellungen.bewegung = el.getAttribute("data-wert") !== "aus";
      schreiben("kb-einstellungen", einstellungen);
      einstellungenAnwenden();
      renderKonto();
      break;
    case "set-gross":
      einstellungen.gross = el.getAttribute("data-wert") === "an";
      schreiben("kb-einstellungen", einstellungen);
      einstellungenAnwenden();
      renderKonto();
      break;
    case "pw-aendern":
      var altFeld = document.getElementById("kb-pw-alt"), neuFeld = document.getElementById("kb-pw-neu");
      var pwStatus = document.getElementById("kb-konto-status");
      if (!altFeld || !neuFeld) break;
      if (neuFeld.value.length < 6) { pwStatus.textContent = "Das neue Passwort braucht mindestens 6 Zeichen."; break; }
      fetch("api/passwort", {
        method: "POST",
        headers: kopf({ "Content-Type": "application/json" }),
        body: JSON.stringify({ alt: altFeld.value, neu: neuFeld.value })
      }).then(function (antwort) {
        return antwort.json().then(function (d) { return { ok: antwort.ok, d: d || {} }; });
      }).then(function (x) {
        if (x.ok) renderKonto("Passwort geändert.");
        else { var s = document.getElementById("kb-konto-status"); if (s) s.textContent = x.d.fehler || "Das hat nicht geklappt."; }
      }).catch(function () {
        var s = document.getElementById("kb-konto-status");
        if (s) s.textContent = "Der Server ist nicht erreichbar.";
      });
      break;
    case "rezept-kopie":
      if (!r) break;
      var kopie = sauber(r);
      kopie.titel = r.titel + " (Kopie)";
      kopie._kopie = true;
      delete kopie.privat;
      zustand.bearbeite = null;
      zustand.vorlage = kopie;
      zustand.gezeigt = null;
      gehe("neu");
      break;
    case "ek-summe":
      zustand.ekSumme = !zustand.ekSumme;
      renderEinkauf(false);
      break;
    case "anmelde-modus":
      zustand.anmeldeModus = zustand.anmeldeModus === "anmelden" ? "registrieren" : "anmelden";
      renderAnmeldung();
      break;
    case "abmelden":
      try { fetch("api/abmelden", { method: "POST", headers: kopf() }).catch(function () {}); } catch (e) {}
      konto.token = "";
      schreiben("kb-token", "");
      eigeneSetzen([]);
      anmeldungNoetig();
      break;
    case "sort":
      zustand.sort = el.getAttribute("data-wert") || "az";
      schreiben("kb-sort", zustand.sort);
      renderListe();
      var aktiv = document.querySelector('.segment [data-wert="' + zustand.sort + '"]');
      if (aktiv) aktiv.focus();
      break;
    case "foto-waehlen":
      var wahl = document.getElementById("kb-f-foto");
      if (wahl) wahl.click();
      break;
    case "foto-weg":
      zustand.formBild = "";
      fotoVorschau();
      break;
    case "export":
      exportieren();
      break;
    case "import":
      var eingabe = document.getElementById("kb-import");
      if (eingabe) eingabe.click();
      break;
  }
}
app.addEventListener("change", function (e) {
  var t = e.target;
  if (!t || !t.getAttribute) return;
  if (t.id === "kb-sort") {
    zustand.sort = t.value;
    schreiben("kb-sort", zustand.sort);
    renderListe();
    var neu = document.getElementById("kb-sort");
    if (neu) neu.focus();
  } else if (t.id === "kb-f-foto") {
    var datei = t.files && t.files[0];
    t.value = "";
    if (!datei) return;
    var hinweis = document.getElementById("kb-f-foto-hinweis");
    if (hinweis) hinweis.textContent = "Foto wird verkleinert ...";
    bildVerkleinern(datei, function (url) {
      if (url) zustand.formBild = url;
      fotoVorschau();
      var h = document.getElementById("kb-f-foto-hinweis");
      if (h) h.textContent = url ? "Das Foto wird verkleinert im Rezept gespeichert." : "Dieses Bild konnte nicht gelesen werden. Versuch es mit einem JPG oder PNG.";
    });
  } else if (t.id === "kb-import") {
    if (t.files && t.files[0]) importieren(t.files[0]);
    t.value = "";
  } else if (t.hasAttribute("data-eksum")) {
    var gruppe = ekGruppen()[+t.getAttribute("data-eksum")];
    if (gruppe) { gruppe.posten.forEach(function (p) { p.ok = t.checked; }); einkaufSpeichern(); }
  } else if (t.hasAttribute("data-ek")) {
    var ij = t.getAttribute("data-ek").split(":"), e2 = einkauf[+ij[0]];
    if (e2 && e2.posten && e2.posten[+ij[1]]) { e2.posten[+ij[1]].ok = t.checked; einkaufSpeichern(); }
  }
});
