// The Fridge Door. What she drew. It was there before any of the rest of it. The Lawn -> through Our House, where the floor is
// lava -> up the magnets -> and him, by her, aged four and three quarters.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'fridge', x0: -60, x1: 60, z0: 3838, z1: 4058 });
export const inFridge = (b: { z: number }): boolean => b.z > 3832 && b.z < 4066;
export const PAGE1 = { x: 0, y: 6, z: 4018, w: 19, d: 19 };
export const HOME = { x0: -11, x1: 11, z0: 3939, z1: 3974, y: 3 };
/** The floor is lava: how long for, and how long you get told. */
export const LAVA = { period: 9.5, warn: 4.4, on: 6.8 };
export const lavaAt = (t: number): { warn: number; on: boolean; n: number } => { const q = ((t % LAVA.period) + LAVA.period) % LAVA.period; return { n: Math.floor((t - LAVA.on) / LAVA.period), warn: q > LAVA.warn && q < LAVA.on ? (q - LAVA.warn) / (LAVA.on - LAVA.warn) : 0, on: q >= LAVA.on }; };
/** Things you're allowed to stand on. x, z, half as wide, half as deep, and which colour. */
export const cushions: [number, number, number, number, number][] = [[-4, 3943, 1.5, 1.3, 0], [4.4, 3946, 1.6, 1.4, 1], [-1.4, 3950.6, 1.5, 1.4, 2], [6.8, 3953, 1.3, 1.5, 3], [-7, 3954.4, 1.4, 1.6, 1], [1.8, 3957.4, 1.6, 1.4, 0], [-3.4, 3962.4, 1.5, 1.4, 3], [5.6, 3963.6, 1.5, 1.5, 2], [0.4, 3968.4, 1.7, 1.4, 1]];
export const HIGH = 0.42;
export const mats5: [number, number, number, number, number][] = [[-11, 4009, 2, 1.8, 0], [11, 4009, 2, 1.8, 1], [0, 4018, 2.2, 2, 2], [-11, 4027, 2, 1.8, 3], [11, 4027, 2, 1.8, 0]];
/** Bits of the furniture that aren't for standing on. */
export const sticks: { x0: number; x1: number; z0: number; z1: number; h: number; what: 'table' | 'bed' | 'bath' }[] = [{ x0: -10.4, x1: -7.6, z0: 3945, z1: 3948.6, h: 1.5, what: 'table' }, { x0: 7.6, x1: 10.6, z0: 3957, z1: 3961.4, h: 1.2, what: 'bed' }, { x0: -10.6, x1: -7.6, z0: 3965, z1: 3969.4, h: 1.3, what: 'bath' }];

s('lawn', -15, 15, DEEP, 3, 3844, 3890); for (const k of [-1, 1]) s('none', Math.min(k * 15, k * 17), Math.max(k * 15, k * 17), DEEP, 30, 3842, 3940); s('none', -17, 17, DEEP, 30, 3842, 3844); s('none', -9.8, -7.4, 3, 9, 3874.8, 3877.2);
s('floorx', -12, 12, DEEP, 3, 3890, 3975); for (const [x0, x1] of [[-15, -1.7], [1.7, 15]]) { s('wallx', x0, x1, DEEP, 9, 3890, 3939); s('wallx', x0, x1, DEEP, 9, 3974, 3975); } for (const z of [3890, 3974]) s('wallx', -1.7, 1.7, 6.6, 9, z, z + 1); for (const k of [-1, 1]) { s('wallx', Math.min(k * 11, k * 12), Math.max(k * 11, k * 12), 3, 9, 3939, 3974); } s('none', -15, 15, 9, 30, 3890, 3975);
for (const [x, z, w, d] of cushions) s('none', x - w, x + w, 3, 3 + HIGH, z - d, z + d); for (const q of sticks) s('none', q.x0, q.x1, 3, 3 + q.h, q.z0, q.z1);
s('enam2', -8, 8, DEEP, 3, 3975, 3979); stairsZ(-3.4, 3.4, 3979, 3987, 3, 6, 10, 'enam2'); for (const k of [-1, 1]) s('enam2', Math.min(k * 3.4, k * 8), Math.max(k * 3.4, k * 8), DEEP, 2.6, 3979, 3987); s('enam2', -8, 8, DEEP, 6, 3987, 3996); for (const k of [-1, 1]) s('none', Math.min(k * 8, k * 10), Math.max(k * 8, k * 10), DEEP, 34, 3975, 3997);
for (const k of [-1, 1]) s('none', Math.min(k * 2.3, k * 22), Math.max(k * 2.3, k * 22), DEEP, 36, 3996, 3997.4); s('none', -2.3, 2.3, 11.4, 36, 3996, 3997.4); s('enam2', -2.3, 2.3, DEEP, 6, 3996, 3997.4);
s('sheet', -19, 19, DEEP, 6, 3997.4, 4038); for (const [x0, x1, z0, z1] of [[-21, -19, 3997, 4040], [19, 21, 3997, 4040], [-21, 21, 4038, 4040]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false }); for (const [x, z, w, d] of mats5) s('none', x - w, x + w, 6, 6 + HIGH, z - d, z + d);

