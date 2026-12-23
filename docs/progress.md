# Where this is up to

For picking the work back up. Version 2 (everything under Done) is the live game. Version 3 is being built on top of it;
it's published when it's asked for.

## Done
1. [x] Zones, gates, boss rooms as data (`src/world/kit.ts`, `src/world/zones/`)
2. [x] The Bindery, and **The Straightedge**
3. [x] Four weapons, an Ultra meter and a move for each
4. [x] The Wash (tide, sluice), and **The Running Colour**
5. [x] The Eraser Mill (belts, drums, a floor that gets rubbed out), and **The Clean Slate**
6. [x] Eleven trinkets (two worn), Dog-Ear's shop, Number Nine, torn corners, travel between lamps
7. [x] The other side of the page: **The Doubt**, and a second ending
8. [x] Balance pass by bot, lock-on camera, every item proved reachable

## Balance, as it stands (bot, at the level and kit a player would have)
Proofreader 8, Straightedge 15, Running Colour 19, Clean Slate 22, First Draft 24, The Doubt 27 (levels in all).
A careful bot nearly always beats the first two and the Slate; about a third to three quarters of the time the Colour and the
First Draft; about a third The Doubt. Button-mashing loses to The Doubt nearly always. The gun is the strongest way to play: watch that.

## Not tested (needs a person)
A real mouse or pad, how it sounds, frame rate on a visible screen, whether a first-time player finds their way.

## Ideas left over
Cannon heads for the Ultra Gun. A fourth colour. More for Scratch to do. Touch controls.

## How to test
Dev server `underdrawn` (port 5176). In the console: `__hold = true`, then `__ug.agg(kind, mode, runs, level)` for bot fights,
`__ug.sheet(kind, move)` for a swing frame by frame. The browser pane is usually in the background, so step frames by hand with `__ug.tick(1/60)`.
