import { alleZutaten, menge, norm, schritteVon } from "./hilfen.js";

/* Ordnet jedem Schritt seine Zutaten samt Menge zu.
   Eingebaute Rezepte legen das im Feld "zutaten" eines Schritts fest. Bei allen anderen
   wird der Text des Schritts nach den Namen aus der Zutatenliste durchsucht. */

var FUELLWOERTER = ["type", "groesse", "grosse", "frisch", "gemahlen", "gehackt", "etwas", "prise", "prisen", "dose", "packung", "paeckchen", "packchen", "wurfel", "stuck", "rolle", "bund", "fur", "zum", "zur", "und", "oder", "der", "die", "das", "den", "dem", "mit", "aus", "ohne", "nach", "ein", "eine", "einen"];

function stamm(wort) {
  var kurz = wort.replace(/(en|er|e|n|s)$/, "");
  return kurz.length >= 3 ? kurz : wort;
}
function woerter(text) {
  return norm(text).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 1 && !/^\d/.test(w); });
}
/* Der eigentliche Name steht vor Klammer, Komma und Zusätzen wie „zum Braten“ */
function kernwoerter(name) {
  var kern = String(name).replace(/\([^)]*\)/g, " ").split(/,|\s(?:zum|zur|für|fürs|aus|in|vom|ohne|mit)\s/i)[0];
  return kern.split(/\soder\s|\sund\s|\//i).map(function (teil) {
    return woerter(teil).filter(function (w) { return FUELLWOERTER.indexOf(w) < 0; });
  }).filter(function (teil) { return teil.length; });
}
function zusatzwoerter(name) {
  var m = /\s(?:zum|zur|für|fürs)\s+(.+)$/i.exec(String(name).replace(/\([^)]*\)/g, " "));
  return m ? woerter(m[1]).map(stamm) : [];
}

/* Wie gut passt die Zutat zum Text? 2: Wort steht so da, 1: nur als Teil („Mehl“ für „Weizenmehl“) */
function treffer(zutat, staemme) {
  var beste = 0;
  kernwoerter(zutat.name).forEach(function (teil) {
    /* Das letzte Wort trägt die Bedeutung: „rote Zwiebeln“ findet „Zwiebel“, aber nicht „rote Linsen“ */
    var kern = stamm(teil[teil.length - 1]);
    if (staemme.indexOf(kern) >= 0 || (/^eier?$/.test(teil[teil.length - 1]) && staemme.some(function (s) { return /^eier?$/.test(s); }))) beste = 2;
    else if (!beste && staemme.some(function (s) { return (s.length >= 4 || s === "ol") && kern.length > s.length && kern.slice(-s.length) === s; })) beste = 1;
  });
  return beste;
}
function gleichesWort(a, b, genau) {
  return kernwoerter(a.name).some(function (x) {
    return kernwoerter(b.name).some(function (y) {
      var s = stamm(x[x.length - 1]), t = stamm(y[y.length - 1]);
      return s === t || !genau && (s.slice(-t.length) === t || t.slice(-s.length) === s);
    });
  });
}

/* Sucht „250 ml Milch“ im Text und liefert die Menge dieser Zutat für genau diesen Schritt */
var EINHEIT = "(kg|g|ml|cl|dl|l|EL|TL)";
function mengeImText(zutat, text) {
  if (typeof zutat.menge !== "number") return null;
  var re = new RegExp("(\\d+(?:[.,]\\d+)?)\\s*" + (zutat.einheit ? EINHEIT + "\\s+" : "") + "(?:[a-zäöüß]+\\s+)?([A-ZÄÖÜ][\\wäöüß-]+)", "g"), m;
  while ((m = re.exec(text))) {
    var einheit = zutat.einheit ? m[2] : "", wort = zutat.einheit ? m[3] : m[2];
    if (einheit.toLowerCase() !== String(zutat.einheit || "").toLowerCase()) continue;
    if (treffer(zutat, [stamm(norm(wort))])) return parseFloat(m[1].replace(",", "."));
  }
  return null;
}

