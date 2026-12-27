/* Prüft die API gegen den laufenden Entwicklungsserver: erst `npm run dev`, dann `npm test`. */
import assert from "node:assert/strict";
import { test } from "node:test";

const BASIS = process.env.KOCHBUCH_URL || "http://localhost:5173";
const CODE = process.env.FAMILIENCODE;
const lauf = Date.now().toString(36);

async function api(methode, pfad, { token, daten } = {}) {
  const antwort = await fetch(BASIS + "/api/" + pfad, {
    method: methode,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
    body: daten && JSON.stringify(daten)
  });
  return { status: antwort.status, ...(await antwort.json()) };
}
const konto = (name, extra) => ({ name: name + " " + lauf, passwort: "geheim-1", familiencode: CODE, ...extra });
const neu = async (name) => (await api("POST", "registrieren", { daten: konto(name) })).token;
const ids = (x) => x.rezepte.map((r) => r.id);

test("Ohne Anmeldung gibt es keine Rezepte", async () => {
  const x = await api("GET", "rezepte");
  assert.equal(x.status, 401);
  assert.equal(x.familiencode, true);
  assert.equal((await api("GET", "rezepte", { token: "falsch" })).status, 401);
});

test("Registrieren braucht den Familiencode und einen freien Namen", async () => {
  assert.equal((await api("POST", "registrieren", { daten: konto("Eva", { familiencode: "falsch" }) })).status, 403);
  assert.equal((await api("POST", "registrieren", { daten: konto("Eva", { familiencode: undefined }) })).status, 403);
  assert.equal((await api("POST", "registrieren", { daten: konto("Eva", { passwort: "kurz" }) })).status, 400);
  assert.ok(await neu("Eva"));
  assert.equal((await api("POST", "registrieren", { daten: konto("  eva ") })).status, 409);
});

test("Rezepte gehören ihrem Konto, private bleiben verborgen", async () => {
  const oma = await neu("Oma"), opa = await neu("Opa"), id = "suppe-" + lauf, geheim = "geheim-" + lauf;
  assert.equal((await api("PUT", "rezepte/" + id, { token: oma, daten: { titel: "Süppchen", besitzer: "fremd" } })).status, 200);
  assert.equal((await api("PUT", "rezepte/" + geheim, { token: oma, daten: { titel: "Geheim", privat: true } })).status, 200);

  const beiOpa = await api("GET", "rezepte", { token: opa });
  assert.ok(ids(beiOpa).includes(id));
  assert.ok(!ids(beiOpa).includes(geheim));
  assert.equal(beiOpa.rezepte.find((r) => r.id === id).besitzerName, "Oma " + lauf);
  assert.ok(ids(await api("GET", "rezepte", { token: oma })).includes(geheim));

  assert.equal((await api("PUT", "rezepte/" + id, { token: opa, daten: { titel: "Meins" } })).status, 403);
  assert.equal((await api("DELETE", "rezepte/" + id, { token: opa })).status, 403);
  assert.equal((await api("PUT", "rezepte/" + id, { token: oma, daten: { titel: "Neu" } })).status, 200);
  assert.equal((await api("DELETE", "rezepte/" + id, { token: oma })).status, 200);
  assert.equal((await api("DELETE", "rezepte/" + geheim, { token: oma })).status, 200);
});

test("Ungültige und zu große Rezepte werden abgelehnt", async () => {
  const token = await neu("Max");
  assert.equal((await api("PUT", "rezepte/ohne-titel", { token, daten: { titel: " " } })).status, 400);
  assert.equal((await api("PUT", "rezepte/UNGUELTIG", { token, daten: { titel: "x" } })).status, 404);
  assert.equal((await api("PUT", "rezepte/gross", { token, daten: { titel: "x", bild: "a".repeat(420000) } })).status, 400);
});

test("Neues Passwort meldet andere Geräte ab, Abmelden beendet die Sitzung", async () => {
  const token = await neu("Lea"), zweites = (await api("POST", "anmelden", { daten: konto("Lea") })).token;
  assert.equal((await api("POST", "passwort", { token, daten: { alt: "falsch", neu: "geheim-2" } })).status, 403);
  assert.equal((await api("POST", "passwort", { token, daten: { alt: "geheim-1", neu: "geheim-2" } })).status, 200);
  assert.equal((await api("GET", "rezepte", { token: zweites })).status, 401);
  assert.equal((await api("POST", "anmelden", { daten: konto("Lea") })).status, 401);
  assert.equal((await api("POST", "abmelden", { token })).status, 200);
  assert.equal((await api("GET", "rezepte", { token })).status, 401);
});

test("Nach zehn Fehlversuchen ist die Anmeldung gesperrt", async () => {
  await neu("Tom");
  const falsch = () => api("POST", "anmelden", { daten: konto("Tom", { passwort: "falsch-1" }) });
  for (let i = 0; i < 10; i++) assert.equal((await falsch()).status, 401);
  assert.equal((await falsch()).status, 429);
  assert.equal((await api("POST", "anmelden", { daten: konto("Tom") })).status, 429);
});
