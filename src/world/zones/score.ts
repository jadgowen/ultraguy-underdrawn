// The Score: a sheet of music he wrote himself, for a programme that never went out. Nobody's played it, so it's been playing
// itself. Overture -> along the Stave, with the notes coming the other way -> a Rest -> up the Keys -> and the man who's been
// keeping time for it, all this while, in case somebody came in.
import { areas, DEEP, fogs, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'score', x0: -40, x1: 40, z0: 1712, z1: 1917 });
export const inScore = (b: { z: number }): boolean => b.z > 1697 && b.z < 1937;
/** A hundred to the minute, and it's never been late. */
export const BEAT = 0.6;
/** Where he stands, and how much of it there is either way. */
export const PODIUM = { x: 0, y: 6, z: 1892, w: 17, d: 17 };

/** The five lines, and the notes that come along them: one step a beat, straight on, whoever's in the way. */
export const STAVE = { xs: [-4.8, -2.4, 0, 2.4, 4.8], w: 0.55, y: 3, z0: 1750, z1: 1784, bars: [1758, 1766, 1774], step: 2 };
export interface Runner { lane: number; off: number }
export const runners: Runner[] = [];
for (const [lane, ...offs] of [[0, 0, 9], [1, 5, 14], [2, 2, 10], [3, 7, 15], [4, 3, 12]] as const) for (const off of offs) runners.push({ lane, off });
const RUN = 18;
/** Where it's got to: it's in the air for the first half of a beat and stood there for the rest. */
export const runnerAt = (r: Runner, beat: number): { x: number; y: number; z: number; k: number } => {
  const q = (((beat + r.off) % RUN) + RUN) % RUN, i = Math.floor(q), f = q - i, h = Math.min(1, f / 0.55), S = STAVE; return { x: S.xs[r.lane], y: S.y + Math.sin(h * Math.PI) * 0.75, z: S.z1 - 0.6 - (i + h - 1) * S.step, k: i < 1 ? h : i > RUN - 2 ? 1 - h : 1 };
};

/** The keys: up you go, but not on the one that's about to be played. */
export const KEYS = { z0: 1844, z1: 1860, n: 10, y0: 3, y1: 6, w: 8, bar: 8, warn: 2.5, down: 0.9 };
export const keyAt = (i: number, beat: number): { warn: number; down: boolean } => {
  const q = (((beat + (i % 2 ? 0 : 4)) % KEYS.bar) + KEYS.bar) % KEYS.bar, left = KEYS.bar - q; return { warn: left < KEYS.warn ? 1 - left / KEYS.warn : 0, down: q < KEYS.down };
};

s('page', -12, 12, 2.2, 3, 1718, 1750); s('page', -9, 9, 1, 12, 1717, 1718);
for (const x of STAVE.xs) s('pale', x - STAVE.w, x + STAVE.w, 2.6, 3, STAVE.z0, STAVE.z1);
for (const z of STAVE.bars) s('page', -5.36, 5.36, 2.59, 3.01, z - 0.6, z + 0.6);
s('page', -8, 8, 2.2, 3, 1832, 1844); for (const k of [-1, 1]) { s('dark', Math.min(k * 8, k * 11), Math.max(k * 8, k * 11), 2.6, 3, 1837.4, 1838.6); s('page', Math.min(k * 11, k * 17), Math.max(k * 11, k * 17), 2.2, 3, 1833, 1843); }
{ const K = KEYS, d = (K.z1 - K.z0) / K.n, h = (K.y1 - K.y0) / K.n; for (let i = 0; i < K.n; i++) s(i % 3 === 1 ? 'dark' : 'pale', -K.w, K.w, K.y0 + h * i - 1.4, K.y0 + h * (i + 1), K.z0 + d * i, K.z0 + d * (i + 1)); }
s('page', -11, 11, 5.2, 6, 1860, 1874);
// the doors to the hall, and the hall
s('wood', -24, -2.2, DEEP, 17, 1874, 1875); s('wood', 2.2, 24, DEEP, 17, 1874, 1875); s('wood', -2.2, 2.2, 11.4, 17, 1874, 1875); s('wood', -2.2, 2.2, 5.2, 6, 1874, 1875);
s('wood', -17, 17, 5.2, 6, 1875, 1909); for (const [x0, x1, z0, z1] of [[-19, -17, 1874, 1911], [17, 19, 1874, 1911], [-19, 19, 1909, 1911]]) s('none', x0, x1, DEEP, 32, z0, z1, { cam: false });

const R = Math.PI / 2;
pictures.push(
  { id: 'score', name: 'THE SCORE', at: [68.7, 9, 102], to: [0, 3, 1722.6], yaw: 0, hang: [69.88, 11.7, 102], face: -R, w: 3.2, h: 3.4, look: 'music', after: 'sitter', label: 'Play it', text: 'A sheet of music, framed. It is a march, in five lines, for somebody with a cape. In the margin, in pencil: NOT UNTIL SHE HAS GOT DOWN. IT WOULD ONLY MAKE HER JUMP.' },
  { id: 'scoreback', name: 'THE LONG GALLERY', at: [0, 3, 1719.7], to: [66.2, 9, 102], yaw: -R, hang: [0, 5.8, 1718], face: 0, w: 3.2, h: 3.4, look: 'music', label: 'Stop playing' });
