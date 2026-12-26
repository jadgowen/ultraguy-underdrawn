// What's new, for whoever's playing: the newest at the top. Every version goes in here (tests/changes.test.ts says so), in plain words, and without saying who dies.
export interface Change { v: string; date: string; name: string; did: string[] }
export const CHANGES: Change[] = [
  { v: '41', date: '25 December 2026', name: 'P.T.O.', did: [
    'There are four new things to earn a long way down the Margin, and nowhere else to get them. They are yours to keep and use everywhere.',
    'Page 20: Ditto Marks, to wear. Every heavy blow that lands, lands again a moment later.',
    'Page 30: the Dagger, a weapon. Every cut leaves a footnote hanging on them, and the heavy one looks them all up at once.',
    'Page 40: a Treasury Tag, which is room to wear one more thing.',
    'Page 50: a coat that glows and leaves its mark wherever you walk, and something written at the very bottom of the page.',
    'The Margin menu shows what you have earned and which page the rest are on. If you have already been that far, finish any page and they are yours.'] },
  { v: '40', date: '25 December 2026', name: 'Pages with rules', did: [
    'Ten new things to pick up in the Margin, and these ones do something: a guard that shoots back, a dodge that leaves the floor burning, nibs that go round you, and more. There is always at least one on offer until you have had them all.',
    'Seven pairs of pickups do something extra together. When you have one half and the other turns up, it says so.',
    'From page 3, some pages have a rule of their own: the lights go off, it rains ink, there is just one of them and it is enormous, and three others.',
    'Get through a page with a rule and everything on offer afterwards is one of the good ones.'] },
  { v: '39', date: '25 December 2026', name: 'Further down the Margin', did: [
    'The Margin comes in chapters now: four pages of whoever turns up, then somebody you have beaten before, in their own arena. Almost every boss in the game can be waiting, not just four of them.',
    'After each chapter there are two ways on. Each shows you who is at the end of it, what is going to be harder, and what you get for that.',
    'The page is drawn differently for every chapter, with things to get behind and up on, in the light of wherever you are heading.',
    'Leave whenever you like: it keeps your place, and you can go on from the start of the page you were on with everything you had.',
    'Once you have finished a chapter, you can start a new run from any you have got to. You pick up a few things first, but not as many as you would have had coming the long way.'] },
  { v: '38', date: '25 December 2026', name: 'Lights back on', did: [
    'Fixed the screen flickering black all through the fight with the Sitter. Three of the other new arenas could have done the same, and they are fixed too.',
    'Nothing else in the game can black out the screen in that way any more.'] },
  { v: '37', date: '25 December 2026', name: 'Not another square room', did: [
    'Twenty-four boss arenas have been rebuilt, each around whoever is waiting in it. No two are the same shape.',
    'Some are not flat any more: there is a hill to fight over, a bowl everything runs down into, a stack of pages, a table to climb on, and a bed nobody has made.',
    'Some have things to get behind: piles of books, building blocks, sorting counters, desks, baffles, and a film reel as big as a room.',
    'Some are not square: an island with a coast, a ring to go round, a crossroads, and two halves that only just meet in the middle.',
    'The red marks that tell you where not to stand now follow the ground, up steps and over hills.'] },
  { v: '36', date: '25 December 2026', name: 'The last word', did: [
    'The Doubt was far too easy for the end of a game this long. It has much more health, hits a good deal harder, waits less, and strings more of its cuts together.',
    'It has new moves in both of its halves, and it no longer puts up with somebody standing next to it and swinging.',
    'And when you put it down, that is no longer the end of it. We will not say any more than that, except that you should bring all of your flasks.',
    'If you lose, you start again from the beginning of the fight. What happens in between is shorter the second time, and you can skip it.'] },
  { v: '35', date: '25 December 2026', name: 'Four corners', did: [
    'Number Nine now tells you where the torn corners are. Once you have all three colours, talk to them, and they will say where each one you are missing went.',
    'After that, the missing corners are marked on your map and your compass. If the one you are missing is Number Nine\'s own, Number Nine is marked instead.',
    'The corners look like corners: a scrap of paper in a shaft of red light that you can see from across the level.',
    'The page in the Cathedral tells you who to ask, if you have not got all four.'] },
  { v: '34', date: '25 December 2026', name: 'Claws out', did: [
    'The cat on the mantelpiece is a good deal harder. Her paws are stuck for not much more than half as long, everything she does is quicker, she rests less, and she strings her swipes together. Pulling one paw free can mean that the other is already coming.',
    'She no longer coughs anything up at you. In return, she has a little less health.',
    'The Paste-Up is no longer washed out: the lights are down, and you can see what is on the page.',
    'No more flickering floors and ramps: Reception, The Cuttings, You Are Here, and everywhere else that was redrawn last time. Some door frames and shop windows did it as well.'] },
  { v: '33', date: '25 December 2026', name: 'Places, not rooms', did: [
    'The middle of 21 levels has been torn out and drawn again, each in a shape of its own: a telephone dial, a helter-skelter, girders to climb, a maze of post, a hill with a church on it, a stairwell in the dark, and fifteen more.',
    'Walls have been knocked through in 20 levels. There are 27 new places off to the side, with towers, cellars, back alleys and islands, and something to find in each.',
    'Curves, slopes, spirals and hills. Until now, everything in the game was made out of straight-edged boxes.',
    'More ways up, down and round: balconies to drop from, short cuts, and fights on more than one floor.',
    'It no longer slows down the more places you have been to.',
    'This change log.'] },
  { v: '32', date: '25 December 2026', name: 'Footsteps', did: ['You can hear UltraGuy walk and run, and it sounds different on stone, wood, paper, carpet, gravel, snow, wet floors and ice.', 'The dog no longer follows you. That boss now gives you No You Did Not: every so often, a hit on you does not count. If you had the dog, you have this instead.'] },
  { v: '31', date: '25 December 2026', name: 'Who drew him', did: ['The story now agrees with itself about who first drew UltraGuy.', 'Real people’s names have been smudged out.'] },
  { v: '30', date: '25 December 2026', name: 'The cat', did: ['The cat on the mantelpiece has been rebuilt, hits harder, and pulls the cloth much more strongly.', 'Nobody else wanders into her fight.', 'The claw weapons point the right way.'] },
  { v: '29', date: '25 December 2026', name: 'Long weapons', did: ['Long weapons rest on his shoulder, and nothing he carries goes through the floor.'] },
  { v: '28', date: '25 December 2026', name: 'Solid furniture', did: ['Over 500 pieces of scenery are now solid, and about 200 of them break.', 'The last lamp in the Snow Globe no longer whites out the screen.'] },
  { v: '27', date: '25 December 2026', name: 'Stairs', did: ['You can jump up on to stairs without being stopped in mid-air.'] },
  { v: '26', date: '25 December 2026', name: 'What they throw', did: ['Nothing thrown goes through walls or scenery any more.', 'Enemies each throw something of their own.', 'The boss door in the Funnies is where it should be.'] },
  { v: '25', date: '25 December 2026', name: 'The dragon', did: ['The dragon no longer stops fighting after his tail sweep.'] },
  { v: '24', date: '25 December 2026', name: 'Finding you', did: ['Enemies find their way round walls and stairs.', 'Every boss has an entrance of its own.', 'The Receiver swings on a real cord, and reaches further.'] },
  { v: '23', date: '24 December 2026', name: 'Doors and pick-ups', did: ['UltraGuy walks through the boss doors.', 'What you pick up is shown to you.'] },
  { v: '22', date: '24 December 2026', name: 'Endings', did: ['Every boss goes in a way of its own.'] },
  { v: '21', date: '24 December 2026', name: 'Off the page', did: ['Ordinary enemies are rubbed out, melted, screwed up, burned or faded away.'] },
  { v: '20', date: '24 December 2026', name: 'Finishers you can feel', did: ['Finishers have a sound of their own, and the controller shakes.', 'Button prompts match your controller: PlayStation, Xbox, Switch or keyboard.'] },
  { v: '19', date: '24 December 2026', name: 'Finishers', did: ['Every weapon has its own finisher against a stunned enemy.', 'Tapping light attack always gives you the light attack.'] },
  { v: '18', date: '24 December 2026', name: 'Three sketchbooks', did: ['Three save slots.', 'Boss health bars run all the way out.', 'Enemies leave you alone at a lamp.', 'The way back out shows as soon as a boss is down.'] },
  { v: '17', date: '24 December 2026', name: 'Stamina', did: ['Stamina takes longer to start coming back.', 'Enemies stay after you for longer once they have seen you.', 'Things to break, and chests to open.'] },
  { v: '16', date: '24 December 2026', name: 'Grips', did: ['Weapons are held in both hands, in one with the blaster, or one in each.'] },
  { v: '15', date: '23 December 2026', name: 'Ways of walking', did: ['Everybody moves like themselves.'] },
  { v: '14', date: '23 December 2026', name: 'Room to breathe', did: ['Longer levels, with space and a lamp where you arrive.', 'You can choose to go straight back after a boss.'] },
  { v: '13', date: '23 December 2026', name: 'Three more places', did: ['The Compendium, the Wireless and the Parade.'] },
  { v: '12', date: '23 December 2026', name: 'Harder, on purpose', did: ['Stats have limits, enemies are tougher and cleverer, and there are rooms to clear.', 'Bosses with second phases, and one with a third.'] },
  { v: '11', date: '23 December 2026', name: 'Three more places', did: ['The Paste-Up, the Mantelpiece and Head Office.'] },
  { v: '10', date: '23 December 2026', name: 'Three more places', did: ['The Blackboard, the Television and After Lights Out.'] },
  { v: '6 to 9', date: '23 December 2026', name: 'The map', did: ['A map that is drawn as you go, and a compass.', 'Ten new places, from the Score to the Fridge Door, and who is at the end of each.'] },
  { v: '5', date: '23 December 2026', name: 'The Pop-Up', did: ['The Pop-Up, and the War Fan.'] },
  { v: '4', date: '23 December 2026', name: 'Jumping', did: ['Jumping, three new places, rematches, and new menus.'] },
  { v: '3', date: '22 December 2026', name: 'The bag', did: ['The Long Gallery and the Small Hours, eight stats, and a bag to keep things in.'] },
  { v: '2', date: '22 December 2026', name: 'Three colours', did: ['Six bosses, three colours to find, and two endings.'] },
  { v: '1', date: '22 December 2026', name: 'Underdrawn', did: ['UltraGuy falls through the page.'] }];
const SEEN = 'ultraguy-underdrawn.log';
/** Whether there's anything in it that he hasn't been shown. */
export const fresh = (): boolean => { try { return localStorage.getItem(SEEN) !== CHANGES[0].v; } catch { return false; } };
export const seen = (): void => { try { localStorage.setItem(SEEN, CHANGES[0].v); } catch { /* it'll say so again next time */ } };
export const page = (): string => `<h2>What’s new</h2><div class="notes" tabindex="-1">${CHANGES.map((c) => `<section><h3><b>${c.v.includes('to') ? 'Versions' : 'Version'} ${c.v}</b> ${c.name}<time>${c.date}</time></h3><ul>${c.did.map((d) => `<li>${d}</li>`).join('')}</ul></section>`).join('')}</div>`;
