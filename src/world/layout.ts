// The Underdrawing, as plain data: what's solid, who's where, what's lying about. North is +Z, metres.
// It loops: Margin Court -> Ruled Street -> up to the Terrace -> the ruler bridge -> Compass Tower -> down into the
// Vanishing Square, whose gate opens back onto the court you started from.
import { KEEPERS } from '../game/scale';
import { areas, DEEP, fogs, gates, ground, inZone, items, lamps, notes, s, shut, spawns, stairsZ } from './kit';

export * from './kit';
inZone({ id: 'hub', x0: -20, x1: 75, z0: -12, z1: 142 });
// A. The Landing: where he came down
ground(-7, 7, 0, -10, 10); s('stone', -9, -7, DEEP, 9, -12, 12); s('stone', 7, 9, DEEP, 9, -12, 12); s('stone', -9, 9, DEEP, 11, -12, -10); s('stone', -9, -2.5, DEEP, 9, 10, 23); s('stone', 2.5, 9, DEEP, 9, 10, 23);
ground(-2.5, 2.5, 0, 10, 18); stairsZ(-2.5, 2.5, 18, 24, 0, 3, 10);
// B. Margin Court
ground(-13, 13, 3, 24, 46); s('stone', -14, -13, DEEP, 20, 23, 24); s('stone', -10, -9, DEEP, 20, 23, 24); s('stone', -9, -2.5, DEEP, 11, 23, 24); s('stone', -13, -10, 7.5, 20, 23, 24); s('stone', 2.5, 14, DEEP, 11, 23, 24); s('stone', -20, -13, DEEP, 15, 23, 38, { deco: 'facadeE' }); s('stone', -20, -13, DEEP, 15, 41, 48, { deco: 'facadeE' }); s('stone', -20, -13, 7.5, 15, 38, 41); ground(-20, -13, 3, 38, 41);
s('stone', 13, 15, DEEP, 12, 24, 36, { deco: 'facadeW' }); s('stone', 13, 15, DEEP, 12, 42, 46); s('stone', -14, -2.5, DEEP, 12, 46, 48, { deco: 'facadeS' }); s('stone', 2.5, 15, DEEP, 12, 46, 48, { deco: 'facadeS' }); s('stone', -2.5, 2.5, 8, 12, 46, 48);
ground(-2.5, 2.5, 3, 46, 48); s('stone', 13, 15, 8.4, 12, 36, 42); ground(13, 15, 3, 36, 42);
// C. Ruled Street
ground(15, 68, 3, 34, 44); s('stone', 15, 31, DEEP, 16, 26, 34, { deco: 'facadeN' }); s('stone', 35, 68, DEEP, 18, 26, 34, { deco: 'facadeN' }); s('stone', 15, 57, DEEP, 17, 44, 54, { deco: 'facadeS' }); s('stone', 68, 72, DEEP, 16, 26, 58, { deco: 'facadeW' });
s('stone', 65, 68, DEEP, 15, 44, 58, { deco: 'facadeW' }); s('stone', 15, 57, DEEP, 9.6, 54, 58);
ground(31, 35, 3, 26, 34); ground(26, 40, 3, 12, 26); s('stone', 24, 26, DEEP, 11, 10, 28); s('stone', 40, 42, DEEP, 11, 10, 28); s('stone', 24, 31, DEEP, 12, 10, 12, { deco: 'facadeN' }); s('stone', 35, 42, DEEP, 12, 10, 12, { deco: 'facadeN' }); s('stone', 31, 35, 7.6, 12, 10, 12); ground(31, 35, 3, 10, 12);
stairsZ(57, 65, 44, 58, 3, 9, 20);
// D. The Terrace
ground(52, 74, 9, 58, 80); s('stone', 52, 57, DEEP, 10.1, 57.4, 58); s('stone', 65, 74.6, DEEP, 16, 57, 58, { deco: 'facadeN' }); s('stone', 74, 74.6, DEEP, 10.1, 58, 66.4); s('stone', 74, 74.6, DEEP, 10.1, 69.6, 80); s('stone', 74, 74.6, DEEP, 9, 66.4, 69.6); s('stone', 52, 60.5, DEEP, 10.1, 80, 80.6); s('stone', 64.5, 74.6, DEEP, 10.1, 80, 80.6); s('stone', 51.4, 52, DEEP, 10.1, 57.4, 67.2); s('stone', 51.4, 52, DEEP, 10.1, 69.8, 80.6);
// E. The ruler bridge
s('wood', 30, 52, 8.55, 9, 67.2, 69.8);
// F. Compass Tower: in at the top, down round the inside, out at the bottom
ground(22, 30, 9, 60, 78); ground(14, 22, 3, 60, 62); ground(14, 18, 3, 62, 78); stairsZ(18, 22, 62, 76, 3, 9, 20); s('stone', 18, 22, DEEP, 9, 76, 78);
for (const [a, b, y0] of [[59, 67.2, DEEP], [69.8, 79, DEEP], [67.2, 69.8, 13]] as const) s('stone', 30, 31.2, y0, 24, a, b); s('stone', 13, 31.2, DEEP, 24, 78, 79.2); s('stone', 13, 31.2, DEEP, 24, 58.8, 60); 
for (const [a, b, y0] of [[58.8, 64, DEEP], [68, 79.2, DEEP], [64, 68, 7.6]] as const) s('stone', 12.8, 14, y0, 24, a, b); s('stone', 21.7, 22, 9, 9.9, 60, 76, { cam: false });
// G. Vanishing Square
ground(-14, 12.8, 3, 48, 82); ground(12.8, 14, 3, 64, 68); s('stone', -20, -14, DEEP, 14, 48, 84, { deco: 'facadeE' }); s('stone', 12.8, 14.4, DEEP, 13, 48, 58.8, { deco: 'facadeW' }); s('stone', 12.8, 14.4, DEEP, 13, 79.2, 84); s('stone', -14, -5, DEEP, 12, 82, 84, { deco: 'facadeS' }); s('stone', 5, 14.4, DEEP, 12, 82, 84, { deco: 'facadeS' });
stairsZ(-5, 5, 82, 94, 3, 9, 20); s('stone', -8, -5, DEEP, 10.2, 84, 98); s('stone', 5, 8, DEEP, 10.2, 84, 98); ground(-5, 5, 9, 94, 98);
// H. The cathedral
ground(-17, 17, 9, 98.8, 140); ground(-3, 3, 9, 98, 98.8); s('stone', -19, -3, DEEP, 27, 98, 99, { deco: 'facadeS' }); s('stone', 3, 19, DEEP, 27, 98, 99, { deco: 'facadeS' }); s('stone', -3, 3, 15, 27, 98, 99);
s('stone', -19, -17, DEEP, 24, 98, 142); s('stone', 17, 19, DEEP, 24, 98, 142); s('stone', -19, 19, DEEP, 27, 140, 142);

