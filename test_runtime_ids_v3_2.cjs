'use strict';
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const context = { window: { PW_ATLAS: { stills: {}, anims: {}, sheets: [] } } };
vm.createContext(context);
vm.runInContext(fs.readFileSync(__dirname + '/assets/atlas.js', 'utf8'), context);
const A = context.window.PW_ATLAS;

// Literal render calls and map still/animation references must resolve to the registered atlas.
const files = ['js/game.js', 'js/worldmap.js', 'js/fishing.js', 'js/dungeon.js', 'js/bot.js'];
const failures = [];
for (const file of files) {
  const source = fs.readFileSync(__dirname + '/' + file, 'utf8');
  let match;
  const renderCall = /(?:SP|PW\.sprites)\.(still|anim)\s*\(\s*ctx\s*,\s*'([^']+)'/g;
  while ((match = renderCall.exec(source))) {
    const [, kind, id] = match;
    if (id === 'animal_deer_') continue; // Dynamic state suffix; verified below.
    if (!(kind === 'still' ? A.stills[id] : A.anims[id])) failures.push(`${file}: ${kind}(${id})`);
  }
  const mapRef = /\b(still|animSheet)\s*:\s*'([^']+)'/g;
  while ((match = mapRef.exec(source))) {
    const [, kind, id] = match;
    if (!(kind === 'still' ? A.stills[id] : A.anims[id])) failures.push(`${file}: ${kind} ${id}`);
  }
}
assert.deepStrictEqual(failures, [], 'Unresolved runtime atlas references: ' + failures.join(', '));

for (const id of ['bridge','house_starter','fence','shrine','rock_cluster','campfire','item_log','vfx_spark','tree_oak','tree_ancient']) assert(A.stills[id], 'Missing still ' + id);
for (const id of ['player_idle_down','player_greeting','player_walk_down','player_chop_left','player_mine_right','player_fish_cast','player_fish_loop','player_fish_rod','player_chop_sheet05','npc_sheet_01_row_00','npc_sheet_07_row_00','monster_bat','monster_slime','monster_goblin','monster_orc']) assert(A.anims[id], 'Missing animation ' + id);
for (const state of ['idle','walk','run','look','settle']) assert(A.anims['animal_deer_' + state], 'Missing deer state ' + state);
for (const state of ['idle','walk','charge','attack']) assert(A.anims['animal_boar_' + state], 'Missing boar state ' + state);
for (const id of ['animal_aquatic_01_swim','animal_aquatic_02_swim','animal_fish_green_swim','animal_fish_blue_swim','animal_fish_silver_swim','animal_fish_gold_swim']) assert(A.anims[id], 'Missing swim animation ' + id);

// Player states must remain consistent after 256/512/704px sheet transitions.
for (const [id, caller, alphaHeight] of [
  ['player_walk_down', .25, 253], ['player_mine_left', .125, 498], ['player_chop_right', .125, 498],
  ['player_fish_cast', .1, 678], ['player_fish_loop', .1, 678], ['player_gather_berry', 64/704, 674]
]) {
  const visible = alphaHeight * caller / A.anims[id].scale;
  assert(visible >= 42 && visible <= 52, `${id} body height outside 42–52px: ${visible.toFixed(1)}`);
}
assert(A.anims.player_greeting.scale > 1, 'Greeting inherits measured scale and must be drawn with the movement caller scale');
const measuredCropGroups = {
  building_parts_: 29, house_variants_: 19, furniture_: 19, interactive_lamps_: 37,
  interactive_world_: 42, item_prop_: 49, monster_component_: 32,
  player_sheet_01_frame_: 32, player_sheet_03_frame_: 8, player_sheet_05_frame_: 8,
  structure_prop_: 32, vfx_fire_: 59, vfx_magic_: 143
};
let measuredCrops = 0;
for (const [prefix, expected] of Object.entries(measuredCropGroups)) {
  const actual = Object.keys(A.stills).filter(id => id.startsWith(prefix)).length;
  assert.strictEqual(actual, expected, `${prefix} measured crops`);
  measuredCrops += actual;
}
assert.strictEqual(measuredCrops, 509, 'All measured static components must be registered');
assert(A.stills.flora_fern_small.scale > 0 && A.stills.ore_stone_stage_0.scale > 0);
assert(A.anims.player_fish_cast.scale === 1.356, 'Fish cast must stay at the 50px measured target');
assert(A.sheets.length === 46, 'Expected all 46 atlas sources to be registered');
console.log(`PASS: runtime IDs, Player body calibration, animal state aliases, ${measuredCrops} measured crops; ${A.sheets.length} sheets.`);
