const fs=require('fs'),path=require('path');
global.window={};require('./assets/atlas.js');
const A=window.PW_ATLAS,root=__dirname;let errors=[];
for(const [id,e] of Object.entries(A.anims)){
 const p=path.join(root,'assets',e.src);if(!fs.existsSync(p)){errors.push(`${id}: missing ${e.src}`);continue;}
 const d=JSON.parse(fs.readFileSync(path.join(root,'SPRITE_MEASUREMENTS_V3_1.json'),'utf8'));
 // Source dimensions for NPC/player sheets are verified from image files by the Python validation step.
 if(!e.fw||!e.fh||!e.cols||!e.n)errors.push(`${id}: incomplete frame geometry`);
}
for(const [id,e] of Object.entries(A.stills)){
 const p=path.join(root,'assets',e.src);if(!fs.existsSync(p))errors.push(`${id}: missing ${e.src}`);
 if(!(e.sw>0&&e.sh>0&&e.sx>=0&&e.sy>=0))errors.push(`${id}: invalid crop`);
}
for(let n=1;n<=7;n++)for(let r=0;r<({1:16,2:16,3:16,4:12,5:16,6:16,7:12}[n]);r++)if(!A.anims[`npc_sheet_${String(n).padStart(2,'0')}_row_${String(r).padStart(2,'0')}`])errors.push(`missing NPC row ${n}/${r}`);
for(const k of ['grass','grass2','dirt','stone','water'])if(!A.terrain[k]?.length)errors.push(`empty terrain family ${k}`);
console.log(JSON.stringify({anims:Object.keys(A.anims).length,stills:Object.keys(A.stills).length,npcSheets:7,npcRows:Object.keys(A.anims).filter(x=>x.startsWith('npc_sheet_')).length,terrain:Object.fromEntries(Object.entries(A.terrain).map(([k,v])=>[k,v.length])),errors},null,2));
if(errors.length)process.exit(1);
