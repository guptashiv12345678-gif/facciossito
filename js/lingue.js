(()=>{
const lang=new URLSearchParams(location.search).get('lang');
const de=lang==='de',t=(a,b)=>de?b:a;
const links='<nav class="languages" aria-label="Menu · Languages"><a href="menu.html">IT</a><a href="menu.html?lang=en">English</a><a href="menu.html?lang=de">Deutsch</a></nav>'.replaceAll('menu.html',document.querySelector('#menu[data-carta]')?'drink.html':'menu.html');
document.querySelector('.hero__contenuto,.testa-pagina .contenitore')?.insertAdjacentHTML('beforeend',links);
if(!['en','de'].includes(lang)||!document.querySelector('#menu'))return;
const labels=t('Burgers|Traditional sandwiches|Build your own|Sharing boards|Snacks|Fries|Main dishes|Sides|Large salads|Aperitifs|Beer|Cocktails|Alcohol-free','Burger|Belegte Brote|Selbst zusammenstellen|Platten zum Teilen|Snacks|Pommes|Hauptgerichte|Beilagen|Salate|Aperitifs|Bier|Cocktails|Alkoholfrei').split('|');
const entries=`Black Angus beef, cheddar, bacon, fried onion, lettuce, tomato, BBQ sauce and mayo|Black Angus, Cheddar, Bacon, Röstzwiebeln, Salat, Tomaten, BBQ-Sauce und Mayo
Double smash burger, cheddar, onion, bacon, lettuce, tomato, mayo and BBQ sauce|Doppelter Smashburger, Cheddar, Zwiebeln, Bacon, Salat, Tomaten, Mayo und BBQ-Sauce
Salmon carpaccio, cream cheese, mixed leaves, courgettes, tomato, mustard and mayo|Lachscarpaccio, Frischkäse, Blattsalat, Zucchini, Tomaten, Senf und Mayo
Sausage patty, Edam, jalapeños, lettuce, tomato, spicy salami, guacamole, hot sauce and mayo|Salsiccia, Edamer, Jalapeños, Salat, Tomaten, scharfe Salami, Guacamole, scharfe Sauce und Mayo
Swiss beef, brie, crispy speck, mushrooms, radicchio and truffle sauce|Schweizer Rindfleisch, Brie, knuspriger Speck, Pilze, Radicchio und Trüffelsauce
Buffalo burger, Tomino cheese, speck, cabbage, fried egg and mushroom sauce|Büffelburger, Tomino, Speck, Kohl, Spiegelei und Pilzsauce
Pork and beef, onion, peppers, potato crisps, gorgonzola, balsamic glaze, greens and pepper sauce|Schwein und Rind, Zwiebeln, Paprika, Kartoffelchips, Gorgonzola, Balsamicocreme, Salat und Pfeffersauce
Holstein beef, burrata, dried tomatoes, pancetta, mortadella, courgettes, onion, pistachios and mayo|Holstein-Rind, Burrata, getrocknete Tomaten, Pancetta, Mortadella, Zucchini, Zwiebeln, Pistazien und Mayo
Focaccia, cured ham, burrata, lettuce, tomato and mayo|Focaccia, Rohschinken, Burrata, Salat, Tomaten und Mayo
Grana bread, Edam, courgettes, cabbage, peppers, mushrooms, onion, lettuce, tomato, vegan mayo and herbs|Grana-Brot, Edamer, Zucchini, Kohl, Paprika, Pilze, Zwiebeln, Salat, Tomaten, vegane Mayo und Kräutercreme
Roast pork, Edam, onion, peppers, lettuce and mushroom sauce|Schweinebraten, Edamer, Zwiebeln, Paprika, Salat und Pilzsauce
Cured beef, rocket, Grana cheese, balsamic glaze and mayo|Gepökeltes Rind, Rucola, Grana, Balsamicocreme und Mayo
Edam, cooked ham, boiled egg, lettuce, tomato and mushroom sauce|Edamer, Kochschinken, gekochtes Ei, Salat, Tomaten und Pilzsauce
Pulled pork, caramelised onion, coleslaw, fries, gremolata and mayo|Pulled Pork, karamellisierte Zwiebeln, Krautsalat, Pommes, Gremolata und Mayo
Beef burger 125 g|Rindfleischburger 125 g
Flatbread or roll with ham, speck or porchetta. Salmon +€1.50|Fladenbrot oder Brötchen mit Schinken, Speck oder Porchetta. Lachs +1,50 €
White or wholemeal sandwich. Meat or vegetarian. Salmon +€1.50|Sandwich mit Weiß- oder Vollkornbrot. Fleisch oder vegetarisch. Lachs +1,50 €
Breaded chicken in a braided roll|Hähnchenschnitzel im Zopfbrötchen
Cured ham, burrata and fried dough|Rohschinken, Burrata und frittiertes Brot
Salami, gorgonzola and polenta|Salami, Gorgonzola und Polenta
Beef meatballs|Rindfleischbällchen
Chicken snack|Hähnchensnack
Mozzarella sticks|Mozzarellasticks
Breaded onions|Panierte Zwiebeln
Stuffed jalapeños|Gefüllte Jalapeños
Fried rice balls|Frittierte Reisbällchen
Chicken wings|Hähnchenflügel
Meat skewers, per piece|Fleischspieße, pro Stück
Fries with cheddar and bacon|Pommes mit Cheddar und Bacon
Seasoned fries|Gewürzte Pommes
Fries|Pommes
Potato croquettes|Kartoffelkroketten
Potato rösti|Kartoffelrösti
Sliced beef with rocket, Grana and balsamic vinegar|Rindfleischstreifen mit Rucola, Grana und Balsamico
Rib steak|Rippensteak
Roasted shank|Ofenhaxe
Sliced chicken with lettuce, Grana and balsamic vinegar|Hähnchenstreifen mit Salat, Grana und Balsamico
Mixed salad|Gemischter Salat
Mixed cooked vegetables|Gemischtes gekochtes Gemüse
Fries|Pommes
Seasoned potatoes|Gewürzte Kartoffeln
Mixed leaves, carrots, salmon, tomato, avocado, capers, cocktail sauce and croutons|Blattsalat, Karotten, Lachs, Tomaten, Avocado, Kapern, Cocktailsauce und Croûtons
Lettuce, tomato, onions, radicchio, mushrooms, speck, truffle sauce and croutons|Salat, Tomaten, Zwiebeln, Radicchio, Pilze, Speck, Trüffelsauce und Croûtons
Lettuce, tomato, carrots, onions, courgettes, cabbage, peppers, mushroom sauce and croutons|Salat, Tomaten, Karotten, Zwiebeln, Zucchini, Kohl, Paprika, Pilzsauce und Croûtons
Mixed leaves, chicken, carrots, olives, sweetcorn, mayo and croutons|Blattsalat, Hähnchen, Karotten, Oliven, Mais, Mayo und Croûtons
Prosecco, bitter, soda, ice and orange|Prosecco, Bitter, Soda, Eis und Orange
Gin, Campari, red vermouth, ice and orange|Gin, Campari, roter Wermut, Eis und Orange`.split('\n');
const $=q=>document.querySelector(q);
const isDrink=!!$('#menu').dataset.carta;
$('.testa-pagina h1').textContent=isDrink?t('Drinks','Getränke'):t('Food menu','Speisekarte');
$('.testa-pagina .intro').textContent=t('Open Monday–Saturday from 5 pm. Please tell us about allergies before ordering. The order form is in Italian.','Montag bis Samstag ab 17 Uhr. Bitte vor der Bestellung Allergien melden. Das Bestellformular ist auf Italienisch.');
$('.search input').placeholder=t('Search dishes or ingredients','Gerichte oder Zutaten suchen');
$('.search button').textContent=t('Reset','Zurücksetzen');
document.querySelectorAll('.search option').forEach((el,i)=>el.textContent=t(['All','With photos','Popular','Spicy','Vegetarian'],['Alle','Mit Foto','Beliebt','Scharf','Vegetarisch'])[i]);
document.querySelectorAll('.cambia-carta a').forEach(a=>{a.href=a.href.split('?')[0]+'?lang='+lang;a.textContent=a.href.includes('drink.html')?t('Drinks','Getränke'):t('Food','Speisen')});
$('#jump option').textContent=t('Choose category','Kategorie wählen');
const offsets=[0,8,14,18,20,28,33,37,41,45,-1,46,-1];
[...MENU.categorie,...DRINK.categorie].forEach((c,i)=>{
 const section=$('#cat-'+c.id);if(!section)return;
 section.lang=lang;
 for(const x of [section.querySelector('h2'),$('#indice a[href="#cat-'+c.id+'"]'),$('#jump option[value="#cat-'+c.id+'"]')])if(x)x.textContent=labels[i];
 const intro=section.querySelector('.categoria__testa p');if(intro)intro.textContent=i<2?t('Served with fries.','Mit Pommes serviert.'):i===9?t('5–9 pm with snacks.','17–21 Uhr mit Snacks.'):'';
 section.querySelectorAll('.piatto').forEach((r,j)=>{
  const desc=entries[offsets[i]+j];
  if(offsets[i]>=0&&j<[8,6,4,2,8,5,4,4,4,1,0,1,0][i]&&desc){
   const el=r.querySelector('p:not(.secondario)')||document.createElement('p');el.textContent=desc.split('|')[+de];if(!el.parentNode)r.querySelector('.prezzo').after(el)
  }
  const b=r.querySelector('.add');if(b)b.textContent=i===2?t('Build →','Wählen →'):t('＋ Add','＋ Hinzufügen');
  const badge=r.querySelector('.badge');if(badge)badge.textContent=t('Popular','Beliebt');
  const flag=r.querySelector('.flag');if(flag)flag.textContent=r.dataset.hot?t('Spicy','Scharf'):t('Vegetarian','Vegetarisch');
  const price=r.querySelector('.prezzo small');if(price)price.textContent=i===4?t('each','pro Stück'):t('Ask at the bar','Preis an der Bar');
  r.innerTextFallback=r.textContent.toLowerCase()
 })
})
})();
