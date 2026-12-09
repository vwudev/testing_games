# Pixel World Rebuild Workspace

## Run the rebuilt game
Serve this folder with a local static HTTP server and open `/app/`.
The game uses ES modules and `fetch`, so do not open `app/index.html` via `file://`.

## Asset architecture
- `assets/characters/player/`: Player sheets and character-owned stills.
- `assets/characters/npc/<character>/`: one directory per NPC.
- `assets/creatures/`: fish and wildlife.
- `assets/environment/`: animated and static environment assets.
- `assets/vfx/`: visual effects.
- `assets/static/processed/`: preserved processed source sprites.
- `assets/atlases/`: per-category atlas JSON and packed static atlas WebPs.
- `assets/metadata/index.json`: runtime atlas entry point.

See `docs/ASSET_REBUILD_REPORT.md` and `assets/README.md` for replacement rules.
`legacy/` remains untouched as a reference copy; new runtime code does not import legacy globals.
