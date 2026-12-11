# Pixel World V3.1 — World Trees, Berry Bush & Flora

## Source measurements used

All source images are `1344 × 756 px` unless stated otherwise.

- `tree_top_variants_sheet.webp`: 8 berry-bearing frames in the first 8-column strip. Each frame cell is `168 × 378 px`; opaque berry-bush component bounds per frame are approximately `147–148 × 146 px`, located at source y=`161..307`. The depleted bush uses the no-berry bush crop at `(346,452)` size `147 × 146 px`.
- `glowing_tree_and_foliage_sheet.webp`: 8 columns of `168 × 189 px` cells. Row 0 is the dormant world-tree appearance; row 1 is the glowing/awakened appearance. Both rows are registered as looping animations.
- `plant_and_shrub_variants_sheet.webp`: static alpha-bounds crops registered for fern, flower, wildflower, and mushroom variants. These are not treated as animation strips.
- `conifer_tree_sheet.webp`, `broadleaf_tree_canopy_sheet.webp`, `deciduous_tree_sheet.webp`: existing 8-frame sway strips retained; render scale divisors adjusted so tree canopies are visibly larger relative to the player.

## Tree display sizing

Player movement frame is `256 × 256` and rendered at scale `0.25` (64 px frame height). Approximate visible source bounds and output heights after this patch:

| Tree | Approx. opaque source height | Atlas scale divisor | Approx. rendered height |
|---|---:|---:|---:|
| Conifer | 326 px | 1.7 | 192 px |
| Broadleaf | 249 px | 1.3 | 192 px |
| Deciduous | 360 px | 1.7 | 212 px |
| World Tree (frame) | 176 px | 0.85; world scale 1.25 | 259 px |

These are calculated from alpha-component bounds and render scale, not inferred grid dimensions.

## Runtime integration

- `bush_berry_sway` now uses `tree_top_variants_sheet.webp`; the previous incorrect plant-sheet crop was removed.
- Depleted berry bush uses the no-berry variant from the same berry sheet.
- `world_tree` and `ancient` structures render from the glowing world-tree sheet; the world tree uses the awakened row.
- Decorative flora from the plant sheet are inserted into the world decor list and dispatched through `drawFlora`.
- Pixel smoothing remains disabled in sprite draw routines.
- Cache token updated to `v31-worldflora-02`.

## Validation

- JavaScript syntax: `assets/atlas.js`, `js/game.js`, `js/worldmap.js` — PASS.
- Atlas path and crop/grid bounds: 357 entries checked, 0 out-of-bounds or missing sources.
- Browser/GitHub Pages visual smoke test has not been run in this environment.
