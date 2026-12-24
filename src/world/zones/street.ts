// The High Street: where the ruled one used to stop. Shut until the Proofreader is, and then a shop at a time.
// Along past the letterbox to the Market, a yard round the back of it, and out by Station Road to where the band is.
import { areas, DEEP, gates, type Mat, inZone, items, lamps, notes, s, shut, solids, spawns } from '../kit';

// the end wall of Ruled Street, with a hole knocked in it
{ const i = solids.findIndex((b) => b.x0 === 68 && b.x1 === 72 && b.z0 === 26 && b.z1 === 58), b = solids[i]; solids.splice(i, 1, { ...b, z1: 36.4 }, { ...b, z0: 41.6 }, { ...b, z0: 36.4, z1: 41.6, y0: 8.6, deco: undefined }); }
inZone({ id: 'street', x0: 68.2, x1: 145, z0: 8, z1: 55 });
const g = (x0: number, x1: number, z0: number, z1: number, m: Mat = 'pave'): void => void s(m, x0, x1, DEEP, 3, z0, z1);
g(68, 72, 36.4, 41.6); g(72, 96, 34, 44, 'setts'); g(96, 122, 26, 52); g(104, 110, 24, 26, 'setts'); g(98, 118, 11, 24, 'setts'); g(122, 142, 34, 44, 'setts');
s('stone', 72, 94, DEEP, 15, 44, 54, { deco: 'facadeS' }); s('stone', 72, 94, DEEP, 16, 24, 34, { deco: 'facadeN' }); s('stone', 94, 96, DEEP, 15, 44, 54, { deco: 'facadeE' }); s('stone', 94, 96, DEEP, 16, 24, 34, { deco: 'facadeE' });
s('stone', 96, 122, DEEP, 17, 52, 54, { deco: 'facadeS' }); s('stone', 122, 124, DEEP, 16, 24, 34, { deco: 'facadeW' }); s('stone', 122, 124, DEEP, 15, 44, 54, { deco: 'facadeW' }); s('stone', 96, 104, DEEP, 14, 24, 26, { deco: 'facadeN' }); s('stone', 110, 122, DEEP, 14, 24, 26, { deco: 'facadeN' }); s('stone', 104, 110, 8.4, 14, 24, 26);
s('brick', 96, 98, DEEP, 11, 9, 24); s('brick', 118, 120, DEEP, 11, 9, 24); s('brick', 98, 118, DEEP, 11, 9, 11);
s('stone', 124, 144, DEEP, 15, 44, 54, { deco: 'facadeS' }); s('stone', 124, 144, DEEP, 16, 24, 34, { deco: 'facadeN' }); s('stone', 142, 144, DEEP, 17, 34, 44);
/** What's got a front on it: where the wall is, which way it looks, and what it says over the door. */
export const shops: { id: string; x: number; z: number; d: 'N' | 'S' | 'E' | 'W'; w: number; m: Mat; sign: string }[] = [
  { id: 'post', x: 78, z: 44, d: 'S', w: 4.6, m: 'red', sign: 'LETTERS' }, { id: 'chalk', x: 92, z: 34, d: 'N', w: 6.4, m: 'green', sign: 'COUNTY SCHOOL' }, { id: 'paste', x: 96, z: 48, d: 'E', w: 6, m: 'cobalt', sign: 'PRINTERS' }, { id: 'film', x: 112, z: 52, d: 'S', w: 6.4, m: 'dark', sign: 'THE ELECTRIC' },
  { id: 'arcade', x: 122, z: 30, d: 'W', w: 4.4, m: 'neon', sign: 'AMUSEMENTS' }, { id: 'funnies', x: 98, z: 17, d: 'E', w: 4.6, m: 'yell', sign: 'NEWS' }, { id: 'lift', x: 128, z: 44, d: 'S', w: 5.6, m: 'cabinet', sign: 'ULTRAGUY HOLDINGS LTD' }, { id: 'parade', x: 142, z: 39, d: 'W', w: 6, m: 'shopf', sign: 'TO THE PARADE' }];
