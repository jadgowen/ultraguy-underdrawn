// The Funnies. He was in the paper: six days a week in black and white, and Sundays in colour. A panel a day, and a gap between.
// Nobody moves till you're in the picture with them. The noises are real, and they come down.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'funnies', x0: -46, x1: 46, z0: 3596, z1: 3818 });
export const inFunnies = (b: { z: number }): boolean => b.z > 3592 && b.z < 3824;
export const SUNDAY = { x: 0, y: 3, z: 3785, w: 19, d: 19 };
const Z0 = 3616, LONG = 15, GAP = 1.4;
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const panels: { x0: number; x1: number; z0: number; z1: number; day: string }[] = DAYS.map((day, i) => ({ x0: -9, x1: 9, z0: Z0 + i * (LONG + GAP), z1: Z0 + i * (LONG + GAP) + LONG, day }));
/** Which one of them that's in: -1 for in between. Sunday's 6. */
export const panelOf = (b: { x: number; z: number }): number => (b.z > SUNDAY.z - SUNDAY.d - 0.6 ? 6 : panels.findIndex((p) => b.z >= p.z0 && b.z <= p.z1));
/** What makes the noise, and where it lands. */
export interface Noise { text: string; x: number; z: number; w: number; off: number; k: number }
const P = (i: number, dz: number): number => panels[i].z0 + dz;
export const noises: Noise[] = [
  { text: 'CRASH!', x: 0, z: P(1, 5), w: 6.4, off: 0, k: 0 }, { text: 'THUD', x: -4.6, z: P(2, 4), w: 5, off: 0.6, k: 1 }, { text: 'WALLOP!', x: 4, z: P(2, 10), w: 6.8, off: 2.6, k: 2 }, { text: 'SPLAT', x: -3.6, z: P(3, 6.4), w: 5.6, off: 1.2, k: 3 }, { text: 'BONK', x: 4.6, z: P(3, 11), w: 4.8, off: 3.2, k: 0 },
  { text: 'KRAK!', x: -4.4, z: P(4, 3.6), w: 5.4, off: 0, k: 1 }, { text: 'BOING', x: 3.8, z: P(4, 7.4), w: 5.8, off: 1.6, k: 2 }, { text: 'DOOF', x: -4, z: P(4, 11.4), w: 5, off: 3.2, k: 3 }, { text: 'SLAM!', x: 0, z: P(5, 7.6), w: 6, off: 1, k: 0 }];
export const NOISE = { period: 5, warn: 2.2, land: 3.5, lift: 4.5, deep: 1.15 };
/** How high up it is (0 on the floor, 1 out of sight), and how much of a warning there's been. */
export const noiseAt = (n: { off: number }, t: number): { up: number; warn: number; n: number } => { const u = t + n.off, q = ((u % NOISE.period) + NOISE.period) % NOISE.period, N = NOISE; return { n: Math.floor((u - N.land) / N.period), warn: q > N.warn && q < N.land ? (q - N.warn) / (N.land - N.warn) : 0, up: q < N.land - 0.2 ? 1 : q < N.land ? (N.land - q) / 0.2 : q < N.lift ? 0 : Math.min(1, (q - N.lift) / 0.4) }; };
/** What's standing about in each of them: a sofa, a desk, the bus stop. */
export const props: { x0: number; x1: number; z0: number; z1: number; h: number; what: 'sofa' | 'desk' | 'bin' | 'wall' | 'telly' | 'car' }[] = [
  { x0: -8.4, x1: -4.6, z0: P(0, 9.6), z1: P(0, 11.6), h: 1.2, what: 'sofa' }, { x0: 5.6, x1: 7.6, z0: P(0, 3), z1: P(0, 5), h: 1.5, what: 'telly' }, { x0: 3.4, x1: 7.4, z0: P(1, 10), z1: P(1, 11.8), h: 1.3, what: 'desk' }, { x0: -8, x1: -6.4, z0: P(1, 11), z1: P(1, 12.6), h: 1.5, what: 'bin' },
  { x0: -8.8, x1: -3.6, z0: P(3, 9.4), z1: P(3, 10.2), h: 2, what: 'wall' }, { x0: 4.4, x1: 8, z0: P(4, 10.4), z1: P(4, 13.8), h: 1.7, what: 'car' }, { x0: -8.4, x1: -6.8, z0: P(5, 2.6), z1: P(5, 4.2), h: 1.5, what: 'bin' }];

s('strip', -9, 9, DEEP, 3, Z0 - 14, 3764); for (const k of [-1, 1]) s('none', Math.min(k * 9, k * 11), Math.max(k * 9, k * 11), DEEP, 30, Z0 - 16, 3764); s('none', -11, 11, DEEP, 30, Z0 - 16, Z0 - 14);
for (const q of props) s('none', q.x0, q.x1, 3, 3 + q.h, q.z0, q.z1);
for (const k of [-1, 1]) s('none', Math.min(k * 2.2, k * 22), Math.max(k * 2.2, k * 22), DEEP, 30, 3764, 3765.6); s('none', -2.2, 2.2, 8, 30, 3764, 3765.6); s('strip', -2.2, 2.2, DEEP, 3, 3764, 3765.6);
s('sunday', -19, 19, DEEP, 3, 3765.6, 3805); for (const [x0, x1, z0, z1] of [[-21, -19, 3765, 3807], [19, 21, 3765, 3807], [-21, 21, 3805, 3807]]) s('none', x0, x1, DEEP, 30, z0, z1, { cam: false });

