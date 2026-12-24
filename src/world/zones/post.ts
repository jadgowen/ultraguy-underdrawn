// Dead Letters. Everybody who ever wrote to him, and the reasons nobody wrote back.
// The Sorting Office -> along the Slots -> the Heap -> up the tube -> Returns -> and the man who read them all.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, ports, s, shut, spawns } from '../kit';
inZone({ id: 'post', x0: -50, x1: 50, z0: 2882, z1: 3100 });
export const inPost = (b: { z: number }): boolean => b.z > 2876 && b.z < 3106;
export const COUNTER = { x: 0, y: 10, z: 3064, w: 17, d: 17 };

/** Brass tubes. You go in one end, and you're in the post. */
export interface Tube { id: string; at: [number, number, number]; to: [number, number, number]; yaw: number }
export const tubes: Tube[] = [
  { id: 'up', at: [0, 3, 3024.4], to: [0, 10, 3036.6], yaw: 0 }, { id: 'down', at: [-6.4, 10, 3035], to: [-3.4, 3, 3021], yaw: Math.PI },
  { id: 'lost', at: [-14, 3, 2999.4], to: [-30, 8, 3005], yaw: 0 }, { id: 'found', at: [-30, 8, 3001.4], to: [-11, 3, 3001.4], yaw: Math.PI / 2 }];
for (const q of tubes) ports.push({ at: q.at, to: q.to });

/** Letterboxes, down both walls. The flap goes up, and then a parcel comes out of it. */
export const SLOT = { period: 3.3, warn: 1, go: 1.8, fly: 0.45, half: 0.9, w: 4 };
export const slots: { z: number; side: number; at: number }[] = Array.from({ length: 6 }, (_, i) => ({ z: 2921 + i * 4.3, side: i % 2 ? 1 : -1, at: (i * 1.05) % 3.3 }));
export const slotAt = (q: { at: number; side: number }, t: number): { warn: number; /** Where the parcel's got to, across. */ x: number | null } => { const S = SLOT, k = (((t - q.at) % S.period) + S.period) % S.period, f = (k - S.go) / S.fly; return { warn: k > S.warn && k < S.go ? (k - S.warn) / (S.go - S.warn) : 0, x: f >= 0 && f <= 1 ? q.side * (S.w - 2 * S.w * f) : null }; };
/** Heaps of them. You go round. */
export const heaps: [number, number, number, number][] = [[-7, 3004, 2.6, 2], [7.6, 3006, 2.8, 2.2], [0, 3011.6, 2.4, 1.7], [-10, 3015, 2.4, 1.8], [10.4, 3017, 2.6, 2]];

s('wood', -12, 12, 2.2, 3, 2888, 2917); s('enam', -14, 14, DEEP, 13, 2887, 2888); for (const k of [-1, 1]) s('wood', Math.min(k * 12, k * 13), Math.max(k * 12, k * 13), DEEP, 11, 2888, 2917); for (const [x0, x1] of [[-13, -4], [4, 13]]) s('enam', x0, x1, DEEP, 11, 2917, 2918);
s('wood', -4, 4, 2.2, 3, 2917, 2994); for (const k of [-1, 1]) s('enam', Math.min(k * 4, k * 5), Math.max(k * 4, k * 5), DEEP, 9, 2918, 2994);
s('wood', -16, 16, 2.2, 3, 2994, 3026); for (const [x0, x1] of [[-17, -4], [4, 17]]) s('enam', x0, x1, DEEP, 11, 2945, 2994); for (const k of [-1, 1]) s('enam', Math.min(k * 16, k * 17), Math.max(k * 16, k * 17), DEEP, 11, 2994, 3026); s('enam', -17, 17, DEEP, 9.6, 3026, 3027);
for (const [x, z, r, h] of heaps) s('none', x - r * 0.8, x + r * 0.8, 3, 3 + h, z - r * 0.8, z + r * 0.8);
s('wood', -34, -26, 7.2, 8, 2999, 3010); s('wood', -10, 10, 9.2, 10, 3027, 3046);
s('enam', -24, -2.2, DEEP, 24, 3046, 3047); s('enam', 2.2, 24, DEEP, 24, 3046, 3047); s('enam', -2.2, 2.2, 15.4, 24, 3046, 3047); s('wood', -2.2, 2.2, 9.2, 10, 3046, 3047);
s('wood', -17, 17, 9.2, 10, 3047, 3081); for (const k of [-1, 1]) s('enam', Math.min(k * 17, k * 19), Math.max(k * 17, k * 19), DEEP, 24, 3047, 3083); s('enam', -19, 19, DEEP, 24, 3081, 3083);

pictures.push(
  { id: 'post', name: 'DEAD LETTERS', at: [78, 3, 41.6], to: [0, 3, 2893.4], yaw: 0, hang: [78, 5, 43.36], face: Math.PI, w: 2, h: 2.4, look: 'post', after: 'phone', label: 'Post yourself', text: 'A letterbox, let into the wall. It is a good deal bigger than it has to be. NEXT COLLECTION, it says, and then there is just a line. If you put your ear to it you can hear paper, a very long way down.' },
  { id: 'postback', name: 'THE HIGH STREET', at: [0, 3, 2889.8], to: [78, 3, 39], yaw: Math.PI, hang: [0, 5.2, 2888.02], face: 0, w: 2, h: 2.4, look: 'post', label: 'Out through the flap' });
