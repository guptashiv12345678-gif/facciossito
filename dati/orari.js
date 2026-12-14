/* =====================================================================
   ORARI
   ---------------------------------------------------------------------
   Per ogni giorno scrivi ["apertura", "chiusura"] nel formato 24 ore.
   Se chiudete dopo mezzanotte va bene: ["17:00", "02:00"] = dalle 17
   alle 2 di notte.
   Giorno di chiusura: scrivi  null   (senza virgolette).
   Se un orario non è ancora sicuro, scrivi un testo tra virgolette,
   per esempio "DA VERIFICARE": sul sito apparirà evidenziato.
   ===================================================================== */

window.ORARI = {
  // Orari del bar
  bar: {
    lunedi:    ["17:00", "02:00"],
    martedi:   ["17:00", "02:00"],
    mercoledi: ["17:00", "02:00"],
    giovedi:   ["17:00", "02:00"],
    venerdi:   ["17:00", "03:00"],
    sabato:    ["17:00", "03:00"],
    domenica:  null
  },

  // Orari della cucina
  cucina: {
    lunedi:    ["19:00", "00:30"],
    martedi:   ["19:00", "00:30"],
    mercoledi: ["19:00", "00:30"],
    giovedi:   ["19:00", "00:30"],
    venerdi:   ["19:00", "01:30"],
    sabato:    ["19:00", "01:30"],
    domenica:  null
  },

  // Fascia dell'aperitivo (testo libero)
  aperitivo: "dalle 17:00 alle 21:00",

  // Avviso temporaneo in evidenza (ferie, chiusure straordinarie...).
  // Esempio: "Chiusi per ferie dal 10 al 20 agosto". Lascia "" se non serve.
  avviso: ""
};
