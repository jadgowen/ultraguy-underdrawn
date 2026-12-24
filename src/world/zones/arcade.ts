// The Cabinet. There was a game of him, for a bit. It went in the corner of a chip shop, and it ate people's money.
// Insert Coin -> up the bridge, between the shots -> the Maze -> Continue -> and the Board, where Player Two's still waiting.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'arcade', x0: -50, x1: 50, z0: 2658, z1: 2864 });
export const inArcade = (b: { z: number }): boolean => b.z > 2652 && b.z < 2872;
/** Eight squares by eight. */
export const BOARD = { x: 0, y: 3, z: 2829, w: 17, d: 17, n: 8, cell: 4.25 };

/** What comes down at you: five lanes, one after another, and always the same. */
export const LANES = [-4.8, -2.4, 0, 2.4, 4.8];
export const BOLT = { z0: 2691, z1: 2721, v: 12, period: 4.2, half: 0.62 };
export const shields: { lane: number; z: number }[] = [{ lane: 1, z: 2714 }, { lane: 3, z: 2714 }, { lane: 0, z: 2706 }, { lane: 4, z: 2706 }, { lane: 2, z: 2698 }];
const ORDER = [0, 3, 1, 4, 2];
/** Where that lane's shot has got to, if it's fired. */
export const boltAt = (i: number, t: number): number | null => { const q = (((t - ORDER[i] * (BOLT.period / 5)) % BOLT.period) + BOLT.period) % BOLT.period, z = BOLT.z1 - q * BOLT.v, wall = Math.max(BOLT.z0, ...shields.filter((k) => k.lane === i).map((k) => k.z + 0.9)); return z < wall ? null : z; };
export const DOTS: [number, number][] = [];

s('bit', -9, 9, 2.2, 3, 2664, 2690); s('bit', -13, 13, DEEP, 12, 2663, 2664);
s('bit', -6.2, 6.2, 2.2, 3, 2690, 2722); for (const k of shields) s('neon', LANES[k.lane] - 1, LANES[k.lane] + 1, 3, 5, k.z - 0.8, k.z + 0.8);
s('bit', -16, 16, 2.2, 3, 2722, 2754); for (const k of [-1, 1]) s('bit', Math.min(k * 16, k * 17), Math.max(k * 16, k * 17), DEEP, 7, 2722, 2754); for (const [x0, x1] of [[-17, -6.2], [6.2, 17]]) s('bit', x0, x1, DEEP, 7, 2721, 2722); for (const [x0, x1] of [[-17, -2.4], [2.4, 17]]) s('bit', x0, x1, DEEP, 7, 2754, 2803);
/** The walls of it. Mirror these and you've got the other half. */
export const maze: [number, number, number, number][] = [[-12.6, -7.4, 2726, 2730], [-4, 4, 2726, 2730], [7.4, 12.6, 2726, 2730], [-12.6, -3, 2734, 2737.4], [3, 12.6, 2734, 2737.4], [-1, 1, 2733, 2742], [-12.6, -3.6, 2741.4, 2745], [3.6, 12.6, 2741.4, 2745], [-12.6, -7.4, 2748.6, 2751], [-4, 4, 2748.6, 2751], [7.4, 12.6, 2748.6, 2751]];
for (const [x0, x1, z0, z1] of maze) s('neon', x0, x1, 3, 5.4, z0, z1);
for (let x = -14.4; x < 15; x += 1.8) for (let z = 2724; z < 2754; z += 1.8) if (!maze.some(([x0, x1, z0, z1]) => x > x0 - 0.6 && x < x1 + 0.6 && z > z0 - 0.6 && z < z1 + 0.6)) DOTS.push([x, z]);
s('bit', -9, 9, 2.2, 3, 2754, 2811); s('bit', -24, -2.2, DEEP, 15, 2811, 2812); s('bit', 2.2, 24, DEEP, 15, 2811, 2812); s('bit', -2.2, 2.2, 8.4, 15, 2811, 2812); s('bit', -2.2, 2.2, 2.2, 3, 2811, 2812);
s('bit', -17, 17, 2.2, 3, 2812, 2846); for (const [x0, x1, z0, z1] of [[-19, -17, 2811, 2848], [17, 19, 2811, 2848], [-19, 19, 2846, 2848]]) s('none', x0, x1, DEEP, 32, z0, z1, { cam: false });

s('none', 120.35, 121.4, 3, 7.4, 29.1, 30.9); // the cabinet itself, in the Market

