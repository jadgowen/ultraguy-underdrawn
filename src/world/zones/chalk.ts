// The Blackboard. Where he was told off. Class Four -> the Long Division, which gets wiped every so often whether you're on it
// or not -> up to the front -> and somebody who's only in for the day.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'chalk', x0: -60, x1: 60, z0: 3344, z1: 3488 });
export const inChalk = (b: { z: number }): boolean => b.z > 3338 && b.z < 3494;
export const FRONT = { x: 0, y: 6, z: 3456.4, w: 19, d: 18 };
export const DIVIDE = { x0: -11, x1: 11, z0: 3385.4, z1: 3418, y: 3 };
/** Dusters: which line each of them does, and how far in front of the last one it is. */
export const DUSTERS = [{ z: 3391.6, o: 0 }, { z: 3400.4, o: 2.1 }, { z: 3409.2, o: 4.3 }];
export const SWIPE = { period: 6.6, wait: 2.1, go: 1.2, w: 2.3, d: 1.7, h: 1.7 };
/** Where it's got to, along the line; which way it's going, if it is; and how nearly it's about to. */
export function dusterAt(i: number, t: number): { x: number; v: number; warn: number } {
  const P = SWIPE.period, q = (((t + DUSTERS[i].o) % P) + P) % P, half = P / 2, u = q % half, sd = q < half ? 1 : -1, E = 10.4, k = Math.max(0, Math.min(1, (u - SWIPE.wait) / SWIPE.go)); return { x: sd * (-E + 2 * E * k * k * (3 - 2 * k)), v: k > 0 && k < 1 ? sd : 0, warn: u < SWIPE.wait ? Math.max(0, (u - SWIPE.wait + 0.9) / 0.9) : 0 };
}
/** x, z: a desk, with a lid; and there's a chair pushed in behind it. */
export const desks: [number, number][] = [-8.4, -3.6, 3.6, 8.4].flatMap((x) => [3359, 3366, 3373].map((z): [number, number] => [x, z])).filter(([x, z]) => !(x === 3.6 && z === 3366));
export const DESK = { w: 1.25, d: 0.8, h: 1.05 };

s('gboard', -13, 13, DEEP, 3, 3350, 3384); for (const k of [-1, 1]) s('gboard', Math.min(k * 13, k * 15), Math.max(k * 13, k * 15), DEEP, 13, 3348, 3385.4); s('gboard', -15, 15, DEEP, 13, 3348, 3350); s('none', -15, 15, 13, 30, 3348, 3385.4);
for (const [x, z] of desks) s('none', x - DESK.w, x + DESK.w, 3, 3 + DESK.h, z - DESK.d, z + DESK.d);
for (const z of [3384, 3418]) { for (const k of [-1, 1]) s('gboard', Math.min(k * 1.9, k * 15), Math.max(k * 1.9, k * 15), DEEP, 13, z, z + 1.4); s('gboard', -1.9, 1.9, 7.4, 13, z, z + 1.4); s('gboard', -1.9, 1.9, DEEP, 3, z, z + 1.4); }
s('gboard', DIVIDE.x0, DIVIDE.x1, DEEP, 3, 3385.4, 3418); for (const k of [-1, 1]) s('gboard', Math.min(k * 11, k * 13), Math.max(k * 11, k * 13), DEEP, 13, 3385.4, 3418); s('none', -13, 13, 13, 30, 3385.4, 3419.4);
s('gboard', -8, 8, DEEP, 3, 3419.4, 3422); stairsZ(-3.4, 3.4, 3422, 3430, 3, 6, 10, 'gboard'); for (const k of [-1, 1]) s('gboard', Math.min(k * 3.4, k * 8), Math.max(k * 3.4, k * 8), DEEP, 2.6, 3422, 3430); s('gboard', -8, 8, DEEP, 6, 3430, 3437); for (const k of [-1, 1]) s('gboard', Math.min(k * 8, k * 10), Math.max(k * 8, k * 10), DEEP, 14, 3419.4, 3437);
for (const k of [-1, 1]) s('gboard', Math.min(k * 2.3, k * 21), Math.max(k * 2.3, k * 21), DEEP, 17, 3437, 3438.4); s('gboard', -2.3, 2.3, 11.4, 17, 3437, 3438.4); s('gboard', -2.3, 2.3, DEEP, 6, 3437, 3438.4); s('none', -21, 21, 17, 36, 3437, 3438.4);
s('gboard', -19, 19, DEEP, 6, 3438.4, 3474.4); for (const k of [-1, 1]) s('gboard', Math.min(k * 19, k * 21), Math.max(k * 19, k * 21), DEEP, 17, 3438.4, 3476, { cam: false }); s('gboard', -21, 21, DEEP, 24, 3474.4, 3476, { cam: false });

