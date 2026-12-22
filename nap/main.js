const $=s=>document.querySelector(s),on=(s,v)=>$(s).hidden=!v,clamp=(x,a,b)=>max(a,min(b,x));
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),catalog=new Map(items.map(i=>[i.id,i]));
const icons={room:'M3 7.4 12 2l9 5.4v10L12 22l-9-4.6Z M3 7.4l9 5 9-5M12 12.4V22',filter:'M2 7h4m5 0h11M2 17h11m5 0h4 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',back:'M20 12H4m7-7-7 7 7 7',objects:'M3 7h4v10H3zM10 7h4v10h-4zM17 7h4v10h-4z',close:'M6 6l12 12M6 18 18 6',save:'M6 3h12v18l-6-4-6 4Z',mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12'};
function control(selector,icon,name,action,filled=false){const button=$(selector);button.hidden=false;button.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[icon]}" fill="${filled?'currentColor':'none'}"/></svg>`;button.title=name;button.setAttribute('aria-label',name);button.onclick=action}
const studio=makeStudio(),table=tabletop(studio),left=$('#left'),right=$('#right'),shelf=$('#shelf'),input=$('#filter input');
let fromLibrary=false,popping=false,page='objects',selected,previous='objects',category='All',scroll=0,hovered=null,tipTimer=0,details=null;
const saved=new Set();try{for(const id of JSON.parse(localStorage.getItem('rooms-saves')||'[]'))if(catalog.has(id))saved.add(id)}catch{}
const norm=s=>s.normalize('NFD').toLowerCase().replace(/[̀-ͯ’']/g,'');
function dismiss(){clearTimeout(tipTimer);on('#hint',false);hovered=null}
function label(text,x,y){const el=$('#hint');el.textContent=text;el.hidden=false;el.style.left=clamp(x-el.offsetWidth/2,8,innerWidth-el.offsetWidth-8)+'px';el.style.top=clamp(y,8,innerHeight-el.offsetHeight-8)+'px'}
function change(next,keep){
 if(flight?.source)finishFlight();
 dismiss();on('#filter',false);if(page==='objects'&&next!==page)scroll=window.scrollY;
 const forward=!popping&&next!==page&&next!=='objects';page=next;document.body.dataset.page=page;
 for(const name of ['objects','detail','room','library','crate'])on('#'+name,name===page||name===keep);
 if(page!=='room')hush();if(page==='objects')window.scrollTo(0,scroll);
 const hash=page==='objects'?'':page==='library'?'#library':page==='crate'?'#crate/'+crateItem().id:page==='detail'?'#'+selected.id:'#room'+(targetItem?'/'+targetItem.id:'');
 try{history[forward?'pushState':'replaceState'](null,'',location.href.split('#')[0]+hash)}catch{}
}
const views={lamp:.24,ship:-.52,broad:.33,chair:.55,monitor:-.37,navy:.55,warm:-.51,mug:-.34,car:.86,bed:.23,blue:-.32,micro:.4,screen:.33,stack:.34,otter:-.24,desk:.68,side:-.55,mat:.46,cabinet:-.55};
function initial(i){return views[i.id]??(i.place ? .38 : (items.indexOf(i)%2?-.43:.43))}
function model(c,i,a){table.object(i.id,a,c);c.angle=a}
// The table rests until an object is approached, like a shelf in a quiet shop.
const showing=new Set();const observe=new IntersectionObserver(entries=>{for(const e of entries){const c=e.target;if(!c.isConnected||!e.isIntersecting){showing.delete(c);continue}showing.add(c);if(!c.done){const i=catalog.get(c.dataset.id);model(c,i,initial(i));c.done=true}}},{rootMargin:'65px'});
function filterButton(){control('#right',$('#filter').hidden?'filter':'close',$('#filter').hidden?'Search and filter':'Close filters',toggleFilter,category!=='All'||!!input.value)}
function toggleFilter(){dismiss();const open=$('#filter').hidden;on('#filter',open);filterButton();if(open&&matchMedia('(hover:hover)').matches)input.focus({preventScroll:true});else input.blur()}
function gallery(){
 fromLibrary=false;change('objects');if(category==='Saved')list();
 for(const c of showing)if(!c.done){const i=catalog.get(c.dataset.id);model(c,i,initial(i));c.done=true}
 control('#left','room','Explore the room',()=>swapViews(true));filterButton()
}
function list(){
 dismiss();observe.disconnect();showing.clear();const q=norm(input.value.trim()).split(/\s+/);
 const matches=arrangement.map(id=>catalog.get(id)).filter(i=>(category==='All'||category===i.cat||category==='Saved'&&saved.has(i.id))&&q.every(w=>norm([i.name,i.cat,i.author,i.q,i.place].join(' ')).includes(w)));
 const fragment=document.createDocumentFragment();for(const i of matches){
  const b=document.createElement('button');b.className='piece';b.dataset.id=i.id;b.setAttribute('aria-label',i.name);
  const c=document.createElement('canvas');c.dataset.id=i.id;c.width=360;c.height=288;c.setAttribute('aria-hidden','true');b.append(c);fragment.append(b);
  b.onpointerenter=e=>{if(e.pointerType!=='mouse'||!$('#filter').hidden)return;dismiss();hovered={c,i,start:performance.now()};tipTimer=setTimeout(()=>{const rect=b.getBoundingClientRect();label(i.name,rect.left+rect.width/2,rect.bottom-12)},430)};
  b.onpointerleave=()=>{if(hovered?.c===c){dismiss();model(c,i,initial(i))}};
  b.onclick=()=>detail(i,'objects',c);
 }
 shelf.replaceChildren(fragment);for(const c of shelf.querySelectorAll('canvas'))observe.observe(c);on('#empty',!matches.length);
 $('#empty').textContent=category==='Saved'&&!saved.size?'Nothing saved yet.':'No matches.';
 document.querySelectorAll('#categories button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===category));
 scroll=0;window.scrollTo(0,0);
}
for(const name of ['All','Saved',...new Set(items.map(i=>i.cat))]){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{category=name;input.value='';list();toggleFilter()};$('#categories').append(b)}
input.oninput=list;input.onkeydown=e=>{if(e.key==='Enter'){toggleFilter();if(shelf.childElementCount===1)shelf.firstChild.click()}};
$('#scale').onclick=()=>{$('#scale').textContent=shelf.classList.toggle('large')?'Smaller objects':'Larger objects';toggleFilter()};
window.addEventListener('scroll',dismiss,{passive:true});
function saveButton(){const yes=saved.has(selected.id);control('#right','save',yes?'Unsave':'Save',()=>{if(yes)saved.delete(selected.id);else saved.add(selected.id);try{localStorage.setItem('rooms-saves',JSON.stringify([...saved]))}catch{}saveButton()},yes)}
function detail(i,from,source){
 const start=source&&!reduced.matches ? source.getBoundingClientRect() : null;
 selected=i;previous=from;change('detail',start&&from);control('#left','back',from==='room'?'Back to room':from==='library'?'Back to library':from==='crate'?'Back to flipping':'Back to objects',back);saveButton();
 const c=$('.specimen canvas');details={i,c,source,a:initial(i),paused:reduced.matches};model(c,i,details.a);
 $('h1').textContent=i.name;$('#author').textContent=[i.author,i.where].filter(Boolean).join(' · ');on('#author',!!(i.author||i.where));
 // The real cover is fetched only now, for this one book or record; the drawn model stays a tap away.
 const art=coverUrl(i,true),spec=$('.specimen'),img=$('#cover img'),swap=$('#swap');spec.classList.remove('real');on('#cover',false);on('#swap',false);img.onload=img.onerror=null;
 if(art){
  const show=real=>{spec.classList.toggle('real',real);on('#cover',real);swap.textContent=real?'Show the model':'Show the real cover'};
  $('#cover').className=i.cat==='Albums'?'square':'';$('#cover').onclick=swap.onclick=()=>show(!spec.classList.contains('real'));
  img.onload=()=>{if(selected===i&&img.naturalWidth>20){on('#swap',true);show(true)}};img.src=art;
 }
 const things=!['Books','Albums'].includes(i.cat);$('#note').textContent=i.note;on('#note',things);$('#specs').replaceChildren(...(i.specs??[]).map(t=>{const li=document.createElement('li');li.textContent=t;return li}));on('#specs',!!i.specs);$('#from').textContent=i.from?'Figures from '+i.from+'.':'';on('#from',!!i.from);
 $('#shops').innerHTML=[...(i.link?[['Maker’s page',i.link]]:[]),...shops(i)].slice(0,2).map(([name,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${name}</a>`).join('');
 $('#find').onclick=()=>{if(from==='room')return back();fromLibrary=from==='library';enterRoom(i,true)};
 $('#detail').scrollTop=0;
 if(start)liftObject(i,source,start,c);
}
// Test the ink at press time, not the rectangular canvas or its soft shadow.
function onModel(c,e){
 const b=c.getBoundingClientRect(),k=c.width/b.width,r=Math.ceil(3*k);
 const x=round((e.clientX-b.left)*k),y=round((e.clientY-b.top)*k);
 const data=c.getContext('2d').getImageData(x-r,y-r,2*r+1,2*r+1).data;
 for(let j=3;j<data.length;j+=4)if(data[j]>180)return true;
 return false;
}
const panel=$('#detail');
panel.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button,a'))return;
 const canvas=e.target===details.c;
 details.drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:details.a,canvas,inside:canvas&&onModel(details.c,e),moved:false};
 panel.setPointerCapture(e.pointerId);
};
panel.onpointermove=e=>{
 const d=details.drag;if(!d||d.id!==e.pointerId)return;
 if(hypot(e.clientX-d.x,e.clientY-d.y)>=5)d.moved=true;
 if(d.canvas&&d.moved){finishFlight();details.a=d.a+.014*(e.clientX-d.x);model(details.c,details.i,details.a)}
};
panel.onpointerup=e=>{
 const d=details.drag;if(!d||d.id!==e.pointerId)return;
 details.drag=null;
 if(d.moved||hypot(e.clientX-d.x,e.clientY-d.y)>=5)return;
 if(d.inside)details.paused=!details.paused;
};
panel.onlostpointercapture=panel.onpointercancel=e=>{if(details.drag?.id===e.pointerId)details.drag=null};
function back(){
 if(page==='room')return fromLibrary?library():swapViews(false);
 if(page==='crate')return leaveCrate();
 if(page==='detail'){
  if(!reduced.matches&&details.source)return returnObject(details.source);
  if(previous==='room')return showRoom();
  if(previous==='library')return library();
  if(previous==='crate')return crate(selected);
 }
 gallery();
}
document.onkeydown=e=>{
 if(flight?.source&&e.key==='Escape'){e.preventDefault();back();return}
 if(flight?.source&&flight.into)return;
 if(flight?.source)finishFlight();
 if(flight){if(e.key==='Escape')finishFlight();else if(e.key!=='Enter'&&e.key!==' ')e.preventDefault();return}
 if(e.key==='Escape'){e.preventDefault();if(!$('#filter').hidden)toggleFilter();else if(page!=='objects')back();else if(category!=='All'||input.value){category='All';input.value='';list();filterButton()}return}
 if(e.target===input)return;
 if(e.key==='/'&&page==='objects'){e.preventDefault();if($('#filter').hidden)toggleFilter();else input.focus()}
 if(page==='room')roomKey(e);
 if(page==='crate')crateKey(e);
 if(page==='detail'&&['ArrowLeft','ArrowRight'].includes(e.key)){details.a+=e.key==='ArrowLeft'?-.19:.19;model(details.c,details.i,details.a)}
};
let last=0;
function tick(time){requestAnimationFrame(tick);if(flight){last=time;stepFlight(time);return}if(time-last<(page==='room'?32:49))return;const dt=min(.085,(time-last)/1000);last=time;
 if(!outside)refreshOutdoors(Date.now());
 if(page==='room'){updateSky(dt);roomTick(time/1000,dt)}
 if(page==='detail'&&!details.paused&&!details.drag){details.a+=.24*dt*(1-.6*cos(details.a));model(details.c,details.i,details.a)}
 if(page==='objects'&&!reduced.matches&&hovered&&showing.has(hovered.c)){
  const {c,i,start}=hovered;model(c,i,initial(i)+.31*(time-start)/1000);
 }
}
function route(){const [name,id]=location.hash.slice(1).split('/');if(name==='room')enterRoom(catalog.get(id));else if(name==='crate')crate(catalog.get(id));else if(name==='library')library();else if(catalog.has(name))detail(catalog.get(name),'objects');else gallery()}
window.addEventListener('popstate',()=>{if(flight?.source)finishFlight();popping=true;try{route()}finally{popping=false}});
function start(){bindMotion();list();popping=true;route();popping=false}
