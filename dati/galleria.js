/* =====================================================================
   GALLERIA FOTO
   ---------------------------------------------------------------------
   Solo foto VERE del locale. Per aggiungere una foto:
   1. Convertila in WebP (gratis su https://squoosh.app, qualità 75,
      lato lungo massimo 1600 px).
   2. Mettila nella cartella  sito/img/  (es. "bancone.webp").
   3. Scrivi qui il nome del file in  foto: "img/bancone.webp"
   4. Scrivi in  alt  cosa si vede nella foto (serve a Google e a chi
      non vede bene).

   Finché  foto  è vuoto "" il sito mostra un riquadro segnaposto.

   posizione: (facoltativo) quale parte della foto tenere quando viene
              ritagliata, es. "50% 65%" = un po' più in basso del centro
   formato: "orizzontale" (foto larga, occupa 2 riquadri)
            "quadrata"    (occupa 1 riquadro)
   Per avere una griglia piena, tieni 2 orizzontali + 4 quadrate
   (oppure 4 orizzontali + 8 quadrate).
   ===================================================================== */

window.GALLERIA = [
  { foto: "img/bancone.webp",          formato: "orizzontale", alt: "Il bancone con le bottiglie e la spina in rame" },
  { foto: "img/black-mamba.webp",      formato: "quadrata",    alt: "Il Black Mamba, hamburger con il pane nero, servito con le patatine" },
  { foto: "img/dolce-cioccolato.webp", formato: "quadrata",    alt: "Un dolce della casa con cioccolato, panna e kiwi" },
  { foto: "img/dolce-pesche.webp",     formato: "quadrata",    alt: "Un dolce della casa: gelato con pesche e cioccolato", posizione: "50% 62%" },
  { foto: "img/sala.webp",             formato: "quadrata",    alt: "La sala con le griglie in ferro e i tavoli" },
  { foto: "img/sandwich.webp",         formato: "orizzontale", alt: "Un sandwich di pancarré con prosciutto e insalata, con le patatine" }
];
