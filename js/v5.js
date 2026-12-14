(()=>{
'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const wa=message=>'https://wa.me/'+LOCALE.whatsapp+'?text='+encodeURIComponent(message);
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(new Date());
all('[data-vat]').forEach(x=>x.hidden=!LOCALE.piva);
if(LOCALE.email)all('[data-contact]').forEach(x=>x.textContent=LOCALE.email);
function modal(markup){
 const d=document.createElement('dialog');d.className='pop';
 d.innerHTML='<button class="dismiss" aria-label="Chiudi">×</button>'+markup;
 document.body.append(d);d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();d.showModal();return d
}
function reserve(event){
 const d=modal(`<h2>${esc(event?.titolo||'Prenota un tavolo')}</h2><form>
 <label>Nome<input name="nome" required maxlength="60" autocomplete="given-name"></label>
 <label>Data<input name="giorno" type="date" min="${today()}" value="${esc(event?.data||'')}" required></label>
 <label>Orario<input type="time" name="ora" required></label>
 <label>Persone<input type="number" min="1" value="2" name="posti" required></label>
 <p>Attendi la conferma del locale su WhatsApp.</p><p role="alert"></p>
 <button class="gold">Prepara la richiesta su WhatsApp</button></form>`);
 const form=d.querySelector('form');
 form.onsubmit=e=>{
  e.preventDefault();const {nome,giorno,ora,posti}=Object.fromEntries(new FormData(form));
  if(giorno===today() && ora<=new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'}).format(new Date())){d.querySelector('[role=alert]').textContent='Scegli un orario futuro.';return}
  if(!event&&(+new Date(giorno+'T12:00:00').getDay()===0||ora<'17:00')){
   d.querySelector('[role=alert]').textContent='Per le prenotazioni online scegli dal lunedì al sabato dalle 17. Per il dopo mezzanotte chiamaci.';return}
  window.open(wa(`Ciao Faccio’s! Sono ${nome}. Vorrei prenotare ${event? 'per '+event.titolo:'un tavolo'} il ${giorno.split('-').reverse().join('/')} alle ${ora} per ${posti} persone. Mi confermate la disponibilità?`),'_blank','noopener')
 }
}
all('[data-book]').forEach(x=>x.onclick=()=>reserve());
if($('#piatti')){
 const events=NOVITA.eventi.filter(e=>e.data>=today()).sort((a,b)=>a.data.localeCompare(b.data));
 const news=[['Offerta del giorno',NOVITA.offerta],['Panino della settimana',NOVITA.settimana]].filter(x=>x[1]);
 if(news.length||events.length){
 $('#piatti').insertAdjacentHTML('beforebegin','<section class="sezione notte"><div class="contenitore"><h2>In programma</h2>'+news.map(([a,b])=>'<p><strong>'+a+'</strong> · '+esc(b)+'</p>').join('')+events.map((e,i)=>'<p><button class="gold" data-event="'+i+'">'+esc(e.data.split('-').reverse().join('/')+' · '+e.titolo)+' ↗</button></p>').join('')+'</div></section>');
 all('[data-event]').forEach(x=>x.onclick=()=>reserve(events[x.dataset.event]))
 }
}
const menu=$('#menu'), drink=menu?.dataset.carta==='drink', cats=[...MENU.categorie,...DRINK.categorie];
const add=(key,p)=>'<button class="add" data-add="'+key+'" aria-label="Aggiungi '+esc(p.nome)+'">＋ Aggiungi</button>';
let featured=all('#forti article'),drinks=all('#drink-anteprima article');

cats.forEach((c,i)=>{
 const items=c.drink||c.piatti||[], rows=all('#cat-'+CSS.escape(c.id)+' .piatto');
 items.forEach((p,j)=>{
  const key=i+'-'+j, row=rows[j], foto=p.foto||p.scheda?.foto?.finale;

  if(row){
   if(foto&&!row.querySelector('img')){row.classList.add('piatto--foto');row.insertAdjacentHTML('afterbegin','<img class="piatto__foto" loading="lazy" src="'+esc(foto)+'" alt="'+esc(p.nome)+'">')}
   const hot=p.piccante??/jalape|piccante|salsa hot/i.test(p.descrizione),veg=p.vegetariano??/vegetariano/i.test(p.nome);
   row.dataset.hot=hot?'1':'';row.dataset.veg=veg?'1':'';row.dataset.top=p.consigliato?'1':'';
   if(hot||veg)row.insertAdjacentHTML('beforeend','<small class="flag">'+[hot?'Piccante':'',veg?'Vegetariano':''].filter(Boolean).join(' · ')+'</small>');
   if(c.id!=='componibili'&&Number.isFinite(p.prezzo))row.insertAdjacentHTML('beforeend',add(key,p));
   if(c.id==='componibili')row.insertAdjacentHTML('beforeend','<button class="add" data-basepick="'+j+'">Componi →</button>')
  }
  const card=(c.drink?drinks:featured).find(x=>x.querySelector('h3')?.textContent===p.nome);
  if(card){
   if(c.drink&&foto)card.insertAdjacentHTML('afterbegin','<a href="drink-scheda.html?d='+encodeURIComponent(p.id)+'"><img loading="lazy" class="cocktail" alt="'+esc(p.nome)+'" src="'+esc(foto)+'"></a>');
   if(Number.isFinite(p.prezzo))card.querySelector('.forte__corpo').insertAdjacentHTML('beforeend',add(key,p))
  }
 })
});
all('[data-basepick]').forEach(b=>b.onclick=()=>{$('#cat-componibili [data-apri-gioco]').click();$('#gioco [data-base="'+b.dataset.basepick+'"]')?.click()});
if(menu){
 $('.indice').insertAdjacentHTML('beforebegin',`<div class="contenitore search"><input type="search" aria-label="Cerca nel menu" placeholder="Cerca per nome o ingrediente…"><select aria-label="Filtra il menu"><option value="">Tutto</option><option value="photo">Con foto</option>${drink?'':'<option value="top">Più ordinati</option><option value="hot">Piccante</option><option value="veg">Vegetariano</option>'}</select><button>Reset</button><output aria-live="polite"></output></div>`);
 const q=$('.search input'),f=$('.search select');
 function search(){
  let count=0;
  all('.categoria').forEach(section=>{
   const rows=[...section.querySelectorAll('.piatto')];
   rows.forEach(r=>{
    r.hidden=!r.innerTextFallback?.includes(q.value.toLowerCase().trim())||!!(f.value&&!(f.value==='photo'?r.querySelector('img'):r.dataset[f.value]));
    if(!r.hidden)count++
   });
   section.hidden=!rows.some(x=>!x.hidden);
   $('#indice a[href="#'+section.id+'"]').parentElement.hidden=section.hidden
  });
  $('.search output').textContent=count?count+(count===1?' risultato':' risultati'):'Nessun risultato. Prova un altro ingrediente.'
 }
 all('.piatto').forEach(r=>r.innerTextFallback=r.textContent.toLowerCase());
 q.oninput=f.onchange=search;$('.search button').onclick=()=>{q.value=f.value='';search();q.focus()};
 $('#indice').insertAdjacentHTML('afterend','<select id="jump" aria-label="Vai alla categoria"><option value="">Vai alla categoria…</option>'+all('#indice a').map(a=>'<option value="'+a.hash+'">'+esc(a.textContent)+'</option>').join('')+'</select>');
 $('#jump').onchange=e=>{if(!e.target.value)return;$('.search button').click();location.hash=e.target.value;e.target.value=''}
}
const pictures=all('.galleria img,.piatto__foto,.forte__foto');
pictures.forEach((pic,start)=>{
 pic.tabIndex=0;pic.setAttribute('role','button');pic.setAttribute('aria-label','Ingrandisci '+(pic.alt||pic.parentElement.querySelector('h3')?.textContent));
 pic.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();pic.click()}};
 pic.onclick=()=>{
  let i=start;
  const d=modal('<img class="zoom" alt=""><div class="tools"><button aria-label="Indietro">←</button><span></span><button aria-label="Avanti">→</button></div>');
  const show=n=>{i=(n+pictures.length)%pictures.length;const el=pictures[i];d.querySelector('img').src=el.src;d.querySelector('span').textContent=el.alt||el.parentElement.querySelector('h3')?.textContent};
  d.querySelector('.tools button').onclick=()=>show(i-1);d.querySelector('.tools button:last-child').onclick=()=>show(i+1);
  d.onkeydown=e=>{if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)};show(i)
 }
});
if($('#scheda')){
 const id=new URLSearchParams(location.search).get('d'),p=DRINK.categorie.flatMap(c=>c.drink||[]).find(x=>x.id===id),s=p?.scheda;
 if(s?.foto?.video){
  $('#scheda').insertAdjacentHTML('beforeend',`<div class="tools"><button id="scrub">Scorri la preparazione ↓</button><button id="mix">Personalizza il drink</button></div>`);
  $('#scrub').onclick=()=>{
   const d=modal('<div class="track"><div><video muted playsinline preload="auto" src="'+esc(s.foto.video.src)+'"></video><output>Scorri per iniziare ↓</output><input type="range" min="0" max="1000" value="0" aria-label="Preparazione"></div></div>');
   d.classList.add('cinema');const v=d.querySelector('video'),control=d.querySelector('input');
   function seek(){
    const t=control.value/1000*s.foto.video.fine;
    if(v.readyState)v.currentTime=Math.min(t,v.duration-.01);
    const step=s.foto.video.passi.filter(a=>a<=t).length;
    d.querySelector('output').textContent=t>=s.foto.video.fine?'Pronto!':step?s.ingredienti[step-1].nome:'Scorri per iniziare ↓'
   }
   d.onscroll=()=>{control.value=1000*d.scrollTop/(d.scrollHeight-d.clientHeight);seek()};
   v.onloadedmetadata=control.oninput=seek
  };
  $('#mix').onclick=()=>{
   const d=modal(`<h2>${esc(p.nome)}</h2><img class="mixpic" alt="Anteprima indicativa"><label>Versione<select><option>Classico</option>${s.varianti.map(v=>'<option>'+esc(v.nome)+'</option>').join('')}</select></label><p></p><label><input type="checkbox" checked> Con arancia</label><label>Ghiaccio<select><option>Normale</option><option>Poco</option><option>Abbondante</option></select></label><a class="gold" target="_blank" rel="noopener">Chiedi prezzo e disponibilità ↗</a>`);
   const [version,ice]=d.querySelectorAll('select'),orange=d.querySelector('input');
   d.onchange=()=>{
    d.querySelector('img').src=orange.checked?s.foto.finale:s.foto.senzaFetta;
    d.querySelector('p').textContent=s.varianti[version.selectedIndex-1]?.testo||p.descrizione;
    d.querySelector('a').href=wa('Ciao! Quanto costa e posso avere '+p.nome+' ('+version.value+'), ghiaccio '+ice.value+(orange.checked?', con':', senza')+' arancia?')
   };d.onchange()
  }
 }
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.animate([{opacity:.3,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420})}}));
 all('.sezione .testa-sezione,.galleria figure').forEach(x=>io.observe(x))
}
})();
