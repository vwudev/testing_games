/* Pixel World V3.1 foundation: measured player movement + terrain component crops.
 * Player grid measured on player_character_sheet_04.webp: 2048x2048 = 8x8 cells of 256x256.
 * Terrain entries use alpha-component crop bounds, not guessed uniform grids.
 * Terrain pivots are bbox-bottom-centre only; not wired into world tile placement pending pivot calibration.
 */
(function(){
'use strict';
const PW_ATLAS=window.PW_ATLAS=window.PW_ATLAS||{stills:{},anims:{},sheets:[]};
PW_ATLAS.stills=PW_ATLAS.stills||{};
PW_ATLAS.anims=PW_ATLAS.anims||{};
// Tree sway animations: measured source frames and ground pivots from the actual RGBA sheets.
// Each source is an 8-column strip; conifer/broadleaf use the top 378px row,
// while deciduous uses full-height 756px cells. Frame scale keeps trees visibly
// larger than the player (player render scale is 0.25 of its 256px cell).
Object.assign(PW_ATLAS.anims,{
  tree_small_sway:{
    src:'environment/conifer_tree_sheet.webp',fw:168,fh:378,cols:8,n:8,row0:0,
    mode:'loop',fps:6,scale:2.5,ax:84,ay:352,
    fax:[83.1,82.4,84.1,84.7,82.7,83.6,83.3,84.9],
    fay:[351,351,351,351,351,351,351,351]
  },
  tree_medium_sway:{
    src:'environment/broadleaf_tree_canopy_sheet.webp',fw:168,fh:378,cols:8,n:8,row0:0,
    mode:'loop',fps:6,scale:2.2,ax:84,ay:331,
    fax:[80.4,82.2,81.0,82.0,79.7,81.5,80.8,82.2],
    fay:[330,330,330,330,330,329,330,330]
  },
  tree_large_sway:{
    src:'environment/deciduous_tree_sheet.webp',fw:168,fh:756,cols:8,n:8,row0:0,
    mode:'loop',fps:6,scale:3.5,ax:84,ay:492,
    fax:[80.2,80.5,78.5,78.8,80.0,80.5,79.4,77.6],
    fay:[491,491,491,491,491,491,491,491]
  }
});

// World Tree and guardian trees: 8 measured columns x 4 visual rows on the source sheet.
// Row 0 = dormant canopy, row 1 = awakened glowing trunk. Each frame is 168x189.
Object.assign(PW_ATLAS.anims,{
  world_tree_idle:{src:'environment/glowing_tree_and_foliage_sheet.webp',fw:168,fh:189,cols:8,n:8,row0:0,mode:'loop',fps:5,scale:.85,ax:84,ay:184,fax:[83.5,84,83.5,83.5,83.5,84,83.5,84],fay:[184,184,184,184,184,184,184,184]},
  world_tree_awake:{src:'environment/glowing_tree_and_foliage_sheet.webp',fw:168,fh:189,cols:8,n:8,row0:1,mode:'loop',fps:6,scale:.85,ax:84,ay:184,fax:[83.5,84,84,83.5,83.5,84,83.5,84],fay:[184,184,184,184,184,184,184,184]}
});

Object.assign(PW_ATLAS.anims,{
  player_walk_down: {src:'player/player_character_sheet_04.webp',fw:256,fh:256,cols:8,n:8,row0:0,ax:128,ay:256,scale:1,fax:[125.94, 103.3, 101.47, 150.51, 124.53, 150.65, 130.66, 126.2],fay:[253, 255, 254, 254, 255, 254, 246, 253]},
  player_walk_down_left: {src:'player/player_character_sheet_04.webp',fw:256,fh:256,cols:8,n:8,row0:1,ax:128,ay:256,scale:1,fax:[123.39, 125.38, 144.25, 123.1, 132.25, 133.0, 123.18, 122.24],fay:[254, 254, 253, 253, 251, 255, 254, 254]},
  player_walk_left: {src:'player/player_character_sheet_04.webp',fw:256,fh:256,cols:8,n:8,row0:2,ax:128,ay:256,scale:1,fax:[149.56, 153.93, 155.16, 154.86, 154.22, 155.44, 148.21, 145.16],fay:[251, 252, 251, 252, 252, 251, 254, 252]},
  player_walk_up_left: {src:'player/player_character_sheet_04.webp',fw:256,fh:256,cols:8,n:8,row0:3,ax:128,ay:256,scale:1,fax:[129.53, 121.34, 146.32, 123.85, 125.12, 110.47, 128.13, 113.4],fay:[253, 253, 253, 253, 253, 255, 252, 255]},
  player_walk_up: {src:'player/player_character_sheet_04.webp',fw:256,fh:256,cols:8,n:8,row0:4,ax:128,ay:256,scale:1,fax:[121.38, 105.95, 102.71, 146.69, 148.03, 149.86, 133.92, 129.14],fay:[254, 253, 254, 254, 253, 255, 247, 253]},
  player_walk_up_right: {src:'player/player_character_sheet_04.webp',fw:256,fh:256,cols:8,n:8,row0:5,ax:128,ay:256,scale:1,fax:[141.55, 129.45, 125.67, 131.93, 144.91, 130.33, 111.45, 150.58],fay:[253, 253, 251, 252, 253, 253, 253, 253]},
  player_walk_right: {src:'player/player_character_sheet_04.webp',fw:256,fh:256,cols:8,n:8,row0:6,ax:128,ay:256,scale:1,fax:[107.57, 123.33, 99.73, 98.64, 99.0, 99.57, 110.43, 98.76],fay:[251, 251, 252, 251, 251, 251, 251, 251]},
  player_walk_down_right: {src:'player/player_character_sheet_04.webp',fw:256,fh:256,cols:8,n:8,row0:7,ax:128,ay:256,scale:1,fax:[125.0, 128.68, 111.07, 132.19, 129.41, 152.82, 148.36, 131.91],fay:[255, 255, 250, 251, 252, 253, 252, 255]}
});
// Measured tool-action sheets. Each cell is a 512x512 (pickaxe/axe) or 704x704 (rod) frame.
// Pivot = bottom-centre of each frame's non-transparent alpha bounds.
Object.assign(PW_ATLAS.anims,{
  player_mine_right:{src:'player/player_character_sheet_02.webp',fw:512,fh:512,cols:8,n:8,row0:0,mode:'once',ax:256,ay:498,scale:1,fax:[215,216,281.5,297.5,213,226,210.5,213],fay:[497,499,500,498,498,498,498,497]},
  player_mine_left:{src:'player/player_character_sheet_02.webp',fw:512,fh:512,cols:8,n:8,row0:1,mode:'once',ax:256,ay:498,scale:1,fax:[298,296.5,229.5,214.5,299,284.5,301.5,298],fay:[497,498,498,497,497,497,497,497]},
  player_chop_right:{src:'player/player_character_sheet_09.webp',fw:512,fh:512,cols:8,n:8,row0:0,mode:'once',ax:256,ay:498,scale:1,fax:[210,207.5,261,303.5,199,220.5,214.5,209],fay:[498,497,498,497,497,497,496,497]},
  player_chop_left:{src:'player/player_character_sheet_09.webp',fw:512,fh:512,cols:8,n:8,row0:1,mode:'once',ax:256,ay:498,scale:1,fax:[302.5,305,252,208,312.5,291,297,302],fay:[497,498,498,497,497,497,497,497]},
  player_fish_cast:{src:'player/player_character_sheet_08.webp',fw:704,fh:704,cols:8,n:8,row0:0,mode:'once',ax:352,ay:677,scale:1,fax:[345,361,256,393,352,352,388.5,356],fay:[676,677,677,677,677,677,677,677]},
  player_fish_loop:{src:'player/player_character_sheet_08.webp',fw:704,fh:704,cols:8,n:8,row0:0,mode:'loop',ax:352,ay:677,scale:1,fax:[345,361,256,393,352,352,388.5,356],fay:[676,677,677,677,677,677,677,677]},
  // Foraging sequence measured on player_character_sheet_06.webp (5632x704 = 8 frames of 704x704).
  // Frame pivots are the bottom-centre of each frame's non-transparent alpha bounds.
  player_gather_berry:{src:'player/player_character_sheet_06.webp',fw:704,fh:704,cols:8,n:8,row0:0,mode:'once',fps:10,ax:352,ay:674,scale:1,faces:'right',fax:[369.5,355,328.5,333.5,328.5,336,358,369],fay:[674,674,674,674,674,674,674,674]},
  // Sword action sheet is a measured 8x2 grid: 16 frames of 512x512.
  player_attack_sword:{src:'player/player_character_sheet_07.webp',fw:512,fh:512,cols:8,n:16,row0:0,mode:'once',fps:16,ax:256,ay:504,scale:1,faces:'right',fax:[258.5,237,187.5,243.5,244,254.5,291.5,243.5,287.5,288,237,257,265.5,270,256.5,255.5],fay:[503,502,503,502,502,501,501,501,502,501,503,503,503,504,504,504]}
});
// NPC sheets: measured cell grids and per-frame alpha-foot pivots. Rows are exposed as raw row IDs.
Object.assign(PW_ATLAS.anims,{
  npc_sheet_01_row_00:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:0,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[93.7,99.3,120.0,131.6,75.5,34.9,46.3,66.8,89.0],fay:[162,162,162,162,162,162,162,162,162]},
  npc_sheet_01_row_01:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:1,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[109.5,121.3,119.4,129.2,49.0,34.0,46.2,59.0,88.6],fay:[163,164,159,159,162,160,163,164,163]},
  npc_sheet_01_row_02:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:2,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[104.6,123.5,118.2,130.2,38.1,34.7,46.8,62.6,82.4],fay:[163,163,161,158,163,161,162,162,162]},
  npc_sheet_01_row_03:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:3,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[89.5,104.5,120.3,131.2,102.2,34.0,41.8,53.3,68.4],fay:[162,163,161,158,162,161,159,162,162]},
  npc_sheet_01_row_04:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:4,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[109.5,100.4,120.2,132.5,99.5,33.5,44.8,65.7,87.0],fay:[162,163,162,141,163,141,163,163,163]},
  npc_sheet_01_row_05:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:5,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[98.8,109.4,126.3,132.6,44.8,35.7,47.2,57.6,81.6],fay:[162,161,161,159,163,162,160,162,164]},
  npc_sheet_01_row_06:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:6,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[84.1,104.4,118.9,132.4,143.6,34.0,47.3,42.1,63.1],fay:[161,161,161,161,162,159,160,162,161]},
  npc_sheet_01_row_07:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:7,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[94.0,104.0,120.3,131.2,161.7,37.3,48.2,44.8,57.8],fay:[162,161,162,158,162,159,158,163,162]},
  npc_sheet_01_row_08:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:8,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[93.9,108.4,119.2,131.1,8.2,84.0,84.0,84.0,84.0],fay:[162,162,162,162,162,168,168,168,168]},
  npc_sheet_01_row_09:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:9,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[96.4,110.7,118.2,130.5,7.5,84.0,84.0,84.0,84.0],fay:[162,162,161,161,162,168,168,168,168]},
  npc_sheet_01_row_10:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:10,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[92.6,113.8,126.5,133.0,0.0,84.0,84.0,84.0,84.0],fay:[164,164,164,109,163,168,168,168,168]},
  npc_sheet_01_row_11:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:11,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[89.8,106.7,120.5,131.5,6.5,84.0,84.0,84.0,84.0],fay:[161,162,161,161,160,168,168,168,168]},
  npc_sheet_01_row_12:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:12,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[99.2,113.7,121.2,132.3,8.2,84.0,84.0,84.0,84.0],fay:[161,161,160,160,161,168,168,168,168]},
  npc_sheet_01_row_13:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:13,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[95.8,117.1,128.4,156.1,1.4,84.0,84.0,84.0,84.0],fay:[163,163,163,163,163,168,168,168,168]},
  npc_sheet_01_row_14:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:14,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[87.6,103.4,119.3,131.8,8.8,84.0,84.0,84.0,84.0],fay:[161,161,160,160,159,168,168,168,168]},
  npc_sheet_01_row_15:{src:'npc/npc_character_sheet_01.webp',fw:168,fh:168,cols:9,n:9,row0:15,mode:'loop',fps:8,scale:168/64,ax:84,ay:168,fax:[94.5,109.1,119.0,131.0,131.4,35.5,47.5,56.9,73.3],fay:[162,162,162,162,105,162,162,162,162]},
  npc_sheet_02_row_00:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:0,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[99.6,98.2,97.1,75.8,78.0,78.5,77.3,77.3],fay:[172,172,172,171,171,171,171,171]},
  npc_sheet_02_row_01:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:1,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[84.0,84.7,84.0,91.5,90.2,85.1,84.3,84.3],fay:[170,170,170,168,168,170,170,170]},
  npc_sheet_02_row_02:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:2,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[98.3,101.8,97.8,97.8,99.7,100.7,98.3,97.2],fay:[170,170,170,170,170,170,170,170]},
  npc_sheet_02_row_03:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:3,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[90.0,84.1,87.1,86.4,90.3,81.3,89.5,87.3],fay:[170,170,170,170,170,170,170,169]},
  npc_sheet_02_row_04:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:4,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[94.3,97.4,96.7,81.6,84.8,78.2,88.1,81.7],fay:[172,172,172,172,171,172,171,172]},
  npc_sheet_02_row_05:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:5,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[88.1,90.5,89.4,84.7,84.2,88.8,90.6,90.1],fay:[170,170,169,168,168,169,170,170]},
  npc_sheet_02_row_06:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:6,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[76.0,78.0,77.0,77.0,76.6,78.6,76.9,77.3],fay:[169,169,169,169,169,169,169,169]},
  npc_sheet_02_row_07:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:7,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[74.5,75.2,74.5,74.3,75.1,75.5,75.3,75.0],fay:[173,173,173,173,174,173,174,173]},
  npc_sheet_02_row_08:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:8,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[104.0,104.0,104.0,103.7,88.0,88.0,88.0,88.0],fay:[172,172,172,172,176,176,176,176]},
  npc_sheet_02_row_09:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:9,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[103.8,103.8,103.7,103.2,88.0,88.0,88.0,88.0],fay:[172,172,172,172,176,176,176,176]},
  npc_sheet_02_row_10:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:10,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[85.6,85.7,85.6,85.3,88.0,88.0,88.0,88.0],fay:[170,170,170,170,176,176,176,176]},
  npc_sheet_02_row_11:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:11,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[87.8,88.6,88.6,88.4,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_02_row_12:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:12,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[92.8,94.2,94.1,93.9,88.0,88.0,88.0,88.0],fay:[170,171,171,171,176,176,176,176]},
  npc_sheet_02_row_13:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:13,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[88.3,88.5,89.1,88.1,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_02_row_14:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:14,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[74.6,75.1,74.9,74.6,88.0,88.0,88.0,88.0],fay:[172,172,172,172,176,176,176,176]},
  npc_sheet_02_row_15:{src:'npc/npc_character_sheet_02.webp',fw:176,fh:176,cols:8,n:8,row0:15,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[104.1,104.4,104.0,103.4,102.6,85.7,103.8,103.7],fay:[173,173,173,173,173,174,173,173]},
  npc_sheet_03_row_00:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:0,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[87.4,86.9,87.3,87.2,88.1,88.2,88.7,87.1],fay:[171,171,171,171,171,171,171,171]},
  npc_sheet_03_row_01:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:1,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[95.7,80.9,79.3,95.7,80.7,80.9,93.3,79.1],fay:[171,172,171,171,171,171,171,171]},
  npc_sheet_03_row_02:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:2,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[95.6,98.2,93.7,96.6,97.2,97.4,94.2,94.6],fay:[169,169,169,170,169,169,169,170]},
  npc_sheet_03_row_03:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:3,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[81.0,81.0,85.6,81.0,89.2,81.3,82.2,81.6],fay:[170,171,169,170,169,170,170,170]},
  npc_sheet_03_row_04:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:4,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[87.6,88.8,87.6,89.8,89.0,90.3,89.1,88.6],fay:[171,172,171,172,172,172,172,172]},
  npc_sheet_03_row_05:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:5,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[91.3,93.9,93.1,83.6,94.2,93.6,84.6,93.6],fay:[170,171,170,170,171,170,170,171]},
  npc_sheet_03_row_06:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:6,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[78.7,78.9,78.3,77.4,79.4,78.5,76.2,78.2],fay:[169,169,169,169,169,169,169,169]},
  npc_sheet_03_row_07:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:7,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[86.9,87.8,87.1,88.0,88.3,88.9,89.4,88.1],fay:[172,172,172,172,172,172,172,172]},
  npc_sheet_03_row_08:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:8,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[89.3,90.0,90.3,89.6,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_03_row_09:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:9,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[92.3,92.4,92.3,91.9,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_03_row_10:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:10,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[76.4,76.9,76.4,76.8,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_03_row_11:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:11,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[87.7,88.1,87.7,87.7,88.0,88.0,88.0,88.0],fay:[172,172,172,172,176,176,176,176]},
  npc_sheet_03_row_12:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:12,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[97.5,96.6,96.9,96.4,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_03_row_13:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:13,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[92.0,91.6,91.8,91.6,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_03_row_14:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:14,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[75.4,76.6,76.6,83.0,88.0,88.0,88.0,88.0],fay:[171,171,171,170,176,176,176,176]},
  npc_sheet_03_row_15:{src:'npc/npc_character_sheet_03.webp',fw:176,fh:176,cols:8,n:8,row0:15,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[86.9,86.8,87.3,87.4,87.8,87.3,88.3,87.9],fay:[172,172,172,172,172,172,172,172]},
  npc_sheet_04_row_00:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:0,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[107.2,107.0,108.0,108.0,107.3,108.0,108.3,108.0],fay:[207,207,207,207,207,207,207,207]},
  npc_sheet_04_row_01:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:1,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[104.8,104.2,105.9,105.2,105.4,105.6,104.9,105.0],fay:[207,207,207,207,207,207,207,207]},
  npc_sheet_04_row_02:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:2,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[92.2,114.8,103.4,92.6,113.2,93.9,107.0,95.2],fay:[202,202,203,202,202,202,204,202]},
  npc_sheet_04_row_03:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:3,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[103.0,103.0,104.0,103.8,103.7,103.8,104.3,103.7],fay:[207,207,207,207,207,207,207,207]},
  npc_sheet_04_row_04:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:4,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[102.8,103.0,104.0,103.7,103.2,104.0,104.5,103.2],fay:[207,207,207,207,207,207,207,207]},
  npc_sheet_04_row_05:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:5,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[105.4,101.8,101.0,98.4,99.5,93.4,101.1,89.8],fay:[202,203,203,203,203,204,203,204]},
  npc_sheet_04_row_06:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:6,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[108.0,107.8,108.5,108.7,104.0,104.0,104.0,104.0],fay:[207,207,207,207,208,208,208,208]},
  npc_sheet_04_row_07:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:7,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[106.8,106.8,107.8,107.8,104.0,104.0,104.0,104.0],fay:[207,207,207,207,208,208,208,208]},
  npc_sheet_04_row_08:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:8,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[103.0,103.5,105.3,104.3,104.0,104.0,104.0,104.0],fay:[202,202,202,202,208,208,208,208]},
  npc_sheet_04_row_09:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:9,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[101.5,101.5,102.6,102.1,104.0,104.0,104.0,104.0],fay:[207,207,207,207,208,208,208,208]},
  npc_sheet_04_row_10:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:10,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[105.2,104.8,106.2,105.8,104.0,104.0,104.0,104.0],fay:[207,207,207,207,208,208,208,208]},
  npc_sheet_04_row_11:{src:'npc/npc_character_sheet_04.webp',fw:208,fh:208,cols:8,n:8,row0:11,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[107.6,103.1,108.4,111.8,107.2,110.3,109.7,108.8],fay:[204,203,203,204,203,204,204,204]},
  npc_sheet_05_row_00:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:0,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[94.8,76.0,91.2,89.2,94.7,89.1,101.0,88.4],fay:[173,173,172,172,173,171,172,172]},
  npc_sheet_05_row_01:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:1,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[89.2,74.9,93.2,89.1,92.4,74.3,96.7,82.4],fay:[169,171,169,169,171,170,168,168]},
  npc_sheet_05_row_02:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:2,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[96.7,100.0,99.4,100.6,99.6,100.0,100.6,97.1],fay:[169,169,169,169,169,169,169,169]},
  npc_sheet_05_row_03:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:3,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[81.0,76.4,88.5,79.6,80.5,79.1,89.5,78.1],fay:[170,171,169,170,170,170,171,170]},
  npc_sheet_05_row_04:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:4,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[88.6,76.6,85.9,90.2,100.2,89.1,98.7,78.5],fay:[171,172,170,171,172,170,172,171]},
  npc_sheet_05_row_05:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:5,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[99.2,95.6,99.1,95.4,98.2,92.4,99.2,91.9],fay:[169,170,170,169,170,170,170,168]},
  npc_sheet_05_row_06:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:6,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[76.8,75.9,74.6,74.7,76.4,75.6,76.2,75.4],fay:[169,169,169,169,169,169,169,169]},
  npc_sheet_05_row_07:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:7,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[81.6,79.8,79.3,77.0,76.8,72.1,72.6,72.1],fay:[172,172,172,172,172,172,172,172]},
  npc_sheet_05_row_08:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:8,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[92.1,92.3,92.7,91.9,88.0,88.0,88.0,88.0],fay:[172,172,172,172,176,176,176,176]},
  npc_sheet_05_row_09:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:9,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[97.6,97.3,96.6,98.2,88.0,88.0,88.0,88.0],fay:[172,172,172,172,176,176,176,176]},
  npc_sheet_05_row_10:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:10,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[75.0,78.9,74.9,78.1,88.0,88.0,88.0,88.0],fay:[171,170,171,170,176,176,176,176]},
  npc_sheet_05_row_11:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:11,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[87.8,88.1,87.4,86.6,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_05_row_12:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:12,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[100.8,100.9,100.9,100.7,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_05_row_13:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:13,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[90.7,90.2,90.6,91.3,88.0,88.0,88.0,88.0],fay:[171,170,170,171,176,176,176,176]},
  npc_sheet_05_row_14:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:14,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[83.7,80.1,81.6,80.4,88.0,88.0,88.0,88.0],fay:[170,170,170,170,176,176,176,176]},
  npc_sheet_05_row_15:{src:'npc/npc_character_sheet_05.webp',fw:176,fh:176,cols:8,n:8,row0:15,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[91.4,90.5,91.6,91.2,93.2,91.4,93.2,92.1],fay:[173,173,173,173,173,173,173,173]},
  npc_sheet_06_row_00:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:0,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[88.1,87.4,87.9,86.4,87.2,88.9,89.8,88.3],fay:[172,172,172,172,172,172,172,172]},
  npc_sheet_06_row_01:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:1,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[81.5,80.8,81.8,82.5,87.0,85.1,82.7,80.8],fay:[172,172,172,172,172,172,172,172]},
  npc_sheet_06_row_02:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:2,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[93.4,93.6,91.9,91.7,91.8,94.2,94.2,92.4],fay:[169,169,169,169,169,169,169,169]},
  npc_sheet_06_row_03:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:3,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[98.6,94.7,98.2,97.9,97.4,98.1,98.2,98.1],fay:[173,173,173,172,173,172,173,172]},
  npc_sheet_06_row_04:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:4,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[89.3,91.5,91.2,89.5,92.8,93.1,92.9,90.7],fay:[172,172,172,172,172,172,172,172]},
  npc_sheet_06_row_05:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:5,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[77.8,80.4,83.2,78.4,82.2,80.4,80.8,79.8],fay:[171,171,171,171,170,170,170,170]},
  npc_sheet_06_row_06:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:6,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[81.7,82.4,80.2,79.2,82.3,82.1,83.3,81.6],fay:[169,169,169,169,169,169,169,169]},
  npc_sheet_06_row_07:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:7,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[87.7,87.9,88.1,87.4,88.0,88.8,88.9,88.8],fay:[173,173,173,173,173,173,173,173]},
  npc_sheet_06_row_08:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:8,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[87.5,88.2,86.8,87.9,88.0,88.0,88.0,88.0],fay:[172,171,172,171,176,176,176,176]},
  npc_sheet_06_row_09:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:9,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[94.5,96.2,96.0,97.9,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_06_row_10:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:10,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[81.9,82.1,83.7,82.4,88.0,88.0,88.0,88.0],fay:[171,171,171,171,176,176,176,176]},
  npc_sheet_06_row_11:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:11,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[87.5,87.5,87.3,87.2,88.0,88.0,88.0,88.0],fay:[172,172,172,172,176,176,176,176]},
  npc_sheet_06_row_12:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:12,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[93.1,93.2,92.8,92.4,88.0,88.0,88.0,88.0],fay:[173,173,173,173,176,176,176,176]},
  npc_sheet_06_row_13:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:13,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[91.0,90.5,89.5,88.9,88.0,88.0,88.0,88.0],fay:[172,172,172,173,176,176,176,176]},
  npc_sheet_06_row_14:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:14,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[85.9,77.4,77.0,77.4,88.0,88.0,88.0,88.0],fay:[170,171,171,171,176,176,176,176]},
  npc_sheet_06_row_15:{src:'npc/npc_character_sheet_06.webp',fw:176,fh:176,cols:8,n:8,row0:15,mode:'loop',fps:8,scale:176/64,ax:88,ay:176,fax:[85.4,84.5,86.0,85.9,86.5,85.8,87.0,87.5],fay:[172,172,172,172,172,172,172,172]},
  npc_sheet_07_row_00:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:0,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[97.0, 97.0, 97.5, 98.5, 98.0, 98.0, 98.5, 98.0],fay:[208, 208, 208, 208, 208, 208, 208, 208]},
  npc_sheet_07_row_01:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:1,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[98.5, 98.0, 99.5, 99.5, 99.0, 99.0, 99.0, 98.5],fay:[208, 208, 208, 208, 208, 208, 208, 208]},
  npc_sheet_07_row_02:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:2,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[106.0, 104.5, 105.5, 105.5, 105.5, 106.0, 106.0, 105.0],fay:[203, 203, 204, 203, 203, 203, 205, 203]},
  npc_sheet_07_row_03:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:3,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[104.0, 104.0, 105.0, 105.0, 105.0, 105.0, 105.0, 105.0],fay:[208, 208, 208, 208, 208, 208, 208, 208]},
  npc_sheet_07_row_04:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:4,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[108.5, 108.5, 109.5, 110.0, 109.0, 110.0, 110.0, 109.5],fay:[208, 208, 208, 208, 208, 208, 208, 208]},
  npc_sheet_07_row_05:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:5,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[110.0, 110.0, 110.5, 110.0, 110.5, 111.5, 111.0, 110.0],fay:[203, 204, 204, 204, 204, 204, 204, 204]},
  npc_sheet_07_row_06:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:6,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[97.5, 97.5, 98.0, 98.5, 104.0, 104.0, 104.0, 104.0],fay:[208, 208, 208, 208, 208, 208, 208, 208]},
  npc_sheet_07_row_07:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:7,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[98.5, 98.0, 98.5, 99.5, 104.0, 104.0, 104.0, 104.0],fay:[208, 208, 208, 208, 208, 208, 208, 208]},
  npc_sheet_07_row_08:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:8,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[104.0, 104.0, 105.0, 105.0, 104.0, 104.0, 104.0, 104.0],fay:[203, 203, 203, 202, 208, 208, 208, 208]},
  npc_sheet_07_row_09:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:9,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[110.5, 111.0, 112.0, 111.5, 104.0, 104.0, 104.0, 104.0],fay:[208, 208, 208, 208, 208, 208, 208, 208]},
  npc_sheet_07_row_10:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:10,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[109.0, 109.0, 110.0, 110.0, 104.0, 104.0, 104.0, 104.0],fay:[208, 208, 208, 208, 208, 208, 208, 208]},
  npc_sheet_07_row_11:{src:'npc/npc_character_sheet_07.webp',fw:208,fh:208,cols:8,n:8,row0:11,mode:'loop',fps:8,scale:208/64,ax:104,ay:208,fax:[99.0, 98.0, 99.0, 99.0, 99.0, 110.5, 99.0, 97.5],fay:[204, 204, 204, 205, 204, 205, 205, 205]},
});
// Semantic NPC aliases: source identities verified against the actual sheet previews.
// Sheet 01 = Bram (brown-haired forester, 9x16 @ 168px); sheet 03 = Clara (green-hat villager, 8x16 @ 176px);
// sheet 06 = Finn (orange-hat NPC, 8x16 @ 176px); sheet 07 = Elder Moss (white-haired elder, 8x12 @ 208px).
Object.assign(PW_ATLAS.anims,{
  // Elder Moss: white-haired elder. Sheets 04 and 07 are visually duplicated; use 07 consistently.
  moss_walk_down: PW_ATLAS.anims.npc_sheet_07_row_00,
  moss_walk_left: PW_ATLAS.anims.npc_sheet_07_row_01,
  moss_walk_up: PW_ATLAS.anims.npc_sheet_07_row_02,
  moss_walk_right: PW_ATLAS.anims.npc_sheet_07_row_03,
  moss_talk_down: PW_ATLAS.anims.npc_sheet_07_row_04,
  moss_talk_left: PW_ATLAS.anims.npc_sheet_07_row_05,
  moss_talk_up: PW_ATLAS.anims.npc_sheet_07_row_06,
  moss_talk_right: PW_ATLAS.anims.npc_sheet_07_row_07,
  moss_idle: PW_ATLAS.anims.npc_sheet_07_row_08,
  // Finn is the orange-hat character on sheet 06. The sheet has no fishing-rod pose;
  // fishing therefore uses a stable idle frame, not a fabricated fishing animation.
  npc_angler_finn_idle: PW_ATLAS.anims.npc_sheet_06_row_08,
  npc_angler_finn_walk: PW_ATLAS.anims.npc_sheet_06_row_00,
  npc_angler_finn_talk: PW_ATLAS.anims.npc_sheet_06_row_15,
  npc_angler_finn_fishing: PW_ATLAS.anims.npc_sheet_06_row_08,
  // Clara: green-hat villager on sheet 03.
  npc_female_idle_down: PW_ATLAS.anims.npc_sheet_03_row_08,
  npc_female_idle_left: PW_ATLAS.anims.npc_sheet_03_row_10,
  npc_female_idle_up: PW_ATLAS.anims.npc_sheet_03_row_12,
  npc_female_idle_right: PW_ATLAS.anims.npc_sheet_03_row_14,
  npc_female_walk_down: PW_ATLAS.anims.npc_sheet_03_row_00,
  npc_female_walk_left: PW_ATLAS.anims.npc_sheet_03_row_02,
  npc_female_walk_up: PW_ATLAS.anims.npc_sheet_03_row_04,
  npc_female_walk_right: PW_ATLAS.anims.npc_sheet_03_row_06,
  npc_female_talk_down: PW_ATLAS.anims.npc_sheet_03_row_09,
  npc_female_talk_left: PW_ATLAS.anims.npc_sheet_03_row_11,
  npc_female_talk_up: PW_ATLAS.anims.npc_sheet_03_row_13,
  npc_female_talk_right: PW_ATLAS.anims.npc_sheet_03_row_15,
  npc_female_run_down: PW_ATLAS.anims.npc_sheet_03_row_00,
  npc_female_run_left: PW_ATLAS.anims.npc_sheet_03_row_02,
  npc_female_run_up: PW_ATLAS.anims.npc_sheet_03_row_04,
  npc_female_run_right: PW_ATLAS.anims.npc_sheet_03_row_06,
  // Bram: brown-haired forester on sheet 01 (9 columns, 168px cells).
  npc_male_walk_down: PW_ATLAS.anims.npc_sheet_01_row_00,
  npc_male_walk_left: PW_ATLAS.anims.npc_sheet_01_row_01,
  npc_male_walk_up: PW_ATLAS.anims.npc_sheet_01_row_02,
  npc_male_walk_right: PW_ATLAS.anims.npc_sheet_01_row_03,
  npc_male_talk_down: PW_ATLAS.anims.npc_sheet_01_row_04,
  npc_male_talk_left: PW_ATLAS.anims.npc_sheet_01_row_05,
  npc_male_talk_up: PW_ATLAS.anims.npc_sheet_01_row_06,
  npc_male_talk_right: PW_ATLAS.anims.npc_sheet_01_row_07,
  npc_male_idle_down: PW_ATLAS.anims.npc_sheet_01_row_08,
  npc_male_idle_left: PW_ATLAS.anims.npc_sheet_01_row_09,
  npc_male_idle_up: PW_ATLAS.anims.npc_sheet_01_row_10,
  npc_male_idle_right: PW_ATLAS.anims.npc_sheet_01_row_11,
  npc_male_run_down: PW_ATLAS.anims.npc_sheet_01_row_00,
  npc_male_run_left: PW_ATLAS.anims.npc_sheet_01_row_01,
  npc_male_run_up: PW_ATLAS.anims.npc_sheet_01_row_02,
  npc_male_run_right: PW_ATLAS.anims.npc_sheet_01_row_03
});
// Explicit one-frame idle aliases: preserve each direction's own measured foot pivot.
for(const d of ['down','down_left','left','up_left','up','up_right','right','down_right']){
  const src=PW_ATLAS.anims['player_walk_'+d];
  if(src) PW_ATLAS.anims['player_idle_'+d]=Object.assign({},src,{n:1,mode:'loop',fps:1,
    fax:src.fax?[src.fax[0]]:undefined,fay:src.fay?[src.fay[0]]:undefined});
}
Object.assign(PW_ATLAS.stills,{
  terrain_ground_000:{src:'environment/ground_terrain_tiles.webp',sx:693,sy:29,sw:103,sh:81,w:103,h:81,ax:51.5,ay:34.8,scale:1},
  terrain_ground_001:{src:'environment/ground_terrain_tiles.webp',sx:805,sy:32,sw:104,sh:78,w:104,h:78,ax:52,ay:33.5,scale:1},
  terrain_ground_002:{src:'environment/ground_terrain_tiles.webp',sx:918,sy:34,sw:103,sh:77,w:103,h:77,ax:51.5,ay:33.1,scale:1},
  terrain_ground_003:{src:'environment/ground_terrain_tiles.webp',sx:243,sy:38,sw:103,sh:72,w:103,h:72,ax:51.5,ay:31.0,scale:1},
  terrain_ground_004:{src:'environment/ground_terrain_tiles.webp',sx:581,sy:38,sw:103,sh:72,w:103,h:72,ax:51.5,ay:31.0,scale:1},
  terrain_ground_005:{src:'environment/ground_terrain_tiles.webp',sx:1031,sy:38,sw:103,sh:73,w:103,h:73,ax:51.5,ay:31.4,scale:1},
  terrain_ground_006:{src:'environment/ground_terrain_tiles.webp',sx:18,sy:39,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_007:{src:'environment/ground_terrain_tiles.webp',sx:131,sy:39,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_008:{src:'environment/ground_terrain_tiles.webp',sx:355,sy:39,sw:104,sh:71,w:104,h:71,ax:52,ay:30.5,scale:1},
  terrain_ground_009:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:39,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_010:{src:'environment/ground_terrain_tiles.webp',sx:693,sy:120,sw:103,sh:80,w:103,h:80,ax:51.5,ay:34.4,scale:1},
  terrain_ground_011:{src:'environment/ground_terrain_tiles.webp',sx:806,sy:123,sw:103,sh:77,w:103,h:77,ax:51.5,ay:33.1,scale:1},
  terrain_ground_012:{src:'environment/ground_terrain_tiles.webp',sx:919,sy:124,sw:101,sh:76,w:101,h:76,ax:50.5,ay:32.7,scale:1},
  terrain_ground_013:{src:'environment/ground_terrain_tiles.webp',sx:1032,sy:128,sw:101,sh:72,w:101,h:72,ax:50.5,ay:31.0,scale:1},
  terrain_ground_014:{src:'environment/ground_terrain_tiles.webp',sx:19,sy:129,sw:101,sh:71,w:101,h:71,ax:50.5,ay:30.5,scale:1},
  terrain_ground_015:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:129,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_016:{src:'environment/ground_terrain_tiles.webp',sx:582,sy:129,sw:101,sh:71,w:101,h:71,ax:50.5,ay:30.5,scale:1},
  terrain_ground_017:{src:'environment/ground_terrain_tiles.webp',sx:132,sy:130,sw:101,sh:70,w:101,h:70,ax:50.5,ay:30.1,scale:1},
  terrain_ground_018:{src:'environment/ground_terrain_tiles.webp',sx:243,sy:130,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_019:{src:'environment/ground_terrain_tiles.webp',sx:356,sy:131,sw:102,sh:69,w:102,h:69,ax:51,ay:29.7,scale:1},
  terrain_ground_020:{src:'environment/ground_terrain_tiles.webp',sx:693,sy:210,sw:103,sh:82,w:103,h:82,ax:51.5,ay:35.3,scale:1},
  terrain_ground_021:{src:'environment/ground_terrain_tiles.webp',sx:805,sy:213,sw:104,sh:79,w:104,h:79,ax:52,ay:34.0,scale:1},
  terrain_ground_022:{src:'environment/ground_terrain_tiles.webp',sx:918,sy:214,sw:103,sh:78,w:103,h:78,ax:51.5,ay:33.5,scale:1},
  terrain_ground_023:{src:'environment/ground_terrain_tiles.webp',sx:18,sy:218,sw:103,sh:73,w:103,h:73,ax:51.5,ay:31.4,scale:1},
  terrain_ground_024:{src:'environment/ground_terrain_tiles.webp',sx:1031,sy:218,sw:103,sh:73,w:103,h:73,ax:51.5,ay:31.4,scale:1},
  terrain_ground_025:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:219,sw:103,sh:72,w:103,h:72,ax:51.5,ay:31.0,scale:1},
  terrain_ground_026:{src:'environment/ground_terrain_tiles.webp',sx:581,sy:219,sw:103,sh:72,w:103,h:72,ax:51.5,ay:31.0,scale:1},
  terrain_ground_027:{src:'environment/ground_terrain_tiles.webp',sx:131,sy:220,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_028:{src:'environment/ground_terrain_tiles.webp',sx:243,sy:220,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_029:{src:'environment/ground_terrain_tiles.webp',sx:355,sy:220,sw:104,sh:71,w:104,h:71,ax:52,ay:30.5,scale:1},
  terrain_ground_030:{src:'environment/ground_terrain_tiles.webp',sx:693,sy:303,sw:103,sh:79,w:103,h:79,ax:51.5,ay:34.0,scale:1},
  terrain_ground_031:{src:'environment/ground_terrain_tiles.webp',sx:806,sy:306,sw:103,sh:76,w:103,h:76,ax:51.5,ay:32.7,scale:1},
  terrain_ground_032:{src:'environment/ground_terrain_tiles.webp',sx:918,sy:307,sw:103,sh:75,w:103,h:75,ax:51.5,ay:32.2,scale:1},
  terrain_ground_033:{src:'environment/ground_terrain_tiles.webp',sx:130,sy:311,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_ground_034:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:311,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_ground_035:{src:'environment/ground_terrain_tiles.webp',sx:18,sy:312,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_ground_036:{src:'environment/ground_terrain_tiles.webp',sx:243,sy:312,sw:104,sh:69,w:104,h:69,ax:52,ay:29.7,scale:1},
  terrain_ground_037:{src:'environment/ground_terrain_tiles.webp',sx:355,sy:312,sw:103,sh:69,w:103,h:69,ax:51.5,ay:29.7,scale:1},
  terrain_ground_038:{src:'environment/ground_terrain_tiles.webp',sx:581,sy:312,sw:102,sh:69,w:102,h:69,ax:51,ay:29.7,scale:1},
  terrain_ground_039:{src:'environment/ground_terrain_tiles.webp',sx:1031,sy:312,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_ground_040:{src:'environment/ground_terrain_tiles.webp',sx:693,sy:392,sw:104,sh:81,w:104,h:81,ax:52,ay:34.8,scale:1},
  terrain_ground_041:{src:'environment/ground_terrain_tiles.webp',sx:805,sy:396,sw:105,sh:77,w:105,h:77,ax:52.5,ay:33.1,scale:1},
  terrain_ground_042:{src:'environment/ground_terrain_tiles.webp',sx:918,sy:396,sw:103,sh:77,w:103,h:77,ax:51.5,ay:33.1,scale:1},
  terrain_ground_043:{src:'environment/ground_terrain_tiles.webp',sx:17,sy:401,sw:104,sh:72,w:104,h:72,ax:52,ay:31.0,scale:1},
  terrain_ground_044:{src:'environment/ground_terrain_tiles.webp',sx:243,sy:401,sw:104,sh:72,w:104,h:72,ax:52,ay:31.0,scale:1},
  terrain_ground_045:{src:'environment/ground_terrain_tiles.webp',sx:355,sy:401,sw:104,sh:72,w:104,h:72,ax:52,ay:31.0,scale:1},
  terrain_ground_046:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:401,sw:103,sh:72,w:103,h:72,ax:51.5,ay:31.0,scale:1},
  terrain_ground_047:{src:'environment/ground_terrain_tiles.webp',sx:581,sy:401,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_048:{src:'environment/ground_terrain_tiles.webp',sx:1031,sy:401,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_049:{src:'environment/ground_terrain_tiles.webp',sx:130,sy:402,sw:104,sh:71,w:104,h:71,ax:52,ay:30.5,scale:1},
  terrain_ground_050:{src:'environment/ground_terrain_tiles.webp',sx:694,sy:482,sw:102,sh:81,w:102,h:81,ax:51,ay:34.8,scale:1},
  terrain_ground_051:{src:'environment/ground_terrain_tiles.webp',sx:806,sy:486,sw:103,sh:77,w:103,h:77,ax:51.5,ay:33.1,scale:1},
  terrain_ground_052:{src:'environment/ground_terrain_tiles.webp',sx:918,sy:487,sw:103,sh:76,w:103,h:76,ax:51.5,ay:32.7,scale:1},
  terrain_ground_053:{src:'environment/ground_terrain_tiles.webp',sx:18,sy:492,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_ground_054:{src:'environment/ground_terrain_tiles.webp',sx:1031,sy:492,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_055:{src:'environment/ground_terrain_tiles.webp',sx:131,sy:493,sw:102,sh:69,w:102,h:69,ax:51,ay:29.7,scale:1},
  terrain_ground_056:{src:'environment/ground_terrain_tiles.webp',sx:244,sy:493,sw:101,sh:70,w:101,h:70,ax:50.5,ay:30.1,scale:1},
  terrain_ground_057:{src:'environment/ground_terrain_tiles.webp',sx:356,sy:493,sw:102,sh:69,w:102,h:69,ax:51,ay:29.7,scale:1},
  terrain_ground_058:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:493,sw:103,sh:69,w:103,h:69,ax:51.5,ay:29.7,scale:1},
  terrain_ground_059:{src:'environment/ground_terrain_tiles.webp',sx:582,sy:493,sw:101,sh:69,w:101,h:69,ax:50.5,ay:29.7,scale:1},
  terrain_ground_060:{src:'environment/ground_terrain_tiles.webp',sx:693,sy:574,sw:103,sh:79,w:103,h:79,ax:51.5,ay:34.0,scale:1},
  terrain_ground_061:{src:'environment/ground_terrain_tiles.webp',sx:806,sy:577,sw:103,sh:76,w:103,h:76,ax:51.5,ay:32.7,scale:1},
  terrain_ground_062:{src:'environment/ground_terrain_tiles.webp',sx:918,sy:577,sw:102,sh:76,w:102,h:76,ax:51,ay:32.7,scale:1},
  terrain_ground_063:{src:'environment/ground_terrain_tiles.webp',sx:18,sy:583,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_064:{src:'environment/ground_terrain_tiles.webp',sx:244,sy:583,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_065:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:583,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_066:{src:'environment/ground_terrain_tiles.webp',sx:581,sy:583,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_067:{src:'environment/ground_terrain_tiles.webp',sx:1031,sy:583,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_068:{src:'environment/ground_terrain_tiles.webp',sx:131,sy:584,sw:102,sh:69,w:102,h:69,ax:51,ay:29.7,scale:1},
  terrain_ground_069:{src:'environment/ground_terrain_tiles.webp',sx:356,sy:584,sw:102,sh:69,w:102,h:69,ax:51,ay:29.7,scale:1},
  terrain_ground_070:{src:'environment/ground_terrain_tiles.webp',sx:693,sy:663,sw:103,sh:80,w:103,h:80,ax:51.5,ay:34.4,scale:1},
  terrain_ground_071:{src:'environment/ground_terrain_tiles.webp',sx:806,sy:668,sw:102,sh:75,w:102,h:75,ax:51,ay:32.2,scale:1},
  terrain_ground_072:{src:'environment/ground_terrain_tiles.webp',sx:918,sy:668,sw:104,sh:75,w:104,h:75,ax:52,ay:32.2,scale:1},
  terrain_ground_073:{src:'environment/ground_terrain_tiles.webp',sx:18,sy:673,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_ground_074:{src:'environment/ground_terrain_tiles.webp',sx:131,sy:673,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_075:{src:'environment/ground_terrain_tiles.webp',sx:243,sy:673,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_ground_076:{src:'environment/ground_terrain_tiles.webp',sx:356,sy:673,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_077:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:673,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_ground_078:{src:'environment/ground_terrain_tiles.webp',sx:1032,sy:673,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_ground_079:{src:'environment/ground_terrain_tiles.webp',sx:580,sy:674,sw:104,sh:69,w:104,h:69,ax:52,ay:29.7,scale:1},
  terrain_ground_080:{src:'environment/ground_terrain_tiles.webp',sx:693,sy:753,sw:103,sh:81,w:103,h:81,ax:51.5,ay:34.8,scale:1},
  terrain_ground_081:{src:'environment/ground_terrain_tiles.webp',sx:806,sy:758,sw:103,sh:77,w:103,h:77,ax:51.5,ay:33.1,scale:1},
  terrain_ground_082:{src:'environment/ground_terrain_tiles.webp',sx:918,sy:758,sw:104,sh:76,w:104,h:76,ax:52,ay:32.7,scale:1},
  terrain_ground_083:{src:'environment/ground_terrain_tiles.webp',sx:18,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_ground_084:{src:'environment/ground_terrain_tiles.webp',sx:131,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_ground_085:{src:'environment/ground_terrain_tiles.webp',sx:356,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_ground_086:{src:'environment/ground_terrain_tiles.webp',sx:468,sy:763,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_087:{src:'environment/ground_terrain_tiles.webp',sx:581,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_ground_088:{src:'environment/ground_terrain_tiles.webp',sx:1031,sy:763,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_ground_089:{src:'environment/ground_terrain_tiles.webp',sx:243,sy:764,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_000:{src:'environment/water_terrain_tiles.webp',sx:130,sy:38,sw:103,sh:72,w:103,h:72,ax:51.5,ay:31.0,scale:1},
  terrain_water_001:{src:'environment/water_terrain_tiles.webp',sx:18,sy:39,sw:103,sh:72,w:103,h:72,ax:51.5,ay:31.0,scale:1},
  terrain_water_002:{src:'environment/water_terrain_tiles.webp',sx:243,sy:39,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_003:{src:'environment/water_terrain_tiles.webp',sx:355,sy:39,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_004:{src:'environment/water_terrain_tiles.webp',sx:468,sy:39,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_005:{src:'environment/water_terrain_tiles.webp',sx:581,sy:39,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_006:{src:'environment/water_terrain_tiles.webp',sx:693,sy:39,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_007:{src:'environment/water_terrain_tiles.webp',sx:806,sy:39,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_008:{src:'environment/water_terrain_tiles.webp',sx:18,sy:129,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_009:{src:'environment/water_terrain_tiles.webp',sx:131,sy:129,sw:101,sh:71,w:101,h:71,ax:50.5,ay:30.5,scale:1},
  terrain_water_010:{src:'environment/water_terrain_tiles.webp',sx:243,sy:129,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_011:{src:'environment/water_terrain_tiles.webp',sx:355,sy:130,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_012:{src:'environment/water_terrain_tiles.webp',sx:469,sy:130,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_013:{src:'environment/water_terrain_tiles.webp',sx:581,sy:130,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_014:{src:'environment/water_terrain_tiles.webp',sx:693,sy:130,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_015:{src:'environment/water_terrain_tiles.webp',sx:806,sy:130,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_016:{src:'environment/water_terrain_tiles.webp',sx:131,sy:221,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_017:{src:'environment/water_terrain_tiles.webp',sx:355,sy:221,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_018:{src:'environment/water_terrain_tiles.webp',sx:468,sy:221,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_019:{src:'environment/water_terrain_tiles.webp',sx:581,sy:221,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_020:{src:'environment/water_terrain_tiles.webp',sx:693,sy:221,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_021:{src:'environment/water_terrain_tiles.webp',sx:805,sy:221,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_022:{src:'environment/water_terrain_tiles.webp',sx:18,sy:222,sw:102,sh:69,w:102,h:69,ax:51,ay:29.7,scale:1},
  terrain_water_023:{src:'environment/water_terrain_tiles.webp',sx:243,sy:222,sw:103,sh:69,w:103,h:69,ax:51.5,ay:29.7,scale:1},
  terrain_water_024:{src:'environment/water_terrain_tiles.webp',sx:18,sy:311,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_025:{src:'environment/water_terrain_tiles.webp',sx:243,sy:311,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_026:{src:'environment/water_terrain_tiles.webp',sx:355,sy:311,sw:104,sh:71,w:104,h:71,ax:52,ay:30.5,scale:1},
  terrain_water_027:{src:'environment/water_terrain_tiles.webp',sx:693,sy:311,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_028:{src:'environment/water_terrain_tiles.webp',sx:131,sy:312,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_029:{src:'environment/water_terrain_tiles.webp',sx:468,sy:312,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_030:{src:'environment/water_terrain_tiles.webp',sx:580,sy:312,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_031:{src:'environment/water_terrain_tiles.webp',sx:805,sy:312,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_032:{src:'environment/water_terrain_tiles.webp',sx:918,sy:398,sw:102,sh:74,w:102,h:74,ax:51,ay:31.8,scale:1},
  terrain_water_033:{src:'environment/water_terrain_tiles.webp',sx:1031,sy:398,sw:103,sh:74,w:103,h:74,ax:51.5,ay:31.8,scale:1},
  terrain_water_034:{src:'environment/water_terrain_tiles.webp',sx:18,sy:399,sw:102,sh:73,w:102,h:73,ax:51,ay:31.4,scale:1},
  terrain_water_035:{src:'environment/water_terrain_tiles.webp',sx:355,sy:399,sw:103,sh:73,w:103,h:73,ax:51.5,ay:31.4,scale:1},
  terrain_water_036:{src:'environment/water_terrain_tiles.webp',sx:468,sy:399,sw:102,sh:73,w:102,h:73,ax:51,ay:31.4,scale:1},
  terrain_water_037:{src:'environment/water_terrain_tiles.webp',sx:581,sy:399,sw:102,sh:73,w:102,h:73,ax:51,ay:31.4,scale:1},
  terrain_water_038:{src:'environment/water_terrain_tiles.webp',sx:693,sy:399,sw:102,sh:73,w:102,h:73,ax:51,ay:31.4,scale:1},
  terrain_water_039:{src:'environment/water_terrain_tiles.webp',sx:806,sy:399,sw:102,sh:73,w:102,h:73,ax:51,ay:31.4,scale:1},
  terrain_water_040:{src:'environment/water_terrain_tiles.webp',sx:131,sy:402,sw:101,sh:70,w:101,h:70,ax:50.5,ay:30.1,scale:1},
  terrain_water_041:{src:'environment/water_terrain_tiles.webp',sx:243,sy:402,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_042:{src:'environment/water_terrain_tiles.webp',sx:18,sy:491,sw:103,sh:72,w:103,h:72,ax:51.5,ay:31.0,scale:1},
  terrain_water_043:{src:'environment/water_terrain_tiles.webp',sx:131,sy:491,sw:102,sh:72,w:102,h:72,ax:51,ay:31.0,scale:1},
  terrain_water_044:{src:'environment/water_terrain_tiles.webp',sx:243,sy:491,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_045:{src:'environment/water_terrain_tiles.webp',sx:356,sy:491,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_046:{src:'environment/water_terrain_tiles.webp',sx:468,sy:491,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_047:{src:'environment/water_terrain_tiles.webp',sx:581,sy:491,sw:102,sh:72,w:102,h:72,ax:51,ay:31.0,scale:1},
  terrain_water_048:{src:'environment/water_terrain_tiles.webp',sx:693,sy:491,sw:102,sh:72,w:102,h:72,ax:51,ay:31.0,scale:1},
  terrain_water_049:{src:'environment/water_terrain_tiles.webp',sx:805,sy:491,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_050:{src:'environment/water_terrain_tiles.webp',sx:918,sy:491,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_051:{src:'environment/water_terrain_tiles.webp',sx:1031,sy:491,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_052:{src:'environment/water_terrain_tiles.webp',sx:243,sy:582,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_053:{src:'environment/water_terrain_tiles.webp',sx:18,sy:583,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_054:{src:'environment/water_terrain_tiles.webp',sx:130,sy:583,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_055:{src:'environment/water_terrain_tiles.webp',sx:355,sy:583,sw:104,sh:70,w:104,h:70,ax:52,ay:30.1,scale:1},
  terrain_water_056:{src:'environment/water_terrain_tiles.webp',sx:468,sy:583,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_057:{src:'environment/water_terrain_tiles.webp',sx:581,sy:583,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1},
  terrain_water_058:{src:'environment/water_terrain_tiles.webp',sx:693,sy:583,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_059:{src:'environment/water_terrain_tiles.webp',sx:805,sy:583,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_060:{src:'environment/water_terrain_tiles.webp',sx:918,sy:583,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_061:{src:'environment/water_terrain_tiles.webp',sx:1031,sy:584,sw:102,sh:69,w:102,h:69,ax:51,ay:29.7,scale:1},
  terrain_water_062:{src:'environment/water_terrain_tiles.webp',sx:18,sy:665,sw:102,sh:78,w:102,h:78,ax:51,ay:33.5,scale:1},
  terrain_water_063:{src:'environment/water_terrain_tiles.webp',sx:243,sy:665,sw:102,sh:78,w:102,h:78,ax:51,ay:33.5,scale:1},
  terrain_water_064:{src:'environment/water_terrain_tiles.webp',sx:468,sy:665,sw:102,sh:78,w:102,h:78,ax:51,ay:33.5,scale:1},
  terrain_water_065:{src:'environment/water_terrain_tiles.webp',sx:581,sy:665,sw:102,sh:78,w:102,h:78,ax:51,ay:33.5,scale:1},
  terrain_water_066:{src:'environment/water_terrain_tiles.webp',sx:806,sy:665,sw:102,sh:78,w:102,h:78,ax:51,ay:33.5,scale:1},
  terrain_water_067:{src:'environment/water_terrain_tiles.webp',sx:131,sy:666,sw:102,sh:77,w:102,h:77,ax:51,ay:33.1,scale:1},
  terrain_water_068:{src:'environment/water_terrain_tiles.webp',sx:356,sy:666,sw:101,sh:77,w:101,h:77,ax:50.5,ay:33.1,scale:1},
  terrain_water_069:{src:'environment/water_terrain_tiles.webp',sx:693,sy:666,sw:103,sh:77,w:103,h:77,ax:51.5,ay:33.1,scale:1},
  terrain_water_070:{src:'environment/water_terrain_tiles.webp',sx:918,sy:667,sw:102,sh:76,w:102,h:76,ax:51,ay:32.7,scale:1},
  terrain_water_071:{src:'environment/water_terrain_tiles.webp',sx:1031,sy:667,sw:102,sh:76,w:102,h:76,ax:51,ay:32.7,scale:1},
  terrain_water_072:{src:'environment/water_terrain_tiles.webp',sx:243,sy:752,sw:102,sh:82,w:102,h:82,ax:51,ay:35.3,scale:1},
  terrain_water_073:{src:'environment/water_terrain_tiles.webp',sx:131,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_074:{src:'environment/water_terrain_tiles.webp',sx:356,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_075:{src:'environment/water_terrain_tiles.webp',sx:468,sy:763,sw:103,sh:71,w:103,h:71,ax:51.5,ay:30.5,scale:1},
  terrain_water_076:{src:'environment/water_terrain_tiles.webp',sx:581,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_077:{src:'environment/water_terrain_tiles.webp',sx:918,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_078:{src:'environment/water_terrain_tiles.webp',sx:1031,sy:763,sw:102,sh:71,w:102,h:71,ax:51,ay:30.5,scale:1},
  terrain_water_079:{src:'environment/water_terrain_tiles.webp',sx:18,sy:764,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_080:{src:'environment/water_terrain_tiles.webp',sx:693,sy:764,sw:103,sh:70,w:103,h:70,ax:51.5,ay:30.1,scale:1},
  terrain_water_081:{src:'environment/water_terrain_tiles.webp',sx:806,sy:764,sw:102,sh:70,w:102,h:70,ax:51,ay:30.1,scale:1}
});

// Resource nodes: source crops measured from alpha-connected components (alpha > 32).
Object.assign(PW_ATLAS.stills,{
  ore_stone_stage_0:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:304,sy:28,sw:120,sh:99,w:120,h:99,ax:60,ay:99,scale:1},
  ore_stone_stage_1:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:511,sy:33,sw:126,sh:94,w:126,h:94,ax:63,ay:94,scale:1},
  ore_stone_stage_2:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:713,sy:54,sw:126,sh:70,w:126,h:70,ax:63,ay:70,scale:1},
  ore_stone_stage_3:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:937,sy:56,sw:87,sh:65,w:87,h:65,ax:43.5,ay:65,scale:1},
  ore_coal_stage_0:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:304,sy:149,sw:120,sh:99,w:120,h:99,ax:60,ay:99,scale:1},
  ore_coal_stage_1:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:511,sy:154,sw:126,sh:94,w:126,h:94,ax:63,ay:94,scale:1},
  ore_coal_stage_2:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:713,sy:174,sw:126,sh:70,w:126,h:70,ax:63,ay:70,scale:1},
  ore_coal_stage_3:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:937,sy:177,sw:87,sh:64,w:87,h:64,ax:43.5,ay:64,scale:1},
  ore_copper_stage_0:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:304,sy:270,sw:120,sh:99,w:120,h:99,ax:60,ay:99,scale:1},
  ore_copper_stage_1:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:511,sy:275,sw:126,sh:94,w:126,h:94,ax:63,ay:94,scale:1},
  ore_copper_stage_2:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:713,sy:295,sw:126,sh:71,w:126,h:71,ax:63,ay:71,scale:1},
  ore_copper_stage_3:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:937,sy:298,sw:87,sh:65,w:87,h:65,ax:43.5,ay:65,scale:1},
  ore_iron_stage_0:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:304,sy:390,sw:121,sh:99,w:121,h:99,ax:60.5,ay:99,scale:1},
  ore_iron_stage_1:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:511,sy:396,sw:126,sh:94,w:126,h:94,ax:63,ay:94,scale:1},
  ore_iron_stage_2:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:713,sy:416,sw:126,sh:71,w:126,h:71,ax:63,ay:71,scale:1},
  ore_iron_stage_3:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:937,sy:418,sw:87,sh:65,w:87,h:65,ax:43.5,ay:65,scale:1},
  ore_gold_stage_0:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:304,sy:510,sw:121,sh:100,w:121,h:100,ax:60.5,ay:100,scale:1},
  ore_gold_stage_1:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:511,sy:516,sw:127,sh:99,w:127,h:99,ax:63.5,ay:99,scale:1},
  ore_gold_stage_2:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:713,sy:536,sw:127,sh:71,w:127,h:71,ax:63.5,ay:71,scale:1},
  ore_gold_stage_3:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:937,sy:539,sw:87,sh:65,w:87,h:65,ax:43.5,ay:65,scale:1},
  ore_crystal_stage_0:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:309,sy:626,sw:109,sh:110,w:109,h:110,ax:54.5,ay:110,scale:1},
  ore_crystal_stage_1:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:516,sy:629,sw:121,sh:111,w:121,h:111,ax:60.5,ay:111,scale:1},
  ore_crystal_stage_2:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:713,sy:659,sw:127,sh:72,w:127,h:72,ax:63.5,ay:72,scale:1},
  ore_crystal_stage_3:{src:'resources/rock_ore_and_crystal_sheet.webp',sx:939,sy:655,sw:82,sh:74,w:82,h:74,ax:41,ay:74,scale:1},
  bush_berry_depleted:{src:'environment/tree_top_variants_sheet.webp',sx:346,sy:452,sw:147,sh:146,w:147,h:146,ax:73.5,ay:146,scale:1.05}
});
// Berry bush: actual berry-bearing tree-top strip (8 columns, 168px cell width).
// Opaque bounds are y=161..307 and per-frame x bounds are measured from alpha components.
PW_ATLAS.anims.bush_berry_sway={src:'environment/tree_top_variants_sheet.webp',fw:168,fh:378,cols:8,n:8,row0:0,mode:'loop',fps:5,scale:1.45,ax:84,ay:307,fax:[83.5,83.5,83.5,83.5,84,84,83,83],fay:[307,307,307,307,307,307,307,307]};

// Static flora crops measured from alpha bounds on plant_and_shrub_variants_sheet.webp.
Object.assign(PW_ATLAS.stills,{
  flora_fern_small:{src:'environment/plant_and_shrub_variants_sheet.webp',sx:92,sy:49,sw:52,sh:64,w:52,h:64,ax:26,ay:64,scale:1},
  flora_fern_large:{src:'environment/plant_and_shrub_variants_sheet.webp',sx:290,sy:19,sw:95,sh:97,w:95,h:97,ax:47.5,ay:97,scale:1},
  flora_yellow_flower:{src:'environment/plant_and_shrub_variants_sheet.webp',sx:290,sy:138,sw:95,sh:106,w:95,h:106,ax:47.5,ay:106,scale:1},
  flora_purple_flower:{src:'environment/plant_and_shrub_variants_sheet.webp',sx:512,sy:137,sw:96,sh:107,w:96,h:107,ax:48,ay:107,scale:1},
  flora_wildflowers:{src:'environment/plant_and_shrub_variants_sheet.webp',sx:291,sy:268,sw:95,sh:99,w:95,h:99,ax:47.5,ay:99,scale:1},
  flora_mushroom_red:{src:'environment/plant_and_shrub_variants_sheet.webp',sx:739,sy:390,sw:91,sh:103,w:91,h:103,ax:45.5,ay:103,scale:1},
  flora_mushroom_brown:{src:'environment/plant_and_shrub_variants_sheet.webp',sx:739,sy:517,sw:90,sh:100,w:90,h:100,ax:45,ay:100,scale:1},
  flora_mushroom_glow:{src:'environment/plant_and_shrub_variants_sheet.webp',sx:736,sy:636,sw:97,sh:105,w:97,h:105,ax:48.5,ay:105,scale:1}
});

PW_ATLAS.sheets=Array.from(new Set([...(PW_ATLAS.sheets||[]),'player/player_character_sheet_04.webp','player/player_character_sheet_02.webp','player/player_character_sheet_08.webp','player/player_character_sheet_09.webp','environment/ground_terrain_tiles.webp','environment/water_terrain_tiles.webp','npc/npc_character_sheet_01.webp','npc/npc_character_sheet_02.webp','npc/npc_character_sheet_03.webp','npc/npc_character_sheet_04.webp','npc/npc_character_sheet_05.webp','npc/npc_character_sheet_06.webp','npc/npc_character_sheet_07.webp','environment/plant_and_shrub_variants_sheet.webp','environment/tree_top_variants_sheet.webp','environment/conifer_tree_sheet.webp','environment/broadleaf_tree_canopy_sheet.webp','environment/deciduous_tree_sheet.webp','environment/glowing_tree_and_foliage_sheet.webp','resources/rock_ore_and_crystal_sheet.webp']));

// Ground/water families selected by visible material bands in the source sheets.
PW_ATLAS.terrain={
 grass:['terrain_ground_000','terrain_ground_001','terrain_ground_002','terrain_ground_003','terrain_ground_004','terrain_ground_005','terrain_ground_006','terrain_ground_007','terrain_ground_008','terrain_ground_009','terrain_ground_010','terrain_ground_011','terrain_ground_012','terrain_ground_013','terrain_ground_014','terrain_ground_015','terrain_ground_016','terrain_ground_017','terrain_ground_018','terrain_ground_019','terrain_ground_080','terrain_ground_081','terrain_ground_082','terrain_ground_083','terrain_ground_084','terrain_ground_085','terrain_ground_086','terrain_ground_087','terrain_ground_088','terrain_ground_089'],
 grass2:['terrain_ground_010','terrain_ground_011','terrain_ground_012','terrain_ground_013','terrain_ground_014','terrain_ground_015','terrain_ground_016','terrain_ground_017','terrain_ground_018','terrain_ground_019','terrain_ground_080','terrain_ground_081','terrain_ground_082','terrain_ground_083','terrain_ground_084','terrain_ground_085','terrain_ground_086','terrain_ground_087','terrain_ground_088','terrain_ground_089'],
 dirt:['terrain_ground_030','terrain_ground_031','terrain_ground_032','terrain_ground_033','terrain_ground_034','terrain_ground_035','terrain_ground_036','terrain_ground_037','terrain_ground_038','terrain_ground_039','terrain_ground_040','terrain_ground_041','terrain_ground_042','terrain_ground_043','terrain_ground_044','terrain_ground_045','terrain_ground_046','terrain_ground_047','terrain_ground_048','terrain_ground_049','terrain_ground_060','terrain_ground_061','terrain_ground_062','terrain_ground_063','terrain_ground_064','terrain_ground_065','terrain_ground_066','terrain_ground_067','terrain_ground_068','terrain_ground_069','terrain_ground_070','terrain_ground_071','terrain_ground_072','terrain_ground_073','terrain_ground_074','terrain_ground_075','terrain_ground_076','terrain_ground_077','terrain_ground_078','terrain_ground_079'],
 stone:['terrain_ground_050','terrain_ground_051','terrain_ground_052','terrain_ground_053','terrain_ground_054','terrain_ground_055','terrain_ground_056','terrain_ground_057','terrain_ground_058','terrain_ground_059'],
 water:['terrain_water_000','terrain_water_001','terrain_water_002','terrain_water_003','terrain_water_004','terrain_water_005','terrain_water_006','terrain_water_007','terrain_water_008','terrain_water_009','terrain_water_010','terrain_water_011','terrain_water_012','terrain_water_013','terrain_water_014','terrain_water_015','terrain_water_016','terrain_water_017','terrain_water_018','terrain_water_019','terrain_water_020','terrain_water_021','terrain_water_022','terrain_water_023','terrain_water_024','terrain_water_025','terrain_water_026','terrain_water_027','terrain_water_028','terrain_water_029','terrain_water_030','terrain_water_031']
};
})();

/* V3.1 measured fauna atlas: each frame is cropped from its actual alpha bounds. */
(function(){
const A=window.PW_ATLAS=window.PW_ATLAS||{stills:{},anims:{}};
Object.assign(A.anims,{"animal_deer_walk":{"src":"animals/deer_sprite_sheet.webp","fw":1,"fh":1,"cols":1,"n":32,"frames":[[54,2,226,303,113.0,303],[390,2,228,303,114.0,303],[726,6,228,299,114.0,299],[1061,1,228,304,114.0,304],[42,324,252,276,126.0,276],[379,324,251,276,125.5,276],[708,324,258,276,129.0,276],[1045,324,257,276,128.5,276],[1385,324,253,276,126.5,276],[1710,324,264,276,132.0,276],[2058,324,252,276,126.0,276],[2395,324,251,277,125.5,277],[48,628,245,279,122.5,279],[382,645,249,250,124.5,250],[717,628,249,279,124.5,279],[1030,612,276,280,138.0,280],[1352,621,302,257,151.0,257],[1700,648,290,259,145.0,259],[2059,650,257,257,128.5,257],[2377,628,267,276,133.5,276],[37,910,259,302,129.5,302],[354,986,307,227,153.5,227],[702,1031,282,181,141.0,181],[1038,1031,284,182,142.0,182],[1361,1030,299,183,149.5,183],[1710,1031,282,182,141.0,182],[2053,921,273,292,136.5,292],[2389,910,258,303,129.0,303],[53,1212,229,300,114.5,300],[391,1219,229,293,114.5,293],[727,1221,228,291,114.0,291],[1046,1234,252,278,126.0,278]],"mode":"loop","fps":8,"scale":0.28},"animal_rabbit_walk":{"src":"animals/rabbit_sprite_sheet.webp","fw":1,"fh":1,"cols":1,"n":32,"frames":[[52,45,218,235,109.0,235],[388,45,237,235,118.5,235],[724,45,236,235,118.0,235],[1060,45,235,235,117.5,235],[46,364,246,214,123.0,214],[376,362,255,216,127.5,216],[712,360,256,218,128.0,218],[1049,359,256,219,128.0,219],[1386,360,256,218,128.0,218],[1721,356,257,222,128.5,222],[2056,355,257,223,128.5,223],[2394,356,254,222,127.0,222],[46,683,246,200,123.0,200],[376,660,254,224,127.0,224],[706,624,266,260,133.0,260],[1032,644,287,204,143.5,204],[1368,679,291,205,145.5,205],[1723,665,256,219,128.0,219],[2056,683,253,201,126.5,201],[2398,684,247,199,123.5,199],[43,1019,245,165,122.5,165],[379,1023,248,161,124.0,161],[715,1023,249,161,124.5,161],[1051,1023,249,161,124.5,161],[1388,1024,248,160,124.0,160],[1723,1012,252,172,126.0,172],[2065,956,233,229,116.5,229],[2403,950,221,235,110.5,235],[52,1252,220,236,110.0,236],[408,1222,181,270,90.5,270],[724,1252,220,236,110.0,236],[1059,1265,230,223,115.0,223]],"mode":"loop","fps":9,"scale":0.26},"animal_chicken_walk":{"src":"animals/chicken_sprite_sheet.webp","fw":1,"fh":1,"cols":1,"n":36,"frames":[[28,18,113,130,56.5,130],[196,18,113,130,56.5,130],[364,18,113,130,56.5,130],[532,18,112,130,56.0,130],[28,171,113,128,56.5,128],[196,171,114,127,57.0,127],[365,171,113,128,56.5,128],[532,171,114,127,57.0,127],[700,170,115,128,57.5,128],[869,169,114,129,57.0,129],[1036,168,115,130,57.5,130],[1204,168,115,130,57.5,130],[20,323,128,121,64.0,121],[186,323,132,124,66.0,124],[353,324,133,123,66.5,123],[521,324,133,122,66.5,122],[689,324,134,121,67.0,121],[857,324,134,123,67.0,123],[1025,324,133,121,66.5,121],[1193,324,133,119,66.5,119],[23,481,128,118,64.0,118],[190,481,127,118,63.5,118],[359,481,127,118,63.5,118],[527,481,127,118,63.5,118],[695,481,128,118,64.0,118],[863,481,127,118,63.5,118],[1031,481,128,118,64.0,118],[1199,481,128,118,64.0,118],[28,623,112,129,56.0,129],[196,624,112,127,56.0,127],[363,623,113,129,56.5,129],[529,623,114,128,57.0,128],[695,621,117,131,58.5,131],[861,620,119,131,59.5,131],[1030,620,118,131,59.0,131],[1198,610,117,141,58.5,141]],"mode":"loop","fps":8,"scale":0.32},"animal_fox_walk":{"src":"animals/fox_sprite_sheet.webp","fw":1,"fh":1,"cols":1,"n":32,"frames":[[9,27,140,111,70.0,111],[178,28,139,110,69.5,110],[345,28,141,110,70.5,110],[514,28,141,110,70.5,110],[6,184,149,105,74.5,105],[174,184,150,104,75.0,104],[342,185,151,103,75.5,103],[509,186,151,102,75.5,102],[677,187,153,99,76.5,99],[844,187,153,101,76.5,101],[1012,187,155,99,77.5,99],[1180,187,154,101,77.0,101],[5,346,155,91,77.5,91],[173,343,155,89,77.5,89],[340,348,157,85,78.5,85],[508,350,157,87,78.5,87],[676,348,155,89,77.5,89],[844,344,156,93,78.0,93],[1013,344,155,87,77.5,87],[1180,347,155,90,77.5,90],[6,511,150,78,75.0,78],[174,511,150,78,75.0,78],[343,511,149,78,74.5,78],[510,511,150,78,75.0,78],[679,511,149,78,74.5,78],[847,511,149,78,74.5,78],[1015,511,149,78,74.5,78],[1183,511,149,78,74.5,78],[9,632,140,111,70.0,111],[176,630,140,113,70.0,113],[342,628,142,115,71.0,115],[511,628,141,115,70.5,115]],"mode":"loop","fps":9,"scale":0.3},"animal_boar_idle":{"src":"animals/animal_sprite_sheet_07.webp","fw":1,"fh":1,"cols":1,"n":4,"frames":[[11,35,145,99,72.5,99],[178,35,145,99,72.5,99],[346,35,145,99,72.5,99],[514,35,145,99,72.5,99]],"mode":"loop","fps":5,"scale":0.42},"animal_boar_walk":{"src":"animals/animal_sprite_sheet_07.webp","fw":1,"fh":1,"cols":1,"n":8,"frames":[[11,186,145,100,72.5,100],[178,186,146,100,73.0,100],[346,186,146,100,73.0,100],[514,186,146,100,73.0,100],[682,186,146,99,73.0,99],[850,186,146,100,73.0,100],[1018,186,147,100,73.5,100],[1186,186,147,100,73.5,100]],"mode":"loop","fps":9,"scale":0.42},"animal_boar_charge":{"src":"animals/animal_sprite_sheet_07.webp","fw":1,"fh":1,"cols":1,"n":8,"frames":[[3,339,158,95,79.0,95],[168,339,162,94,81.0,94],[342,338,157,95,78.5,95],[509,338,159,97,79.5,97],[676,338,160,96,80.0,96],[842,338,161,95,80.5,95],[1011,338,161,97,80.5,97],[1179,338,159,97,79.5,97]],"mode":"loop","fps":14,"scale":0.44},"animal_boar_attack":{"src":"animals/animal_sprite_sheet_07.webp","fw":1,"fh":1,"cols":1,"n":8,"frames":[[11,643,147,97,73.5,97],[177,644,149,96,74.5,96],[341,646,155,95,77.5,95],[511,640,153,99,76.5,99],[677,635,155,104,77.5,104],[845,632,155,107,77.5,107],[1012,631,156,108,78.0,108],[1177,610,160,129,80.0,129]],"mode":"once","fps":14,"scale":0.44},"animal_aquatic_01_swim":{"src":"animals/animal_sprite_sheet_01.webp","fw":1,"fh":1,"cols":1,"n":12,"frames":[[2,270,123,114,61.5,114],[127,263,121,126,60.5,126],[250,258,121,134,60.5,134],[379,254,111,138,55.5,138],[500,248,122,146,61.0,146],[623,244,122,144,61.0,144],[751,250,122,144,61.0,144],[872,249,122,146,61.0,146],[998,270,115,124,57.5,124],[1123,259,117,134,58.5,134],[1249,262,111,131,55.5,131],[1370,270,123,114,61.5,114]],"mode":"loop","fps":7,"scale":0.3},"animal_fish_green_swim":{"src":"animals/animal_sprite_sheet_02.webp","fw":1,"fh":1,"cols":1,"n":12,"frames":[[5,288,116,63,58.0,63],[129,287,115,65,57.5,65],[252,292,119,61,59.5,61],[379,286,103,67,51.5,67],[504,288,113,66,56.5,66],[627,293,116,61,58.0,61],[750,289,113,65,56.5,65],[877,284,105,67,52.5,67],[1001,298,102,66,51.0,66],[1126,299,103,66,51.5,66],[1249,290,115,59,57.5,59],[1373,288,115,63,57.5,63]],"mode":"loop","fps":7,"scale":0.3},"animal_fish_blue_swim":{"src":"animals/animal_sprite_sheet_03.webp","fw":1,"fh":1,"cols":1,"n":12,"frames":[[6,285,111,75,55.5,75],[130,284,107,76,53.5,76],[253,283,113,79,56.5,79],[378,279,117,70,58.5,70],[503,280,118,70,59.0,70],[628,285,111,75,55.5,75],[752,285,111,75,55.5,75],[877,279,104,83,52.0,83],[1001,282,95,91,47.5,91],[1128,284,93,89,46.5,89],[1250,285,116,75,58.0,75],[1374,285,111,75,55.5,75]],"mode":"loop","fps":7,"scale":0.3},"animal_fish_silver_swim":{"src":"animals/animal_sprite_sheet_04.webp","fw":1,"fh":1,"cols":1,"n":12,"frames":[[6,293,111,63,55.5,63],[130,290,105,66,52.5,66],[254,289,109,68,54.5,68],[378,287,113,62,56.5,62],[503,287,113,62,56.5,62],[628,293,111,63,55.5,63],[752,292,110,64,55.0,64],[877,287,104,71,52.0,71],[1002,290,94,78,47.0,78],[1128,290,93,78,46.5,78],[1250,293,111,63,55.5,63],[1374,293,111,63,55.5,63]],"mode":"loop","fps":7,"scale":0.3},"animal_fish_gold_swim":{"src":"animals/animal_sprite_sheet_05.webp","fw":1,"fh":1,"cols":1,"n":12,"frames":[[4,289,116,67,58.0,67],[128,288,110,68,55.0,68],[252,287,115,72,57.5,72],[378,283,116,70,58.0,70],[503,284,116,69,58.0,69],[626,289,116,67,58.0,67],[750,289,116,67,58.0,67],[876,284,109,76,54.5,76],[1000,286,98,83,49.0,83],[1126,286,97,83,48.5,83],[1248,289,116,67,58.0,67],[1372,289,117,67,58.5,67]],"mode":"loop","fps":7,"scale":0.3},"animal_aquatic_02_swim":{"src":"animals/aquatic_creature_swim_sheet.webp","fw":1,"fh":1,"cols":1,"n":12,"frames":[[25,257,71,163,35.5,163],[149,255,84,150,42.0,150],[275,255,79,150,39.5,150],[397,257,80,155,40.0,155],[523,253,76,155,38.0,155],[646,253,76,154,38.0,154],[771,253,76,154,38.0,154],[890,257,79,155,39.5,155],[1013,258,82,154,41.0,154],[1140,255,79,151,39.5,151],[1261,255,83,150,41.5,150],[1397,257,72,163,36.0,163]],"mode":"loop","fps":7,"scale":0.3}});

// State-specific aliases use the measured alpha-crop frames in their visual sheet rows:
// row 0 (4 frames) idle, row 1 (8) walk, row 2 (8) run, row 3 (8) look/graze/peck,
// final row (4 or 8) settle/idle. No frame coordinates are regenerated or guessed.
function stateAlias(baseId, source, suffix, indices, fps){
  const base=source; if(!base||!Array.isArray(base.frames)) return;
  A.anims[baseId.replace(/_walk$/,'')+'_'+suffix]=Object.assign({},base,{
    frames:indices.map(i=>base.frames[i]).filter(Boolean),
    n:indices.filter(i=>base.frames[i]).length,mode:'loop',fps:fps||base.fps||8
  });
}
const groups32={idle:[0,1,2,3],walk:[4,5,6,7,8,9,10,11],run:[12,13,14,15,16,17,18,19],look:[20,21,22,23,24,25,26,27],settle:[28,29,30,31]};
for(const species of ['deer','rabbit','fox']){
  const base='animal_'+species+'_walk', source=Object.assign({},A.anims[base]);
  for(const [state,indices] of Object.entries(groups32)) stateAlias(base,source,state,indices,state==='idle'||state==='look'||state==='settle'?3:species==='deer'?8:9);
}
const chickenGroups={idle:[0,1,2,3],walk:[4,5,6,7,8,9,10,11],run:[12,13,14,15,16,17,18,19],look:[20,21,22,23,24,25,26,27],settle:[28,29,30,31,32,33,34,35]};
const chickenSource=Object.assign({},A.anims.animal_chicken_walk);
for(const [state,indices] of Object.entries(chickenGroups)) stateAlias('animal_chicken_walk',chickenSource,state,indices,state==='idle'||state==='look'||state==='settle'?3:8);
})();
