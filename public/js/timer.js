import { overlay, toast, toastText } from "./dom.js";
import { esc, schritteVon } from "./hilfen.js";
import { rezeptNachId } from "./rezepte.js";
import { konto } from "./server.js";
import { lesen, schreiben } from "./speicher.js";
import { ICON } from "./symbole.js";
import { zustand } from "./zustand.js";

/* Laufende Timer, Schlüssel ist "rezept-id:schritt". Sie überstehen einen Seitenwechsel und das Neuladen.
   rest ist nur gesetzt, solange der Timer angehalten ist. */
var timer = lesen("kb-timer", {});
if (!timer || typeof timer !== "object" || Array.isArray(timer)) timer = {};
Object.keys(timer).forEach(function (key) {
  var t = timer[key];
  if (!t || typeof t.ende !== "number" || (t.rest == null && Date.now() - t.ende > 3600000)) delete timer[key];
});

var leiste = document.getElementById("kb-timer");
var tickId = null, audio = null, alarmId = null, alarmKey = null;

function uhrzeit(ms) {
  var s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, r = s % 60;
  return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (r < 10 ? "0" : "") + r;
}
function uebrig(t) { return t.rest != null ? t.rest : t.ende - Date.now(); }
function anzeige(t) { return t.fertig ? "Fertig!" : uhrzeit(uebrig(t)); }
function zustandVon(t) { return !t ? "" : t.fertig ? "fertig" : t.rest != null ? "pause" : "laeuft"; }
export function timerSchluessel(r, i) { return r.id + ":" + i; }
export function schrittTitel(s, i) { return s.titel || "Schritt " + (i + 1); }

/* ---------- Anzeigen ---------- */

/* Knopf unter einem Schritt auf der Rezeptseite. Läuft der Timer, führt er in den Kochmodus. */
export function timerKnopf(r, i) {
  var s = schritteVon(r)[i], minuten = +s.timer || 0;
  if (!(minuten > 0)) return "";
  return '<button type="button" class="knopf timer" data-aktion="timer-knopf" data-timer="' + timerSchluessel(r, i) + '" data-minuten="' + minuten + '">' +
    ICON.uhr + '<span class="timer-anzeige"></span></button>';
}
/* Großes Bedienfeld im Kochmodus */
export function timerFeld(r, i) {
  var minuten = +schritteVon(r)[i].timer || 0;
  return minuten > 0 ? '<div class="timer-feld" data-timerfeld="' + timerSchluessel(r, i) + '" data-minuten="' + minuten + '"></div>' : "";
}
function feldHtml(key, t, minuten) {
  function k(name, icon, text, klasse) {
    return '<button type="button" class="knopf' + (klasse || "") + '" data-aktion="' + name + '" data-timer="' + key + '" data-minuten="' + minuten + '">' + icon + '<span>' + text + '</span></button>';
  }
  if (!t) return k("timer-start", ICON.uhr, "Timer starten, " + uhrzeit(minuten * 60000), " dotter");
  return '<span class="timer-zeit" data-zeit="' + key + '" role="timer"></span><div class="timer-knoepfe">' +
    (t.fertig ? "" : t.rest != null ? k("timer-weiter", ICON.abspielen, "Weiter") : k("timer-pause", ICON.pause, "Anhalten")) +
    k("timer-plus", ICON.plus, "1 Min.") + k("timer-stopp", ICON.schliessen, t.fertig ? "Ausschalten" : "Beenden") + '</div>';
}
function leistenEintrag(key) {
  var t = timer[key];
  return '<div class="timer-eintrag ' + zustandVon(t) + '">' +
    '<button type="button" class="timer-oeffnen" data-aktion="timer-oeffnen" data-timer="' + key + '" aria-label="Zurück in den Kochmodus: ' + esc(t.titel) + '">' +
      ICON.uhr + '<span class="timer-zeit" data-zeit="' + key + '"></span>' +
      '<span class="timer-name"><b>' + esc(t.titel) + '</b><span>' + esc(t.rezept) + '</span></span></button>' +
    '<button type="button" class="timer-weg" data-aktion="timer-stopp" data-timer="' + key + '" aria-label="Timer beenden: ' + esc(t.titel) + '">' + ICON.schliessen + '</button></div>';
}
function setzen(el, html) { if (el && el.kbHtml !== html) { el.kbHtml = html; el.innerHTML = html; } }

