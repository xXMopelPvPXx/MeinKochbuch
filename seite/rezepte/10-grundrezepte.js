/* =========================================================================
   REZEPTE
   Neues Rezept: einen Block { ... } kopieren, unten anhängen und anpassen.
   - id:        nur a-z, 0-9 und Bindestriche, wird zum Link (#id)
   - kategorie: z. B. Frühstück, Vorspeisen, Suppen, Salate, Hauptgerichte,
                Beilagen, Süßes, Backen, Getränke (bestimmt die Akzentfarbe)
   - menge:     Zahl = wird mit den Portionen umgerechnet,
                Text = bleibt fest, weglassen = ohne Mengenangabe
   - einheit:   g, kg, ml, l, EL, TL ... (optional)
   - zeiten:    Minuten, alle Felder optional
   - timer:     Minuten für den Timer-Knopf eines Schritts (optional; 0.5 sind 30 Sekunden, 120 zwei Stunden)
   - zutaten:   was ein Schritt braucht (optional, sonst sucht der Kochmodus im Text):
                "Zucker" = ganze Menge aus der Liste, { name: "Milch", anteil: 0.5 } = ein Teil,
                { name: "Butter", menge: "etwas" } = eigene Angabe, { name: "Eigelbe", menge: 4, aus: 2 } = aus Schritt 2
   ========================================================================= */
