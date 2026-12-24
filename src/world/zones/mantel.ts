// The Mantelpiece. What a person puts where they'll see it. The Hearth -> up the Chimney Breast -> along the Mantelpiece, and through
// the clock -> over by postcard to the Sideboard -> and whoever's been watching you since you came in.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'mantel', x0: -60, x1: 60, z0: 5020, z1: 5266 });
export const inMantel = (b: { z: number }): boolean => b.z > 5018 && b.z < 5272;
/** The Sideboard. She's off the far edge of it. */
export const SIDE = { x: 0, y: 9, z: 5211, w: 16, d: 10 };
/** The clock's works: three pendulums, over the way through. Where they hang from; how long. */
export const PEND = { y: 15.6, len: 6.1, every: 3.2, swing: 0.82, r: 0.62 }; export const pends: { z: number; lag: number }[] = [{ z: 5150.6, lag: 0 }, { z: 5154, lag: 0.55 }, { z: 5157.4, lag: 1.1 }];
export const pendAt = (t: number, q: { z: number; lag: number }): { a: number; x: number; y: number; z: number } => { const a = Math.sin(((t + q.lag) / PEND.every) * Math.PI * 2) * PEND.swing; return { a, x: Math.sin(a) * PEND.len, y: PEND.y - Math.cos(a) * PEND.len, z: q.z }; };
/** What's on the shelf. */
export const ornaments: { x: number; z: number; r: number; h: number; what: 'stick' | 'vase' | 'frame' | 'jar' }[] = [{ x: 3.2, z: 5135, r: 0.7, h: 3.4, what: 'stick' }, { x: -2.4, z: 5140.4, r: 0.9, h: 3, what: 'frame' }, { x: 3, z: 5145.4, r: 0.95, h: 2.4, what: 'jar' }, { x: -3, z: 5164, r: 0.7, h: 3.4, what: 'stick' }, { x: 2.8, z: 5167, r: 1, h: 3, what: 'vase' }, { x: -1.6, z: 5172.6, r: 0.9, h: 3, what: 'frame' }];
export const CLOCK = { z0: 5149, z1: 5159, y1: 17 };

// The Hearth. It's still warm
s('hearth', -12, 12, DEEP, 3, 5030, 5112); for (const k of [-1, 1]) s('brick', Math.min(k * 12, k * 14), Math.max(k * 12, k * 14), DEEP, 20, 5028, 5112); s('none', -14, 14, DEEP, 20, 5028, 5030);
// a course at a time
stairsZ(-3.4, 3.4, 5112, 5130, 3, 9, 20, 'brick'); for (const k of [-1, 1]) { s('hearth', Math.min(k * 3.4, k * 12), Math.max(k * 3.4, k * 12), DEEP, 3, 5112, 5120); s('brick', Math.min(k * 3.4, k * 14), Math.max(k * 3.4, k * 14), DEEP, 20, 5120, 5130); s('brick', Math.min(k * 12, k * 14), Math.max(k * 12, k * 14), DEEP, 20, 5112, 5120); s('none', Math.min(k * 3.4, k * 3.9), Math.max(k * 3.4, k * 3.9), 3, 20, 5114, 5120, { cam: false }); }
// The Mantelpiece. The wall's on your left; there isn't anything on your right
s('mantle', -5, 6, 7.6, 9, 5130, 5180); s('paper', 6, 8, DEEP, 30, 5130, 5180); for (const q of ornaments) s('none', q.x - q.r, q.x + q.r, 9, 9 + q.h, q.z - q.r, q.z + q.r);
for (const [x0, x1] of [[-5, -2.9], [2.9, 6]]) s('clockcase', x0, x1, 9, 15.2, CLOCK.z0, CLOCK.z1); s('clockcase', -5, 6, 15.2, CLOCK.y1, CLOCK.z0, CLOCK.z1);
// by postcard
s('postcard', -1.8, 1.8, 8.4, 9, 5180, 5187); s('postcard', 0, 4.4, 8.4, 9, 5187, 5191.6); s('postcard', -1.8, 2.4, 8.4, 9, 5191.6, 5196);
// The Sideboard
for (const k of [-1, 1]) s('paper', Math.min(k * 2.3, k * 18), Math.max(k * 2.3, k * 18), DEEP, 17, 5199.4, 5201); s('walnut', -8, 8, 7.6, 9, 5196, 5201); s('paper', -2.3, 2.3, 14.4, 17, 5199.4, 5201); s('walnut', -SIDE.w, SIDE.w, 7.4, 9, 5201, 5221);
for (const [x0, x1, z0, z1] of [[-18, -16, 5201, 5223], [16, 18, 5201, 5223], [-18, 18, 5221, 5223]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false }); s('none', -18, 18, 17, 36, 5199.4, 5201);

