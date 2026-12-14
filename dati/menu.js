/* =====================================================================
   MENU
   ---------------------------------------------------------------------
   Il menu è diviso in CATEGORIE. Ogni categoria ha una lista di PIATTI.
   Per aggiungere un piatto copia una riga { ... }, incollala sotto
   l'ultima e cambia i testi. Ogni blocco finisce con una virgola.

   Campi di ogni piatto (solo nome e prezzo sono obbligatori):
     nome          "Nome del piatto"
     descrizione   "Ingredienti"
     prezzo        numero con il PUNTO per i decimali: 5.5 = 5,50 €
                   (null = prezzo non ancora inserito)
     unita         testo dopo il prezzo, es. "al pezzo"
     consigliato   true → etichetta "Il più ordinato" (i primi 3 vanno
                   anche nella home, in "I più ordinati")
     foto          (facoltativo) foto del piatto, es. "img/black-mamba.webp"
     allergeni     numeri tra parentesi quadre, es. [1, 3, 7]
                   (se manca, l'allergene non viene mostrato)

   ALLERGENI (Reg. UE 1169/2011):
     1 Glutine        2 Crostacei      3 Uova           4 Pesce
     5 Arachidi       6 Soia           7 Latte          8 Frutta a guscio
     9 Sedano        10 Senape        11 Sesamo        12 Solfiti
    13 Lupini        14 Molluschi

   Campi di una categoria:
     id            parola semplice, minuscola, senza spazi (es. "dolci")
     nome          titolo mostrato
     descrizione   frase sotto il titolo (es. "Tutti con patatine fritte")
     aggiunte      solo per "Crea il tuo panino": i gruppi di extra
                   (servono anche al gioco "Componilo tu")
   ===================================================================== */

