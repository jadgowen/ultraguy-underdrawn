// The Paste-Up. Before there were machines for it somebody stuck it all down by hand. The Light Box -> The Gutter, down the middle
// of a double page -> The Morgue, where the cuttings are -> and the two that did it, who only ever worked together.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'paste', x0: -60, x1: 60, z0: 4770, z1: 5008 });
export const inPaste = (b: { z: number }): boolean => b.z > 4766 && b.z < 5016;
export const PASTE = { x: 0, y: 6, z: 4976, w: 20, d: 20 };
/** A guillotine: across that much of the page, there, and how far behind the others it is. It's up, then it isn't. */
export const BLADE = { every: 3.4, drop: 2.5, up: 2.95, warn: 1.8 };
export const blades: { x0: number; x1: number; z: number; lag: number }[] = [{ x0: 3, x1: 16, z: 4823, lag: 0 }, { x0: -16, x1: -3, z: 4832.4, lag: 1.1 }, { x0: -16, x1: -3, z: 4836.4, lag: 2.2 }, { x0: 3, x1: 16, z: 4845, lag: 0.6 }];
/** How far up it is, 1 to 0; and whether it's down on anybody. */
export const bladeAt = (t: number, lag: number): { up: number; live: boolean; warn: boolean } => { const u = (((t + lag) % BLADE.every) + BLADE.every) % BLADE.every, dn = Math.max(0, Math.min(1, (u - BLADE.drop + 0.12) / 0.12)), bk = Math.max(0, (u - BLADE.up) / (BLADE.every - BLADE.up)); return { up: u < BLADE.up ? 1 - dn : bk, live: u >= BLADE.drop - 0.05 && u < BLADE.drop + 0.12, warn: u > BLADE.warn && u < BLADE.drop }; };
/** The strips of type you get across on. */
export const galleys: { z: number; w: number }[] = [{ z: 4827.6, w: 2.4 }, { z: 4840.8, w: 2.4 }];
/** In the Morgue: what the cuttings are kept in. */
export const stacks: { x0: number; x1: number; z0: number; z1: number; h: number; what: 'case' | 'pile' }[] = [
  { x0: -14, x1: -4.6, z0: 4909, z1: 4910.6, h: 4.6, what: 'case' }, { x0: -1.4, x1: 8.6, z0: 4909, z1: 4910.6, h: 4.6, what: 'case' }, { x0: -8.6, x1: 1.6, z0: 4917.4, z1: 4919, h: 4.6, what: 'case' }, { x0: 4.8, x1: 14, z0: 4917.4, z1: 4919, h: 4.6, what: 'case' }, { x0: -14, x1: -5.4, z0: 4926, z1: 4927.6, h: 4.6, what: 'case' }, { x0: -2.2, x1: 9.4, z0: 4926, z1: 4927.6, h: 4.6, what: 'case' },
  { x0: 11.4, x1: 13.4, z0: 4904.4, z1: 4906.4, h: 1.7, what: 'pile' }, { x0: -13.2, x1: -11.2, z0: 4913.2, z1: 4915.2, h: 1.4, what: 'pile' }, { x0: 9.8, x1: 11.8, z0: 4921.6, z1: 4923.6, h: 1.9, what: 'pile' }, { x0: -12.6, x1: -10.6, z0: 4931.6, z1: 4933.6, h: 1.5, what: 'pile' }];