fogs.push({ k: 'maestro', box: shut('fog11', -2.2, 2.2, 6, 11.4, 1874.1, 1874.7), at: [0, 6, 1872.8], to: [0, 6, 1878], yaw: 0 });
lamps.push({ id: 'score', name: 'THE OVERTURE', x: 5, y: 3, z: 1723 }, { id: 'rest', name: 'THE REST', x: -5.4, y: 3, z: 1839 });
spawns.push(
  { k: 'crotchet', x: -4, y: 3, z: 1743, yaw: 180, id: 'sc1' }, { k: 'crotchet', x: 0, y: 3, z: 1745, yaw: 180, id: 'sc2' }, { k: 'crotchet', x: 4, y: 3, z: 1743, yaw: 180, id: 'sc3' }, { k: 'fiddle', x: -8, y: 3, z: 1747, yaw: 160, id: 'sc4' },
  { k: 'crotchet', x: 2.4, y: 3, z: 1766, yaw: 180, id: 'sc5' }, { k: 'fiddle', x: 3, y: 3, z: 1841, yaw: 180, id: 'sc6' }, { k: 'fiddle', x: -14, y: 3, z: 1840, yaw: 120, id: 'sc7' }, { k: 'crotchet', x: 14, y: 3, z: 1836, yaw: 240, id: 'sc8' }, { k: 'crotchet', x: 15, y: 3, z: 1840, yaw: 240, id: 'sc9' },
  { k: 'crotchet', x: -6, y: 6, z: 1864, yaw: 180, id: 'sc10' }, { k: 'fiddle', x: 6, y: 6, z: 1866, yaw: 200, id: 'sc11' }, { k: 'fiddle', x: -7, y: 6, z: 1869, yaw: 160, id: 'sc12' }, { k: 'ringer', x: 0, y: 6, z: 1868, yaw: 180, id: 'sc13' },
  { k: 'maestro', x: 0, y: 6, z: 1897, yaw: 180, id: 'maestro' });
items.push(
  { id: 't27', kind: 'trinket', tr: 'tuning', x: -15.6, y: 3, z: 1834.6 }, { id: 'sm1', kind: 'shard', x: 15.6, y: 3, z: 1841.8 }, { id: 'sm2', kind: 'cells', x: 10, y: 6, z: 1861.4 }, { id: 'sm3', kind: 'ink', x: -10.6, y: 3, z: 1748.6, n: 1600 },
  { id: 'sm4', kind: 'bag', b: 'match', n: 5, x: 10.6, y: 3, z: 1748 }, { id: 'sm5', kind: 'bag', b: 'jar', n: 2, x: 15.6, y: 3, z: 1834.4 }, { id: 'sm6', kind: 'bag', b: 'filing', n: 4, x: -10, y: 6, z: 1872 }, { id: 'sm7', kind: 'ink', x: -4.8, y: 3, z: 1758, n: 900 });
notes.push(
  { x: -4, y: 3, z: 1722.4, text: 'MARCH FOR A MAN WHO IS NOT HERE YET. To be played briskly. (Then, underneath:) To be played by anybody. (Then:) To be played.' },
  { x: 6.6, y: 3, z: 1748.6, text: 'They come down the lines on the beat and they will not go round you. Stand on the bar line, in the gap between two of them, and let them go past. That is all counting is.' },
  { x: 4.6, y: 3, z: 1833.6, text: 'A rest is not the bit where nothing is happening. I had to write it in. I had to say how long.' },
  { x: -12.4, y: 3, z: 1835.6, text: 'There were two violins. The first one had the tune. I gave the second one the same note forty times and I told it that it was holding everything up. That was true. I do not think it believed me.' },
  { x: 6.4, y: 3, z: 1843.2, text: 'The one that is lit up is about to be played. Be on a different one.' },
  { x: 9.4, y: 6, z: 1872.4, text: 'He has a stick and no orchestra. I drew him facing the front so that he would not see. He has been beating time since the week I stopped, and he has not once looked round, and I think that he knows.' });
areas.push({ name: 'The Overture', x0: -12, x1: 12, z0: 1718, z1: 1750 }, { name: 'The Stave', x0: -6, x1: 6, z0: 1750.2, z1: 1783.8 }, { name: 'The Rest', x0: -17, x1: 17, z0: 1832, z1: 1843.8 }, { name: 'The Keys', x0: -8, x1: 8, z0: 1844, z1: 1860 }, { name: 'The Choir', x0: -11, x1: 11, z0: 1860.2, z1: 1873.8 }, { name: 'The Podium', x0: -17, x1: 17, z0: 1875.4, z1: 1909 });
