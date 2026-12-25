// The Eighth Sheet: the Landing again, the wrong way round, in red. Somebody came down here before you did. He was very
// nearly right, and he has had a long time to think about the difference.
import { areas, DEEP, fogs, ground, inZone, items, lamps, notes, pictures, s, shut, spawns } from '../kit';
inZone({ id: 'eight', x0: -34, x1: 34, z0: 1140, z1: 1248 });
export const inEight = (b: { z: number }): boolean => b.z > 1136 && b.z < 1302;
export const RING = { x: 0, y: 3, z: 1222, r: 15 };
ground(-7, 7, 0, 1146, 1178); s('stone', -9, -7, DEEP, 9, 1144, 1180); s('stone', 7, 9, DEEP, 9, 1144, 1180); s('stone', -9, 9, DEEP, 11, 1144, 1146); s('stone', -9, -2.5, DEEP, 9, 1178, 1191); s('stone', 2.5, 9, DEEP, 9, 1178, 1191);
ground(-2.5, 2.5, 0, 1178, 1186); for (let i = 0; i < 10; i++) s('stone', -2.5, 2.5, DEEP, 0.3 * (i + 1), 1186 + i * 0.6, 1186.6 + i * 0.6, { hop: true });
ground(-9, 9, 3, 1192, 1204); s('stone', -11, -9, DEEP, 12, 1190, 1205); s('stone', 9, 11, DEEP, 12, 1190, 1205);
s('stone', -11, -2.2, DEEP, 14, 1204, 1205); s('stone', 2.2, 11, DEEP, 14, 1204, 1205); s('stone', -2.2, 2.2, 8.4, 14, 1204, 1205); ground(-2.2, 2.2, 3, 1204, 1205);
s('page', -26, 26, DEEP, 3, 1205, 1248); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, x = Math.sin(a) * (RING.r + 2.2), z = RING.z + Math.cos(a) * (RING.r + 2.2); if (z < 1209 && Math.abs(x) < 4) continue; s('none', x - 2.1, x + 2.1, 3, 11, z - 2.1, z + 2.1, { cam: false }); }
s('none', -8, -2.4, 3, 11, 1205, 1208, { cam: false }); s('none', 2.4, 8, 3, 11, 1205, 1208, { cam: false });
s('book', 4.4, 5.9, 0, 1.2, 1172, 1174.4);
pictures.push(
  { id: 'mirror', name: 'THE MIRROR', at: [-5.4, 0, -6], to: [0, 0, 1150.6], yaw: 0, hang: [-6.96, 2.3, -6], face: Math.PI / 2, w: 2, h: 3.6, look: 'mirror', after: 'rule', label: 'Look closer', text: 'A mirror. The one in it does what you do. He is very slightly late.' },
  { id: 'mirrorback', name: 'THE LANDING', at: [5.4, 0, 1150], to: [-3.4, 0, -5], yaw: 0, hang: [6.96, 2.3, 1150], face: -Math.PI / 2, w: 2, h: 3.6, look: 'mirror', label: 'Look closer' });
fogs.push({ k: 'eight', box: shut('fog9', -2.2, 2.2, 3, 8.4, 1204, 1204.6), at: [0, 3, 1202.8], to: [0, 3, 1209.4], yaw: 0 });
lamps.push({ id: 'eight', name: 'THE EIGHTH SHEET', x: -5.4, y: 3, z: 1195.6 });
spawns.push(
  { k: 'sketch', x: -0.6, y: 0, z: 1174.6, yaw: 180, idle: 'slump', id: 'ej1' }, { k: 'sketch', x: 4.6, y: 0, z: 1166.4, yaw: -90, idle: 'slump', id: 'ej2' }, { k: 'sketch', x: -4.6, y: 0, z: 1170, yaw: 90, idle: 'slump', id: 'ej3' }, { k: 'hatcher', x: 0, y: 0, z: 1182.6, yaw: 180, id: 'ej4' }, { k: 'still', x: 5.6, y: 3, z: 1201.6, yaw: 190, id: 'ej5' },
  { k: 'eight', x: 0, y: 3, z: 1225, yaw: 180, id: 'eight' });
items.push({ id: 't25', kind: 'trinket', tr: 'eighth', x: 7, y: 3, z: 1194.4 }, { id: 'ej6', kind: 'bag', b: 'coffee', n: 3, x: -5.8, y: 0, z: 1175.6 }, { id: 'ej7', kind: 'ink', x: 5.6, y: 0, z: 1176, n: 900 }, { id: 'ej8', kind: 'bag', b: 'filing', n: 3, x: -7.4, y: 3, z: 1202 });
notes.push(
  { x: 2.6, y: 0, z: 1152.6, text: 'One could not stand up. Two could not look at you. Three was a horse, somehow. Four, Five and Six we do not talk about. Seven was all right.' },
  { x: 4.4, y: 0, z: 1170.6, text: 'EIGHT. That is nearly him. That is so nearly him. What is it? It is something in the way he stands. He looks like he is waiting to be told.' },
  { x: 3.6, y: 3, z: 1198.4, text: 'He drinks when he is frightened. Everybody does. It is the one moment you can be sure of him.' });
areas.push({ name: 'The Eighth Sheet', x0: -9, x1: 9, z0: 1146, z1: 1203 }, { name: 'The Crossing-Out', x0: -18, x1: 18, z0: 1206, z1: 1242 });