// The Light Box. It comes up through the floor
s('lightbox', -10, 10, DEEP, 3, 4782, 4812); for (const k of [-1, 1]) s('cork', Math.min(k * 10, k * 12), Math.max(k * 10, k * 12), DEEP, 13, 4780, 4812); s('none', -12, 12, DEEP, 13, 4780, 4782); s('none', -12, 12, 13, 30, 4780, 4813.4);
for (const [z, w, y] of [[4812, 2.4, 3], [4852, 2.4, 3], [4938, 2.2, 3]] as const) { for (const k of [-1, 1]) s('cork', Math.min(k * w, k * 18), Math.max(k * w, k * 18), DEEP, 13, z, z + 1.4); s('cork', -w, w, y + 4.6, 13, z, z + 1.4); s('layout', -w, w, DEEP, y, z, z + 1.4); }
// The Gutter. A left-hand page and a right-hand page, and nothing at all in between
s('layout', -16, 16, DEEP, 3, 4813.4, 4818); s('layout', -16, 16, DEEP, 3, 4848, 4852); for (const k of [-1, 1]) s('layout', Math.min(k * 3, k * 16), Math.max(k * 3, k * 16), DEEP, 3, 4818, 4848); for (const g of galleys) s('galley', -3.2, 3.2, 2.5, 3, g.z - g.w / 2, g.z + g.w / 2);
s('rulex', -16, -3, 3, 4.6, 4818, 4818.6); s('rulex', 3, 16, 3, 4.6, 4833, 4833.6); s('rulex', -16, -3, 3, 4.6, 4846.4, 4847); for (const k of [-1, 1]) s('cork', Math.min(k * 16, k * 18), Math.max(k * 16, k * 18), DEEP, 13, 4813.4, 4852); s('none', -18, 18, 13, 30, 4813.4, 4901.4);
// The Morgue
s('layout', -14, 14, DEEP, 3, 4901.4, 4938); for (const k of [-1, 1]) s('cork', Math.min(k * 14, k * 16), Math.max(k * 14, k * 16), DEEP, 13, 4901.4, 4938); s('none', -16, 16, 13, 30, 4901.4, 4939.4); for (const q of stacks) s('none', q.x0, q.x1, 3, 3 + q.h, q.z0, q.z1);
// up on to the board
s('layout', -8, 8, DEEP, 3, 4939.4, 4941.4); stairsZ(-3.4, 3.4, 4941.4, 4949.4, 3, 6, 10, 'layout'); for (const k of [-1, 1]) s('layout', Math.min(k * 3.4, k * 8), Math.max(k * 3.4, k * 8), DEEP, 2.6, 4941.4, 4949.4); s('layout', -8, 8, DEEP, 6, 4949.4, 4954.6); for (const k of [-1, 1]) s('cork', Math.min(k * 8, k * 10), Math.max(k * 8, k * 10), DEEP, 15, 4939.4, 4954.6);
for (const k of [-1, 1]) s('cork', Math.min(k * 2.3, k * 22), Math.max(k * 2.3, k * 22), DEEP, 15, 4954.6, 4956); s('cork', -2.3, 2.3, 11.4, 15, 4954.6, 4956); s('layout', -2.3, 2.3, DEEP, 6, 4954.6, 4956); s('none', -22, 22, 15, 36, 4954.6, 4956);
s('sheet', -20, 20, DEEP, 6, 4956, 4996); for (const [x0, x1, z0, z1] of [[-22, -20, 4956, 4998], [20, 22, 4956, 4998], [-22, 22, 4996, 4998]]) s('none', x0, x1, DEEP, 36, z0, z1, { cam: false });

pictures.push(
  { id: 'paste', name: 'THE PASTE-UP', at: [98.4, 3, 48], to: [0, 3, 4787], yaw: 0, hang: [96.8, 5.2, 48], face: Math.PI / 2, w: 3.4, h: 2.6, look: 'paste', after: 'teacher', label: 'Climb in through the gap in the page', text: 'A page of a magazine, stuck up to dry. There are three columns of type and a hole in the middle, the size of a picture. Somebody has written YOU, HERE on it in blue pencil. The gum has not gone off yet.' },
  { id: 'pasteback', name: 'THE MARKET', at: [0, 3, 4784], to: [100.6, 3, 48], yaw: Math.PI / 2, hang: [0, 5.6, 4782.1], face: 0, w: 4.2, h: 3.2, look: 'paste', label: 'Climb back out of the page' });