window.REZEPTE = [
  {
    id: "kaiserschmarrn",
    titel: "Kaiserschmarrn mit Rumrosinen",
    kategorie: "Süßes",
    beschreibung: "Luftiger Eischnee-Teig, komplett in der Pfanne gebacken, in Stücke gerissen und in Butter karamellisiert.",
    portionen: 3,
    zeiten: { vorbereitung: 15, ruhezeit: 25, garzeit: 20 },
    vorab: "Rosinen mindestens 1 Stunde, besser über Nacht, einweichen.",
    geraete: ["große Pfanne (26–28 cm) mit Deckel", "2 Rührschüsseln", "Handmixer", "Teigschaber", "Pfannenwender"],
    zutaten: [
      { gruppe: "Für die Rumrosinen", liste: [
        { menge: 50, einheit: "g", name: "Rosinen" },
        { menge: 3, einheit: "EL", name: "Rum (oder Orangensaft)" },
      ]},
      { gruppe: "Für den Teig", liste: [
        { menge: 4, name: "Eier (Größe L, zimmerwarm)" },
        { menge: 150, einheit: "g", name: "Weizenmehl Type 405" },
        { menge: 250, einheit: "ml", name: "Vollmilch" },
        { menge: 40, einheit: "g", name: "Zucker" },
        { menge: 1, einheit: "EL", name: "Vanillezucker (oder Mark einer halben Vanilleschote)" },
        { menge: "2 Prisen", name: "Salz (für Teig und Eischnee)" },
      ]},
      { gruppe: "Für die Pfanne", liste: [
        { menge: 40, einheit: "g", name: "Butter zum Braten" },
        { menge: 20, einheit: "g", name: "Butter zum Karamellisieren" },
        { menge: 20, einheit: "g", name: "Zucker zum Karamellisieren" },
      ]},
      { gruppe: "Zum Servieren", liste: [
        { menge: 2, einheit: "EL", name: "Puderzucker" },
        { name: "Apfelmus oder Zwetschgenröster" },
      ]},
    ],
    schritte: [
      { titel: "Rosinen einweichen", text: "Die Rosinen im Rum oder Orangensaft mindestens 1 Stunde, besser über Nacht, einweichen. Vor dem Braten gut abtropfen lassen.",
        zutaten: ["Rosinen", "Rum (oder Orangensaft)"] },
      { titel: "Eier trennen", text: "Die Eier trennen. Es darf kein Eigelb ins Eiweiß gelangen, sonst wird der Eischnee nicht fest. Das Eiweiß beiseitestellen.",
        zutaten: ["Eier (Größe L, zimmerwarm)"] },
      { titel: "Teig rühren", text: "Eigelbe mit Zucker, Vanillezucker und einer Prise Salz schaumig und hellgelb schlagen. Das Mehl nach und nach einrühren, dann die Milch zugeben und alles zu einem glatten Teig verrühren. Nicht länger rühren als nötig.",
        zutaten: [{name: "Eigelbe", menge: 4, aus: 2}, "Zucker", "Vanillezucker (oder Mark einer halben Vanilleschote)", {name: "Salz", menge: "1 Prise"}, "Weizenmehl Type 405", "Vollmilch"] },
      { titel: "Teig ruhen lassen", text: "Den Teig 20 bis 30 Minuten bei Raumtemperatur ruhen lassen.", timer: 25,
        zutaten: [] },
      { titel: "Eischnee schlagen", text: "Das Eiweiß mit einer Prise Salz erst langsam, dann schneller schlagen, bis es glänzt und feste Spitzen bildet.",
        zutaten: [{name: "Eiweiß", menge: 4, aus: 2}, {name: "Salz", menge: "1 Prise"}] },
      { titel: "Eischnee unterheben", text: "Den Eischnee in zwei Portionen mit dem Teigschaber von unten nach oben unterheben, bis keine größeren weißen Schlieren mehr zu sehen sind. Nicht übermischen.",
        zutaten: [{name: "Teig", aus: 3}, {name: "Eischnee", aus: 5}] },
      { titel: "Unterseite anbraten", text: "Die Butter zum Braten in der Pfanne bei mittlerer Hitze schmelzen, bis sie leicht bräunt. Den Teig hineingießen, gleichmäßig verteilen und die abgetropften Rosinen darüberstreuen. 3 bis 5 Minuten braten, bis die Unterseite goldbraun ist.", timer: 4,
        zutaten: ["Butter zum Braten", {name: "Teig mit Eischnee", aus: 6}, {name: "Rumrosinen", aus: 1}] },
      { titel: "Mit Deckel garen", text: "Die Hitze auf niedrig stellen, den Deckel auflegen und 5 bis 8 Minuten garen, bis die Oberseite fast fest ist. Nicht zu heiß werden lassen, sonst verbrennt der Boden, bevor der Teig durch ist.", timer: 6,
        zutaten: [] },
      { titel: "Wenden", text: "Den Fladen mit dem Pfannenwender in vier Viertel teilen und jedes Stück einzeln wenden. Das geht leichter als den ganzen Fladen. Die zweite Seite 2 bis 3 Minuten goldbraun backen.", timer: 2.5,
        zutaten: [] },
      { titel: "Zerreißen und karamellisieren", text: "Den Schmarrn mit zwei Gabeln oder zwei Pfannenwendern in mundgerechte Stücke reißen. Butter und Zucker zum Karamellisieren zugeben und unter Wenden 2 bis 3 Minuten bei mittlerer Hitze karamellisieren, bis die Stücke goldbraun und leicht knusprig sind.", timer: 2.5,
        zutaten: ["Butter zum Karamellisieren", "Zucker zum Karamellisieren"] },
      { titel: "Servieren", text: "Sofort mit Puderzucker bestäuben und warm servieren, klassisch mit Apfelmus oder Zwetschgenröster.",
        zutaten: ["Puderzucker", "Apfelmus oder Zwetschgenröster"] },
    ],
    tipps: [
      "Die Zeiten hängen stark von Pfanne und Herd ab. Wird der Boden zu dunkel, die Hitze früher senken.",
      "Ist der Schmarrn nach dem Wenden innen noch feucht, beim Zerreißen einfach etwas länger braten.",
      "Den Teig ohne Eischnee kannst du einige Stunden vorher anrühren und kalt stellen. Den Eischnee erst kurz vor dem Braten schlagen.",
      "Mit ofenfester Pfanne geht auch die Ofen-Variante: nach dem Anbraten 10 bis 15 Minuten bei 180 °C Ober-/Unterhitze garen, dann zerreißen und karamellisieren.",
    ],
    quelle: "Ablauf nach kuchenwunder.de, Mengen und Zeiten als eigene Richtwerte.",
    hinzugefuegt: "2026-11-15",
  },
  {
    id: "pfannkuchen",
    titel: "Pfannkuchen",
    kategorie: "Süßes",
    beschreibung: "Dünne, goldbraune Pfannkuchen aus einem einfachen Grundteig, süß oder herzhaft zu füllen. Ergibt etwa 8 Stück.",
    portionen: 4,
    zeiten: { vorbereitung: 10, ruhezeit: 20, garzeit: 20 },
    geraete: ["beschichtete Pfanne (24–28 cm)", "Rührschüssel", "Schneebesen", "Schöpfkelle", "Pfannenwender"],
    zutaten: [
      { gruppe: "Für den Teig", liste: [
        { menge: 250, einheit: "g", name: "Weizenmehl Type 405" },
        { menge: 500, einheit: "ml", name: "Milch" },
        { menge: 3, name: "Eier (Größe M)" },
        { menge: 1, einheit: "EL", name: "Zucker (für herzhafte Pfannkuchen weglassen)" },
        { menge: "1 Prise", name: "Salz" },
      ]},
      { gruppe: "Zum Braten", liste: [
        { menge: 30, einheit: "g", name: "Butter oder neutrales Öl" },
      ]},
      { gruppe: "Zum Servieren", liste: [
        { name: "Zimt und Zucker, Apfelmus, Marmelade oder Nuss-Nougat-Creme" },
      ]},
    ],
    schritte: [
      { titel: "Teig anrühren", text: "Mehl, Zucker und Salz in einer Schüssel mischen. Etwa die Hälfte der Milch zugeben und glatt rühren, so entstehen keine Klümpchen. Dann die Eier und die restliche Milch unterrühren, bis der Teig dünnflüssig wie Sahne ist.",
        zutaten: ["Weizenmehl Type 405", "Zucker (für herzhafte Pfannkuchen weglassen)", "Salz", {name: "Milch", anteil: 0.5, notiz: "zum Glattrühren"}, "Eier (Größe M)", {name: "Milch", anteil: 0.5, notiz: "zusammen mit den Eiern"}] },
      { titel: "Teig ruhen lassen", text: "Den Teig 20 Minuten ruhen lassen. Das Mehl quillt, und die Pfannkuchen reißen später nicht so leicht.", timer: 20,
        zutaten: [] },
      { titel: "Pfanne vorheizen", text: "Die Pfanne bei mittlerer bis hoher Hitze gut heiß werden lassen. Ein kleines Stück Butter darin schmelzen und verteilen.",
        zutaten: [{name: "Butter oder neutrales Öl", menge: "1 kleines Stück"}] },
      { titel: "Erste Seite backen", text: "Eine Kelle Teig in die Pfanne geben und durch Schwenken dünn verteilen. 1 bis 2 Minuten backen, bis der Rand sich leicht löst und die Unterseite goldbraun ist.", timer: 1.5,
        zutaten: [{name: "Teig", menge: "1 Kelle", aus: 1}] },
      { titel: "Wenden", text: "Den Pfannkuchen wenden und die zweite Seite etwa 1 Minute backen.", timer: 1,
        zutaten: [] },
      { titel: "Warm halten und wiederholen", text: "Fertige Pfannkuchen auf einem Teller stapeln und mit einem zweiten Teller abdecken. Mit dem restlichen Teig genauso verfahren, dabei immer wieder etwas Butter in die Pfanne geben.",
        zutaten: [{name: "Teig", menge: "Rest", aus: 1}, {name: "Butter oder neutrales Öl", menge: "Rest", notiz: "nach und nach"}] },
    ],
    tipps: [
      "Der erste Pfannkuchen misslingt oft, weil die Pfanne noch nicht richtig heiß ist. Das ist normal.",
      "Ist der Teig nach dem Ruhen zu dick, einen Schuss Milch unterrühren.",
      "Für lockerere Pfannkuchen einen Teil der Milch durch Mineralwasser mit Kohlensäure ersetzen.",
      "Herzhaft schmecken sie mit Käse und Schinken oder mit Pilzen gefüllt.",
    ],
    quelle: "Klassischer Grundteig, Mengen und Zeiten als eigene Richtwerte.",
    hinzugefuegt: "2026-11-15",
  },
  {
    id: "apfeltaschen",
    titel: "Apfeltaschen",
    kategorie: "Backen",
    beschreibung: "Knusprige Blätterteigtaschen mit Apfel-Zimt-Füllung, schnell gemacht mit fertigem Teig. Eine Portion ist eine Tasche.",
    portionen: 8,
    zeiten: { vorbereitung: 20, garzeit: 18 },
    geraete: ["Backblech mit Backpapier", "kleiner Topf", "Messer", "Gabel", "Backpinsel"],
    zutaten: [
      { gruppe: "Für die Taschen", liste: [
        { menge: 1, name: "Rolle Blätterteig aus dem Kühlregal (ca. 275 g)" },
        { menge: 2, name: "säuerliche Äpfel (z. B. Boskop oder Elstar, ca. 300 g)" },
        { menge: 2, einheit: "EL", name: "Zucker" },
        { menge: 1, einheit: "TL", name: "Zimt" },
        { menge: 1, einheit: "EL", name: "Zitronensaft" },
      ]},
      { gruppe: "Zum Bestreichen und Servieren", liste: [
        { menge: 1, name: "Eigelb" },
        { menge: 1, einheit: "EL", name: "Milch" },
        { name: "Puderzucker zum Bestäuben" },
      ]},
    ],
    schritte: [
      { titel: "Ofen vorheizen", text: "Den Backofen auf 200 °C Ober-/Unterhitze (180 °C Umluft) vorheizen. Den Blätterteig etwa 10 Minuten vorher aus dem Kühlschrank nehmen.",
        zutaten: ["Rolle Blätterteig aus dem Kühlregal (ca. 275 g)"] },
      { titel: "Füllung vorbereiten", text: "Die Äpfel schälen, entkernen und in kleine Würfel schneiden. Mit Zucker, Zimt und Zitronensaft in einem kleinen Topf 3 bis 4 Minuten dünsten, bis sie leicht weich sind. Kurz abkühlen lassen und überschüssigen Saft abgießen.", timer: 4,
        zutaten: ["säuerliche Äpfel (z. B. Boskop oder Elstar, ca. 300 g)", "Zucker", "Zimt", "Zitronensaft"] },
      { titel: "Teig schneiden", text: "Den Blätterteig entrollen und in 8 gleich große Rechtecke schneiden.",
        zutaten: [{name: "Rolle Blätterteig", menge: 1, aus: 1}] },
      { titel: "Füllen und verschließen", text: "Auf eine Hälfte jedes Rechtecks etwa 1 EL Füllung geben, dabei einen Rand frei lassen. Die Ränder mit etwas Wasser bestreichen, die andere Hälfte darüberklappen und die Ränder mit einer Gabel fest andrücken.",
        zutaten: [{name: "Teigstücke", menge: 8, aus: 3}, {name: "Füllung", menge: "je 1 EL", aus: 2}, {name: "Wasser", menge: "etwas", notiz: "für die Ränder"}] },
      { titel: "Einschneiden und bestreichen", text: "Die Taschen auf das Backblech setzen und die Oberseite zwei- bis dreimal leicht einschneiden, damit Dampf entweichen kann. Eigelb mit Milch verquirlen und die Taschen damit bestreichen.",
        zutaten: ["Eigelb", "Milch"] },
      { titel: "Backen", text: "Auf der mittleren Schiene 15 bis 20 Minuten backen, bis die Taschen aufgegangen und goldbraun sind.", timer: 15,
        zutaten: [] },
      { titel: "Abkühlen und bestäuben", text: "Etwa 10 Minuten abkühlen lassen, die Füllung ist sehr heiß. Vor dem Servieren mit Puderzucker bestäuben.", timer: 10,
        zutaten: ["Puderzucker zum Bestäuben"] },
    ],
    tipps: [
      "Nicht zu viel Füllung nehmen, sonst platzen die Taschen beim Backen auf.",
      "Rosinen, gehackte Nüsse oder ein Löffel Marzipan passen gut in die Füllung.",
      "Statt Puderzucker schmeckt auch ein Guss aus Puderzucker und etwas Zitronensaft.",
      "Am besten schmecken sie lauwarm am selben Tag. Am nächsten Tag kurz im Ofen aufbacken.",
    ],
    quelle: "Eigene Zusammenstellung, Mengen und Zeiten als Richtwerte.",
    hinzugefuegt: "2026-11-15",
  },
];
