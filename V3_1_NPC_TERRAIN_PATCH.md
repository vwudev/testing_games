# Pixel World V3.1 — NPC measurement + terrain loading

## NPC sheets measured and registered

| Sheet | Source size | Grid | Frame size | Rows registered |
|---|---:|---:|---:|---:|
| npc_character_sheet_01.webp | 1512×2688 | 8×16 | 189×168 | 16 |
| npc_character_sheet_02.webp | 1408×2816 | 8×16 | 176×176 | 16 |
| npc_character_sheet_03.webp | 1408×2816 | 8×16 | 176×176 | 16 |
| npc_character_sheet_04.webp | 1664×2496 | 8×12 | 208×208 | 12 |
| npc_character_sheet_05.webp | 1408×2816 | 8×16 | 176×176 | 16 |
| npc_character_sheet_06.webp | 1408×2816 | 8×16 | 176×176 | 16 |
| npc_character_sheet_07.webp | 1664×2496 | 8×12 | 208×208 | 12 |

Every source row is registered as `npc_sheet_NN_row_NN`. Frame `fax[]` / `fay[]` pivots are measured from alpha pixels in the lower central body zone, excluding most detached weapons at sheet edges. Full per-frame values are in `NPC_SPRITE_MEASUREMENTS_V3_1.json`.

The existing render IDs (`moss_idle`, `npc_angler_finn_fishing`, `npc_female_*`, `npc_male_*`) are connected to measured rows. Those semantic aliases are integration choices based on visual inspection; the source sheets do not provide machine-readable action/direction labels. The remaining NPC rows are registered for later explicit character mapping.

## Terrain loading

- `ground_terrain_tiles.webp`: 1152×864 px, 90 measured alpha-component crop rectangles.
- `water_terrain_tiles.webp`: 1152×864 px, 82 measured alpha-component crop rectangles.
- `PW_ATLAS.terrain` groups crop IDs into `grass`, `grass2`, `dirt`, `stone`, and `water` families.
- `js/game.js` now draws all five terrain types from the atlas in chunk rendering; water tiles are no longer skipped.
- Terrain source crop rectangles are measured. Tile display scale (`0.62`) and top-face anchor (`43%` of crop height) are visual placement calibration values, not metadata measured from the source file; check for seams/overlap in GitHub Pages.

## Changed runtime files

- `assets/atlas.js`
- `js/game.js`
- `index.html` (cache-busting versions)

## Validation

- `node --check assets/atlas.js`: PASS
- `node --check js/game.js`: PASS
- `node --check js/assets.js`: PASS
- `node --check js/sprites.js`: PASS
- `node test_npc_terrain.cjs`: PASS — 146 animation IDs, 172 still IDs, 104 NPC row animations, all five terrain families non-empty, no missing referenced files.
- Browser/GitHub Pages visual smoke test: NOT performed.
