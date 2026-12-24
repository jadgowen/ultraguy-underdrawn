// The Pop-Up: a book he was making for somebody's birthday. It was late, and then it was next year's, and then it was too
// late altogether. Nobody's ever opened it. Title Page -> over the gutter -> the Paper Wood, where the pages still want to
// shut -> up the Concertina -> the Castle Yard -> and the last thing in it, which was going to be a surprise.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'popup', x0: -40, x1: 40, z0: 1452, z1: 1662 });
export const inPop = (b: { z: number }): boolean => b.z > 1442 && b.z < 1687;
/** The last page: where he stands, and how much of it there is either way. */
export const SPREAD = { x: 0, y: 6, z: 1632, w: 18, d: 17.5 };
/** Something that folds up out of the page when you get near it. */
export interface Pop { k: 'house' | 'tree' | 'castle' | 'hill'; x: number; y: number; z: number; yaw: number; w: number; h: number; c: number }
export const pops: Pop[] = [];
/** Pages that still want to shut: a strip right across, and when in the round it goes. */
export interface Clap { x0: number; x1: number; z: number; r: number; y: number; off: number }
export const claps: Clap[] = [];
export const CLAP = { period: 5.6, warn: 3.3, shut: 4.55, open: 4.95 };
/** How far shut it is (0 flat, 1 closed), and whether it's going to. */
export const clapAt = (c: Clap, time: number): { k: number; warn: boolean; shut: boolean } => {
  const t = (((time + c.off) % CLAP.period) + CLAP.period) % CLAP.period, P = CLAP; if (t < P.warn) return { k: 0, warn: false, shut: false }; if (t < P.shut) { const q = (t - P.warn) / (P.shut - P.warn); return { k: q * 0.3 + q ** 9 * 0.7, warn: true, shut: false }; }
  if (t < P.open) return { k: 1, warn: false, shut: true }; const q = (t - P.open) / (P.period - P.open); return { k: (1 - q) ** 2, warn: false, shut: false };
};
const house = (x: number, z: number, yaw: number, c: number, w = 4.4, h = 5) => { pops.push({ k: 'house', x, y: 3, z, yaw, w, h, c }); const side = Math.abs(Math.sin(yaw)) > 0.5, a = side ? 1.3 : w / 2, b = side ? w / 2 : 1.3; s('none', x - a, x + a, 3, 3 + h, z - b, z + b); };
const tree = (x: number, z: number, y = 3, h = 5, c = 0) => { pops.push({ k: 'tree', x, y, z, yaw: x * 1.7 + z, w: h * 0.62, h, c }); s('none', x - 0.34, x + 0.34, y, y + h * 0.8, z - 0.34, z + 0.34, { cam: false }); };
const clap = (z: number, off: number, x0 = -17, x1 = 17, y = 3) => void claps.push({ x0, x1, z, r: 2, y, off });

s('page', -14, 14, 2.2, 3, 1458, 1502); s('page', -9, 9, 1, 12, 1457, 1458);
const E = Math.PI / 2; house(-10.6, 1465, E, 0); house(-10.8, 1485.4, E, 1, 5, 6.2); house(-10.4, 1494, E, 2); house(10.6, 1480, -E, 3, 5, 5.6); house(10.6, 1489, -E, 1); house(10.8, 1497, -E, 0, 4.4, 6);
s('page', -2, 2, 2.6, 3, 1502, 1555);
s('page', -18, 18, 2.2, 3, 1555, 1589); clap(1564, 0); clap(1573, 1.9); clap(1582, 3.8);
for (const [x, z, h, c] of [[-6, 1558.6, 5.4, 0], [7, 1559.4, 6, 1], [-13, 1560, 6.4, 1], [13.6, 1558.4, 5, 0], [-3, 1568.4, 5.6, 1], [5.4, 1568.8, 4.8, 0], [-11, 1568, 6.6, 0], [12, 1569, 6, 1], [-7, 1577.6, 5, 0], [2.6, 1577.2, 6.4, 1], [9.6, 1578, 5.6, 0], [-14.4, 1577, 5.4, 1], [-9, 1586.6, 6, 1], [8.6, 1586.8, 6.4, 0], [15, 1586, 5, 1]] as const) tree(x, z, 3, h, c);
stairsZ(-3, 3, 1589, 1595, 3, 6, 10, 'page');
s('page', -11, 11, 5.2, 6, 1595, 1613); clap(1603, 1, -11, 11, 6); tree(-9.4, 1597, 6, 4.4, 0); tree(9.4, 1597.4, 6, 4.8, 1);
// the castle, and the page behind it
s('page', -24, -2.2, DEEP, 19, 1613, 1614); s('page', 2.2, 24, DEEP, 19, 1613, 1614); s('page', -2.2, 2.2, 11.4, 19, 1613, 1614); s('page', -2.2, 2.2, 5.2, 6, 1613, 1614);
s('page', -18, 18, 5.2, 6, 1614, 1650); for (const [x0, x1, z0, z1] of [[-20, -18, 1613, 1652], [18, 20, 1613, 1652], [-20, 20, 1650, 1652]]) s('none', x0, x1, DEEP, 32, z0, z1, { cam: false });
for (const [x, z, w, h, c] of [[-13, 1652.6, 13, 12, 0], [13, 1652.6, 13, 13, 1], [0, 1654.6, 17, 19, 2]] as const) pops.push({ k: 'castle', x, y: 6, z, yaw: Math.PI, w, h, c });
for (const [x, z, w, h, c] of [[-24, 1482, 22, 9, 0], [25, 1492, 24, 11, 1], [-29, 1570, 26, 13, 1], [29, 1576, 26, 11, 0], [-22, 1602, 18, 10, 0], [22, 1604, 18, 12, 1]] as const) pops.push({ k: 'hill', x, y: -2, z, yaw: x < 0 ? E : -E, w, h, c });

