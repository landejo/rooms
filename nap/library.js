// Browse the books and albums by cover. Each card says where it lives.
const lookup=$('#library input');let shelfKind='Books',shelfPlace='',shelfScroll=0,shown=[];
function blank(i){const d=document.createElement('div');d.className='blank';d.textContent=i.name;return d}
const coverUrl=(i,big)=>{const art=covers[i.id];return !art?'':typeof art==='number'?`https://covers.openlibrary.org/b/id/${art}-${big?'L':'M'}.jpg`:art.startsWith('gb:')?`https://books.google.com/books/publisher/content/images/frontcover/${art.slice(3)}?fife=${big?'w480-h720':'w240-h360'}`:big?art.replace('front-250','front-500'):art};
// A place is a piece of furniture or one floor stack; its piles keep their own headings.
const whereabouts=i=>i.place.split(' · ')[0];
function shelve(){
 const q=norm(lookup.value.trim()).split(/\s+/),grid=$('#covers');grid.replaceChildren();grid.className=shelfKind==='Albums'?'square':'';
 const kind=items.filter(i=>i.cat===shelfKind),regions=[...new Set(kind.map(whereabouts))];
 if(!regions.includes(shelfPlace))shelfPlace='';
 $('#places').replaceChildren(...['',...regions].map(r=>{const b=document.createElement('button');b.textContent=(r||'Everywhere')+' · '+kind.filter(i=>!r||whereabouts(i)===r).length;b.setAttribute('aria-pressed',r===shelfPlace);b.onclick=()=>{shelfPlace=r;shelfScroll=0;shelve();b.scrollIntoView?.({block:'nearest',inline:'center'})};return b}));
 // Everywhere is alphabetical; one place is shown as it sits, pile by pile from the top.
 shown=(shelfPlace?kind.filter(i=>whereabouts(i)===shelfPlace):kind.slice().sort((a,b)=>a.name.localeCompare(b.name))).filter(i=>q.every(w=>norm([i.name,i.author,i.place].join(' ')).includes(w)));
 let pile;
 for(const i of shown){
  if(shelfPlace&&i.place!==pile){pile=i.place;const h=document.createElement('h2');h.textContent=pile+(i.cat==='Albums'?' · left to right':/upright|leaning|bowl/.test(pile)?'':' · top to bottom');grid.append(h)}
  const b=document.createElement('button'),art=coverUrl(i);b.className='volume';
  if(art){const img=new Image();img.loading='lazy';img.alt='';img.src=art;img.onerror=()=>img.replaceWith(blank(i));b.append(img)}else b.append(blank(i));
  for(const [tag,text,name] of [['b',i.name],['span',i.author],['span',i.where+(i.todo?' · to be identified':i.unsure?' · title unconfirmed':''),'where']]){const e=document.createElement(tag);e.textContent=text;if(name)e.className=name;b.append(e)}
  b.onclick=()=>{shelfScroll=window.scrollY;detail(i,'library')};grid.append(b);
 }
 on('#none',!shown.length);$('#dig').disabled=!shown.length;
 document.querySelectorAll('#kinds button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===shelfKind));
}
function library(){fromLibrary=false;change('library');control('#left','objects','All objects',gallery);on('#right',false);window.scrollTo(0,shelfScroll)}
for(const kind of ['Books','Albums']){const b=document.createElement('button');b.textContent=kind;b.onclick=()=>{shelfKind=kind;shelfPlace='';shelfScroll=0;shelve()};$('#kinds').append(b)}
// Flip through whatever is showing, in the order it is showing.
{const b=document.createElement('button');b.id='dig';b.textContent='Flip through';b.onclick=()=>{shelfScroll=window.scrollY;crate(null,'library',shown)};$('#kinds').append(b)}
lookup.oninput=()=>{shelfScroll=0;shelve()};shelve();
{const b=document.createElement('button');b.textContent='Books and albums';b.onclick=()=>{toggleFilter();library()};$('#scale').before(b)}
