"""Pack the illustrated room. No Blender, GLB, footage or network required."""
import base64,re
from pathlib import Path
here=Path(__file__).resolve().parent
root=here.parent
src=root/'src'
page=(here/'template.html').read_text()
viewer=(src/'viewer.js').read_text()
parts={
 'FONTDATA':base64.b64encode((src/'albert.woff2').read_bytes()).decode(),
 'FONTLICENSE':(src/'OFL.txt').read_text(),
 'MODEL_JS':(src/'accessories.cjs').read_text().removesuffix('module.exports=model;\n'),
 'CATALOG_JS':(src/'catalog.js').read_text(),
 'COVERS_JS':(src/'covers.js').read_text(),
 'VIEWER_JS':viewer,
}
for name in ('ink','places','layout','scene','objects','weather','room','motion','main','library','crate'):
    parts[name.upper()+'_JS']=(here/(name+'.js')).read_text()
for key,text in parts.items():
    assert page.count(key)==1,key
    page=page.replace(key,text)
assert not re.search(r'/Users/|<script src|module\.exports|GLBDATA',page,re.I)
assert page.count('ROOM_REGION')==1
# Weather is opt-in at export. No default location is stored.
for name in ('nap.html','index.html'):(root/name).write_text(page.replace('ROOM_REGION','null'))
creator=(here/'create.html').read_text()
(root/'create-room.html').write_text(creator.replace('PAGE_DATA',base64.b64encode(page.encode()).decode()))
print('Built nap.html',len(page))
