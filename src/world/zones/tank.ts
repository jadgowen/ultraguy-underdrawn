// The Fish Tank. It was on the side in the room where he drew. The Gravel -> through the Castle -> down the back step -> the Deep End.
// Down here you come down slowly, you can go up as often as you've the breath for it, and sooner or later you need some air.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'tank', x0: -46, x1: 46, z0: 2826, z1: 2966 });
export const inTank = (b: { z: number }): boolean => b.z > 2820 && b.z < 2974;
export const DEPTH = { x: 0, y: 0, z: 2935, w: 19, d: 19 };
/** As high as you can go: there's a lid. */
export const lidAt = (b: { z: number }): number => (b.z > 2913 ? 11 : 16);
/** Where the bubbles come up. Stand in them. */
export const stones: { x: number; y: number; z: number; r: number }[] = [{ x: -8.5, y: 3, z: 2845, r: 1.5 }, { x: 9, y: 3, z: 2859, r: 1.5 }, { x: -7, y: 3, z: 2878, r: 1.4 }, { x: 5.4, y: 0, z: 2907, r: 1.4 }, { x: -12, y: 0, z: 2935, r: 1.9 }, { x: 12, y: 0, z: 2935, r: 1.9 }];
export const stoneAt = (b: { x: number; y: number; z: number }): (typeof stones)[number] | undefined => stones.find((q) => Math.hypot(b.x - q.x, b.z - q.z) < q.r && b.y > q.y - 0.5);
/** How long you've got, in seconds, on one good breath. */
export const LUNG = 45;
/** The towers of it: where, how far across, and how tall. */
export const towers: [number, number, number, number][] = [[-13, 2867.4, 2, 12.4], [13, 2867.4, 2, 12.4], [-4, 2867.4, 1.3, 10.6], [4, 2867.4, 1.3, 10.6], [-13, 2891, 1.8, 13], [13, 2891, 1.8, 13]];

s('gravel', -18, 18, DEEP, 3, 2832, 2893); for (const k of [-1, 1]) s('none', Math.min(k * 18, k * 20), Math.max(k * 18, k * 20), DEEP, 34, 2830, 2913); s('none', -20, 20, DEEP, 34, 2830, 2832);
for (const [x, z, r] of [[-5.4, 2852, 1.3], [12.6, 2847, 1.7], [-13.8, 2858.6, 1.6]]) s('none', x - r, x + r, 3, 4.9, z - r, z + r); s('wood', 4.2, 7.4, 3, 4.6, 2849.8, 2851.8);
// the castle: a wall with a gate in it, a yard, a stair to the top of the far wall, and out underneath
for (const [x0, x1] of [[-18, -2], [2, 18]]) s('ceram', x0, x1, 3, 9, 2866, 2868.6); s('ceram', -2, 2, 7, 9, 2866, 2868.6); for (const [x, z, r, h] of towers) s('ceram', x - r, x + r, 3, 3 + h, z - r, z + r);
for (const [x0, x1] of [[-18, -2], [2, 18]]) s('ceram', x0, x1, 3, 8, 2888, 2892.6); s('ceram', -2, 2, 6.8, 8, 2888, 2892.6); stairsZ(7, 10.4, 2876, 2888, 3, 8, 16, 'ceram');
stairsZ(-4, 4, 2893, 2902, 3, 0, 10, 'gravel'); for (const k of [-1, 1]) s('gravel', Math.min(k * 4, k * 18), Math.max(k * 4, k * 18), DEEP, 3.2, 2893, 2902); s('gravel', -9, 9, DEEP, 0, 2902, 2913); for (const k of [-1, 1]) s('stone', Math.min(k * 9, k * 18), Math.max(k * 9, k * 18), DEEP, 5, 2902, 2913);
for (const k of [-1, 1]) s('stone', Math.min(k * 2.3, k * 20), Math.max(k * 2.3, k * 20), DEEP, 6, 2913, 2914.6); s('none', -20, -2.3, 6, 34, 2913, 2914.6); s('none', 2.3, 20, 6, 34, 2913, 2914.6); s('none', -2.3, 2.3, 5, 34, 2913, 2914.6); s('gravel', -2.3, 2.3, DEEP, 0, 2913, 2914.6);
s('gravel', -19, 19, DEEP, 0, 2914.6, 2956); for (const [x0, x1, z0, z1] of [[-21, -19, 2914.6, 2958], [19, 21, 2914.6, 2958], [-21, 21, 2956, 2958]]) s('none', x0, x1, DEEP, 34, z0, z1);

