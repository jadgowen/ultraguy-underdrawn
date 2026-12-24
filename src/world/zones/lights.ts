// After Lights Out. A sheet, a torch, and somebody's hands. The Top Of The Stairs -> the Bedroom, at the size she was -> Under
// the Bed -> up the blanket, and in under the covers, where there's one more, and then sleep.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'lights', x0: -60, x1: 60, z0: 4538, z1: 4750 });
export const inLights = (b: { z: number }): boolean => b.z > 4534 && b.z < 4758;
export const TENT = { x: 0, y: 7, z: 4712, w: 19, d: 19 };
export const ROOM = { x0: -17, x1: 17, z0: 4605.4, z1: 4668, y: 3 };
/** Somebody comes up to look: when you hear them, when the door opens, and when it shuts. */
export const CHECK = { period: 23, hear: 13.5, open: 17, shut: 22 };
export const checkAt = (t: number): { hear: number; open: boolean; n: number; left: number } => { const P = CHECK.period, q = ((t % P) + P) % P; return { n: Math.floor(t / P), hear: q > CHECK.hear && q < CHECK.open ? (q - CHECK.hear) / (CHECK.open - CHECK.hear) : 0, open: q >= CHECK.open && q < CHECK.shut, left: CHECK.shut - q }; };
/** What's on the floor. It's all a good deal bigger than you are. */
export const bits: { x0: number; x1: number; z0: number; z1: number; h: number; what: 'block' | 'shoe' | 'leg' | 'book' }[] = [
  { x0: -9, x1: -6.6, z0: 4612, z1: 4614.4, h: 2.4, what: 'block' }, { x0: -11.8, x1: -9.4, z0: 4613, z1: 4615.4, h: 2.4, what: 'block' }, { x0: 6.4, x1: 9, z0: 4617, z1: 4623.4, h: 1.9, what: 'shoe' }, { x0: 10.4, x1: 13, z0: 4615.4, z1: 4621.8, h: 1.9, what: 'shoe' }, { x0: -5.6, x1: -1.4, z0: 4624, z1: 4627, h: 0.6, what: 'book' },
  { x0: -13, x1: -11.4, z0: 4633, z1: 4634.6, h: 7, what: 'leg' }, { x0: 11.4, x1: 13, z0: 4633, z1: 4634.6, h: 7, what: 'leg' }, { x0: -13, x1: -11.4, z0: 4658.4, z1: 4660, h: 7, what: 'leg' }, { x0: 11.4, x1: 13, z0: 4658.4, z1: 4660, h: 7, what: 'leg' }, { x0: 3.4, x1: 5.8, z0: 4642, z1: 4644.4, h: 2.4, what: 'block' }, { x0: -7.4, x1: -3.6, z0: 4650, z1: 4653, h: 0.6, what: 'book' }];
export const BED = { x0: -13.6, x1: 13.6, z0: 4632, z1: 4661, y0: 10, y1: 11.6 };

s('night', -5, 5, DEEP, 3, 4542, 4556); for (const k of [-1, 1]) s('nightw', Math.min(k * 5, k * 7), Math.max(k * 5, k * 7), DEEP, 15, 4540, 4556); s('nightw', -7, 7, DEEP, 15, 4540, 4542); s('none', -7, 7, 15, 34, 4540, 4605.4);
for (const k of [-1, 1]) s('nightw', Math.min(k * 2, k * 19), Math.max(k * 2, k * 19), DEEP, 20, 4556, 4605.4); s('nightw', -2, 2, 9.4, 20, 4556, 4605.4); s('night', -2, 2, DEEP, 3, 4556, 4605.4);
s('night', -17, 17, DEEP, 3, 4605.4, 4668); for (const k of [-1, 1]) s('nightw', Math.min(k * 17, k * 19), Math.max(k * 17, k * 19), DEEP, 20, 4605.4, 4691); s('none', -19, 19, 20, 36, 4556, 4691); for (const q of bits) s('none', q.x0, q.x1, 3, 3 + q.h, q.z0, q.z1); s('night', BED.x0, BED.x1, BED.y0, BED.y1, BED.z0, BED.z1, { cam: false });
stairsZ(-4, 4, 4668, 4679, 3, 7, 13, 'quilt'); for (const k of [-1, 1]) s('quilt', Math.min(k * 4, k * 17), Math.max(k * 4, k * 17), DEEP, 8.4, 4668, 4679); s('quilt', -17, 17, DEEP, 7, 4679, 4691);
for (const k of [-1, 1]) s('none', Math.min(k * 2.3, k * 21), Math.max(k * 2.3, k * 21), DEEP, 36, 4691, 4692.4); s('none', -2.3, 2.3, 12.4, 36, 4691, 4692.4); s('quilt', -2.3, 2.3, DEEP, 7, 4691, 4692.4);
s('linen', -19, 19, DEEP, 7, 4692.4, 4731); for (const [x0, x1, z0, z1] of [[-21, -19, 4692.4, 4733], [19, 21, 4692.4, 4733], [-21, 21, 4731, 4733]]) s('none', x0, x1, DEEP, 38, z0, z1, { cam: false });

