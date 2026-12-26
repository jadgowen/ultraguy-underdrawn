# Where this is up to

For picking the work back up. The newest version below is the live game.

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

## Version 4: more of it, and nearer
- [x] How he moves: momentum, combos that survive a dodge, jump, air cuts, plunge, slide and rising cut, side-step then roll, air dash, last-moment dodge (`FLOW`, `DODGE` in `moves.ts`)
- [x] The Flipbook (built for jumping) and its boss `tween`; the Shears
- [x] The Eighth Sheet and Number Eight (`eight`); the Exchange, its operators and ringers, and the Telephone (`phone`); the Receiver
- [x] Rematches ("Think of somebody") and the Margin, an endless arena with things to pick between pages (`src/game/margin.ts`)
- [x] Icons are little 3D models, drawn once in the game's own ink (`src/ui/props.ts`, `studio.ts`); menus are paper, tape, wood and felt (`style.css`)
- [x] Air in every place (`src/render/air.ts`), an echo and a bed of sound for each (`BEDS` in `audio.ts`), footsteps by floor, wet footprints, a heartbeat when he's nearly gone
- [x] Cloth that hangs and trails (`uHang`, `uLegs` in `ink.ts`), joints that lead and lag (`CHAIN` in `pose.ts`), heads that look at things, idle moves (`fidget` in `player.ts`), roll, slide and air cuts that follow through
- [x] Every boss gets an entrance the first time, once a page (`meet`, `staged` in `game.ts`; `save.seen`). Any button skips it. Only with a real mouse or pad, so tests and bots never see it
- [x] Balance pass by bot over all eleven
Testing note: `fake` keys don't count as held for any time; set `input.since` as well to make him sprint.

