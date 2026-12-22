// Centers in cm. x runs from the stack wall (west), z from the headboard wall (north):
// id, x, floor depth, base, width, depth, height, yaw, cutaway, lying flat.
const layout=[
 ["rug",190,135,0,240,170,1,0],
 ["bed",185,104,0,150,204,135,0],
 ["dog",190,120,50.5,100,48,38,25],
 ["ns-left",84,22,0,44,38,54,0],
 ["ns-right",286,22,0,44,38,54,0],
 ["lamp-left",70,11,54,26,26,56,0],
 ["lamp-right",276,11,54,26,26,56,0],
 ["can",270,31,54,6.4,6.4,12.2,0],
 ["ereader",279,31,54,12,17,1.8,20],
 ["armchair",286,84,0,52,52,70,-90],
 ["yarn",53,11,0,18,16,16,0],
 ["photo",8,229,0,34,14,48,90],
 ["reccab",178,411,0,144,44,62,180],
 ["turntable",169,411,62,44,36,9,180],
 ["bowl",235,416,20.5,24,24,9,0],
 ["busts",224,396,16.2,22,12,22,170],
 ["sharpener",203,395,16.2,10,11,15,150],
 ["amp",140.5,408,16.2,21.6,34.5,7.8,180],
 ["streamer",118.8,401,16.2,21.1,20,7.2,180],
 ["bluray",130,401,39,29,21,4.4,180]
];
// Where each named place is, which way its spines face, and how its books sit.
const spots={
 'Right nightstand · on top':[298,31,54,90],
 'Right nightstand · lower shelf, left pile':[276.5,23,12.4,90,2.6],
 'Right nightstand · lower shelf, right pile':[295.5,23,12.4,90,3.2],
 'Left nightstand · on top, front pile':[75,31,54,90],
 'Left nightstand · on top, back pile':[94,13,54,90],
 'Left nightstand · on top, beside the piles':[97,31,54,80],
 'Floor in front of the left nightstand':[84,58,0,105],
 'Floor stack 1 · beside the left nightstand':[26,36,0,90],
 'Floor stack 1 · upright row behind it':[9,10,0,90,0,'row'],
 'Floor stack 2 · under the pink box':[14,70,0,180],
 'Floor stack 2 · leaning beside it':[10,86,0,180,0,'col'],
 'Floor stack 3':[14,102,0,180],
 'Floor stack 3 · leaning beside it':[10,118,0,180,0,'col'],
 'Floor stack 4':[14,134,0,180],
 'Floor stack 5 · under the green notebook':[14,166,0,180],
 'Floor stack 5 · standing in front of it':[33,166,0,90,0,'art'],
 'Floor stack 6 · under the wicker basket':[14,198,0,180],
 'Floor stack 6 · leaning beside it':[34,198,0,180,0,'col'],
 'Record cabinet · left cubby, in the glass bowl':[230,407,22,180,0,'col'],
 'Record cabinet · left cubby, under the glass bowl':[235,416,16.2,-90],
 'On the floor under the record cabinet':[223,409,0,-90,5.5],
 'Record cabinet · left cubby, beside the glass bowl':[187,416,16.2,90,0,'rec'],
 'Record cabinet · middle cubby':[157,416,16.2,90,0,'rec']
};
const tops={};
for(const [place,[x,z,base,yaw,thick,mode]] of Object.entries(spots)){
 const pile=items.filter(i=>i.place===place).sort((a,b)=>b.order-a.order);let y=base;
 pile.forEach((i,n)=>{
  const k=items.indexOf(i),r=j=>(k*(7+j*6)%11)/10;
  if(mode==='rec')layout.push([i.id,x+n*(place.includes('middle')?4.6:2.9),z,y,31,.9,31,yaw]);
  else if(mode==='art')layout.push([i.id,x,z,y,26,6,31,yaw]);
  else if(mode==='row')layout.push([i.id,x+(pile.length-1-n)*4.6,z,y,15,4.3,21+r(1)*3,yaw]);
  else if(mode==='col')layout.push([i.id,x,z+n*4.4,y,13+r(1)*3,4.1,19+r(2)*3,yaw]);
  else{
   const h=thick||2.6+r(0)*2.2,big=thick>5,short=place.includes('lower shelf');
   layout.push([i.id,x+r(1)*2-1,z+r(2)*2-1,y,big?22:14+r(3)*3,big?28:short?17:20+r(1)*4,h,yaw+r(2)*12-6,undefined,true]);y+=h;
  }
 });
 tops[place]=y;
}
layout.push(["pinkbox",14,70,tops['Floor stack 2 · under the pink box'],34,24,10,90]);
layout.push(["greenbook",14,166,tops['Floor stack 5 · under the green notebook'],20,13,5,85]);
layout.push(["basket",14,198,tops['Floor stack 6 · under the wicker basket'],40,28,20,90]);