window.MENU = {
  categorie: [
    {
      id: "hamburger",
      nome: "Hamburger dal Faccio",
      descrizione: "Tutti con patatine fritte.",
      piatti: [
        { nome: "Black Mamba", prezzo: 15, consigliato: true, foto: "img/black-mamba.webp",
          descrizione: "Hamburger black angus, cheddar, bacon croccante, cipolla fritta, insalata, pomodori, salsa BBQ e maionese" },
        { nome: "Bombo Burger", prezzo: 15, consigliato: true,
          descrizione: "Double smash burger, cheddar, granella di cipolla, bacon, insalata, pomodori, maionese, salsa BBQ" },
        { nome: "Yellow Submarine", prezzo: 15,
          descrizione: "Carpaccio di salmone, formaggio spalmabile, misticanza, zucchine trifolate, pomodori, senape e maionese" },
        { nome: "Red Hot Chili Pepper", prezzo: 15,
          descrizione: "Hamburger di salsiccia 200 g, edamer, jalapeños, insalata, pomodori, spianata piccante, guacamole, salsa hot e maionese" },
        { nome: "Cornuto 2.0", prezzo: 15,
          descrizione: "Hamburger di manzo elvetico, brie, speck croccante, funghi, radicchio e salsa al tartufo" },
        { nome: "Catìo", prezzo: 15,
          descrizione: "Hamburger di bufalo, tomino, speck croccante, cappuccio stufato, uovo a occhio di bue e salsa ai funghi" },
        { nome: "San Patrick", prezzo: 15,
          descrizione: "Hamburger 56% carne suina / 32% carne bovina, cipolla, peperoni, chips di patate, gorgonzola, crema al balsamico, misticanza e salsa al pepe" },
        { nome: "Crazy Pink", prezzo: 15,
          descrizione: "Hamburger di manzo Holstein, burrata, pomodori secchi, pancetta, mortadella, zucchine, cipolle, pistacchi e maionese" }
      ]
    },
    {
      id: "panini",
      nome: "I panini della tradizione",
      descrizione: "Tutti con patatine fritte.",
      piatti: [
        { nome: "La Focacciona", prezzo: 12,
          descrizione: "Focaccia, crudo, burrata, insalata, pomodori e maionese" },
        { nome: "Il Vegetariano", prezzo: 12,
          descrizione: "Pane al grana, edamer, zucchine, cappuccio, peperoni, funghi, cipolla, insalata, pomodori, maionese vegana e crema alle erbette" },
        { nome: "Il Porcellino", prezzo: 12,
          descrizione: "Porchetta, edamer, cipolla, peperoni, insalata e salsa ai funghi" },
        { nome: "Il Salatino", prezzo: 12,
          descrizione: "Carne salà, rucola, scaglie di grana, glassa al balsamico e maionese" },
        { nome: "Il Sandwichone", prezzo: 12, foto: "img/sandwich.webp",
          descrizione: "Edamer, prosciutto cotto, uovo sodo, insalata, pomodori e salsa ai funghi" },
        { nome: "Pulled Pork", prezzo: 15,
          descrizione: "Pulled pork sfilacciato, cipolla caramellata, coleslaw, patatine fritte, salsa gremolada, maionese" }
      ]
    },
    {
      id: "componibili",
      nome: "Crea il tuo panino",
      descrizione: "Scegli la base e aggiungi quello che vuoi.",
      // Per il gioco "Componilo tu":
      //   pani     → i pani tra cui scegliere (tondo, piadina, pancarre,
      //              integrale, treccia). Il primo è quello proposto.
      //   ripieni  → cosa c'è dentro la base. Un ripieno con un prezzo
      //              suo, es. { nome: "Salmone", prezzo: 1.5 }, costa in più.
      piatti: [
        { nome: "Hamburger classico", prezzo: 6,
          descrizione: "Hamburger di manzo 125 g",
          pani: ["tondo"], ripieni: ["Hamburger di manzo"] },
        { nome: "Piadina o panino", prezzo: 5,
          descrizione: "Prosciutto cotto, prosciutto crudo, speck o porchetta. Con salmone +1,50 €",
          pani: ["piadina", "tondo"],
          ripieni: ["Prosciutto cotto", "Prosciutto crudo", "Speck", "Porchetta", { nome: "Salmone", prezzo: 1.5 }] },
        { nome: "Sandwich", prezzo: 5,
          descrizione: "Pancarré normale o integrale. Prosciutto cotto, prosciutto crudo, speck, porchetta o vegetariano. Con salmone +1,50 €",
          pani: ["pancarre", "integrale"],
          ripieni: ["Prosciutto cotto", "Prosciutto crudo", "Speck", "Porchetta", "Vegetariano", { nome: "Salmone", prezzo: 1.5 }] },
        { nome: "Cotoletta", prezzo: 6,
          descrizione: "Cotoletta di pollo nel pane treccia",
          pani: ["treccia"], ripieni: ["Cotoletta di pollo"] }
      ],
      // Aggiunte: ogni gruppo ha un prezzo e la lista degli ingredienti.
      // Un ingrediente che costa diverso dal gruppo si scrive così:
      //   { nome: "Burrata", prezzo: 2 }
      // Per togliere un ingrediente, cancella il suo nome tra virgolette
      // (e la virgola che lo segue).
      aggiunte: [
        { nome: "Formaggi", prezzo: 0.8,
          voci: ["Edamer", "Mozzarella", "Brie", "Cheddar", "Formaggio spalmabile", "Gorgonzola", "Scaglie di grana",
                 { nome: "Tomino", prezzo: 2 }, { nome: "Burrata", prezzo: 2 }] },
        { nome: "Verdure", prezzo: 0.6,
          voci: ["Insalata", "Misticanza", "Radicchio", "Cappuccio stufato", "Cipolla", "Zucchine trifolate", "Cipolla caramellata",
                 "Peperoni spadellati", "Pomodori", "Pomodorini secchi", "Funghi", "Avocado"] },
        { nome: "Croccanti", prezzo: 1.2,
          voci: ["Bacon", "Speck", "Spianata croccante"] },
        { nome: "Salse", prezzo: 0.7,
          voci: ["Maionese", "Ketchup", "Salsa al pepe", "Salsa BBQ", "Senape", "Maionese vegana", "Salsa tartufo", "Salsa funghi",
                 "Hot", "Guacamole", "Salsa rosa", "Crema di aceto balsamico", "Salsa gremolada"] },
        { nome: "Extra", prezzo: 1.5,
          voci: ["Uovo a occhio di bue", "Granella di pistacchio", "Granella di cipolla", "Coleslaw"] },
        // aParte: true → il cliente può chiederli dentro il panino o a parte
        { nome: "Extra", prezzo: 2, aParte: true,
          voci: ["Patatine fritte", "Cipolle fritte", "Jalapeños"] }
      ]
    },
    {
      id: "taglieri",
      nome: "Taglieri del Faccio",
      descrizione: "",
      piatti: [
        { nome: "Burratina", prezzo: 12,
          descrizione: "Prosciutto crudo, burrata e gnocco fritto" },
        { nome: "Soca", prezzo: 12,
          descrizione: "Salame, gorgonzola, polenta" }
      ]
    },
    {
      id: "spizzichi",
      nome: "Spizzichi",
      descrizione: "Da dividere, o no.",
      piatti: [
        { nome: "Polpettine di manzo", prezzo: 6 },
        { nome: "Fiammetta di pollo", prezzo: 6 },
        { nome: "Stick di mozzarella", prezzo: 6 },
        { nome: "Cipolle impanate", prezzo: 6 },
        { nome: "Jalapeños ripieni", prezzo: 6 },
        { nome: "Arancini", prezzo: 6 },
        { nome: "Alette di pollo", prezzo: 6 },
        { nome: "Arrosticini", prezzo: 1, unita: "al pezzo" }
      ]
    },
    {
      id: "patate",
      nome: "Patate fritte",
      descrizione: "",
      piatti: [
        { nome: "Le Americane", prezzo: 5.5, consigliato: true,
          descrizione: "Patatine fritte con cheddar e bacon" },
        { nome: "Le Speziate", prezzo: 5,
          descrizione: "Patatine fritte speziate" },
        { nome: "Patatine fritte", prezzo: 4 },
        { nome: "Crocchette di patate", prezzo: 6 },
        { nome: "Rostì di patate", prezzo: 6 }
      ]
    },
    {
      id: "cucina",
      nome: "Dalla cucina",
      descrizione: "",
      piatti: [
        { nome: "Tagliata di manzo", prezzo: 18,
          descrizione: "Rucola, grana e aceto balsamico" },
        { nome: "Costata", prezzo: 25 },
        { nome: "Stinco al forno", prezzo: 16 },
        { nome: "Tagliata di pollo", prezzo: 15,
          descrizione: "Insalata, grana e aceto balsamico" }
      ]
    },
    {
      id: "contorni",
      nome: "Contorni",
      descrizione: "",
      piatti: [
        { nome: "Insalata mista", prezzo: 5 },
        { nome: "Misto cotto", prezzo: 5 },
        { nome: "Patatine fritte", prezzo: 4 },
        { nome: "Patate speziate", prezzo: 5 }
      ]
    },
    {
      id: "insalatone",
      nome: "Insalatone",
      descrizione: "",
      piatti: [
        { nome: "Mare", prezzo: 13,
          descrizione: "Misticanza, carote, salmone, pomodori, avocado, capperi, salsa rosa, crostini" },
        { nome: "Monti", prezzo: 12,
          descrizione: "Insalata, pomodori, cipolline, radicchio, funghi, speck croccante, salsa tartufo, crostini" },
        { nome: "Orto", prezzo: 11,
          descrizione: "Insalata, pomodoro, carote, cipolline, zucchine, cappuccio, peperoni, crostini, salsa funghi" },
        { nome: "Chicken Salad", prezzo: 13,
          descrizione: "Misticanza, tagliata di pollo, carote, pomodori, olive, mais, maionese, crostini" }
      ]
    }
  ]
};