fogs.push({ k: 'postmaster', box: shut('fog16', -2.2, 2.2, 10, 15.4, 3046.1, 3046.7), at: [0, 10, 3044.8], to: [0, 10, 3050.4], yaw: 0 });
lamps.push({ id: 'sorting', name: 'THE SORTING OFFICE', x: 6, y: 3, z: 2893 }, { id: 'heap', name: 'THE HEAP', x: 6, y: 3, z: 2997.4 }, { id: 'returns', name: 'RETURNS', x: 5.6, y: 10, z: 3041 });
spawns.push(
  { k: 'postie', x: 0, y: 3, z: 2913, yaw: 180, id: 'pm1' }, { k: 'stamp', x: -7, y: 3, z: 2910, yaw: 160, id: 'pm2' }, { k: 'stamp', x: 8, y: 3, z: 2913, yaw: 200, id: 'pm3' }, { k: 'stamp', x: 0, y: 3, z: 2932, yaw: 180, id: 'pm4' },
  { k: 'postie', x: 3, y: 3, z: 3003, yaw: 180, id: 'pm5' }, { k: 'postie', x: -3.4, y: 3, z: 3015, yaw: 180, id: 'pm6' }, { k: 'stamp', x: 12.6, y: 3, z: 3011, yaw: 220, id: 'pm7' }, { k: 'stamp', x: -12.4, y: 3, z: 3009, yaw: 140, id: 'pm8' }, { k: 'stamp', x: 4, y: 3, z: 3021, yaw: 180, id: 'pm9' }, { k: 'folio', x: -13, y: 3, z: 3023, yaw: 150, id: 'pm10' },
  { k: 'postie', x: -4, y: 10, z: 3042, yaw: 180, id: 'pm11' }, { k: 'stamp', x: 2, y: 10, z: 3043, yaw: 180, id: 'pm12' },
  { k: 'postmaster', x: 0, y: 10, z: 3069, yaw: 180, id: 'postmaster' });
items.push(
  { id: 't32', kind: 'trinket', tr: 'wax', x: -32, y: 8, z: 3008.4 }, { id: 'pm_1', kind: 'shard', x: -28, y: 8, z: 3008.4 }, { id: 'pm_2', kind: 'ink', x: -10.6, y: 3, z: 2889.6, n: 2400 }, { id: 'pm_3', kind: 'bag', b: 'plane', n: 6, x: 10.6, y: 3, z: 2889.6 }, { id: 'pm_4', kind: 'bag', b: 'coffee', n: 3, x: 14.6, y: 3, z: 3024 }, { id: 'pm_5', kind: 'cells', x: 14.6, y: 3, z: 2995.6 }, { id: 'pm_6', kind: 'bag', b: 'varnish', n: 2, x: 8.4, y: 10, z: 3028.6 }, { id: 'pm_7', kind: 'ink', x: -8.6, y: 10, z: 3044.6, n: 1800 });
notes.push(
  { x: -4, y: 3, z: 2892.6, text: 'Dear UltraGuy, please can you come to my birthday. It is on Saturday. You do not have to bring anything. I have told everybody that you are coming.' },
  { x: 2.6, y: 3, z: 2918.8, text: 'Dear UltraGuy, how do you go to the toilet in the suit. My brother says you do not. I have got ten pence on it.' },
  { x: -3, y: 3, z: 2996.6, text: 'Dear UltraGuy, my grandad is in hospital, and I said that you would look after him, because I did not know what else to say. He is home now. So thank you.' },
  { x: 5, y: 3, z: 3013, text: 'Dear UltraGuy, on Tuesday you were not on. Then on Wednesday you were not on. I have checked all the channels. If you are ill then get well soon.' },
  { x: 2.4, y: 3, z: 3023, text: 'BY AIR. Stand in it, keep your arms in, and do not write anything on the walls. Somebody has written on the walls.' },
  { x: 3, y: 10, z: 3037.6, text: 'I did mean to. I had them all in a sack by the desk. I thought that I would do ten a night. And then I thought, whoever wrote that will be at big school now. And then I thought, they will have children.' },
  { x: -2.8, y: 10, z: 3044.4, text: 'There was somebody at the post office who read them, when we stopped collecting. All of them. He sent me a card. It said, I do not know who you are, sir, but you ought to be ashamed.' },
  { x: -30, y: 8, z: 3008.6, text: 'Dear UltraGuy, my dad has not been drawing you very much. He is just tired. It is not anything you did. I have put a stamp in so that you can write back.' });
areas.push({ name: 'The Sorting Office', x0: -12, x1: 12, z0: 2888, z1: 2917 }, { name: 'The Slots', x0: -4, x1: 4, z0: 2917.2, z1: 2945.8 }, { name: 'The Heap', x0: -16, x1: 16, z0: 2994, z1: 3026 }, { name: 'Lost Property', x0: -34, x1: -26, z0: 2999, z1: 3010 }, { name: 'Returns', x0: -10, x1: 10, z0: 3027.2, z1: 3046 }, { name: 'The Counter', x0: -17, x1: 17, z0: 3047.2, z1: 3081 });
