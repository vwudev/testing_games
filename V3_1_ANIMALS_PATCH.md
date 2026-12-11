# Pixel World V3.1 — Animals patch

## Asset measurement and animation mapping
- Animal sprite frames are cropped from alpha-component bounds measured on the supplied WebP sheets; each crop includes a 2 px transparent safety margin.
- Added 14 animation mappings covering 232 measured frames:
  - Deer: 32 frames.
  - Rabbit: 32 frames.
  - Chicken: 36 frames.
  - Fox: 32 frames.
  - Wild boar: idle 4, walk 8, charge 8, attack 8 frames.
  - Six aquatic sheets: 12 frames each.
- `sprites.js` supports per-frame source rectangles and per-frame bottom-centre pivots.
- `assets.js` validates every custom frame rectangle against its source image.

## World distribution
- Four solitary wild boars: one in each forest sector.
- Twelve rabbits, four foxes and eight chickens: evenly distributed across the same four sectors.
- Twenty aquatic creatures: ten in the western lake and ten in the eastern lake.
- Existing six deer herd positions remain intact.

## Behaviour
- Only wild boars are hostile.
- A boar acquires the player only when `abs(dx) <= 2` AND `abs(dy) <= 2` world tiles (a 2-tile square around it).
- Boars charge only while the player remains inside that range; contact triggers 8 damage with a 1.45 s attack cooldown.
- Rabbits, foxes and chickens flee when approached; they do not attack.
- Aquatic creatures are spawned only where `inWater(x,y)` is true and each movement step is rejected/reversed if the next position is not water.

## Validation
- JavaScript syntax checked for `assets/atlas.js`, `js/assets.js`, `js/sprites.js`, `js/worldmap.js`, and `js/game.js`.
- Measured frame crops: 232 total; all crop rectangles fit within their source sheets.
- Deterministic world-map simulation: 4 boars, 12 rabbits, 4 foxes, 8 chickens, 20 aquatic creatures; 0 aquatic creatures spawned outside water.
- Long-run aquatic movement simulation: 0 aquatic creatures left water.
- GitHub Pages/browser rendering has not been verified in this environment.
