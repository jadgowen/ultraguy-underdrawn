# Where this is up to

For picking the work back up. Version 2 (1 to 8 under Done) is the live game. Version 3 (9 to 14) is built and checked on
top of it; it's published when it's asked for.

## Done
1. [x] Zones, gates, boss rooms as data (`src/world/kit.ts`, `src/world/zones/`)
2. [x] The Bindery, and **The Straightedge**
3. [x] Four weapons, an Ultra meter and a move for each
4. [x] The Wash (tide, sluice), and **The Running Colour**
5. [x] The Eraser Mill (belts, drums, a floor that gets rubbed out), and **The Clean Slate**
6. [x] Eleven trinkets (two worn), Dog-Ear's shop, Number Nine, torn corners, travel between lamps
7. [x] The other side of the page: **The Doubt**, and a second ending
8. [x] Balance pass by bot, lock-on camera, every item proved reachable

9. [x] Eight stats, spare levels, sharpening, coats of paint
10. [x] Fourteen things for the bag, a quick slot, and the bag itself (`src/ui/bag.ts`): Bag, Arms, Worn, Himself, Pages, Who
11. [x] Two more weapons (Wash Brush, Long Pencil), ten more trinkets, a third place to wear one (from the Sitter)
12. [x] The Long Gallery (opens after the Straightedge), pictures to step into, casts that move when you're not looking, and **The Sitter**
13. [x] The Small Hours (opens after the Clean Slate), candles to light, and **The Lamp Left On**
14. [x] Balance pass by bot over all eight bosses

## Balance, as it stands (bot, at the level and kit a player would have)
Proofreader 9, Straightedge 18, Sitter 21, Running Colour 22, Clean Slate 25, Lamp 29, First Draft 31, The Doubt 34 (levels in all).
Wins out of ten for a careful bot, 6 to 10 fights each, so give or take two: Proofreader 10, Straightedge 10, Sitter 6, Colour 3, Slate 6,
Lamp 5, First Draft 6, The Doubt 4. For a button-masher: Straightedge 3, Sitter 2, Lamp 3, and **the Slate 9, which is too many**.
The gun is the strongest way to play: watch that. The bot doesn't use the bag.

## Not tested (needs a person)
A real mouse or pad, how it sounds, frame rate on a visible screen, whether a first-time player finds their way.

## Ideas left over
Cannon heads for the Ultra Gun. A fourth colour. More for Scratch to do. Touch controls.

## How to test
Dev server `underdrawn` (port 5176). In the console: `__hold = true`, then `__ug.agg(kind, mode, runs, level)` for bot fights,
`__ug.sheet(kind, move)` for a swing frame by frame. The browser pane is usually in the background, so step frames by hand with `__ug.tick(1/60)`.
