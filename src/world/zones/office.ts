// Head Office. Where it was decided. The Lift -> The Typing Pool -> Filing, where the drawers are -> the stairs that nobody uses ->
// and the Fourteenth Floor. There are five of them, and one gavel.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'office', x0: -60, x1: 60, z0: 5280, z1: 5510 });
export const inOffice = (b: { z: number }): boolean => b.z > 5276 && b.z < 5520;
export const FLOOR14 = { x: 0, y: 6, z: 5472, w: 18, d: 18 };
export const typists: { x: number; z: number }[] = [-11, -4.4, 4.4, 11].flatMap((x) => [5328, 5335, 5342, 5349].map((z) => ({ x, z })));
/** The cabinets in Filing. A drawer comes out all at once, and goes back when it feels like it. */
export const DRAWER = { every: 3.6, out: 2.2, back: 3, warn: 1.5, len: 4.9, wall: 4.6 };
export const drawers: { side: -1 | 1; z: number; lag: number }[] = Array.from({ length: 7 }, (_, i) => ({ side: (i % 2 ? 1 : -1) as -1 | 1, z: 5408.6 + i * 3.9, lag: i * 0.9 }));
export const drawerAt = (t: number, lag: number): { k: number; live: boolean; warn: boolean } => { const u = (((t + lag) % DRAWER.every) + DRAWER.every) % DRAWER.every; return { k: u < DRAWER.out ? 0 : u < DRAWER.back ? Math.min(1, (u - DRAWER.out) / 0.14) : Math.max(0, 1 - (u - DRAWER.back) / 0.5), live: u >= DRAWER.out && u < DRAWER.out + 0.22, warn: u > DRAWER.warn && u < DRAWER.out }; };

// The Lift. It says that it's going up
s('corp', -11, 11, DEEP, 3, 5288, 5320); for (const k of [-1, 1]) s('partition', Math.min(k * 11, k * 13), Math.max(k * 11, k * 13), DEEP, 12, 5286, 5320); s('partition', -13, 13, DEEP, 12, 5286, 5288); s('none', -13, 13, 12, 30, 5286, 5321.4); s('none', -8.4, -4, 3, 4.3, 5310, 5312.4);
for (const [z, w] of [[5320, 2.4], [5355, 2.2], [5437, 2.2]] as const) { for (const k of [-1, 1]) s('partition', Math.min(k * w, k * 18), Math.max(k * w, k * 18), DEEP, 12, z, z + 1.4); s('partition', -w, w, 7.4, 12, z, z + 1.4); s('corp', -w, w, DEEP, 3, z, z + 1.4); }
// The Typing Pool
s('corp', -16, 16, DEEP, 3, 5321.4, 5355); for (const k of [-1, 1]) s('partition', Math.min(k * 16, k * 18), Math.max(k * 16, k * 18), DEEP, 12, 5321.4, 5355); s('none', -18, 18, 12, 30, 5321.4, 5404.4); for (const d of typists) s('none', d.x - 1.5, d.x + 1.5, 3, 4.1, d.z - 0.75, d.z + 0.75);
// Filing
s('corp', -DRAWER.wall, DRAWER.wall, DEEP, 3, 5404.4, 5437); for (const k of [-1, 1]) s('cabinet', Math.min(k * DRAWER.wall, k * 7), Math.max(k * DRAWER.wall, k * 7), DEEP, 12, 5404.4, 5437); s('none', -7, 7, 12, 30, 5404.4, 5438.4);
// the stairs that nobody uses
s('corp', -8, 8, DEEP, 3, 5438.4, 5440.4); stairsZ(-3.4, 3.4, 5440.4, 5448.4, 3, 6, 10, 'corp'); for (const k of [-1, 1]) s('corp', Math.min(k * 3.4, k * 8), Math.max(k * 3.4, k * 8), DEEP, 2.6, 5440.4, 5448.4); s('corp', -8, 8, DEEP, 6, 5448.4, 5452.6); for (const k of [-1, 1]) s('partition', Math.min(k * 8, k * 10), Math.max(k * 8, k * 10), DEEP, 15, 5438.4, 5452.6);
for (const k of [-1, 1]) s('panel', Math.min(k * 2.3, k * 20), Math.max(k * 2.3, k * 20), DEEP, 15, 5452.6, 5454); s('panel', -2.3, 2.3, 11.4, 15, 5452.6, 5454); s('corp', -2.3, 2.3, DEEP, 6, 5452.6, 5454); s('none', -20, 20, 15, 36, 5452.6, 5454);
s('plush', -18, 18, DEEP, 6, 5454, 5490); for (const [x0, x1, z0, z1] of [[-20, -18, 5454, 5492], [18, 20, 5454, 5492], [-20, 20, 5490, 5492]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false });

