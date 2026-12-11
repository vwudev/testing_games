# Pixel World V3.1 – Acceptance Fix Start

## Audited source defects
- `npc_male_*` aliases pointed to sheet 04 (the white-haired elder duplicate), so Forester Bram inherited Elder Moss artwork.
- `npc_angler_finn_*` aliases pointed to blue NPC sheet 05, inconsistent with the orange NPC shown in the supplied NPC sheet comparison; remapped to orange-hat sheet 06.
- `npc_female_*` aliases also used sheet 06; moved Clara to green-hat sheet 03 to prevent Finn/Clara sharing the same artwork.
- `drawAnimal()` selected the `*_walk` animation for every peaceful land animal regardless of simulation state.
- Deer rendering always selected `animal_deer_walk`; its update loop only alternated idle/walk and had no look/run state.
- Terrain base assignment used per-tile `hash%2` grass variants and scattered `hash%19` stone, creating salt-and-pepper material noise.

## Changes made
- Corrected NPC identities: Bram=sheet 01, Clara=sheet 03, Finn=sheet 06, Elder Moss=sheet 07. Sheet 04/07 remain known visual duplicates; no source art was altered.
- Finn now selects idle/walk/talk states. The supplied orange sheet contains no fishing-rod pose, so fishing uses a stable idle frame rather than a fabricated action.
- Added state-specific animal animation aliases from already-measured frame crops: idle, walk, run, look, settle.
- Peaceful fauna now transitions idle -> look -> walk and flees with run when approached. Deer has the same explicit look/walk/run states. Boar hostility logic is retained.
- Terrain uses macro-cell material patches for groves/quarries; roads, plaza, bridges, shrine court and water overrides remain in place.
- Existing per-frame crop rectangles and measured pivots are reused unchanged.

## Measured source dimensions retained
- NPC 01: 1512x2688, 9x16, 168x168 cells.
- NPC 03/05/06: 1408x2816, 8x16, 176x176 cells.
- NPC 04/07: 1664x2496, 8x12, 208x208 cells.
- Animal crop rectangles remain the existing measured alpha bounds; state aliases select subsets only.

## Verification
- JavaScript syntax checks run for atlas, game, worldmap and bot.
- Atlas state aliases checked for non-empty frame arrays and in-range indices.
- Browser/GitHub Pages visual smoke test remains outstanding.

## Tree scale correction
The three existing tree animation frame heights are 378px (small), 378px (medium), and 756px (large). Their atlas scale denominators were normalized to 2.5, 2.2, and 3.5 respectively, giving nominal rendered frame heights of approximately 151px, 172px, and 216px before per-frame alpha/pivot effects. This keeps trees clearly larger than the 64px player/NPC baseline without rendering the large tree at the previous 444px nominal height.
