  /* ---------- Einkaufsliste nach Abteilungen ---------- */
  ICON.abtObst = svg('<path d="M12 8c-2-2.2-6-1.4-6 3.4 0 4 2.6 8.1 4.6 8.1.8 0 .9-.5 1.4-.5s.6.5 1.4.5c2 0 4.6-4.1 4.6-8.1C18 6.6 14 5.800 12 8z"/><path d="M12 8c0-2 .8-3.4 2.4-4.2"/>', 20);
  ICON.abtKuehl = svg('<path d="M8 8l2-4h4l2 4v11a1.500 1.500 0 0 1-1.500 1.500h-5A1.500 1.500 0 0 1 8 19z"/><path d="M8 8h8M10.500 13h3"/>', 20);
  ICON.abtFleisch = svg('<path d="M3 12c3-4.500 9-5.500 13-2l4-3v10l-4-3c-4 3.500-10 2.500-13-2z"/><path d="M8 11.500h.01"/>', 20);
  ICON.abtBrot = svg('<path d="M5 11a3.500 3.500 0 0 1 2-6.300h10a3.500 3.500 0 0 1 2 6.300V19H5z"/><path d="M9 9v3M15 9v3"/>', 20);
  ICON.abtTrocken = svg('<path d="M8 4h8l-1.500 3.500c3 1.800 4 4.500 4 7 0 3-2 5-6.500 5s-6.500-2-6.500-5c0-2.500 1-5.200 4-7z"/><path d="M9.500 7.500h5"/>', 20);
  ICON.abtDose = svg('<rect x="6.500" y="4" width="11" height="16" rx="2"/><path d="M6.500 8h11M6.500 16h11"/>', 20);
  ICON.abtGewuerz = svg('<path d="M9 9h6l1 10.500a1.500 1.500 0 0 1-1.500 1.500h-5A1.500 1.500 0 0 1 8 19.500z"/><path d="M9.500 9a2.500 2.500 0 0 1 5 0M11 5.800h.01M13 5.800h.01M12 13v4"/>', 20);
  ICON.abtGetraenk = svg('<path d="M10 3h4v4l2 3v9.500a1.500 1.500 0 0 1-1.500 1.500h-5A1.500 1.500 0 0 1 8 19.500V10l2-3z"/><path d="M8 13h8"/>', 20);
  ICON.abtFrost = svg('<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/>', 20);
  var ABTEILUNGEN = [
    ["obst", "Obst & Gemüse", ICON.abtObst], ["brot", "Brot & Backwaren", ICON.abtBrot], ["kuehl", "Kühlregal", ICON.abtKuehl], ["fleisch", "Fleisch & Fisch", ICON.abtFleisch],
    ["trocken", "Nudeln, Mehl & Backen", ICON.abtTrocken], ["dose", "Konserven & Gläser", ICON.abtDose], ["gewuerz", "Gewürze, Öl & Saucen", ICON.abtGewuerz],
    ["getraenk", "Getränke", ICON.abtGetraenk], ["frost", "Tiefkühl", ICON.abtFrost], ["sonst", "Sonstiges", ICON.korb]
  ];
  var ABT_REGELN = [
    ["frost", /tiefkuhl|\btk\b|gefroren/],
    ["dose", /erdnussbutter|nussmus|marmelade|konfiture|honig|sirup|apfelmus|tomatenmark|passiert|kokosmilch|\bdosen?\b|kidney|kichererbsen|\bmais\b|oliven\b|kapern|gurkchen|essiggurke|\bglas\b|rote bohnen|weisse bohnen/],
    ["gewuerz", /salz|pfeffer|paprikapulver|curry|zimt|muskat|oregano|thymian|rosmarin|kummel|chilipulver|chiliflocken|gewurz|vanille|\w*ol\b|essig|senf|ketchup|mayonnaise|sojasauce|sosse|sauce\b|bruhe|fond\b|zitronensaft|limettensaft|getrocknet|gerebelt|gemahlen|lorbeer|nelken|kardamom|kurkuma/],
    ["fleisch", /fleisch|\bhack|hahnchen|huhn|pute|schinken|speck|bacon|salami|wurst|\brind|schwein|lamm|kalb|lachs|fisch|garnele|filet|schnitzel|steak|gulasch|kassler|mett\b/],
    ["brot", /brot|baguette|toast|tortilla|\bwraps?\b|semmel|laugen|croissant|zwieback|paniermehl/],
    ["kuehl", /milch|sahne|schmand|quark|joghurt|butter|margarine|kase|gouda|mozzarella|parmesan|feta|mascarpone|ricotta|creme fraiche|\beier\b|\bei\b|eigelb|eiweiss|tofu|\bhefe\b|gnocchi|schupfnudeln|blatterteig|pizzateig|strudelteig/],
    ["trocken", /mehl|zucker|backpulver|natron|starke|nudel|spaghetti|penne|pasta|lasagneplatten|\breis\b|risotto|couscous|bulgur|quinoa|haferflocken|griess|linsen|nuss|nusse|mandel|rosinen|schokolade|kakao|kuverture|gelatine|agar|keks|biskuit|kerne|sesam|leinsamen|trockenhefe|tortenguss|puddingpulver|sahnesteif|polenta|semmelbrosel/],
    ["getraenk", /wasser|saft|wein\b|bier|sekt|limo|cola|sprudel|\brum\b|likor|espresso|kaffee|\btee\b/],
    ["obst", /apfel|birne|banane|zitrone|limette|orange|beere|traube|mango|ananas|kirsch|pflaume|pfirsich|melone|tomate|gurke|paprika|zwiebel|knoblauch|kartoffel|karotte|mohre|sellerie|lauch|porree|zucchini|aubergine|kurbis|spinat|salat|kohl|brokkoli|champignon|pilz|ingwer|chili|peperoni|avocado|petersilie|schnittlauch|basilikum|koriander|dill|minze|krauter|radieschen|spargel|erbsen|rucola|fenchel|rote bete|bohnen|rhabarber|obst|gemuse/]
  ];
  function abteilungVon(name) {
    var n = norm(name);
    for (var i = 0; i < ABT_REGELN.length; i++) if (ABT_REGELN[i][1].test(n)) return ABT_REGELN[i][0];
    return "sonst";
  }

