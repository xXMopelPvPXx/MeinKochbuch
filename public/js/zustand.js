import { lesen } from "./speicher.js";

/* Gemeinsamer Zustand aller Ansichten */
export var zustand = {
  suche: "",
  filter: "alle",
  sort: lesen("kb-sort", "az"),
  portionen: {},
  zutaten: {},
  schritte: {},
  aktuell: null,
  bearbeite: null,
  vorlage: null,
  scroll: 0,
  gezeigt: null,
  ersterAufruf: true,
  formBild: "",
  formVorlage: null,
  kochAlle: false,
  anmeldeModus: "anmelden"
};
