/* =====================================================================
   FACCIO'S BAR — pagina modello di un drink (drink-scheda.html?d=<id>)
   ---------------------------------------------------------------------
   1) Trova il drink in dati/drink.js tramite l'id nell'indirizzo.
   2) Scrive la pagina: titolo, prezzo, descrizione, ricetta, varianti.
   3) Dà alla pagina il colore del drink (variabili --drink).
   4) Costruisce il bicchiere e lo riempie un ingrediente alla volta,
      nell'ordine della ricetta: ghiaccio → liquidi → guarnizione.

   DUE MODI DI DISEGNARE IL BICCHIERE
   - Con le FOTO (dati/bicchieri.js): bicchiere, cubetti e fetta sono
     immagini vere; il liquido è colorato dal codice dentro la coppa.
   - Con il DISEGNO a matita (vettoriale): se le foto mancano o non si
     caricano. Così la pagina funziona sempre.
   Le foto su fondo nero diventano trasparenti con un filtro: il nero
   sparisce, il vetro e il ghiaccio restano come riflessi di luce.

   Con "riduci movimento" si vede subito il bicchiere già pronto.
   Con ?calibra=1 nell'indirizzo si vede lo "stampo" del liquido in rosso
   e, cliccando sulla foto, le coordinate in pixel (per dati/bicchieri.js).
   Nessuna libreria: SVG + Web Animations API del browser.
   ===================================================================== */
