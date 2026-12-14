/* =====================================================================
   DATI DEL LOCALE
   ---------------------------------------------------------------------
   Modifica SOLO il testo tra le virgolette "..." e salva il file.
   Non cancellare virgole, due punti o parentesi.
   Dove trovi [DA INSERIRE], sostituisci con il dato vero.
   ===================================================================== */

window.LOCALE = {
  nome: "Faccio's Bar",
  slogan: "drink&food Factory",

  // Telefono in formato internazionale, SENZA spazi. Esempio: "+393401234567"
  telefono: "+393404955206",
  // Come vuoi che il numero appaia scritto sul sito. Esempio: "340 123 4567"
  telefonoVisibile: "340 495 5206",
  // Numero WhatsApp: le stesse cifre del telefono, SENZA "+" e SENZA spazi.
  // Esempio: "393401234567". Lascia "" se non usate WhatsApp.
  whatsapp: "393404955206",

  email: "",

  indirizzo: {
    via: "Via Carrari 46",
    cap: "37066",
    citta: "Sommacampagna",
    provincia: "VR",
    nazione: "IT"
  },

  // Coordinate GPS (servono a Google). Su Google Maps: tasto destro sul
  // locale → clic sui numeri in alto (si copiano) → incollali qui.
  // Esempio: geo: { lat: 45.4051, lng: 10.8432 },
  geo: null,

  // Link alla scheda Google del locale (recensioni)
  schedaGoogle: "https://share.google/3FOWPwCmDald0x6dL",

  // Indirizzo del sito una volta online (aggiornalo quando hai il dominio)
  sitoUrl: location.protocol.startsWith("http") ? location.origin : "",

  // Servizi: scrivi solo quelli veri. Appaiono nella sezione "Dove siamo".
  servizi: [
    "Consegna a domicilio a Sommacampagna (4 €)",
    "Asporto",
    "Parcheggio",
    "Pagamento con carta"
  ],

  // Dati legali per il footer
  ragioneSociale: "",
  piva: "",

  // Social: incolla il link completo, oppure lascia "" per non mostrarlo
  social: {
    instagram: "https://www.instagram.com/faccio.bar/",
    facebook: "",
    tiktok: ""
  }
};
