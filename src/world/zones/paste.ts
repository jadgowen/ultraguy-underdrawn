// The Paste-Up. Before there were machines for it somebody stuck it all down by hand. The Light Box -> The Gutter, down the middle
// of a double page -> The Morgue, where the cuttings are -> and the two that did it, who only ever worked together.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'paste', x0: -60, x1: 60, z0: 3870, z1: 4048 });
export const inPaste = (b: { z: number }): boolean => b.z > 3866 && b.z < 4056;
export const PASTE = { x: 0, y: 6, z: 4016, w: 20, d: 20 };
/** A guillotine: across that much of the page, there, and how far behind the others it is. It's up, then it isn't. */
export const BLADE = { every: 3.4, drop: 2.5, up: 2.95, warn: 1.8 };
export const blades: { x0: number; x1: number; z: number; lag: number }[] = [{ x0: 3, x1: 16, z: 3911, lag: 0 }, { x0: -16, x1: -3, z: 3920.4, lag: 1.1 }, { x0: -16, x1: -3, z: 3924.4, lag: 2.2 }, { x0: 3, x1: 16, z: 3933, lag: 0.6 }];
/** How far up it is, 1 to 0; and whether it's down on anybody. */
export const bladeAt = (t: number, lag: number): { up: number; live: boolean; warn: boolean } => { const u = (((t + lag) % BLADE.every) + BLADE.every) % BLADE.every, dn = Math.max(0, Math.min(1, (u - BLADE.drop + 0.12) / 0.12)), bk = Math.max(0, (u - BLADE.up) / (BLADE.every - BLADE.up)); return { up: u < BLADE.up ? 1 - dn : bk, live: u >= BLADE.drop - 0.05 && u < BLADE.drop + 0.12, warn: u > BLADE.warn && u < BLADE.drop }; };
/** The strips of type you get across on. */
export const galleys: { z: number; w: number }[] = [{ z: 3915.6, w: 2.4 }, { z: 3928.8, w: 2.4 }];
/** In the Morgue: what the cuttings are kept in. */
export const stacks: { x0: number; x1: number; z0: number; z1: number; h: number; what: 'case' | 'pile' }[] = [
  { x0: -14, x1: -4.6, z0: 3949, z1: 3950.6, h: 4.6, what: 'case' }, { x0: -1.4, x1: 8.6, z0: 3949, z1: 3950.6, h: 4.6, what: 'case' }, { x0: -8.6, x1: 1.6, z0: 3957.4, z1: 3959, h: 4.6, what: 'case' }, { x0: 4.8, x1: 14, z0: 3957.4, z1: 3959, h: 4.6, what: 'case' }, { x0: -14, x1: -5.4, z0: 3966, z1: 3967.6, h: 4.6, what: 'case' }, { x0: -2.2, x1: 9.4, z0: 3966, z1: 3967.6, h: 4.6, what: 'case' },
  { x0: 11.4, x1: 13.4, z0: 3944.4, z1: 3946.4, h: 1.7, what: 'pile' }, { x0: -13.2, x1: -11.2, z0: 3953.2, z1: 3955.2, h: 1.4, what: 'pile' }, { x0: 9.8, x1: 11.8, z0: 3961.6, z1: 3963.6, h: 1.9, what: 'pile' }, { x0: -12.6, x1: -10.6, z0: 3971.6, z1: 3973.6, h: 1.5, what: 'pile' }];

