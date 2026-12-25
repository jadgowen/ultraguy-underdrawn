// What each of them leaves you when it's over.
import type { Kind, WeaponId } from '../world/kit';
export interface Prize { banner: string; item?: [string, string]; cells?: number; flask?: boolean; weapon?: WeaponId; colour?: [string, string]; /** Something of somebody else's that was in his pocket. */ clue?: [string, string]; /** Something that isn't lying about anywhere: its id. */ gives?: string }
export const PRIZES: Partial<Record<Kind, Prize>> = {
  proof: { banner: 'STRUCK OUT', cells: 2, item: ['RED CARTRIDGE', 'Two more cells for the Ultra Gun. Something in the court has come unstuck.'] },
  rule: { banner: 'RULED OUT', weapon: 'rule', clue: ['A RECEIPT, FOR YELLOW', 'He had it, and he lent it out. \'To a gentleman in a box. Fully posable.\' Somebody has written underneath: it was for the lettering.'] },
  bleed: { banner: 'BLOTTED', flask: true, item: ['A SECOND WELL', 'She had been keeping it full. One more to drink from.'], clue: ['A CERTIFICATE OF POSTING', 'She sent the blue away, so that it would stop running. Air mail. It was never signed for.'] },
  slate: { banner: 'WIPED CLEAN', cells: 2, item: ['BLANK CARTRIDGE', 'Two more cells. There is nothing written on them at all.'], clue: ['A CLEAN PATCH', 'There was red here once, and it was never rubbed out. It was cut out, very neatly, in the shape of a scarf.'] },
  sitter: { banner: 'TAKEN DOWN', gives: 'hook', flask: true, item: ['A SPARE HOOK', 'Off the back of her frame. You can wear three things at once. And her inkwell, which she never used.'] },
  phone: { banner: 'HUNG UP', weapon: 'phone', cells: 2 },
  eight: { banner: 'LET GO', gives: 'eight', flask: true, item: ['HIS OTHER HALF', 'When you get out of the way with nothing to spare, he cuts for you. And his flask. He had hardly touched it.'] },
  tween: { banner: 'INKED IN', gives: 'frame', cells: 2, item: ['THE MISSING FRAME', 'The one between going up and coming down. Jump again, in the air. And two more cells.'] },
  lamp: { banner: 'LIGHTS OUT', cells: 2, flask: true, item: ['A WARM BULB', 'Two more cells, and one more to drink from. Somebody can go to bed now.'] },
  king: { banner: 'LAID FLAT', weapon: 'fan', cells: 2 },
  maestro: { banner: 'AND REST', weapon: 'baton', cells: 1 },
  poser: { banner: 'OUT OF THE BOX', weapon: 'fist', cells: 1, colour: ['YELLOW', 'It was printed on his box. Somewhere, a window lights.'] },
  editor: { banner: 'THAT IS A WRAP', gives: 'take2', flask: true, item: ['TAKE TWO', 'The bit where it goes wrong comes out, and you go again from just before it. Once, until you next sit down. And there was something left in his flask.'] },
  p2: { banner: 'GAME OVER', gives: 'combo', cells: 2, item: ['TEN IN A ROW', 'He had been counting them for you. Every tenth cut that lands, in a row, gives you all of your breath back, and a cell. And two more cells.'] },
  postmaster: { banner: 'SIGNED FOR', weapon: 'mallet', cells: 1, colour: ['BLUE', 'All the way there, and all the way back. It runs through your fingers, and stays.'] },
  thaw: { banner: 'ALL MELTED', gives: 'scarf', flask: true, item: ['THE SCARF', 'You lent it to him. Hold jump on the way down, and it will hold you up for a while. And his hat was full of something to drink.'], colour: ['RED', 'It came off on his scarf. Not the pen\'s red. The other kind.'] },
  goldfish: { banner: 'NICE TO HAVE MET YOU', gives: 'memory', flask: true, item: ['A SHORT MEMORY', 'He had one to spare. Go three seconds without being hurt again, and you forget some of the last one. And there was something at the bottom of the castle to drink.'] },
  punch: { banner: 'AND THAT WAS THAT', weapon: 'bang', cells: 1 },
  dad: { banner: 'STUCK UP ON THE FRIDGE', gives: 'didnot', flask: true, item: ['NO YOU DID NOT', 'She said that you can have it. If somebody gets you, they did not. It only works the once, and then you have to wait a bit before you can say it again. And there was some orange squash.'] },
  teacher: { banner: 'CLASS DISMISSED', gives: 'duster', cells: 1, item: ['THE BOARD DUSTER', 'Get out of the way with nothing to spare, and there is dust everywhere, and nobody near you can do anything quickly. And a cell, from his other pocket. He had confiscated it.'] },
  weather: { banner: 'MAINLY FINE', weapon: 'brolly', cells: 1 },
  hands: { banner: 'FAST ASLEEP', gives: 'shade', flask: true, item: ['YOUR OWN SHADOW', 'They made you one. It is a moment behind you, and whatever you cut, it cuts. And there was a glass of water by the bed.'] },
  dragon: { banner: 'ON THE MAP', gives: 'ember', flask: true, cells: 1, item: ['A WARM COAL', 'It was all he had in there. Hold a heavy cut right back to the end, and where it goes stays alight. And something to drink, after.'] },
  cut: { banner: 'GONE TO PRESS', gives: 'gum', cells: 1, item: ['A POT OF COW GUM', 'A heavy cut sticks them where they are for a bit. It is petrol and rubber, and it never quite sets. And a cell. It was on the board; they had been going to put it in.'] },
  monday: { banner: 'CURLED UP', weapon: 'claws' },
  chair: { banner: 'MEETING ADJOURNED', gives: 'gavel', flask: true, item: ['THE GAVEL', 'Turn a blow at the last moment and everybody near you hears about it. And there was a jug of water on the table, and five glasses, and nobody had touched it.'] },
  house: { banner: 'BACK IN THE BOX', gives: 'dice', cells: 1, item: ['THE OTHER DIE', 'There were always meant to be two. Finish somebody off and it rolls, and you get whatever it says; unless it is a one. And a cell. It had been doing for a counter.'] },
  voice: { banner: 'CLOSEDOWN', gives: 'deadair', flask: true, item: ['A BOX OF QUIET', 'He kept some, for in between. Whoever you wake up, nobody else hears. And a glass of water, with a saucer on it, that he had put out for whoever was next.'] },
  blimp: { banner: 'LET DOWN GENTLY', weapon: 'mace', cells: 1 },
  doubt: { banner: 'NO MORE DOUBT' },
  first: { banner: 'DRAFT FINISHED' },
};
/** What it's a picture of, when he holds it up. */
export const prizeIcon = (z: Prize): string => (z.colour && !z.item && !z.weapon && !z.gives ? ({ YELLOW: 'yellow', BLUE: 'bluec', RED: 'redc' } as Record<string, string>)[z.colour[0]] : z.weapon ?? z.gives ?? (z.cells ? 'cells' : 'flask'));
/** What you can do now that you couldn't, and who from. */
export const POWERS: Record<string, [string, string]> = {
  eight: ['His Other Half', 'Get out of the way with nothing to spare, and Number Eight cuts for you.'], frame: ['The Missing Frame', 'Jump again, in the air.'],
  ember: ['A Warm Coal', 'Hold a heavy cut right back to the end, and where it goes stays alight.'], take2: ['Take Two', 'If you are rubbed out, you go again from just before it. Once, until you next sit down.'],
  combo: ['Ten in a Row', 'Every tenth cut that lands without anybody touching you gives you all of your breath back, and a cell.'], scarf: ['The Scarf', 'Hold jump on the way down, and it holds you up.'], memory: ['A Short Memory', 'Three seconds without being hurt again, and you forget some of the last one.'], didnot: ['No You Did Not', 'Somebody gets you, only they did not. Then not again for three quarters of a minute, or until you next sit down.'],
  dice: ['The Other Die', 'Finish somebody off and it rolls: ink, breath, a cell, a bit of you back, or something to drink. A one is nothing.'], deadair: ['A Box of Quiet', 'Whoever you wake up, nobody else hears it.'],
  duster: ['The Board Duster', 'Get out of the way with nothing to spare, and everybody near you is slow for a bit.'], gum: ['Cow Gum', 'A heavy cut sticks them where they are for a bit.'], gavel: ['The Gavel', 'Turn a blow at the last moment, and it wears down everybody near you, and not only whoever threw it.'], shade: ['Your Own Shadow', 'Whatever you cut, it cuts too, a moment later, and about a third as hard.'],
};
