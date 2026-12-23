// The Snow Globe. The Christmas one, which only went out the once. Somebody had it made up, with a village in it, and gave it
// him for his desk. The Green -> across the Pond -> up Sledge Hill -> the churchyard -> and who was built to last the day.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'globe', x0: -60, x1: 60, z0: 2622, z1: 2782 });
export const inGlobe = (b: { z: number }): boolean => b.z > 2618 && b.z < 2790;
export const TOP = { x: 0, y: 9, z: 2736, w: 18, d: 18 };
export const POND = { x: 16, z0: 2652, z1: 2682, y: 3 };
export const onIce = (b: { x: number; y: number; z: number }): boolean => b.z > POND.z0 && b.z < POND.z1 && Math.abs(b.x) < POND.x && b.y < POND.y + 0.2;

/** Somebody picks it up, every so often, to see if it still works. */
export const JOLT = { period: 11, warn: 8.6, go: 10.2 };
export const joltAt = (t: number): { warn: number; n: number } => { const n = Math.floor((t - JOLT.go) / JOLT.period), q = ((t % JOLT.period) + JOLT.period) % JOLT.period; return { n, warn: q > JOLT.warn && q < JOLT.go ? (q - JOLT.warn) / (JOLT.go - JOLT.warn) : 0 }; };
/** The houses: where, how big, how tall. There's a light on in all of them, and nobody in. */
export const houses: { x: number; z: number; w: number; d: number; h: number; a: number }[] = [{ x: -10.5, z: 2632, w: 5, d: 5, h: 4, a: 1 }, { x: 10.5, z: 2631, w: 5, d: 4.6, h: 3.6, a: -1 }, { x: -10.6, z: 2643.6, w: 4.8, d: 5, h: 3.4, a: 1 }, { x: 10.4, z: 2644, w: 5.2, d: 5, h: 4.4, a: -1 }];
export const FIR = { x: 0, z: 2641 };

s('snow', -14, 14, 2.2, 3, 2628, 2652); s('snow', -16, 16, DEEP, 4.4, 2626.6, 2628); s('none', -16, 16, 4.4, 24, 2626.6, 2628); for (const k of [-1, 1]) s('snow', Math.min(k * 14, k * 15.4), Math.max(k * 14, k * 15.4), DEEP, 4.4, 2628, 2652);
for (const q of houses) s('ginger', q.x - q.w / 2, q.x + q.w / 2, 3, 3 + q.h, q.z - q.d / 2, q.z + q.d / 2); s('none', FIR.x - 1, FIR.x + 1, 3, 9, FIR.z - 1, FIR.z + 1);
s('ice', -POND.x, POND.x, 2.2, POND.y, POND.z0, POND.z1); for (const k of [-1, 1]) s('snow', Math.min(k * 16, k * 18), Math.max(k * 16, k * 18), DEEP, 4.6, 2652, 2682); for (const [x0, x1] of [[-18, -4], [4, 18]]) s('snow', x0, x1, DEEP, 9, 2682, 2684);
for (const [x, z, r] of [[-7, 2662, 1.3], [6.4, 2667, 1.5], [-3, 2673.6, 1.2]]) s('snow', x - r, x + r, 3, 4.5, z - r, z + r);
stairsZ(-4, 4, 2682, 2700, 3, 9, 20, 'snow'); s('snow', -10, 10, 8.2, 9, 2700, 2714); for (const k of [-1, 1]) s('snow', Math.min(k * 10, k * 11), Math.max(k * 10, k * 11), DEEP, 10.2, 2700, 2714);
s('snow', -24, -2.2, DEEP, 11, 2714, 2715.4); s('snow', 2.2, 24, DEEP, 11, 2714, 2715.4); s('none', -24, -2.2, 11, 30, 2714, 2715.4); s('none', 2.2, 24, 11, 30, 2714, 2715.4); s('none', -2.2, 2.2, 14.4, 30, 2714, 2715.4); s('snow', -2.2, 2.2, 8.2, 9, 2714, 2715.4);
s('snow', -18, 18, 8.2, 9, 2715.4, 2754); for (const [x0, x1, z0, z1] of [[-20, -18, 2714, 2756], [18, 20, 2714, 2756], [-20, 20, 2754, 2756]]) s('none', x0, x1, DEEP, 34, z0, z1, { cam: false });

pictures.push(
  { id: 'globe', name: 'THE SNOW GLOBE', at: [69.4, 9, 78.8], to: [0, 3, 2633.4], yaw: 0, hang: [69.4, 12.2, 80.5], face: Math.PI, w: 2.9, h: 2.9, look: 'globe', after: 'editor', label: 'Look closer', text: 'A glass ball, with a village in it, and a hill. It is snowing in there. It should have stopped by now. Somebody must have only just put it down.' },
  { id: 'globeback', name: 'THE TERRACE', at: [0, 3, 2629.8], to: [69.4, 9, 76], yaw: Math.PI, hang: [0, 5.9, 2628.1], face: 0, w: 2.9, h: 2.9, look: 'globe', label: 'Look away' });
