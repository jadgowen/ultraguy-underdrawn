// The Cabinet. There was a game of him, for a bit. It went in the corner of a chip shop, and it ate people's money.
// Insert Coin -> up the bridge, between the shots -> the Maze -> Continue -> and the Board, where Player Two's still waiting.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'arcade', x0: -50, x1: 50, z0: 2286, z1: 2432 });
export const inArcade = (b: { z: number }): boolean => b.z > 2280 && b.z < 2440;
/** Eight squares by eight. */
export const BOARD = { x: 0, y: 3, z: 2397, w: 17, d: 17, n: 8, cell: 4.25 };

/** What comes down at you: five lanes, one after another, and always the same. */
export const LANES = [-4.8, -2.4, 0, 2.4, 4.8];
export const BOLT = { z0: 2307, z1: 2337, v: 12, period: 4.2, half: 0.62 };
export const shields: { lane: number; z: number }[] = [{ lane: 1, z: 2330 }, { lane: 3, z: 2330 }, { lane: 0, z: 2322 }, { lane: 4, z: 2322 }, { lane: 2, z: 2314 }];
const ORDER = [0, 3, 1, 4, 2];
/** Where that lane's shot has got to, if it's fired. */
export const boltAt = (i: number, t: number): number | null => { const q = (((t - ORDER[i] * (BOLT.period / 5)) % BOLT.period) + BOLT.period) % BOLT.period, z = BOLT.z1 - q * BOLT.v, wall = Math.max(BOLT.z0, ...shields.filter((k) => k.lane === i).map((k) => k.z + 0.9)); return z < wall ? null : z; };
export const DOTS: [number, number][] = [];

s('bit', -9, 9, 2.2, 3, 2292, 2306); s('bit', -13, 13, DEEP, 12, 2291, 2292);
s('bit', -6.2, 6.2, 2.2, 3, 2306, 2338); for (const k of shields) s('neon', LANES[k.lane] - 1, LANES[k.lane] + 1, 3, 5, k.z - 0.8, k.z + 0.8);
s('bit', -16, 16, 2.2, 3, 2338, 2370); for (const k of [-1, 1]) s('bit', Math.min(k * 16, k * 17), Math.max(k * 16, k * 17), DEEP, 7, 2338, 2370); for (const [x0, x1] of [[-17, -6.2], [6.2, 17]]) s('bit', x0, x1, DEEP, 7, 2337, 2338); for (const [x0, x1] of [[-17, -2.4], [2.4, 17]]) s('bit', x0, x1, DEEP, 7, 2370, 2371);
/** The walls of it. Mirror these and you've got the other half. */
export const maze: [number, number, number, number][] = [[-12.6, -7.4, 2342, 2346], [-4, 4, 2342, 2346], [7.4, 12.6, 2342, 2346], [-12.6, -3, 2350, 2353.4], [3, 12.6, 2350, 2353.4], [-1, 1, 2349, 2358], [-12.6, -3.6, 2357.4, 2361], [3.6, 12.6, 2357.4, 2361], [-12.6, -7.4, 2364.6, 2367], [-4, 4, 2364.6, 2367], [7.4, 12.6, 2364.6, 2367]];
for (const [x0, x1, z0, z1] of maze) s('neon', x0, x1, 3, 5.4, z0, z1);
for (let x = -14.4; x < 15; x += 1.8) for (let z = 2340; z < 2370; z += 1.8) if (!maze.some(([x0, x1, z0, z1]) => x > x0 - 0.6 && x < x1 + 0.6 && z > z0 - 0.6 && z < z1 + 0.6)) DOTS.push([x, z]);
s('bit', -9, 9, 2.2, 3, 2370, 2379); s('bit', -24, -2.2, DEEP, 15, 2379, 2380); s('bit', 2.2, 24, DEEP, 15, 2379, 2380); s('bit', -2.2, 2.2, 8.4, 15, 2379, 2380); s('bit', -2.2, 2.2, 2.2, 3, 2379, 2380);
s('bit', -17, 17, 2.2, 3, 2380, 2414); for (const [x0, x1, z0, z1] of [[-19, -17, 2379, 2416], [17, 19, 2379, 2416], [-19, 19, 2414, 2416]]) s('none', x0, x1, DEEP, 32, z0, z1, { cam: false });

s('none', 5.95, 7, 0, 4.4, 3.1, 4.9); // the cabinet itself, in the Landing

