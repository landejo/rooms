const {min,max,abs,round,floor,hypot,sin,cos}=Math,tau=2*Math.PI;
const origin=[1.57,1.02,-.305],pitch=.576,roomWidth=6.15,home=.75;
function projection(p,angle){const x=p[0]-origin[0],y=p[1]-origin[1],z=p[2]-origin[2],s=sin(angle),c=cos(angle),k=608/roomWidth;return [304+k*(c*x-s*z),273+k*(sin(pitch)*(s*x+c*z)-cos(pitch)*y)]}
// Shared swatches, from violet shadows through plaster, oak, hot lights, leaves and night glass.
const neutralStudio=typeof studioPalette==='string';
const inks=(neutralStudio?studioPalette:`17162e 25213e 373052 494064 615677 817295 a599b4 c9bed0
 56456a 765d7b 9b7990 bf99a2 dab4b3 ebcfc2 f7e2ce fff5df
 502e47 71394b 90453f b2623c d68146 ed9e52 f9bc70 ffda93
 852f4f c54751 f16b58 ff9674 ffa63e ffce55 ffe794 fffac9
 153544 19515a 246f65 3a936e 78b66a b1ce79 858946 544f39
 272951 343e80 495eba 427eff 68b6ff 7fe6ec aabdf0 e4eafa`).split(/\s+/).map(s=>parseInt(s,16));
