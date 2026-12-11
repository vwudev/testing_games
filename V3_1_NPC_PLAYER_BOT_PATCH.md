# V3.1 NPC / Player / Bot animation correction

## Audit findings before changes
- `moss_idle` previously pointed to `npc_character_sheet_01` row 08. That sheet depicts the brown-haired/bearded worker, not the white-haired elder.
- `npc_character_sheet_04.webp` and `npc_character_sheet_07.webp` are byte-pixel identical (same dimensions and decoded RGBA pixels). The white-haired elder appears on these duplicate sheets; the atlas now points Elder Moss to sheet 07 rows. `npc_character_sheet_01` remains the worker/Bram family. Because 04/07 are duplicates, they cannot be distinguished as two different characters from image data.
- Finn previously used sheet 05 row 00 as a loop named `fishing`; that is a general directional pose, not a dedicated fishing-rod animation. The supplied NPC sheets contain no visible fishing rod. Finn is mapped to the blue-clad sheet 05; idle and greeting rows are used, and the fishing key is a safe idle fallback rather than a fabricated fishing pose.
- NPC atlas sheet geometry from actual image dimensions: sheet 01 = 1512x2688, 9x16 cells of 168px; sheets 02/03/05/06 = 1408x2816, 8x16 cells of 176px; sheets 04/07 = 1664x2496, 8x12 cells of 208px.
- Sheet 07 pivot arrays had been copied from sheet 04; since the decoded images are identical, those values happen to match, but they are now recalculated from each actual 208x208 cell alpha bounds.
- Player movement atlas had no `player_idle_*` keys, so idle held frame 0 under a walk ID.
- Bot renderer called legacy IDs (`player_chop`, `player_mine`, `player_gathering`, `player_walk_side`, `player_idle_down`) that do not match the measured V3.1 atlas IDs. Bot actions also omitted scale, causing 512/704px source frames to render far larger than the 64px player.

## Changes
- Elder Moss now maps to white-haired elder sheet 07; Bram stays on sheet 04 male aliases / worker sheet identity.
- Added 3-mode directional aliases for male/female NPCs (idle, walk, talk); Elder Moss has walk/talk/idle aliases.
- Finn maps to blue-clad NPC sheet 05 with idle, walk and greeting aliases. Dedicated fishing-pole art is not present in the supplied sheet, so the fishing state uses a non-fishing idle frame.
- Added 8 directional player idle aliases, each holding the first frame of the corresponding measured 8-direction walk row and retaining that row's measured pivot.
- Bot movement now uses the V3.1 8-direction player IDs. Bot chop/mine/berry/fishing use the current measured action IDs and scale each source frame to 64px high (`64 / frameWidth`), matching the player.
- Pixel smoothing remains disabled in sprite rendering.

## Validation
- `node --check`: atlas.js, game.js, bot.js.
- Crop geometry: all player/NPC grid extents checked against actual source dimensions.
- Not verified in a live browser / GitHub Pages session.
