const fs=require('fs'),vm=require('vm'),path=require('path');
const root=__dirname;
const dims={
 'assets/player/player_character_sheet_06.webp':[5632,704],
 'assets/player/player_character_sheet_07.webp':[4096,1024],
 'assets/player/player_character_sheet_04.webp':[2048,2048],
 'assets/player/player_character_sheet_02.webp':[4096,1024],
 'assets/player/player_character_sheet_08.webp':[5632,704],
 'assets/player/player_character_sheet_09.webp':[4096,1024],
 'assets/environment/ground_terrain_tiles.webp':[1152,864],
 'assets/environment/water_terrain_tiles.webp':[1152,864]
};
class FakeImage{set src(v){const d=dims[v];if(d){this.naturalWidth=d[0];this.naturalHeight=d[1];setImmediate(()=>this.onload&&this.onload());}else setImmediate(()=>this.onerror&&this.onerror());}}
const window={PW:{}};const context={window,Image:FakeImage,console,Promise,Set,Array,Object,Number,Math};vm.createContext(context);
for(const f of ['assets/atlas.js','js/assets.js','js/sprites.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context,{filename:f});
(async()=>{
 const A=window.PW.assets,S=window.PW.sprites;await A.start();
 for(const [id,count,fps,src] of [['player_gather_berry',8,10,[5632,704]],['player_attack_sword',16,16,[4096,1024]]]){
  const a=A.anim(id);if(!a)throw Error('not loaded '+id);
  if(a.im.naturalWidth!==src[0]||a.im.naturalHeight!==src[1])throw Error('source dimensions mismatch '+id);
  const e=a.e;if(e.fw*e.cols>a.im.naturalWidth||e.fh*((e.row0||0)+Math.ceil(e.n/e.cols))>a.im.naturalHeight)throw Error('frame bounds '+id);
  if(e.n!==count||!Array.isArray(e.fax)||!Array.isArray(e.fay)||e.fax.length!==count||e.fay.length!==count)throw Error('frame/pivot metadata '+id);
  for(let i=0;i<count;i++){const f=S.frame(id,i/fps,fps);if(!f||f.i!==i)throw Error(`bad frame ${id} #${i}`);}
  const end=S.frame(id,100,fps);if(end.i!==count-1)throw Error('once animation did not clamp '+id);
 }
 console.log('PASS berry + sword animations; 24 frames; frame bounds and measured pivots valid; '+A.status());
})();
