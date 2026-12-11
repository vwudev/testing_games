# V3.1 Berry Shrub + Mineral Resource Patch

## Source measurements
- Historical note: the earlier patch incorrectly used `plant_and_shrub_variants_sheet.webp` as a berry-bush stand-in. This is superseded by `V3_1_WORLD_FLORA_TREE_PATCH.md`: the actual berry-bearing bush and 8-frame strip are in `tree_top_variants_sheet.webp`.
- `rock_ore_and_crystal_sheet.webp`: 1344 x 756 RGBA. Alpha-connected component bounds measured at alpha > 32. Six material rows (stone, coal, copper, iron, gold, crystal), four visible mining stages per row. Crops are recorded as source rectangles in `assets/atlas.js`.

## Render integration
- `drawRock` maps charge counts 3/2/1/0 to stage crops 0/1/2/3 for stone.
- `drawCrystal` maps charge counts 3/2/1/0 to stage crops 0/1/2/3 for crystal.
- All 24 mineral crops are registered, including mined/depleted appearances.
- Berry shrub uses a static source crop with gentle rotation about its ground anchor; depleted appearance uses the small plant crop from the sheet.
- Pixel smoothing remains disabled in sprite draw paths.

## Validation
- JavaScript syntax checked with `node --check` for modified files.
- Crop rectangles verified to remain inside source image dimensions.
- Browser/GitHub Pages visual smoke test not performed in this environment.