pictures.push(
  { id: 'hearth', name: 'THE MANTELPIECE', at: [7, 0, -27.4], to: [0, 3, 5035], yaw: 0, hang: [7, 1.75, -29.8], face: 0, w: 2.7, h: 2.5, look: 'hearth', after: 'weather', label: 'Mind your head, and go in under the mantelpiece', text: 'A fireplace. It has been lit, and it is a good deal too hot to go in under. It might die down, if the weather did. On the shelf over it there is a clock which has stopped, and there is a clean place in the dust next to it, where something sits. There is a hair on your glove. It is not yours.' },
  { id: 'hearthback', name: 'THE FRONT ROOM', at: [0, 3, 5032], to: [7, 0, -25], yaw: 0, hang: [0, 5, 5030.1], face: 0, w: 4, h: 3.7, look: 'hearth', label: 'Go back out through the grate' });
fogs.push({ k: 'monday', box: shut('fog25', -2.3, 2.3, 9, 14.4, 5199.7, 5200.5), at: [0, 9, 5198], to: [0, 9, 5204], yaw: 0 });
lamps.push({ id: 'hearth', name: 'THE HEARTH', x: 5, y: 3, z: 5036 }, { id: 'mantel', name: 'THE MANTELPIECE', x: 3.8, y: 9, z: 5161.6 }, { id: 'sideboard', name: 'THE SIDEBOARD', x: 5, y: 9, z: 5198.8 });
spawns.push(
  { k: 'coal', x: -2, y: 3, z: 5056, yaw: 180, id: 'mn1' }, { k: 'coal', x: 6, y: 3, z: 5060, yaw: 200, id: 'mn2' }, { k: 'coal', x: -8, y: 3, z: 5062, yaw: 160, id: 'mn3' }, { k: 'bopeep', x: 0, y: 9, z: 5137.6, yaw: 180, id: 'mn4' }, { k: 'coal', x: 0.6, y: 9, z: 5142.6, yaw: 180, id: 'mn5' }, { k: 'bopeep', x: -0.6, y: 9, z: 5146.6, yaw: 180, id: 'mn6' },
  { k: 'bopeep', x: 0, y: 9, z: 5166, yaw: 180, id: 'mn7' }, { k: 'coal', x: 2.6, y: 9, z: 5171.6, yaw: 180, id: 'mn8' }, { k: 'bopeep', x: 1.4, y: 9, z: 5177.4, yaw: 180, id: 'mn9' }, { k: 'coal', x: 2.6, y: 9, z: 5189.4, yaw: 180, id: 'mn10' },
  { k: 'monday', x: 0, y: 9, z: 5227, yaw: 180, id: 'monday' });
items.push(
  { id: 't41', kind: 'trinket', tr: 'collar', x: -4.2, y: 9, z: 5145.6 }, { id: 'mn_1', kind: 'shard', x: -10.4, y: 3, z: 5117.6 }, { id: 'mn_2', kind: 'ink', x: 10, y: 3, z: 5117.6, n: 4900 }, { id: 'mn_3', kind: 'bag', b: 'match', n: 5, x: -10.6, y: 3, z: 5033 }, { id: 'mn_4', kind: 'cells', x: -4.2, y: 9, z: 5178.4 }, { id: 'mn_5', kind: 'bag', b: 'gilt', n: 3, x: 4.6, y: 9, z: 5131.8 }, { id: 'mn_6', kind: 'ink', x: -6.6, y: 9, z: 5198, n: 4600 });
notes.push(
  { x: -3, y: 3, z: 5038, text: 'There is a fire if there is company. I have been burning the backs of things. You would be surprised how long a page takes, and how it goes on being a page right up to the end.' },
  { x: 2.8, y: 3, z: 5062.6, text: 'Monday was not my idea. She was my wife\'s cat. When it was decided who would have what, nobody said anything about Monday, and Monday had not moved.' },
  { x: 2.4, y: 9, z: 5139, text: 'A clock. My mother and father, squinting. The shepherdess, who has not got any sheep. A postcard from her: WEATHER FINE, HOPE YOU ARE EATING. You could put your whole life on a shelf, and still have room for a cat.' },
  { x: -3.6, y: 9, z: 5161, text: 'It stopped at ten to four. I have never had it seen to. It is right twice a day, and one of those I am usually up for.' },
  { x: 4.4, y: 9, z: 5174.8, text: 'She sits on whatever I am working on. Exactly on it. I thought for years that she wanted to be stroked. I think now that she had seen how I was getting on with it, and was trying to help.' },
  { x: -3, y: 9, z: 5197.2, text: 'She used to push things off. She would look at me, and then she would put out one paw, and over it would go. I drew him holding on to the edge of a table once, by his fingers. I had to start again. It had a paw print on it.' },
  { x: 2.8, y: 9, z: 5199, text: 'I do not know how old she is. I stopped counting in case it helped. She still comes in every evening, and gets up on the sideboard, and looks at the place where the drawing board used to be.' });
areas.push({ name: 'The Hearth', x0: -12, x1: 12, z0: 5030, z1: 5064 }, { name: 'The Chimney Breast', x0: -12, x1: 12, z0: 5112, z1: 5130 }, { name: 'The Mantelpiece', x0: -5, x1: 6, z0: 5130, z1: 5180 }, { name: 'Wish You Were Here', x0: -8, x1: 8, z0: 5180, z1: 5201 }, { name: 'The Sideboard', x0: -16, x1: 16, z0: 5201, z1: 5221 });