function automatisch(r) {
  var zutaten = alleZutaten(r), schritte = schritteVon(r), benutzt = {};
  var funde = schritte.map(function (s) {
    var text = (s.titel || "") + ". " + (s.text || ""), staemme = woerter(text).map(stamm);
    var passt = zutaten.map(function (z) { return treffer(z, staemme); });
    var hier = zutaten.map(function (z, i) { return i; }).filter(function (i) {
      if (!passt[i]) return false;
      var gleiche = zutaten.map(function (z, j) { return j; }).filter(function (j) { return j !== i && passt[j] && gleichesWort(zutaten[i], zutaten[j]); });
      if (!gleiche.length) return true;
      if (passt[i] === 1 && gleiche.some(function (j) { return passt[j] === 2; })) return false;
      gleiche = gleiche.filter(function (j) { return gleichesWort(zutaten[i], zutaten[j], true); });
      if (!gleiche.length) return true;
      /* „Butter zum Braten“ und „Butter zum Karamellisieren“: der Zusatz entscheidet, sonst die noch nicht benutzte */
      function zusatz(j) { return zusatzwoerter(zutaten[j].name).some(function (w) { return staemme.indexOf(w) >= 0; }); }
      if (gleiche.concat(i).some(zusatz)) return zusatz(i);
      var ohneZusatz = gleiche.concat(i).filter(function (j) { return !zusatzwoerter(zutaten[j].name).length; });
      if (ohneZusatz.length === 1) return ohneZusatz[0] === i;
      return !benutzt[i] || gleiche.every(function (j) { return benutzt[j]; });
    });
    hier.forEach(function (i) { benutzt[i] = true; });
    return hier.map(function (i) { return { i: i, genau: mengeImText(zutaten[i], s.text || "") }; });
  });
  return funde.map(function (hier) {
    return hier.map(function (f) {
      var z = zutaten[f.i], zeile = { menge: z.menge, einheit: z.einheit, name: z.name };
      if (f.genau !== null) { zeile.menge = f.genau; return zeile; }
      var alle = [];
      funde.forEach(function (x) { x.forEach(function (y) { if (y.i === f.i) alle.push(y); }); });
      if (alle.length < 2 || z.menge == null || z.menge === "") return zeile;
      var ohne = alle.filter(function (y) { return y.genau === null; });
      if (ohne.length === 1 && typeof z.menge === "number") {
        var rest = z.menge - alle.reduce(function (n, y) { return n + (y.genau || 0); }, 0);
        if (rest > 0) { zeile.menge = Math.round(rest * 1000) / 1000; return zeile; }
      }
      zeile.notiz = "insgesamt, für mehrere Schritte";
      return zeile;
    });
  });
}

/* Löst die Angaben eines eingebauten Rezepts auf:
   "Zucker"                              ganze Menge aus der Zutatenliste
   { "name": "Milch", "anteil": 0.5 }    ein Teil davon
   { "name": "Salz", "menge": "1 Prise" } eigene Angabe
   { "name": "Eigelbe", "menge": 4, "aus": 2 } in Schritt 2 vorbereitet */
function festgelegt(r, angaben) {
  var zutaten = alleZutaten(r), zeilen = [];
  for (var n = 0; n < angaben.length; n++) {
    var a = typeof angaben[n] === "string" ? { name: angaben[n] } : angaben[n];
    if (!a || !a.name) return null;
    var z = zutaten.filter(function (x) { return norm(x.name).replace(/\s+/g, " ") === norm(a.name).replace(/\s+/g, " "); })[0];
    if (!z && a.menge == null && !a.aus) return null;
    var zeile = { name: a.name, menge: a.menge, einheit: a.einheit, notiz: a.notiz, aus: a.aus };
    if (a.menge == null && z) {
      zeile.einheit = z.einheit;
      zeile.menge = typeof z.menge === "number" ? z.menge * (a.anteil || 1) : z.menge;
    }
    zeilen.push(zeile);
  }
  return zeilen;
}

/* Liefert für jeden Schritt eine Liste aus { menge, name, notiz } mit fertig umgerechneter Menge */
export function schrittZutaten(r, faktor) {
  var auto = null;
  return schritteVon(r).map(function (s, i) {
    var zeilen = Array.isArray(s.zutaten) ? festgelegt(r, s.zutaten) : null;
    if (!zeilen) zeilen = (auto = auto || automatisch(r))[i];
    return zeilen.map(function (z) {
      return { menge: menge(z, faktor), name: z.name, notiz: z.notiz || (z.aus ? "aus Schritt " + z.aus : ""), vorbereitet: !!z.aus };
    });
  });
}
/* Mengen im Fließtext rechnen nicht mit. Steht dort eine, braucht es bei anderer Portionszahl einen Hinweis. */
export function textNenntMengen(text) {
  return /\d\s*(?:kg|g|ml|cl|dl|l|EL|TL)(?=[\s,.)]|$)/.test(text || "");
}
