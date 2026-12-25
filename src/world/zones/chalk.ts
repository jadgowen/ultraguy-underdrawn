// The Blackboard. Where he was told off. Class Four -> the Long Division, which gets wiped every so often whether you're on it
// or not -> up to the front -> and somebody who's only in for the day.
import { lost } from '../lost';
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'chalk', x0: -60, x1: 60, z0: 4076, z1: 4280 });
export const inChalk = (b: { z: number }): boolean => b.z > 4070 && b.z < 4286;
export const FRONT = { x: 0, y: 6, z: 4248.4, w: 19, d: 18 };
export const DIVIDE = { x0: -11, x1: 11, z0: 4129.4, z1: 4162, y: 3 };
/** Dusters: which line each of them does, and how far in front of the last one it is. */
export const DUSTERS = [{ z: 4135.6, o: 0 }, { z: 4144.4, o: 2.1 }, { z: 4153.2, o: 4.3 }];
export const SWIPE = { period: 6.6, wait: 2.1, go: 1.2, w: 2.3, d: 1.7, h: 1.7 };
/** Where it's got to, along the line; which way it's going, if it is; and how nearly it's about to. */
export function dusterAt(i: number, t: number): { x: number; v: number; warn: number } {
  const P = SWIPE.period, q = (((t + DUSTERS[i].o) % P) + P) % P, half = P / 2, u = q % half, sd = q < half ? 1 : -1, E = 10.4, k = Math.max(0, Math.min(1, (u - SWIPE.wait) / SWIPE.go)); return { x: sd * (-E + 2 * E * k * k * (3 - 2 * k)), v: k > 0 && k < 1 ? sd : 0, warn: u < SWIPE.wait ? Math.max(0, (u - SWIPE.wait + 0.9) / 0.9) : 0 };
}
/** x, z: a desk, with a lid; and there's a chair pushed in behind it. */
export const desks: [number, number][] = [-8.4, -3.6, 3.6, 8.4].flatMap((x) => [4103, 4110, 4117].map((z): [number, number] => [x, z])).filter(([x, z]) => !(x === 3.6 && z === 4110));
export const DESK = { w: 1.25, d: 0.8, h: 1.05 };

s('gboard', -13, 13, DEEP, 3, 4082, 4128); for (const k of [-1, 1]) s('gboard', Math.min(k * 13, k * 15), Math.max(k * 13, k * 15), DEEP, 13, 4080, 4129.4); s('gboard', -15, 15, DEEP, 13, 4080, 4082); s('none', -15, 15, 13, 30, 4080, 4129.4);
for (const [x, z] of desks) s('none', x - DESK.w, x + DESK.w, 3, 3 + DESK.h, z - DESK.d, z + DESK.d);
for (const z of [4128, 4162]) { for (const k of [-1, 1]) s('gboard', Math.min(k * 1.9, k * 15), Math.max(k * 1.9, k * 15), DEEP, 13, z, z + 1.4); s('gboard', -1.9, 1.9, 7.4, 13, z, z + 1.4); s('gboard', -1.9, 1.9, DEEP, 3, z, z + 1.4); }
s('gboard', DIVIDE.x0, DIVIDE.x1, DEEP, 3, 4129.4, 4162); for (const k of [-1, 1]) s('gboard', Math.min(k * 11, k * 13), Math.max(k * 11, k * 13), DEEP, 13, 4129.4, 4162); s('none', -13, 13, 13, 30, 4129.4, 4211.4);
s('gboard', -8, 8, DEEP, 3, 4211.4, 4214); stairsZ(-3.4, 3.4, 4214, 4222, 3, 6, 10, 'gboard'); for (const k of [-1, 1]) s('gboard', Math.min(k * 3.4, k * 8), Math.max(k * 3.4, k * 8), DEEP, 2.6, 4214, 4222); s('gboard', -8, 8, DEEP, 6, 4222, 4229); for (const k of [-1, 1]) s('gboard', Math.min(k * 8, k * 10), Math.max(k * 8, k * 10), DEEP, 14, 4211.4, 4229);
for (const k of [-1, 1]) s('gboard', Math.min(k * 2.3, k * 21), Math.max(k * 2.3, k * 21), DEEP, 17, 4229, 4230.4); s('gboard', -2.3, 2.3, 11.4, 17, 4229, 4230.4); s('gboard', -2.3, 2.3, DEEP, 6, 4229, 4230.4); s('none', -21, 21, 17, 36, 4229, 4230.4);
s('gboard', -19, 19, DEEP, 6, 4230.4, 4266.4); for (const k of [-1, 1]) s('gboard', Math.min(k * 19, k * 21), Math.max(k * 19, k * 21), DEEP, 17, 4230.4, 4268, { cam: false }); s('gboard', -21, 21, DEEP, 24, 4266.4, 4268, { cam: false });

