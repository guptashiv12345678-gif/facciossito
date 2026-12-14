/* =====================================================================
   CARTA DEI DRINK
   ---------------------------------------------------------------------
   Funziona come dati/menu.js: CATEGORIE, e dentro ogni categoria i DRINK.
   Per aggiungere un drink copia una riga { ... }, incollala sotto
   l'ultima e cambia i testi. Ogni blocco finisce con una virgola.

   Una categoria SENZA drink non compare sul sito: le categorie vuote
   qui sotto (Birre, Cocktail, Analcolici) sono pronte da riempire.

   Campi di ogni drink (solo nome e prezzo sono obbligatori):
     nome          "Nome del drink"
     descrizione   "Ingredienti o descrizione breve"
     prezzo        numero con il PUNTO per i decimali: 6.5 = 6,50 €
                   (null = prezzo non ancora inserito)
     unita         testo dopo il prezzo, es. "0,4 l" o "bottiglia 33 cl"
     consigliato   true → etichetta "Il più ordinato" e va per primo
                   nella sezione "Da bere" della home
     allergeni     numeri tra parentesi quadre, es. [12] = solfiti
                   (stessa lista di dati/menu.js)

   SCHEDA DEL DRINK (facoltativa)
   Se un drink ha  id  e  scheda , il suo nome nella carta diventa
   cliccabile e apre la pagina drink-scheda.html?d=<id>, con la ricetta
   e l'animazione del bicchiere che si riempie.
     id            parola semplice, minuscola, senza spazi (es. "spritz")
     scheda: {
       bicchiere   "calice" (da vino) oppure "tumbler" (basso, da whisky)
       colore      colore del drink in formato "#rrggbb": dà il tema
                   alla pagina (sfondo, bottoni, dettagli)
       foto        (facoltativo, solo se il bicchiere ha la foto in
                   dati/bicchieri.js) { schizzo, finale }:
                   schizzo = foto di uno schizzo del drink su nero, fluttua
                             nel drink scomposto;
                   finale  = foto del drink pronto, stessa inquadratura
                             della foto del bicchiere vuoto;
                   fetta   = [x, y, raggio] del cerchio della fetta nella
                             foto finale. Con finale + fetta i pezzi vengono
                             RITAGLIATI dalla foto finale: alla fine il drink
                             composto è la foto stessa, senza dissolvenze;
                   senzaFetta = la stessa foto finale senza la fetta:
                             riempie il posto della fetta finché non si
                             posa (se no lì il bicchiere sembra "bucato");
                   video   = facoltativo: il video vero del versare, usato
                             da "Guarda come si fa" (vedi Spritz).
                   Con la foto del bicchiere la pagina si apre col drink
                   SCOMPOSTO che si compone; "Guarda come si fa" lo versa.
       storia      testo che descrive il drink
       comeSiServe testo: bicchiere, ghiaccio, guarnizione…
       varianti    (facoltativo) lista di { nome, testo }
       ingredienti la ricetta, NELL'ORDINE in cui cadono nel bicchiere:
         { nome: "Ghiaccio", tipo: "ghiaccio" }
         { nome: "Prosecco", parti: 3, colore: "#f2e2a2", bollicine: true }
            → liquido: "parti" sono le dosi, "colore" il suo colore,
              bollicine: true fa salire le bollicine
         { nome: "Fetta d'arancia", tipo: "guarnizione", forma: "arancia" }
            → forma: "arancia", "limone" oppure "oliva"
     }
   ===================================================================== */

