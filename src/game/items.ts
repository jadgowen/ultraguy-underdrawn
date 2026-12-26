// What goes in the bag: things to throw, things to drink, things to be changed by. All used up when they're used.
import type { Kind } from '../world/kit';
export interface ItemDef { name: string; text: string; /** The most he can carry. */ max: number; price?: number; how: 'throw' | 'drink' | 'stuff'; }
export const ITEMS: Record<string, ItemDef> = {
  pins: { name: 'Drawing Pins', text: 'Three at once, straight at them. Quick, and they do not have to be close.', max: 20, price: 60, how: 'throw' },
  bomb: { name: 'Ink Bomb', text: 'Goes off where it lands, all over everybody.', max: 9, price: 180, how: 'throw' },
  fluid: { name: 'Correction Fluid', text: 'Whoever is in it moves as if they were drying. They are.', max: 6, price: 260, how: 'throw' },
  match: { name: 'Struck Match', text: 'Sets them alight for a while. Most of them are paper.', max: 9, price: 200, how: 'throw' },
  gilt: { name: 'Gold Paint', text: 'On the blade. For most of a minute, everything you hit is hit a quarter harder.', max: 5, price: 420, how: 'drink' },
  varnish: { name: 'Varnish', text: 'Two coats. For most of a minute, everything hurts a third less.', max: 5, price: 420, how: 'drink' },
  coffee: { name: 'Cold Coffee', text: 'He left it on the desk. Your breath back at once, and faster for a while.', max: 5, price: 220, how: 'drink' },
  cell: { name: 'Battery', text: 'Puts four cells back in the Ultra Gun.', max: 5, price: 240, how: 'drink' },
  blue: { name: 'Blue Pencil', text: 'Fills half of the Ultra meter.', max: 4, price: 380, how: 'drink' },
  plane: { name: 'Paper Plane', text: 'Takes you back to the last lamp, with everything you are carrying. Not out of a boss.', max: 5, price: 320, how: 'drink' },
  bottle: { name: 'Little Bottle', text: '150 ink, with the top on. Nobody can spill it but you.', max: 99, how: 'drink' },
  jar: { name: 'Big Jar', text: '900 ink, sealed with wax.', max: 99, how: 'drink' },
  putty: { name: 'Putty Rubber', text: 'Takes you back to the first line without tearing the page. Every level is yours to put somewhere else, at a lamp.', max: 3, price: 2500, how: 'drink' },
  filing: { name: 'Steel Filings', text: 'What comes off when an edge goes on. For sharpening, at a lamp.', max: 99, price: 300, how: 'stuff' },
};
export const USABLE = Object.keys(ITEMS).filter((k) => ITEMS[k].how !== 'stuff');
/** What they might have had on them: how likely, and what. */
export const DROPS: Partial<Record<Kind, [number, string[]]>> = {
  sketch: [0.3, ['pins', 'pins', 'bottle', 'coffee']], quill: [0.35, ['pins', 'pins', 'blue']], hatcher: [0.4, ['filing', 'filing', 'bottle']], eraser: [0.8, ['filing', 'varnish', 'jar']], blot: [0.18, ['bottle', 'bomb']],
  pawn: [0.3, ['bottle', 'pins', 'filing']], knave: [0.45, ['gilt', 'filing', 'blue']], valve: [0.35, ['cell', 'match', 'cell']], foley: [0.45, ['coffee', 'fluid', 'filing']], bands: [0.45, ['varnish', 'filing', 'coffee']], twirl: [0.4, ['pins', 'gilt', 'blue']],
  ransom: [0.45, ['pins', 'blue', 'filing']], dropcap: [0.4, ['gilt', 'filing', 'varnish']], coal: [0.3, ['match', 'bomb', 'match']], bopeep: [0.45, ['gilt', 'varnish', 'filing']], clerk: [0.45, ['coffee', 'filing', 'pins']], typer: [0.4, ['cell', 'filing', 'blue']], stitch: [0.35, ['filing', 'coffee', 'pins']], folio: [1, ['jar', 'gilt', 'plane']], runner: [0.35, ['fluid', 'bottle', 'fluid']], bloom: [0.45, ['coffee', 'varnish', 'blue']], shaver: [0.5, ['filing', 'filing', 'cell']], crumb: [0.2, ['bomb']],
  still: [0.4, ['filing', 'gilt', 'fluid']], bearer: [0.6, ['gilt', 'varnish', 'filing']], moth: [0.22, ['match', 'blue']], wick: [0.45, ['match', 'match', 'coffee', 'cell']], crane: [0.25, ['blue', 'pins', 'plane']], doll: [0.4, ['pins', 'filing', 'gilt', 'varnish']], oper: [0.4, ['filing', 'coffee', 'cell']], ringer: [0.2, ['bomb']], tin: [0.35, ['bomb', 'filing', 'pins']], jack: [0.35, ['match', 'bomb', 'gilt']], outtake: [0.4, ['blue', 'filing', 'varnish']], byte: [0.3, ['pins', 'cell', 'blue']], invader: [0.25, ['cell', 'pins']], stamp: [0.3, ['blue', 'filing', 'jar']], postie: [0.45, ['plane', 'filing', 'gilt']], carol: [0.4, ['match', 'coffee', 'varnish']], penguin: [0.3, ['bottle', 'filing', 'pins']], tetra: [0.22, ['blue', 'bottle']], diver: [0.45, ['varnish', 'filing', 'bottle']], extra: [0.4, ['plane', 'coffee', 'filing']], balloon: [0.3, ['bomb', 'blue', 'cell']], stick: [0.45, ['gilt', 'filing', 'match']], pup: [0.3, ['filing', 'coffee', 'pins']], dunce: [0.45, ['filing', 'blue', 'gilt']], odd: [0.28, ['blue', 'filing', 'pins']], fuzz: [0.45, ['cell', 'match', 'varnish']], dolly: [0.4, ['cell', 'filing', 'bomb']], coat: [0.45, ['match', 'varnish', 'filing']], bunny: [0.28, ['match', 'plane', 'pins']], clapper: [0.3, ['blue', 'match', 'cell']], crotchet: [0.25, ['blue', 'pins', 'bottle']], fiddle: [0.4, ['varnish', 'filing', 'gilt']], rose: [0.35, ['pins', 'plane', 'filing']], serpent: [0.5, ['bottle', 'jar', 'gilt']], key: [0.35, ['filing', 'coffee', 'pins']], dart: [0.3, ['pins', 'bottle', 'plane']], smudge: [0.4, ['bomb', 'jar', 'filing']],
};
export const TEMPER_MAX = 6;
export const temperCost = (n: number): { filing: number; ink: number } => ({ filing: n + 1, ink: Math.round(220 * (n + 1) ** 1.7) });
/** How he's painted. Each boss leaves a colour behind; none of them makes any difference, except to how he feels. */
export interface Coat { /** Only from the Margin. */ far?: boolean; name: string; text: string; after?: Kind; main: string; dark?: string; /** It shines, this much; and it comes off on the floor. */ glow?: number }
export const COATS: Record<string, Coat> = {
  own: { name: 'His Own', text: 'Orange. Always was.', main: '' },
  primer: { name: 'Primer', text: 'What goes on before anything else does.', after: 'proof', main: '#b9b4ac' },
  yellow: { name: 'Pencil Yellow', text: 'HB. Dependable.', after: 'poser', main: '#d8a21c' },
  blueprint: { name: 'Blueprint', text: 'As he was drawn for the people who would have to build him.', after: 'bleed', main: '#2f62c0' },
  red: { name: 'Fire Engine', text: 'The other red.', after: 'thaw', main: '#c0301c' },
  gilt: { name: 'Gilded', text: 'For hanging on a wall. He would rather not.', after: 'sitter', main: '#c99a2e' },
  eight: { name: 'Number Eight', text: 'It fits you exactly. That is the uncomfortable part.', after: 'eight', main: '#8a3a30' },
  black: { name: 'Bakelite', text: 'You can see yourself in it. You look engaged.', after: 'phone', main: '#2b2835' },
  blue2: { name: 'Blue Pencil', text: 'The camera cannot see it. You could be anywhere.', after: 'tween', main: '#7fa8ea' },
  margin: { name: 'Biro', text: 'Whatever was nearest. Ten pages down the side, and still going.', main: '#3a3f8f', far: true },
  high: { name: 'Highlighter', text: 'It glows, a bit, and it comes off on the floor. Everywhere that you have been turns out to have been important.', main: '#e6f03a', glow: 0.34, far: true },
  sugar: { name: 'Sugar Paper', text: 'What they gave you to draw on when you were small. It fades if you leave it by the window.', after: 'king', main: '#4c8f94' },
  ivory: { name: 'Ivory Key', text: 'For the evening. Try not to sit down on anything that plays.', after: 'maestro', main: '#e6dcc2' },
  factory: { name: 'Factory Colours', text: 'Not quite the right orange. They said that nobody would notice, and he never said anything else about it.', after: 'poser', main: '#ff6a2a' },
  mono: { name: 'Black and White', text: 'Before they had the money for the other thing. You look as if you are about to be told some bad news.', after: 'editor', main: '#8f8d92' },
  p2: { name: 'Player Two', text: 'Blue. The other blue. It was always there, if you had pressed the button.', after: 'p2', main: '#3f7fe0' },
  pillar: { name: 'Pillar Box', text: 'You can be seen from the other end of the street, and people keep trying to give you things.', after: 'postmaster', main: '#b8241e' },
  snow: { name: 'Fresh Snow', text: 'Nobody has walked on it yet.', after: 'thaw', main: '#dfe6ef' },
  fair: { name: 'Fairground Gold', text: 'It came in a bag. They said that it would not last.', after: 'goldfish', main: '#e8942a' },
  news: { name: 'Newsprint', text: 'It comes off on your hands. Everything looks as if it happened yesterday.', after: 'punch', main: '#c9c1ac' },
  crayon: { name: 'Burnt Orange', text: 'The crayon with the paper peeled off. She pressed very hard.', after: 'dad', main: '#d8581c' },
  board: { name: 'Blackboard', text: 'It has been wiped so many times that there is somebody else in it.', after: 'teacher', main: '#3f6f5a' },
  card: { name: 'Bars and Tone', text: 'Please do not adjust him.', after: 'weather', main: '#c83fb0' },
  jamas: { name: 'Pyjamas', text: 'Brushed cotton. Rockets, if you look. It is long past his bedtime as well.', after: 'hands', main: '#5f78c8' },
  proofblue: { name: 'Non-Repro Blue', text: 'The camera cannot see it. You could be written all over, and nobody would ever know.', after: 'cut', main: '#8fc8e8' },
  ginger: { name: 'Marmalade', text: 'It is mostly hair. It is mostly not yours.', after: 'monday', main: '#d88838' },
  pinstripe: { name: 'Charcoal Two-Piece', text: 'It says that you were at the meeting. You were not at the meeting.', after: 'chair', main: '#4a4e60' },
  baize: { name: 'Card Table', text: 'You could lose somebody on it. Somebody has.', after: 'house', main: '#2f7a50' },
  walnut: { name: 'Bakelite', text: 'He takes a minute to warm up.', after: 'voice', main: '#6e3f2a' },
  bunting: { name: 'Bunting', text: 'It has been rained on every year since, and it has never once run.', after: 'blimp', main: '#c22f3a' },
  vermilion: { name: 'Vermilion', text: 'There was only the one red left, and it was meant for corrections. It looks very well on you.', after: 'dragon', main: '#d2502a' },
  draft: { name: 'First Draft', text: 'No colour at all. He wears it for a friend.', after: 'first', main: '#cbbd9f' },
  night: { name: 'Small Hours', text: 'Hard to see, except for the lights.', after: 'lamp', main: '#2a2840' },
};
export const STATS = {
  line: { name: 'Line', about: 'How much there is of you. Life.' }, weight: { name: 'Weight', about: 'How long you can keep it up. Stamina.' },
  edge: { name: 'Edge', about: 'How deep the blade goes.' }, press: { name: 'Press', about: 'How hard you lean on it. Wears down their nerve, and makes finishing blows worse.' },
  charge: { name: 'Charge', about: 'The Ultra Gun: how hard it hits, and a cell more every fourth time.' }, stock: { name: 'Stock', about: 'How heavy the paper is. You are hurt less, and a guard costs less.' },
  flourish: { name: 'Flourish', about: 'The Ultra meter fills faster, and what it lets go does more.' }, pigment: { name: 'Pigment', about: 'Inkwells and everything in the bag do more.' },
} as const;
