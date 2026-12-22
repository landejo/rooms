// Browse the books and albums by cover. Each card says where it lives.
const lookup=$('#library input');let shelfKind='Books',shelfScroll=0;
function blank(i){const d=document.createElement('div');d.className='blank';d.textContent=i.name;return d}
function shelve(){
 const q=norm(lookup.value.trim()).split(/\s+/),grid=$('#covers');grid.replaceChildren();grid.className=shelfKind==='Albums'?'square':'';
 for(const i of items.filter(i=>i.cat===shelfKind).sort((a,b)=>a.name.localeCompare(b.name))){
  if(!q.every(w=>norm([i.name,i.author,i.place].join(' ')).includes(w)))continue;
  const b=document.createElement('button'),art=covers[i.id];b.className='volume';
  if(art){const img=new Image();img.loading='lazy';img.alt='';img.src=typeof art==='number'?`https://covers.openlibrary.org/b/id/${art}-M.jpg`:art;img.onerror=()=>img.replaceWith(blank(i));b.append(img)}else b.append(blank(i));
  for(const [tag,text,name] of [['b',i.name],['span',i.author],['span',i.where+(i.todo?' · to be identified':i.unsure?' · title unconfirmed':''),'where']]){const e=document.createElement(tag);e.textContent=text;if(name)e.className=name;b.append(e)}
  b.onclick=()=>{shelfScroll=window.scrollY;detail(i,'library')};grid.append(b);
 }
 on('#none',!grid.childElementCount);
 on('#dig',shelfKind==='Albums');
 document.querySelectorAll('#kinds button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===shelfKind));
}
function library(){fromLibrary=false;change('library');control('#left','objects','All objects',gallery);on('#right',false);window.scrollTo(0,shelfScroll)}
for(const kind of ['Books','Albums']){const b=document.createElement('button');b.textContent=kind;b.onclick=()=>{shelfKind=kind;shelfScroll=0;shelve()};$('#kinds').append(b)}
{const b=document.createElement('button');b.id='dig';b.textContent='Flip through';b.onclick=()=>{shelfScroll=0;crate(null,'library')};$('#kinds').append(b)}
lookup.oninput=()=>{shelfScroll=0;shelve()};shelve();
{const b=document.createElement('button');b.textContent='Books and albums';b.onclick=()=>{toggleFilter();library()};$('#scale').before(b)}
