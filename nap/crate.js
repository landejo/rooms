// Flip through records or books like a crate: the front one stands up, the rest wait behind it.
const sleeves=$('#sleeves');
let records=items.filter(i=>i.cat==='Albums'),cratePos=0,crateFrom='library',crateDrag=null;
const crateItem=()=>records[clamp(round(cratePos),0,records.length-1)];
function fillCrate(list){
 records=list;sleeves.classList.toggle('tall',list[0].cat==='Books');
 sleeves.replaceChildren(...list.map((i,n)=>{
  const s=document.createElement('button');s.className='sleeve';s.setAttribute('aria-label',[i.name,i.author].filter(Boolean).join(', '));s.textContent=i.name;
  s.onclick=()=>{if(crateDrag?.moved)return;if(n===round(cratePos))detail(i,'crate');else flip(n)};return s;
 }));
}
function layCrate(snap){
 sleeves.classList.toggle('dragging',!snap);
 [...sleeves.children].forEach((s,n)=>{
  const d=n-cratePos,back=max(0,d),gone=clamp(-d,0,1);
  // Only the few sleeves near the front fetch their art.
  if(abs(d)<7&&!s.art){s.art=true;const url=coverUrl(records[n],true);if(url){const img=new Image();img.onload=()=>{s.style.backgroundImage=`url(${url})`;s.textContent=''};img.src=url}}
  s.style.transform=`translateY(${-back*11+gone*62}%) translateZ(${-back*60}px) rotateX(${-gone*74}deg)`;
  s.style.opacity=d<-.9?0:d>5?0:1-gone*.9;s.style.zIndex=1000-round(back*2)+(d<0?1:0);s.style.pointerEvents=d<-.5||d>5?'none':'';s.tabIndex=n===round(cratePos)?0:-1;
 });
 if(!snap)return;
 const i=crateItem();$('#crateInfo b').textContent=i.name;$('#crateInfo span').textContent=i.author;
 $('#crateInfo small').textContent=`${round(cratePos)+1} of ${records.length} · `+i.where+(i.todo?' · to be identified':i.unsure?' · title unconfirmed':'');
 $('#older').disabled=!round(cratePos);$('#newer').disabled=round(cratePos)===records.length-1;
 if(page==='crate')try{history.replaceState(null,'',location.href.split('#')[0]+'#crate/'+i.id)}catch{}
}
function flip(n){cratePos=clamp(round(n),0,records.length-1);layCrate(true)}
// With no list given, keep the crate being flipped through if this item is in it; otherwise everything of its kind.
function crate(i,from,list){
 if(from)crateFrom=from;
 if(!list&&(!sleeves.childElementCount||i&&!records.includes(i)))list=items.filter(j=>j.cat===(i?.cat==='Books'?'Books':'Albums'));
 if(list)fillCrate(list);
 cratePos=i?max(0,records.indexOf(i)):list?0:cratePos;
 change('crate');control('#left','back',crateFrom==='room'?'Back to room':'Back to library',leaveCrate);on('#right',false);layCrate(true);
}
function leaveCrate(){if(crateFrom==='room')showRoom();else{if(shelfKind!==records[0].cat){shelfKind=records[0].cat;shelfPlace='';shelve()}library()}}
function crateKey(e){
 const step={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
 if(step){e.preventDefault();flip(round(cratePos)+step)}
 if(e.key==='Home')flip(0);if(e.key==='End')flip(records.length-1);
}
$('#older').onclick=()=>flip(round(cratePos)-1);$('#newer').onclick=()=>flip(round(cratePos)+1);
const crateStage=$('#crate');
crateStage.onpointerdown=e=>{if(e.button===0&&!e.target.closest('#crateInfo'))crateDrag={id:e.pointerId,x:e.clientX,y:e.clientY,pos:cratePos,moved:false}};
crateStage.onpointermove=e=>{
 const d=crateDrag;if(!d||d.id!==e.pointerId)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&hypot(dx,dy)<6)return;
 if(!d.moved){d.moved=true;crateStage.setPointerCapture(e.pointerId)}
 // Pull a sleeve down toward you, or swipe it aside, to see the next one.
 cratePos=clamp(d.pos+(dy-dx)/110,-.3,records.length-.7);layCrate(false);
};
crateStage.onpointerup=crateStage.onpointercancel=e=>{const d=crateDrag;if(!d||d.id!==e.pointerId)return;if(d.moved)flip(cratePos);setTimeout(()=>crateDrag=null)};
let crateWheel=0;
crateStage.onwheel=e=>{e.preventDefault();const t=performance.now();if(t-crateWheel<140||abs(e.deltaY)+abs(e.deltaX)<4)return;crateWheel=t;flip(round(cratePos)+(e.deltaY+e.deltaX>0?1:-1))};
