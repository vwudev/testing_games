# Pixel World — V3.2 Atlas & Runtime Integration

## 1. Atlas coverage

- `PW_ATLAS.stills`: **724** entries.
- `PW_ATLAS.anims`: **229** entries.
- `PW_ATLAS.sheets`: **46** unique source files, assembled from every still/animation `src`.
- **509** static alpha-component crops were connected from `reports/static_measurements.json` across 13 measured sheets:
  - `building_parts_000..028` (29)
  - `house_variants_000..018` (19)
  - `furniture_000..018` (19)
  - `interactive_lamps_000..036` (37)
  - `interactive_world_000..041` (42)
  - `item_prop_000..048` (49)
  - `monster_component_000..031` (32)
  - `player_sheet_01_frame_000..031` (32)
  - `player_sheet_03_frame_000..007` (8)
  - `player_sheet_05_frame_000..007` (8)
  - `structure_prop_000..031` (32)
  - `vfx_fire_000..058` (59)
  - `vfx_magic_000..142` (143)

## 2. Animation keys connected

- **Player**: eight directional idle rows from sheet 01; rod/staff poses from sheet 03; measured axe poses from sheet 05; existing measured movement/action entries on sheets 02, 04, 06, 07, 08 and 09 retained and calibrated.
- **NPC**: `npc_character_sheet_01..07`, all 104 measured row entries, plus named NPC aliases.
- **Monsters**: `monster_bat`, `monster_slime`, `monster_goblin`, `monster_orc` (8 measured frames each).
- **Animals**:
  - Deer, rabbit, fox and chicken: `idle`, `walk`, `run`, `look`, `settle`.
  - Boar: `idle`, `walk`, `charge`, `attack`.
  - Aquatic/fish entries: measured `swim` states.
- **Environment**: `tree_small_sway`, `tree_medium_sway`, `tree_large_sway`, `world_tree_idle`, `world_tree_awake`, `bush_berry_sway`.

Only states with measured frame data are registered; absent species/state combinations were not fabricated.

## 3. Display calibration

Scale convention: atlas `scale` is the inverse draw-size divisor; a runtime `o.scale` multiplies the final size. Calibrations use measured opaque-body/crop heights, not the enclosing 256/512/704px cell size.

| Group | Runtime multiplier / atlas calibration | Intended visible height |
|---|---|---:|
| Player movement + idle | `o.scale = 0.25`; entry scale per measured alpha bbox | 48–50px |
| Player mine/chop (512px cells) | `o.scale = 64/512 = 0.125`; per-entry measured scale | about 49px |
| Player fishing (704px cells) | `o.scale = 0.1`; cast/loop atlas scale `1.356` | 50px |
| Player gather (704px cells) | `o.scale = 64/704`; per-entry measured scale | about 50px |
| NPC | Per-entry `scale = measured median opaque height / 48` | about 48px |
| Deer / boar | Species caller scale retained; per-entry scale normalized to 52px | 52px |
| Rabbit / fox / chicken | Species caller scale retained; per-entry scale normalized to 27/27/26px | 26–27px |
| Aquatic creatures / small fish | Per-entry measured normalization | 24–30px |
| Small / medium / large tree sway | Measured alpha heights normalized to 112 / 135 / 165px | 112–165px |
| World tree | `world_tree_awake` includes runtime `o.scale = 1.25`; normalized to 160px | 130–160px by state |
| Berry bush | `307 / 50`; depleted crop uses measured crop height and runtime multiplier | about 47–50px |
| Ore stages | `scale = crop height / [54, 50, 44, 36]` by stage | 36–54px |
| Flora | `scale = crop height / 24, 28 or 30`; occasional map boost capped at `1.05` | 24–31.5px |
| Building parts / furniture / interactive props | Measured per-crop scale, typical target 48–52px | about 48–52px |
| House variants | Measured per-crop scale | about 135px |
| General item props | Measured per-crop scale | about 26px |
| Terrain crops | Atlas scale remains `1`; runtime tile multiplier remains `0.62` to fit the existing 64px isometric world pitch | source crop about 103×71px |

All crop/frame pivots are retained from measured component/frame anchors. Terrain uses its existing top-face anchor rather than a guessed foot pivot. Map depth order remains based on the logical isometric ground coordinate (`x + y`, with optional bias), so bottom-centre/ground pivots sort consistently.

## 4. Runtime and fallback changes

- Connected semantic aliases: `bridge`, `house_starter`, `fence`, `shrine`, `rock_cluster`, `campfire`, `item_log`, `vfx_spark`, `tree_oak`, `tree_ancient`.
- Replaced unresolved `bridge_set`, `fence_set` and `campfire` animation references with measured still crops and the existing procedural glow.
- Unmeasured farm/crop tiles and tree-stump art remain procedural; no crop/stump coordinates were guessed.
- Fire and magic sheets contribute **202 measured VFX still crops**. The measurement reports do not specify a reliable temporal frame sequence/FPS for those components, so no VFX animation timeline was fabricated; existing procedural particles/glows remain active.
- Updated visual shadow radii and structure blockers for the calibrated tree, ore, fauna, house, campfire, shrine and rock sizes. Existing interaction distances are retained where still appropriate (farm 34, default target 38, campfire 48, shrine 54).
- Fixed Player dialogue/gather fallback caller scales so the measured aliases do not render at the wrong size during state transitions.
- `js/assets.js` procedural/missing-asset fallback path was left intact.

## 5. Verification

- `node --check`: PASS for **11 JS files** under `assets/`, `js/`, `tools/` and **8 CJS files**.
- All **7** `test_*.cjs` scripts: PASS.
- `test_atlas_load_v3_2.cjs`: **953/953** atlas entries completed; **`failed = 0`**.
- The asset-load test uses a Node `Image` mock populated from the actual local WebP dimensions and checks that each referenced file exists. This validates atlas path/dimension compatibility and loader completion, but it is not a real-browser/GitHub Pages visual pass.

## 6. Remaining evidence gaps

- VFX animation order and FPS are absent from the measurement source; VFX are registered as measured stills.
- No verified crop/farm sheet or tree-stump crop exists in the supplied measurement set; those visuals stay on the procedural fallback.
- Terrain pivots remain the existing measured top-face anchors; the source acceptance note does not certify a separate foot-pivot recalibration for terrain.
