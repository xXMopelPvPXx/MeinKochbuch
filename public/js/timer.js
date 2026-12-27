import { toast, toastText } from "./dom.js";

var timer = {};
var tickId = null;
var audio = null;
function uhrzeit(ms) {
  var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60), r = s % 60;
  return m + ":" + (r < 10 ? "0" : "") + r;
}
function timerAnzeigen(btn) {
  var key = btn.getAttribute("data-timer");
  var min = parseFloat(btn.getAttribute("data-minuten")) || 0;
  var t = timer[key];
  var anzeige = btn.querySelector(".timer-anzeige");
  btn.classList.toggle("laeuft", !!t && !t.fertig);
  btn.classList.toggle("fertig", !!t && t.fertig);
  if (!t) {
    anzeige.textContent = "Timer " + uhrzeit(min * 60000);
    btn.setAttribute("aria-label", "Timer über " + uhrzeit(min * 60000) + " Minuten starten");
  } else if (t.fertig) {
    anzeige.textContent = "Fertig!";
    btn.setAttribute("aria-label", "Timer abgelaufen, zurücksetzen");
  } else {
    anzeige.textContent = uhrzeit(t.ende - Date.now()) + " · Stopp";
    btn.setAttribute("aria-label", "Timer läuft, abbrechen");
  }
}
export function alleTimerAnzeigen() {
  Array.prototype.forEach.call(document.querySelectorAll("[data-timer]"), timerAnzeigen);
}
export function timerUmschalten(btn) {
  audioVorbereiten();
  var key = btn.getAttribute("data-timer");
  if (timer[key]) {
    delete timer[key];
  } else {
    var min = parseFloat(btn.getAttribute("data-minuten")) || 0;
    timer[key] = { ende: Date.now() + min * 60000, fertig: false, titel: btn.getAttribute("data-titel") || "Schritt" };
  }
  timerAnzeigen(btn);
  tickStarten();
}
function tick() {
  var jetzt = Date.now(), laeuft = false;
  Object.keys(timer).forEach(function (key) {
    var t = timer[key];
    if (!t.fertig && t.ende <= jetzt) { t.fertig = true; alarm(t.titel); }
    if (!t.fertig) laeuft = true;
  });
  alleTimerAnzeigen();
  if (!laeuft && tickId) { clearInterval(tickId); tickId = null; }
}
function tickStarten() {
  if (!tickId) tickId = setInterval(tick, 250);
  tick();
}
function audioVorbereiten() {
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audio) audio = new AC();
    if (audio.state === "suspended") audio.resume();
  } catch (e) { audio = null; }
}
function piepen() {
  if (!audio) return;
  try {
    var t0 = audio.currentTime;
    [0, 0.4, 0.8].forEach(function (d) {
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = "sine";
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.3);
      o.connect(g);
      g.connect(audio.destination);
      o.start(t0 + d);
      o.stop(t0 + d + 0.32);
    });
  } catch (e) {}
}
function alarm(titel) {
  piepen();
  try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e) {}
  toastText.textContent = "Timer fertig: " + titel;
  toast.hidden = false;
}
