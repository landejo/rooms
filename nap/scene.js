// All room dimensions are centimetres until the final projection to metres.
// Reuse the object's own mesh in both poses. A paired speaker is spread out in
// the room, for example, but the two halves sit together in its portrait.
function architecture(id){
 return craft.model({id,construct({box,soft,rand}){
  const material=(i,c)=>i*0x1000000+c;
  const trim=0xebecef,edge=0xb3becc,dark=0x30344b,night=material(10,0x22294c);
  if(id==='floor'){
   soft(157,-6,217.5,326,10,447,1.5,0x27203d);soft(157,-.68,217.5,318,1.34,439,.7,material(3,0xc8c9ce));return;
  }
  const length=id==='north'||id==='south'?314:435;
  box(length/2,105,-3,length+6,210,6,material(4,0xdedee5));
  box(length/2,4,1,length,8,2,trim);box(length/2,210,-3,length+6,1.3,6.3,trim);
  // Doors sit in the two walls that face the bed: one with a window, and the closet pair.
  function door(x,w,glass){
   box(x,91,2,w,182,5,0xe7e4df);box(x,glass?128:89,5,w-13,glass?78:158,1,glass?night:edge);
   if(glass)box(x,160,6,w-13,22,1.6,material(32,trim));else box(x,89,6,w-15,156,1.6,trim);
   for(const a of [-1,1])box(x+a*(w/2+.5),92,4,4,184,8,trim);
   box(x,184,4,w+5,5,8,trim);box(x-w/2+8,84,9,4,4,4,dark);
  }
  if(id==='east')door(178,72,true);
  else if(id==='south'){door(218,54);door(274,54)}
 }});
}
function illustrationAtlas(){
 const size=4096,atlas=document.createElement('canvas');atlas.width=atlas.height=size;
 const ctx=atlas.getContext('2d'),patches=new Map();let x=0,y=0,row=0;
 function patch(t){
  if(patches.has(t))return patches.get(t);
  if(x+t.w+2>size){x=0;y+=row;row=0}
  if(y+t.h+2>size)throw Error('Artwork sheet full');
  const img=ctx.createImageData(t.w+2,t.h+2),d=img.data;let emission=false;
  for(let j=-1;j<=t.h;j++)for(let i=-1;i<=t.w;i++){
   const c=t.data[clamp(j,0,t.h-1)*t.w+clamp(i,0,t.w-1)],k=((j+1)*(t.w+2)+i+1)*4;
   if(c===-1)continue;
   if(c>0xffffff)emission=true;
   d[k]=(c>>16)&255;d[k+1]=(c>>8)&255;d[k+2]=c&255;d[k+3]=255;
  }
  ctx.putImageData(img,x,y);
  const p={x:(x+1)/size,y:(y+1)/size,w:t.w/size,h:t.h/size,emission};
  patches.set(t,p);x+=t.w+2;row=max(row,t.h+2);return p;
 }
 return {atlas,patch};
}
function makeStudio(){
 const {atlas,patch}=illustrationAtlas(),groups=[],products=new Map(),models=new Map();
 const plans=[['floor',0,0,0],['north',0,0,0],['west',0,435,90],['east',314,0,-90],['south',314,435,180]].map(([id,x,z,deg])=>({m:architecture(id),id,x,z,deg,shell:true}));
 for(const [id,x,z,base,w,d,h,deg,cut,flat] of layout){
  const item=catalog.get(id);
  if(!models.has(id))models.set(id,craft.model(item,items,'portrait'));
  const m=['shelves','curtain','rack'].includes(id)?craft.model(item,items,'room'):models.get(id);
  plans.push({m,id,x,z,base,w,d,h,deg,cut,flat});
 }
 const size=plans.reduce((n,p)=>n+p.m.faces.length/5*3,0);
 const vertices=new Float32Array(size*9),portrait=new Float32Array(size*3),indices=new Uint32Array(size);
 let count=0;
 for(const {m,id,x,z,base,w,d,h,deg,cut,shell,flat} of plans){
  const yaw=deg*tau/360,c=cos(yaw),s=sin(yaw),{faces}=m,raw=m.verts;
  // A book in a pile lies on its back cover in the room and stands up in its portrait.
  const verts=flat?raw.map((v,i)=>i%3===1?raw[i+1]:i%3===2?-raw[i-1]:v):raw;
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
  for(let i=0;i<verts.length;i++){
   const a=i%3;lo[a]=min(lo[a],verts[i]);hi[a]=max(hi[a],verts[i]);
  }
  const mid=lo.map((v,i)=>(v+hi[i])*.5),scale=shell?[1,1,1]:[w,h,d].map((v,i)=>v/(hi[i]-lo[i]||1));
  const center=[x/100,shell?0:(base+h*.5)/100,(z-248)/100];
  const g={first:count,center,yaw,tilt:m.tilt,pin:center.slice(),low:base/100};
  if(shell){if(id!=='floor')g.wall=id}
  else if(cut!=='repeat'){
   g.sku=id;products.set(id,g);
   if(cut==='board'||cut==='shelf')g.cut=cut;else if(cut)g.wall=cut;
  }
  const pair=id==='speaker'||id==='stands';
  let radius=0,half=0;
  // Per-vertex positions in the measured room and in the unscaled turntable.
  const posed=new Float32Array(verts.length);
  for(let i=0;i<verts.length;i+=3){
   let a=shell?verts[i]:(verts[i]-mid[0])*scale[0];
   if(pair){const offset=id==='speaker'?15:14;a=Math.sign(verts[i])*52+(verts[i]-Math.sign(verts[i])*offset)*.69}
   const b=shell?verts[i+1]:(verts[i+1]-mid[1])*scale[1],e=shell?verts[i+2]:(verts[i+2]-mid[2])*scale[2];
   posed[i]=center[0]+(c*a+s*e)/100;posed[i+1]=center[1]+b/100;posed[i+2]=center[2]+(c*e-s*a)/100;
   const r=hypot(a,e)/100;radius=max(radius,r);half=max(half,r*sin(g.tilt)+abs(b)*cos(g.tilt)/100);
  }
  g.width=max(2*radius,2.5*half)*1.105;
  if(id==='blue')g.pin[1]=1.61;if(id==='desk'||id==='side')g.pin[1]=.65;if(id==='shelves')g.pin[1]=1.54;
  if(pair)g.pin[0]=1.1;
  const unit=g.width*min(.895/(2*m.radius),.696/m.span);
  for(let j=0;j<faces.length;j+=5){
   const col=faces[j+3],t=faces[j+4],p=t&&patch(t[0]);
   const luminous=col>0xffffff||p?.emission;
   // The room shell uses the quiet architectural inks. Props use the original
   // face colors, including the hand-painted, unlit pixels on display panels.
   const kind=shell?col>>>24:id==='blind'?32:luminous?id==='blue'?43:id==='screen'||id==='monitor'?42:41:40;
   for(let n=0;n<3;n++){
    const i=faces[j+n],k=count*9;
    vertices[k]=posed[i];vertices[k+1]=posed[i+1];vertices[k+2]=posed[i+2];
    vertices[k+3]=p?p.x+p.w*(t[1]+(n?t[2*n+1]:0)):-1;
    vertices[k+4]=p?p.y+p.h*(t[2]+(n?t[2*n+2]:0)):-1;
    vertices[k+5]=(col>>16&255)/255;vertices[k+6]=(col>>8&255)/255;vertices[k+7]=(col&255)/255;vertices[k+8]=kind;
    const a=(raw[i]-m.cx)*unit,b=(raw[i+1]-m.cy)*unit+.016*g.width/cos(m.tilt),e=(raw[i+2]-m.cz)*unit;
    portrait[count*3]=a*c+e*s;portrait[count*3+1]=b;portrait[count*3+2]=e*c-a*s;
    indices[count]=count;count++;
   }
  }
  g.count=count-g.first;groups.push(g);
 }
 if(products.size!==items.length)throw Error('Incomplete room layout');
 return {atlas,groups,products,models,vertices,indices,portrait};
}
