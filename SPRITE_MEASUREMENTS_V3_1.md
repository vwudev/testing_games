# Sprite measurements — supplied V3 ZIP

## Player 8-direction movement sheet

- `player_character_sheet_04.webp`: 2048×2048 px. Measured as 8 columns × 8 rows; each cell is 256×256 px (64 frames).
- Row orientation from visual inspection: down, down-left, left, up-left, up, up-right, right, down-right.
- Per-frame foot pivot arrays are stored in `assets/atlas.js`; measured from the largest opaque connected component in each cell (bottom-three-row centroid + component bottom row).

## Character sheet dimensions

| Sheet | Dimensions | Grid | Cell |
|---|---:|---:|---:|
| `player_character_sheet_01.webp` | 1408×2816 | 4×8 | 352×352 |
| `player_character_sheet_02.webp` | 4096×1024 | 8×2 | 512×512 |
| `player_character_sheet_03.webp` | 5632×704 | 8×1 | 704×704 |
| `player_character_sheet_05.webp` | 5632×704 | 8×1 | 704×704 |
| `player_character_sheet_06.webp` | 5632×704 | 8×1 | 704×704 |
| `player_character_sheet_07.webp` | 4096×1024 | 8×2 | 512×512 |
| `player_character_sheet_08.webp` | 5632×704 | 8×1 | 704×704 |
| `player_character_sheet_09.webp` | 4096×1024 | 8×2 | 512×512 |
| `npc_character_sheet_01.webp` | 1512×2688 | 9×16 | 168×168 |
| `npc_character_sheet_02.webp` | 1408×2816 | 8×16 | 176×176 |
| `npc_character_sheet_03.webp` | 1408×2816 | 8×16 | 176×176 |
| `npc_character_sheet_04.webp` | 1664×2496 | 8×12 | 208×208 |
| `npc_character_sheet_05.webp` | 1408×2816 | 8×16 | 176×176 |
| `npc_character_sheet_06.webp` | 1408×2816 | 8×16 | 176×176 |
| `npc_character_sheet_07.webp` | 1664×2496 | 8×12 | 208×208 |

## Terrain components

- `ground_terrain_tiles.webp`: 1152×864 px; 90 connected tile regions detected.
- `water_terrain_tiles.webp`: 1152×864 px; 82 connected tile regions detected.
- Every crop rectangle is recorded in `SPRITE_MEASUREMENTS_V3_1.json` and registered in `PW_ATLAS.stills` as `terrain_ground_NNN` / `terrain_water_NNN`.
- Crop anchors are bbox-bottom-centres, not validated top-surface tile pivots. Terrain rendering in world coordinates is intentionally not switched on until those pivots are calibrated.

## Scope boundary

- The ZIP contains `V3_VALIDATION.md` and `V3_ARCHITECTURE.md`, but no `V3.1-01`–`V3.1-07` plan. Dialogue/quest changes are therefore not implemented or inferred.
- `assets/atlas.js` originally contained empty `stills` and `anims` maps. The patch registers the verified player movement rows and measured terrain crops.
