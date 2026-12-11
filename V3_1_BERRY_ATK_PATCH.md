# V3.1 Berry + ATK patch

- `player_gather_berry`: `player_character_sheet_06.webp`, measured 5632x704, 8 frames of 704x704. Per-frame pivots from alpha bounding boxes.
- `player_attack_sword`: `player_character_sheet_07.webp`, measured 4096x1024, 8x2 grid, 16 frames of 512x512. Per-frame pivots from alpha bounding boxes.
- `bush` resource actions now map to `player_gather_berry`.
- Mobile `ATK` button and keyboard `K` play the sword animation. This is visual-only; no combat damage logic is added.
- Canvas sprite smoothing remains disabled in the sprite renderer.

Validation: JavaScript syntax checks passed; loader simulation 188/188; berry and sword frame-bound/pivot checks passed; action frame test passed (8 animations, 96 frames).