pictures.push(
  { id: 'popup', name: 'THE POP-UP', at: [-33.4, 3, 27.9], to: [0, 3, 1462.4], yaw: 0, hang: [-33.4, 5.7, 26.5], face: 0, w: 4, h: 3, look: 'popup', after: 'slate', label: 'Open it', text: 'A very thick book, standing on the shelf with its front to the wall. It has been wrapped, and unwrapped, and wrapped again. There is a label for a name. The name has been rubbed out. Whatever rubs things out like that would have to stop first.' },
  { id: 'popupback', name: 'THE STACKS', at: [0, 3, 1459.7], to: [-33.4, 3, 30], yaw: 0, hang: [0, 5.8, 1458], face: 0, w: 4, h: 3, look: 'popup', label: 'Shut it behind you' });
fogs.push({ k: 'king', box: shut('fog10', -2.2, 2.2, 6, 11.4, 1613.1, 1613.7), at: [0, 6, 1611.8], to: [0, 6, 1617], yaw: 0 });
lamps.push({ id: 'popup', name: 'THE TITLE PAGE', x: 5, y: 3, z: 1463 }, { id: 'yard2', name: 'THE CASTLE YARD', x: -6, y: 6, z: 1610 });
spawns.push(
  { k: 'doll', x: -1.6, y: 3, z: 1491, yaw: 180, id: 'pu1' }, { k: 'doll', x: 1.6, y: 3, z: 1491.6, yaw: 180, id: 'pu2' }, { k: 'crane', x: 0, y: 3, z: 1496.4, yaw: 180, id: 'pu3' }, { k: 'doll', x: 5.4, y: 3, z: 1498.6, yaw: 200, id: 'pu4' }, { k: 'crane', x: -5, y: 3, z: 1498, yaw: 160, id: 'pu5' },
  { k: 'crane', x: 2, y: 3, z: 1568.8, yaw: 180, id: 'pu6' }, { k: 'doll', x: -7, y: 3, z: 1569, yaw: 170, id: 'pu7' }, { k: 'doll', x: 9, y: 3, z: 1568, yaw: 200, id: 'pu8' }, { k: 'hatcher', x: -3, y: 3, z: 1578, yaw: 180, id: 'pu9' }, { k: 'crane', x: 6, y: 3, z: 1577.4, yaw: 180, id: 'pu10' }, { k: 'folio', x: -16, y: 3, z: 1568.4, yaw: 90, id: 'pu11' },
  { k: 'doll', x: -2.6, y: 3, z: 1586.6, yaw: 180, id: 'pu12' }, { k: 'doll', x: 0, y: 3, z: 1587, yaw: 180, id: 'pu13' }, { k: 'doll', x: 2.6, y: 3, z: 1586.6, yaw: 180, id: 'pu14' },
  { k: 'crane', x: -4, y: 6, z: 1599, yaw: 180, id: 'pu15' }, { k: 'crane', x: 4.4, y: 6, z: 1607.4, yaw: 180, id: 'pu16' }, { k: 'shaver', x: 0, y: 6, z: 1608, yaw: 180, id: 'pu17' },
  { k: 'king', x: 0, y: 6, z: 1637, yaw: 180, id: 'king' });
items.push(
  { id: 't26', kind: 'trinket', tr: 'folder', x: 16.4, y: 3, z: 1569 }, { id: 'po1', kind: 'shard', x: -16.4, y: 3, z: 1586.4 }, { id: 'po2', kind: 'bag', b: 'filing', n: 5, x: 16.4, y: 3, z: 1577.4 }, { id: 'po3', kind: 'ink', x: -12.6, y: 3, z: 1500.4, n: 2200 }, { id: 'po4', kind: 'bag', b: 'jar', n: 2, x: 9.4, y: 6, z: 1611 }, { id: 'po5', kind: 'bag', b: 'match', n: 5, x: 12.6, y: 3, z: 1459.6 }, { id: 'po6', kind: 'bag', b: 'varnish', n: 2, x: -9.6, y: 6, z: 1606.6 }, { id: 'po7', kind: 'cells', x: -16.6, y: 3, z: 1556.4 });
notes.push(
  { x: -4, y: 3, z: 1463.6, text: 'Happy birthday. It is nearly done. (Under that, smaller:) Happy birthday. It really is nearly done. (Under that:) You are probably too old for it now.' },
  { x: -3, y: 3, z: 1496.6, text: 'Cut on the solid line. Fold on the dotted one. If it comes up red, get your fingers out.' },
  { x: 3.4, y: 3, z: 1557, text: 'The trouble with a pop-up is that it has to shut. Everything in it has to know how to lie down flat. I kept thinking about that.' },
  { x: 12.6, y: 3, z: 1578.4, text: 'They come in a row, holding hands, and you only have to draw the one. Turn them sideways and there is nothing there at all. I found I was turning them sideways a good deal.' },
  { x: 5.6, y: 6, z: 1610.6, text: 'The last page is one sheet. No scissors, no glue. I must have folded him four hundred times. When it comes down on you, look for the window. There is always a window. I made sure.' });
areas.push({ name: 'The Title Page', x0: -14, x1: 14, z0: 1458, z1: 1502 }, { name: 'The Paper Wood', x0: -18, x1: 18, z0: 1555, z1: 1589 }, { name: 'The Castle Yard', x0: -11, x1: 11, z0: 1595, z1: 1612.8 }, { name: 'The Last Page', x0: -18, x1: 18, z0: 1614.4, z1: 1650 });
