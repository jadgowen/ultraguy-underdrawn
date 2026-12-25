# ULTRAGUY: UNDERDRAWN

A soulslike in the world of UltraGuy. TypeScript + Three.js + Vite, like Ultraguy 3D. The idea's in `docs/design.md`.

```bash
npm install
npm run dev      # http://localhost:5176
npm test
npm run build    # typecheck + tests + static files in dist/
npm run deploy   # build, then publish dist/ to the gh-pages branch (needs an origin remote on GitHub)
```

Keyboard and mouse, or a pad in the usual layout (RB cut, RT heavy, LB guard, LT Ultra Gun, B dodge/run, X drink, R3 lock on, Y Ultra move, d-pad right to change weapon, d-pad up to use what's on top of the bag, left for the next thing, Back for the bag). Those are Xbox names: the game shows the ones on whatever pad you've plugged in (Xbox, PS5, PS4, Switch), or you can say which in Options. On keys, I or B is the bag, T uses, Z is the next thing.

**The map** is M (L3 on a pad). It starts blank, and each place goes on when you've stood in it. "To another lamp", when you rest, opens the same map with a cursor: point at a lit lamp to go there, or at a door to turn to the page behind it. The compass along the top has the way to go, your nearest lamp and any ink you've spilt; it can be turned off in Options.

**Lost?** N (or d-pad down) puts down glowing footprints to wherever's next. "Where to next", at any lamp or in the pause menu, lists everywhere there is, what's open, and lets you pick. Doors that'll have you now have a light over them, and every beaten boss leaves a pool of ink that goes back to your last lamp.
The keys are listed under CONTROLS. No touch controls. It saves in the browser.

## Layout
- `src/world/`: the levels as data: what's solid, who's where, items, notes. `layout.ts` is the hub, `zones/` the rest, `kit.ts` what they're written in, `level.ts` all of it together. `dress.ts`: scenery. `moving.ts`: water, belts, drums, the floor that goes. `collide.ts`: boxes and bodies. `city.ts`: dresses it up.
- `src/game/moves.ts`: **every combat number.** Start here to change how it feels. `player.ts`, `enemy.ts`: what they do with them. `game.ts`: lamps, dying, the camera, projectiles, what E does. `trinkets.ts`: trinkets and the shop. `items.ts`: the bag, sharpening, coats, stats. `who.ts`: the bestiary. `words.ts`: what people say. `prizes.ts`: what bosses leave. `chapters.ts`: who's where, what they're shut behind, and finding a way there. `atlas.ts`: what's on the map, worked out by walking the level (drawn by `src/ui/map.ts`; the compass is `src/ui/compass.ts`). `guide.ts`: the footprints, the lights and the ways back. `margin.ts`: the endless arena.
- `src/rig/anims.ts`: every swing, written as poses in degrees ("arm up 160, out 20"). `humanoid.ts` puts poses, and the hero model's own clips, on any body. `bodies.ts`: the enemies, built in code.
- `src/ui/`: menus and the HUD. `props.ts`: a little model of everything you can carry; `studio.ts` draws them as icons.
- `src/render/ink.ts`: the pen-and-ink shading (hatching, stonework, cloth). `air.ts`: what's floating about in each place. `post.ts`: outlines found in the depth, paper, bloom. `sky.ts`, `fx.ts`.
- `src/debug.ts`, `src/dev-bot.ts` (dev only): `__ug.sheet('first', 'pierce')` lays a swing out frame by frame; `__ug.agg('first', 'good', 4, 6)` has a bot fight it four times at level 6 and gives the averages. Set `__hold = true` first.

The hero model and most of the sound come from `ultraguy2` and `ultraguy`; so does the boss music. Where the work is up to: `docs/progress.md`. Type: IM Fell English (OFL).