// One ink per color. Broad surfaces stay solid as the camera moves.
function makeInkTable(){
 const n=48,table=new Uint8Array(n*n*n*4),colors=inks.map(c=>[c>>16,c>>8&255,c&255]);
 const palette=new Uint8Array(inks.length*4);
 colors.forEach((c,i)=>palette.set([...c,255],4*i));
 const step=255/(n-1);
 for(let k=0;k<table.length;k+=4){
  const i=k/4,r=i%n*step,g=floor(i/n)%n*step,b=floor(i/n/n)*step;
  let best=Infinity,a=0;
  for(let j=0;j<colors.length;j++){
   const c=colors[j],x=r-c[0],y=g-c[1],z=b-c[2],d=x*x+1.35*y*y+.85*z*z;
   if(d<best){a=j;best=d}
  }
  table.set(colors[a],k);table[k+3]=255;
 }
 return {n,table,palette};
}
const inkTable=makeInkTable();
// Objects moved aside so the one being looked for is not hidden behind them.
let aside=null;
function seen(g,a){
 const s=sin(a),c=cos(a);
 if(aside?.has(g.sku))return false;
 if(({north:c,south:-c,east:-s,west:s})[g.wall]<0)return false;
 if(g.cut==='shelf'&&c>.06||g.cut==='board'&&s>.1)return false;
 return true;
}
function renderer(canvas,studio,isRoom){
 const gl=canvas.getContext('webgl2',{antialias:false,premultipliedAlpha:false,alpha:true,preserveDrawingBuffer:true});
 if(!gl)throw Error('WebGL 2 is required. Enable graphics acceleration in the browser.');
 let W=canvas.width,H=canvas.height;
 function program(v,f){const p=gl.createProgram();for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
 const vertex=`layout(location=0) in vec3 position;layout(location=1) in vec2 uv;layout(location=2) in vec3 tint;layout(location=3) in float type;
 layout(location=4) in vec3 portrait;
 uniform vec3 center;uniform vec4 basis;uniform vec3 scale;uniform float portraitMix;
 out vec3 P;out vec2 T;out vec3 C;flat out float M;
 void main(){P=position;T=uv;C=tint;M=type;vec3 v=mix(position-center,portrait,portraitMix);float d=dot(v.xz,basis.yx);
 vec3 camera=vec3(dot(v.xz,vec2(basis.x,-basis.y)),basis.z*v.y-basis.w*d,basis.z*d+basis.w*v.y);
 if(type>=40.)P=camera;
 gl_Position=vec4(vec3(camera.xy,-camera.z)*scale,1.);}`;
 const scene=program(vertex,`in vec3 P;in vec2 T;in vec3 C;flat in float M;
 uniform sampler2D atlas;uniform highp sampler2D shadowTex;uniform bool room;uniform vec3 eye;
 out vec4 frag;
 float shadow(){vec3 p=P-vec3(1.57,1.02,-.305);float d=dot(p.xz,vec2(-.6,.8));vec2 uv=vec2(dot(p.xz,vec2(.8,.6)),.43589*p.y-.9*d)/7.+.5;float z=.5-(.43589*d+.9*p.y)/10.;float f=0.;
 for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++)f+=step(texture(shadowTex,uv+vec2(j,k)*.0019).r+.0019,z);return f/9.;}
 vec3 bounce(vec3 p,vec3 n,vec3 hue,float falloff){vec3 v=p-P;return hue*(.42+.58*max(0.,dot(n,normalize(v))))/(1.+falloff*dot(v,v));}
 void main(){vec3 n=normalize(cross(dFdx(P),dFdy(P)));vec4 texel=T.x<0.?vec4(C,1.):texture(atlas,T);if(texel.a<.5)discard;
 vec3 c=texel.rgb;float m=M;
 // Match the original software turntable's face light and cool shadow bias.
 if(m>=40.){
  if(m==40.){
   float light=dot(n,vec3(-.53,.76,.38));
   float shine=round(34.*pow(max(0.,dot(n,vec3(-.38,.55,.74))),18.));
   c=c*(.72+.31*light+.07*n.z)+(vec3(3.,0.,10.*(1.-light))+shine)/255.;
  }
  frag=vec4(c,(m+1.)/255.);return;
 }
 // The shared accessory atlas also carries the illustrated leaves and their pots.
 if(m==31.)m=(c.g>max(c.r*1.22,c.b*1.04)&&c.g>.22)?12.:0.;
 if(m==32.&&room){
  // A single continuous fold across each pair of tiny bevels instead of sparkling normals.
  float fold=fract((P.y-1.32)/.052);
  c=vec3(P.x<1.?1.:0.,step(.76,fold),0.);
 }else if(m==4.){
  // Carry the two lamp intensities and wall orientation separately. Quantizing
  // mixed RGB here would turn a plain wall into unrelated patches of color.
  float blue=0.;
  float amber=min(distance(P,vec3(.70,.98,-2.37)),distance(P,vec3(2.76,.98,-2.37)));
  c=vec3(blue,1.-smoothstep(.18,.78,amber),abs(n.x));
 }else if(m==5.||m==6.){
  // Radial bands follow the lathed paper shells. Leave the bamboo dark enough to read.
  float core=pow(clamp(dot(n,eye),0.,1.),1.65);
  c=m==6.?mix(vec3(.89,.47,.21),vec3(1.,.82,.36),core):mix(vec3(1.,.61,.19),vec3(1.,1.,.84),.12+.88*core);
 }else if(m==7.||m==8.){
  c=m==8.?vec3(.53,1.,1.):mix(vec3(.15,.21,.62),vec3(.2,.64,1.),.52+.48*n.y);
 }else if(m==1.||m==11.){c*=1.09;}
 else if(m==10.){c*=.77+.16*P.y;}
 else{
  vec3 key=room?vec3(-.26153,.9,.34871):normalize(vec3(eye.x*.6-eye.z*.52,.92,eye.z*.6+eye.x*.52));
  float diffuse=dot(n,key),facing=max(0.,dot(n,eye));
  float lit=room?(.16+.69*max(0.,diffuse)*(1.-.94*shadow())+.11*n.y+.09*facing):(.41+.48*diffuse+.08*facing);
  if(m==9.||m==12.)lit=floor(lit*4.+.5)*.25;
  // Hue-shifted ramps: violet occlusion, apricot highlights, cool reflected light.
  vec3 shade=c*vec3(.51,.46,.68)+vec3(.042,.025,.081);
  vec3 sun=c*vec3(1.07,1.01,.91)+vec3(.052,.032,.02);
  if(${neutralStudio}){
   shade=c*vec3(.48,.50,.56)+vec3(.04,.05,.07);
   sun=c*1.03+.04;
  }
  if(m==2.){shade=c*vec3(.64,.39,.48)+vec3(.06,.027,.09);sun+=vec3(.02,.025,.028);}
  if(m==12.){shade=vec3(.065,.19,.25);sun=c*vec3(1.1,1.16,.89)+vec3(.14,.055,.0);}
  c=mix(shade,sun,clamp(lit,.0,1.));
  float spec=max(0.,dot(n,normalize(key+eye)));
  if(m==9.)c+=step(.91,spec)*.21;
  else if(!room)c+=.09*smoothstep(.90,.98,spec);
  if(room){
   vec3 amber=bounce(vec3(.86,.72,-.22),n,vec3(1.,.46,.095),11.)+bounce(vec3(2.79,.57,-.24),n,vec3(1.2,.54,.12),11.);
   c+=amber*(.31+.65*c);
   c+=bounce(vec3(2.82,.74,-2.11),n,vec3(.06,.17,.78),10.);
   vec3 q=P-vec3(.4,1.84,-2.09);float glow=exp(-dot(q,q)*1.65);
   c+=vec3(-.31,-.17,.58)*glow;
   if(m==3.){
    c+=.11*(1.-smoothstep(.18,.64,distance(P.xz,vec2(2.79,-.24))));
    vec2 d=min(P.xz-vec2(0.,-2.48),vec2(3.14,1.87)-P.xz);
    c*=.73+.27*smoothstep(.0,.26,min(d.x,d.y));
   }
  }
 }
 frag=vec4(c,(m+1.)/255.);}`);
 const depth=program(vertex,`void main(){}`);
 const quad=`void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
 // Resolve a 2x2 block as one solid pixel. Never mix a silhouette with the background.
 const resolve=program(quad,`uniform sampler2D lightTex;uniform highp sampler2D zTex;out vec4 frag;
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy)*2;vec4 samples[4];float depths[4];int count=0;
  float lo=1.;float hi=0.;vec3 total=vec3(0.);
  for(int i=0;i<4;i++){
   ivec2 uv=p+ivec2(i&1,i>>1);vec4 s=texelFetch(lightTex,uv,0);float z=texelFetch(zTex,uv,0).r;
   samples[i]=s;depths[i]=z;
   if(s.a>0.){lo=min(lo,z);hi=max(hi,z);total+=s.rgb;count++;}
  }
  if(count<2){frag=vec4(0.);gl_FragDepth=1.;return;}
  int front=0;float split=(lo+hi)*.5;
  for(int i=0;i<4;i++)if(depths[i]<=split)front++;
  bool nearWins=front*2>=count;float zPick=nearWins?lo:hi;
  float mat=0.;vec3 center=vec3(0.);
  for(int i=0;i<4;i++)if(depths[i]==zPick){mat=samples[i].a;center=samples[i].rgb;}
  float hard=smoothstep(.002,.012,hi-lo);
  // Wall and blind samples encode lighting, not RGB. Keep both sides of trim edges clean.
  for(int i=0;i<4;i++){
   int other=int(round(samples[i].a*255.))-1;
   if(samples[i].a!=mat&&(other==4||other==32))total=center*float(count);
  }
  int kind=int(round(mat*255.))-1;
  frag=vec4(kind==4||kind==32?center:mix(total/float(count),center,hard*.78),mat);gl_FragDepth=zPick;
 }`);
 const post=program(quad,`uniform sampler2D colorTex;uniform highp sampler2D depthTex;
 uniform highp sampler3D lookup;uniform sampler2D palette;uniform float threshold,time;uniform bool room;out vec4 frag;
 uniform vec4 sky; // diffuse daylight, cloud cover, twilight, fog; negative light keeps the fixed studio
 uniform vec3 sun,anchor;uniform vec4 crop;
 // Reconstruct the position in metres from the orthographic depth buffer.
 // This anchors the light to the window, not to the orbiting camera.
 vec3 positionAt(float z,ivec2 size){
  vec2 q=(gl_FragCoord.xy-.5*vec2(size))*crop.z;
  vec2 yz=mat2(cos(crop.w),-sin(crop.w),sin(crop.w),cos(crop.w))*vec2(q.y,10.*(.5-z));
  return anchor+vec3(q.x*crop.x+yz.y*crop.y,yz.x,yz.y*crop.x-q.x*crop.y);
 }
 float throughGlass(vec3 p){
  if(sun.y<=0.)return 0.;
  vec3 north=p+sun*(p.z+2.48)/max(.001,-sun.z);
  vec3 east=p+sun*(3.14-p.x)/max(.001,sun.x);
  bool n=sun.z<0.&&abs(north.y-1.1)<.61&&min(abs(north.x-.49),abs(north.x-2.6))<.33;
  bool e=sun.x>0.&&abs(east.y-1.1)<.61&&abs(east.z+1.29)<.62;
  return (n||e?1.:0.)*(1.-sky.y)*smoothstep(0.,.18,sun.y);
 }
 vec3 daylight(vec3 c,vec3 p){
  float distanceToGlass=min(length(vec2(p.z+2.48,min(abs(p.x-.49),abs(p.x-2.6)))),length(vec2(3.14-p.x,p.z+1.29)));
  float falloff=floor(5.*(1.-smoothstep(.0,2.1,distanceToGlass)))*.2;
  float beam=throughGlass(p);
  vec3 ambient=mix(vec3(.81,.84,.92),vec3(1.02,1.03,1.04),sky.x);
  vec3 bounce=sky.x*(.095*falloff+.16*beam)*vec3(1.,.99,.94);
  return c*ambient+(bounce+sky.z*falloff*vec3(.13,.054,.025))*(.22+.78*c);
 }
 // Warm reflected lamplight on the plaster and pile, not a screen tint.
 vec3 interiorLight(vec3 c,vec3 p){
  return daylight(c,p)+c*(1.-sky.x)*vec3(.105,.035,-.055);
 }
 float Z(ivec2 p){return texelFetch(depthTex,p,0).r;}
 float bayer(ivec2 p){
  const int ranks[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
  return (float(ranks[(p.x&3)+4*(p.y&3)])+.5)/16.;
 }
 float fleck(ivec2 p){uint h=uint(p.x)*1597334677u+uint(p.y)*3812015801u;h=(h^(h>>16))*2246822519u;return float(h&255u)/255.;}
 vec3 ink(int i){return texelFetch(palette,ivec2(i,0),0).rgb;}
 void main(){
  ivec2 p=ivec2(gl_FragCoord.xy),sz=textureSize(colorTex,0);
  p=clamp(p,ivec2(1),sz-2);
  float z=Z(p);vec4 base=texelFetch(colorTex,p,0);int m=int(round(base.a*255.))-1;
  const ivec2 dirs[4]=ivec2[4](ivec2(-1,0),ivec2(1,0),ivec2(0,-1),ivec2(0,1));
  float cut=0.,rim=0.,occlusion=0.;vec3 nearby=vec3(0.);int alike=0,solid=0;
  for(int i=0;i<4;i++){
   ivec2 d=dirs[i];float a=Z(p+d);bool shade=i==0||i==3;
   if(a<1.)solid++;
   float crease=room&&m==2?.46:1.;
   cut=max(cut,smoothstep(.44,1.1,(z-a)/(threshold*crease))*(shade?1.:.57));
   if(!shade)rim=max(rim,smoothstep(.6,1.7,(a-z)/threshold));
   if(m<0)continue;
   vec4 other=texelFetch(colorTex,p+d,0);
   if(abs(z-a)<threshold*.65&&other.a==base.a){alike++;nearby+=other.rgb;}
   if(room){float v=z-Z(clamp(p+d*4,ivec2(0),sz-1));occlusion+=smoothstep(.002,.009,v)*(1.-smoothstep(.012,.05,v));}
  }
  if(m<0){frag=solid>=3||cut>.8?vec4(ink(1),1.):vec4(0.);return;}
  if(solid==0&&m!=11){frag=vec4(0.);return;}
  vec3 c=base.rgb;
  bool live=sky.x>=0.;
  vec3 pos=live?positionAt(z,sz):vec3(0.);
  if(live&&(m==10||m==11)){
   float h=floor(clamp((pos.y-.48)/1.24,0.,1.)*6.)/6.;
   float day=smoothstep(0.,.85,sky.x);
   vec3 air=mix(vec3(.09,.135,.275),vec3(.24,.315,.49),sky.y);
   vec3 clear=mix(vec3(.85,.94,1.),vec3(.36,.70,.96),h);
   vec3 cloud=mix(vec3(.87,.88,.9),vec3(.6,.67,.75),h);
   air=mix(air,mix(clear,cloud,sky.y),sqrt(day));
   air=mix(air,mix(vec3(1.,.68,.44),vec3(.53,.46,.68),h),sky.z);
   vec3 town=mix(c*.81,vec3(.32,.44,.59)+.46*c,day);
   if(m==11)town=mix(c*(.88+.17*sin(time*1.14+fleck(p/2)*21.)),vec3(.48,.58,.68),day);
   vec3 exterior=m==10&&c.g>1.1*c.r?air:town;
   frag=vec4(mix(exterior,air,.72*sky.w),1.);return;
  }
  if(m>=40){
   if(live&&m==40)c=daylight(c,pos);
   if(m==43)c*=.92+.12*sin(time*1.04719755);
   if(m==42&&room)c+=.105*max(0.,sin(float(p.y)*.18-time*1.35))*c;
   float line=max(cut,rim*.44);
   c=mix(c,vec3(.155,.169,.28),.6*line);
   if(m==40)c*=1.-.064*occlusion;
   frag=vec4(c,1.);return;
  }
  // Fuse low-contrast speckles on the same surface, not printed type or thin wires.
  if(alike>=3&&m!=1&&m!=11){vec3 avg=nearby/float(alike);float dist=length(avg-c);c=mix(c,avg,.49*(1.-smoothstep(.09,.22,dist)));}
  float wave=sin(time*1.04719755);
  if(m==32&&room){
   int fabric=c.r>.5?(c.g>.5?47:46):(c.g>.5?14:13);
   vec3 slat=ink(cut>.45?5:fabric);
   frag=vec4(live?daylight(slat,pos):slat,1.);return;
  }
  if(m==4){
   float blue=c.r*(1.+.08*wave);
   int wall=c.b>.5?11:7;
   if(c.g>.16)wall=c.g>.76?13:12;
   if(blue>.22)wall=blue>.62?44:46;
   if(occlusion>1.6)wall=c.b>.5?10:6;
   if(cut>.3)wall=cut>.7?4:5;
   vec3 plaster=ink(wall);
   if(live){
    // Warm limewash, with the blue corner light and the paper lamps left intact.
    vec3 baseWall=(c.b>.5?vec3(210.,190.,167.):vec3(231.,215.,192.))/255.;
    if(wall==7||wall==11)plaster=baseWall;
    if(wall==46)plaster=mix(baseWall,plaster,.65);
    if(wall==6||wall==10)plaster=vec3(172.,153.,136.)/255.;
    if(wall==12||wall==13)plaster+=vec3(.06,.025,0.);
    plaster=mix(interiorLight(plaster,pos),plaster,clamp(max(blue,c.g),0.,1.));
   }
   frag=vec4(plaster,1.);return;
  }
  if(m==7||m==8){float level=c.g+.11*wave;int idx=m==8?45:level>.62?44:level>.45?43:42;frag=vec4(ink(idx),1.);return;}
  if(m==11)c*=.89+.24*sin(time*1.14+fleck(p/2)*21.);
  if(m==1&&room)c+=.095*max(0.,sin(float(p.y)*.18-time*1.35))*c;
  bool luminous=m==1||m==5||m==6||m==11;
  if(!luminous){
   c=mix(c,ink(2),.067*occlusion);
   float strength=(room?.67:.53)*cut+rim*(room?.12:.19);
   c=mix(c,ink(0),min(.87,strength));
  }else if(m==5||m==6)c=mix(c,ink(18),.45*cut);
  // Let the modeled seams, cast shadows and lamp ribs supply the texture.
  float value=dot(c,vec3(.28,.58,.14));
  if(m==2){
   int tone=int(clamp(floor(8.25*value-.08),0.,7.));
   frag=vec4(ink(16+tone),1.);return;
  }
  if(m==3){
   const int wool[7]=int[7](3,4,5,6,7,14,15);
   int tone=int(clamp(floor(7.55*value-1.23),0.,6.));
   const vec3 oatmeal[7]=vec3[7](vec3(77,66,63),vec3(104,89,81),vec3(135,116,102),
    vec3(168,147,129),vec3(202,180,157),vec3(225,205,182),vec3(244,228,207));
   frag=vec4(live?interiorLight(oatmeal[tone]/255.,pos):ink(wool[tone]),1.);return;
  }
  if(m==5||m==6){
   const int paper[7]=int[7](18,20,28,29,30,31,15);
   float transition=m==5?.18*(bayer(p)-.5):0.;
   int tone=int(clamp(round((value-.39)*8.7+transition),0.,6.));
   frag=vec4(ink(paper[tone]),1.);return;
  }
  vec3 v=clamp(c,0.,1.);ivec3 size=textureSize(lookup,0);
  frag=texelFetch(lookup,ivec3(round(v*vec3(size-1))),0);
 }`);
 function upload(target,array){gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,array,gl.STATIC_DRAW)}
 upload(gl.ARRAY_BUFFER,studio.vertices);upload(gl.ELEMENT_ARRAY_BUFFER,studio.indices);
 [3,2,3,1].forEach((n,j)=>{gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,n,gl.FLOAT,false,36,[0,12,20,32][j])});
 if(studio.portrait&&!isRoom){
  upload(gl.ARRAY_BUFFER,studio.portrait);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,12,0);
 }
 function storage(width,height,depth){
  gl.texImage2D(gl.TEXTURE_2D,0,depth?gl.DEPTH_COMPONENT24:gl.RGBA8,width,height,0,depth?gl.DEPTH_COMPONENT:gl.RGBA,depth?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null);
 }
 function texture(unit,width,height,depth=false,bitmap=null){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
  for(const prop of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,prop,gl.NEAREST);for(const prop of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,prop,gl.CLAMP_TO_EDGE);
  if(bitmap)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  else storage(width,height,depth);return t}
 texture(0,0,0,false,studio.atlas);
 function buffer(color,depth){let f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
  const attach=(point,t)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,point,gl.TEXTURE_2D,t,0);
  attach(gl.DEPTH_ATTACHMENT,depth);if(color)attach(gl.COLOR_ATTACHMENT0,color);else{gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer unavailable');return f}
 gl.disable(gl.DITHER);
 const main=buffer(texture(1,W*2,H*2),texture(2,W*2,H*2,true)),N=isRoom?1024:1,shadow=buffer(null,texture(3,N,N,true));
 const resolved=buffer(texture(4,W,H),texture(5,W,H,true));
 const {n,table,palette}=inkTable;
 gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_3D,gl.createTexture());
 gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,n,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,table);
 texture(7,inks.length,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,inks.length,1,gl.RGBA,gl.UNSIGNED_BYTE,palette);
 const uniform=(p,name)=>gl.getUniformLocation(p,name);
 gl.useProgram(scene);gl.uniform1i(uniform(scene,'atlas'),0);gl.uniform1i(uniform(scene,'shadowTex'),3);gl.uniform1i(uniform(scene,'room'),isRoom);
 gl.useProgram(resolve);gl.uniform1i(uniform(resolve,'lightTex'),1);gl.uniform1i(uniform(resolve,'zTex'),2);
 gl.useProgram(post);gl.uniform1i(uniform(post,'colorTex'),4);gl.uniform1i(uniform(post,'depthTex'),5);gl.uniform1i(uniform(post,'room'),isRoom);
 gl.uniform1i(uniform(post,'lookup'),6);gl.uniform1i(uniform(post,'palette'),7);
 function drawList(list,frame){
  for(const g of list){
   // Offset only the visible pass. The shadow stays on the surface below.
   const lift=frame?.raised===g&&frame.rise;
   if(lift)gl.viewport(0,2*lift,W*2,H*2);
   gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_INT,4*g.first);
   if(lift)gl.viewport(0,0,W*2,H*2);
  }
 }
 function pass(f,p,x,y){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,x,y);gl.useProgram(p);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
 const camera=Object.fromEntries(['eye','center','basis','scale','portraitMix'].map(k=>[k,uniform(scene,k)]));
 function aim(center,a,e,width,aspect,portraitMix=0){
  gl.uniform3f(camera.eye,sin(a)*cos(e),sin(e),cos(a)*cos(e));gl.uniform3fv(camera.center,center);
  gl.uniform4f(camera.basis,cos(a),sin(a),cos(e),sin(e));gl.uniform3f(camera.scale,2/width,2/width*aspect,isRoom?.2:1/width);
  gl.uniform1f(camera.portraitMix,portraitMix);
 }
 let lastMask='',lastAngle=null,lastFrame;
 return (angle,t,item=null,{omit,tiles,side,frame}={})=>{
  if(canvas.width!==W||canvas.height!==H){
   W=canvas.width;H=canvas.height;lastAngle=null;
   // Reuse the bound light/depth and resolve targets. Zoom never reallocates them.
   for(const [unit,k] of [[1,2],[4,1]]){
    gl.activeTexture(gl.TEXTURE0+unit);storage(k*W,k*H,false);
    gl.activeTexture(gl.TEXTURE0+unit+1);storage(k*W,k*H,true);
   }
  }
  const g=item?studio.products.get(item.id):null;
  // At rest only the lamp, screen and skyline palette cycles need another pass.
  if(g||omit||tiles||angle!==lastAngle||frame!==lastFrame){
   lastFrame=frame;
   const a=g?g.yaw-angle:angle;
   const list=tiles?null:g?[g]:studio.groups.filter(o=>seen(o,a)&&!omit?.has(o.sku));gl.enable(gl.DEPTH_TEST);
   if(!g&&!tiles){
    const mask=list.map(o=>o.first).join(',');
    if(mask!==lastMask){
     lastMask=mask;pass(shadow,depth,N,N);gl.uniform3fv(uniform(depth,'center'),origin);
     gl.uniform4f(uniform(depth,'basis'),.8,-.6,.43589,.9);gl.uniform3f(uniform(depth,'scale'),2/7,2/7,.2);drawList(list.filter(o=>!o.wall));
    }
   }
   pass(main,scene,W*2,H*2);
   if(tiles){
    // A sheet of independent cameras shares a single resolve and ink pass.
    for(const {mesh,x,y,yaw,tilt,span,portraitMix} of tiles){
     gl.viewport(x*2,(H-y-side)*2,side*2,side*2);
     aim(mesh.center,yaw,tilt,span,1,portraitMix);
     gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_INT,mesh.first*4);
    }
   }else{
    aim(g?.center??frame?.center??origin,a,g?g.tilt:pitch,g?.width??frame?.width??roomWidth,W/H);drawList(list,frame);
   }
   pass(resolved,resolve,W,H);gl.depthFunc(gl.ALWAYS);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
   gl.disable(gl.DEPTH_TEST);lastAngle=omit||tiles?null:angle;
  }
  pass(null,post,W,H);
  const sky=frame?.sky;
  if(sky){
   gl.uniform4f(uniform(post,'sky'),sky.light,sky.clouds,sky.dusk,sky.fog);
   gl.uniform3fv(uniform(post,'sun'),sky.sun);gl.uniform3fv(uniform(post,'anchor'),frame.center);
   gl.uniform4f(uniform(post,'crop'),cos(angle),sin(angle),frame.width/W,pitch);
  }else gl.uniform4f(uniform(post,'sky'),-1,0,0,0);
  gl.uniform1f(uniform(post,'time'),t);gl.uniform1f(uniform(post,'threshold'),tiles?2.5/side:g?2.5/W:.004);gl.drawArrays(gl.TRIANGLES,0,3);
 };
}
