# Pixel World — Asset & Runtime Rebuild P12.1

## What changed
- Assets are separated by character/category; Player and Angler Finn each have their own animation sheet directory.
- Every animation action remains a standalone WebP (replace one action without rebuilding the other sheets).
- Added atlas manifests for Player, Angler Finn, creatures, environment, VFX, and static sprites.
- Packed legacy/static sprites into `assets/atlases/{world,characters,vfx}_atlas.webp`; source files remain preserved under `assets/static/processed/`.
- Replaced placeholder asset loader, atlas registry, animation controller, sprite renderer, and game shell.
- Added a playable 2.5D isometric scene with WASD/arrow movement, Shift sprint, Player idle/walk/run, Angler Finn idle, fish swimming, static world objects, and touch D-pad controls.

## Run
Serve the project root with any static HTTP server (ES modules and fetch require HTTP), then open `/app/`.
Do not open `app/index.html` with `file://`.

## Replace a sheet
1. Replace only the matching WebP under `assets/.../sheets/`.
2. Keep its canvas dimensions and grid layout unchanged.
3. If frame count, grid, FPS, or loop changes, edit the matching `assets/atlases/*_atlas.json`.
4. Keep `assets/metadata/index.json` paths unchanged unless moving the atlas.

## Source data note
The supplied `json.txt` is a concatenation of multiple JSON objects and has malformed/missing separators/braces, so it is not valid as one JSON document. The rebuild uses the explicitly stated per-asset frame counts, FPS, loop flags, columns, rows, and read order; it does not treat the whole text file as parseable JSON.