// The Light Box. It comes up through the floor
s('lightbox', -10, 10, DEEP, 3, 3882, 3900); for (const k of [-1, 1]) s('cork', Math.min(k * 10, k * 12), Math.max(k * 10, k * 12), DEEP, 13, 3880, 3900); s('none', -12, 12, DEEP, 13, 3880, 3882); s('none', -12, 12, 13, 30, 3880, 3901.4);
for (const [z, w, y] of [[3900, 2.4, 3], [3940, 2.4, 3], [3978, 2.2, 3]] as const) { for (const k of [-1, 1]) s('cork', Math.min(k * w, k * 18), Math.max(k * w, k * 18), DEEP, 13, z, z + 1.4); s('cork', -w, w, y + 4.6, 13, z, z + 1.4); s('layout', -w, w, DEEP, y, z, z + 1.4); }
// The Gutter. A left-hand page and a right-hand page, and nothing at all in between
s('layout', -16, 16, DEEP, 3, 3901.4, 3906); s('layout', -16, 16, DEEP, 3, 3936, 3940); for (const k of [-1, 1]) s('layout', Math.min(k * 3, k * 16), Math.max(k * 3, k * 16), DEEP, 3, 3906, 3936); for (const g of galleys) s('galley', -3.2, 3.2, 2.5, 3, g.z - g.w / 2, g.z + g.w / 2);
s('rulex', -16, -3, 3, 4.6, 3906, 3906.6); s('rulex', 3, 16, 3, 4.6, 3921, 3921.6); s('rulex', -16, -3, 3, 4.6, 3934.4, 3935); for (const k of [-1, 1]) s('cork', Math.min(k * 16, k * 18), Math.max(k * 16, k * 18), DEEP, 13, 3901.4, 3940); s('none', -18, 18, 13, 30, 3901.4, 3941.4);
// The Morgue
s('layout', -14, 14, DEEP, 3, 3941.4, 3978); for (const k of [-1, 1]) s('cork', Math.min(k * 14, k * 16), Math.max(k * 14, k * 16), DEEP, 13, 3941.4, 3978); s('none', -16, 16, 13, 30, 3941.4, 3979.4); for (const q of stacks) s('none', q.x0, q.x1, 3, 3 + q.h, q.z0, q.z1);
// up on to the board
s('layout', -8, 8, DEEP, 3, 3979.4, 3981.4); stairsZ(-3.4, 3.4, 3981.4, 3989.4, 3, 6, 10, 'layout'); for (const k of [-1, 1]) s('layout', Math.min(k * 3.4, k * 8), Math.max(k * 3.4, k * 8), DEEP, 2.6, 3981.4, 3989.4); s('layout', -8, 8, DEEP, 6, 3989.4, 3994.6); for (const k of [-1, 1]) s('cork', Math.min(k * 8, k * 10), Math.max(k * 8, k * 10), DEEP, 15, 3979.4, 3994.6);
for (const k of [-1, 1]) s('cork', Math.min(k * 2.3, k * 22), Math.max(k * 2.3, k * 22), DEEP, 15, 3994.6, 3996); s('cork', -2.3, 2.3, 11.4, 15, 3994.6, 3996); s('layout', -2.3, 2.3, DEEP, 6, 3994.6, 3996); s('none', -22, 22, 15, 36, 3994.6, 3996);
s('sheet', -20, 20, DEEP, 6, 3996, 4036); for (const [x0, x1, z0, z1] of [[-22, -20, 3996, 4038], [20, 22, 3996, 4038], [-22, 22, 4036, 4038]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false });

pictures.push(
  { id: 'paste', name: 'THE PASTE-UP', at: [-8, 3, 43.2], to: [0, 3, 3887], yaw: 0, hang: [-8, 5.2, 45.8], face: Math.PI, w: 3.4, h: 2.6, look: 'paste', after: 'teacher', label: 'Climb in through the gap in the page', text: 'A page of a magazine, stuck up to dry. There are three columns of type and a hole in the middle, the size of a picture. Somebody has written YOU, HERE on it in blue pencil. The gum has not gone off yet.' },
  { id: 'pasteback', name: 'MARGIN COURT', at: [0, 3, 3884], to: [-8, 3, 42], yaw: Math.PI, hang: [0, 5.6, 3882.1], face: 0, w: 4.2, h: 3.2, look: 'paste', label: 'Climb back out of the page' });
