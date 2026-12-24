// The Edge of the Map. He drew the middle first, and then a bit more, and then he got to where he didn't know what came next.
// You Are Here -> over the Folds, with the wind blowing -> the Middle Sea, which is only blue -> Terra Incognita, where he'd
// stopped -> and the thing he put there so that nobody would ask.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns, stairsZ } from '../kit';
inZone({ id: 'edge', x0: -50, x1: 50, z0: 1950, z1: 2162 });
export const inEdge = (b: { z: number }): boolean => b.z > 1942 && b.z < 2182;
/** Where it lives: the last of the paper. */
export const LAIR = { x: 0, y: 3, z: 2130, w: 18, d: 17 };

/** The wind over the Folds: a face in the corner of the map, with its cheeks full. It always blows the same way (off). */
export const GALE = { period: 6, warn: 2.9, blow: 4.3, z0: 1990, z1: 2016, push: 3.5 };
export const galeAt = (t: number): { warn: number; blow: number } => { const G = GALE, q = ((t % G.period) + G.period) % G.period; return { warn: q < G.warn || q > G.blow ? 0 : (q - G.warn) / (G.blow - G.warn), blow: q > G.blow ? Math.min(1, (q - G.blow) / 0.2, (G.period - q) / 0.25) : 0 }; };
/** Mountains, on the side it's coming from. Get behind one. */
export const LEES: { z: number; y: number; h: number }[] = [{ z: 1991.4, y: 3, h: 4.6 }, { z: 1999.2, y: 6, h: 3.6 }, { z: 2005.4, y: 4.2, h: 4.4 }, { z: 2011.4, y: 6, h: 3.4 }];
export const LEE = 1.35;
export const sheltered = (b: { z: number }): boolean => LEES.some((l) => Math.abs(b.z - l.z) < LEE);
/** Things standing up out of the sea, cut out and coloured in. */
export interface Isle { k: 'mount' | 'palm' | 'ship' | 'wreck' | 'cloud'; x: number; y: number; z: number; w: number; h: number; yaw: number; c: number }
export const isles: Isle[] = [];
const isle = (k: Isle['k'], x: number, z: number, w: number, h: number, c = 0, yaw = 0) => { isles.push({ k, x, y: 3, z, w, h, yaw, c }); if (k !== 'cloud') s('none', x - w * 0.42, x + w * 0.42, 3, 3 + h * 0.8, z - 0.4, z + 0.4); };

s('page', -12, 12, 2.2, 3, 1958, 1990); s('page', -9, 9, 1, 12, 1957, 1958);
// the folds: up, along, down, and up again
stairsZ(-3, 3, 1990, 1998, 3, 6, 10, 'page'); s('page', -3, 3, 5.2, 6, 1998, 2000.6); stairsZ(-3, 3, 2000.6, 2004.2, 6, 4.2, 6, 'page'); s('page', -3, 3, 3.4, 4.2, 2004.2, 2006.6); stairsZ(-3, 3, 2006.6, 2010.2, 4.2, 6, 6, 'page'); s('page', -3, 3, 5.2, 6, 2010.2, 2012.6); stairsZ(-3, 3, 2012.6, 2017, 6, 3, 10, 'page');
for (const l of LEES) s('none', -3.5, -3, l.y - 0.6, l.y + l.h, l.z - LEE, l.z + LEE, { cam: false });
s('page', -18, 18, 2.2, 3, 2017, 2046); s('page', -18, -11, 3, 3.4, 2032, 2038); s('page', 11.4, 18, 3, 3.4, 2024, 2030);
isle('mount', -8, 2022.6, 5, 4.6, 0); isle('mount', 9, 2033.6, 6, 5.4, 1); isle('palm', -14.6, 2036.6, 3, 4.6); isle('palm', 14.8, 2028.6, 3, 5, 1); isle('ship', 1.4, 2029, 4.4, 4.4, 0, 0.3); isle('wreck', -5.4, 2039.4, 4.4, 2.6, 1, -0.25); isle('mount', 15, 2042.6, 4.6, 4, 0);
s('page', -10, 10, 2.2, 3, 2046, 2108);
s('page', -24, -2.2, DEEP, 13, 2108, 2109); s('page', 2.2, 24, DEEP, 13, 2108, 2109); s('page', -2.2, 2.2, 8.4, 13, 2108, 2109); s('page', -2.2, 2.2, 2.2, 3, 2108, 2109);
s('page', -18, 18, 2.2, 3, 2109, 2147); for (const [x0, x1, z0, z1] of [[-20, -18, 2108, 2149], [18, 20, 2108, 2149], [-20, 20, 2147, 2149]]) s('none', x0, x1, DEEP, 32, z0, z1, { cam: false });

