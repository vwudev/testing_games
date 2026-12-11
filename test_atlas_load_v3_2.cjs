'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const dimensions = JSON.parse(fs.readFileSync(path.join(__dirname, 'reports/ASSET_IMAGE_DIMENSIONS_V3_2.json'), 'utf8'));

global.window = {};
global.Image = class MockImage {
  set src(value) {
    const rel = String(value).replace(/^assets\//, '');
    const dims = dimensions[rel];
    setImmediate(() => {
      if (!dims || !fs.existsSync(path.join(__dirname, 'assets', rel))) {
        if (this.onerror) this.onerror(new Error('Missing asset: ' + rel));
        return;
      }
      this.naturalWidth = dims[0];
      this.naturalHeight = dims[1];
      if (this.onload) this.onload();
    });
  }
};

require('./assets/atlas.js');
require('./js/assets.js');
const atlas = window.PW_ATLAS;
const assets = window.PW.assets;
assert(atlas && atlas.stills && atlas.anims && Array.isArray(atlas.sheets));
assets.start().then(() => {
  assert.strictEqual(assets.failed.length, 0, 'PW.assets.start() must finish without failed assets: ' + assets.failed.join(', '));
  assert.strictEqual(assets.done, assets.total, 'Every registered asset must finish loading');
  for (const id of ['bridge','house_starter','fence','shrine','rock_cluster','campfire','item_log','vfx_spark','tree_oak','tree_ancient']) {
    assert(assets.still(id), 'Missing calibrated still: ' + id);
  }
  for (const id of ['player_idle_down','player_walk_side','player_fish_rod','player_idle_staff','npc_sheet_01_row_00','monster_bat','monster_slime','monster_goblin','monster_orc','animal_deer_idle','animal_chicken_run','animal_fish_green_swim']) {
    assert(assets.anim(id), 'Missing calibrated animation: ' + id);
  }
  console.log(JSON.stringify({total: assets.total, done: assets.done, failed: assets.failed.length, stills: Object.keys(atlas.stills).length, anims: Object.keys(atlas.anims).length, sheets: atlas.sheets.length}));
}).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
