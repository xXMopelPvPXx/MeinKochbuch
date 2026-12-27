  /* ---------- Entwurf: das Formular merkt sich, was getippt wurde ---------- */
  var ENTWURF_KEY = "kb-entwurf", entwurfTimer = null;
  var ENTWURF_FELDER = ["titel", "kategorie", "portionen", "zutaten", "schritte", "vor", "ruhe", "gar", "tags", "beschreibung", "tipps", "quelle", "autor"];
  var formInfo = { neu: true, ziel: "neu" };
  function entwurfLesen() {
    try {
      var e = JSON.parse(localStorage.getItem(ENTWURF_KEY));
      return e && typeof e === "object" && e.f && typeof e.f === "object" ? e : null;
    } catch (x) { return null; }
  }
  function entwurfWeg() {
    clearTimeout(entwurfTimer);
    entwurfTimer = null;
    try { localStorage.removeItem(ENTWURF_KEY); } catch (x) {}
  }
  function entwurfSichern() {
    clearTimeout(entwurfTimer);
    entwurfTimer = null;
    if (!document.getElementById("kb-form")) return;
    var f = {};
    ENTWURF_FELDER.forEach(function (n) { var el = document.getElementById("kb-f-" + n); if (el) f[n] = String(el.value).slice(0, 20000); });
    var p = document.getElementById("kb-f-privat");
    if (p) f.privat = !!p.checked;
    if (formInfo.ziel === "neu" && !formBild && !String((f.titel || "") + (f.zutaten || "") + (f.schritte || "") + (f.beschreibung || "")).trim()) {
      try { localStorage.removeItem(ENTWURF_KEY); } catch (x) {}
      return;
    }
    var e = { ziel: formInfo.ziel, t: Date.now(), f: f, url: zustand.importUrl || "" };
    if (formBild && formBild.length < 700000) e.bild = formBild;
    try { localStorage.setItem(ENTWURF_KEY, JSON.stringify(e)); }
    catch (x) { delete e.bild; try { localStorage.setItem(ENTWURF_KEY, JSON.stringify(e)); } catch (y) {} }
  }
  function entwurfMerken() {
    clearTimeout(entwurfTimer);
    entwurfTimer = setTimeout(entwurfSichern, 400);
  }
  function autoAus(id) { var el = document.getElementById(id); if (el) el.removeAttribute("data-auto"); }
  function entwurfEinspielen() {
    var e = entwurfLesen(), kasten = document.getElementById("kb-f-entwurf");
    if (!e || !kasten || e.ziel !== formInfo.ziel || !e.t || Date.now() - e.t > 30 * 86400000) return false;
    ENTWURF_FELDER.forEach(function (n) {
      var el = document.getElementById("kb-f-" + n);
      if (el && typeof e.f[n] === "string") el.value = e.f[n];
    });
    var p = document.getElementById("kb-f-privat");
    if (p) p.checked = !!e.f.privat;
    if (typeof e.bild === "string" && e.bild.indexOf("data:image/") === 0) { formBild = e.bild; fotoVorschau(); }
    zustand.importUrl = typeof e.url === "string" ? e.url : "";
    ["kb-f-kategorie", "kb-f-gar", "kb-f-ruhe"].forEach(autoAus);
    if (e.f.beschreibung || e.f.tipps || e.f.quelle) { var mehr = document.querySelector(".form-mehr"); if (mehr) mehr.open = true; }
    var wann = new Date(e.t), heuteTag = new Date().toDateString() === wann.toDateString();
    var uhr = ("0" + wann.getHours()).slice(-2) + ":" + ("0" + wann.getMinutes()).slice(-2) + " Uhr";
    kasten.querySelector("span").textContent = (formInfo.ziel === "neu" ? "Dein Entwurf" : "Deine ungespeicherten Änderungen") + " von " +
      (heuteTag ? "heute, " + uhr : datum(tagKey(wann)) + ", " + uhr) + (formInfo.ziel === "neu" ? " ist wieder da." : " sind wieder da.");
    kasten.hidden = false;
    return true;
  }

  /* ---------- Vorschläge: Zeiten aus den Schritten, Stichwörter aus den Zutaten ---------- */
  var RUHE_RE = /ruhen|rasten|gehen lassen|aufgehen|gehzeit|k(?:ü|ue)hl|kalt stellen|ziehen lassen|durchziehen|quellen|einweichen|marinier|fest werden|ausk(?:ü|ue)hlen|abk(?:ü|ue)hlen|gefrier|über nacht/i;
  var FLEISCH_RE = /fleisch|\bhack|hahnchen|huhn|huhner|pute|truthahn|schinken|speck|bacon|salami|wurst|wurstchen|\brind|schwein|lamm|kalb|ente\b|gans\b|fisch|lachs|garnele|krabbe|shrimp|sardelle|anchovi|gelatine|schnitzel|steak|chorizo|kassler|leber|mett|muschel|forelle|kabeljau|hering|matjes|scampi|kotelett|gulasch|filet/;
  function vorschlaegeNeu(gruppen, schritte) {
    var ziel = document.getElementById("kb-f-vorschlaege");
    if (!ziel) return;
    var gar = 0, ruhe = 0, chips = [];
    schritte.forEach(function (s) {
      if (!s.timer) return;
      if (RUHE_RE.test((s.titel || "") + " " + s.text)) ruhe += s.timer; else gar += s.timer;
    });
    [["kb-f-gar", Math.round(gar), "Garzeit"], ["kb-f-ruhe", Math.round(ruhe), "Ruhezeit"]].forEach(function (x) {
      var f = document.getElementById(x[0]);
      if (!f) return;
      if (f.hasAttribute("data-auto")) f.value = x[1] || "";                       // neues Rezept, Feld noch nicht angefasst
      else if (!f.value && x[1] > 0) chips.push([x[0] + "=" + x[1], x[2] + " " + dauer(x[1])]);
    });
    var tagFeld = document.getElementById("kb-f-tags"), tags = tagFeld ? tagFeld.value.toLowerCase() : "", namen = [];
    gruppen.forEach(function (g) { g.liste.forEach(function (z) { namen.push(norm(z.name)); }); });
    if (namen.length >= 2 && !/vegetarisch|vegan/.test(tags) && !namen.some(function (n) { return FLEISCH_RE.test(n); })) chips.push(["tag=vegetarisch", "+ vegetarisch"]);
    var zeit = 0;
    ["kb-f-vor", "kb-f-ruhe", "kb-f-gar"].forEach(function (id) { var f = document.getElementById(id); zeit += f ? parseInt(f.value, 10) || 0 : 0; });
    if (zeit > 0 && zeit <= 30 && !/schnell/.test(tags)) chips.push(["tag=schnell", "+ schnell"]);
    ziel.hidden = !chips.length;
    ziel.innerHTML = chips.length ? '<span class="feld-label">Vorschläge</span><div class="vorschlag-reihe">' + chips.map(function (c) {
      return '<button type="button" class="knopf vorschlag" data-aktion="vorschlag" data-wert="' + esc(c[0]) + '">' + esc(c[1]) + '</button>';
    }).join("") + '</div>' : "";
    var auto = document.getElementById("kb-f-zeit-hinweis");
    if (auto) auto.hidden = !(document.querySelector("#kb-f-gar[data-auto], #kb-f-ruhe[data-auto]") && (gar >= 0.5 || ruhe >= 0.5));
  }
  function vorschlagNehmen(wert) {
    var teile = String(wert || "").split("="), f;
    if (teile[0] === "tag") {
      f = document.getElementById("kb-f-tags");
      if (f) f.value = (f.value.trim() ? f.value.trim().replace(/,\s*$/, "") + ", " : "") + teile[1];
    } else {
      f = document.getElementById(teile[0]);
      if (f) { f.value = teile[1]; f.removeAttribute("data-auto"); }
    }
    vorschauNeu();
    entwurfMerken();
  }
  function fussHinweisNeu(zutatenZahl, schritteZahl) {
    var h = document.getElementById("kb-f-fuss-hinweis"), t = document.getElementById("kb-f-titel");
    if (!h) return;
    var fehlt = !zutatenZahl && !schritteZahl ? "Zutaten und Schritte fehlen" : !zutatenZahl ? "Zutaten fehlen" : !schritteZahl ? "Schritte fehlen" : "";
    h.textContent = fehlt && t && t.value.trim() ? fehlt + " noch. Du kannst trotzdem speichern, das Rezept wird dann als Entwurf abgelegt." : "";
  }

  /* ---------- Rezepte von außen: Teilen-Menü, Browser-Knopf, Zwischenablage ---------- */
  function seitenName(url) {
    var m = /^https?:\/\/([^\/?#]+)/i.exec(String(url || ""));
    return m ? m[1].replace(/^www\./, "") : "";
  }
  /* Liest, was beim Öffnen mitgegeben wurde, und räumt die Adresse danach auf */
  function eingangLesen() {
    var h = location.hash || "", q = location.search || "", gefunden = false;
    if (h.indexOf("#kb-daten=") === 0) {
      var daten = null;
      try { daten = JSON.parse(decodeURIComponent(h.slice(10))); } catch (e) { daten = null; }
      if (daten && typeof daten === "object") {
        var von = typeof daten.u === "string" && /^https:\/\//.test(daten.u) ? daten.u.slice(0, 500) : "";
        if (daten.r && typeof daten.r === "object" && !Array.isArray(daten.r)) zustand.angebot = { art: "ld", ld: daten.r, url: von };
        else if (typeof daten.t === "string" && daten.t.trim().length >= 20) zustand.angebot = { art: "text", text: daten.t.slice(0, 20000), url: von };
      }
      gefunden = true;
    } else if (/[?&](?:url|text|title)=/.test(q)) {
      var p = null;
      try { p = new URLSearchParams(q); } catch (e) { p = null; }
      if (p) {
        var text = (p.get("text") || "").slice(0, 20000), m = /https:\/\/[^\s<>"']+/.exec((p.get("url") || "") + " " + text);
        var alsApp = false;
        try { alsApp = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) {}
        if (m) zustand.angebot = { art: "url", url: m[0].slice(0, 500), sofort: alsApp };
        else if (text.trim().length >= 20) zustand.angebot = { art: "text", text: text, url: "", sofort: true };
      }
      gefunden = true;
    }
    if (gefunden) {
      try { history.replaceState(null, "", location.pathname + "#neu"); } catch (e) { try { location.hash = "neu"; } catch (x) {} }
      gezeigt = null;
    }
    return gefunden;
  }
  function angebotZeigen() {
    var a = zustand.angebot, kasten = document.getElementById("kb-f-angebot");
    if (!a || !kasten) return;
    if (a.sofort) { zustand.angebot = null; angebotAnnehmen(a); return; }
    var seite = seitenName(a.url), name = a.art === "ld" && typeof a.ld.name === "string" ? a.ld.name.slice(0, 120) : "";
    kasten.querySelector("span").textContent = a.art === "ld" ? (name ? "„" + name + "“" : "Ein Rezept") + (seite ? " von " + seite : "") + " übernehmen?"
      : a.art === "url" ? "Den Link" + (seite ? " von " + seite : "") + " übernehmen?"
      : "Den markierten Text" + (seite ? " von " + seite : "") + " übernehmen?";
    kasten.hidden = false;
  }
  function angebotAnnehmen(a) {
    var kasten = document.getElementById("kb-f-angebot"), status = document.getElementById("kb-f-import-status");
    if (kasten) kasten.hidden = true;
    if (!a) return;
    if (a.art === "url") {
      var feldEl = document.getElementById("kb-f-url");
      if (feldEl) { feldEl.value = a.url; webImport(); }
    } else if (a.art === "text") {
      var box = document.getElementById("kb-f-roh-box"), roh = document.getElementById("kb-f-roh");
      if (box && roh) { box.open = true; roh.value = a.text; textImport(); if (linkOk(a.url)) zustand.importUrl = a.url; }
    } else if (a.art === "ld") {
      if (status) status.textContent = "Übernehme das Rezept …";
      importSenden({ ld: a.ld, url: a.url });
    }
  }
  /* Schickt einen Link oder fertige Rezeptdaten an den Server und füllt mit der Antwort das Formular */
  function importSenden(inhalt) {
    fetch("api/import", { method: "POST", headers: kopf({ "Content-Type": "application/json" }), body: JSON.stringify(inhalt) }).then(function (a) {
      return a.json().then(function (d) { return { ok: a.ok, d: d || {} }; });
    }).then(function (x) {
      var status = document.getElementById("kb-f-import-status");
      if (!status) return;
      if (!x.ok || !x.d.rezept) {
        status.textContent = x.d.fehler || "Das hat nicht geklappt.";
        var box = document.getElementById("kb-f-roh-box"), roh = document.getElementById("kb-f-roh");
        if (x.d.einfuegen && box && roh) { box.open = true; roh.focus(); }
        return;
      }
      var rz = x.d.rezept;
      formFuellen(rz);
      zustand.importUrl = rz.quelleUrl || "";
      entwurfMerken();
      var blob = rz.bild ? datenUrlZuBlob(rz.bild) : null;
      if (blob) bildVerkleinern(blob, function (klein) { if (klein) { formBild = klein; fotoVorschau(); entwurfMerken(); } });
      status.textContent = "Übernommen: " + (rz.zutaten || []).length + " Zutaten und " + (rz.schritte || []).length + " Schritte. Bitte prüfe beides und speichere dann.";
      var titel = document.getElementById("kb-f-titel");
      if (titel) titel.focus();
    }).catch(function () {
      var st = document.getElementById("kb-f-import-status");
      if (st) st.textContent = "Der Server ist gerade nicht erreichbar.";
    });
  }
  function webImport() {
    var feldEl = document.getElementById("kb-f-url"), status = document.getElementById("kb-f-import-status");
    if (!feldEl || !status) return;
    var url = feldEl.value.trim();
    if (/^www\./i.test(url)) url = "https://" + url;
    if (!/^https:\/\//i.test(url)) { status.textContent = "Bitte eine vollständige Adresse eingeben, die mit https:// beginnt."; return; }
    status.textContent = "Lese das Rezept von der Seite …";
    importSenden({ url: url });
  }
  /* Was in der Zwischenablage oder im Linkfeld landet: ein Link wird abgerufen, längerer Text aufgeteilt */
  function eingefuegt(text) {
    text = String(text || "").trim();
    var status = document.getElementById("kb-f-import-status"), feldEl = document.getElementById("kb-f-url");
    var m = /(?:https:\/\/|www\.)[^\s<>"']+/i.exec(text);
    if (m && text.length < 600 && feldEl) { feldEl.value = m[0]; webImport(); return; }
    var box = document.getElementById("kb-f-roh-box"), roh = document.getElementById("kb-f-roh");
    if (text.length >= 40 && box && roh) { if (feldEl) feldEl.value = ""; box.open = true; roh.value = text.slice(0, 20000); textImport(); return; }
    if (status) status.textContent = "In der Zwischenablage ist weder ein Link noch ein Rezepttext.";
  }
  function ausZwischenablage() {
    var status = document.getElementById("kb-f-import-status");
    function geht_nicht() { if (status) status.textContent = "Der Browser gibt die Zwischenablage nicht frei. Tippe lange in das Feld und wähle „Einfügen“."; }
    try { navigator.clipboard.readText().then(eingefuegt, geht_nicht); } catch (e) { geht_nicht(); }
  }
  /* Der Knopf für die Lesezeichenleiste: liest die Rezeptdaten der gerade offenen Seite und öffnet damit das Kochbuch */
  function lesezeichenCode() {
    var ziel = location.origin + location.pathname;
    return "javascript:(function(){var K=" + JSON.stringify(ziel) + ";" +
      "function f(o,t){if(!o||t>6)return null;if(Array.isArray(o)){for(var i=0;i<o.length;i++){var r=f(o[i],t+1);if(r)return r}return null}" +
      "if(typeof o!='object')return null;var y=o['@type'];if(y=='Recipe'||(Array.isArray(y)&&y.indexOf('Recipe')>-1))return o;" +
      "return f(o['@graph'],t+1)||f(o.mainEntity,t+1)||f(o.mainEntityOfPage,t+1)}" +
      "var r=null,s=document.querySelectorAll('script[type=\"application/ld+json\"]'),d={},u=location.href.slice(0,480);" +
      "for(var i=0;i<s.length&&!r;i++){try{r=f(JSON.parse(s[i].textContent),0)}catch(e){}}" +
      "if(r){['@type','name','description','recipeYield','prepTime','cookTime','totalTime','recipeIngredient','recipeInstructions','recipeCategory','keywords','author','image'].forEach(function(k){if(r[k]!=null)d[k]=r[k]});d={u:u,r:d}}" +
      "else{var t=String(window.getSelection?window.getSelection():'').trim();" +
      "if(t.length<40){alert('Auf dieser Seite stehen keine Rezeptdaten, die sich automatisch lesen lassen. Markiere den Rezepttext mit der Maus und klicke noch einmal.');return}d={u:u,t:t.slice(0,12000)}}" +
      "var a=K+'#kb-daten='+encodeURIComponent(JSON.stringify(d));if(!window.open(a))location.href=a})();";
  }