export function alleTimerAnzeigen() {
  var imKochmodus = !overlay.hidden && overlay.classList.contains("kochmodus");
  var offen = imKochmodus ? overlay.querySelector("[data-timerfeld]") : null;
  var offenKey = offen ? offen.getAttribute("data-timerfeld") : "";
  var keys = Object.keys(timer).sort(function (a, b) { return uebrig(timer[a]) - uebrig(timer[b]); });
  if (offen) {
    var t = timer[offenKey];
    offen.className = "timer-feld " + zustandVon(t);
    setzen(offen, feldHtml(offenKey, t, offen.getAttribute("data-minuten")));
  }
  /* Im Kochmodus stehen dort nur die Timer der anderen Schritte */
  var andere = keys.filter(function (k) { return k !== offenKey; });
  setzen(imKochmodus ? document.getElementById("kb-koch-timer") : null, andere.map(leistenEintrag).join(""));
  var zeigen = !imKochmodus && keys.length > 0 && !(konto.noetig && !konto.name);
  leiste.hidden = !zeigen;
  document.documentElement.classList.toggle("mit-timer", zeigen);
  setzen(leiste, zeigen ? keys.map(leistenEintrag).join("") : "");
  Array.prototype.forEach.call(document.querySelectorAll("[data-zeit]"), function (el) {
    var x = timer[el.getAttribute("data-zeit")], text = x ? anzeige(x) : "";
    if (el.textContent !== text) el.textContent = text;
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-aktion="timer-knopf"]'), function (el) {
    var x = timer[el.getAttribute("data-timer")];
    var dauer = uhrzeit((parseFloat(el.getAttribute("data-minuten")) || 0) * 60000);
    el.classList.remove("laeuft", "pause", "fertig");
    if (x) el.classList.add(zustandVon(x));
    var text = x ? anzeige(x) + (x.fertig ? "" : x.rest != null ? " angehalten" : "") : "Timer " + dauer;
    var ziel = el.querySelector(".timer-anzeige");
    if (ziel.textContent !== text) ziel.textContent = text;
    el.setAttribute("aria-label", x ? "Timer läuft, zurück in den Kochmodus" : "Timer über " + dauer + " Minuten starten");
  });
}

/* ---------- Bedienen ---------- */
function geaendert() {
  schreiben("kb-timer", timer);
  if (Object.keys(timer).some(function (k) { return zustandVon(timer[k]) === "laeuft"; })) {
    if (!tickId) tickId = setInterval(tick, 250);
  } else if (tickId) { clearInterval(tickId); tickId = null; }
  alleTimerAnzeigen();
}
export function timerLaeuft(key) { return !!timer[key]; }
export function timerStarten(key, minuten) {
  var ort = timerOrt(key);
  if (!ort) return;
  audioVorbereiten();
  timer[key] = {
    ende: Date.now() + minuten * 60000, rest: null, fertig: false,
    titel: schrittTitel(schritteVon(ort.rezept)[ort.schritt], ort.schritt), rezept: ort.rezept.titel,
    portionen: zustand.portionen[ort.rezept.id] || null
  };
  geaendert();
}
export function timerPause(key) {
  var t = timer[key];
  if (!t || t.fertig || t.rest != null) return;
  t.rest = Math.max(0, t.ende - Date.now());
  geaendert();
}
export function timerWeiter(key) {
  var t = timer[key];
  if (!t || t.rest == null) return;
  audioVorbereiten();
  t.ende = Date.now() + t.rest;
  t.rest = null;
  geaendert();
}
export function timerPlus(key) {
  var t = timer[key];
  if (!t) return;
  audioVorbereiten();
  if (t.rest != null) t.rest += 60000;
  else t.ende = Math.max(Date.now(), t.ende) + 60000;
  t.fertig = false;
  alarmAus(key);
  geaendert();
}
export function timerStoppen(key) {
  delete timer[key];
  alarmAus(key);
  geaendert();
}
/* Rezept und Schritt zu einem Timer, null wenn es das Rezept nicht mehr gibt */
export function timerOrt(key) {
  var teile = String(key).split(":"), r = rezeptNachId(teile[0]), i = +teile[1];
  if (!r || !schritteVon(r)[i]) return null;
  if (timer[key] && timer[key].portionen && !zustand.portionen[r.id]) zustand.portionen[r.id] = timer[key].portionen;
  return { rezept: r, schritt: i };
}
function tick() {
  var neu = false;
  Object.keys(timer).forEach(function (key) {
    var t = timer[key];
    if (!t.fertig && t.rest == null && t.ende <= Date.now()) { t.fertig = true; neu = true; alarm(key); }
  });
  if (neu) geaendert(); else alleTimerAnzeigen();
}

/* ---------- Alarm: piept alle drei Sekunden, höchstens eine Minute lang ---------- */
function audioVorbereiten() {
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audio) audio = new AC();
    if (audio.state === "suspended") audio.resume();
  } catch (e) { audio = null; }
}
function piepen() {
  try { if (navigator.vibrate) navigator.vibrate([300, 150, 300]); } catch (e) {}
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
function alarm(key) {
  clearInterval(alarmId);
  alarmKey = key;
  piepen();
  var bis = Date.now() + 60000;
  alarmId = setInterval(function () { if (Date.now() > bis) clearInterval(alarmId); else piepen(); }, 3000);
  toastText.textContent = "Timer fertig: " + timer[key].titel;
  document.getElementById("kb-toast-schritt").setAttribute("data-timer", key);
  toast.hidden = false;
}
/* Ohne key: den aktuellen Alarm ausschalten, egal welcher Timer es ist */
export function alarmAus(key) {
  if (key && key !== alarmKey) return;
  clearInterval(alarmId);
  alarmKey = null;
  toast.hidden = true;
}
export function timerFortsetzen() { geaendert(); }
