// The Mantelpiece. What a person puts where they'll see it. The Hearth -> up the Chimney Breast -> along the Mantelpiece, and through
// the clock -> over by postcard to the Sideboard -> and whoever's been watching you since you came in.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'mantel', x0: -60, x1: 60, z0: 4060, z1: 4246 });
export const inMantel = (b: { z: number }): boolean => b.z > 4058 && b.z < 4252;
/** The Sideboard. She's off the far edge of it. */
export const SIDE = { x: 0, y: 9, z: 4191, w: 16, d: 10 };
/** The clock's works: three pendulums, over the way through. Where they hang from; how long. */
export const PEND = { y: 15.6, len: 6.1, every: 3.2, swing: 0.82, r: 0.62 }; export const pends: { z: number; lag: number }[] = [{ z: 4130.6, lag: 0 }, { z: 4134, lag: 0.55 }, { z: 4137.4, lag: 1.1 }];
export const pendAt = (t: number, q: { z: number; lag: number }): { a: number; x: number; y: number; z: number } => { const a = Math.sin(((t + q.lag) / PEND.every) * Math.PI * 2) * PEND.swing; return { a, x: Math.sin(a) * PEND.len, y: PEND.y - Math.cos(a) * PEND.len, z: q.z }; };
/** What's on the shelf. */
export const ornaments: { x: number; z: number; r: number; h: number; what: 'stick' | 'vase' | 'frame' | 'jar' }[] = [{ x: 3.2, z: 4115, r: 0.7, h: 3.4, what: 'stick' }, { x: -2.4, z: 4120.4, r: 0.9, h: 3, what: 'frame' }, { x: 3, z: 4125.4, r: 0.95, h: 2.4, what: 'jar' }, { x: -3, z: 4144, r: 0.7, h: 3.4, what: 'stick' }, { x: 2.8, z: 4147, r: 1, h: 3, what: 'vase' }, { x: -1.6, z: 4152.6, r: 0.9, h: 3, what: 'frame' }];
export const CLOCK = { z0: 4129, z1: 4139, y1: 17 };

// The Hearth. It's still warm
s('hearth', -12, 12, DEEP, 3, 4070, 4092); for (const k of [-1, 1]) s('brick', Math.min(k * 12, k * 14), Math.max(k * 12, k * 14), DEEP, 20, 4068, 4092); s('none', -14, 14, DEEP, 20, 4068, 4070);
// a course at a time
stairsZ(-3.4, 3.4, 4092, 4110, 3, 9, 20, 'brick'); for (const k of [-1, 1]) { s('hearth', Math.min(k * 3.4, k * 12), Math.max(k * 3.4, k * 12), DEEP, 3, 4092, 4100); s('brick', Math.min(k * 3.4, k * 14), Math.max(k * 3.4, k * 14), DEEP, 20, 4100, 4110); s('brick', Math.min(k * 12, k * 14), Math.max(k * 12, k * 14), DEEP, 20, 4092, 4100); s('none', Math.min(k * 3.4, k * 3.9), Math.max(k * 3.4, k * 3.9), 3, 20, 4094, 4100, { cam: false }); }
// The Mantelpiece. The wall's on your left; there isn't anything on your right
s('mantle', -5, 6, 7.6, 9, 4110, 4160); s('paper', 6, 8, DEEP, 30, 4110, 4160); for (const q of ornaments) s('none', q.x - q.r, q.x + q.r, 9, 9 + q.h, q.z - q.r, q.z + q.r);
for (const [x0, x1] of [[-5, -2.9], [2.9, 6]]) s('clockcase', x0, x1, 9, 15.2, CLOCK.z0, CLOCK.z1); s('clockcase', -5, 6, 15.2, CLOCK.y1, CLOCK.z0, CLOCK.z1);
// by postcard
s('postcard', -1.8, 1.8, 8.4, 9, 4160, 4167); s('postcard', 0, 4.4, 8.4, 9, 4167, 4171.6); s('postcard', -1.8, 2.4, 8.4, 9, 4171.6, 4176);
// The Sideboard
for (const k of [-1, 1]) s('paper', Math.min(k * 2.3, k * 18), Math.max(k * 2.3, k * 18), DEEP, 17, 4179.4, 4181); s('walnut', -8, 8, 7.6, 9, 4176, 4181); s('paper', -2.3, 2.3, 14.4, 17, 4179.4, 4181); s('walnut', -SIDE.w, SIDE.w, 7.4, 9, 4181, 4201);
for (const [x0, x1, z0, z1] of [[-18, -16, 4181, 4203], [16, 18, 4181, 4203], [-18, 18, 4201, 4203]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false }); s('none', -18, 18, 17, 36, 4179.4, 4181);

