# Pixel World V3.1 – Acceptance Report

## 1. Initial status
Baseline committed (git `8d99c2c`). All JS syntax checks and all 5 tests passed, yet pixel measurement found defects the tests do not cover.

## 2. Assets analyzed
57 WebP files (all dims match `atlas_manifest.json`), 209 anim entries, 205 stills. 33 files referenced by atlas.js; 24 unreferenced (composite atlases, player sheets 01/03/05, monster sheet, buildings/furniture/items/etc.). Not analysed for runtime use: unreferenced files.

## 3. Measurement discrepancies (verified from alpha data)
- **NPC sheet 01**: declared 9x16 @168px; true layout is 8 cols @189px (sprite runs repeat every ~189px). Every Bram (`npc_male_*`) frame was cut across cell boundaries.
- **All 7 NPC sheets**: idle rows (rows 8-14 on 16-row sheets, 6-10 on 12-row sheets) hold 4 frames, but were declared 8 (9 on sheet 01) -> half of each idle/talk loop was blank. 61 entries had 244 empty frames.

## 4. Atlas entries corrected
54 `npc_sheet_NN_row_RR` rows rewritten (tools/fix_npc_rows.py). Aliases (`npc_male_*`, `npc_female_*`, `npc_angler_finn_*`, `moss_*`) reference these rows and inherit the fix. Sheet 01 pivots recomputed from pixels. NPC_SPRITE_MEASUREMENTS_V3_1.json regenerated; grid text in two .md files corrected.

## 5. Runtime files modified
None. Scale/anchor math in sprites.js gives unchanged on-screen size (scale uses cell height, which is unchanged).

## 6. Missing/invalid references (not fixed, out of scope, all have procedural fallbacks)
`tree_oak`, `tree_stump`, `tree_stump_anim`, `vfx_spark`, `tree_ancient`, `player_fish_rod`, `player_idle_staff` (fishing.js), and PLAYER_ANIM keys `player_carry_walk_down`, `player_gather_up`, `player_greeting`, `player_gathering`, `player_walk_side` have no atlas entry. `tree_ancient` is a worldmap `still:` value; whether it renders without a fallback was not verified.

## 7. Test results (actually executed, after repair)
node --check: atlas.js + 10 js files + 5 tests, all OK. test_actions, test_actions_frames, test_npc_terrain, test_berry_atk, test_acceptance_fix: exit 0. tools/measure.py: 0 issues (was 305).
Note: the Image stub in test_actions_frames/test_berry_atk only knows 8 sheets, so they log "218 failed" loads; this is a test-harness limitation, not an asset failure.

## 8. Unresolved / BLOCKED
- No browser/visual check was possible (no headless browser run); Phase 3 items (collision radii, y-sort, isometric alignment, faces/flipX during action switches) were NOT verified.
- Mild edge contact (sprite touches cell edge) remains on tree sheets, `player_fish_cast/loop` (5 frames), `player_attack_sword` (4 frames), `npc_sheet_02_row_01` frame 0 (4px stray at x=0), `bush_berry_sway`. Likely wide sprites; not confirmed.
- `walk`/`talk` aliases `*_run_*` reuse walk rows (no run art exists).
- Not audited: 29 `frames`-based animal/other entries beyond emptiness/bounds; stills visual correctness; persistent-state vs loop semantics (loop/once/stage/state split not performed).

## 9. Acceptance status
**PARTIAL.** Sprite measurement, NPC atlas, syntax and the 5 tests pass. Phase 2 mode split and Phase 3 runtime geometry verification are incomplete/BLOCKED as listed.

---
## Phụ lục: 24 file chưa tham chiếu + file tĩnh (tools/measure_static.py, tools/audit_stills.py)
**11 atlas ghép `*_atlas_01.webp`:** kích thước khớp JSON; 55 vùng nằm trong biên, không chồng lấp; alpha khớp tuyệt đối với sheet gốc, vị trí đúng (offset 0,0). RGB lệch trung bình 0.4-10.3/255 do nén WebP lossy (3 vùng animals sheet 03/04/05 ~8.4-10.3, vượt ngưỡng 8 tôi tự đặt, nhưng chỉ là màu, không phải hình học).
**13 sheet tĩnh:** tách sprite theo thành phần alpha (bỏ <64px): 509 sprite, neo 2.5D = giữa dải đáy 8% (chân/tiếp đất), y-sort = anchor_y; vật phẳng (h/w<0.55) = lớp nền, neo ở tâm. Kết quả trong `static_sprites_2_5d.csv`. Heuristic, chưa kiểm tra bằng mắt. Sheet có sprite chạm mép: player_03 (8/8, có thể là frame rộng), player_01, structures, monster, lamps, magic vfx.
**205 still đang dùng:** crop không thừa lề; 33 still không phải terrain có neo đáy khớp (dy=0), lệch ngang tối đa 8px (ore_*_stage_*, flora_mushroom_glow).
**Terrain (172 tile):** neo khai báo nằm thấp hơn tâm hình thoi mặt trên theo hình học 2:1 khoảng 5-6px nguồn (~3px màn hình ở scale 0.62); phương pháp đo plateau nhiễu (sd 5.7), nên KẾT LUẬN CHƯA CHẮC, không sửa. Cần hiệu chỉnh bằng mắt trong trình duyệt.
**Không sửa gì trong atlas.js ở bước này**: 24 file này chưa có runtime/atlas entry để đối chiếu.
