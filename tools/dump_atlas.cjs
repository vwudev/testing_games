global.window={};require('../assets/atlas.js');
const A=window.PW_ATLAS;
const out={stills:A.stills,anims:{},sheets:A.sheets||[],terrain:A.terrain||{},keys:Object.keys(A)};
for(const [k,v] of Object.entries(A.anims)) out.anims[k]=v;
require('fs').writeFileSync(process.argv[2],JSON.stringify(out));
console.log(out.keys, Object.keys(out.stills).length, Object.keys(out.anims).length, (out.sheets||[]).length);