pictures.push(
  { id: 'chalk', name: 'THE BLACKBOARD', at: [22, 3, 36], to: [0, 3, 3354], yaw: 0, hang: [22, 5.5, 34.3], face: 0, w: 4.2, h: 2.7, look: 'chalk', after: 'goldfish', label: 'Come out to the front', text: 'A blackboard, on two nails. Somebody has written the same line on it a hundred times, and somebody else has been round after them with a cloth. It is not dry yet.' },
  { id: 'chalkback', name: 'RULED STREET', at: [0, 3, 3351.7], to: [22, 3, 37.4], yaw: 0, hang: [0, 5.5, 3350.1], face: 0, w: 4.2, h: 2.7, look: 'chalk', label: 'Ask to be excused' });
fogs.push({ k: 'teacher', box: shut('fog21', -2.3, 2.3, 6, 11.4, 3437.3, 3438.1), at: [0, 6, 3435.4], to: [0, 6, 3441.8], yaw: 0 });
lamps.push({ id: 'four', name: 'CLASS FOUR', x: 5.4, y: 3, z: 3353.4 }, { id: 'long', name: 'THE LONG DIVISION', x: 6.4, y: 3, z: 3388.2 }, { id: 'steps', name: 'OUTSIDE THE DOOR', x: -5, y: 6, z: 3432.4 });
spawns.push(
  { k: 'dunce', x: 0, y: 3, z: 3363, yaw: 180, id: 'ch1' }, { k: 'dunce', x: -6, y: 3, z: 3370, yaw: 150, id: 'ch2' }, { k: 'odd', x: 6, y: 3, z: 3369.4, yaw: 200, id: 'ch3' }, { k: 'odd', x: 3.6, y: 3, z: 3366, yaw: 180, id: 'ch4' }, { k: 'dunce', x: 0.6, y: 3, z: 3380, yaw: 180, id: 'ch5' },
  { k: 'odd', x: -5, y: 3, z: 3396, yaw: 180, id: 'ch6' }, { k: 'odd', x: 4, y: 3, z: 3396.4, yaw: 180, id: 'ch7' }, { k: 'dunce', x: 0, y: 3, z: 3405, yaw: 180, id: 'ch8' }, { k: 'dunce', x: -3, y: 3, z: 3414.6, yaw: 180, id: 'ch9' }, { k: 'odd', x: 3, y: 3, z: 3414.4, yaw: 180, id: 'ch10' }, { k: 'dunce', x: 1.4, y: 6, z: 3433.4, yaw: 180, id: 'ch11' },
  { k: 'teacher', x: 0, y: 6, z: 3463, yaw: 180, id: 'teacher' });
items.push(
  { id: 't37', kind: 'trinket', tr: 'chalk', x: 9.6, y: 3, z: 3404.8 }, { id: 'ch_1', kind: 'shard', x: -9.6, y: 3, z: 3413.8 }, { id: 'ch_2', kind: 'ink', x: -11.6, y: 3, z: 3382, n: 4300 }, { id: 'ch_3', kind: 'bag', b: 'coffee', n: 3, x: 11.4, y: 3, z: 3377 }, { id: 'ch_4', kind: 'bag', b: 'blue', n: 3, x: -9.6, y: 3, z: 3387.4 }, { id: 'ch_5', kind: 'cells', x: 6.4, y: 3, z: 3420.6 }, { id: 'ch_6', kind: 'ink', x: 6.4, y: 6, z: 3435, n: 4000 }, { id: 'ch_7', kind: 'bag', b: 'filing', n: 4, x: -11.4, y: 3, z: 3352 });
notes.push(
  { x: -2.8, y: 3, z: 3355.4, text: 'I must not draw in my sums book. I must not draw in my sums book. I must not draw in my sums book. It is all right to stop reading. I was not allowed to stop writing.' },
  { x: 1.6, y: 3, z: 3376.4, text: 'Mr Pell had us for a term. He was filling in. He called everybody Colin, so that he should not have to learn it twice. There was a real Colin. He never knew when it was him.' },
  { x: -2.6, y: 3, z: 3387.2, text: 'When the duster comes along the line, do not stand there thinking about it. It has no idea that you are not a mistake.' },
  { x: 2.6, y: 3, z: 3404.8, text: 'I was seven. I had finished my sums, so I drew a man on the board at playtime, with a hat like a pan, and a line for a mouth. I had not thought about what he was for. It was the best thing that I had ever done.' },
  { x: -3.4, y: 3, z: 3420.8, text: 'He did not shout. I would like you to know that. He looked at it for quite a long time. Then he picked up the duster, and he said, Colin, nobody is ever going to pay you to do that.' },
  { x: 2.8, y: 6, z: 3431.6, text: 'You can still see him, if the light is right. They never do come off altogether. I went back when I was forty to look. I said to the caretaker, that is him; and he said, that is a stain.' },
  { x: 4.6, y: 6, z: 3435.4, text: 'He will turn his back on you. Everybody runs at him then. Listen for the chalk. When the chalk stops, so do you.' });
areas.push({ name: 'Class Four', x0: -13, x1: 13, z0: 3350, z1: 3384 }, { name: 'The Long Division', x0: -11, x1: 11, z0: 3385.4, z1: 3418 }, { name: 'Outside The Door', x0: -8, x1: 8, z0: 3419.4, z1: 3437 }, { name: 'The Front Of The Class', x0: -19, x1: 19, z0: 3438.4, z1: 3474.4 });