const R = Math.PI / 2;
pictures.push(
  { id: 'map', name: 'THE EDGE OF THE MAP', at: [28.9, 9, 73], to: [0, 3, 1962.6], yaw: 0, hang: [29.88, 11.6, 73], face: -R, w: 3.4, h: 2.6, look: 'map', after: 'king', label: 'Go there', text: 'A map of somewhere. The edges have been folded in, and in again, four hundred times, by somebody with paper hands, so that you cannot see how far it goes.' },
  { id: 'mapback', name: 'COMPASS TOWER', at: [0, 3, 1959.7], to: [26.4, 9, 73], yaw: -R, hang: [0, 5.8, 1958], face: 0, w: 3.4, h: 2.6, look: 'map', label: 'Fold it up' });
fogs.push({ k: 'dragon', box: shut('fog12', -2.2, 2.2, 3, 8.4, 2108.1, 2108.7), at: [0, 3, 2106.8], to: [0, 3, 2112.4], yaw: 0 });
lamps.push({ id: 'here', name: 'YOU ARE HERE', x: 5, y: 3, z: 1963 }, { id: 'blank', name: 'TERRA INCOGNITA', x: -6.4, y: 3, z: 2101 });
spawns.push(
  { k: 'rose', x: 0, y: 3, z: 1984, yaw: 180, id: 'ed1' }, { k: 'rose', x: 6, y: 3, z: 1987, yaw: 200, id: 'ed2' }, { k: 'rose', x: 0, y: 4.2, z: 2005.4, yaw: 180, id: 'ed3' },
  { k: 'serpent', x: -2, y: 3, z: 2024, yaw: 180, id: 'ed4' }, { k: 'serpent', x: 8, y: 3, z: 2040, yaw: 200, id: 'ed5' }, { k: 'serpent', x: -12, y: 3, z: 2028, yaw: 150, id: 'ed6' }, { k: 'rose', x: 14, y: 3, z: 2037, yaw: 200, id: 'ed7' }, { k: 'crane', x: 0, y: 3, z: 2036, yaw: 180, id: 'ed8' }, { k: 'crane', x: 5, y: 3, z: 2043, yaw: 190, id: 'ed9' },
  { k: 'eraser', x: 5, y: 3, z: 2102, yaw: 180, id: 'ed10' }, { k: 'rose', x: -2, y: 3, z: 2104, yaw: 180, id: 'ed11' }, { k: 'rose', x: 3, y: 3, z: 2105.4, yaw: 180, id: 'ed12' },
  { k: 'dragon', x: 0, y: 3, z: 2135, yaw: 180, id: 'dragon' });
items.push(
  { id: 't28', kind: 'trinket', tr: 'cork', x: -16.6, y: 3.4, z: 2034.6 }, { id: 'me1', kind: 'shard', x: 16.6, y: 3.4, z: 2025.6 }, { id: 'me2', kind: 'ink', x: -10.6, y: 3, z: 1988.6, n: 2600 }, { id: 'me3', kind: 'cells', x: -16.6, y: 3, z: 2044.6 }, { id: 'me4', kind: 'bag', b: 'filing', n: 6, x: 10.6, y: 3, z: 1988.6 }, { id: 'me5', kind: 'bag', b: 'match', n: 6, x: 16.6, y: 3, z: 2019 }, { id: 'me6', kind: 'bag', b: 'jar', n: 3, x: 8.8, y: 3, z: 2096 }, { id: 'me7', kind: 'ink', x: 2.2, y: 6, z: 2011.4, n: 1800 });
notes.push(
  { x: -4, y: 3, z: 1962.6, text: 'YOU ARE HERE. (And then, because it looked lonely:) SO AM I.' },
  { x: -2.2, y: 3, z: 1989.2, text: 'It has been folded so many times that the folds have weather. When the face on the left breathes in, get behind a mountain. When it has finished, go.' },
  { x: 4.6, y: 3, z: 2018.4, text: 'This bit is sea. I did it with the side of the pencil and then I got the blue out. There is nothing under it. I kept thinking that I would put something under it, and I believe something may have taken me at my word.' },
  { x: 10.8, y: 3, z: 2043.6, text: 'He goes over it in four minutes in the first episode. You see it for a second and a half. She asked me what the islands were called. I had not named them. I said that one was called after her. It is the one with two trees.' },
  { x: 7.6, y: 3, z: 2097, text: 'I have got to here. I do not know what is after this.' },
  { x: -4.6, y: 3, z: 2107, text: 'In the old maps, when they did not know, they put a monster. It is not a lie. It is only a way to say, please do not ask me, and have it look like you did it on purpose.' });
areas.push({ name: 'You Are Here', x0: -12, x1: 12, z0: 1958, z1: 1990 }, { name: 'The Folds', x0: -3, x1: 3, z0: 1990.2, z1: 2016.8 }, { name: 'The Middle Sea', x0: -18, x1: 18, z0: 2017, z1: 2046 }, { name: 'Terra Incognita', x0: -10, x1: 10, z0: 2094.2, z1: 2107.8 }, { name: 'The Edge', x0: -18, x1: 18, z0: 2109.4, z1: 2147 });