pictures.push(
  { id: 'fridge', name: 'THE FRIDGE DOOR', at: [0, 0, -8.3], to: [0, 3, 3849], yaw: 0, hang: [0, 2.6, -9.96], face: 0, w: 2.7, h: 4.6, look: 'fridge', after: 'thaw', label: 'Go and look properly', text: 'It is a fridge. You came in through here, and you did not notice it. There are drawings all over the door of it, held on with magnets. They are not his. The one in the middle might be of you.' },
  { id: 'fridgeback', name: 'THE LANDING', at: [0, 3, 3845.4], to: [0, 0, -5.4], yaw: 0, hang: [0, 5.5, 3844.2], face: 0, w: 2.7, h: 4.6, look: 'fridge', label: 'Shut the door' });
fogs.push({ k: 'dad', box: shut('fog20', -2.3, 2.3, 6, 11.4, 3996.2, 3997), at: [0, 6, 3994.6], to: [0, 6, 4001.4], yaw: 0 });
lamps.push({ id: 'lawn', name: 'OUR GARDEN', x: 4.6, y: 3, z: 3850.4 }, { id: 'house', name: 'OUR HOUSE', x: 6, y: 3, z: 3887 }, { id: 'magnets', name: 'THE MAGNETS', x: -5, y: 6, z: 3990.6 });
spawns.push(
  { k: 'stick', x: -3, y: 3, z: 3871, yaw: 180, id: 'fr1' }, { k: 'stick', x: 3.4, y: 3, z: 3874, yaw: 180, id: 'fr2' }, { k: 'pup', x: 8, y: 3, z: 3870, yaw: 200, id: 'fr3' }, { k: 'pup', x: -9, y: 3, z: 3882, yaw: 150, id: 'fr4' }, { k: 'stick', x: -1, y: 3, z: 3884, yaw: 180, id: 'fr5' },
  { k: 'stick', x: 1.6, y: 3, z: 3952.6, yaw: 180, id: 'fr6' }, { k: 'pup', x: -5, y: 3, z: 3958.6, yaw: 180, id: 'fr7' }, { k: 'stick', x: 3, y: 3, z: 3971, yaw: 180, id: 'fr8' }, { k: 'pup', x: 2.6, y: 6, z: 3990, yaw: 180, id: 'fr9' }, { k: 'stick', x: 0, y: 6, z: 3992.6, yaw: 180, id: 'fr10' },
  { k: 'dad', x: 0, y: 6, z: 4023, yaw: 180, id: 'dad' });
items.push(
  { id: 't36', kind: 'trinket', tr: 'star', x: -5.4, y: 3, z: 3947 }, { id: 'fr_1', kind: 'shard', x: 9.6, y: 3, z: 3972 }, { id: 'fr_2', kind: 'ink', x: -13, y: 3, z: 3847, n: 4200 }, { id: 'fr_3', kind: 'bag', b: 'varnish', n: 3, x: 13, y: 3, z: 3882.6 }, { id: 'fr_4', kind: 'bag', b: 'gilt', n: 3, x: 9.4, y: 3, z: 3941.4 }, { id: 'fr_5', kind: 'cells', x: 6.4, y: 6, z: 3994 }, { id: 'fr_6', kind: 'ink', x: -9.6, y: 3, z: 3972, n: 3800 }, { id: 'fr_7', kind: 'bag', b: 'blue', n: 4, x: 12.8, y: 3, z: 3846.8 });
notes.push(
  { x: -3, y: 3, z: 3850.6, text: 'You will have wondered which was the first one. So did I. I have found it now. It was not mine.' },
  { x: 2.6, y: 3, z: 3868, text: 'She was four and three quarters. She said, this is you, Dad, but you can fly, and you are not tired. I said, what is he called. She said, Ultra Guy. She could not do her D.' },
  { x: -5.4, y: 3, z: 3880, text: 'That is our house. The chimney is coming out of the side because it is on the side. The sky is at the top, because that is where it is. I drew for thirty years, and I never once got it as right as that.' },
  { x: 2.8, y: 3, z: 3888.6, text: 'HOUSE RULES. No shoes on the bed. If I say that the floor is lava then it is lava, and you have to be on a cushion. Even Dad.' },
  { x: -3, y: 3, z: 3976.6, text: 'I took it to work, to show them. I only took it to show them. They said, who did this. I do not know why I said what I said.' },
  { x: 3.4, y: 6, z: 3988.6, text: 'So that is thirty years, and all of you, and the letters, and the snow, off one sheet of sugar paper with a hole in it from the magnet. Her name is on the back. I have never told anybody that there is a back.' },
  { x: -2.8, y: 6, z: 3993.6, text: 'He is not cross with you. He has been waiting for somebody to play with. Let him win one, if you can. She always did.' });
areas.push({ name: 'Our Garden', x0: -15, x1: 15, z0: 3844, z1: 3889.8 }, { name: 'Our House', x0: -11, x1: 11, z0: 3938.6, z1: 3974 }, { name: 'The Magnets', x0: -8, x1: 8, z0: 3975, z1: 3996 }, { name: 'In The Middle Of The Page', x0: -19, x1: 19, z0: 3997.6, z1: 4038 });