pictures.push(
  { id: 'tank', name: 'THE FISH TANK', at: [27.4, 3, 17], to: [0, 3, 2838], yaw: 0, hang: [26.3, 5, 17], face: Math.PI / 2, w: 3.3, h: 2.2, look: 'tank', after: 'p2', label: 'Hold your breath', text: 'A tank, with a light on over it. Gravel, some weed, a castle. Something orange goes behind the castle, and comes out of the other side, and is very surprised to see you.' },
  { id: 'tankback', name: 'THE SPILL', at: [0, 3, 2834], to: [30, 3, 17], yaw: Math.PI / 2, hang: [0, 5.2, 2832.2], face: 0, w: 3.3, h: 2.2, look: 'tank', label: 'Climb out' });
fogs.push({ k: 'goldfish', box: shut('fog18', -2.3, 2.3, 0, 5, 2913.2, 2914), at: [0, 0, 2911.6], to: [0, 0, 2918.6], yaw: 0 });
lamps.push({ id: 'gravel', name: 'THE GRAVEL', x: 4, y: 3, z: 2839 }, { id: 'keep', name: 'NO FISHING', x: -4.6, y: 3, z: 2873.4 }, { id: 'deep', name: 'THE DEEP END', x: -4.6, y: 0, z: 2906 });
spawns.push(
  { k: 'tetra', x: -4, y: 3, z: 2847, yaw: 170, id: 'ta1' }, { k: 'tetra', x: 1, y: 3, z: 2849, yaw: 190, id: 'ta2' }, { k: 'tetra', x: -1.6, y: 3, z: 2851, yaw: 180, id: 'ta3' }, { k: 'diver', x: 3, y: 3, z: 2856, yaw: 180, id: 'ta4' },
  { k: 'tetra', x: -10, y: 3, z: 2861, yaw: 150, id: 'ta5' }, { k: 'tetra', x: 6, y: 3, z: 2862, yaw: 200, id: 'ta6' }, { k: 'diver', x: -1, y: 3, z: 2880, yaw: 180, id: 'ta7' }, { k: 'diver', x: 4.4, y: 8, z: 2890, yaw: 90, id: 'ta8' },
  { k: 'tetra', x: 1.6, y: 3, z: 2884, yaw: 180, id: 'ta9' }, { k: 'tetra', x: -3.4, y: 3, z: 2884.6, yaw: 180, id: 'ta10' }, { k: 'diver', x: 0.6, y: 0, z: 2906, yaw: 180, id: 'ta11' },
  { k: 'goldfish', x: 0, y: 0, z: 2939, yaw: 180, id: 'goldfish' });
items.push(
  { id: 't34', kind: 'trinket', tr: 'airstone', x: 5.8, y: 3, z: 2853 }, { id: 'ta_1', kind: 'shard', x: -8, y: 8, z: 2890.2 }, { id: 'ta_2', kind: 'ink', x: -15.6, y: 3, z: 2835.6, n: 3800 }, { id: 'ta_3', kind: 'bag', b: 'blue', n: 3, x: 15.4, y: 3, z: 2863.4 }, { id: 'ta_4', kind: 'cells', x: 14.4, y: 3, z: 2873 }, { id: 'ta_5', kind: 'bag', b: 'bottle', n: 3, x: -15.2, y: 3, z: 2884 }, { id: 'ta_6', kind: 'ink', x: 7.4, y: 0, z: 2903.6, n: 3200 }, { id: 'ta_7', kind: 'bag', b: 'coffee', n: 3, x: 15.4, y: 3, z: 2836 });
notes.push(
  { x: -3.4, y: 3, z: 2837.4, text: 'She won him at a fair, in a bag. I said that they do not last. She said, then we will have to be quick. She called him Sunday.' },
  { x: 3, y: 3, z: 2846, text: 'You do not have to breathe, as it happens. I decided that in the second year. But I never told the water, and it is no good arguing with it. Stand in the bubbles.' },
  { x: -3, y: 3, z: 2863.6, text: 'NO FISHING. It came with the castle. She asked me who was going to fish. I put a little man on the wall with a rod, so that she could tell him off.' },
  { x: 2.6, y: 3, z: 2886, text: 'He goes round, and he comes to the castle, and it is the first time that he has ever seen one. Every time. I used to watch him when I could not work. I have never been so jealous of anybody.' },
  { x: -2.4, y: 0, z: 2903.4, text: 'That is not Sunday. That is the seventh. I used to go out before she was up and find one the same size. I drew you the same way, I suppose. She was eleven before she said, Dad, I know about the fish.' },
  { x: 2.6, y: 0, z: 2910.6, text: 'She said, I did not mind. I just used to tell him everything again. If you have to keep on meeting somebody, she said, it is nicer if you are pleased about it.' });
areas.push({ name: 'The Gravel', x0: -18, x1: 18, z0: 2832, z1: 2865.8 }, { name: 'The Castle, No Fishing', x0: -18, x1: 18, z0: 2866, z1: 2892.6 }, { name: 'The Back Step', x0: -9, x1: 9, z0: 2893, z1: 2913 }, { name: 'The Deep End', x0: -19, x1: 19, z0: 2914.8, z1: 2956 });
