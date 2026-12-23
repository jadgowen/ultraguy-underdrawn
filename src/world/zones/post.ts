// Dead Letters. Everybody who ever wrote to him, and the reasons nobody wrote back.
// The Sorting Office -> along the Slots -> the Heap -> up the tube -> Returns -> and the man who read them all.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, ports, s, shut, spawns } from '../kit';
inZone({ id: 'post', x0: -50, x1: 50, z0: 2450, z1: 2608 });
export const inPost = (b: { z: number }): boolean => b.z > 2444 && b.z < 2614;
export const COUNTER = { x: 0, y: 10, z: 2572, w: 17, d: 17 };

/** Brass tubes. You go in one end, and you're in the post. */
export interface Tube { id: string; at: [number, number, number]; to: [number, number, number]; yaw: number }
export const tubes: Tube[] = [
  { id: 'up', at: [0, 3, 2532.4], to: [0, 10, 2544.6], yaw: 0 }, { id: 'down', at: [-6.4, 10, 2543], to: [-3.4, 3, 2529], yaw: Math.PI },
  { id: 'lost', at: [-14, 3, 2507.4], to: [-30, 8, 2513], yaw: 0 }, { id: 'found', at: [-30, 8, 2509.4], to: [-11, 3, 2509.4], yaw: Math.PI / 2 }];
for (const q of tubes) ports.push({ at: q.at, to: q.to });

/** Letterboxes, down both walls. The flap goes up, and then a parcel comes out of it. */
export const SLOT = { period: 3.3, warn: 1, go: 1.8, fly: 0.45, half: 0.9, w: 4 };
export const slots: { z: number; side: number; at: number }[] = Array.from({ length: 6 }, (_, i) => ({ z: 2477 + i * 4.3, side: i % 2 ? 1 : -1, at: (i * 1.05) % 3.3 }));
export const slotAt = (q: { at: number; side: number }, t: number): { warn: number; /** Where the parcel's got to, across. */ x: number | null } => { const S = SLOT, k = (((t - q.at) % S.period) + S.period) % S.period, f = (k - S.go) / S.fly; return { warn: k > S.warn && k < S.go ? (k - S.warn) / (S.go - S.warn) : 0, x: f >= 0 && f <= 1 ? q.side * (S.w - 2 * S.w * f) : null }; };
/** Heaps of them. You go round. */
export const heaps: [number, number, number, number][] = [[-7, 2512, 2.6, 2], [7.6, 2514, 2.8, 2.2], [0, 2519.6, 2.4, 1.7], [-10, 2523, 2.4, 1.8], [10.4, 2525, 2.6, 2]];

s('wood', -12, 12, 2.2, 3, 2456, 2473); s('enam', -14, 14, DEEP, 13, 2455, 2456); for (const k of [-1, 1]) s('wood', Math.min(k * 12, k * 13), Math.max(k * 12, k * 13), DEEP, 11, 2456, 2473); for (const [x0, x1] of [[-13, -4], [4, 13]]) s('enam', x0, x1, DEEP, 11, 2473, 2474);
s('wood', -4, 4, 2.2, 3, 2473, 2502); for (const k of [-1, 1]) s('enam', Math.min(k * 4, k * 5), Math.max(k * 4, k * 5), DEEP, 9, 2474, 2502);
s('wood', -16, 16, 2.2, 3, 2502, 2534); for (const [x0, x1] of [[-17, -4], [4, 17]]) s('enam', x0, x1, DEEP, 11, 2501, 2502); for (const k of [-1, 1]) s('enam', Math.min(k * 16, k * 17), Math.max(k * 16, k * 17), DEEP, 11, 2502, 2534); s('enam', -17, 17, DEEP, 9.6, 2534, 2535);
for (const [x, z, r, h] of heaps) s('none', x - r * 0.8, x + r * 0.8, 3, 3 + h, z - r * 0.8, z + r * 0.8);
s('wood', -34, -26, 7.2, 8, 2507, 2518); s('wood', -10, 10, 9.2, 10, 2535, 2554);
s('enam', -24, -2.2, DEEP, 24, 2554, 2555); s('enam', 2.2, 24, DEEP, 24, 2554, 2555); s('enam', -2.2, 2.2, 15.4, 24, 2554, 2555); s('wood', -2.2, 2.2, 9.2, 10, 2554, 2555);
s('wood', -17, 17, 9.2, 10, 2555, 2589); for (const k of [-1, 1]) s('enam', Math.min(k * 17, k * 19), Math.max(k * 17, k * 19), DEEP, 24, 2555, 2591); s('enam', -19, 19, DEEP, 24, 2589, 2591);

pictures.push(
  { id: 'post', name: 'DEAD LETTERS', at: [50.3, 3, 42.4], to: [0, 3, 2461.4], yaw: 0, hang: [50.3, 5, 43.98], face: Math.PI, w: 2, h: 2.4, look: 'post', after: 'phone', label: 'Post yourself', text: 'A letterbox, let into the wall. It is a good deal bigger than it has to be. NEXT COLLECTION, it says, and then there is just a line. If you put your ear to it you can hear paper, a very long way down.' },
  { id: 'postback', name: 'RULED STREET', at: [0, 3, 2457.8], to: [50.3, 3, 39.6], yaw: Math.PI, hang: [0, 5.2, 2456.02], face: 0, w: 2, h: 2.4, look: 'post', label: 'Out through the flap' });