pictures.push(
  { id: 'funnies', name: 'THE FUNNIES', at: [100.6, 3, 17], to: [0, 3, 3608], yaw: 0, hang: [99, 5.2, 17], face: Math.PI / 2, w: 2.5, h: 3.3, look: 'funnies', after: 'postmaster', label: 'Turn to the back page', text: 'A newspaper, pasted up. The front of it is all bad news. There is something on the back page that is trying very hard to get your attention.' },
  { id: 'funniesback', name: 'THE YARD BEHIND', at: [0, 3, 3604.4], to: [102.8, 3, 17], yaw: Math.PI / 2, hang: [0, 5.2, 3602.2], face: 0, w: 2.5, h: 3.3, look: 'funnies', label: 'Fold it up' });
fogs.push({ k: 'punch', box: shut('fog19', -2.2, 2.2, 3, 8, 3764.4, 3765.2), at: [0, 3, 3762.9], to: [0, 3, 3769.4], yaw: 0 });
lamps.push({ id: 'monday', name: 'MONDAY', x: 4.6, y: 3, z: 3611 }, { id: 'thursday', name: 'THURSDAY', x: 6, y: 3, z: P(3, 3) }, { id: 'saturday', name: 'SATURDAY NIGHT', x: 5.4, y: 3, z: P(5, 13.6) });
spawns.push(
  { k: 'extra', x: 2, y: 3, z: P(1, 8), yaw: 180, id: 'fu1' }, { k: 'extra', x: -3, y: 3, z: P(1, 9.4), yaw: 180, id: 'fu2' }, { k: 'balloon', x: -4, y: 3, z: P(2, 8), yaw: 180, id: 'fu3' }, { k: 'balloon', x: 3, y: 3, z: P(2, 6), yaw: 180, id: 'fu4' }, { k: 'extra', x: 0, y: 3, z: P(2, 12), yaw: 180, id: 'fu5' },
  { k: 'balloon', x: 0, y: 3, z: P(3, 12.6), yaw: 180, id: 'fu6' }, { k: 'extra', x: 2, y: 3, z: P(3, 9), yaw: 180, id: 'fu7' }, { k: 'extra', x: -2, y: 3, z: P(4, 8), yaw: 180, id: 'fu8' }, { k: 'extra', x: 2.4, y: 3, z: P(4, 10), yaw: 180, id: 'fu9' }, { k: 'balloon', x: -6.6, y: 3, z: P(4, 13), yaw: 160, id: 'fu10' },
  { k: 'extra', x: -4, y: 3, z: P(5, 9), yaw: 180, id: 'fu11' }, { k: 'balloon', x: 4, y: 3, z: P(5, 10.4), yaw: 180, id: 'fu12' },
  { k: 'punch', x: 0, y: 3, z: 3788, yaw: 180, id: 'punch' });
items.push(
  { id: 't35', kind: 'trinket', tr: 'staple', x: -7.6, y: 3, z: P(3, 12.4) }, { id: 'fu_1', kind: 'shard', x: 7.8, y: 3, z: P(2, 13.6) }, { id: 'fu_2', kind: 'ink', x: -7.4, y: 3, z: P(0, 13), n: 3900 }, { id: 'fu_3', kind: 'bag', b: 'plane', n: 5, x: 7.6, y: 3, z: P(1, 13.4) }, { id: 'fu_4', kind: 'cells', x: 7.6, y: 3, z: P(4, 1.6) }, { id: 'fu_5', kind: 'bag', b: 'gilt', n: 2, x: -7.6, y: 3, z: P(4, 8.4) }, { id: 'fu_6', kind: 'ink', x: -7.4, y: 3, z: P(5, 13.4), n: 3300 }, { id: 'fu_7', kind: 'bag', b: 'match', n: 6, x: -7.6, y: 3, z: P(2, 1.4) });
notes.push(
  { x: -3.4, y: 3, z: P(0, 5.4), text: 'They wanted a strip. Four hundred papers. A joke a day, and a big one on Sunday. I said that he is not funny. They said, that is all right, neither are the others.' },
  { x: 3.6, y: 3, z: P(1, 1.6), text: 'Nobody moves until you have looked at them. That is how it works. You could stop here, on the line, for as long as you like, and it would always be just before.' },
  { x: -6, y: 3, z: P(2, 1.8), text: 'The noises were done by a man called Len, by hand. He would not do the same one twice. He said that a door and a head are not the same THUD. Mind your own.' },
  { x: 2.4, y: 3, z: P(3, 1.6), text: 'It had to be in by Thursday. By about the second year I had used up everything that had ever happened to us. She fell off a swing, and I remember thinking, that will do for Tuesday.' },
  { x: 5.6, y: 3, z: P(4, 3.6), text: 'There is a way to do it. You set it up. You set it up again, the same. And then you do something else. It does not matter what. It is only the third one that hurts.' },
  { x: -2.4, y: 3, z: P(5, 1.8), text: 'I got the letter saying that they were dropping it, on the day she stopped laughing at them. She was being kind. She had stopped a good while before.' },
  { x: 2.6, y: 3, z: P(5, 13.4), text: 'He is on in colour, through there. He was there every week for six years and I do not believe that he ever got to the end of one without falling over. If there is something on the floor, he will find it.' });
areas.push(...panels.map((p) => ({ name: p.day, x0: p.x0, x1: p.x1, z0: p.z0 - 0.4, z1: p.z1 + 0.6 })), { name: 'The Masthead', x0: -9, x1: 9, z0: 3602, z1: 3615.5 }, { name: 'Sunday, In Colour', x0: -19, x1: 19, z0: 3765.8, z1: 3805 });
