/* =========================================================================
   Weitere Rezepte, nachgekocht nach Sallys Welt (sallys-blog.de).
   Zutaten und Mengen wie im Original, Zubereitung in eigenen Worten.
   Kurzform: z = Zutaten (eine pro Zeile, "Gruppe:" beginnt eine Gruppe),
             s = Schritte (eine pro Zeile, wahlweise "Titel: Text"),
             f = was jeder Schritt braucht (eine Zeile pro Schritt), wahlweise:
                 3 oder 1-3    Zutaten nach ihrer Nummer in z, Überschriften zählen nicht
                 3*0.5         die Hälfte davon
                 3=ein Teil    eigene Mengenangabe, geht auch mit Namen: Öl=etwas
                 Soße@4        etwas, das in Schritt 4 entstanden ist
                 -             nichts
             sally = Name der Originalseite (wird zum Link).
   ========================================================================= */
window.REZEPTE = window.REZEPTE.concat([
  {
    id: "karamellsauce", sally: "karamellsauce", titel: "Karamellsauce", kategorie: "Saucen & Dips", portionen: 1,
    zeiten: { vorbereitung: 10, garzeit: 2 },
    beschreibung: "Klassische Karamellsauce aus Zucker, Butter und Sahne. Ergibt etwa 300 g.",
    z: `150 g Zucker
60 g Butter
90 g Sahne
1 Prise Salz`,
    s: `Zucker schmelzen: Den Zucker in einem Topf bei mittelhoher Hitze langsam schmelzen. Nicht rühren, sonst kristallisiert er.
Karamellisieren: Weiterkochen, bis der Zucker bernsteinfarben ist.
Butter und Sahne: Die Butter einrühren, dann die Sahne zugießen. Ein Karamellklumpen löst sich beim Rühren wieder auf.
Würzen: Das Salz einrühren und die Sauce 1 bis 2 Minuten köcheln lassen.
Abkühlen: Vom Herd nehmen und zum Abkühlen in ein anderes Gefäß füllen.`,
    f: `1
-
2-3
4
-`,
  },
  {
    id: "grissini", sally: "grissini-knusperstangen-mit-kraeutersalz", titel: "Grissini mit Kräutersalz", kategorie: "Backen", portionen: 4,
    zeiten: { vorbereitung: 20, ruhezeit: 120, garzeit: 25 },
    beschreibung: "Knusprige Brotstangen aus einem weichen Hefeteig, mit Olivenöl und Kräutersalz.",
    z: `Für den Teig:
10 g frische Hefe
1 Prise Zucker
300 g Wasser
380 g Weizenmehl Type 550
1 TL Salz
Zum Formen:
100 g Semola (Hartweizengrieß)
Zum Bestreichen:
25 g Olivenöl
1 EL Kräutersalz`,
    s: `Teig ansetzen: Hefe und Zucker im Wasser auflösen, Mehl und Salz zugeben und nur kurz verrühren. Abgedeckt 2 Stunden bei Zimmertemperatur gehen lassen.
Ofen vorheizen: Den Backofen auf 240 °C Heißluft vorheizen und Bleche mit Backpapier belegen.
Formen: Die Arbeitsfläche mit Semola bestreuen, den Teig daraufgeben und behutsam zu einem länglichen Rechteck ziehen, ohne die Luft herauszudrücken.
Stangen abstechen: Mit einer Teigkarte schmale Stränge abstechen und mit Abstand auf die Bleche legen.
Würzen: Mit Olivenöl bestreichen und mit Kräutersalz bestreuen.
Backen: 20 bis 25 Minuten backen, bis die Stangen knusprig sind. Kurz abkühlen lassen.`,
    f: `1-5
-
6
-
7-8
-`,
    tipps: ["Das Original nennt keine Portionszahl, die Angabe hier ist geschätzt."],
  },
  {
    id: "chili-sin-carne", sally: "chili-sin-carne-mit-linsen", titel: "Chili sin Carne mit Linsen", kategorie: "Hauptgerichte", portionen: 8,
    zeiten: { vorbereitung: 15, garzeit: 50 }, tags: ["vegetarisch"],
    beschreibung: "Kräftiges Chili ohne Fleisch mit Linsen, Mais und Kidneybohnen, dazu gewürzter Schmand.",
    z: `Für das Chili:
200 g Tellerlinsen
2 rote Zwiebeln
1 Knoblauchzehe
2 rote Spitzpaprika
2 EL Olivenöl
50 g Tomatenmark
1200 g Tomatenstücke (Dose)
800 g Wasser
570 g Mais (Dose, Abtropfgewicht)
510 g Kidneybohnen (Dose, Abtropfgewicht)
2 EL Gemüsebrühe (Pulver)
0,5 TL Salz
0,5 TL Pfeffer
2 EL Paprikapulver edelsüß
1 TL gemahlener Kreuzkümmel
2 Lorbeerblätter
Zum Servieren:
400 g Schmand
0,5 TL Salz
1 Prise Pfeffer
0,25 Bund Koriander
2 EL Chiliöl`,
    s: `Vorbereiten: Die Linsen im Sieb kalt abspülen. Zwiebeln, Knoblauch und Paprika fein würfeln.
Anschwitzen: Olivenöl in einem großen Topf erhitzen, Zwiebeln und Knoblauch kurz anschwitzen. Paprika und Tomatenmark zugeben und mitbraten.
Köcheln: Mit Tomatenstücken und Wasser ablöschen, die Linsen zugeben und abgedeckt bei mittlerer Hitze etwa 45 Minuten garen.
Fertigstellen: Mais und Bohnen abtropfen lassen. Brühpulver, Gewürze und Lorbeer einrühren, Mais und Bohnen zugeben und etwa 5 Minuten ziehen lassen.
Servieren: Den Schmand mit Salz und Pfeffer verrühren. Das Chili mit einem Löffel Schmand, Koriander und etwas Chiliöl anrichten.`,
    f: `1-4
5, 2-4, 6
7-8, 1
9-16
17-21`,
  },
  {
    id: "koefte-airfryer", sally: "koefte-aus-dem-airfryer", titel: "Köfte aus dem Airfryer", kategorie: "Hauptgerichte", portionen: 15,
    zeiten: { vorbereitung: 25, garzeit: 20 }, tags: ["Airfryer"],
    beschreibung: "Würzige Rinderhack-Köfte, ohne zusätzliches Fett in der Heißluft gegart. Ergibt 15 Stück, eine Portion ist ein Köfte.",
    z: `2 Bund Petersilie
4 Zwiebeln
2 kg Rinderhackfleisch
200 g Semmelbrösel
4 EL Knoblauch-Olivenöl
4 TL Salz
2 TL Pfeffer
2 EL Bergbohnenkraut
2 TL gemahlener Kreuzkümmel
1 TL Chili`,
    s: `Vorbereiten: Die Petersilie fein hacken. Die Zwiebeln schälen und fein reiben.
Masse kneten: Petersilie und Zwiebeln mit Hackfleisch, Semmelbröseln, Öl und Gewürzen gründlich verkneten und kurz ruhen lassen.
Formen: Die Masse in 15 Portionen teilen und zu länglichen, flachen Köfte formen.
Garen: Mit Abstand auf ein gelochtes Blech legen und bei 200 °C mit Air-Fry-Funktion etwa 20 Minuten garen.`,
    f: `1-2
1-10
-
-`,
  },
  {
    id: "korean-bbq-blumenkohl", sally: "korean-bbq-blumenkohl-aus-dem-airfryer", titel: "Korean BBQ Blumenkohl aus dem Airfryer", kategorie: "Hauptgerichte", portionen: 4,
    zeiten: { vorbereitung: 25, garzeit: 25 }, tags: ["vegetarisch", "Airfryer"],
    beschreibung: "Knusprig panierte Blumenkohlröschen mit einer süß-scharfen Soße aus Gochujang, Honig und Sojasoße.",
    z: `1 Blumenkohl
Zum Panieren:
100 g Mehl
100 g Panko-Brösel
Für die Eierpanade:
2 Eier
1 TL Salz
1 TL Knoblauchpulver
1 TL geräuchertes Paprikapulver
0,5 TL Pfeffer
Für die Soße:
4 Knoblauchzehen
100 g Gochujang (koreanische Chilipaste)
100 g Ketchup
100 g Sojasoße
150 g Honig
50 g Zucker
20 g Sesamöl`,
    s: `Blumenkohl vorbereiten: Den Blumenkohl waschen und in Röschen teilen. Mit dem Mehl bestäuben, bis alle Röschen bedeckt sind.
Panieren: Die Eier mit den Gewürzen verquirlen und mit den Röschen vermengen. Anschließend in den Panko-Bröseln wälzen.
Garen: Mit Abstand auf ein gelochtes Blech legen und bei 200 °C mit Air-Fry-Funktion 20 bis 25 Minuten garen.
Soße kochen: Den Knoblauch fein hacken und mit den übrigen Soßenzutaten unter Rühren aufkochen. 1 bis 2 Minuten köcheln lassen und vom Herd nehmen.
Servieren: Die Röschen mit der Soße vermengen oder die Soße als Dip dazu reichen.`,
    f: `1-2
4-8, 1, 3
-
9-15
Soße@4`,
  },
  {
    id: "kaese-quarkbaellchen", sally: "quarkbaellchen-mit-kaesefuellung-herzhafte-kaese-baellchen", titel: "Herzhafte Quarkbällchen mit Käsefüllung", kategorie: "Snacks", portionen: 4,
    zeiten: { vorbereitung: 30, garzeit: 5 }, tags: ["vegetarisch"],
    beschreibung: "Frittierte Bällchen aus Quarkteig mit einem Kern aus drei Käsesorten, in Panko und Sesam gewälzt.",
    z: `Für den Teig:
200 g Mehl
250 g Quark
1 Ei
1 TL Salz
1 TL Backpulver
1 Prise Pfeffer
Für die Füllung:
100 g Kashkaval
100 g Schafskäse
100 g Frischkäse
1 Prise Chiliflocken
1 Prise Salz
1 Prise Pfeffer
Zum Frittieren:
1 Ei
80 g Panko-Brösel
1 EL Sesam
1 EL schwarzer Sesam
1 l Sonnenblumenöl`,
    s: `Teig kneten: Mehl, Quark, Ei, Salz, Backpulver und Pfeffer zu einem glatten Teig verkneten.
Füllung mischen: Den Kashkaval grob reiben, den Schafskäse zerbröseln und beides mit dem Frischkäse vermengen. Mit Chili, Salz und Pfeffer würzen.
Panierstraße: Das Ei in einem Teller verquirlen, Panko und beide Sesamsorten in einem zweiten mischen. Das Öl in einem tiefen Topf erhitzen.
Füllen: Die Füllung zu kleinen Kugeln formen. Teigportionen flach drücken, je eine Kugel hineinsetzen und rundum verschließen.
Panieren: Die Bällchen erst im Ei, dann in der Panko-Sesam-Mischung wenden.
Frittieren: Im heißen Öl 4 bis 5 Minuten goldbraun ausbacken.`,
    f: `1-6
7-12
13-17
Teig@1, Füllung@2
13-16
17`,
    tipps: ["Das Original nennt keine Portionszahl, die Angabe hier ist geschätzt."],
  },
  {
    id: "parmesan-kartoffeln-airfryer", sally: "parmesan-kartoffeln-aus-dem-airfryer", titel: "Parmesan-Kartoffeln aus dem Airfryer", kategorie: "Beilagen", portionen: 5,
    zeiten: { vorbereitung: 15, garzeit: 35 }, tags: ["vegetarisch", "Airfryer"],
    beschreibung: "Halbierte Kartoffeln mit einer Kruste aus Parmesan und frischen Kräutern.",
    z: `1 kg Kartoffeln
2 EL Knoblauch-Olivenöl
0,5 TL Salz
0,25 TL Pfeffer
100 g Parmesan
15 g Blattpetersilie
15 g Schnittlauch`,
    s: `Kartoffeln vorbereiten: Die Kartoffeln waschen und halbieren. Mit der Schnittfläche nach oben auf ein gelochtes Blech legen und kreuzweise einritzen.
Würzen: Mit dem Öl bepinseln und mit Salz und Pfeffer würzen.
Vorgaren: Bei 200 °C mit Air-Fry-Funktion etwa 25 Minuten garen.
Belag mischen: Den Parmesan reiben, die Kräuter fein hacken und beides mischen.
Fertig garen: Die Mischung auf den Kartoffeln verteilen und weitere 10 Minuten bei 200 °C garen.`,
    f: `1
2-4
-
5-7
Käse-Kräuter-Mischung@4`,
  },
  {
    id: "tomaten-chutney", sally: "tomaten-chutney", titel: "Tomaten-Chutney", kategorie: "Saucen & Dips", portionen: 5,
    zeiten: { vorbereitung: 15, garzeit: 8 }, tags: ["vegetarisch"],
    beschreibung: "Süß-würziges Chutney zum Einmachen, passt zu Gegrilltem und Käse. Eine Portion ist ein Glas von etwa 200 ml.",
    z: `2 rote Zwiebeln
1 Zwiebel
2 Knoblauchzehen
2 EL Olivenöl
1000 g Tomaten (gemischte Sorten)
1 Chilischote
500 g Gelierzucker 2:1
100 g Apfelessig
0,5 TL Pfeffer
1 TL Salz
1 TL Senfkörner`,
    s: `Zwiebeln schneiden: Die Zwiebeln in feine Halbringe schneiden, den Knoblauch grob hacken.
Anschwitzen: Olivenöl in einem großen Topf erhitzen, Zwiebeln und Knoblauch kurz anbraten und abgedeckt bei niedriger Hitze 2 bis 3 Minuten schmoren.
Tomaten zugeben: Die Tomaten klein schneiden, die Chili fein hacken. Beides mit Gelierzucker, Essig und Gewürzen in den Topf geben.
Einkochen: Unter Rühren aufkochen und bei mittlerer Hitze 4 bis 5 Minuten einkochen.
Abfüllen: Heiß in sterilisierte Schraubgläser füllen, verschließen und abkühlen lassen.`,
    f: `1-3
4, 1-3
5-11
-
-`,
  },
  {
    id: "salsa", sally: "salsa", titel: "Salsa", kategorie: "Saucen & Dips", portionen: 2,
    zeiten: { vorbereitung: 10, garzeit: 13 }, tags: ["vegetarisch"],
    beschreibung: "Gekochte Tomatensalsa mit Paprika und Chili, warm oder kalt zu Nachos und Gegrilltem.",
    z: `1 Zwiebel
1 grüne Spitzpaprika
0,5 Chilischote (z. B. Habanero)
2 EL Olivenöl
200 g Tomaten (Dose)
2 EL brauner Zucker
2 EL Essig
10 g Speisestärke
1 TL Salz
0,25 TL Pfeffer`,
    s: `Schneiden: Zwiebel und Paprika fein würfeln, die Chili klein schneiden.
Anschwitzen: Olivenöl in einer Pfanne erhitzen und die Würfel 2 bis 3 Minuten anschwitzen.
Würzen: Die Tomaten zugeben und mit Zucker, Essig, Speisestärke, Salz und Pfeffer verrühren.
Köcheln: Einmal aufkochen, dann bei niedriger Hitze etwa 10 Minuten leicht köcheln lassen und gelegentlich umrühren.
Servieren: Warm oder kalt servieren.`,
    f: `1-3
4, 1-3
5-10
-
-`,
  },
  {
    id: "mango-chili-dip", sally: "mango-chili-grill-dip", titel: "Mango-Chili-Grilldip", kategorie: "Saucen & Dips", portionen: 4,
    zeiten: { vorbereitung: 5 }, tags: ["vegetarisch", "Grillen"],
    beschreibung: "Fruchtig-scharfer Frischkäsedip, in fünf Minuten angerührt.",
    z: `200 g Frischkäse
50 g Joghurt (oder Skyr)
80 g Mango (Fruchtfleisch)
0,5 gelbe Chilischote
1 TL Limettensaft
1 Prise Salz
1 Prise Pfeffer`,
    s: `Creme anrühren: Frischkäse und Joghurt cremig verrühren.
Mango und Chili: Das Mangofruchtfleisch pürieren, die Chili sehr fein schneiden.
Mischen: Mangopüree, Chili und Limettensaft unterrühren und mit Salz und Pfeffer abschmecken.
Kühlen: Bis zum Servieren kalt stellen.`,
    f: `1-2
3-4
3-7
-`,
    tipps: ["Das Original gibt die Menge als eine Portion an. Die vier Portionen hier sind geschätzt."],
  },
  {
    id: "carne-asada-marinade", sally: "carne-asada-steak-marinade-mexican-style-grillmarinade", titel: "Carne-Asada-Steakmarinade", kategorie: "Hauptgerichte", portionen: 4,
    zeiten: { vorbereitung: 10 }, tags: ["Grillen"],
    vorab: "Das Fleisch am besten über Nacht marinieren.",
    beschreibung: "Mexikanisch gewürzte Zitrusmarinade für Flanksteak vom Grill oder aus der Pfanne.",
    z: `Für die Marinade:
1 Orange (Abrieb und Saft)
1 Zitrone (Abrieb und Saft)
50 g Olivenöl
2 EL Weißweinessig
2 EL Sojasoße
2 TL geräuchertes Paprikapulver
1,5 TL gemahlener Kreuzkümmel
1 TL getrockneter Oregano
1 TL Salz
1,5 TL Knoblauchpulver
0,5 TL Zwiebelpulver
0,5 TL Pfeffer
Für das Fleisch:
800 g Flanksteak`,
    s: `Marinade anrühren: Orange und Zitrone waschen, die Schale abreiben und den Saft auspressen. Mit Öl, Essig, Sojasoße und allen Gewürzen verrühren.
Einlegen: Das Fleisch in einem Beutel oder einer luftdichten Dose mit der Marinade bedecken und im Kühlschrank durchziehen lassen.
Garen: Das Steak auf dem Grill oder in der Pfanne zubereiten.`,
    f: `1-12
13, Marinade@1
13`,
    tipps: ["Mariniert hält sich das Fleisch laut Original zwei bis drei Tage im Kühlschrank.", "Das Original gibt die Menge als eine Portion an. Die vier Portionen hier sind geschätzt."],
  },
  {
    id: "parmesan-kartoffeln-honig-senf", sally: "parmesan-kartoffeln-mit-honig-senf-dressing", titel: "Parmesan-Kartoffeln mit Honig-Senf-Dressing", kategorie: "Beilagen", portionen: 2,
    zeiten: { vorbereitung: 15, garzeit: 30 }, tags: ["vegetarisch"],
    beschreibung: "Knusprige Kartoffelwürfel mit Parmesan und Rosmarin aus dem Ofen, dazu ein cremiges Dressing.",
    z: `Für die Kartoffeln:
500 g kleine Kartoffeln (Drillinge)
50 g Knoblauch-Olivenöl
0,5 TL Salz
1 Prise Pfeffer
1 Zweig Rosmarin
50 g geriebener Parmesan
Für das Dressing:
50 g Honig
30 g heller Balsamicoessig
60 g süßer körniger Senf
100 g Skyr (oder Joghurt)
0,5 TL Salz
0,5 TL Pfeffer`,
    s: `Ofen vorheizen: Den Ofen auf 200 °C Heißluft vorheizen und ein Blech mit Backpapier belegen.
Kartoffeln würfeln: Die Kartoffeln schälen und fein würfeln.
Mischen: Mit Öl, Salz, Pfeffer, Rosmarinnadeln und Parmesan vermengen und auf dem Blech verteilen.
Backen: Etwa 30 Minuten goldbraun backen.
Dressing: Alle Zutaten für das Dressing verrühren und zu den warmen Kartoffeln servieren.`,
    f: `-
1
1-6
-
7-12`,
  },
  {
    id: "champignon-gnocchi-eintopf", sally: "champignon-gnocchi-eintopf", titel: "Champignon-Gnocchi-Eintopf", kategorie: "Suppen", portionen: 4,
    zeiten: { vorbereitung: 10, garzeit: 6 }, tags: ["vegetarisch", "schnell"],
    beschreibung: "Schneller Eintopf mit braunen Champignons und Gnocchi, dazu eine kalte Knoblauchsoße.",
    z: `Für den Eintopf:
2 rote Zwiebeln
400 g braune Champignons
2 EL Olivenöl
1000 g Wasser
1 TL Salz
0,25 TL Pfeffer
1 Zweig Rosmarin
2 TL Paprikapulver edelsüß
600 g Gnocchi
Für die Knoblauchsoße:
1 Knoblauchzehe
2 EL Schnittlauchröllchen
200 g Crème fraîche (oder Skyr, Schmand)
1 EL Olivenöl
1 EL Weißweinessig
1 EL Mayonnaise
0,5 TL Salz`,
    s: `Schneiden: Die Zwiebeln würfeln, die Champignons putzen und halbieren.
Anbraten: Olivenöl erhitzen, die Zwiebeln anbraten und die Champignons kurz mitbraten.
Köcheln: Mit dem Wasser ablöschen, Gewürze und Rosmarin zugeben. Die Gnocchi hinzufügen und bei mittlerer Hitze 5 bis 6 Minuten köcheln lassen.
Soße rühren: Den Knoblauch fein hacken und mit Schnittlauch, Crème fraîche, Öl, Essig, Mayonnaise und Salz verrühren.
Servieren: Den Eintopf mit der Knoblauchsoße anrichten.`,
    f: `1-2
3, 1-2
4-9
10-16
Knoblauchsoße@4`,
  },
  {
    id: "crepes", sally: "crepes-grundrezept", titel: "Crêpes", kategorie: "Süßes", portionen: 30,
    zeiten: { vorbereitung: 30, ruhezeit: 30 }, tags: ["Grundrezept", "vegetarisch"],
    beschreibung: "Hauchdünne Crêpes, süß oder herzhaft zu füllen. Ergibt etwa 30 Stück, eine Portion ist ein Crêpe.",
    z: `500 g Mehl
6 Eier
500 g Milch
500 g Mineralwasser mit Kohlensäure
0,5 TL Salz
1 EL Zucker
100 g flüssige Butter`,
    s: `Teig rühren: Das Mehl in eine große Schüssel geben, die Eier in die Mitte setzen und nach und nach mit dem Mehl verrühren. Die Milch portionsweise zugeben, dann das Mineralwasser einrühren.
Verfeinern: Salz, Zucker und die flüssige Butter kurz unterrühren.
Ruhen lassen: Den Teig abgedeckt 30 Minuten ruhen lassen.
Backen: Eine Pfanne fetten und auf mittlerer Stufe erhitzen. Jeweils eine kleine Kelle Teig dünn verteilen, kurz backen, wenden und die zweite Seite leicht goldbraun backen.`,
    f: `1-4
5-7
-
Butter oder Öl für die Pfanne=etwas`,
    tipps: ["Ein halber Teelöffel Kurkuma im Teig gibt eine goldene Farbe."],
  },
  {
    id: "kartoffelstampf", sally: "kartoffelstampf-grundrezept", titel: "Kartoffelstampf", kategorie: "Beilagen", portionen: 5,
    zeiten: { vorbereitung: 15, garzeit: 20 }, tags: ["Grundrezept", "vegetarisch"],
    beschreibung: "Cremiger Stampf aus mehligen Kartoffeln mit Butter, Olivenöl und Muskat.",
    z: `1 kg mehligkochende Kartoffeln
3 EL Olivenöl
50 g Butter
100 g warme Milch
0,5 TL Salz
1 Prise Pfeffer
1 Prise Muskatnuss
frische Petersilie zum Bestreuen`,
    s: `Kartoffeln garen: Die Kartoffeln schälen, halbieren und etwa 20 Minuten im Dampfgarer bei 100 °C oder in Salzwasser weich garen.
Stampfen: In einer Schüssel oder einem vorgewärmten Topf zerstampfen oder durch die Presse drücken.
Verfeinern: Olivenöl, Butter und warme Milch unterarbeiten und mit Salz, Pfeffer und Muskat abschmecken.
Servieren: Mit gehackter Petersilie bestreuen.`,
    f: `1
1
2-7
8`,
  },
  {
    id: "pizzateig", sally: "pizzateig-grundrezept-basics", titel: "Pizzateig", kategorie: "Backen", portionen: 2,
    zeiten: { vorbereitung: 15, ruhezeit: 60 }, tags: ["Grundrezept"],
    beschreibung: "Einfacher Hefeteig für zwei Pizzen. Eine Portion ist eine Pizza.",
    z: `5 g Hefe
1 EL Zucker
225 g Wasser
450 g Mehl
1 TL Salz
3 EL Olivenöl`,
    s: `Hefe auflösen: Hefe mit Zucker und Wasser verrühren.
Kneten: Mehl, Salz und Olivenöl zugeben und etwa 10 Minuten zu einem geschmeidigen Teig kneten.
Gehen lassen: Zu einer Kugel formen, dünn mit Olivenöl einreiben und abgedeckt etwa 1 Stunde gehen lassen.`,
    f: `1-3
4-6
Olivenöl=etwas`,
    tipps: ["Zu Backzeit und Temperatur macht das Original keine Angabe."],
  },
  {
    id: "herzhafte-pancakes", sally: "herzhafte-pancakes-mit-kaese-und-fruehlingszwiebeln", titel: "Herzhafte Pancakes mit Käse und Frühlingszwiebeln", kategorie: "Frühstück", portionen: 4,
    zeiten: { vorbereitung: 30, ruhezeit: 15 }, tags: ["vegetarisch"],
    beschreibung: "Dicke, fluffige Pancakes mit Schmand im Teig, geriebenem Käse und angebratenen Frühlingszwiebeln.",
    z: `3 Frühlingszwiebeln
2 EL Olivenöl zum Anbraten
1 Prise Salz (für die Zwiebeln)
250 g Milch
200 g Schmand
4 Eier
0,5 Zitrone (Abrieb)
1 TL Salz
2 Prisen Pfeffer
1 TL Paprikapulver edelsüß
450 g Mehl
4 TL Backpulver
150 g geriebener Käse
50 g Olivenöl zum Ausbacken`,
    s: `Zwiebeln vorbereiten: Die Frühlingszwiebeln in feine Ringe schneiden, einen kleinen Teil zum Garnieren beiseitelegen. Den Rest im Öl glasig anbraten und mit je einer Prise Salz und Pfeffer würzen.
Teig rühren: Milch, Schmand, Eier und Zitronenabrieb verrühren und mit Salz, Pfeffer und Paprikapulver würzen. Mehl und Backpulver mischen und unterrühren.
Käse unterheben: Den Käse und die angebratenen Zwiebeln unterheben. Den Teig abgedeckt etwa 15 Minuten im Kühlschrank ruhen lassen.
Ausbacken: Öl in einer Pfanne erhitzen und den Teig kellenweise von beiden Seiten goldbraun ausbacken.
Servieren: Mit den übrigen Frühlingszwiebeln bestreuen.`,
    f: `1-3, 9=1 Prise
4-8, 9=1 Prise, 10-12
13, Angebratene Frühlingszwiebeln@1
14
Frühlingszwiebeln zum Garnieren@1`,
  },
  {
    id: "tomaten-mozzarella-strudel", sally: "tomaten-mozzarella-pesto-strudel", titel: "Tomaten-Mozzarella-Strudel mit Pesto", kategorie: "Backen", portionen: 2,
    zeiten: { vorbereitung: 30, garzeit: 30 }, tags: ["vegetarisch"],
    beschreibung: "Geflochtener Strudel aus Quark-Öl-Teig mit Tomaten, Mozzarella und Tomatenpesto. Ergibt zwei kleine Strudel, eine Portion ist ein Strudel.",
    z: `Für den Quark-Öl-Teig:
300 g Mehl
1 TL Backpulver
1 TL Salz
1 Prise Pfeffer
150 g Quark
40 g Olivenöl
1 Ei
Für die Füllung:
150 g Mozzarella
150 g Tomaten
100 g Tomatenpesto
Zum Bestreuen:
50 g geriebener Käse`,
    s: `Teig kneten: Alle Teigzutaten verkneten und den Teig kurz beiseitestellen.
Vorbereiten: Mozzarella und Tomaten in Scheiben schneiden. Den Ofen auf 180 °C Ober-/Unterhitze vorheizen und ein Blech mit Backpapier belegen.
Belegen: Den Teig halbieren und eine Hälfte zu einem großen Rechteck ausrollen. Die Mitte mit der Hälfte des Pestos bestreichen und abwechselnd mit Mozzarella und Tomaten belegen.
Flechten: Den Teig an beiden Seiten in etwa 1 cm breite Streifen schneiden. Die Enden über die Füllung klappen und die Streifen abwechselnd von links und rechts zur Mitte legen.
Bestreuen: Mit der Hälfte des Käses bestreuen. Den zweiten Strudel genauso formen.
Backen: 30 bis 35 Minuten goldbraun backen und vor dem Anschneiden kurz abkühlen lassen.`,
    f: `1-7
8-9
10*0.5, 8*0.5, 9*0.5
-
11, 10*0.5, 8*0.5, 9*0.5
-`,
  },
  {
    id: "weizentortillas", sally: "weizentortillas-grundrezept-wraps-basic-rezept", titel: "Weizentortillas", kategorie: "Backen", portionen: 9,
    zeiten: { vorbereitung: 40 }, tags: ["Grundrezept", "vegetarisch"],
    beschreibung: "Weiche Tortillas für Wraps und Burritos, ohne Fett in der Pfanne gebacken. Ergibt 9 Stück von etwa 20 cm, eine Portion ist eine Tortilla.",
    z: `400 g Mehl
110 g Joghurt (3,5 %)
150 ml Wasser
1 TL Salz`,
    s: `Teig kneten: Mehl, Joghurt, Wasser und Salz zu einem glatten, weichen Teig verkneten.
Teilen: In 9 Portionen von je etwa 75 g teilen und zu Kugeln formen.
Ausrollen: Jede Kugel auf bemehlter Fläche zu einem runden Fladen von etwa 20 cm ausrollen.
Backen: In einer trockenen Pfanne ohne Fett bei mittlerer Hitze etwa 1 Minute pro Seite backen. Die Fladen sollen hell bleiben.
Aufbewahren: Sofort luftdicht verpacken, damit sie weich bleiben.`,
    f: `1-4
-
Mehl=etwas
-
-`,
    tipps: ["Die Tortillas lassen sich gut einfrieren."],
  },
  {
    id: "sushi-basics", sally: "sushi-basics-maki-inside-out-und-nigiri-sushi-reis-und-ingwer", titel: "Sushi-Basics: Maki, Inside Out und Nigiri", kategorie: "Hauptgerichte", portionen: 4,
    zeiten: { vorbereitung: 60, ruhezeit: 60, garzeit: 20 },
    vorab: "Der eingelegte Ingwer muss eine Woche durchziehen.",
    beschreibung: "Grundlagen für Sushi zu Hause: gewürzter Reis, eingelegter Ingwer und drei Formen zum Rollen und Belegen.",
    z: `Für den eingelegten Ingwer:
100 g frischer Ingwer
50 g Zucker
75 ml Reisessig
1 Prise Salz
Für den Sushi-Reis:
500 g Sushi-Reis
600 ml Wasser
100 g Reisessig
80 g Zucker
30 g Salz
Für Maki, Inside Out und Nigiri:
Nori-Blätter
Gurke
rote und gelbe Paprika
Kresse
Avocado
Frischkäse
Lachsfilet
weißer Spargel
schwarzer und weißer Sesam
Zum Servieren:
Wasabi
Sojasoße`,
    s: `Ingwer einlegen: Den Ingwer schälen, sehr fein hobeln und 2 bis 5 Minuten in kochendem Wasser garen. Zucker, Reisessig und Salz verrühren, den abgegossenen Ingwer heiß hineingeben und verschlossen eine Woche ziehen lassen.
Reis garen: Den Reis waschen, bis das Wasser klar bleibt. Mit dem Wasser aufkochen, dann auf niedriger Stufe zugedeckt 15 Minuten ziehen lassen.
Reis würzen: Reisessig, Zucker und Salz kurz aufkochen, unter den warmen Reis mischen und den Reis flach ausgebreitet auf Zimmertemperatur abkühlen lassen.
Füllung schneiden: Die Gurke entkernen und in lange, etwa 5 mm dicke Stangen schneiden. Paprika, Avocado und Lachs in lange Streifen schneiden.
Maki rollen: Ein halbes Nori-Blatt dünn mit etwa 80 g Reis belegen, oben 1 cm frei lassen. Mit Gurke belegen, fest aufrollen, 30 Minuten ruhen lassen und in 8 Stücke schneiden.
Inside Out rollen: Etwa 120 g Reis auf einem Nori-Blatt verteilen und wenden. Frischkäse und Gemüse auflegen, aufrollen, in Sesam wälzen, 30 Minuten ruhen lassen und in 7 Stücke schneiden.
Nigiri formen: Den Reis mit feuchten Händen zu etwa 3 cm langen Stücken formen und mit Lachs, Avocado oder gedünstetem Spargel belegen.
Servieren: Frisch mit Wasabi, Sojasoße und dem Ingwer servieren.`,
    f: `1-4
5-6
7-9
11-12, 14, 16
Fertiger Reis=etwa 80 g@3, Nori-Blatt=½, 11
Fertiger Reis=etwa 120 g@3, Nori-Blatt=1, 15, 11-14, 18
Fertiger Reis@3, 16, 14, 17
19-20, Eingelegter Ingwer@1`,
    tipps: ["Für roten Reis einen Teil des Reises mit wenig Rote-Bete-Saft färben und über Nacht ruhen lassen.", "Das Original schmeckt den Reis zusätzlich mit 80 bis 100 ml fertigem Sushi-Würzessig ab.", "Für die Füllungen nennt das Original keine Mengen."],
  },
  {
    id: "lasagne", sally: "lasagne-nach-sallys-art", titel: "Lasagne", kategorie: "Hauptgerichte", portionen: 6,
    zeiten: { vorbereitung: 60, ruhezeit: 30, garzeit: 65 },
    beschreibung: "Lasagne mit selbst gemachten Nudelplatten, einer Bolognese mit viel Gemüse und Béchamel mit Gouda.",
    z: `Für die Nudelplatten:
400 g Mehl
4 Eier
0,5 TL Salz
6 EL Olivenöl (nach Bedarf)
Für die Bolognese:
300 g Rinderhackfleisch
3 EL Olivenöl
2 Zwiebeln
2 Knoblauchzehen
2 Dosen Tomaten (je 400 g)
4 Karotten
1 Staudensellerie
5 Champignons
0,5 Zucchini
2 EL Tomatenmark
Salz, Pfeffer, Minze, Curry, Oregano, Chili
Für die Béchamel:
40 g Butter
40 g Mehl
500 ml Milch
Salz, Pfeffer, Muskatnuss
50 g Gouda
Zum Überbacken:
250 g Gouda
Butter für die Form`,
    s: `Nudelteig: Mehl, Eier und Salz zu einem geschmeidigen Teig kneten, bei Bedarf etwas Wasser oder Öl zugeben. Abgedeckt etwa 30 Minuten ruhen lassen.
Bolognese ansetzen: Das Hackfleisch im Öl anbraten, bis die Flüssigkeit verdampft ist. Zwiebeln und Knoblauch kurz mitdünsten, dann das klein geschnittene Gemüse mitbraten.
Bolognese köcheln: Das Tomatenmark einrühren, mit den Tomaten ablöschen, würzen und etwa 30 Minuten köcheln lassen.
Béchamel: Die Butter mit dem Mehl anschwitzen und die Milch nach und nach kräftig einrühren. Würzen, den kleineren Teil Gouda einrühren und mindestens 10 Minuten köcheln lassen.
Schichten: Den Nudelteig dünn ausrollen und zuschneiden. Eine gebutterte Form abwechselnd mit Nudelblättern, Bolognese und Béchamel füllen, mit Béchamel abschließen und mit dem restlichen Gouda bestreuen.
Backen: Bei 200 °C Ober-/Unterhitze etwa 35 Minuten backen.`,
    f: `1-4
5-8, 10-13
14, 9, 15
16-20
Nudelteig@1, Bolognese@3, Béchamel@4, 21-22
-`,
    tipps: ["Statt selbst gemachter Platten gehen auch fertige Lasagneblätter.", "Das Original nennt keine Portionszahl, die Angabe hier ist geschätzt."],
  },
  {
    id: "laugengebaeck", sally: "laugengebaeck", titel: "Laugenbrötchen", kategorie: "Backen", portionen: 10,
    zeiten: { vorbereitung: 40, ruhezeit: 70, garzeit: 20 }, tags: ["vegetarisch"],
    beschreibung: "Weiche Brötchen mit typischer Laugenkruste, mit Natron statt Brezellauge. Ergibt 10 Stück, eine Portion ist ein Brötchen.",
    z: `Für den Teig:
42 g Hefe
300 g lauwarmes Wasser
500 g Mehl
1 TL Salz
Für die Lauge:
1 l Wasser
40 g Natron
Zum Bestreuen:
2 EL Brezelsalz (oder Saaten)`,
    s: `Teig kneten: Die Hefe im lauwarmen Wasser auflösen, Mehl und Salz zugeben und etwa 10 Minuten zu einem geschmeidigen Teig kneten.
Gehen lassen: Zur Kugel formen und abgedeckt etwa 1 Stunde gehen lassen, bis sich der Teig verdoppelt hat.
Teiglinge formen: In 10 gleich große Stücke teilen, zu Kugeln formen und abgedeckt 10 Minuten ruhen lassen. Den Ofen auf 200 °C Ober-/Unterhitze vorheizen.
Laugen: Wasser und Natron in einem großen Topf aufkochen. Die Teiglinge portionsweise 30 bis 60 Sekunden hineingeben, mit einer Schaumkelle herausheben und auf ein Blech mit Backpapier setzen.
Einschneiden: Kreuzweise einschneiden und mit Brezelsalz oder Körnern bestreuen.
Backen: Etwa 20 Minuten backen und auf einem Gitter abkühlen lassen.`,
    f: `1-4
-
-
5-6
7
-`,
  },
  {
    id: "spaghetti-bolognese", sally: "spaghetti-bolognese", titel: "Spaghetti Bolognese", kategorie: "Hauptgerichte", portionen: 6,
    zeiten: { vorbereitung: 20, garzeit: 30 },
    beschreibung: "Bolognese mit Sellerie, Karotten und einer Kräutermischung aus Oregano, Minze und Basilikum.",
    z: `Für die Bolognese:
2 Stangen Staudensellerie
2 Karotten
2 Knoblauchzehen
1 Zwiebel
4 EL Olivenöl
500 g Rinderhackfleisch
3 EL Tomatenmark
800 g Tomatenstücke (Dose)
1 TL Salz
1 Prise Pfeffer
1 TL Curry
1 Prise Chili
1 Lorbeerblatt
1 EL Oregano
1 EL Minze
1 EL Basilikum
Zum Servieren:
600 g Spaghetti
60 g Parmesan`,
    s: `Schneiden: Sellerie, Karotten, Knoblauch und Zwiebel fein würfeln.
Hackfleisch anbraten: Olivenöl in einer tiefen Pfanne erhitzen und das Hackfleisch krümelig anbraten.
Gemüse mitbraten: Knoblauch und Zwiebel etwa 2 Minuten mitbraten. Sellerie, Karotten und Tomatenmark zugeben und weitere 3 Minuten dünsten.
Köcheln: Mit den Tomaten ablöschen, würzen und zugedeckt bei niedriger Hitze etwa 30 Minuten köcheln lassen.
Servieren: Die Spaghetti in Salzwasser nach Packungsangabe garen. Das Lorbeerblatt entfernen, die Soße abschmecken und mit Parmesan servieren.`,
    f: `1-4
5-6
3-4, 1-2, 7
8-16
17-18`,
    tipps: ["Das Original nennt keine Portionszahl, die Angabe hier ist geschätzt."],
  },
  {
    id: "dampfnudeln", sally: "dampfnudeln", titel: "Dampfnudeln mit Salzkruste", kategorie: "Hauptgerichte", portionen: 8,
    zeiten: { vorbereitung: 30, ruhezeit: 80, garzeit: 22 }, tags: ["vegetarisch"],
    geraete: ["schwerer Topf oder Bräter mit dicht schließendem Deckel"],
    beschreibung: "Hefeklöße, im geschlossenen Topf gedämpft und am Boden knusprig gebraten. Ergibt 8 Stück, herzhaft oder süß zu servieren.",
    z: `Für den Hefeteig:
28 g Hefe
45 g Wasser
0,75 TL Zucker
500 g Mehl
260 g Milch
25 g weiche Butter
0,75 TL Salz
Für den Topf:
80 g Öl
0,5 TL Salz
70 g Wasser`,
    s: `Teig kneten: Hefe mit Wasser und Zucker verrühren, die übrigen Teigzutaten zugeben und etwa 10 Minuten zu einem geschmeidigen Teig kneten.
Gehen lassen: Zur Kugel formen, dünn einfetten und abgedeckt etwa 1 Stunde gehen lassen, bis sich der Teig verdoppelt hat.
Formen: In 8 gleich große Stücke teilen, zu Kugeln formen und abgedeckt etwa 20 Minuten ruhen lassen.
Topf vorbereiten: Den Rand des Topfes innen einfetten. Wasser, Salz und Öl darin verrühren.
Garen: Die Kugeln mit Abstand hineinsetzen, den Deckel auflegen und aufkochen. Bei mittlerer Hitze und geschlossenem Deckel etwa 20 Minuten garen.
Kruste bilden: Wenn die Flüssigkeit verdampft ist, noch etwa 2 Minuten brutzeln lassen, damit die Salzkruste entsteht.`,
    f: `1-7
Öl=etwas
-
8-10
-
-`,
  },
  {
    id: "kraeuter-knoblauch-baguette", sally: "krauter-knoblauch-baguette", titel: "Kräuter-Knoblauch-Baguette", kategorie: "Backen", portionen: 2,
    zeiten: { vorbereitung: 30, ruhezeit: 90, garzeit: 30 }, tags: ["vegetarisch"],
    beschreibung: "Selbst gebackenes Baguette, eingeschnitten und mit Knoblauch-Kräuter-Butter und Käse gefüllt. Ergibt zwei Baguettes.",
    z: `Für den Teig:
250 ml warmes Wasser
1 TL Honig
22 g frische Hefe
1 TL Salz
400 g Mehl
2 EL Öl
Für die Kräuterbutter:
60 g weiche Butter
3 Knoblauchzehen
0,5 TL Salz
1 Prise Pfeffer
1 Prise Chili
1 TL Thymian
1 TL Petersilie
0,25 TL Minze
100 g Kashkaval`,
    s: `Teig kneten: Die Hefe im lauwarmen Wasser auflösen und den Honig einrühren. Salz und Mehl nach und nach einarbeiten, zum Schluss das Öl zugeben und mindestens 8 Minuten glatt kneten.
Gehen lassen: Zur Kugel formen, dünn mit Öl bestreichen und zugedeckt 30 bis 60 Minuten gehen lassen, bis sich der Teig verdoppelt hat.
Formen: Den Teig halbieren, zu zwei langen Baguettes formen und auf einem Blech abgedeckt mindestens 30 Minuten gehen lassen.
Vorbacken: Bei 200 bis 210 °C Ober-/Unterhitze 15 bis 20 Minuten vorbacken und danach eine Viertelstunde abkühlen lassen.
Kräuterbutter: Den Knoblauch fein pressen und mit Butter, Salz, Pfeffer, Chili und den Kräutern verrühren.
Füllen: Die Baguettes etwa 1,5 cm tief einschneiden, ohne sie durchzuschneiden. Butter in die Einschnitte streichen, Käsescheiben hineinstecken und die Oberfläche mit der restlichen Butter bestreichen.
Fertig backen: Weitere 10 Minuten goldbraun backen und warm servieren.`,
    f: `1-6
Öl=etwas
-
-
7-14
Kräuterbutter@5, 15
-`,
    tipps: ["Ohne Alufolie backen, dann wird die Kruste knuspriger."],
  },
  {
    id: "koettbullar", sally: "kottbullar-selbstgemacht-schwedisches-rezept-ikea-nachgemacht", titel: "Köttbullar mit Rahmsoße und Kartoffelpüree", kategorie: "Hauptgerichte", portionen: 6,
    zeiten: { vorbereitung: 60, ruhezeit: 30, garzeit: 35 },
    beschreibung: "Schwedische Hackbällchen aus dem Ofen in heller Rahmsoße, dazu Kartoffelpüree und Preiselbeeren.",
    z: `Für die Hackbällchen:
4 Zwiebeln
2 Knoblauchzehen
40 g Butterschmalz
1 kg Rinderhackfleisch
50 g festkochende Kartoffeln
1 Bund Petersilie (Menge im Original unklar)
2 Eier
1,5 TL Salz
0,25 TL Pfeffer
1 TL Senf
50 g Paniermehl
Für die Rahmsoße:
40 g Butter
40 g Mehl
500 ml Rinderbrühe
100 ml Sahne
0,5 TL Zitronensaft
1 Lorbeerblatt
Salz, Pfeffer und nach Belieben ein Schuss Weißwein
Für das Kartoffelpüree:
1 kg Kartoffeln
120 g Butter
1 Knoblauchzehe
120 ml Milch
1 TL Salz
1 Prise Muskatnuss
1 Prise Pfeffer
Zum Servieren:
Preiselbeeren`,
    s: `Zwiebeln dünsten: Zwiebeln und Knoblauch fein würfeln und im Butterschmalz bei mittlerer Hitze etwa 10 Minuten glasig dünsten. Abkühlen lassen.
Masse kneten: Die Kartoffel fein reiben, die Petersilie hacken. Mit Hackfleisch, Zwiebeln, Eiern, Gewürzen, Senf und Paniermehl gut verkneten und abgedeckt 30 Minuten kalt stellen.
Bällchen garen: Etwa 3 cm große Kugeln formen und im Ofen bei 190 °C Heißluft etwa 20 Minuten garen.
Kartoffeln kochen: Die Kartoffeln grob schneiden und in Salzwasser weich kochen.
Soße kochen: Die Butter schmelzen, das Mehl einrühren und kurz anschwitzen. Mit der Brühe ablöschen, Sahne, Zitronensaft, Lorbeer, Salz und Pfeffer zugeben und zugedeckt bei niedriger Hitze etwa 15 Minuten köcheln lassen.
Püree stampfen: Den Knoblauch in etwas Butter andünsten. Die abgegossenen Kartoffeln mit Knoblauch, restlicher Butter, Milch, Muskat, Salz und Pfeffer stampfen.
Servieren: Die Bällchen in die Soße geben und mit Püree und Preiselbeeren anrichten.`,
    f: `1-3
5-6, 4, 1-2, 7-11
-
19
12-18
21, 20, 19, 22-25
Hackbällchen@3, Rahmsoße@5, Kartoffelpüree@6, 26`,
    tipps: ["Das Original dreht Rindfleisch, Kartoffel und Petersilie selbst durch den Fleischwolf.", "Das Original gibt die Menge als eine Portion an. Die sechs Portionen hier sind geschätzt."],
  },
  {
    id: "wiener-schnitzel", sally: "wiener-schnitzel-mit-kartoffelsalat", titel: "Wiener Schnitzel mit Kartoffelsalat", kategorie: "Hauptgerichte", portionen: 8,
    zeiten: { vorbereitung: 90, ruhezeit: 120, garzeit: 30 },
    beschreibung: "Kalbsschnitzel mit welliger Panade, schwimmend in Butterschmalz gebacken, dazu Kartoffelsalat mit Brühe. Eine Portion ist ein Schnitzel.",
    z: `Für den Kartoffelsalat:
1 kg festkochende Kartoffeln
6 EL Sonnenblumenöl
1 rote Zwiebel
250 g Gemüsebrühe
1 TL Senf
4 EL Essig
5 Cornichons
1 TL Salz
0,5 TL Pfeffer
1 rote Paprika
0,5 Bund Schnittlauch
Für die Schnitzel:
8 Kalbsschnitzel
200 g Mehl
3 Eier
3 EL Sahne
0,5 TL Salz
0,25 TL Pfeffer
150 g Semmelbrösel
Zum Ausbacken:
350 g Butterschmalz (oder Öl)`,
    s: `Kartoffeln kochen: Die Kartoffeln mit Schale in Salzwasser etwa 30 Minuten gar kochen. Abkühlen lassen, schälen und in dünne Scheiben schneiden.
Zwiebeln dünsten: Die gewürfelte Zwiebel im Öl bei mittlerer Hitze etwa 8 Minuten glasig dünsten und mit der Brühe über die Kartoffeln geben.
Salat anmachen: Senf mit Essig verrühren. Mit gewürfelter Paprika, Cornichons und Schnittlauch unter die Kartoffeln mischen und mit Salz und Pfeffer abschmecken. Mindestens 2 Stunden bei Zimmertemperatur ziehen lassen.
Schnitzel klopfen: Die Schnitzel zwischen Folie oder Backpapier flach klopfen.
Panieren: Drei Teller vorbereiten, einen mit Mehl, einen mit verquirlten Eiern, Sahne, Salz und Pfeffer und einen mit Semmelbröseln. Die Schnitzel nacheinander darin wenden und die Panade nur leicht andrücken.
Ausbacken: Das Butterschmalz in einer tiefen Pfanne bei mittlerer Hitze erhitzen. Die Schnitzel einzeln schwimmend beidseitig etwa 4 Minuten goldbraun backen und nur einmal wenden. Die Pfanne dabei leicht schwenken, so wird die Panade wellig.
Servieren: Auf Küchenpapier abtropfen lassen und mit dem Kartoffelsalat servieren.`,
    f: `1
3, 2, 4, 1
5-6, 10, 7, 11, 1, 8-9
12
13-18, 12
19
Kartoffelsalat@3`,
  },
  {
    id: "sauce-hollandaise", sally: "sauce-hollandaise-spargel-rezept-gelingsicher", titel: "Sauce hollandaise", kategorie: "Saucen & Dips", portionen: 4,
    zeiten: { vorbereitung: 8 }, tags: ["vegetarisch"],
    beschreibung: "Aufgeschlagene Buttersauce zu Spargel, über dem Wasserbad zubereitet.",
    z: `250 g Butter
3 Eigelbe
1 EL Zitronensaft
1 EL Weißwein (nach Belieben)
1 Prise Salz
1 Prise Pfeffer`,
    s: `Butter schmelzen: Die Butter bei niedrigster Stufe schmelzen, sie soll nur lauwarm werden.
Eigelb verrühren: Die Eigelbe mit Zitronensaft, Weißwein, Salz und Pfeffer verrühren.
Aufschlagen: Die Schüssel über kochendes Wasser hängen, ohne dass sie das Wasser berührt. 1 bis 2 Minuten schlagen, bis die Masse hell und cremig ist. Nicht überhitzen.
Butter einrühren: Vom Wasserbad nehmen und die lauwarme Butter in dünnem Strahl unter ständigem Rühren einlaufen lassen, bis die Sauce bindet.
Servieren: Sofort servieren.`,
    f: `1
2-6
-
1
-`,
    tipps: ["Zum Warmhalten eine Thermoskanne mit kochendem Wasser vorwärmen, ausgießen und die Sauce einfüllen. So hält sie laut Original bis zu zwei Stunden.", "In einer Küchenmaschine mit Heizfunktion wird die Eigelbmasse auf 78 °C erwärmt."],
  },
  {
    id: "pfannkuchen-ohne-mehl", sally: "pfannkuchen-ohne-mehl-glutenfrei", titel: "Pfannkuchen ohne Mehl", kategorie: "Süßes", portionen: 10,
    zeiten: { vorbereitung: 15 }, tags: ["glutenfrei", "vegetarisch"],
    beschreibung: "Dünne Pfannkuchen mit Speisestärke und Quark statt Mehl. Ergibt 10 Stück, eine Portion ist ein Pfannkuchen.",
    z: `4 Eier
120 g Milch
70 g Magerquark
2 EL Sonnenblumenöl
100 g Speisestärke
0,5 TL Zucker
0,5 TL Salz`,
    s: `Teig rühren: Alle Zutaten mit dem Schneebesen zu einem glatten Teig ohne Klümpchen verrühren.
Pfanne erhitzen: Eine Pfanne auf mittelhoher Hitze erwärmen und leicht einfetten.
Backen: Jeweils eine Kelle Teig dünn verteilen. Wenden, sobald sich der Pfannkuchen vom Boden löst, und die zweite Seite kurz nachbacken.
Wiederholen: Den restlichen Teig bei gleichmäßiger Hitze genauso backen. Wird die Pfanne zu heiß, brennen die Pfannkuchen schnell an.`,
    f: `1-7
Öl für die Pfanne=etwas
-
-`,
  },
  {
    id: "germknoedel", sally: "germknoedel-grundrezept-aus-dem-dampfgarer", titel: "Germknödel aus dem Dampfgarer", kategorie: "Süßes", portionen: 12,
    zeiten: { vorbereitung: 25, ruhezeit: 90, garzeit: 20 }, tags: ["Grundrezept", "vegetarisch"],
    geraete: ["Dampfgarer", "Muffinform"],
    beschreibung: "Lockere Hefeknödel, in der Muffinform gedämpft. Ergibt 12 Stück, eine Portion ist ein Knödel.",
    z: `21 g Hefe
45 g Wasser
1 TL Zucker
500 g Mehl
260 g Milch
25 g weiche Butter
1 TL Salz`,
    s: `Teig kneten: Hefe mit Wasser und Zucker verrühren, die übrigen Zutaten zugeben und etwa 10 Minuten zu einem geschmeidigen Teig kneten.
Gehen lassen: Zur Kugel formen, dünn einfetten und abgedeckt etwa 1 Stunde gehen lassen, bis sich der Teig verdoppelt hat.
Formen: In 12 gleich große Stücke teilen, zu Kugeln formen und in eine gefettete Muffinform setzen.
Aufgehen lassen: Etwa 30 Minuten warm und feucht aufgehen lassen, im Dampfgarer bei 34 °C.
Dämpfen: Im Dampfgarer bei 100 °C etwa 20 Minuten garen und warm servieren.`,
    f: `1-7
Öl=etwas
Fett für die Form=etwas
-
-`,
  },
  {
    id: "ananas-mango-tortenfuellung", sally: "ananas-mango-tortenfuellung", titel: "Ananas-Mango-Tortenfüllung", kategorie: "Süßes", portionen: 1,
    zeiten: { vorbereitung: 15, garzeit: 6 },
    beschreibung: "Fruchtige Füllung mit flambierter Ananas, mit Agar-Agar gebunden. Die Menge reicht für eine Torte von 25 cm mit drei Füllschichten.",
    z: `250 g Ananas (geschält)
225 g Mango (geschält, entsteint)
25 g Rum
10 g Zitronensaft
0,5 TL Vanilleextrakt
0,25 Päckchen Agar-Agar`,
    s: `Ananas anbraten: Die Ananas fein würfeln und in einer Pfanne 3 bis 4 Minuten kräftig anbraten.
Flambieren: Den Rum zugeben und die Ananas flambieren. Abstand zu brennbaren Dingen halten.
Mango pürieren: Die Mango pürieren und mit Zitronensaft, Vanilleextrakt und Agar-Agar verrühren.
Kochen: Das Püree zur Ananas geben, aufkochen und mindestens 2 Minuten sprudelnd kochen.
Abkühlen: Umfüllen und vollständig abkühlen lassen.`,
    f: `1
3, 1
2, 4-6
Mango-Mischung@3
-`,
  },
  {
    id: "vanillepudding", sally: "vanillepudding", titel: "Vanillepudding", kategorie: "Süßes", portionen: 3,
    zeiten: { vorbereitung: 10 }, tags: ["vegetarisch"],
    beschreibung: "Selbst gekochter Pudding aus Milch, Stärke und Eigelb, ganz ohne Puddingpulver.",
    z: `500 g Milch
50 g Zucker
1 TL Vanilleextrakt
40 g Speisestärke
1 Eigelb`,
    s: `Anrühren: Einen kleinen Teil der Milch mit Zucker, Vanilleextrakt und Stärke glatt rühren, dann das Eigelb unterrühren.
Milch aufkochen: Die restliche Milch in einem Topf aufkochen.
Binden: Die angerührte Mischung in die kochende Milch rühren und unter ständigem Rühren erneut aufkochen, bis der Pudding eindickt.
Abfüllen: In Schalen oder eine Form füllen und abkühlen lassen. Gut gekühlt lässt er sich stürzen.`,
    f: `1=ein Teil, 2-5
1=der Rest
Angerührte Mischung@1
-`,
    tipps: ["Für einen lockeren Pudding 200 g geschlagene Sahne unterheben."],
  },
  {
    id: "crumble", sally: "crumble-grundrezept", titel: "Crumble", kategorie: "Süßes", portionen: 3,
    zeiten: { vorbereitung: 10, garzeit: 25 }, tags: ["Grundrezept", "vegetarisch"],
    beschreibung: "Warmes Obst unter Butterstreuseln, mit jedem Obst der Saison.",
    z: `Für die Streusel:
100 g Mehl
50 g Butter
50 g Zucker
1 Prise Salz
1 TL Vanilleextrakt
Für die Füllung:
400 g Obst
1 EL Zitronensaft`,
    s: `Streusel: Zucker, Butter, Mehl, Salz und Vanille zügig zu Streuseln verarbeiten. Der Teig soll dabei kühl bleiben.
Ofen vorheizen: Den Ofen auf 200 °C Ober-/Unterhitze vorheizen.
Obst vorbereiten: Das Obst klein schneiden, mit dem Zitronensaft mischen und in eine Ofenform oder kleine Förmchen füllen.
Backen: Die Streusel darauf verteilen und 20 bis 30 Minuten goldbraun backen. Kleine Förmchen sind schneller fertig.`,
    f: `1-5
-
6-7
Streusel@1`,
    tipps: ["Sehr saftiges Obst vorher mit etwas Speisestärke mischen."],
  },
  {
    id: "rote-gruetze", sally: "rote-gruetze-grundrezept", titel: "Rote Grütze", kategorie: "Süßes", portionen: 4,
    zeiten: { vorbereitung: 15, garzeit: 6 }, tags: ["Grundrezept", "vegetarisch"],
    beschreibung: "Grütze aus fünf roten und blauen Früchten, mit Sauerkirschsaft und Stärke gebunden.",
    z: `100 g Kirschen
100 g Erdbeeren
100 g Johannisbeeren
200 g Sauerkirschsaft
30 g Speisestärke
40 g Zucker
1 TL Vanilleextrakt
1 TL Zitronensaft
100 g Himbeeren
100 g Blaubeeren`,
    s: `Obst vorbereiten: Die Kirschen entsteinen und halbieren, die Erdbeeren vierteln, die Johannisbeeren von den Stielen streifen.
Saft binden: Den Saft in einem Topf mit Stärke, Zucker, Vanilleextrakt und Zitronensaft glatt rühren und unter Rühren aufkochen, bis er leicht eindickt.
Einkochen: Alle Früchte zugeben und bei mittelhoher Hitze 5 bis 6 Minuten einkochen. Große Stücke leicht zerdrücken.
Abkühlen: Umfüllen, abkühlen lassen und lauwarm oder kalt servieren.`,
    f: `1-3
4-8
1-3, 9-10
-`,
  },
  {
    id: "salzige-karamellsauce", sally: "salzige-karamell-sauce", titel: "Salzige Karamellsauce", kategorie: "Saucen & Dips", portionen: 1,
    zeiten: { vorbereitung: 10 },
    beschreibung: "Dunkle Karamellsauce mit Sahne, Vanille und Meersalz, zum Abfüllen in Gläser. Ergibt etwa 450 g.",
    z: `200 g Zucker
80 g Wasser
80 g Butter
200 g Sahne (zimmerwarm)
1 TL Vanilleextrakt
0,5 TL Meersalz`,
    s: `Zucker kochen: Zucker und Wasser in einem Topf aufkochen. Nicht rühren, sonst kristallisiert der Zucker.
Karamellisieren: Bei mittelhoher Hitze einkochen, bis der Sirup dunkel bernsteinfarben ist.
Butter und Sahne: Vom Herd nehmen und die Butter einrühren, dann Sahne und Vanilleextrakt.
Salzen: Das Meersalz unterrühren und die Sauce kurz erneut aufkochen. Vorsicht, Karamell ist sehr heiß.
Abfüllen: Heiß in saubere Schraubgläser füllen und abkühlen lassen.`,
    f: `1-2
-
3-5
6
-`,
  },
  {
    id: "muffins", sally: "muffins-grundrezept", titel: "Muffins", kategorie: "Backen", portionen: 12,
    zeiten: { vorbereitung: 10, garzeit: 25 }, tags: ["Grundrezept", "vegetarisch"],
    beschreibung: "Saftiger Rührteig mit Öl und Buttermilch als Basis für alle Muffin-Varianten.",
    z: `150 g Zucker
1 Prise Salz
200 g Mehl
0,5 TL Backpulver
0,25 TL Natron
2 Eier
1 TL Vanilleextrakt
150 g Sonnenblumenöl
150 g Buttermilch`,
    s: `Vorbereiten: Den Ofen auf 190 °C Ober-/Unterhitze vorheizen und eine Muffinform mit Papierförmchen auslegen.
Trockene Zutaten: Mehl, Zucker, Salz, Backpulver und Natron in einer Schüssel mischen.
Flüssige Zutaten: Eier, Vanilleextrakt, Öl und Buttermilch in einer zweiten Schüssel verquirlen.
Verrühren: Beides nur kurz mit Löffel oder Schneebesen verrühren, bis sich alles verbunden hat.
Backen: Den Teig in die Förmchen füllen und 20 bis 25 Minuten backen. Auf einem Gitter auskühlen lassen.`,
    f: `-
3, 1-2, 4-5
6-9
-
-`,
    tipps: ["Bei mehreren Blechen gleichzeitig 180 °C Heißluft.", "Das Original nennt keine Stückzahl, die zwölf Muffins hier sind geschätzt."],
  },
]);