fogs.push({ k: 'cut', box: shut('fog24', -2.3, 2.3, 6, 11.4, 3994.9, 3995.7), at: [0, 6, 3993], to: [0, 6, 3999.6], yaw: 0 });
lamps.push({ id: 'lightbox', name: 'THE LIGHT BOX', x: 5, y: 3, z: 3887.4 }, { id: 'morgue', name: 'THE MORGUE', x: 6, y: 3, z: 3945.2 }, { id: 'pasteup', name: 'GOING TO PRESS', x: -5, y: 6, z: 3992.4 });
spawns.push(
  { k: 'ransom', x: 0, y: 3, z: 3897, yaw: 180, id: 'pa1' }, { k: 'dropcap', x: 9, y: 3, z: 3917, yaw: 180, id: 'pa2' }, { k: 'ransom', x: -9, y: 3, z: 3917.4, yaw: 150, id: 'pa3' }, { k: 'dropcap', x: -9, y: 3, z: 3929.6, yaw: 180, id: 'pa4' }, { k: 'ransom', x: 9.6, y: 3, z: 3928, yaw: 200, id: 'pa5' },
  { k: 'dropcap', x: -3, y: 3, z: 3954, yaw: 180, id: 'pa6' }, { k: 'ransom', x: 11.6, y: 3, z: 3954, yaw: 200, id: 'pa7' }, { k: 'ransom', x: -11, y: 3, z: 3962.4, yaw: 150, id: 'pa8' }, { k: 'dropcap', x: 3, y: 3, z: 3962.6, yaw: 180, id: 'pa9' }, { k: 'ransom', x: 11.4, y: 3, z: 3971.6, yaw: 180, id: 'pa10' }, { k: 'dropcap', x: 0, y: 3, z: 3973.6, yaw: 180, id: 'pa11' },
  { k: 'cut', x: -5, y: 6, z: 4021, yaw: 180, id: 'cut' }, { k: 'paste', x: 5, y: 6, z: 4024, yaw: 180, id: 'paste' });
items.push(
  { id: 't40', kind: 'trinket', tr: 'tape', x: -12.6, y: 3, z: 3963.4 }, { id: 'pa_1', kind: 'ink', x: -8.6, y: 3, z: 3897.6, n: 4700 }, { id: 'pa_2', kind: 'shard', x: 14.4, y: 3, z: 3924 }, { id: 'pa_3', kind: 'bag', b: 'match', n: 4, x: -14.4, y: 3, z: 3909 }, { id: 'pa_4', kind: 'bag', b: 'gilt', n: 3, x: 12.6, y: 3, z: 3975.8 }, { id: 'pa_5', kind: 'cells', x: -12.4, y: 3, z: 3947 }, { id: 'pa_6', kind: 'ink', x: 6.2, y: 6, z: 3992, n: 4400 });
notes.push(
  { x: -3, y: 3, z: 3889.6, text: 'Nights, at a magazine. You stick down other people\'s words next to other people\'s pictures, and in the morning it is a magazine. Nobody would know that anybody had been there. I was extremely good at it.' },
  { x: 3.4, y: 3, z: 3903.4, text: 'The gap down the middle of two pages is called the gutter. You must not put anything in it that you want to keep: it goes down into the fold. I lost a whole cow once.' },
  { x: 10, y: 3, z: 3930.6, text: 'Blue pencil does not show. The camera cannot see it. You can write anything that you like on the board, all over it, and it will never come out. I wrote to him, mostly.' },
  { x: 2.8, y: 3, z: 3943.4, text: 'They call it the morgue. It is everything that was ever in, cut out and put in an envelope, in case it is wanted. I looked him up. There were two envelopes. One of them was the wrong UltraGuy.' },
  { x: -10.6, y: 3, z: 3970, text: 'There was a girl on the scalpel, and a boy on the gum. They never spoke. She would put out her hand and it would be there. I have been married, and I have not had that.' },
  { x: 2.8, y: 6, z: 3991.4, text: 'By the end I could not do his hands any more. So I got out the old ones, and I cut him up. That arm, off page nine. Those legs. I stuck him down, and you could not see the joins. I could see the joins.' },
  { x: -2.8, y: 6, z: 3993, text: 'They left a hole on the page for him: two columns wide, and so deep. I had until six in the morning. I sat there with the scalpel, and at six I put in an advertisement for carpets.' });
areas.push({ name: 'The Light Box', x0: -10, x1: 10, z0: 3882, z1: 3900 }, { name: 'The Gutter', x0: -16, x1: 16, z0: 3901.4, z1: 3940 }, { name: 'The Morgue', x0: -14, x1: 14, z0: 3941.4, z1: 3978 }, { name: 'Going To Press', x0: -8, x1: 8, z0: 3979.4, z1: 3994.6 }, { name: 'The Paste-Up', x0: -20, x1: 20, z0: 3996, z1: 4036 });