fogs.push({ k: 'thaw', box: shut('fog17', -2.2, 2.2, 9, 14.4, 2714.3, 2714.9), at: [0, 9, 2712.8], to: [0, 9, 2719.4], yaw: 0 });
lamps.push({ id: 'green', name: 'THE GREEN', x: 4.6, y: 3, z: 2634 }, { id: 'pond', name: 'THE POND', x: 5, y: 3, z: 2649.6 }, { id: 'yule', name: 'THE CHURCHYARD', x: -5.6, y: 9, z: 2706 });
spawns.push(
  { k: 'carol', x: -3.4, y: 3, z: 2641, yaw: 180, id: 'gl1' }, { k: 'carol', x: 3.4, y: 3, z: 2643, yaw: 180, id: 'gl2' }, { k: 'penguin', x: -6, y: 3, z: 2638, yaw: 150, id: 'gl3' },
  { k: 'penguin', x: -4, y: 3, z: 2659, yaw: 180, id: 'gl4' }, { k: 'penguin', x: 3, y: 3, z: 2663, yaw: 180, id: 'gl5' }, { k: 'penguin', x: -9, y: 3, z: 2671, yaw: 160, id: 'gl6' }, { k: 'penguin', x: 10, y: 3, z: 2674, yaw: 200, id: 'gl7' }, { k: 'carol', x: 1, y: 3, z: 2678, yaw: 180, id: 'gl8' },
  { k: 'carol', x: -3, y: 9, z: 2709, yaw: 180, id: 'gl9' }, { k: 'carol', x: 4, y: 9, z: 2710, yaw: 180, id: 'gl10' }, { k: 'penguin', x: 0, y: 6.6, z: 2692, yaw: 180, id: 'gl11' },
  { k: 'thaw', x: 0, y: 9, z: 2741, yaw: 180, id: 'thaw' });
items.push(
  { id: 't33', kind: 'trinket', tr: 'sleigh', x: 14.6, y: 3, z: 2680.4 }, { id: 'gl_1', kind: 'shard', x: -14.6, y: 3, z: 2680.4 }, { id: 'gl_2', kind: 'ink', x: -12.8, y: 3, z: 2637.8, n: 3400 }, { id: 'gl_3', kind: 'bag', b: 'coffee', n: 4, x: 12.8, y: 3, z: 2637.6 }, { id: 'gl_4', kind: 'bag', b: 'match', n: 6, x: -12.8, y: 3, z: 2649.6 }, { id: 'gl_5', kind: 'cells', x: 8.6, y: 9, z: 2701.6 }, { id: 'gl_6', kind: 'ink', x: 14.4, y: 3, z: 2655, n: 2600 }, { id: 'gl_7', kind: 'bag', b: 'filing', n: 6, x: -8.6, y: 9, z: 2712 });
notes.push(
  { x: -4, y: 3, z: 2632.8, text: 'It went out at ten past four on Christmas Eve, and then there was the news. Six million people. I was putting a bicycle together. I have never seen it.' },
  { x: 2.6, y: 3, z: 2646.8, text: 'There is a light on in every house, because I was asked for that. Nobody asked for anybody to be in them.' },
  { x: 2, y: 3, z: 2651, text: 'When it goes quiet, somebody has got hold of it. Jump. You do not want to be stood on anything when they turn it over.' },
  { x: -5, y: 3, z: 2679.6, text: 'She used to shake it and then hold it right up to her eye, and go very still. I asked her what she was looking for. She said, I am waiting for it to be over so that I can see if they are all right.' },
  { x: 3.6, y: 9, z: 2703, text: 'UltraGuy builds him in the first scene, and gives him the scarf. Then it gets warm. That was the story. They said, does he have to melt. I said that he is a snowman.' },
  { x: 2.8, y: 9, z: 2712.6, text: 'In the last shot there is a hat, and a scarf, and some water, and UltraGuy stands there and does not know what to do with his hands. We had a lot of letters. After that they did not ask me for another one.' });
areas.push({ name: 'The Green', x0: -14, x1: 14, z0: 2628, z1: 2652 }, { name: 'The Pond', x0: -16, x1: 16, z0: 2652.2, z1: 2682 }, { name: 'Sledge Hill', x0: -4, x1: 4, z0: 2682.2, z1: 2699.8 }, { name: 'The Churchyard', x0: -10, x1: 10, z0: 2700, z1: 2714 }, { name: 'The Top of the Hill', x0: -18, x1: 18, z0: 2715.6, z1: 2754 });
