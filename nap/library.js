// Browse the books by cover. Each card says where the book lives.
const volumes=items.filter(i=>i.cat==='Books').sort((a,b)=>a.name.localeCompare(b.name)),lookup=$('#library input');
function blank(i){const d=document.createElement('div');d.className='blank';d.textContent=i.name;return d}
function shelve(){
 const q=norm(lookup.value.trim()).split(/\s+/),grid=$('#covers');grid.replaceChildren();
 for(const i of volumes){
  if(!q.every(w=>norm([i.name,i.author,i.place].join(' ')).includes(w)))continue;
  const b=document.createElement('button');b.className='volume';
  if(covers[i.id]){const img=new Image();img.loading='lazy';img.alt='';img.src=`https://covers.openlibrary.org/b/id/${covers[i.id]}-M.jpg`;img.onerror=()=>img.replaceWith(blank(i));b.append(img)}else b.append(blank(i));
  for(const [tag,text,name] of [['b',i.name],['span',i.author],['span',i.where+(i.unsure?' · title unconfirmed':''),'where']]){const e=document.createElement(tag);e.textContent=text;if(name)e.className=name;b.append(e)}
  b.onclick=()=>detail(i,'library');grid.append(b);
 }
 on('#none',!grid.childElementCount);
}
function library(){change('library');control('#left','objects','All objects',gallery);on('#right',false)}
lookup.oninput=shelve;shelve();
{const b=document.createElement('button');b.textContent='Book library';b.onclick=()=>{toggleFilter();library()};$('#scale').before(b)}