// furniture
const pillar = (x: number, z: number, y: number, r: number, h: number): void => void s('none', x - r, x + r, y, y + h, z - r, z + r);
export const pencils: [number, number, number, number, number][] = [ // x, y, z, r, h
  [-13, 9, 106, 0.8, 17], [13, 9, 106, 0.8, 17], [-13, 9, 116, 0.8, 17], [13, 9, 116, 0.8, 17], [-13, 9, 126, 0.8, 17], [13, 9, 126, 0.8, 17],
  [-9, 3, 28, 0.45, 9], [9, 3, 28, 0.45, 9], [-10, 3, 56, 0.6, 12], [8.5, 3, 56, 0.6, 12], [-10, 3, 76, 0.6, 12], [8.5, 3, 76, 0.6, 12], [54, 9, 78, 0.5, 9], [72, 9, 66, 0.5, 9]];
for (const [x, y, z, r, h] of pencils) pillar(x, z, y, r * 0.95, h);
/** Stacks of books and boxes, to hide behind (or be ambushed from). */
for (const [x0, x1, y, h, z0, z1] of [[37.2, 39, 3, 1.5, 34.3, 36], [39, 40.2, 3, 0.7, 34.4, 35.6], [45.5, 48, 3, 1.9, 41.6, 43.9], [48, 49.1, 3, 0.5, 42.4, 43.9], [19, 20.6, 3, 1.1, 42.2, 43.8], [-12.6, -10.6, 3, 1.3, 42, 45], [-5.9, -4.2, 0, 1.2, 4, 6.4], [27, 29, 3, 1.4, 23.4, 25.4], [66.5, 68.2, 9, 1.2, 76, 79], [14.4, 16, 3, 1.1, 70, 71.6], [58, 60, 9, 1.0, 74.5, 77]]) s('book', x0, x1, y, y + h, z0, z1);
/** Erasers stood on end, with names rubbed off them. */
export const graves: [number, number, number][] = [[-4, 3, 53], [-7.5, 3, 61], [5.5, 3, 62], [-6, 3, 72], [4.8, 3, 74], [-8.5, 3, 36], [-9.5, 3, 32.5], [57, 9, 63], [69, 9, 72], [29, 3, 20], [37.5, 3, 21]];
for (const [x, y, z] of graves) s('none', x - 0.4, x + 0.4, y, y + 1.2, z - 0.2, z + 0.2, { cam: false });

