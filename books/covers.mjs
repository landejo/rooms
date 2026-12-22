// Look up cover art for the catalog's books (Open Library) and albums (MusicBrainz) and write src/covers.js.
// Sends each title with its author or artist to those services. Run: node books/covers.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('..',import.meta.url);
const items=new Function(readFileSync(new URL('src/catalog.js',root),'utf8')+';return items')();
const only=process.argv[2],missing=[];
// `albums` keeps the covers already found and only looks up albums; `new` only looks up books that have none.
// Numbered volumes of one work are left alone: the search cannot tell their covers apart.
let covers={};if(only)covers=new Function(readFileSync(new URL('src/covers.js',root),'utf8')+';return covers')();
// Only accept a result whose title really is this book, and prefer an English edition's cover.
const norm=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/^(the|a|an) /,'').trim();
async function find(title,author,loose){
 const params=loose?{q:title+' '+author,limit:10,fields:'title,cover_i,language'}:{title,limit:10,fields:'title,cover_i,language'};if(author&&!loose)params.author=author;
 const r=await fetch('https://openlibrary.org/search.json?'+new URLSearchParams(params),{headers:{'User-Agent':'rooms-book-library'}});
 if(!r.ok)throw Error('Open Library '+r.status);
 const want=norm(title),docs=(await r.json()).docs.filter(d=>d.cover_i&&(norm(d.title)===want||author&&norm(d.title).startsWith(want)));
 return (docs.find(d=>d.language?.includes('eng'))??docs[0])?.cover_i;
}
for(const i of only==='albums'?[]:items.filter(i=>i.cat==='Books'&&!i.todo&&!(only==='new'&&(covers[i.id]||/: Book \d|^The Space Between Us/.test(i.name))))){
 const title=i.name.replace(/ \(.*\)$/,'').split(':')[0],author=i.author.split(' & ')[0];
 const id=await find(title,author)??await find(title)??(only==='new'&&author?await find(title,author,true):undefined);
 if(id)covers[i.id]=id;else missing.push(i.name);
 await new Promise(r=>setTimeout(r,350));
}
// Albums: MusicBrainz finds the release group, the Cover Art Archive holds its sleeve.
for(const i of only==='new'?[]:items.filter(i=>i.cat==='Albums')){
 const title=i.name.replace(/ \(.*\)$/,''),q=`releasegroup:"${title}" AND artist:"${i.author}"`;
 let r;for(let n=0;n<5;n++){r=await fetch('https://musicbrainz.org/ws/2/release-group/?fmt=json&limit=5&'+new URLSearchParams({query:q}),{headers:{'User-Agent':'rooms-book-library/1.0'}});if(r.status!==503)break;await new Promise(r=>setTimeout(r,3000))}
 if(!r.ok)throw Error('MusicBrainz '+r.status);
 let found;
 for(const g of (await r.json())['release-groups']??[]){
  const url=`https://coverartarchive.org/release-group/${g.id}/front-250`;
  if((await fetch(url,{method:'HEAD'})).ok){found=url;break}
 }
 if(found)covers[i.id]=found;else missing.push(i.name);
 await new Promise(r=>setTimeout(r,1100));
}
writeFileSync(new URL('src/covers.js',root),'// Open Library cover ids and Cover Art Archive links, written by books/covers.mjs.\nconst covers='+JSON.stringify(covers,null,1)+';\n');
console.log(Object.keys(covers).length+' covers found.'+(missing.length?' No cover: '+missing.join('; '):''));