const R = Math.PI / 2;
pictures.push(
  { id: 'arcade', name: 'THE CABINET', at: [5.2, 0, 4], to: [0, 3, 2297.4], yaw: 0, hang: [6.45, 2.75, 4], face: -R, w: 1.7, h: 1.35, look: 'arcade', after: 'poser', label: 'Put a coin in', text: 'A cabinet, about as tall as you are, with your face down the side of it. INSERT COIN, it says, and then it does not, and then it does. There are two sticks. One of them has never been touched.' },
  { id: 'arcadeback', name: 'THE LANDING', at: [0, 3, 2293.8], to: [2.6, 0, 4], yaw: -R, hang: [0, 5.4, 2292.3], face: 0, w: 1.7, h: 1.35, look: 'arcade', label: 'Walk away from it' });
fogs.push({ k: 'p2', box: shut('fog15', -2.2, 2.2, 3, 8.4, 2379.1, 2379.7), at: [0, 3, 2377.6], to: [0, 3, 2383.4], yaw: 0 });
lamps.push({ id: 'coin', name: 'INSERT COIN', x: 5, y: 3, z: 2298 }, { id: 'level2', name: 'LEVEL TWO', x: 5.6, y: 3, z: 2339.8 }, { id: 'continue', name: 'CONTINUE', x: -5.6, y: 3, z: 2375 });
spawns.push(
  { k: 'invader', x: 0, y: 3, z: 2304, yaw: 180, id: 'ar1' }, { k: 'invader', x: -2.4, y: 3, z: 2319, yaw: 180, id: 'ar2' }, { k: 'invader', x: 2.6, y: 3, z: 2326, yaw: 180, id: 'ar3' }, { k: 'invader', x: 0, y: 3, z: 2335, yaw: 180, id: 'ar4' },
  { k: 'byte', x: -5.6, y: 3, z: 2347.6, yaw: 180, id: 'ar5' }, { k: 'byte', x: 5.6, y: 3, z: 2347.6, yaw: 180, id: 'ar6' }, { k: 'byte', x: -14.3, y: 3, z: 2355, yaw: 90, id: 'ar7' }, { k: 'byte', x: 14.3, y: 3, z: 2355, yaw: -90, id: 'ar8' }, { k: 'byte', x: 0, y: 3, z: 2362.6, yaw: 180, id: 'ar9' }, { k: 'invader', x: 3, y: 3, z: 2374, yaw: 180, id: 'ar10' }, { k: 'invader', x: 6.4, y: 3, z: 2376, yaw: 180, id: 'ar11' },
  { k: 'p2', x: 0, y: 3, z: 2402, yaw: 180, id: 'player2' });
items.push(
  { id: 't31', kind: 'trinket', tr: 'quarter', x: 14.4, y: 3, z: 2368.4 }, { id: 'ar_1', kind: 'shard', x: -14.4, y: 3, z: 2368.4 }, { id: 'ar_2', kind: 'ink', x: -7.6, y: 3, z: 2293.4, n: 2200 }, { id: 'ar_3', kind: 'bag', b: 'match', n: 5, x: 7.6, y: 3, z: 2293.4 }, { id: 'ar_4', kind: 'bag', b: 'blue', n: 4, x: -14.4, y: 3, z: 2339.8 }, { id: 'ar_5', kind: 'bag', b: 'gilt', n: 3, x: 7.6, y: 3, z: 2372 }, { id: 'ar_6', kind: 'flask', x: 14.4, y: 3, z: 2339.8 });
notes.push(
  { x: -4, y: 3, z: 2297.6, text: 'They sent somebody round to ask what he sounded like when he jumped. I said that he does not make a noise. They said that he does now.' },
  { x: 3.6, y: 3, z: 2309, text: 'Always the same five, and always in the same order. Get behind something green and count them. She had it worked out on the first go. It took me eleven pounds.' },
  { x: -2.4, y: 3, z: 2340.4, text: 'EAT EVERY DOT. It does not say what happens if you do. I think that whoever made it wanted somebody to find out, and tell them.' },
  { x: 2.6, y: 3, z: 2368.6, text: 'HIGH SCORES. 1: SHE. 2: SHE. 3: SHE. 4: SHE. 5: DAD. I had the one good game.' },
  { x: 5.4, y: 3, z: 2372.6, text: 'There was a second stick. You could have had two people on it at once. We only ever had the one coin, so I used to stand behind her and say, look out.' },
  { x: 1.8, y: 3, z: 2377, text: 'PRESS START, PLAYER TWO. It has been saying that since 1989. I looked round the back once, and there he was, all ready, with his sword out. He had been drawn from the same drawing. They had made him blue.' });
areas.push({ name: 'Insert Coin', x0: -9, x1: 9, z0: 2292, z1: 2306 }, { name: 'Level One', x0: -6.2, x1: 6.2, z0: 2306.2, z1: 2337.8 }, { name: 'The Maze', x0: -16, x1: 16, z0: 2338, z1: 2370 }, { name: 'Continue', x0: -9, x1: 9, z0: 2370.2, z1: 2379 }, { name: 'The Board', x0: -17, x1: 17, z0: 2380.2, z1: 2414 });