pictures.push(
  { id: 'hearth', name: 'THE MANTELPIECE', at: [4.4, 0, -3.7], to: [0, 3, 4075], yaw: 0, hang: [6.8, 1.75, -3.7], face: -Math.PI / 2, w: 2.7, h: 2.5, look: 'hearth', after: 'weather', label: 'Mind your head, and go in under the mantelpiece', text: 'A fireplace. It has been lit, and it is a good deal too hot to go in under. It might die down, if the weather did. On the shelf over it there is a clock which has stopped, and there is a clean place in the dust next to it, where something sits. There is a hair on your glove. It is not yours.' },
  { id: 'hearthback', name: 'THE LANDING', at: [0, 3, 4072], to: [2.8, 0, -3.7], yaw: -Math.PI / 2, hang: [0, 5, 4070.1], face: 0, w: 4, h: 3.7, look: 'hearth', label: 'Go back out through the grate' });
fogs.push({ k: 'monday', box: shut('fog25', -2.3, 2.3, 9, 14.4, 4179.7, 4180.5), at: [0, 9, 4178], to: [0, 9, 4184], yaw: 0 });
lamps.push({ id: 'hearth', name: 'THE HEARTH', x: 5, y: 3, z: 4076 }, { id: 'mantel', name: 'THE MANTELPIECE', x: 3.8, y: 9, z: 4141.6 }, { id: 'sideboard', name: 'THE SIDEBOARD', x: 5, y: 9, z: 4178.8 });
spawns.push(
  { k: 'coal', x: -2, y: 3, z: 4084, yaw: 180, id: 'mn1' }, { k: 'coal', x: 6, y: 3, z: 4088, yaw: 200, id: 'mn2' }, { k: 'coal', x: -8, y: 3, z: 4090, yaw: 160, id: 'mn3' }, { k: 'bopeep', x: 0, y: 9, z: 4117.6, yaw: 180, id: 'mn4' }, { k: 'coal', x: 0.6, y: 9, z: 4122.6, yaw: 180, id: 'mn5' }, { k: 'bopeep', x: -0.6, y: 9, z: 4126.6, yaw: 180, id: 'mn6' },
  { k: 'bopeep', x: 0, y: 9, z: 4146, yaw: 180, id: 'mn7' }, { k: 'coal', x: 2.6, y: 9, z: 4151.6, yaw: 180, id: 'mn8' }, { k: 'bopeep', x: 1.4, y: 9, z: 4157.4, yaw: 180, id: 'mn9' }, { k: 'coal', x: 2.6, y: 9, z: 4169.4, yaw: 180, id: 'mn10' },
  { k: 'monday', x: 0, y: 9, z: 4207, yaw: 180, id: 'monday' });
items.push(
  { id: 't41', kind: 'trinket', tr: 'collar', x: -4.2, y: 9, z: 4125.6 }, { id: 'mn_1', kind: 'shard', x: -10.4, y: 3, z: 4097.6 }, { id: 'mn_2', kind: 'ink', x: 10, y: 3, z: 4097.6, n: 4900 }, { id: 'mn_3', kind: 'bag', b: 'match', n: 5, x: -10.6, y: 3, z: 4073 }, { id: 'mn_4', kind: 'cells', x: -4.2, y: 9, z: 4158.4 }, { id: 'mn_5', kind: 'bag', b: 'gilt', n: 3, x: 4.6, y: 9, z: 4111.8 }, { id: 'mn_6', kind: 'ink', x: -6.6, y: 9, z: 4178, n: 4600 });
notes.push(
  { x: -3, y: 3, z: 4078, text: 'There is a fire if there is company. I have been burning the backs of things. You would be surprised how long a page takes, and how it goes on being a page right up to the end.' },
  { x: 2.8, y: 3, z: 4090.6, text: 'Monday was not my idea. She was my wife\'s cat. When it was decided who would have what, nobody said anything about Monday, and Monday had not moved.' },
  { x: 2.4, y: 9, z: 4119, text: 'A clock. My mother and father, squinting. The shepherdess, who has not got any sheep. A postcard from her: WEATHER FINE, HOPE YOU ARE EATING. You could put your whole life on a shelf, and still have room for a cat.' },
  { x: -3.6, y: 9, z: 4141, text: 'It stopped at ten to four. I have never had it seen to. It is right twice a day, and one of those I am usually up for.' },
  { x: 4.4, y: 9, z: 4154.8, text: 'She sits on whatever I am working on. Exactly on it. I thought for years that she wanted to be stroked. I think now that she had seen how I was getting on with it, and was trying to help.' },
  { x: -3, y: 9, z: 4177.2, text: 'She used to push things off. She would look at me, and then she would put out one paw, and over it would go. I drew him holding on to the edge of a table once, by his fingers. I had to start again. It had a paw print on it.' },
  { x: 2.8, y: 9, z: 4179, text: 'I do not know how old she is. I stopped counting in case it helped. She still comes in every evening, and gets up on the sideboard, and looks at the place where the drawing board used to be.' });
areas.push({ name: 'The Hearth', x0: -12, x1: 12, z0: 4070, z1: 4092 }, { name: 'The Chimney Breast', x0: -12, x1: 12, z0: 4092, z1: 4110 }, { name: 'The Mantelpiece', x0: -5, x1: 6, z0: 4110, z1: 4160 }, { name: 'Wish You Were Here', x0: -8, x1: 8, z0: 4160, z1: 4181 }, { name: 'The Sideboard', x0: -16, x1: 16, z0: 4181, z1: 4201 });