pictures.push(
  { id: 'lift', name: 'HEAD OFFICE', at: [128, 3, 41.4], to: [0, 3, 5293], yaw: 0, hang: [128, 5, 43.2], face: Math.PI, w: 2.7, h: 3.7, look: 'lift', after: 'hands', label: 'Going up', text: 'A lift. There has never been a lift in here. There is a brass arrow over the doors, going slowly round from G towards 14, and a notice: STAFF ONLY. CHARACTERS PLEASE USE THE STAIRS. There are no stairs.' },
  { id: 'liftback', name: 'STATION ROAD', at: [0, 3, 5290], to: [128, 3, 39], yaw: Math.PI, hang: [0, 5.3, 5288.1], face: 0, w: 3.2, h: 4.2, look: 'lift', label: 'Going down' });
fogs.push({ k: 'chair', box: shut('fog26', -2.3, 2.3, 6, 11.4, 5452.9, 5453.7), at: [0, 6, 5451], to: [0, 6, 5457.6], yaw: 0 });
lamps.push({ id: 'lift', name: 'RECEPTION', x: 5, y: 3, z: 5295 }, { id: 'pool', name: 'THE TYPING POOL', x: 7.7, y: 3, z: 5352.6 }, { id: 'fourteen', name: 'THE FOURTEENTH FLOOR', x: -5, y: 6, z: 5451 });
spawns.push(
  { k: 'clerk', x: 1, y: 3, z: 5316, yaw: 180, id: 'of1' }, { k: 'typer', x: -7.7, y: 3, z: 5331.4, yaw: 180, id: 'of2' }, { k: 'clerk', x: 0, y: 3, z: 5335, yaw: 180, id: 'of3' }, { k: 'typer', x: 7.6, y: 3, z: 5338.4, yaw: 180, id: 'of4' }, { k: 'clerk', x: -7.7, y: 3, z: 5345, yaw: 160, id: 'of5' }, { k: 'typer', x: 14.4, y: 3, z: 5345.4, yaw: 200, id: 'of6' }, { k: 'clerk', x: 0.4, y: 3, z: 5350, yaw: 180, id: 'of7' },
  { k: 'typer', x: 0, y: 3, z: 5418, yaw: 180, id: 'of8' }, { k: 'clerk', x: 0, y: 3, z: 5426, yaw: 180, id: 'of9' }, { k: 'typer', x: 0.6, y: 3, z: 5434.8, yaw: 180, id: 'of10' },
  { k: 'chair', x: 0, y: 6, z: 5480, yaw: 180, id: 'chair' });
items.push(
  { id: 't42', kind: 'trinket', tr: 'badge', x: -14.4, y: 3, z: 5352.8 }, { id: 'of_1', kind: 'shard', x: 14.4, y: 3, z: 5323.6 }, { id: 'of_2', kind: 'ink', x: -9.4, y: 3, z: 5317.6, n: 5200 }, { id: 'of_3', kind: 'bag', b: 'cell', n: 3, x: -14.4, y: 3, z: 5338.6 }, { id: 'of_4', kind: 'cells', x: 7.7, y: 3, z: 5332 }, { id: 'of_5', kind: 'bag', b: 'gilt', n: 4, x: -3.6, y: 3, z: 5435.6 }, { id: 'of_6', kind: 'ink', x: 6.4, y: 6, z: 5450, n: 4800 });
notes.push(
  { x: -2.8, y: 3, z: 5297, text: 'I had been sent for. I wore the tie. The girl on the desk said, what name is it? and I said, UltraGuy. She wrote that down, and she gave me a badge with it on. I have still got the badge.' },
  { x: 2.8, y: 3, z: 5323, text: 'Forty of them, all typing, and nobody looked up. I thought: they are writing down what happens to people. It was invoices. But I still think that I was not far off.' },
  { x: -7.7, y: 3, z: 5340.4, text: 'UG/7, UltraGuy, General. UG/7(a), UltraGuy, Complaints. UG/7(b), UltraGuy, Gloves. I never knew that there were so many of us in it.' },
  { x: 2.6, y: 3, z: 5406, text: 'Everything is kept. That is what they told me. Nothing is ever thrown away here, they said: and I thought that it was a kind thing to say, and then I saw where they keep it.' },
  { x: 2.8, y: 6, z: 5449.6, text: 'It took four minutes. He was after the car park and before the biscuits. The one with the hammer said, can we agree that he has had a good run? I said that he never ran. He flies. It is on all the boxes.' },
  { x: -2.8, y: 6, z: 5451.4, text: 'They voted. They just put up their hands. Four of them did. I have thought about the fifth one every day since. I never found out which of them it was. I would have liked to have bought them a drink.' },
  { x: 6.4, y: 6, z: 5451.4, text: 'It was a very nice carpet. I remember that. I looked at it for the whole of the four minutes. It went right up to the walls.' });
areas.push({ name: 'Reception', x0: -11, x1: 11, z0: 5288, z1: 5320 }, { name: 'The Typing Pool', x0: -16, x1: 16, z0: 5321.4, z1: 5355 }, { name: 'Filing', x0: -4.6, x1: 4.6, z0: 5404.4, z1: 5437 }, { name: 'The Fourteenth Floor', x0: -8, x1: 8, z0: 5438.4, z1: 5452.6 }, { name: 'The Boardroom', x0: -18, x1: 18, z0: 5454, z1: 5490 });
