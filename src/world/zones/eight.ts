// The Eighth Sheet: the Landing again, the wrong way round, in red. Somebody came down here before you did. He was very
// nearly right, and he has had a long time to think about the difference.
import { areas, DEEP, fogs, ground, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'eight', x0: -34, x1: 34, z0: 1080, z1: 1176 });
export const inEight = (b: { z: number }): boolean => b.z > 1076 && b.z < 1230;
export const RING = { x: 0, y: 3, z: 1150, r: 15 };
ground(-7, 7, 0, 1086, 1106); s('stone', -9, -7, DEEP, 9, 1084, 1108); s('stone', 7, 9, DEEP, 9, 1084, 1108); s('stone', -9, 9, DEEP, 11, 1084, 1086); s('stone', -9, -2.5, DEEP, 9, 1106, 1119); s('stone', 2.5, 9, DEEP, 9, 1106, 1119);
ground(-2.5, 2.5, 0, 1106, 1114); for (let i = 0; i < 10; i++) s('stone', -2.5, 2.5, DEEP, 0.3 * (i + 1), 1114 + i * 0.6, 1114.6 + i * 0.6);
ground(-9, 9, 3, 1120, 1132); s('stone', -11, -9, DEEP, 12, 1118, 1133); s('stone', 9, 11, DEEP, 12, 1118, 1133);
s('stone', -11, -2.2, DEEP, 14, 1132, 1133); s('stone', 2.2, 11, DEEP, 14, 1132, 1133); s('stone', -2.2, 2.2, 8.4, 14, 1132, 1133); ground(-2.2, 2.2, 3, 1132, 1133);
s('page', -26, 26, DEEP, 3, 1133, 1176); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, x = Math.sin(a) * (RING.r + 2.2), z = RING.z + Math.cos(a) * (RING.r + 2.2); if (z < 1137 && Math.abs(x) < 4) continue; s('none', x - 2.1, x + 2.1, 3, 11, z - 2.1, z + 2.1, { cam: false }); }
s('none', -8, -2.4, 3, 11, 1133, 1136, { cam: false }); s('none', 2.4, 8, 3, 11, 1133, 1136, { cam: false });
s('book', 4.4, 5.9, 0, 1.2, 1100, 1102.4);
pictures.push(
  { id: 'mirror', name: 'THE MIRROR', at: [-5.4, 0, -6], to: [0, 0, 1090.6], yaw: 0, hang: [-6.96, 2.3, -6], face: Math.PI / 2, w: 2, h: 3.6, look: 'mirror', after: 'rule', label: 'Look closer', text: 'A mirror. The one in it does what you do. He is very slightly late.' },
  { id: 'mirrorback', name: 'THE LANDING', at: [5.4, 0, 1090], to: [-3.4, 0, -5], yaw: 0, hang: [6.96, 2.3, 1090], face: -Math.PI / 2, w: 2, h: 3.6, look: 'mirror', label: 'Look closer' });
fogs.push({ k: 'eight', box: shut('fog9', -2.2, 2.2, 3, 8.4, 1132, 1132.6), at: [0, 3, 1130.8], to: [0, 3, 1137.4], yaw: 0 });
lamps.push({ id: 'eight', name: 'THE EIGHTH SHEET', x: -5.4, y: 3, z: 1123.6 });
spawns.push(
  { k: 'sketch', x: -0.6, y: 0, z: 1102.6, yaw: 180, idle: 'slump', id: 'ej1' }, { k: 'sketch', x: 4.6, y: 0, z: 1094.4, yaw: -90, idle: 'slump', id: 'ej2' }, { k: 'sketch', x: -4.6, y: 0, z: 1098, yaw: 90, idle: 'slump', id: 'ej3' }, { k: 'hatcher', x: 0, y: 0, z: 1110.6, yaw: 180, id: 'ej4' }, { k: 'still', x: 5.6, y: 3, z: 1129.6, yaw: 190, id: 'ej5' },
  { k: 'eight', x: 0, y: 3, z: 1153, yaw: 180, id: 'eight' });
items.push({ id: 't25', kind: 'trinket', tr: 'eighth', x: 7, y: 3, z: 1122.4 }, { id: 'ej6', kind: 'bag', b: 'coffee', n: 3, x: -5.8, y: 0, z: 1103.6 }, { id: 'ej7', kind: 'ink', x: 5.6, y: 0, z: 1104, n: 900 }, { id: 'ej8', kind: 'bag', b: 'filing', n: 3, x: -7.4, y: 3, z: 1130 });
notes.push(
  { x: 2.6, y: 0, z: 1092.6, text: 'One could not stand up. Two could not look at you. Three was a horse, somehow. Four, Five and Six we do not talk about. Seven was all right.' },
  { x: 4.4, y: 0, z: 1098.6, text: 'EIGHT. That is nearly him. That is so nearly him. What is it? It is something in the way he stands. He looks like he is waiting to be told.' },
  { x: 3.6, y: 3, z: 1126.4, text: 'He drinks when he is frightened. Everybody does. It is the one moment you can be sure of him.' });
areas.push({ name: 'The Eighth Sheet', x0: -9, x1: 9, z0: 1086, z1: 1131 }, { name: 'The Crossing-Out', x0: -18, x1: 18, z0: 1134, z1: 1170 });
