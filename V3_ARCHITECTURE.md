# Pixel World V3 — architecture and integration contract

## Runtime target
- Static HTML/CSS/JavaScript, Canvas 2D, relative asset paths; deployable on GitHub Pages without a server.
- Preserve the V2 gameplay modules: world map, fishing, dungeon, bots, audio, sprites and game loop.
- V3 asset catalogue includes every WebP source sheet and every packed atlas image supplied in `Assets_PXG_ULTRA_COMPRESSED.zip`.
- `assets/atlas_manifest.json` stores source dimensions, category, byte size, exact atlas-region rectangles and original atlas metadata.
- Asset browser is lazy-loaded and searchable; source sheets are not destructively repacked.

## Geometry integrity
The supplied atlas JSON describes each input spritesheet as one intact packed region (`frame_count: 1`, `rows: 1`, `columns: 1`, `frame_layout: preserved_intact_not_sliced`). This is the region count, not the number of animation frames. The source bundle does not authoritatively specify the internal frame grid or per-frame pivots for all sheets. V3 therefore preserves exact sheet coordinates and does not invent frame widths, animation rates, or anchors. The existing legacy animation renderer remains available with its procedural fallback until a sheet-specific frame map is verified.

## Gameplay domains retained / target boundaries
- Open world: deterministic 100×100 isometric world, camera, minimap, terrain and exploration.
- Gathering: resource nodes and farming loops in the legacy gameplay modules.
- Fishing: existing fishing state machine and review panel.
- Dungeon / boss: existing dungeon module is retained as the current foundation; encounters and boss content can expand without changing the world API.
- NPC / quests: existing NPC dialogue and quest/bot systems remain in place.
- Work / progression: gathering, crafting, farming and repeatable progression are the single-player foundation.
- Co-op later: keep simulation state separate from rendering; future network adapter should own authoritative player/world state, entity IDs, snapshots, input commands and conflict resolution. Do not add fake multiplayer to a static-only build. GitHub Pages can host the client but cannot provide authoritative real-time co-op servers.

## Static deployment
Publish the repository root (or `/docs`) with GitHub Pages. Keep all paths relative. Save data remains browser-local or export/import JSON; it is not synchronized across users/devices.