window.DRINK = {
  categorie: [
    {
      id: "aperitivo",
      nome: "Aperitivo",
      descrizione: "Ogni sera dalle 17 alle 21, il drink arriva con gli snack.",
      drink: [
        { id: "spritz", nome: "Spritz", prezzo: null,
          descrizione: "Prosecco, bitter, seltz, tanto ghiaccio e una fetta d'arancia. [DA VERIFICARE: quale bitter usate]",
          scheda: {
            bicchiere: "calice",
            colore: "#f2711c",
            foto: {
              schizzo: "img/drink/spritz-schizzo.jpg",
              finale: "img/drink/spritz-finale.jpg",
              senzaFetta: "img/drink/spritz-finale-no-arancia.jpg",
              video: {
                src: "img/drink/spritz-versa.mp4",
                passi: [0.95, 1.95, 3.45, 5.0, 6.0],   // secondo in cui inizia ogni ingrediente (ordine della ricetta)
                fine: 6.6,                             // da qui il drink è pronto
                // il video è fatto di pezzi: in ognuno il piede del bicchiere è
                // in un punto diverso → [da secondo, centro x, fondo y, larghezza] in pixel del video
                pezzi: [[0, 544, 1840, 501], [5.0, 549.5, 1896, 543], [6.0, 549, 1901, 548.5]]
              },
              fetta: [637, 407, 108]   // cerchio della fetta nella foto finale: x, y, raggio (pixel dell'originale)
            },
            storia: "L'aperitivo veneto per eccellenza: bollicine, un bitter e uno spruzzo di seltz, con tanto ghiaccio e una fetta d'arancia. Fresco, leggermente amaro, fatto per cominciare la serata. Al Faccio's lo trovi ogni sera all'aperitivo, dalle 17 alle 21, con gli snack.",
            comeSiServe: "In un calice da vino pieno di ghiaccio, con una fetta d'arancia.",
            varianti: [
              { nome: "Aperol", testo: "La versione più dolce e leggera." },
              { nome: "Campari", testo: "Più amara e decisa." },
              { nome: "Select", testo: "La scelta tradizionale a Venezia." }
            ],
            ingredienti: [
              { nome: "Ghiaccio", tipo: "ghiaccio" },
              { nome: "Prosecco", parti: 3, colore: "#f2e2a2", bollicine: true },
              { nome: "Aperol [DA VERIFICARE]", parti: 2, colore: "#f2711c" },
              { nome: "Seltz", parti: 1, colore: "#eef6f4", bollicine: true },
              { nome: "Fetta d'arancia", tipo: "guarnizione", forma: "arancia" }
            ]
          } }
      ]
    },
    {
      id: "birre",
      nome: "Birre",
      descrizione: "",
      drink: []
    },
    {
      id: "cocktail",
      nome: "Cocktail",
      descrizione: "",
      drink: [
        { id: "negroni", nome: "Negroni", prezzo: null,
          descrizione: "Gin, bitter Campari e vermouth rosso in parti uguali, ghiaccio e una fetta d'arancia.",
          scheda: {
            bicchiere: "tumbler",
            colore: "#a3172a",
            foto: {
              schizzo: "img/drink/negroni-schizzo.jpg",
              finale: "img/drink/negroni-finale.jpg",
              senzaFetta: "img/drink/negroni-finale-no-arancia.jpg",
              fetta: [815, 517, 130],
              video: {
                src: "img/drink/negroni-versa.mp4",
                passi: [1.0, 3.4, 4.6, 6.0, 8.4],
                fine: 9.2,
                // il video ha delle bande bianche ai lati: si usa solo questa parte [x0, y0, x1, y1]
                ritaglio: [660, 0, 1260, 1080],
                // un pezzo solo; nel video il bicchiere è più stretto della foto → anche l'altezza
                pezzi: [[0, 958, 965, 379, 456]]
              }
            },
            storia: "Il classico italiano: gin, Campari e vermouth rosso in parti uguali. Si racconta che sia nato a Firenze, quando il conte Camillo Negroni chiese di rinforzare il suo Americano con il gin al posto del seltz. Rosso intenso, amaro e morbido insieme: un drink da sorseggiare con calma.",
            comeSiServe: "In un tumbler basso con ghiaccio, mescolato e guarnito con una fetta d'arancia.",
            varianti: [
              { nome: "Sbagliato", testo: "Prosecco al posto del gin: più leggero e frizzante." },
              { nome: "Americano", testo: "Seltz al posto del gin: il drink da cui è nato il Negroni." }
            ],
            ingredienti: [
              { nome: "Ghiaccio", tipo: "ghiaccio" },
              { nome: "Gin", parti: 1, colore: "#e8eef0" },
              { nome: "Campari", parti: 1, colore: "#b3122b" },
              { nome: "Vermouth rosso", parti: 1, colore: "#7d1f12" },
              { nome: "Fetta d'arancia", tipo: "guarnizione", forma: "arancia" }
            ]
          } }
      ]
    },
    {
      id: "analcolici",
      nome: "Analcolici",
      descrizione: "",
      drink: []
    }
  ]
};
