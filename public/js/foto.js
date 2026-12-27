export function bildOk(r) { return !!(r && typeof r.bild === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(r.bild)); }
/* Verkleinert ein Foto so weit, dass es mit dem Rezept gespeichert werden kann */
export function bildVerkleinern(datei, fertig) {
  var leser = new FileReader();
  leser.onerror = function () { fertig(""); };
  leser.onload = function () {
    var img = new Image();
    img.onerror = function () { fertig(""); };
    img.onload = function () {
      var max = 1000, q = 0.76, url = "";
      try {
        for (var i = 0; i < 6; i++) {
          var f = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.width * f));
          c.height = Math.max(1, Math.round(img.height * f));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          url = c.toDataURL("image/jpeg", q);
          if (url.length < 190000) break;
          max = Math.round(max * 0.8);
          q -= 0.06;
        }
      } catch (e) { url = ""; }
      fertig(url && url.length < 230000 ? url : "");
    };
    img.src = String(leser.result);
  };
  leser.readAsDataURL(datei);
}