gates.push({ id: 'gate', look: 'bars', box: shut('gate', -2.5, 2.5, 3, 8, 46.8, 47.2), lever: { x: 1.6, y: 3, z: 48.6 }, label: 'Raise the gate', said: 'THE WAY BACK IS OPEN', shut: { x: 0, y: 3, z: 45.6, text: 'Does not open from this side.' } });
fogs.push({ k: 'first', box: shut('fog', -3, 3, 9, 15, 98.2, 98.8), at: [0, 9, 97.2], to: [0, 9, 101], yaw: 0, needs: (s) => KEEPERS.every((k) => s.downed.includes(k)), text: 'Nothing is written on it. Three smudges, where three colours ought to go: a yellow, a blue and a red. Underneath, very small: LENT OUT.' });
lamps.push({ id: 'court', name: 'MARGIN COURT', x: 0, y: 3, z: 33 }, { id: 'nave', name: 'THE VANISHING POINT', x: 0, y: 9, z: 119, after: 'first' });
export const START = { x: 0, y: 0, z: -6, yaw: 0 };
export const VANISH = { x: 0, y: 30, z: 142 };
export const PIT = -9;

spawns.push(
  { k: 'sketch', x: 0.6, y: 0, z: 7, yaw: 180, idle: 'slump', id: 's0' }, { k: 'sketch', x: 8, y: 3, z: 40, yaw: -140, idle: 'stand', id: 's1' },
  { k: 'sketch', x: 25, y: 3, z: 37, yaw: -90, idle: 'stand', id: 's2' }, { k: 'sketch', x: 28.5, y: 3, z: 41.5, yaw: -100, idle: 'slump', id: 's3' }, { k: 'sketch', x: 40.4, y: 3, z: 36.6, yaw: 0, idle: 'stand', id: 's4' },
  { k: 'quill', x: 46.6, y: 4.9, z: 42.7, yaw: -110, id: 'q1' }, { k: 'hatcher', x: 52, y: 3, z: 38.5, yaw: -90, id: 'h1' },
  { k: 'blot', x: 32, y: 3, z: 17.5, yaw: 0, id: 'b1' }, { k: 'blot', x: 35.6, y: 3, z: 15, yaw: 0, id: 'b2' }, { k: 'blot', x: 30, y: 3, z: 14.6, yaw: 0, id: 'b3' },
  { k: 'sketch', x: 60, y: 9, z: 59.5, yaw: 180, idle: 'stand', id: 's5' }, { k: 'eraser', x: 62, y: 9, z: 69.5, yaw: 180, id: 'e1' }, { k: 'quill', x: 71.5, y: 9, z: 77.5, yaw: -150, id: 'q2' },
  { k: 'blot', x: 41, y: 9, z: 68.5, yaw: 90, id: 'b4' }, { k: 'quill', x: 28, y: 9, z: 68.5, yaw: 90, id: 'q3' }, { k: 'hatcher', x: 25.5, y: 9, z: 75, yaw: 150, id: 'h2' }, { k: 'sketch', x: 16, y: 3, z: 74, yaw: 180, idle: 'slump', id: 's6' }, { k: 'sketch', x: 16.4, y: 3, z: 61.4, yaw: 40, idle: 'stand', id: 's7' },
  { k: 'proof', x: 0, y: 3, z: 69, yaw: 90, id: 'proof' }, { k: 'first', x: 0, y: 9, z: 128, yaw: 180, id: 'first' },
);
items.push(
  { id: 'i1', kind: 'flask', x: 33, y: 3, z: 13.4 }, { id: 'i2', kind: 'shard', x: 72.4, y: 9, z: 60 }, { id: 'i3', kind: 'cells', x: 16, y: 3, z: 76.6 }, { id: 'i4', kind: 'ink', x: 66.6, y: 3, z: 35.6, n: 150 }, { id: 'i5', kind: 'shard', x: -12, y: 3, z: 80 }, { id: 'i6', kind: 'ink', x: 28.6, y: 9, z: 61.4, n: 250 }, { id: 'i7', kind: 'flask', x: 11, y: 3, z: 50 },
  { id: 't1', kind: 'trinket', tr: 'pin', x: 53.4, y: 9, z: 59.4 }, { id: 'n1', kind: 'corner', x: 73, y: 9, z: 79 },
  { id: 'g1', kind: 'bag', b: 'pins', n: 6, x: -5.6, y: 0, z: 2 }, { id: 'g2', kind: 'bag', b: 'bomb', n: 2, x: 34.2, y: 3, z: 28 }, { id: 'g3', kind: 'bag', b: 'filing', n: 2, x: 63.4, y: 3, z: 42.8 }, { id: 'g4', kind: 'bag', b: 'match', n: 3, x: 53.2, y: 9, z: 74 }, { id: 'g5', kind: 'bag', b: 'coffee', n: 2, x: 15, y: 3, z: 69 }, { id: 'g6', kind: 'bag', b: 'varnish', n: 1, x: -12.6, y: 3, z: 50 }, { id: 'g7', kind: 'bag', b: 'filing', n: 1, x: 9.8, y: 3, z: 80 }, { id: 'g8', kind: 'bag', b: 'plane', n: 1, x: 12, y: 3, z: 26 }, { id: 'g9', kind: 'bag', b: 'putty', n: 1, x: -15.6, y: 9, z: 138 },
  { id: 'w1', kind: 'weapon', w: 'scalpel', x: 38.6, y: 3, z: 13.6 }, { id: 'w2', kind: 'weapon', w: 'compass', x: 28.6, y: 9, z: 76.6 },

);
notes.push(
  { x: -1.4, y: 0, z: -2.5, text: 'If you can read this you have gone through the page. Nobody was meant to see down here. These are only my first tries.' },
  { x: -1.8, y: 0, z: 12, text: 'I gave them no faces, so they could not mind. Then I crossed them out. I think they minded.' },
  { x: 4.5, y: 3, z: 35, text: 'I leave a lamp on when I mean to come back.' },
  { x: 31.8, y: 3, z: 32.6, text: 'Spilt some here. It has started to look at me.' },
  { x: 58.5, y: 3, z: 43, text: 'What is marked in RED is not up for discussion. Do not stand there holding your sword up at it. Move, or shoot first.' },
  { x: 53.5, y: 9, z: 71.6, text: 'Bridge: twenty-two metres. I measured it with itself.' },
  { x: 11.4, y: 3, z: 69.2, text: 'He checks my work. He has never once said it was good.' },
  { x: 4, y: 9, z: 96.4, text: 'The first one had his arms on the wrong way round and no colour and I loved him. I drew over him the same night.' },
  { x: 7.6, y: 9, z: 131.6, text: 'I tore the corners off so that I would not be able to turn it over again.' },

);
areas.push(
  { name: 'The Landing', x0: -9, x1: 9, z0: -12, z1: 22 }, { name: 'Margin Court', x0: -13, x1: 13, z0: 24, z1: 46 }, { name: 'Ruled Street', x0: 16, x1: 68, z0: 34, z1: 44 }, { name: 'The Spill', x0: 26, x1: 40, z0: 12, z1: 25 }, { name: 'The Terrace', x0: 52, x1: 74, z0: 58, z1: 80 }, { name: 'Compass Tower', x0: 14, x1: 30, z0: 60, z1: 78 }, { name: 'Vanishing Square', x0: -14, x1: 12.6, z0: 49, z1: 82 }, { name: 'The Vanishing Point', x0: -17, x1: 17, z0: 100, z1: 140 },

);