pictures.push(
  { id: 'arcade', name: 'THE CABINET', at: [119.6, 3, 30], to: [0, 3, 2669.4], yaw: 0, hang: [120.85, 5.75, 30], face: -Math.PI / 2, w: 1.7, h: 1.35, look: 'arcade', after: 'poser', label: 'Put a coin in', text: 'A cabinet, about as tall as you are, with your face down the side of it. INSERT COIN, it says, and then it does not, and then it does. There are two sticks. One of them has never been touched.' },
  { id: 'arcadeback', name: 'THE MARKET', at: [0, 3, 2665.8], to: [117, 3, 30], yaw: -Math.PI / 2, hang: [0, 5.4, 2664.3], face: 0, w: 1.7, h: 1.35, look: 'arcade', label: 'Walk away from it' });
fogs.push({ k: 'p2', box: shut('fog15', -2.2, 2.2, 3, 8.4, 2811.1, 2811.7), at: [0, 3, 2809.6], to: [0, 3, 2815.4], yaw: 0 });
lamps.push({ id: 'coin', name: 'INSERT COIN', x: 5, y: 3, z: 2670 }, { id: 'level2', name: 'LEVEL TWO', x: 5.6, y: 3, z: 2723.8 }, { id: 'continue', name: 'CONTINUE', x: -5.6, y: 3, z: 2807 });
spawns.push(
  { k: 'invader', x: 0, y: 3, z: 2688, yaw: 180, id: 'ar1' }, { k: 'invader', x: -2.4, y: 3, z: 2703, yaw: 180, id: 'ar2' }, { k: 'invader', x: 2.6, y: 3, z: 2710, yaw: 180, id: 'ar3' }, { k: 'invader', x: 0, y: 3, z: 2719, yaw: 180, id: 'ar4' },
  { k: 'byte', x: -5.6, y: 3, z: 2731.6, yaw: 180, id: 'ar5' }, { k: 'byte', x: 5.6, y: 3, z: 2731.6, yaw: 180, id: 'ar6' }, { k: 'byte', x: -14.3, y: 3, z: 2739, yaw: 90, id: 'ar7' }, { k: 'byte', x: 14.3, y: 3, z: 2739, yaw: -90, id: 'ar8' }, { k: 'byte', x: 0, y: 3, z: 2746.6, yaw: 180, id: 'ar9' }, { k: 'invader', x: 3, y: 3, z: 2806, yaw: 180, id: 'ar10' }, { k: 'invader', x: 6.4, y: 3, z: 2808, yaw: 180, id: 'ar11' },
  { k: 'p2', x: 0, y: 3, z: 2834, yaw: 180, id: 'player2' });
items.push(
  { id: 't31', kind: 'trinket', tr: 'quarter', x: 14.4, y: 3, z: 2752.4 }, { id: 'ar_1', kind: 'shard', x: -14.4, y: 3, z: 2752.4 }, { id: 'ar_2', kind: 'ink', x: -7.6, y: 3, z: 2665.4, n: 2200 }, { id: 'ar_3', kind: 'bag', b: 'match', n: 5, x: 7.6, y: 3, z: 2665.4 }, { id: 'ar_4', kind: 'bag', b: 'blue', n: 4, x: -14.4, y: 3, z: 2723.8 }, { id: 'ar_5', kind: 'bag', b: 'gilt', n: 3, x: 7.6, y: 3, z: 2804 }, { id: 'ar_6', kind: 'flask', x: 14.4, y: 3, z: 2723.8 });
notes.push(
  { x: -4, y: 3, z: 2669.6, text: 'They sent somebody round to ask what he sounded like when he jumped. I said that he does not make a noise. They said that he does now.' },
  { x: 3.6, y: 3, z: 2693, text: 'Always the same five, and always in the same order. Get behind something green and count them. She had it worked out on the first go. It took me eleven pounds.' },
  { x: -2.4, y: 3, z: 2724.4, text: 'EAT EVERY DOT. It does not say what happens if you do. I think that whoever made it wanted somebody to find out, and tell them.' },
  { x: 2.6, y: 3, z: 2752.6, text: 'HIGH SCORES. 1: SHE. 2: SHE. 3: SHE. 4: SHE. 5: DAD. I had the one good game.' },
  { x: 5.4, y: 3, z: 2804.6, text: 'There was a second stick. You could have had two people on it at once. We only ever had the one coin, so I used to stand behind her and say, look out.' },
  { x: 1.8, y: 3, z: 2809, text: 'PRESS START, PLAYER TWO. It has been saying that since 1989. I looked round the back once, and there he was, all ready, with his sword out. He had been drawn from the same drawing. They had made him blue.' });
areas.push({ name: 'Insert Coin', x0: -9, x1: 9, z0: 2664, z1: 2690 }, { name: 'Level One', x0: -6.2, x1: 6.2, z0: 2690.2, z1: 2721.8 }, { name: 'The Maze', x0: -16, x1: 16, z0: 2722, z1: 2754 }, { name: 'Continue', x0: -9, x1: 9, z0: 2802.2, z1: 2811 }, { name: 'The Board', x0: -17, x1: 17, z0: 2812.2, z1: 2846 });
