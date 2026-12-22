// Orthographic turntable. Y is up, +Z is the front. Each portrait owns a mesh, not a stack of views.
const tau=2*Math.PI,{sin,cos,sqrt,abs,min,max,hypot,round,floor}=Math;
function mix(a,b,t){return (round((a>>16&255)*(1-t)+(b>>16&255)*t)<<16)|(round((a>>8&255)*(1-t)+(b>>8&255)*t)<<8)|round((a&255)*(1-t)+(b&255)*t)}
const glow=c=>c|0x1000000;
function surface(w,h,bg){
 const data=new Int32Array(w*h).fill(bg);
 function rect(x,y,a,b,c){for(let j=max(0,round(y));j<min(h,round(y+b));j++)data.fill(c,j*w+min(w,max(0,round(x))),j*w+min(w,max(0,round(x+a))))}
 function dot(x,y,r,c){for(let j=-floor(r);j<=r;j++){let d=floor(sqrt(r*r-j*j));rect(x-d,y+j,2*d+1,1,c)}}
 function line(x,y,X,Y,c,l=1){let n=max(1,abs(x-X),abs(y-Y));for(let j=0;j<=n;j++)rect(x+(X-x)*j/n,y+(Y-y)*j/n,l,l,c)}
 function text(msg,x,y,color,scale=1){for(const letter of msg.toUpperCase()){let v=glyphs[letter]||0;for(let j=0;j<15;j++)if(v&(1<<(14-j)))rect(x+j%3*scale,y+floor(j/3)*scale,scale,scale,color);x+=4*scale}}
 return {w,h,data,rect,dot,line,text};
}
const glyphs=Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').map((ch,i)=>[ch,parseInt('25755 65656 34443 65556 74747 74744 34553 55755 72227 11152 55655 44447 57755 57775 25552 65644 25573 65655 34216 72222 55557 55552 55775 55255 55222 71247 75557 26227 71247 71217 55711 74617 34757 71122 75757 75713'.split(' ')[i],8)]));
function model(item,items,edition){
 const fine=!!edition,inRoom=edition==='room';
 const {id,art}=item,verts=[],faces=[],both=[-1,1];let tilt=.34,seed=729;
 for(const c of id)seed=(seed*31+c.charCodeAt(0))>>>0;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const ink=0x201d33,black=0x2d2b3b,dark=0x403e52,slate=0x69677e,gray=0xa7a5b6,steel=0xc7ccd6,white=0xfff9eb,milk=0xe9e4e0,oak=0xe9a96b,wood=0xa2593e,honey=0xffd193,red=0xe84236,coral=0xff8857,gold=0xffba37,sky=0x65bbff,blue=0x344ee7,navy=0x162550,teal=0x12b6ac,aqua=0x71e5df,pine=0x105048,leaf=0x23865b,mint=0x86cc6d,lime=0xc6db6d;
 const colors=[coral,sky,gold,mint,red,aqua,0xc080ed,white];
 let transform=(x,y,z)=>[x,y,z];
 function group(x,y,z,angle,scale,fn,pitch=0){const prev=transform,c=cos(angle),s=sin(angle),cp=cos(pitch),sp=sin(pitch);transform=(a,b,d)=>{const e=b*sp+d*cp;return prev(x+scale*(a*c+e*s),y+scale*(b*cp-d*sp),z+scale*(e*c-a*s))};fn();transform=prev}
 function point(v){let k=verts.length;verts.push(...transform(...v));return k}
 function quad(a,b,c,d,col,tex,u=0,v=0,U=1,V=1){let A=point(a),B=point(b),C=point(c),D=point(d);faces.push(A,B,C,col,tex?[tex,u,v,U-u,0,U-u,V-v]:null,A,C,D,col,tex?[tex,u,v,U-u,V-v,0,V-v]:null)}
 function front(x,y,z,w,h,t){quad([x-w/2,y+h/2,z],[x+w/2,y+h/2,z],[x+w/2,y-h/2,z],[x-w/2,y-h/2,z],0,t)}
 function top(x,y,z,w,d,t){quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],0,t)}
 function box(x,y,z,w,h,d,col){const a=x-w/2,b=x+w/2,e=y-h/2,f=y+h/2,g=z-d/2,l=z+d/2;
  const p=[[a,e,g],[b,e,g],[b,e,l],[a,e,l],[a,f,g],[b,f,g],[b,f,l],[a,f,l]].map(point);
  for(const [a,b,c,d] of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]])faces.push(p[a],p[b],p[c],col,null,p[a],p[c],p[d],col,null)
 }
 // Loft a series of closed sections; the color belongs to the band below a ring.
 function loft(rings,col,cap=true){let last;for(const [ring,paint=col] of rings){const pts=ring.map(point);if(last)for(let j=0;j<pts.length;j++){let n=(j+1)%pts.length;faces.push(last[j],last[n],pts[n],paint,null,last[j],pts[n],pts[j],paint,null)}
  if(cap&&(!last||ring===rings.at(-1)[0]))for(let j=2;j<pts.length;j++)faces.push(pts[0],pts[j-1],pts[j],paint,null);last=pts}}
 function around(n,fn){return Array.from({length:n},(_,i)=>fn(cos(i*tau/n),sin(i*tau/n),i))}
 function turn(x,z,profile,col,n=24,cap=true){loft(profile.map(([y,r,c,d=r])=>[around(n,(a,b)=>[x+a*r,y,z+b*d]),c]),col,cap)}
 function cyl(x,y,z,r,h,col,n=20,depth=r){turn(x,z,[[y-h/2,r,col,depth],[y+h/2,r,col,depth]],col,n)}
 function ball(x,y,z,w,h,d,col,n=14){const rows=max(5,n>>1);turn(x,z,Array.from({length:rows+1},(_,j)=>{const a=(j/rows-.5)*Math.PI;return [y+h*sin(a),w*cos(a),col,d*cos(a)]}),col,n,false)}
 function soft(x,y,z,w,h,d,r,col,bevel=min(h*.23,r*.52)){
  r=min(r,w*.49,d*.49);const ring=(Y,v)=>Array.from({length:16},(_,i)=>{let j=i>>2,a=(j+i%4/3)*tau/4;return [x+(j===0||j===3?1:-1)*(w/2-r)+cos(a)*(r-v),Y,z+(j<=1?1:-1)*(d/2-r)+sin(a)*(r-v)]});
  const b=min(bevel,r*.9);loft([[ring(y-h/2,b)],[ring(y-h/2+b,0)],[ring(y+h/2-b,0)],[ring(y+h/2,b)]],col)
 }
 function rod(A,B,r,col,n=8,end=r){const [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,dz=B[2]-z,len=hypot(dx,dy,dz);if(!len)return;
  const h=hypot(dx,dz),a=h?dz/h:1,b=h?-dx/h:0;
  const ring=(o,R)=>around(n,(u,v)=>[o[0]+R*(u*a+v*dy*b/len),o[1]+R*v*h/len,o[2]+R*(u*b-v*dy*a/len)]);
  loft([[ring(A,r)],[ring(B,end)]],col)
 }
 function path(points,r,col,n){for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,col,n)}
 const disc=(x,y,z,r,d,c,n=20)=>rod([x,y,z-d/2],[x,y,z+d/2],r,c,n);
 const axle=(x,y,z,r,w,c,n=16)=>rod([x-w/2,y,z],[x+w/2,y,z],r,c,n);
 const circle=(n,r,fn)=>{for(let i=0;i<n;i++)fn(r*sin(tau*i/n),r*cos(tau*i/n),i)};
 function grain(w,h,c){const t=surface(w,h,c);
  if(fine){
   // Long, sparse growth lines, drawn once on the board instead of screen noise.
   for(let i=0;i<6;i++){
    const y=(i+.5)*h/6,x=(i*31+7)%(w*.54),l=w*(.29+.09*(i%3));
    const tone=mix(c,i%2?white:wood,.115);
    t.line(x,y,x+l*.45,y,tone);t.line(x+l*.45,y,x+l*.61,y+1,tone);t.line(x+l*.61,y+1,x+l,y+1,tone);
    if(i===2||i===5)t.line(x+6,y+2,x+l*.42,y+2,mix(c,honey,.35));
   }
   return t;
  }
  for(let y=0;y<h;y++){const color=mix(c,rand()<.5?wood:white,.02+rand()*.12);t.rect(0,y,w,1,color);for(let j=0;j<3;j++)t.rect(rand()*w,y,rand()*w*.27,1,mix(color,wood,rand()*.21))}return t}
 function plank(x,y,z,w,h,d,c=oak){soft(x,y,z,w,h,d,min(1.4,h),c);top(x,y+h/2+.03,z,w-1,d-1,grain(120,50,c));front(x,y,z+d/2+.04,w-2,h*.72,grain(96,10,c))}
 function finish(){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let i=0;i<verts.length;i+=3){const x=verts[i],y=verts[i+1],z=verts[i+2];x0=min(x,x0);x1=max(x,x1);y0=min(y,y0);y1=max(y,y1);z0=min(z,z0);z1=max(z,z1)}
  const cx=(x0+x1)/2,cz=(z0+z1)/2;let radius=0,hi=-Infinity,lo=Infinity;
  for(let i=0;i<verts.length;i+=3){const r=hypot(verts[i]-cx,verts[i+2]-cz);radius=max(r,radius);hi=max(hi,verts[i+1]*cos(tilt)+r*sin(tilt));lo=min(lo,verts[i+1]*cos(tilt)-r*sin(tilt))}
  return {verts:new Float32Array(verts),screen:new Float32Array(verts.length),faces,cx,cy:(hi+lo)/2/cos(tilt),cz,radius,span:hi-lo,tilt};
 }

 function meshSeat(){
  tilt=.24;
  // Five cast spokes, forked wheels, pneumatic lift, recline control and shell.
  circle(5,20,(x,z,i)=>{
   rod([0,8,0],[x,4,z],2.3,steel,7,1.1);cyl(x,3.6,z,1.1,2,black);
   group(x,2.1,z,i*tau/5+.6,1,()=>{for(const a of both){axle(a*1.1,0,0,2.15,1.55,ink);axle(a*1.95,0,0,1,.35,slate)}})
  });
  turn(0,0,[[5,3],[11,3],[12,2.2],[17,1.9,steel],[18,4,dark],[20,5,black]],black);
  soft(0,19,0,20,3,13,2,black);rod([0,18,2],[13,17,4],.55,steel);soft(14,17,4,5,1.5,3,1,dark);
  soft(0,21,1,32,3,30,6,milk);soft(0,23.9,1.8,33,5.2,30,6,black,2.1);soft(0,25.8,1,31,2,28,5,dark);
  for(const a of both){
   path([[a*11,20,1],[a*17,21,1],[a*18,28,1]],1.65,black);box(a*18,30,1,2.4,7,2.7,slate);soft(a*18,33.6,2,5.3,2.4,14,2.5,black);soft(a*18,34.5,2,4.8,1,13.4,2,dark);
   path([[a*4,21,-10],[a*12,27,-13],[a*14,34,-12],[a*15,51,-17],[a*12,54,-17]],1.2,milk);
  }
  if(fine){
   // Piped cushion, tilt paddle, ratcheting arms and the headrest pivots.
   soft(0,24.45,1.8,33.2,.28,30.2,6,0x625f79);
   rod([-6,18,0],[-14,16,-2],.45,steel);soft(-14.5,16,-2,4,1.65,3,1,black);
   for(const a of both){
    axle(a*19.2,31,2,1,.65,gray);axle(a*10.4,59,-15,1.4,1,ink);axle(a*10.95,59,-15,.68,.35,steel);
    for(let i=0;i<3;i++)box(a*18,28.6+i,2.4,1.4,.24,.25,ink);
    path([[a*2,24,-18],[a*5,30,-19],[a*10,36,-16]],.72,gray);
   }
  }
  const mesh=surface(75,71,0xc7c5d2);for(let y=0;y<71;y++)for(let x=0;x<75;x++)mesh.data[y*75+x]=(x+y*2)%4===0?0x739894:y%3===0?0x98b9ac:0xc1dbcd;
  function back(u,v){return [(u-.5)*(29-2*sin(v*Math.PI)),54-v*28,-18+v*4+sin(v*Math.PI)*3+8*(u-.5)**2]}
  for(let j=0;j<7;j++)for(let i=0;i<8;i++){let u=i/8,v=j/7,U=u+1/8,V=v+1/7;quad(back(u,v),back(U,v),back(U,V),back(u,V),0,mesh,u,v,U,V)}
  for(const v of [0,1]){
   path(Array.from({length:9},(_,i)=>back(i/8,v)),1.15,white);
   if(fine)path(Array.from({length:8},(_,i)=>back(v,i/7)),.68,milk);
  }
  path([[0,19,0],[0,21,-17],[0,28,-20],[0,38,-17],[0,49,-20]],2.5,milk);
  for(const a of both)rod([0,34,-17],[a*12,39,-14],1.6,steel,8,1);
  soft(0,34,-14,18,4,2,1,gray);soft(0,50,-13,22,9,7,3,gray,2.9);box(0,55,-19,4,11,2,dark);axle(0,59,-18,2,8,slate);soft(0,59,-15,21,7.5,7,3,black,2.2);soft(0,59.5,-12.3,19,5,2,1,slate);
 }
 function lampShade(y,r,h){
  const bands=24,profile=[];for(let i=0;i<=bands;i++){let v=(i/bands-.5)*1.85,w=r*sqrt(1-v*v),l=y+v*h;
   const c=glow(mix(0xfff8c6,0xffae43,abs(v)**2*.93));profile.push([l,w,c],[l+.26,w+.06,glow(mix(c,0xe48b3d,.55))]);
  }turn(0,0,profile,gold,32);cyl(0,y+h*.93,0,r*.38,.4,glow(honey));cyl(0,y+h*.95,0,r*.29,.36,glow(0xfffce4));
  if(fine){
   const lip=y+h*.95;
   turn(0,0,[[lip,r*.36],[lip+.44,r*.35,wood],[lip+.52,r*.28,honey],[lip+.17,r*.27,wood]],wood,32,false);
   for(const a of both)rod([0,lip+.33,0],[0,lip+.33,a*r*.32],.23,wood);
   for(const a of both)path(Array.from({length:21},(_,j)=>{const v=(j/20-.5)*1.82;return [a*(r+.17)*sqrt(1-v*v),y+v*h,0]}),.24,0xc17746,5);
  }
  for(const a of both)path(Array.from({length:17},(_,i)=>{let t=(i/16-.5)*2.27;return [a*r*cos(t),y+h*sin(t),0]}),.31,wood,5)
 }
 function wallpaper(big){
  const w=big?180:130,h=74,t=surface(w,h,glow(0x112441));
  if(big){
   for(let y=0;y<h;y++)t.rect(0,y,60,1,glow(mix(0x356af5,0xffc08e,y/h)));
   t.dot(16,25,9,glow(0xffef9c));for(let x=0;x<59;x+=6){let y=18+rand()*32;t.rect(x,y,7,70,glow([0x354080,0x2286a9,0x6e4b8b,0x3275ca][floor(rand()*4)]));t.rect(x,y,1,65,glow(sky));for(let j=y+3;j<70;j+=4)for(let k=0;k<2;k++)if(rand()>.3)t.rect(x+2+k*3,j,1,2,glow(rand()>.38?gold:aqua))}
   t.rect(59,0,4,h,0x425477);t.rect(125,0,1,h,slate);
   for(let i=0;i<21;i++)for(let x of [66,130]){let y=i*3+6;x+=floor(rand()*4)*2;for(let j=0;j<3;j++){const l=3+floor(rand()*11);t.rect(x,y,l,1,glow([aqua,sky,0xe3b5ff,honey,0x98dfa9][(i+j)%5]));x+=l+2}}
   t.rect(0,0,w,3,glow(0xb1edf9));t.rect(60,71,120,3,glow(0x308bd2));
  }else for(let x=0;x<w;x++)for(let y=0;y<h;y++){
   const f=sin(x*.07+y*.12+sin(x*.1))+cos(y*.17+x*.05)+sin(x*.32+y*.21)*.4+rand()*.72;
   t.data[y*w+x]=glow(rand()>.986?white:mix(0x111634,0x4fcaff,max(0,f/3)**2));
  }return t;
 }
 function display(big){tilt=.24;let w=big?92:74,h=big?37:42;
  const c=big?black:steel;soft(0,1,-3,33,2,21,3,c);soft(0,1.9,-3,31,.6,20,3,big?dark:milk);box(0,15,-6,7,28,5,c);box(0,9,-8.6,4,5,.4,ink);box(0,29,-5,19,17,6,dark);
  const t=wallpaper(big),bend=x=>big?9*(x/w*2)**2:0;
  if(fine){
   if(big){
    for(const x of [63,126]){t.rect(x,3,51,3,glow(0x203357));for(let j=0;j<3;j++)t.rect(x+2+j*3,4,2,1,glow([coral,gold,mint][j]))}
    t.rect(0,63,59,8,glow(0x1a2947));for(let i=0;i<8;i++)t.rect(7+i*6,65,4,4,glow(colors[i]));
   }
   // A rear cable channel, the screen hinge and a compact bank of ports.
   axle(0,28,-6,2.8,18,slate);box(0,14,-8.6,3.4,5,.45,ink);
   for(const a of both){disc(a*7,23,-8.4,.65,.7,steel);disc(a*7,35,-8.4,.65,.7,steel)}
   for(let j=0;j<4;j++){box(10+j*3,15,-2.1+bend(10+j*3),2.3,1.45,.78,slate);box(10+j*3,15,-2.6+bend(10+j*3),1.65,.8,.42,ink)}
   path([[3,19,-7],[3,13,-10],[6,7,-12],[13,3,-11]],.47,black);
  }
  const pos=(u,v,d)=>[(u-.5)*w,11+h*(1-v),bend((u-.5)*w)+d];
  for(let i=0;i<20;i++){
   let a=i/20,b=(i+1)/20;quad(pos(a,0,1),pos(b,0,1),pos(b,1,1),pos(a,1,1),0,t,a,0,b,1);
   quad(pos(a,-.03,-2),pos(b,-.03,-2),pos(b,1.06,-2),pos(a,1.06,-2),c);
   for(let v of [0,1]){const y=v?1.06:-.03;quad(pos(a,v,1),pos(b,v,1),pos(b,y,1),pos(a,y,1),black);quad(pos(a,y,1),pos(b,y,1),pos(b,y,-2),pos(a,y,-2),dark)}
  }
  for(const a of both)box(a*(w/2+.53),11+h*.485,bend(w/2)-.5,1.1,h*1.09,3.1,ink);
  for(let j=-10;j<=10;j++)box(j*1.35,29,-8.2,.62,5,.42,ink);box(0,9.7,1.14,5,.42,.2,gray);box(w*.45,9.7,bend(w*.45)+1.1,.9,.5,.4,glow(aqua));
 }
 function keyboard(cool){
  tilt=.77;const shell=cool?steel:milk,body=cool?navy:slate;
  soft(0,1.5,0,92,3,33,2,shell);soft(0,3,0,89.8,.9,31,1.3,body);
  const keys=[ [1,1,1,1,1,1,1,1,1,1,1,1,1,2],[1.5,1,1,1,1,1,1,1,1,1,1,1,1,1.5],[1.8,1,1,1,1,1,1,1,1,1,1,1,2.2],[2.25,1,1,1,1,1,1,1,1,1,1,2.75],[1.25,1.25,1.25,6.25,1.25,1.25,1.25,1.25] ];
  function key(x,z,w,type,label){let c=cool?[0x174791,0x103875,0x1b539e][type]:[0xfff3db,0xcac6bc,0xff9819][type];
   const row=(y,W,D)=>[[x-W,y,z-D],[x+W,y,z-D],[x+W,y,z+D],[x-W,y,z+D]];
   loft([[row(3.35,w/2-.13,2.27)],[row(5.3,w/2-.46,1.94)],[row(5.49,w/2-.66,1.77),mix(c,white,.13)]],c);
   if(fine){
    const legend=cool?white:ink;
    box(x,3.31,z,w-.45,.27,4.32,ink);
    if(!label?.trim()&&w<14&&w>5){
     if(z>10)label=x<-40||x>23?'CTL':x<-30?'WIN':x>13?'FN':'ALT';
     else label=z<-5?'BS':z<0?'TAB':z<5?(x<0?'CAP':'RET'):'SHIFT';
    }
    if(label?.trim()){
     const t=surface(4*label.length+1,7,-1);t.text(label,1,1,legend);top(x,5.53,z,min(w-1.35,t.w*.43),2.85,t);
    }else if(w>14)box(x,5.52,z+1.1,w*.65,.08,.2,mix(c,white,.5));
    if(label==='F'||label==='J')box(x,5.56,z+1.45,1.65,.15,.31,mix(c,slate,.55));
    if(type===2&&z>5&&w<6){
     const a=z<10?0:x<34?-Math.PI/2:x>39?Math.PI/2:Math.PI;
     group(x,5.56,z,a,1,()=>{box(0,0,0,.38,.12,2,legend);for(const s of both)rod([0,0,-1],[s*.86,0,-.1],.24,legend,4)});
    }
   }else if(label){const t=surface(9,8,-1);t.text(label,1,1,cool?milk:slate);top(x,5.52,z,3.4,3.1,t)}
  }
  const labels=[' 1234567890',' QWERTYUIOP',' ASDFGHJKL',' ZXCVBNM',''];
  keys.forEach((row,j)=>{let x=-44;row.forEach((n,i)=>{key(x+2.4*n,(j-1.5)*4.85,4.8*n,j===2&&i===row.length-1?2:n>1&&n<4?1:0,labels[j][i]);x+=n*4.8})});
  for(let i=0;i<13;i++)key(-41.6+i*4.8+floor((i+3)/4)*1.8,-13,4.8,i?1:2,fine?(i?'F'+i:'E'):'');
  if(fine){
   soft(0,1.1,0,92.2,.45,33.15,2,cool?blue:slate);
   for(let i=0;i<3;i++)box(35+i*2,3.6,3.85,1.1,.18,.55,i?slate:glow(mint));
   for(const a of both)for(const b of both){disc(a*42,1.8,b*16.54,.42,.23,slate,8);soft(a*37,.05,b*12,9,.5,3,1,black)}
   box(0,2,-17.04,2.7,.63,.16,steel);
  }
  for(let i=0;i<3;i++)for(let j=0;j<6;j++)if(j<3||j===5||i===1&&j===4)key(31.8+i*4.85,j*4.98-12.55,4.8,j>=4||j===0&&i===1?2:1,j<3?['PS','SL','PB','IN','HM','PU','DL','EN','PD'][j*3+i]:'');
  for(const x of both)box(x*34,.1,-12,8,1,3,black);box(0,2,-16.5,4,1.1,1,black);
 }
 function desk(large){tilt=.43;const w=large?94:90;
  if(!large){
   plank(0,44,0,w,2.7,42,0xe8c28c);
   for(const a of both)for(const b of both){
    const x=a*39,z=b*15;cyl(x,21.5,z,1.95,43,white);cyl(x,1,z,2,.91,slate);
    if(fine){cyl(x,42,z,3.2,1.53,steel);cyl(x,3,z,2.1,.68,milk)}
   }
   return;
  }
  for(const a of both){let x=a*(w/2-11);soft(x,2,0,6,3,38,2,milk);for(const b of both)cyl(x,.5,b*15,2,1,dark);
   box(x,12,0,5.7,19,6,milk);box(x,21.5,0,5.8,.8,6.2,gray);box(x,28,0,5,13,5.3,white);box(x,34,0,6,1.8,34,steel)}
  box(0,32,-3,w-18,4,4,steel);plank(0,36,0,w,3,43,large?0xedae72:0xe8bd84);
  if(fine){
   box(0,30,-14,w*.49,1.1,7,slate);box(0,31,-17,w*.49,2,1,dark);
   for(const a of both){
    const x=a*(w/2-11);box(x,32,-11,2,4,2,gray);
    for(const b of both){disc(x+1.45*b,19,3.12,.5,.3,slate);disc(x+1.45*b,5,3.12,.46,.3,steel)}
    path([[x,33,-7],[x,31,-12],[a*w*.18,30,-13]],.37,black);
   }
   const panel=surface(14,7,ink);panel.text('065',1,1,glow(aqua));front(w*.32-3,33.5,21.84,4,1.8,panel);
  }
  box(w*.32,33.4,20,11,2.5,3,black);box(w*.32-3,33.4,21.6,2,.9,.3,glow(aqua));for(let i=0;i<4;i++)box(w*.32+i*1.25,33.4,21.6,.7,.7,.25,steel);
 }
 function microphone(){tilt=.32;
  cyl(0,1,0,15,2,black,32);cyl(0,2,0,12,1,dark);cyl(0,8,0,2,12,black);
  path([[-12,30,0],[-12,16,0],[-9,13,0],[9,13,0],[12,16,0],[12,30,0]],1.15,dark);
  for(const a of both){axle(11.4*a,30,0,3,5,ink);axle(14*a,30,0,1.8,1,slate)}
  group(0,30,0,0,1,()=>{
   turn(0,0,[[-13,7],[-11,8.5],[4,8.5],[4.5,8.8,slate],[5.5,8.8],[6,9,ink],[17,9,dark],[20,8],[22,6],[23,3]],black,28);
   for(let j=0;j<12;j++){const r=j<8?9:9-(j-7)**2*.19;cyl(0,6.7+j*1.35,0,r+.1,.47,ink,28)}
   circle(25,9.1,(x,z)=>rod([x,6,z],[x,17,z],.19,ink,4));disc(0,-3,8.5,3,2,ink);disc(0,-3,9.7,2.4,.6,slate);disc(0,2,8.6,.75,.6,glow(mint));box(0,-6,-8.6,4,1.4,.5,gray)
  },.29)
 }
 function speaker(x){soft(x,17,0,21,34,21,4,black);soft(x,17,8,20,32,6,2,dark);
  if(fine){
   for(const a of both)for(const b of both)disc(x+a*7.6,19+b*8.7,11.18,.58,.51,steel,8);
   disc(x,22,-10.96,3.15,.55,black);disc(x,22,-11.32,2.45,.32,ink);box(x+4,4.5,11.4,.74,.5,.4,glow(mint));
  }
  for(const [n,r,c] of [[11,9.4,ink],[11.5,8.6,slate],[11.9,8,black],[12.2,6.9,dark],[12.5,5.3,black],[12.9,2.8,slate],[13.5,2.2,ink],[14,1.4,steel]])disc(x,19,n,r,1,c,28);
  circle(14,5.5,(a,b)=>rod([x+a*.55,19+b*.55,13.48],[x+a,19+b,12.85],.22,slate,4));
  box(x,4.5,11.2,3.5,1,.46,gray);disc(x,22,-10.6,4,1,ink);box(x,7,-10.5,8,6,.7,ink);for(let a of both)disc(x+2*a,7,-11,1.1,1,a===1?red:slate)
 }
 function lampBlue(){tilt=.23;
  turn(0,0,[[0,10],[1.3,10],[2.5,8,dark],[2.8,3],[3.7,1.3],[60,1],[62,3.5],[63,5]],black,30);
  turn(0,0,[[62,4],[63.5,10],[64.8,12.4,navy],[65.6,12.6,glow(0x4680ff)],[67,12.5,blue],[69,11.7,glow(0x2468ff)],[71,9.8,glow(0x3483ff)],[72.6,6.6,glow(0x46aaff)],[73.5,3,glow(0x97eaff)],[73.7,.7,glow(white)]],navy,32);
  if(fine){
   cyl(0,1.15,0,10.04,.32,slate,32);cyl(0,59,0,1.68,1.2,steel);
   cyl(0,63.85,0,10.45,.3,glow(0x638eff),36);disc(0,38,1,.97,.84,ink);
   ball(-4,71.35,5.5,2.1,.54,1.22,glow(0xabe5ff));
  }
  cyl(0,38,0,1.14,1.8,slate);disc(0,38,1,.42,.4,glow(sky));path([[0,1,-7],[4,1,-10],[9,1,-11],[11,1,-9],[13,1,-8]],.45,black);ball(13,1,-8,2.2,.9,1.15,dark)
 }

 function pot(c,r,h,ribs=false,soil=false){
  const rim=mix(c,white,.32),base=mix(c,wood,.16);
  turn(0,0,[[0,.78*r],[1,.97*r],[2,r,rim],[2.4,.77*r,base],[h*.76,.96*r,c],[h*.78,r,base],[h,1.02*r,c],[h+.4,.92*r,rim],[h-1,.9*r,base],[.34*h,.68*r,mix(c,ink,.35)]],base,28,false);
  cyl(0,h*.34,0,.69*r,.6,wood);if(soil)cyl(0,h-1,0,.91*r,.8,0x563b36);
  if(fine){
   cyl(0,1.54,0,r*.995,.44,base,28);turn(0,0,[[h-.8,r*1.018],[h-.3,r*1.04],[h,r*1.015]],rim,28,false);
   if(soil)circle(8,r*.63,(x,z,j)=>ball(x,h-.53,z,.55+(j%3)*.32,.5,.75,[0x845539,0x413332,0xab7851][j%3],7));
  }
  if(ribs)circle(26,1,(x,z)=>rod([x*r*.78,2,z*r*.78],[x*r*.99,h*.85,z*r*.99],.29,rim,5));
 }
 function foliage(x,y,z,angle,length,width,slope,split=false,fin=false){
  const n=split?16:9,base=mix(pine,leaf,rand()),high=mix(leaf,mint,.25+rand()*.58);
  group(x,y,z,angle,1,()=>{
   function pt(j,a){let t=j/n,u=sin(t*Math.PI),w=width*(fin?u**.45:split?u**.54*(1.22-t*.6):u**.78);
    if(split&&j>3&&j%3===1)w*=.25;
    return [a*w,length*(slope*t+u*.19)-abs(a)*width*u*.32,(fin?.18:.92)*length*t+abs(a)*w*.17]}
   for(let j=0;j<n;j++){for(const a of both){quad(pt(j,0),pt(j,a),pt(j+1,a),pt(j+1,0),a===1?mix(base,high,.5+j*.015):base);
    if(j%3===1&&j<n-1)rod(pt(j,0),pt(j+1,a*.84),width*.028,high,4)}
    rod(pt(j,0),pt(j+1,0),width*.04,mix(high,lime,.3),4)
   }
  })
 }
 function plant(type){
  const split=type==='monstera',fin=type==='snake',tall=type==='tall';pot(tall?blue:split?gray:white,10,15,!split&&!tall,true);
  if(fin){foliage(0,14,0,.25,48,10,.98,false,true);return}
  if(split){cyl(0,37,0,2.4,48,wood);for(let j=0;j<24;j++)cyl(0,15+j*1.9,0,2.53,.55,j%3?oak:honey,11)}
  for(let j=0;j<(tall?5:split?7:8);j++){
   const a=j*2.4+.55,r=5+rand()*5,h=18+j*(tall?7:4.2),x=r*sin(a),z=r*cos(a);
   path([[0,13,0],[x*.32,h*.66+4,z*.32],[x,h,z]],.53,split?pine:leaf);
   foliage(x,h,z,a,14+rand()*6,split?10:5+rand()*2,tall?-.4+rand()*.5:j<3?-.5:.32+rand()*.6,split)
  }
 }
 function trailing(){
  const tiny=id==='trail';group(0,23,0,0,1,()=>pot(id==='vine'?0x56ad86:tiny?0xb3886b:milk,10,12,false,true));
  for(let j=0;j<6;j++){const a=j*2.4,len=16+rand()*(id==='rackvine'?29:16);let p=[0,34,0];
   for(let k=0;k<9;k++){let t=k/8,r=5+10*sin(min(1,t*3)*1.57)+sin(k*1.5)*1.6,b=a+sin(t*3)*.2;
    const q=[r*sin(b),35+4*sin(t*6)-t*t*len,r*cos(b)];rod(p,q,.46,pine,5);p=q;
    foliage(...q,b+(k%2?.95:-.95),tiny?4.1:6,tiny?2:3.6,k<2?.95:-.64)
   }
  }
 }
 function picture(x,y,z,w,h,frame,type){
  const poster=type==='poster',W=poster?118:64,H=poster?160:78,t=surface(W,H,white);
  if(poster){t.text('THE CHAIR COLLECTION',7,5,ink);for(let j=0;j<14;j++)for(let i=0;i<11;i++){
   let a=6+i*10,b=15+j*10,c=[red,ink,wood,blue,coral,slate,wood,pine][floor(rand()*8)];let l=i%3;
   t.rect(a,b,2,4,c);t.rect(a,b+3,6,2,c);t.line(a+1,b+4,a+l,b+7,ink);t.line(a+4,b+4,a+5,b+7,slate);if(rand()>.55)t.rect(a+2,b+1,3,2,c);t.rect(a,b+8,6,1,steel)
  }}else{
   for(let j=0;j<H;j++)t.rect(0,j,W,1,mix([0x529ecb,0xf4a28f,0x7cd5d5,0xd67091][type],honey,j/H));
   t.dot(40,24,10,0xffefbf);for(let k=0;k<4;k++)for(let i=0;i<W;i++){let j=39+k*10+7*sin(i*.11+k*2)+3*cos(i*.33);t.rect(i,j,1,60,[0xdb8560,0xb85548,0x7f4e60,0x513452][k])}
   if(type===1||type===3){t.rect(20,17,4,46,pine);t.rect(14,34,19,4,pine);t.rect(12,25,4,12,pine);t.rect(30,21,4,16,pine);t.rect(20,19,1,42,leaf)}
   else{t.rect(10,40,30,14,white);t.rect(7,38,37,3,red);t.rect(13,44,15,7,navy);t.rect(32,45,5,9,wood);t.rect(49,28,2,31,ink);t.rect(42,24,15,8,red);t.rect(45,26,9,2,white)}
  }
  if(fine){
   for(const a of both){box(x+a*(w/2-.48),y,z+1.42,.88,h,.56,mix(frame,ink,.12));box(x,y+a*(h/2-.48),z+1.43,w-.95,.9,.56,frame)}
   path([[x-w*.33,y+h*.23,z-1.72],[x,y+h*.37,z-1.76],[x+w*.33,y+h*.23,z-1.72]],.22,slate,5);
  }
  box(x,y,z,w,h,2.6,frame);box(x,y,z+1.4,w-2,h-2,.45,white);front(x,y,z+1.7,w*(poster?.94:.79),h*(poster?.95:.78),t);
  box(x,y,z-1.35,w-2,h-2,.3,0xac8260);box(x,y+h*.34,z-1.6,w*.23,h*.045,1,dark);
  for(let a of both)for(let b of both)box(x+a*(w/2-2),y+b*h*.29,z-1.7,2.8,.9,.5,ink)
 }
 function book(){
  const k=items.findIndex(i=>i.art==='book'),n=items.indexOf(item)-k;
  const bg=[0x14527c,0x152543,0x6e2d35,0xd3c5a6,0x212442,0xb63431,0x20363e,0xeacb88,0x347c87,0xf5d597,0xbc4626,0xedab32,0x334251,0x1f5c55,0x44618e,0x474052,0xb2483c,0xe8a870,0x27678b,0x9c2828,0x1f3144,0x642742,0xe9e6dc,0xdda640,0x6c705e,0x784833,0x302452,0x298681,0x233951,0xf1c96c,0x348eaf,0xe6decd,0x27568a,0xda654a,0xe1c89a,0x305583,0xbd4939,0xe4d9b2,0xaa3032,0x254457,0xefad46,0x5a4269,0x385f9b,0xd2ded3,0x234d46,0xd56833,0x175378,0x18646a][n%48];
  const fg=((bg>>16)+(bg>>8&255))>310?ink:white,a=[gold,aqua,coral,sky,mint,red,honey][n%7],depth=5+n%6;
  const t=surface(88,128,bg),sp=surface(128,16,mix(bg,ink,.17)),rear=surface(88,128,bg);
  let lines=[''];for(const word of item.name.replace(/[:’]/g,'').split(' ')){if((lines.at(-1)+word).length>9)lines.push('');lines[lines.length-1]+=word+' '}
  const scale=lines.length>4||lines.some(l=>l.length>11)?1:2;
  lines.forEach((line,j)=>t.text(line,8,8+j*(scale*6+1),fg,scale));
  const y=77+max(0,lines.length-3)*3;
  if(n===26){for(let i=0;i<8;i++){let h=10+rand()*40;t.rect(9+i*9,104-h,8,h,navy);for(let j=0;j<h-4;j+=4)t.rect(10+i*9,106-h+j,4,2,glow(i%2?0xff5cab:aqua))}}
  else {
   const {line,rect,dot}=t;
   const ring=(x,Y,r,c,b=1)=>{for(let i=0;i<160;i++)rect(x+r*sin(i*tau/160),Y+r*b*cos(i*tau/160),1.5,1.5,c)};
   const stroke=(p,c,l=2)=>{for(let j=1;j<p.length;j++)line(...p[j-1],...p[j],c,l)};
   switch(n){
   case 0:for(let i=0;i<8;i++){let s=50-i*6;const x=15+i*3,Y=50+i*4;stroke([[x+s,Y+7],[x+s,Y+s],[x,Y+s],[x,Y],[x+s-4,Y]],mix(a,fg,i/8))}break;
   case 1:for(let j=0;j<15;j++){const dx=cos(j*tau/15),dy=sin(j*tau/15);stroke([[44,77],[44+dx*18,77+dy*15],[42+dx*15,81+dy*18],[44+dx*30,77+dy*28]],sky,1)}dot(44,77,14,aqua);dot(41,74,9,white);break;
   case 2:ring(43,78,24,gold);stroke([[43,50],[66,92],[20,92],[43,50]],honey);ring(43,79,9,white);dot(43,79,4,gold);break;
   case 3:for(let j=0;j<3;j++){ring(38+j*6,72+j*7,26,navy,.38);dot([12,64,47][j],[72,83,76][j],5,[red,blue,wood][j])}break;
   case 4:for(let i=0;i<65;i++)rect(9+rand()*68,47+rand()*53,1,1,white);dot(44,80,23,coral);dot(49,76,22,ink);ring(44,80,32,sky,.26);break;
   case 5:for(let j=0;j<11;j++)stroke([[12+j*4,98],[39+j*3,55],[72-j*4,98],[12+j*4,98]],mix(ink,gold,j/13));break;
   case 6:for(let j=0;j<5;j++)ring(44,91,32-j*6,gold,.33);line(28,41,54,90,honey,1);dot(54,90,6,white);break;
   case 7:for(let j=0;j<6;j++)rect(13+j*11,89-j*4,7,18+j*4,mix(ink,red,j/6));break;
   case 8:stroke([[22,76],[22,89],[30,98],[46,98],[54,89],[54,48]],white,4);stroke([[22,76],[32,85]],gold,4);dot(56,53,5,gold);break;
   case 9:for(let i=0;i<6;i++)ring(44,77,29-i*4,i%2?red:wood);dot(44,77,6,ink);break;
   case 10:for(let j=0;j<4;j++){rect(15+j*6,93-j*12,55-j*12,9,white);rect(18+j*6,96-j*12,49-j*12,2,wood)}break;
   case 11:for(let j=0;j<16;j++)line(44,78,44+27*cos(j*tau/16),78+27*sin(j*tau/16),ink,5);dot(46,80,16,ink);dot(46,80,9,bg);break;
   case 12:for(let i=0;i<4;i++)for(let j=0;j<=i;j++)rect(38+j*14-i*7,48+i*14,11,11,[coral,sky,honey,white][j]);break;
   case 13:for(let j=0;j<4;j++)ring(37+j*5,76,22,mix(gold,white,j/4));t.text('01',38,71,white,2);break;
   case 14:for(let j=0;j<6;j++)rect(12+j*11,98-j*j*2,7,7+j*j*2,mix(white,lime,j/5));break;
   case 15:stroke([[10,100],[25,76],[33,89],[51,56],[77,101]],white,3);line(51,56,51,42,white,2);rect(53,42,11,7,red);break;
   case 16:for(let j=0;j<2;j++){dot(32+j*25,76,17,j?gold:white);dot(32+j*25,76,9,bg)}break;
   case 17:for(let j=0;j<12;j++)dot(44+22*cos(j*tau/12),78+22*sin(j*tau/12),5,j%2?navy:wood);dot(44,78,10,white);break;
   case 18:dot(44,69,19,gold);dot(39,64,8,honey);rect(34,83,20,10,gold);for(let j=0;j<3;j++)rect(36,94+j*4,16,2,white);break;
   case 19:rect(28,49,32,54,ink);rect(31,54,26,41,white);dot(44,99,2,gray);for(let i=0;i<4;i++)rect(34,59+i*9,20,6,[red,gold,blue,pine][i]);break;
   case 20:case 21:for(let i=0;i<3;i++)for(let j=0;j<=i;j++){const x=44+j*23-i*11.5,Y=56+i*21;if(i<2)for(const a of both)line(x,Y,x+a*11.5,Y+21,gray);if(n===21)dot(x,Y,6,[sky,coral,white][i]);else rect(x-7,Y-4,15,10,[white,mint,sky][i])}break;
   case 22:rect(22,54,44,43,steel);for(let i=0;i<8;i++)rect(25,58+i*3,38,1,ink);dot(33,88,5,ink);dot(55,88,5,coral);break;
   case 23:for(let i=0;i<4;i++){let x=11+i*18;rect(x,62+i*4,4,31-i*4,ink);rect(x,80,14,4,ink);rect(x+10,82,4,11,ink)}break;
   case 24:for(let i=0;i<5;i++)for(let j=0;j<4;j++)rect(12+13*i,53+13*j,11,11,[white,oak,honey,steel,wood][(j+i*3)%5]);break;
   case 25:for(let i=0;i<8;i++)ring(37+i,81,30-3*i,honey,.72);break;
   default:
    if(n%4===0){for(let i=0;i<6;i++)ring(32+5*i,78,18+i,mix(fg,a,i/6),.7);dot(58,65,5,a)}
    if(n%4===1)for(let i=0;i<4;i++)for(let j=0;j<4;j++)dot(20+i*15,53+j*15,2+(i+j+n)%6,(j+i)%3?a:fg);
    if(n%4===2)for(let i=0;i<8;i++)stroke([[12,96-i*6],[41,74-i*3],[74,99-i*6]],mix(a,fg,i/7),3);
    if(n%4===3)for(let i=0;i<5;i++){rect(12+i*13,68-i*4,10,36+i*4,mix(fg,a,i/5));rect(14+i*13,74-i*4,6,2,bg)}
   }
  }
  t.text(item.author.split(' & ')[0].slice(0,18),8,114,fg);t.rect(3,0,1,128,mix(bg,ink,.48));
  sp.text(item.name.slice(0,28),5,6,fg);sp.rect(119,5,5,6,a);for(let j=0;j<3;j++)for(let i=0;i<7;i++)rear.rect(10,16+j*28+i*3,30+rand()*38,1,mix(bg,fg,.65));rear.rect(50,108,28,13,white);for(let i=0;i<12;i++)rear.rect(52+i*2,110,rand()+.6,9,ink);
  box(0,26,0,34,51,depth,0xf2ddba);for(let j=0;j<depth;j++)box(.4,51.56,j-depth/2,33,.16,.23,j%3?milk:gray);
  for(const d of both)box(0,26,d*(depth/2+.4),36,52,.84,bg);
  if(fine){
   // Folded signatures, foil bands, embossed hinge and a fabric headband.
   for(let j=1;j<depth;j+=2)box(17.03,26,j-depth/2,.16,50,.22,0xd8bfa1);
   for(const y of [1.55,50.4])box(-18.19,y,0,.15,.52,depth+.35,a);
   box(-15.9,26,depth/2+.86,.44,51,.18,mix(bg,ink,.32));
   box(-16.4,51.74,0,.95,.36,depth*.9,a);
   sp.rect(2,1,1,14,a);sp.rect(125,1,1,14,a);
  }
  box(-17.45,26,0,1.3,52,depth+1.6,bg);front(0,26,depth/2+.86,36,52,t);
  group(0,26,-depth/2-.86,Math.PI,1,()=>front(0,0,0,36,52,rear));
  quad([-18.15,52,-depth/2],[-18.15,0,-depth/2],[-18.15,0,depth/2],[-18.15,52,depth/2],0,sp);
 }
 function cabinet(x,y,z,w,h,d,count,c){
  box(x,y+h/2,z,w,h,d,c);box(x,y+h/2,z+d/2,w-1,h-1,.4,ink);
  for(let j=0;j<count;j++){let Y=y+(j+.5)*h/count,H=h/count-.8,Z=z+d/2+1;
   box(x,Y,Z,w-1.4,H,1.8,c);
   if(fine){
    box(x,Y-H*.47,Z+.93,w-2,.25,.24,mix(c,ink,.31));
    if(c===oak){disc(x,Y+H*.12,Z+1.12,1.55,.22,honey);disc(x,Y+H*.12,Z+1.42,.81,.23,ink)}
    else if(c===leaf)for(let k=0;k<2;k++)box(x-w*.25,Y-.48+k,Z+1.27,4-k,.24,.23,slate);
   }
   if(c===oak){front(x,Y,Z+1,w-1.5,H,grain(78,36,oak));disc(x,Y+H*.12,Z+1.16,1.15,.4,0x713f32)}
   else if(c===leaf){box(x-w*.25,Y,Z+1,w*.23,H*.42,.4,white);box(x+w*.19,Y+.5,Z+1.65,w*.29,.8,2,steel);box(x+w*.19,Y,Z+1.1,w*.23,1.2,.3,pine)}
   else {box(x,Y+H*.42,Z+1,w*.39,1.6,.4,slate);box(x,Y+H*.32,Z+1,w*.31,1,.4,gray)}
  }
 }
 function shelves(){const big=id==='shelves';
  // In the room the real books and cabinet have separate IDs. Align shelf tops to their feet.
  if(inRoom){
   if(!big){for(let a of both)for(let b of both)box(a*11,61,b*10,2,122,2,wood);for(let i=0;i<4;i++)plank(0,9+35*i,0,26,3,24);return}
   for(const x of [-93,-31,31,93]){
    box(x,85,-14,2,150,3,steel);
    for(let j=0;j<11;j++)box(x,53+9*j,-12.4,.64,3,.14,slate);
   }
   plank(0,155,-15,188,9,4);
   for(const [x,w,y] of [[-31,124,79],[-62,62,114],[62,62,94],[62,62,126]]){
    plank(x,y,0,w,3.6,31);
    for(const a of both)rod([x+a*(w/2-2),y-9,-13],[x+a*(w/2-2),y-2,11],.92,gray);
   }
   for(const x of [-93,-31,31])box(x,64,0,2.5,28,30,milk);
   return;
  }
  if(fine&&big)for(const x of [-48,-16,16,48])for(let j=0;j<8;j++)box(x,32+j*5,-10.9,.48,1.8,.26,slate);
  if(fine&&!big)for(const a of both)for(let i=0;i<4;i++)disc(11*a,4+20*i,10,.7,.5,steel,8);
  if(!big){for(let a of both)for(let b of both)box(a*11,34,b*9,2,68,2,wood);for(let i=0;i<4;i++)plank(0,4+i*20,0,26,2,22);return}
  for(let i=-1;i<=1;i++){let x=i*32;cabinet(x,5,0,31.4,19,24,2,oak);plank(x,24,0,31.5,1.5,24);
   for(let j=0;j<3;j++)plank(x,39+15*j,-3,31.4,1.45,18);
   for(let j=0;j<9;j++){let h=7+rand()*5;box(x-13+j*2.2,39.8+h/2,-3,2,h,9,colors[j%8]);box(x-13+j*2.2,38+h,1.6,1.3,1,.3,white)}
  }
  for(let i=0;i<4;i++){let x=i*32-48;box(x,37,-12,1.7,74,2,steel);box(x,1,0,2,2,28,slate);for(let j=0;j<3;j++)rod([x,35+j*15,-11],[x,38+j*15,4],.58,gray)}
 }
 function ship(){tilt=.35;
  soft(0,1,0,61,2,16,2,black);for(let a of both)box(a*22,4,0,3,6,9,dark);
  const hull=(y,L,R)=>[[-L,y,-R*.62],[-L+6,y,-R],[L-14,y,-R],[L-4,y,-R*.52],[L,y,0],[L-4,y,R*.52],[L-14,y,R],[-L+6,y,R],[-L,y,R*.62]];
  loft([[hull(6,43,6)],[hull(9,48,8),red],[hull(10,48.5,8.2),ink],[hull(16,51,9),0x47b5de],[hull(16.6,51,9),milk]],red);
  if(fine){
   for(const a of both){
    for(let j=-2;j<=2;j++)box(11+j*1.27,30,a*9.06,.85,.84,.23,glow(0x7fb3d5));
    for(let i=0;i<6;i++)disc(-43+i*2.1,14,a*9.06,.45,.28,navy,8);
    box(11,31.9,a*8.9,.83,.47,.7,glow(a>0?red:mint));
    rod([38,17,a*6.8],[47,17,a*2.7],.29,white);
    for(let j=0;j<3;j++)cyl(39+j*4,16.95,a*(6-j*1.6),.25,1.64,white,5);
   }
   axle(11,35,0,.34,5,steel,6);cyl(43,17.7,0,.41,3,gray,7);
   const nameplate=surface(51,8,navy);nameplate.text('TRIPLE E',10,1,white);front(0,4,8.85,12,3.1,nameplate);
  }
  const logo=surface(33,7,0x47b5de);logo.text('MAERSK',4,1,ink);
  for(const a of both)group(1,13,8.76*a,a>0?0:Math.PI,1,()=>front(0,0,.16,17,3,logo));
  for(let i=0;i<11;i++)for(let j=0;j<4;j++)if(i!==7&&i!==2){const x=-43+i*7.75,z=j*4-6;
   for(let k=0;k<(i===10?2:3);k++){const y=18+k*2.94,c=[steel,gray,milk,steel,0x6ba4b9,0x8a97a9,0xc55743][floor(rand()*7)];box(x,y,z,7.42,2.73,3.85,c);if(j===0||j===3)for(let n=-2;n<=2;n++)box(x+n*1.25,y,z+Math.sign(z)*1.96,.43,2,.24,mix(c,ink,.25))}
  }
  box(11,23,0,5.7,14,12,white);box(11,30,0,7,2,18,navy);box(11,31.4,0,7.5,1,18.6,white);cyl(11,34,0,.55,6,steel,8);
  for(let a of both){box(-27,23,a*5,5,13,4,sky);box(-27,30,a*5,5,2,4,black);box(11,29,a*8,6,1,2,white)}box(0,4,8,13,6,1,navy);box(0,4,8.6,9,.8,.3,aqua)
 }

 function lens(x,y,z,r,h){
  group(x,y,z,0,r/10,()=>{
   turn(0,0,[[0,8],[2,8,gray],[3,10],[h*.34,10],[h*.39,9,slate],[h*.43,10],[h*.83,10],[h*.86,10.3,gray],[h*.91,10],[h,10],[h+.05,8.8,dark],[h-.9,7.5,ink],[h-.86,6.2,slate],[h-1,5.8,navy]],black,28);
   circle(36,10,(a,b)=>rod([a,h*.45,b],[a,h*.8,b],.26,dark,4));cyl(0,h-1,0,5.8,.5,0x222648);cyl(0,h-.7,0,3.8,.3,ink);ball(-2.3,h-.4,2,1.6,.35,.8,glow(0x818aff));ball(-3.6,h-.24,.65,.64,.2,.4,glow(aqua));box(-5,3.7,8.6,1.3,1.2,.75,coral)
  },id==='camera'||id==='mini'?Math.PI/2:0)
 }
 function camera(){
  soft(0,13,0,42,22,14,3,black);soft(0,23,0,43,4,15,3,steel);soft(0,2,0,43,2.5,14,2,gray);soft(-16,12,6,11,21,9,4,dark);soft(-1,26,-2,13,5,12,1,steel);
  for(const x of [-14,13]){cyl(x,26,0,4,2,slate);cyl(x,27,0,3.5,1,steel);circle(10,3,(a,b)=>box(x+a,27.5,b,.5,.4,.5,ink))}
  box(0,13,-7.5,28,17,2,slate);box(0,13,-8.6,26,15,.3,navy);for(let j=0;j<3;j++)disc(-17,9+j*4,-7.4,1.3,.7,gray);
  disc(-14,19,10.5,1.3,.7,red);box(15,17,7.2,5,3,1,steel);lens(2,13,7,11,18)
 }
 function mouse(){tilt=.72;
  const profile=[[0,10,ink,19],[1,12,dark,21],[1.85,12,glow(0x59eaff),21],[2.7,12,glow(0xe063c8),21],[5,12,black,21],[9,11,dark,19],[12,9,dark,14],[14,6,dark,8],[14.6,3,dark,4]];
  turn(0,0,profile,black,28);
  for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){
   const z=i*3.4+1,x=j*3.2+i%2*1.1,dist=hypot(x,z*.65);if(dist>10)continue;
   const y=14.85-.046*dist*dist;rod([x,y-1,z],[x+x*.08,y+.4,z+z*.04],1.15,ink,6)
  }
  path([[0,5,-21],[0,9,-19],[0,12,-14],[0,14,-8],[0,14.7,-3]],.36,ink,5);axle(0,12,-11,3.5,2.7,ink);axle(0,12,-11,3.65,1.2,glow(0x7aeacf));
  for(let j=0;j<2;j++)box(-11.4,6,-6+j*6,1.5,1.8,4.8,slate);
  path([[0,3,-20],[0,2,-25],[2,1,-29],[6,1,-31]],.65,black)
 }
 function watch(){tilt=.78;
  soft(0,1,0,13,2,63,5,black);soft(0,3.5,0,24,5,27,6,slate);soft(0,6,0,23,2,26,6,ink);soft(0,7,0,20,1,23,5,navy);
  circle(12,8,(x,z,i)=>cyl(x,7.6,z,i%3?.44:.8,.5,i%3?steel:glow(aqua),7));
  rod([0,8,0],[-4,8,-3],.61,white);rod([0,8,0],[5,8,-5],.48,gold);cyl(0,8.5,0,1,.5,red);
  for(let j=0;j<4;j++)cyl(0,2,17+j*3,1,.5,ink,8);axle(12,4,-5,2.4,2,steel);box(0,2,-26,15,2,4,slate);
 }
 function audio(){
  for(let j=0;j<2;j++){const y=7+j*13;soft(0,y,0,46,11,32,3,steel);for(let a of both)for(let b of both)cyl(a*18,y-6,b*11,2.5,2,black);
   box(-5,y,16.3,13,5,.55,navy);for(let i=0;i<4;i++)box(-10+i*2.4,y,16.68,1,1+i%3,.28,glow(aqua));disc(-17,y,16.7,2.3,1,dark);disc(-17,y,17.4,1,.5,ink);
   if(j){disc(12,y,17,4.9,3,slate);disc(12,y,19,4.5,3,steel,28);box(12,y+3,20.65,.6,2,.4,ink)}else for(let a=0;a<3;a++)disc(8+a*4,y,16.8,1.38,1.7,gray);
   for(let a=0;a<5;a++)disc(13-a*6,y,-16.5,1.8,1.5,a%2?red:ink);
  }for(let j=0;j<12;j++)box(-15+j*2.7,25.6,0,.8,.3,12,slate)
 }
 function monitorArm(){
  box(-24,8,0,9,16,8,dark);box(-18,14,0,12,4,8,ink);box(-18,1,0,12,2,8,ink);cyl(-16,5,0,1,11,steel);cyl(-16,8,0,3,1.5,black);
  for(const a of both){rod([-24,16,a*2],[-9,46,a*2],1.7,black);rod([-9,46,a*2],[23,34,a*2],1.7,dark)}
  path([[-24,16,0],[-12,48,0],[-8,50,0],[25,37,0],[27,30,0]],.7,ink);
  for(const [x,y] of [[-24,16],[-9,46],[23,34]]){disc(x,y,0,4,8,ink);for(let a of both)disc(x,y,a*4,2.2,.8,slate)}cyl(23,27,0,1.25,8,steel);cyl(23,25,0,3,2,black)
 }
 function board(){
  for(const a of both){let x=a*29;box(x,22,0,1.9,38,2.6,milk);soft(x,3,0,3,2.5,24,1,steel);for(let b of both)axle(x,1.5,b*10,1.7,2.9,black)}
  box(0,13,0,58,1.6,2,milk);soft(0,40,0,66,40,2.6,1.3,steel);box(0,40,0,64,38,3,white);
  const t=surface(120,70,white);for(let i=0;i<3;i++){for(let j=0;j<8;j++){let x=5+i*39,y=9+j*6;for(let a=0;a<3;a++){let n=2+floor(rand()*7);t.line(x,y,x+n,y+rand()*2-1,j?gray:blue);x+=n+2}}}front(0,40,1.6,62,36,t);
  box(0,19,2,52,1,5,gray);for(let i=0;i<3;i++){axle(-10+i*10,20,3,.68,8,[red,pine,blue][i]);disc(-25+i*5,56,1.9,1.2,.7,blue)}box(17,20,3,7,2,3,dark)
 }
 function peg(){
  box(0,25,0,58,50,2,wood);let t=grain(116,100,0xbd734d);for(let j=0;j<10;j++)for(let i=0;i<13;i++)t.rect(5+i*8.6,3+j*10+(i%2)*3,2,5,0x58343a);
  front(0,25,1.1,58,50,t);box(-11,14,5,30,1,9,white);box(-11,15,9,30,2,1,steel);for(let j=0;j<2;j++)group(-19+j*12,15,5,0,.42,()=>lens(0,0,0,10,19+j*5));picture(14,28,2.6,16,17,milk,2);for(let a of both)path([[-12+a*8,40,1],[-12+a*8,34,4],[-12+a*8,36,6]],.65,white)
 }

 function toy(x,c,otter){group(x,0,0,x<0?.19:-.28,1,()=>{
  const nose=otter?0x764333:coral;
  ball(0,9,0,8,9,6.5,c);ball(0,19,0,9.5,8,8,c,18);ball(0,16.9,6,6,4,3,0xffe2b7);
  for(const a of both){ball(7*a,24,0,3,otter?3:5,2.6,c);ball(7*a,24,1.6,1.6,2,1.5,0xeb9981);ball(3.7*a,20,7,1.25,1.6,.9,ink);ball(3.7*a-.32,20.6,7.85,.44,.42,.3,white,8);ball(4*a,2,3,3.3,2,4,c);ball(6.3*a,9,5,2.5,4,3.5,c)}
  ball(0,18.5,9,1.55,1,.75,nose);rod([0,18.4,9],[0,16.6,9],.24,ink);ball(0,9,6,5,5.2,3.9,white);box(0,6.9,9.5,3.8,3,1,pine);
  if(otter){for(let a of both)for(let j=0;j<3;j++)rod([a*2,17,8.8],[a*8,15+j*2,8],.14,wood,4);ball(0,4,-6,3.5,2.8,7,wood)}else {cyl(0,26,0,7,2,red);ball(0,27,0,6,3.3,6,coral)}
 })}
 function miniChair(x,c,fold){group(x,0,0,fold?0:x<0?.3:-.25,1,()=>{
  soft(0,17,0,20,2.7,19,3,c);soft(0,31,-9,20,8,3,1.5,c);
  for(let a of both){let X=a*8;path([[X,0,9],[X,17,-.5],[X,33,-10]],1.14,c);rod([X,0,-10],[X,17,6],1.15,c);axle(X,12,-2,1.3,2.8,slate);for(let b of both)cyl(X,.75,b*9.5,1.28,1.6,dark)}
  axle(0,7,-5,1,17,c);
 })}
 function car(){
  soft(0,7.5,0,56,9,23,5,red);soft(0,11,0,52,4,21,5,0xfe513a);soft(-3,13,0,25,2,17,4,ink);box(9,17,0,1,8,19,0x83b6d0);box(9,21,0,1.5,1,20,steel);
  for(let a of both){soft(-9,15,a*4,5,7,7,2,black);box(28,7,a*7,1,3,5,white);box(-28,7,a*7,1,3,5,gold);box(0,10,a*11.6,5,1,1,steel);
   for(let b of both){disc(b*17,5,a*10,5.6,4.6,ink);disc(b*17,5,a*12.6,3.6,1,steel);disc(b*17,5,a*13.2,2,1,slate);circle(5,2.6,(x,y)=>disc(b*17+x,5+y,a*13.16,.62,.42,ink,7))}}
  box(28,6,0,1,4,8,black);for(let j=0;j<4;j++)box(28.65,4.5+j,0,.4,.34,8,steel)
 }
 function paper(){
  tilt=.83;const pad=id==='pad',notes=id==='notes',w=notes?32:pad?48:32,d=notes?32:43,h=notes?8:3,c=notes?0xffe77a:pad?white:black;
  soft(0,h/2,0,w,h,d,1,notes?gold:milk);soft(0,.25,0,w+1,.5,d+1,1,c);soft(0,h+.3,0,w+.9,.7,d+.8,1,c);
  if(pad){for(let i=0;i<16;i++)axle(0,h+.7,-20+i*2.6,.59,4.1,slate);for(let j=0;j<12;j++)for(const a of both)box(a*12,h+.72,-16+j*2.9,18,.14,.19,steel)}
  else if(!notes){box(12,h+.7,0,1.3,.25,43,slate);box(-1,h+.75,-7,14,.22,7,milk);box(-1,h+1,-7,9,.18,.42,slate);box(-15,h/2,0,2.5,h+1,44,ink)}
  else{for(let i=1;i<7;i++)box(0,i,16.04,31,.2,.1,honey);quad([-16,8.72,-15],[16,8.72,-15],[16,11,16],[-16,11,16],0xffef92)}
 }
 if(item.construct){item.construct({box,soft,rand});return finish()}
 // The three components have separate meshes, controls and rear connectors.
 function marking(text,x,y,z,w,h,c){const t=surface(text.length*4+1,7,-1);t.text(text,1,1,c);front(x,y,z,w,h,t)}
 if(['audio','modius','aiyima'].includes(id)){
  const dac=id==='modius',mini=id==='aiyima',w=mini?24:46,d=mini?31:34,h=mini?10:dac?7.2:10.5,z=d/2,y=1+h/2;
  const alloy=0xdcd8d0,rim=0xf9f4e7;
  tilt=mini?.29:dac?.23:.38;
  for(const a of both)for(const b of both)cyl(a*(w/2-3),.6,b*(z-3),1.5,1.2,black,12);
  soft(0,y,0,w,h,d,.6,mini?0x232331:0xb8bcc6);
  if(mini){
   box(0,y,z,w,h,.53,0x24232b);
   disc(5,y,z+.4,3.74,.9,ink);disc(5,y,z+1.74,3.33,2.6,black,32);disc(5,y,z+3.1,3.34,.4,steel,32);disc(5,y,z+3.36,3.05,.25,0x2e2a32,32);
   rod([3.26,y+2.56,z+3.55],[3.95,y+1.56,z+3.55],.16,white);
   disc(-8.4,5.1,z+.41,1,.65,ink);rod([-8.4,5.1,z+.8],[-8.4,4.62,z+2.5],.38,steel);disc(-8.4,3.2,z+.38,.31,.28,glow(red));
   marking('AIYIMA A07',-6.4,9.1,z+.31,6.8,1.17,white);
   if(fine){
    for(const a of both)for(const b of both){disc(a*10.7,y+b*3.7,z+.41,.62,.5,steel,10);disc(a*10.7,y+b*3.7,z+.7,.24,.1,slate,6)}
    for(let j=-11;j<=11;j++){const t=j*.21;rod([5+4*sin(t),y+4*cos(t),z+.34],[5+4.52*sin(t),y+4.52*cos(t),z+.34],.066,white,4)}
    for(const a of both)for(let j=0;j<4;j++)box(a*11.99,2.2+j*2.35,0,.13,.28,d-2,dark);
   }
  }else{
   box(0,y,z,46,h-.8,1,alloy);box(0,h+.78,-.36,46,.6,d-.85,alloy);
   axle(0,h+.39,z-.14,.67,46,rim);box(0,1.46,z+.38,45.94,.33,.25,steel);
   marking(dac?'MODIUS':'VALHALLA 2',-12.8,y,z+.54,9,1.4,slate);
   box(-19.2,y,z+.55,1.88,1.74,.13,slate);marking('S',-19.2,y,z+.66,1.22,1.24,white);
   const r=dac?1.36:3.33,e=dac?1.8:4.4;
   disc(7,y,z+.6,r+.29,.6,gray,32);disc(7,y,z+e/2+.64,r,e,steel,32);disc(7,y,z+e+.63,r,.3,rim,32);disc(7,y,z+e+.8,r-.21,.1,alloy,32);
   if(dac){
    for(let j=0;j<4;j++){disc(15+j*1.7,y,z+.57,.36,.23,j?slate:glow(white));if(fine)marking('UCOT'[j],15+j*1.7,y+1,z+.57,.59,.66,slate)}
   }else{
    disc(16.8,y,z+.54,1.25,.42,slate);disc(16.8,y,z+.8,.97,.35,ink);disc(14.3,y,z+.59,.35,.32,glow(white));
    rod([5.8,y+2.94,z+5.55],[6.31,y+1.78,z+5.55],.12,slate);
    soft(7,11.5,1,17,.51,21,2,slate);
    if(fine){
     const vents=surface(52,64,0x73727c);for(let i=2;i<51;i+=3)for(let j=2;j<63;j+=3)vents.rect(i,j,2,2,black);top(7,11.79,1,16,20,vents);
     for(const a of both)for(const b of both)cyl(a*20,11.58,b*14,.48,.33,slate,8);
    }
    for(const x of [3.53,10.5])for(const back of both){
     const Z=1+back*4.77,H=back<0?21.5:17.3;
     turn(x,Z,[[11.35,3.21],[11.75,3.21],[12,2.76,ink],[12.5,2.26,gray],[13,2.27,black],[H-2.6,2.26,0x56474b],[H-2.34,2.25,0x9d7967],[H-1.87,2.2,0x453847],[H-.89,1.96,0x746674],[H-.27,1.27,steel],[H,.37,gray],[H+.64,.22,steel]],black,24);
     if(fine){
      for(const a of both){box(x+a*1.38,(H+10)/2,Z+1.81,.26,H-14,.19,0x9a8681);box(x+a*.47,13.57,Z+2.26,.23,.97,.17,glow(0xff722b))}
      rod([x-1.66,13.31,Z+1.56],[x-1.66,H-1.71,Z+1.56],.135,steel,5);rod([x-1.27,H-1.56,Z+1.6],[x-.67,H-.45,Z+1.07],.27,white,6);
      cyl(x,12.84,Z,2.31,.32,0xa98772,24);
     }
    }
   }
  }
  for(let j=0;j<(mini?4:6);j++){
   const X=-w/2+3.3+j*(mini?4:5);disc(X,y,-z-.33,1.37,.87,j%2?red:ink);disc(X,y,-z-.93,.85,.55,steel);if(fine)disc(X,y,-z-1.25,.56,.15,ink);
  }
  box(w/2-4,y,-z-.46,5,3.91,1,black);if(fine)for(const a of both)box(w/2-4+a,y,-z-1,.46,1.52,.41,steel);
  return finish();
 }
 if(id==='speaker'){
  tilt=.22;
  for(const side of both)group(side*15,0,0,-side*.09,1,()=>{
   soft(0,17,-1.8,21,34,26,.45,0x24252e);box(0,17,11.35,20.95,33.95,.42,0x303139);
   // Rolled suspension, concentric tweeter and radial waveguide.
   group(0,17,11.6,0,1,()=>{
    turn(0,0,[[0,9.25],[.34,9.15,ink],[.59,8.89,0x53545e],[.61,8.52,black],[.24,8.1,ink],[.64,7.55,dark],[.32,6.98,black],[.18,6.65,0x4a4b55],[.03,3.36,0x373746],[.47,2.95,ink],[.55,2.6,black],[.59,2.29,ink]],ink,48);
    cyl(0,.71,0,1.77,.26,0x151520,28);
    circle(12,1.81,(x,z)=>rod([x*.25,.98,z*.25],[x,.96,z],.06,steel,4,.19));
    cyl(0,1.03,0,.4,.14,white,12);
    if(fine){circle(40,8,(x,z)=>rod([x*.89,.52,z*.89],[x,.49,z],.14,0x292937,5));circle(8,6.7,(x,z)=>rod([x*.48,.09,z*.48],[x,.22,z],.064,black,4))}
   },Math.PI/2);
   box(0,33.14,11.8,5.4,1.85,.7,0x464653);marking('KEF',0,33.14,12.2,3.3,1.06,gray);
   disc(0,22,-14.94,4.4,.47,black);disc(0,22,-15.23,3.69,.31,0x131421);box(0,6,-15,9,6,.71,ink);
   for(const a of both){disc(2*a,6,-15.55,1.1,1,a===1?red:slate);disc(2*a,6,-16.1,.47,.35,gold)}
   if(fine){
    const t=surface(80,22,-1),x=side<0?17:61;
    t.dot(x,10,9,white);t.dot(x,10,8,side<0?0x514483:sky);t.dot(x-2,8,3,gold);
    t.line(x-12,13,x+12,11,white,3);t.line(x-11,13,x+11,11,coral,2);
    for(let j=0;j<5;j++)t.dot(78-x+5*cos(j*tau/5),12+5*sin(j*tau/5),4,side<0?0xf099b5:mint);
    t.dot(78-x,12,3,honey);front(0,3,11.63,19,5.3,t);
   }
  });
  return finish();
 }
 // Compartmentalized curtains leave the actual window visible in the room.
 if(id==='houses'){
  for(const a of both)group(11*a,0,1.5*a,-a*.1,1,()=>{
   soft(0,1,0,21,2,21,1,steel);soft(0,5,0,17,6,17,1,0x96bccc);soft(0,8,0,19,2,19,1,0xc8e5e9);
   box(0,10,0,8,4.5,8,a>0?coral:sky);soft(0,15,0,19,6,19,2,milk);soft(0,18,0,16,1,16,2,white);
   if(fine){for(const b of both)box(b*7,5,8.6,.87,5,.46,white);for(let j=0;j<4;j++)box(0,3+j*1.24,8.7,5,.42,.56,slate)}
  });return finish();
 }
 if(inRoom&&id==='curtain'){
  for(const [center,w] of [[-65,49],[71,37]])for(let j=0;j<32;j++){
   const x=center-w/2+j*w/32,d=j%2?3:-3;
   quad([x,0,d],[x+w/32,0,-d],[x+w/32,195,-d],[x,195,d],j%2?milk:white);
  }
  return finish();
 }
 switch(art){
 case 'bedframe':{
  tilt=.3;const beige=0xe5dbd2,olive=0x9a9468;
  soft(0,68,-98,150,136,8,4,beige);box(0,131,-93.6,138,1.2,.8,0xb3a08c);for(const a of both)box(a*69,68,-93.6,1.2,126,.8,0xb3a08c);
  box(0,7,4,146,14,194,0x5c4a3e);soft(0,26,4,150,24,196,6,milk);soft(0,34,20,152,34,168,8,olive);
  for(let j=0;j<5;j++)box(0,51.1,-44+j*30,146,.3,.7,0x86815a);
  for(const a of both)soft(a*37,45,-76,64,13,34,6,a<0?0x8b8794:0x6f6a78);
  soft(-50,52,-88,32,26,9,4,0xd9703f);break}
 case 'nightstand':{
  tilt=.3;const wal=0x9a5a3a,dk=0x7a4630;
  for(const a of both)for(const b of both)box(a*18,5,b*15,3,10,3,dk);
  box(0,11,0,42,2,36,wal);for(const a of both)box(a*20,31.5,0,2,39,36,wal);
  box(0,31.5,-17,42,39,2,dk);box(0,52,0,44,2.5,38,wal);box(0,41,.5,38,20,35,wal);box(0,41,18.2,37,17,.8,0xb06a44);break}
 case 'ropelamp':
  tilt=.22;cyl(0,1,0,8,2,black);
  turn(0,0,Array.from({length:13},(_,i)=>[2+i*2.2,6.2+(i%2?.6:0),i%2?0xc99a63:0xb5844f]),0xc99a63,16);
  cyl(0,31,0,1,6,dark);turn(0,0,[[33,13,glow(0xffe9bf)],[45,13,glow(0xffe2ad)],[56,13,glow(0xfff3d6)]],glow(0xffe9bf),28);break;
 case 'armchair':{
  tilt=.3;const org=0xd9703f,wd=0xb5743f;
  for(const a of both){box(a*31,36,0,4,4,66,wd);for(const b of both)box(a*31,18,b*30,4,36,4,wd)}
  soft(0,26,2,56,12,58,5,org);soft(0,50,-26,56,40,12,5,org);box(0,14,-31,62,3,3,wd);break}
 case 'basket':
  tilt=.4;for(let j=0;j<6;j++)box(0,1.5+j*3,0,40-j%2,3,28-j%2,j%2?0xc98f4d:0xb07a3c);
  box(0,19.5,0,42,2,30,0xc98f4d);box(0,13,14.6,5,2,1,0x7a4630);break;
 case 'reccab':{
  tilt=.28;const wal=0x7a4630,lt=0x9a5a3a;
  for(const a of both)for(const b of both)box(a*67,7,b*18,3,14,3,wal);
  box(0,15,0,144,2,44,lt);box(0,61,0,144,2.5,44,lt);box(0,38,-21,144,46,2,wal);
  // A wide section for the bowl and records, a record cubby, and a shelved bay for the hi-fi.
  for(const x of [-71,-5,25,71])box(x,38,0,2,46,44,wal);
  box(48,38,0,44,1.6,42,wal);
  break}
 case 'amp':tilt=.4;box(0,3.9,0,21.6,7.8,34.5,black);disc(6,3.9,17.4,2.2,1,steel);disc(-7.5,3.9,17.3,.8,.5,gray);for(let j=0;j<4;j++)disc(-3+j*1.6,2.6,17.3,.35,.4,red);break;
 case 'streamer':{tilt=.4;soft(0,3.6,0,21.1,7.2,20,1.2,0x8e9099);const t=surface(34,16,glow(0x16233f));t.text('WiiM',9,5,glow(white));front(-3.2,3.65,10.3,11.5,5.4,t);disc(6.2,3.65,10.4,2.3,1,steel);break}
 case 'bluray':tilt=.4;box(0,2.2,0,29,4.4,21,black);box(-4,2.6,10.55,14,.5,.2,dark);disc(11.5,2.2,10.6,.6,.3,0x4aa3ff);break;
 case 'record':{
  tilt=.2;const n=items.filter(i=>i.art==='record').indexOf(item),bg=[0x152543,0xb63431,0x1f5c55,0xe6decd,0x212442,0xeacb88,0x6e2d35,0x27678b,0x2d2b3b,0xd3c5a6,0x347c87,0xbc4626,0x334251,0xe9e6dc,0x44618e,0x784833][n%16];
  const fg=((bg>>16)+(bg>>8&255))>310?ink:white,t=surface(64,64,bg);let lines=[''];
  for(const word of item.name.replace(/[^A-Za-z0-9 ]/g,'').split(' ')){if((lines.at(-1)+word).length>13)lines.push('');lines[lines.length-1]+=word+' '}
  lines.slice(0,5).forEach((line,j)=>t.text(line,5,6+j*7,fg));t.dot(32,44,9,mix(bg,fg,.5));t.dot(32,44,3,bg);t.text(item.author.slice(0,14),5,55,fg);
  disc(5,15.5,0,14.6,.3,black,28);box(0,15.5,0,31,31,.5,bg);front(0,15.5,.3,31,31,t);break}
 case 'turntable':tilt=.5;soft(0,3.5,0,44,7,36,2,0x7a4630);cyl(-4,7.6,0,15,1,dark,28);cyl(-4,8.3,0,5,.5,red,16);rod([17,9,-12],[9,9,6],.8,steel);cyl(17,8.5,-12,2,2,gray,10);break;
 case 'pinkbox':tilt=.45;soft(0,4,0,34,8,24,3,0xd98ad6);soft(0,9,0,35,2,25,3,0xe7a6e6);break;
 case 'notebook':tilt=.5;soft(0,2.5,0,20,5,13,2,0x1d4a3c);box(4,2.5,0,.6,5.4,13.4,coral);break;
 case 'bowl':tilt=.4;turn(0,0,[[0,7],[1,10],[5,12],[9,12.4],[9,11.6,0xa0c0d0],[2,8,0xa0c0d0]],0xc6dfe8,24);break;
 case 'busts':tilt=.3;ball(-6,7,0,6,7,5,0x23a565);ball(-6,17,0,4.6,5.5,4.6,0x2fb873);ball(6,5,2,6,5,5,coral);ball(6,14,2,5.2,5.6,5,red);break;
 case 'sharpener':tilt=.3;box(0,2,0,10,4,14,steel);disc(0,9.5,0,5.2,11,gray);disc(0,9.5,5.8,1.3,.6,dark);break;
 case 'can':tilt=.3;cyl(0,6,0,3.2,12,sky);cyl(0,6,0,3.25,5,white);cyl(0,12.2,0,3,.4,steel);break;
 case 'ereader':tilt=.6;soft(0,.8,0,12,1.6,17,1,0x4f6352);box(0,1.7,0,10,.2,14,black);break;
 case 'photo':tilt=.22;group(0,0,-6,0,1,()=>{box(0,31,0,46,62,3,black);box(0,31,1.6,38,54,.4,dark);box(0,31,1.9,26,38,.3,slate)},-.2);break;
 case 'yarn':tilt=.4;ball(0,8,0,9,8,8,0xe0245e);for(let j=-2;j<=2;j++)rod([j*3-2,2,7],[j*3+2,14,5],.5,0xc01a4d,5);break;
 case 'dog':{
  // Leo, a big goldendoodle lying down: a long body under a coat of loose curls.
  tilt=.35;const fur=0xd9a868,deep=0xc48f52,pale=0xe9c48a;
  ball(0,11,0,30,11,15,fur);ball(-22,11,5,13,11,11,fur);ball(21,13,0,13,12,12.5,fur);ball(-38,9,8,9,4,4,pale);
  for(let k=0;k<22;k++)ball(-30+k*2.9,17+3*sin(k*2.3),9*sin(k*1.7),5.4,4.2,5.4,k%3?fur:k%2?pale:deep);
  ball(35,23,2,11,10,10.5,fur);for(let k=0;k<5;k++)ball(31+k*2,31+sin(k*2)*1.2,2+4*sin(k*2.6),4.6,3.6,4.6,k%2?pale:fur);
  ball(45,19.5,2,6,5,5.6,pale);ball(50.4,20.6,2,2.1,1.8,2.2,ink);
  for(const a of both){ball(30,19,2+a*10.5,4.4,9.5,3.4,deep);ball(42.6,25,2+a*4.6,1.1,1.1,1.1,ink);ball(26,3.4,a*10,13,3.6,4.8,pale);ball(-12,3.4,a*13,10,3.4,4.6,pale)}break}
 case 'rug':tilt=.7;soft(0,.4,0,240,.8,170,8,0xb9b6ad);box(0,.85,0,222,.1,152,0xcfccc4);break;
 case 'pc':{
  tilt=.28;soft(0,24,0,24,46,44,1,milk);box(0,24,22,21,45,.65,ink);
  for(let j=-5;j<=5;j++)box(j*1.81,24,22.72,1.02,44,1,j%3?0xcc935d:0xd9a571);
  for(const a of both){
   for(const b of both)cyl(a*9,1,b*18,1.89,2,black);
   group(a*12.04,25,0,a*Math.PI/2,1,()=>{
    box(0,0,0,39,39,.23,0x354052);box(0,-14,.2,38,8,.3,0x637187);
    box(-3,-2,.3,26,3,.46,black);box(-3,-2,.6,23,.44,.26,gray);
    for(let j=0;j<2;j++){
     const x=12-j*22;disc(x,9,.3,6,.53,ink);disc(x,9,.62,5,.26,slate);disc(x,9,.81,1.3,.44,black);
     if(fine)circle(7,4,(u,v)=>rod([x+u*.22,9+v*.22,.87],[x+u,9+v,.89],.42,0x303748,5,1));
    }
    if(fine)for(let j=0;j<3;j++)rod([-17+j*3,-14,1],[-6+j*3,17,1],j?.23:.66,0x758398,5);
   });
  }
  if(fine){for(let j=-6;j<=6;j++)box(j*1.5,47.03,-3,.85,.28,32,gray);cyl(8,47.23,17,1,.5,wood);for(let j=0;j<3;j++)box(-7+3*j,47.1,17,1.78,.3,.9,black)}
  break;
 }
 case 'walking':{
  tilt=.7;soft(0,2,0,34,3,73,3,black);soft(0,3.6,-30,34,5,15,2,dark);soft(0,3.6,5,28,1.4,59,1.7,0x34343e);
  for(const a of both){soft(a*15.5,4,5,3,2.7,60,1,gray);for(const b of both)soft(a*15,1,b*31,4,2,7,1,red)}
  if(fine){const belt=surface(50,100,0x33343d);for(let i=0;i<100;i+=3)belt.rect(0,i,50,1,0x3e3e49);top(0,4.36,5,27,57,belt);const led=surface(32,10,ink);led.text('0000',8,2,glow(white));top(0,6.2,-30,11,4,led);for(const a of both)box(15.5*a,5.4,6,.48,.18,51,steel)}break;
 }
 case 'tapo':{
  cyl(0,1,0,9,2,milk);group(0,10,0,0,1,()=>{
   turn(0,0,[[-9,8],[-8,10],[8,10],[9,9.8],[9,9,steel],[8.8,8.7,ink]],white,32);
   cyl(0,8.9,0,8.95,.2,ink,36);for(let j=0;j<5;j++)turn(0,0,[[9.02,8.6-j*1.44],[9.46,8.4-j*1.44],[9.46,7.95-j*1.44],[9,7.84-j*1.44]],dark,36,false);
   if(fine){circle(4,8.5,(x,z)=>rod([0,9.1,0],[x,9.1,z],.28,black));disc(0,-4,10,.36,.19,glow(mint));marking('TAPO',0,-2,10.05,4,1,slate)}
  },.73);break;
 }
 case 'prompter':{
  soft(0,1,0,32,2,26,1,black);box(0,2,0,28,.43,22,navy);box(0,13,-10,28,22,2,ink);disc(0,14,-11,8,6,black);disc(0,14,-14,6,1,ink);
  group(0,13,0,0,1,()=>{box(0,0,0,30,29,1,black);box(0,0,.56,27,26,.29,0x27354e);if(fine)for(const a of both)rod([a*4-8,12,.77],[a*4+7,-12,.77],.56,0x374864,5)},-.78);
  for(const a of both){const x=a*15;quad([x,2,-10],[x,23,-10],[x,23,-9],[x,2,12],black);rod([x,2,12],[x,23,-10],.81,dark);if(fine)axle(x,3,5,.93,.86,gray)}
  if(fine)marking('ELGATO',0,1,13.07,6,1.1,steel);break;
 }
 case 'jar':turn(0,0,[[0,10],[1,11],[3,11,steel],[5,10.6],[19,10.6],[22,10,milk],[23,8.9],[25,9.6,white],[26,9.7],[26,8.3,steel],[23,8.2,gray],[18,9,0xa0c0d0]],0xc3dce2,32);if(fine){for(let i=0;i<3;i++)cyl(0,23+i,0,9.6,.4,milk,32);rod([-5,4,9.4],[-5,18,9.4],.46,white)}break;
 case 'slippers':tilt=.72;for(const a of both)group(a*7,0,0,a*.13,1,()=>{soft(0,1,0,12,2.4,28,5,0x777b55);soft(0,2,0,11,2.24,27,5,0xd4c8a6);soft(0,4,-6,12,5,15,5,0x909266);if(fine){ball(0,3.7,1.62,4.68,1.95,.53,0x4d4b3a);for(let i=-2;i<=2;i++)box(i*1.55,6.5,-6,.25,.14,9,0xa7aa79)}});break;
 case 'waste':turn(0,0,[[0,10],[29,14],[30,14.5],[31,14.5],[31,13,milk],[3,9,gray]],steel,24);if(fine)circle(18,14,(x,z)=>rod([x*.72,1,z*.72],[x,29,z],.23,milk,5));break;
 case 'task':cyl(0,1,0,9,2,milk);cyl(0,33,0,.8,64,white);soft(6,65,0,43,1.5,4,1,milk);box(6,64.21,0,41,.38,3,glow(white));if(fine){disc(0,65,0,1.55,5,steel);cyl(0,54,0,1,5,gray);cyl(0,3,0,2,2,steel)}break;
 case 'puck':tilt=.73;turn(0,0,[[0,11],[.7,12],[2,12],[2.5,11.6,milk],[2.7,10.7,white]],steel,40);if(fine)turn(0,0,[[2.71,9.14],[2.73,8.91]],steel,36,false);break;
 case 'roller':group(0,6,0,0,1,()=>{cyl(0,0,0,5.5,17,milk);cyl(0,13,0,1.5,11,white);cyl(0,18,0,1.83,2,steel);if(fine){for(const a of both)cyl(0,a*8.6,0,5,.43,steel);cyl(0,12,0,1.68,1.2,gray)}},Math.PI/2);break;
 case 'webcam-clip':soft(0,1,-3,14,2,10,1,dark);soft(0,6,0,25,10,8,3,black);disc(0,6,4,4,2,ink);disc(0,6,5,2.6,1,navy);if(fine){disc(1,7,5.6,1,.16,sky);for(const a of both)for(let j=0;j<4;j++)disc(a*9,j*1.2+4,4,.35,.47,slate,6)}break;
 case 'toast':soft(0,8,0,16,15,8,3,oak);ball(0,15,0,9.5,5,4.2,oak);soft(0,9,2,14,14,5,2,honey);ball(0,15,2,8.35,3.7,2.5,honey);for(const a of both){disc(a*3,10,4.6,.67,.52,ink);if(fine)ball(a*4,8.53,4.5,1,.47,.34,coral)}if(fine)path([[-1,9,4.6],[0,8.3,4.7],[1,9,4.6]],.23,wood);break;
 case 'botanical':{
  box(0,15,0,22,30,2,oak);box(0,15,1,20,28,.5,white);rod([-4,4,1.5],[3,25,1.5],.29,pine);for(let j=0;j<6;j++){let x=j-2.5,y=7+j*3,a=j%2?1:-1;rod([x,y,1.61],[x+a*5,y+4,1.61],1.77,j%2?leaf:mint,7,.13);if(fine)rod([x,y,2.03],[x+a*4,y+3,2.03],.14,pine)}break;
 }
 case 'chair':meshSeat();break;
 case 'blue':lampBlue();break;
 case 'monitor':case 'screen':display(id==='monitor');break;
 case 'navy':case 'warm':keyboard(id==='navy');break;
 case 'desk':desk(id==='desk');break;
 case 'mic':microphone();break;
 case 'poster':tilt=.2;picture(0,28,0,41,56,red,'poster');break;
 case 'plant':case 'monstera':case 'fin':if(id==='sill'){for(let j=-1;j<=1;j++)group(j*36,0,abs(j)*5,j*.8,j?.7:.86,()=>plant(j===1?'snake':'broad'))}else plant(id);break;
 case 'vine':trailing();break;
 case 'speaker':for(let a of both)group(15*a,0,0,-a*.15,1,()=>speaker(0));break;
 case 'lamp':case 'stack':{
  const stack=art==='stack';tilt=.2;
  circle(3,12,(x,z)=>{rod([x,0,z],[x*.47,15,z*.47],.52,black);ball(x,.55,z,.88,.8,.88,ink,8)});
  cyl(0,11,0,6.4,1,black);
  if(stack){lampShade(20,17,11);lampShade(37,14,10);lampShade(52,11,8)}else lampShade(30,21,22);
  const h=stack?60:51;path([[-3,h,0],[-2,h+3,0],[2,h+3,0],[3,h,0]],.35,wood);break}
 case 'ship':ship();break;
 case 'book':book();break;
 case 'rack':case 'shelves':shelves();break;
 case 'arm':monitorArm();break;
 case 'mouse':mouse();break;
 case 'watch':watch();break;
 case 'camera':camera();break;
 case 'audio':audio();break;
 case 'peg':peg();break;
 case 'printer':{
  soft(0,12,0,44,23,39,3,black);soft(0,22,0,45,6,40,3,dark);soft(0,24,-1,30,3,29,2,ink);box(0,25.6,-1,25,.7,24,slate);box(0,26,-1,23,.3,19,milk);
  box(0,16,19.9,34,6,1,ink);box(0,14,20.6,30,.6,4,gray);box(0,5.5,19.7,40,9,1.2,dark);box(0,8,20.5,13,2,.7,ink);box(0,22,20.1,7,1.2,.5,steel);box(-18,25,5,4,1,8,navy);cyl(-18,25.6,11,1,.6,glow(mint));
  for(let j=0;j<10;j++)for(let a of both)box(a*22,9+j,-5,.3,.45,18,ink);break}

 case 'board':board();break;
 case 'journal':case 'notes':case 'pad':paper();break;
 case 'car':car();break;
 case 'figure':case 'plush':for(let a of both)toy(11*a,id==='otter'?a>0?wood:0xbc7953:a>0?sky:mint,id==='otter');break;
 case 'fold':miniChair(0,milk,true);break;
 case 'mini':miniChair(-13,oak);miniChair(13,red);break;
 case 'drawers':cabinet(0,1,0,31,48,38,5,milk);soft(0,49,0,32,2,39,1,white);box(0,1,0,28,2,36,slate);break;
 case 'cabinet':for(let j=-1;j<=1;j++){cabinet(j*33,5,0,32,23,24,2,oak);plank(j*33,28,0,32,1.2,24)}for(let j=-1.5;j<=1.5;j++)box(j*32,2.5,0,1.7,5,27,slate);break;
 case 'files':cabinet(0,0,0,35,33,38,5,leaf);box(0,33.4,0,36,1.4,39,0x41aa6b);break;
 case 'lens':lens(-12,0,0,10,19);lens(11,0,-2,11,26);break;
 case 'riser':soft(0,15,0,66,2,27,1,white);for(let a of both)box(32*a,7,0,2,14,27,milk);box(0,10,0,62,8,26,wood);plank(0,10,13,61,7.8,1,honey);disc(0,13,13.6,2.9,.3,0x714236);box(0,15,13.6,9,2,.5,white);break;
 case 'laptop':{
  tilt=.69;soft(0,1.6,0,58,3,40,3,gray);soft(0,3,0,57.7,.8,39.8,3,ink);soft(0,3.9,0,58,1.5,40,3,steel);
  for(let a of both)for(let b of both)cyl(a*25,.12,b*16,1.55,.7,black);
  for(let j=0;j<2;j++)box(-29,1.7,-12+j*5,.45,1,3,ink);box(0,3,20,11,.5,.3,steel);
  const t=surface(24,26,-1);t.dot(8,15,7,slate);t.dot(15,15,7,slate);t.dot(22,12,4,-1);t.line(11,5,15,1,slate,3);top(0,4.75,0,9,10,t);break}
 case 'mat':tilt=.83;soft(0,1,0,84,1.8,38,3,ink);soft(0,1.95,0,82,.25,36,2.5,0x242640);for(let j=0;j<5;j++)for(let i=0;i<13;i++)cyl(-37+i*6.1,2.14,-13+j*6.5,.73+rand()*.64,.15,colors[floor(rand()*8)],10);break;
 case 'foot':soft(0,6,0,46,12,27,5,0x406960);soft(0,11,0,46.4,.8,27.2,5,0xb3dccc);soft(0,13.4,0,46,5,27,5,0x8dbfa4);box(0,6,13.5,10,1.6,.8,0x314437);break;
 case 'bar':axle(0,10,4,2.8,64,dark,24);box(0,9,6.3,57,1.6,1,glow(0xffecac));box(0,9,-2,8,4,13,black);box(0,5,-8,8,10,4,ink);for(let a of both)axle(32*a,10,4,2.85,1,slate);break;
 case 'prints':case 'frame':{
  tilt=.23;const trio=['art','photos','snap','frames'].includes(id);
  const w=id==='photos'?16:id==='snap'?24:20;
  for(let j=trio?-1:0;j<=(trio?1:0);j++){const h=(id==='snap'?17:id==='photos'?21:id==='frames'?26:id==='smallprint'?24:30)-(j?4:0);
   group((w+3)*j,0,j?1:0,id==='photos'?-j*.19:0,1,()=>{picture(0,h/2,0,w,h,id==='snap'?white:oak,id==='smallprint'?3:(j+1+(id==='frames'?2:id==='photos'?1:0))%4);if(id!=='art')rod([0,h*.55,-1],[0,0,-9],1.1,wood)})
  }break}
 case 'redframe':for(let a of both){box(a*17,24,0,2,48,3,red);box(0,24+a*23,0,34,2,3,red);box(a*16,24,-1,1,45,1,wood)}break;
 case 'hook':box(0,18,0,13,27,3,steel);for(let a of both)disc(0,18+a*9,1.8,1.6,.6,slate);path([[0,17,0],[0,9,6],[0,7,13],[0,9,17],[0,16,18]],2,gray,12);ball(0,16,18,2.8,2.8,2.8,steel);break;
 case 'robe':{
  tilt=.18;path([[0,53,0],[0,58,0],[4,61,0],[4,64,0],[1,65,0],[-2,64,0]],.65,slate);
  turn(0,0,[[0,16,milk,7],[28,12,white,6],[48,16,milk,7],[53,6,milk,5]],milk,22);
  for(let a of both){rod([12*a,46,0],[20*a,16,1],5.5,milk,12,4.5);rod([5*a,53,4],[-3*a,28,7],1.9,white);box(a*8,16,5.7,6,8,1,steel)}
  cyl(0,27,0,13,3,steel,22,7);rod([1,27,7],[4,9,9],1.3,milk);for(let i=-5;i<=5;i++)rod([i*2.3,26,6*sqrt(1-i*i/36)],[i*3,1,7*sqrt(1-i*i/36)],.25,steel,4);break}
 case 'blind':case 'curtain':{
  const blind=art==='blind';tilt=.2;box(0,53,0,52,2.5,4,steel);
  for(let j=0;j<32;j++){let a=j%2?2:-2,b=-a,x=j*1.5-24;
   if(blind)quad([-24,j*1.6,a],[24,j*1.6,a],[24,j*1.6+1.6,b],[-24,j*1.6+1.6,b],j%2?white:milk);
   else quad([x,0,a],[x+1.5,0,b],[x+1.5,52,b],[x,52,a],j%2?white:milk)
  }
  if(blind){box(0,1,0,49,2,4,white);cyl(24,22,2,.33,60,gray);ball(24,-8,2,1,2,1,slate)}break}
 case 'pot':case 'jade':case 'bluepot':case 'terra':case 'clear':{
  tilt=.5;const c={pot:milk,jade:0x64b592,bluepot:0x244dc6,terra:0xdd7246,clear:0xc6dfe8}[art];
  if(art==='jade'||art==='bluepot')turn(0,0,[[0,9],[2,10],[6,14],[11,16],[16,16],[art==='jade'?18:25,14],[art==='jade'?18.5:25.5,12,mix(c,white,.45)],[11,13,mix(c,ink,.3)],[4,8,mix(c,ink,.48)]],c,32);
  else if(art==='clear')for(let a of both)group(a*12,0,a*3,0,a>0?1:.72,()=>{pot(c,12,20,true);cyl(0,10,0,10,12,0x87786b)}) ;else pot(c,15,art==='terra'?21:26,art==='pot');break}
 case 'standpot':for(let i=0;i<4;i++)group(0,0,0,i*tau/4,1,()=>{box(0,13,13,2,26,2,wood);box(0,13,6,2,2,13,oak)});group(0,14,0,0,1,()=>pot(white,12,17));break;
 case 'phone':soft(0,1.2,0,23,2.4,25,2,steel);rod([0,2,-5],[0,24,1],2.5,gray);axle(0,24,1,2.6,17,slate);group(0,19,5,0,1,()=>{soft(0,0,0,20,25,2.6,1,steel);for(let a of both){box(a*7,-12,4,4,2,9,gray);box(a*7,-10,8,4,5,2,slate);box(a*7,2,1.5,2,13,.7,slate)}},-.35);break;
 case 'tray':case 'bowl':{
  tilt=.65;
  if(art==='tray'){for(let j=0;j<18;j++){let pt=(i,a)=>[(i-9)*3,1+((i-9)/6)**2+abs(a)*3,13*sin(i*Math.PI/18)**.73*a];for(let a of both){quad(pt(j,0),pt(j,a),pt(j+1,a),pt(j+1,0),a>0?leaf:pine);if(j%2===0)rod(pt(j,0),pt(j+2,a*.92),.28,mint)}rod(pt(j,0),pt(j+1,0),.52,lime)}}
  else for(let j=0;j<2;j++)group(0,j*3,0,0,1-j*.32,()=>turn(0,0,[[0,9],[2,13],[6,17],[10,18],[10.5,16,j?leaf:mint],[4,12],[2,8]],j?0x1c393e:pine,28));break}
 case 'remote':tilt=.89;soft(0,2,0,24,4,46,3,white);for(let i=0;i<4;i++)for(let j=0;j<6;j++)cyl((i-1.5)*5.4,4.5,(j-2.5)*7,2.2,1.3,j===0?i===3?red:dark:[red,leaf,blue,gray,gold,sky,coral,teal][(i+j*4)%8],14);box(0,.05,8,19,.3,19,gray);break;
 case 'spinner':tilt=.78;cyl(0,2,0,7,4,milk);circle(3,15,(x,z)=>{rod([0,2,0],[x,2,z],3.2,milk);cyl(x,2,z,7,5,white);cyl(x,2,z,5,5.4,slate);cyl(x,2,z,3,5.7,ink)});cyl(0,2,0,5,6,steel);break;
 case 'rest':tilt=.56;soft(0,1,0,id==='eraser'?29:63,2,15,3,ink);soft(0,4,0,id==='eraser'?29:63,id==='eraser'?10:6,15,4,dark,3);if(id==='eraser')box(0,9,0,19,.3,7,slate);break;
 case 'webcam':soft(0,2,0,21,4,17,2,black);path([[0,3,0],[-6,13,3],[0,24,0]],1.7,slate);disc(-6,13,3,3,5,black);soft(0,25,0,24,10,8,3,black);lens(0,25,4,5,10);disc(8,25,4,.81,1,glow(mint));break;
 case 'stand':for(let a of both){let x=a*14;soft(x,1,0,19,2,20,1,dark);cyl(x,14,0,2.7,25,black);cyl(x,17,0,3.2,2,slate);soft(x,27,0,23,2,24,2,black);for(let j of both)box(x+8*j,28,0,2,1,19,slate)}break;
 case 'timer':soft(0,15,0,31,30,14,5,leaf,3);disc(0,15,7,13,1,white,36);disc(0,15,8,9,2,pine);circle(36,11,(x,y,j)=>disc(x,15+y,7.63,j%3?.31:.63,.33,ink,6));rod([0,15,9],[5,21,9],.69,white);disc(0,15,9,2,1,steel);break;
 case 'mug':case 'cup':{const c=art==='cup'?red:white;turn(0,0,[[0,8],[2,8],[10,9],[14,11],[33,12],[34,12.4,steel],[35,12,white],[35,10.6,steel],[30,10,dark],[29,9,ink]],c,32);if(art==='mug')path([[10,29,0],[18,28,0],[20,25,0],[19,15,0],[17,12,0],[10,12,0]],1.8,milk);else for(let j=0;j<4;j++)cyl(0,25+j*2,0,11.92,.5,coral);break}
 case 'dock':soft(0,2,0,25,4,25,3,steel);for(let a of [-1,0,1])soft(a*8,7,0,3,13,24,1,gray);for(let a of both){soft(a*4,22,0,4,35,47,2,a>0?dark:black);box(a*6,24,0,.2,4,4,gray)}break;
 case 'pen':tilt=.5;axle(1,2,0,2.4,41,black);rod([-19,2,0],[-28,2,0],2.2,steel,14,.25);axle(23,2,0,1.5,4,gray);box(14,5,0,13,.8,1.7,steel);box(20,4,0,2,2,1.7,steel);for(let j=0;j<10;j++)axle(-18+j,2,0,2.5,.35,slate);break;
 case 'tissue':{
  soft(0,10,0,32,20,22,2,0x68c3b3);for(let i=0;i<17;i++){let x=rand()*26-13,y=3+rand()*14;disc(x,y,11.2,1.8,.5,colors[i%8]);rod([x,y,11.4],[x+1,y-3,11.4],.33,pine)}
  cyl(0,20,0,9,1,ink,22,3);for(let i=0;i<7;i++){const pt=j=>[(j-3.5)*3,28+5*abs(sin(j)),j%2?2:-2];quad([i*2-7,20,0],[i*2-5,20,0],pt(i+1),pt(i),i%2?milk:white)}break}
 case 'water':turn(0,0,[[0,9],[2,11],[26,11],[28,10,steel],[28,8,gray],[22,8,dark]],slate);rod([-8,5,0],[-35,29,0],2.3,slate,12,.85);path([[10,23,0],[17,26,0],[22,22,0],[22,9,0],[18,5,0],[10,5,0]],1.35,gray);break;
 case 'bed':tilt=.57;turn(0,0,[[0,19],[3,23],[11,24],[14,23,gray],[15,21,white],[14,18,white],[7,17,honey],[6,10,0xffe4bf]],slate,36);ball(0,6,0,18,2.4,18,0xffefd3,22);circle(42,21,(x,z,i)=>ball(x,14+rand()*.55,z,2.7,1.7,2.5,i%4?white:0xf7dab8,8));break;
 case 'post':tilt=.21;cyl(0,1,0,14,2,wood);turn(0,0,Array.from({length:75},(_,i)=>[2+i*.82,4+1.4*cos(i*.26)+2.8*Math.exp(-i/8),i%3?0x96543c:0x78412e]),wood);break;
 case 'strip':tilt=.19;for(let a of both)rod([0,1,0],[a*11,1,9],1,black);cyl(0,36,0,1.55,72,navy);cyl(0,37,1,1.15,69,glow(0x4380ff));cyl(0,36,2,.47,67,glow(aqua));break;
 case 'stool':cyl(0,29,0,18,3,oak,32);cyl(0,30.5,0,17.5,.5,honey,32);circle(3,15,(x,z)=>rod([x,0,z],[x*.68,28,z*.68],1.4,wood,10,2.4));break;
 case 'rail':if(id==='rail'){box(0,8,0,62,4,5,white);box(0,6,0,62,.5,2,gray);for(let i=0;i<8;i++){cyl(-27+i*7.6,4,0,.65,4,gray);disc(-27+i*7.6,2,0,1.6,1,milk)}}else{box(0,2,0,40,2,16,white);box(0,6,-7,40,8,2,milk);box(0,3,7,40,3,2,steel);for(let a of both)path([[15*a,7,-7],[15*a,10,-10],[15*a,14,-10]],.72,slate)}break;
 case 'markers':tilt=.56;for(let j=0;j<4;j++){let x=j*9;rod([x,3,-17],[x,3,16],3,white,16);rod([x,3,-19],[x,3,-8],3.4,[red,blue,leaf,black][j],16);box(x,6,4,2,.25,13,slate)}break;
 case 'magnets':tilt=.63;circle(5,15,(x,z,j)=>{cyl(x,2,z,7,4,slate);ball(x,4,z,7,2.5,7,j%3?blue:sky);ball(x-2,6,z,1.8,.6,1,white,8)});break;
 case 'pole':cyl(0,9,0,2.3,18,oak);cyl(0,39,0,5,51,wood);for(let j=0;j<47;j++){let a=j*1.96;rod([4.8*cos(a),15+j,4.8*sin(a)],[5*cos(a+.92),18+j,5*sin(a+.92)],.65,j%2?honey:oak,5);if(!(j%6))cyl(0,15+j,0,5.35,.7,0x6c3629)}break;
 case 'mist':turn(0,0,[[0,9],[2,11],[19,11],[24,5],[30,4]],pine);cyl(0,29,0,5,5,black);soft(-2,34,0,18,6,7,2,dark);axle(-12,34,0,2.7,4,ink);rod([-7,32,0],[-12,25,0],1,black);box(-6,12,9,1,13,.6,mint);break;
 case 'strap':case 'lanyard':{
  const badge=id==='lanyard';tilt=.28;let p;for(let j=0;j<=36;j++){let a=j*tau/36,q=[13*sin(a)*(1-cos(a)*.45),32-20*cos(a),4*sin(2*a)];if(p)rod(p,q,badge?1.7:1.35,badge?j%3?mint:lime:j%3?navy:sky);p=q}
  disc(0,12,0,3,2,steel);disc(0,12,1,1.5,.6,dark);if(badge){box(0,4,0,17,12,1,milk);box(0,8,.6,16,3,.3,pine);box(-3,3,.6,4,4,.3,steel)}else{cyl(0,9,0,2.6,6,wood);path([[0,7,0],[-2,1,0],[0,-2,0],[2,1,0],[0,7,0]],.5,black)}break}
 case 'pouch':turn(0,0,[[0,10],[2,13],[18,14],[25,10],[29,8],[33,11],[34,7,slate],[30,6,ink]],dark,18);cyl(0,28,0,10.4,2,ink);path([[9,29,0],[15,23,0],[17,10,0],[19,9,0],[20,13,0],[12,29,0],[9,29,0]],.72,black);box(0,11,13.45,8,4,.4,slate);break;
 case 'cards':for(let a of both){picture(12*a,14,0,21,27,white,a>0?1:2);box(12*a,28,0,6,5,5,ink);path([[12*a-2,30,1],[12*a-2,34,1],[12*a+2,34,1],[12*a+2,30,1]],.42,steel)}break;
 case 'stems':turn(0,0,[[0,6],[2,8],[11,9],[17,3],[22,3]],milk);for(let j=0;j<14;j++){let a=rand()*tau,r=rand()*21,x=r*sin(a),z=r*cos(a),y=37+rand()*17;rod([0,18,0],[x,y,z],.32,wood,5);for(let i=0;i<6;i++)rod([x*(1-i*.037),y-i,z*(1-i*.037)],[x+rand()*4-2,y+4-i,z+rand()*5-2],.67,j%2?honey:oak,5,.08)}break;
 case 'bust':soft(0,2,0,25,4,16,2,slate);box(0,9,0,12,13,10,black);soft(0,22,0,21,21,19,6,white);box(0,23,10,18,5,2,navy);for(let a of both){rod([6*a,11,0],[19*a,9,0],9,milk,6,6);box(a*5,23,11,5,1.7,1,glow(aqua));rod([0,26,10],[a*19,39,7],2.9,white,5,.1);disc(10*a,21,4,4,6,steel);box(a*8,17,10,4,6,3,gray)}rod([0,24,12],[0,13,12],3,milk,5,1.7);box(0,29,9,5,6,4,coral);break;
 case 'houses':for(let a of both)group(12*a,0,3*a,-.17*a,a>0?1:.82,()=>{box(0,8,0,19,16,16,0x90c6d6);for(let b of both){rod([0,26,0],[b*11,15,0],1,white);quad([0,26,10],[b*12,14,10],[b*12,14,-10],[0,26,-10],white);box(b*9,8,8,1,16,1,milk);box(b*5,10,8,4,4,.5,0xe0eff2)}box(0,4,8,4,8,1,milk);box(5,22,-4,3,10,3,steel)});break;
 case 'bookend':for(let a of both){box(a*16,16,0,1.5,32,21,gray);box(a*9,1,0,15,2,21,steel);box(a*16,24,0,2,3,8,slate);box(a*16,32,0,2,1,22,milk)}break;
 case 'case':tilt=.67;box(0,1,0,51,2,32,gray);for(let i=0;i<7;i++)box(i*8-24,4,0,1,8,32,steel);for(let j=0;j<5;j++)box(0,4,j*8-16,49,8,1,milk);for(let j=0;j<4;j++)for(let i=0;i<6;i++){let x=i*8-20,z=j*8-12;box(x,4,z,5.6,5,5.6,colors[(i+j)%8]);box(x,7,z,3,2,3,white)}break;
 case 'sundae':turn(0,0,[[0,8],[1,8],[2,3],[8,2],[10,7],[23,10,leaf],[24,10,mint]],steel);ball(0,25,0,10,6,10,white);ball(-1,30,0,7,5,7,milk);ball(2,35,0,3.6,3.6,3.6,red);rod([2,36,0],[6,43,0],.55,pine);rod([-4,23,-4],[-10,39,-6],.86,coral);break;
 default:throw Error('No model for '+id);
 }
 if(fine)switch(art){
 case 'mat':for(const a of both){box(0,2.02,a*17.6,76,.19,.4,0x56526b);box(a*40,2.02,0,.4,.19,31,0x56526b)}break;
 case 'foot':soft(0,10.1,0,46.1,.47,27.1,5,0x273d39);for(const a of both)box(a*2.2,6,13.94,2.8,.55,.2,0xbec990);break;
 case 'laptop':axle(0,2.8,-19.84,.65,42,slate);for(let j=0;j<2;j++)box(29,1.69,-12+j*5,.4,1,2.9,ink);for(const a of both)for(const b of both)cyl(a*19,.08,b*17,.58,.23,slate,9);break;
 case 'bar':for(let j=0;j<4;j++)cyl(17+j*3.45,12.8,4,.81,.23,j?steel:glow(aqua),10);axle(0,8,-6,1.6,9,slate);break;
 case 'robe':for(const a of both){rod([a*18.8,20,1],[a*19.3,18,1],4.97,steel,12);box(a*8,19.4,6.21,6.3,.7,.35,white)}ball(0,27,7,3,2,1.45,gray);break;
 case 'hook':for(const a of both){disc(0,18+a*9,2.2,1.06,.44,milk);box(0,18+a*9,2.46,1.25,.26,.21,black)}break;
 case 'redframe':for(const a of both)for(const b of both){box(a*16,24+b*22,1.56,1.3,1.3,.25,coral);disc(a*16,24+b*22,-1.58,.55,.31,steel)}break;
 case 'blind':case 'curtain':for(const a of both){box(a*22,53,2.12,4,2.32,.45,gray);disc(a*22,53,2.46,.62,.36,white)}break;
 case 'phone':for(const a of both){axle(a*8.57,24,1,1.75,.49,milk);axle(a*8.84,24,1,.92,.31,dark);box(a*7,.23,0,3,.7,21,slate)}break;
 case 'tray':for(const a of both)path(Array.from({length:19},(_,j)=>[(j-9)*3,4+((j-9)/6)**2,13*sin(j*Math.PI/18)**.73*a]),.43,leaf,5);break;
 case 'bowl':for(const a of [1,.68])turn(0,0,[[a===1?9.46:9.4,17.92*a],[a===1?9.9:9.78,18.1*a]],a===1?teal:mint,28,false);break;
 case 'remote':for(let j=1;j<=4;j++)box(-8.1,5.23,-17.5+j*7,1.95,.29,.44,white);cyl(8.1,5.23,-17.5,1.1,.22,white,12);cyl(8.1,5.39,-17.5,.73,.2,red,12);break;
 case 'spinner':circle(3,15,(x,z)=>{cyl(x,4.85,z,2.35,.24,steel);cyl(x,5,z,1.55,.23,dark)});cyl(0,5,0,3.45,.25,gray);break;
 case 'rest':soft(0,2.43,0,id==='eraser'?29.15:63.15,.46,15.16,3.1,slate);box(0,1,7.52,6,.64,.22,gray);break;
 case 'webcam':for(const a of both)for(let j=0;j<3;j++)disc(a*8,22.8+j*1.33,4.07,.31,.45,slate,7);disc(-6,13,5.64,1.54,.4,steel);break;
 case 'stand':for(const a of both){cyl(a*14,3,0,4.5,2,slate);for(const b of both)cyl(a*14+b*7,2.1,7,.62,.4,steel,9)}break;
 case 'riser':for(const a of both){disc(a*28,10,13.66,.6,.54,wood);box(a*32,1.25,0,2.2,.57,26,slate)}break;
 case 'timer':circle(12,8.47,(x,y,j)=>disc(x,15+y,9.08,j%3?.34:.57,.26,mint,7));disc(0,15,9.56,1.2,.52,white);box(0,29.9,0,9,.57,3,pine);break;
 case 'dock':for(const a of both){box(0,4,a*10.5,24,.49,1.43,ink);box(a*3,9,0,.21,8,19,gray)}box(0,20,-23.5,1,.56,.3,glow(mint));break;
 case 'pen':axle(5,2,0,2.45,1.12,steel);axle(25,2,0,1.54,.61,red);ball(8,4.61,0,1,.67,.82,slate,9);break;
 case 'tissue':soft(0,1,0,32.1,.92,22.1,2,pine);soft(0,19.4,0,32.1,.53,22.1,2,milk);break;
 case 'water':cyl(0,2.36,0,11.15,.62,gray);rod([-34,28,0],[-35.45,29.34,0],1.3,steel);for(const y of [5,23])axle(11,y,0,2.16,1,steel);break;
 case 'jade':case 'bluepot':cyl(0,1.82,0,10.12,.7,art==='jade'?pine:navy,32);turn(0,0,[[15,16],[15.38,16.1]],art==='jade'?0x89d2ba:0x5274ff,32,false);break;
 case 'post':cyl(0,1.85,0,14.1,.4,honey);circle(4,11,(x,z)=>cyl(x,2,z,.53,.35,slate,7));break;
 case 'fold':case 'mini':for(const x of art==='fold'?[0]:[-13,13])for(const a of both)disc(x+a*7,art==='fold'?31:x<0?31:25,-7.27,.72,.31,steel);break;
 case 'strip':cyl(0,3,0,2.35,4,black);cyl(0,71.56,0,1.67,.85,steel);for(const a of both)cyl(a*11,1,9,1.52,1.4,slate);break;
 case 'board':for(const a of both){disc(a*29,26,1.6,.67,.77,steel);for(const b of both)axle(a*29,1.5,b*10,.92,3.35,gray)}break;
 case 'stool':circle(3,15,(x,z)=>{cyl(x,1,z,1.67,1.66,black);cyl(x*.68,30.8,z*.68,.71,.22,wood)});break;
 case 'rail':for(const a of both){if(id==='rail')box(a*29,8,2.49,2.8,3.9,.45,steel);else disc(a*15,7,-5.93,.91,.39,slate)}break;
 case 'markers':for(let j=0;j<4;j++){rod([j*9,3,15],[j*9,3,16],3.07,[red,blue,leaf,black][j]);box(j*9,6.48,-13,1.45,.52,8,steel)}break;
 case 'magnets':circle(5,15,(x,z)=>cyl(x,2.37,z,7.09,.59,steel,24));break;
 case 'pole':for(const y of [14,63])cyl(0,y,0,5.28,1.16,0x673821);cyl(0,64,0,4.94,1.36,oak);break;
 case 'mist':axle(-14.1,34,0,1.83,.7,slate);axle(-14.54,34,0,.86,.25,ink);for(let i=0;i<4;i++)box(-4.68,7+i*3,9.94,1.75,.3,.49,mint);break;
 case 'figure':case 'plush':for(const a of both)group(11*a,0,0,a<0?.19:-.28,1,()=>{for(const s of both)for(let i=0;i<3;i++)ball(s*4+i-1,2.5,5.82,.55,.5,.37,0xf2b997,7);box(0,7,9.98,1.52,.72,.32,honey)});break;
 case 'strap':case 'lanyard':disc(0,12,1.36,.87,.36,steel);if(id==='lanyard')for(let i=0;i<3;i++)box(3,2+i*1.25,.86,6-i,.41,.18,gray);else cyl(0,8,0,2.74,.93,honey);break;
 case 'pouch':box(0,11,13.72,5,.65,.25,steel);cyl(0,2.38,0,13.14,.55,slate);disc(10,26,1,1.86,2.64,steel);break;
 case 'stems':cyl(0,21.43,0,3.35,.98,white);cyl(0,2,0,8.03,.46,gray);break;
 case 'bust':for(const a of both)for(let j=0;j<3;j++)box(a*8,15.5+j*1.41,11.54,2.56,.54,.38,ink);box(0,2,8,11,1.32,.51,steel);break;
 case 'houses':for(const a of both)group(12*a,0,3*a,-.17*a,a>0?1:.82,()=>{for(const b of both){box(b*5,10,8.37,.57,4,.32,steel);box(b*5,10,8.37,4,.57,.32,steel)}disc(1,4,8.65,.53,.41,wood);box(5,27,-4,3.5,.83,3.5,gray)});break;
 case 'bookend':for(const a of both)for(let j=0;j<3;j++)box(a*16.76,12+j*2.65,0,.24,.89,9,slate);break;
 case 'case':for(let j=0;j<4;j++)for(let i=0;i<6;i++){box(i*8-20,8.61,j*8-12,2,.18,.59,gray);box(i*8-20,8.61,j*8-12,.59,.18,2,gray)}break;
 case 'sundae':cyl(0,1.52,0,7.68,.34,white);for(let i=0;i<7;i++){let a=i*2.4;ball(6*cos(a),30.72,5*sin(a),1,.55,.63,[red,gold,leaf][i%3],7)}break;
 case 'camera':
  for(const a of both){disc(a*18,22,7.58,.68,.63,ink);axle(a*21,18,-1,1.32,2.3,steel);axle(a*22.2,18,-1,.72,.4,ink)}
  box(-1,28.65,-2,8,.66,6,ink);for(const a of both)box(-1+a*3.4,29,-2,1,.62,6,steel);
  for(let i=0;i<4;i++)disc(17,7+i*3.4,-7.35,1.1,.8,i===3?red:slate);break;
 case 'car':
  for(const a of both){box(0,5.4,a*11.45,24,.65,.55,steel);rod([8,14,a*9],[6,15,a*12],.37,ink);ball(5.5,15,a*12,1.95,1.08,1.03,red);axle(5,15,a*12,.81,1.4,steel)}
  axle(0,5,0,1,43,slate);box(-28.6,6,0,.4,3.3,7,steel);break;
 case 'mic':
  cyl(0,4,0,3.2,1.45,slate);for(const a of both)axle(14.7*a,30,0,.76,.72,steel);
  group(0,30,0,0,1,()=>{circle(11,4.3,(x,y)=>disc(x,y-3,8.38,.23,.35,steel,6));box(0,-1.53,10.09,.43,1.56,.23,white)},.29);break;
 case 'watch':
  for(const a of both)box(0,2.25,a*14,12,.68,1.66,dark);
  rod([0,8.4,0],[6,8.4,5],.18,red,5);for(let i=0;i<4;i++)axle(12,3.2+i*.56,-5,.23,2.1,gray,6);break;
 case 'pad':case 'notes':case 'journal':{
  const w=art==='pad'?48:32,d=art==='notes'?32:43;
  for(let i=0;i<3;i++)box(0,.88+i*.78,d/2+.09,w-1,.13,.19,art==='notes'?gold:gray);
  if(art==='journal')box(-9,1.4,21.9,2.6,.26,2.7,red);
  if(art==='pad')for(let j=0;j<16;j++)path([[-1.74,3.73,-20+j*2.6],[0,4.6,-20+j*2.6],[1.74,3.73,-20+j*2.6]],.24,steel,5);break;
 }
 case 'lamp':case 'stack':
  circle(3,12,(x,z)=>{cyl(x,.43,z,.96,.65,ink,9);rod([x*.58,12,z*.58],[0,10,0],.29,slate,5)});
  cyl(0,9,0,3.4,2.15,black);break;
 case 'mug':case 'cup':
  cyl(0,1.4,0,8.15,.44,art==='cup'?coral:gray);cyl(0,33.65,0,12.37,.36,slate,32);
  if(art==='mug')for(const y of [12,29])axle(11.05,y,0,2.2,2.9,steel);break;
 case 'bed':
  circle(12,11,(x,z)=>ball(x,7.9,z,.72,.34,.65,0xdeb988,8));
  turn(0,0,[[5,23.32],[5.47,23.45]],0x998fa8,36,false);box(0,7,23.7,5.5,2.3,.4,milk);box(0,7,23.96,3,.48,.15,wood);break;
 case 'printer':
  for(let j=0;j<3;j++)cyl(-18,25.63,4+j*2, .56,.41,j===1?sky:milk,8);
  box(0,14.59,21,26,.33,3,milk);box(0,6.3,20.54,36,.5,.35,black);break;
 case 'audio':for(let j=0;j<2;j++)for(const a of both)for(const b of both)disc(a*20,7+j*13+b*3.6,16.12,.53,.39,slate,8);break;
 case 'mouse':for(let j=0;j<12;j++){const a=j*tau/12;axle(0,12+3.55*cos(a),-11+3.55*sin(a),.18,2.4,gray,5)}break;
 case 'arm':for(const a of both){disc(-9,46,a*4.63,1,.4,steel);disc(23,34,a*4.63,1,.4,steel);rod([-20,20,a*3],[-11,37,a*3],.47,slate)}break;
 case 'lens':for(const [x,y,r] of [[-12,19,10],[11,26,11]]){cyl(x,y*.36*r/10,x<0?0:-2,r*1.018,.4,0xa2a5ba,32);box(x,y*.23,x<0?9.93:8.93,5.5,2.7,.39,navy)}break;
 }
 return finish();
}

module.exports=model;
