/* =====================================================================
   BICCHIERI, GHIACCIO E GUARNIZIONI IN FOTO (per le schede dei drink)
   ---------------------------------------------------------------------
   Le immagini vanno nella cartella img/drink/ (vedi PROMPT-IMMAGINI-DRINK.md
   nella cartella del progetto: come generarle con l'AI).

   Se una foto manca o non si carica, la scheda usa da sola il disegno
   "a matita" (vettoriale): il sito non si rompe mai.

   BICCHIERE
     foto     file del bicchiere VUOTO su sfondo NERO puro
              (il nero diventa trasparente con la fusione "screen")
     larghezza, altezza   misure in pixel della foto
     interno  il contorno dell'INTERNO della coppa, in pixel della foto:
              è lo "stampo" del liquido. Per controllarlo apri
              drink-scheda.html?d=spritz&calibra=1 : compare in rosso.
     fondo    y (pixel) dove poggia il liquido
     pieno    y (pixel) del livello massimo del liquido
     bordo    [x, y] del punto del bordo dove si appoggia la fetta
     inquadratura  [y in alto, y in basso]: quanta foto mostrare
              (facoltativo; serve a togliere il nero vuoto sopra e sotto)
     piede    [centro x, fondo y, larghezza (, altezza)] del piede del
              bicchiere: serve ad allineare il video del versare (facoltativo).
              L'altezza serve se nel video il bicchiere è "schiacciato".

   GHIACCIO   lista di foto di cubetti su sfondo NERO (fusione "screen")
   GUARNIZIONI  foto con sfondo TRASPARENTE (PNG), una per forma
   ===================================================================== */

window.BICCHIERI = {
  calice: {
    // Calibrato l'11/12/2026 sull'immagine originale 1024×1536
    // (materiale/immagini-drink-originali/Calice.png); il file sul sito è
    // ridotto a 768×1152, ma le misure restano in pixel dell'originale.
    foto: "img/drink/calice.jpg",
    larghezza: 1024, altezza: 1536,
    interno: "M354 430 L343 460 L333 490 L324 520 L315 550 L307 580 L301 610 L298 640 L298 670 L303 700 L312 730 L324 760 L343 790 L368 815 L415 833 L512 842 L609 833 L656 815 L678 790 L697 760 L709 730 L717 700 L721 670 L721 640 L717 610 L711 580 L703 550 L695 520 L687 490 L677 460 L667 430 Z",
    fondo: 838, pieno: 520,
    bordo: [668, 428],
    inquadratura: [40, 1385],  // y da cui partire e dove finire (sotto il piede)
    piede: [511.3, 1358.7, 348] // centro x, fondo y e larghezza del piede: serve ad allineare i video
  },
  tumbler: {
    // Calibrato l'11/12/2026 sull'originale 1312×1199
    // (materiale/immagini-drink-originali/tumbler.png); sul sito è 900×822.
    foto: "img/drink/tumbler.jpg",
    larghezza: 1312, altezza: 1199,
    interno: "M403 545 L405 700 L407 850 Q409 915 450 930 Q655 952 860 930 Q901 915 903 850 L905 700 L907 545 Z",
    fondo: 935, pieno: 660,
    bordo: [905, 542],
    inquadratura: [70, 1110],
    piede: [654.5, 1086, 507.3, 554]  // centro x, fondo y, larghezza e altezza del bicchiere (per i video)
  }
};

window.GHIACCIO = [
  // ghiaccio-3 era uguale a ghiaccio-2: ne bastano due, i cubetti cadono ruotati
  "img/drink/ghiaccio-1.jpg", "img/drink/ghiaccio-2.jpg"
];

window.GUARNIZIONI = {
  arancia: "img/drink/arancia.png",
  limone: "",
  oliva: ""
};
