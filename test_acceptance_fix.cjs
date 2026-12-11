const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ctx={window:{PW_ATLAS:{stills:{},anims:{},sheets:[]}},console};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/assets/atlas.js','utf8'),ctx);
const A=ctx.window.PW_ATLAS.anims;
for(const id of ['moss_idle','npc_male_idle_down','npc_female_idle_down','npc_angler_finn_idle','npc_angler_finn_talk']) assert(A[id],id+' missing');
assert(A.npc_male_idle_down.src.includes('sheet_01'),'Bram must use sheet 01');
assert(A.npc_female_idle_down.src.includes('sheet_03'),'Clara must use sheet 03');
assert(A.npc_angler_finn_idle.src.includes('sheet_06'),'Finn must use sheet 06');
assert(A.moss_idle.src.includes('sheet_07'),'Elder Moss must use sheet 07');
for(const species of ['deer','rabbit','fox','chicken']) for(const state of ['idle','walk','run','look','settle']){
 const e=A['animal_'+species+'_'+state]; assert(e, species+' '+state+' missing'); assert(e.n>0, species+' '+state+' empty'); assert(e.frames.length===e.n,species+' '+state+' frame count mismatch');
}
console.log('NPC identity aliases: PASS');
console.log('Animal state aliases: PASS');
console.log('Total animation entries:',Object.keys(A).length);
