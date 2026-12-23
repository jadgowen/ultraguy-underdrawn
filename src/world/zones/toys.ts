// The Toy Cupboard. They made toys of him, for one Christmas, and sent the first of each to the man who drew him. He put them
// in here. The Top Shelf -> down the Blocks -> the Rug, with the train going round it -> up the Marble Run -> and the Box,
// with the one in it that he never opened.
import { areas, DEEP, fogs, inZone, items, lamps, type Mat, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'toys', x0: -50, x1: 50, z0: 1938, z1: 2088 });
export const inToys = (b: { z: number }): boolean => b.z > 1935 && b.z < 2095;
/** The inside of the box. */
export const BOX = { x: 0, y: 9, z: 2059, w: 17, d: 17 };

/** The railway: a rectangle with its corners rounded off, and how long it all is. */
export const TRACK = { x: 0, y: 3, z: 1998, w: 12, d: 10, r: 4, v: 7, cars: 5, gap: 2.5, half: 0.95 };
export const LAP = 4 * (TRACK.w + TRACK.d - 2 * TRACK.r) + 2 * Math.PI * TRACK.r;
/** So far round it: where that is, and which way it's facing. */
export function railAt(u: number): { x: number; z: number; yaw: number } {
  const { x, z, w, d, r } = TRACK, a = 2 * (w - r), b = 2 * (d - r), c = (Math.PI / 2) * r; let q = ((u % LAP) + LAP) % LAP;
  // along the near side, up the right, back along the far one, down the left
  for (const [px, pz, yaw, l] of [[-w + r, -d, Math.PI / 2, a], [w, -d + r, 0, b], [w - r, d, -Math.PI / 2, a], [-w, d - r, Math.PI, b]] as const) {
    if (q < l) return { x: x + px + Math.sin(yaw) * q, z: z + pz + Math.cos(yaw) * q, yaw }; q -= l;
    if (q < c) { const t = q / r, ex = px + Math.sin(yaw) * l, ez = pz + Math.cos(yaw) * l, nx = Math.sin(yaw - Math.PI / 2), nz = Math.cos(yaw - Math.PI / 2), k = 1 - Math.cos(t), m = Math.sin(t); return { x: x + ex + nx * k * r + Math.sin(yaw) * m * r, z: z + ez + nz * k * r + Math.cos(yaw) * m * r, yaw: yaw - t }; } q -= c;
  } return { x, z, yaw: 0 };
}
/** Each bit of the train, engine first. */
export const trainAt = (t: number): { x: number; z: number; yaw: number }[] => Array.from({ length: TRACK.cars }, (_, i) => railAt(t * TRACK.v - i * TRACK.gap));

/** Marbles, let go at the top of the stairs. Down one side, and then the other. */
export const RUN = { z0: 2014, z1: 2032, y0: 3, y1: 9, w: 4, r: 1.45, period: 5.2, v: 6.4 };
export const marbles: { x: number; at: number; c: number }[] = [{ x: -2.1, at: 0, c: 0 }, { x: 2.1, at: 2.6, c: 1 }];
export const marbleAt = (m: { x: number; at: number }, t: number): { x: number; y: number; z: number; roll: number } | null => { const q = (((t - m.at) % RUN.period) + RUN.period) % RUN.period, z = RUN.z1 + 1.4 - q * RUN.v; if (z < RUN.z0 - 1.4) return null; const k = Math.max(0, Math.min(1, (z - RUN.z0) / (RUN.z1 - RUN.z0))); return { x: m.x, y: RUN.y0 + (RUN.y1 - RUN.y0) * k + RUN.r + 0.12, z, roll: (q * RUN.v) / RUN.r }; };

/** Letters on some of the bricks. If you stand far enough back it nearly says something. */
export interface Block { x: number; y: number; z: number; s: number; m: Mat; t: string }
export const blocks: Block[] = [];
const PAINT: Mat[] = ['red', 'cobalt', 'yell', 'green'];
const block = (x: number, z: number, y: number, k: number, c: number, t: string) => { blocks.push({ x, y, z, s: k, m: PAINT[c % 4], t }); s(PAINT[c % 4], x - k / 2, x + k / 2, y, y + k, z - k / 2, z + k / 2); };