pictures.push(
  { id: 'lights', name: 'AFTER LIGHTS OUT', at: [-6.6, 0, -64], to: [0, 3, 4546], yaw: 0, hang: [-8.1, 2.5, -64], face: Math.PI / 2, w: 3.3, h: 3.6, look: 'lights', after: 'dad', label: 'Go round the back of the sheet', text: 'A bed sheet, pegged up, with a light on behind it. There is somebody there. They have made a dog, with two hands. It opens its mouth, and shuts it. It is waiting for somebody to say what it is.' },
  { id: 'lightsback', name: 'THE BACK BEDROOM', at: [0, 3, 4543.6], to: [-4.2, 0, -64], yaw: Math.PI / 2, hang: [0, 5.6, 4542.2], face: 0, w: 3.3, h: 3.6, look: 'lights', label: 'Go back down' });
fogs.push({ k: 'hands', box: shut('fog23', -2.3, 2.3, 7, 12.4, 4691.3, 4692.1), at: [0, 7, 4689.4], to: [0, 7, 4696], yaw: 0 });
lamps.push({ id: 'stairs', name: 'THE TOP OF THE STAIRS', x: -3, y: 3, z: 4553 }, { id: 'under', name: 'UNDER THE BED', x: 8.6, y: 3, z: 4635.6 }, { id: 'pillow', name: 'THE PILLOW', x: -6, y: 7, z: 4686.4 });
spawns.push(
  { k: 'coat', x: -2, y: 3, z: 4616, yaw: 180, id: 'lo1' }, { k: 'bunny', x: 3.4, y: 3, z: 4619, yaw: 180, id: 'lo2' }, { k: 'bunny', x: -13, y: 3, z: 4622, yaw: 150, id: 'lo3' }, { k: 'coat', x: 2.4, y: 3, z: 4629, yaw: 180, id: 'lo4' },
  { k: 'bunny', x: -6, y: 3, z: 4640, yaw: 180, id: 'lo5' }, { k: 'bunny', x: -2, y: 3, z: 4643, yaw: 180, id: 'lo6' }, { k: 'coat', x: 6.6, y: 3, z: 4648, yaw: 200, id: 'lo7' }, { k: 'coat', x: -9, y: 3, z: 4656, yaw: 160, id: 'lo8' }, { k: 'bunny', x: 1.6, y: 3, z: 4657, yaw: 180, id: 'lo9' }, { k: 'coat', x: 1, y: 3, z: 4665, yaw: 180, id: 'lo10' }, { k: 'coat', x: -1.4, y: 7, z: 4683.6, yaw: 180, id: 'lo11' },
  { k: 'hands', x: 0, y: 7, z: 4718, yaw: 180, id: 'hands' });
items.push(
  { id: 't39', kind: 'trinket', tr: 'nightlight', x: -15.4, y: 3, z: 4664.4 }, { id: 'lo_1', kind: 'shard', x: 0, y: 3, z: 4651 }, { id: 'lo_2', kind: 'ink', x: 15, y: 3, z: 4608, n: 4600 }, { id: 'lo_3', kind: 'bag', b: 'match', n: 5, x: -10.6, y: 3, z: 4618.4 }, { id: 'lo_4', kind: 'bag', b: 'varnish', n: 3, x: 15, y: 3, z: 4631 }, { id: 'lo_5', kind: 'cells', x: 15, y: 3, z: 4664.6 }, { id: 'lo_6', kind: 'ink', x: 13, y: 7, z: 4688, n: 4400 }, { id: 'lo_7', kind: 'bag', b: 'plane', n: 2, x: -13, y: 7, z: 4681 });
notes.push(
  { x: 2.8, y: 3, z: 4549, text: 'She would not go up without the landing light on, and the door open that much. Not that much. THAT much. I got quite good at it.' },
  { x: 2.6, y: 3, z: 4609.4, text: 'It is a dressing gown. It is on the back of the door. It has been on the back of the door all day. I have shown her. I have shown her with the light on. That is not the time when it is not a dressing gown.' },
  { x: -3.4, y: 3, z: 4620, text: 'If you hear anybody on the stairs, everything has to be what it was. Those are the rules. They lie down and they are only toys, and you may do as you like to them. You will have about as long as it takes to say, is she off.' },
  { x: -1, y: 3, z: 4637.4, text: 'I have been under here. She asked me to look, so I looked properly, with a torch, all the way to the wall. There was a sock, and a crayon, and I said that there was nothing. I ought to have said, there is a crayon.' },
  { x: -3, y: 3, z: 4663.4, text: 'A dog is the first one that anybody can do. Then a bird. The crocodile is only a dog who means it. I cannot do a horse. I have told her that nobody can.' },
  { x: 3, y: 7, z: 4681, text: 'I was no good at the other things. I could not sing, and I forgot the ends of stories. But I could sit there with my arm going dead, and be a wolf for as long as she liked.' },
  { x: 4.6, y: 7, z: 4688.4, text: 'They have gone on without me. They shake now, in the mornings, and I cannot get them to hold a pen until about eleven. But they still know how to do this. Mind them. They are the only two that I have.' });
areas.push({ name: 'The Top Of The Stairs', x0: -5, x1: 5, z0: 4542, z1: 4556 }, { name: 'The Bedroom', x0: -17, x1: 17, z0: 4605.4, z1: 4631 }, { name: 'Under The Bed', x0: -17, x1: 17, z0: 4631, z1: 4667 }, { name: 'The Pillow', x0: -17, x1: 17, z0: 4667, z1: 4691 }, { name: 'Under The Covers', x0: -19, x1: 19, z0: 4692.4, z1: 4731 });