for (const q of shops) { const h = q.w / 2, D = 0.6; if (q.d === 'S') s(q.m, q.x - h, q.x + h, 3, 9.4, q.z - D, q.z); else if (q.d === 'N') s(q.m, q.x - h, q.x + h, 3, 9.4, q.z, q.z + D); else if (q.d === 'E') s(q.m, q.x, q.x + D, 3, 9.4, q.z - h, q.z + h); else s(q.m, q.x - D, q.x, 3, 9.4, q.z - h, q.z + h); }
/** In the middle of the Market: a bottle, and what it's stood on. */
export const CROSS_AT = { x: 109, z: 40.6, r: 1.9 };
s('pale', CROSS_AT.x - 2.4, CROSS_AT.x + 2.4, 3, 3.45, CROSS_AT.z - 2.4, CROSS_AT.z + 2.4); s('none', CROSS_AT.x - 1.5, CROSS_AT.x + 1.5, 3, 9, CROSS_AT.z - 1.5, CROSS_AT.z + 1.5);
export const stalls: { x: number; z: number; k: 0 | 1 | 2 }[] = [{ x: 100, z: 36, k: 0 }, { x: 117.6, z: 44, k: 1 }, { x: 100.6, z: 29.6, k: 2 }, { x: 114, z: 14.4, k: 1 }];
for (const q of stalls) s('none', q.x - 1.6, q.x + 1.6, 3, 4.1, q.z - 0.8, q.z + 0.8);
for (const [x0, x1, h, z0, z1] of [[84, 85.6, 1.3, 42.2, 43.8], [106.6, 108.4, 1.2, 11.4, 13], [115.6, 117.6, 1.7, 20.4, 23.6], [133.4, 135, 1.2, 34.3, 35.8]]) s('book', x0, x1, 3, 3 + h, z0, z1);
gates.push({ id: 'high', look: 'bars', box: shut('high', 69.8, 70.2, 3, 8.6, 36.4, 41.6), after: ['proof'], label: 'Put the shutter up', said: 'THE HIGH STREET IS OPEN', shut: { x: 68.6, y: 3, z: 39, text: 'Shut, with a card in it. CLOSED FOR CORRECTIONS. It is his handwriting. He would have to be seen to first.' } });
lamps.push({ id: 'high', name: 'THE HIGH STREET', x: 75, y: 3, z: 37 }, { id: 'market', name: 'THE MARKET', x: 104, y: 3, z: 45.4 });
spawns.push({ k: 'hatcher', x: 107.4, y: 3, z: 36.4, yaw: -90, id: 'hs1' }, { k: 'sketch', x: 104.6, y: 3, z: 35, yaw: -90, idle: 'stand', id: 'hs2' }, { k: 'sketch', x: 108.6, y: 3, z: 33.6, yaw: -120, idle: 'stand', id: 'hs3' }, { k: 'sketch', x: 111, y: 3, z: 36.8, yaw: -90, idle: 'slump', id: 'hs4' }, { k: 'runner', x: 105.6, y: 3, z: 30.6, yaw: -60, id: 'hs5' },
  { k: 'eraser', x: 114.6, y: 3, z: 18.4, yaw: -30, id: 'hs6' }, { k: 'sketch', x: 113, y: 3, z: 21.6, yaw: -60, idle: 'stand', id: 'hs7' }, { k: 'quill', x: 116, y: 3, z: 12.4, yaw: -40, id: 'hs8' });
items.push({ id: 'hs_1', kind: 'ink', x: 117, y: 3, z: 17, n: 600 }, { id: 'hs_2', kind: 'bag', b: 'filing', n: 3, x: 120.4, y: 3, z: 50.4 }, { id: 'hs_3', kind: 'bag', b: 'jar', n: 1, x: 97.6, y: 3, z: 27.4 }, { id: 'hs_4', kind: 'bag', b: 'coffee', n: 2, x: 126, y: 3, z: 35.4 });
notes.push({ x: 77, y: 3, z: 36.4, text: 'He needed a street for people to run away down. I did one end of it, for a chase. Then I thought, well, they must be running past somewhere, so I put in some shops. I never went in any of them. I expect that they would all be the same inside.' },
  { x: 107, y: 3, z: 43.6, text: 'In every town that I ever drew there is a statue in the middle of whoever it was that founded it. I did not know who had founded this one. So it is a bottle of ink.' },
  { x: 106.4, y: 3, z: 22.6, text: 'Round the back they are only fronts. You can see the sticks holding them up. I thought that nobody would ever come round here, and then I saw that you had.' },
  { x: 130.6, y: 3, z: 35.6, text: 'STATION ROAD. There is no station. I liked how it sounded.' });
areas.push({ name: 'The High Street', x0: 72, x1: 96, z0: 34, z1: 44 }, { name: 'The Market', x0: 96, x1: 122, z0: 25, z1: 52 }, { name: 'The Yard Behind', x0: 98, x1: 118, z0: 11, z1: 24.6 }, { name: 'Station Road', x0: 122, x1: 142, z0: 34, z1: 44 });
