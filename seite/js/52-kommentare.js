  /* ---------- Kommentare aus der Familie ---------- */
  function kommentareHtml(r) {
    if (!online()) return "";
    var liste = Array.isArray(kommentare[r.id]) ? kommentare[r.id] : [], st = zustand.kStern || 0;
    return '<aside class="persoenlich familie-stimmen" id="kb-stimmen" aria-labelledby="kb-st-h"><h2 id="kb-st-h">Aus der Familie</h2>' +
      (liste.length ? '<ul class="stimmen">' + liste.map(function (k) {
        var tag = k.t ? datum(tagKey(new Date(k.t * 1000))) : "";
        return '<li><span class="autor-bild" aria-hidden="true">' + esc(String(k.name || "?").charAt(0).toUpperCase()) + '</span><div>' +
          '<p class="stimme-kopf"><b>' + esc(k.name || "") + '</b>' + (k.gekocht ? '<span class="tag neutral">nachgekocht</span>' : '') +
            (k.sterne ? '<span class="stimme-sterne" aria-label="' + k.sterne + ' von 5 Sternen">' + new Array(k.sterne + 1).join("★") + '</span>' : '') +
            '<small>' + tag + '</small></p>' +
          (k.text ? '<p class="stimme-text">' + esc(k.text) + '</p>' : '') +
          (k.wer === konto.schluessel || konto.admin ? '<button type="button" class="textknopf" data-aktion="stimme-weg" data-wert="' + esc(k.k) + '">Entfernen</button>' : '') +
          '</div></li>';
      }).join("") + '</ul>' : '') +
      '<form data-form="stimme"><label class="sr" for="kb-stimme">Kommentar für die Familie</label>' +
        '<textarea id="kb-stimme" rows="2" maxlength="1000" placeholder="Wie war es? Was würdest du ändern?"></textarea>' +
        '<div class="stimme-zeile"><div class="sterne" role="group" aria-label="Sterne für die Familie">' + [1, 2, 3, 4, 5].map(function (n) {
          return '<button type="button" data-aktion="k-stern" data-wert="' + n + '" aria-pressed="' + (n <= st) + '" aria-label="' + n + (n === 1 ? ' Stern' : ' Sterne') + '">' + ICON.stern + '</button>';
        }).join("") + '</div>' +
        '<label class="haken-zeile" for="kb-stimme-gekocht"><input type="checkbox" id="kb-stimme-gekocht"> Nachgekocht</label>' +
        '<button type="submit" class="knopf">Abschicken</button></div></form>' +
      '<p class="status" id="kb-stimme-status" role="status" aria-live="polite"></p></aside>';
  }
  function kommentareNeu(r) {
    var el = document.getElementById("kb-stimmen");
    if (el) el.outerHTML = kommentareHtml(r);
  }
  function familienSterne(r) {
    var liste = (Array.isArray(kommentare[r.id]) ? kommentare[r.id] : []).filter(function (k) { return k.sterne; });
    if (!liste.length) return "";
    var schnitt = liste.reduce(function (s, k) { return s + k.sterne; }, 0) / liste.length;
    return '<span class="schnitt" title="Bewertung der Familie">★ ' + schnitt.toFixed(1).replace(".", ",") + '</span>';
  }

  /* ---------- Rezept von einer Webseite übernehmen ---------- */
  function datenUrlZuBlob(url) {
    var teile = /^data:([^;]+);base64,(.*)$/.exec(url);
    if (!teile) return null;
    var roh = atob(teile[2]), bytes = new Uint8Array(roh.length);
    for (var i = 0; i < roh.length; i++) bytes[i] = roh.charCodeAt(i);
    return new Blob([bytes], { type: teile[1] });
  }
  /* ---------- Fotos zu einzelnen Schritten ---------- */
  var formSchrittBilder = {};
  function schrittFotosHtml() {
    var keys = Object.keys(formSchrittBilder).map(Number).sort(function (a, b) { return a - b; });
    return keys.map(function (i) {
      return '<span class="schrittfoto"><img src="' + esc(formSchrittBilder[i]) + '" alt="Foto zu Schritt ' + (i + 1) + '"><b>Schritt ' + (i + 1) + '</b>' +
        '<button type="button" class="knopf rund" data-aktion="schrittfoto-weg" data-wert="' + i + '" aria-label="Foto zu Schritt ' + (i + 1) + ' entfernen">' + ICON.minus + '</button></span>';
    }).join("");
  }
  function schrittFotosNeu() {
    var el = document.getElementById("kb-f-schrittfotos");
    if (el) el.innerHTML = schrittFotosHtml();
  }

