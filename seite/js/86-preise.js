  /* ---------- Kostenschätzung für die Einkaufsliste ----------
     Richtwerte für Eigenmarken, Stand November 2026. Es sind keine Live-Preise:
     Die Märkte bieten dafür keine offene Schnittstelle an, und die Preise
     unterscheiden sich je nach Region und Woche.
     Aufschlag je Markt nach einem Kassenbon-Vergleich vom Oktober 2026. */
  var MAERKTE = [
    { id: "aldi", name: "Aldi", f: 1 },
    { id: "lidl", name: "Lidl", f: 1.04 },
    { id: "rewe", name: "Rewe", f: 1.1 },
    { id: "edeka", name: "Edeka", f: 1.04 }
  ];
  /* Kennung, Artikel, Suchwörter, Packungsgröße, Einheit (g, ml, st), Preis in Euro,
     Gewicht eines Stücks in Gramm, Besonderheiten (k = Kraut, 1 = nie mehr als eine Packung, 0 = kostet nichts,
     v = Vorrat, den die meisten zu Hause haben).
     Suchwörter: mit | getrennt, a+b = beide müssen vorkommen, =wort = nur als ganzes Wort. */
  var PREIS_ROH = [
    ["butter", "Butter", "butter", 250, "g", 1.15],
    ["butterschmalz", "Butterschmalz", "butterschmalz", 250, "g", 2.79],
    ["milch", "Vollmilch", "milch", 1000, "ml", 1.05],
    ["buttermilch", "Buttermilch", "buttermilch", 500, "g", 0.65],
    ["sahne", "Schlagsahne", "sahne", 200, "g", 0.99],
    ["schmand", "Schmand", "schmand", 200, "g", 0.75],
    ["creme-fraiche", "Crème fraîche", "creme fraiche", 200, "g", 0.99],
    ["quark", "Quark", "quark", 500, "g", 1.09],
    ["joghurt", "Naturjoghurt", "joghurt", 500, "g", 0.89],
    ["skyr", "Skyr", "skyr", 450, "g", 1.29],
    ["frischkaese", "Frischkäse", "frischkase", 200, "g", 0.99],
    ["mozzarella", "Mozzarella", "mozzarella", 125, "g", 0.79],
    ["parmesan", "Parmesan", "parmesan", 200, "g", 3.79],
    ["gouda", "Gouda am Stück", "gouda", 400, "g", 3.29],
    ["reibekaese", "Geriebener Käse", "geriebener kase|=kase", 250, "g", 2.19],
    ["schafskaese", "Schafskäse", "schafskase|feta|hirtenkase", 200, "g", 1.79],
    ["kashkaval", "Kashkaval", "kashkaval", 400, "g", 4.49],
    ["eier", "Eier", "=eier|=ei|eigelb|eiweiss", 10, "st", 2.29],
    ["mayonnaise", "Mayonnaise", "mayonnaise", 500, "ml", 1.29],

    ["mehl", "Weizenmehl Type 405", "mehl", 1000, "g", 0.59, 0, "v"],
    ["mehl550", "Weizenmehl Type 550", "mehl+550", 1000, "g", 0.85],
    ["paniermehl", "Paniermehl", "paniermehl|semmelbrosel", 1000, "g", 1.49],
    ["panko", "Panko", "panko", 200, "g", 1.69],
    ["semola", "Hartweizengrieß", "semola|griess", 500, "g", 0.99],
    ["zucker", "Zucker", "zucker", 1000, "g", 0.89, 0, "v"],
    ["rohrzucker", "Brauner Zucker", "brauner zucker|rohrzucker", 500, "g", 1.29],
    ["gelierzucker", "Gelierzucker 2:1", "gelierzucker", 500, "g", 1.39],
    ["puderzucker", "Puderzucker", "puderzucker", 250, "g", 0.69, 0, "v"],
    ["vanillezucker", "Vanillezucker", "vanillezucker", 80, "g", 0.49, 0, "v"],
    ["vanilleextrakt", "Vanilleextrakt", "vanilleextrakt|vanille", 50, "ml", 2.49],
    ["salz", "Salz", "salz", 500, "g", 0.29, 0, "v"],
    ["meersalz", "Meersalz", "meersalz", 500, "g", 0.69, 0, "v"],
    ["kraeutersalz", "Kräutersalz", "krautersalz", 150, "g", 0.99],
    ["brezelsalz", "Brezelsalz", "brezelsalz", 100, "g", 1.49],
    ["backpulver", "Backpulver", "backpulver", 150, "g", 0.45, 0, "v"],
    ["natron", "Natron", "natron", 50, "g", 0.39, 0, "v"],
    ["hefe", "Frische Hefe", "hefe", 42, "g", 0.15],
    ["staerke", "Speisestärke", "speisestarke|starke", 400, "g", 0.69, 0, "v"],
    ["agar", "Agar-Agar", "agar", 1, "st", 1.99],
    ["honig", "Honig", "honig", 500, "g", 2.99, 0, "v"],
    ["bruehe", "Gemüsebrühe", "gemusebruhe|bruhe", 1, "st", 1.49, 0, "1v"],
    ["rinderbruehe", "Rinderbrühe", "rinderbruhe", 1, "st", 1.49, 0, "1v"],
    ["tomatenmark", "Tomatenmark", "tomatenmark", 200, "g", 0.89],
    ["dosentomaten", "Gehackte Tomaten (Dose)", "tomatenstucke|tomaten+dose|gehackte tomaten", 400, "g", 0.65],
    ["pesto", "Pesto", "pesto|tomatenpesto", 190, "g", 1.19],
    ["mais", "Mais (Dose)", "=mais", 285, "g", 0.79],
    ["kidneybohnen", "Kidneybohnen (Dose)", "kidneybohnen", 255, "g", 0.69],
    ["linsen", "Tellerlinsen", "linsen", 500, "g", 1.49],
    ["gnocchi", "Gnocchi", "gnocchi", 500, "g", 0.99],
    ["spaghetti", "Spaghetti", "spaghetti", 500, "g", 0.79],
    ["sushireis", "Sushi-Reis", "sushi-reis|sushireis|=reis", 500, "g", 1.99],
    ["nori", "Nori-Blätter", "nori", 10, "st", 1.99],
    ["reisessig", "Reisessig", "reisessig", 150, "ml", 1.49],
    ["sojasosse", "Sojasoße", "sojasosse|sojasauce", 250, "ml", 1.49],
    ["wasabi", "Wasabi", "wasabi", 1, "st", 1.49, 0, "1"],
    ["gochujang", "Gochujang", "gochujang", 200, "g", 2.99],
    ["sesamoel", "Sesamöl", "sesamol", 250, "ml", 2.99],
    ["sesam", "Sesam", "sesam", 100, "g", 0.99],
    ["sesam-schwarz", "Schwarzer Sesam", "schwarzer sesam", 100, "g", 1.99],
    ["ketchup", "Ketchup", "ketchup", 500, "ml", 0.99],
    ["senf", "Senf", "senf", 250, "ml", 0.59, 0, "v"],
    ["senf-suess", "Süßer Senf", "susser+senf|korniger senf", 250, "ml", 0.99],
    ["senfkoerner", "Senfkörner", "senfkorner", 60, "g", 1.19],
    ["essig", "Essig", "essig", 750, "ml", 0.79, 0, "v"],
    ["apfelessig", "Apfelessig", "apfelessig", 750, "ml", 0.99, 0, "v"],
    ["weissweinessig", "Weißweinessig", "weissweinessig", 500, "ml", 0.99, 0, "v"],
    ["balsamico", "Heller Balsamico", "balsamico", 500, "ml", 1.59, 0, "v"],
    ["olivenoel", "Olivenöl", "olivenol|knoblauch-olivenol", 750, "ml", 5.99, 0, "v"],
    ["sonnenblumenoel", "Sonnenblumenöl", "sonnenblumenol|=ol|neutrales ol", 1000, "ml", 1.69, 0, "v"],
    ["chilioel", "Chiliöl", "chiliol", 250, "ml", 2.49],
    ["preiselbeeren", "Preiselbeeren (Glas)", "preiselbeere", 400, "g", 1.99],
    ["cornichons", "Cornichons (Glas)", "cornichon|gewurzgurke", 20, "st", 0.99],
    ["rum", "Rum", "=rum", 700, "ml", 6.99],
    ["weisswein", "Weißwein", "weisswein", 750, "ml", 2.49],
    ["kirschsaft", "Sauerkirschsaft", "kirschsaft", 1000, "ml", 1.49],
    ["mineralwasser", "Mineralwasser", "mineralwasser", 1500, "ml", 0.25],
    ["wasser", "Wasser", "wasser", 1, "st", 0, 0, "0"],
    ["zitronensaft", "Zitronensaft", "zitronensaft", 200, "ml", 0.59],
    ["limettensaft", "Limettensaft", "limettensaft", 200, "ml", 0.89],
    ["rosinen", "Rosinen", "rosinen", 250, "g", 1.29],
    ["apfelmus", "Apfelmus (Glas)", "apfelmus", 710, "g", 0.99],
    ["blaetterteig", "Blätterteig (Rolle)", "blatterteig", 1, "st", 0.99],

    ["rinderhack", "Rinderhackfleisch", "rinderhackfleisch|rinderhack", 500, "g", 5.29],
    ["hack", "Hackfleisch gemischt", "hackfleisch", 500, "g", 3.99],
    ["flanksteak", "Flanksteak", "flanksteak|steak", 400, "g", 9.99],
    ["kalbsschnitzel", "Kalbsschnitzel", "kalbsschnitzel|schnitzel", 400, "g", 11.99, 130],
    ["lachs", "Lachsfilet", "lachs", 250, "g", 4.99],

    ["zwiebeln", "Zwiebeln", "zwiebel", 1000, "g", 1.29, 110],
    ["rote-zwiebeln", "Rote Zwiebeln", "rote zwiebel", 500, "g", 0.99, 100],
    ["fruehlingszwiebeln", "Frühlingszwiebeln (Bund)", "fruhlingszwiebel|lauchzwiebel", 6, "st", 0.69],
    ["zwiebelpulver", "Zwiebelpulver", "zwiebelpulver", 60, "g", 1.29, 0, "v"],
    ["knoblauch", "Knoblauch", "knoblauch", 200, "g", 0.99, 5],
    ["knoblauchpulver", "Knoblauchpulver", "knoblauchpulver", 60, "g", 1.29, 0, "v"],
    ["kartoffeln", "Kartoffeln", "kartoffel|drillinge", 2000, "g", 2.24, 100],
    ["karotten", "Karotten", "karotte|mohre", 1000, "g", 0.99, 80],
    ["staudensellerie", "Staudensellerie", "sellerie", 500, "g", 1.49, 500],
    ["champignons", "Champignons", "champignon|pilze", 400, "g", 1.99, 20],
    ["zucchini", "Zucchini", "zucchini", 500, "g", 0.99, 250],
    ["paprika", "Paprika", "paprika", 500, "g", 1.59, 160],
    ["spitzpaprika", "Spitzpaprika", "spitzpaprika", 500, "g", 1.99, 120],
    ["blumenkohl", "Blumenkohl", "blumenkohl", 1, "st", 1.99],
    ["gurke", "Salatgurke", "gurke", 1, "st", 0.99],
    ["avocado", "Avocado", "avocado", 1, "st", 0.99],
    ["kresse", "Kresse", "kresse", 1, "st", 0.49],
    ["spargel", "Weißer Spargel", "spargel", 500, "g", 3.99],
    ["tomaten", "Tomaten", "tomate", 500, "g", 1.79, 90],
    ["ingwer", "Ingwer", "ingwer", 100, "g", 0.59],
    ["chilischote", "Chilischoten", "chilischote", 3, "st", 0.99],
    ["mango", "Mango", "mango", 1, "st", 1.19, 300],
    ["ananas", "Ananas", "ananas", 1, "st", 1.99, 700],
    ["orange", "Orangen (Netz)", "orange", 6, "st", 2.29],
    ["zitrone", "Zitronen (Netz)", "zitrone", 4, "st", 1.29],
    ["aepfel", "Äpfel", "apfel|=obst", 1000, "g", 2.29, 150],
    ["kirschen", "Sauerkirschen (Glas)", "kirsche", 350, "g", 1.49],
    ["erdbeeren", "Erdbeeren", "erdbeere", 500, "g", 2.99],
    ["johannisbeeren", "Johannisbeeren", "johannisbeere", 250, "g", 2.49],
    ["himbeeren", "Himbeeren", "himbeere", 125, "g", 1.99],
    ["blaubeeren", "Blaubeeren", "blaubeere|heidelbeere", 250, "g", 2.49],

    ["petersilie", "Petersilie (Bund)", "petersilie", 40, "g", 0.99, 40, "k"],
    ["schnittlauch", "Schnittlauch (Bund)", "schnittlauch", 25, "g", 0.99, 25, "k"],
    ["koriander", "Koriander (Topf)", "koriander", 40, "g", 1.49, 40, "k"],
    ["rosmarin", "Rosmarin", "rosmarin", 15, "g", 1.29, 15, "k"],
    ["basilikum", "Basilikum (Topf)", "basilikum", 30, "g", 1.29, 30, "k"],
    ["minze", "Minze (Topf)", "minze", 30, "g", 1.29, 30, "k"],
    ["pfeffer", "Pfeffer", "pfeffer", 50, "g", 1.29, 0, "v"],
    ["paprikapulver", "Paprikapulver edelsüß", "paprikapulver", 50, "g", 0.89, 0, "v"],
    ["paprikapulver-rauch", "Geräuchertes Paprikapulver", "gerauchertes paprikapulver", 50, "g", 1.49, 0, "v"],
    ["kreuzkuemmel", "Kreuzkümmel", "kreuzkummel", 40, "g", 1.29, 0, "v"],
    ["curry", "Currypulver", "curry", 50, "g", 0.89, 0, "v"],
    ["chili", "Chilipulver", "=chili", 40, "g", 1.29, 0, "v"],
    ["chiliflocken", "Chiliflocken", "chiliflocken", 40, "g", 1.49, 0, "v"],
    ["oregano", "Oregano", "oregano", 15, "g", 0.79, 0, "v"],
    ["thymian", "Thymian", "thymian", 15, "g", 0.79, 0, "v"],
    ["bohnenkraut", "Bohnenkraut", "bohnenkraut", 15, "g", 0.99, 0, "v"],
    ["muskat", "Muskatnuss", "muskat", 30, "g", 1.49, 0, "v"],
    ["kurkuma", "Kurkuma", "kurkuma", 40, "g", 1.19, 0, "v"],
    ["zimt", "Zimt", "zimt", 40, "g", 0.99, 0, "v"],
    ["lorbeer", "Lorbeerblätter", "lorbeer", 20, "st", 0.99, 0, "v"],
    // --- Brot & Backwaren ---
    ["toastbrot", "Toastbrot", "toastbrot|toast", 500, "g", 0.89],
    ["mischbrot", "Mischbrot", "mischbrot|graubrot|bauernbrot|roggenbrot|=brot", 1000, "g", 1.49],
    ["vollkornbrot", "Vollkornbrot", "vollkornbrot|vollkorn+brot", 500, "g", 1.29],
    ["broetchen", "Brötchen", "brotchen|semmel|broetli|roggenbrotchen|=weck", 1, "st", 0.35, 70],
    ["baguette", "Baguette", "baguette", 1, "st", 0.89, 250],
    ["croissant", "Croissant", "croissant|hornchen", 1, "st", 0.55, 60],
    ["knaeckebrot", "Knäckebrot", "knackebrot", 250, "g", 0.99],
    ["zwieback", "Zwieback", "zwieback", 200, "g", 0.99],
    ["laugengebaeck", "Laugengebäck", "laugenbrezel|laugenstange|laugengeback|brezel", 1, "st", 0.69, 90],
    ["tortilla", "Weizentortillas", "tortilla|=wrap|=wraps", 6, "st", 1.49, 40],
    // --- Molkerei & Kühlung ---
    ["margarine", "Margarine", "margarine", 500, "g", 0.89],
    ["haferdrink", "Haferdrink", "haferdrink|hafermilch|pflanzendrink|hafermilch|sojadrink|sojamilch|mandelmilch", 1000, "ml", 0.99],
    ["kondensmilch", "Kondensmilch", "kondensmilch", 340, "g", 0.99],
    ["pudding", "Pudding", "=pudding|milchreis|griesbrei", 500, "g", 0.69],
    ["puddingpulver", "Puddingpulver", "puddingpulver", 3, "st", 0.49],
    ["fruchtjoghurt", "Fruchtjoghurt", "fruchtjoghurt|joghurt+frucht", 150, "g", 0.39],
    ["kefir", "Kefir", "kefir", 500, "g", 0.85],
    ["huettenkaese", "Körniger Frischkäse", "huttenkase|korniger+frischkase|korniger frischkase", 200, "g", 0.99],
    ["emmentaler", "Emmentaler", "emmentaler", 200, "g", 1.79],
    ["edamer", "Edamer", "edamer", 200, "g", 1.49],
    ["butterkaese", "Butterkäse", "butterkase", 200, "g", 1.49],
    ["harzer", "Harzer Käse", "harzer", 200, "g", 0.99],
    ["camembert", "Camembert", "camembert", 125, "g", 0.99],
    ["brie", "Brie", "=brie", 200, "g", 1.59],
    ["streichkaese", "Streichkäse", "streichkase|schmelzkase", 200, "g", 0.99],
    ["tofu", "Tofu", "tofu", 400, "g", 1.29],
    ["hummus", "Hummus", "hummus", 200, "g", 1.29],
    ["tzatziki", "Tzatziki", "tzatziki", 200, "g", 1.19],
    // --- Fleisch, Wurst & Fisch ---
    ["haehnchenbrust", "Hähnchenbrustfilet", "hahnchenbrust|hahnchenfilet|hahnchenbrustfilet|putenbrust|putenschnitzel", 1000, "g", 7.49],
    ["haehnchenschenkel", "Hähnchenschenkel", "hahnchenschenkel|hahnchenkeule|haxe", 1000, "g", 3.49],
    ["schweineschnitzel", "Schweineschnitzel", "schweineschnitzel|schweinefilet|schweinekotelett|kotelett", 1000, "g", 7.99],
    ["gulasch", "Gulasch", "gulasch|schmorfleisch", 1000, "g", 8.99],
    ["bratwurst", "Bratwurst", "bratwurst|rostbratwurst|grillwurst", 1000, "g", 6.49, 100],
    ["wuerstchen", "Wiener Würstchen", "wiener|wurstchen|bockwurst", 1000, "g", 6.99],
    ["salami", "Salami", "salami", 100, "g", 1.29],
    ["aufschnitt", "Aufschnitt", "aufschnitt|lyoner|mortadella|gelbwurst|fleischwurst", 100, "g", 0.99],
    ["kochschinken", "Kochschinken", "kochschinken|=schinken", 100, "g", 1.29],
    ["speck", "Frühstücksspeck", "=speck|bacon|bauchspeck|fruhstucksspeck|schinkenspeck", 200, "g", 1.79],
    ["leberwurst", "Leberwurst", "leberwurst|teewurst", 200, "g", 1.19],
    ["thunfisch", "Thunfisch (Dose)", "thunfisch", 185, "g", 1.29, 0, "k"],
    ["fischstaebchen", "Fischstäbchen", "fischstabchen", 450, "g", 2.49],
    ["raeucherlachs", "Räucherlachs", "raucherlachs|lachs+rauch|graved", 100, "g", 2.49],
    ["garnelen", "Garnelen", "garnele|shrimp|scampi", 200, "g", 3.99],
    // --- Nudeln, Reis, Trockenes ---
    ["nudeln", "Nudeln", "=nudel|=nudeln|penne|fusilli|rigatoni|farfalle|makkaroni|bandnudel|tagliatelle", 500, "g", 0.89],
    ["vollkornnudel", "Vollkornnudeln", "vollkornnudel|vollkorn+nudel", 500, "g", 1.29],
    ["lasagneplatten", "Lasagneplatten", "lasagneplatte|lasagne+platte", 500, "g", 1.19],
    ["reis", "Langkornreis", "langkornreis|basmati|=reis|milchreis|parboiled|naturreis|jasminreis", 1000, "g", 1.99],
    ["couscous", "Couscous", "couscous", 500, "g", 1.29],
    ["bulgur", "Bulgur", "bulgur", 500, "g", 1.29],
    ["haferflocken", "Haferflocken", "haferflocken|=hafer", 500, "g", 0.69],
    ["muesli", "Müsli", "musli|granola|knuspermusli", 750, "g", 1.99],
    ["cornflakes", "Cornflakes", "cornflakes|frushtucksflocken|fruhstucksflocken", 500, "g", 1.49],
    ["polenta", "Polenta", "polenta|maisgriess", 500, "g", 0.99],
    ["rotelinsen", "Rote Linsen", "rote linsen|rote+linse|rotelinse", 500, "g", 1.49],
    ["kichererbsen", "Kichererbsen (Dose)", "kichererbse", 400, "g", 0.69, 240],
    ["weissebohnen", "Weiße Bohnen (Dose)", "weisse bohne|weisse+bohne|cannellini|borlotti", 400, "g", 0.69, 240],
    ["walnuesse", "Walnusskerne", "walnuss|walnusskerne", 200, "g", 1.99],
    ["mandeln", "Mandeln", "=mandel|=mandeln|mandelblattchen", 200, "g", 1.99],
    ["haselnuesse", "Haselnüsse", "haselnuss|haselnusse", 200, "g", 1.99],
    ["cashew", "Cashewkerne", "cashew", 200, "g", 1.99],
    ["erdnuss", "Erdnüsse", "=erdnuss|=erdnusse|erdnusskerne", 200, "g", 1.29],
    ["schokodrops", "Schokotropfen", "schokotropfen|schokodrops|kuverture|=schokolade|zartbitter|vollmilchschokolade", 200, "g", 1.49],
    ["kakao", "Backkakao", "=kakao|backkakao|kakaopulver", 125, "g", 1.29],
    // --- Konserven, Gläser, Aufstriche ---
    ["passata", "Passierte Tomaten", "passierte tomate|passata|tomaten+passiert|siebtomaten", 500, "g", 0.69],
    ["erbsendose", "Erbsen (Dose)", "=erbse|=erbsen|erbsen+dose", 400, "g", 0.69, 265],
    ["ananasdose", "Ananas (Dose)", "ananas+dose|ananas+stuck", 565, "g", 1.19, 340],
    ["pfirsichdose", "Pfirsiche (Dose)", "pfirsich", 820, "g", 1.29, 480],
    ["oliven", "Oliven", "olive", 200, "g", 1.29, 150],
    ["rotkohl", "Rotkohl (Glas)", "rotkohl|blaukraut", 650, "g", 1.19],
    ["marmelade", "Konfitüre", "marmelade|konfiture|fruchtaufstrich|gelee", 340, "g", 1.49],
    ["nussnougat", "Nuss-Nougat-Creme", "nuss-nougat|nussnougat|nugatcreme|schokocreme|nutella", 400, "g", 1.69],
    ["erdnussbutter", "Erdnussbutter", "erdnussbutter|erdnussmus", 350, "g", 1.99],
    // --- Öl, Saucen, Hefe ---
    ["rapsoel", "Rapsöl", "rapsol|pflanzenol|bratol|frittierol", 1000, "ml", 1.99],
    ["kokosoel", "Kokosöl", "kokosol|kokosfett", 500, "ml", 2.99],
    ["kokosmilch", "Kokosmilch", "kokosmilch", 400, "ml", 0.99],
    ["sweetchili", "Sweet-Chili-Sauce", "sweet chili|sweet-chili", 250, "ml", 1.49],
    ["bbqsauce", "Barbecuesauce", "barbecue|=bbq", 450, "ml", 1.49],
    ["worcester", "Worcestersauce", "worcester", 150, "ml", 1.49],
    ["salatdressing", "Salatdressing", "salatdressing|=dressing|salatcreme|salatsauce", 250, "ml", 1.29],
    ["trockenhefe", "Trockenhefe", "trockenhefe|hefe+trocken|hefe+pulver", 21, "g", 0.25],
    // --- Obst & Gemüse ---
    ["bananen", "Bananen", "banane", 1000, "g", 1.49, 120],
    ["birnen", "Birnen", "birne", 1000, "g", 2.29, 160],
    ["trauben", "Weintrauben", "traube|weintraube", 500, "g", 1.99],
    ["clementinen", "Clementinen", "clementine|mandarine|satsuma", 1000, "g", 1.99, 70],
    ["kiwi", "Kiwi", "kiwi", 1, "st", 0.33, 90],
    ["pflaumen", "Pflaumen", "pflaume|zwetschge", 500, "g", 1.99],
    ["melone", "Melone", "melone|wassermelone|honigmelone", 1000, "g", 1.49],
    ["brokkoli", "Brokkoli", "brokkoli|broccoli", 500, "g", 1.29],
    ["lauch", "Lauch", "=lauch|porree", 1, "st", 0.79, 200],
    ["rosenkohl", "Rosenkohl", "rosenkohl", 500, "g", 1.49],
    ["gruenkohl", "Grünkohl", "grunkohl", 500, "g", 1.49],
    ["rotebete", "Rote Bete", "rote bete|rote+bete|rohnen|rote+rube", 500, "g", 1.29],
    ["kuerbis", "Kürbis", "kurbis|hokkaido|butternut", 1000, "g", 1.49],
    ["aubergine", "Aubergine", "aubergine|melanzani", 1, "st", 0.79, 250],
    ["rucola", "Rucola", "rucola|rauke", 125, "g", 0.99],
    ["feldsalat", "Feldsalat", "feldsalat", 150, "g", 1.29],
    ["kopfsalat", "Kopfsalat", "kopfsalat|eisbergsalat|eisberg|=salat|romana|kopfsalatherz", 1, "st", 0.79, 300],
    ["radieschen", "Radieschen", "radieschen", 1, "st", 0.59, 100],
    ["spinat", "Blattspinat", "=spinat|blattspinat", 500, "g", 1.29],
    ["sellerieknolle", "Knollensellerie", "knollensellerie|sellerieknolle|sellerie+knolle", 1, "st", 1.29, 500],
    ["fenchel", "Fenchel", "fenchel", 1, "st", 0.99, 250],
    ["paksoi", "Pak Choi", "pak choi|pakchoi|pak-choi", 1, "st", 1.29, 200],
    // --- Tiefkühl ---
    ["tkgemuese", "TK-Gemüse", "tk-gemuse|tiefkuhlgemuse|gemusemischung|erbsen+mohren|kaisergemuse", 1000, "g", 1.49],
    ["tkspinat", "TK-Spinat", "tk-spinat|rahmspinat|tiefkuhlspinat", 450, "g", 0.99],
    ["tkbeeren", "TK-Beeren", "tk-beeren|beerenmischung|tiefkuhlbeeren|tk-himbeeren", 300, "g", 1.99],
    ["pommes", "Pommes frites", "pommes|kartoffel+tiefkuhl|rostis|kroketten", 1000, "g", 1.49],
    ["tkpizza", "Tiefkühlpizza", "tiefkuhlpizza|tk-pizza|pizza+tiefkuhl|steinofenpizza", 1, "st", 1.99, 350],
    ["speiseeis", "Speiseeis", "speiseeis|eiscreme|=eis|eis+liter", 1000, "ml", 1.99],
    // --- Getränke ---
    ["apfelsaft", "Apfelsaft", "apfelsaft", 1000, "ml", 0.99],
    ["orangensaft", "Orangensaft", "orangensaft|o-saft", 1000, "ml", 1.29],
    ["multisaft", "Multivitaminsaft", "multivitaminsaft|multisaft|multivitamin", 1000, "ml", 1.29],
    ["cola", "Cola", "=cola|limonade|=limo|fanta|sprite|brause", 1500, "ml", 0.89],
    ["eistee", "Eistee", "eistee", 1500, "ml", 0.79],
    ["kaffee", "Filterkaffee", "filterkaffee|kaffee+gemahlen|=kaffee|kaffeepulver", 500, "g", 3.99],
    ["kaffeebohnen", "Kaffeebohnen", "kaffeebohne|kaffee+bohne|espressobohne", 1000, "g", 7.99],
    ["filtertueten", "Filtertüten", "filtertuten|kaffeefilter", 100, "st", 0.99],
    ["tee", "Teebeutel", "teebeutel|=tee|schwarztee|krautertee|fruchttee|gruntee", 25, "st", 0.89],
    ["bier", "Bier", "=bier|pils|lager|hellbier|weizenbier", 500, "ml", 0.59],
    ["sekt", "Sekt", "sekt|prosecco|cremant", 750, "ml", 2.99],
    ["rotwein", "Rotwein", "rotwein", 750, "ml", 2.99],
    // --- Haushalt (häufige Einkaufslisten-Artikel) ---
    ["kuechenrolle", "Küchenrolle", "kuchenrolle|haushaltsrolle|kuchentuch|kuchenpapier", 1, "st", 0.79],
    ["toilettenpapier", "Toilettenpapier", "toilettenpapier|klopapier|toipa|klopier", 1, "st", 2.49],
    ["spuelmittel", "Spülmittel", "spulmittel|geschirrspul|spuli", 500, "ml", 0.69],
    ["muellbeutel", "Müllbeutel", "mullbeutel|mulltute|mullsack|musackel", 1, "st", 0.99],
    ["alufolie", "Alufolie", "alufolie|aluminiumfolie", 1, "st", 0.99],
    ["frischhaltefolie", "Frischhaltefolie", "frischhaltefolie|klarsichtfolie", 1, "st", 0.89],
    ["backpapier", "Backpapier", "backpapier", 1, "st", 0.99],
    ["zahnpasta", "Zahnpasta", "zahnpasta|zahncreme", 125, "ml", 0.89],
    ["duschgel", "Duschgel", "duschgel|duschbad", 300, "ml", 0.89],
    ["shampoo", "Shampoo", "shampoo", 300, "ml", 0.89],
    ["seife", "Seife", "handseife|=seife|flussigseife", 500, "ml", 0.99],
    ["waschmittel", "Waschmittel", "waschmittel|waschpulver|vollwaschmittel|colorwaschmittel", 1, "st", 3.49],
    ["taschentuecher", "Taschentücher", "taschentucher|tempo|papiertaschentuch", 1, "st", 0.79],
    ["geschirrtabs", "Geschirrspültabs", "geschirrspultabs|spulmaschinentabs|spultabs|geschirrtabs", 30, "st", 3.49]
  ];
  var PREISE = PREIS_ROH.map(function (z) {
    return {
      id: z[0], name: z[1], pk: z[3], e: z[4], p: z[5], st: z[6] || 0,
      kraut: /k/.test(z[7] || ""), max1: /1/.test(z[7] || ""), gratis: /0/.test(z[7] || ""), vorrat: /v/.test(z[7] || ""),
      kw: z[2].split("|").map(function (k) { return k.split("+"); })
    };
  });
  var preise = lesen("kb-preise", {});
  if (!preise || typeof preise !== "object" || Array.isArray(preise)) preise = {};
  var preisCache = {};

  function markt() {
    var id = einstellungen && einstellungen.markt;
    for (var i = 0; i < MAERKTE.length; i++) if (MAERKTE[i].id === id) return MAERKTE[i];
    return MAERKTE[0];
  }
  function preisArtikel(id) {
    for (var i = 0; i < PREISE.length; i++) if (PREISE[i].id === id) return PREISE[i];
    return null;
  }
  function preisVon(a) {
    var m = markt(), eigen = preise[m.id] && preise[m.id][a.id];
    if (typeof eigen === "number" && eigen >= 0) return eigen;
    return Math.round(a.p * m.f * 100) / 100;
  }
  function euro(x) { return (Math.round(x * 100) / 100).toFixed(2).replace(".", ",") + " €"; }
  function packText(a) {
    if (a.e === "st") return a.pk === 1 ? "1 Stück" : a.pk + " Stück";
    if (a.pk >= 1000) return String(a.pk / 1000).replace(".", ",") + (a.e === "g" ? " kg" : " l");
    return a.pk + " " + a.e;
  }
  /* Sucht zu einer Zutat den passenden Artikel; das längste passende Suchwort gewinnt */
  function preisEintrag(p) {
    var roh = String(p.n || p.t || "");
    var klammer = (roh.match(/\(([^)]*)\)/g) || []).join(" ");
    var haupt = roh.replace(/\s*\([^)]*\)/g, " ").split(/\s+oder\s+/)[0];
    if (typeof p.m !== "number" && /,/.test(haupt)) return null;
    var text = norm(haupt + " " + (p.e || "") + (/dose/i.test(klammer) ? " dose" : ""));
    if (preisCache.hasOwnProperty(text)) return preisCache[text];
    var woerter = text.split(/[^a-z0-9]+/), best = null, bestLaenge = 0;
    PREISE.forEach(function (a) {
      a.kw.forEach(function (teile) {
        var laenge = 0;
        var passt = teile.every(function (teil) {
          if (teil.charAt(0) === "=") { laenge += teil.length - 1; return woerter.indexOf(teil.slice(1)) !== -1; }
          laenge += teil.length;
          return text.indexOf(teil) !== -1;
        });
        if (passt && laenge > bestLaenge) { best = a; bestLaenge = laenge; }
      });
    });
    preisCache[text] = best;
    return best;
  }
  /* Menge einer Zutat in der Einheit des Artikels (g, ml oder Stück); null = Menge unbekannt */
  function preisMenge(p, a) {
    if (typeof p.m !== "number" || !(p.m > 0)) return null;
    var u = norm(p.e || "").replace(/\./g, ""), m = p.m, g = null;
    if (u === "g" || u === "ml") g = m;
    else if (u === "kg" || u === "l") g = m * 1000;
    else if (u === "cl") g = m * 10;
    else if (u === "dl") g = m * 100;
    else if (u === "el") g = m * (a.kraut ? 3 : 15);
    else if (u === "tl") g = m * (a.kraut ? 1 : 5);
    else if (u === "prise" || u === "prisen" || u === "msp") g = m * 0.5;
    else if (u === "tasse" || u === "tassen") g = m * 200;
    else if (u === "handvoll") g = m * 30;
    if (g !== null) return a.e === "st" ? (a.st ? g / a.st : null) : g;
    /* Dose, Glas, Becher, Päckchen, Rolle, Würfel: jeweils eine ganze Packung */
    if (/^(dosen?|glas|glaser|becher|pck|packchen|rollen?|wurfel)$/.test(u)) return m * a.pk;
    if (u === "bund") return a.e === "st" ? m * a.pk : m * (a.st || 40);
    if (a.e === "st") return m;
    if (u === "zehe" || u === "zehen") return m * 5;
    if (u === "stange" || u === "stangen") return m * 60;
    if (u === "zweig" || u === "zweige") return m * 4;
    if (u === "scheibe" || u === "scheiben") return m * 20;
    if (u === "blatt" || u === "blatter") return m;
    return m * (a.st || a.pk);
  }
  /* Rechnet alle offenen Posten der Einkaufsliste zu Packungen zusammen */
  function kosten() {
    var nach = {}, zeilen = [], ohne = [], ohneGesehen = {}, gesamt = 0, verbraucht = 0, ohneMenge = 0;
    var mitVorrat = einstellungen.vorrat === true, vorrat = [], vorratGesehen = {};
    einkauf.forEach(function (e) {
      (e.posten || []).forEach(function (p) {
        if (p.ok) return;
        var a = preisEintrag(p);
        if (!a) {
          var name = String(p.n || p.t || "").replace(/\s*\([^)]*\)/g, "").trim();
          if (name && !ohneGesehen[norm(name)]) { ohneGesehen[norm(name)] = true; ohne.push(name); }
          return;
        }
        if (a.gratis) return;
        if (a.vorrat && !mitVorrat) {
          if (!vorratGesehen[a.id]) { vorratGesehen[a.id] = true; vorrat.push(a.name); }
          return;
        }
        var z = nach[a.id];
        if (!z) { z = nach[a.id] = { a: a, menge: 0, unbekannt: false }; zeilen.push(z); }
        var m = preisMenge(p, a);
        if (m === null) z.unbekannt = true; else z.menge += m;
      });
    });
    zeilen.forEach(function (z) {
      z.preis = preisVon(z.a);
      z.packs = z.a.max1 ? 1 : Math.max(1, Math.ceil(z.menge / z.a.pk - 0.02));
      z.summe = z.packs * z.preis;
      gesamt += z.summe;
      verbraucht += Math.min(z.packs, z.menge / z.a.pk) * z.preis;
      if (z.unbekannt && !z.menge) ohneMenge++;
    });
    zeilen.sort(function (x, y) { return x.a.name.localeCompare(y.a.name, "de"); });
    vorrat.sort(function (x, y) { return x.localeCompare(y, "de"); });
    return { zeilen: zeilen, ohne: ohne, vorrat: vorrat, gesamt: gesamt, verbraucht: verbraucht, ohneMenge: ohneMenge };
  }
  function kostenNeben(k) {
    var text = 'Tatsächlich verbraucht wird davon etwa ' + euro(k.verbraucht) + '.';
    if (k.ohneMenge) text += ' Bei ' + k.ohneMenge + (k.ohneMenge === 1 ? ' Artikel' : ' Artikeln') + ' fehlt die Menge, gerechnet ist eine Packung.';
    if (k.ohne.length) text += ' ' + k.ohne.length + (k.ohne.length === 1 ? ' Zutat hat' : ' Zutaten haben') + ' keinen Richtpreis.';
    return text;
  }
  function kostenHtml() {
    var k = kosten(), m = markt(), bearbeiten = !!zustand.ekPreise;
    var html = '<section class="ek-box kosten" id="kb-kosten" aria-labelledby="kb-kosten-h">' +
      '<div class="ek-kopf"><h2 id="kb-kosten-h">Kostenschätzung</h2><span>offene Artikel, ganze Packungen</span></div>' +
      '<div class="einstellung"><span>Dein Markt</span>' +
        segment("set-markt", m.id, MAERKTE.map(function (x) { return [x.id, x.name]; })) + '</div>' +
      '<div class="einstellung"><span>Vorräte wie Salz, Öl und Gewürze</span>' +
        segment("set-vorrat", einstellungen.vorrat === true ? "an" : "aus", [["aus", "Weglassen"], ["an", "Mitrechnen"]]) + '</div>';
    if (!k.zeilen.length) {
      return html + '<p class="kosten-neben">' + (k.ohne.length ? 'Für die offenen Zutaten gibt es keine Richtpreise.' : (k.vorrat.length ? 'Offen sind nur noch Vorräte.' : 'Alles abgehakt, es bleibt nichts zu kaufen.')) + '</p></section>';
    }
    html += '<p class="kosten-summe"><small>ca.</small><span id="kb-kosten-summe">' + euro(k.gesamt) + '</span></p>' +
      '<p class="kosten-neben" id="kb-kosten-neben">' + kostenNeben(k) + '</p>' +
      '<details class="bon" id="kb-bon"' + (zustand.ekBon ? ' open' : '') + '>' +
        '<summary>Artikel und Preise<span class="zahl">' + k.zeilen.length + '</span></summary>' +
        '<ul class="bon-liste">' + k.zeilen.map(function (z) {
          var eigen = preise[m.id] && typeof preise[m.id][z.a.id] === "number";
          return '<li data-zeile="' + z.a.id + '"><span class="bon-zahl">' + z.packs + ' ×</span>' +
            '<span class="bon-name">' + esc(z.a.name) + ' <small>' + packText(z.a) +
              (bearbeiten ? '' : ' · ' + euro(z.preis) + (eigen ? ' · angepasst' : '')) + '</small>' +
              (bearbeiten ? '<label class="bon-eingabe"><span class="sr">Preis für ' + esc(z.a.name) + ', ' + packText(z.a) + ', in Euro</span>' +
                '<input type="text" inputmode="decimal" autocomplete="off" data-preis="' + z.a.id + '" value="' + z.preis.toFixed(2).replace(".", ",") + '"> €</label>' : '') +
            '</span>' +
            '<span class="bon-preis">' + euro(z.summe) + '</span></li>';
        }).join("") +
        '<li class="bon-gesamt"><span></span><span>Summe bei ' + esc(m.name) + '</span><span class="bon-preis" id="kb-bon-summe">' + euro(k.gesamt) + '</span></li></ul>' +
        (k.vorrat.length ? '<p class="feld-hinweis">Als Vorrat weggelassen: ' + esc(k.vorrat.join(", ")) + '.</p>' : '') +
        (k.ohne.length ? '<p class="feld-hinweis">Ohne Richtpreis: ' + esc(k.ohne.slice(0, 8).join(", ")) +
          (k.ohne.length > 8 ? ' und ' + (k.ohne.length - 8) + ' weitere' : '') + '.</p>' : '') +
        '<div class="formular-knoepfe">' +
          '<button type="button" class="knopf" data-aktion="preise-anpassen" aria-pressed="' + bearbeiten + '">' + ICON.stift +
            '<span>' + (bearbeiten ? 'Fertig' : 'Preise anpassen') + '</span></button>' +
          (preise[m.id] ? '<button type="button" class="knopf" data-aktion="preise-zurueck">' + ICON.zuruecksetzen + '<span>Richtwerte wiederherstellen</span></button>' : '') +
        '</div>' +
      '</details>' +
      '<p class="feld-hinweis">Richtwerte für Eigenmarken, Stand November 2026. Das sind keine Live-Preise, im Markt kann es abweichen. Abgehakte Zutaten zählen nicht mit.</p>' +
      '</section>';
    return html;
  }
  /* Zeichnet nur den Kostenkasten neu und hält den Fokus auf dem zuletzt benutzten Knopf */
  function kostenNeu() {
    var el = document.getElementById("kb-kosten");
    if (!el) return;
    var a = document.activeElement, wahl = null;
    if (a && el.contains(a) && a.getAttribute("data-aktion")) {
      wahl = '[data-aktion="' + a.getAttribute("data-aktion") + '"]' +
        (a.hasAttribute("data-wert") ? '[data-wert="' + a.getAttribute("data-wert") + '"]' : '');
    }
    el.outerHTML = kostenHtml();
    if (wahl) {
      var neu = document.querySelector("#kb-kosten " + wahl);
      if (neu) { try { neu.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
  /* Nach einer Preiseingabe nur die Zahlen tauschen, damit das nächste Eingabefeld den Fokus behält */
  function kostenZahlen() {
    var k = kosten(), kasten = document.getElementById("kb-kosten");
    if (!kasten) return;
    function setze(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
    setze("kb-kosten-summe", euro(k.gesamt));
    setze("kb-bon-summe", euro(k.gesamt));
    setze("kb-kosten-neben", kostenNeben(k));
    k.zeilen.forEach(function (z) {
      var zelle = kasten.querySelector('li[data-zeile="' + z.a.id + '"] .bon-preis');
      if (zelle) zelle.textContent = euro(z.summe);
    });
  }
  function preisAendern(feldEl) {
    var a = preisArtikel(feldEl.getAttribute("data-preis"));
    if (!a) return;
    var m = markt(), roh = feldEl.value.replace(",", ".").replace(/[^0-9.]/g, "");
    var wert = roh === "" ? NaN : parseFloat(roh);
    if (!preise[m.id] || typeof preise[m.id] !== "object") preise[m.id] = {};
    if (isFinite(wert) && wert >= 0 && wert < 1000) preise[m.id][a.id] = Math.round(wert * 100) / 100;
    else delete preise[m.id][a.id];
    if (!Object.keys(preise[m.id]).length) delete preise[m.id];
    schreiben("kb-preise", preise);
    feldEl.value = preisVon(a).toFixed(2).replace(".", ",");
    kostenZahlen();
  }
  app.addEventListener("toggle", function (e) {
    if (e.target && e.target.id === "kb-bon") zustand.ekBon = e.target.open;
  }, true);

