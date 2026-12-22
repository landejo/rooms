// Look up cover art for the catalog's books on Open Library and write src/covers.js.
// Sends each title and first author to openlibrary.org. Run: node books/covers.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('..',import.meta.url);
const items=new Function(readFileSync(new URL('src/catalog.js',root),'utf8')+';return items')();
const covers={},missing=[];
// Only accept a result whose title really is this book, and prefer an English edition's cover.
const norm=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/^(the|a|an) /,'').trim();
async function find(title,author){
 const params={title,limit:10,fields:'title,cover_i,language'};if(author)params.author=author;
 const r=await fetch('https://openlibrary.org/search.json?'+new URLSearchParams(params),{headers:{'User-Agent':'rooms-book-library'}});
 if(!r.ok)throw Error('Open Library '+r.status);
 const want=norm(title),docs=(await r.json()).docs.filter(d=>d.cover_i&&(norm(d.title)===want||author&&norm(d.title).startsWith(want)));
 return (docs.find(d=>d.language?.includes('eng'))??docs[0])?.cover_i;
}
for(const i of items.filter(i=>i.cat==='Books')){
 const title=i.name.replace(/ \(.*\)$/,'').split(':')[0],author=i.author.split(' & ')[0];
 const id=await find(title,author)??await find(title);
 if(id)covers[i.id]=id;else missing.push(i.name);
 await new Promise(r=>setTimeout(r,350));
}
writeFileSync(new URL('src/covers.js',root),'// Open Library cover ids, written by books/covers.mjs.\nconst covers='+JSON.stringify(covers,null,1)+';\n');
console.log(Object.keys(covers).length+' covers found.'+(missing.length?' No cover: '+missing.join('; '):''));