## Version 16: what his hands are doing (live)
- [x] Every weapon has a grip (`GRIPS`, `grip` in `moves.ts`). **Both hands** (Compass, Wash Brush, Rubber Stamp): no Ultra Gun; a guard costs half the breath and 6% of the blow comes through, and there is 0.05 s longer for a perfect one; about 10% more damage than before. **One hand** (the other nine): the gun, and the guard as it was. **A pair** (Scalpels, War Fans, Shears, Cat's Paws): no gun, a guard that costs more and lets 42% through, and the most damage. The Scalpel and the Fan are two each now
- [x] He is right-handed, gun on the left. His poses are still written with the sword in `armL`: `Humanoid.mirror()` turns him round, and the weapons are turned back so their lettering reads. The First Draft is still left-handed
- [x] `Humanoid.gun(false)` swaps the gun for a forearm (his other one, mirrored) and hangs the gun on his back. `src/rig/clasp.ts` keeps both hands on a two-hander through any swing (`haft`: where the second one goes); tested in `tests/clasp.test.ts`
- [x] Bot: `agg(kind, 'hold')` guards too early on purpose; `'shoot'` only shoots if he has a hand for it

## Version 15: you can tell who it is from the walk
- [x] Everybody gets about their own way between swings (`src/game/gaits.ts`, `tests/gaits.test.ts`): the Straightedge never goes diagonally, the Sitter only moves when you are not looking, the Hands only when you do, the Doubt is you in a mirror, the Conductor steps to the beat, the Christmas Special slides. Only Paste still just walks (and the two giants, who cannot)
- [x] Thirteen more tricks, one boss each (`quirks.ts`): applause (voice), minutes (chair), retake (editor), dizzy (dad), swap (cut), isobars (weather), tail (dragon, jump it), fingers (hands), borrow (first: does everybody else's), transpose (proof), box (poser), warp (p2), snakes (house). The Lamp hops
- [x] Strings with a shape of their own: the pips, going once going twice, the windmill, five snips, the ribbon
- [x] The plain red spin is mostly only for people who stand there hitting them (`crowd`, `w: 0`)
- [x] New floors: spokes, a box, rings in rings (`Shape` 4 to 6)

## Version 14: room to breathe
Asked for: no ambush on the way in, a way back to the front after a boss, longer picture areas, bosses less alike, doors spread out over more Underdrawing, and lamps picked off the map. No new picture areas.
- **Arriving**: every first room is 12 m longer, and nobody's within 15 m of where a picture lets you out, 8 m on the way back out of one, or on top of a lamp (`SPACE` in `zones/more.ts`; tested in `tests/arrive.test.ts`).
- **Longer** (`zones/more.ts`, `world/movers.ts`): 21 areas have an extra 48 m room in the middle, in seven layouts, each with something that drops, crosses or jets (`dropAt`, `crossAt`, `jetAt`), its own look, eight or so enemies, two things to find and a note. Old saves are moved along to match (`moved` in `save.ts`, `rev: 14`).
- **The High Street** (`zones/street.ts`) and **the House** (`zones/house.ts`): two new districts off Ruled Street and the Landing, both open after the Proofreader. Sixteen doors moved out to them: letters, school, printers, cinema, arcade, news, lift and parade in the street; games, telly, fire, tank, wireless, shadows, toys and snow globe in the house. Dressed in `world/dress4.ts`; five lamps.
- **Back after a boss** (`guide.ts`, `wayIn` and `wayUp`): two lit pools inside the door of every arena. Green goes to the front of that area, orange to your last lamp.
- **Travel by map** (`ui/map.ts`, `stops` and `steer` in `atlas.ts`): "To another lamp" opens the map with a cursor. Mouse, stick or WASD to point, arrows or d-pad to step from lamp to lamp, and a door turns to the page behind it. Tested in `tests/travel.test.ts`.
- One thing at a time: nobody swings at you while a pattern of theirs is still on the floor (`busy`).
- **Bosses** (`game/quirks.ts`, `tests/quirks.test.ts`): eighteen new tricks, nearly all of them one boss's alone, in place of about fifty shared spins, leaps, volleys, puddles and dashes. Seventeen or fewer still have the red spin (it was nearly all of them). Plus habits (`HABITS`): some hold a swing late, some hit and run, some wait for you to go first, some do more of what's worked, one goes through his moves in order.

## Version 13: the Compendium, the Wireless and the Parade (live)
- **The Compendium** (`zones/games.ts`, `world/compendium.ts`, `game/house.ts`, `rig/parlour.ts`): opens after Monday, a box in the Sewing Room. A board with four pieces going round it (`pieceAt`; the next square's marked), snakes and ladders that move you, a Spinner to jump (`armAt`), then **House Rules**. He rolls, and that's how many swings he gets; he counts them aloud. Hitting him before he's done only half counts, and it counts half as much again while it's your go (`turn`). Later on two dice, a bit of cheating, and squares that light up by colour. Prize: the Other Die (rolls when you finish somebody) and a cell.
- **The Wireless** (`zones/radio.ts`, `world/wireless.ts`, `game/onair.ts`, `rig/wireless.ts`): opens after Cut and Paste, on the wall in the Spill. A dial whose stations burst on when the needle's on them, valves that glow and then burn, then **The Announcer**, who can't be seen: he's got a shadow, footprints, footsteps you can hear to one side of you, and he says what he's about to do. He shows up mid-swing, and for a bit when he's cut or just missed. Later on somebody else does some of the footsteps. Prize: a Box of Quiet (they don't wake each other) and an inkwell.
- **The Parade** (`zones/parade.ts`, `world/route.ts`, `game/blimp.ts`, `rig/march.ts`): opens after the Committee, a window on Ruled Street. Floats coming the other way, always with room on one side, a grandstand you can climb, then **The Balloon**, forty feet of you with the wrong ears. Wind in four winches to haul him down, or let him miss with all of him. Later on he treads on the winches, and somebody lets go of the end. Prize: the Drum Major's Mace (each cut in a row lands harder).
- `giantOf` in `game.ts` says which giant's working; hazards are in `works.ts`, tested so they never clear a room by themselves. Six new enemies, three trinkets (Lost Die, Crystal Set, First Prize), three coats, more notes. The three endings share a shape (`zones/ends.ts`).

## Version 12: Harder, on purpose (live)
Asked for: slower stats, enemies that take some beating, more of them, better tactics, clearing an area that feels like something, the colours further in, more phases. Everything to do with how hard it is lives in `game/scale.ts`; tests in `tests/scale.test.ts`.
- **Him**: the first ten points in a stat count in full, the next ten for half, then a fifth (`worth`). Levels cost about half as much again and climb faster. A whetstone is 4% (was 14%; there are over thirty of them), a sharpening 5%. After the first few, inkwells and cells only add another every fourth one, and the wells run deeper instead. An old save gets a putty rubber and a note to say so.
- **Them**: life and bite go by how far in a place is meant to be (`STAGE`, `PLACE`, `press`). A usual enemy takes 3 to 5 light cuts where you'd meet it. Leave a place till later and it has caught up most of the way (`caught`).
- **More of them**: 253 more (`world/crowds.ts`, worked out from where there's floor and then written down) on top of 359. 49 of those are **inked**: bigger, gold motes, a gold-edged bar, never flinch, three times the ink and always drop something.
- **Tactics**: they wake each other up, go round the sides while one has your front, hop back out of a swing (more of them, further in), come at you when you drink, and three can swing at once later on, though never in the same third of a second.
- **Rooms** (`game/rooms.ts`): a count in the corner; when a big one's nearly empty, SOMEBODY HEARD THAT and a last lot turn up. Emptying it the first time is a banner, ink, a filing and a drink, and it says *quiet* on the map for good. Every room in a place is A PAGE, KEPT: a bit more life for ever. They come back when you rest; the tick doesn't go.
- **The colours** are with Fully Posable (yellow), Return to Sender (blue) and The Christmas Special (red). The three who used to have them leave a clue instead. Thirteen bosses before the end, and all thirteen are on the main road in the guide.
- **Phases**: the Proofreader has a second. The three with the colours get up again with a second bar. **The First Draft has three bars**: the third time he has put your colours on, in the wrong places. New moves for the second halves of the Conductor, King, Dragon, By Her, the Weatherman, the Hands, Player Two, the Supply Teacher and Sunday. New specials: `volley`, `rays`, `bolts`. `lives`, `turn3`, `music3` and `only3` in `moves.ts`.
- Only enemies within 95 m are built, so resting is quicker than it was (0.2 s, with nearly twice as many of them).

## Version 11: the Paste-Up, the Mantelpiece and Head Office (live)
- **The Paste-Up** (`zones/paste.ts`, `world/pasteup.ts`, `game/gum.ts`, `rig/pasted.ts`): opens after the Supply Teacher, a page in Margin Court. Guillotine blades (`bladeAt`), the Light Box, then **Cut and Paste**, two bosses at once. He puts gum down and she comes for whoever is stuck in it; he pastes her back together unless he's stopped. Whichever goes first, the other gets some of it back and picks up their tools. Prize: a Pot of Cow Gum (heavy cuts stick them) and a cell.
- **The Mantelpiece** (`zones/mantel.ts`, `world/mantelshelf.ts`, `game/monday.ts`, `rig/shelf.ts`): opens after the Weatherman, the fireplace on the Landing. Pendulums, then **Monday**, a cat the size of a house who isn't on the shelf with you. She can only be hurt when a paw has missed and the claws have caught, or when she has bitten the shelf. She isn't beaten, she goes to sleep. Prize: her claws, a weapon with one on each hand.
- **Head Office** (`zones/office.ts`, `world/headoffice.ts`, `game/committee.ts`, `rig/suits.ts`): opens after What The Hands Make, a lift in the Compass Tower. The Typing Pool, Filing (drawers shoot out), then **The Committee**: five suits, and only whoever has the gavel can be hurt. They pass it about. Prize: the Gavel (a perfect turn brings it down on them) and an inkwell.
- `game/works.ts` runs all three moving hazards. In `moves.ts`, `pair` is two bosses sharing a fight, `giant` is one that's off the platform.
- Six new enemies, trinkets, three coats, more notes. The map's list of places goes into a second column when it's full.

## Version 10: the Blackboard, the Television and After Lights Out (live)
- **The Blackboard** (`zones/chalk.ts`, `board.ts`, `game/chalk.ts`): opens after the goldfish, Ruled Street. Class Four, the Long Division (board dusters wipe the floor and anybody on it), then the Supply Teacher: he turns his back to write (hit him, then hold still), sets sums with the answers on the floor, throws the duster. Prize: the Board Duster (a hair's-breadth dodge slows everybody near) and a cell.
- **The Television** (`zones/telly.ts`, `channels.ts`, `game/telly.ts`): opens after the Punchline, Vanishing Square. Behind the Glass, Studio Four, Between Channels (the channel changes the rules: the film, the moon is light, snow hides you, the test card stops everybody), then the Weatherman: clouds that follow, fronts to jump, a wind. Prize: the Umbrella (guarding costs half; the heavy cut blows them back) and a cell.
- **After Lights Out** (`zones/lights.ts`, `shade.ts`, `game/lights.ts`): opens after UltraGuy, By Her, on the Landing. The bedroom and Under the Bed (every so often somebody looks in, and everything has to be a toy), then What The Hands Make, with their shadow on the sheet behind doing what they are about to do. Prize: Your Own Shadow (repeats each cut, a third as hard) and an inkwell.
- Six new enemies, three trinkets (Stub of Chalk, Coat Hanger Aerial, Night Light), three coats, 21 pages of notes. The map's list of places now shrinks to fit the window.
- Also put right: the directions to the Funnies said left; it's right.

## Version 9: the Fish Tank, the Funnies and the Fridge Door (live)
- [x] **The Fish Tank** (a tank in the Spill; `zones/tank.ts`, `world/aquarium.ts`, `game/tank.ts`, `rig/fish.ts`): under water, so jump is a stroke and you come down slowly (`SWIM`); air runs out and you get it back standing in bubbles (`stones`). Tetras, Divers. Somebody looks in
- [x] **The Goldfish** (`goldfish`): sucks you in (and your air), blows bubbles, and every so often forgets who you are. Hit him then
- [x] A Short Memory (some of what hurt you comes back if nothing else does), the Airstone, Fairground Gold
- [x] **The Funnies** (a newspaper in Vanishing Square; `zones/funnies.ts`, `world/strips.ts`, `game/funnies.ts`, `rig/comic.ts`): a week in six panels, where nobody moves till you're in theirs (`still`), and the noises fall on you. Extras, Balloons
- [x] **The Punchline** (`punch`): says he's going to do it, and then does it late. Skins on the floor: he slips on them as well
- [x] The Exclamation Mark (every third is a word), BIFF, POW, AND SO ON, the Staple, Newsprint
- [x] **The Fridge Door** (a fridge on the Landing; `zones/fridge.ts`, `world/crayon.ts`, `game/fridge.ts`, `rig/wax.ts`): her drawings, all of them. The floor is lava on a clock (`lavaAt`), cushions aren't. Sticks, Pups
- [x] **UltraGuy, By Her** (`dad`): shouts what he's doing. A shield you go round, tag (hit him and he's It), and at half his sword is bigger
- [x] Her dog, who comes with you; the Gold Star; Burnt Orange
- [x] The map and the route-finder pack a grid square into one number: `32768` a column now. It was `8192`, and the world had gone past it

## Version 8: the Cabinet, Dead Letters and the Snow Globe (live)
- [x] **The Cabinet** (opens after Fully Posable, a coin machine in the Landing; `zones/arcade.ts`, `world/cabinet.ts`, `game/arcade.ts`, `rig/coin.ts`): shots down five lanes with shields to stand behind (`boltAt`), a maze of dots that gives you something if you eat every one, Bytes, Invaders
- [x] **Player Two** (`p2`): drawn at a dozen frames a second, lights up the squares of the board, drops blocks on yours, conjures Bytes at half. When he's down he counts from nine: hit him, or he puts in another coin
- [x] Ten in a Row (every tenth cut that lands gives breath and a cell), the Other Coin, Player Two's blue
- [x] **Dead Letters** (opens after the Telephone, a letterbox on Ruled Street; `zones/post.ts`, `world/mail.ts`, `game/mail.ts`, `rig/mail.ts`): parcels out of slots (`slotAt`), brass tubes you ride in, Posties, Rubber Stamps
- [x] **Return to Sender** (`postmaster`): holds his hand out, and sends back anything you hit him with. Rings, squares, parcels, sacks
- [x] The Rubber Stamp (its heavy says PAID, and they are hurt more till it dries), IN TRIPLICATE, Sealing Wax, Pillar Box
- [x] **The Snow Globe** (opens after the Final Cut, a glass ball on the Terrace; `zones/globe.ts`, `world/globe.ts`, `game/globe.ts`, `rig/yule.ts`): ice that slides, somebody who picks it up (`joltAt`), Carollers, Penguins
- [x] **The Christmas Special** (`thaw`): rolls at you, turns the whole place over (jump), and melts at half
- [x] The Scarf (hold jump to come down slowly), Sleigh Bell, Fresh Snow

## Version 7: the Toy Cupboard and the Cutting Room (live)
- [x] **The Toy Cupboard** (opens after the Conductor, a box in Margin Court; `zones/toys.ts`, `world/toybox.ts`, `game/toys.ts`, `rig/toy.ts`): a train on a loop (`trainAt`), the Marble Run (`marbleAt`, one side always clear), Tin Soldiers, Jacks
- [x] **Fully Posable** (`poser`): shouts each move first. At half his string sticks, and what he shouts is the one *after* this. A fist that goes out and comes back, rows of marbles with a gap
- [x] The Ultra Punch (its heavy launches), REAL PUNCHING ACTION, the Winding Key, Factory Colours
- [x] **The Cutting Room** (opens after the dragon, a light in Vanishing Square; `zones/cuts.ts`, `world/film.ts`, `game/cuts.ts`, `rig/reel.ts`): tape that puts you somewhere else (`splices`, `ports`), one bad join, one hidden room, the Joiners (`joinAt`), Outtakes that fluff it first, Clappers
- [x] **The Final Cut** (`editor`): marks where you're stood, puts you back there, then cuts it. Shears that close, jump cuts
- [x] Take Two (once between rests, being rubbed out doesn't take), Leader Tape, Black and White
- [x] The bag now shows the powers bosses have left you

## Version 6: the Score and the Edge of the Map (live)
- [x] **The Score** (opens after the Sitter, a sheet of music in the Long Gallery; `zones/score.ts`, `world/tune.ts`, `game/score.ts`): everything keeps to one beat (`BEAT`). Notes come down the lines of the Stave, piano keys play themselves, Crotchets and Second Fiddles. Cuts that land on the beat go deeper in here
- [x] **The Conductor** (`maestro`): waits for the beat before he starts, so every swing lands on it (`cue`, `hold`); five red lines to stand between; a rest where you mustn't move; quicker at half
- [x] The Baton (keeps the beat wherever you take it), FOUR FOUR TIME, the Tuning Fork, Ivory Key
- [x] **The Edge of the Map** (opens after the King, a map at the top of Compass Tower; `zones/edge.ts`, `world/chart.ts`, `game/edge.ts`): a wind that takes a breath first and mountains to hide behind, a paper sea, Compass Roses, Something in the Sea
- [x] **Here Be Dragons** (`dragon`, `rig/beast.ts`): the first boss that isn't a person. Bites, claws, a tail if you crowd it, a sweep of fire, rings, flyovers, and burning paper that stays burning
- [x] A Warm Coal (a full heavy leaves fire behind it), the Cork Lifebelt, Vermilion
- [x] Portraits for everything small in the bag's Who page

## Version 5: the Pop-Up
- [x] The Pop-Up (opens after the Clean Slate, a book on a shelf in the Stacks): scenery that folds up as you come near (`src/world/fold.ts`), pages that shut on you (`claps`, `clapAt` in `zones/popup.ts`), Paper Dolls and Cranes
- [x] **The King of One Sheet** (`king`): rows of teeth, folds into a crane and dives, drops a castle wall with one window in it (`src/game/popup.ts`)
- [x] The War Fan (its heavy blow sends shots back; A THOUSAND CRANES), the Bone Folder, Sugar Paper
- [x] A way of carrying each weapon (`CARRY`), a way of standing for each enemy (`WAYS`), and flinches that depend which side it came from (`anims.ts`)
- [x] Tests split up so they run side by side (`tests/reach-*.test.ts`)
- [x] Every boss proved reachable in order from a fresh game, three ways round (`tests/onward-*.test.ts`, `tests/progress.test.ts`)
- [x] A map that starts blank and is drawn as places are found, and a compass (`tests/atlas.test.ts`)
- [x] What each win opens, said out loud; footprints to follow (N); lights over open doors; a pool of ink back from every boss; Where to next

## Balance, as it stands (bot, at the level and kit a player would have)
**Version 18**: three sketchbooks (save slots). `src/game/save.ts`: slot 1 keeps the old key, so older saves are already in it; the others are `.2` and `.3`, and `.book` says which was last open. `Game.load` swaps runs without a reload and clears what the last one left behind.

After it: boss bars run right out; `Game.haven` keeps everything off him at a lamp until he walks 3 m or starts something; the ink back out of a boss's room shows as soon as they are down (it used to wait for the body to be cleared away).

**Version 19**: every weapon ends it its own way. `src/game/finish.ts`: `FINISH` has an animation, when each blow lands (`hits`: all but the last share one crit between them, the last is `critMul` of one, and only the last can kill) and `cues` (what is drawn in the air, and heard). `Finisher.draw` puts strokes in front of them; `Enemy.impale(hits)` jolts them on each and drops them on the last. `Enemy.dye`, `hop` and `squash` are only for looks. A hold is now one press kept down for `holdAt` (0.17 s or more): a second tap, or a slow first one with quick weapons, used to turn into the heavy.

**Version 20**: finishers have a sound and a feel, and the buttons shown are the ones on your pad. `audio.ts`: `seize` (music and weather drop away), `bite` per small hit, `draw` (a breath in that stops dead), `riposte` (a crack, then the slam, with an echo of its own wherever he is); `make` and `pitch` in `finish.ts` say which weapon sounds like what. `input.feel()` plays a run of vibrations; `feel` on a finish is its own texture on the way to the last blow (snips, drum roll, telephone). Options has Vibration (off, soft, full). `core/pads.ts` knows Xbox, PS5, PS4 and Switch: goes by the pad's id, or by Options/Controls > Controller. Anything that names a button should ask it (`key()`), and never write one out. Not yet tried on a real pad.

**Version 21**: common enemies don't fall over and lie there any more. `src/game/leaving.ts`: five ways off the page: `rub` (a putty rubber goes over them a line at a time), `run` (they melt into the pool), `ball` (screwed up, thrown, bounces, soaks up the ink), `burn`, `thin` (back through the pencil lines to nothing). `wayOf` picks: burning ones burn, blunt weapons crumple, the brush makes them run in its own colours, the gun thins them, `MADE` says what each was made of, and never the same twice running if there's a choice. The work's in the shader (`uGone` in `ink.ts`: one program, so nothing to compile on the first death); four new looser falls in `anims.ts`; pools spread from under them (`fx.pool`). Bosses still go the old way. `Leaving.force = 'rub'` to look at one on purpose.

**Version 22**: every boss has an ending of their own, and it's what their banner says. `src/game/endings.ts`: `ENDINGS[kind]` is a pose to go to (`act`), how long it takes (`dur`), and `run(s, t, dt)`, with `Ending` as the stage: `s.way` (the shader's ways off the page: `part` `fold` `off` `blocks` `wipe` `staves` `unwind` `press` `loose`, on top of Version 21's), `s.prop` for things that weren't there, `s.slice`/`s.limbs`/`s.copies` to stop him being all one thing, `s.on(t, …)` for once, `s.pool`. Everything it adds is taken away again by `stop()`, which a reset calls too. No real lights: adding one recompiles every shader. A boss knocked flat by a finisher is stood up again for it. Monday, the Balloon and the First Draft keep the ones they had (she purrs now, and he makes the noise). `tests/endings.test.ts` fails if a new boss hasn't got one.

**Version 23**: he walks through the page doors (`player.walk(x, z, yaw, door, done)`, a `busy` with a `stroll` in it: `STROLL` metres a second on his own legs, `HERO.part` on the upper body, paper and ink at the sheet), and what you pick up is shown in the popup that describes it: `hud.item(title, text, icon?)`, with `prizeIcon(z)` for what a boss leaves. The Professor's door is a long way from his room, so he walks a few steps and is put there. Icons are drawn by `studio.pump`, which only runs in real frames: under `__hold` call it yourself.

**Version 24**: they come round. `src/game/paths.ts`: a `Field` is worked outward from him over a half-metre grid, a millisecond or so a frame, and whoever can't walk straight there asks `paths.way`; `footing` is where to put a foot, so a staircase isn't a wall. It has to be worked on every frame, not just the ones somebody asks in, and it's tested on the same time allowance it gets in play. Bosses have an entrance each: `src/game/entrances.ts`, `ENTRANCES[kind]` (`late`: nobody's there until he's a few steps in; `cam`: shots measured in the boss's own height; `named`: when you're told who it is), run by `Entering`, which is an `Ending` the other way round. The first time it's the film; after that it's got through in two and a half seconds while he's free to move. The Receiver is on a real cord, `src/rig/cord.ts`: limp until it's swung, then `player.flick` says which way it goes. Never export anything called `then` from a module: it will never finish loading.

**After Version 17** (four fights each). Breath: nothing comes back during a roll, a cut, a charge, a plunge, an art or a jump; 0.6 s after it, or 1.25 s if he has run dry (`regenDelay`, `winded`). Anger (`ANGER` in `enemy.ts`): once they have seen you they see 30 m or more, look for 9 s, come 62 m, and being hit keeps them at it for 10 s whatever the distance; they mend on the way home, and cannot be stabbed in the back while they do. Things to break and chests are in `src/world/clutter.ts` (worked out once, written down) and `src/game/smash.ts`. The King: careful 5 of 12, mashing 0 of 12 (Fans, Brush, Exclamation Mark), at 4400 life and 385 posture. Straightedge: careful 16 of 16, mashing 0 of 4.

**After Version 16** (three or four fights each against the Straightedge, the Clean Slate and the King, so rough). Guarding too early on purpose, wins: both hands 26 of 27, one hand 14 of 18, a pair 25 of 36 (before the Shears were strengthened). Shooting takes 40 to 70% off what the Edge Blade is hurt. Mashing beat the King 3 of 3 with the Fans, the Paws, the Wash Brush and the Exclamation Mark; with more life, more posture and his crease coming sooner it is 2 of 4 with each, and careful is 2 of 4 (Edge Blade), 3 of 4 (Stamp), 3 of 4 (Fans). Still the one to watch.

**After Version 15** (three to nine careful fights each, so rough): most were beaten every time. The closest, on their final numbers: the Weatherman 6 of 9, the First Draft 7 of 9, the Inbetween 4 of 6, the Running Colour 4 of 6, the King 6 of 9, the Lamp 7 of 9, the Announcer 5 of 6. Mashing won nothing except one of three against House Rules and one of three (twice) against the Lamp. If the dragon goes soft again, it is because its big floor patterns do nothing to somebody already standing under it (`min` on sweep, swoop and inferno). House Rules and the Committee are still on the easy side for a careful bot.

**After Version 14** (three to six careful fights each, so rough; mashing won none of its three against anybody): seven were beaten every time (the Straightedge, Number Eight, the Sitter, the Conductor, the Running Colour, the Clean Slate and the Telephone), and so were Here Be Dragons, Fully Posable, the Christmas Special, the Doubt, the Goldfish, the Supply Teacher and the Committee. Lamp 6 of 6 and the Final Cut 2 of 3 after easing; the Proofreader about 2 in 3; Player Two and UltraGuy, By Her 2 of 3; the Weatherman 3 of 6 (Version 13 on the same day: 2 of 6); Return to Sender 3 of 6 (Version 13: 2 of 6); the King of One Sheet 2 of 6 (Version 13: 3 of 6), given longer pauses since and not measured again. The rest weren't fought again. The table below is older.

Wins out of ten, careful bot then button-masher. Ten fights each (Lamp: twenty), so give or take two.

| Boss | Level | Careful | Mashing |
|---|---|---|---|
| Proofreader | 8 | 10 | 4 |
| Straightedge | 18 | 10 | 1 |
| Number Eight | 20 | 9 | 4 |
| Sitter | 21 | 8 | 4 |
| Conductor (harder since; 5 and 8 fights) | 23 | 10 | 4 |
| Running Colour | 22 | 4 | 3 |
| Inbetween | 23 | 9 | 0 |
| Clean Slate | 25 | 10 | 7 |
| Telephone | 26 | 9 | 4 |
| King of One Sheet | 28 | 7 | 2 |
| Here Be Dragons | 30 | 9 | 4 |
| Fully Posable (9 and 8 fights) | 26 | 10 | 6 |
| The Final Cut (6 and 8 fights) | 31 | 7 | 3 |
| Player Two (8 fights each) | 27 | 6 | 4 |
| Return to Sender (8 fights each; a little tougher since) | 28 | 8 | 6 |
| The Christmas Special (8 fights each; a little tougher since) | 32 | 9 | 5 |
| Lamp | 29 | 9 | 7 |
| First Draft | 31 | 10 | 5 |
| The Doubt | 34 | 7 | 0 |

Only a handful of runs each, wins out of runs: the Goldfish (level 29) careful 4 of 5, mashing 2 of 5; the Punchline (30) careful 5 of 5, mashing 0 of 5; UltraGuy, By Her (33) careful 4 of 6, mashing 2 of 6; the Supply Teacher (30, a touch tougher since) careful 9 of 9, mashing 4 of 8; the Weatherman (31) careful 6 of 6, mashing 1 of 7; What The Hands Make (34) careful 6 of 7, mashing 0 of 7; Cut and Paste (33) careful about 9 of 13, mashing 1 of 6; Monday (34) careful 6 of 6, mashing 0 of 4 (the bot never mistimes a jump, so expect worse); the Committee (37) careful 9 of 11, mashing 0 of 5; House Rules (36) careful 9 of 9, mashing 1 of 6; the Announcer (35) careful 10 of 14, mashing 0 of 5; the Balloon (38) careful 12 of 12, though it takes over two minutes and most of his drink. (The bot can't be fooled by not seeing the Announcer, and it can't mash the Balloon at all.)

A swing gets one go at you: dodge it and the tail end can't clip you (`deal` in `enemy.ts`). The Lamp and the First Draft swat you off if you stand there hitting them (`crowd` in `moves.ts`).
The Running Colour is still nearly even, and the Slate and the Lamp are still the easiest to mash. The gun is the strongest way to play: watch that. The bot doesn't use the bag.

## Not tested (needs a person)
A real mouse or pad, how it sounds, frame rate on a visible screen (a frame costs about 10 ms at 1440 by 810 here), jumping sweeps in a real fight, whether a first-time player finds their way.

## Ideas left over
Cannon heads for the Ultra Gun. A fourth colour. More for Scratch to do. Touch controls.

## How to test
Dev server `underdrawn` (port 5176). In the console: `__hold = true`, then `__ug.agg(kind, mode, runs, level)` for bot fights,
`__ug.sheet(kind, move)` for a swing frame by frame. The browser pane is usually in the background, so step frames by hand with `__ug.tick(1/60)`.

**Version 25.** The dragon stopped fighting for good after his long tail sweep: the sweep's patch of danger put its own clock back every frame, so it was never cleared, and he will not start anything while one of his own is still going. It is cleared when he has finished with it now, no patch can outlive its time by more than a second, and any boss who can see you and has done nothing for 9 seconds forgets whatever he was waiting for. `tests/stuck.test.ts` checks every lingering boss hazard lets go.

**Version 26.** Nothing they throw goes through anything any more. `src/world/cover.ts` goes by the scenery that's been drawn, not the boxes that he walks round, and by the moving things wherever they've got to; it reads the triangles in a bit at a time as he comes near (about 0.03 ms a frame). Shots, slash waves, beams, pulses, scorch lines, the fist and the snowball all use `game.blocked`. Weeds and shadows still let things through, on purpose. Ordinary enemies don't throw without a clear line; bosses still do, so that hiding doesn't stop a fight. The red darts have gone: `src/game/bolts.ts` has one sort for each of the 35-odd that throw, with its own shape, sound, colour and way of going (arcs, curves, weaves, bounces, a baton that comes back). A test has every one of them landing on somebody who stands still. Also: the way in to Punch, in The Funnies, was still being offered 48 m back, at the wall from before the Small Ads went in. It's at the fog now, and `tests/fogs.test.ts` checks every boss's door for the same thing.

**Version 27.** He can jump up on to stairs. In the air he's not let on to anything more than half a metre above where he set off (`lim`, so that he isn't over every wall), and that had been counting steps as walls: every flight in the game pushed him back down to the bottom of it. Steps are marked `hop` now, and being over one counts as having set off from it, so a jump that clears the whole flight gets on to the landing too. `tests/stairs.test.ts` finds anything that's shaped like stairs, however it was built, and jumps up it.

**Version 28.** The furniture's really there. `scripts/props.js` walks everywhere he can stand, finds whatever's drawn there that he'd have gone through the middle of, and writes `src/world/props.ts`: 534 things, of which about 200 break (plants, chairs, reels, valves, music stands, coals, parcels, floor lamps) and the rest are just in the way (sofas, desks, cabinets, tombstones, snow, the crowd at the parade). What breaks is taken out of the baked scenery whole (`Cover.scoop`) and put back when he rests (`mend`). Shots, his and theirs, break things now, and a swing that finds a wall chips it. The desk lamps are solid too. Anything on top of an item, a lamp, a door, a chest or somebody's place was left alone. `tests/scenery.test.ts` checks that, and all the walking tests go round the new things. Also: a lamp's light is scaled to where it is (`lamp` in `MOOD`), since on snow or newsprint a whole one turned half the screen white, worst at the Churchyard outside the thaw's door.

**Version 29.** Nothing he's carrying goes in the floor. The arm with the weapon in it used to swing with the other one when he ran, so anything long came down (the brush was a metre under). It keeps to its pose now (`armW`), the brush, the umbrella and the compasses go back over his shoulder like the rule and the stamp, and he looks about and stretches without letting it down. For whatever's left (sitting at a lamp, having a drink), `Humanoid.lift` turns his wrist up until it's clear; that's off while he's hitting something, rolling or dead. The Receiver's on a cord, and still trails. `tests/carry.test.ts` has the numbers.

**Version 30.** Monday has been rebuilt, and she means it now. Her neck, legs and tail used to be separate shapes parked near each other, which showed the moment she moved; each is now one soft tube, redrawn every frame along a curve (`hose` in `rig/shelf.ts`), so her neck comes up out of her chest and goes into the back of her head wherever the head has got to. Her eyes are balls with slightly bigger shells for lids, squashed together afterwards, so a lid is always outside the eye. Stripes are painted on (`stripe`) rather than stuck on; she has cheeks; her pupils go wide before she strikes and to a pin when she is caught. Everything she does hurts more, by between a sixth and a third: her biggest are now as hard as any one thing in the game is allowed to hit. In her second half she takes the edge of the cloth in her teeth and has it in three goes (`HAUL`): faster than he can run, and you can see it slide and ruck up, but it is only the cloth that moves, so jump or roll. She will not pull you past her own mouth. Two lamb-and-coal pairs that the crowd-planner had put on her sideboard are gone; that was a mistake, and `mantel.test.ts` now checks that nobody ordinary is standing in any boss's room. The Cat's Paws have their claws on the right way round, and they come to a point.

**Version 31.** Who drew him, settled. His daughter did: she was four and three quarters, and it is on the fridge. The Blackboard and the Wireless had each been telling a different story, in which it was him, as a boy. What he drew on the board when he was seven, and had wiped off, was a horse (`theHorse` in `world/board.ts`), and that is why he tells her After Lights Out that he cannot do a horse. What was on the wireless is what she had been listening to, under the table, before she fetched the crayons. And nobody real has a name any more. The supply teacher has none; what he calls everybody is a smudge (`world/lost.ts`), blurred in the notes and rubbed out on the board; and three or four others in passing have lost theirs. The cat and the fish have kept them. `chalk.test.ts` checks both.

**Version 32.** You can hear him walk. He always had footsteps, but they were mixed at about the level of the wind, and went off by distance covered and not by his feet. Now each one is let go when a foot lands (`trod` in `rig/humanoid.ts`, `tread` in `core/audio.ts`): a heel and then the rest of it, left a bit lower than right, softer at a walk and heavier at a sprint, and different on stone, wood, paper, carpet, wet, gravel, snow and anything hard. They have been levelled against each other, to sit over the wind and under everything else. And the dog that used to follow him home from the fridge has gone. What she gives him instead is one of her own rules, NO YOU DID NOT (`didNot` in `game/fridge.ts`): somebody gets him, only they did not, once every three quarters of a minute. Anybody who had the dog has that now. Dog-Ear, who keeps the shop, is somebody else, and so are the scribbled ones.

**Version 33.** Places, not rooms. Seen from above, nearly every level past the Court had been box, doorway, box, doorway, in a straight line; and the rooms put into the middle of them in Version 14 had only seven plans between twenty-one of them. A `Box` can now have a `top` (how high it is just there, or nothing) and a `th` (how thick), and `World` goes by it for floors, walls, ceilings and rays, so there are curves, slopes, spirals and hills: `src/world/shapes.ts` makes them, `formed.ts` draws them from the same figures. `zones/plans.ts` has a plan for each of the twenty-one, and no two are alike. `zones/nooks.ts` knocks twenty-seven holes in the walls of the rooms on either side, with a loop, an apse, a tower, a cellar or a pier beyond, and `knock` in `formed.ts` cuts whatever scenery was hung across them. Notes for players are in `src/ui/changes.ts`, on the title page under What's new, and a test wants the newest version at the top of it. `more.ts` cuts holes in everything written before it, so it asks for all of that itself (`zones/first.ts`): load it first by accident and every layout has the old floor through it. `tests/plans.test.ts` walks all forty-eight. Enemies keep apart from each other only near him; it had been everybody against everybody, and it told after a dozen places.

**Version 40.** Pages with rules. `src/game/tricks.ts` has the `TRICKS` (boons with a `most`, which do something: `Tricks` is told about guards, near misses, dodges, cuts, shots, drinks and finishers by one-line calls in `player.ts`), the `PAIRS` (nothing's in two of them, and `pairOf` says so on the sheet), and the `TWISTS`. `choices` always lays out a trick while there are any left, and nothing but after a page with a rule. A rule is drawn up before the page is saved, in `save.run.rule`, so leaving doesn't get you another one. `Enemy.stout` is how much more, or less, of them there is, without making them hit harder. Next: something to go past page 10 for, and perhaps the same run for everybody once a day.

**Version 39.** Further down the Margin. It went stale because nothing new turned up after page 10, four guests came round in the same order, and the page never changed. `margin.ts` is in chapters of `LONG` pages now: the last of each is `host()`, anybody in `downed` but the first, the Doubt and the Word, not seen in the last eight, and `Game.leap` takes him to their own room (it's a rematch with the run carried across the `reset`) and back. Between chapters there's a `fork`: two `WAYS`, each with a catch and something for it, and a different one of `LAYOUTS`, put up by `Drawing` as boxes that get turned off and on; `Game.page` lights it like the zone its host is from. A run is kept in `save.run` at the start of every page (`keep`), and `starts`/`owed` say where else you can begin and with how much. Bosses get 3% a page on top of what they'd be in a rematch. A bot at level 45 gets to about page 17 from the top. Next: things to pick up that change how you play, pages with a rule of their own, and something to go past page 10 for.

**Version 38.** Lights back on. The wall round the Sitter's arena (and the Editor's, the Father's and Cut and Paste's) had points in it a tenth of a millimetre apart, so there were triangles with no size and no normal; `normalize(0)` isn't a number, and one dot of that, put through the bloom, is a whole black frame. Whether it was drawn depended on the angle, so it flickered. `round` in `arenas.ts` leaves those points out now, `faced` in `brush.ts` gives anything without a normal one that goes up, and the bloom ignores whatever isn't a number. `tests/arenas.test.ts` checks that everything's facing some way.

**Version 37.** Not another square room. Twenty-four of the places where somebody's waiting were a square floor with a door in it. `src/world/zones/arenas.ts` has a plan for each, measured from the middle of the floor and facing the way you come in, made of four things: `round` (a wall round the outside, whatever shape's left inside it, always with the way in left open, and nothing you can stand on top of), `step` (up to walk on, half a metre at a time), `block` (something to get behind), and `ground` (hills). `Fx.relief` says how high the floor is, so that `disc` and `line` drape themselves over it, and `Quirks.ground` goes up steps and slopes too; the fronts, the falling words, the marbles and the sums go by the floor under them and not by the arena's. `tests/arenas.test.ts`: no two alike, there's room at the door, whoever it is can get to you, and there's nowhere you can stand that they can't follow. Left as they were, since they had shapes already: the slate, the ring, the mantelpiece, the nave, the court and the Verso.

**Version 36.** The Last Word. The Doubt went from 6100 health to 11000 and its cuts from the low thirties to the mid forties and fifties, with shorter pauses, longer strings, and four new moves (`flick`, `round`, `through2`, `every`). Putting it down doesn't finish it any more: `Game.killed` hands it to `LastWord.fall` (`src/game/lastword.ts`), which plays the film (red lines up off the page and into him, the night in from the edges), makes a `word` out of what's left, and wakes it. The Word (`src/rig/word.ts`) is a dragon made out of one line, with a nib for a head: its rig is drawn in world space every frame, so its root never moves, and the controller says where the chest and the head are to be. It stabs (and gets stuck), underlines, crosses you out from the air, drops its pens, falls on you, sends three full stops after you, and at half health writes across the arena in letters taller than you are: the only safe place is the space between the words (`LINES`, `gapsIn`). `LEAD.word` is `doubt`, so prizes, the ink, the rematch and the true ending all still hang off the Doubt; they wait until the Word has come undone and the little one's gone with it. Dying to either starts from the Doubt.

**Version 35.** The four corners. Nobody could've known where they were: the bag counted them and that was all. Nine says where each one that's missing is (`CORNER_AT` in `words.ts`), as soon as he's got all three colours or the First is down, and marks them on the map and compass (`marked` in `game.ts`; `n9t` in the save is that Nine's said). If it's Nine's own that's missing, Nine's marked, told or not. The ones lying about are scraps of paper in a shaft of light now (`scrap`), and the page says who to ask.

**Version 34.** Claws out. Monday was open for 3.2 to 3.5 seconds after every miss; it's 1.9 to 2.2 now, and a slam can run straight on into the other paw's swipe (which cuts it to 1.45). Winds, sweep and pauses are all shorter; the hairball's gone (the special is `lobs` now, for the balloon); 5000 health instead of 6000, or it dragged. In her second half her clock ran 14% fast and the marks on the floor didn't: they do now. The bot takes 145 to 169 seconds and gets hit 4 to 9 times; it was 85 to 126, and 0 to 5. The Paste-Up was 81% blown out in the Light Box: duller paper, hardly any glow, and `dark: 0.26`. Shapes were drawn at exactly the height of what was under them, and flickered: `lift()` in `formed.ts` gives every material in a zone its own hair's breadth (5 to 18 mm: any more, and it's over the red rings on the floor, which are 20 mm up). A scan of every drawn surface in the twenty-one levels found about three hundred patches where two coincided; what's left is a few small props.
