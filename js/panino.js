/* =====================================================================
   FACCIO'S BAR — gioco "Componilo tu" (Crea il tuo panino)
   Prende basi, pani, ripieni, aggiunte e prezzi da dati/menu.js
   (categoria "componibili"): per cambiare ingredienti o prezzi si
   modifica SOLO quel file. Qui c'è come si DISEGNA ogni ingrediente.
   ===================================================================== */
(function () {
  "use strict";

  var L = window.LOCALE || {};
  var M = window.MENU || { categorie: [] };
  var CAT = null;
  M.categorie.forEach(function (c) { if (c.id === "componibili") CAT = c; });
  var dialogo = document.getElementById("gioco");
  if (!CAT || !dialogo) return;

  var MAX_AGGIUNTE = 12;   // aggiunte massime in un panino
  var MAX_STESSO = 2;      // quante volte si può prendere lo stesso ingrediente
  var COSTO_CONSEGNA = typeof L.costoConsegna === "number" ? L.costoConsegna : 4;

  var NOMI_PANI = {
    tondo: "Pane tondo", piadina: "Piadina", pancarre: "Pancarré",
    integrale: "Pancarré integrale", treccia: "Pane treccia"
  };

  /* ---------- Aiuti ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function euro(p) { return (p % 1 === 0 ? String(p) : p.toFixed(2).replace(".", ",")) + " €"; }
  function nomeDi(v) { return typeof v === "string" ? v : v.nome; }
  function minuscolo(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  // Ingredienti delle aggiunte, con il loro prezzo
  var GRUPPI = (CAT.aggiunte || []).map(function (g, gi) {
    return {
      nome: g.nome, prezzo: g.prezzo, aParte: !!g.aParte,
      voci: (Array.isArray(g.voci) ? g.voci : []).map(function (v, vi) {
        return { chiave: gi + "-" + vi, gruppo: g.nome, nome: nomeDi(v), prezzo: typeof v === "string" ? g.prezzo : v.prezzo, aParte: !!g.aParte };
      })
    };
  });
  var VOCE = {};
  GRUPPI.forEach(function (g) { g.voci.forEach(function (v) { VOCE[v.chiave] = v; }); });

  /* ---------- Stato del gioco ---------- */
  // aParte: { chiave: true } per gli extra serviti a parte (es. patatine)
  var stato = { base: null, pane: null, ripieno: 0, aggiunte: [], aParte: {}, passo: "base" };
  var ultimoNuovo = -1;   // quale strato fa l'animazione di caduta

  function base() { return stato.base === null ? null : CAT.piatti[stato.base]; }
  function ripieno() {
    var b = base(); if (!b || !b.ripieni || !b.ripieni.length) return null;
    var r = b.ripieni[stato.ripieno];
    return { nome: nomeDi(r), extra: typeof r === "string" ? 0 : (r.prezzo || 0) };
  }
  function conta(chiave) { return stato.aggiunte.filter(function (k) { return k === chiave; }).length; }
  function totale() {
    var b = base(); if (!b) return 0;
    var t = b.prezzo + (ripieno() ? ripieno().extra : 0);
    stato.aggiunte.forEach(function (k) { t += VOCE[k].prezzo; });
    return Math.round(t * 100) / 100;
  }
  function nomeBase() {
    var b = base(); if (!b) return "";
    // "Piadina o panino" diventa "Piadina" oppure "Panino" a seconda del pane
    if (/piadina o panino/i.test(b.nome)) return stato.pane === "piadina" ? "Piadina" : "Panino";
    return b.nome;
  }
  // Righe del riepilogo: [testo, prezzo]
  function righe() {
    var b = base(); if (!b) return [];
    var r = ripieno();
    // "Piadina o panino" dice già il pane nel nome (Piadina / Panino)
    var dicePane = b.pani && b.pani.length > 1 && !/piadina o panino/i.test(b.nome);
    var prima = nomeBase() + (dicePane ? " (" + minuscolo(NOMI_PANI[stato.pane]) + ")" : "") +
      (r && b.ripieni.length > 1 ? " con " + minuscolo(r.nome) : "");
    var out = [[(stato.titolo ? stato.titolo+" · " : "")+prima, b.prezzo + (r ? r.extra : 0)]];
    var viste = {};
    stato.aggiunte.forEach(function (k) {
      if (viste[k]) return; viste[k] = true;
      var n = conta(k), v = VOCE[k];
      out.push([v.nome + (n > 1 ? " ×" + n : "") + (stato.aParte && stato.aParte[k] ? " (a parte)" : ""), v.prezzo * n]);
    });
    return out;
  }

  /* =====================================================================
     DISEGNO
     Ogni ingrediente ha un "tipo" (come è fatto) e un colore.
     Per un ingrediente nuovo non presente qui, il gioco usa l'aspetto del
     suo gruppo (formaggi = fetta, verdure = foglia, salse = salsa...).
     ===================================================================== */
  var ASPETTO = {
    "Hamburger di manzo": { t: "carne" },
    "Cotoletta di pollo": { t: "cotoletta" },
    "Prosciutto cotto": { t: "affettato", c: "#f0a198" },
    "Prosciutto crudo": { t: "affettato", c: "#c9504e", grasso: true },
    "Speck": { t: "affettato", c: "#9b3731", grasso: true },
    "Porchetta": { t: "affettato", c: "#e3b48a", bordo: "#9c5a22" },
    "Salmone": { t: "affettato", c: "#f4875a", grasso: true },
    "Vegetariano": { t: "rondelle", c: ["#9cc46a", "#d8342c", "#f2b705"] },

    "Edamer": { t: "fetta", c: "#f6cf55" },
    "Mozzarella": { t: "rondelle", c: "#f8f4ea", n: 4 },
    "Brie": { t: "fetta", c: "#f4e7c6", bordo: "#d9cfae" },
    "Cheddar": { t: "fetta", c: "#f0962a" },
    "Formaggio spalmabile": { t: "salsa", c: "#fbf6ea", h: 11 },
    "Gorgonzola": { t: "fetta", c: "#efe9d6", puntini: "#5d7fa3" },
    "Scaglie di grana": { t: "granella", c: "#ecd99a", grandi: true },
    "Tomino": { t: "rondelle", c: "#f2e9d2", n: 3, h: 20 },
    "Burrata": { t: "mucchio", c: "#fbfaf5", r: 16 },

    "Insalata": { t: "foglia", c: "#7cc24a" },
    "Misticanza": { t: "foglia", c: "#5f9e3a", macchie: "#9b2f4f" },
    "Radicchio": { t: "foglia", c: "#8e2449", macchie: "#f1dde6" },
    "Cappuccio stufato": { t: "mucchio", c: "#8a4f8f" },
    "Cipolla": { t: "anelli", c: "#eadcf0" },
    "Zucchine trifolate": { t: "rondelle", c: "#c9e09a", bordo: "#4f7a2a" },
    "Cipolla caramellata": { t: "mucchio", c: "#b5651d", r: 9 },
    "Peperoni spadellati": { t: "strisce", c: ["#d8342c", "#f2b705"] },
    "Pomodori": { t: "rondelle", c: "#e2412f", dentro: "#f6a08f" },
    "Pomodorini secchi": { t: "rondelle", c: "#9e2a1f", n: 8, h: 12 },
    "Funghi": { t: "rondelle", c: "#cfab82", n: 6, h: 13 },
    "Avocado": { t: "rondelle", c: "#a8c95c", dentro: "#e6efb8" },

    "Croccanti|Bacon": { t: "strisce", c: "#b9473b", sporge: true },
    "Croccanti|Speck": { t: "strisce", c: "#8a2e29", sporge: true },
    "Spianata croccante": { t: "rondelle", c: "#c0392b", n: 8, h: 11, puntini: "#f3d2b0" },

    "Maionese": { t: "salsa", c: "#fff1bd" },
    "Ketchup": { t: "salsa", c: "#c62828" },
    "Salsa al pepe": { t: "salsa", c: "#d8c3a5", puntini: "#3b2a1a" },
    "Salsa BBQ": { t: "salsa", c: "#6d2e14" },
    "Senape": { t: "salsa", c: "#e0b416" },
    "Maionese vegana": { t: "salsa", c: "#f7f0d0" },
    "Salsa tartufo": { t: "salsa", c: "#8b6b4a", puntini: "#2b1d12" },
    "Salsa funghi": { t: "salsa", c: "#a07c55" },
    "Hot": { t: "salsa", c: "#e6501b" },
    "Guacamole": { t: "salsa", c: "#8bb54a", h: 11 },
    "Salsa rosa": { t: "salsa", c: "#ef8f7f" },
    "Crema di aceto balsamico": { t: "salsa", c: "#3b1a12" },
    "Salsa gremolada": { t: "salsa", c: "#6a8f3a", puntini: "#e9f0c8" },

    "Uovo a occhio di bue": { t: "uovo" },
    "Granella di pistacchio": { t: "granella", c: "#86ad4f" },
    "Granella di cipolla": { t: "granella", c: "#c98a3a" },
    "Coleslaw": { t: "mucchio", c: "#efe7cc", r: 10, macchie: "#e58a3a" },

    "Patatine fritte": { t: "patatine" },
    "Cipolle fritte": { t: "anelli", c: "#c98a3a", spesso: true },
    "Jalapeños": { t: "rondelle", c: "#4f8f2f", dentro: "#a7cf72", n: 6, h: 13 }
  };
  var PER_GRUPPO = { "Formaggi": { t: "fetta", c: "#f2d27a" }, "Verdure": { t: "foglia", c: "#7cc24a" }, "Salse": { t: "salsa", c: "#dddddd" } };
  var ALTEZZA = { fettaPane: 26, carne: 34, cotoletta: 28, affettato: 18, fetta: 10, foglia: 16, rondelle: 16, anelli: 12, salsa: 9, strisce: 14, uovo: 18, granella: 8, mucchio: 20, patatine: 22 };
  var LARGHEZZA_PANE = { tondo: 290, piadina: 330, pancarre: 270, integrale: 270, treccia: 350 };
  var CX = 200;

  function aspettoDi(nome, gruppo) {
    return ASPETTO[gruppo + "|" + nome] || ASPETTO[nome] || PER_GRUPPO[gruppo] || { t: "mucchio", c: "#c9a063" };
  }
  // Colore più scuro per i bordi
  function scuro(hex, f) {
    var n = parseInt(hex.slice(1), 16), k = f || 0.72;
    var r = Math.round((n >> 16) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  // Numeri "casuali" ma sempre uguali per lo stesso strato (niente sfarfallio)
  function casuale(seme) {
    var s = seme * 9301 + 49297;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  function onda(x0, x1, y, amp, passo, verso) {
    var d = "", n = Math.max(2, Math.round((x1 - x0) / passo)), dx = (x1 - x0) / n;
    for (var i = 0; i < n; i++) {
      var a = verso > 0 ? x0 + i * dx : x1 - i * dx, b = verso > 0 ? a + dx : a - dx;
      d += " Q " + ((a + b) / 2).toFixed(1) + " " + (y + (i % 2 ? -amp : amp)).toFixed(1) + " " + b.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }

  /* ---- I pani ---- */
  function paneSotto(tipo, x0, x1, y) {
    if (tipo === "piadina") {
      return { h: 14, svg: '<rect x="' + (x0 - 6) + '" y="' + y + '" width="' + (x1 - x0 + 12) + '" height="14" rx="7" fill="#efd3a0" stroke="#c4934f" stroke-width="2"/>' + macchiePiadina(x0, x1, y + 4, 3) };
    }
    if (tipo === "pancarre" || tipo === "integrale") return { h: 26, svg: fettaPancarre(tipo, x0, x1, y, 4) };
    var col = tipo === "treccia" ? "#d48c3c" : "#d9954a", h = tipo === "treccia" ? 24 : 30;
    return { h: h, svg: '<path d="M' + x0 + " " + y + " L" + x1 + " " + y + " L" + x1 + " " + (y + h - 12) + " Q" + x1 + " " + (y + h) + " " + (x1 - 16) + " " + (y + h) + " L" + (x0 + 16) + " " + (y + h) + " Q" + x0 + " " + (y + h) + " " + x0 + " " + (y + h - 12) + ' Z" fill="' + col + '" stroke="#9d6126" stroke-width="2"/>' +
      '<rect x="' + (x0 + 1) + '" y="' + (y + 1) + '" width="' + (x1 - x0 - 2) + '" height="7" fill="#f2d6a2"/>' };
  }
  function paneSopra(tipo, x0, x1, y0) {
    // y0 = dove appoggia il pane (il suo bordo basso); ritorna l'altezza
    if (tipo === "piadina") {
      var y = y0 - 16;
      return { h: 16, svg: '<path d="M' + (x0 - 6) + " " + (y + 8) + " Q" + (x0 - 6) + " " + y + " " + (x0 + 6) + " " + y + " L" + (x1 + 2) + " " + y + " Q" + (x1 + 14) + " " + (y + 8) + " " + (x1 + 2) + " " + (y + 16) + " L" + (x0 + 6) + " " + (y + 16) + " Q" + (x0 - 6) + " " + (y + 16) + " " + (x0 - 6) + " " + (y + 8) + ' Z" fill="#f1d7a6" stroke="#c4934f" stroke-width="2"/>' + macchiePiadina(x0, x1, y + 5, 9) };
    }
    if (tipo === "pancarre" || tipo === "integrale") return { h: 26, svg: fettaPancarre(tipo, x0, x1, y0 - 26, 11) };
    var h = tipo === "treccia" ? 72 : 80, yt = y0 - h, w = x1 - x0;
    var cupola = "M" + x0 + " " + y0 + " L" + x1 + " " + y0 + " C" + x1 + " " + (y0 - h * 0.6) + " " + (x1 - w * 0.12) + " " + yt + " " + CX + " " + yt + " C" + (x0 + w * 0.12) + " " + yt + " " + x0 + " " + (y0 - h * 0.6) + " " + x0 + " " + y0 + " Z";
    if (tipo !== "treccia") {
      return { h: h, svg: '<path d="' + cupola + '" fill="#dc9a4c" stroke="#9d6126" stroke-width="2"/>' +
        '<ellipse cx="' + (CX - 55) + '" cy="' + (yt + 24) + '" rx="55" ry="11" fill="#fff" opacity=".16" transform="rotate(-8 ' + (CX - 55) + " " + (yt + 24) + ')"/>' +
        '<rect x="' + (x0 + 1) + '" y="' + (y0 - 7) + '" width="' + (w - 2) + '" height="6" fill="#f2d6a2"/>' };
    }
    // Pane treccia: un filone allungato con i "nodi" della treccia in diagonale
    var nodi = "", n = 6, passoN = (w - 70) / (n - 1);
    for (var i = 0; i < n; i++) {
      var cx = x0 + 35 + i * passoN;
      nodi += '<ellipse cx="' + cx + '" cy="' + (yt + h * 0.42) + '" rx="36" ry="21" transform="rotate(-32 ' + cx + " " + (yt + h * 0.42) + ')" fill="#e3a453" stroke="#a4682a" stroke-width="2"/>';
    }
    for (var j = 0; j < n - 1; j++) {
      var cx2 = x0 + 35 + passoN / 2 + j * passoN;
      nodi += '<ellipse cx="' + cx2 + '" cy="' + (yt + h * 0.7) + '" rx="34" ry="19" transform="rotate(32 ' + cx2 + " " + (yt + h * 0.7) + ')" fill="#d9963f" stroke="#a4682a" stroke-width="2"/>';
    }
    return { h: h, svg: '<clipPath id="taglio-treccia' + prefisso + '"><path d="' + cupola + '"/></clipPath>' +
      '<path d="' + cupola + '" fill="#d48c3c"/>' +
      '<g clip-path="url(#taglio-treccia' + prefisso + ')">' + nodi + '<ellipse cx="' + (CX - 60) + '" cy="' + (yt + 16) + '" rx="70" ry="9" fill="#fff" opacity=".14"/></g>' +
      '<path d="' + cupola + '" fill="none" stroke="#9d6126" stroke-width="2"/>' +
      '<rect x="' + (x0 + 1) + '" y="' + (y0 - 6) + '" width="' + (w - 2) + '" height="5" fill="#f0cf96"/>' };
  }
  function macchiePiadina(x0, x1, y, seme) {
    var r = casuale(seme), out = "";
    for (var i = 0; i < 9; i++) {
      out += '<ellipse cx="' + (x0 + 14 + r() * (x1 - x0 - 28)).toFixed(1) + '" cy="' + (y + r() * 5).toFixed(1) + '" rx="' + (3 + r() * 5).toFixed(1) + '" ry="2" fill="#b9783a" opacity=".55"/>';
    }
    return out;
  }
  function fettaPancarre(tipo, x0, x1, y, seme) {
    var dentro = tipo === "integrale" ? "#c9a479" : "#f6ead0";
    var out = '<rect x="' + x0 + '" y="' + y + '" width="' + (x1 - x0) + '" height="26" rx="7" fill="#c4843f" stroke="#91591f" stroke-width="2"/>' +
      '<rect x="' + (x0 + 6) + '" y="' + (y + 5) + '" width="' + (x1 - x0 - 12) + '" height="16" rx="3" fill="' + dentro + '"/>';
    if (tipo === "integrale") {
      var r = casuale(seme);
      for (var i = 0; i < 26; i++) out += '<circle cx="' + (x0 + 10 + r() * (x1 - x0 - 20)).toFixed(1) + '" cy="' + (y + 7 + r() * 12).toFixed(1) + '" r="1.3" fill="#7d5530"/>';
    }
    return out;
  }

  /* ---- Gli ingredienti ---- */
  function strato(a, x0, x1, y, h, seme) {
    var c = Array.isArray(a.c) ? a.c : [a.c], col = c[0], bordo = a.bordo || (col ? scuro(col) : "#000");
    var r = casuale(seme), w = x1 - x0, out = "", i;
    switch (a.t) {
      case "fettaPane":
        return fettaPancarre(a.pane, x0 - 8, x1 + 8, y, seme + 20);
      case "carne":
        out = '<rect x="' + (x0 - 6) + '" y="' + y + '" width="' + (w + 12) + '" height="' + h + '" rx="15" fill="#5a2e1b" stroke="#351a0e" stroke-width="2"/>';
        for (i = 0; i < 30; i++) out += '<circle cx="' + (x0 + r() * w).toFixed(1) + '" cy="' + (y + 5 + r() * (h - 10)).toFixed(1) + '" r="' + (1 + r() * 2).toFixed(1) + '" fill="#83472a"/>';
        return out;
      case "cotoletta":
        out = '<path d="M' + (x0 - 10) + " " + (y + h / 2) + " Q" + (x0 - 10) + " " + y + " " + (x0 + 20) + " " + y + onda(x0 + 20, x1 - 20, y, 3, 30, 1) + " Q" + (x1 + 12) + " " + y + " " + (x1 + 12) + " " + (y + h / 2) + " Q" + (x1 + 12) + " " + (y + h) + " " + (x1 - 20) + " " + (y + h) + onda(x0 + 20, x1 - 20, y + h, 3, 30, -1) + " Q" + (x0 - 10) + " " + (y + h) + " " + (x0 - 10) + " " + (y + h / 2) + ' Z" fill="#d98b35" stroke="#9c5a1c" stroke-width="2"/>';
        for (i = 0; i < 40; i++) out += '<circle cx="' + (x0 + r() * w).toFixed(1) + '" cy="' + (y + 4 + r() * (h - 8)).toFixed(1) + '" r="' + (1 + r() * 1.8).toFixed(1) + '" fill="' + (r() > 0.5 ? "#f2b65d" : "#b0661f") + '"/>';
        return out;
      case "affettato":
        out = '<path d="M' + (x0 - 14) + " " + (y + 3) + onda(x0 - 14, x1 + 14, y + 3, 4, 26, 1) + " L" + (x1 + 10) + " " + (y + h) + onda(x0 - 10, x1 + 10, y + h, 5, 22, -1) + ' Z" fill="' + col + '" stroke="' + bordo + '" stroke-width="2"/>';
        if (a.grasso) out += '<path d="M' + (x0 - 4) + " " + (y + h * 0.55) + onda(x0 - 4, x1 + 4, y + h * 0.55, 3, 26, 1) + '" fill="none" stroke="#f7e2d8" stroke-width="2.5" opacity=".8"/>';
        return out;
      case "fetta":
        // Formaggio che cola: esce un po' dai lati, un angolo pende fuori
        // dal pane e 2-3 gocce scendono. Lato e gocce cambiano per ogni strato.
        var ol = 10 + r() * 12, orr = 10 + r() * 12, destra = seme % 2 === 0;
        var bx0 = x0 - ol, bx1 = x1 + orr, yb = y + h, d, k;
        d = "M" + bx0.toFixed(1) + " " + y + " L" + bx1.toFixed(1) + " " + y + " L" + bx1.toFixed(1) + " " + yb;
        if (destra) d += " Q" + (bx1 + 6).toFixed(1) + " " + (yb + 6) + " " + (bx1 + 1).toFixed(1) + " " + (yb + 18 + r() * 8).toFixed(1) + " Q" + (bx1 - 6).toFixed(1) + " " + (yb + 4) + " " + (bx1 - 16).toFixed(1) + " " + yb;
        var ng = 2 + Math.floor(r() * 2);
        for (k = 0; k < ng; k++) {
          var gx = x1 - 40 - k * (w - 80) / Math.max(1, ng - 1) - r() * 16, lg = 8 + r() * 14;
          d += " L" + (gx + 7).toFixed(1) + " " + yb + " Q" + (gx + 7).toFixed(1) + " " + (yb + lg).toFixed(1) + " " + gx.toFixed(1) + " " + (yb + lg).toFixed(1) +
            " Q" + (gx - 7).toFixed(1) + " " + (yb + lg).toFixed(1) + " " + (gx - 7).toFixed(1) + " " + yb;
        }
        if (!destra) d += " L" + (bx0 + 16).toFixed(1) + " " + yb + " Q" + (bx0 + 6).toFixed(1) + " " + (yb + 4) + " " + (bx0 - 1).toFixed(1) + " " + (yb + 18 + r() * 8).toFixed(1) + " Q" + (bx0 - 6).toFixed(1) + " " + (yb + 6) + " " + bx0.toFixed(1) + " " + yb;
        else d += " L" + bx0.toFixed(1) + " " + yb;
        out = '<path d="' + d + ' Z" fill="' + col + '" stroke="' + bordo + '" stroke-width="1.5" stroke-linejoin="round"/>';
        if (a.puntini) for (i = 0; i < 14; i++) out += '<circle cx="' + (x0 + r() * w).toFixed(1) + '" cy="' + (y + 2 + r() * (h - 3)).toFixed(1) + '" r="1.8" fill="' + a.puntini + '"/>';
        return out;
      case "foglia":
        out = '<path d="M' + (x0 - 16) + " " + (y + 4) + onda(x0 - 16, x1 + 16, y + 4, 3, 24, 1) + " L" + (x1 + 16) + " " + (y + h - 4) + onda(x0 - 16, x1 + 16, y + h - 4, 7, 18, -1) + ' Z" fill="' + col + '" stroke="' + scuro(col, 0.65) + '" stroke-width="1.5"/>';
        if (a.macchie) for (i = 0; i < 10; i++) out += '<ellipse cx="' + (x0 + r() * w).toFixed(1) + '" cy="' + (y + 5 + r() * 6).toFixed(1) + '" rx="5" ry="2" fill="' + a.macchie + '" opacity=".8"/>';
        return out;
      case "rondelle":
        var n = a.n || Math.round(w / 52), rx = w / (2 * n) + 5;
        for (i = 0; i < n; i++) {
          var cc = c[i % c.length], cx = x0 + rx - 5 + i * (w - 2 * rx + 10) / Math.max(1, n - 1);
          out += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + (y + h / 2) + '" rx="' + rx.toFixed(1) + '" ry="' + (h / 2) + '" fill="' + cc + '" stroke="' + (a.bordo || scuro(cc)) + '" stroke-width="1.5"/>';
          if (a.dentro) out += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + (y + h / 2) + '" rx="' + (rx * 0.55).toFixed(1) + '" ry="' + (h / 4) + '" fill="' + a.dentro + '"/>';
          if (a.puntini) out += '<circle cx="' + (cx - 3).toFixed(1) + '" cy="' + (y + h / 2) + '" r="1.5" fill="' + a.puntini + '"/><circle cx="' + (cx + 4).toFixed(1) + '" cy="' + (y + h / 2 - 1) + '" r="1.5" fill="' + a.puntini + '"/>';
        }
        return out;
      case "anelli":
        var na = Math.round(w / 44), sw = a.spesso ? 6 : 4;
        for (i = 0; i < na; i++) {
          var ax = x0 + 18 + i * (w - 36) / Math.max(1, na - 1);
          out += '<ellipse cx="' + ax.toFixed(1) + '" cy="' + (y + h / 2) + '" rx="22" ry="' + (h / 2 - 1) + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '"/>';
        }
        return out;
      case "salsa":
        // Salsa che cola: esce dal bordo, una goccia scende lungo un lato
        // e altre 2-3 colano sotto. Cambia per ogni strato.
        var sx0 = x0 - 4 - r() * 10, sx1 = x1 + 4 + r() * 10, sb = y + h - 2, dx = seme % 2 === 0, dd, kk;
        dd = "M" + sx0.toFixed(1) + " " + (y + 2) + " Q" + CX + " " + (y - 3) + " " + sx1.toFixed(1) + " " + (y + 2);
        if (dx) { var l1 = 14 + r() * 12; dd += " L" + (sx1 + 2).toFixed(1) + " " + sb + " Q" + (sx1 + 3).toFixed(1) + " " + (sb + l1).toFixed(1) + " " + (sx1 - 4).toFixed(1) + " " + (sb + l1).toFixed(1) + " Q" + (sx1 - 11).toFixed(1) + " " + (sb + l1).toFixed(1) + " " + (sx1 - 11).toFixed(1) + " " + sb; }
        else dd += " L" + sx1.toFixed(1) + " " + sb;
        var ngs = 2 + Math.floor(r() * 2);
        for (kk = 0; kk < ngs; kk++) {
          var sgx = x1 - 34 - kk * (w - 68) / Math.max(1, ngs - 1) - r() * 14, ls = 6 + r() * 12;
          dd += " L" + (sgx + 6).toFixed(1) + " " + sb + " Q" + (sgx + 6).toFixed(1) + " " + (sb + ls).toFixed(1) + " " + sgx.toFixed(1) + " " + (sb + ls).toFixed(1) +
            " Q" + (sgx - 6).toFixed(1) + " " + (sb + ls).toFixed(1) + " " + (sgx - 6).toFixed(1) + " " + sb;
        }
        if (!dx) { var l2 = 14 + r() * 12; dd += " L" + (sx0 + 11).toFixed(1) + " " + sb + " Q" + (sx0 + 11).toFixed(1) + " " + (sb + l2).toFixed(1) + " " + (sx0 + 4).toFixed(1) + " " + (sb + l2).toFixed(1) + " Q" + (sx0 - 3).toFixed(1) + " " + (sb + l2).toFixed(1) + " " + (sx0 - 2).toFixed(1) + " " + sb; }
        else dd += " L" + sx0.toFixed(1) + " " + sb;
        out = '<path d="' + dd + ' Z" fill="' + col + '" stroke="' + scuro(col, 0.8) + '" stroke-width="1"/>';
        if (a.puntini) for (i = 0; i < 18; i++) out += '<circle cx="' + (x0 + r() * w).toFixed(1) + '" cy="' + (y + 2 + r() * (h - 4)).toFixed(1) + '" r="1.1" fill="' + a.puntini + '"/>';
        return out;
      case "strisce":
        if (a.sporge) {
          // Bacon e speck croccante: una fetta esce bene da un lato con la
          // punta che si arriccia verso il basso, l'altra appena. Il lato
          // cambia da uno strato all'altro.
          var lato = seme % 2 ? 1 : -1;
          for (i = 0; i < 2; i++) {
            var fuori = i === 0 ? 26 + r() * 16 : 6 + r() * 8, dent = 4 + r() * 6;
            var lx0 = lato > 0 ? x0 - dent : x0 - fuori, lx1 = lato > 0 ? x1 + fuori : x1 + dent;
            var ly = y + i * 6, ang = (r() - 0.5) * 4, punta = lato > 0 ? lx1 : lx0, sg = lato;
            out += '<g transform="rotate(' + (i === 0 ? ang * sg : -ang * sg).toFixed(1) + " " + CX + " " + ly + ')">' +
              '<path d="M' + lx0.toFixed(1) + " " + ly + onda(lx0, lx1, ly, 3, 20, 1) + " L" + lx1.toFixed(1) + " " + (ly + 7) + onda(lx0, lx1, ly + 7, 3, 20, -1) + ' Z" fill="' + col + '" stroke="' + scuro(col, 0.6) + '" stroke-width="1.5"/>' +
              (i === 0 ? '<path d="M' + punta.toFixed(1) + " " + ly + " Q" + (punta + 11 * sg).toFixed(1) + " " + (ly + 1) + " " + (punta + 9 * sg).toFixed(1) + " " + (ly + 13) + " L" + (punta + 3 * sg).toFixed(1) + " " + (ly + 14) + " Q" + (punta + 4 * sg).toFixed(1) + " " + (ly + 8) + " " + punta.toFixed(1) + " " + (ly + 7) + ' Z" fill="' + scuro(col, 0.85) + '" stroke="' + scuro(col, 0.6) + '" stroke-width="1.5"/>' : "") +
              '<path d="M' + (lx0 + 4).toFixed(1) + " " + (ly + 3.5) + onda(lx0 + 4, lx1 - 4, ly + 3.5, 2.5, 20, 1) + '" fill="none" stroke="#f2b8a2" stroke-width="1.5"/></g>';
          }
          return out;
        }
        for (i = 0; i < 2; i++) {
          var cs = c[i % c.length], yy = y + i * 6, sx = x0 - 12 + i * 10;
          out += '<path d="M' + sx + " " + yy + onda(sx, x1 + 8 - i * 6, yy, 3, 20, 1) + " L" + (x1 + 8 - i * 6) + " " + (yy + 7) + onda(sx, x1 + 8 - i * 6, yy + 7, 3, 20, -1) + ' Z" fill="' + cs + '" stroke="' + scuro(cs, 0.6) + '" stroke-width="1.5"/>';
          if (c.length === 1) out += '<path d="M' + (sx + 4) + " " + (yy + 3.5) + onda(sx + 4, x1 + 4 - i * 6, yy + 3.5, 2.5, 20, 1) + '" fill="none" stroke="#f2b8a2" stroke-width="1.5"/>';
        }
        return out;
      case "uovo":
        out = '<path d="M' + (x0 + 10) + " " + (y + h / 2) + " C" + (x0 + 10) + " " + (y - 4) + " " + (CX - 20) + " " + (y + 2) + " " + CX + " " + y + " C" + (CX + 40) + " " + (y - 3) + " " + (x1 - 6) + " " + (y + 2) + " " + (x1 - 6) + " " + (y + h / 2) + " C" + (x1 - 6) + " " + (y + h + 3) + " " + (x0 + 10) + " " + (y + h + 4) + " " + (x0 + 10) + " " + (y + h / 2) + ' Z" fill="#fdfbf4" stroke="#ddd6c4" stroke-width="1.5"/>' +
          '<ellipse cx="' + (CX + 14) + '" cy="' + (y + h / 2 - 1) + '" rx="22" ry="9" fill="#f5b21b" stroke="#d98c0b" stroke-width="1.5"/><ellipse cx="' + (CX + 7) + '" cy="' + (y + h / 2 - 4) + '" rx="6" ry="2.5" fill="#fff" opacity=".55"/>';
        return out;
      case "granella":
        for (i = 0; i < (a.grandi ? 22 : 46); i++) {
          var gx2 = x0 + r() * w, gy = y + r() * h, s2 = a.grandi ? 5 + r() * 6 : 2 + r() * 2.5;
          out += '<rect x="' + gx2.toFixed(1) + '" y="' + gy.toFixed(1) + '" width="' + s2.toFixed(1) + '" height="' + (a.grandi ? 2.5 : s2).toFixed(1) + '" transform="rotate(' + Math.round(r() * 90) + " " + gx2.toFixed(1) + " " + gy.toFixed(1) + ')" fill="' + col + '" stroke="' + scuro(col, 0.7) + '" stroke-width=".5"/>';
        }
        return out;
      case "mucchio":
        var rr = a.r || 12, nm = Math.round(w / (rr * 1.3));
        for (i = 0; i <= nm; i++) {
          var mx = x0 - 6 + i * (w + 12) / nm, my = y + h / 2 + (r() - 0.5) * 5;
          out += '<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="' + (rr * (0.8 + r() * 0.35)).toFixed(1) + '" fill="' + col + '" stroke="' + scuro(col, 0.75) + '" stroke-width="1.2"/>';
        }
        if (a.macchie) for (i = 0; i < 12; i++) out += '<rect x="' + (x0 + r() * w).toFixed(1) + '" y="' + (y + 4 + r() * (h - 8)).toFixed(1) + '" width="6" height="1.6" fill="' + a.macchie + '"/>';
        return out;
      case "patatine":
        for (i = 0; i < 13; i++) {
          var px = x0 - 14 + i * (w + 28) / 12, ang = -35 + r() * 70;
          out += '<rect x="' + (px - 4).toFixed(1) + '" y="' + (y - 4) + '" width="8" height="' + (h + 10) + '" rx="2" transform="rotate(' + ang.toFixed(0) + " " + px.toFixed(1) + " " + (y + h / 2) + ')" fill="#f2c14e" stroke="#c4861a" stroke-width="1.2"/>';
        }
        return out;
    }
    return "";
  }

  // Gli id dei filtri devono essere diversi per ogni disegno della pagina
  var prefisso = "";
  var piadinaChiusa = false, piadinaAnima = false, ultimoContorno = null;

  // Un contorno servito a parte: patatine nel cartoccio, cipolle o
  // jalapeños nella ciotolina. (cx, piede) = centro in basso.
  function contorno(nome, cx, piede, seme) {
    var r = casuale(seme + 40), out = '<ellipse cx="' + cx + '" cy="' + (piede + 2) + '" rx="58" ry="7" fill="#000" opacity=".35"/>', i;
    if (/patatine/i.test(nome)) {
      for (i = 0; i < 9; i++) {
        var fx = cx - 32 + i * 8 + r() * 4, ang = -14 + r() * 28;
        out += '<rect x="' + (fx - 4).toFixed(1) + '" y="' + (piede - 84 + r() * 14).toFixed(1) + '" width="8" height="50" rx="2" transform="rotate(' + ang.toFixed(0) + " " + fx.toFixed(1) + " " + (piede - 50) + ')" fill="#f2c14e" stroke="#c4861a" stroke-width="1.2"/>';
      }
      out += '<path d="M' + (cx - 42) + " " + (piede - 56) + " L" + (cx + 42) + " " + (piede - 56) + " L" + (cx + 32) + " " + piede + " L" + (cx - 32) + " " + piede + ' Z" fill="#c62828" stroke="#8e1b1b" stroke-width="2"/>' +
        '<path d="M' + (cx - 40) + " " + (piede - 44) + " L" + (cx + 40) + " " + (piede - 44) + '" stroke="#f5ecdd" stroke-width="4"/>';
      return out;
    }
    // Ciotolina
    var cont = "", col = /cipoll/i.test(nome) ? "#c98a3a" : /jalape/i.test(nome) ? "#4f8f2f" : "#c9a063";
    for (i = 0; i < 7; i++) {
      var px = cx - 34 + i * 11 + r() * 4, py = piede - 40 - r() * 8;
      if (/cipoll/i.test(nome)) cont += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="11" ry="7" fill="none" stroke="' + col + '" stroke-width="5"/>';
      else if (/jalape/i.test(nome)) cont += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="9" ry="6" fill="' + col + '" stroke="#2f5a1a" stroke-width="1.2"/><ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="4.5" ry="3" fill="#a7cf72"/>';
      else cont += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="8" fill="' + col + '"/>';
    }
    out += cont + '<path d="M' + (cx - 50) + " " + (piede - 38) + " Q" + (cx - 46) + " " + piede + " " + cx + " " + piede + " Q" + (cx + 46) + " " + piede + " " + (cx + 50) + " " + (piede - 38) + ' Z" fill="#efe7da" stroke="#b9ab96" stroke-width="2"/>' +
      '<ellipse cx="' + cx + '" cy="' + (piede - 38) + '" rx="50" ry="6" fill="none" stroke="#b9ab96" stroke-width="2"/>';
    return out;
  }
  // svgDove: dove disegnare (di solito il gioco); pref: per gli id;
  // conDescrizione: false per l'anteprima, che non aggiorna il testo del gioco
  function disegna(svgDove, pref, conDescrizione) {
    var svg = svgDove || $("gioco-disegno"), b = base();
    prefisso = pref || "";
    if (conDescrizione === undefined) conDescrizione = true;
    if (!b) {
      svg.setAttribute("viewBox", "0 0 400 320");
      svg.innerHTML = '<ellipse cx="200" cy="300" rx="170" ry="10" fill="#000" opacity=".35"/>' +
        '<text x="200" y="170" text-anchor="middle" fill="#cfc4b2" font-size="18" font-family="system-ui, sans-serif">Scegli la base per iniziare</text>';
      if (conDescrizione) $("gioco-descrizione").textContent = "Il panino è vuoto: scegli la base.";
      return;
    }
    var w = LARGHEZZA_PANE[stato.pane] || 290, x0 = CX - w / 2, x1 = CX + w / 2;
    var fx0 = x0 + 8, fx1 = x1 - 8;
    // Strati dal basso verso l'alto
    var strati = [], aParte = stato.aParte || {};
    var r = ripieno();
    // Un "piano" = ripieno + aggiunte che vanno DENTRO il panino
    function piano() {
      var lista = [];
      if (r) lista.push({ a: aspettoDi(r.nome, "Ripieno"), nuovo: ultimoNuovo === -2 });
      stato.aggiunte.forEach(function (k, i) {
        if (aParte[k]) return;
        var v = VOCE[k];
        lista.push({ a: aspettoDi(v.nome, v.gruppo), nuovo: i === ultimoNuovo });
      });
      return lista;
    }
    strati = piano();
    // Il sandwich ha 3 fette di pancarré: ripieno e aggiunte stanno in
    // TUTTI E DUE i piani (fetta, piano, fetta, piano, fetta)
    if (stato.pane === "pancarre" || stato.pane === "integrale") {
      strati = strati.concat([{ a: { t: "fettaPane", pane: stato.pane }, nuovo: ultimoNuovo === -2 }], piano());
    }
    // Gli extra serviti a parte, disegnati accanto al panino
    var contorni = [], visti = {};
    stato.aggiunte.forEach(function (k) {
      if (!aParte[k] || visti[k]) return; visti[k] = true;
      contorni.push({ v: VOCE[k], n: conta(k) });
    });
    strati.forEach(function (s) { s.h = s.a.h || ALTEZZA[s.a.t] || 14; });

    var hSotto = stato.pane === "piadina" ? 14 : (stato.pane === "pancarre" || stato.pane === "integrale") ? 26 : stato.pane === "treccia" ? 24 : 30;
    var hSopra = stato.pane === "piadina" ? 16 : (stato.pane === "pancarre" || stato.pane === "integrale") ? 26 : stato.pane === "treccia" ? 72 : 80;
    var alto = hSotto + hSopra + 40;
    strati.forEach(function (s) { alto += s.h * 0.82; });
    var H = Math.max(320, Math.ceil(alto + 30), contorni.length * 96 + 60);

    // Rilievo: luce dall'alto a sinistra e ombra sotto ogni strato
    var RILIEVO = '<defs><filter id="rilievo' + prefisso + '" x="-15%" y="-40%" width="130%" height="200%" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="2" result="sfoca"/>' +
      '<feSpecularLighting in="sfoca" surfaceScale="3" specularConstant=".5" specularExponent="20" lighting-color="#ffffff" result="luce"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting>' +
      '<feComposite in="luce" in2="SourceAlpha" operator="in" result="luceDentro"/>' +
      '<feComposite in="SourceGraphic" in2="luceDentro" operator="arithmetic" k2="1" k3=".35" result="illuminato"/>' +
      '<feDropShadow in="illuminato" dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".5"/></filter></defs>';
    var piede = H - 16, out = RILIEVO + '<ellipse cx="' + CX + '" cy="' + (piede + 4) + '" rx="' + (w / 2 + 26) + '" ry="10" fill="#000" opacity=".35"/>';
    var sotto = paneSotto(stato.pane, x0, x1, piede - hSotto);
    out += '<g filter="url(#rilievo' + prefisso + ')">' + sotto.svg + "</g>";
    var cima = piede - hSotto + 6;   // dove appoggia il prossimo strato
    strati.forEach(function (s, i) {
      var y = cima - s.h;
      out += '<g class="strato' + (s.nuovo ? " strato--nuovo" : "") + '"><g filter="url(#rilievo' + prefisso + ')">' + strato(s.a, fx0, fx1, y, s.h, i + 3) + "</g></g>";
      cima = y + s.h * 0.18;
    });
    var sopra = paneSopra(stato.pane, x0, x1, cima + 4);
    var dentroSopra = sopra.svg;
    // La piadina resta APERTA (la metà di sopra alzata, incernierata a
    // destra) finché il panino non va nell'ordine: lì si chiude.
    if (stato.pane === "piadina") {
      var cx = x1 + 8, cy = cima - 4;
      if (!piadinaChiusa) dentroSopra = '<g transform="rotate(24 ' + cx + " " + cy + ')">' + dentroSopra + "</g>";
      else if (piadinaAnima) dentroSopra = '<g class="piadina-chiude" style="transform-box: view-box; transform-origin: ' + cx + "px " + cy + 'px">' + dentroSopra + "</g>";
    }
    out += '<g class="strato strato--sopra' + (typeof ultimoNuovo === "number" && !(stato.pane === "piadina" && !piadinaChiusa) ? " strato--scende" : "") + '"><g filter="url(#rilievo' + prefisso + ')">' + dentroSopra + "</g></g>";
    // Contorni a parte, impilati a destra del panino
    var larghezza = 400;
    if (contorni.length) {
      larghezza = 590;
      var yc = piede;
      contorni.forEach(function (c, i) {
        out += '<g class="contorno' + (ultimoContorno === c.v.chiave ? " strato--nuovo" : "") + '"><g filter="url(#rilievo' + prefisso + ')">' + contorno(c.v.nome, 505, yc, i) + "</g>" +
          (c.n > 1 ? '<g><circle cx="552" cy="' + (yc - 62) + '" r="13" fill="#f5ecdd"/><text x="552" y="' + (yc - 57.5) + '" text-anchor="middle" font-size="13" font-weight="800" font-family="system-ui, sans-serif" fill="#15110d">×' + c.n + "</text></g>" : "") + "</g>";
        yc -= 96;
      });
    }
    ultimoContorno = null;
    svg.setAttribute("viewBox", (contorni.length ? "10" : "0") + " 0 " + larghezza + " " + H);
    svg.innerHTML = out;
    ultimoNuovo = null;

    if (conDescrizione) $("gioco-descrizione").textContent = "Il tuo panino: " + righe().map(function (x) { return x[0]; }).join(", ") + ".";
  }

  /* =====================================================================
     SCHERMATE DEL GIOCO
     ===================================================================== */
  var comandi = $("gioco-comandi");

  function aggiornaTotale() {
    var inOrdine = stato.passo === "ordine" || stato.passo === "bancone";
    $("gioco-titolo").textContent = inOrdine ? "Il tuo ordine" : "Componi il tuo panino";
    var etichetta = dialogo.querySelector(".gioco__totale");
    if (etichetta && etichetta.firstChild) etichetta.firstChild.nodeValue = inOrdine ? "Totale ordine " : "Questo panino ";
    $("gioco-totale").textContent = inOrdine ? euro(totaleOrdine()) : (base() ? euro(totale()) : "—");
    var nPanini = ordine.panini.length, nExtra = quantiExtra();
    $("gioco-conta").textContent = inOrdine ? "Nell'ordine: " + nPanini + (nPanini === 1 ? " panino" : " panini") + (nExtra ? " e " + nExtra + (nExtra === 1 ? " altro piatto" : " altri piatti") : "")
      : (base() ? "Aggiunte: " + stato.aggiunte.length + " su " + MAX_AGGIUNTE : "");
  }

  function mostraPasso(passo, focus) {
    stato.passo = passo; dialogo.classList.toggle("soloOrdine",["ordine","bancone"].includes(passo)&&!ordine.panini.length);
    dialogo.setAttribute("data-passo", passo);
    if (passo === "base") passoBase();
    else if (passo === "aggiunte") passoAggiunte();
    else if (passo === "ordine") passoOrdine();
    else if (passo === "bancone") passoBancone();
    // Nell'ordine il disegno mostra l'ultimo panino composto
    if ((passo === "ordine" || passo === "bancone") && ordine.panini.length) {
      var vero = stato; stato = ordine.panini[ordine.panini.length - 1].disegno; ultimoNuovo = null;
      piadinaChiusa = true; disegna(); piadinaChiusa = false; piadinaAnima = false;
      stato = vero; stato.passo = passo;
    } else if (passo === "ordine" || passo === "bancone") { var v2 = stato; disegna(); stato = v2; }
    piede();
    aggiornaTotale();
    sync();
    if(passo==='aggiunte'){
      comandi.querySelector('h3').insertAdjacentHTML('afterend','<div class="tools"><input id="nickname" aria-label="Nome del panino" maxlength="32" placeholder="Dai un nome al panino" value="'+esc(stato.titolo)+'"><button id="random">Sorprendimi</button><button id="share">Copia link</button></div>');
      comandi.querySelectorAll('[data-voce]').forEach(x=>x.draggable=true)
    }
    if(passo==='ordine'){
      if(righeOrdine().length)comandi.querySelector('h3').insertAdjacentHTML('afterend','<div class="tools"><button id="empty">Svuota carrello</button><button id="toform">Vai ai dati</button></div>');
      totalDelivery()
    }
    if (focus) {
      comandi.scrollTop = 0;
      var h = comandi.querySelector("h3");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
    }
  }

  function bottoneScelta(attivo, attributi, dentro) {
    return '<button type="button" class="scelta' + (attivo ? " scelta--attiva" : "") + '" aria-pressed="' + (attivo ? "true" : "false") + '" ' + attributi + ">" + dentro + "</button>";
  }

  function passoBase() {
    var b = base(), html = '<h3 class="gioco__passo">1 · Scegli la base</h3><div class="scelte scelte--basi">';
    CAT.piatti.forEach(function (p, i) {
      html += bottoneScelta(stato.base === i, 'data-base="' + i + '"',
        '<span class="scelta__nome">' + esc(p.nome) + '</span><span class="scelta__prezzo">' + euro(p.prezzo) + "</span>" +
        (p.descrizione ? '<span class="scelta__desc">' + esc(p.descrizione) + "</span>" : ""));
    });
    html += "</div>";
    if (b && b.pani && b.pani.length > 1) {
      html += '<h4 class="gioco__gruppo">Che pane?</h4><div class="scelte">';
      b.pani.forEach(function (p) { html += bottoneScelta(stato.pane === p, 'data-pane="' + esc(p) + '"', esc(NOMI_PANI[p] || p)); });
      html += "</div>";
    }
    if (b && b.ripieni && b.ripieni.length > 1) {
      html += '<h4 class="gioco__gruppo">Cosa c\'è dentro?</h4><div class="scelte">';
      b.ripieni.forEach(function (r, i) {
        var extra = typeof r === "string" ? 0 : r.prezzo;
        html += bottoneScelta(stato.ripieno === i, 'data-ripieno="' + i + '"', esc(nomeDi(r)) + (extra ? ' <small>+' + euro(extra) + "</small>" : ""));
      });
      html += "</div>";
    }
    comandi.innerHTML = html;
  }

  function passoAggiunte() {
    var pieno = stato.aggiunte.length >= MAX_AGGIUNTE;
    var html = '<h3 class="gioco__passo">2 · Aggiungi quello che vuoi</h3>' +
      '<p class="gioco__aiuto">Tocca una volta per aggiungere, due volte per il doppio, la terza volta lo togli.' +
      (pieno ? ' <strong>Hai raggiunto ' + MAX_AGGIUNTE + " aggiunte.</strong>" : "") + "</p>";
    GRUPPI.forEach(function (g) {
      html += '<h4 class="gioco__gruppo">' + esc(g.nome) + " <small>+" + euro(g.prezzo) + " l'una</small></h4><div class=\"scelte\">";
      g.voci.forEach(function (v) {
        var n = conta(v.chiave), bloccato = pieno && n === 0;
        var etichetta = v.nome + (v.prezzo !== g.prezzo ? ", " + euro(v.prezzo) : "") + (n ? ", presa " + (n === 2 ? "due volte" : "una volta") : "");
        html += '<button type="button" class="scelta scelta--ingrediente' + (n ? " scelta--attiva" : "") + '" data-voce="' + v.chiave + '"' +
          (bloccato ? " disabled" : "") + ' aria-label="' + esc(etichetta) + '">' + esc(v.nome) +
          (v.prezzo !== g.prezzo ? " <small>" + euro(v.prezzo) + "</small>" : "") +
          (n ? '<span class="scelta__conta" aria-hidden="true">×' + n + "</span>" : "") + "</button>";
      });
      html += "</div>";
      // Extra che si possono avere a parte: per ognuno scelto, dentro o a parte
      if (g.aParte) {
        g.voci.forEach(function (v) {
          if (!conta(v.chiave)) return;
          var fuori = !!stato.aParte[v.chiave];
          html += '<div class="dove-va"><span>' + esc(v.nome) + '</span><span class="dove-va__scelte" role="group" aria-label="' + esc(v.nome) + ': dove li vuoi">' +
            '<button type="button" class="dove-va__bottone' + (fuori ? "" : " dove-va__bottone--attivo") + '" aria-pressed="' + !fuori + '" data-dove="' + v.chiave + '" data-valore="dentro">Nel panino</button>' +
            '<button type="button" class="dove-va__bottone' + (fuori ? " dove-va__bottone--attivo" : "") + '" aria-pressed="' + fuori + '" data-dove="' + v.chiave + '" data-valore="parte">A parte</button></span></div>';
        });
      }
    });
    if (stato.aggiunte.length) html += '<p><button type="button" class="link-bottone" data-svuota>Togli tutte le aggiunte</button></p>';
    comandi.innerHTML = html;
  }

  /* =====================================================================
     L'ORDINE: più panini composti + piatti del menu, un solo messaggio
     ===================================================================== */
  var ordine = { panini: [], extra: {}, form: { nome: "", modo: "ritiro", via: "", note: "" } };
  var apertiCat = {};   // categorie del menu aperte nell'ordine

  // Piatti del menu che si possono aggiungere (tutto tranne "Crea il tuo panino")
  var PIATTI = {}, CATEGORIE_EXTRA = [];
  M.categorie.concat(window.DRINK.categorie.map(c=>({...c,piatti:c.drink}))).forEach(function (c, ci) {
    if (c.id === "componibili") return;
    var voci = [];
    (c.piatti || []).forEach(function (p, pi) {
      if (typeof p.prezzo !== "number") return;
      var k = ci + "-" + pi;
      PIATTI[k] = { nome: p.nome, prezzo: p.prezzo, unita: p.unita || "" };
      voci.push(k);
    });
    if (voci.length) CATEGORIE_EXTRA.push({ id: c.id, nome: c.nome, voci: voci });
  });

  function arrot(n) { return Math.round(n * 100) / 100; }
  function descPanino(r) {
    return r[0][0] + (r.length > 1 ? " + " + r.slice(1).map(function (x) { return minuscolo(x[0]); }).join(", ") : "");
  }
  function righeOrdine() {
    var out = [];
    ordine.panini.forEach(function (p, i) { out.push(["Panino " + (i + 1) + ": " + descPanino(p.righe), p.totale]); });
    Object.keys(ordine.extra).forEach(function (k) {
      var n = ordine.extra[k], v = PIATTI[k];
      if (n > 0 && v) out.push([n + "× " + v.nome + (v.unita ? " (" + v.unita + ")" : ""), v.prezzo * n]);
    });
    return out;
  }
  function totaleOrdine() { return arrot(righeOrdine().reduce(function (t, r) { return t + r[1]; }, 0)); }
  function quantiExtra() { return Object.keys(ordine.extra).reduce(function (t, k) { return t + ordine.extra[k]; }, 0); }

  function aggiungiPaninoAllOrdine() {
    if (!base()) return;
    ordine.panini.push({ righe: righe(), totale: totale(), disegno: JSON.parse(JSON.stringify(stato)) });
    stato = { base: null, pane: null, ripieno: 0, aggiunte: [], aParte: {}, passo: "ordine" };
  }

  function riepilogoHtml(grande) {
    var r = righeOrdine();
    if (!r.length) return '<p class="gioco__aiuto">L\'ordine è vuoto.</p>';
    return '<ul class="riepilogo' + (grande ? " riepilogo--grande" : "") + '">' + r.map(function (x) {
      return "<li><span>" + esc(x[0]) + "</span><span>" + euro(arrot(x[1])) + "</span></li>";
    }).join("") + '<li class="riepilogo__totale"><span>Subtotale</span><span>' + euro(totaleOrdine()) + "</span></li></ul>";
  }

  function totalDelivery(){
    const charge=ordine.form.modo==='consegna' && righeOrdine().length ? COSTO_CONSEGNA : 0;
    const sum=euro(arrot(totaleOrdine()+charge));
    $('gioco-totale').textContent=sum;
    $('delivery').textContent=(charge?'Consegna +'+euro(charge)+' · ':'')+'Totale '+sum;
  }
  function passoOrdine() {
    var f = ordine.form, html = '<h3 class="gioco__passo">Il tuo carrello</h3>';
    // I panini composti
    if (ordine.panini.length) {
      html += '<ul class="ordine-panini">' + ordine.panini.map(function (p, i) {
        return '<li><div><strong>Panino ' + (i + 1) + "</strong><span>" + esc(descPanino(p.righe)) + '</span></div><span class="ordine-panini__prezzo">' + euro(p.totale) + "</span>" +
          '<button type="button" class="link-bottone" data-togli-panino="' + i + '" aria-label="Togli il panino ' + (i + 1) + '">Togli</button></li>';
      }).join("") + "</ul>";
    }
    html += '<button type="button" class="bottone bottone--vuoto bottone--pieno" data-altro-panino>+ Componi ' + (ordine.panini.length ? "un altro panino" : "un panino") + "</button>";
    // Piatti dal menu
    html += '<h4 class="gioco__gruppo">Aggiungi dal menu</h4><p class="gioco__aiuto">Patatine, spizzichi, hamburger, taglieri… usa + e −.</p>';
    CATEGORIE_EXTRA.forEach(function (c) {
      var presi = c.voci.reduce(function (t, k) { return t + (ordine.extra[k] || 0); }, 0);
      html += '<details class="ordine-cat" data-cat="' + esc(c.id) + '"' + (apertiCat[c.id] ? " open" : "") + '><summary>' + esc(c.nome) +
        (presi ? ' <span class="ordine-cat__conta">' + presi + "</span>" : "") + '</summary><ul class="ordine-piatti">' +
        c.voci.map(function (k) {
          var v = PIATTI[k], n = ordine.extra[k] || 0;
          return '<li><span class="ordine-piatti__nome">' + esc(v.nome) + " <small>" + euro(v.prezzo) + (v.unita ? " " + esc(v.unita) : "") + "</small></span>" +
            '<span class="stepper"><button type="button" data-meno="' + k + '" aria-label="Togli un ' + esc(v.nome) + '"' + (n ? "" : " disabled") + ">−</button>" +
            '<span class="stepper__n" aria-live="polite" aria-label="' + esc(v.nome) + ": " + n + '">' + n + "</span>" +
            '<button type="button" data-piu="' + k + '" aria-label="Aggiungi un ' + esc(v.nome) + '">+</button></span></li>';
        }).join("") + "</ul></details>";
    });
    // Riepilogo e invio
    html += '<h4 class="gioco__gruppo">Riepilogo</h4>' + riepilogoHtml(false) +
      '<p class="gioco__allergie"><strong>Allergie o intolleranze?</strong> Scrivile nelle note o dille a chi ti serve.</p>' +
      '<form class="modulo modulo--gioco" id="gioco-ordine" novalidate>' +
      '<h4 class="gioco__gruppo">Ordina su WhatsApp</h4>' +
      '<div class="campo"><label for="g-nome">Il tuo nome</label><input id="g-nome" type="text" autocomplete="given-name" required value="' + esc(f.nome) + '"><p class="errore" id="ge-nome"></p></div>' +
      '<fieldset class="campo campo--scelta"><legend>Come lo vuoi?</legend>' +
      '<label><input type="radio" name="g-modo" value="ritiro"' + (f.modo === "ritiro" ? " checked" : "") + '> Lo ritiro al locale</label>' +
      '<label><input type="radio" name="g-modo" value="consegna"' + (f.modo === "consegna" ? " checked" : "") + '> Consegna a domicilio <small>(+' + euro(COSTO_CONSEGNA) + ", solo Sommacampagna)</small></label></fieldset>" +
      '<div class="campo" id="g-via-campo"' + (f.modo === "consegna" ? "" : " hidden") + '><label for="g-via">Via e numero</label><input id="g-via" type="text" autocomplete="street-address" value="' + esc(f.via) + '"><p class="errore" id="ge-via"></p></div>' +
      '<div class="campo"><label for="g-note">Note <small>(facoltative)</small></label><textarea id="g-note" rows="3" placeholder="Es. senza cipolla, allergia alle noci, ritiro alle 20:30">' + esc(f.note) + "</textarea></div>" +
      '<p class="errore" id="ge-vuoto" role="alert"></p>' +
      '<button class="bottone bottone--pieno" type="submit">Ordina su WhatsApp</button>' +
      '<p class="piccolo">Si apre WhatsApp con l\'ordine già scritto: lo controlli e lo invii tu.</p>' +
      '<p class="errore" id="ge-whatsapp" role="alert"></p></form>' +
      '<div class="gioco__oppure"><span>oppure</span></div>' +
      '<button type="button" class="bottone bottone--vuoto bottone--pieno" data-bancone>Lo dico al bancone</button>';
    comandi.innerHTML = html;

    var form = $("gioco-ordine");
    if($("toform"))$("toform").onclick=()=>form.scrollIntoView({block:"start"});
    $("g-note").parentElement.insertAdjacentHTML('beforebegin','<div class="campo"><label for="time">Orario desiderato · da confermare</label><input id="time" type="time" value="'+esc(f.time)+'"></div><p id="delivery" aria-live="polite"></p>');
    form.addEventListener("input", function () {
      f.time=$("time").value; f.nome = $("g-nome").value; f.via = $("g-via").value; f.note = $("g-note").value;
    });
    form.addEventListener("change", function () {
      f.modo = form.querySelector('input[name="g-modo"]:checked').value;
      $("g-via-campo").hidden = f.modo !== "consegna";totalDelivery();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nome = f.nome.trim(), consegna = f.modo === "consegna", via = f.via.trim(), ok = true;
      function errore(id, msg) {
        var input = $("g-" + id); $("ge-" + id).textContent = msg;
        if (msg) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", "ge-" + id); if (ok) input.focus(); ok = false; }
        else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
      }
      $("ge-vuoto").textContent = righeOrdine().length ? "" : "L'ordine è vuoto: componi un panino o aggiungi qualcosa dal menu.";
      if (!righeOrdine().length) return;
      errore("nome", nome ? "" : "Scrivi il tuo nome.");
      if (consegna) errore("via", via ? "" : "Scrivi la via per la consegna."); else errore("via", "");
      if (!ok) return;
      if (!L.whatsapp) {
        $("ge-whatsapp").textContent = "Il numero WhatsApp non è ancora stato inserito nel sito. Chiamaci o dillo al bancone.";
        return;
      }
      var tot = totaleOrdine();
      var msg = "Ciao Faccio's! Sono " + nome + ". Vorrei ordinare:\n" +
        righeOrdine().map(function (x) { return "• " + x[0] + ": " + euro(arrot(x[1])); }).join("\n") +
        (consegna ? "\nSubtotale: " : "\nTotale: ") + euro(tot) + "\n" +
        (consegna ? "Consegna a domicilio: " + via + ", Sommacampagna (+" + euro(COSTO_CONSEGNA) + " consegna, totale " + euro(arrot(tot + COSTO_CONSEGNA)) + ")"
                  : "Lo ritiro al locale.") +
        (f.time ? "\nOrario richiesto: "+f.time : "") + (f.note.trim() ? "\nNote: " + f.note.trim() : "");
      window.open("https://wa.me/" + L.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
    });
  }

  function passoBancone() {
    comandi.innerHTML = '<h3 class="gioco__passo">Mostra questo schermo al bancone</h3>' + riepilogoHtml(true) +
      (ordine.form.note.trim() ? '<p class="gioco__allergie"><strong>Note:</strong> ' + esc(ordine.form.note.trim()) + "</p>" : "") +
      '<p class="gioco__allergie">Allergie o intolleranze? Dillo adesso a chi ti serve.</p>';
  }

  function piede() {
    var p = stato.passo, indietro = $("gioco-indietro"), avanti = $("gioco-avanti");
    var haOrdine = ordine.panini.length || quantiExtra();
    indietro.hidden = p === "ordine" || (p === "base" && !haOrdine);
    indietro.textContent = p === "base" ? "Torna all'ordine" : "Indietro";
    avanti.hidden = p === "ordine" || p === "bancone";
    avanti.disabled = p === "base" && !base();
    avanti.textContent = p === "base" ? "Avanti: le aggiunte" : "Aggiungi all'ordine";
  }

  /* ---------- Clic dentro il gioco ---------- */
  comandi.addEventListener("toggle", function (e) {
    var d = e.target;
    if (d && d.matches && d.matches("details[data-cat]")) apertiCat[d.getAttribute("data-cat")] = d.open;
  }, true);

  comandi.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t || t.type === "submit") return;
    var sel = null, scroll = comandi.scrollTop;
    // --- Bottoni dell'ordine ---
    if (t.hasAttribute("data-piu") || t.hasAttribute("data-meno")) {
      var k = t.getAttribute("data-piu") || t.getAttribute("data-meno");
      ordine.extra[k] = Math.max(0, (ordine.extra[k] || 0) + (t.hasAttribute("data-piu") ? 1 : -1));
      if (!ordine.extra[k]) delete ordine.extra[k];
      sel = t.hasAttribute("data-piu") ? '[data-piu="' + k + '"]' : '[data-meno="' + k + '"]';
      mostraPasso("ordine", false); comandi.scrollTop = scroll;
      var b2 = comandi.querySelector(sel);
      if (b2 && !b2.disabled) b2.focus(); else { b2 = comandi.querySelector('[data-piu="' + k + '"]'); if (b2) b2.focus(); }
      return;
    }
    if (t.hasAttribute("data-togli-panino")) {
      ordine.panini.splice(+t.getAttribute("data-togli-panino"), 1);
      mostraPasso("ordine", false); comandi.scrollTop = scroll;
      comandi.querySelector(".gioco__passo").focus();
      return;
    }
    if (t.hasAttribute("data-altro-panino")) { ultimoNuovo = null; stato.passo = "base"; disegna(); mostraPasso("base", true); return; }
    if (t.hasAttribute("data-bancone")) { mostraPasso("bancone", true); return; }
    // --- Bottoni del panino ---
    if (t.hasAttribute("data-base")) {
      var i = +t.getAttribute("data-base");
      if (stato.base !== i) {
        stato.base = i; stato.pane = (CAT.piatti[i].pani || ["tondo"])[0]; stato.ripieno = 0;
        ultimoNuovo = -2;
      }
    } else if (t.hasAttribute("data-pane")) {
      stato.pane = t.getAttribute("data-pane"); ultimoNuovo = undefined;
    } else if (t.hasAttribute("data-ripieno")) {
      stato.ripieno = +t.getAttribute("data-ripieno"); ultimoNuovo = -2;
    } else if (t.hasAttribute("data-voce")) {
      var kv = t.getAttribute("data-voce"), n = conta(kv);
      if (n < MAX_STESSO && stato.aggiunte.length < MAX_AGGIUNTE) {
        stato.aggiunte.push(kv); ultimoNuovo = stato.aggiunte.length - 1;
      } else {
        stato.aggiunte = stato.aggiunte.filter(function (x) { return x !== kv; }); ultimoNuovo = undefined;
        delete stato.aParte[kv];
      }
      // Un extra già "a parte" che viene preso di nuovo cade nel contorno, non nel panino
      if (stato.aParte[kv] && conta(kv)) { ultimoContorno = kv; ultimoNuovo = undefined; }
    } else if (t.hasAttribute("data-dove")) {
      var kd = t.getAttribute("data-dove"), parte = t.getAttribute("data-valore") === "parte";
      if (!!stato.aParte[kd] !== parte) {
        if (parte) { stato.aParte[kd] = true; ultimoContorno = kd; } else { delete stato.aParte[kd]; }
        ultimoNuovo = undefined;
      }
    } else if (t.hasAttribute("data-svuota")) {
      stato.aggiunte = []; stato.aParte = {}; ultimoNuovo = undefined;
    } else return;
    // Ridisegna e rimette il focus sullo stesso bottone
    sel = t.hasAttribute("data-voce") ? '[data-voce="' + t.getAttribute("data-voce") + '"]' :
      t.hasAttribute("data-base") ? '[data-base="' + t.getAttribute("data-base") + '"]' :
      t.hasAttribute("data-pane") ? '[data-pane="' + t.getAttribute("data-pane") + '"]' :
      t.hasAttribute("data-ripieno") ? '[data-ripieno="' + t.getAttribute("data-ripieno") + '"]' :
      t.hasAttribute("data-dove") ? '[data-dove="' + t.getAttribute("data-dove") + '"][data-valore="' + t.getAttribute("data-valore") + '"]' : null;
    disegna();
    mostraPasso(stato.passo, false);
    comandi.scrollTop = scroll;
    var dopo = sel && comandi.querySelector(sel);
    if (dopo && !dopo.disabled) dopo.focus(); else if (sel) comandi.querySelector(".gioco__passo").focus();
  });

  $("gioco-avanti").addEventListener("click", function () {
    if (stato.passo === "base") { mostraPasso("aggiunte", true); return; }
    aggiungiPaninoAllOrdine();
    piadinaAnima = true;   // se è una piadina, si vede chiudersi
    mostraPasso("ordine", true);
  });
  $("gioco-indietro").addEventListener("click", function () {
    var p = stato.passo;
    if (p === "aggiunte") mostraPasso("base", true);
    else if (p === "base" || p === "bancone") { stato.passo = "ordine"; mostraPasso("ordine", true); }
  });

  /* ---------- Apri e chiudi ---------- */
  var apriDa = null;
  function apri(e) {
    dialogo.classList.toggle("soloOrdine",stato.passo==="ordine"&&!ordine.panini.length);
    apriDa = e.currentTarget;
    document.documentElement.classList.add("gioco-aperto");
    if (dialogo.showModal) dialogo.showModal(); else dialogo.setAttribute("open", "");
    disegna();
    mostraPasso(stato.passo, true);
  }
  function chiuso() {
    document.documentElement.classList.remove("gioco-aperto");
    if (apriDa) apriDa.focus();
  }
  dialogo.addEventListener("close", chiuso);
  $("gioco-chiudi").addEventListener("click", function () {
    if (dialogo.close) dialogo.close(); else { dialogo.removeAttribute("open"); chiuso(); }
  });

  // Tutti gli ingressi al gioco: riquadro nel menu, voce della navigazione,
  // pulsante nella categoria. Basta aggiungere data-apri-gioco a un link o
  // a un pulsante per farlo aprire il gioco.
  document.querySelectorAll("[data-apri-gioco]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); stato.passo="base"; apri(e); });
  });

  // Anteprima nel riquadro del menu: un hamburger di esempio, già con il
  // rilievo e le sporgenze, che invoglia ad aprire il gioco.
  // Le anteprime (home e pagina menu) sono lo stesso hamburger di esempio
  var esempio = ["Cheddar", "Insalata", "Pomodori", "Croccanti|Bacon", "Salsa BBQ"].map(function (n) {
    var trovata = null;
    GRUPPI.forEach(function (g) { g.voci.forEach(function (v) { if (!trovata && (v.nome === n || g.nome + "|" + v.nome === n)) trovata = v.chiave; }); });
    return trovata;
  }).filter(Boolean);
  ["anteprima-panino", "anteprima-menu"].forEach(function (id, n) {
    var svgAnteprima = $(id);
    if (!svgAnteprima) return;
    var vero = stato;
    stato = { base: 0, pane: (CAT.piatti[0].pani || ["tondo"])[0], ripieno: 0, aggiunte: esempio, passo: "base" };
    ultimoNuovo = null;
    disegna(svgAnteprima, "-anteprima" + n, false);
    stato = vero;
  });

  // Una copia locale dei prodotti, senza recapiti o note.
  const key='faccio-v5';
  const catalog=JSON.stringify([M,window.DRINK]).split('').reduce((n,c)=>(Math.imul(31,n)+c.charCodeAt(0))|0,0);
  function recipe(r) {
    const b=r && Number.isInteger(r.base) && CAT.piatti[r.base];
    if(!b || !(b.pani||['tondo']).includes(r.pane) || !Number.isInteger(r.ripieno) || r.ripieno<0 || r.ripieno>=(b.ripieni||['']).length || !Array.isArray(r.aggiunte) || r.aggiunte.length>12)return;
    const a=r.aggiunte,side={};
    for(const k of a){
      if(typeof k!=='string'|| !Object.hasOwn(VOCE,k)||a.filter(x=>x===k).length>2)return;
      if(VOCE[k].aParte && r.aParte?.[k])side[k]=true;
    }
    return {base:r.base,pane:r.pane,ripieno:r.ripieno,aggiunte:a,aParte:side,passo:'aggiunte',titolo:String(r.titolo||'').slice(0,32)};
  }
  function restore(){
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(!data || data.catalog!==catalog)return;
      ordine.extra={}; ordine.panini=[];
      for(const [k,q] of Object.entries(data.extra))if(Object.hasOwn(PIATTI,k)&&Number.isSafeInteger(q)&&q>0)ordine.extra[k]=q;
      const prev=stato;
      for(const r of data.items){const s=recipe(r);if(s){stato=s;aggiungiPaninoAllOrdine()}}
      stato=prev;
    }catch{}
  }
  function sync(){
    const n=ordine.panini.length+quantiExtra();
    document.querySelectorAll('[data-cart]').forEach(x=>x.textContent='Carrello · '+n+(n?'  /  '+euro(totaleOrdine()):''));
    try{localStorage.setItem(key,JSON.stringify({catalog,extra:ordine.extra,items:ordine.panini.map(x=>x.disegno)}))}catch{}
  }
  restore();
  window.addEventListener('pageshow',()=>{restore();sync()});
  document.querySelector('.testata__riga')?.insertAdjacentHTML('beforeend','<button class="gold" data-cart>Carrello</button>');
  sync();
  document.addEventListener('click',async e=>{
    const t=e.target.closest('button');if(!t)return;
    if(t.hasAttribute('data-cart')){stato.passo='ordine';apri({currentTarget:t})}
    if(t.dataset.add && Object.hasOwn(PIATTI,t.dataset.add)){
      const k=t.dataset.add;
      ordine.extra[k]=(ordine.extra[k]||0)+1;sync();
      const toast=$('toast');toast.textContent=PIATTI[k].nome+' aggiunto · '+euro(totaleOrdine());
      toast.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>toast.hidden=true,2200)
    }
    if(t.id==='empty'){ordine.extra={};ordine.panini=[];ordine.form={nome:"",modo:"ritiro",via:"",note:""};mostraPasso('ordine',true)}
    if(t.id==='random'){
      stato.aggiunte=GRUPPI.slice(0,4).map(g=>g.voci[Math.floor(Math.random()*g.voci.length)].chiave);
      stato.aParte={};ultimoNuovo=3;disegna();mostraPasso('aggiunte',true)
    }
    if(t.id==='share'){
      const u=new URL('menu.html',location.href);u.hash='ricetta='+encodeURIComponent(JSON.stringify(stato));
      try{await navigator.clipboard.writeText(u.href);t.textContent='Link copiato'}catch{prompt('Copia il link della ricetta',u.href)}
    }
  });
  document.body.insertAdjacentHTML('beforeend','<div id="toast" role="status" hidden></div>');
  comandi.addEventListener('input',e=>{if(e.target.id==='nickname')stato.titolo=e.target.value});
  const dropZone=dialogo.querySelector('.gioco__scena');
  let dragged;
  comandi.addEventListener('dragstart',e=>{dragged=e.target.closest('[data-voce]');if(dragged)e.dataTransfer.setData('text/plain',dragged.textContent)});
  dropZone.ondragover=e=>{if(dragged)e.preventDefault()};
  dropZone.ondrop=e=>{e.preventDefault();dragged?.click();dragged=null};
  if(location.hash.startsWith('#ricetta=')){
    try{const r=recipe(JSON.parse(decodeURIComponent(location.hash.slice(9))));if(r){stato=r;apri({currentTarget:null})}}catch{}
  }

  // Link diretto al gioco (es. dalla bio di Instagram): .../#crea-panino
  if (location.hash === "#crea-panino") {
    var promo = $("crea-panino");
    setTimeout(function () { apri({ currentTarget: promo ? promo.querySelector("[data-apri-gioco]") : null }); }, 300);
  }
})();
