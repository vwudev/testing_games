# Assets — Pixel World P12.1

## Folder convention
- `characters/player/sheets/`: player animation sheets, one action per WebP.
- `characters/npc/<character>/sheets/`: each NPC has an isolated folder and animation sheets.
- `creatures/fish/sheets/`: fish and fish-shadow animation sheets.
- `environment/sheets/`: animated plants and resource nodes.
- `environment/static/`: standalone static environment sources.
- `vfx/sheets/`: effects.
- `static/processed/`: preserved legacy processed sprites (not overwritten).
- `atlases/`: category atlas manifests plus packed static atlas WebPs.
- `metadata/index.json`: single entry point consumed by the runtime.

Animation sheets stay separate so an individual character/action can be replaced without repacking or touching other characters. Atlas JSON stores frame grid, frame count, FPS, loop behavior, and source path. Static sprites are packed into category WebP atlases with source rectangles.


## Image format policy
All raster assets and atlas textures are stored as lossless WebP (`.webp`) to preserve pixel-art edges and transparency while reducing transfer size. Animation frame counts and atlas coordinates are unchanged.