fogs.push({ k: 'cut', box: shut('fog24', -2.3, 2.3, 6, 11.4, 4954.9, 4955.7), at: [0, 6, 4953], to: [0, 6, 4959.6], yaw: 0 });
lamps.push({ id: 'lightbox', name: 'THE LIGHT BOX', x: 5, y: 3, z: 4787.4 }, { id: 'morgue', name: 'THE MORGUE', x: 6, y: 3, z: 4905.2 }, { id: 'pasteup', name: 'GOING TO PRESS', x: -5, y: 6, z: 4952.4 });
spawns.push(
  { k: 'ransom', x: 0, y: 3, z: 4809, yaw: 180, id: 'pa1' }, { k: 'dropcap', x: 9, y: 3, z: 4829, yaw: 180, id: 'pa2' }, { k: 'ransom', x: -9, y: 3, z: 4829.4, yaw: 150, id: 'pa3' }, { k: 'dropcap', x: -9, y: 3, z: 4841.6, yaw: 180, id: 'pa4' }, { k: 'ransom', x: 9.6, y: 3, z: 4840, yaw: 200, id: 'pa5' },
  { k: 'dropcap', x: -3, y: 3, z: 4914, yaw: 180, id: 'pa6' }, { k: 'ransom', x: 11.6, y: 3, z: 4914, yaw: 200, id: 'pa7' }, { k: 'ransom', x: -11, y: 3, z: 4922.4, yaw: 150, id: 'pa8' }, { k: 'dropcap', x: 3, y: 3, z: 4922.6, yaw: 180, id: 'pa9' }, { k: 'ransom', x: 11.4, y: 3, z: 4931.6, yaw: 180, id: 'pa10' }, { k: 'dropcap', x: 0, y: 3, z: 4933.6, yaw: 180, id: 'pa11' },
  { k: 'cut', x: -5, y: 6, z: 4981, yaw: 180, id: 'cut' }, { k: 'paste', x: 5, y: 6, z: 4984, yaw: 180, id: 'paste' });
items.push(
  { id: 't40', kind: 'trinket', tr: 'tape', x: -12.6, y: 3, z: 4923.4 }, { id: 'pa_1', kind: 'ink', x: -8.6, y: 3, z: 4809.6, n: 4700 }, { id: 'pa_2', kind: 'shard', x: 14.4, y: 3, z: 4836 }, { id: 'pa_3', kind: 'bag', b: 'match', n: 4, x: -14.4, y: 3, z: 4821 }, { id: 'pa_4', kind: 'bag', b: 'gilt', n: 3, x: 12.6, y: 3, z: 4935.8 }, { id: 'pa_5', kind: 'cells', x: -12.4, y: 3, z: 4907 }, { id: 'pa_6', kind: 'ink', x: 6.2, y: 6, z: 4952, n: 4400 });
notes.push(
  { x: -3, y: 3, z: 4789.6, text: 'Nights, at a magazine. You stick down other people\'s words next to other people\'s pictures, and in the morning it is a magazine. Nobody would know that anybody had been there. I was extremely good at it.' },
  { x: 3.4, y: 3, z: 4815.4, text: 'The gap down the middle of two pages is called the gutter. You must not put anything in it that you want to keep: it goes down into the fold. I lost a whole cow once.' },
  { x: 10, y: 3, z: 4842.6, text: 'Blue pencil does not show. The camera cannot see it. You can write anything that you like on the board, all over it, and it will never come out. I wrote to him, mostly.' },
  { x: 2.8, y: 3, z: 4903.4, text: 'They call it the morgue. It is everything that was ever in, cut out and put in an envelope, in case it is wanted. I looked him up. There were two envelopes. One of them was the wrong UltraGuy.' },
  { x: -10.6, y: 3, z: 4930, text: 'There was a girl on the scalpel, and a boy on the gum. They never spoke. She would put out her hand and it would be there. I have been married, and I have not had that.' },
  { x: 2.8, y: 6, z: 4951.4, text: 'By the end I could not do his hands any more. So I got out the old ones, and I cut him up. That arm, off page nine. Those legs. I stuck him down, and you could not see the joins. I could see the joins.' },
  { x: -2.8, y: 6, z: 4953, text: 'They left a hole on the page for him: two columns wide, and so deep. I had until six in the morning. I sat there with the scalpel, and at six I put in an advertisement for carpets.' });
areas.push({ name: 'The Light Box', x0: -10, x1: 10, z0: 4782, z1: 4812 }, { name: 'The Gutter', x0: -16, x1: 16, z0: 4813.4, z1: 4852 }, { name: 'The Morgue', x0: -14, x1: 14, z0: 4901.4, z1: 4938 }, { name: 'Going To Press', x0: -8, x1: 8, z0: 4939.4, z1: 4954.6 }, { name: 'The Paste-Up', x0: -20, x1: 20, z0: 4956, z1: 4996 });
