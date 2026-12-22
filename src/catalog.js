const items=[];
function shops(i){
 const q=encodeURIComponent(i.q),links=[];
 if(i.cat==='Books')links.push(['Find on Bookshop.org','https://bookshop.org/search?keywords='+q]);
 links.push([i.cat==='Books'?'Compare offers':'Shop similar','https://www.google.com/search?tbm=shop&q='+q]);
 if(links.length<2)links.push(['Search Amazon','https://www.amazon.com/s?k='+q]);
 return links;
}
function add(id,name,cat,art,q,note,wall=0){items.push({id,name,cat,wall,art,q,note})}
const F='Furniture',L='Lighting',D='Decor',A='Accessories',M='Music';
add('bed','Bed with upholstered headboard',F,'bedframe','tall beige upholstered headboard nailhead trim queen bed','Tall beige headboard with nailhead trim, olive quilt and grey pillows.');
add('dog','Leo',D,'dog','goldendoodle','Our 77 lb goldendoodle. Usually found on the bed.');
add('rug','Grey area rug',F,'rug','grey distressed area rug','A pale grey rug under the bed.');
add('ns-left','Left nightstand',F,'nightstand','walnut mid century nightstand drawer open shelf','The nightstand on the book-stack side of the bed.');
add('ns-right','Right nightstand',F,'nightstand','walnut mid century nightstand drawer open shelf','The nightstand next to the orange chair.');
add('lamp-left','Woven table lamp (left)',L,'ropelamp','woven rope table lamp linen drum shade','Rope-wrapped base with a linen drum shade.');
add('lamp-right','Woven table lamp (right)',L,'ropelamp','woven rope table lamp linen drum shade','Rope-wrapped base with a linen drum shade.');
add('can','Sparkling water can',A,'can','sparkling water can','On the right nightstand.');
add('ereader','E-reader',A,'ereader','e-reader green case','In a green case on the right nightstand.');
add('armchair','Orange armchair',F,'armchair','mid century orange upholstered wood arm lounge chair','Wood-armed lounge chair with orange cushions, next to the right nightstand.');
add('yarn','Red yarn',A,'yarn','red yarn skein','Tucked between the first book stack and the left nightstand.');
add('pinkbox','Pink storage box',A,'pinkbox','pink translucent plastic storage box','Sits on top of floor stack 2.');
add('greenbook','Green leather notebook',A,'notebook','green leather traveler notebook','On top of floor stack 5.');
add('basket','Wicker basket',A,'basket','woven seagrass lidded basket','On top of floor stack 6.');
add('photo','Framed portrait',D,'photo','black framed portrait photograph','Leaning against the wall at the end of the book stacks.');
add('reccab','Bang & Olufsen walnut record cabinet',F,'reccab','Bang & Olufsen walnut record cabinet','Holds the records and the hi-fi, with a glass bowl of paperbacks in the left cubby.',1);
add('turntable','Music Hall Classic turntable',M,'turntable','Music Hall Classic turntable','On top of the record cabinet.',1);
add('bowl','Glass bowl of paperbacks',D,'bowl','large glass bowl','Holds the Penguin Classics in the left cubby of the record cabinet.',1);
add('busts','Clay busts',D,'busts','colorful clay bust sculptures','A green bust and a red-and-orange one in the record cabinet.',1);
add('sharpener','Vintage pencil sharpener',D,'sharpener','vintage metal desk pencil sharpener','Cast metal, in the record cabinet.',1);
add('amp','Rega Brio amplifier',M,'amp','Rega Brio integrated amplifier','Bottom right of the record cabinet, beside the WiiM Ultra.',1);
add('streamer','WiiM Ultra streamer',M,'streamer','WiiM Ultra music streamer','Bottom right of the record cabinet, beside the Rega Brio.',1);
add('bluray','Sony Blu-ray player',M,'bluray','Sony Blu-ray player','On the shelf in the right of the record cabinet, above the amplifier and streamer.',1);
// Maker's figures, copied from the maker's own page for each.
const spec=(id,link,from,specs)=>Object.assign(items.find(i=>i.id===id),{link,from,specs});
spec('turntable','https://www.musichallaudio.com/products/music-hall-classic-turntable','Music Hall',['Music Hall Spirit moving magnet cartridge on a removable head shell','Switchable built-in phono preamp','Lifts the arm and stops the platter at the end of a side','33⅓ and 45 rpm, electronic speed control','Aluminum platter with felt mat, dark walnut veneer','17⅛ in wide × 6¼ in high (cover down) × 14½ in deep','15.2 lb']);
spec('amp','https://www.rega.co.uk/products/brio-mk7','Rega, for the current Brio (Mk7); an earlier Brio differs slightly',['50 W per channel into 8 Ω, 72 W into 4 Ω','Coaxial and optical digital inputs, up to 192 kHz','216 × 79 × 365 mm','4.9 kg']);
spec('streamer','https://www.wiimhome.com/wiimultra/overview','WiiM',['3.5-inch touchscreen','ES9038 Q2M DAC, 32-bit/384 kHz','Phono in (MM/MC), line in, and more','Wi-Fi 6, Ethernet, Bluetooth 5.3','211 × 200 × 72 mm','1.42 kg']);
// Albums by cubby, listed left to right as you face the cabinet. [title, artist, unsure].
for(const [place,list] of [
 ['Record cabinet · left cubby, beside the glass bowl',[['Give Up','The Postal Service',1],['Born to Run','Bruce Springsteen',1],['Recovering the Satellites','Counting Crows',1],['Save It for Later','Eddie Vedder',1],['Saltburn (Original Motion Picture Score)','Anthony Willis'],['’Round About Midnight','Miles Davis'],['At the Lighthouse','The Cannonball Adderley Quintet'],['Stan Getz and the Oscar Peterson Trio','Stan Getz'],['Horses','Patti Smith'],['Saving Grace','Robert Plant']]],
 ['Record cabinet · middle cubby',[['The Suburbs','Arcade Fire'],['The Guitar and I','Andrés Segovia'],['Q: Are We Not Men? A: We Are Devo!','Devo'],['Ghost in the Machine','The Police'],['The Unseen in Between','Steve Gunn'],['Honora','Flea']]]
])list.forEach(([name,author,unsure],order)=>{
 const id='album-'+name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 add(id,name,'Albums','record',name+' '+author+' vinyl',place+' · '+author,1);
 Object.assign(items.at(-1),{place,author,order,unsure:!!unsure,where:place+' · '+(order+1)+' of '+list.length+' from the left'});
});
// Books by place, listed top to bottom as they sit. [title, author, unsure].
// unsure 1 is a title read with doubt; 2 is a placeholder for a book nobody has identified yet.
const rows=[
 ['Right nightstand · on top',0,[['The End of Everything','M. John Harrison']]],
 ['Right nightstand · lower shelf, left pile',0,[['Architecting a Software Factory','Rahul Parundekar'],['Unidentified: plain cream book, no spine showing','Unknown',2],['Blood Meridian','Cormac McCarthy'],['When You Reach Me','Rebecca Stead'],['Project Hail Mary','Andy Weir'],['Distancing','L. David Marquet & Michael A. Gillespie']]],
 ['Right nightstand · lower shelf, right pile',0,[['Bowling Alone','Robert D. Putnam'],['Seven Year Twitch','Marcus Chambers'],['How to Deal with Your Sh*t So Your Kids Don’t Have To','Eli Harwood']]],
 ['Left nightstand · on top, front pile',0,[['The Book of Hours','Rainer Maria Rilke'],['The Paris Review','Various'],['A Brief History of Time','Stephen Hawking'],['The Odyssey','Homer']]],
 ['Left nightstand · on top, back pile',0,[['The Fifth Agreement','Don Miguel Ruiz & Don Jose Ruiz'],['The Secret History','Donna Tartt'],['Twelve Steps and Twelve Traditions','Alcoholics Anonymous',1],['Funny Weather','Olivia Laing']]],
 ['Left nightstand · on top, beside the piles',0,[['The Iliad','Homer']]],
 ['Floor in front of the left nightstand',0,[['On Writing','Stephen King'],['The Brothers Karamazov','Fyodor Dostoevsky']]],
 ['Floor stack 1 · beside the left nightstand',0,[['Western Star','David Streitfeld'],['Spare','Prince Harry'],['The Idiot','Fyodor Dostoevsky'],['The Confessions','Jean-Jacques Rousseau'],['Teaching a Stone to Talk','Annie Dillard'],['So Much Longing in So Little Space','Karl Ove Knausgaard'],['Buffalo Girls','Larry McMurtry'],['Cosmicomics','Italo Calvino'],['American Places','Wallace Stegner & Page Stegner'],['Leaving Cheyenne','Larry McMurtry'],['Abundance','Ezra Klein & Derek Thompson']]],
 ['Floor stack 1 · upright row behind it',0,[['Mastering the Data Paradox','Nitin Seth'],['The Complete Essays','Michel de Montaigne'],['Joan Didion: The 1960s & 70s','Joan Didion'],['Working Days','John Steinbeck'],['Unidentified: maroon hardback, “A History of Roman…”','Unknown',2],['Joan Didion: Memoirs & Later Writings','Joan Didion'],['Famesick','Lena Dunham'],['107 Days','Kamala Harris'],['Unidentified: dark book, spine starts “Powe”','Unknown',2]]],
 ['Floor stack 2 · under the pink box',0,[['The Product-Led Organization','Todd Olson'],['The Superhumanities','Jeffrey J. Kripal'],['A Little Life','Hanya Yanagihara'],['Hamlet','William Shakespeare'],['Unidentified: thin black book with a red S on the spine','Unknown',2],['The Edge of Sentience','Jonathan Birch'],['Unidentified: white book, spine starts “Free”','Unknown',2],['Francis Ponge: Selected Poems','Francis Ponge'],['Team Topologies','Matthew Skelton & Manuel Pais'],['Devotion','Patti Smith']]],
 ['Floor stack 2 · leaning beside it',0,[['Jens Peter Jacobsen Collection','Jens Peter Jacobsen',1]]],
 ['Floor stack 3',0,[['Transformed','Marty Cagan'],['The Inheritance of Loss','Kiran Desai'],['Augustus','John Williams'],['Poems 1962–2012','Louise Glück'],['In the Shadow of Girls in Blossom','Marcel Proust'],['The Giver','Lois Lowry'],['Butcher’s Crossing','John Williams'],['The Winter of Our Discontent','John Steinbeck'],['Ulysses Unbound','Terence Killeen'],['Awakening the Buddha Within','Lama Surya Das'],['The Last Picture Show','Larry McMurtry'],['Apple in China','Patrick McGee'],['Exit Interview','Kristi Coulter'],['Poorly Made in China','Paul Midler'],['Dying for Friendship and Community','Peter O’Dell & Johan Wikman'],['East of Eden','John Steinbeck'],['The Wild Ass’s Skin','Honoré de Balzac']]],
 ['Floor stack 3 · leaning beside it',0,[['Sing You Home','Jodi Picoult'],['Winning at Deposition','Shane Read']]],
 ['Floor stack 4',0,[['The Brothers Karamazov (Modern Library)','Fyodor Dostoevsky'],['The Swann Way','Marcel Proust'],['Notes to John','Joan Didion'],['1Q84','Haruki Murakami',1],['Lonesome Dove','Larry McMurtry',1],['Malibu Rising','Taylor Jenkins Reid'],['The Tell','Amy Griffin'],['My Struggle: Book 6','Karl Ove Knausgaard',1],['My Struggle: Book 5','Karl Ove Knausgaard'],['My Struggle: Book 4','Karl Ove Knausgaard'],['My Struggle: Book 2','Karl Ove Knausgaard',1],['My Struggle: Book 1','Karl Ove Knausgaard',1],['Villette','Charlotte Brontë']]],
 ['Floor stack 5 · under the green notebook',0,[['A Story for Everything','Corey Rosen'],['Texasville','Larry McMurtry'],['How Customers Behave','Greg Silverman & Dejan Duzevik & Andrea Jones-Rooy'],['The Broken Way','Ann Voskamp',1],['AI-Powered B2B Marketing','Simon Hall'],['Agentic Spec-Driven Development','Anatoly Volkhover',1],['The Technology Fallacy','Gerald C. Kane'],['Why Things Break','Mark E. Eberhart'],['Letters to Felice','Franz Kafka']]],
 ['Floor stack 5 · standing in front of it',0,[['Art: The Definitive Visual History','DK']]],
 ['Floor stack 6 · under the wicker basket',0,[['On the Calculation of Volume II','Solvej Balle'],['The Mom Test','Rob Fitzpatrick'],['The Space Between Us','Daniel Gluck'],['Station Eleven','Emily St. John Mandel'],['Wrinkles in Time','George Smoot & Keay Davidson'],['Signs','Laura Lynne Jackson'],['Stoner','John Williams'],['The Design of Everyday Things','Don Norman'],['May We Feed the King','Rebecca Perry'],['Way of the Peaceful Warrior','Dan Millman'],['Make Peace with Your Mind','Mark Coleman'],['Ulysses','James Joyce'],['Streets of Laredo','Larry McMurtry'],['Dead Man’s Walk','Larry McMurtry'],['The Bell Jar','Sylvia Plath'],['Unidentified: dark book with large gold lettering','Unknown',2],['Product Management’s Sacred Seven','Neel Mehta'],['Unidentified: thick dark book with yellowed page edges','Unknown',2],['Agile Retrospectives','Esther Derby & Diana Larsen'],['Startup, Scaleup, Screwup','Jurgen Appelo']]],
 ['Floor stack 6 · leaning beside it',0,[['Principles for Success','Ray Dalio'],['A Guide to Drawing','David L. Faber & Daniel M. Mendelowitz'],['Unidentified: tan cloth hardback, spine starts “In This”','Unknown',2]]],
 ['Record cabinet · left cubby, in the glass bowl',1,[['The Nicomachean Ethics','Aristotle'],['Selected Letters','Madame de Sévigné'],['Common Sense','Thomas Paine'],['Demian','Hermann Hesse'],['Unidentified: Penguin Classic with a long cream label','Unknown',2]]],
 ['Record cabinet · left cubby, under the glass bowl',1,[['Matthew Craven (art book)','Matthew Craven',1]]],
 ['On the floor under the record cabinet',1,[['1001 Paintings You Must See Before You Die','Stephen Farthing'],['The Personal Property of Marilyn Monroe','Christie’s']]]
];
for(const [place,wall,list] of rows)list.forEach(([name,author,unsure],order)=>{
 const id='book-'+name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
 add(id,name,'Books','book',name+' '+(author==='Unknown'?'':author)+' book',place+' · '+author,wall);
 const pile=list.length>2&&!/upright|leaning|bowl/.test(place);
 Object.assign(items.at(-1),{place,author:author==='Unknown'?'':author,order,unsure:unsure===1,todo:unsure===2,where:place+(pile?' · '+(order+1)+' of '+list.length+' from the top':'')});
});