(function () {
  "use strict";

  var D = window.DRINK || { categorie: [] };
  var NS = "http://www.w3.org/2000/svg";
  var riduciMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  var parametri = new URLSearchParams(location.search);

  /* ---------- Aiuti ---------- */
  function $(id) { return document.getElementById(id); }
  // Protegge il testo ed evidenzia in giallo i [DA INSERIRE] / [DA VERIFICARE]
  function testo(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
      .replace(/\[(DA [^\]]*)\]/g, '<span class="da-inserire">[$1]</span>');
  }
  function pulito(s) { return String(s || "").replace(/\s*\[DA [^\]]*\]/g, ""); } // senza segnaposto
  function euro(p) {
    if (typeof p !== "number") return '<span class="da-inserire">€ ?</span>';
    return (p % 1 === 0 ? String(p) : p.toFixed(2).replace(".", ",")) + " €";
  }
  function el(nome, attributi, padre) {
    var e = document.createElementNS(NS, nome);
    Object.keys(attributi || {}).forEach(function (k) { e.setAttribute(k, attributi[k]); });
    if (padre) padre.appendChild(e);
    return e;
  }
  function attendi(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function rgb(hex) {
    var h = String(hex || "#cccccc").replace("#", "");
    if (h.length === 3) h = h.replace(/(.)/g, "$1$1");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function inHex(c) { return "#" + c.map(function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); }).join(""); }
  // Colore del liquido: media dei colori pesata sulle parti versate finora.
  // Un colore intenso (il bitter) "tinge" più di uno chiaro (prosecco, seltz),
  // come succede davvero: il peso cresce con l'intensità del colore.
  function miscela(liquidi) {
    var tot = 0, somma = [0, 0, 0];
    liquidi.forEach(function (l) {
      var c = rgb(l.colore);
      var intensita = (Math.max.apply(null, c) - Math.min.apply(null, c)) / 255;
      var p = (l.parti || 1) * (0.03 + Math.pow(intensita, 1.5));
      tot += p; somma = somma.map(function (v, i) { return v + c[i] * p; });
    });
    return tot ? inHex(somma.map(function (v) { return v / tot; })) : "#cccccc";
  }
  // Testo chiaro o scuro sopra il colore del drink (per i bottoni)
  function testoSopra(hex) {
    var c = rgb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    var lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    return lum > 0.18 ? "#15110d" : "#fffaf2";
  }
  // Carica una foto e ne restituisce le misure (o null se manca / non si carica)
  function carica(src) {
    return new Promise(function (ok) {
      if (!src) { ok(null); return; }
      var img = new Image();
      img.onload = function () { ok({ src: src, w: img.naturalWidth, h: img.naturalHeight, img: img }); };
      img.onerror = function () { ok(null); };
      img.src = src;
    });
  }

  /* Ritaglio preciso della fetta: confronta la foto finale con quella senza
     fetta. Dove sono molto diverse c'è l'arancia → quella è la maschera della
     fetta. Restituisce, per il quadrato attorno al cerchio [x, y, raggio]
     (in pixel della foto originale, larga "larg"):
       maschera = immagine bianco/nero della sola fetta
       toppa    = la foto finale, con al posto della fetta la foto senza fetta
     Se il browser non lo permette (es. pagina aperta da file) → null. */
  function ritagliaFetta(fin, senza, cerchio, larg) {
    try {
      var k = fin.w / larg;                                   // foto alleggerita / originale
      var m = 8, x0 = cerchio[0] - cerchio[2] - m, y0 = cerchio[1] - cerchio[2] - m, lato = 2 * (cerchio[2] + m);
      var n = Math.round(lato * k);
      function pixel(img) {
        var c = document.createElement("canvas"); c.width = n; c.height = n;
        var g = c.getContext("2d");
        g.drawImage(img, x0 * k, y0 * k, lato * k, lato * k, 0, 0, n, n);
        return g.getImageData(0, 0, n, n);
      }
      var A = pixel(fin.img);
      // la foto senza fetta può avere 1px di differenza in altezza: la porto alla misura della finale
      var tmp = document.createElement("canvas"); tmp.width = fin.w; tmp.height = fin.h;
      tmp.getContext("2d").drawImage(senza.img, 0, 0, fin.w, fin.h);
      var Bd = pixel(tmp);
      var N = n * n, d = new Float32Array(N), cx = (cerchio[0] - x0) * k, cy = (cerchio[1] - y0) * k, r = cerchio[2] * k;
      for (var i = 0; i < N; i++) {
        var p = i * 4, dx = (i % n) - cx, dy = Math.floor(i / n) - cy;
        if (dx * dx + dy * dy > r * r) continue;
        var v = (Math.abs(A.data[p] - Bd.data[p]) + Math.abs(A.data[p + 1] - Bd.data[p + 1]) + Math.abs(A.data[p + 2] - Bd.data[p + 2])) / 3;
        d[i] = Math.min(1, Math.max(0, (v - 30) / 40));
      }
      // sfoca e soglia: spariscono le righe sottili (ghiaccio e riflessi rifatti), resta la fetta piena
      function sfoca(src, rr) {
        var out = new Float32Array(N), tmpA = new Float32Array(N), x, y, s, c2;
        for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
          s = 0; c2 = 0;
          for (var a = -rr; a <= rr; a++) { var xx = x + a; if (xx >= 0 && xx < n) { s += src[y * n + xx]; c2++; } }
          tmpA[y * n + x] = s / c2;
        }
        for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
          s = 0; c2 = 0;
          for (var b = -rr; b <= rr; b++) { var yy = y + b; if (yy >= 0 && yy < n) { s += tmpA[yy * n + x]; c2++; } }
          out[y * n + x] = s / c2;
        }
        return out;
      }
      function soglia(src, a, b) {
        var out = new Float32Array(N);
        for (var i = 0; i < N; i++) { var t = Math.min(1, Math.max(0, (src[i] - a) / (b - a))); out[i] = t * t * (3 - 2 * t); }
        return out;
      }
      var raggio = Math.max(2, Math.round(5 * k));
      var piena = soglia(sfoca(d, raggio), 0.4, 0.6);                 // la fetta, senza rumore
      var fetta = sfoca(piena, Math.max(1, Math.round(1.5 * k)));     // bordo morbido
      var larga = soglia(sfoca(piena, raggio), 0.02, 0.3);            // un po' più grande: lì sotto la toppa
      var cm = document.createElement("canvas"); cm.width = n; cm.height = n;
      var ct = document.createElement("canvas"); ct.width = n; ct.height = n;
      var M = cm.getContext("2d").createImageData(n, n), T = ct.getContext("2d").createImageData(n, n);
      for (i = 0; i < N; i++) {
        p = i * 4; var f = Math.round(fetta[i] * 255), w = larga[i];
        M.data[p] = M.data[p + 1] = M.data[p + 2] = f; M.data[p + 3] = 255;
        for (var ch = 0; ch < 3; ch++) T.data[p + ch] = A.data[p + ch] * (1 - w) + Bd.data[p + ch] * w;
        T.data[p + 3] = 255;
      }
      cm.getContext("2d").putImageData(M, 0, 0);
      ct.getContext("2d").putImageData(T, 0, 0);
      return { x: x0, y: y0, lato: lato, maschera: cm.toDataURL(), toppa: ct.toDataURL("image/jpeg", 0.92) };
    } catch (e) { return null; }
  }

  /* ---------- 1) Quale drink? ---------- */
  var id = parametri.get("d");
  var trovato = null;
  D.categorie.forEach(function (c) {
    (c.drink || []).forEach(function (d) { if (d.id && d.id === id && d.scheda) trovato = { d: d, c: c }; });
  });

  var box = $("scheda");
  if (!trovato) {
    box.innerHTML = '<p class="occhiello">Carta dei drink</p><h1>Drink non trovato</h1>' +
      '<p class="intro">Questo drink non ha ancora una scheda. Guardalo nella carta completa.</p>' +
      '<div class="bottoni"><a class="bottone bottone--primario" href="drink.html">Vai alla carta dei drink</a></div>';
    document.querySelector(".scheda-drink__scena").hidden = true;
    return;
  }

  var drink = trovato.d, S = drink.scheda;
  var ingredienti = S.ingredienti || [];
  var liquidi = ingredienti.filter(function (i) { return typeof i.parti === "number"; });
  var totaleParti = liquidi.reduce(function (s, l) { return s + l.parti; }, 0) || 1;
  var formeGuarnizioni = ingredienti.filter(function (i) { return i.tipo === "guarnizione"; }).map(function (i) { return i.forma; });

  /* ---------- 2) Titolo, descrizione per Google ---------- */
  document.title = pulito(drink.nome) + " · Drink · Faccio's Bar Sommacampagna";
  var meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", pulito(drink.nome) + " al Faccio's Bar di Sommacampagna: " + pulito(S.storia).slice(0, 140));

  /* ---------- 3) Il colore del drink diventa il tema ---------- */
  var principale = $("contenuto");
  var c = rgb(S.colore);
  principale.style.setProperty("--drink", S.colore || "#e0a84f");
  principale.style.setProperty("--drink-testo", testoSopra(S.colore || "#e0a84f"));
  principale.style.setProperty("--drink-velo", "rgba(" + c.join(",") + ", .22)");
  principale.style.setProperty("--drink-linea", "rgba(" + c.join(",") + ", .45)");

  /* ---------- La pagina ---------- */
  function parti(n) { return n + (n === 1 ? " parte" : " parti"); }
  box.innerHTML =
    '<a class="link-freccia scheda-drink__torna" href="drink.html#cat-' + testo(trovato.c.id) + '"><span aria-hidden="true">←</span> Carta dei drink</a>' +
    '<p class="occhiello">' + testo(trovato.c.nome) + "</p>" +
    '<div class="scheda-drink__titolo"><h1>' + testo(drink.nome) + '</h1><span class="prezzo">' + euro(drink.prezzo) + "</span></div>" +
    (S.storia ? '<p class="intro">' + testo(S.storia) + "</p>" : "") +
    '<h2 class="scheda-drink__sottotitolo">La ricetta</h2>' +
    '<ol class="ricetta" id="ricetta">' + ingredienti.map(function (i, n) {
      var dose = typeof i.parti === "number" ? parti(i.parti) : (i.tipo === "ghiaccio" ? "a volontà" : "per guarnire");
      var pallino = i.colore ? ' style="--colore:' + testo(i.colore) + '"' : "";
      return '<li data-passo="' + n + '"><span class="ricetta__pallino ricetta__pallino--' + testo(i.tipo || "liquido") + '"' + pallino + ' aria-hidden="true"></span>' +
        '<span class="ricetta__nome">' + testo(i.nome) + '</span><span class="ricetta__dose">' + dose + "</span></li>";
    }).join("") + "</ol>" +
    (S.comeSiServe ? '<h2 class="scheda-drink__sottotitolo">Come si serve</h2><p>' + testo(S.comeSiServe) + "</p>" : "") +
    (S.varianti && S.varianti.length ? '<h2 class="scheda-drink__sottotitolo">Le varianti</h2><ul class="varianti">' + S.varianti.map(function (v) {
      return "<li><strong>" + testo(v.nome) + "</strong><span>" + testo(v.testo) + "</span></li>";
    }).join("") + "</ul>" : "") +
    '<div class="bottoni"><a class="bottone bottone--primario" href="drink.html">Tutta la carta dei drink</a>' +
    '<a class="bottone bottone--secondario" data-tel href="index.html#orari">Chiama</a></div>';

  // Il bottone "Chiama" è stato appena creato: gli diamo il numero
  var tel = (window.LOCALE || {}).telefono;
  if (tel) Array.prototype.forEach.call(box.querySelectorAll("[data-tel]"), function (a) { a.href = "tel:" + tel; });

  $("bicchiere-descrizione").textContent = "Immagine di un bicchiere di " + pulito(drink.nome) + " che si riempie: " +
    ingredienti.map(function (i) { return pulito(i.nome); }).join(", ") + ".";

  /* ---------- 4) Il bicchiere ---------- */
  // Il disegno a matita: "calice" (da vino) e "tumbler" (basso). fondo = dove
  // poggia il liquido, pieno = livello massimo, bordo = punto per la guarnizione
  var FORME = {
    calice: {
      coppa: "M58 36 C54 118 78 178 120 182 C162 178 186 118 182 36",
      fondo: 180, pieno: 60, bordo: [178, 38],
      stelo: true,
      cubetti: [[100, 150, -12], [134, 152, 10], [116, 122, 4], [92, 116, -6], [142, 118, 14]]
    },
    tumbler: {
      coppa: "M66 110 L72 286 Q72 292 78 292 L162 292 Q168 292 168 286 L174 110",
      fondo: 280, pieno: 128, bordo: [170, 112],
      stelo: false,
      cubetti: [[98, 256, -10], [136, 258, 8], [116, 226, 4], [96, 200, -4], [140, 204, 12]]
    }
  };
  var tipoBicchiere = FORME[S.bicchiere] ? S.bicchiere : "calice";
  var svg = $("bicchiere");

  // Prima si caricano le foto; quelle che mancano vengono sostituite dal disegno
  var B = (window.BICCHIERI || {})[tipoBicchiere] || {};
  var fotoGhiaccio = (window.GHIACCIO || []).slice(0, 5);
  var fotoGuarn = window.GUARNIZIONI || {};
  var fotoDrink = S.foto || {};                     // schizzo e foto finale del drink (facoltative)
  Promise.all([
    carica(B.foto),
    Promise.all(fotoGhiaccio.map(carica)),
    Promise.all(formeGuarnizioni.map(function (f) { return carica(fotoGuarn[f]); })),
    carica(fotoDrink.schizzo),
    carica(fotoDrink.finale),
    carica(fotoDrink.senzaFetta)
  ]).then(function (r) {
    var bicchiereOk = r[0] && B.interno && B.fondo && B.pieno;
    costruisci({
      bicchiere: bicchiereOk ? r[0] : null,
      soloCalibra: !bicchiereOk && r[0] && parametri.get("calibra") ? r[0] : null,
      ghiaccio: r[1].filter(Boolean),
      guarnizioni: r[2],
      schizzo: r[3],
      finale: r[4],
      senzaFetta: r[5]
    });
  });

  function costruisci(foto) {
    // Senza la foto del bicchiere tutto resta disegnato: foto e matita insieme stonano
    if (!foto.bicchiere) { foto.ghiaccio = []; foto.guarnizioni = []; foto.schizzo = null; foto.finale = null; }
    var F = Object.assign({}, FORME[tipoBicchiere]);
    var defs = el("defs", {}, svg);

    // Misura una forma (in qualunque scala) senza mostrarla
    function misura(d) {
      var p = el("path", { d: d, fill: "none" }, svg);
      var b = p.getBBox(); svg.removeChild(p);
      return { x: b.x, y: b.y, w: b.width, h: b.height };
    }
    var coppaDisegno = misura(F.coppa + " Z");     // la coppa del disegno a matita
    var coppa = coppaDisegno;                      // la coppa che useremo davvero
    var cielo = 0;                                 // da dove cadono le cose

    /* --- Le foto si allineano alla coppa del disegno: stessa larghezza e
           stessa posizione, così tutto il resto (livelli, cubetti, getto)
           funziona uguale con le foto e con il disegno --- */
    var fotoB = foto.bicchiere || foto.soloCalibra, scala = 1, tx = 0, ty = 0;
    if (fotoB) {
      var largh = B.larghezza || fotoB.w, alt = B.altezza || fotoB.h;
      var interno = B.interno ? misura(B.interno) : { x: largh * 0.3, y: alt * 0.15, w: largh * 0.4, h: alt * 0.35 };
      scala = coppaDisegno.w / interno.w;
      tx = coppaDisegno.x - interno.x * scala;
      ty = coppaDisegno.y - interno.y * scala;
      var inV = function (x, y) { return [tx + x * scala, ty + y * scala]; };
      coppa = { x: coppaDisegno.x, y: coppaDisegno.y, w: interno.w * scala, h: interno.h * scala };
      if (B.fondo) F.fondo = inV(0, B.fondo)[1];
      if (B.pieno) F.pieno = inV(0, B.pieno)[1];
      if (B.bordo && B.bordo[0]) F.bordo = inV(B.bordo[0], B.bordo[1]);
      // Inquadratura: in alto e in basso quella di dati/bicchieri.js (se c'è),
      // altrimenti tutta la foto; larga 1,9 volte la coppa
      var fascia = B.inquadratura || [0, alt];
      var ya = inV(0, fascia[0])[1], yb = inV(0, fascia[1])[1];
      var xa = coppa.x + coppa.w / 2 - coppa.w * 0.95;
      svg.setAttribute("viewBox", [xa, ya, coppa.w * 1.9, yb - ya].map(function (v) { return v.toFixed(1); }).join(" "));
      svg.classList.add("bicchiere--foto");
      cielo = ya;
      // Il filtro che toglie il nero: la luminosità diventa trasparenza
      var filtro = el("filter", { id: "togli-nero", "color-interpolation-filters": "sRGB" }, defs);
      el("feColorMatrix", { type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .42 .82 .16 0 -.05" }, filtro);
      // Per le foto A COLORI su nero (schizzo, drink finito): il nero sparisce,
      // i colori restano pieni
      var filtroColore = el("filter", { id: "togli-nero-colore", "color-interpolation-filters": "sRGB" }, defs);
      el("feColorMatrix", { type: "matrix", values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  1.6 2.4 1 0 -.12" }, filtroColore);
    }
    var centro = coppa.x + coppa.w / 2;
    var altezza = F.fondo - F.pieno;
    var dallaCoppa = function (p) {                // posizione del disegno → posizione nella coppa vera
      return [coppa.x + (p[0] - coppaDisegno.x) / coppaDisegno.w * coppa.w,
              coppa.y + (p[1] - coppaDisegno.y) / coppaDisegno.h * coppa.h, p[2]];
    };
    var unita = coppa.w / coppaDisegno.w;          // 1 se la coppa è uguale al disegno

    // Lo "stampo" del liquido
    var clip = el("clipPath", { id: "dentro-bicchiere" }, defs);
    if (foto.bicchiere) el("path", { d: B.interno, transform: "translate(" + tx + " " + ty + ") scale(" + scala + ")" }, clip);
    else el("path", { d: F.coppa + " Z" }, clip);

    if (!foto.bicchiere) {
      var riflesso = el("linearGradient", { id: "riflesso-vetro", x1: "0", x2: "1" }, defs);
      el("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": ".22" }, riflesso);
      el("stop", { offset: ".25", "stop-color": "#fff", "stop-opacity": ".04" }, riflesso);
      el("stop", { offset: ".8", "stop-color": "#fff", "stop-opacity": "0" }, riflesso);
      el("stop", { offset: "1", "stop-color": "#fff", "stop-opacity": ".12" }, riflesso);
      // Ombra sul bancone e vetro "dietro"
      el("ellipse", { cx: 120, cy: 300, rx: 70, ry: 8, class: "bicchiere__ombra" }, svg);
      el("path", { d: F.coppa + " Z", class: "bicchiere__fondo-vetro" }, svg);
    }

    // Il ghiaccio: nel disegno resta sotto il liquido; in foto sta sopra
    // (il filtro lo rende trasparente, così il colore del drink si vede attraverso)
    function creaGhiaccio() {
      var gruppo = el("g", { class: "bicchiere__ghiaccio" }, svg);
      return F.cubetti.map(function (p, k) {
        var pos = dallaCoppa(p);
        var g = el("g", { class: "cubetto" }, gruppo);
        if (foto.ghiaccio.length) {
          var img = foto.ghiaccio[k % foto.ghiaccio.length], lato = 46 * unita;
          el("image", { href: img.src, x: -lato / 2, y: -lato / 2, width: lato, height: lato, filter: "url(#togli-nero)", class: "cubetto__foto" }, g);
        } else {
          el("rect", { x: -15 * unita, y: -15 * unita, width: 30 * unita, height: 30 * unita, rx: 6 * unita }, g);
          el("path", { d: "M" + (-9 * unita) + " " + (-9 * unita) + " L" + (2 * unita) + " " + (-9 * unita), class: "cubetto__luce" }, g);
        }
        g.style.opacity = 0;
        g.dataset.x = pos[0]; g.dataset.y = pos[1]; g.dataset.r = pos[2];
        return g;
      });
    }
    if (foto.ghiaccio.length && !defs.querySelector("#togli-nero")) {
      var filtroG = el("filter", { id: "togli-nero", "color-interpolation-filters": "sRGB" }, defs);
      el("feColorMatrix", { type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .42 .82 .16 0 -.05" }, filtroG);
    }
    var cubetti = foto.bicchiere ? null : creaGhiaccio();

    // Il liquido: un rettangolo dentro lo stampo, che sale con translateY
    var dentro = el("g", { "clip-path": "url(#dentro-bicchiere)" }, svg);
    var liquido = el("g", { class: "bicchiere__liquido" }, dentro);
    var corpo = el("rect", { x: coppa.x - 20, y: F.pieno, width: coppa.w + 40, height: altezza + 40 }, liquido);
    el("rect", { x: coppa.x - 20, y: F.pieno, width: coppa.w + 40, height: 3 * unita, class: "bicchiere__superficie" }, liquido);
    if (foto.bicchiere) {
      // In foto: un po' di profondità, più scuro in basso e sui lati
      var ombraLiq = el("linearGradient", { id: "profondita", x1: "0", x2: "0", y1: "0", y2: "1" }, defs);
      el("stop", { offset: "0", "stop-color": "#fff", "stop-opacity": ".18" }, ombraLiq);
      el("stop", { offset: ".35", "stop-color": "#000", "stop-opacity": "0" }, ombraLiq);
      el("stop", { offset: "1", "stop-color": "#000", "stop-opacity": ".35" }, ombraLiq);
      el("rect", { x: coppa.x - 20, y: F.pieno, width: coppa.w + 40, height: altezza + 40, fill: "url(#profondita)" }, liquido);
    }
    var bollicine = el("g", { class: "bicchiere__bollicine" }, dentro);

    /* --- I PEZZI RITAGLIATI DALLA FOTO DEL DRINK FINITO ---------------------
       La foto finale viene divisa in 4 parti con delle maschere (in pixel
       della foto): la FETTA (un cerchio), lo SCHIZZO sopra il bordo, il
       LIQUIDO dentro la coppa e il VETRO (tutto il resto). Messi insieme
       ridanno la foto identica: così, quando il drink si è composto, è già
       la foto vera, senza nessuna dissolvenza da vedere. */
    var strati = null;
    function creaStrati() {
      var W = B.larghezza || foto.bicchiere.w, H = B.altezza || foto.bicchiere.h;
      var fc = fotoDrink.fetta, bordoY = B.bordo[1], cima = interno.y;
      var nascosto = "#000", visibile = "#fff";
      function maschera(id, forme) {
        var m = el("mask", { id: id, maskUnits: "userSpaceOnUse", x: -W, y: -H, width: W * 3, height: H * 3 }, defs);
        forme.forEach(function (f) { el(f[0], f[1], m); });
        return m;
      }
      function cerchio(colore) { return ["circle", { cx: fc[0], cy: fc[1], r: fc[2], fill: colore }]; }
      var sfuma = el("linearGradient", { id: "sfuma-livello", x1: "0", x2: "0", y1: "0", y2: "1" }, defs);
      el("stop", { offset: "0", "stop-color": "#000", "stop-opacity": "1" }, sfuma);
      el("stop", { offset: "1", "stop-color": "#000", "stop-opacity": "0" }, sfuma);

      // la fetta: ritagliata precisa (solo l'arancia) se c'è la foto senza fetta
      var rit = foto.senzaFetta ? ritagliaFetta(foto.finale, foto.senzaFetta, fc, W) : null;
      maschera("m-fetta", [rit
        ? ["image", { href: rit.maschera, x: rit.x, y: rit.y, width: rit.lato, height: rit.lato, preserveAspectRatio: "none" }]
        : cerchio(visibile)]);
      maschera("m-sopra", [["rect", { x: -W, y: -H, width: W * 3, height: H + bordoY, fill: visibile }], cerchio(nascosto)]);
      var mLiq = maschera("m-liquido", [["path", { d: B.interno, fill: visibile }], cerchio(nascosto)]);
      var copri = el("rect", { x: -W, y: -H, width: W * 3, height: H * 2, fill: nascosto }, mLiq);   // la parte ancora "vuota"
      var orlo = el("rect", { x: -W, y: H, width: W * 3, height: 28, fill: "url(#sfuma-livello)" }, mLiq);  // bordo morbido del livello
      maschera("m-vetro", [["rect", { x: -W, y: -H, width: W * 3, height: H * 3, fill: visibile }],
        ["path", { d: B.interno, fill: nascosto }], cerchio(nascosto),
        ["rect", { x: -W, y: -H, width: W * 3, height: H + bordoY, fill: nascosto }]]);

      // TOPPA: sotto la fetta la foto finale avrebbe un "buco" finché la fetta
      // non si posa. Lo riempie la foto finale con, solo al posto dell'arancia,
      // la foto senza fetta (così attorno è identica e non si vede il cambio).
      // È divisa negli stessi strati (liquido / vetro / sopra il bordo).
      var toppa = null, copriT = null, orloT = null;
      if (foto.senzaFetta) {
        var taglio = el("clipPath", { id: "c-fetta" }, defs);
        el("circle", { cx: fc[0], cy: fc[1], r: fc[2] }, taglio);
        var mtl = maschera("t-liquido", [["path", { d: B.interno, fill: visibile }]]);
        copriT = el("rect", { x: -W, y: -H, width: W * 3, height: H * 2, fill: nascosto }, mtl);
        orloT = el("rect", { x: -W, y: H, width: W * 3, height: 28, fill: "url(#sfuma-livello)" }, mtl);
        maschera("t-vetro", [["rect", { x: -W, y: -H, width: W * 3, height: H * 3, fill: visibile }],
          ["path", { d: B.interno, fill: nascosto }],
          ["rect", { x: -W, y: -H, width: W * 3, height: H + bordoY, fill: nascosto }]]);
        maschera("t-sopra", [["rect", { x: -W, y: -H, width: W * 3, height: H + bordoY, fill: visibile }]]);
      }
      function strato(idMaschera, src) {
        var g = el("g", { transform: "translate(" + tx + " " + ty + ") scale(" + scala + ")" }, svg);
        var att = { href: src || foto.finale.src, x: 0, y: 0, width: W, height: H, preserveAspectRatio: "none",
          filter: "url(#togli-nero-colore)", mask: "url(#" + idMaschera + ")" };
        if (src && rit) { att.href = rit.toppa; att.x = rit.x; att.y = rit.y; att.width = rit.lato; att.height = rit.lato; }
        if (src) att["clip-path"] = "url(#c-fetta)";          // la toppa resta dentro il cerchio
        var im = el("image", att, g);
        return { g: g, im: im };
      }
      var liq = strato("m-liquido");
      if (foto.senzaFetta) toppa = { liquido: strato("t-liquido", foto.senzaFetta.src).im };
      // velo colorato sopra il liquido mentre si versa (prosecco più chiaro, ecc.)
      var gTinta = el("g", { transform: "translate(" + tx + " " + ty + ") scale(" + scala + ")" }, svg);
      var tinta = el("rect", { x: 0, y: 0, width: W, height: H, mask: "url(#" + (toppa ? "t-liquido" : "m-liquido") + ")", fill: "#fff" }, gTinta);
      tinta.style.opacity = 0;
      var vet = strato("m-vetro");
      vet.im.style.opacity = 0;
      if (toppa) { toppa.vetro = strato("t-vetro", foto.senzaFetta.src).im; toppa.vetro.style.opacity = 0; }

      var S2 = { W: W, H: H, fc: fc, cima: cima, liquido: liq.im, tinta: tinta, vetro: vet.im, sopra: null, fetta: null, livello: 0 };
      // Livello 0 = vuoto, 1 = la foto finale scoperta tutta
      S2.imposta = function (f) {
        S2.livello = f;
        var alto = cima - 40, y = B.fondo + 28 - f * (B.fondo + 28 - alto);
        [[copri, orlo], [copriT, orloT]].forEach(function (c) {
          if (!c[0]) return;
          c[0].setAttribute("height", Math.max(0, y - 28 + H));
          c[1].setAttribute("y", y - 28);
        });
        vetro.style.opacity = 1 - f;
        vet.im.style.opacity = f;
        if (toppa) toppa.vetro.style.opacity = f;
      };
      // Lo schizzo sopra il bordo (e la sua toppa) compaiono insieme
      S2.mostraSopra = function (o) {
        S2.sopra.style.opacity = o;
        if (toppa) toppa.sopra.style.opacity = o;
      };
      // Questi vanno creati più in alto (sopra lo schizzo che vola)
      S2.completa = function () {
        if (toppa) {
          var ts = strato("t-sopra", foto.senzaFetta.src);
          toppa.sopra = ts.im; toppa.sopra.style.opacity = 0;
        }
        S2.sopra = strato("m-sopra").im;
        S2.sopra.style.opacity = 0;
        S2.fetta = strato("m-fetta").im;
        S2.fetta.style.transformOrigin = fc[0] + "px " + fc[1] + "px";
        S2.fetta.style.opacity = 0;
      };
      S2.toppa = toppa;
      S2.imposta(0);
      return S2;
    }

    var vetro = null;
    if (foto.bicchiere) {
      cubetti = creaGhiaccio();
      // La foto del bicchiere sopra a tutto: riflessi e bordi del vetro veri
      vetro = el("image", { href: foto.bicchiere.src, x: tx, y: ty, width: (B.larghezza || foto.bicchiere.w) * scala, height: (B.altezza || foto.bicchiere.h) * scala,
        preserveAspectRatio: "none", filter: "url(#togli-nero)", class: "bicchiere__foto" }, svg);
      if (foto.finale && fotoDrink.fetta) strati = creaStrati();
    } else {
      if (foto.soloCalibra) {
        el("image", { href: foto.soloCalibra.src, x: tx, y: ty, width: (B.larghezza || foto.soloCalibra.w) * scala, height: (B.altezza || foto.soloCalibra.h) * scala,
          preserveAspectRatio: "none", filter: "url(#togli-nero)", class: "bicchiere__foto" }, svg);
      } else {
        // Vetro "davanti": contorno, riflesso, stelo e base
        el("path", { d: F.coppa + " Z", fill: "url(#riflesso-vetro)", class: "bicchiere__riflesso" }, svg);
        el("path", { d: F.coppa, class: "bicchiere__vetro" }, svg);
        el("line", { x1: F.stelo ? 58 : 66, y1: F.stelo ? 36 : 110, x2: F.stelo ? 182 : 174, y2: F.stelo ? 36 : 110, class: "bicchiere__bordo" }, svg);
        if (F.stelo) {
          el("path", { d: "M114 182 Q120 190 126 182 L124 288 L116 288 Z", class: "bicchiere__stelo" }, svg);
          el("ellipse", { cx: 120, cy: 292, rx: 46, ry: 7, class: "bicchiere__base" }, svg);
        }
      }
    }

    // Lo schizzo di liquido che fluttua nel drink scomposto (foto, facoltativa)
    var schizzo = null;
    if (foto.schizzo) {
      var sw = coppa.w * 1.3, sh = sw * foto.schizzo.h / foto.schizzo.w;
      var gs = el("g", { class: "schizzo" }, svg);
      el("image", { href: foto.schizzo.src, x: -sw / 2, y: -sh / 2, width: sw, height: sh, filter: "url(#togli-nero-colore)" }, gs);
      gs.style.opacity = 0;
      schizzo = gs;
    }
    if (strati) { strati.completa(); dentro.style.display = "none"; }

    // Il getto che cade dall'alto mentre si versa
    var gettoTop = cielo - 20;
    var getto = el("rect", { x: centro - 3.5 * unita, y: gettoTop, width: 7 * unita, height: 10, rx: 3.5 * unita, class: "bicchiere__getto" }, svg);
    getto.style.opacity = 0;

    // La guarnizione (attorno a 0,0): foto se c'è, altrimenti disegno
    function creaGuarnizione(forma, n) {
      var g = el("g", { class: "guarnizione" }, svg);
      var f = foto.guarnizioni[n];
      if (f) {
        var w = coppa.w * 0.5, h = w * f.h / f.w;
        el("image", { href: f.src, x: -w / 2, y: -h / 2, width: w, height: h }, g);
      } else if (forma === "oliva") {
        el("line", { x1: 0, y1: -38, x2: 0, y2: 14, class: "guarnizione__stecco" }, g);
        el("ellipse", { cx: 0, cy: 0, rx: 9, ry: 12, fill: "#7d8b2f" }, g);
        el("circle", { cx: 0, cy: -5, r: 3, fill: "#c0392b" }, g);
      } else {
        var esterno = forma === "limone" ? "#e8c62a" : "#ef8a17";
        var polpa = forma === "limone" ? "#fbe679" : "#ffb54a";
        el("path", { d: "M-26 0 A26 26 0 0 1 26 0 Z", fill: esterno }, g);
        el("path", { d: "M-22 0 A22 22 0 0 1 22 0 Z", fill: "#fff3d6" }, g);
        el("path", { d: "M-20 0 A20 20 0 0 1 20 0 Z", fill: polpa }, g);
        [-60, -30, 0, 30, 60].forEach(function (a) {
          var r = a * Math.PI / 180;
          el("line", { x1: 0, y1: 0, x2: Math.sin(r) * 19, y2: -Math.cos(r) * 19, class: "guarnizione__spicchio" }, g);
        });
      }
      g.style.opacity = 0;
      return g;
    }
    var guarnizioni = formeGuarnizioni.map(creaGuarnizione);
    // Con i pezzi della foto finale la fetta è quella ritagliata dalla foto
    if (strati) { guarnizioni.forEach(function (g) { g.remove(); }); guarnizioni = []; }

    // La foto del drink finito (facoltativa): stessa inquadratura della foto
    // del bicchiere vuoto, compare in dissolvenza quando i pezzi si sono uniti
    var finale = null;
    if (foto.finale && !strati) {
      finale = el("image", { href: foto.finale.src, x: tx, y: ty, width: (B.larghezza || foto.bicchiere.w) * scala, height: (B.altezza || foto.bicchiere.h) * scala,
        preserveAspectRatio: "xMidYMid meet", filter: "url(#togli-nero-colore)", class: "bicchiere__finale" }, svg);
      finale.style.opacity = 0;
    }

    /* --- Calibrazione (?calibra=1): stampo in rosso, livelli, clic = coordinate --- */
    if (parametri.get("calibra") && fotoB) {
      var guida = el("g", { class: "calibra" }, svg);
      if (B.interno) el("path", { d: B.interno, transform: "translate(" + tx + " " + ty + ") scale(" + scala + ")", fill: "rgba(255,0,0,.15)", stroke: "red", "stroke-width": 1, "vector-effect": "non-scaling-stroke" }, guida);
      [F.fondo, F.pieno].forEach(function (y) { el("line", { x1: coppa.x - 30, x2: coppa.x + coppa.w + 30, y1: y, y2: y, stroke: "cyan", "stroke-width": 1, "vector-effect": "non-scaling-stroke" }, guida); });
      el("circle", { cx: F.bordo[0], cy: F.bordo[1], r: 3, fill: "lime" }, guida);
      svg.style.cursor = "crosshair";
      svg.addEventListener("click", function (e) {
        var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
        var v = p.matrixTransform(svg.getScreenCTM().inverse());
        var x = Math.round((v.x - tx) / scala), y = Math.round((v.y - ty) / scala);
        $("didascalia").textContent = "Pixel della foto: x " + x + ", y " + y;
        el("circle", { cx: v.x, cy: v.y, r: 2, fill: "yellow" }, guida);
        console.log("calibra", x, y);
      });
      if (foto.soloCalibra) { $("didascalia").textContent = "Calibrazione: clicca sui bordi interni della coppa"; return; }
    }

    /* ---------- Gli stati dell'animazione ---------- */
    var giro = 0;                                // cambia a ogni "Rifallo": ferma il giro vecchio
    var didascalia = $("didascalia");
    // Ogni step si accende in due posti: nella ricetta e nella striscia sotto
    // il bicchiere (quella si vede su telefono, dove la ricetta è fuori schermo)
    var striscia = $("passi-mobile");
    var passi = Array.prototype.slice.call(document.querySelectorAll("#ricetta li")).map(function (li, n) {
      var ing = ingredienti[n] || {};
      var pill = document.createElement("li");
      pill.textContent = pulito(ing.nome);
      if (ing.colore) pill.style.setProperty("--colore", ing.colore);
      else if (ing.tipo === "guarnizione") pill.style.setProperty("--colore", "#ef8a17");
      if (striscia) striscia.appendChild(pill);
      return {
        classList: {
          add: function () { li.classList.add.apply(li.classList, arguments); pill.classList.add.apply(pill.classList, arguments); },
          remove: function () { li.classList.remove.apply(li.classList, arguments); pill.classList.remove.apply(pill.classList, arguments); }
        }
      };
    });

    function arrivoCubetto(g) { return "translate(" + g.dataset.x + "px," + g.dataset.y + "px) rotate(" + g.dataset.r + "deg)"; }
    function posaCubetto(g) { g.style.opacity = 1; g.style.transform = arrivoCubetto(g); }
    function posaGuarnizione(g, n) {
      g.style.opacity = 1;
      g.style.transform = formeGuarnizioni[n] === "oliva"
        ? "translate(" + (F.bordo[0] - 48 * unita) + "px," + (F.fondo - 34 * unita) + "px) rotate(8deg)"
        : "translate(" + F.bordo[0] + "px," + (F.bordo[1] + 2 * unita) + "px) rotate(-28deg)";
    }
    function livello(f) { return "translateY(" + (altezza * (1 - f)) + "px)"; }

    function azzera() {
      if (videoVersa) videoVersa.ferma();
      if (svg.getAnimations) svg.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
      cubetti.forEach(function (g) { g.style.opacity = 0; g.style.transform = ""; });
      guarnizioni.forEach(function (g) { g.style.opacity = 0; g.style.transform = ""; });
      liquido.style.transition = "none";
      liquido.style.transform = livello(0);
      corpo.style.transition = "none";
      corpo.style.fill = liquidi.length ? liquidi[0].colore : "#ccc";
      getto.style.opacity = 0;
      bollicine.innerHTML = "";
      [dentro, vetro].forEach(function (e) { if (e) { e.style.transform = ""; e.style.opacity = ""; } });
      if (schizzo) { schizzo.style.opacity = 0; schizzo.style.transform = ""; }
      if (finale) finale.style.opacity = 0;
      if (strati) {
        strati.imposta(0);
        strati.tinta.style.opacity = 0;
        strati.mostraSopra(0);
        strati.fetta.style.opacity = 0; strati.fetta.style.transform = "";
      }
      passi.forEach(function (li) { li.classList.remove("attivo", "fatto"); });
      didascalia.textContent = "";
      void svg.getBoundingClientRect();
    }

    function statoFinale() {
      azzera();
      if (strati) {
        // il drink finito è esattamente la foto: tutti i pezzi al loro posto
        strati.imposta(1);
        strati.mostraSopra(1);
        strati.fetta.style.opacity = 1;
        passi.forEach(function (li) { li.classList.add("fatto"); });
        return;
      }
      cubetti.forEach(posaCubetto);
      liquido.style.transform = livello(1);
      corpo.style.fill = miscela(liquidi);
      guarnizioni.forEach(posaGuarnizione);
      passi.forEach(function (li) { li.classList.add("fatto"); });
      didascalia.textContent = "";
    }

    /* --- Aiuti per i pezzi della foto finale --- */
    // Il liquido della foto si scopre dal basso fino al livello "a" (0..1);
    // i cubetti caduti svaniscono man mano: al loro posto restano quelli della foto
    function alLivello(a, durata, mio) {
      var da = strati.livello;
      return new Promise(function (ok) {
        var t0 = performance.now();
        function passo(t) {
          if (mio !== giro) { ok(); return; }
          var p = Math.min(1, (t - t0) / durata), e = 1 - Math.pow(1 - p, 3);
          var f = da + (a - da) * e;
          strati.imposta(f);
          cubetti.forEach(function (g) { if (g.style.opacity !== "0") g.style.opacity = Math.max(0, 1 - f * 1.2); });
          if (p < 1) requestAnimationFrame(passo); else ok();
        }
        requestAnimationFrame(passo);
      });
    }
    // Posizione della fetta ritagliata: x, y nel disegno → spostamento nella foto
    function fettaIn(x, y, r) {
      var fc = strati.fc;
      return "translate(" + ((x - tx) / scala - fc[0]) + "px," + ((y - ty) / scala - fc[1]) + "px) rotate(" + r + "deg)";
    }
    function fettaAlPosto(r) { return "translate(0px,0px) rotate(" + (r || 0) + "deg)"; }
    async function posaFetta(da, durata, ritardo) {
      strati.fetta.style.opacity = 1;
      strati.fetta.style.transform = fettaAlPosto(0);
      await strati.fetta.animate([
        { transform: da },
        { transform: fettaAlPosto(0), offset: 0.8, easing: "ease-out" },
        { transform: fettaAlPosto(6), offset: 0.9 },
        { transform: fettaAlPosto(0) }
      ], { duration: durata, delay: ritardo || 0, easing: "cubic-bezier(.5,0,.9,.6)", fill: "backwards" }).finished.catch(function () {});
    }
    // Lo schizzo sopra il bordo "esplode" fuori dal drink
    function schizzaFuori() {
      strati.mostraSopra(1);
      var pezziSopra = [strati.sopra].concat(strati.toppa ? [strati.toppa.sopra] : []);
      return Promise.all(pezziSopra.map(function (e) {
        return e.animate([
          { opacity: 0, transform: "translateY(" + (40) + "px)" },
          { opacity: 1, transform: "translateY(0px)" }
        ], { duration: 380, easing: "cubic-bezier(.2,.9,.3,1)" }).finished;
      })).catch(function () {});
    }

    function avviaBollicine() {
      if (strati || bollicine.childNodes.length) return;
      for (var i = 0; i < 14; i++) {
        var b = el("circle", { cx: centro + (Math.random() - 0.5) * coppa.w * 0.58, cy: F.fondo - 6 * unita, r: (1.2 + Math.random() * 1.8) * unita, class: "bollicina" }, bollicine);
        var salita = -(altezza - 20 * unita) * (0.55 + Math.random() * 0.45);
        b.animate(
          [{ transform: "translateY(0)", opacity: 0 }, { opacity: 0.85, offset: 0.15 }, { transform: "translateY(" + salita + "px)", opacity: 0 }],
          { duration: 1400 + Math.random() * 1400, delay: Math.random() * 1600, iterations: 6, easing: "ease-in" }
        );
      }
    }

    async function prepara() {
      var mio = ++giro;
      azzera();
      var versati = [];
      await attendi(400);
      for (var n = 0; n < ingredienti.length; n++) {
        if (mio !== giro) return;
        var ing = ingredienti[n], li = passi[n];
        if (li) li.classList.add("attivo");
        didascalia.textContent = pulito(ing.nome) + (typeof ing.parti === "number" ? " · " + parti(ing.parti) : "");

        if (ing.tipo === "ghiaccio") {
          // I cubetti cadono uno alla volta, con un piccolo rimbalzo
          var cadute = cubetti.map(function (g, k) {
            var arrivo = arrivoCubetto(g);
            g.style.opacity = 1;
            g.style.transform = arrivo;
            return g.animate([
              { transform: "translate(" + g.dataset.x + "px," + (cielo - 60) + "px) rotate(" + (g.dataset.r * 4) + "deg)", opacity: 1 },
              { transform: arrivo, offset: 0.7, easing: "ease-out" },
              { transform: "translate(" + g.dataset.x + "px," + (g.dataset.y - 8 * unita) + "px) rotate(" + g.dataset.r + "deg)", offset: 0.85, easing: "ease-in" },
              { transform: arrivo }
            ], { duration: 620, delay: k * 170, easing: "cubic-bezier(.5,0,1,1)", fill: "backwards" }).finished;
          });
          await Promise.all(cadute).catch(function () {});

        } else if (typeof ing.parti === "number") {
          // Si versa: il getto scende, il liquido sale e cambia colore
          versati.push(ing);
          var fino = versati.reduce(function (s, l) { return s + l.parti; }, 0) / totaleParti;
          getto.style.fill = ing.colore;
          getto.style.opacity = 1;
          var gettoGiu = getto.animate([
            { transform: "scaleY(0)" }, { transform: "scaleY(" + ((F.fondo - 30 * unita - gettoTop) / 10) + ")" }
          ], { duration: 260, easing: "ease-in", fill: "forwards" });
          await gettoGiu.finished.catch(function () {});
          if (mio !== giro) return;
          var durata = 500 + ing.parti * 320;
          if (strati) {
            // il liquido vero della foto sale; un velo del colore versato finora
            // lo "tinge" e sparisce del tutto all'ultimo ingrediente
            strati.tinta.style.transition = "opacity " + durata + "ms ease, fill " + durata + "ms ease";
            strati.tinta.style.fill = miscela(versati);
            strati.tinta.style.opacity = fino >= 0.999 ? 0 : 0.7 * (1 - fino * 0.6);
            await alLivello(fino, durata, mio);
          } else {
            liquido.style.transition = "transform " + durata + "ms cubic-bezier(.3,.6,.4,1)";
            corpo.style.transition = "fill " + durata + "ms ease";
            liquido.style.transform = livello(fino);
            corpo.style.fill = miscela(versati);
            if (ing.bollicine) avviaBollicine();
            await attendi(durata);
          }
          if (mio !== giro) return;
          await getto.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" }).finished.catch(function () {});
          getto.getAnimations().forEach(function (a) { a.cancel(); });
          getto.style.opacity = 0;

        } else if (ing.tipo === "guarnizione") {
          // La guarnizione cade dall'alto e si posa sul bordo
          if (strati) {
            await Promise.all([schizzaFuori(), posaFetta(fettaIn(F.bordo[0] - 30 * unita, cielo - 70, -160), 800)]);
            if (mio !== giro) return;
            if (li) { li.classList.remove("attivo"); li.classList.add("fatto"); }
            await attendi(220);
            continue;
          }
          var k = ingredienti.slice(0, n).filter(function (i) { return i.tipo === "guarnizione"; }).length;
          var g = guarnizioni[k];
          posaGuarnizione(g, k);
          var fine = g.style.transform;
          await g.animate([
            { transform: "translate(" + (F.bordo[0] - 30 * unita) + "px," + (cielo - 70) + "px) rotate(-160deg)" },
            { transform: fine, offset: 0.75, easing: "ease-out" },
            { transform: fine.replace(/rotate\(([-\d.]+)deg\)/, function (m, a) { return "rotate(" + (+a + 8) + "deg)"; }), offset: 0.88 },
            { transform: fine }
          ], { duration: 800, easing: "cubic-bezier(.45,0,.9,.6)" }).finished.catch(function () {});
        }

        if (mio !== giro) return;
        if (li) { li.classList.remove("attivo"); li.classList.add("fatto"); }
        await attendi(220);
      }
      if (mio !== giro) return;
      if (strati && strati.sopra.style.opacity !== "1") await schizzaFuori();
      await mostraFinale();
      if (mio === giro) didascalia.textContent = "Pronto. Salute!";
    }

    // La foto del drink finito compare in dissolvenza e i pezzi spariscono
    // (se no si vedrebbero due fette e il ghiaccio attraverso il liquido)
    function pezzi() { return cubetti.concat(guarnizioni, [dentro, vetro]).filter(Boolean); }
    async function mostraFinale(subito) {
      if (!finale) return;
      finale.style.opacity = 1;
      pezzi().forEach(function (e) {
        if (!subito) e.animate([{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: 700, easing: "ease" });
        e.style.opacity = 0;
      });
      if (subito) return;
      await finale.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease" }).finished.catch(function () {});
    }

    /* ---------- Il drink SCOMPOSTO che si compone (solo con le foto) ----------
       I pezzi fluttuano uno sopra l'altro (guarnizione, schizzo, ghiaccio) con
       il bicchiere più in basso; poi il bicchiere sale, il ghiaccio ci cade
       dentro, lo schizzo diventa il drink e la fetta si posa sul bordo. */
    async function componi() {
      var mio = ++giro;
      azzera();
      var bordo = F.bordo[1], cw = coppa.w, giu = cw * 0.35;
      var yGhiaccio = bordo + cw * 0.16, ySchizzo = bordo - cw * 0.2, yGuarn = bordo - cw * 0.62;
      var vetroGiu = "translateY(" + giu + "px)";
      var fluttuano = [];
      function galleggia(e, pos, k) {
        e.style.opacity = 1;
        e.style.transform = pos(0);
        fluttuano.push(e.animate([{ transform: pos(0) }, { transform: pos(-6 * unita) }],
          { duration: 1000 + k * 140, direction: "alternate", iterations: Infinity, easing: "ease-in-out" }));
      }
      function posizione(x, y, r, s) {
        return function (d) { return "translate(" + x + "px," + (y + d) + "px) rotate(" + r + "deg)" + (s ? " scale(" + s + ")" : ""); };
      }

      // 1) Scomposto: tutto in colonna
      [dentro, vetro].forEach(function (e) { e.style.transform = vetroGiu; });
      var partenze = cubetti.map(function (g, k) {
        var x = centro + (k - (cubetti.length - 1) / 2) * cw * 0.2, y = yGhiaccio + (k % 2 ? -1 : 1) * cw * 0.05, r = +g.dataset.r * 3;
        var pos = posizione(x, y, r);
        galleggia(g, pos, k);
        return pos(0);
      });
      var partenzaSchizzo = posizione(centro, ySchizzo, 0);
      if (schizzo) galleggia(schizzo, partenzaSchizzo, 2);
      var partenzeGuarn = guarnizioni.map(function (g, k) {
        var pos = posizione(centro + k * cw * 0.3, yGuarn, -14);
        galleggia(g, pos, 3 + k);
        return pos(0);
      });
      // con i pezzi della foto: la fetta ritagliata fluttua in cima
      var partenzaFetta = null;
      if (strati) {
        partenzaFetta = fettaIn(centro, yGuarn, -14);
        galleggia(strati.fetta, function (d) { return fettaIn(centro, yGuarn + d, -14); }, 3);
      }
      fluttuano.forEach(function (a) { a.currentTime = 600; });
      didascalia.textContent = pulito(drink.nome);
      await attendi(300);                       // un istante scomposto, poi si compone subito
      if (mio !== giro) return;

      // 2) Si compone
      fluttuano.forEach(function (a) { a.cancel(); });
      var fatti = [];
      [dentro, vetro].forEach(function (e) {
        e.style.transform = "";
        fatti.push(e.animate([{ transform: vetroGiu }, { transform: "translateY(0)" }], { duration: 850, easing: "cubic-bezier(.2,.8,.3,1)" }).finished);
      });
      cubetti.forEach(function (g, k) {
        posaCubetto(g);
        fatti.push(g.animate([
          { transform: partenze[k] },
          { transform: arrivoCubetto(g), offset: 0.8, easing: "ease-out" },
          { transform: "translate(" + g.dataset.x + "px," + (g.dataset.y - 6 * unita) + "px) rotate(" + g.dataset.r + "deg)", offset: 0.9 },
          { transform: arrivoCubetto(g) }
        ], { duration: 700, delay: 250 + k * 70, easing: "cubic-bezier(.55,0,.85,.6)", fill: "backwards" }).finished);
      });
      if (schizzo) {
        var dentroBicchiere = posizione(centro, F.fondo - altezza * 0.45, 0, 0.45)(0);
        schizzo.style.opacity = 0;
        fatti.push(schizzo.animate([
          { transform: partenzaSchizzo(0), opacity: 1 },
          { transform: dentroBicchiere, opacity: 0.9, offset: 0.7 },
          { transform: dentroBicchiere, opacity: 0 }
        ], { duration: 800, delay: 420, easing: "cubic-bezier(.5,0,.9,.6)", fill: "backwards" }).finished);
      }
      // il liquido sale mentre lo schizzo ci cade dentro
      if (strati) {
        // aspetta che il bicchiere sia al suo posto, poi il liquido vero sale
        fatti.push(attendi(800).then(function () { return mio === giro ? alLivello(1, 1300, mio) : null; }));
        // quando lo schizzo tocca il drink, quello della foto salta fuori dal bordo
        fatti.push(attendi(1250).then(function () { return mio === giro ? schizzaFuori() : null; }));
        fatti.push(posaFetta(partenzaFetta, 800, 1500));
      } else setTimeout(function () {
        if (mio !== giro) return;
        liquido.style.transition = "transform 1000ms cubic-bezier(.3,.6,.4,1)";
        corpo.style.transition = "fill 600ms ease";
        liquido.style.transform = livello(1);
        corpo.style.fill = miscela(liquidi);
        if (liquidi.some(function (l) { return l.bollicine; })) avviaBollicine();
      }, 650);
      guarnizioni.forEach(function (g, k) {
        posaGuarnizione(g, k);
        var fine = g.style.transform;
        fatti.push(g.animate([
          { transform: partenzeGuarn[k] },
          { transform: fine, offset: 0.8, easing: "ease-out" },
          { transform: fine.replace(/rotate\(([-\d.]+)deg\)/, function (m, a) { return "rotate(" + (+a + 7) + "deg)"; }), offset: 0.9 },
          { transform: fine }
        ], { duration: 750, delay: 1050 + k * 120, easing: "cubic-bezier(.5,0,.9,.6)", fill: "backwards" }).finished);
      });
      await Promise.all(fatti).catch(function () {});
      await attendi(strati ? 200 : 500);
      if (mio !== giro) return;
      await mostraFinale();
      if (mio !== giro) return;
      didascalia.textContent = "";
      testoBottone.textContent = "Guarda come si fa";
      rifallo.hidden = false;
      if (videoVersa) videoVersa.precarica();
    }

    /* ---------- Il VIDEO vero del versare (se il drink ce l'ha) ----------
       Il video si disegna in un canvas sopra il bicchiere, ritagliato sullo
       stesso riquadro. Il nero diventa trasparente con la stessa formula
       delle foto (#togli-nero-colore), calcolata dalla scheda grafica (WebGL).
       Il video generato dall'AI è fatto di pezzi in cui il bicchiere ha misure
       diverse: per ogni pezzo lo ingrandisco/sposto in modo che il piede
       combaci con quello della foto (così il bicchiere sta fermo), e sui tagli
       tra un pezzo e l'altro faccio una breve dissolvenza dall'ultimo
       fotogramma del pezzo prima. Senza WebGL resta il versare disegnato. */
    var videoVersa = null;
    function creaVideo(dati) {
      var P = B.piede;
      if (!dati || !dati.src || !P || !foto.bicchiere) return null;
      var scena = document.querySelector(".scheda-drink__scena");
      var riquadro = document.createElement("div");
      riquadro.className = "scena-video";
      riquadro.hidden = true;
      var tela = document.createElement("canvas");
      var gl = tela.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
      if (!gl) return null;
      var video = document.createElement("video");
      video.muted = true; video.playsInline = true; video.preload = "none";
      video.setAttribute("playsinline", ""); video.setAttribute("aria-hidden", "true");
      video.src = dati.src;
      riquadro.appendChild(tela); riquadro.appendChild(video);
      scena.appendChild(riquadro);

      // --- il programma per la scheda grafica ---
      function shader(tipo, testo) { var s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s); return s; }
      var prog = gl.createProgram();
      gl.attachShader(prog, shader(gl.VERTEX_SHADER,
        "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }"));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, [
        "precision mediump float;",
        "uniform sampler2D ora, prima;",
        "uniform vec4 mOra, mPrima;",      // a, e, d, f: pixel del video → pixel del riquadro
        "uniform vec2 dim, misVideo;",     // misure del riquadro (px CSS) e del video
        "uniform vec4 ritaglio;",          // la parte buona del video (x0, y0, x1, y1 in pixel)
        "uniform float dpr, velo;",        // velo: quanto si vede ancora il fotogramma prima del taglio
        "vec4 prendi(sampler2D t, vec4 m, vec2 q){",
        "  vec2 px = vec2((q.x - m.y) / m.x, (q.y - m.w) / m.z);",
        "  if (px.x < ritaglio.x || px.y < ritaglio.y || px.x > ritaglio.z || px.y > ritaglio.w) return vec4(0.0);",
        "  vec2 uv = px / misVideo;",
        "  vec3 c = texture2D(t, uv).rgb;",
        "  float a = clamp(1.6*c.r + 2.4*c.g + 1.0*c.b - 0.12, 0.0, 1.0);",  // come #togli-nero-colore
        "  return vec4(c * a, a);",
        "}",
        "void main(){",
        "  vec2 q = vec2(gl_FragCoord.x, dim.y * dpr - gl_FragCoord.y) / dpr;",
        "  vec4 a = prendi(ora, mOra, q);",
        "  if (velo > 0.0) a = mix(a, prendi(prima, mPrima, q), velo);",
        "  gl_FragColor = a;",
        "}"].join("\n")));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { riquadro.remove(); return null; }
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var aP = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
      function texture() {
        var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
         [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
          .forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        return t;
      }
      var tex = [texture(), texture()], cur = 0;       // tex[cur] = fotogramma ora, l'altra = quello prima
      var u = {};
      ["ora", "prima", "mOra", "mPrima", "dim", "misVideo", "ritaglio", "dpr", "velo"].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

      var pezzi = dati.pezzi || [[0, 0, 0, 0]];
      var pezzoOra = -1, pezzoPrima = 0, velo = 0, veloDa = 0, mio = 0, dimR = [1, 1], dpr = 1;
      function pezzoDi(t) { var k = 0; pezzi.forEach(function (p, i) { if (t >= p[0] - 0.001) k = i; }); return k; }
      // pixel del video → pixel del riquadro (passando per la foto e lo svg): [a, e, d, f]
      function matrice(k) {
        var p = pezzi[k], s = p[3] ? p[3] / P[2] : 1;
        var sy = p[4] && P[3] ? p[4] / P[3] : s;          // se il video è "schiacciato": altezza a parte
        var m = svg.getScreenCTM(), r = svg.getBoundingClientRect();
        return [m.a * scala / s, m.a * (tx + scala * (P[0] - p[1] / s)) + m.e - r.left,
                m.d * scala / sy, m.d * (ty + scala * (P[1] - p[2] / sy)) + m.f - r.top];
      }
      function posiziona() {
        var r = svg.getBoundingClientRect(), rs = scena.getBoundingClientRect();
        riquadro.style.left = (r.left - rs.left - scena.clientLeft) + "px";
        riquadro.style.top = (r.top - rs.top - scena.clientTop) + "px";
        riquadro.style.width = r.width + "px"; riquadro.style.height = r.height + "px";
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        dimR = [r.width, r.height];
        tela.width = Math.round(r.width * dpr); tela.height = Math.round(r.height * dpr);
        gl.viewport(0, 0, tela.width, tela.height);
        disegna();
      }
      function disegna() {
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        if (pezzoOra < 0) return;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1 - cur]);
        gl.uniform1i(u.ora, 0); gl.uniform1i(u.prima, 1);
        gl.uniform4fv(u.mOra, matrice(pezzoOra)); gl.uniform4fv(u.mPrima, matrice(pezzoPrima));
        gl.uniform2f(u.dim, dimR[0], dimR[1]);
        var vw = video.videoWidth || 1080, vh = video.videoHeight || 1920, rt = dati.ritaglio || [0, 0, vw, vh];
        gl.uniform2f(u.misVideo, vw, vh);
        gl.uniform4f(u.ritaglio, rt[0], rt[1], rt[2], rt[3]);
        gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.velo, velo);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      function aggiornaPassi(t) {
        var n = -1; (dati.passi || []).forEach(function (s, i) { if (t >= s) n = i; });
        var pronto = dati.fine != null && t >= dati.fine;
        passi.forEach(function (li, i) {
          if (pronto || i < n) { li.classList.remove("attivo"); li.classList.add("fatto"); }
          else if (i === n) { li.classList.add("attivo"); li.classList.remove("fatto"); }
          else li.classList.remove("attivo", "fatto");
        });
        var ing = ingredienti[n];
        didascalia.textContent = pronto ? "Pronto. Salute!"
          : ing ? pulito(ing.nome) + (typeof ing.parti === "number" ? " · " + parti(ing.parti) : "") : "";
      }
      // un nuovo fotogramma del video
      function fotogramma(t) {
        if (video.readyState < 2) return;
        var k = pezzoDi(t);
        if (pezzoOra >= 0 && k > pezzoOra) {
          // taglio: il fotogramma di prima (già nell'altra texture) svanisce piano
          pezzoPrima = pezzoOra; velo = 1; veloDa = performance.now();
          cur = 1 - cur;
        } else if (velo === 0) {
          cur = 1 - cur;                 // quello di ora diventa "prima"
        }
        pezzoOra = k;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[cur]);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        if (velo > 0) velo = Math.max(0, 1 - (performance.now() - veloDa) / 320);
        disegna();
        aggiornaPassi(t);
      }
      function segui(io) {
        if (io !== mio) return;
        if (video.requestVideoFrameCallback) {
          video.requestVideoFrameCallback(function (ora, meta) { if (io !== mio) return; fotogramma(meta.mediaTime); if (!video.ended) segui(io); });
        } else {
          requestAnimationFrame(function () { if (io !== mio) return; fotogramma(video.currentTime); if (!video.ended) segui(io); });
        }
      }
      window.addEventListener("resize", function () { if (!riquadro.hidden) posiziona(); });
      video.addEventListener("ended", function () { aggiornaPassi(Infinity); });

      return {
        // si scarica in anticipo, quando il drink si è composto
        precarica: function () { if (video.preload !== "auto") { video.preload = "auto"; video.load(); } },
        ferma: function () {
          mio++;
          video.pause();
          riquadro.hidden = true;
          svg.style.opacity = "";
        },
        suona: async function (giroMio) {
          var io = ++mio;
          pezzoOra = -1; velo = 0;
          try { video.currentTime = 0; } catch (e) {}
          riquadro.hidden = false;
          riquadro.style.opacity = 0;
          posiziona();
          segui(io);
          try { await video.play(); } catch (e) { this.ferma(); return false; }
          if (io !== mio || giroMio !== giro) return true;
          // dal bicchiere vuoto della foto al bicchiere vuoto del video: dissolvenza breve
          riquadro.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: "ease" });
          riquadro.style.opacity = 1;
          svg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: "ease" });
          svg.style.opacity = 0;
          return true;
        }
      };
    }
    videoVersa = creaVideo(fotoDrink.video);

    // Avvio:
    //  - drink con il VIDEO: si vede la foto del drink finito, ferma; il video
    //    parte solo col bottone "Come si fa"
    //  - con le foto (senza video): il drink si compone e il bottone mostra come si fa
    //  - con il disegno: parte subito il versare, come prima
    var rifallo = $("rifallo");
    var testoBottone = $("rifallo-testo") || rifallo;
    var componibile = !!foto.bicchiere;
    function versa() {
      if (riduciMovimento.matches) { statoFinale(); mostraFinale(true); return; }
      // con il video il bottone dice sempre "Come si fa"; senza, dopo il primo giro "Rifallo"
      testoBottone.textContent = videoVersa ? "Come si fa" : "Rifallo";
      // su telefono: bicchiere e step devono stare interi nello schermo
      var scena = document.querySelector(".scheda-drink__scena");
      var r = scena.getBoundingClientRect();
      if (window.matchMedia("(max-width: 899px)").matches && (r.top < 60 || r.bottom > window.innerHeight)) {
        scena.scrollIntoView({ block: "start", behavior: "smooth" });
      }
      if (videoVersa) {
        // il bicchiere torna vuoto e parte il video (se non parte: il versare disegnato)
        var mio = ++giro;
        azzera();
        videoVersa.suona(mio).then(function (ok) { if (!ok && mio === giro) prepara(); });
        return;
      }
      prepara();
    }
    rifallo.addEventListener("click", versa);
    if (riduciMovimento.matches) {
      statoFinale();
      mostraFinale(true);
      rifallo.hidden = true;
    } else if (videoVersa) {
      statoFinale();
      mostraFinale(true);
      passi.forEach(function (li) { li.classList.remove("attivo", "fatto"); });  // nessuno step fatto finché non si guarda
      testoBottone.textContent = "Come si fa";
      rifallo.hidden = false;
      videoVersa.precarica();          // così al tocco parte subito
    } else if (componibile) {
      rifallo.hidden = true;
      componi();
    } else {
      rifallo.hidden = false;
      prepara();
    }
  }
})();