s('wood', -10, 10, 2.2, 3, 1944, 1962); s('wood', -13, 13, DEEP, 13, 1943, 1944); for (const k of [-1, 1]) s('wood', Math.min(k * 10, k * 11), Math.max(k * 10, k * 11), DEEP, 13, 1944, 1962); s('wood', -13, 13, 12.6, 13.4, 1943, 1962);
for (let i = 0; i < 6; i++) { const z = 1962 + i * 1.4; s(PAINT[i % 4], -3, 3, 2 + (i + 1) * 0.5 - 1.1, 3 + (i + 1) * 0.5, z, z + 1.4); s(PAINT[(i + 2) % 4], -3, 3, 2 + (6 - i) * 0.5 - 1.1, 3 + (6 - i) * 0.5, z + 11.6, z + 13); } s('yell', -3, 3, 5, 6, 1970.4, 1973.6);
s('rug', -18, 18, 2.2, 3, 1982, 2014);
block(-7, 1994, 3, 2, 0, 'U'); block(-7, 1996.1, 3, 2, 1, 'L'); block(-6.6, 1995, 5, 1.8, 2, 'T'); block(7.4, 2002.4, 3, 2, 3, 'R'); block(5.3, 2003, 3, 2, 2, 'A'); block(-15.4, 1985.4, 3, 2.2, 1, 'G'); block(15.6, 2011, 3, 2.2, 0, 'U'); block(15.8, 1986, 3, 1.8, 3, 'Y'); block(-15.6, 2010.6, 3, 2, 2, '?');
stairsZ(-RUN.w, RUN.w, RUN.z0, RUN.z1, RUN.y0, RUN.y1, 18, 'wood'); for (const k of [-1, 1]) s('red', Math.min(k * 4, k * 4.4), Math.max(k * 4, k * 4.4), 2, 3.9, 2014, 2020), s('cobalt', Math.min(k * 4, k * 4.4), Math.max(k * 4, k * 4.4), 4, 5.9, 2020, 2026), s('yell', Math.min(k * 4, k * 4.4), Math.max(k * 4, k * 4.4), 6, 9.6, 2026, 2032);
s('wood', -9, 9, 8.2, 9, 2032, 2040.6);
s('card', -24, -2.2, DEEP, 27, 2040.6, 2041.6); s('card', 2.2, 24, DEEP, 27, 2040.6, 2041.6); s('card', -2.2, 2.2, 14.4, 27, 2040.6, 2041.6); s('card', -2.2, 2.2, 8.2, 9, 2040.6, 2041.6);
s('card', -17, 17, 8.2, 9, 2041.6, 2076); s('card', -19, -17, DEEP, 27, 2041.6, 2078); s('card', 17, 19, DEEP, 27, 2041.6, 2078); s('none', -19, 19, DEEP, 27, 2076, 2078);

const R = Math.PI / 2;
pictures.push(
  { id: 'box', name: 'THE TOY CUPBOARD', at: [11.2, 3, 31], to: [0, 3, 1948.8], yaw: 0, hang: [12.5, 5.5, 31], face: -R, w: 2.4, h: 3.6, look: 'box', after: 'maestro', label: 'Look inside', text: 'A cardboard box with a window in the front, and nobody in it. On the back it says there are four others, and to collect them. It is playing a march, very quietly, and somebody inside it is waiting to be counted in.' },
  { id: 'boxback', name: 'MARGIN COURT', at: [0, 3, 1945.7], to: [8.6, 3, 31], yaw: -R, hang: [0, 5.6, 1944], face: 0, w: 2.4, h: 3.6, look: 'box', label: 'Climb out' });
