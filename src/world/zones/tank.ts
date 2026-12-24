// The Fish Tank. It was on the side in the room where he drew. The Gravel -> through the Castle -> down the back step -> the Deep End.
// Down here you come down slowly, you can go up as often as you've the breath for it, and sooner or later you need some air.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'tank', x0: -46, x1: 46, z0: 3378, z1: 3578 });
export const inTank = (b: { z: number }): boolean => b.z > 3372 && b.z < 3586;
export const DEPTH = { x: 0, y: 0, z: 3547, w: 19, d: 19 };
/** As high as you can go: there's a lid. */
export const lidAt = (b: { z: number }): number => (b.z > 3525 ? 11 : 16);
/** Where the bubbles come up. Stand in them. */
export const stones: { x: number; y: number; z: number; r: number }[] = [{ x: -8.5, y: 3, z: 3409, r: 1.5 }, { x: 9, y: 3, z: 3423, r: 1.5 }, { x: -9, y: 3, z: 3438.6, r: 1.5 }, { x: 0, y: 3, z: 3451, r: 1.6 }, { x: 8.6, y: 3, z: 3465, r: 1.5 }, { x: -7, y: 3, z: 3490, r: 1.4 }, { x: 5.4, y: 0, z: 3519, r: 1.4 }, { x: -12, y: 0, z: 3547, r: 1.9 }, { x: 12, y: 0, z: 3547, r: 1.9 }];
export const stoneAt = (b: { x: number; y: number; z: number }): (typeof stones)[number] | undefined => stones.find((q) => Math.hypot(b.x - q.x, b.z - q.z) < q.r && b.y > q.y - 0.5);
/** How long you've got, in seconds, on one good breath. */
export const LUNG = 45;
/** The towers of it: where, how far across, and how tall. */
export const towers: [number, number, number, number][] = [[-13, 3479.4, 2, 12.4], [13, 3479.4, 2, 12.4], [-4, 3479.4, 1.3, 10.6], [4, 3479.4, 1.3, 10.6], [-13, 3503, 1.8, 13], [13, 3503, 1.8, 13]];

s('gravel', -18, 18, DEEP, 3, 3384, 3505); for (const k of [-1, 1]) s('none', Math.min(k * 18, k * 20), Math.max(k * 18, k * 20), DEEP, 34, 3382, 3525); s('none', -20, 20, DEEP, 34, 3382, 3384);
for (const [x, z, r] of [[-5.4, 3416, 1.3], [12.6, 3411, 1.7], [-13.8, 3422.6, 1.6]]) s('none', x - r, x + r, 3, 4.9, z - r, z + r); s('wood', 4.2, 7.4, 3, 4.6, 3413.8, 3415.8);
// the castle: a wall with a gate in it, a yard, a stair to the top of the far wall, and out underneath
for (const [x0, x1] of [[-18, -2], [2, 18]]) s('ceram', x0, x1, 3, 9, 3478, 3480.6); s('ceram', -2, 2, 7, 9, 3478, 3480.6); for (const [x, z, r, h] of towers) s('ceram', x - r, x + r, 3, 3 + h, z - r, z + r);
for (const [x0, x1] of [[-18, -2], [2, 18]]) s('ceram', x0, x1, 3, 8, 3500, 3504.6); s('ceram', -2, 2, 6.8, 8, 3500, 3504.6); stairsZ(7, 10.4, 3488, 3500, 3, 8, 16, 'ceram');
stairsZ(-4, 4, 3505, 3514, 3, 0, 10, 'gravel'); for (const k of [-1, 1]) s('gravel', Math.min(k * 4, k * 18), Math.max(k * 4, k * 18), DEEP, 3.2, 3505, 3514); s('gravel', -9, 9, DEEP, 0, 3514, 3525); for (const k of [-1, 1]) s('stone', Math.min(k * 9, k * 18), Math.max(k * 9, k * 18), DEEP, 5, 3514, 3525);
for (const k of [-1, 1]) s('stone', Math.min(k * 2.3, k * 20), Math.max(k * 2.3, k * 20), DEEP, 6, 3525, 3526.6); s('none', -20, -2.3, 6, 34, 3525, 3526.6); s('none', 2.3, 20, 6, 34, 3525, 3526.6); s('none', -2.3, 2.3, 5, 34, 3525, 3526.6); s('gravel', -2.3, 2.3, DEEP, 0, 3525, 3526.6);
s('gravel', -19, 19, DEEP, 0, 3526.6, 3568); for (const [x0, x1, z0, z1] of [[-21, -19, 3526.6, 3570], [19, 21, 3526.6, 3570], [-21, 21, 3568, 3570]]) s('none', x0, x1, DEEP, 34, z0, z1);

