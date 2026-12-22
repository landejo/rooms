// Mix furniture and books through the gallery.
const things=items.filter(i=>i.cat!=='Books').map(i=>i.id),spines=items.filter(i=>i.cat==='Books').map(i=>i.id),arrangement=[];
while(things.length||spines.length)arrangement.push(...things.splice(0,2),...spines.splice(0,4));
