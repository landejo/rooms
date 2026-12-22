const stage=$('#play'),world=$('#world'),view=$('#studioView'),overlay=$('#overlay'),paint=overlay.getContext('2d');
let drawStudio,angle=home,shownAngle=NaN,dirty=true,fit=1,zoom=1,pan=[0,0],targetItem=null,lastRoomTime=-1,now=0,gesture=false,look=null;
const pointer=new Map();
let frame,mousePoint=null,orbit=0,step=1;
const screen=p=>projection(p,angle);
function sizeRoom(){
 if(!stage.clientWidth||!stage.clientHeight)return;
 const w=stage.clientWidth,h=stage.clientHeight;
 fit=max(.12,min((w-20)/608,(h-26)/546));
 // A fixed grid of square ink cells, each a whole number of display pixels.
 // Zoom changes the geometry projected onto this grid, never the cell size.
 step=max(1,round(devicePixelRatio*max(clamp(min(w,h)/460,1.25,2.4),max(w,h)/2048)))/devicePixelRatio;
 const W=max(4,Math.ceil(w/step)),H=max(4,Math.ceil(h/step));
 for(const c of [view,overlay]){c.style.width=W*step+'px';c.style.height=H*step+'px'}
 if(view.width!==W||view.height!==H){view.width=overlay.width=W;view.height=overlay.height=H}
 placeRoom();
}
function placeRoom(){
 for(let k=0;k<2;k++){const limit=(zoom-1)*(k?273:304);pan[k]=clamp(pan[k],-limit,limit)}
 // Only the shadow and the logical bounds used by object flights scale in CSS.
 world.style.transform=`translate(-50%,-50%) translate(${round(fit*pan[0])}px,${round(fit*pan[1])}px) scale(${fit*zoom})`;
 dirty=true;
}
function roomFrame(){
 // Move the orthographic camera along its right and up axes so the cursor's
 // anchor, projection, pick map and visible pixels use the very same crop.
 const unit=roomWidth/(608*fit*zoom),w=view.width*step,h=view.height*step;
 const x=stage.clientWidth/2+round(fit*pan[0]),y=stage.clientHeight/2+round(fit*pan[1]);
 const dx=(w/2-x)*unit,dy=(y-h/2)*unit;
 const c=cos(angle),s=sin(angle),d=sin(pitch)*dy;
 return {width:w*unit,x:x/step,y:y/step,center:[origin[0]+c*dx-s*d,origin[1]+cos(pitch)*dy,origin[2]-s*dx-c*d]};
}
new ResizeObserver(sizeRoom).observe(stage);
function setZoom(z,x=304,y=273){const old=zoom;zoom=clamp(z,1,4);if(zoom===1)aside=null;pan[0]+=(old-zoom)*(x-304);pan[1]+=(old-zoom)*(y-273);placeRoom()}
function resetView(){look=null;zoom=1;pan=[0,0];aside=null;targetItem=null;caption();placeRoom()}
function caption(){const i=page==='room'&&targetItem;on('#caption',!!i);if(i)$('#caption').textContent=[i.name,i.where].filter(Boolean).join(' · ')}
// The angle that shows a place, what to move aside for it, and how close to go.
function viewFor(i){
 if(i?.wall)return [Math.PI-.15,['bed','dog'],2.8];
 if(i?.place?.startsWith('Right nightstand · lower'))return [.05,['armchair']];
 if(i?.place?.startsWith('Floor in front'))return [-.24];
 if(i?.place?.includes('upright row'))return [.34];
 if(i?.id==='yarn')return [.05];
 return [home];
}
// Ring the one book or record being looked for, so it stands out from its pile.
function markTarget(t){
 const d=table.pixels;if(!targetItem||!d)return;
 const id=studio.groups.indexOf(studio.products.get(targetItem.id))+1,{width:w,height:h}=overlay;
 const is=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[((h-1-y)*w+x)*4]===id;
 paint.fillStyle=floor(t*2.5)%2?'#ffd84a':'#fff6c2';
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!is(x,y)&&(is(x-1,y)||is(x+1,y)||is(x,y-1)||is(x,y+1)))paint.fillRect(x,y,1,1);
}
function prepareRoom(){
 sizeRoom();
 if(!drawStudio)drawStudio=renderer(view,studio,true);
 roomTick(performance.now()/1000,0);
}
function showRoom(){
 change('room');if(fromLibrary)control('#left','back','Back to library',library);else control('#left','objects','All objects',()=>swapViews(false));soundButton();
 prepareRoom();caption();
}
function enterRoom(i,fromDetail=false){
 const [turn,hide,close=2.15]=viewFor(i);
 resetView();angle=turn;targetItem=i;aside=hide?new Set(hide):null;
 if(i){
  const mesh=studio.products.get(i.id),[x,y]=screen(mesh.pin);
  const z=clamp(roomWidth*.72/mesh.width,1.15,close);
  look={to:[(304-x)*z,(273-y)*z],z,t:fromDetail?1:0};
 }
 if(fromDetail&&!reduced.matches)return returnObject(world);
 showRoom();
}
function weather(t){
 const d=table.pixels,{width:w,height:h}=overlay,k=w*roomWidth/frame.width/608;
 const left=frame.x-304*k,top=frame.y-273*k;
 paint.clearRect(0,0,w,h);
 const {rain,snow,wind,light}=outside??{rain:.5,snow:0,wind:0,light:0};
 if(!rain&&!snow)return;
 paint.fillStyle=snow?'#ffffffef':light>.44?'#506e926e':'#dbe2ff99';
 const glass=j=>d[j+2]===10&&d[j+3]===255;
 for(let i=0;i<(rain+snow)*4400;i++){
  const drift=wind*t*19+(snow?4*sin(t+i):0);
  const x=floor(left+k*((i*137+floor(i*i*.79)+drift+608)%608)),y=floor(top+k*((i*51.41+t*(snow?9+i%11:33+i%34))%546));
  if(x<0||x>=w||y<0||y>=h)continue;
  const j=((h-1-y)*w+x)*4;
  if(!glass(j))continue;
  paint.fillRect(x,y,1,1);
  if((rain||i%4===0)&&glass(j-w*4))paint.fillRect(x,y+1,1,1);
  if(snow&&i%4===0&&x+1<w&&glass(j+4))paint.fillRect(x+1,y,1,1);
 }
}
function orbitRoom(dt){
 if(reduced.matches||pointer.size||look||zoom>1){orbit=0;return}
 const over=mousePoint&&table.hit(...mousePoint);
 orbit=clamp(orbit+dt*(over?-1/.58:1/.95),0,1);
 angle+=tau/96*dt*smooth(0,1,orbit);
}
let raised=null,risePhase=0;
function hoverRoom(dt){
 // Pick at rest so the lift can't move a small object out from under the cursor.
 const item=mousePoint&&!look&&!(pointer.size&&gesture)&&page==='room'&&itemAt(...mousePoint);
 stage.classList.toggle('over',!!item);
 const target=item?studio.products.get(item.id):null;
 if(reduced.matches||page!=='room'||pointer.size&&gesture){raised=null;risePhase=0}
 else{
  if(!raised)raised=target;
  if(raised)risePhase=clamp(risePhase+dt*(raised===target?1/.25:-1/.18),0,1);
  if(!risePhase)raised=null;
 }
 // The light pass samples twice per ink cell. Redraw only on a visible step.
 const rise=round(4*smooth(0,1,risePhase))/2;
 if(rise===(frame.rise??0)&&(!rise||frame.raised===raised))return false;
 frame={...frame,raised,rise};return true;
}
function roomTick(time,dt){
 orbitRoom(dt);
 if(look){
  look.t=reduced.matches?1:min(1,look.t+dt*1.4);
  const q=smooth(0,1,look.t);zoom=1+(look.z-1)*q;pan=look.to.map(v=>v*q);placeRoom();if(look.t===1)look=null;
 }
 const moved=dirty||angle!==shownAngle;
 if(moved){
  frame=roomFrame();table.scan(angle,frame,view.width,view.height);shownAngle=angle;
 }
 const lifted=hoverRoom(dt);
 if(!moved&&!lifted&&(reduced.matches||time-lastRoomTime<.085))return;
 lastRoomTime=time;now=reduced.matches?2:time;
 frame.sky=outside;
 drawStudio(angle,now,null,{frame});weather(now);markTarget(now);dirty=false;
}
function locationInRoom(e){const b=world.getBoundingClientRect();return [(e.clientX-b.left)/b.width*608,(e.clientY-b.top)/b.height*546]}
function pixelAt(e){return [floor(e.clientX/step),floor(e.clientY/step)]}
function itemAt(x,y){
 const g=table.hit(x,y);if(g?.sku)return catalog.get(g.sku);
 // Give small objects a little touch tolerance, but never pick through a wall.
 const r=Math.ceil(5*view.width/stage.clientWidth);let nearest=null,best=r*r+1;
 for(let j=y-r;j<=y+r;j++)for(let i=x-r;i<=x+r;i++){
  const d=(i-x)**2+(j-y)**2;if(d>=best)continue;
  const hit=table.hit(i,j);if(hit?.sku){best=d;nearest=catalog.get(hit.sku)}
 }
 return nearest;
}
function visit(x,y){
 const i=itemAt(x,y);if(i?.id==='reccab'||i?.cat==='Albums')crate(i.cat==='Albums'?i:null,'room');else if(i)detail(i,'room',world);else if(zoom>1||targetItem)resetView();
}
stage.onpointerenter=e=>{if(e.pointerType==='mouse')mousePoint=pixelAt(e)};
stage.onpointerleave=e=>{if(e.pointerType==='mouse')mousePoint=null};
stage.onpointerdown=e=>{if(e.button!==0)return;look=null;orbit=0;pointer.set(e.pointerId,[e.clientX,e.clientY]);gesture=pointer.size>1;stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{
 const last=pointer.get(e.pointerId);
 if(e.pointerType==='mouse')mousePoint=pixelAt(e);
 if(!last)return;
 const dx=e.clientX-last[0],dy=e.clientY-last[1];if(!gesture&&hypot(dx,dy)<4)return;gesture=true;
 const other=[...pointer].find(([id])=>id!==e.pointerId)?.[1];
 if(other){const d=(a,b)=>max(3,hypot(a-other[0],b-other[1]));setZoom(zoom*d(e.clientX,e.clientY)/d(...last),...locationInRoom(e))}
 else if(zoom===1||e.shiftKey){angle-=dx*.009/fit;dirty=true}
 else{pan[0]+=dx/fit;pan[1]+=dy/fit;placeRoom()}
 pointer.set(e.pointerId,[e.clientX,e.clientY]);
};
stage.onpointerup=e=>{if(pointer.delete(e.pointerId)&&!gesture)visit(...pixelAt(e))};
stage.onlostpointercapture=stage.onpointercancel=e=>pointer.delete(e.pointerId);
stage.onwheel=e=>{e.preventDefault();look=null;setZoom(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-300,300)*.0027),...locationInRoom(e))};
function roomKey(e){
 if(e.key==='0'){angle=home;dirty=true;resetView()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){angle+=(e.key==='ArrowLeft'?-1:1)*Math.PI/12;dirty=true}
 if(e.key==='+'||e.key==='=')setZoom(zoom*1.25);if(e.key==='-')setZoom(zoom/1.25);
 if(e.key==='Enter'&&e.target===stage){e.preventDefault();visit(floor(view.width/2),floor(view.height/2))}
}
// Optional, entirely synthesized. No audio until the visitor asks for it.
let audio,volume;
function hush(){if(volume)volume.gain.setTargetAtTime(0,audio.currentTime,.06);volume=null;if(audio){const old=audio;setTimeout(()=>old.close().catch(()=>{}),350);audio=null}}
function soundButton(){control('#right',audio?'sound':'mute',audio?'Mute rain':'Listen to rain',()=>{
 if(audio)hush();else{
  audio=new AudioContext();audio.resume();const rate=audio.sampleRate,b=audio.createBuffer(2,rate*6,rate);
  for(let i=0;i<2;i++){const wave=b.getChannelData(i);let pink=0;for(let j=0;j<wave.length;j++){const white=Math.random()*2-1;pink=pink*.974+.026*white;wave[j]=pink+.019*(Math.random()*2-1)}}
  const noise=audio.createBufferSource();volume=audio.createGain();volume.gain.value=0;volume.gain.setTargetAtTime(.31,audio.currentTime,.38);noise.buffer=b;noise.loop=true;noise.connect(volume).connect(audio.destination);noise.start();
 }soundButton();
})}