pictures.push(
  { id: 'chalk', name: 'THE BLACKBOARD', at: [92, 3, 36.6], to: [0, 3, 4086], yaw: 0, hang: [92, 5.5, 34.9], face: 0, w: 4.2, h: 2.7, look: 'chalk', after: 'goldfish', label: 'Come out to the front', text: 'A blackboard, on two nails. Somebody has written the same line on it a hundred times, and somebody else has been round after them with a cloth. It is not dry yet.' },
  { id: 'chalkback', name: 'THE HIGH STREET', at: [0, 3, 4083.7], to: [92, 3, 38.8], yaw: 0, hang: [0, 5.5, 4082.1], face: 0, w: 4.2, h: 2.7, look: 'chalk', label: 'Ask to be excused' });
fogs.push({ k: 'teacher', box: shut('fog21', -2.3, 2.3, 6, 11.4, 4229.3, 4230.1), at: [0, 6, 4227.4], to: [0, 6, 4233.8], yaw: 0 });
lamps.push({ id: 'four', name: 'CLASS FOUR', x: 5.4, y: 3, z: 4085.4 }, { id: 'long', name: 'THE LONG DIVISION', x: 6.4, y: 3, z: 4132.2 }, { id: 'steps', name: 'OUTSIDE THE DOOR', x: -5, y: 6, z: 4224.4 });
spawns.push(
  { k: 'dunce', x: 0, y: 3, z: 4107, yaw: 180, id: 'ch1' }, { k: 'dunce', x: -6, y: 3, z: 4114, yaw: 150, id: 'ch2' }, { k: 'odd', x: 6, y: 3, z: 4113.4, yaw: 200, id: 'ch3' }, { k: 'odd', x: 3.6, y: 3, z: 4110, yaw: 180, id: 'ch4' }, { k: 'dunce', x: 0.6, y: 3, z: 4124, yaw: 180, id: 'ch5' },
  { k: 'odd', x: -5, y: 3, z: 4140, yaw: 180, id: 'ch6' }, { k: 'odd', x: 4, y: 3, z: 4140.4, yaw: 180, id: 'ch7' }, { k: 'dunce', x: 0, y: 3, z: 4149, yaw: 180, id: 'ch8' }, { k: 'dunce', x: -3, y: 3, z: 4158.6, yaw: 180, id: 'ch9' }, { k: 'odd', x: 3, y: 3, z: 4158.4, yaw: 180, id: 'ch10' }, { k: 'dunce', x: 1.4, y: 6, z: 4225.4, yaw: 180, id: 'ch11' },
  { k: 'teacher', x: 0, y: 6, z: 4255, yaw: 180, id: 'teacher' });
items.push(
  { id: 't37', kind: 'trinket', tr: 'chalk', x: 9.6, y: 3, z: 4148.8 }, { id: 'ch_1', kind: 'shard', x: -9.6, y: 3, z: 4157.8 }, { id: 'ch_2', kind: 'ink', x: -11.6, y: 3, z: 4126, n: 4300 }, { id: 'ch_3', kind: 'bag', b: 'coffee', n: 3, x: 11.4, y: 3, z: 4121 }, { id: 'ch_4', kind: 'bag', b: 'blue', n: 3, x: -9.6, y: 3, z: 4131.4 }, { id: 'ch_5', kind: 'cells', x: 6.4, y: 3, z: 4212.6 }, { id: 'ch_6', kind: 'ink', x: 6.4, y: 6, z: 4227, n: 4000 }, { id: 'ch_7', kind: 'bag', b: 'filing', n: 4, x: -11.4, y: 3, z: 4084 });
notes.push(
  { x: -2.8, y: 3, z: 4087.4, text: 'I must not draw in my sums book. I must not draw in my sums book. I must not draw in my sums book. It is all right to stop reading. I was not allowed to stop writing.' },
  { x: 1.6, y: 3, z: 4120.4, text: `There was a man who had us for a term. He was filling in. He called everybody ${lost}, so that he should not have to learn it twice. There was a real ${lost}. He never knew when it was him.` },
  { x: -2.6, y: 3, z: 4131.2, text: 'When the duster comes along the line, do not stand there thinking about it. It has no idea that you are not a mistake.' },
  { x: 2.6, y: 3, z: 4148.8, text: 'I was seven. I had finished my sums, so I drew a horse on the board at playtime. It was running, and it had all of its legs, and they were all doing something different. It was the best thing that I had ever done.' },
  { x: -3.4, y: 3, z: 4212.8, text: `He did not shout. I would like you to know that. He looked at it for quite a long time. Then he picked up the duster, and he said, ${lost}, nobody is ever going to pay you to do that.` },
  { x: 2.8, y: 6, z: 4223.6, text: 'You can still see it, if the light is right. They never do come off altogether. I went back when I was forty to look. I said to the caretaker, that is a horse; and he said, that is a stain. I have not been able to do one since.' },
  { x: 4.6, y: 6, z: 4227.4, text: 'He will turn his back on you. Everybody runs at him then. Listen for the chalk. When the chalk stops, so do you.' });
areas.push({ name: 'Class Four', x0: -13, x1: 13, z0: 4082, z1: 4128 }, { name: 'The Long Division', x0: -11, x1: 11, z0: 4129.4, z1: 4162 }, { name: 'Outside The Door', x0: -8, x1: 8, z0: 4211.4, z1: 4229 }, { name: 'The Front Of The Class', x0: -19, x1: 19, z0: 4230.4, z1: 4266.4 });