fogs.push({ k: 'postmaster', box: shut('fog16', -2.2, 2.2, 10, 15.4, 2554.1, 2554.7), at: [0, 10, 2552.8], to: [0, 10, 2558.4], yaw: 0 });
lamps.push({ id: 'sorting', name: 'THE SORTING OFFICE', x: 6, y: 3, z: 2461 }, { id: 'heap', name: 'THE HEAP', x: 6, y: 3, z: 2505.4 }, { id: 'returns', name: 'RETURNS', x: 5.6, y: 10, z: 2549 });
spawns.push(
  { k: 'postie', x: 0, y: 3, z: 2469, yaw: 180, id: 'pm1' }, { k: 'stamp', x: -7, y: 3, z: 2466, yaw: 160, id: 'pm2' }, { k: 'stamp', x: 8, y: 3, z: 2469, yaw: 200, id: 'pm3' }, { k: 'stamp', x: 0, y: 3, z: 2488, yaw: 180, id: 'pm4' },
  { k: 'postie', x: 3, y: 3, z: 2511, yaw: 180, id: 'pm5' }, { k: 'postie', x: -3.4, y: 3, z: 2523, yaw: 180, id: 'pm6' }, { k: 'stamp', x: 12.6, y: 3, z: 2519, yaw: 220, id: 'pm7' }, { k: 'stamp', x: -12.4, y: 3, z: 2517, yaw: 140, id: 'pm8' }, { k: 'stamp', x: 4, y: 3, z: 2529, yaw: 180, id: 'pm9' }, { k: 'folio', x: -13, y: 3, z: 2531, yaw: 150, id: 'pm10' },
  { k: 'postie', x: -4, y: 10, z: 2550, yaw: 180, id: 'pm11' }, { k: 'stamp', x: 2, y: 10, z: 2551, yaw: 180, id: 'pm12' },
  { k: 'postmaster', x: 0, y: 10, z: 2577, yaw: 180, id: 'postmaster' });
items.push(
  { id: 't32', kind: 'trinket', tr: 'wax', x: -32, y: 8, z: 2516.4 }, { id: 'pm_1', kind: 'shard', x: -28, y: 8, z: 2516.4 }, { id: 'pm_2', kind: 'ink', x: -10.6, y: 3, z: 2457.6, n: 2400 }, { id: 'pm_3', kind: 'bag', b: 'plane', n: 6, x: 10.6, y: 3, z: 2457.6 }, { id: 'pm_4', kind: 'bag', b: 'coffee', n: 3, x: 14.6, y: 3, z: 2532 }, { id: 'pm_5', kind: 'cells', x: 14.6, y: 3, z: 2503.6 }, { id: 'pm_6', kind: 'bag', b: 'varnish', n: 2, x: 8.4, y: 10, z: 2536.6 }, { id: 'pm_7', kind: 'ink', x: -8.6, y: 10, z: 2552.6, n: 1800 });
notes.push(
  { x: -4, y: 3, z: 2460.6, text: 'Dear UltraGuy, please can you come to my birthday. It is on Saturday. You do not have to bring anything. I have told everybody that you are coming.' },
  { x: 2.6, y: 3, z: 2474.8, text: 'Dear UltraGuy, how do you go to the toilet in the suit. My brother says you do not. I have got ten pence on it.' },
  { x: -3, y: 3, z: 2504.6, text: 'Dear UltraGuy, my grandad is in hospital, and I said that you would look after him, because I did not know what else to say. He is home now. So thank you.' },
  { x: 5, y: 3, z: 2521, text: 'Dear UltraGuy, on Tuesday you were not on. Then on Wednesday you were not on. I have checked all the channels. If you are ill then get well soon.' },
  { x: 2.4, y: 3, z: 2531, text: 'BY AIR. Stand in it, keep your arms in, and do not write anything on the walls. Somebody has written on the walls.' },
  { x: 3, y: 10, z: 2545.6, text: 'I did mean to. I had them all in a sack by the desk. I thought that I would do ten a night. And then I thought, whoever wrote that will be at big school now. And then I thought, they will have children.' },
  { x: -2.8, y: 10, z: 2552.4, text: 'There was somebody at the post office who read them, when we stopped collecting. All of them. He sent me a card. It said, I do not know who you are, sir, but you ought to be ashamed.' },
  { x: -30, y: 8, z: 2516.6, text: 'Dear UltraGuy, my dad has not been drawing you very much. He is just tired. It is not anything you did. I have put a stamp in so that you can write back.' });
areas.push({ name: 'The Sorting Office', x0: -12, x1: 12, z0: 2456, z1: 2473 }, { name: 'The Slots', x0: -4, x1: 4, z0: 2473.2, z1: 2501.8 }, { name: 'The Heap', x0: -16, x1: 16, z0: 2502, z1: 2534 }, { name: 'Lost Property', x0: -34, x1: -26, z0: 2507, z1: 2518 }, { name: 'Returns', x0: -10, x1: 10, z0: 2535.2, z1: 2554 }, { name: 'The Counter', x0: -17, x1: 17, z0: 2555.2, z1: 2589 });
