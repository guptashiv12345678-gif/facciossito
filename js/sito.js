/* =====================================================================
   FACCIO'S BAR — versione 2 · script del sito
   Legge i dati dai file nella cartella "dati" e li mostra nelle pagine.
   Per cambiare menu, orari, foto ecc. modifica SOLO i file in /dati.
   Funziona sia sulla home (index.html) sia sulla pagina menu.html:
   ogni parte controlla prima se il suo riquadro esiste nella pagina.
   ===================================================================== */
(function () {
  "use strict";

  var L = window.LOCALE || {};
  var O = window.ORARI || { bar: {}, cucina: {} };
  var M = window.MENU || { categorie: [] };
  var D = window.DRINK || { categorie: [] };   // carta dei drink (dati/drink.js)
  var G = window.GALLERIA || [];
  var R = window.RECENSIONI || [];

  var GIORNI = ["domenica", "lunedi", "martedi", "mercoledi", "giovedi", "venerdi", "sabato"];
  var ORDINE = ["lunedi", "martedi", "mercoledi", "giovedi", "venerdi", "sabato", "domenica"];
  var NOMI = { lunedi: "Lunedì", martedi: "Martedì", mercoledi: "Mercoledì", giovedi: "Giovedì", venerdi: "Venerdì", sabato: "Sabato", domenica: "Domenica" };
  var SCHEMA_GIORNI = { lunedi: "Monday", martedi: "Tuesday", mercoledi: "Wednesday", giovedi: "Thursday", venerdi: "Friday", sabato: "Saturday", domenica: "Sunday" };
  var ALLERGENI = ["Glutine", "Crostacei", "Uova", "Pesce", "Arachidi", "Soia", "Latte", "Frutta a guscio", "Sedano", "Senape", "Sesamo", "Solfiti", "Lupini", "Molluschi"];

  /* ---------- Aiuti ---------- */
  function $(id) { return document.getElementById(id); }
  function ogni(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  // Protegge il testo ed evidenzia in giallo i [DA INSERIRE]
  function testo(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
      .replace(/\[(DA [^\]]*)\]/g, '<span class="da-inserire">[$1]</span>');
  }
  function mancante(cosa) { return '<span class="da-inserire">[DA INSERIRE ' + cosa + "]</span>"; }
  function euro(p) {
    if (typeof p !== "number") return '<small>Prezzo al banco</small>';
    return (p % 1 === 0 ? String(p) : p.toFixed(2).replace(".", ",")) + " €";
  }
  function minuti(hhmm) { var p = hhmm.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function fascia(v) {
    if (v === null || v === undefined) return '<span class="chiuso">Chiuso</span>';
    if (typeof v === "string") return testo("[" + v + "]");
    return v[0] + "–" + v[1];
  }

  /* ---------- Contatti: telefono, WhatsApp, indicazioni ---------- */
  var indirizzo = L.indirizzo ? L.indirizzo.via + ", " + L.indirizzo.cap + " " + L.indirizzo.citta + " (" + L.indirizzo.provincia + ")" : "";
  var indicazioni = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent("Faccio's Bar, " + indirizzo);

  ogni("[data-tel]", function (a) { if (L.telefono) a.href = "tel:" + L.telefono; });
  ogni("[data-tel-testo]", function (el) { if (L.telefonoVisibile) el.textContent = L.telefonoVisibile; });
  ogni("[data-indicazioni]", function (a) { a.href = indicazioni; });
  ogni("[data-indirizzo]", function (el) { el.textContent = indirizzo; });
  ogni("[data-anno]", function (el) { el.textContent = new Date().getFullYear(); });
  ogni("[data-ragione-sociale]", function (el) { el.innerHTML = L.ragioneSociale ? testo(L.ragioneSociale) : testo(L.nome); });
  ogni("[data-piva]", function (el) { el.innerHTML = L.piva ? testo(L.piva) : ""; });
  if ($("indirizzo-completo")) $("indirizzo-completo").textContent = indirizzo;
  if ($("telefono-visibile")) {
    $("telefono-visibile").innerHTML = L.telefono ? 'Tel. <a href="tel:' + testo(L.telefono) + '">' + testo(L.telefonoVisibile || L.telefono) + "</a>" : mancante("telefono");
  }
  if ($("servizi")) $("servizi").innerHTML = (L.servizi || []).map(function (s) { return "<li>" + testo(s) + "</li>"; }).join("");

  // WhatsApp per le feste, con il messaggio già iniziato
  if ($("feste-whatsapp")) {
    if (L.whatsapp) $("feste-whatsapp").href = "https://wa.me/" + L.whatsapp + "?text=" + encodeURIComponent("Ciao Faccio's! Vorrei organizzare una festa. Siamo in __ persone, il giorno __.");
    else $("feste-whatsapp").hidden = true;
  }

  // Social nel footer (solo quelli compilati)
  if ($("link-contatti")) {
    var social = L.social || {};
    if (L.whatsapp) $("link-contatti").insertAdjacentHTML("beforeend", '<li><a href="https://wa.me/' + testo(L.whatsapp) + '" target="_blank" rel="noopener">WhatsApp</a></li>');
    ["instagram", "facebook", "tiktok"].forEach(function (n) {
      if (social[n]) $("link-contatti").insertAdjacentHTML("beforeend", '<li><a href="' + testo(social[n]) + '" target="_blank" rel="noopener">' + n.charAt(0).toUpperCase() + n.slice(1) + "</a></li>");
    });
    if (L.schedaGoogle) $("link-contatti").insertAdjacentHTML("beforeend", '<li><a href="' + testo(L.schedaGoogle) + '" target="_blank" rel="noopener">Recensioni su Google</a></li>');
  }

  /* ---------- Orari e stato "aperto ora" ---------- */
  var adesso = new Date(new Date().toLocaleString("en-US", {timeZone:"Europe\/Rome"}));
  var oggi = GIORNI[adesso.getDay()];

  function statoApertura() {
    var ora = adesso.getHours() * 60 + adesso.getMinutes();
    var ieri = GIORNI[(adesso.getDay() + 6) % 7];
    var tOggi = (O.bar || {})[oggi], tIeri = (O.bar || {})[ieri];
    // Il turno di ieri può finire dopo mezzanotte
    if (Array.isArray(tIeri) && minuti(tIeri[1]) < minuti(tIeri[0]) && ora < minuti(tIeri[1])) return { aperto: true, testo: "Aperto ora · chiude alle " + tIeri[1] };
    if (Array.isArray(tOggi)) {
      var apre = minuti(tOggi[0]), chiude = minuti(tOggi[1]);
      if (ora >= apre && (chiude < apre || ora < chiude)) return { aperto: true, testo: "Aperto ora · chiude alle " + tOggi[1] };
      if (ora < apre) return { aperto: false, testo: "Chiuso · apre alle " + tOggi[0] };
    }
    // Prossima apertura
    for (var k = 1; k <= 7; k++) {
      var g = GIORNI[(adesso.getDay() + k) % 7], t = (O.bar || {})[g];
      if (Array.isArray(t)) return { aperto: false, testo: "Chiuso · apre " + (k === 1 ? "domani" : NOMI[g].toLowerCase()) + " alle " + t[0] };
    }
    return { aperto: false, testo: "Chiuso ora" };
  }
  var stato = statoApertura();
  ogni("[data-stato]", function (el) {
    el.textContent = stato.testo;
    el.classList.add("stato");
    if (stato.aperto) el.classList.add("stato--aperto");
  });

  function oggiTesto(f) {
    var v = (f || {})[oggi];
    if (v === null || v === undefined) return "Chiuso oggi";
    if (typeof v === "string") return testo("[" + v + "]");
    return v[0] + "–" + v[1];
  }
  if ($("oggi-bar")) $("oggi-bar").innerHTML = oggiTesto(O.bar);
  if ($("oggi-cucina")) $("oggi-cucina").innerHTML = oggiTesto(O.cucina);
  if ($("tabella-orari")) {
    $("tabella-orari").innerHTML = ORDINE.map(function (g) {
      var e = g === oggi;
      return "<tr" + (e ? ' class="oggi"' : "") + '><th scope="row">' + NOMI[g] + (e ? ' <span class="sr-only">(oggi)</span>' : "") + "</th><td>" + fascia((O.bar || {})[g]) + "</td><td>" + fascia((O.cucina || {})[g]) + "</td></tr>";
    }).join("");
  }
  if ($("avviso") && O.avviso) { $("avviso").textContent = O.avviso; $("avviso").hidden = false; }

  /* ---------- Home: i più ordinati ---------- */
  var tutti = [];
  M.categorie.forEach(function (c) { (c.piatti || []).forEach(function (p) { tutti.push({ p: p, c: c }); }); });

  if ($("forti")) {
    $("forti").innerHTML = tutti.filter(function (x) { return x.p.consigliato; }).slice(0, 3).map(function (x, i) {
      var p = x.p;
      return '<article class="card">' +
        (p.foto ? '<img class="forte__foto" src="' + testo(p.foto) + '" alt="' + testo(p.nome) + '" loading="lazy" width="600" height="450">' : "") +
        '<div class="forte__corpo">' + (i === 0 ? '<span class="badge">Il più ordinato</span>' : "") +
        "<h3>" + testo(p.nome) + "</h3>" + (p.descrizione ? "<p>" + testo(p.descrizione) + "</p>" : "") +
        '<div class="forte__piede"><span class="prezzo">' + euro(p.prezzo) + '</span><a class="link-freccia" href="menu.html#cat-' + testo(x.c.id) + '">' + testo(x.c.nome) + ' <span aria-hidden="true">→</span></a></div>' +
        "</div></article>";
    }).join("");
  }

  /* ---------- Home: "Da bere" (anteprima della carta dei drink) ----------
     Mostra fino a 3 drink, prima quelli con consigliato: true.
     Se i drink sono meno di 3, l'ultima card invita alla carta completa. */
  if ($("drink-anteprima")) {
    var bevute = [];
    D.categorie.forEach(function (c) { (c.drink || []).forEach(function (d) { bevute.push({ p: d, c: c }); }); });
    bevute.sort(function (a, b) { return (b.p.consigliato ? 1 : 0) - (a.p.consigliato ? 1 : 0); });
    var cardDrink = bevute.slice(0, 3).map(function (x) {
      var d = x.p;
      var scheda = d.scheda && d.id ? "drink-scheda.html?d=" + encodeURIComponent(d.id) : "";
      return '<article class="card drink-card"><div class="forte__corpo">' +
        '<span class="badge">' + testo(x.c.nome) + "</span>" +
        "<h3>" + (scheda ? '<a href="' + scheda + '">' + testo(d.nome) + "</a>" : testo(d.nome)) + "</h3>" +
        (d.descrizione ? "<p>" + testo(d.descrizione) + "</p>" : "") +
        '<div class="forte__piede"><span class="prezzo">' + euro(d.prezzo) + (d.unita ? " <small>" + testo(d.unita) + "</small>" : "") + "</span>" +
        (scheda
          ? '<a class="link-freccia" href="' + scheda + '">Guarda come si fa <span aria-hidden="true">→</span></a></div>'
          : '<a class="link-freccia" href="drink.html#cat-' + testo(x.c.id) + '">Nella carta <span aria-hidden="true">→</span></a></div>') +
        "</div></article>";
    });
    if (cardDrink.length < 3) {
      cardDrink.push('<article class="card drink-card drink-card--invito"><div class="forte__corpo">' +
        "<h3>La carta sta crescendo</h3><p>Stiamo mettendo online tutta la carta dei drink. Intanto chiedi al bancone: ti consigliamo noi.</p>" +
        '<div class="forte__piede"><a class="link-freccia" href="drink.html">Vai alla carta dei drink <span aria-hidden="true">→</span></a></div>' +
        "</div></article>");
    }
    $("drink-anteprima").innerHTML = cardDrink.join("");
  }

  /* ---------- Home: galleria e recensione ---------- */
  if ($("galleria")) {
    $("galleria").innerHTML = G.filter(function (f) { return f.foto; }).map(function (f) {
      return '<figure class="' + (f.formato === "orizzontale" ? "largo" : "") + '"><img src="' + testo(f.foto) + '" alt="' + testo(f.alt) + '"' +
        (f.posizione ? ' style="object-position:' + testo(f.posizione) + '"' : "") + ' loading="lazy" decoding="async"></figure>';
    }).join("");
  }
  if ($("recensione")) {
    var rec = R.filter(function (r) { return r && r.testo && !r.daVerificare; })[0];
    if (rec) {
      $("recensione").innerHTML = "<blockquote><p>“" + testo(rec.testo) + "”</p></blockquote>" +
        '<figcaption><span><span class="stelle" aria-hidden="true">★★★★★</span> ' + testo(rec.autore) + ", su Google</span>" +
        (L.schedaGoogle ? '<a class="link-freccia" href="' + testo(L.schedaGoogle) + '" target="_blank" rel="noopener">Tutte le recensioni <span aria-hidden="true">→</span></a>' : "") + "</figcaption>";
      $("recensione").hidden = false;
    }
  }

  /* ---------- Pagina menu ---------- */
  function vociInTesto(a) {
    if (typeof a.voci === "string") return a.voci;
    var normali = [], speciali = {};
    (a.voci || []).forEach(function (v, i) {
      if (typeof v === "string") normali.push(i ? v.charAt(0).toLowerCase() + v.slice(1) : v);
      else (speciali[v.prezzo] = speciali[v.prezzo] || []).push(v.nome);
    });
    var frasi = [normali.join(", ")];
    Object.keys(speciali).forEach(function (p) {
      var n = speciali[p];
      frasi.push((n.length > 1 ? n.slice(0, -1).join(", ") + " e " + n[n.length - 1].toLowerCase() : n[0]) + " +" + euro(+p));
    });
    return frasi.filter(Boolean).join(". ");
  }

  // La stessa funzione disegna il menu della cucina (menu.html, dati/menu.js)
  // e la carta dei drink (drink.html con data-carta="drink", dati/drink.js)
  if ($("menu")) {
    var cartaDrink = $("menu").getAttribute("data-carta") === "drink";
    var fonte = cartaDrink ? D : M;
    var cats = fonte.categorie.map(function (c) {
      if (c.drink) return Object.assign({},c,{piatti:c.drink});
      return c;
    }).filter(function (c) { return (c.piatti && c.piatti.length) || c.aggiunte; });
    $("indice").innerHTML = cats.map(function (c) { return '<li><a href="#cat-' + testo(c.id) + '">' + testo(c.nome) + "</a></li>"; }).join("");
    $("menu").innerHTML = cats.map(function (c) {
      var piatti = (c.piatti || []).map(function (p) {
        return '<li class="piatto' + (p.foto ? " piatto--foto" : "") + '">' +
          (p.foto ? '<img class="piatto__foto" src="' + testo(p.foto) + '" alt="" loading="lazy" width="88" height="88">' : "") +
          // Drink con la scheda: il nome apre la sua pagina (drink-scheda.html?d=id)
          "<h3>" + (p.scheda && p.id
            ? '<a class="piatto__scheda" href="drink-scheda.html?d=' + encodeURIComponent(p.id) + '">' + testo(p.nome) + '<span>Guarda come si fa →</span></a>'
            : testo(p.nome)) + "</h3>" +
          '<span class="prezzo">' + euro(p.prezzo) + (p.unita ? "<small>" + testo(p.unita) + "</small>" : "") + "</span>" +
          (p.descrizione ? "<p>" + testo(p.descrizione) + "</p>" : "") +
          (p.consigliato ? '<span class="badge">Il più ordinato</span>' : "") +
          (p.allergeni && p.allergeni.length ? '<p class="secondario">Allergeni: ' + p.allergeni.map(function (n) { return ALLERGENI[n - 1]; }).join(", ") + "</p>" : "") +
          "</li>";
      }).join("");
      var extra = "";
      if (c.aggiunte) {
        extra = '<div class="invito-menu"><svg id="anteprima-menu" viewBox="0 0 400 320" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"></svg>' +
          '<div><h3>Componilo tu</h3><p>Scegli base e ingredienti, guardalo crescere e vedi subito il prezzo. Puoi aggiungere altri panini e piatti del menu e ordinare tutto insieme su WhatsApp.</p>' +
          '<button class="bottone bottone--primario" type="button" data-apri-gioco>Apri il gioco</button></div></div>' +
          '<ul class="aggiunte">' + c.aggiunte.map(function (a) {
            return "<li><strong>" + testo(a.nome) + "<span>+" + euro(a.prezzo) + "</span></strong>" + testo(vociInTesto(a)) + "</li>";
          }).join("") + "</ul>";
      }
      return '<section class="categoria" id="cat-' + testo(c.id) + '" aria-labelledby="t-' + testo(c.id) + '">' +
        '<div class="categoria__testa"><h2 id="t-' + testo(c.id) + '">' + testo(c.nome) + "</h2>" + (c.descrizione ? "<p>" + testo(c.descrizione) + "</p>" : "") + "</div>" +
        '<ul class="piatti">' + piatti + "</ul>" + extra + "</section>";
    }).join("") +
      '<section class="allergeni" aria-labelledby="allergeni-titolo"><h2 id="allergeni-titolo">Allergie o intolleranze?</h2>' +
      "<p>Dillo a chi ti serve prima di ordinare: ti diciamo cosa c'è in ogni " + (cartaDrink ? "drink" : "piatto") + ".</p>" +
      "<details><summary>I 14 allergeni (Reg. UE 1169/2011)</summary><ol>" + ALLERGENI.map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ol></details></section>";

    // L'indice si illumina sulla categoria che stai leggendo
    var link = Array.prototype.slice.call(document.querySelectorAll("#indice a"));
    var lista = $("indice");
    function attiva(id) {
      link.forEach(function (a) {
        var si = a.getAttribute("href") === "#" + id;
        if (si) { a.setAttribute("aria-current", "true"); lista.scrollTo({ left: a.parentNode.offsetLeft - lista.offsetLeft - 20, behavior: "smooth" }); }
        else a.removeAttribute("aria-current");
      });
    }
    if (link[0]) link[0].setAttribute("aria-current", "true");
    if ("IntersectionObserver" in window) {
      var osserva = new IntersectionObserver(function (voci) {
        voci.forEach(function (v) { if (v.isIntersecting) attiva(v.target.id); });
      }, { rootMargin: "-30% 0px -60% 0px" });
      ogni(".categoria", function (s) { osserva.observe(s); });
    }
  }

  /* ---------- Mappa: si carica solo dopo il clic ---------- */
  if ($("carica-mappa")) {
    $("carica-mappa").addEventListener("click", function () {
      var box = $("mappa");
      box.classList.add("mappa--caricata");
      box.innerHTML = '<iframe title="Mappa: Faccio\'s Bar, ' + testo(indirizzo) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' + encodeURIComponent("Faccio's Bar, " + indirizzo) + '&output=embed"></iframe>';
    });
  }

  /* ---------- Dati per Google (schema.org) ---------- */
  if (L.indirizzo) {
    var schema = {
      "@context": "https://schema.org", "@type": "BarOrPub", "name": L.nome, "alternateName": "Faccio's drink&food Factory",
      "url": (L.sitoUrl || "") + "/", "image": (L.sitoUrl || "") + "/img/bancone.webp", "logo": (L.sitoUrl || "") + "/img/logo.png",
      "servesCuisine": ["Hamburger", "Panini", "Taglieri", "Pub food"], "hasMenu": (L.sitoUrl || "") + "/menu.html",
      "address": { "@type": "PostalAddress", "streetAddress": L.indirizzo.via, "postalCode": L.indirizzo.cap, "addressLocality": L.indirizzo.citta, "addressRegion": L.indirizzo.provincia, "addressCountry": L.indirizzo.nazione },
      "openingHoursSpecification": ORDINE.filter(function (g) { return Array.isArray((O.bar || {})[g]); }).map(function (g) {
        return { "@type": "OpeningHoursSpecification", "dayOfWeek": "https://schema.org/" + SCHEMA_GIORNI[g], "opens": O.bar[g][0], "closes": O.bar[g][1] };
      })
    };
    if (L.telefono) schema.telephone = L.telefono;
    if (L.geo) schema.geo = { "@type": "GeoCoordinates", "latitude": L.geo.lat, "longitude": L.geo.lng };
    var ld = document.createElement("script"); ld.type = "application/ld+json"; ld.textContent = JSON.stringify(schema);
    document.head.appendChild(ld);
  }

  /* ---------- Hero: il marchio a fuoco ----------
     Il CSS fa quasi tutto (ferro, brace, fumo, scossone, cartellino).
     Qui: 1) facciamo ripartire l'animazione in sincronia con le scintille,
          2) disegniamo le scintille su un canvas che poi viene eliminato,
          3) un tocco sul marchio rifà tutto,
          4) segniamo in sessionStorage che l'animazione è già stata vista. */
  var radice = document.documentElement;
  var hero = document.querySelector(".hero");
  var marchio = document.querySelector(".marchio");
  var replay = document.querySelector(".marchio__replay");
  var riduciMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
  var IMPATTO_MS = 600;           // deve coincidere con i tempi dei @keyframes
  var timerImpatto = 0, giroScintille = 0, tela = null;

  function togliScintille() {
    cancelAnimationFrame(giroScintille);
    if (tela) { tela.remove(); tela = null; }
  }

  function scintille() {
    togliScintille();
    var rh = hero.getBoundingClientRect();
    var rm = marchio.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    tela = document.createElement("canvas");
    tela.className = "scintille";
    tela.setAttribute("aria-hidden", "true");
    tela.width = Math.round(rh.width * dpr);
    tela.height = Math.round(rh.height * dpr);
    hero.appendChild(tela);
    var ctx = tela.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";

    // Le scintille nascono lungo i bordi della piastra e schizzano verso l'esterno
    var x0 = rm.left - rh.left, y0 = rm.top - rh.top, w = rm.width, h = rm.height;
    var cx = x0 + w / 2, cy = y0 + h / 2;
    var particelle = [];
    for (var i = 0; i < 60; i++) {
      var r = Math.random(), x, y;
      if (r < 0.4)       { x = x0 + Math.random() * w; y = y0 + h * 0.95; }   // bordo sotto
      else if (r < 0.7)  { x = x0 + Math.random() * w; y = y0 + h * 0.05; }   // bordo sopra
      else               { x = r < 0.85 ? x0 : x0 + w; y = y0 + Math.random() * h; } // lati
      var angolo = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 1.3;
      var velocita = 260 + Math.random() * 560;
      particelle.push({
        x: x, y: y,
        vx: Math.cos(angolo) * velocita,
        vy: Math.sin(angolo) * velocita - 240,
        vita: 0, durata: 0.5 + Math.random() * 0.7,
        spessore: 1 + Math.random() * 1.6
      });
    }

    var prima = performance.now();
    function passo(ora) {
      var dt = Math.min((ora - prima) / 1000, 0.05);
      prima = ora;
      ctx.clearRect(0, 0, rh.width, rh.height);
      var vive = 0;
      for (var j = 0; j < particelle.length; j++) {
        var p = particelle[j];
        p.vita += dt;
        if (p.vita >= p.durata) continue;
        vive++;
        p.vy += 1400 * dt;            // gravità
        p.vx *= 0.985;                // attrito dell'aria
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        var t = 1 - p.vita / p.durata; // 1 = appena nata, 0 = spenta
        ctx.strokeStyle = "rgba(255," + Math.round(140 + 110 * t) + "," + Math.round(70 * t) + "," + t.toFixed(2) + ")";
        ctx.lineWidth = p.spessore;
        ctx.beginPath();
        ctx.moveTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022); // piccola scia
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      if (vive) giroScintille = requestAnimationFrame(passo);
      else togliScintille();          // fine: il canvas viene eliminato
    }
    giroScintille = requestAnimationFrame(passo);
  }

  function marchiaAFuoco() {
    if (riduciMovimento.matches || !hero) return;
    // Togliere e rimettere la classe fa ripartire tutti i @keyframes da zero
    radice.classList.remove("marchio-anima");
    void hero.offsetWidth;
    radice.classList.add("marchio-anima");
    clearTimeout(timerImpatto);
    togliScintille();
    timerImpatto = setTimeout(scintille, IMPATTO_MS);
    try { sessionStorage.setItem("faccios-marchio", "1"); } catch (e) { /* niente */ }
  }

  if (hero && marchio) {
    // Prima visita della sessione: lo script in <head> ha già messo la classe
    if (radice.classList.contains("marchio-anima")) marchiaAFuoco();
    if (replay) replay.addEventListener("click", marchiaAFuoco);
  }
})();
