export function lesen(key, ersatz) {
  try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? ersatz : v; } catch (e) { return ersatz; }
}
export function schreiben(key, wert) {
  try { localStorage.setItem(key, JSON.stringify(wert)); return true; } catch (e) { return false; }
}