pictures.push(
  { id: 'tank', name: 'THE FISH TANK', at: [9.8, 0, -37], to: [0, 3, 3390], yaw: 0, hang: [11.05, 2, -37], face: -Math.PI / 2, w: 3.3, h: 2.2, look: 'tank', after: 'p2', label: 'Hold your breath', text: 'A tank, with a light on over it. Gravel, some weed, a castle. Something orange goes behind the castle, and comes out of the other side, and is very surprised to see you.' },
  { id: 'tankback', name: 'THE KITCHEN', at: [0, 3, 3386], to: [7.4, 0, -37], yaw: -Math.PI / 2, hang: [0, 5.2, 3384.2], face: 0, w: 3.3, h: 2.2, look: 'tank', label: 'Climb out' });
fogs.push({ k: 'goldfish', box: shut('fog18', -2.3, 2.3, 0, 5, 3525.2, 3526), at: [0, 0, 3523.6], to: [0, 0, 3530.6], yaw: 0 });
lamps.push({ id: 'gravel', name: 'THE GRAVEL', x: 4, y: 3, z: 3391 }, { id: 'keep', name: 'NO FISHING', x: -4.6, y: 3, z: 3485.4 }, { id: 'deep', name: 'THE DEEP END', x: -4.6, y: 0, z: 3518 });
spawns.push(
  { k: 'tetra', x: -4, y: 3, z: 3411, yaw: 170, id: 'ta1' }, { k: 'tetra', x: 1, y: 3, z: 3413, yaw: 190, id: 'ta2' }, { k: 'tetra', x: -1.6, y: 3, z: 3415, yaw: 180, id: 'ta3' }, { k: 'diver', x: 3, y: 3, z: 3420, yaw: 180, id: 'ta4' },
  { k: 'tetra', x: -10, y: 3, z: 3425, yaw: 150, id: 'ta5' }, { k: 'tetra', x: 6, y: 3, z: 3426, yaw: 200, id: 'ta6' }, { k: 'diver', x: -1, y: 3, z: 3492, yaw: 180, id: 'ta7' }, { k: 'diver', x: 4.4, y: 8, z: 3502, yaw: 90, id: 'ta8' },
  { k: 'tetra', x: 1.6, y: 3, z: 3496, yaw: 180, id: 'ta9' }, { k: 'tetra', x: -3.4, y: 3, z: 3496.6, yaw: 180, id: 'ta10' }, { k: 'diver', x: 0.6, y: 0, z: 3518, yaw: 180, id: 'ta11' },
  { k: 'goldfish', x: 0, y: 0, z: 3551, yaw: 180, id: 'goldfish' });
items.push(
  { id: 't34', kind: 'trinket', tr: 'airstone', x: 5.8, y: 3, z: 3417 }, { id: 'ta_1', kind: 'shard', x: -8, y: 8, z: 3502.2 }, { id: 'ta_2', kind: 'ink', x: -15.6, y: 3, z: 3387.6, n: 3800 }, { id: 'ta_3', kind: 'bag', b: 'blue', n: 3, x: 15.4, y: 3, z: 3427.4 }, { id: 'ta_4', kind: 'cells', x: 14.4, y: 3, z: 3485 }, { id: 'ta_5', kind: 'bag', b: 'bottle', n: 3, x: -15.2, y: 3, z: 3496 }, { id: 'ta_6', kind: 'ink', x: 7.4, y: 0, z: 3515.6, n: 3200 }, { id: 'ta_7', kind: 'bag', b: 'coffee', n: 3, x: 15.4, y: 3, z: 3388 });
notes.push(
  { x: -3.4, y: 3, z: 3389.4, text: 'She won him at a fair, in a bag. I said that they do not last. She said, then we will have to be quick. She called him Sunday.' },
  { x: 3, y: 3, z: 3410, text: 'You do not have to breathe, as it happens. I decided that in the second year. But I never told the water, and it is no good arguing with it. Stand in the bubbles.' },
  { x: -3, y: 3, z: 3427.6, text: 'NO FISHING. It came with the castle. She asked me who was going to fish. I put a little man on the wall with a rod, so that she could tell him off.' },
  { x: 2.6, y: 3, z: 3498, text: 'He goes round, and he comes to the castle, and it is the first time that he has ever seen one. Every time. I used to watch him when I could not work. I have never been so jealous of anybody.' },
  { x: -2.4, y: 0, z: 3515.4, text: 'That is not Sunday. That is the seventh. I used to go out before she was up and find one the same size. I drew you the same way, I suppose. She was eleven before she said, Dad, I know about the fish.' },
  { x: 2.6, y: 0, z: 3522.6, text: 'She said, I did not mind. I just used to tell him everything again. If you have to keep on meeting somebody, she said, it is nicer if you are pleased about it.' });
areas.push({ name: 'The Gravel', x0: -18, x1: 18, z0: 3384, z1: 3429.4 }, { name: 'The Castle, No Fishing', x0: -18, x1: 18, z0: 3478, z1: 3504.6 }, { name: 'The Back Step', x0: -9, x1: 9, z0: 3505, z1: 3525 }, { name: 'The Deep End', x0: -19, x1: 19, z0: 3526.8, z1: 3568 });
