// Flip through the records like a crate: the front sleeve stands up, the rest wait behind it.
const records=items.filter(i=>i.cat==='Albums'),sleeves=$('#sleeves');
let cratePos=0,crateFrom='library',crateDrag=null;
const crateItem=()=>records[clamp(round(cratePos),0,records.length-1)];
for(const [n,i] of records.entries()){
 const s=document.createElement('button'),art=covers[i.id];s.className='sleeve';s.setAttribute('aria-label',i.name+', '+i.author);
 if(art)s.style.backgroundImage=`url(${art.replace('front-250','front-500')})`;else s.textContent=i.name;
 s.onclick=()=>{if(crateDrag?.moved)return;if(n===round(cratePos))detail(i,'crate');else flip(n)};
 sleeves.append(s);
}
function layCrate(snap){
 sleeves.classList.toggle('dragging',!snap);
 [...sleeves.children].forEach((s,n)=>{
  const d=n-cratePos,back=max(0,d),gone=clamp(-d,0,1);
  s.style.transform=`translateY(${-back*11+gone*62}%) translateZ(${-back*60}px) rotateX(${-gone*74}deg)`;
  s.style.opacity=d<-.9?0:d>5?0:1-gone*.9;s.style.zIndex=200-round(back*2)+(d<0?1:0);s.style.pointerEvents=d<-.5?'none':'';s.tabIndex=n===round(cratePos)?0:-1;
 });
 if(!snap)return;
 const i=crateItem();$('#crateInfo b').textContent=i.name;$('#crateInfo span').textContent=i.author;
 $('#crateInfo small').textContent=i.where+(i.unsure?' · title unconfirmed':'');
 $('#older').disabled=!round(cratePos);$('#newer').disabled=round(cratePos)===records.length-1;
 if(page==='crate')try{history.replaceState(null,'',location.href.split('#')[0]+'#crate/'+i.id)}catch{}
}
function flip(n){cratePos=clamp(round(n),0,records.length-1);layCrate(true)}
function crate(i,from){
 if(from)crateFrom=from;if(i)cratePos=max(0,records.indexOf(i));
 change('crate');control('#left','back',crateFrom==='room'?'Back to room':'Back to library',leaveCrate);on('#right',false);layCrate(true);
}
function leaveCrate(){if(crateFrom==='room')showRoom();else{shelfKind='Albums';shelve();library()}}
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