fogs.push({ k: 'poser', box: shut('fog13', -2.2, 2.2, 9, 14.4, 2040.8, 2041.4), at: [0, 9, 2039.4], to: [0, 9, 2045], yaw: 0 });
lamps.push({ id: 'shelf', name: 'THE TOP SHELF', x: 5, y: 3, z: 1950 }, { id: 'rug', name: 'THE RUG', x: 1.6, y: 3, z: 1998 }, { id: 'mint', name: 'MINT IN BOX', x: -6, y: 9, z: 2036 });
spawns.push(
  { k: 'tin', x: 0, y: 3, z: 1958, yaw: 180, id: 'ty1' }, { k: 'tin', x: 0, y: 6, z: 1972, yaw: 180, id: 'ty2' }, { k: 'jack', x: -7, y: 3, z: 1959, yaw: 160, id: 'ty3' },
  { k: 'tin', x: -8, y: 3, z: 1991, yaw: 180, id: 'ty4' }, { k: 'tin', x: 8, y: 3, z: 1991, yaw: 180, id: 'ty5' }, { k: 'jack', x: 15, y: 3, z: 1998, yaw: -90, id: 'ty6' }, { k: 'jack', x: -15, y: 3, z: 2002, yaw: 90, id: 'ty7' }, { k: 'dart', x: 2.6, y: 3, z: 2005, yaw: 180, id: 'ty8' }, { k: 'doll', x: -6, y: 3, z: 2004, yaw: 180, id: 'ty9' }, { k: 'tin', x: 0, y: 3, z: 2011.4, yaw: 180, id: 'ty10' },
  { k: 'jack', x: 6.6, y: 9, z: 2034, yaw: 200, id: 'ty11' }, { k: 'tin', x: 2, y: 9, z: 2037.6, yaw: 180, id: 'ty12' }, { k: 'tin', x: -2.4, y: 9, z: 2037, yaw: 180, id: 'ty13' },
  { k: 'poser', x: 0, y: 9, z: 2064, yaw: 180, id: 'poser' });
items.push(
  { id: 't29', kind: 'trinket', tr: 'winder', x: 0, y: 3, z: 2001.6 }, { id: 'ty_1', kind: 'shard', x: -16.6, y: 3, z: 2013 }, { id: 'ty_2', kind: 'ink', x: 8.6, y: 3, z: 1946, n: 2000 }, { id: 'ty_3', kind: 'flask', x: 16.6, y: 3, z: 1983.4 }, { id: 'ty_4', kind: 'bag', b: 'plane', n: 5, x: -8.6, y: 3, z: 1946.4 }, { id: 'ty_5', kind: 'bag', b: 'bomb', n: 4, x: -16.4, y: 3, z: 1983.2 }, { id: 'ty_6', kind: 'bag', b: 'gilt', n: 2, x: 7.8, y: 9, z: 2039 }, { id: 'ty_7', kind: 'ink', x: 16.6, y: 3, z: 2005, n: 1600 });
notes.push(
  { x: -4, y: 3, z: 1949, text: 'They sent me one of everything. There was a letter with it, that said I must be very proud. I thought I had better put them somewhere I would not have to look at them being proud of me.' },
  { x: 2.2, y: 6, z: 1971.4, text: 'She used to line the soldiers up along the top step, and knock them down with a slipper. They have never got over it. Mind the last one. He goes off by himself.' },
  { x: -2.4, y: 3, z: 1983.6, text: 'The train does not stop. It is not that sort of train. You can hear it before it comes round, and it has never once come the other way.' },
  { x: 3.6, y: 3, z: 2012.6, text: 'One side, and then the other side, and then the first side. It took her about a minute to work that out. She was four. I still go up it with my eyes shut.' },
  { x: 4.6, y: 9, z: 2034, text: 'TEN PHRASES! it says on the front. It has seven. I counted. He says what he is going to do and then he does it, and I thought, well, there is an honest man at last.' },
  { x: -3.4, y: 9, z: 2039.2, text: 'They had got the orange wrong. I rang them up about it. They said that nobody would notice. I have not opened the box. If I do not open it then he has not been out yet, and he can still be the right colour.' });
areas.push({ name: 'The Top Shelf', x0: -10, x1: 10, z0: 1944, z1: 1962 }, { name: 'The Blocks', x0: -3, x1: 3, z0: 1962.2, z1: 1981.8 }, { name: 'The Rug', x0: -18, x1: 18, z0: 1982, z1: 2014 }, { name: 'The Marble Run', x0: -9, x1: 9, z0: 2014.2, z1: 2040.4 }, { name: 'The Box', x0: -17, x1: 17, z0: 2041.8, z1: 2076 });
