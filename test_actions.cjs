const fs=require('fs'),vm=require('vm'),path=require('path');
const root=__dirname;
const dims=JSON.parse(fs.readFileSync(path.join(root,'reports/ASSET_IMAGE_DIMENSIONS_V3_2.json'),'utf8'));
class FakeImage{set src(v){const rel=String(v).replace(/^assets\//,'');const d=dims[rel];if(d){this.naturalWidth=d[0];this.naturalHeight=d[1];setImmediate(()=>this.onload&&this.onload());}else setImmediate(()=>this.onerror&&this.onerror());}}
const window={PW:{}};const context={window,Image:FakeImage,console,Promise,Set,Array,Object,Number,Math};
vm.createContext(context);
for(const f of ['assets/atlas.js','js/assets.js','js/sprites.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context,{filename:f});
(async()=>{
 const A=window.PW.assets;await A.start();
 const ids=['player_chop_right','player_chop_left','player_mine_right','player_mine_left','player_fish_cast','player_fish_loop','player_gather_berry','player_attack_sword'];
 const missing=ids.filter(id=>!A.anim(id));
 const geometry=ids.map(id=>{const a=A.anim(id),e=a&&a.e;return{id,loaded:!!a,frame:[e&&e.fw,e&&e.fh],grid:[e&&e.cols,e&&e.n,e&&e.row0],mode:e&&e.mode,source:a&&[a.im.naturalWidth,a.im.naturalHeight]};});
 if(missing.length)throw new Error('Missing: '+missing.join(','));
 for(const id of ids){const e=A.anim(id).e;const h=e.fh*((e.row0||0)+Math.ceil(e.n/e.cols));if(e.fw*e.cols>A.anim(id).im.naturalWidth||h>A.anim(id).im.naturalHeight)throw new Error('Out of bounds '+id);}
 console.log(JSON.stringify({status:A.status(),geometry},null,2));
})();
